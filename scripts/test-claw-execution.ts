import assert from "node:assert/strict"
import {jsPDF} from "jspdf"
import {runCoreCycle,canStreamCoreAI,extractToolArgs,coreTokenBudget,buildCoreMessages} from "../lib/superagent/superagent-core"
import {detectToolFromMessage,getToolByName,inlineArtifact} from "../lib/superagent/tool-registry"
import {isExactPdfImageRequest,requestedPdfPage} from "../lib/superagent/claw-intent"
import {renderClawPdfPage} from "../lib/superagent/claw-pdf-render"
import {prepareRichChatContent} from "../lib/text/prepare-rich-chat-content"
import {normalizeChatText} from "../lib/text/normalize-chat-text"
import {executeSuggestedAction} from "../lib/superagent/action-executor"

async function main(){
  const generate=["Necesito que me hagas una imagen", "Convierte este PDF en una imagen", "Transforma este documento en una infografía","Abre Image Studio y genera una imagen de la célula","Diseña una portada"]
  for(const question of generate){assert.equal(detectToolFromMessage(question),"generate_image",question);assert.equal(canStreamCoreAI(question),false)}
  for(const question of ["Abre Image Studio","¿Cómo generar una imagen?","¿Qué es un podcast?","No generes una imagen","Abre Audio Lab"])assert.equal(detectToolFromMessage(question),null,question)
  assert.equal(isExactPdfImageRequest("Necesito que me hagas una imagen del formato de esta entrevista"),true)
  assert.equal(isExactPdfImageRequest("Transforma este PDF en una infografía"),false)
  assert.equal(requestedPdfPage("convierte la página 2 del PDF en imagen"),2)
  assert.equal(coreTokenBudget("general",true,"hola"),1200)
  assert.ok(coreTokenBudget("general",true,"redacta un informe completo")>1200)
  assert.ok(coreTokenBudget("general",true,"resume",true)>1200)
  const secret="CONTENIDO SINTÉTICO 12345"
  const sourceContext="Archivo de ejemplo.pdf\n"+secret
  const build=buildCoreMessages([{role:"user",content:"Analiza el PDF"}],{sourceContext})
  assert.ok(!String(build[0].content).includes(secret))
  assert.ok(String(build.at(-1)?.content).includes(secret))
  assert.equal(extractToolArgs("generate_image","Genera una imagen de una flor",{sourceContext}).sourceContext,undefined)
  assert.equal(extractToolArgs("generate_image","Genera una imagen a partir del PDF",{sourceContext}).sourceContext,sourceContext)
  assert.equal(extractToolArgs("recommend_focus_music","Recomiéndame música",{sourceContext}).sourceContext,undefined)
  const requests:{path:string,body:any,headers:Headers}[]=[]
  const originalFetch=globalThis.fetch
  let failure=false
  const png="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF1sAAAAASUVORK5CYII="
  globalThis.fetch=async (url,init)=>{
    const path=new URL(String(url)).pathname
    const body=JSON.parse(String(init?.body||"{}"))
    requests.push({path,body,headers:new Headers(init?.headers)})
    if(failure)return new Response(JSON.stringify({success:false,error:"test error"}),{status:503,headers:{"Content-Type":"application/json"}})
    if(path.endsWith("/exam-generate"))return Response.json({success:true,questions:Array.from({length:body.mc+body.tf+body.dev},(_,i)=>({question:"Pregunta "+i,options:["A","B","C","D"],type:"multiple_choice",correctAnswer:0}))})
    if(path.endsWith("/formularios/generate"))return Response.json({suggestion:{title:"Encuesta de prueba",kind:"encuesta",questions:[{id:"q1",type:"short",label:"Pregunta simulada",required:false,options:[]}],settings:{}}})
    if(path.endsWith("/qr"))return Response.json({resource:{short_code:"Example123"}})
    return Response.json(path.endsWith("/imagenes")?{success:true,imageUrl:body.privateResult?png:"https://example.org/test.png",provider:"fixture"}:{success:true,text:"resultado simulado"})
  }
  const context={sourceContext,userId:"synthetic"}
  try{
    const result=await runCoreCycle([{role:"user",content:"Abre Image Studio y genera una imagen a partir de este documento"}],context,"https://eduai.invalid",{headers:{cookie:"synthetic-only"}})
    assert.equal(result.actionStatus,"completed");assert.equal(result.toolUsed,"generate_image")
    assert.equal(requests.at(-1)?.path,"/api/agents/imagenes")
    assert.equal(requests.at(-1)?.body.privateResult,true)
    assert.equal(requests.at(-1)?.body.requireStorage,false)
    assert.ok(requests.at(-1)?.body.prompt.includes(secret));assert.equal(requests.at(-1)?.headers.get("cookie"),"synthetic-only")
    assert.equal(result.toolResult?.artifacts?.[0].src,png)
    const nav=await runCoreCycle([{role:"user",content:"Abre Image Studio"}],{},"https://eduai.invalid")
    assert.equal(nav.wasToolCall,false);assert.equal(nav.actionStatus,"navigation")
    for(const [message,path] of [["Investiga fuentes sobre la fotosíntesis","/api/agents/investigador"],["Redacta una carta formal","/api/agents/redactor"],["Resuelve esta ecuación","/api/agents/matematico"],["Traduce este documento al inglés","/api/agents/traductor"]]){
      const r=await runCoreCycle([{role:"user",content:message}],context,"https://eduai.invalid")
      assert.equal(r.actionStatus,"completed",message);assert.equal(requests.at(-1)?.path,path)
      if(path.endsWith("traductor"))assert.ok(requests.at(-1)?.body.message.includes(secret))
      if(path.endsWith("investigador"))assert.ok(!JSON.stringify(requests.at(-1)?.body).includes(secret))
    }
    const pdf=await runCoreCycle([{role:"user",content:"Convierte el PDF en una imagen"}],{hasPdfAttachment:true,sourceContext},"https://eduai.invalid")
    assert.equal(pdf.actionStatus,"prepared");assert.equal(pdf.wasToolCall,false)
    const exam=await runCoreCycle([{role:"user",content:"Genera 3 preguntas de alternativas sobre triángulos"}],{},"https://eduai.invalid")
    assert.equal(exam.actionStatus,"completed");assert.equal(requests.at(-1)?.path,"/api/agents/exam-generate");assert.equal(requests.at(-1)?.body.mc,3)
    const form=await runCoreCycle([{role:"user",content:"Crea una encuesta sobre convivencia escolar"}],{},"https://eduai.invalid")
    assert.equal(form.actionStatus,"completed");assert.equal(requests.at(-1)?.path,"/api/agents/formularios/generate")
    const qr=await runCoreCycle([{role:"user",content:"Crea un QR de https://example.org"}],{},"https://eduai.invalid")
    assert.equal(qr.actionStatus,"completed");assert.equal(requests.at(-1)?.path,"/api/qr");assert.equal(requests.at(-1)?.body.visibility,"authenticated")
    const previous=requests.length
    assert.equal((await runCoreCycle([{role:"user",content:"Crea un QR"}],{},"https://eduai.invalid")).actionStatus,"prepared")
    assert.equal(requests.length,previous)
    failure=true
    assert.equal(getToolByName("generate_edu_video"),undefined)
    const beforeVideo=requests.length
    const video=await runCoreCycle([{role:"user",content:"Genera un video de prueba"}],{},"https://eduai.invalid")
    assert.equal(video.actionStatus,"prepared");assert.equal(requests.length,beforeVideo)
    assert.equal(inlineArtifact("image","data:image/svg+xml;base64,abcd","bad"),null)
    const failed=await runCoreCycle([{role:"user",content:"Genera una imagen"}],{},"https://eduai.invalid")
    assert.equal(failed.actionStatus,"failed");assert.ok(!failed.text.includes("test error"))
  }finally{globalThis.fetch=originalFetch}
  const prepared=await executeSuggestedAction({suggestion:{detected:true,target:"imagenes",intent:"create_visual_material",label:"Imagen",reason:"",suggestedGoal:"Prueba"},context:{userId:"fixture"}} as any)
  assert.equal(prepared.executed,false)
  assert.ok(!prepareRichChatContent("Hola<br>mundo").includes("<br>"))
  assert.ok(prepareRichChatContent("```html\n<br>\n```").includes("<br>"))
  assert.doesNotThrow(()=>normalizeChatText("&#999999999;"))
  const doc=new jsPDF();doc.text("FORMULARIO SINTETICO PAGINA 1",20,25);doc.addPage();doc.text("PAGINA 2",20,25)
  const bytes=new Uint8Array(doc.output("arraybuffer"))
  const rendered=await renderClawPdfPage(bytes,2)
  assert.equal(rendered.total,2);assert.equal(rendered.page,2)
  assert.equal(rendered.png.subarray(0,8).toString("hex"),"89504e470d0a1a0a")
  await assert.rejects(renderClawPdfPage(bytes,3))
  console.log("PASS: detección, navegación, ejecución real simulada, permisos reenviados, privacidad, multimedia, presupuesto, HTML, PDF real de dos páginas.")
}
main().catch(error=>{console.error(error);process.exitCode=1})
