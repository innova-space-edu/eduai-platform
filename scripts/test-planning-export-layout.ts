import { strict as assert } from "node:assert"
import { unzipSync, strFromU8 } from "fflate"
import { RESOURCE_TEMPLATES, normalizeResourceOptions, parseResourceDraft, renderResourceDocument, isCleanResourceDocument, resourcePrompt, type ResourceIntent } from "../lib/educador-resource-templates"
import { exportCleanClassPlanningPdf, exportCleanResourcePdf } from "../lib/clean-class-planning-pdf"
import { parseClassDraft, renderClassPlanning, PLANNING_CREDIT, classDraftPrompt } from "../lib/clean-class-planning"
import { buildShortSchoolChronogram, isShortSchoolChronogram, isSchoolPlanningMacro, getSchoolPlanningPeriodLabel } from "../lib/school-planning-template"
import { exportPlanningPdf } from "../lib/planning-pdf"
import { exportSchoolPlanningPdf } from "../lib/school-planning-pdf"
import { exportParvulariaPlanningPdf } from "../lib/parvularia-planning-pdf"
import { buildVisualPlanningDocx } from "../lib/planning-visual-docx"

function checkPdf(doc: Awaited<ReturnType<typeof exportPlanningPdf>>, label: string, tokens: string[]) {
  assert(doc.getNumberOfPages() > 1, label + ": long cell should paginate")
  const raw = doc.output()
  for (const token of tokens) assert(raw.includes(token), label + ": missing " + token)
  console.log("[planning-export] " + label + ": " + doc.getNumberOfPages() + " pages; all sentinels preserved")
}

