import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"
import { animalParts,animalPartAt,animalPartRow } from "./animal-cell"
const TAU=Math.PI*2
const label=(text:string,x:number,y:number,size=11,color="#334155",available=180,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const palettes=[
 ["membrane","#b8fbef","#40b7bf","#086b80"],["gel","#e4fffa","#6bc9ca","#23858e"],["nuclear","#f1b8ff","#a44de2","#57208f"],["nucleolus","#d698ff","#8a29cc","#3e0b69"],["rough","#75caff","#1761be","#0d2d70"],["smooth","#a6f4ff","#18a6d2","#115e99"],["golgi","#a2f5b0","#1dbd66","#12613b"],["mito","#ffd27b","#f47e25","#a73420"],["matrix","#ffce6c","#ff9a26","#c04a15"],["rib","#ffb0a4","#e63d4c","#8e1529"],["vesicle","#fff0a5","#e9a95b","#a5572b"],["lyso","#edd3ff","#bc76e7","#6a32a1"],["centriole","#fff49b","#e9b82b","#97610b"]
]
const polar=(i:number,n:number,rx:number,ry:number)=>{const a=i*2.39996323,r=Math.sqrt((i+.5)/n);return [Math.cos(a)*rx*r,Math.sin(a)*ry*r]}
const outline="M35 182 C27 127 57 87 101 65 C158 37 230 46 286 71 C332 91 361 131 360 181 C364 239 326 280 279 302 C217 330 139 326 84 296 C44 274 23 231 35 182Z"
export function AnimalCellScene({model:m,uid}:{model:MathModel;uid:string}){
 const k=animalPartAt(m.b),detail=m.c===1,rich=m.bioStyle!=="realistic",id=(s:string)=>uid+"-animal-"+s,paint=(s:string)=>"url(#"+id(s)+")"
 const defs=<defs>{palettes.map(([n,a,b,c])=><radialGradient key={n} id={id(n)} cx="29%" cy="22%" r="88%"><stop stopColor={a}/><stop offset=".48" stopColor={b}/><stop offset="1" stopColor={c}/></radialGradient>)}<linearGradient id={id("rim")} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#e3fffb"/><stop offset=".42" stopColor="#58ced0"/><stop offset="1" stopColor="#075e79"/></linearGradient><linearGradient id={id("gold")} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff3b7"/><stop offset=".5" stopColor="#eab84a"/><stop offset="1" stopColor="#a85d19"/></linearGradient><clipPath id={id("cellclip")}><path d={outline}/></clipPath><clipPath id={id("nucleusclip")}><ellipse rx="55" ry="49"/></clipPath></defs>
 const select=(part:string,children:React.ReactNode)=><g data-cell-part={part} data-cell-highlight={String(k.id===part)} style={{cursor:"pointer"}}>{children}</g>
 const highlight=(part:string,d:string)=>k.id===part?<path d={d} fill="none" stroke="#fbbf24" strokeWidth="2.1" strokeDasharray="4 2" pointerEvents="none"/>:null
 const sphere=(x:number,y:number,r:number,p:string)=><g transform={`translate(${x} ${y})`}><ellipse cy={r*.72} rx={r*.9} ry={r*.35} fill="#082d38" opacity=".22"/><circle r={r} fill={paint(p)} stroke="#25364e" strokeOpacity=".35" strokeWidth=".7"/><ellipse cx={-r*.28} cy={-r*.38} rx={r*.27} ry={r*.14} fill="white" opacity=".57"/></g>
 const mitochondrial=(x:number,y:number,angle:number,s=1)=><g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
 <path d="M-40 -4 C-39 -20 -10 -24 20 -17 C46 -13 47 5 35 17 C16 31 -31 23 -40 10Z" fill="#712a24" opacity=".28" transform="translate(0 6)"/>
 <path d="M-40 -5 C-38 -22 -9 -25 22 -17 C47 -11 48 5 34 18 C15 29 -30 23 -39 10Z" fill={paint("mito")} stroke="#a43921" strokeWidth="1.7"/>
 <path d="M-32 -6 C-27 -18 0 -18 23 -12 C36 -7 38 4 27 10 C7 20 -25 16 -32 5Z" fill="#91350e" stroke="#ffdc83" strokeWidth="2.5"/>
 <path d="M-29 -5 C-22 -13 0 -15 22 -10 C35 -5 32 4 23 8 C4 15 -24 13 -28 4Z" fill={paint("matrix")}/>
 {Array.from({length:7},(_,i)=><path key={i} d={`M${-25+i*8} -10 q8 4 1 9 t4 9`} stroke="#ad4016" strokeWidth="4" fill="none" strokeLinecap="round"/>)}
 {Array.from({length:7},(_,i)=><path key={i} d={`M${-25+i*8} -11 q8 4 1 9 t4 9`} stroke="#fff0a3" strokeWidth="1.6" fill="none" strokeLinecap="round"/>)}
 <path d="M-35 -12 Q-8 -26 28 -14" stroke="#fff0b8" strokeWidth="1.6" fill="none" opacity=".92"/>
 {highlight("mitochondrion","M-40 -5 C-38 -22 -9 -25 22 -17 C47 -11 48 5 34 18 C15 29 -30 23 -39 10Z")}
 </g>
 const ribbon=(d:string,p:string,w:number,rough=false)=><g><path d={d} transform="translate(0 5)" stroke="#15324d" opacity=".34" strokeWidth={w+4} strokeLinecap="round" strokeLinejoin="round" fill="none"/><path d={d} stroke={paint(p)} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none"/><path d={d} transform="translate(0 -w/3)" stroke={rough?"#96ddff":p==="golgi"?"#aeffd0":"#b9f5ff"} strokeWidth="2.1" strokeLinecap="round" fill="none" opacity=".91"/></g>
 const rough=(s=1)=><g transform={`scale(${s})`}>{[0,1,2,3,4].map(i=>{const r=66+i*12;return <g key={i}>{ribbon(`M-18 ${-r*.69} C${r*.48} ${-r*.94} ${r*.98} ${-r*.56} ${r*.91} 2 C${r*.91} ${r*.5} ${r*.37} ${r*.78} ${-r*.15} ${r*.69}`,"rough",12,true)}{Array.from({length:rich?17:9},(_,j)=>{const a=-1.35+j/(rich?16:8)*2.9;return sphere(r*.9*Math.cos(a),r*.69*Math.sin(a)+3,1.65,"rib")})}</g>})}</g>
 const smooth=()=> <g>{["M-41 8 C-55 -16 -23 -28 -21 -6 S-7 16 -3 -6 S24 -32 27 -5 S48 24 49 1","M-42 26 C-32 3 -17 8 -12 27 S10 42 16 19 S39 0 46 23","M-24 -18 Q-8 -46 16 -20 Q31 -9 37 -27","M-10 31 Q-5 53 21 38"].map((d,i)=><g key={i}>{ribbon(d,"smooth",12)}</g>)}</g>
 const golgi=()=> <g>{Array.from({length:6},(_,i)=><g key={i}>{ribbon(`M${-47+i*4} ${-24+i*11} C${-25+i*2} ${-50+i*12} ${20-i*2} ${-46+i*12} ${46-i*4} ${-27+i*11}`,"golgi",10)}</g>)}{[[-40,37,7],[39,33,8],[46,-9,5],[13,47,5],[-24,-39,4]].map(([x,y,r],i)=><g key={i}>{sphere(x,y,r,"golgi")}</g>)}</g>
 const nucleus=()=> <g>
 <ellipse cy="10" rx="67" ry="59" fill="#301946" opacity=".25"/>
 <ellipse rx="66" ry="58" fill={paint("nuclear")} stroke="#783bb1" strokeWidth="2.4"/>
 <ellipse rx="61" ry="53" fill="#df87ee" stroke="#ffe2ff" strokeWidth="2.2"/>
 <ellipse rx="56" ry="50" fill={paint("nuclear")} stroke="#6f1da8" strokeWidth="2"/>
 <g clipPath={paint("nucleusclip")}>{Array.from({length:rich?55:30},(_,i)=>{const [x,y]=polar(i,rich?55:30,51,45);return <g key={i}><path d={`M${x-5} ${y} q8 -9 14 0 t-9 7`} stroke="#682593" strokeWidth="3.4" fill="none" opacity=".46"/><path d={`M${x-5} ${y-1} q8 -9 14 0 t-9 7`} stroke="#e6b1fb" strokeWidth="1.5" fill="none" opacity=".7"/></g>})}</g>
 {Array.from({length:28},(_,i)=>{const t=i*TAU/28;return <g key={i} transform={`translate(${61*Math.cos(t)} ${53*Math.sin(t)}) rotate(${t*180/Math.PI})`}><rect x="-3" y="-3.6" width="6" height="7.2" rx="1.7" fill="#f4b84f" stroke="#9a591c" strokeWidth=".6"/><circle r="1.5" fill="#6e2d9d"/></g>})}
 {highlight("nucleus","M-66 0 A66 58 0 1 0 66 0 A66 58 0 1 0 -66 0")}
 {select("nucleolus",<g transform="translate(11 5)">{sphere(0,0,21,"nucleolus")}{rich&&Array.from({length:18},(_,i)=>{const [x,y]=polar(i,18,16,16);return <circle key={i} cx={x} cy={y} r={1.3+i%3*.4} fill="#e1aaff" opacity=".4"/>})}{k.id==="nucleolus"&&<circle r="23" fill="none" stroke="#fbbf24" strokeWidth="2"/>}</g>)}
 </g>
 const lysosome=()=> <g>{sphere(0,0,15,"lyso")}{Array.from({length:17},(_,i)=>{const [x,y]=polar(i,17,11,11);return <circle key={i} cx={x} cy={y} r={1+i%3*.4} fill="#7537ab" opacity=".7"/>})}</g>
 const centriole=()=> <g>{Array.from({length:28},(_,i)=>{const t=i*TAU/28;return <path key={i} d={`M0 0 L${48*Math.cos(t)} ${40*Math.sin(t)}`} stroke="#e8b746" strokeWidth=".9" opacity=".78"/>})}{[-45,38].map((a,i)=><g key={a} transform={`translate(${i?6:-9} ${i?2:-4}) rotate(${a})`}><rect x="-8" y="-25" width="16" height="50" rx="5" fill={paint("gold")} stroke="#946014" strokeWidth="1"/>{[-5,-2,2,5].map(x=><path key={x} d={`M${x} -24 V24`} stroke="#fff1a3" strokeWidth="1.5"/>)}<ellipse cy="-24" rx="8" ry="4.4" fill="#fbd56f" stroke="#996a18"/>{Array.from({length:9},(_,j)=><circle key={j} cx={5.1*Math.cos(j*TAU/9)} cy={-24+2.5*Math.sin(j*TAU/9)} r="1.1" fill="#8e6115"/>)}</g>)}</g>
 const membraneDetail=()=> <g>{Array.from({length:14},(_,i)=><g key={i} transform={`translate(${-120+i*18} 0)`}>{[-1,1].map(s=><g key={s}><path d={`M-3 ${s*22} L-5 ${s*5} M3 ${s*22} L5 ${s*5}`} stroke="#d5a54b" strokeWidth="2.5"/>{sphere(0,s*30,8,"membrane")}</g>)}</g>)}<rect x="-22" y="-45" width="44" height="90" rx="16" fill={paint("nuclear")} stroke="#74409d" strokeWidth="2"/><rect x="-6" y="-45" width="12" height="90" rx="6" fill="#f6edff" opacity=".8"/>{label("Canal proteico",0,65,10)}</g>
 const detailArt=()=>{switch(k.id){case "nucleus":return nucleus();case "membrane":return membraneDetail();case "mitochondrion":return mitochondrial(0,0,0,2.7);case "ribosome":return <g>{sphere(-26,-13,28,"rib")}{sphere(10,15,22,"rib")}<path d="M-95 13 Q0 34 95 8" stroke="#1d8c92" strokeWidth="4" fill="none"/></g>;case "cytoplasm":return <g>{Array.from({length:22},(_,i)=><path key={i} d={`M${-105+i*10} -78 Q${85-i*8} 0 ${-100+i*10} 78`} stroke={i%3?"#1c9da7":"#7855a8"} strokeWidth={i%3?2:3} fill="none" opacity=".7"/>)}{Array.from({length:60},(_,i)=>{const [x,y]=polar(i,60,115,76);return sphere(x,y,2,"rib")})}</g>;case "er":return rough(1);case "golgi":return golgi();case "nucleolus":return <g>{sphere(0,0,55,"nucleolus")}{Array.from({length:48},(_,i)=>{const [x,y]=polar(i,48,42,42);return <circle key={i} cx={x} cy={y} r="3" fill="#d9a3f9" opacity=".5"/>})}</g>;case "smooth-er":return smooth();case "vesicle":return <g>{sphere(-28,0,40,"vesicle")}{sphere(40,20,25,"vesicle")}{sphere(32,-34,18,"vesicle")}</g>;case "lysosome":return <g transform="scale(4)">{lysosome()}</g>;default:return centriole()}}
 return <g data-biology-atlas="cell" data-animal-cell="volumetric" data-cell-selected={k.id} {...(detail?{"data-cell-detail":m.b}:{})}>{defs}
 {label(detail?"Ampliación · "+k.title:"Célula animal · corte volumétrico",280,25,18,"#17342f",530,700)}
 {detail?<g transform="translate(194 178)"><ellipse cy="100" rx="131" ry="12" fill="#143c4a" opacity=".08"/><g transform={`scale(${["membrane","mitochondrion","er","cytoplasm","lysosome"].includes(k.id)?1:1.55})`}>{detailArt()}</g></g>:<g>
 <ellipse cx="195" cy="318" rx="144" ry="11" fill="#125767" opacity=".14"/>
 {select("membrane",<g><path d={outline} transform="translate(0 7)" fill="#176879" stroke="#1a7486" strokeWidth="12"/><path d={outline} fill={paint("gel")} stroke={paint("rim")} strokeWidth="13" strokeLinejoin="round"/><path d={outline} fill="none" stroke="#c5fff5" strokeWidth="2" opacity=".9"/>{Array.from({length:36},(_,i)=>{const t=i*TAU/36;return sphere(196+160*Math.cos(t),184+128*Math.sin(t),3.3+i%4*.65,"membrane")})}{highlight("membrane",outline)}</g>)}
 <g clipPath={paint("cellclip")}>
 {select("cytoplasm",<g><path d={outline} fill={paint("gel")} stroke="#8fe7df" strokeWidth="4"/>{Array.from({length:rich?170:80},(_,i)=>{const [x,y]=polar(i,rich?170:80,155,122);return <ellipse key={i} cx={196+x} cy={185+y} rx={1.4+i%4*.4} ry={1+i%3*.45} fill={i%4===0?"#e9fff6":"#1b8792"} opacity=".27"/>})}{Array.from({length:14},(_,i)=><path key={i} d={`M${56+i*18} 286 Q${165+i*6} 182 ${75+i*20} 72`} stroke={i%2?"#337cb6":"#d1a643"} opacity=".23" strokeWidth="1.2" fill="none"/>)}{highlight("cytoplasm",outline)}</g>)}
 {select("er",<g transform="translate(154 149) rotate(-10)">{rough()}</g>)}
 {select("smooth-er",<g transform="translate(108 229) rotate(-12) scale(.85)">{smooth()}</g>)}
 {select("nucleus",<g transform="translate(145 149)">{nucleus()}</g>)}
 {select("golgi",<g transform="translate(273 229) rotate(-21) scale(.86)">{golgi()}</g>)}
 {select("mitochondrion",<g>{mitochondrial(94,95,-26,.78)}{mitochondrial(298,102,32,.82)}{mitochondrial(95,278,27,.79)}{mitochondrial(289,287,-24,.78)}</g>)}
 {select("centrosome",<g transform="translate(188 266) scale(.74)">{centriole()}</g>)}
 {select("vesicle",<g>{[[320,135,9],[218,66,8],[229,278,7],[329,211,8],[125,194,6]].map(([x,y,r],i)=><g key={i}>{sphere(x,y,r,"vesicle")}</g>)}</g>)}
 {select("lysosome",<g><g transform="translate(79 177) scale(.86)">{lysosome()}</g><g transform="translate(228 296) scale(.75)">{lysosome()}</g></g>)}
 {select("ribosome",<g>{Array.from({length:rich?76:40},(_,i)=>{const [x,y]=polar(i,rich?76:40,152,114);return Math.hypot(x+51,y+36)<65?null:<g key={i}>{sphere(196+x,185+y,1.4+i%3*.42,"rib")}</g>})}{sphere(309,165,2.8,"rib")}</g>)}
 </g>
 <path d={outline} fill="none" stroke={paint("rim")} strokeWidth="6" pointerEvents="none"/><circle cx={k.x} cy={k.y} r="6.5" fill="none" stroke="#fff" strokeWidth="2" pointerEvents="none"/><circle cx={k.x} cy={k.y} r="5" fill="none" stroke="#a76108" strokeWidth="1" pointerEvents="none"/>
 </g>}
 <rect x="375" y="40" width="176" height="285" rx="9" fill="#fff" stroke="#cbdbe2"/>
 {animalParts.map((p,i)=><g key={p.id} data-cell-part={p.id} role="button" tabIndex={0} aria-label={"Seleccionar "+p.title} aria-pressed={p.id===k.id} style={{cursor:"pointer"}}><rect x="379" y={animalPartRow(i)-9} width="168" height="20" rx="4" fill={p.id===k.id?"#e9defd":"#fff"} stroke={p.id===k.id?"#a475d8":"#edf2f6"} strokeWidth=".7"/><circle cx="388" cy={animalPartRow(i)+1} r="4.5" fill={p.color}/><text x="397" y={animalPartRow(i)+4} fontSize={p.title.length>26?8.5:10} fill={p.id===k.id?"#54278a":"#24364c"} fontWeight={p.id===k.id?700:500}>{p.title}</text></g>)}
 {detail&&<g><rect x="30" y="279" width="330" height="44" rx="7" fill="white" stroke="#cbdbe2"/>{k.facts.map((s,i)=><g key={s}>{label(s,195,291+i*13,10,"#334155",320,i===0?700:400)}</g>)}</g>}
 {label("Ilustración volumétrica didáctica · colores y tamaños no a escala",280,339,10,"#475569",535)}
 </g>
}
