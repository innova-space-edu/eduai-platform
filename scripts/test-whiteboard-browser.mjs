// Isolated browser regression of production components, not an authenticated full-studio E2E.
// Uses Chromium/Puppeteer already present in EDUAI and the esbuild dependency of tsx.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { existsSync, mkdirSync, writeFileSync } from "node:fs"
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
 assert.equal(await page.$$eval("[data-guide-tool]",els=>els.length),9);await page.type('input[aria-label="Buscar herramientas"]',"ecuaciones");await page.waitForFunction(()=>document.querySelectorAll("[data-guide-tool]").length>=1&&document.querySelectorAll("[data-guide-tool]").length<9);await page.click('[data-guide-tool="formula"]');await page.waitForFunction(()=>document.querySelector("[data-test-menu]").dataset.opened==="formula");await page.click("[data-test-guide]");await page.waitForSelector("dialog[open]");await page.screenshot({path:join(directory,"welcome-desktop.png")});for(let i=1;i<6;i++){await page.click("[data-guide-next]");await page.waitForFunction(n=>document.querySelector("dialog").dataset.guideStep===String(n),{},i)}await page.click("[data-guide-next]");await page.waitForFunction(()=>!document.querySelector("dialog"));await page.click("[data-test-guide]");await page.waitForSelector("dialog[open]");await page.click('[aria-label^="Ir al paso 5:"]');await page.waitForFunction(()=>document.querySelectorAll('[data-guide-preview="cell"]').length===2);await page.click("[data-guide-explore]");await page.waitForFunction(()=>!document.querySelector("dialog")&&document.querySelector("[data-test-menu]").dataset.opened==="Biología");await page.$eval("[data-test-menu]",e=>e.style.display="none");
 const kinds=await page.$$eval('select[aria-label="Modelo"] option',els=>els.map(e=>e.value))
 assert.equal(kinds.length,69)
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

 // Exercise the real teaching components in a separate viewport fixture.
 await page.close()
 page=await browser.newPage()
 page.on("pageerror",e=>errors.push(String(e)))
 await page.setViewport({width:800,height:650})
 const teachingSource=`
 import React,{useRef,useState} from "react";
 import {createRoot} from "react-dom/client";
 import {TeachingOverlay,ClassroomTimer} from "./components/whiteboard/TeachingTools";
 function Harness(){
  const ref=useRef(null),[tool,setTool]=useState("off"),[timer,setTimer]=useState(false),[ink,setInk]=useState(0);
  return <><select aria-label="Presentación" value={tool} onChange={e=>setTool(e.target.value)}>{["off","pan","laser","spotlight","curtain"].map(t=><option key={t}>{t}</option>)}</select><button id="open-timer" onClick={()=>setTimer(true)}>Tiempo</button><div id="viewport"><div id="scroller" ref={ref} onPointerDown={()=>setInk(n=>n+1)}><div style={{width:1400,height:1200}} data-ink={ink}>Cuaderno sin modificar</div></div>{tool!=="off"&&<TeachingOverlay key={tool} tool={tool} scrollRef={ref} onClose={()=>setTool("off")}/>}</div>{timer&&<ClassroomTimer onClose={()=>setTimer(false)}/>}</>
 }
 createRoot(document.getElementById("root")).render(<Harness/>)
 `
 const teachingBundle=await build({stdin:{contents:teachingSource,loader:"tsx",resolveDir:process.cwd(),sourcefile:"teaching-browser-fixture.tsx"},bundle:true,write:false,format:"iife",platform:"browser",jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'}})
 await page.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:14px system-ui;margin:8px}#viewport{position:relative;width:600px;height:400px;overflow:hidden;border:1px solid #ddd}#scroller{width:100%;height:100%;overflow:auto} [data-teaching-overlay]{position:absolute;inset:0;pointer-events:none} [data-teaching-overlay]>div:first-child{position:absolute;inset:0;pointer-events:auto;touch-action:none} [data-teaching-overlay]>div:last-child{position:absolute;top:2px;left:2px;background:white;pointer-events:auto} [data-teaching-overlay] svg{position:absolute;width:100%;height:100%;pointer-events:none} [data-teaching-overlay]>div:first-child>div{position:absolute;pointer-events:none} [data-teaching-overlay="curtain"]>div:first-child>div{left:0;right:0;bottom:0;background:#334155} [aria-label="Temporizador de clase"]{position:absolute;bottom:8px;right:8px;background:white} button{padding:5px}</style><div id="root"></div>')
 await page.addScriptTag({content:teachingBundle.outputFiles[0].text})
 await page.waitForSelector("#viewport")
 const tool=async value=>{await page.select('select[aria-label="Presentación"]',value);await page.waitForSelector('[data-teaching-overlay="'+value+'"]')}
 await tool("pan")
 await page.mouse.move(330,320);await page.mouse.down();await page.mouse.move(170,160,{steps:8});await page.mouse.up()
 await page.waitForFunction(()=>document.querySelector("#scroller").scrollTop>100&&document.querySelector("#scroller").scrollLeft>100)
 await tool("laser")
 await page.mouse.move(220,220);await page.mouse.down();await page.mouse.move(400,280,{steps:8});await page.mouse.up()
 await page.waitForFunction(()=>document.querySelector('[data-teaching-overlay="laser"] polyline')?.getAttribute("points").split(" ").length>1)
 await page.waitForFunction(()=>document.querySelector('[data-teaching-overlay="laser"] polyline')?.getAttribute("points")==="")
 await tool("spotlight")
 await page.mouse.move(320,200);await page.waitForFunction(()=>document.querySelector('[data-teaching-overlay="spotlight"]>div').style.background.includes("radial-gradient"))
 await page.$eval('input[aria-label="Radio del foco"]',e=>{e.focus()});await page.keyboard.press("End")
 await page.waitForFunction(()=>document.querySelector('[data-teaching-overlay="spotlight"]>div').style.background.includes("240px"))
 await tool("curtain")
 await page.mouse.move(350,240);await page.mouse.down();await page.mouse.move(350,350,{steps:5});await page.mouse.up()
 await page.waitForFunction(()=>Number(document.querySelector('input[aria-label="Porcentaje revelado"]').value)>65)
 await page.screenshot({path:join(directory,"teaching-curtain.png")})
 assert.equal(await page.$eval("[data-ink]",e=>e.dataset.ink),"0")
 await page.$eval('[data-teaching-overlay="curtain"]>div:first-child',e=>e.focus());await page.keyboard.press("Escape")
 await page.waitForFunction(()=>!document.querySelector("[data-teaching-overlay]"))
 await page.click("#open-timer");await page.waitForSelector('[aria-label="Temporizador de clase"] output')
 assert.equal(await page.$eval("output",e=>e.textContent),"05:00")
 const timerButton=async label=>{const buttons=await page.$('[aria-label="Temporizador de clase"] button');for(const b of buttons){if(await b.evaluate(e=>e.textContent===label)){await b.click();return}}throw Error("Timer button missing: "+label)}
 await timerButton("Iniciar");await page.waitForFunction(()=>document.querySelector("output").textContent==="04:59")
 await timerButton("Pausar");const paused=await page.$eval("output",e=>e.textContent)
 await new Promise(resolve=>setTimeout(resolve,1200));assert.equal(await page.$eval("output",e=>e.textContent),paused)
 await timerButton("Reiniciar");assert.equal(await page.$eval("output",e=>e.textContent),"05:00")
 await page.click('button[aria-label="Cerrar temporizador"]');await page.waitForFunction(()=>!document.querySelector('[aria-label="Temporizador de clase"]'))
 console.log("[whiteboard-browser] teaching overlays, non-destructive pan, laser expiry, focus, curtain, timer OK")
 assert.deepEqual(errors,[])
 writeFileSync(join(directory,"result.json"),JSON.stringify({desktopModels:kinds.length,mobileModels:12,mouseControls:"pass",emulatedTouch:"pass",teachingTools:"pass",scope:"isolated production components, fixture CSS; not full authenticated studio",errors,warnings},null,2))
 console.log("[whiteboard-browser] 69 desktop models, 12 mobile biology models, mouse and emulated touch controls, biological information points and welcome guide OK")
}finally{await browser.close()}
