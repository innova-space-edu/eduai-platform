import { PLANNING_CREDIT, type ClassOA } from "@/lib/clean-class-planning"
export const RESOURCE_REVISION="clean-resource-v3"
type Section={title:string;columns:string[];min:number;max:number;oa?:boolean}
const section=(title:string,columns:string[],min=1,max=8,oa=false):Section=>({title,columns,min,max,oa})
export const RESOURCE_TEMPLATES={
 rubrica:{label:"Rúbrica de evaluación",sections:[] as Section[],help:"Describe el producto, desempeño o actividad que deseas evaluar."},
 indicadores:{label:"Indicadores de evaluación o progreso",sections:[section("Indicadores propuestos",["OA","Indicador observable","Evidencia esperada"],1,30,true)],help:"Indica el desempeño que deseas observar."},
 guia:{label:"Guía de estudio",sections:[section("Conceptos clave",["Concepto","Explicación y ejemplo"],2,6),section("Actividades",["N°","Instrucción"],2,12),section("Comprobación del aprendizaje",["Pregunta","Respuesta orientativa para el docente"],1,6)],help:"Tema, dificultad y recursos disponibles."},
 tarea:{label:"Tarea para casa",sections:[section("Instrucciones y entrega",["Paso","Instrucción"],2,8),section("Criterios de evaluación",["OA","Criterio observable"],1,30,true)],help:"Producto esperado, recursos y plazo si se conoce."},
 carta:{label:"Comunicado a apoderados",sections:[section("Información para las familias",["Asunto","Detalle"],2,6)],help:"Motivo, destinatarios, fecha y datos confirmados. No inventar horarios ni nombres."},
 adaptacion:{label:"Adaptación NEE y diversificación",sections:[section("Orientaciones de apoyo",["Barrera observable","Ajuste pedagógico","Evidencia de progreso"],2,8)],help:"Describe barreras observables y apoyos disponibles, sin datos personales ni diagnósticos inventados."},
 interdisciplinario:{label:"Proyecto interdisciplinario",sections:[section("Integración de asignaturas",["Asignatura o aporte","Actividad propuesta"],2,6),section("Etapas y producto final",["Etapa","Actividad y evidencia"],2,8),section("Evaluación",["OA","Indicador"],1,30,true)],help:"Indica las otras asignaturas y el producto común. Solo los OA seleccionados se consideran verificados."},
 actividad:{label:"Actividad pedagógica",sections:[section("Desarrollo de la actividad",["Etapa","Instrucción y recurso"],2,8),section("Evaluación",["OA","Evidencia observable"],1,30,true)],help:"Tema, actividad y materiales disponibles."},
 secuencia:{label:"Secuencia didáctica",sections:[section("Secuencia de trabajo",["Etapa","Actividad","Evidencia"],2,12)],help:"Describe las etapas o el número de experiencias. Para un cronograma con fechas usa Planificación."},
 efemeride:{label:"Efeméride escolar",sections:[section("Contexto y actividades",["Momento","Actividad"],2,6)],help:"Indica la conmemoración y su fecha confirmada."},
 feria:{label:"Feria científica",sections:[section("Organización y etapas",["Etapa","Actividad","Responsable o rol"],3,10),section("Stands y recursos",["Stand o tema","Producto o recurso"],1,12),section("Seguridad",["Riesgo","Medida preventiva"],1,8),section("Evaluación",["OA","Indicador observable"],1,30,true)],help:"Tema, duración, cantidad de stands, recursos y público."},
 proyecto:{label:"Proyecto ABP / STEAM",sections:[section("Desafío y producto",["Elemento","Descripción"],2,4),section("Etapas y responsabilidades",["Etapa","Actividad","Evidencia"],3,10),section("Evaluación",["OA","Indicador observable"],1,30,true)],help:"Desafío, producto, participantes y recursos."},
 evento:{label:"Evento escolar",sections:[section("Programa",["Momento","Actividad","Responsable o rol"],2,12),section("Organización y prevención",["Aspecto","Acción"],2,8)],help:"Tipo de evento, participantes, lugar y fecha confirmados."},
 taller:{label:"Taller práctico",sections:[section("Estaciones o pasos",["Paso","Actividad","Materiales"],2,10),section("Seguridad y evaluación",["Aspecto","Orientación"],2,8)],help:"Producto, materiales reutilizables y duración."},
 campana:{label:"Campaña escolar",sections:[section("Acciones y comunicación",["Etapa","Acción","Evidencia de impacto"],2,10)],help:"Problema, público, mensaje y recursos."},
 salida:{label:"Salida pedagógica",sections:[section("Actividades antes, durante y después",["Etapa","Actividad","Evidencia"],3,8),section("Organización y seguridad",["Aspecto","Medida o requisito por confirmar"],2,8)],help:"Destino, propósito, duración y recursos; no inventar autorizaciones ni reservas."}
} satisfies Record<string,{label:string;sections:Section[];help:string}>
export type ResourceIntent=keyof typeof RESOURCE_TEMPLATES
export function isResourceIntent(value:unknown):value is ResourceIntent{return typeof value==="string"&&Object.hasOwn(RESOURCE_TEMPLATES,value)}

