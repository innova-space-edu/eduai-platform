// Isolated browser regression of production components, not an authenticated full-studio E2E.
// Uses Chromium/Puppeteer already present in EDUAI and the esbuild dependency of tsx.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { existsSync, mkdirSync, writeFileSync, readFileSync } from "node:fs"
import {createServer} from "node:http"
import { join } from "node:path"
import { tmpdir } from "node:os"
import puppeteer from "puppeteer-core"
import chromium from "@sparticuz/chromium"

const require=createRequire(import.meta.url)
const {build}=createRequire(require.resolve("tsx"))("esbuild")
const directory=join(process.env.RUNNER_TEMP||tmpdir(),"whiteboard-browser")
mkdirSync(directory,{recursive:true})
const source=`
import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {MathInteractiveArt} from "./components/whiteboard/MathInteractiveArt";
import {WhiteboardToolMenu,WhiteboardWelcome} from "./components/whiteboard/WhiteboardDiscovery";
import {BiologyHotspots} from "./components/whiteboard/BiologyHotspots";
import {biologyPoints} from "./components/whiteboard/biology-hotspots";
import {skeletalPartAt} from "./components/whiteboard/skeletal-image-atlas";
import {isDivision,divisionPhases} from "./components/whiteboard/division-timeline";
import {cellImagePartIndex} from "./components/whiteboard/cell-image-atlas";
import {BiologyInformationPanel} from "./components/whiteboard/BiologyInformationPanel";
import {PanelSection,PlaybackControls} from "./components/whiteboard/PanelControls";
import {mathTemplates,scienceTemplates,normalizeMath} from "./components/whiteboard/smart-math";
import {demonstrationTarget,demonstrationFrame,demonstrationPercent} from "./components/whiteboard/demo-playback";
const templates=[...mathTemplates,...scienceTemplates];
function Harness(){
 const [guide,setGuide]=useState(false),[opened,setOpened]=useState("");
 const [point,setPoint]=useState(""),[seconds,setSeconds]=useState(15),[cellType,setCellType]=useState(0),[cellDetail,setCellDetail]=useState(0),[boneZoom,setBoneZoom]=useState(0),[boneRegion,setBoneRegion]=useState(0),[anatomyMask,setAnatomyMask]=useState(1);
 const [divisionTime,setDivisionTime]=useState(0),[divisionZoom,setDivisionZoom]=useState(0);
 const [kind,setKind]=useState("neuron"),[playing,setPlaying]=useState(false),[preview,setPreview]=useState(false),[speed,setSpeed]=useState(1);
 const original=templates.find(x=>x[0]===kind)[2];
 const base=kind==="skeleton"?normalizeMath({...original,b:anatomyMask,a:boneRegion,c:boneZoom,skeletalPart:point||undefined}):kind==="cell"?normalizeMath({...original,a:cellType,b:Math.max(0,cellImagePartIndex({a:cellType},point)),c:cellDetail}):isDivision(original)?normalizeMath({...original,a:Math.floor(divisionTime),b:divisionTime-Math.floor(divisionTime),c:divisionZoom}):original;
 const target=demonstrationTarget(base);
 const model=preview&&target?demonstrationFrame(base,target,.5):base;
 return <main data-kind={kind} data-playing={String(playing)} data-preview={String(preview)} data-speed={speed} data-point={point} data-seconds={seconds}>
 <aside><button type="button" data-test-guide="true" onClick={()=>setGuide(true)}>Abrir guía</button><div data-test-menu="true" data-opened={opened}><WhiteboardToolMenu onOpen={setOpened} onHelp={()=>setGuide(true)}/></div><label>Modelo<select aria-label="Modelo" value={kind} onChange={e=>{setKind(e.target.value);setPlaying(false);setPreview(false);setPoint("");setCellType(0);setCellDetail(0);setBoneZoom(0);setBoneRegion(0);setAnatomyMask(1);setDivisionTime(0);setDivisionZoom(0)}}>{templates.map(([k,title])=><option key={k} value={k}>{title}</option>)}</select></label>
 {kind==="skeleton"&&<select aria-label="Sistema anatómico" value={anatomyMask} onChange={e=>{setAnatomyMask(Number(e.target.value));setPoint("");setBoneZoom(0);setBoneRegion(0)}}>{[1,2,4,8,16,32].map(n=><option key={n} value={n}>{n}</option>)}</select>}{kind==="cell"&&<><label>Tipo de célula<select aria-label="Tipo de célula" value={cellType} onChange={e=>{setCellType(Number(e.target.value));setPoint("")}}><option value="0">Animal</option><option value="1">Vegetal</option></select></label><label>Vista<select aria-label="Vista de célula" value={cellDetail} onChange={e=>setCellDetail(Number(e.target.value))}><option value="0">Completa</option><option value="1">Ampliación</option></select></label></>}{target&&<PlaybackControls title="Animación y reproducción" playing={playing} active={preview} percent={preview?demonstrationPercent(base,model):0} speed={speed} onPlay={()=>{setPlaying(true);setPreview(true)}} onPause={()=>setPlaying(false)} onReset={()=>{setPlaying(false);setPreview(false)}} onSpeed={setSpeed} durationSec={seconds} onDuration={setSeconds}/>}
 <BiologyInformationPanel points={biologyPoints(base)} selectedId={point} visible={true} onVisible={()=>{}} onSelect={id=>setPoint(id||"")}/><PanelSection title="Parámetros" initialOpen><input aria-label="Dato de prueba" defaultValue="25"/></PanelSection></aside>
 <article><svg data-fixture-canvas="true" onPointerDown={e=>{const d=e.target instanceof Element?e.target.closest("[data-division-jump],[data-division-action]"):null;if(d&&isDivision(base)){const jump=d.getAttribute("data-division-jump"),act=d.getAttribute("data-division-action");setPreview(false);setPoint("");if(jump!==null)setDivisionTime(Number(jump));else if(act==="zoom-in")setDivisionZoom(1);else if(act==="zoom-out")setDivisionZoom(0);return}const action=e.target instanceof Element?e.target.closest("[data-skeletal-action]")?.getAttribute("data-skeletal-action"):null;if(kind==="skeleton"&&action){if(action==="close")setPoint("");else if(action==="reset")setBoneZoom(0);else {setBoneRegion(skeletalPartAt(point)?.region??0);setBoneZoom(1)}return}const part=e.target instanceof Element?e.target.closest("[data-cell-part]")?.getAttribute("data-cell-part"):null;if(part&&kind==="cell")setPoint(part)}} viewBox="0 0 560 350" xmlns="http://www.w3.org/2000/svg"><MathInteractiveArt model={isDivision(model)?{...model,divisionFocus:point}:model} width={560} height={350} id={"browser-"+kind}/><BiologyHotspots model={isDivision(model)?model:base} width={560} height={350} selectedId={point} onSelect={id=>setPoint(kind==="skeleton"&&point===id?"":id)}/></svg></article>{guide&&<WhiteboardWelcome onDismiss={()=>setGuide(false)} onExplore={(section,subject)=>{setOpened(subject||section);setGuide(false)}}/>}</main>
}
createRoot(document.getElementById("root")).render(<Harness/>)
`
const result=await build({stdin:{contents:source,loader:"tsx",resolveDir:process.cwd(),sourcefile:"whiteboard-browser-fixture.tsx"},bundle:true,write:false,format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'}})
const html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;font:14px system-ui;background:#f1f5f9;color:#334155}main{display:grid;grid-template-columns:minmax(0,230px) minmax(0,1fr);gap:12px;padding:12px;align-items:start}aside,article{min-width:0;background:white;border:1px solid #d5e4df;border-radius:12px;padding:10px}aside{display:flex;flex-direction:column;gap:10px}select,input{max-width:100%;padding:8px}button{min-height:40px;margin:2px;cursor:pointer}label{display:block}progress{width:100%}svg[data-fixture-canvas]{width:100%;height:auto;display:block}@media(max-width:600px){main{grid-template-columns:minmax(0,1fr)}}</style></head><body><div id="root"></div></body></html>'
const installed=[process.env.CHROME_BIN,"/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find(p=>p&&existsSync(p))
const browser=await puppeteer.launch({executablePath:installed||await chromium.executablePath(),args:installed?["--no-sandbox","--disable-dev-shm-usage"]:chromium.args,headless:true})
const errors=[],warnings=[]
try{
 let page=await browser.newPage()
 page.on("pageerror",e=>errors.push(String(e)))
 await page.setViewport({width:1280,height:800})
 await page.setContent(html)
 await page.addScriptTag({content:result.outputFiles[0].text})
 await page.waitForSelector("main[data-kind]")
 assert.equal(await page.$$eval("[data-guide-tool]",els=>els.length),6);await page.type('input[aria-label="Buscar herramientas"]',"ecuaciones");await page.waitForFunction(()=>document.querySelectorAll("[data-guide-tool]").length>=1&&document.querySelectorAll("[data-guide-tool]").length<6);await page.click('[data-guide-tool="formula"]');await page.waitForFunction(()=>document.querySelector("[data-test-menu]").dataset.opened==="formula");await page.click("[data-test-guide]");await page.waitForSelector("dialog[open]");await page.screenshot({path:join(directory,"welcome-desktop.png")});for(let i=1;i<6;i++){await page.click("[data-guide-next]");await page.waitForFunction(n=>document.querySelector("dialog").dataset.guideStep===String(n),{},i)}await page.click("[data-guide-next]");await page.waitForFunction(()=>!document.querySelector("dialog"));await page.click("[data-test-guide]");await page.waitForSelector("dialog[open]");await page.click('[aria-label^="Ir al paso 5:"]');await page.waitForFunction(()=>document.querySelectorAll('[data-guide-preview="cell"]').length===2);await page.click("[data-guide-explore]");await page.waitForFunction(()=>!document.querySelector("dialog")&&document.querySelector("[data-test-menu]").dataset.opened==="Biología");await page.$eval("[data-test-menu]",e=>e.style.display="none");
 const kinds=await page.$$eval('select[aria-label="Modelo"] option',els=>els.map(e=>e.value))
 assert.equal(kinds.length,70)
 const select=async kind=>{await page.select('select[aria-label="Modelo"]',kind);await page.waitForFunction(k=>document.querySelector("main")?.dataset.kind===k,{},kind)}
 const verify=async kind=>{
  const metrics=await page.$eval("svg[data-fixture-canvas]",svg=>{
   const rect=svg.getBoundingClientRect(),invalid=[...svg.querySelectorAll("*")].some(el=>[...el.attributes].some(a=>/^(?:NaN|Infinity|-Infinity)$/.test(a.value)||/\b(?:NaN|Infinity)\b/.test(a.value)&&["d","points","transform"].includes(a.name)))
   return {width:rect.width,height:rect.height,visible:svg.querySelectorAll("path,rect,circle,ellipse,line,polygon,text").length,invalid,overflow:document.documentElement.scrollWidth>window.innerWidth+2}
  })
  assert(metrics.visible>0&&metrics.width>0&&metrics.height>0&&!metrics.invalid,kind+JSON.stringify(metrics))
  assert(!metrics.overflow,"Horizontal fixture overflow: "+kind)
 }
 for(const kind of kinds){await select(kind);await verify(kind)}
 await select("cell");assert(await page.$('[data-cell-image="animal"]'));assert.equal(await page.$$eval('[data-bio-point]',els=>els.length),12);await page.click('[data-bio-point="nucleolus"]');await page.waitForFunction(()=>document.querySelector("main").dataset.point==="nucleolus");assert((await page.$eval("[data-bio-info-card]",e=>e.textContent)).includes("Nucléolo"));await page.waitForFunction(()=>document.querySelector("[data-cell-image]")?.getAttribute("data-cell-selected")==="nucleolus");await page.screenshot({path:join(directory,"animal-cell-desktop.png")});
 const decodeCellImage=async()=>await page.$eval("[data-cell-raster]",async e=>{const im=new Image();im.src=e.getAttribute("href");await im.decode();return [im.naturalWidth,im.naturalHeight]})
 assert.deepEqual(await decodeCellImage(),[788,796])
 await page.select('select[aria-label="Tipo de célula"]',"1");await page.waitForSelector('[data-cell-image="plant"]');assert.deepEqual(await decodeCellImage(),[855,862]);assert.equal(await page.$$eval('[data-bio-point]',els=>els.length),14)
 await page.click('[data-bio-point="chloroplast"]');await page.waitForFunction(()=>document.querySelector("[data-cell-image]")?.getAttribute("data-cell-selected")==="chloroplast");assert((await page.$eval("[data-bio-info-card]",e=>e.textContent)).includes("Cloroplasto"))
 await page.click('[data-cell-row="true"][data-cell-part="wall"]');await page.waitForFunction(()=>document.querySelector("[data-cell-image]")?.getAttribute("data-cell-selected")==="wall")
 await page.screenshot({path:join(directory,"plant-cell-desktop.png")})
 await page.select('select[aria-label="Vista de célula"]',"1");await page.waitForSelector('[data-cell-detail="12"]');await page.screenshot({path:join(directory,"plant-wall-detail.png")})
 await page.select('select[aria-label="Vista de célula"]',"0");
 await select("heart");await page.click('[data-bio-point="vi"]');await page.waitForFunction(()=>document.querySelector("main").dataset.point==="vi");assert((await page.$eval("[data-bio-info-card]",e=>e.textContent)).includes("Ventrículo izquierdo"));assert.equal(await page.$eval('[data-bio-point="vi"] [data-bio-dot]',e=>e.getAttribute("r")),"3.2");assert.equal(await page.$eval('[data-bio-point="vi"] [data-bio-hit]',e=>e.getAttribute("r")),"8.5");await page.select('select[aria-label="Duración de reproducción"]',"60");await page.waitForFunction(()=>document.querySelector("main").dataset.seconds==="60");
 await select("skeleton");await page.click('[data-bio-point="ribs"]');await page.waitForSelector('[data-skeletal-card="ribs"]');await page.click('[data-bio-point="skull"]');await page.waitForSelector('[data-skeletal-card="skull"]');assert.equal(await page.$$eval("[data-skeletal-card]",els=>els.length),1);await page.click('[data-skeletal-action="zoom"]');await page.waitForSelector('[data-skeletal-action="reset"]');await page.click('[data-skeletal-action="reset"]');await page.waitForFunction(()=>!document.querySelector('[data-skeletal-action="reset"]'));await page.click('[data-skeletal-action="close"]');await page.waitForFunction(()=>!document.querySelector("[data-skeletal-card]"));await page.click('[data-bio-point="ribs"]');await page.waitForSelector('[data-skeletal-card="ribs"]');await page.screenshot({path:join(directory,"anatomy-desktop.png")});for(const [mask,first,second] of [[2,"muscle-frontal","muscle-rectus"],[4,"nerve-brain","nerve-sacral"],[8,"digest-mouth","digest-stomach"],[16,"resp-nasal","resp-lung-r"],[32,"circ-heart","circ-aorta"]]){await page.select('select[aria-label="Sistema anatómico"]',String(mask));await page.waitForSelector('[data-human-anatomy="'+mask+'"]');await page.click('[data-bio-point="'+first+'"]');await page.waitForSelector('[data-skeletal-card="'+first+'"]');await page.click('[data-bio-point="'+second+'"]');await page.waitForSelector('[data-skeletal-card="'+second+'"]');assert.equal(await page.$$eval("[data-skeletal-card]",els=>els.length),1);await page.click('[data-skeletal-action="zoom"]');await page.waitForSelector('[data-skeletal-action="reset"]');await page.screenshot({path:join(directory,"anatomy-system-"+mask+".png")});await page.click('[data-skeletal-action="reset"]');await page.waitForFunction(()=>!document.querySelector('[data-skeletal-action="reset"]'))}

 for(const [kind,count,final] of [["mitosis",7,"Mitosis completada"],["meiosis",10,"Meiosis completada"]]){
  await select(kind);await verify(kind)
  const phases=await page.$$eval("[data-division-jump]",els=>els.map(e=>({value:e.getAttribute("data-division-jump"),title:e.getAttribute("aria-label").slice(5)})))
  assert.equal(phases.length,count)
  for(const phase of phases){await page.click('[data-division-jump="'+phase.value+'"]');await page.waitForFunction(title=>document.querySelector("[data-division-phase]")?.getAttribute("data-division-phase")===title,{},phase.title);await verify(kind)}
  assert.equal(await page.$eval("[data-division-phase]",e=>e.getAttribute("data-division-phase")),final)
  const chromosomes=await page.$$eval("[data-division-chromosome]",els=>els.length)
  assert.equal(chromosomes,8)
  await page.screenshot({path:join(directory,kind+"-final.png")})
  await page.click('[data-division-jump="'+phases[0].value+'"]')
  await page.waitForSelector('[data-bio-point="division-chromosomes"]')
  await page.click('[data-bio-point="division-chromosomes"]')
  await page.waitForSelector('[data-division-info="division-chromosomes"]')
  await page.click('[data-division-action="close"]')
  await page.waitForSelector('[data-division-info="phase"]')
  await page.click('[data-division-action="zoom-in"]')
  await page.waitForSelector('[data-division-action="zoom-out"]')
  await page.screenshot({path:join(directory,kind+"-zoom.png")})
  await page.click('[data-division-action="zoom-out"]')
 }
 await select("neuron")
 await page.click('button[aria-label="Reproducir demostración"]')
 await page.waitForFunction(()=>document.querySelector("main").dataset.playing==="true")
 assert(await page.$("progress"))
 await page.click('button[aria-label="Pausar demostración"]')
 await page.waitForFunction(()=>document.querySelector("main").dataset.playing==="false")
 await page.select('select[aria-label="Velocidad de animación"]',"2")
 await page.waitForFunction(()=>document.querySelector("main").dataset.speed==="2")
 await page.screenshot({path:join(directory,"neuron-desktop.png")})
 const reset=await page.$$('button')
 for(const el of reset){if(await el.evaluate(e=>e.textContent.trim())==="Reiniciar"){await el.click();break}}
 await page.waitForFunction(()=>document.querySelector("main").dataset.preview==="false")
 const summary=await page.$("summary")
 await summary.click();await page.waitForFunction(()=>!document.querySelector("details").open)
 await summary.click();await page.waitForFunction(()=>document.querySelector("details").open)
 assert.equal(await page.$eval('input[aria-label="Dato de prueba"]',e=>e.value),"25")
 // A mobile viewport can trigger a browser reload; use an independent page and mount the fixture again.
 await page.close()
 page=await browser.newPage()
 page.on("pageerror",e=>errors.push(String(e)))
 await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
 await page.setContent(html)
 await page.addScriptTag({content:result.outputFiles[0].text})
 await page.waitForSelector("main[data-kind]")
 await page.click("[data-test-guide]");await page.waitForSelector("dialog[open]");await page.$eval("[data-guide-next]",e=>e.scrollIntoView({block:"center"}));const guideNext=await page.$("[data-guide-next]"),guideRect=await guideNext.boundingBox();assert(guideRect);await page.touchscreen.tap(guideRect.x+guideRect.width/2,guideRect.y+guideRect.height/2);await page.waitForFunction(()=>document.querySelector("dialog").dataset.guideStep==="1");await page.screenshot({path:join(directory,"welcome-mobile.png")});await page.click("[data-guide-skip]");await page.waitForFunction(()=>!document.querySelector("dialog"));await page.$eval("[data-test-menu]",e=>e.style.display="none");
 for(const kind of ["photosynthesis","respiration","cell","cell-space","mitosis","meiosis","dna","punnett","neuron","heart","lung","skeleton"]){await select(kind);await verify(kind)}
 await page.screenshot({path:join(directory,"anatomy-mobile.png")})
 await select("heart")
 const marker=await page.$('[data-bio-point="vi"]');assert(marker);const markerPos=await marker.boundingBox();assert(markerPos);await page.touchscreen.tap(markerPos.x+markerPos.width/2,markerPos.y+markerPos.height/2);await page.waitForFunction(()=>document.querySelector("main").dataset.point==="vi");
 const play=await page.$('button[aria-label="Reproducir demostración"]'),pos=await play.boundingBox()
 assert(pos);await page.touchscreen.tap(pos.x+pos.width/2,pos.y+pos.height/2)
 await page.waitForFunction(()=>document.querySelector("main").dataset.playing==="true")
 await page.screenshot({path:join(directory,"heart-touch.png")})
 assert.deepEqual(errors,[])
 writeFileSync(join(directory,"result.json"),JSON.stringify({desktopModels:kinds.length,mobileModels:12,mouseControls:"pass",emulatedTouch:"pass",scope:"isolated production components, fixture CSS; not full authenticated studio",errors,warnings},null,2))
 console.log("[whiteboard-browser] 70 desktop models, 12 mobile biology models, mouse and emulated touch controls, biological information points and welcome guide OK")
}finally{await browser.close()}


// Mount the production studio itself with isolated auth/storage and simulated pointer IDs.
const multiSource = `
import React from "react";
import {createRoot} from "react-dom/client";
import Studio from "./components/whiteboard/WhiteboardMathStudio";
const storage=new Map();
storage.set("eduai-whiteboard-guide-v1:class-fixture-owner","seen");
const shape=(id,x)=>({id,kind:"shape",shape:"polygon",x,y:100,width:180,height:180,opacity:1,rotationX:0,rotationY:0,rotationZ:0,sketchPoints:[{x:.2,y:.8},{x:.5,y:.2},{x:.8,y:.8}]});
storage.set("eduai-digital-whiteboard-current-v4",JSON.stringify({id:"test",activePageId:"page",pages:[{id:"page",blocks:[shape("one",100),shape("two",450),{id:"experiment",kind:"math",model:{type:"photosynthesis",a:50,b:50,c:50},x:800,y:100,width:400,height:300,opacity:1},{...shape("experiment-child",20),y:20,parentId:"experiment"}],strokes:[],canvasHeight:1050}]}));
Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
Object.defineProperty(navigator,"maxTouchPoints",{configurable:true,value:40});
window.fetch=async(_url,init)=>{if(init?.method==="POST"&&init.body)window.__lastNotebook=JSON.parse(init.body).notebook;return new Response(JSON.stringify({notebooks:[]}),{status:200,headers:{"Content-Type":"application/json"}})};
const captures=new WeakMap();
SVGElement.prototype.setPointerCapture=function(id){let ids=captures.get(this);if(!ids)captures.set(this,ids=new Set());ids.add(id)};
SVGElement.prototype.hasPointerCapture=function(id){return captures.get(this)?.has(id)||false};
SVGElement.prototype.releasePointerCapture=function(id){captures.get(this)?.delete(id)};
createRoot(document.getElementById("root")).render(<Studio/>);
`
const multitouchBundle=await build({
 stdin:{contents:multiSource,loader:"tsx",resolveDir:process.cwd(),sourcefile:"whiteboard-multitouch-fixture.tsx"},
 bundle:true,write:false,format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},
 loader:{".css":"empty"},
 plugins:[{name:"studio-test-stubs",setup(b){
  b.onResolve({filter:/^(next\/navigation|@\/lib\/supabase\/client)$/},a=>({path:a.path,namespace:"studio-stub"}));
  b.onLoad({filter:/.*/,namespace:"studio-stub"},a=>({loader:"js",contents:a.path==="next/navigation"?"export const useRouter=()=>({back(){}})":"export const createClient=()=>({auth:{getUser:async()=>({data:{user:{id:\"class-fixture-owner\"}}})},from:()=>{const plan={\"id\":\"fixture-planning\",\"title\":\"Sistemas\",\"nivel\":\"media\",\"curso\":\"1° medio A\",\"asignatura\":\"Matemática\",\"content\":\"# Planificación docente\\n\\n## Indicadores de evaluación o progreso\\n\\n| OA | Indicador pedagógico propuesto |\\n| --- | --- |\\n| OA1 | Explica un concepto |\\n\\n## Objetivo de clase\\n\\nComprender sistemas.\\n\\n| Etapa | Tiempo | Actividad |\\n| --- | --- | --- |\\n| Introducción | 10 min | Activar conocimientos |\\n| Desarrollo | 25 min | Resolver sistemas |\\n| Finalización | 10 min | Revisar |\\n\\n## Ticket de entrada\\n\\n¿Qué recuerdas de la clase anterior?\\n\\n## Adaptación NEE\\n\\nApoyo visual.\",\"planning_json\":{\"sessionDates\":[\"2026-12-14\"]}};const query={select:()=>query,eq:()=>query,order:()=>query,limit:async()=>({data:[plan],error:null}),maybeSingle:async()=>({data:plan,error:null})};return query}})"}));
 }}]
});
const multiBrowser=await puppeteer.launch({executablePath:installed||await chromium.executablePath(),args:installed?["--no-sandbox","--disable-dev-shm-usage"]:chromium.args,headless:true});
try{
 const p=await multiBrowser.newPage(),multiErrors=[];
 p.on("pageerror",e=>multiErrors.push(String(e)));
 await p.setViewport({width:1600,height:1200});
 await p.setContent('<!doctype html><html><head><style>body{margin:0}svg[data-whiteboard-canvas]{display:block;touch-action:none}button{margin:2px}</style></head><body><div id="root"></div></body></html>');
 await p.addScriptTag({content:multitouchBundle.outputFiles[0].text});
 await p.waitForSelector('[data-notebook-entry]');
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("eduai-digital-whiteboard-current-v4")).id),"test");
 assert.equal(await p.evaluate(()=>!!window.__lastNotebook),false);
 await p.$eval('[data-notebook-entry] .edu-notebook-entry-resume',e=>e.click());
 await p.waitForFunction(()=>!document.querySelector("[data-notebook-entry]"));
 await p.waitForSelector('[data-whiteboard-object="two"]');
 await p.waitForFunction(()=>document.querySelector('[data-multitouch-count]')?.getAttribute("data-multitouch-limit")==="40");
 const gear='button[aria-label="Configuración táctil"]';
 assert.equal(await p.$eval(gear,e=>e.textContent.trim()),"");
 assert.equal(await p.$('[data-multitouch-settings]'),null);
 await p.click(gear);
 await p.waitForSelector('[data-multitouch-settings]');
 assert.equal(await p.$eval('select[aria-label="Máximo de contactos"]',e=>e.value),"40");
 await p.keyboard.press("Escape");
 await p.waitForFunction(()=>!document.querySelector('[data-multitouch-settings]'));
 const dispatch=async(events)=>p.evaluate(events=>{
  const svg=document.querySelector('[data-whiteboard-canvas]');
  for(const e of events){
   const target=e.selector?document.querySelector(e.selector):svg;
   if(!target)throw Error("Missing "+e.selector);
   const point=svg.createSVGPoint();point.x=e.x;point.y=e.y;
   const pos=point.matrixTransform(svg.getScreenCTM());
   target.dispatchEvent(new PointerEvent(e.type,{bubbles:true,cancelable:true,pointerId:e.id,pointerType:"touch",isPrimary:e.id===1,button:0,buttons:e.type==="pointerdown"||e.type==="pointermove"?1:0,clientX:pos.x,clientY:pos.y}));
  }
 },events);
 const waitCount=async(n)=>p.waitForFunction(n=>document.querySelector('[data-multitouch-count]')?.getAttribute("data-multitouch-count")===String(n),{},n);
 const waitStrokes=async(n)=>p.waitForFunction(n=>document.querySelectorAll("[data-whiteboard-stroke]").length===n,{},n);
 const ev=(type,id,x,y,selector)=>({type,id,x,y,selector});
 // 40 independent pointers; the 41st must be rejected. Finish in reverse order.
 await dispatch(Array.from({length:41},(_,i)=>ev("pointerdown",i+1,30+i*20,450)));
 await waitCount(40);await waitStrokes(40);
 await dispatch(Array.from({length:40},(_,i)=>ev("pointermove",i+1,30+i*20,510)));
 await p.waitForFunction(()=>Array.from(document.querySelectorAll("[data-whiteboard-stroke]")).every(el=>el.getAttribute("points").split(" ").length===2));
 await dispatch(Array.from({length:40},(_,i)=>ev("pointerup",40-i,30+(39-i)*20,510)));
 await waitCount(0);await waitStrokes(40);
 await p.click('button[aria-label="Deshacer"]');await waitStrokes(0);
 await p.click('button[aria-label="Rehacer"]');await waitStrokes(40);
 // Cancel one stroke independently and simulate lost pointer capture on another.
 await dispatch([ev("pointerdown",1,30,600),ev("pointerdown",2,100,600),ev("pointerdown",3,200,600)]);
 await waitCount(3);
 await dispatch([ev("pointermove",1,30,660),ev("pointermove",2,100,660),ev("pointermove",3,200,660)]);
 await dispatch([ev("pointercancel",1,30,660),ev("lostpointercapture",2,100,660),ev("pointerup",3,200,660)]);
 await waitCount(0);await waitStrokes(41);
 // Partial erasure on the real studio, including a swept path, cancellation and history.
 await p.click('button[aria-label="Borrar"]');
 await p.waitForSelector('select[aria-label="Tamaño de la goma"]');
 await dispatch([ev("pointerdown",1,30,480)]);
 await waitCount(1);await waitStrokes(42);
 await dispatch([ev("pointermove",1,70,480)]);
 await waitStrokes(44);
 await dispatch([ev("pointercancel",1,70,480)]);
 await waitCount(0);await waitStrokes(41);
 await dispatch([ev("pointerdown",1,30,480),ev("pointermove",1,70,480),ev("pointerup",1,70,480)]);
 await waitCount(0);await waitStrokes(44);
 assert.equal(await p.$$eval('[data-whiteboard-object]',els=>els.length),4);
 await p.click('button[aria-label="Deshacer"]');await waitStrokes(41);
 await p.click('button[aria-label="Rehacer"]');await waitStrokes(44);
 await p.click('button[aria-label="Deshacer"]');await waitStrokes(41);
 await p.select('select[aria-label="Tamaño de la goma"]',"40");
 assert.equal(await p.$eval('select[aria-label="Tamaño de la goma"]',e=>e.value),"40");
 await dispatch([ev("pointerdown",1,150,150),ev("pointerup",1,150,150)]);
 await waitCount(0);await waitStrokes(41);
 assert.equal(await p.$$eval('[data-whiteboard-object]',els=>els.length),4);
 console.log("[whiteboard-eraser-browser] partial drag, cancellation, undo/redo, adjustable size and protected objects OK");
 // Object mode must delete a simulation and its children on a deliberate tap, without modifying ink.
 await p.select('select[aria-label="Modo de borrado"]',"objects");
 await p.waitForFunction(()=>!document.querySelector('select[aria-label="Tamaño de la goma"]'));
 const experiment='[data-whiteboard-object="experiment"] > g:last-child > rect:first-of-type';
 await dispatch([ev("pointerdown",1,1050,200,experiment),ev("pointercancel",1,1050,200)]);
 await waitCount(0);await p.waitForSelector('[data-whiteboard-object="experiment"]');
 await dispatch([ev("pointerdown",1,1050,200,experiment),ev("pointermove",1,1200,250),ev("pointerup",1,1050,200)]);
 await waitCount(0);await p.waitForSelector('[data-whiteboard-object="experiment"]');
 await dispatch([ev("pointerdown",1,1050,200,experiment)]);
 await waitCount(1);await p.waitForSelector('[data-object-eraser-highlight]');
 await dispatch([ev("pointerup",1,1050,200)]);
 await waitCount(0);await p.waitForFunction(()=>!document.querySelector('[data-whiteboard-object="experiment"]')&&!document.querySelector('[data-whiteboard-object="experiment-child"]'));
 await waitStrokes(41);
 await p.click('button[aria-label="Deshacer"]');await p.waitForSelector('[data-whiteboard-object="experiment-child"]');await waitStrokes(41);
 await p.click('button[aria-label="Rehacer"]');await p.waitForFunction(()=>!document.querySelector('[data-whiteboard-object="experiment"]'));await waitStrokes(41);
 await p.select('select[aria-label="Modo de borrado"]',"ink");await p.waitForSelector('select[aria-label="Tamaño de la goma"]');
 console.log("[whiteboard-object-eraser] simulation, descendants, cancellation, drag protection, undo/redo and untouched ink OK");
 await p.click('button[aria-label="Mover"]');
 const one='[data-whiteboard-object="one"] > g[role="button"]',two='[data-whiteboard-object="two"] > g[role="button"]';
 await dispatch([ev("pointerdown",1,150,150,one),ev("pointerdown",2,500,150,two)]);
 await waitCount(2);
 await dispatch([ev("pointermove",1,210,200),ev("pointermove",2,580,210)]);
 await dispatch([ev("pointerup",1,210,200),ev("pointerup",2,580,210)]);
 await waitCount(0);
 const position=async(id)=>p.$eval('[data-whiteboard-object="'+id+'"]',e=>e.transform.baseVal.getItem(0).matrix.e);
 assert(Math.abs(await position("one")-160)<1);
 assert(Math.abs(await position("two")-530)<1);
 await p.click('button[aria-label="Deshacer"]');
 await p.waitForFunction(()=>Math.abs(document.querySelector('[data-whiteboard-object="one"]').transform.baseVal.getItem(0).matrix.e-100)<1);
 assert(Math.abs(await position("two")-450)<1);
 // Select first polygon, then move two independent vertices on that same object.
 await dispatch([ev("pointerdown",1,150,150,one),ev("pointerup",1,150,150)]);
 await p.waitForSelector('[data-vertex="0"]');
 await dispatch([ev("pointerdown",1,136,244,'[data-vertex="0"]'),ev("pointerdown",2,190,136,'[data-vertex="1"]')]);
 await waitCount(2);
 await dispatch([ev("pointermove",1,154,208),ev("pointermove",2,226,154)]);
 await dispatch([ev("pointerup",1,154,208),ev("pointerup",2,226,154)]);
 await waitCount(0);
 const vertices=await p.$$eval('[data-vertex]',els=>els.map(e=>[e.transform.baseVal.getItem(0).matrix.e,e.transform.baseVal.getItem(0).matrix.f]));
 assert(Math.abs(vertices[0][0]-54)<1&&Math.abs(vertices[1][0]-126)<1);
 // Same object pinch uses the existing transform, not independent drags.
 await dispatch([ev("pointerdown",1,150,150,one),ev("pointerdown",2,200,150,one)]);
 await waitCount(2);
 await dispatch([ev("pointermove",2,250,150)]);
 await dispatch([ev("pointerup",2,250,150),ev("pointerup",1,150,150)]);
 await waitCount(0);
 const width=await p.$eval(one+' > rect',e=>Number(e.getAttribute("width")));
 assert(Math.abs(width-360)<2);
 // The guided-class flow uses the same mounted production studio and its autosave.
 const clickText=async(text)=>{await p.waitForFunction(t=>Array.from(document.querySelectorAll("button")).some(e=>e.textContent.trim()===t&&!e.disabled),{},text);await p.evaluate(t=>Array.from(document.querySelectorAll("button")).find(e=>e.textContent.trim()===t&&!e.disabled).click(),text)};
 await clickText("Modo clase");
 await p.waitForSelector('select[aria-label="Seleccionar planificación"] option[value="fixture-planning"]');
 await p.select('select[aria-label="Seleccionar planificación"]',"fixture-planning");
 await clickText("Abrir cuaderno de clase");
 await p.waitForSelector('[data-class-stage="ticket-entrada"]');
 // Apply the real scoped stylesheet in this isolated component fixture (Tailwind is not bundled by esbuild here).
 await p.addStyleTag({content:readFileSync(join(process.cwd(),"components/whiteboard/class-workspace.css"),"utf8")});
 await p.waitForSelector('[data-class-agenda="true"]');await p.waitForSelector('[data-class-utilities="true"]');
 const desktop=await p.evaluate(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();const a=rect('[data-class-left-panel]'),b=rect('[data-class-canvas-panel]'),c=rect('[data-class-right-panel]');return {left:a.width,canvas:b.width,right:c.width,ordered:a.right<=b.left&&b.right<=c.left,grid:getComputedStyle(document.querySelector('[data-class-grid]')).gridTemplateColumns}});
 assert(desktop.ordered&&desktop.canvas>desktop.left&&desktop.canvas>desktop.right,JSON.stringify(desktop));
 assert.equal(await p.$$eval('[data-class-templates] button',els=>els.length),5);
 assert.equal(await p.$$eval('[data-class-timer]',els=>els.length),1);
 // Real scrollport must retain a positive viewport and expose the bottom/right edge at large zoom.
 await p.setViewport({width:1280,height:720});
 await p.waitForFunction(()=>{const v=document.querySelector('[data-whiteboard-scroll]');return v&&v.clientHeight>=110&&v.clientWidth>250});
 const canvasBefore=await p.$eval('[data-class-canvas-panel]',e=>e.getBoundingClientRect().width);
 await p.click('button[aria-label="Expandir"]');
 await p.waitForFunction(()=>document.querySelector('[data-class-shell]')?.getAttribute("data-whiteboard-expanded")==="true");
 const focus=await p.evaluate(()=>({canvas:document.querySelector('[data-class-canvas-panel]').getBoundingClientRect().width,left:!!document.querySelector('[data-class-left-panel]'),right:!!document.querySelector('[data-class-right-panel]')}));
 assert(focus.left&&focus.right&&focus.canvas>canvasBefore,JSON.stringify({canvasBefore,...focus}));
 await p.click('button[aria-label="Reducir"]');
 for(let i=0;i<12;i++)await p.click('button[aria-label="Acercar"]');
 const reached=await p.$eval('[data-whiteboard-scroll]',v=>{v.scrollTop=v.scrollHeight;v.scrollLeft=v.scrollWidth;return {h:v.clientHeight,w:v.clientWidth,vertical:v.scrollTop,horizontal:v.scrollLeft}});
 assert(reached.h>=110&&reached.vertical>0&&reached.horizontal>0,JSON.stringify(reached));
 await p.click('button[aria-label="Ajustar página completa"]');
 await p.waitForFunction(()=>{const v=document.querySelector('[data-whiteboard-scroll]'),s=v?.querySelector('svg[data-whiteboard-canvas]');return !!s&&s.getBoundingClientRect().width<=v.clientWidth&&s.getBoundingClientRect().height<=v.clientHeight});

 // Scroll with the actual drawing tool active (wheel and independent rail).
 await p.click('button[aria-label="Lápiz"]');
 for(let i=0;i<12;i++)await p.click('button[aria-label="Acercar"]');
 await p.$eval('[data-whiteboard-scroll]',v=>v.scrollTop=0);
 const scrollBox=await (await p.$('[data-whiteboard-scroll]')).boundingBox();assert(scrollBox&&scrollBox.height>110);
 await p.mouse.move(scrollBox.x+scrollBox.width/2,scrollBox.y+scrollBox.height/2);
 await p.mouse.wheel({deltaY:350});
 await p.waitForFunction(()=>document.querySelector('[data-whiteboard-scroll]').scrollTop>0);
 const rail=await (await p.$('.edu-notebook-scroll-track')).boundingBox();assert(rail&&rail.height>30);
 await p.$eval('[data-whiteboard-scroll]',v=>v.scrollTop=0);
 const countBefore=await p.$$eval('[data-whiteboard-stroke]',els=>els.length);
 await p.mouse.move(rail.x+rail.width/2,rail.y+5);await p.mouse.down();await p.mouse.move(rail.x+rail.width/2,rail.y+rail.height-12,{steps:5});await p.mouse.up();
 await p.waitForFunction(()=>document.querySelector('[data-whiteboard-scroll]').scrollTop>0);
 assert.equal(await p.$$eval('[data-whiteboard-stroke]',els=>els.length),countBefore);
 assert.equal(await p.$eval('button[aria-label="Lápiz"]',e=>e.getAttribute("aria-pressed")),"true");
 await p.click('button[data-presentation-toggle]');
 await p.waitForFunction(()=>document.querySelector('[data-whiteboard-shell]').dataset.whiteboardPresentationMode==="true");
 assert.equal(await p.$eval('[data-whiteboard-presentation="false"]',e=>getComputedStyle(e).touchAction),"none");
 assert.equal(await p.$eval('button[aria-label="Lápiz"]',e=>e.getAttribute("aria-pressed")),"true");
 await p.click('button[aria-label="Ajustar página completa"]');
 await dispatch([ev("pointerdown",1,100,200),ev("pointermove",1,150,240),ev("pointerup",1,150,240)]);
 await waitCount(0);await waitStrokes(countBefore+1);
 await p.waitForFunction(n=>{const book=window.__lastNotebook;return book?.pages?.find(page=>page.id===book.activePageId)?.strokes?.length===n},{timeout:10000},countBefore+1);
 await p.click('button[data-presentation-exit]');
 await p.waitForFunction(()=>document.querySelector('[data-whiteboard-shell]').dataset.whiteboardPresentationMode==="false");
 await clickText("Bloquear edición");
 const touchAction=await p.$eval('[data-whiteboard-presentation="true"]',e=>getComputedStyle(e).touchAction);
 assert(touchAction==="manipulation"||touchAction.includes("pan-y"),touchAction);
 await clickText("Activar edición");
 assert.equal(await p.$eval('[data-whiteboard-presentation="false"]',e=>getComputedStyle(e).touchAction),"none");
 // The edit-specific navigation toggle does not consume a drawing or object edit.
 await p.click('button[aria-label="Navegar lienzo"]');
 assert.equal(await p.$eval('button[aria-label="Navegar lienzo"]',e=>e.getAttribute("aria-pressed")),"true");
 await p.click('button[aria-label="Navegar lienzo"]');
 assert.equal(await p.$eval('button[aria-label="Navegar lienzo"]',e=>e.getAttribute("aria-pressed")),"false");
 // Restore width-fit and desktop geometry for the existing participation and ink regressions.
 await p.click('button[title="Ajustar al ancho"]');
 await p.setViewport({width:1600,height:1200});
 console.log("[guided-class-scroll] desktop zoom, bottom/right scroll, page fit, retained panels and presentation touch pan OK");

 await p.click('button[aria-label="Registrar participación"]');
 await p.waitForFunction(()=>document.querySelector('.edu-class-participation strong')?.textContent==='1');
 await p.click('button[aria-label="Restar participación"]');
 await p.waitForFunction(()=>document.querySelector('.edu-class-participation strong')?.textContent==='0');
 await p.click('button[aria-label="Sumar Todo claro"]');
 await p.click('button[aria-label="Sumar Todo claro"]');
 await p.click('button[aria-label="Sumar Hay dudas"]');
 await p.waitForFunction(()=>document.querySelector('input[aria-label="Todo claro"]')?.value==="2");
 await clickText("Seleccionar estudiante");
 await clickText("Usar lista privada");
 await p.type('[aria-label="Control privado del listado del curso"] textarea', "Estudiante de prueba Alfa");
 await clickText("Guardar lista privada");
 await p.waitForSelector('select[aria-label="Estudiante del curso"] option[value^="manual-"]');
 const synthetic=await p.$eval('select[aria-label="Estudiante del curso"] option[value^="manual-"]',e=>e.value);
 await p.select('select[aria-label="Estudiante del curso"]',synthetic);
 await clickText("Registrar intervención");
 await p.waitForFunction(()=>document.querySelector('.edu-class-participation strong')?.textContent==="1"&&!document.querySelector('[aria-label="Control privado del listado del curso"]'));
 await p.waitForFunction(()=>{const r=window.__lastNotebook?.pages?.[0]?.blocks?.find(b=>b.kind==="page-settings")?.classRun;return r?.steps?.[0]?.understanding?.join(",")==="2,1,0"&&r.steps[0].interventions?.[0]?.name==="Estudiante de prueba Alfa"},{timeout:10000});

 await p.click('button[aria-label="Cerrar herramientas de clase"]');
 await p.waitForFunction(()=>!document.querySelector('[data-class-right-panel]'));
 await p.click('button[aria-label="Mostrar u ocultar temporizador y participación"]');
 await p.waitForSelector('[data-class-right-panel]');
 console.log('[guided-class-layout] desktop three columns, five functional templates, single timer and participation controls OK');
 assert((await p.$eval('[data-class-stage]',el=>el.textContent)).includes("¿Qué recuerdas de la clase anterior?"));
 await clickText("Editar ticket");
 await p.type('textarea[aria-label="Respuesta preparada"]',"Una ecuación tiene incógnitas.");
 await clickText("Cerrar edición");
 assert(!(await p.$eval('[data-class-stage]',el=>el.textContent)).includes("Una ecuación tiene incógnitas."));
 await clickText("Revelar respuesta");
 await p.waitForFunction(()=>document.querySelector('[data-class-stage]').textContent.includes("Una ecuación tiene incógnitas."));
 await p.click('button[aria-label="Iniciar cronómetro"]');
 await p.waitForSelector('button[aria-label="Pausar cronómetro"]');
 await p.click('button[aria-label="Pausar cronómetro"]');
 await clickText("Completar y avanzar");
 await p.waitForSelector('[data-class-stage="inicio"]');
 assert(!(await p.$eval('[data-class-stage]',el=>el.textContent)).includes("Una ecuación tiene incógnitas."));
 await clickText("Lápiz");
 await dispatch([ev("pointerdown",1,30,450),ev("pointermove",1,100,450),ev("pointerup",1,100,450)]);
 await waitCount(0);await waitStrokes(1);
 await p.waitForFunction(()=>{const book=window.__lastNotebook,run=book?.pages?.[0]?.blocks?.find(b=>b.kind==="page-settings")?.classRun;return book?.folder==="Clases EduAI"&&run?.steps?.[0]?.completed===true&&run.steps[0].revealed===true&&run.steps[0].answer==="Una ecuación tiene incógnitas."&&book.pages[1]?.strokes?.length===1},{timeout:10000});
 const persisted=await p.evaluate(()=>JSON.parse(localStorage.getItem("eduai-digital-whiteboard-current-v4")));
 assert.equal(persisted.classRun.planningId,"fixture-planning");
 assert.equal(persisted.classRun.course,"1° medio A");
 assert.equal(persisted.pages.length,4);
 assert.equal(persisted.classRun.steps.reduce((n,s)=>n+s.minutes,0),45);
 assert.deepEqual(persisted.classRun.steps[0].understanding,[2,1,0]);
 assert.equal(persisted.classRun.steps[0].interventions[0].studentId,synthetic);

 // A compact viewport keeps the canvas primary; toggling either side panel does not stack content.
 await p.setViewport({width:390,height:844});
 await p.waitForFunction(()=>getComputedStyle(document.querySelector("[data-class-right-panel]")).position==="absolute");
 await p.click('button[aria-label="Mostrar u ocultar temporizador y participación"]');
 await p.waitForFunction(()=>!document.querySelector("[data-class-right-panel]"));
 await p.click('button[aria-label="Mostrar u ocultar panel de clase"]');
 await p.waitForSelector("[data-class-left-panel]");
 const mobile=await p.evaluate(()=>{const a=document.querySelector("[data-class-left-panel]"),b=document.querySelector("[data-class-canvas-panel]");return {drawer:getComputedStyle(a).position,canvas:b.getBoundingClientRect().width,viewport:window.innerWidth}});
 assert(mobile.drawer==="absolute"&&mobile.canvas<=mobile.viewport&&mobile.canvas>250,JSON.stringify(mobile));
 await p.click('button[aria-label="Cerrar panel de clase"]');
 await p.waitForFunction(()=>!document.querySelector("[data-class-left-panel]"));
 console.log("[guided-class-layout] mobile drawer and canvas width OK");
 await p.setViewport({width:1600,height:1200});
 await p.click('button[aria-label="Mostrar u ocultar panel de clase"]');
 await p.waitForSelector('[data-class-agenda="true"]');
 p.once("dialog",dialog=>dialog.accept());
 await clickText("Finalizar clase");
 await p.waitForSelector('[aria-label="Resumen de clase finalizada"]');
 assert((await p.$eval('[aria-label="Resumen de clase finalizada"]',e=>e.textContent)).includes("3 observaciones acumuladas"));
 await p.waitForFunction(()=>!!window.__lastNotebook?.pages?.[0]?.blocks?.find(b=>b.kind==="page-settings")?.classRun?.finishedAt,{timeout:10000});
 await p.click('button[aria-label="Cerrar resumen de clase"]');
 console.log("[guided-class-record] semáforo, roster privado, guardado y resumen final OK");

 console.log("[guided-class-browser] saved planning, hidden/revealed answer, separate timer, stage navigation, existing ink tools and autosave OK");
 assert.deepEqual(multiErrors,[]);
 console.log("[whiteboard-multitouch] studio mounted; 40 synthetic contacts, cap, batch undo/redo, cancellation, independent objects/vertices and pinch OK");
}finally{await multiBrowser.close()}

 // Exercise the original animated fire scene using the production guided lab component.
