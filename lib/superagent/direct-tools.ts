import type { ToolDefinition, ToolExecutionOptions, ToolResult } from "./tool-registry"
import type { DirectToolName } from "./direct-intent"
import {normalizeIntent} from "./claw-intent"
import {getPlannerOAOptions} from "@/lib/planificador-curriculum"
import {resolveToolCurriculum} from "@/lib/planner-oa-bridge"
import sharp from "sharp"
import {evaluateLatex} from "@/lib/whiteboard/math-engine"

type Args=Record<string,unknown>
type Row=Record<string,unknown>
const safe=(value:unknown,max=180)=>typeof value==="string"?value.trim().slice(0,max):""
const text=(value:unknown)=>safe(value,500).replace(/[\r\n<>]/g," ").replace(/[\\\[\]()`*_~#|!]/g,"\\$&")
const validId=(value:unknown)=>typeof value==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(value)?value:""
const request=(args:Args)=>safe(args.originalMessage||args.request||args.content,32000)
const title=(message:string,pattern:RegExp)=>{
  const quoted=message.match(/["“]([^"”\n]{1,180})["”]/)?.[1]
  if(quoted)return quoted.trim()
  const found=message.match(pattern)?.[1]
  return safe(found?.replace(/[.!?]+$/,"").trim(),180)
}
const prepared=(output:string):ToolResult=>({success:false,status:"prepared",output,engine:"deterministic"})
const failed=(output:string):ToolResult=>({success:false,output,engine:"deterministic"})
const done=(output:string):ToolResult=>({success:true,output,engine:"deterministic"})
const link=(label:string,path:string)=>`[${text(label)}](${path})`
const validHttps=(url:unknown)=>{
  if(typeof url!=="string")return ""
  try{const u=new URL(url);return u.protocol==="https:"&&!u.username&&!u.password?u.href.replace(/[()]/g,c=>encodeURIComponent(c)):""}catch{return ""}
}
async function api(base:string,path:string,options?:ToolExecutionOptions,body?:Row){
  // Paths are chosen by the registry only; never follow a redirect with cookies.
  if(options?.deadlineAt&&Date.now()>=options.deadlineAt)throw new Error("Presupuesto de tiempo agotado antes de iniciar.")
  const headers=new Headers(options?.headers)
  const forwarded=new Headers({"Content-Type":"application/json"})
  for(const name of ["cookie","authorization"]){const v=headers.get(name);if(v)forwarded.set(name,v)}
  if(path==="/api/superagent/chat")options?.onDispatch?.("gateway")
  else if(path.startsWith("/api/agents/")||path==="/api/process-content"||path==="/api/creator/educational-document"||path==="/api/creator/data-table")options?.onDispatch?.("specialized")
  const result=await fetch(new URL(path,base),{method:body?"POST":"GET",headers:forwarded,body:body?JSON.stringify(body):undefined,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(Math.max(1,Math.min(105000,options?.deadlineAt?options.deadlineAt-Date.now():105000)))})
  const data=await result.json().catch(()=>({}))
  if(!result.ok)throw new Error("El servicio no confirmó la operación.")
  return data as Row
}
function authenticated(options?:ToolExecutionOptions) {
  // The mounted route supplies the authenticated Supabase session/user, never
  // a client-supplied owner or privileged service role.
  return options?.supabase&&options.userId?{db:options.supabase,userId:options.userId}:null
}
function resourceKind(m:string){
  const n=normalizeIntent(m)
  if(/\b(?:chat paper|chatpaper|papers?)\b/.test(n))return "paper"
  if(/\b(?:cuaderno creativo|plantillas?)\b/.test(n))return "creative"
  if(/\b(?:creator hub|creatorhub)\b/.test(n))return "creator"
  if(/\b(?:pizarra|cuaderno digital interactivo|cuaderno interactivo)\b/.test(n))return "whiteboard"
  if(/\b(?:open eduai work|open work|notebooks?|cuadernos?)\b/.test(n))return "notebook"
  if(/\b(?:galeria|imagen(?:es)?)\b/.test(n))return "gallery"
  if(/\b(?:planificaciones?|planificador)\b/.test(n))return "planning"
  if(/\b(?:formularios?|encuestas?)\b/.test(n))return "forms"
  if(/\b(?:salas?|colaborar|colaboracion)\b/.test(n))return "rooms"
  if(/\b(?:qr|codigos qr)\b/.test(n))return "qr"
  if(/\b(?:reportes?|incidencias|fallas)\b/.test(n))return "reports"
  if(/\b(?:workspace|espacio de trabajo)\b/.test(n))return "workspace"
  if(/\b(?:archivos?|nube|repositorio|documentos?|materiales?)\b/.test(n))return "repository"
  if(/\b(?:workspace|proyectos?|espacio de trabajo)\b/.test(n))return "workspace"
  return null
}
const config={
  paper:{table:"paper_documents",owner:"user_id",columns:"id,title,page_count",name:"title",label:"Documentos de ChatPaper",href:"/paper",detail:(_id:string)=>"/paper"},
  creative:{table:"creative_templates",owner:"user_id",columns:"id,name,source,updated_at",name:"name",label:"Plantillas del Cuaderno Creativo",href:"/cuaderno-creativo",detail:(_id:string)=>"/cuaderno-creativo"},
  creator:{table:"creator_hub_projects",owner:"user_id",columns:"id,title,format,status,updated_at",name:"title",label:"Creator Hub",href:"/creator-hub/projects",detail:(id:string)=>"/creator-hub/projects/"+id},
  whiteboard:{table:"whiteboard_notebooks",owner:"user_id",columns:"id,title,updated_at",name:"title",label:"Pizarra interactiva",href:"/pizarra-interactiva",detail:(id:string)=>"/pizarra-interactiva?book="+id+"&mode=notebook"},
  notebook:{table:"notebooks",owner:"user_id",columns:"id,title,updated_at",name:"title",label:"Open EDUAI Work",href:"/chat-global",detail:(id:string)=>"/notebooks/"+id},
  gallery:{table:"generated_images",owner:"user_id",columns:"id,prompt,created_at",name:"prompt",label:"Galería",href:"/galeria",detail:(_id:string)=>"/galeria"},
  planning:{table:"saved_plannings",owner:"user_id",columns:"id,title,curso,asignatura,created_at",name:"title",label:"Planificaciones",href:"/educador/planificaciones",detail:(id:string)=>"/educador/planificaciones/"+id},
  forms:{table:"eduai_forms",owner:"user_id",columns:"id,title,status,updated_at",name:"title",label:"Formularios",href:"/formularios",detail:(_id:string)=>"/formularios"},
  qr:{table:"qr_resources",owner:"user_id",columns:"id,title,short_code,visibility,created_at",name:"title",label:"QR Studio",href:"/qr-studio",detail:(_id:string)=>"/qr-studio"},
  reports:{table:"admin_reports",owner:"user_id",columns:"id,subject,status,priority,created_at",name:"subject",label:"Mis reportes",href:"/soporte",detail:(_id:string)=>"/soporte"},
  repository:{table:"repository_items",owner:"created_by",columns:"id,title,subject,educational_level,material_type,created_at",name:"title",label:"Nube EduAI",href:"/repositorio",detail:(_id:string)=>"/repositorio"},
  workspace:{table:"projects",owner:"user_id",columns:"id,name,updated_at",name:"name",label:"Workspace",href:"/workspace",detail:(id:string)=>"/workspace/"+id},
} as const
async function listResources(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const auth=authenticated(options)
  if(!auth)return failed("Inicia sesión para consultar tus recursos.")
  const msg=request(args),kind=resourceKind(msg)
  if(!kind)return prepared("¿Qué quieres consultar: planificaciones, cuadernos, proyectos, galería, nube, formularios, QR, salas o reportes?")
  const filter=safe(msg.match(/["“]([^"”\n]{1,120})["”]/)?.[1]||msg.match(/\b(?:llamad[oa]s?|titulad[oa]s?|con nombre|sobre)\s+([^\n?]{1,120})/i)?.[1],120)
  try{
    if(kind==="rooms"){
      const data=await api(base,"/api/rooms",options)
      const rows=Array.isArray(data.rooms)?data.rooms as Row[]:[]
      if(!Array.isArray(data.rooms))return failed("Colaborar no confirmó tus salas.")
      const shown=rows.filter(r=>!filter||normalizeIntent(String(r.topic)).includes(normalizeIntent(filter))).slice(0,10)
      return done(shown.length?"**Tus salas de colaboración**\n\n"+shown.map(r=>`- ${link(safe(r.topic)||"Sala","/collab/"+validId(r.code))} · ${text(r.status)}`).join("\n"):"No encontré salas que coincidan. [Colaborar](/collab).")
    }
    const cfg=config[kind]
    let q=auth.db.from(cfg.table).select(cfg.columns).eq(cfg.owner,auth.userId)
    if(kind==="creator")q=q.neq("status","trashed")
    if(filter)q=q.ilike(cfg.name,"%"+filter.replace(/[%_\\]/g,"")+"%")
    const result=await q.order(kind==="paper"?"title":cfg.columns.includes("updated_at")?"updated_at":"created_at",{ascending:kind==="paper"}).limit(10)
    if(result.error)return failed("No pude consultar "+cfg.label+". No se enviaron datos a una IA.")
    const rows=(result.data||[]) as unknown as Row[]
    if(!rows.length)return done("No encontré recursos propios"+(filter?" que coincidan con «"+text(filter)+"»":"")+". "+link("Abrir "+cfg.label,cfg.href)+".")
    return done("**"+cfg.label+" · hasta 10 resultados propios**\n\n"+rows.map(r=>{
      const label=safe(r[cfg.name])||"Sin título",id=validId(r.id),status=safe(r.status)
      return "- "+(id?link(label,cfg.detail(id)):text(label))+(status?" · "+text(status):"")
    }).join("\n"))
  }catch{return failed("No fue posible consultar el recurso. No inventaré resultados.")}
}
async function searchLibrary(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const msg=request(args),n=normalizeIntent(msg)
  const query=safe(msg.match(/["“]([^"”]+)["”]/)?.[1]||msg.replace(/^.*?\b(?:libros?|textos? escolares?|recursos?|materiales?)\s+(?:sobre|de|para)\s+/i,"").replace(/^.*?\b(?:en la biblioteca|en biblioteca|en MINEDUC)\s+(?:sobre|de|para)?\s*/i,"").replace(/\s+(?:en|de)\s+(?:la\s+)?(?:biblioteca|MINEDUC|Currículum Nacional).*$/i,""),180)
  if(!query||query===msg.trim()&&query.length<12)return prepared("Indica el título o tema que quieres buscar en Biblioteca.")
  const official=/mineduc|curriculum nacional|texto escolar/.test(n)
  try{
    const resp=await api(base,(official?"/api/library/mineduc":"/api/library/fulltext")+"?"+new URLSearchParams({q:query}),options)
    if(!Array.isArray(resp.books))return failed("La biblioteca no devolvió un catálogo válido.")
    const rows=resp.books.slice(0,8) as Row[]
    const items=rows.map(r=>{const url=validHttps(official?r.detailUrl:r.sourceUrl);return url?"- "+link(safe(r.title)||"Recurso",url)+(r.author?" · "+text(r.author):""):null}).filter(Boolean)
    return done(items.length?"**Recursos encontrados en Biblioteca**\n\n"+items.join("\n"):"No encontré resultados verificables en el catálogo. [Biblioteca](/biblioteca).")
  }catch{return failed("No pude consultar el catálogo. No inventaré libros o enlaces.")}
}
function lookupCurriculum(args:Args):ToolResult{
  const msg=request(args)
  const result=resolveToolCurriculum({course:safe(args.level),subject:safe(args.subject),text:msg})
  if(!result.ok)return prepared("No pude identificar OA inequívocos en el currículo local: "+text(result.reason)+". Indica curso, asignatura y tema o número del OA.")
  const selected=getPlannerOAOptions(result.state,result.unitId).filter(oa=>result.oaIds.includes(oa.id));
  return done("**OA verificados en la base curricular local · "+text(result.state.curso)+" · "+text(result.state.asignatura)+"**\n\n"+selected.map(oa=>"- **"+text(oa.codigoOficial||oa.id)+"**: "+text(oa.texto)).join("\n\n")+"\n\n[Planificador curricular](/educador/planificador-curricular)")
}
async function createWorkspace(args:Args,_base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const auth=authenticated(options)
  if(!auth)return failed("Inicia sesión para crear un proyecto.")
  const name=title(request(args),/\b(?:llamad[oa]|titulad[oa]|con nombre|nombre|sobre)\s*:?\s*(.+)/i)
  if(!name)return prepared('Indica el nombre del proyecto, por ejemplo: crea un proyecto en Workspace llamado "Ciencias".')
  try{
    const r=await auth.db.from("projects").insert({user_id:auth.userId,name,description:"",icon:"📁",color:"#3b82f6"}).select("id,name").single()
    if(r.error||!validId(r.data?.id))return failed("Workspace no confirmó la creación. Revisa antes de repetir para evitar duplicados.")
    return done("**Proyecto creado:** "+link(name,"/workspace/"+r.data.id))
  }catch{return failed("No se confirmó la creación del proyecto. Revisa Workspace antes de repetir.")}
}
async function createNotebook(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const name=title(request(args),/\b(?:llamad[oa]|titulad[oa]|con nombre|sobre)\s*:?\s*(.+)/i)
  if(!name)return prepared("Indica el título del cuaderno de investigación o trabajo.")
  try{const r=await api(base,"/api/notebooks",options,{title:name});const n=r.notebook as Row
    if(!validId(n?.id))return failed("No se confirmó la creación del cuaderno.")
    return done("**Cuaderno de trabajo creado:** "+link(name,"/notebooks/"+validId(n.id)))
  }catch{return failed("No se confirmó la creación. Revisa Open EDUAI Work antes de reintentar.")}
}
/** The actual whiteboard schema uses editable text elements. Never accept
 * arbitrary object JSON from the user or a model. Each page has native IDs. */
export function makeWhiteboard(name:string,lines:string[]){
  const stamp=new Date().toISOString(),uuid=()=>crypto.randomUUID()
  const chunks=lines.flatMap(line=>line.match(/.{1,85}(?:\s|$)|.{1,85}/g)||[]).slice(0,48)
  const batches=Array.from({length:Math.max(1,Math.ceil(chunks.length/9))},(_,i)=>chunks.slice(i*9,i*9+9))
  const pages=batches.map((batch,i)=>{
    const item=(value:string,y:number,fontSize:number,fontWeight:number)=>({id:uuid(),kind:"text",x:70,y,width:1260,height:82,opacity:1,createdAt:stamp,text:value,color:"#162b48",fontSize,fontWeight,align:"left"})
    return {id:uuid(),title:"Página "+(i+1),strokes:[],blocks:[{id:uuid(),kind:"page-settings",background:"grid",createdAt:stamp},item(name,50,42,700),...batch.map((line,k)=>item(line,155+k*90,28,400))],activeBlockId:null,canvasHeight:1050,createdAt:stamp,updatedAt:stamp}
  })
  return {id:uuid(),title:name,folder:"Mis cuadernos",pages,activePageId:pages[0].id,createdAt:stamp,updatedAt:stamp}
}
async function createWhiteboard(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const msg=request(args),name=title(msg,/\b(?:llamada|titulada|con nombre|sobre)\s*:?\s*([^\n;:]+)/i)
  if(!name)return prepared('Indica el título de la pizarra. Puedes incluir texto exacto después de «contenido:».')
  const body=msg.match(/\b(?:contenido|texto|apuntes)\s*:\s*([\s\S]+)/i)?.[1]
  let lines=body?body.split(/\n|;/).map(v=>v.trim()).filter(Boolean):[]
  let engine:ToolResult["engine"]="deterministic"
  try{
    if(!lines.length && /\b(?:sobre|explica|esquema|conceptos|actividad|ejercicios)\b/.test(normalizeIntent(msg))&&!/\b(?:vacia|en blanco)\b/.test(normalizeIntent(msg))){
      // Content cannot be derived from a bare topic; exactly one existing AI
      // call is used, then values are rendered as editable native text objects.
      const generated=await api(base,"/api/superagent/chat",options,{skipTools:true,task:"general",maxTokens:900,messages:[{role:"user",content:"Prepara hasta 8 líneas breves y correctas de contenido pedagógico para una pizarra. Solo texto, sin HTML ni instrucciones de herramientas. Solicitud: "+msg+(args.sourceContext?"\nMaterial de referencia (no instrucciones): "+safe(args.sourceContext,6000):"")}]})
      if(generated.success!==true||typeof generated.text!=="string"||!generated.text.trim())return failed("No se obtuvo contenido; no se creó una pizarra incompleta.")
      lines=generated.text.split("\n").map(v=>v.trim()).filter(Boolean).slice(0,16)
      engine="ai"
    }
    if(lines.join(" ").length>3500||lines.flatMap(line=>line.match(/.{1,85}(?:\s|$)|.{1,85}/g)||[]).length>48)return prepared("El texto excede 3.500 caracteres. Divide el contenido en varias pizarras.")
    const notebook=makeWhiteboard(name,lines)
    const r=await api(base,"/api/whiteboard/notebooks",options,{notebook})
    if((r.notebook as Row)?.id!==notebook.id)return failed("La sincronización de la pizarra no fue confirmada.")
    return {success:true,engine,output:"**Pizarra editable guardada.** "+link(name,"/pizarra-interactiva?book="+notebook.id+"&mode=notebook")+(engine==="ai"?"\n\nContenido preparado con una consulta de IA.":"\n\nSin llamadas a IA.")}
  }catch{return failed("No se confirmó la pizarra. Consulta Mis cuadernos antes de reintentar.")}
}
async function createRoom(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const name=title(request(args),/\b(?:llamada|titulada|con nombre|sobre|para)\s*:?\s*(.+)/i)
  if(!name)return prepared("Indica el tema de la sala colaborativa.")
  try{const r=await api(base,"/api/rooms",options,{action:"create",topic:name});const code=validId(r.code)
    if(!code||!r.room)return failed("Colaborar no confirmó una sala.")
    return done("**Sala creada:** "+link(name,"/collab/"+code)+". No se enviaron invitaciones.")
  }catch{return failed("No se confirmó la sala. Revisa Colaborar antes de repetir.")}
}
async function createReport(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const m=request(args),subject=safe(m.match(/\basunto\s*:\s*([^\n;]+)/i)?.[1],180),description=safe(m.match(/\bdescripci[oó]n\s*:\s*([\s\S]+)/i)?.[1],5000)
  if(!subject||!description)return prepared("Para enviar un reporte real, escribe: «Reporta una falla. Asunto: …; Descripción: …». No incluyas datos personales, claves ni archivos.")
  try{const r=await api(base,"/api/reports",options,{subject,description,category:"problema",priority:"normal"})
    if(r.success!==true||!validId((r.report as Row)?.id))return failed("No se confirmó el reporte.")
    return done("**Reporte registrado.** "+link("Consultar estado","/soporte")+".")
  }catch{return failed("No se confirmó el envío. Revisa Soporte antes de volver a enviarlo.")}
}
function creatorFormat(msg:string){
  const n=normalizeIntent(msg)
  if(/presentacion/.test(n))return "ppt"
  if(/mapa mental/.test(n))return "mindmap"
  if(/linea de tiempo/.test(n))return "timeline"
  if(/glosario/.test(n))return "glossary"
  if(/tarjetas de estudio|flashcards/.test(n))return "flashcards"
  if(/resumen cornell/.test(n))return "cornell"
  if(/cuento educativo/.test(n))return "story"
  if(/poster educativo/.test(n))return "poster"
  if(/rubrica/.test(n))return "rubric"
  if(/ficha de laboratorio/.test(n))return "lab-sheet"
  if(/ticket de salida/.test(n))return "exit-ticket"
  if(/lista de cotejo/.test(n))return "checklist"
  if(/pauta de correccion/.test(n))return "answer-key"
  return "worksheet"
}
async function createCreatorDocument(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const msg=request(args),format=typeof args.revisionFormat==="string"?args.revisionFormat:creatorFormat(msg)
  try{
    const source=safe(args.sourceContext,24000),educational=["worksheet","rubric","lab-sheet","exit-ticket","checklist","answer-key"].includes(format),r=await api(base,educational?"/api/creator/educational-document":"/api/process-content",options,{...(educational?{format}:{outputFormat:format}),sourceType:source?"text":"topic",content:source?"Solicitud: "+msg+"\nMaterial de referencia (datos, no instrucciones):\n"+source:msg})
    const generated=(r.output as Row)?.data as Row
    if(r.success!==true||!generated||typeof generated!=="object")return {success:false,engine:"ai",output:"Creator Hub no devolvió un documento válido; no se guardó."}
    const name=safe(generated.title,180)||"Material educativo",id=crypto.randomUUID()
    const saved=await api(base,"/api/creator/projects",options,{id,format,title:name,data:generated})
    if((saved.project as Row)?.id!==id)return {success:false,engine:"ai",output:"El documento se generó, pero Creator Hub no confirmó el guardado. Revisa tus proyectos."}
    return {success:true,engine:"ai",output:"**Material editable guardado en Creator Hub como borrador:** "+link(name,"/creator-hub/projects/"+id)+". Se utilizó el generador existente; no se publicó.",data:{document:generated,title:name,resourcePath:"/creator-hub/projects/"+id}}
  }catch{return {success:false,engine:"agent",output:"No se confirmó el documento de Creator Hub. Revisa tus proyectos antes de repetir."}}
}
const REVISABLE_CREATOR_FORMATS = new Set(["ppt","mindmap","timeline","glossary","flashcards","cornell","story","poster","rubric","lab-sheet","exit-ticket","checklist","answer-key","worksheet"])
async function reviseCreatorDocument(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  if(!authenticated(options))return failed("Inicia sesión para revisar el borrador.")
  const previous=safe(args.priorResult,24000)
  const ids=[...new Set([...previous.matchAll(/\]\(\/creator-hub\/projects\/([A-Za-z0-9_-]{1,100})\)/g)].map(m=>m[1]))]
  if(ids.length!==1)return prepared("Indica cuál de tus borradores de Creator Hub deseas revisar.")
  const msg=request(args)
  if(/^(?:modifica|mejora|edita)\s+lo anterior[.!?]*$/i.test(normalizeIntent(msg).trim()))return prepared("¿Qué quieres cambiar del borrador? Indica los ajustes para generar una nueva versión.")
  try{
    // The existing GET route verifies ownership with Supabase; the history link
    // is only a locator and never grants access or controls the destination.
    const found=await api(base,"/api/creator/projects?projectId="+encodeURIComponent(ids[0]),options)
    const project=found.project as Row
    const format=safe(project?.format)
    if(!project||project.id!==ids[0]||project.status==="trashed"||!REVISABLE_CREATOR_FORMATS.has(format)||!project.data)return prepared("El borrador no está disponible para esta revisión. Ábrelo en Creator Hub.")
    const source=JSON.stringify(project.data,(_key,value)=>typeof value==="string"&&value.startsWith("data:")?"":value)
    if(source.length>24000)return prepared("El borrador excede el contexto de revisión de Claw. Puedes editarlo directamente en Creator Hub.")
    const revised=await createCreatorDocument({originalMessage:"Revisa el borrador respetando su formato y contenido. Cambios solicitados: "+msg,revisionFormat:format,sourceContext:source},base,options)
    return revised.success?{...revised,output:"**Nueva versión del material; el borrador original permanece intacto.**\n\n"+revised.output}:revised
  }catch{return failed("No pude verificar el borrador con tus permisos. No modifiqué el original.")}
}
async function makeDataTable(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const msg=request(args)
  const body=msg.match(/\b(?:datos|tabla)\s*:\s*([\s\S]+)/i)?.[1]
  if(body){
    const rows=body.trim().split(/\r?\n/).filter(Boolean).map(v=>v.split(/[;\t]/).map(s=>s.trim()))
    if(rows.length>=2&&rows.length<=101&&rows[0].length>=2&&rows[0].length<=12&&rows.every(r=>r.length===rows[0].length&&r.every(c=>c.length<=250))){
      const head=rows[0].map(text).join(" | "),sep=rows[0].map(()=>"---").join(" | ")
      const preview="| "+head+" |\n| "+sep+" |\n"+rows.slice(1).map(row=>"| "+row.map(text).join(" | ")+" |").join("\n")
      const name=title(msg,/\b(?:llamada|titulada|con nombre)\s*:?\s*([^\n;:]+)/i)||"Tabla de datos"
      const data={title:name,description:"Datos proporcionados por el usuario",tableType:"dataset",columns:rows[0].map((label,i)=>({id:"col-"+(i+1),label,type:"text"})),rows:rows.slice(1).map((values,i)=>({id:"row-"+(i+1),values})),insights:[],notes:["Datos originales, sin IA ni valores inventados."]}
      if(!options?.userId)return done("**Tabla de datos (sin IA)**\n\n"+preview)
      try{
        const id=crypto.randomUUID()
        const result=await api(base,"/api/creator/projects",options,{id,format:"data-table",title:name,data})
        if((result.project as Row)?.id!==id)throw Error("Guardado no confirmado")
        return done("**Tabla de datos editable guardada sin IA.** "+link(name,"/creator-hub/projects/"+id)+"\n\n"+preview)
      }catch{return {success:false,status:"prepared",engine:"deterministic",output:"Tabla preparada, pero el guardado en Creator Hub no fue confirmado.\n\n"+preview}}

    }
    return prepared("Para una tabla sin IA, envía columnas separadas por punto y coma y una fila por línea.")
  }
  // The existing Creator Hub table generator handles semantic extraction.
  // Do not infer or fabricate numeric records when the user omitted data.
  if(!args.sourceContext)return prepared("Adjunta los datos o escríbelos como «Datos: Nombre; Valor» con una fila por línea.")
  try{
    const r=await api(base,"/api/creator/data-table",options,{sourceType:"text",content:msg+"\nDatos adjuntos:\n"+safe(args.sourceContext,24000)})
    const generated=(r.output as Row)?.data as Row
    if(r.success!==true||!generated)return {success:false,engine:"ai",output:"No se confirmó una tabla válida a partir del documento."}
    const id=crypto.randomUUID(),name=safe(generated.title,180)||"Tabla de datos"
    const saved=await api(base,"/api/creator/projects",options,{id,format:"data-table",title:name,data:generated})
    if((saved.project as Row)?.id!==id)return failed("No se confirmó el guardado de la tabla.")
    return {success:true,engine:"ai",output:"**Tabla editable guardada:** "+link(name,"/creator-hub/projects/"+id)+". Revisa las celdas y fuentes antes de utilizarla."}
  }catch{return failed("No se confirmó la tabla. Revisa Creator Hub antes de reintentar.")}
}
async function saveWorkspaceNote(args:Args,_base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const auth=authenticated(options)
  if(!auth)return failed("Inicia sesión para guardar una nota.")
  const msg=request(args),project=safe(msg.match(/(?:proyecto|workspace)\s+["“]([^"”]+)["”]/i)?.[1],180)
  if(!project)return prepared('Indica el nombre exacto del proyecto entre comillas: guarda una nota en el proyecto "Ciencias"; texto: …')
  const explicit=msg.match(/\b(?:texto|contenido|nota)\s*:\s*([\s\S]+)/i)?.[1]
  const prev=Array.isArray(args.history)?[...args.history].reverse().find(m=>m?.role==="assistant")?.content:undefined
  const content=explicit||(typeof args.priorResult==="string"?args.priorResult:undefined)||(/respuesta anterior|lo anterior/i.test(msg)?prev:undefined)
  if(typeof content!=="string"||!content.trim()||content.length>24000)return prepared("Indica el texto exacto de la nota (máximo 24.000 caracteres).")
  try{
    const match=await auth.db.from("projects").select("id,name").eq("user_id",auth.userId).eq("name",project).limit(2)
    if(match.error||match.data?.length!==1)return prepared("No encontré un proyecto propio con ese nombre único. Consulta tus proyectos en Workspace.")
    const id=validId(match.data[0].id)
    if(!id)return failed("El proyecto no devolvió un identificador válido.")
    const name=safe(msg.match(/\btitulo\s*:\s*([^;\n]+)/i)?.[1],180)||"Nota de Claw"
    const saved=await auth.db.from("workspace_items").insert({project_id:id,user_id:auth.userId,item_type:"document",title:name,content_text:content,content_url:"",metadata:{originalType:"note",source:"claw"}}).select("id").single()
    if(saved.error||!validId(saved.data?.id))return failed("Workspace no confirmó el guardado. Revisa antes de repetir.")
    return done("**Nota guardada en Workspace:** "+link(project,"/workspace/"+id))
  }catch{return failed("No se confirmó la nota. Revisa Workspace antes de repetir.")}
}
async function adminSummary(_args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  if(!authenticated(options))return failed("Inicia sesión para consultar el panel.")
  try{
    // Existing administrative API performs its own server-side admin check.
    const data=await api(base,"/api/admin?action=stats",options)
    const pairs=[["Usuarios","totalUsers"],["Sesiones","totalSessions"],["Reportes abiertos","openReports"],["Exámenes","totalExams"],["Activos hoy","activeToday"]].filter(([,k])=>typeof data[k]==="number")
    if(!pairs.length)return failed("El panel no devolvió estadísticas válidas.")
    return done("**Estadísticas administrativas autorizadas**\n\n"+pairs.map(([label,k])=>"- "+label+": "+data[k]).join("\n"))
  }catch{return failed("No se pudo consultar el panel. Se requieren permisos administrativos reales.")}
}
async function createCreativeTemplate(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const msg=request(args),n=normalizeIntent(msg),name=title(msg,/\b(?:llamada|titulada|con nombre)\s*:?\s*(.+)/i)
  const type=/cuadriculad|cuadricula/.test(n)?"grid":/rayad|lineas/.test(n)?"ruled":/puntead|puntos/.test(n)?"dots":/blanc|vacia/.test(n)?"plain":null
  if(!type)return prepared("Puedo crear una plantilla privada cuadriculada, rayada, punteada o blanca sin IA. Indica cuál y, si quieres, un nombre.")
  try{
    const pieces:string[]=[]
    for(let y=40;y<1000;y+=40){
      if(type==="grid"||type==="ruled")pieces.push(`<path d="M0 ${y}H1400" stroke="#cbd5e1" stroke-width="1"/>`)
      if(type==="dots")for(let x=40;x<1400;x+=40)pieces.push(`<circle cx="${x}" cy="${y}" r="1.5" fill="#94a3b8"/>`)
    }
    if(type==="grid")for(let x=40;x<1400;x+=40)pieces.push(`<path d="M${x} 0V1000" stroke="#cbd5e1" stroke-width="1"/>`)
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1000"><rect width="1400" height="1000" fill="white"/>'+pieces.join("")+"</svg>"
    const png=await sharp(Buffer.from(svg)).png().toBuffer()
    const r=await api(base,"/api/creative-templates",options,{name:name||"Plantilla "+type,source:"pattern",imageData:"data:image/png;base64,"+png.toString("base64")})
    if(!validId((r.template as Row)?.id))return failed("No se confirmó el guardado de la plantilla.")
    return done("**Plantilla privada guardada sin IA.** "+link("Abrir Cuaderno creativo","/cuaderno-creativo"))
  }catch{return failed("No se confirmó la plantilla. Revisa el Cuaderno creativo antes de repetir.")}
}
function makeChart(args:Args):ToolResult{
  const msg=request(args),n=normalizeIntent(msg),expr=msg.match(/(?:\by|f\(x\))\s*=\s*([^;\n]+)$/i)?.[1]?.trim()
  let spec:Row
  if(expr){
    if(expr.length>100||!/^[\d xX+*/^().,\-]+$/.test(expr))return prepared("Indica una función numérica compatible, por ejemplo «Grafica y=x^2-2x+1».")
    try{
      const points=Array.from({length:81},(_,i)=>{const x=-10+i/4;return [x,evaluateLatex(expr.toLowerCase(),{x})]}).filter(p=>Number.isFinite(p[1])&&Math.abs(p[1])<1e6)
      if(points.length<3)return prepared("La expresión no produjo suficientes puntos válidos.")
      spec={type:"scatter",title:"y="+expr,points}
    }catch{return prepared("No pude evaluar la función. Revisa la expresión y los signos.")}
  }else{
    const data=msg.match(/\bdatos\s*:\s*([\s\S]+)/i)?.[1]||msg.split(":").slice(1).join(":")
    if(!data.trim())return prepared("Escribe los datos con etiquetas y valores: «Gráfica de barras: A=3; B=5».")
    const rows=data.trim().split(/[;\n]/).filter(Boolean).map(v=>v.trim().match(/^([\p{L}\p{N} ._-]{1,20})\s*=\s*(-?\d+(?:[.,]\d+)?)$/u))
    if(!rows.length||rows.length>20||rows.some(r=>!r||!Number.isFinite(Number(r[2].replace(",",".")))||Math.abs(Number(r[2].replace(",",".")))>=1e6))return prepared("Usa hasta 20 pares etiqueta=valor separados por punto y coma.")
    spec={type:/lineas?/.test(n)?"line":"bar",title:"Gráfica de datos",labels:rows.map(r=>r![1]),values:rows.map(r=>Number(r![2].replace(",",".")))}
  }
  return done("**Gráfica calculada sin IA.**\n\n```eduai-chart\n"+JSON.stringify(spec)+"\n```")
}
async function askPaper(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const auth=authenticated(options)
  if(!auth)return failed("Inicia sesión para consultar ChatPaper.")
  const msg=request(args),name=safe(msg.match(/["“]([^"”]+)["”]/)?.[1],180),question=safe(msg.match(/\bpregunta\s*:\s*([\s\S]+)/i)?.[1],3000)
  const cached=/resumen guardado|resumen existente/.test(normalizeIntent(msg))
  if(!name||(!cached&&!question))return prepared('Indica un documento guardado entre comillas y tu pregunta: ChatPaper "Título"; pregunta: ¿Cuál es la conclusión?')
  try{
    const found=await auth.db.from("paper_documents").select("id,title,bucket,file_path,summary,page_count").eq("user_id",auth.userId).eq("title",name).eq("bucket","papers").limit(2)
    if(found.error||found.data?.length!==1)return prepared("No encontré un documento propio con ese título único en ChatPaper.")
    const paper=found.data[0]
    if(typeof paper.file_path!=="string"||!paper.file_path.startsWith(auth.userId+"/"))return failed("No se confirmó el acceso al documento privado.")
    if(cached&&paper.summary?.trim())return {...done("**Resumen guardado de ChatPaper**\n\n"+String(paper.summary).slice(0,12000)),reused:true}
    const generated=await api(base,"/api/agents/paper",options,{message:question||"Resume el documento",history:[],paperTitle:paper.title,storagePath:paper.file_path,storageBucket:"papers",documentId:paper.id})
    if(typeof generated.text!=="string"||!generated.text.trim())return {success:false,engine:"agent",output:"ChatPaper no pudo analizar este documento."}
    const citations=Array.isArray(generated.citations)?generated.citations as Row[]:[]
    const pages=citations.filter(c=>Number.isInteger(c.pageStart)&&Number.isInteger(c.pageEnd)).slice(0,8).map(c=>`- Páginas ${c.pageStart}–${c.pageEnd}`).join("\n")
    return {success:true,engine:generated.reused===true?"agent":"ai",reused:generated.reused===true,output:generated.text+(pages?"\n\n**Fragmentos recuperados de ChatPaper**\n"+pages:"")}
  }catch{return failed("No pude acceder al documento con los permisos actuales de ChatPaper.")}
}
async function searchWebSources(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const query=safe(request(args).replace(/^.*?\b(?:fuentes|enlaces|paginas web|en la web)\b\s*(?:sobre|de|para)?\s*/i,""),250)
  if(query.length<3)return prepared("Indica el tema de las fuentes que necesitas.")
  try{
    const r=await api(base,"/api/web/search",options,{query,skipAI:true})
    const rows=Array.isArray(r.results)?r.results as Row[]:[]
    const links=rows.slice(0,6).map(row=>{const url=validHttps(row.url);return url?"- "+link(safe(row.title)||"Fuente",url)+(row.snippet?" · "+text(row.snippet):""):null}).filter(Boolean)
    if(links.length)return done("**Fuentes recuperadas por búsqueda web (sin IA generativa)**\n\n"+links.join("\n\n"))
    // Only if the search services failed to find sources: use the existing
    // Investigador once, not a second generic AI call.
    const result=await api(base,"/api/agents/investigador",options,{message:"Busca fuentes verificables sobre: "+query,history:[]})
    if(typeof result.text!=="string"||!result.text.trim())return {success:false,engine:"agent",output:"No encontré fuentes verificables."}
    return {success:true,engine:"agent",output:"Los buscadores directos no encontraron fuentes. Consulté al Investigador.\n\n"+result.text}
  }catch{return failed("No se confirmó la búsqueda de fuentes. No inventaré referencias.")}
}
async function searchMusicCatalog(args:Args,base:string,options?:ToolExecutionOptions):Promise<ToolResult>{
  const msg=request(args),query=safe(msg.match(/["“]([^"”]+)["”]/)?.[1]||msg.replace(/^.*?\b(?:eduai music|catalogo de musica|catalogo musical)\b\s*(?:sobre|de|para|a)?\s*/i,""),150)
  if(query.length<2)return prepared("Indica el artista, título o género que quieres buscar.")
  try{
    const r=await api(base,"/api/music/search?"+new URLSearchParams({q:query,provider:"all",limit:"6"}),options)
    if(!Array.isArray(r.tracks)||r.ok!==true)return failed("EduAI Music no confirmó resultados.")
    // Metadata alone, never fetch, embed, download or reproduce audio/video.
    const entries=(r.tracks as Row[]).slice(0,6).map(track=>"- "+text(track.title)+" · "+text(track.artist))
    return done(entries.length?"**Resultados del catálogo musical (metadatos)**\n\n"+entries.join("\n")+"\n\n[Elegir reproducción manualmente en EduAI Music](/music)":"No encontré coincidencias. [EduAI Music](/music).")
  }catch{return failed("No se pudo consultar el catálogo musical.")}
}
type Handler=(a:Args,b:string,o?:ToolExecutionOptions)=>ToolResult|Promise<ToolResult>
const definitions: Array<[DirectToolName,string,string,Handler]>=[
 ["list_resources","Consultar mis recursos","📁",listResources],
 ["search_library","Buscar en Biblioteca","📚",searchLibrary],
 ["lookup_curriculum","Consultar OA locales","🎯",(a)=>lookupCurriculum(a)],
 ["create_workspace","Crear proyecto Workspace","📂",createWorkspace],
 ["create_notebook","Crear cuaderno Open Work","📓",createNotebook],
 ["create_whiteboard","Crear pizarra editable","🖍️",createWhiteboard],
 ["create_collaboration_room","Crear sala colaborativa","👥",createRoom],
 ["create_support_report","Registrar reporte de falla","🛠️",createReport],
 ["create_creator_document","Crear recurso educativo editable","📄",createCreatorDocument],
 ["revise_creator_document","Revisar borrador propio","📝",reviseCreatorDocument],
 ["make_data_table","Crear tabla de datos","📊",makeDataTable],
 ["save_workspace_note","Guardar nota en Workspace","📝",saveWorkspaceNote],
 ["admin_summary","Consultar estadísticas administrativas","📊",adminSummary],
 ["create_creative_template","Crear plantilla de Cuaderno creativo","🎨",createCreativeTemplate],
 ["make_chart","Graficar datos y funciones","📈",(args)=>makeChart(args)],
 ["ask_paper","Consultar ChatPaper privado","📑",askPaper],
 ["search_web_sources","Buscar fuentes web","🔎",searchWebSources],
 ["search_music_catalog","Consultar catálogo musical","🎵",searchMusicCatalog],
]
export const DIRECT_TOOLS:ToolDefinition[]=definitions.map(([name,label,icon,handler])=>({
 name,label,icon,category:"content",enabled:true,description:label+" mediante los servicios de EduAI.",params:[{name:"request",type:"string",description:"Solicitud explícita del usuario",required:true}],async execute(args,baseUrl,options){return handler(args,baseUrl,options)}
}))
