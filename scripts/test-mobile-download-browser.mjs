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
const apk = "https://github.com/innova-space-edu/eduai-platform/releases/download/android-v0.6/EDUAI-Mobile-v0.6.apk"
const originalFetch=globalThis.fetch
const originalUrl=process.env.NEXT_PUBLIC_EDUAI_ANDROID_DOWNLOAD_URL
const mocks={
 "next/link":({children,...p})=>React.createElement("a",p,children),
 "next/image":({unoptimized,...p})=>React.createElement("img",p),
 "@/components/legal/LegalFooter":()=>React.createElement("footer",null,"Información legal")
}
const code=ts.transpileModule(readFileSync("app/descargar/page.tsx","utf8"),{fileName:"page.tsx",compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText
let normal,unavailable
try {
 process.env.NEXT_PUBLIC_EDUAI_ANDROID_DOWNLOAD_URL=apk
 globalThis.fetch=async(url)=>{
  assert.equal(url,"https://api.github.com/repos/innova-space-edu/eduai-platform/releases/tags/android-v0.6")
  return new Response(JSON.stringify({tag_name:"android-v0.6",draft:false,assets:[{browser_download_url:apk,state:"uploaded",download_count:3}]}))
 }
 const compile=()=>{const module={exports:{}}; new Function("exports","module","require",code)(module.exports,module,id=>Object.hasOwn(mocks,id)?mocks[id]:require(id)); return module.exports.default}
 normal=renderToStaticMarkup(await compile()())
 globalThis.fetch=async()=>{throw new Error("simulated unavailable")}
 unavailable=renderToStaticMarkup(await compile()())
 assert(normal.includes(apk))
 assert(unavailable.includes(apk) && unavailable.includes("Conteo temporalmente no disponible"))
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
  assert.match(metrics.downloadCount, /Descargas de la app\s*3/)
  assert(await page.$('a[href="'+apk+'"]'))
  if(width===1440||width===390)await page.screenshot({path:join(folder,"download-"+width+".png"),fullPage:true})
 }
 console.log("PASS: download page actual component, desktop/mobile layout, local logo and QR, APK link, counter and API fallback")
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
