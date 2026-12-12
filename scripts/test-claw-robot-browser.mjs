// Browser regression of actual dashboard source with isolated auth/chat fixtures.
// No production login, API credentials, or paid inference are used.
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { createRequire } from "node:module"
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs"
import { join, resolve } from "node:path"
import { tmpdir } from "node:os"
import { createServer } from "node:http"
import puppeteer from "puppeteer-core"
import chromium from "@sparticuz/chromium"
import tailwind from "@tailwindcss/postcss"
const require=createRequire(import.meta.url)
const {build}=createRequire(require.resolve("tsx"))("esbuild")
const postcss=createRequire(require.resolve("@tailwindcss/postcss"))("postcss")
const folder=join(process.env.RUNNER_TEMP||tmpdir(),"claw-robot-browser")
mkdirSync(folder,{recursive:true})
const assets={
 "robot-hero.svg":{hash:"cf7766700f02e1c60624232de1b3b0b01db89a465e5828983549e5b7ce58f706",size:[240,114]},
 "robot-workspace.svg":{hash:"95290f22ff32506d2cce83b961a29630856e9017749545ec20182579862d4f98",size:[384,135]}
}
for(const [name,{hash}] of Object.entries(assets)){
 const svg=readFileSync("public/claw/"+name,"utf8")
 const match=svg.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)
 assert(match,name+" missing raster")
 assert.equal(createHash("sha256").update(Buffer.from(match[1],"base64")).digest("hex"),hash,name+" checksum")
}
const stubs={
 "next/navigation":'export const useRouter=()=>router;const router={push(){}};',
 "next/link":'import React from "react";export default function Link({prefetch,children,...p}){return <a {...p}>{children}</a>}',
 "@/lib/supabase/client":'export function createClient(){return {auth:{getUser:async()=>({data:{user:{email:"fixture@example.invalid",user_metadata:{name:"Prueba"}}}}),signOut:async()=>({})},from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:null})})})})}}',
 "@/components/mira/MiraVoicePopup":'import React from "react";export default function Mira(){return <button aria-label="Conversar por voz" className="w-9 h-9 rounded-full bg-blue-600 text-white">♪</button>}',
 "@/components/ai/TrainingFeedback":'export default function Feedback(){return null}',
 "@/components/ui/MathRenderer":'import React from "react";export default function MathRenderer({content}){return <div>{content}</div>}'
}
const source='import React from "react";import {createRoot} from "react-dom/client";import Dashboard from "./app/dashboard/page";createRoot(document.getElementById("root")).render(<Dashboard/>);'
const bundle=await build({stdin:{contents:source,loader:"tsx",resolveDir:process.cwd(),sourcefile:"claw-dashboard-fixture.tsx"},bundle:true,write:false,format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},plugins:[{name:"mock-infrastructure-only",setup(b){
 b.onResolve({filter:/.*/},a=>Object.hasOwn(stubs,a.path)?{path:a.path,namespace:"fixture"}:undefined)
 b.onLoad({filter:/.*/,namespace:"fixture"},a=>({contents:stubs[a.path],loader:"tsx",resolveDir:process.cwd()}))
}}]})
const css=(await postcss([tailwind({base:process.cwd(),optimize:false})]).process(readFileSync("app/globals.css","utf8"),{from:resolve("app/globals.css")})).css
const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/fixture.css"><div id="root"></div><script src="/fixture.js"></script></html>'
let sent=[]
const server=createServer(async(req,res)=>{
 const path=req.url?.split("?")[0]
 if(path==="/fixture.js"){res.setHeader("Content-Type","application/javascript");return res.end(bundle.outputFiles[0].text)}
 if(path==="/fixture.css"){res.setHeader("Content-Type","text/css");return res.end(css)}
 if(path?.startsWith("/claw/")&&Object.hasOwn(assets,path.slice(6))){res.setHeader("Content-Type","image/svg+xml");return res.end(readFileSync("public"+path))}
 if(path==="/api/agents/claw-chat"){
   res.setHeader("Content-Type","application/json")
   if(req.method==="POST"){let raw="";for await(const part of req)raw+=part;sent.push(JSON.parse(raw));return res.end(JSON.stringify({reply:"Respuesta de prueba",suggestions:[]}))}
   return res.end(JSON.stringify({tools:[],pages:[]}))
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
 for(const [width,height,visible] of [[1648,928,4],[1280,720,3],[390,844,1],[320,568,1]]){
   await page.setViewport({width,height})
   await page.goto(base,{waitUntil:"networkidle0"})
   await page.waitForSelector('.claw-refresh-action')
   await page.waitForFunction(n=>document.querySelectorAll('[data-claw-carousel-viewport] > div > div:not([inert]) button').length===n,{},visible)
   const metrics=await page.evaluate(()=>{
     const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}}
     const a=box(".claw-refresh-header"),b=box(".claw-refresh-composer"),c=box(".claw-refresh-transcript"),d=box(".claw-refresh-send")
     return {a,b,c,d,viewport:innerWidth,vertical:innerHeight,scroll:document.documentElement.scrollWidth,actions:[...document.querySelectorAll('[data-claw-carousel-viewport] > div > div:not([inert]) button')].map(x=>x.textContent)}
   })
   assert(metrics.scroll<=width+2,JSON.stringify(metrics))
   assert(metrics.b.bottom<=height+2&&metrics.d.right<=width+2&&metrics.b.top>=metrics.c.top,JSON.stringify(metrics))
   if(width===1648){
     for(const [name,{size}] of Object.entries(assets)){
       assert.deepEqual(await page.evaluate(async(name)=>{const i=document.querySelector('img[src="/claw/'+name+'"]');await i.decode();return [i.naturalWidth,i.naturalHeight]},name),size)
     }
     assert(metrics.actions.some(x=>x.includes("Corregir y revisar")))
     const art=await page.$eval(".claw-art-robot",el=>el.getBoundingClientRect().height)
     assert(art>50,"Artwork collapsed on desktop")
     await page.screenshot({path:join(folder,"dashboard-desktop.png")})
     await page.click('[aria-label="Acciones siguientes"]')
     await page.waitForFunction(()=>document.querySelector('[data-claw-carousel-viewport] > div > div:not([inert])').textContent.includes("Crear rúbrica"))
     await page.click('[aria-label="Acciones anteriores"]')
     const review=await page.$$(".claw-refresh-action")
     await review[3].click()
     await page.waitForFunction(()=>document.querySelector(".claw-refresh-composer textarea").value.includes("revisar y corregir"))
     await page.click(".claw-refresh-send")
     await page.waitForFunction(()=>document.querySelector(".claw-refresh-assistant")?.textContent.includes("Respuesta de prueba"))
     assert(sent[0].message.includes("revisar y corregir"))
     assert.equal(await page.$(".claw-welcome-art"),null)
     await page.screenshot({path:join(folder,"dashboard-chat.png")})
   }else if(width===390){
     await page.screenshot({path:join(folder,"dashboard-mobile.png")})
     await page.click('[aria-label="Acciones siguientes"]')
     await page.waitForFunction(()=>document.querySelector('[data-claw-carousel-viewport] > div > div:not([inert])').textContent.includes("Crear actividad"))
     await page.click('[aria-label="Adjuntar archivo"]')
   }
 }
 assert.deepEqual(errors,[])
 console.log("PASS: verified both artwork digests and browser decoding; real dashboard at 1648,1280,390,320; carousel and chat transition")
} finally {
 if(browser)await browser.close()
 await new Promise(r=>server.close(r))
}
