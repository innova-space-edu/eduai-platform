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
const folder=join(process.env.RUNNER_TEMP||tmpdir(),"admin-compact-browser")
mkdirSync(folder,{recursive:true})
const stubs={
 "next/navigation":'const router={push(){},replace(){}};export const useRouter=()=>router;export const usePathname=()=>"/admin";',
 "next/link":'import React from "react";export default function Link({prefetch,children,...p}){return <a {...p}>{children}</a>}',
 "@/lib/supabase/client":'export function createClient(){return {auth:{getUser:async()=>({data:{user:{id:"fixture",email:"admin@example.test"}}})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{email:"admin@example.test"},error:null})})})})}}'
}
const source='import React from "react";import {createRoot} from "react-dom/client";import Admin from "./app/admin/page";createRoot(document.getElementById("root")).render(<Admin/>);'
const bundle=await build({stdin:{contents:source,loader:"tsx",resolveDir:process.cwd(),sourcefile:"admin-fixture.tsx"},bundle:true,write:false,format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},plugins:[{name:"mock-admin-transport",setup(b){b.onResolve({filter:/.*/},a=>Object.hasOwn(stubs,a.path)?{path:a.path,namespace:"fixture"}:undefined);b.onLoad({filter:/.*/,namespace:"fixture"},a=>({contents:stubs[a.path],loader:"tsx",resolveDir:process.cwd()}))}}]})
const css=(await postcss([tailwind({base:process.cwd(),optimize:false})]).process(readFileSync("app/globals.css","utf8"),{from:resolve("app/globals.css")})).css
const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/fixture.css"><div id="root"></div><script src="/fixture.js"></script></html>'
const stats={totalUsers:18,totalSessions:54,totalExams:33,openReports:1}
const analytics={overview:{activeModules:11,totalModules:27,activeAgents:7,totalAgents:21},moduleRows:[{key:"planner",name:"Planificador MINEDUC",category:"Docencia",href:"/educador",icon:"P",agentKey:"planner",agentName:"Planificador",events:64,storedRecords:2,uniqueUsers:2}],agentRows:[{key:"planner",name:"Planificador",modules:["Planificador MINEDUC"],events:64,uniqueUsers:2}]}
const traffic={views7:60,publicViews7:40,users7:3,todayUsers:2,recent:1,days:Array.from({length:30},(_,i)=>({date:"2026-11-"+String(i+1).padStart(2,"0"),authenticated:i,public:i%5}))}
const user={id:"user-test",name:"Cuenta de prueba",email:"fixture@example.test",level:2,xp:0,streak_days:0,created_at:"2026-11-01",role:"teacher",lastSignIn:"2026-12-11T12:00:00Z",suspended:false}
let report={id:"ticket-test",subject:"Reporte de prueba",description:"Solicitud de prueba",category:"problema",status:"abierto",user_name:"Usuario de prueba",user_email:"fixture@example.test",created_at:"2026-12-11T12:00:00Z",admin_reply:null}
const posts=[]
let analyticsCalls=0
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,"http://localhost")
 if(url.pathname==="/fixture.js"){res.setHeader("Content-Type","application/javascript");return res.end(bundle.outputFiles[0].text)}
 if(url.pathname==="/fixture.css"){res.setHeader("Content-Type","text/css");return res.end(css)}
 if(url.pathname==="/api/admin/edu-claw/overview"){res.setHeader("Content-Type","application/json");return res.end(JSON.stringify({checkedAt:"2026-12-12T12:00:00Z",monitor:"fixture",incidents:[],tasks:[],providers:[],counts:{open:0,acknowledged:0,high:0,pendingTasks:0},limitations:[],completeSystemAudit:false}))}
 if(url.pathname==="/api/admin"){
  res.setHeader("Content-Type","application/json")
  if(req.method==="POST"){let raw="";for await(const part of req)raw+=part;const data=JSON.parse(raw);posts.push(data);report={...report,status:data.status||data.newStatus||report.status,admin_reply:data.reply||report.admin_reply};return res.end(JSON.stringify({success:true}))}
  const action=url.searchParams.get("action")
  if(action==="analytics"){analyticsCalls++;return res.end(JSON.stringify(analytics))}
  if(action==="stats")return res.end(JSON.stringify(stats))
  if(action==="traffic")return res.end(JSON.stringify(traffic))
  if(action==="users"){const items=url.searchParams.get("search")==="nadie"?[]:[user];return res.end(JSON.stringify({users:items,total:items.length}))}
  if(action==="reports"){const filter=url.searchParams.get("status");const items=filter&&filter!==report.status?[]:[report];return res.end(JSON.stringify({reports:items,total:items.length}))}
  res.statusCode=404;return res.end(JSON.stringify({error:"unknown action"}))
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
 const text=async(t)=>page.waitForFunction(v=>document.body.textContent.includes(v),{},t)
 const click=async(t)=>{await page.waitForFunction(v=>[...document.querySelectorAll("button")].some(b=>b.textContent.trim()===v&&!b.disabled),{},t);await page.evaluate(v=>[...document.querySelectorAll("button")].find(b=>b.textContent.trim()===v&&!b.disabled).click(),t)}
 const noOverflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),"page overflow")
 for(const width of [1440,390]){
  await page.setViewport({width,height:900})
  await page.goto(base,{waitUntil:"networkidle0"})
  await text("EduAI — Innova Space Education")
  await text("Vistas web · 7 días")
  await page.waitForFunction(()=>document.querySelector("main").textContent.includes("100"))
  assert.equal(await page.$$eval('a[href="/admin/reporte"]',e=>e.length),1)
  assert.equal(await page.$$eval('a[href="/admin/registros"]',e=>e.length),1)
  await page.waitForSelector('button[aria-label="Notificaciones administrativas"]')
  assert.equal(await page.evaluate(()=>document.querySelectorAll('button[aria-label="Notificaciones administrativas"]').length),1)
  await page.click('button[aria-label="Notificaciones administrativas"]')
  await page.waitForSelector('[aria-label="Centro de notificaciones Edu Claw"]')
  await page.keyboard.press("Escape")
  await page.waitForFunction(()=>!document.querySelector('[aria-label="Centro de notificaciones Edu Claw"]'))
  await noOverflow()
  await page.screenshot({path:join(folder,"summary-"+width+".png")})
  await click("Agentes")
  await text("Planificador")
  const before=analyticsCalls
  await click("Módulos/agentes")
  await page.waitForSelector('[role="dialog"]')
  assert.equal(analyticsCalls,before)
  await page.keyboard.press("Escape")
  await page.waitForFunction(()=>!document.querySelector('[role="dialog"]'))
  await click("Usuarios")
  await text("Cuenta de prueba")
  assert.equal(await page.$$eval('a[href="/admin/usuarios/user-test"]',e=>e.length),1)
  await noOverflow()
  await page.screenshot({path:join(folder,"users-"+width+".png")})
  await page.type('[aria-label="Buscar usuarios"]',"nadie")
  await click("Buscar")
  await text("No se encontraron usuarios.")
  await click("Soporte")
  await text("Solicitud de prueba")
  await noOverflow()
  await page.screenshot({path:join(folder,"support-"+width+".png")})
  await page.select('[aria-label="Estado del reporte"]',"cerrado")
  await text("Sin reportes para esta búsqueda.")
  await page.select('[aria-label="Estado del reporte"]',"")
  await text("Solicitud de prueba")
  await page.type("#admin-reply","Respuesta de prueba")
  await click("Guardar respuesta")
  await text("Respuesta registrada")
  await text("Respuesta de prueba")
  assert.equal(posts.at(-1).action,"reply_report")
  assert.equal(posts.at(-1).reportId,"ticket-test")
  await page.select('[aria-label="Cambiar estado"]',"cerrado")
  await page.waitForFunction(()=>document.querySelector('[aria-label="Cambiar estado"]')?.value==="cerrado")
  assert.equal(posts.at(-1).action,"update_report_status")
  report={...report,status:"abierto",admin_reply:null}
 }
 assert.deepEqual(errors,[])
 console.log("PASS compact admin: real component, one navigation, live metrics, users search, support filter/reply/status, desktop/mobile overflow")
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
