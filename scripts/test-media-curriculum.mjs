import assert from "node:assert/strict"
import { readFileSync, existsSync } from "node:fs"
import { registerHooks, stripTypeScriptTypes } from "node:module"
import { fileURLToPath, pathToFileURL } from "node:url"
import { resolve } from "node:path"

// Run the real TS registry/planner on Node 22.15+ without installing the web app.
const root = fileURLToPath(new URL("../", import.meta.url))
registerHooks({
  resolve(specifier, context, next) {
    let target = specifier.startsWith("@/") ? pathToFileURL(resolve(root, specifier.slice(2))).href : specifier
    if (target.startsWith(".") || target.startsWith("file:")) {
      const url = new URL(target, context.parentURL || import.meta.url)
      if (existsSync(fileURLToPath(url) + ".ts")) target = url.href + ".ts"
    }
    return next(target, context)
  },
  load(url, context, next) {
    if (!url.endsWith(".ts")) return next(url, context)
    let source = stripTypeScriptTypes(readFileSync(new URL(url), "utf8"))
    source = source.replace(/(import\s+\w+\s+from\s+["'][^"']+\.json["'])/g, '$1 with { type: "json" }')
    return { format: "module", source, shortCircuit: true }
  },
})

const { getOAs, getOA, getAvailableAsignaturas, getCurriculumRecord, normalizeAsignatura } = await import("../lib/mineduc-oa.ts")
const { getPlannerOAOptions, getPlannerUnits, buildSelectedOAContext, getCurriculumSnapshot, resolveCurricularSelection, buildCurriculumSequence, buildSupplementalCurriculumContext, suggestCurriculumWeeks } = await import("../lib/planificador-curriculum.ts")
const json = (path) => JSON.parse(readFileSync(resolve(root, path), "utf8"))
const manifest = json("data/mineduc/references/media-2026-manifest.json")
const originals = json("data/mineduc/references/media-before-20261106.json")
let objectives = 0
for (const row of manifest) {
  const curso = `${row.curso}° Medio`
  const state = { nivel: "media", curso, asignatura: row.asignatura }
  const oas = getPlannerOAOptions(state)
  assert.equal(oas.length, row.expected_count, `${curso}: ${row.asignatura}`)
  assert.equal(new Set(oas.map((o) => o.id)).size, oas.length, "duplicate IDs")
  assert.equal(new Set(oas.map((o) => o.codigoOficial)).size, oas.length, "duplicate codes")
  for (const oa of oas) {
    assert.equal(oa.verificationStatus, "verificado_oficial")
    assert.ok(oa.sourceUrl?.startsWith("https://"))
    assert.ok(!/Unidad de Currículum|Teléfono:|Ayuda Mineduc|Facebook|Twitter|Youtube|Instagram|Políticas de Privacidad|Ver actividades|##|Referencias bibliográficas/.test(oa.texto), `${oa.id}: navigation contamination`)
    assert.ok(!oa.texto.trim().endsWith(":"), `${oa.id}: missing subitems`)
    assert.ok(oa.texto.length > 20)
  }
  assert.deepEqual([...new Set(getPlannerUnits(state).flatMap((u) => getPlannerOAOptions(state, u.id).map((o) => o.id)))].sort(), oas.map((o) => o.id).sort())
  const context = buildSelectedOAContext(state, [oas[0].id])
  assert.ok(context.includes(oas[0].texto))
  assert.equal(getCurriculumRecord("media", curso, row.asignatura.toUpperCase())?.sourceFile, `data/mineduc/${row.path}`)
  const raw = json(`data/mineduc/${row.path}`)
  const old = originals[`data/mineduc/${row.path}`]
  const oldItems = [...(old?.unidades || []), ...(old?.modulos || [])].flatMap((u) => u.oa)
  for (const item of oldItems) assert.equal(oas.find((o) => o.codigoOficial === item.codigo_oficial)?.id, item.id, "saved planning IDs must remain stable")
  if (row.plan !== "formacion_general" && row.curso >= 3) {
    const other = getOAs("media", `${row.curso === 3 ? 4 : 3}° Medio`, row.asignatura)
    assert.deepEqual(oas.map((o) => [o.codigoOficial, o.texto]), other.map((o) => [o.codigoOficial, o.texto]))
  }
  assert.equal(raw.metadata.fecha_consulta, "2026-11-06")
  objectives += oas.length
}
for (const [course, count] of [[1, 13], [2, 13], [3, 41], [4, 41]]) {
  const subjects = getAvailableAsignaturas("media", `${course}° Medio`)
  assert.equal(subjects.length, count)
  const rows = manifest.filter((m) => m.curso === course)
  if (course >= 3) {
    assert.equal(rows.filter((r) => r.plan === "formacion_diferenciada_hc").length, 27)
    assert.equal(rows.filter((r) => r.plan === "formacion_general_electiva").length, 8)
  } else {
    const all = getOAs("media", `${course}° Medio`, "Ciencias Naturales")
    const axes = ["Biología", "Física", "Química"].flatMap((name) => getOAs("media", `${course}° Medio`, name))
    assert.deepEqual(all.map((o) => [o.codigoOficial, o.texto]), axes.map((o) => [o.codigoOficial, o.texto]))
  }
}
assert.equal(getOA("media", "3° Medio", "Matemática", 4)?.codigoOficial, "FG-MATE-3M-OAC-04")
assert.equal(getOA("media", "1° Medio", "Matemática", 6)?.codigoOficial, "MA1M OA 06")
assert.equal(getOA("media", "3° Medio", "Ciencias para la Ciudadanía", 1), null, "CPC needs a module, not an ambiguous OA number")
assert.equal(normalizeAsignatura("LÍMITES, DERIVADAS E INTEGRALES", "media"), "Límites, derivadas e integrales")
assert.equal(getOAs("basica", "1° Básico", "Matemática").length, 20)
console.log(`Media: ${manifest.length} course/subject selections; ${objectives} OA occurrences; 27 HC electives and 8 FG elective options in both courses. All checks passed.`)

// Official study-program relationships: preserve IDs and never invent an axis as a unit.
const officialPrograms = json("data/mineduc/meta/official-program-units.json").programs
const basicIndex = json("data/mineduc/index.json").niveles.find(n => n.id === "basica").files
for (const [path, program] of Object.entries(officialPrograms)) {
  const row = manifest.find(item => `data/mineduc/${item.path}` === path)
  const basic = basicIndex.find(item => `data/mineduc/${item.path}` === path)
  const basicMatch=path.match(/\/basica\/(\d)_basico\/[^/]+\.json$/)
  assert.ok(row || (basic && basicMatch), path)
  const state = row ? { nivel: "media", curso: `${row.curso}° Medio`, asignatura: row.asignatura } : {nivel:"basica",curso:`${basicMatch[1]}° Básico`,asignatura:json(path).metadata.asignatura}
  assert.equal(getCurriculumRecord(state.nivel,state.curso,state.asignatura)?.sourceFile,path)
  assert.deepEqual([...new Set(program.units.flatMap(u=>u.oaCodes))].sort(),getPlannerOAOptions(state).map(o=>o.codigoOficial).sort(),path)
  const units = getPlannerUnits(state)
  assert.equal(units.length, program.units.length, path)
  assert.ok(program.units.length > 0, path)
  assert.deepEqual(program.units.map(u=>u.number), Array.from({length:program.units.length},(_,i)=>i+1), path)
  for (const [i, unit] of units.entries()) {
    assert.equal(unit.kind, "official_program")
    assert.equal(unit.sourceUrl, program.units[i].sourceUrl || program.sourceUrl)
    assert.deepEqual(getPlannerOAOptions(state, unit.id).map(o => o.codigoOficial).sort(), [...program.units[i].oaCodes].sort())
    assert.deepEqual(unit.skillLetters, program.units[i].skillLetters)
    assert.deepEqual(unit.sourcePages, program.units[i].sourcePages || program.sourcePages)
    assert.equal(unit.estimatedHours, program.units[i].estimatedHours)
    assert.equal(unit.estimatedWeeks, program.units[i].estimatedWeeks)
  }
  const raw = json(path)
  for (const group of [...(raw.unidades||[]),...(raw.modulos||[])]) {
    assert.deepEqual(getPlannerOAOptions(state, group.id).map(o=>o.codigoOficial).sort(),group.oa.map(o=>o.codigo_oficial??o.id).sort(),"legacy axis/module selection")
  }
}
// Select an actually unmapped basic subject, rather than pinning this regression to an already integrated one.
const pendingBasic = basicIndex.find(row => !officialPrograms["data/mineduc/"+row.path] && !row.path.endsWith("/ingles.json"))
if (pendingBasic) {
  const raw = json("data/mineduc/"+pendingBasic.path)
  const pendingUnits = getPlannerUnits({nivel:"basica",curso:raw.metadata.curso,asignatura:raw.metadata.asignatura})
  assert.ok(pendingUnits.length > 0 && pendingUnits.every(u => u.kind === "axis" && /unidad oficial pendiente/.test(u.label)))
}
for (const course of [1,2]) {
  const units = getPlannerUnits({nivel:"media",curso:course+"° Medio",asignatura:"Ciencias Naturales"})
  assert.equal(units.length,12)
  assert.equal(new Set(units.map(u=>u.id)).size,12)
  for (const axis of ["Biología","Física","Química"]) {
    assert.equal(units.filter(u=>u.label.startsWith(axis+" · Unidad ")).length,4)
    for (const n of [1,2,3,4]) assert.ok(units.some(u=>u.label.startsWith(axis+" · Unidad "+n+" ·")))
  }
}
for (const course of [3,4]) {
  const state={nivel:"media",curso:course+"° Medio",asignatura:"Ciencias para la Ciudadanía"}
  const units=getPlannerUnits(state)
  assert.equal(units.length,8)
  const raw=json("data/mineduc/media/"+course+"_medio/ciencias_para_la_ciudadania.json")
  for(const m of raw.modulos){
    const pair=units.filter(u=>u.id.startsWith("programa-"+m.id+"-u"))
    assert.equal(pair.length,2)
    assert.equal(pair.reduce((n,u)=>n+u.estimatedWeeks,0),19)
    assert.ok(pair.every(u=>u.sourceUrl.startsWith("https://aprendoenlinea.mineduc.gob.cl/")))
    assert.deepEqual([...new Set(pair.flatMap(u=>getPlannerOAOptions(state,u.id).map(o=>o.codigoOficial)))].sort(),m.oa.map(o=>o.codigo_oficial).sort())
  }
}
console.log(`Official programs: ${Object.keys(officialPrograms).length} course selections; legacy axis compatibility`)

const { getPlannerSupplementalObjectives } = await import("../lib/planificador-curriculum.ts")
const sharedObjectives = json("data/mineduc/meta/transversal-fg-hc.json")
assert.equal(sharedObjectives.oat_7b_2m.length,34)
assert.equal(sharedObjectives.actitudes_comunes_3m_4m.length,20)
assert.equal(Object.values(sharedObjectives.actitudes_asignatura_7b_2m).flat().length,56)
for (const item of [...sharedObjectives.oat_7b_2m,...sharedObjectives.actitudes_comunes_3m_4m,...Object.values(sharedObjectives.actitudes_asignatura_7b_2m).flat()]) {
  const archived = Object.values(json(item.archivo_fuente))[item.linea_archivo]
  assert.ok(archived.replace(/\s+/g," ").includes(item.texto), item.id)
}
const supp7 = getPlannerSupplementalObjectives({nivel:"basica",curso:"7° Básico",asignatura:"Matemática"})
assert.equal(supp7.oat.length,34)
assert.equal(supp7.actitudes.length,6)
const supp3 = getPlannerSupplementalObjectives({nivel:"media",curso:"3° Medio",asignatura:"Matemática"})
assert.equal(supp3.actitudesComunes.length,20)
assert.equal(supp3.oat.length,0)
console.log("110 supplementary normative objectives checked against archived source lines")

const {getEnglishStudyProposal}=await import("../lib/planificador-curriculum.ts")
const englishSamples=json("data/mineduc/meta/english-proposals/indicators.json")
assert.equal(Object.keys(englishSamples.programs).length,14)
assert.equal(Object.values(englishSamples.programs).flatMap(p=>p.units).length,56)
assert.equal(Object.values(englishSamples.programs).flatMap(p=>p.units).flatMap(u=>u.indicators).length,696)
for(const [k,p] of Object.entries(englishSamples.programs)){
 for(const u of p.units){
  assert.equal(u.indicators.length,u.expectedOA)
  assert.deepEqual(u.indicators.map(x=>x.oa).sort((a,b)=>a-b),Array.from({length:u.expectedOA},(_,i)=>i+1))
  for(const x of u.indicators)assert.ok(u.sourcePages.includes(x.pagina)&&x.indicador.length>8)
 }
}
for(const k of ["1B","2B","3B","4B","3M","4M"]){
 const state={nivel:k.endsWith("B")?"basica":"media",curso:k[0]+(k.endsWith("B")?"° Básico":"° Medio"),asignatura:"Inglés"}
 const units=getPlannerUnits(state);assert.equal(units.length,4)
 for(const u of units){
  assert.equal(u.kind,"study_proposal")
  const oas=getPlannerOAOptions(state,u.id)
  assert.equal(oas.length,englishSamples.programs[k].units[0].expectedOA)
  for(const oa of oas)assert.ok(oa.indicadoresDetalle.some(i=>i.origen==="indicador_propuesta_mineduc"&&i.unidadId===u.id))
 }
}
const alternate={nivel:"basica",curso:"7° Básico",asignatura:"Inglés"}
assert.equal(getEnglishStudyProposal(alternate).canonicalCompatibility,"separada_no_mapear_por_numero")
assert.equal(getPlannerOAOptions(alternate).length,16)
assert.ok(getPlannerUnits(alternate).every(u=>u.kind==="official_program"))
assert.equal(getPlannerUnits(alternate).length,4)
assert.ok(getPlannerUnits(alternate).every(u=>getPlannerOAOptions(alternate,u.id).length===16))
assert.ok(getPlannerSupplementalObjectives({nivel:"basica",curso:"2° Básico",asignatura:"Matemática"}).actitudes.length>=6)
assert.equal(Object.values(sharedObjectives.actitudes_asignatura_1b_6b).flat().length,59)
console.log("English: 14 proposals, 56 units, 696 traceable assessment samples, 6 compatible courses; primary shared attitudes: 59")

const math1=getPlannerUnits({nivel:"basica",curso:"1° Básico",asignatura:"Matemática"})
assert.deepEqual(math1.map(u=>u.estimatedHours),[58,56,58,56])
assert.equal(math1.filter(u=>u.oaIds.includes(getOA("basica","1° Básico","Matemática",1).id)).length,2)
assert.equal(new Set(math1.flatMap(u=>u.oaIds)).size,20)
console.log("Programas Matemática: distribución anual comprobada y relación muchos a muchos")


// Cross-tool selection contract across the entire catalogue (including compatible English proposals).
const {selectPlannerScope,plannerHorizonChange,planningDates,plannerEndDate,buildLessonSchedule,validateLessonSchedule,generationProgress}=await import("../lib/planner-selection.ts")
const {CHILE_REGIONS}=await import("../lib/chile-school-calendar.ts")
const catalogue=json("data/mineduc/index.json").niveles.filter(n=>["basica","media"].includes(n.id)).flatMap(n=>n.files.map(row=>({nivel:n.id,row})))
assert.equal(catalogue.length,188)
for(const {nivel,row} of catalogue){
  const raw=json("data/mineduc/"+row.path)
  const curso=String(row.curso).replace("_basico","° Básico").replace("_medio","° Medio")
  const registered=getAvailableAsignaturas(nivel,curso).find(a=>getCurriculumRecord(nivel,curso,a)?.sourceFile==="data/mineduc/"+row.path)
  assert.ok(registered,row.path+" must be exposed in the UI")
  const state={nivel,curso,asignatura:registered}
  const snapshot=getCurriculumSnapshot(state)
  assert.ok(snapshot.units.length && snapshot.objectives.length,row.path)
  for(const unit of snapshot.units){
    const selected=resolveCurricularSelection(state,unit.id)
    assert.ok(selected.validUnit,row.path)
    assert.deepEqual(selected.all.map(o=>o.id).sort(),[...unit.oaIds].sort(),row.path)
    for(const horizon of ["diaria","semanal","quincenal","mensual","semestral","anual"]){
      const scope=selectPlannerScope(state,horizon,unit.id,[...snapshot.objectives.map(o=>o.id),"FAKE-OA"])
      assert.equal(scope.unidadId,unit.id)
      assert.deepEqual(scope.selectedOAIds.sort(),[...unit.oaIds].sort(),row.path+" "+horizon)
    }
    const code=selected.all[0].codigoOficial || selected.all[0].id
    assert.equal(resolveCurricularSelection(state,unit.id,[code]).picked[0].id,selected.all[0].id)
    assert.equal(resolveCurricularSelection(state,unit.id,["FAKE-OA"]).invalidIds.length,1)
  }
  assert.equal(resolveCurricularSelection(state,"invented-unit").validUnit,false)
}
const chemistry={nivel:"media",curso:"1° Medio",asignatura:"Química"}
const chemUnits=getPlannerUnits(chemistry)
assert.equal(resolveCurricularSelection(chemistry,chemUnits[0].id,["CN1M OA 20"]).invalidIds.length,1)
assert.ok(buildCurriculumSequence(chemistry).includes("CN1M OA 20"))
assert.ok(buildSupplementalCurriculumContext(chemistry).includes("cotejo"))
const weeks=Array.from({length:12},(_,i)=>({key:"w"+i,dates:["2026-03-02","2026-03-03","2026-03-04","2026-03-05","2026-03-06"],oaIds:[]}))
const ids=chemUnits.flatMap(u=>u.oaIds)
const filled=suggestCurriculumWeeks(chemistry,weeks,ids,4)
assert.ok(filled.every(w=>w.oaIds.length))
assert.deepEqual([...new Set(filled.flatMap(w=>w.oaIds))].sort(),[...new Set(ids)].sort())
const manual=weeks.map((w,i)=>i===0?{...w,oaIds:[ids.at(-1)]}:w)
assert.deepEqual(suggestCurriculumWeeks(chemistry,manual,ids,4)[0],manual[0])
const cpc={nivel:"media",curso:"3° Medio",asignatura:"Ciencias para la Ciudadanía"}
const cpcUnits=getPlannerUnits(cpc)
assert.equal(new Set(cpcUnits.map(u=>u.moduleId)).size,4)
assert.deepEqual(suggestCurriculumWeeks(cpc,weeks,cpcUnits.flatMap(u=>u.oaIds),4),weeks)
const oneModule=cpcUnits.filter(u=>u.moduleId===cpcUnits[0].moduleId).flatMap(u=>u.oaIds)
assert.ok(suggestCurriculumWeeks(cpc,weeks,oneModule,4).every(w=>w.oaIds.length))
const {resolveToolCurriculum}=await import("../lib/planner-oa-bridge.ts")
const local=resolveToolCurriculum({text:"Crea una evaluación de Química de 1° medio, unidad 4, OA 20"})
assert.ok(local.ok)
assert.deepEqual(local.codes,["CN1M OA 20"])
assert.equal(resolveToolCurriculum({text:"Rúbrica de Química"}).ok,false)
assert.equal(resolveToolCurriculum({text:"Química 1° medio unidad 1 OA 20"}).ok,false)
assert.equal(resolveToolCurriculum({text:"Ciencias para la Ciudadanía 3° medio unidad 1"}).ok,false)
assert.equal(resolveToolCurriculum({text:"Química 1° medio y 2° medio"}).ok,false)
console.log("PASS cross-tool curriculum: 188 selections, code/ID resolution, weekly distribution, modular safeguards and ChatClaw scope")

const english1={nivel:"media",curso:"1° Medio",asignatura:"Inglés"}
const englishUnits=getPlannerUnits(english1)
assert.deepEqual(englishUnits.map(u=>u.label),["Unidad 1 · Jobs","Unidad 2 · Education and lifelong learning","Unidad 3 · The arts","Unidad 4 · Traditions and festivities"])
assert.ok(englishUnits.every(u=>u.thematicFocus&&u.oaIds.length===16))
assert.ok(buildCurriculumSequence(english1,englishUnits[2].oaIds,englishUnits[2].id).includes("The arts"))
assert.ok(!buildCurriculumSequence(english1,englishUnits[2].oaIds,englishUnits[2].id).includes("Jobs"))
for(const course of ["Sala Cuna Menor (0 a 1 año)","Sala Cuna Mayor (1 a 2 años)","Medio Menor (2 a 3 años)","Medio Mayor (3 a 4 años)","NT1 - Pre Kinder (4-5 años)","NT2 - Kinder (5-6 años)"]){
 const subjects=getAvailableAsignaturas("parvularia",course)
 assert.equal(subjects.length,8,course)
 for(const asignatura of subjects){
  const state={nivel:"parvularia",curso:course,asignatura}
  assert.deepEqual(getPlannerUnits(state).flatMap(u=>u.oaIds).sort(),getPlannerOAOptions(state).map(o=>o.id).sort(),course+" "+asignatura)
 }
}
const base={...english1,tiempoPlanificacion:"diaria",unidadId:englishUnits[0].id,selectedOAIds:englishUnits[0].oaIds,periodoId:"diaria",mes:"marzo",fechaInicioPlanificacion:"2027-05-03",fechaFinPlanificacion:"2027-05-03",fechaInicioParvularia:"2027-05-03",fechaFinParvularia:"2027-05-03",sesiones:1,anioPlanificacion:2026,weeklyOAPlan:[],sessionDates:[]}
const monthly=plannerHorizonChange(base,"mensual")
assert.equal(monthly.periodoId,"mayo");assert.equal(monthly.anioPlanificacion,2027)
assert.equal(monthly.unidadId,base.unidadId)
assert.equal(plannerHorizonChange(base,"semanal").fechaFinPlanificacion,"2027-05-09")
assert.equal(plannerHorizonChange(base,"quincenal").fechaFinPlanificacion,"2027-05-17")
for(const [region] of CHILE_REGIONS){
 const dates=planningDates("2027-05-03","2027-05-09","semanal",{region,school:true})
 assert.ok(dates.length>0&&dates.length<=5,String(region))
 const sessions=buildLessonSchedule(dates,7)
 assert.ok(validateLessonSchedule(dates,7,sessions))
 assert.equal(validateLessonSchedule(dates,7,Array(7).fill("2027-05-08")),false)
}
assert.deepEqual(planningDates("2027-05-08","2027-05-08","diaria",{school:true}),[])
assert.deepEqual(planningDates("2027-05-03","2027-05-17","semanal",{school:true}),[])
assert.equal(generationProgress(6,"running",false)<100,true)
assert.equal(generationProgress(6,"completed",false)<100,true)
assert.equal(generationProgress(6,"completed",true),100)
assert.equal(generationProgress(6,"failed",true)<100,true)
console.log("PASS planner: all 188 course/subject scopes across six horizons; 48 early-years nuclei; calendar/session/progress contracts")
