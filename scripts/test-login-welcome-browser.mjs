// Regression of the actual login entry point with mocked Supabase/Next navigation.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { existsSync, mkdirSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { tmpdir } from "node:os"
import { createServer } from "node:http"
import puppeteer from "puppeteer-core"
import chromium from "@sparticuz/chromium"
import tailwind from "@tailwindcss/postcss"

const require = createRequire(import.meta.url)
const { build } = createRequire(require.resolve("tsx"))("esbuild")
const postcss = createRequire(require.resolve("@tailwindcss/postcss"))("postcss")
const folder = join(process.env.RUNNER_TEMP || tmpdir(), "login-welcome-browser")
mkdirSync(folder, { recursive: true })
const previewImages = {
  "/login/welcome-claw.png": [1707, 903],
  "/login/welcome-agents.png": [1630, 978],
  "/login/welcome-creative.png": [1612, 996],
}
for (const [path, size] of Object.entries(previewImages)) {
  const data = readFileSync("public" + path)
  assert.equal(data.subarray(12,16).toString(), "IHDR", "Valid PNG: " + path)
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],size)
  assert(data.length < 1_200_000, "Unexpected screenshot weight: " + path)
  for (let idx=8;idx<data.length;) {
    const length=data.readUInt32BE(idx)
    assert(["IHDR","IDAT","IEND"].includes(data.subarray(idx+4,idx+8).toString()), "Unexpected ancillary screenshot metadata: " + path)
    idx+=length+12
  }
}
const stubs = {
  "next/navigation": 'export const useRouter=()=>({push(path){window.__route=path}})',
  "next/image": 'import React from "react";export default function Image(props){return <img {...props}/>}',
  "next/link": 'import React from "react";export default function Link({children,prefetch,...p}){return <a {...p}>{children}</a>}',
  "@/components/legal/PrivacyConsentPanel": 'export const PRIVACY_TERMS_VERSION="fixture-version"',
  "@/lib/supabase/client": `
   let email="";
   export function createClient(){
    const query={select:()=>query,eq:()=>query,maybeSingle:async()=>({
      data:email.startsWith("consent")?null:{policy_version:"fixture-version",terms_acknowledged_at:"now",data_warning_acknowledged_at:"now"},
      error:email.startsWith("query-failure")?{message:"fixture error"}:null
    })};
    return {
      auth:{
        signInWithPassword:async(args)=>{
          email=args.email; window.__credentials=args;
          return email.startsWith("wrong")?{error:{message:"bad credentials"}}:{
            data:{user:{id:"fixture",created_at:"2026-12-01T00:00:00Z",user_metadata:{birth_date:email.startsWith("minor")?"2020-01-01":"1990-01-01"}}},
            error:null
          }
        },
        signOut:async(args)=>{window.__signout=args}
      },
      from:()=>query
    }
   }
  `,
}
const source = 'import React from "react";import {createRoot} from "react-dom/client";import Login from "./app/(auth)/login/page";createRoot(document.getElementById("root")).render(<Login/>);'
const bundle = await build({
  stdin: { contents: source, loader: "tsx", resolveDir: process.cwd(), sourcefile: "login-welcome-fixture.tsx" },
  bundle: true, write: false, format: "iife", platform: "browser", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "login-infrastructure-stubs", setup(b) {
    b.onResolve({ filter: /.*/ }, a => Object.hasOwn(stubs, a.path) ? { path: a.path, namespace: "fixture" } : undefined)
    b.onLoad({ filter: /.*/, namespace: "fixture" }, a => ({ contents: stubs[a.path], loader: "tsx", resolveDir: process.cwd() }))
  } }],
})
const css = (await postcss([tailwind({base:process.cwd(),optimize:false})]).process(readFileSync("app/globals.css","utf8"), {from:resolve("app/globals.css")})).css
const html = '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/fixture.css"><div id="root"></div><script src="/fixture.js"></script></html>'
const server = createServer((req, res) => {
  const path = req.url?.split("?")[0]
  if (path === "/fixture.js") { res.setHeader("Content-Type", "application/javascript"); return res.end(bundle.outputFiles[0].text) }
  if (path === "/fixture.css") { res.setHeader("Content-Type", "text/css"); return res.end(css) }
  if (Object.hasOwn(previewImages,path)) { res.setHeader("Content-Type","image/png"); return res.end(readFileSync("public"+path)) }
  if (path === "/eduai-logo.svg") { res.setHeader("Content-Type", "image/svg+xml"); return res.end(readFileSync("public/eduai-logo.svg")) }
  if (path === "/api/privacy/self") { res.setHeader("Content-Type", "application/json"); return res.end(JSON.stringify({isAdmin:false})) }
  res.setHeader("Content-Type", "text/html"); res.end(html)
})
await new Promise(r => server.listen(0, "127.0.0.1", r))
const base = "http://127.0.0.1:" + server.address().port
const installed = [process.env.CHROME_BIN, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(p => p && existsSync(p))
let browser
try {
  browser = await puppeteer.launch({executablePath:installed || await chromium.executablePath(), args:installed ? ["--no-sandbox","--disable-dev-shm-usage"] : chromium.args, headless:true})
  const page = await browser.newPage()
  const errors = []
  page.on("pageerror", error => errors.push(String(error)))
  await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"reduce"}])
  const verifyPreview = async path => {
    const selector='img[src="'+path+'"]'
    await page.waitForSelector(selector)
    const actual=await page.$eval(selector,async el=>{
      await el.decode()
      const box=el.getBoundingClientRect()
      return {size:[el.naturalWidth,el.naturalHeight],visible:box.width>100&&box.height>80,alt:el.alt}
    })
    assert.deepEqual(actual.size,previewImages[path])
    assert(actual.visible&&actual.alt.startsWith("Captura real"))
    assert.equal(await page.$$eval('img[src^="/login/welcome-"]',els=>els.length),1, "Only the current preview is mounted")
  }
  const activeSlide = () => page.$eval('[aria-current="true"]', el => el.getAttribute("aria-label"))
  const waitSlide = text => page.waitForFunction(t => document.querySelector('[aria-current="true"]')?.getAttribute("aria-label").includes(t), {}, text)
  const visible = selector => page.$eval(selector, el => {
    const box=el.getBoundingClientRect()
    return box.width>0 && box.height>0 && getComputedStyle(el).visibility!=="hidden"
  })
  const verifyWelcome = async () => {
    assert(await visible("#login-welcome"), "Welcome must be shown")
    assert(!await visible("#iniciar-sesion"), "Mobile sign-in form must not be placed below the welcome")
    assert(await page.$eval("#mobile-enter-login", el => {
      const r=el.getBoundingClientRect()
      return r.height>=44 && r.top>=0 && r.bottom<=innerHeight && el.textContent.includes("Ingresar")
    }), "The sign-in CTA must be visible without scrolling")
    assert.equal(await page.$eval("#mobile-enter-login",el=>el.getAttribute("aria-controls")),"iniciar-sesion")
  }
  const openMobileForm = async () => {
    await page.click("#mobile-enter-login")
    await page.waitForFunction(()=>location.hash==="#iniciar-sesion" && document.activeElement?.id==="login-heading")
    assert(await visible("#iniciar-sesion"))
    assert(!await visible("#login-welcome"), "Welcome must not be above the open mobile form")
    assert(await page.$eval("#login-email",el=>{const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight}))
  }
  for (const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,568]]) {
    await page.setViewport({width,height})
    await page.goto(base + "/login?viewport="+width, {waitUntil:"networkidle0"})
    await page.waitForSelector("#welcome-heading",{visible:true})
    if(width<1024) await verifyWelcome()
    else {
      assert(await visible("#iniciar-sesion"), "Desktop retains the visible form")
      assert(!await visible("#mobile-enter-login"), "Desktop does not need the extra CTA")
    }
    assert.match(await page.$eval("#welcome-heading", el => el.textContent), /Bienvenido a EduAI Platform/)
    assert.match(await activeSlide(), /Claw/)
    assert.equal(await page.$$eval('[aria-label="Diapositivas"] button', els => els.length),4)
    assert(await page.$('a[href="/descargar"]'))
    assert.match(await page.$eval('a[href="/acerca"]',el=>el.textContent),/Acerca de EduAI Platform/)
    await verifyPreview("/login/welcome-claw.png")
    if (width === 1440 || width === 390) await page.screenshot({path:join(folder,`welcome-claw-${width}.png`), fullPage:true})
    assert(await page.$('a[href="/register"]'))
    assert(await page.$("form button[type=submit]"))
    if(width>=1024) assert.deepEqual(await page.$eval('img[src="/eduai-logo.svg"]',async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight]}),[110,110])
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+2),true, "Horizontal overflow at "+width)
    await page.click('button[aria-label="Diapositiva siguiente"]')
    await waitSlide("Planificación")
    await verifyPreview("/login/welcome-agents.png")
    await page.click('button[aria-label="Diapositiva siguiente"]')
    await waitSlide("Creatividad")
    await verifyPreview("/login/welcome-creative.png")
    await page.click('button[aria-label="Diapositiva siguiente"]')
    await waitSlide("EduAI Mobile")
    assert.equal(await page.$('img[src^="/login/welcome-"]'),null)
    await page.click('button[aria-label="Diapositiva siguiente"]')
    await waitSlide("Claw")
    await page.click('button[aria-label="Diapositiva anterior"]')
    await waitSlide("EduAI Mobile")
    await page.click('button[aria-label^="Mostrar Planificación"]')
    await waitSlide("Planificación")
    await verifyPreview("/login/welcome-agents.png")
    if (width === 1440 || width === 390) await page.screenshot({path:join(folder,`welcome-${width}.png`), fullPage:true})
    if (width < 1024) {
      await openMobileForm()
      assert.deepEqual(await page.$eval('img[src="/eduai-logo.svg"]',async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight]}),[110,110])
      if(width===390) await page.screenshot({path:join(folder,"login-form-mobile.png"),fullPage:true})
      // Physical/browser Back and the explicit return action both restore the welcome.
      await page.evaluate(()=>history.back())
      await page.waitForFunction(()=>location.hash!=="#iniciar-sesion" && document.activeElement?.id==="mobile-enter-login")
      await verifyWelcome()
      assert.match(await activeSlide(), /Planificación/, "Carousel position is preserved")
      await openMobileForm()
      await page.click('button[aria-controls="login-welcome"]')
      await page.waitForFunction(()=>location.hash!=="#iniciar-sesion" && document.activeElement?.id==="mobile-enter-login")
      await verifyWelcome()
      await openMobileForm()
    }
    await page.type("#login-email","wrong@example.invalid")
    await page.type("#login-password","fixture-password")
    await page.click('button[aria-label="Mostrar contraseña"]')
    assert.equal(await page.$eval("#login-password",el=>el.type),"text")
    await page.click('button[aria-label="Ocultar contraseña"]')
    assert.equal(await page.$eval("#login-password",el=>el.type),"password")
    await page.click("form button[type=submit]")
    await page.waitForSelector('[role="alert"]')
    assert.match(await page.$eval('[role="alert"]',el=>el.textContent), /Email o contraseña incorrectos/)
    assert.equal(await page.evaluate(()=>window.__credentials.email),"wrong@example.invalid")
  }
  // A bookmarked sign-in link must still expose the form; returning must not leave EduAI.
  await page.goto(base + "/login?direct=1#iniciar-sesion", {waitUntil:"networkidle0"})
  await page.waitForSelector("#login-email",{visible:true})
  assert(!await visible("#login-welcome"))
  await page.click('button[aria-controls="login-welcome"]')
  await page.waitForFunction(()=>location.hash==="" && document.activeElement?.id==="mobile-enter-login")
  assert.equal(await page.evaluate(()=>location.search),"?direct=1")
  await verifyWelcome()
  for (const [email,expected] of [["adult","/dashboard"],["minor","/autorizacion-pendiente"],["consent","/consentimiento"],["query-failure",null]]) {
    await page.goto(base + "/login?auth="+email, {waitUntil:"networkidle0"})
    await page.waitForSelector("#mobile-enter-login",{visible:true})
    await openMobileForm()
    await page.type("#login-email",email+"@example.invalid")
    await page.type("#login-password","fixture-password")
    await page.click("form button[type=submit]")
    if (expected) {
      await page.waitForFunction(route=>window.__route===route,{},expected)
    } else {
      await page.waitForFunction(()=>window.__signout?.scope==="local")
      await page.waitForSelector('[role="alert"]')
      assert.match(await page.$eval('[role="alert"]',el=>el.textContent),/No fue posible verificar/)
    }
  }
  assert.deepEqual(errors,[])
  console.log("PASS: real login carousel, mobile welcome/Ingresar/Back/focus, direct link, desktop layout, official imagery, guide/download links and isolated authentication/consent paths")
} finally {
  if (browser) await browser.close()
  await new Promise(r=>server.close(r))
}
