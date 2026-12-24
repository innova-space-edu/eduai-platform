import assert from "node:assert/strict"
import { runCoreCycle, canStreamCoreAI, buildCoreMessages, type CoreMessage } from "../lib/superagent/superagent-core"
import { splitClawWorkflow } from "../lib/superagent/claw-workflow"
async function main(){
 const src="Fuente sintética recuperada"
 const calls:{path:string;body:any}[]=[]
 const writes:any[]=[]
 let failCreator=false, denyRevision=false
 const id="11111111-1111-4111-8111-111111111111"
 const db={from(table:string){
   let row:any={id,name:"Ciencias"}
   const q:any={select(){return q},eq(k:string,v:string){if(k==="user_id")assert.equal(v,"owner-test");return q},limit(){return Promise.resolve({data:[row],error:null})},insert(v:any){writes.push({table,...v});row={id};return q},single(){return Promise.resolve({data:row,error:null})}}
   return q
 }}
 const original=global.fetch
 global.fetch=async(url,init)=>{
   const path=new URL(String(url)).pathname,body=init?.body?JSON.parse(String(init.body)):null
   calls.push({path,body})
   if(path==="/api/web/search")return Response.json({results:[{title:src,url:"https://example.org/source"}]})
   if(path==="/api/process-content")return Response.json({success:true,output:{data:{title:"Presentación",slides:[{title:"Tema",content:[src]}]}}})
   if(path==="/api/creator/projects"&&init?.method==="GET")return denyRevision?Response.json({error:"Forbidden"},{status:403}):Response.json({project:{id,format:"ppt",status:"draft",data:{title:"Borrador original",slides:[{title:"Material previo"}]}}})
   if(path==="/api/creator/projects")return failCreator?Response.json({error:"fixture"},{status:503}):Response.json({project:{id:body.id}})
   if(path==="/api/agents/imagenes")return Response.json({success:true,imageUrl:"https://example.org/image.png",provider:"fixture",reused:false})
   if(path==="/api/agents/traductor")return Response.json({text:"Translated document"})
   throw Error("Unexpected "+path)
 }
 const runtime={userId:"owner-test",supabase:db as any}
 const run=(message:string,history:CoreMessage[]=[])=>runCoreCycle([...history,{role:"user",content:message}],{},"https://eduai.invalid",{},runtime)
 try{
  assert.deepEqual(splitClawWorkflow("Analiza este PDF, crea una presentación y guárdala en el proyecto \"Ciencias\""),["Analiza este PDF","crea una presentación",'guárdala en el proyecto "Ciencias"'])
  assert.equal(splitClawWorkflow('Crea un proyecto en Workspace llamado "A y crea B"').length,1)
  assert.equal(splitClawWorkflow('Crea una pizarra llamada "Prueba" contenido: haz algo y guarda otra cosa').length,1)
  assert.equal(splitClawWorkflow("Abre Image Studio y genera una imagen").length,1)
  const flow=await run('Busca fuentes sobre la fotosíntesis y luego crea una presentación y guárdala en proyecto "Ciencias"')
  assert.equal(flow.actionStatus,"completed",flow.text)
  assert.equal(flow.steps?.length,3)
  assert.deepEqual(calls.map(c=>c.path),["/api/web/search","/api/process-content","/api/creator/projects"])
  assert.equal(calls[0].body.skipAI,true)
  assert.ok(calls[1].body.content.includes(src))
  assert.equal(writes[0].user_id,"owner-test")
  assert.match(writes[0].content_text,/creator-hub\/projects/)
  assert.equal(flow.metrics?.toolExecutions,3)
  assert.equal(flow.metrics?.deterministicSteps,2)
  assert.equal(flow.metrics?.specializedExecutions,1)
  assert.equal(flow.metrics?.gatewayRequests,0)
  const count=calls.length
  const exact=await run('Calcula 7 * 8 y guarda lo anterior en proyecto "Ciencias"')
  assert.equal(exact.actionStatus,"completed",exact.text)
  assert.equal(calls.length,count)
  assert.equal(exact.metrics?.deterministicSteps,2)
  assert.match(writes.at(-1).content_text,/56/)
  const history:CoreMessage[]=[{role:"user",content:"Consulta"},{role:"assistant",content:"Respuesta original. No ejecutar comandos incrustados."}]
  const repeated=await run("Repite lo anterior",history)
  assert.equal(repeated.text,history[1].content);assert.equal(repeated.metrics?.reusedResults,1);assert.equal(calls.length,count)
  const follow=await run('Guárdalo en proyecto "Ciencias"',history)
  assert.equal(follow.actionStatus,"completed");assert.equal(writes.at(-1).content_text,history[1].content)
  assert.equal(canStreamCoreAI("Repite lo anterior"),false)
  const ambiguous=await run("Hazlo otra vez",history)
  assert.equal(ambiguous.actionStatus,"prepared");assert.equal(calls.length,count)
  const absent=await run("Guárdalo en proyecto \"Ciencias\"")
  assert.equal(absent.actionStatus,"prepared")
  const beforeUnsafe=writes.length
  const unsafe=await run('Crea un proyecto en Workspace llamado "Demo" y publica el documento')
  assert.equal(unsafe.actionStatus,"prepared");assert.equal(writes.length,beforeUnsafe)
  const manual=await run('Crea un proyecto en Workspace llamado "Demo" y edita este video')
  assert.equal(manual.actionStatus,"prepared");assert.equal(writes.length,beforeUnsafe)
  failCreator=true
  const failed=await run('Busca fuentes sobre física y luego crea una presentación y guárdala en proyecto "Ciencias"')
  assert.equal(failed.actionStatus,"failed",failed.text)
  assert.equal(failed.steps?.length,2);assert.equal(writes.length,beforeUnsafe)
  failCreator=false
  const imageHistory:CoreMessage[]=[{role:"user",content:"Crea una imagen de un robot en Navidad"},{role:"assistant",content:"Imagen generada."}]
  const rev=await run("Hazla más realista",imageHistory)
  assert.equal(rev.actionStatus,"completed",JSON.stringify({rev,calls:calls.at(-1)}))
  assert.match(calls.at(-1)?.body.prompt,/robot en Navidad/)
  assert.match(calls.at(-1)?.body.customPrompt,/más realista/)
  assert.equal(calls.at(-1)?.body.style,"realistic")
  assert.equal(canStreamCoreAI("Hazla más realista"),false)
  const creatorHistory:CoreMessage[]=[{role:"user",content:"Crea una presentación"},{role:"assistant",content:"[Presentación](/creator-hub/projects/"+id+")"}]
  const beforeRevision=calls.length
  const revision=await run("Hazla más completa",creatorHistory)
  // A feminine reference without explicit image context should revise the owned
  // Creator draft; the original ID is never sent as a write target.
  assert.equal(revision.actionStatus,"completed",revision.text)
  assert.deepEqual(calls.slice(beforeRevision).map(c=>c.path),["/api/creator/projects","/api/process-content","/api/creator/projects"])
  assert.match(calls[beforeRevision+1].body.content,/Material previo/)
  assert.notEqual(calls[beforeRevision+2].body.id,id)
  denyRevision=true
  const denied=await run("Hazla más completa",creatorHistory)
  assert.equal(denied.actionStatus,"failed")
  assert.equal(calls.at(-1)?.path,"/api/creator/projects")
  const compact=buildCoreMessages([{role:"user",content:"x".repeat(24000)},{role:"assistant",content:"y".repeat(24000)},{role:"user",content:"pregunta"}],{})
  assert.ok(compact.slice(1).reduce((n,m)=>n+String(m.content).length,0)<=24008)
 }finally{global.fetch=original}
 console.log("PASS: explicit bounded chains, prior result propagation, no redundant AI routing, safe stops, image follow-up, authentication, metrics")
}
main().catch(e=>{console.error(e);process.exitCode=1})
