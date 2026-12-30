// Render the actual server-side download component in a local, isolated browser.
import assert from "node:assert/strict"
import { existsSync, mkdirSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { createServer } from "node:http"
import { join, resolve } from "node:path"
import { tmpdir } from "node:os"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"
import puppeteer from "puppeteer-core"
import chromium from "@sparticuz/chromium"
import tailwind from "@tailwindcss/postcss"

const require = createRequire(import.meta.url)
const postcss = createRequire(require.resolve("@tailwindcss/postcss"))("postcss")
const folder = join(process.env.RUNNER_TEMP || tmpdir(),"mobile-download-browser")
mkdirSync(folder,{recursive:true})
const legacyApk = "https://github.com/innova-space-edu/eduai-platform/releases/download/android-v0.6/EDUAI-Mobile-v0.6.apk"
const apk = "https://github.com/innova-space-edu/eduai-platform/releases/download/android-v0.9/EDUAI-Mobile-v0.9.apk"
const legacySha = "536ee8ac1eba0de54fc48bb3a00d2228eee69c3c40a7d76d047070aa5a2d1924"
const sha = "4626d9cb686165eb499d108eed8647ee8bfc0df3974ef103cadca69da028b1f0"
const apiBase = "https://api.github.com/repos/innova-space-edu/eduai-platform/releases/tags/"
const legacyRelease = { tag_name:"android-v0.6", draft:false, assets:[{browser_download_url:legacyApk,state:"uploaded",download_count:3}] }
const currentRelease = { tag_name:"android-v0.9", draft:false, prerelease:true, assets:[{browser_download_url:apk,state:"uploaded",size:116406511,digest:"sha256:"+sha,download_count:5}] }
const originalFetch=globalThis.fetch
const originalUrl=process.env.NEXT_PUBLIC_EDUAI_ANDROID_DOWNLOAD_URL
const mocks={
 "next/link":({children,...p})=>React.createElement("a",p,children),
 "next/image":({unoptimized,...p})=>React.createElement("img",p),
 "@/components/legal/LegalFooter":()=>React.createElement("footer",null,"Información legal")
}
const code=ts.transpileModule(readFileSync("app/descargar/page.tsx","utf8"),{fileName:"page.tsx",compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText
let normal
try {
 const compile=()=>{const module={exports:{}}; new Function("exports","module","require",code)(module.exports,module,id=>Object.hasOwn(mocks,id)?mocks[id]:require(id)); return module.exports.default}
 const requestLog=[]
 async function render(configured,legacy=legacyRelease,current=currentRelease) {
  requestLog.length=0
  if(configured===undefined) delete process.env.NEXT_PUBLIC_EDUAI_ANDROID_DOWNLOAD_URL
  else process.env.NEXT_PUBLIC_EDUAI_ANDROID_DOWNLOAD_URL=configured
  globalThis.fetch=async(url,options)=>{
   assert([apiBase+"android-v0.6",apiBase+"android-v0.9"].includes(url),"Only exact official API endpoints")
   assert.equal(options.next.revalidate,600)
   requestLog.push(url)
   const value=url.endsWith("android-v0.6") ? legacy : current
   if(value==="offline") throw new Error("simulated unavailable")
   if(typeof value==="number") return new Response(null,{status:value})
   return new Response(JSON.stringify(value))
  }
  return renderToStaticMarkup(await compile()())
 }
 const assertVersion=(html,url,hash,version)=>{
  assert(html.includes('href="'+url+'"'), "Official selected download link")
  assert(!html.includes('href="'+(url===apk?legacyApk:apk)+'"'), "No stale or unverified download link")
  assert(html.includes(hash), "Integrity information must describe the same APK")
  assert(!html.includes(url===apk?legacySha:sha), "No mismatched SHA")
  assert(html.includes("v"+version+" beta"),"Version matches link")
 }
 const assertCount=(html,count)=>{
  assert.match(html,new RegExp('Descargas de la app</p><p[^>]*>'+count+'</p>'))
 }
 const unavailable=html=>assert(html.includes("Conteo temporalmente no disponible"), "No misleading subtotal")
 normal=await render(legacyApk)
 assertVersion(normal,apk,sha,"0.9")
 assertCount(normal,8)
 assert(normal.includes("Novedades de v0.9"))
 assert.deepEqual(new Set(requestLog),new Set([apiBase+"android-v0.6",apiBase+"android-v0.9"]))
 const explicit=await render(apk)
 assertVersion(explicit,apk,sha,"0.9"); assertCount(explicit,8)
 const pending=await render(legacyApk,legacyRelease,404)
 assertVersion(pending,legacyApk,legacySha,"0.6"); assertCount(pending,3)
 const prematurelyConfigured=await render(apk,legacyRelease,404)
 assertVersion(prematurelyConfigured,legacyApk,legacySha,"0.6"); unavailable(prematurelyConfigured)
 // New asset must be public, uploaded, uniquely matched, exact size and digest.
 for(const invalid of [
  {...currentRelease,draft:true},
  {...currentRelease,tag_name:"android-v0.8"},
  {...currentRelease,assets:[]},
  {...currentRelease,assets:[...currentRelease.assets,...currentRelease.assets]},
  {...currentRelease,assets:[{...currentRelease.assets[0],state:"new"}]},
  {...currentRelease,assets:[{...currentRelease.assets[0],browser_download_url:"https://example.invalid/app.apk"}]},
  {...currentRelease,assets:[{...currentRelease.assets[0],size:116406512}]},
  {...currentRelease,assets:[{...currentRelease.assets[0],digest:"sha256:bad"}]},
 ]) {
  for(const config of [legacyApk,apk]) {
   const html=await render(config,legacyRelease,invalid)
   assertVersion(html,legacyApk,legacySha,"0.6"); unavailable(html)
  }
 }
 for(const failure of ["offline",500,403]) {
  const legacyConfig=await render(legacyApk,failure,failure)
  assertVersion(legacyConfig,legacyApk,legacySha,"0.6"); unavailable(legacyConfig)
  const explicitConfig=await render(apk,failure,failure)
  assertVersion(explicitConfig,apk,sha,"0.9"); unavailable(explicitConfig)
 }
 const legacyFailure=await render(legacyApk,"offline",currentRelease)
 assertVersion(legacyFailure,apk,sha,"0.9"); unavailable(legacyFailure)
 for(const count of [-1,0.5,"5",null,Number.MAX_SAFE_INTEGER]) {
  const html=await render(apk,legacyRelease,{...currentRelease,assets:[{...currentRelease.assets[0],download_count:count}]})
  assertVersion(html,apk,sha,"0.9"); unavailable(html)
 }
 const zeros=await render(apk,{...legacyRelease,assets:[{...legacyRelease.assets[0],download_count:0}]},{...currentRelease,assets:[{...currentRelease.assets[0],download_count:0}]})
 assertCount(zeros,0)
 for(const disabled of [undefined,"","http://github.com/innova-space-edu/eduai-platform/releases/download/android-v0.9/EDUAI-Mobile-v0.9.apk",apk+"?x=1","https://example.invalid/app.apk"]) {
  const html=await render(disabled)
  assert(html.includes("Descarga en preparación"))
  assert(!html.includes('href="'+apk+'"') && !html.includes('href="'+legacyApk+'"'))
  assert.deepEqual(requestLog,[], "No network request with missing or untrusted config")
 }
} finally {
 globalThis.fetch=originalFetch
 if(originalUrl===undefined) delete process.env.NEXT_PUBLIC_EDUAI_ANDROID_DOWNLOAD_URL
 else process.env.NEXT_PUBLIC_EDUAI_ANDROID_DOWNLOAD_URL=originalUrl
}
const css=(await postcss([tailwind({base:process.cwd(),optimize:false})]).process(readFileSync("app/globals.css","utf8"),{from:resolve("app/globals.css")})).css
const server=createServer((req,res)=>{
 if(req.url==="/fixture.css"){res.setHeader("Content-Type","text/css");return res.end(css)}
 if(["/eduai-logo.svg","/eduai-download-qr.svg"].includes(req.url)){res.setHeader("Content-Type","image/svg+xml");return res.end(readFileSync("public"+req.url))}
 res.setHeader("Content-Type","text/html")
 res.end('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/fixture.css"><body>'+normal+'</body></html>')
})
await new Promise(r=>server.listen(0,"127.0.0.1",r))
const installed=[process.env.CHROME_BIN,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(p=>p&&existsSync(p))
let browser
try{
 browser=await puppeteer.launch({executablePath:installed||await chromium.executablePath(),args:installed?["--no-sandbox","--disable-dev-shm-usage"]:chromium.args,headless:true})
 const page=await browser.newPage()
 for(const [width,height] of [[1440,900],[1024,768],[390,844],[320,568]]){
  await page.setViewport({width,height})
  await page.goto("http://127.0.0.1:"+server.address().port+"/descargar",{waitUntil:"networkidle0"})
  const metrics=await page.evaluate(async()=>{
   const h=document.querySelector("#download-title"), logo=[...document.querySelectorAll('img[src="/eduai-logo.svg"]')].at(-1),qr=document.querySelector('img[src="/eduai-download-qr.svg"]')
   await Promise.all([logo.decode(),qr.decode()])
   return {titleTop:h.getBoundingClientRect().top,logoWidth:logo.getBoundingClientRect().width,qrWidth:qr.getBoundingClientRect().width,qrHref:qr.closest("a").href,overflow:document.documentElement.scrollWidth>innerWidth+2,downloadCount:document.querySelector('[aria-label="Descargas de EduAI Mobile"]').textContent}
  })
  assert(!metrics.overflow,"Horizontal overflow at "+width)
  assert(metrics.titleTop<(width>=1024?220:300),"Hero is too far down at "+width+": "+metrics.titleTop)
  assert(metrics.logoWidth>=40 && metrics.qrWidth>=90)
  assert.equal(metrics.qrHref,"https://eduai.innova-space-edu.cl/descargar")
  assert.match(metrics.downloadCount, /Descargas de la app\s*8/)
  assert(await page.$('a[href="'+apk+'"]'))
  if(width===1440||width===390)await page.screenshot({path:join(folder,"download-"+width+".png"),fullPage:true})
 }
 console.log("PASS: download page actual component, desktop/mobile layout, local logo and QR, v0.9 exact published APK, v0.6 fallback, historical total, invalid config and API failures")
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