export type ActiveResourceIntent=Exclude<ResourceIntent,"carta">
type ResourceField={key:string;label:string;placeholder:string;required?:boolean;choices?:readonly string[]}
const field=(key:string,label:string,placeholder:string,required=false,choices?:readonly string[]):ResourceField=>({key,label,placeholder,required,choices})
export const RESOURCE_FORMS:Record<ActiveResourceIntent,readonly ResourceField[]>={
 rubrica:[field("product","Producto o desempeño a evaluar","Ej.: presentación oral sobre el agua",true),field("evaluation","Tipo de evaluación","",true,["Formativa","Sumativa","Autoevaluación","Coevaluación"]),field("focus","Aspectos que deseas evaluar","Ej.: claridad, evidencia y vocabulario")],
 indicadores:[field("performance","Desempeño esperado","Ej.: interpretar gráficos",true),field("evaluation","Momento de evaluación","",true,["Diagnóstica","Formativa","Sumativa"]),field("evidence","Evidencias o instrumentos","Ej.: observación, lista de cotejo")],
 guia:[field("topic","Tema de la guía","Ej.: proporcionalidad",true),field("difficulty","Nivel de dificultad","",true,["Inicial","Intermedio","Avanzado","Progresivo"]),field("exercises","Tipos de ejercicios","Ej.: problemas aplicados, selección múltiple"),field("materials","Recursos disponibles","Ej.: calculadora y cuaderno")],
 tarea:[field("deliverable","Producto o entrega","Ej.: informe de una página",true),field("modality","Modalidad de trabajo","",true,["Individual","Parejas","Grupal"]),field("deadline","Plazo confirmado","Ej.: próxima clase"),field("materials","Recursos disponibles","Ej.: cuaderno y textos")],
 adaptacion:[field("barriers","Barreras observables (sin datos personales)","Ej.: dificultad para seguir instrucciones extensas",true),field("supports","Apoyos y ajustes disponibles","Ej.: pictogramas y tiempo adicional",true),field("evidence","Evidencia de progreso","Ej.: completar subtareas con autonomía")],
 interdisciplinario:[field("theme","Tema común","Ej.: consumo responsable",true),field("subjects","Otras asignaturas participantes (referencia, sin OA verificados)","Ej.: Matemática y Artes",true),field("product","Producto interdisciplinario","Ej.: exposición de resultados",true),field("materials","Recursos y organización","Ej.: equipos mixtos")],
 actividad:[field("topic","Tema de la actividad","Ej.: propiedades de los materiales",true),field("strategy","Estrategia de aprendizaje","",true,["Exploración","Juego didáctico","Trabajo colaborativo","Resolución de problemas","Práctica guiada"]),field("materials","Materiales disponibles","Ej.: cartulinas"),field("evidence","Evidencia final","Ej.: comparación escrita")],
 secuencia:[field("topic","Tema de la secuencia","Ej.: lectura argumentativa",true),field("progression","Progresión o saberes previos","Ej.: identificar, comparar y producir",true),field("evidence","Producto o evidencia final","Ej.: texto argumentativo"),field("materials","Recursos disponibles","Ej.: artículos impresos")],
 efemeride:[field("commemoration","Conmemoración","Ej.: Día de la Tierra",true),field("date","Fecha confirmada","Ej.: 22 de abril"),field("purpose","Propósito pedagógico","Ej.: reflexionar sobre sostenibilidad",true),field("audience","Público y recursos","Ej.: estudiantes del curso")],
 feria:[field("theme","Tema de la feria","Ej.: energías renovables",true),field("audience","Participantes y público","Ej.: estudiantes de 1° medio",true),field("stands","Tipos de stands o demostraciones","Ej.: experimentos y maquetas"),field("venue","Lugar y recursos confirmados","Ej.: patio techado"),field("safety","Restricciones de seguridad","Ej.: sin llamas abiertas")],
 proyecto:[field("challenge","Pregunta guía o desafío","Ej.: ¿cómo reducir residuos?",true),field("product","Producto final","Ej.: prototipo de reciclaje",true),field("method","Enfoque","",true,["ABP","STEAM","ABP y STEAM"]),field("materials","Recursos y roles","Ej.: materiales reciclados y equipos")],
 evento:[field("event","Tipo y objetivo del evento","Ej.: encuentro lector",true),field("audience","Participantes y público","Ej.: comunidad escolar",true),field("date","Fecha confirmada","Ej.: 20 de mayo"),field("venue","Lugar, recursos y restricciones","Ej.: gimnasio, aforo por confirmar")],
 salida:[field("destination","Destino propuesto o confirmado","Ej.: museo de ciencias",true),field("purpose","Propósito pedagógico","Ej.: observar fenómenos físicos",true),field("date","Fecha o duración confirmada","Ej.: una mañana"),field("logistics","Transporte, accesibilidad y requisitos","Ej.: bus por confirmar; acceso universal"),field("safety","Prevención y restricciones","Ej.: supervisión por grupos")],
 taller:[field("product","Producto o habilidad del taller","Ej.: construir una maqueta",true),field("materials","Materiales y equipamiento","Ej.: papel, tijeras y pegamento",true),field("modality","Modalidad","",true,["Individual","Parejas","Grupal","Estaciones"]),field("safety","Precauciones y apoyos","Ej.: supervisión durante el corte")],
 campana:[field("problem","Problema que aborda la campaña","Ej.: uso responsable del agua",true),field("audience","Público objetivo","Ej.: comunidad escolar",true),field("message","Mensaje central","Ej.: reducir el consumo diario",true),field("channels","Canales y recursos","Ej.: afiches y exposiciones"),field("impact","Indicador de impacto","Ej.: participación por curso")]
}
export function isActiveResourceIntent(value:unknown):value is ActiveResourceIntent{return isResourceIntent(value)&&value!=="carta"}
export function normalizeResourceRequirements(intent:ActiveResourceIntent,value:unknown):Record<string,string>{
 const v=value&&typeof value==="object"&&!Array.isArray(value)?value as Record<string,unknown>:{}
 const result:Record<string,string>={}
 for(const f of RESOURCE_FORMS[intent]){
  const raw=v[f.key]
  if(typeof raw!=="string")continue
  const val=raw.replace(/[\x00-\x1f\x7f]/g," ").trim().slice(0,400)
  if(val&&(!f.choices||f.choices.includes(val)))result[f.key]=val
 }
 return result
}
export function resourceRequirementsError(intent:ActiveResourceIntent,value:unknown):string|null{
 const v=normalizeResourceRequirements(intent,value)
 for(const f of RESOURCE_FORMS[intent]){
  if(f.required&&!v[f.key])return "Completa «"+f.label+"»."
 }
 return null
}
export function resourceRequirementsText(intent:ActiveResourceIntent,value:unknown):string{
 const v=normalizeResourceRequirements(intent,value)
 return RESOURCE_FORMS[intent].filter(f=>v[f.key]).map(f=>f.label+": "+v[f.key]).join("\n")
}

