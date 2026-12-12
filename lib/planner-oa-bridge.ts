import { getPlannerOAOptions, getPlannerSummary, getPlannerUnits, buildSelectedOAContext, buildSupplementalCurriculumContext, resolveCurricularSelection } from "@/lib/planificador-curriculum"
import { getAvailableAsignaturas, normalizeAsignatura, type NivelKey, type OA } from "@/lib/mineduc-oa"
import { OA_SYNONYMS } from "@/lib/planner-oa-synonyms"

interface CurriculumState {
  nivel: NivelKey
  curso: string
  asignatura: string
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ]+/g, " ")
    .trim()
}

function keywords(value: string) {
  const source = normalize(value).split(/\s+/).filter((token) => token.length >= 4 && !["para","sobre","como","esta","este","estos","estas","curso","medio","basico","unidad","genera","crear","clase","planificacion","preguntas","rubrica"].includes(token))
  const expanded = new Set(source)
  for (const token of source) {
    if (token.endsWith("es") && token.length > 5) expanded.add(token.slice(0, -2))
    if (token.endsWith("s") && token.length > 4) expanded.add(token.slice(0, -1))
    for (const [root, related] of Object.entries(OA_SYNONYMS)) {
      if (token === root || related.includes(token)) {
        expanded.add(root)
        related.forEach((item) => expanded.add(item))
      }
    }
  }
  return expanded
}

function relevance(oa: OA, query: Set<string>) {
  const corpus = keywords(`${oa.codigoOficial || ""} ${oa.texto} ${(oa.ejes || []).join(" ")} ${(oa.habilidades || []).join(" ")} ${oa.unidadNombre || ""} ${oa.ambito || ""} ${oa.nucleo || ""}`)
  let score = 0
  for (const token of query) if (corpus.has(token)) score += token.length >= 7 ? 3 : 1
  return score
}

export function resolveOAConnection(params: {
  state: CurriculumState
  unidadId?: string
  selectedOAIds?: string[]
  userText: string
}) {
  const all = getPlannerOAOptions(params.state, params.unidadId || undefined)
  const selectedIds = new Set(params.selectedOAIds || [])
  const manuallySelected = all.filter((oa) => selectedIds.has(oa.id) || (!!oa.codigoOficial && selectedIds.has(oa.codigoOficial)))
  const query = keywords(params.userText)
  const ranked = all
    .map((oa) => ({ oa, score: relevance(oa, query) }))
    .sort((a, b) => b.score - a.score)
  const automatic = selectedIds.size
    ? []
    : ranked.filter((item) => item.score > 0).slice(0, params.state.nivel === "parvularia" ? 3 : 4).map((item) => item.oa)
  const resolved = manuallySelected.length ? manuallySelected : automatic
  const summary = getPlannerSummary(params.state)

  return {
    state: params.state,
    unidadId: params.unidadId,
    all,
    resolved,
    resolvedOAIds: resolved.map((oa) => oa.id),
    manuallySelected: manuallySelected.length > 0,
    autoSelected: automatic.length > 0,
    summary,
  }
}

export function buildConnectedOAContext(params: ReturnType<typeof resolveOAConnection>) {
  if (!params.resolved.length) {
    return `CONEXIÓN OA LOCAL: la base curricular local contiene ${params.summary.oas} OA para esta combinación, pero no se seleccionó ni detectó uno pertinente. No inventes códigos ni textos oficiales. Indica al docente que puede seleccionar OA desde el panel.`
  }

  const mode = params.manuallySelected ? "seleccionados manualmente por el docente" : "sugeridos automáticamente desde la base OA local según el contexto"
  return [
    `CONEXIÓN OA LOCAL ACTIVA: ${params.resolved.length} OA ${mode}.`,
    "Usa exclusivamente estos OA oficiales como respaldo curricular. No inventes OA adicionales:",
    buildSelectedOAContext(params.state, params.resolvedOAIds, params.unidadId || undefined),
  ].join("\n")
}


