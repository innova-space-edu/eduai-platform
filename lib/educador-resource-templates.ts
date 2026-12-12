import { PLANNING_CREDIT, type ClassOA } from "@/lib/clean-class-planning"
export const RESOURCE_REVISION="clean-resource-v1"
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
export type ResourceOptions={criteria:number;levels:3|4}
export function normalizeResourceOptions(v:unknown):ResourceOptions{
 const o=(v&&typeof v==="object"?v:{}) as Partial<ResourceOptions>
 return {criteria:typeof o.criteria==="number"&&Number.isInteger(o.criteria)?Math.min(10,Math.max(2,o.criteria)):4,levels:o.levels===3?3:4}
}
type Meta={profesor:string;curso:string;asignatura:string;unidad?:string;duracion:number;contexto:string}
type Draft={objetivo:string;tables:string[][][];nee:string}
function schema(intent:ResourceIntent,o:ResourceOptions){
 if(intent!=="rubrica")return RESOURCE_TEMPLATES[intent].sections
 const levels=o.levels===4?["Logrado (4 pts)","Adecuado (3 pts)","En proceso (2 pts)","Inicial (1 pt)"]:["Logrado (3 pts)","En proceso (2 pts)","Inicial (1 pt)"]
 return [section("Criterios y niveles de logro",["OA","Criterio",...levels],o.criteria,o.criteria,true)]
}
function plain(v:unknown,max=600){
 if(typeof v!=="string"||!v.trim()||v.length>max||/[\r\n\x00-\x1f]|<[^>]*>|[\x60|]|[\u2500-\u257f]|\*\*|__/.test(v)||/\b(?:certificad[ao]|avalad[ao]|dashboard|presenton|design engine)\b/i.test(v))throw Error("Campo vacío, decorativo o fuera del formato permitido")
 return v.trim()
}
export function parseResourceDraft(raw:string,intent:ResourceIntent,options:ResourceOptions,oas:ClassOA[]):Draft{
 const d=JSON.parse(raw.trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi,""))
 if(!d||typeof d!=="object"||Array.isArray(d)||Object.keys(d).sort().join(",")!=="nee,objetivo,tables")throw Error("Campos del documento incorrectos")
 const sections=schema(intent,options)
 if(!Array.isArray(d.tables)||d.tables.length!==sections.length)throw Error("Número de tablas incorrecto")
 const ids=new Set(oas.map(o=>o.id))
 const covered=new Set<string>()
 const tables=sections.map((s,i)=>{
  const rows=d.tables[i]
  if(!Array.isArray(rows)||rows.length<s.min||rows.length>s.max)throw Error("Número de filas incorrecto en "+s.title)
  return rows.map((row:unknown)=>{
   if(!Array.isArray(row)||row.length!==s.columns.length)throw Error("Columnas incorrectas en "+s.title)
   const cells=row.map(v=>plain(v))
   if(s.oa){if(!ids.has(cells[0]))throw Error("OA fuera de la selección");covered.add(cells[0])}
   if(intent==="rubrica"&&new Set(cells.slice(2).map(v=>v.toLowerCase())).size!==options.levels)throw Error("Descriptores de logro repetidos")
   return cells
  })
 })
 if(sections.some(s=>s.oa)&&oas.some(o=>!covered.has(o.id)))throw Error("Falta cobertura de los OA seleccionados")
 return {objetivo:plain(d.objetivo,500),tables,nee:plain(d.nee,650)}
}
const cell=(s:string)=>s.replace(/\r?\n/g," ").replace(/\\/g,"＼").replace(/\|/g,"｜").replace(/[<>]/g,c=>c==="<"?"‹":"›").replace(/[*\x60]/g,"").trim()
const table=(rows:string[][])=>rows.map(r=>"| "+r.map(cell).join(" | ")+" |").join("\n")
export function renderResourceDocument(intent:ResourceIntent,options:ResourceOptions,meta:Meta,oas:ClassOA[],d:Draft){
 const sections=schema(intent,options),codes=new Map(oas.map(o=>[o.id,o.codigoOficial||o.id]))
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
 "Cada tabla debe ser una matriz de filas de texto plano. Orden de tablas, columnas y límites: "+JSON.stringify(schema(intent,options)),
 "En columnas OA usa el ID LOCAL EXACTO, no el código visible. Cubre todos los OA en las tablas que requieren OA. No inventes códigos ni atribuyas indicadores a MINEDUC. Los indicadores son propuestas pedagógicas. No inventes datos institucionales, fechas, autorizaciones, diagnósticos o responsables identificados. Si faltan datos, indica por confirmar. Apoyos NEE concretos según barreras observables.",
 intent==="rubrica"?"Criterios específicos al producto pedido; descriptores observables, diferenciados, progresivos y de igual ponderación. No incluyas puntajes dentro del texto de los descriptores: el sistema calcula el máximo.":"",
 "Datos: "+JSON.stringify({curso:meta.curso,asignatura:meta.asignatura,unidad:meta.unidad,duracion:meta.duracion,contexto:meta.contexto,oas}),
 "Contexto curricular de unidad: "+unitContext,
 "Esquema: "+JSON.stringify({objetivo:"Objetivo concreto",tables:schema(intent,options).map(s=>[s.columns.map(c=>c==="OA"?"ID LOCAL":c)]),nee:"Apoyo concreto y evidencia de progreso"})
 ].filter(Boolean).join("\n\n")
}
export function isCleanResourceDocument(content:string){return Object.values(RESOURCE_TEMPLATES).some(t=>content.startsWith("# "+t.label+"\n"))&&content.trimEnd().endsWith(PLANNING_CREDIT)&&content.includes("\n## Objetivo del documento\n")}
