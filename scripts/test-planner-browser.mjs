// Browser regression using real planner and curriculum; mock only auth and generation transport.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { readFileSync, mkdirSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { tmpdir } from "node:os"
import { createServer } from "node:http"
import puppeteer from "puppeteer-core"
import chromium from "@sparticuz/chromium"
import tailwind from "@tailwindcss/postcss"
const require=createRequire(import.meta.url)
const {build}=createRequire(require.resolve("tsx"))("esbuild")
const postcss=createRequire(require.resolve("@tailwindcss/postcss"))("postcss")

const folder=join(process.env.RUNNER_TEMP||tmpdir(),"planner-browser")
mkdirSync(folder,{recursive:true})
const stubs={
 "next/navigation":'const router={push(){},replace(){}};export const useRouter=()=>router;',
 "next/link":'import React from "react";export default function Link({prefetch,children,...p}){return <a {...p}>{children}</a>}',
 "@/lib/supabase/client":"const fixture=[{\"id\":\"rubric-test\",\"user_id\":\"fixture-user\",\"title\":\"Rúbrica de prueba\",\"nivel\":\"media\",\"curso\":\"1° Medio\",\"asignatura\":\"Inglés\",\"tiempo_planificacion\":\"diaria\",\"duracion_minutos\":45,\"sesiones\":1,\"selected_oa_ids\":[\"oa1\"],\"content\":\"# Rúbrica de evaluación\\n\\n## Objetivo del documento\\nEvaluar presentación.\\n\\nGenerado por Eduai Platform . 2026\",\"planning_json\":{\"outputIntent\":\"rubrica\"},\"created_at\":\"2026-12-11T12:00:00Z\",\"updated_at\":\"2026-12-11T12:00:00Z\"},{\"id\":\"plan-test\",\"user_id\":\"fixture-user\",\"title\":\"Planificación de prueba\",\"nivel\":\"media\",\"curso\":\"1° Medio\",\"asignatura\":\"Química\",\"tiempo_planificacion\":\"diaria\",\"duracion_minutos\":45,\"sesiones\":1,\"selected_oa_ids\":[\"oa2\"],\"content\":\"# Planificación docente\",\"planning_json\":{},\"created_at\":\"2026-12-10T12:00:00Z\",\"updated_at\":\"2026-12-10T12:00:00Z\"}];function mutation(kind,payload){const eqs=[];const builder={eq(key,value){eqs.push([key,value]);return builder},select(){return builder},async single(){window.__plannerWrites??=[];window.__plannerWrites.push({kind,payload,eqs});await new Promise(r=>setTimeout(r,100));if(window.__plannerWriteMode===\"error\")return {data:null,error:{message:\"Fallo de guardado de prueba\"}};if(window.__plannerWriteMode===\"zero\")return {data:null,error:null};return {data:{id:kind===\"insert\"?\"saved-fixture\":eqs.find(e=>e[0]===\"id\")?.[1]},error:null}}};return builder}export function createClient(){return {auth:{getUser:async()=>({data:{user:{id:\"fixture-user\"}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({})},from:()=>({select:()=>({eq:()=>({order:async()=>({data:fixture,error:null})})}),insert:payload=>mutation(\"insert\",payload),update:payload=>mutation(\"update\",payload),delete:()=>mutation(\"delete\",null)})}}",
 "@/components/ai/TrainingFeedback":'export default function Feedback(){return null}',
 "@/lib/planning-pdf":'export async function exportPlanningPdf(){}',
 "@/lib/school-planning-pdf":'export async function exportSchoolPlanningPdf(){}',
 "@/lib/parvularia-planning-pdf":'export async function exportParvulariaPlanningPdf(){}',
 "@/components/educador/SchoolPlanningPreview":'export default function Preview(){return null}',
 "@/components/educador/ParvulariaPlanningPreview":'export default function Preview(){return null}'
}
const source='import React from "react";import {createRoot} from "react-dom/client";import Planner from "./app/educador/planner-page";import Archive from "./app/educador/planificaciones/page";createRoot(document.getElementById("root")).render(location.pathname==="/archive"?<Archive/>:<Planner/>);'
const bundle=await build({stdin:{contents:source,loader:"tsx",resolveDir:process.cwd(),sourcefile:"planner-fixture.tsx"},bundle:true,write:false,outfile:join(folder,"fixture.js"),loader:{".woff2":"dataurl",".woff":"dataurl",".ttf":"dataurl"},format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},plugins:[{name:"mock-infrastructure-only",setup(b){
 b.onResolve({filter:/.*/},a=>Object.hasOwn(stubs,a.path)?{path:a.path,namespace:"fixture"}:undefined)
 b.onLoad({filter:/.*/,namespace:"fixture"},a=>({contents:stubs[a.path],loader:"tsx",resolveDir:process.cwd()}))
}}]})
const jsBundle=bundle.outputFiles.find(f=>f.path.endsWith("/fixture.js"))
const mathCSS=bundle.outputFiles.find(f=>f.path.endsWith("/fixture.css"))
assert.ok(jsBundle,"Planner fixture must produce executable JavaScript")
assert.ok(mathCSS?.text.includes("KaTeX"),"Planner fixture must include actual math styles")
const css=(await postcss([tailwind({base:process.cwd(),optimize:false})]).process(readFileSync("app/globals.css","utf8"),{from:resolve("app/globals.css")})).css
const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/fixture.css"><div id="root"></div><script src="/fixture.js"></script></html>'