/** Resolve only an unambiguous school course and registered subject, before calling any LLM. */
export function resolveToolCurriculum(input: {course?:string;subject?:string;text:string;unitId?:string;oaIds?:string[]}) {
  const missing = (reason:string) => ({ok:false as const,reason,context:"SIN RESPALDO CURRICULAR LOCAL: "+reason+". El material será una propuesta general. No inventes OA, códigos, unidades ni indicadores oficiales."})
  const text = normalize(input.text)
  const explicit = normalize(input.course||"")
  const courseMatches=[...text.matchAll(/\b([1-8])\s*(?:o|er|ro|do|to|mo|vo)?\s*(basico|medio)\b/g)]
  const matches = [...new Set(courseMatches.map(m=>m[1]+" "+m[2]))]
  if (matches.length>1) return missing("Hay más de un curso; indica uno")
  const courseText = matches[0] || explicit || (text.match(/\b(?:nt1|nt2|prekinder|pre kinder|kinder|sala cuna menor|sala cuna mayor|medio menor|medio mayor)\b/)?.[0]||"")
  const grade=courseText.match(/\b([1-8])\s*(?:o|er|ro|do|to|mo|vo)?\s*(basico|medio)\b/)
  const early=/^(?:nt[12]|prekinder|pre kinder|kinder|sala cuna menor|sala cuna mayor|medio menor|medio mayor)$/.test(courseText)
  if ((!grade&&!early)||(grade?.[2]==="medio"&&Number(grade[1])>4)) return missing("Falta el curso específico")
  const nivel:NivelKey = early?"parvularia":grade?.[2]==="medio"?"media":"basica"
  const curso=early?courseText:grade![1]+"° "+(nivel==="media"?"Medio":"Básico")
  const subjects=getAvailableAsignaturas(nivel,curso)
  const exact=input.subject && subjects.find(s=>normalize(s)===normalize(normalizeAsignatura(input.subject!,nivel)))
  const mentioned=subjects.filter(s=>{const n=normalize(s);return n.length>=4&&(" "+text+" ").includes(" "+n+" ")})
  const longest=mentioned.filter(s=>!mentioned.some(other=>other!==s&&normalize(other).includes(normalize(s))))
  const asignatura=longest.length===1?longest[0]:longest.length>1?"":exact||""
  if(!asignatura)return missing("Falta una asignatura inequívoca del catálogo")
  const state={nivel,curso,asignatura}
  const selection=resolveCurricularSelection(state,input.unitId,input.oaIds||[])
  if(!selection.validUnit||selection.invalidIds.length)return missing("La unidad o los OA no corresponden a la asignatura y curso")
  const canonical=input.oaIds?.length ? selection.picked : []
  const explicitCodes=selection.all.filter(o=>o.codigoOficial&&(" "+text+" ").includes(" "+normalize(o.codigoOficial)+" "))
  const units=getPlannerUnits(state)
  const explicitUnit=text.match(/\bunidad\s+([1-9])\b/)
  const candidates=explicitUnit?units.filter(u=>new RegExp("(?:^| · )Unidad "+explicitUnit[1]+"(?: ·|$)").test(u.label)):[]
  if(!input.unitId&&explicitUnit&&candidates.length!==1)return missing("La unidad solicitada es ambigua o no existe; indica el módulo o eje")
  const unitId=input.unitId||candidates[0]?.id
  const selected=resolveCurricularSelection(state,unitId,canonical.length?canonical.map(o=>o.id):explicitCodes.map(o=>o.id))
  if(!selected.validUnit||selected.invalidIds.length)return missing("El OA no pertenece a la unidad solicitada")
  const requestedNumber=text.match(/\boa\s*0?([0-9]{1,2})\b/)
  const numbered=requestedNumber&&!selected.picked.length?selected.all.filter(o=>Number(o.codigoOficial?.match(/\d+$/)?.[0])===Number(requestedNumber[1])):[]
  if(requestedNumber&&!selected.picked.length&&numbered.length!==1)return missing("El número de OA no es inequívoco en la selección")
  const resolved=selected.picked.length?selected.picked:numbered.length?numbered:resolveOAConnection({state,unidadId:unitId,userText:input.text}).resolved
  if(!resolved.length)return missing("No se encontraron OA pertinentes")
  return {ok:true as const,state,unitId,oaIds:resolved.map(o=>o.id),codes:resolved.map(o=>o.codigoOficial||o.id),context:[
    "CONTEXTO MINEDUC LOCAL. Usa exclusivamente los OA recuperados y distingue los indicadores propuestos de los cotejados.",
    buildSelectedOAContext(state,resolved.map(o=>o.id),unitId),
    buildSupplementalCurriculumContext(state)
  ].filter(Boolean).join("\n\n")}
}
