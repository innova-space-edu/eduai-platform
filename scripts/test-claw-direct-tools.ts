import assert from "node:assert/strict"
import {runCoreCycle,canStreamCoreAI} from "../lib/superagent/superagent-core"
import {detectToolFromMessage,getEnabledTools,getToolByName} from "../lib/superagent/tool-registry"
import {manualMediaIntent} from "../lib/superagent/direct-intent"
import {makeWhiteboard} from "../lib/superagent/direct-tools"

async function main(){
  const fixtures=[
    ["Consulta mis planificaciones","list_resources"],
    ["Muestra mis proyectos de Creator Hub","list_resources"],
    ["Muestra mis plantillas de Cuaderno creativo","list_resources"],
    ["Busca libros de fotosíntesis en Biblioteca","search_library"],
    ["Dame OA 1 de Matemática de 1 medio","lookup_curriculum"],
    ['Crea un proyecto en Workspace llamado "Ciencias"',"create_workspace"],
    ['Crea un cuaderno en Open EDUAI Work llamado "Ciencias"',"create_notebook"],
    ['Crea una pizarra llamada "Ciencias" contenido: célula; núcleo',"create_whiteboard"],
    ['Crea una sala colaborativa llamada "Ciencias"',"create_collaboration_room"],
    ["Reporta una falla. Asunto: prueba; Descripción: muestra de prueba","create_support_report"],
    ["Crea una guía de estudio de química","create_creator_document"],
    ["Crea una presentación sobre la célula","create_creator_document"],
    ["Crea una tabla de datos. Datos: A;B\n1;2","make_data_table"],
    ['Guarda una nota en proyecto "Ciencias"; Texto: esta es una nota',"save_workspace_note"],
    ["Consulta las estadísticas administrativas","admin_summary"],
    ['Crea una plantilla cuadriculada para Cuaderno creativo llamada "Cuadrícula"',"create_creative_template"],
  ] as const
  for(const [message,tool] of fixtures){
    assert.equal(detectToolFromMessage(message),tool,message)
    assert.equal(canStreamCoreAI(message),false,message)
  }
  assert.equal(canStreamCoreAI("¿Por qué el cielo es azul?"),true,"General IA fallback remains available.")
  assert.equal(manualMediaIntent("Edita este audio"),"editing")
  assert.equal(manualMediaIntent("Genera un video de química"),"video")
  assert.ok(!getEnabledTools().some(t=>t.name==="generate_edu_video"))
  assert.equal(getToolByName("generate_edu_video"),undefined)
  const whiteboard=makeWhiteboard("Prueba",["Primer texto","Segundo texto"])
  assert.equal(whiteboard.pages[0].blocks.filter(b=>b.kind==="text").length,3)
  assert.equal(whiteboard.activePageId,whiteboard.pages[0].id)

  const calls:{path:string,body:any,headers:Headers}[]=[]
  const dbCalls:{table:string,action:string,value:unknown}[]=[]
  let denyAdmin=false,failWrites=false,emptySearch=false
  const uuid="11111111-1111-4111-8111-111111111111"
  function mockDb(){
    return {from(table:string){
      const row=table==="paper_documents"?{id:uuid,title:"Paper de prueba",bucket:"papers",file_path:"auth-user/test.pdf",summary:"Resumen previo",page_count:2}:table==="projects"?{id:uuid,name:"Ciencias"}:table==="eduai_forms"?{id:uuid,title:"Encuesta",status:"draft"}:{id:uuid,title:"Recurso sintético",name:"Recurso sintético"}
      let inserted=false
      const chain:any={
        select(value:string){dbCalls.push({table,action:"select",value});return chain},
        eq(key:string,value:unknown){dbCalls.push({table,action:"eq",value:{key,value}});return chain},
        neq(key:string,value:unknown){dbCalls.push({table,action:"neq",value:{key,value}});return chain},
        ilike(key:string,value:unknown){dbCalls.push({table,action:"ilike",value:{key,value}});return chain},
        order(){return chain},
        insert(value:any){inserted=true;dbCalls.push({table,action:"insert",value});return chain},
        limit(){return Promise.resolve({data:[row],error:null})},
        single(){return Promise.resolve({data:failWrites&&inserted?null:row,error:failWrites&&inserted?{message:"test fail"}:null})},
      }
      return chain
    }}
  }
  const previous=global.fetch
  global.fetch=async (url,init)=>{
    const path=new URL(String(url)).pathname
    const body=init?.body?JSON.parse(String(init.body)):undefined
    calls.push({path,body,headers:new Headers(init?.headers)})
    if(path==="/api/web/search"){assert.equal(body.skipAI,true);return Response.json({results:emptySearch?[]:[{title:"Fuente test",url:"https://example.org/source"}]})}
    if(path==="/api/agents/paper"){assert.equal(body.storagePath,"auth-user/test.pdf");return Response.json({text:"Respuesta ChatPaper",citations:[{pageStart:1,pageEnd:2}]})}
    if(path==="/api/agents/investigador")return Response.json({text:"Fuentes consultadas con el investigador"})
    if(path==="/api/music/search")return Response.json({ok:true,tracks:[{title:"Pista de prueba",artist:"Artista de prueba",src:"https://example.org/no-audio"}]})
    if(path==="/api/library/fulltext")return Response.json({books:[{title:"Prueba",sourceUrl:"https://example.org/book"}]})
    if(path==="/api/notebooks")return Response.json({notebook:{id:uuid}})
    if(path==="/api/whiteboard/notebooks")return Response.json({notebook:body.notebook})
    if(path==="/api/rooms")return Response.json(body?{room:{id:uuid},code:"ABCDEF"}:{rooms:[{topic:"Ciencias",code:"ABCDEF",status:"approved"}]})
    if(path==="/api/reports")return Response.json({success:true,report:{id:uuid}})
    if(path==="/api/admin")return denyAdmin?Response.json({error:"Forbidden"},{status:403}):Response.json({totalUsers:10,openReports:2,totalExams:4})
    if(path==="/api/creative-templates"){assert.ok(body.imageData.startsWith("data:image/png;base64,iVBOR"));return Response.json({template:{id:uuid}})}
    if(path==="/api/creator/projects")return Response.json({project:{id:body.id}})
    if(path==="/api/creator/educational-document"||path==="/api/process-content")return Response.json({success:true,output:{data:{title:"Material sintético",sections:[]}}})
    if(path==="/api/superagent/chat")return Response.json({success:true,text:"Idea uno\nIdea dos"})
    if(path==="/api/agents/formularios/generate")return Response.json({suggestion:{title:"Encuesta",kind:"encuesta",questions:[{id:uuid,type:"short",label:"Prueba",required:false,options:[]}],settings:{}}})
    if(path==="/api/agents/educador")return Response.json({text:"Plan simulado",selectedOAIds:body.config.selectedOAIds})
    throw Error("Unexpected fetch: "+path)
  }
  const runtime={userId:"auth-user",supabase:mockDb() as any}
  const run=(input:string,context:any={})=>runCoreCycle([{role:"user",content:input}],context,"https://eduai.invalid",{headers:{cookie:"test-only"}},runtime)
  try{
    const noAuth=await runCoreCycle([{role:"user",content:"Consulta mis proyectos"}],{userId:"forged"},"https://eduai.invalid")
    assert.equal(noAuth.actionStatus,"failed")
    for(const [message] of fixtures){
      const r=await run(message,{userId:"forged"})
      assert.equal(r.actionStatus,"completed",message+": "+r.text)
    }
    assert.ok(dbCalls.some(x=>x.action==="eq"&&(x.value as any).key==="user_id"&&(x.value as any).value==="auth-user"))
    assert.ok(!JSON.stringify(dbCalls).includes("forged"))
    assert.ok(calls.every(x=>x.headers.get("cookie")==="test-only"))
    const lookup=await run('Consulta ChatPaper "Paper de prueba"; pregunta: ¿qué concluye?')
    assert.equal(lookup.actionStatus,"completed");assert.equal(calls.at(-1)?.path,"/api/agents/paper")
    let beforeSearch=calls.length
    const cached=await run('Muestra resumen guardado ChatPaper "Paper de prueba"')
    assert.equal(cached.engine,"deterministic");assert.equal(calls.length,beforeSearch)
    const driveSearch=await run("Busca fuentes sobre la fotosíntesis")
    assert.equal(driveSearch.engine,"deterministic");assert.equal(calls.length,beforeSearch+1)
    emptySearch=true;beforeSearch=calls.length
    const fallback=await run("Busca fuentes sobre la fotosíntesis")
    assert.equal(fallback.engine,"agent");assert.deepEqual(calls.slice(beforeSearch).map(c=>c.path),["/api/web/search","/api/agents/investigador"])
    const music=await run("Busca en EduAI Music jazz")
    assert.equal(music.engine,"deterministic");assert.ok(!music.text.includes("no-audio"));assert.equal(calls.at(-1)?.path,"/api/music/search")
    const noAI=calls.length
    const chart=await run("Gráfica de barras: A=3; B=5")
    assert.equal(chart.engine,"deterministic");assert.ok(chart.text.includes("eduai-chart"));assert.equal(calls.length,noAI)
    const functionGraph=await run("Grafica y=x^2-2*x+1")
    assert.equal(functionGraph.actionStatus,"completed");assert.equal(calls.length,noAI)
    const math=await run("calcula 7 * 8")
    assert.equal(math.engine,"deterministic");assert.equal(calls.length,noAI)
    const blocked=await run("Genera un video de prueba")
    const manual=await run("Edita este audio")
    assert.equal(blocked.actionStatus,"prepared");assert.equal(manual.engine,"manual");assert.equal(calls.length,noAI)
    const literalForm=await run('Crea una encuesta llamada "Prueba"; Preguntas: ¿Cómo estás?; ¿Qué necesitas?')
    assert.equal(literalForm.engine,"deterministic");assert.equal(calls.length,noAI)
    assert.ok(dbCalls.some(x=>x.table==="eduai_forms"&&x.action==="insert"&&(x.value as any).status==="draft"))
    const n=calls.length
    const outline=await run('Crea una pizarra sobre la fotosíntesis')
    assert.equal(outline.engine,"ai")
    assert.deepEqual(calls.slice(n).map(x=>x.path),["/api/superagent/chat","/api/whiteboard/notebooks"])
    const plan=await run("Planifica una clase de Matemática 1 medio OA 1 el 2027-04-06 de 90 minutos")
    assert.equal(plan.actionStatus,"completed");assert.equal(calls.at(-1)?.path,"/api/agents/educador")
    assert.equal(calls.at(-1)?.body.config.sesiones,1)
    denyAdmin=true
    const denied=await run("Consulta las estadísticas administrativas")
    assert.equal(denied.actionStatus,"failed");assert.equal(calls.at(-1)?.path,"/api/admin")
    failWrites=true
    const before=calls.length
    const failed=await run('Crea un proyecto en Workspace llamado "Falla"')
    assert.equal(failed.actionStatus,"failed");assert.equal(calls.length,before,"No AI or retry after ambiguous write")
  }finally{global.fetch=previous}
  console.log("PASS: 16 direct intents, authenticated scoping, deterministic calls, one AI preparation when necessary, no video/editor, no retry on failed write.")
}
main().catch(error=>{console.error(error);process.exitCode=1})
