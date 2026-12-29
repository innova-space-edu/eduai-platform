// Strict document contract: only pedagogical content is generated. Metadata and OA are local.
export const CLASS_PLANNING_REVISION = "clean-class-v1"
export const PLANNING_CREDIT = "Generado por Eduai Platform . 2026"
export type ClassOA = {id:string;codigoOficial?:string;texto:string}
export type ClassSession = {objetivo:string;introduccion:string;desarrollo:string;finalizacion:string;ticketTipo:"entrada"|"salida";ticket:string;nee:string;minutos:[number,number,number]}
export type ClassDraft = {indicadores:{oaId:string;texto:string}[];sesiones:ClassSession[]}
export type ClassMeta = {profesor:string;curso:string;asignatura:string;unidad?:string;duracion:number;sesiones:number;fechas:string[]}
const norm=(x:string)=>x.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
function plain(value:unknown, max:number, label:string) {
  if(typeof value!=="string")throw Error("Falta "+label)
  const s=value.trim()
  if(!s||s.length>max||/[\x00-\x08\x0b-\x1f]|[\r\n]|<[^>]*>|[\x60]|[|]|[\u2500-\u257f]|(?:\+-{3,})|(?:\*\*|__)/u.test(s))throw Error("Formato inválido en "+label)
  if(/\b(?:certificad[ao]|avalad[ao]|aprobado por mineduc|dashboard de gestion|presenton pro|design engine)\b/.test(norm(s)))throw Error("Afirmación o decoración no permitida en "+label)
  return s
}
function exact(value:unknown,keys:string[],label:string):Record<string,unknown>{
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Falta "+label)
  const o=value as Record<string,unknown>
  if(Object.keys(o).length!==keys.length||keys.some(k=>!Object.hasOwn(o,k)))throw Error("Campos incorrectos en "+label)
  return o
}
export function classDraftSchema(meta:ClassMeta,oaCount:number):Record<string,unknown>{
  const string={type:"string"}
  return {type:"object",additionalProperties:false,required:["indicadores","sesiones"],properties:{
    indicadores:{type:"array",minItems:Math.max(1,oaCount),maxItems:Math.max(8,oaCount*3),items:{type:"object",additionalProperties:false,required:["oaId","texto"],properties:{oaId:string,texto:string}}},
    sesiones:{type:"array",minItems:meta.sesiones,maxItems:meta.sesiones,items:{type:"object",additionalProperties:false,required:["objetivo","introduccion","desarrollo","finalizacion","ticketTipo","ticket","nee","minutos"],properties:{
      objetivo:string,introduccion:string,desarrollo:string,finalizacion:string,ticketTipo:{type:"string",enum:["entrada","salida"]},ticket:string,nee:string,minutos:{type:"array",minItems:3,maxItems:3,items:{type:"integer",minimum:1}}
    }}}
  }}
}
export function parseClassDraft(raw:string,meta:ClassMeta,oas:ClassOA[]):ClassDraft{
  const d=exact(JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,"")),["indicadores","sesiones"],"planificación")
  const ids=new Set(oas.map(o=>o.id))
  if(!Array.isArray(d.indicadores)||!d.indicadores.length||d.indicadores.length>Math.max(8,oas.length*3))throw Error("Cantidad de indicadores inválida")
  const indicadores=d.indicadores.map(value=>{
    const i=exact(value,["oaId","texto"],"indicador")
    if(typeof i.oaId!=="string"||!ids.has(i.oaId))throw Error("Indicador fuera de los OA seleccionados")
    return {oaId:i.oaId,texto:plain(i.texto,240,"indicador")}
  })
  if(oas.some(o=>!indicadores.some(i=>i.oaId===o.id)))throw Error("Faltan indicadores para OA seleccionados")
  if(!Array.isArray(d.sesiones)||d.sesiones.length!==meta.sesiones)throw Error("Cantidad de sesiones incorrecta")
  const sesiones=d.sesiones.map(value=>{
    const s=exact(value,["objetivo","introduccion","desarrollo","finalizacion","ticketTipo","ticket","nee","minutos"],"sesión")
    if(s.ticketTipo!=="entrada"&&s.ticketTipo!=="salida")throw Error("Tipo de ticket inválido")
    if(!Array.isArray(s.minutos)||s.minutos.length!==3||!s.minutos.every(n=>Number.isInteger(n)&&n>0)||s.minutos.reduce((a,b)=>a+b,0)!==meta.duracion)throw Error("La duración de las etapas no coincide con la sesión")
    return {objetivo:plain(s.objetivo,260,"objetivo de clase"),introduccion:plain(s.introduccion,520,"introducción"),desarrollo:plain(s.desarrollo,1100,"desarrollo"),finalizacion:plain(s.finalizacion,520,"finalización"),ticketTipo:s.ticketTipo,ticket:plain(s.ticket,400,"ticket"),nee:plain(s.nee,650,"adaptación NEE"),minutos:s.minutos as [number,number,number]} as ClassSession
  })
  return {indicadores,sesiones}
}
function cell(s:string){return s.replace(/\r?\n/g," ").replace(/\\/g,"＼").replace(/\|/g,"｜").replace(/[<>]/g,c=>c==="<"?"‹":"›").replace(/[*`]/g,"").trim()}
function table(rows:string[][]){return rows.map(r=>"| "+r.map(cell).join(" | ")+" |").join("\n")}
export function renderClassPlanning(meta:ClassMeta,oas:ClassOA[],draft:ClassDraft){
  const oaById=new Map(oas.map(o=>[o.id,o.codigoOficial||o.id]))
  const formatDate=(d:string)=>/^\d{4}-\d{2}-\d{2}$/.test(d)?d:""
  const dates=[...new Set(meta.fechas)].map(formatDate).filter(Boolean)
  const dateRange=dates.length?dates[0]+(dates.length>1?" al "+dates.at(-1):""):"Fecha no indicada"
  const out=["# Planificación docente","",table([["Docente","Curso","Asignatura"],["---","---","---"],[meta.profesor||"No indicado",meta.curso,meta.asignatura]]),"",table([["Tiempo de ejecución","Fecha de ejecución"],["---","---"],[meta.sesiones+" sesión(es) de "+meta.duracion+" min · Total: "+meta.sesiones*meta.duracion+" min",dateRange]]),"",
    "## Objetivos de Aprendizaje","",...(meta.unidad?["Unidad: "+cell(meta.unidad),""]:[]),...oas.map(o=>"- **"+cell(o.codigoOficial||o.id)+":** "+cell(o.texto)),"",
    "## Indicadores de evaluación o progreso","",table([["OA","Indicador pedagógico propuesto"],["---","---"],...draft.indicadores.map(i=>[oaById.get(i.oaId)||i.oaId,i.texto])]),""]
  draft.sesiones.forEach((s,i)=>{
    if(meta.sesiones>1)out.push("### Sesión "+(i+1)+(formatDate(meta.fechas[i]||"")?" · "+meta.fechas[i]:""),"")
    out.push("## Objetivo de clase","",s.objetivo,"",
      table([["Etapa","Tiempo","Actividad"],["---","---","---"],["Introducción",s.minutos[0]+" min",s.introduccion],["Desarrollo",s.minutos[1]+" min",s.desarrollo],["Finalización",s.minutos[2]+" min",s.finalizacion]]),"",
      "## Ticket de "+s.ticketTipo,"",s.ticket,"","## Adaptación NEE","",s.nee,"")
  })
  return [...out,PLANNING_CREDIT].join("\n").trim()
}
export function classDraftPrompt(meta:ClassMeta,oas:ClassOA[],context:string,profile:string,unitContext:string){
  return [
    "Eres un planificador docente chileno. Responde solamente con un objeto JSON válido, sin Markdown, sin HTML, sin cuadros ASCII, sin emojis, sin afirmaciones de certificación, sin secciones adicionales. El sistema añadirá los datos generales, OA textuales, fechas y crédito.",
    "Genera actividades concretas, aplicables y concisas. El ticket se incluye en los minutos de la introducción o finalización, no añade tiempo. Los apoyos NEE son orientaciones prácticas por barreras observables; no inventes diagnósticos ni nombres. Recursos y mediación se integran dentro de las actividades. No agregues rúbricas, propósito separado, observaciones, dashboard ni materiales como sección.",
    "Respeta estrictamente los OA locales. Indicadores propuestos, no citas ministeriales. Incluye al menos uno por OA seleccionado, hasta tres si es necesario. Cada sesión tiene un objetivo de clase medible. Cada etapa tiene minutos positivos que suman exactamente la duración.",
    "Datos: "+JSON.stringify({curso:meta.curso,asignatura:meta.asignatura,unidad:meta.unidad,duracion:meta.duracion,sesiones:meta.sesiones,fechas:meta.fechas,oas:oas.map(o=>({id:o.id,codigo:o.codigoOficial||o.id,texto:o.texto}))}),
    "Contexto de unidad: "+unitContext,
    "Enfoque metodológico (aplícalo dentro de las etapas, nunca añadas secciones): "+profile,
    "Contexto del docente: "+context,
    'Esquema exacto: {"indicadores":[{"oaId":"ID LOCAL EXACTO","texto":"indicador observable"}],"sesiones":[{"objetivo":"objetivo","introduccion":"acción concreta","desarrollo":"acción concreta","finalizacion":"acción concreta","ticketTipo":"salida","ticket":"pregunta breve","nee":"apoyo concreto","minutos":[9,27,9]}]}. Repite una entrada de sesiones por cada sesión solicitada. Ajusta los minutos reales, no copies el ejemplo. Solo texto plano en campos, sin saltos de línea.'
  ].join("\n\n")
}