// Exercise the actual HTTPS handler with only its authentication dependency mocked.
const downloadBundle=await build({entryPoints:["app/api/agents/educador/download/route.ts"],bundle:true,write:false,format:"esm",platform:"node",plugins:[{name:"mock-download-auth",setup(b){
 b.onResolve({filter:/^@\/lib\/supabase\/server$/},()=>({path:"auth",namespace:"fixture"}))
 b.onLoad({filter:/.*/,namespace:"fixture"},()=>({contents:'export async function createClient(){return {auth:{getUser:async()=>({data:{user:globalThis.__eduaiTestUnauthenticated?null:{id:"fixture-user"}},error:null})}}}',loader:"js"}))
}}]})
const {POST:downloadPost}=await import("data:text/javascript;base64,"+Buffer.from(downloadBundle.outputFiles[0].contents).toString("base64"))
const downloadPath="/api/agents/educador/download"
const validTestPdf=new File(["%PDF-1.4\n%%EOF\n"],"rúbrica.pdf",{type:"application/pdf"})
function requestPdf(file=validTestPdf,origin="https://eduai.test",extra={}){
 const form=new FormData();form.append("pdf",file)
 return new Request("https://eduai.test"+downloadPath,{method:"POST",body:form,headers:{origin,...extra}})
}
assert.equal((await downloadPost(requestPdf(validTestPdf,"https://otro.test"))).status,403)
assert.equal((await downloadPost(requestPdf(validTestPdf,"https://eduai.test",{"sec-fetch-site":"cross-site"}))).status,403)
globalThis.__eduaiTestUnauthenticated=true
assert.equal((await downloadPost(requestPdf())).status,401)
globalThis.__eduaiTestUnauthenticated=false
assert.equal((await downloadPost(requestPdf(new File(["not PDF"],"bad.pdf",{type:"application/pdf"})))).status,400)
assert.equal((await downloadPost(requestPdf(new File(["%PDF-1.4\n%%EOF\n"],"bad.exe",{type:"application/octet-stream"})))).status,400)
assert.equal((await downloadPost(requestPdf(validTestPdf,"https://eduai.test",{"content-length":"5000000"}))).status,413)
assert.equal((await downloadPost(requestPdf(new File([new Uint8Array(4*1024*1024+1)],"big.pdf",{type:"application/pdf"})))).status,413)
const verifiedAttachment=await downloadPost(requestPdf())
assert.equal(verifiedAttachment.status,200)
assert.equal(verifiedAttachment.headers.get("content-type"),"application/octet-stream")
assert.equal(verifiedAttachment.headers.get("content-disposition"),'attachment; filename="rubrica.pdf"')
assert.match(verifiedAttachment.headers.get("cache-control"),/no-store/)
assert.equal(await verifiedAttachment.text(),"%PDF-1.4\n%%EOF\n")
console.log("PASS HTTPS attachment: auth, origin, PDF signature, size, filename and no cache")
let downloadResponses=[]
let sent=[]
let failNextResource=false
const server=createServer(async(req,res)=>{
 const path=req.url?.split("?")[0]
 if(path==="/fixture.js"){res.setHeader("Content-Type","application/javascript");return res.end(jsBundle.text)}
 if(path==="/fixture.css"){res.setHeader("Content-Type","text/css");return res.end(css+"\n"+mathCSS.text)}
 if(path===downloadPath&&req.method==="POST"){
   try{
     const request=new Request("http://"+req.headers.host+downloadPath,{method:"POST",body:req,duplex:"half",headers:req.headers})
     const response=await downloadPost(request)
     const bytes=Buffer.from(await response.arrayBuffer())
     downloadResponses.push({status:response.status,bytes,disposition:response.headers.get("content-disposition")})
     res.writeHead(response.status,Object.fromEntries(response.headers));return res.end(bytes)
   }catch(error){res.statusCode=500;return res.end(String(error))}
 }
 if(path==="/api/agents/educador"){
   res.setHeader("Content-Type","application/json")
   if(req.method==="POST"){
     let raw="";for await(const part of req)raw+=part;const request=JSON.parse(raw);sent.push(request)
     if(request.outputIntent!=="planificacion"){
       if(failNextResource){failNextResource=false;res.statusCode=422;return res.end(JSON.stringify({error:"El documento no superó la revisión de estructura. Tus datos se conservan; vuelve a generar.",code:"RESOURCE_DRAFT_RETRY",retryable:true}))}
       return res.end(JSON.stringify({text:(request.outputIntent==="rubrica"?"# Rúbrica de evaluación":"# Documento pedagógico de prueba")+"\n\n## Objetivo del documento\nObjetivo para "+request.outputIntent+"\n\nGenerado por Eduai Platform . 2026",provider:"fixture"}))
     }
     await new Promise(r=>setTimeout(r,4300));return res.end(JSON.stringify({text:"# Planificación de prueba\nSesión 1 · 2027-05-03",provider:"fixture"}))
   }
   return res.end(JSON.stringify({run:{status:"running",phase_index:3,total_phases:6,phase_label:"Generando planificación",detail:"Prueba de progreso"}}))
 }
 res.setHeader("Content-Type","text/html");res.end(html)
})
await new Promise(r=>server.listen(0,"127.0.0.1",r))
const base="http://127.0.0.1:"+server.address().port
const installed=[process.env.CHROME_BIN,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(p=>p&&existsSync(p))
let browser
try{
 browser=await puppeteer.launch({executablePath:installed||await chromium.executablePath(),args:installed?["--no-sandbox","--disable-dev-shm-usage"]:chromium.args,headless:true})
 const page=await browser.newPage()
 const errors=[]
 page.on("pageerror",e=>errors.push(String(e)))
 await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"reduce"}])

 const clickText=async(text)=>{await page.waitForFunction(t=>[...document.querySelectorAll("button")].some(b=>b.textContent.includes(t)&&!b.disabled),{},text);await page.evaluate(t=>[...document.querySelectorAll("button")].find(b=>b.textContent.includes(t)&&!b.disabled).click(),text)}
 const setInput=async(selector,value)=>{await page.$eval(selector,(el,v)=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(el,v);el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))},value)}
 for(const width of [1440,390]){
  await page.setViewport({width,height:900})
  await page.goto(base,{waitUntil:"networkidle0"})
  await clickText("Educación Media")
  await page.select('[aria-label="Asignatura o núcleo"]',"Inglés")
  await setInput('[aria-label="Fecha de inicio"]',"2027-05-03")
  for(const [horizon,end] of [["semanal","2027-05-09"],["quincenal","2027-05-17"]]){
   await page.select('[aria-label="Horizonte"]',horizon)
   await page.waitForFunction(d=>document.querySelector('[aria-label="Fecha de término"]')?.value===d,{},end)
  }
  await setInput('[aria-label="Profesor o profesora"]',"Docente de prueba")
  await clickText("Continuar")
  await page.waitForSelector("[data-planner-unit]")
  assert.equal(await page.$$eval("[data-planner-unit]",e=>e.length),4)
  assert.equal(await page.$$eval("[data-planner-oa]",e=>e.length),16)
  await page.click("[data-planner-oa]")
  const id=await page.$eval('[data-planner-oa][aria-pressed="true"]',e=>e.dataset.plannerOa)
  await clickText("The arts")
  assert.equal(await page.$eval('[data-planner-oa][aria-pressed="true"]',e=>e.dataset.plannerOa),id)
  await page.type('[aria-label="Buscar objetivos"]',"IN1M OA 02")
  await page.waitForFunction(()=>document.querySelectorAll("[data-planner-oa]").length===1)
  await clickText("Marcar visibles")
  await page.screenshot({path:join(folder,"oa-"+width+".png")})
  await clickText("Continuar")
  await page.waitForSelector('[aria-label="Fecha sesión 1"]')
  assert.ok(await page.$$eval('[aria-label^="Fecha sesión"]',e=>e.every(s=>[...s.options].every(o=>!["2027-05-08","2027-05-09","2027-05-15","2027-05-16"].includes(o.value)))))
  await clickText("Continuar")
  await clickText("Generar planificación")
  await page.waitForSelector('progress[aria-label="Avance de generación"]')
  assert.ok(await page.$eval("progress",e=>e.value<100))
  await page.waitForFunction(()=>document.querySelector("progress")?.value>5)
  await page.waitForFunction(()=>document.querySelector("progress")?.value===100)
  assert.ok(sent.at(-1).config.unidadId)
  assert.equal(sent.at(-1).config.tiempoPlanificacion,"quincenal")
  assert.equal(sent.at(-1).config.selectedOAIds.length,2)
  assert.ok(sent.at(-1).config.sessionDates.length===sent.at(-1).config.sesiones)
  assert.equal(sent.at(-1).config.plannerContractVersion,3)
  await page.screenshot({path:join(folder,"progress-"+width+".png")})
 }
 const fillResourceForm=async()=>{
  await page.waitForSelector("[data-resource-form]")
  const fields=await page.evaluate(()=>Array.from(document.querySelectorAll("[data-resource-field]"),el=>({key:el.dataset.resourceField,required:el.dataset.required==="true",choice:el.tagName==="SELECT"?el.options[1].value:null})))
  const values={}
  for(const f of fields){const sel=`[data-resource-field="${f.key}"]`;const value=f.choice||"Ejemplo pedagógico "+f.key;if(f.choice)await page.select(sel,value);else await setInput(sel,value);values[f.key]=value}
  return values
 }
 // Resource mode must not require a lective date and must send explicit intent and options.
 await page.setViewport({width:1440,height:900})
 await page.goto(base,{waitUntil:"networkidle0"})
 assert.ok(await page.$('[aria-label="Tipo de documento"]'))
 assert.equal(await page.$eval('[aria-label="Tipo de documento"]',e=>[...e.options].some(o=>o.value==="carta")),false)
 await page.select('[aria-label="Tipo de documento"]',"rubrica")
 await clickText("Continuar")
 await page.waitForFunction(()=>document.body.textContent.includes("Selecciona uno de esos niveles"))
 await clickText("Educación Media")
 await page.select('[aria-label="Asignatura o núcleo"]',"Inglés")
 assert.equal(await page.$("[data-planning-modes]"),null)
 await page.waitForFunction(()=>!document.querySelector('[aria-label="Fecha de inicio"]'))
 await setInput('[aria-label="Profesor o profesora"]',"Docente de prueba")
 await clickText("Continuar")
 await page.waitForSelector("[data-planner-oa]")
 await page.click("[data-planner-oa]")
 await clickText("Continuar")
 await page.waitForSelector('[aria-label="Número de criterios"]')
 await page.select('[aria-label="Número de criterios"]',"10")
 await page.select('[aria-label="Niveles de logro"]',"3")
 await page.waitForFunction(()=>document.body.textContent.includes("Puntaje máximo: 30 puntos"))
 await page.select('[aria-label="Número de criterios"]',"2")
 await page.waitForFunction(()=>document.body.textContent.includes("Puntaje máximo: 6 puntos"))
 await page.select('[aria-label="Número de criterios"]',"7")
 await page.waitForFunction(()=>document.body.textContent.includes("Puntaje máximo: 21 puntos"))
 await clickText("Continuar")
 await page.waitForFunction(()=>document.body.textContent.includes("Completa «Producto o desempeño a evaluar»"))
 const beforeSwitch=await fillResourceForm()
 assert.ok(beforeSwitch.product)
 await clickText("Atrás")
 await clickText("Atrás")
 await page.select('[aria-label="Tipo de documento"]',"guia")
 await page.select('[aria-label="Tipo de documento"]',"rubrica")
 await clickText("Continuar")
 await clickText("Continuar")
 await page.waitForSelector("[data-resource-form=rubrica]")
 assert.equal(await page.$eval('[data-resource-field="product"]',el=>el.value),"")
 assert.equal(await page.$eval('[aria-label="Número de criterios"]',el=>el.value),"4")
 await page.select('[aria-label="Número de criterios"]',"7")
 await page.select('[aria-label="Niveles de logro"]',"3")
 const rubricRequirements=await fillResourceForm()
 await page.type("textarea","Evaluar una presentación oral sobre profesiones.")
 await page.screenshot({path:join(folder,"rubric-config.png")})
 await clickText("Continuar")
 failNextResource=true
 await clickText("Generar documento")
 await page.waitForFunction(()=>document.body.textContent.includes("Tus datos se conservan")&&document.body.textContent.includes("Detenido"))
 assert.equal(await page.$('progress[aria-label="Avance de generación"]'),null)
 assert.deepEqual(sent.at(-1).resourceOptions,{criteria:7,levels:3,formVersion:1,requirements:rubricRequirements})
 // A failed request retains the user's configuration and allows a direct retry.
 await clickText("Generar documento")
 await page.waitForFunction(()=>document.querySelector("progress")?.value===100)
 assert.equal(sent.at(-1).outputIntent,"rubrica")
 assert.deepEqual(sent.at(-1).resourceOptions,{criteria:7,levels:3,formVersion:1,requirements:rubricRequirements})
 assert.equal(sent.at(-1).config.selectedOAIds.length,1)
 // Save errors must remain visible and duplicate clicks must not insert twice.
 await page.evaluate(()=>{window.__plannerWriteMode="error"})
 await clickText("💾 Guardar")
 await page.waitForFunction(()=>document.body.textContent.includes("Fallo de guardado de prueba"))
 await page.evaluate(()=>{
   window.__plannerWriteMode="ok";
   const button=[...document.querySelectorAll("button")].find(b=>b.textContent.includes("💾 Guardar"))
   button.click();button.click()
 })
 await page.waitForFunction(()=>document.body.textContent.includes("Guardado correctamente en tu Archivo pedagógico"))
 let writes=await page.evaluate(()=>window.__plannerWrites)
 assert.equal(writes.length,2)
 assert.ok(writes.every(w=>w.kind==="insert"))
 assert.equal(writes[1].payload.user_id,"fixture-user")
 assert.ok(writes[1].payload.content.includes("# Rúbrica de evaluación"))
 await page.evaluate(()=>{window.__plannerWriteMode="zero"})
 await clickText("Actualizar guardado")
 await page.waitForFunction(()=>document.body.textContent.includes("No se confirmó la actualización del documento"))
 writes=await page.evaluate(()=>window.__plannerWrites)
 assert.equal(writes.length,3)
 assert.equal(writes[2].kind,"update")
 assert.deepEqual(writes[2].eqs,[["id","saved-fixture"],["user_id","fixture-user"]])
 assert.ok(await page.$('a[href="/educador/planificaciones/saved-fixture"]'))
 console.log("PASS saved planning: visible error, duplicate insert prevention, returned ID and owned update")
 // Actual PDF exporter + top-level HTTPS form through the real route handler.
 await page.evaluate(()=>document.documentElement.setAttribute("data-eduai-mobile-page","educador"))
 // Even if Chromium advertises native picker/share, the prepared HTTPS attachment must take priority.
 await page.evaluate(()=>{
   window.__plannerAlternateDownloads=0
   Object.defineProperty(window,"showSaveFilePicker",{configurable:true,value:async()=>{window.__plannerAlternateDownloads++;throw new Error("Alternate picker should not run")}})
   Object.defineProperty(navigator,"share",{configurable:true,value:async()=>{window.__plannerAlternateDownloads++;throw new Error("Alternate share should not run")}})
   Object.defineProperty(navigator,"canShare",{configurable:true,value:()=>true})
 })
 await clickText("Exportar PDF")
 await page.waitForSelector("#eduai-planning-pdf-download[open]")
 const prepared=await page.evaluate(async()=>{
   const form=document.querySelector("#eduai-pdf-transfer")
   const file=form.querySelector("input[type=file]").files[0]
   const buttons=document.querySelectorAll("#eduai-planning-pdf-download form button, #eduai-planning-pdf-download a")
   const original=new Uint8Array(await file.arrayBuffer())
   return {action:new URL(form.action).pathname,method:form.method,enctype:form.enctype,target:form.target,name:file.name,mime:file.type,magic:String.fromCharCode(...original.slice(0,5)),length:original.length,single:buttons.length===1}
 })
 assert.equal(prepared.action,downloadPath)
 assert.equal(prepared.method,"post")
 assert.equal(prepared.enctype,"multipart/form-data")
 assert.equal(prepared.target,"_self")
 assert.equal(prepared.mime,"application/pdf")
 assert.equal(prepared.magic,"%PDF-")
 assert.ok(prepared.name.endsWith(".pdf")&&prepared.length>1000&&prepared.single)
 const downloadDirectory=join(folder,"actual-https-downloads")
 mkdirSync(downloadDirectory,{recursive:true})
 const cdp=await page.createCDPSession()
 await cdp.send("Page.setDownloadBehavior",{behavior:"allow",downloadPath:downloadDirectory})
 await page.click("#eduai-pdf-save")
 const downloaded=join(downloadDirectory,prepared.name)
 for(let i=0;i<100&&!existsSync(downloaded);i++)await new Promise(r=>setTimeout(r,100))
 assert.ok(existsSync(downloaded),"actual PDF download from HTTPS form")
 assert.equal(await page.evaluate(()=>window.__plannerAlternateDownloads),0,"the HTTPS attachment must precede advertised alternate capabilities")
 assert.equal(downloadResponses.length,1)
 assert.equal(downloadResponses[0].status,200)
 assert.equal(downloadResponses[0].disposition,'attachment; filename="'+prepared.name+'"')
 assert.deepEqual(readFileSync(downloaded),downloadResponses[0].bytes)
 assert.equal(readFileSync(downloaded).length,prepared.length)
 assert.equal(readFileSync(downloaded).subarray(0,5).toString(),"%PDF-")
 assert.ok(await page.$("#eduai-planning-pdf-download[open]"),"attachment must preserve planner document")
 await page.click("#eduai-planning-pdf-download > button")
 await page.waitForFunction(()=>!document.querySelector("#eduai-planning-pdf-download"))
 await page.evaluate(()=>document.documentElement.removeAttribute("data-eduai-mobile-page"))
 await clickText("Exportar PDF")
 assert.equal(await page.$("#eduai-planning-pdf-download"),null)
 assert.equal(downloadResponses.length,1)
 console.log("PASS actual generated rubric PDF HTTPS attachment and unchanged desktop flow")
 // Navigate to each other resource, change an editable section count and verify
 // the real Planner transports that exact count without requiring a calendar.
 const resourceIntents=["indicadores","guia","tarea","adaptacion","interdisciplinario","actividad","secuencia","efemeride","feria","proyecto","evento","taller","campana","salida"]
 for(const intent of resourceIntents){
   await page.setViewport({width:resourceIntents.indexOf(intent)%2?390:1440,height:900})
   await page.goto(base,{waitUntil:"networkidle0"})
   await clickText("Educación Media")
   await page.select('[aria-label="Asignatura o núcleo"]',"Inglés")
   await page.select('[aria-label="Tipo de documento"]',intent)
   await page.waitForFunction(()=>!document.querySelector('[aria-label="Fecha de inicio"]'))
   await setInput('[aria-label="Profesor o profesora"]',"Docente de prueba")
   await clickText("Continuar")
   await page.waitForSelector("[data-planner-oa]")
   await page.click("[data-planner-oa]")
   await clickText("Continuar")
   await page.waitForSelector('select[aria-label^="Cantidad de "]')
   const field=await page.$eval('select[aria-label^="Cantidad de "]',el=>({label:el.getAttribute("aria-label"),value:el.options[el.options.length-1].value}))
   await page.select('select[aria-label="'+field.label+'"]',field.value)
   const requirements=await fillResourceForm()
   await page.type("textarea","Crear un recurso sobre comunicación oral con roles y evidencias.")
   await clickText("Continuar")
   await clickText("Generar documento")
   await page.waitForFunction(()=>document.querySelector("progress")?.value===100)
   assert.equal(sent.at(-1).outputIntent,intent)
   assert.equal(sent.at(-1).resourceOptions.sectionRows["0"],Number(field.value))
   assert.deepEqual(sent.at(-1).resourceOptions.requirements,requirements)
   assert.equal(sent.at(-1).resourceOptions.formVersion,1)
   assert.equal(sent.at(-1).config.selectedOAIds.length,1)
 }
 console.log("PASS all 15 custom planner forms: exact selectable counts, rubric levels, failed-generation retry and correct payload")
 await page.goto(base,{waitUntil:"networkidle0"})
 await clickText("Educación Media")
 await page.select('[aria-label="Tipo de documento"]',"feria")
 assert.equal(await page.$("[data-planning-modes]"),null)
 assert.equal(await page.$('[aria-label="Horizonte"]'),null)
 await page.select('[aria-label="Tipo de documento"]',"")
 assert.ok(await page.$("[data-planning-modes]"))
 assert.ok(await page.$('[aria-label="Horizonte"]'))
 await page.goto(base+"/archive",{waitUntil:"networkidle0"})
 await page.waitForFunction(()=>document.body.textContent.includes("Archivo pedagógico"))
 await page.waitForFunction(()=>document.querySelectorAll("main article").length===2)
 assert.equal(await page.evaluate(()=>document.body.textContent.includes("Planificaciones organizadas como una nube")),false)
 await page.select('[aria-label="Filtrar por tipo de documento"]',"rubrica")
 await page.waitForFunction(()=>document.querySelectorAll("main article").length===1)
 assert.ok(await page.$eval("main article",el=>el.textContent.includes("Rúbrica de evaluación")))
 await page.screenshot({path:join(folder,"archive-filter.png")})
 await page.select('[aria-label="Filtrar por tipo de documento"]',"feria")
 await page.waitForFunction(()=>document.body.textContent.includes("No hay documentos de este tipo"))
 await page.select('[aria-label="Filtrar por tipo de documento"]',"")
 await page.waitForFunction(()=>document.querySelectorAll("main article").length===2)
 assert.deepEqual(errors,[])
 console.log("PASS archive: actual teaching list, type filter, empty state and restored items")
 console.log("PASS planner browser: unit/OA switching, weekly/fortnight dates, search, real progress UI and completion at desktop/mobile")
}finally{
 if(browser)await browser.close()
 await new Promise(r=>server.close(r))
}