async function main() {
  const meta={profesor:"Docente de prueba",curso:"1° Medio",asignatura:"Artes Visuales",unidad:"Arte digital",duracion:45,sesiones:1,fechas:["2026-12-02"]}
  const oas=[{id:"ar1",codigoOficial:"AR1M OA 03",texto:"Crear proyectos visuales."}]
  const raw={indicadores:[{oaId:"ar1",texto:"Expresa una intención artística."}],sesiones:[{objetivo:"Crear un collage con intención expresiva.",introduccion:"Activar conocimientos previos.",desarrollo:"Crear y revisar un collage digital.",finalizacion:"Compartir y reflexionar.",ticketTipo:"salida",ticket:"¿Qué recurso visual utilizaste?",nee:"Entregar instrucciones breves y un ejemplo visual.",minutos:[9,27,9]}]}
  const draft=parseClassDraft(JSON.stringify(raw),meta,oas)
  const text=renderClassPlanning(meta,oas,draft)
  assert(text.endsWith(PLANNING_CREDIT))
  assert(text.includes("Docente de prueba")&&text.includes("AR1M OA 03")&&text.includes("2026-12-02"))
  assert(!/dashboard|Presenton|certificad|rúbrica|<br>/i.test(text))
  assert.throws(()=>parseClassDraft(JSON.stringify({...raw,dashboard:"extra"}),meta,oas))
  assert.throws(()=>parseClassDraft(JSON.stringify({...raw,indicadores:[{oaId:"fake",texto:"Indicador"}]}),meta,oas))
  assert.throws(()=>parseClassDraft(JSON.stringify({...raw,sesiones:[{...raw.sesiones[0],minutos:[9,25,9]}]}),meta,oas))
  assert.throws(()=>parseClassDraft(JSON.stringify({...raw,sesiones:[{...raw.sesiones[0],nee:"Certificada por MINEDUC"}]}),meta,oas))
  assert(classDraftPrompt(meta,oas,"","Clase","Arte digital").includes("solamente con un objeto JSON"))
  const daily=await exportCleanClassPlanningPdf(text,false)
  assert(daily.output().includes(PLANNING_CREDIT)&&daily.output().includes("Docente de prueba"))
  const dates=["2027-05-03","2027-05-06","2027-05-10","2027-05-17"]
  const rows=buildShortSchoolChronogram(dates,["ar1"],"u4")
  assert.deepEqual(rows.flatMap(w=>w.dates),dates)
  assert.equal(rows.length,3)
  assert(rows.every(w=>w.unitIds?.[0]==="u4"&&w.oaIds[0]==="ar1"))
  assert.deepEqual(buildShortSchoolChronogram(["2027-05-31","2027-06-01"],["ar1"]).map(w=>w.month),["mayo","junio"])
  for(const horizon of ["diaria","semanal","quincenal","mensual","semestral","anual"] as const){
    assert.equal(isShortSchoolChronogram(horizon)||isSchoolPlanningMacro(horizon),horizon!=="diaria")
    assert(getSchoolPlanningPeriodLabel(horizon,"mayo").length>0)
  }
  console.log("[planning-export] daily strict schema and credit; six horizon routing and short chronogram dates OK")
  const resourceMeta={...meta,contexto:"Elaborar un collage digital"}
  const resourceOptions=normalizeResourceOptions({criteria:4,levels:4})
  for(const intent of Object.keys(RESOURCE_TEMPLATES) as ResourceIntent[]){
    const schema=intent==="rubrica"?[{columns:["OA","Criterio","Logrado","Adecuado","En proceso","Inicial"],min:4}]:RESOURCE_TEMPLATES[intent].sections
    const fixture={objetivo:"Evaluar el trabajo realizado.",nee:"Usar apoyo visual y retroalimentación breve.",tables:schema.map(section=>Array.from({length:section.min},(_,i)=>section.columns.map((c,j)=>c==="OA"?"ar1":"Texto observable "+(i+1)+"."+j)))}
    const parsed=parseResourceDraft(JSON.stringify(fixture),intent,resourceOptions,oas)
    const output=renderResourceDocument(intent,resourceOptions,resourceMeta,oas,parsed)
    assert(isCleanResourceDocument(output),intent)
    assert(output.endsWith(PLANNING_CREDIT)&&output.includes("AR1M OA 03")&&output.includes("Docente de prueba"),intent)
    assert.throws(()=>parseResourceDraft(JSON.stringify({...fixture,extra:"no"}),intent,resourceOptions,oas))
    assert.throws(()=>parseResourceDraft(JSON.stringify({...fixture,tables:[]}),intent,resourceOptions,oas))
    assert(resourcePrompt(intent,resourceOptions,resourceMeta,oas,"Arte").includes("JSON"))
    const pdf=await exportCleanResourcePdf(output,false)
    assert(pdf.output().includes(PLANNING_CREDIT),intent+" missing credit")
    if(intent==="rubrica"){
      assert(output.includes("Puntaje máximo: 16 puntos"))
      assert(pdf.internal.pageSize.getWidth()>pdf.internal.pageSize.getHeight())
      const broken=structuredClone(fixture);broken.tables[0][0][0]="fake"
      assert.throws(()=>parseResourceDraft(JSON.stringify(broken),intent,resourceOptions,oas))
      const repeated=structuredClone(fixture);repeated.tables[0][0][3]=repeated.tables[0][0][2]
      assert.throws(()=>parseResourceDraft(JSON.stringify(repeated),intent,resourceOptions,oas))
    }
  }
  assert.deepEqual(normalizeResourceOptions({criteria:999,levels:8}),{criteria:10,levels:4})
  console.log("[planning-export] 16 clean resource templates, canonical OA, exact credit, rubric landscape and score verified")
  const huge = "Actividad con materiales concretos y observaciones. ".repeat(180)
  const generic = "| HUNO | HDOS | HTRES | HCUATRO | HCINCO | HSEIS | HSIETE |\n|---|---|---|---|---|---|---|\n| " + huge + " FINGENERICO | DOS | TRES | CUATRO | CINCO | SEIS | FINSEPTIMA |"
  checkPdf(await exportPlanningPdf({ title: "Prueba de siete columnas" }, generic, false), "general", ["FINGENERICO", "FINSEPTIMA", "HSIETE"])
  const school = "| SEMANA / FECHA | OA | INDICADORES DE EVALUACIÓN | OBJETIVO DE LA CLASE |\n|---|---|---|---|\n| Semana 1 | " + huge + " FINOA | Indicador | FINOBJETIVO |\n| Semana 2 | OA | Indicador | FINCRONOGRAMA |"
  checkPdf(await exportSchoolPlanningPdf({ year: 2026, periodLabel: "Planificación mensual", professor: "Docente", subject: "Matemática", hours: "4", course: "2 medio", preferContentRows: true }, school, false), "institutional", ["FINOA", "FINOBJETIVO", "FINCRONOGRAMA",PLANNING_CREDIT])
  const preschool = JSON.stringify({ titulo: "Planificación semanal", nivelEducativo: "NT1", objetivoAprendizaje: huge + " FINRESUMEN", filas: [{ jornada: "Jornada uno", ambitoNucleo: "Exploración", objetivosAprendizajes: "OA", experienciaAprendizaje: "Inicio: " + huge + " Desarrollo: " + huge + " Finalización: FINEXPERIENCIA", orientacionesRelevantes: "Orientaciones", rolEquipoFamilia: "Familia", recursos: "Recursos", evaluacion: "FINEVALUACION" }] })
  checkPdf(await exportParvulariaPlanningPdf(preschool, false), "preschool", ["FINRESUMEN", "FINEXPERIENCIA", "FINEVALUACION"])
  const dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2ioAAAAASUVORK5CYII="
  const archive = unzipSync(buildVisualPlanningDocx([{ width: 794, height: 1123, dataUrl }, { width: 1248, height: 816, dataUrl }]))
  const xml = strFromU8(archive["word/document.xml"])
  assert.equal((xml.match(/<wp:inline /g) || []).length, 2)
  assert.equal((xml.match(/<w:sectPr>/g) || []).length, 2)
  assert(xml.includes('w:w="11910" w:h="16845"'))
  assert(xml.includes('w:w="18720" w:h="12240" w:orient="landscape"'))
  assert(archive["word/media/page1.png"] && archive["word/media/page2.png"])
  assert(strFromU8(archive["word/_rels/document.xml.rels"]).includes('Target="media/page2.png"'))
  assert.throws(() => buildVisualPlanningDocx([]))
  assert.throws(() => buildVisualPlanningDocx([{ width: 794, height: 1123, dataUrl: "data:text/plain;base64,AAAA" }]))
  console.log("[planning-export] native DOCX, two page orientations, invalid input rejection OK")
}
main().catch(error => { console.error(error); process.exitCode = 1 })
