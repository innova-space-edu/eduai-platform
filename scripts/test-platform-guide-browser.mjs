// Browser regression for the real public pages with isolated Next Link/navigation.
// No sign-in, provider requests, data writes or protected tool navigation.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { existsSync,mkdirSync,readFileSync } from "node:fs"
import { join,resolve,extname } from "node:path"
import { tmpdir } from "node:os"
import { createServer } from "node:http"
import puppeteer from "puppeteer-core"
import chromium from "@sparticuz/chromium"
import tailwind from "@tailwindcss/postcss"

const require=createRequire(import.meta.url)
const {build}=createRequire(require.resolve("tsx"))("esbuild")
const postcss=createRequire(require.resolve("@tailwindcss/postcss"))("postcss")
const folder=join(process.env.RUNNER_TEMP||tmpdir(),"platform-guide-browser")
mkdirSync(folder,{recursive:true})
const source=`
import React from "react";import {createRoot} from "react-dom/client";
import Guide from "./app/acerca/page";
import Detail from "./app/acerca/[slug]/page";
async function mount(){
 const slug=location.pathname.split("/")[2],element=slug?await Detail({params:Promise.resolve({slug})}):<Guide/>;
 createRoot(document.getElementById("root")).render(element);
}
mount().catch(err=>{console.error(err);window.__fixtureError=String(err)});
`
const stubs={
 "next/link":"import React from 'react'; export default function Link({children,prefetch,...props}){return <a {...props}>{children}</a>}",
 "next/navigation":"export function notFound(){throw new Error('Not found')}"
}
const bundle=await build({
 stdin:{contents:source,loader:"tsx",resolveDir:process.cwd(),sourcefile:"platform-guide-fixture.tsx"},
 bundle:true,write:false,format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},
 plugins:[{name:"guide-stubs",setup(b){
  b.onResolve({filter:/.*/},a=>Object.hasOwn(stubs,a.path)?{path:a.path,namespace:"guide-stub"}:undefined)
  b.onLoad({filter:/.*/,namespace:"guide-stub"},a=>({contents:stubs[a.path],loader:"tsx",resolveDir:process.cwd()}))
 }}]
})
const css=(await postcss([tailwind({base:process.cwd(),optimize:false})]).process(readFileSync("app/globals.css","utf8"),{from:resolve("app/globals.css")})).css
const html='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/fixture.css"><div id="root"></div><script src="/fixture.js"></script></html>'
const mime={".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".jpg":"image/jpeg",".jpeg":"image/jpeg"}
const server=createServer((req,res)=>{
 const path=new URL(req.url,"http://127.0.0.1").pathname
 if(path==="/fixture.js"){res.setHeader("Content-Type","application/javascript");return res.end(bundle.outputFiles[0].text)}
 if(path==="/fixture.css"){res.setHeader("Content-Type","text/css");return res.end(css)}
 if(path.startsWith("/acerca")||path==="/"){res.setHeader("Content-Type","text/html");return res.end(html)}
 const ext=extname(path)
 if(mime[ext]&&/^\/[a-zA-Z0-9_./-]+$/.test(path)&&!path.includes("..")&&existsSync("public"+path)){
  res.setHeader("Content-Type",mime[ext]);return res.end(readFileSync("public"+path))
 }
 res.statusCode=404;res.end("Not found")
})
await new Promise(r=>server.listen(0,"127.0.0.1",r))
const base="http://127.0.0.1:"+server.address().port
const installed=[process.env.CHROME_BIN,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(p=>p&&existsSync(p))
let browser
try{
 browser=await puppeteer.launch({executablePath:installed||await chromium.executablePath(),args:installed?["--no-sandbox","--disable-dev-shm-usage"]:chromium.args,headless:true})
 const page=await browser.newPage(),errors=[]
 page.on("pageerror",e=>errors.push(String(e)))
 const overflow=async()=>page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2)
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
  await page.setViewport({width,height})
  await page.goto(base+"/acerca",{waitUntil:"networkidle0"})
  await page.waitForSelector("[data-guide-card]")
  assert.equal(await page.$$eval("[data-guide-card]",els=>els.length),12)
  assert(!await overflow(),"Guide overflow at "+width)
  if(width!==320)await page.screenshot({path:join(folder,"guide-"+width+".png"),fullPage:true})
  await page.evaluate(()=>{const b=[...document.querySelectorAll("button")].find(x=>x.textContent.trim()==="Mostrar más herramientas");b?.click()})
  await page.waitForFunction(()=>document.querySelectorAll("[data-guide-card]").length===24)
  await page.type("#guide-search","pizarra interactiva")
  await page.waitForSelector('[data-guide-card="pizarra-interactiva"]')
  await page.waitForFunction(()=>document.querySelectorAll("[data-guide-card]").length<12)
  const link=await page.$('a[aria-label="Ver guía de Pizarra interactiva"]')
  assert(link)
  await Promise.all([page.waitForNavigation({waitUntil:"networkidle0"}),link.click()])
  await page.waitForSelector('[data-guide-detail="pizarra-interactiva"]')
  assert.equal(await page.$eval('[data-guide-open="pizarra-interactiva"]',a=>a.getAttribute("href")),"/pizarra-interactiva")
  assert.equal(await page.$$eval("[data-guide-simulation]",els=>els.length),8)
  assert(!await overflow(),"Simulation overflow at "+width)
  await page.type('input[aria-label="Buscar simulaciones"]',"mitosis")
  await page.waitForSelector('[data-guide-simulation="mitosis"]')
  assert.equal(await page.$$eval("[data-guide-simulation]",els=>els.length),1)
  assert((await page.$eval('[data-guide-simulation="mitosis"] svg',svg=>svg.querySelectorAll("path,rect,circle,ellipse,text").length))>2,"Actual model artwork")
  assert(!await overflow())
  if(width!==320)await page.screenshot({path:join(folder,"simulation-"+width+".png"),fullPage:true})
 }
 await page.goto(base+"/acerca/video-studio",{waitUntil:"networkidle0"})
 await page.waitForSelector('[data-guide-detail="video-studio"]')
 assert.equal(await page.$('[data-guide-open="video-studio"]'),null)
 assert.equal(await page.$('a[href="/video-studio"]'),null)
 await page.goto(base+"/acerca/administracion",{waitUntil:"networkidle0"})
 await page.waitForSelector('[data-guide-detail="administracion"]')
 assert.equal(await page.$('a[href="/admin"]'),null)
 assert(await page.$('a[href="/login"]'))
 await page.goto(base+"/acerca/format-ppt",{waitUntil:"networkidle0"})
 await page.waitForSelector('[data-guide-detail="format-ppt"]')
 assert.equal(await page.$eval('[data-guide-open="format-ppt"]',a=>a.getAttribute("href")),"/creator-hub/ppt")
 assert.deepEqual(errors,[])
 assert.equal(await page.evaluate(()=>window.__fixtureError),undefined)
 console.log("PASS public guide actual pages; 3 viewports, pagination/search, detail navigation, real simulations, maintenance & restricted gates")
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