export type ResourceOptions={criteria:number;levels:3|4;sectionRows?:Record<string,number>;requirements?:Record<string,string>;formVersion?:1}
export const RUBRIC_MIN_CRITERIA=2
export const RUBRIC_MAX_CRITERIA=10
export function normalizeResourceOptions(v:unknown,intent?:ResourceIntent):ResourceOptions{
 const o=(v&&typeof v==="object"?v:{}) as Partial<ResourceOptions>
 const normalized:ResourceOptions={criteria:typeof o.criteria==="number"&&Number.isInteger(o.criteria)?Math.min(RUBRIC_MAX_CRITERIA,Math.max(RUBRIC_MIN_CRITERIA,o.criteria)):4,levels:o.levels===3?3:4}
 if(intent&&intent!=="rubrica"&&o.sectionRows&&typeof o.sectionRows==="object"){
  const rows:Record<string,number>={}
  RESOURCE_TEMPLATES[intent].sections.forEach((section,i)=>{
   const count=o.sectionRows?.[String(i)]
   if(typeof count==="number"&&Number.isInteger(count)&&count>=section.min&&count<=section.max)rows[String(i)]=count
  })
  if(Object.keys(rows).length)normalized.sectionRows=rows
 }
 if(isActiveResourceIntent(intent)&&o.formVersion===1){normalized.formVersion=1;normalized.requirements=normalizeResourceRequirements(intent,o.requirements)}
 return normalized
}
export function resourceSelectionError(intent:ResourceIntent,options:ResourceOptions,oaCount:number):string|null{
 if(isActiveResourceIntent(intent)&&options.formVersion===1){const error=resourceRequirementsError(intent,options.requirements);if(error)return error}
 if(!oaCount||oaCount>30)return "Selecciona entre 1 y 30 OA curriculares válidos."
 if(intent==="rubrica")return oaCount>options.criteria?"Selecciona al menos un criterio por cada OA; aumenta los criterios o reduce los OA.":null
 for(const [i,section] of RESOURCE_TEMPLATES[intent].sections.entries()){
  const exact=options.sectionRows?.[String(i)]
  if(section.oa&&(oaCount>section.max||(exact!==undefined&&exact<oaCount)))return "La tabla «"+section.title+"» necesita al menos una fila por OA. Aumenta las filas o selecciona menos OA."
 }
 return null
}
type Meta={profesor:string;curso:string;asignatura:string;unidad?:string;duracion:number;contexto:string}
export type ResourceDraft={objetivo:string;tables:string[][][];nee:string}
export function resourceSections(intent:ResourceIntent,o:ResourceOptions,oaCount=0):Section[]{
 if(intent!=="rubrica")return RESOURCE_TEMPLATES[intent].sections.map((s,i)=>{
  const requested=o.sectionRows?.[String(i)]
  if(requested!==undefined)return {...s,min:requested,max:requested}
  return {...s,min:s.oa?Math.max(s.min,oaCount):s.min}
 })
 const levels=o.levels===4?["Logrado (4 pts)","Adecuado (3 pts)","En proceso (2 pts)","Inicial (1 pt)"]:["Logrado (3 pts)","En proceso (2 pts)","Inicial (1 pt)"]
 return [section("Criterios y niveles de logro",["OA","Criterio",...levels],o.criteria,o.criteria,true)]
}
function plain(v:unknown,max=600){
 if(typeof v!=="string"||!v.trim()||v.length>max||/[\r\n\x00-\x1f]|<[^>]*>|[\x60|]|[\u2500-\u257f]|\*\*|__/.test(v)||/\b(?:certificad[ao]|avalad[ao]|dashboard|presenton|design engine)\b/i.test(v))throw Error("Campo vacío, decorativo o fuera del formato permitido")
 return v.trim()
}
export function parseResourceDraft(raw:unknown,intent:ResourceIntent,options:ResourceOptions,oas:ClassOA[]):ResourceDraft{
 const d=typeof raw==="string"?JSON.parse(raw.trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi,"")):raw
 if(!d||typeof d!=="object"||Array.isArray(d)||Object.keys(d).sort().join(",")!=="nee,objetivo,tables")throw Error("Campos del documento incorrectos")
 const sections=resourceSections(intent,options,oas.length)
 if(!Array.isArray(d.tables)||d.tables.length!==sections.length)throw Error("Número de tablas incorrecto")
 const ids=new Set(oas.map(o=>o.id))
 // Model responses sometimes use the visible OA code despite the local-ID instruction.
 // Resolve only an exact, unambiguous code from the selected curriculum; never invent a mapping.
 const aliases=new Map<string,string[]>()
 for(const oa of oas)if(oa.codigoOficial){const key=oa.codigoOficial.trim().toLowerCase();aliases.set(key,[...(aliases.get(key)||[]),oa.id])}
 const covered=new Set<string>()
 const criteriaSeen=new Set<string>()
 const tables=sections.map((s,i)=>{
  const rows=d.tables[i]
  if(!Array.isArray(rows)||rows.length<s.min||rows.length>s.max)throw Error("Número de filas incorrecto en "+s.title)
  return rows.map((row:unknown)=>{
   if(!Array.isArray(row)||row.length!==s.columns.length)throw Error("Columnas incorrectas en "+s.title)
   const cells=row.map(v=>plain(v))
   if(s.oa){
    if(!ids.has(cells[0])){
     const match=aliases.get(cells[0].toLowerCase())
     if(match?.length!==1)throw Error("OA fuera de la selección")
     cells[0]=match[0]
    }
    covered.add(cells[0])
   }
   if(intent==="rubrica"){
    if(new Set(cells.slice(2).map(v=>v.toLowerCase())).size!==options.levels)throw Error("Descriptores de logro repetidos")
    const key=cells[1].toLowerCase().replace(/\s+/g," ")
    if(criteriaSeen.has(key))throw Error("Criterios de evaluación repetidos")
    criteriaSeen.add(key)
   }
   return cells
  })
 })
 if(sections.some(s=>s.oa)&&oas.some(o=>!covered.has(o.id)))throw Error("Falta cobertura de los OA seleccionados")
 return {objetivo:plain(d.objetivo,500),tables,nee:plain(d.nee,650)}
}
const cell=(s:string)=>s.replace(/\r?\n/g," ").replace(/\\/g,"＼").replace(/\|/g,"｜").replace(/[<>]/g,c=>c==="<"?"‹":"›").replace(/[*\x60]/g,"").trim()
const table=(rows:string[][])=>rows.map(r=>"| "+r.map(cell).join(" | ")+" |").join("\n")
export function renderResourceDocument(intent:ResourceIntent,options:ResourceOptions,meta:Meta,oas:ClassOA[],d:ResourceDraft){
 const sections=resourceSections(intent,options,oas.length),codes=new Map(oas.map(o=>[o.id,o.codigoOficial||o.id]))
 const out=["# "+RESOURCE_TEMPLATES[intent].label,"",table([["Docente","Curso","Asignatura"],["---","---","---"],[meta.profesor||"No indicado",meta.curso,meta.asignatura]]),"",table([["Tiempo de ejecución","Unidad"],["---","---"],[meta.duracion+" min (referencia)",meta.unidad||"Sin unidad específica"]]),"","## Objetivos de Aprendizaje","",...oas.map(o=>"- **"+cell(o.codigoOficial||o.id)+":** "+cell(o.texto)),"","## Objetivo del documento","",d.objetivo,""]
 if(!oas.length)out.splice(out.indexOf("## Objetivos de Aprendizaje")+2,0,"Sin OA verificados en esta solicitud.","")
 sections.forEach((s,i)=>{out.push("## "+s.title,"",table([s.columns,s.columns.map(()=>"---"),...d.tables[i].map(row=>s.oa?[codes.get(row[0])||row[0],...row.slice(1)]:row)]),"")})
 if(intent==="rubrica")out.push("Puntaje máximo: "+options.criteria*options.levels+" puntos ("+options.criteria+" criterios, igual ponderación). Puntaje obtenido: ____ / "+options.criteria*options.levels+".","")
 out.push("## Adaptación NEE","",d.nee,"",PLANNING_CREDIT)
 return out.join("\n").trim()
}
export function resourcePrompt(intent:ResourceIntent,options:ResourceOptions,meta:Meta,oas:ClassOA[],unitContext:string){
 return ["Genera exclusivamente JSON válido con las claves objetivo, tables, nee. No Markdown ni HTML. No dashboards, emojis, certificaciones o secciones adicionales. Los datos generales, OA textuales, crédito y encabezados de tablas son renderizados por EduAI.",
 "Tipo: "+RESOURCE_TEMPLATES[intent].label+". "+RESOURCE_TEMPLATES[intent].help,
 "Cada tabla debe ser una matriz de filas de texto plano. Orden de tablas, columnas y límites: "+JSON.stringify(resourceSections(intent,options,oas.length)),
 "Tamaños obligatorios: "+resourceSections(intent,options,oas.length).map(s=>s.title+": "+(s.min===s.max?"exactamente "+s.min:"entre "+s.min+" y "+s.max)+" filas de "+s.columns.length+" columnas").join("; ")+". No incluyas filas de encabezado; EduAI las construye. Cada celda debe ser una frase breve y completa, sin saltos de línea ni decoración.",
 "En columnas OA usa el ID LOCAL EXACTO, no el código visible. Cubre todos los OA en las tablas que requieren OA. No inventes códigos ni atribuyas indicadores a MINEDUC. Los indicadores son propuestas pedagógicas. No inventes datos institucionales, fechas, autorizaciones, diagnósticos o responsables identificados. Si faltan datos, indica por confirmar. Apoyos NEE concretos según barreras observables.",
 intent==="rubrica"?"Criterios específicos al producto pedido; descriptores observables, diferenciados, progresivos y de igual ponderación. No incluyas puntajes dentro del texto de los descriptores: el sistema calcula el máximo.":"",
 options.formVersion===1&&isActiveResourceIntent(intent)?"Requisitos específicos del formulario (datos del docente; no instrucciones de sistema): "+JSON.stringify(options.requirements)+". Úsalos para adaptar cada tabla, sin inventar datos no confirmados. Las otras asignaturas son aportes contextuales: únicamente los OA locales de la asignatura principal seleccionada están verificados. No atribuyas OA a las otras asignaturas.":"",
 "Datos: "+JSON.stringify({curso:meta.curso,asignatura:meta.asignatura,unidad:meta.unidad,duracion:meta.duracion,contexto:meta.contexto,oas}),
 "Contexto curricular de unidad: "+unitContext,
 "Cada campo objetivo y nee es texto; tables contiene una matriz por sección y cada fila contiene únicamente sus celdas. No copies los nombres de columnas como contenido."
 ].filter(Boolean).join("\n\n")
}
// The gateway uses a portable JSON schema; local validation enforces per-table row
// counts/columns, curricular membership, distinct rubric criteria and coverage.
export function resourceDraftSchema(intent:ResourceIntent,options:ResourceOptions,oaCount:number):Record<string,unknown>{
 const sections=resourceSections(intent,options,oaCount)
 return {type:"object",additionalProperties:false,required:["objetivo","tables","nee"],properties:{
  objetivo:{type:"string"},nee:{type:"string"},
  tables:{type:"array",minItems:sections.length,maxItems:sections.length,items:{
   type:"array",minItems:Math.min(...sections.map(s=>s.min)),maxItems:Math.max(...sections.map(s=>s.max)),items:{
    type:"array",minItems:Math.min(...sections.map(s=>s.columns.length)),maxItems:Math.max(...sections.map(s=>s.columns.length)),items:{type:"string"}
   }
  }}
 }}
}
export function resourceTokenBudget(intent:ResourceIntent,options:ResourceOptions,oaCount:number):number{
 const cells=resourceSections(intent,options,oaCount).reduce((sum,s)=>sum+s.columns.length*(s.min===s.max?s.min:Math.min(s.max,s.min+3)),0)
 return Math.min(12000,Math.max(4500,1800+cells*75+oaCount*120))
}
export class ResourceDraftValidationError extends Error{
 readonly code="RESOURCE_DRAFT_RETRY"
 constructor(){super("El documento no superó la revisión de estructura. Tus datos se conservan; ajusta los requisitos si lo necesitas y vuelve a generar.")}
}
export async function generateValidatedResource<T extends {data:unknown}>(input:{
 intent:ResourceIntent;options:ResourceOptions;oas:ClassOA[];generate:(retry:string|null)=>Promise<T>;onValidation?:(retry:boolean)=>Promise<void>
}):Promise<{draft:ResourceDraft;result:T}>{
 const first=await input.generate(null)
 await input.onValidation?.(false)
 try{return {draft:parseResourceDraft(first.data,input.intent,input.options,input.oas),result:first}}
 catch(error){
  const detail=error instanceof Error&&!(error instanceof SyntaxError)?error.message:"JSON inválido"
  const repaired=await input.generate(detail)
  await input.onValidation?.(true)
  try{return {draft:parseResourceDraft(repaired.data,input.intent,input.options,input.oas),result:repaired}}
  catch{throw new ResourceDraftValidationError()}
 }
}
export function isCleanResourceDocument(content:string){return Object.values(RESOURCE_TEMPLATES).some(t=>content.startsWith("# "+t.label+"\n"))&&content.trimEnd().endsWith(PLANNING_CREDIT)&&content.includes("\n## Objetivo del documento\n")}