const fireSource=`
import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {LabTerminal} from "./components/whiteboard/LabTerminal";
import {FIRE_DRILL_ID} from "./components/whiteboard/lab-missions";
function FireHarness(){
 const [events,setEvents]=useState(["Delantal","Gafas","Guantes"].map((key,i)=>({v:2,id:FIRE_DRILL_ID,key,at:Date.now()+i})));
 const [recording,setRecording]=useState(false);
 return <LabTerminal open initialMission={FIRE_DRILL_ID} events={events} journalEvents={recording?events:[]} recording={recording} onRecordingChange={setRecording} record={event=>setEvents(old=>[...old,event])} close={()=>{}}/>;
}
createRoot(document.getElementById("root")).render(<FireHarness/>);
`;
const fireBundle=await build({stdin:{contents:fireSource,loader:"tsx",resolveDir:process.cwd(),sourcefile:"whiteboard-fire-fixture.tsx"},bundle:true,write:false,format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'}});
const fireBrowser=await puppeteer.launch({executablePath:installed||await chromium.executablePath(),args:installed?["--no-sandbox","--disable-dev-shm-usage"]:chromium.args,headless:true});
try{
 const p=await fireBrowser.newPage(),fireErrors=[];
 p.on("pageerror",e=>fireErrors.push(String(e)));
 await p.setViewport({width:1366,height:900});
 await p.setContent('<!doctype html><html lang="es"><head><meta charset="utf-8"></head><body><div id="root"></div></body></html>');
 await p.addScriptTag({content:fireBundle.outputFiles[0].text});
 await p.waitForSelector("dialog[open]");
 const press=async(t)=>{await p.waitForFunction(t=>Array.from(document.querySelectorAll("button")).some(e=>e.textContent.trim()===t&&!e.disabled),{},t);await p.evaluate(t=>Array.from(document.querySelectorAll("button")).find(e=>e.textContent.trim()===t&&!e.disabled).click(),t)};
 assert.equal(await p.$eval("#labpick",e=>e.value),"7");
 assert.equal(await p.$$eval("#labpick option",e=>e.length),8);
 await press("Iniciar simulacro de incendio");
 await p.waitForSelector('[data-fire-drill-active="true"] .flames');
 assert(await p.$eval('[data-fire-drill-active]',e=>e.textContent.includes("SIMULACRO")));
 assert(await p.evaluate(()=>Array.from(document.querySelectorAll("button")).some(e=>e.textContent.trim()==="Reintentar desde el inicio"&&e.disabled)));
 await p.screenshot({path:join(directory,"chemistry-fire-emergency.png")});
 await press("Dar la alerta y pedir ayuda");
 await p.waitForFunction(()=>!document.querySelector("[data-fire-drill-active]"));
 await press("Detener la actividad, alertar y seguir el protocolo de emergencia");
 await p.waitForFunction(()=>document.querySelector("dialog").textContent.includes("Respuesta correcta"));
 assert.deepEqual(fireErrors,[]);
 console.log("[chemistry-fire-browser] actual animated incident, mandatory alert, quiz and eight guided missions OK");
}finally{await fireBrowser.close()}


// Real same-origin route transitions using the production pages and a local fixture account.
const navSource=` 
import React from "react";
import {createRoot} from "react-dom/client";
import Studio from "./components/whiteboard/WhiteboardMathStudio";
import ChemistryLab from "./components/whiteboard/ChemistryLab";
import JournalPage from "./app/pizarra-interactiva/bitacora/page";
import ClassHistory from "./app/pizarra-interactiva/clases/page";
import {manualClass,createClassRun} from "./components/whiteboard/class-session";
const currentKey="eduai-digital-whiteboard-current-v4";
if(!localStorage.getItem("eduai-navigation-initialized")){
 const date=new Date().toISOString(),draft=manualClass();
 draft.title="Navegación de prueba";draft.course="1° medio A";draft.subject="Química";
 draft.steps[1].body="Desarrollo conservado";
 const ids=["p1","p2","p3"],run=createClassRun(draft,"class-fixture-owner",ids,date);
 const book={id:"class-fixture",title:"Clase de prueba",folder:"Clases EduAI",classRun:run,activePageId:"p2",createdAt:date,updatedAt:date,pages:ids.map((id,i)=>({id,title:draft.steps[i].title,blocks:[{id:"settings-"+i,kind:"page-settings",background:"grid",createdAt:date}],strokes:i===1?[{id:"kept-stroke",points:[{x:80,y:80},{x:140,y:90}],color:"#2563eb",width:4,opacity:1}]:[],canvasHeight:1050,createdAt:date,updatedAt:date}))};
 localStorage.setItem(currentKey,JSON.stringify(book));localStorage.setItem("eduai-whiteboard-guide-v1:class-fixture-owner","seen");localStorage.setItem("eduai-navigation-initialized","1");
}
const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{"Content-Type":"application/json"}});
window.fetch=async(input,init)=>{
 const url=new URL(String(input),location.origin),book=JSON.parse(localStorage.getItem(currentKey));
 if(url.pathname==="/api/whiteboard/notebooks"){
  if(init?.method==="POST")return response({ok:true});
  return response({notebooks:[{id:book.id,title:book.title,folder:book.folder,updatedAt:book.updatedAt,createdAt:book.createdAt,pageCount:book.pages.length}],hasMore:false});
 }
 if(url.pathname==="/api/whiteboard/notebooks/"+book.id)return response({notebook:book});
 return response({error:"No encontrado"},404);
};
const path=location.pathname;
createRoot(document.getElementById("root")).render(path==="/terminal-quimica"?<ChemistryLab/>:path==="/pizarra-interactiva/bitacora"?<JournalPage/>:path==="/pizarra-interactiva/clases"?<ClassHistory/>:path==="/dashboard"?<h1>Panel EDUAI</h1>:<Studio/>);
`;
const navBundle=await build({
 stdin:{contents:navSource,loader:"tsx",resolveDir:process.cwd(),sourcefile:"whiteboard-navigation-fixture.tsx"},
 bundle:true,write:false,format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},
 loader:{".css":"empty"},
 plugins:[{name:"navigation-stubs",setup(b){
  b.onResolve({filter:/^@\/lib\/supabase\/client$/},a=>({path:a.path,namespace:"nav-stub"}));
  b.onResolve({filter:/^\.\/LabScene$/},a=>({path:a.path,namespace:"nav-stub"}));
  b.onLoad({filter:/.*/,namespace:"nav-stub"},a=>({loader:"js",contents:a.path==="./LabScene"?"export const scene=()=>({update(){},reset(){},dispose(){}})":"export const createClient=()=>({auth:{getUser:async()=>({data:{user:{id:'class-fixture-owner'}}})}})"}));
 }}]
});
const navServer=createServer((req,res)=>{
 if(req.url==="/fixture.js"){res.writeHead(200,{"Content-Type":"application/javascript"});res.end(navBundle.outputFiles[0].text);return}
 if(req.url==="/fixture.css"){res.writeHead(200,{"Content-Type":"text/css"});res.end(readFileSync(join(process.cwd(),"components/whiteboard/class-workspace.css"),"utf8"));return}
 res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});
 res.end('<!doctype html><html lang="es"><head><meta charset="utf-8"><link rel="stylesheet" href="/fixture.css"></head><body><div id="root"></div><script src="/fixture.js"></script></body></html>');
});
await new Promise(resolve=>navServer.listen(0,"127.0.0.1",resolve));
const navBrowser=await puppeteer.launch({executablePath:installed||await chromium.executablePath(),args:installed?["--no-sandbox","--disable-dev-shm-usage"]:chromium.args,headless:true});
try{
 const p=await navBrowser.newPage(),navErrors=[];
 p.on("pageerror",e=>navErrors.push(String(e)));
 await p.setViewport({width:1440,height:1000});
 const origin="http://127.0.0.1:"+navServer.address().port;
 const click=async(t)=>{await p.waitForFunction(t=>Array.from(document.querySelectorAll("button,a")).some(e=>e.textContent.trim()===t&&!e.disabled),{},t);await p.evaluate(t=>Array.from(document.querySelectorAll("button,a")).find(e=>e.textContent.trim()===t&&!e.disabled).click(),t)};
 const go=async(label,path)=>{await Promise.all([p.waitForNavigation({waitUntil:"load"}),click(label)]);assert.equal(new URL(p.url()).pathname,path)};
 const checkView=(mode,locked=false)=>{const u=new URL(p.url());assert.equal(u.searchParams.get("book"),"class-fixture");assert.equal(u.searchParams.get("page"),"p2");assert.equal(u.searchParams.get("mode"),mode);assert.equal(u.searchParams.get("locked")==="1",locked)};
 const labReady=()=>p.waitForSelector('[data-navigation-ready="true"]');
 await p.goto(origin+"/pizarra-interactiva?book=class-fixture&page=p2&mode=notebook");
 await p.waitForSelector('[data-whiteboard-stroke="kept-stroke"]');
 assert.equal(await p.$('[data-class-shell]'),null);
 await go("⚗ Terminal de química","/terminal-quimica");await labReady();checkView("notebook");
 await click("Agua");await click("Vaso A · 0 mL");
 await p.waitForFunction(()=>Array.from(document.querySelectorAll("button")).some(e=>e.textContent.trim()==="Vaso A · 25 mL"));
 await go("Bitácoras","/pizarra-interactiva/bitacora");
 await go("Volver al laboratorio","/terminal-quimica");await labReady();checkView("notebook");
 await p.waitForFunction(()=>Array.from(document.querySelectorAll("button")).some(e=>e.textContent.trim()==="Vaso A · 25 mL"));
 await go("Volver al cuaderno","/pizarra-interactiva");await p.waitForSelector('[data-whiteboard-stroke="kept-stroke"]');checkView("notebook");assert.equal(await p.$('[data-class-shell]'),null);
 await click("Modo clase");await p.waitForSelector('[data-class-stage="desarrollo"]');
 await click("Bloquear edición");await p.waitForFunction(()=>new URLSearchParams(location.search).get("locked")==="1");
 await go("⚗ Terminal de química","/terminal-quimica");await labReady();checkView("class",true);
 await go("Volver a la clase","/pizarra-interactiva");await p.waitForSelector('[data-class-stage="desarrollo"]');checkView("class",true);
 await go("Bitácoras","/pizarra-interactiva/bitacora");await go("Volver al cuaderno","/pizarra-interactiva");await p.waitForSelector('[data-class-stage="desarrollo"]');checkView("class",true);
 await go("Historial de clases","/pizarra-interactiva/clases");await go("Volver al cuaderno","/pizarra-interactiva");await p.waitForSelector('[data-class-stage="desarrollo"]');checkView("class",true);
 await p.goto(origin+"/pizarra-interactiva?book=missing-book&mode=notebook");
 await p.waitForFunction(()=>document.body.textContent.includes("No se pudo abrir el cuaderno"));
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("eduai-digital-whiteboard-current-v4")).id),"class-fixture");
 await go("Abrir cuaderno actual","/pizarra-interactiva");await p.waitForSelector("[data-notebook-entry]");await p.$eval("[data-notebook-entry] .edu-notebook-entry-resume",e=>e.click());await p.waitForSelector('[data-whiteboard-stroke="kept-stroke"]');
 await p.click("[data-notebook-new]");await p.waitForFunction(()=>JSON.parse(localStorage.getItem("eduai-digital-whiteboard-current-v4")).id!=="class-fixture");
 const freshId=await p.evaluate(()=>JSON.parse(localStorage.getItem("eduai-digital-whiteboard-current-v4")).id);
 assert(await p.evaluate(()=>JSON.parse(localStorage.getItem("eduai-digital-whiteboard-library-v4")||"[]").some(x=>x.id==="class-fixture")));
 await p.goto(origin+"/pizarra-interactiva");await p.waitForSelector("[data-notebook-entry]");await p.$eval("[data-notebook-entry] .edu-notebook-entry-resume",e=>e.click());await p.waitForFunction(()=>!document.querySelector("[data-notebook-entry]"));assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("eduai-digital-whiteboard-current-v4")).id),freshId);assert.equal(await p.$("[data-class-shell]"),null);
 await Promise.all([p.waitForNavigation({waitUntil:"load"}),p.click('button[aria-label="Volver al panel de EDUAI"]')]);assert.equal(new URL(p.url()).pathname,"/dashboard");
 assert.deepEqual(navErrors,[]);
 console.log("[whiteboard-navigation-browser] real route round trips, exact mode/page, journal bench recovery, missing notebook safety, dashboard exit OK");
}finally{await navBrowser.close();await new Promise(resolve=>navServer.close(resolve))}
