import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"

const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const ease=(v:number)=>{const t=clamp(v);return t*t*(3-2*t)}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function divisionProgress(model:Pick<MathModel,"type"|"a"|"b">){
 const max=model.type==="meiosis"?2:4
 return Math.max(0,Math.min(max,model.a+clamp(model.b)))
}
export function divisionFrame(type:string,progress:number){
 const meiosis=type==="meiosis",p=Math.max(0,Math.min(meiosis?2:4,progress))
 if(meiosis){const stage=p>=1?1:0,t=p-stage;return {p,stage,t,split:ease((t-.62)/.38),separation:ease((t-.30)/.35),alignment:ease(t/.30),nuclear:1-ease(t/.20)+ease((t-.72)/.28)}}
 return {p,stage:Math.floor(p),t:p-Math.floor(p),split:ease(p-3),separation:ease(p-2),alignment:ease(p-1),nuclear:1-ease(p-1)+ease(p-3)}
}
const label=(text:string,x:number,y:number,size=12,color="#334155",available=500,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const mitosisNames=["Interfase","Profase","Metafase","Anafase","Telofase y citocinesis"]
const mitosisInfo=["ADN duplicado; cromatina dentro del núcleo","Condensación y formación del huso","Cromosomas alineados en la placa ecuatorial","Cromátidas hermanas migran a polos opuestos","Se forman núcleos hijos y se divide el citoplasma"]
const meiosisNames=["Profase I y metafase I","Anafase I y telofase I","Profase II y metafase II","Anafase II y telofase II"]
export function CellDivisionScene({model:m,uid}:{model:MathModel;uid:string}){
 const mei=m.type==="meiosis",p=divisionProgress(m),f=divisionFrame(m.type,p),detail=m.bioStyle!=="realistic"
 const paint=(n:string)=>"url(#"+uid+"-div-"+n+")"
 const defs=<defs>{[["cyto","#f8fff9","#c8e6dd","#72ad9f"],["nuc","#f6eaff","#bda4d6","#77558f"],["purple","#e8caf5","#a87ac7","#633c81"],["blue","#e2f3ff","#78a4ce","#355d8e"]].map(([n,a,b,c])=><radialGradient key={n} id={uid+"-div-"+n} cx="30%" cy="24%" r="87%"><stop offset="0%" stopColor={a}/><stop offset="56%" stopColor={b}/><stop offset="100%" stopColor={c}/></radialGradient>)}</defs>
 const chr=(x:number,y:number,size:number,rotation:number,color:string,open:number,key:string)=><g key={key} transform={`translate(${x} ${y}) rotate(${rotation}) scale(${size})`}><path d={`M${-5-open*5} -15 Q-3 -7 0 0 T${5+open*5} 15`} stroke={color} strokeWidth="5.5" fill="none" strokeLinecap="round"/>{open>0&&<path d={`M${5+open*5} -15 Q3 -7 0 0 T${-5-open*5} 15`} stroke={color} strokeWidth="5.5" fill="none" strokeLinecap="round"/>}<circle r="2.5" fill="#e5bf8b" stroke="#8d6954" strokeWidth=".6"/></g>
 const membrane=(x:number,y:number,rx:number,ry:number,key:string)=><g key={key}><ellipse cx={x} cy={y} rx={rx} ry={ry} fill={paint("cyto")} stroke="#548c7c" strokeWidth="2.6"/><ellipse cx={x} cy={y} rx={rx-4} ry={ry-4} fill="none" stroke="#e9fcf4" strokeWidth="1.8"/>{Array.from({length:detail?40:15},(_,i)=>{const t=i*2.39996,r=Math.sqrt((i+.5)/(detail?40:15));return <circle key={i} cx={x+(rx-8)*r*Math.cos(t)} cy={y+(ry-8)*r*Math.sin(t)} r={1+i%3*.45} fill="#5c9c8e" opacity=".18"/>})}</g>
 const nucleus=(x:number,y:number,rx:number,ry:number,opacity:number,key:string)=><g key={key} opacity={clamp(opacity)}><ellipse cx={x} cy={y} rx={rx} ry={ry} fill={paint("nuc")} fillOpacity=".65" stroke="#9776b2" strokeWidth="1.5"/><ellipse cx={x} cy={y} rx={rx-3} ry={ry-3} fill="none" stroke="#f5e7fc" strokeWidth="1.2"/></g>
 const spindle=(x:number,y:number,px:number,targets:{x:number;y:number}[],opacity:number,key:string)=><g key={key} opacity={clamp(opacity)}>{[-1,1].map(k=><g key={k}><circle cx={x+k*px} cy={y} r="5.5" fill="#dfaa69" stroke="#a87949"/>{targets.map((t,i)=><path key={i} d={`M${x+k*px} ${y} Q${mix(x+k*px,t.x,.6)} ${t.y} ${t.x} ${t.y}`} stroke="#65a799" strokeWidth="1.1" fill="none" opacity=".8"/> )}</g>)}</g>
 const mitosis=()=>{
 const split=f.split,sep=f.separation,align=f.alignment,cond=ease(p),sp=ease(p-1)*(1-ease(p-3))
 const positions=[0,1,2].map(i=>({x:mix(280+(i-1)*40,280,align),y:mix(181+(i%2?18:-15),140+i*42,align)}))
 const daughterCenters=[280-mix(0,101,split),280+mix(0,101,split)]
 return <g>{label(mitosisNames[Math.min(4,Math.floor(p))],280,25,18,"#17342f",530,700)}{label(mitosisInfo[Math.min(4,Math.floor(p))],280,65,12)}
 {split<1&&<g opacity={1-split}>{membrane(280,181,151+split*16,106,"mother")}{p>3&&<path d={`M280 ${75+split*60} V${287-split*60}`} stroke="#609c8e" strokeWidth="2" opacity={split}/>}</g>}
 {split>0&&daughterCenters.map((x,i)=><g key={i} opacity={split}>{membrane(x,181,mix(110,87,split),mix(105,94,split),"d"+i)}{nucleus(x,181,53,61,split,"n"+i)}</g>)}
 {nucleus(280,181,68,64,1-ease(p-1),"nucleus")}
 {p<1&&<g opacity={1-cond}>{Array.from({length:35},(_,i)=>{const t=i*2.39996,r=Math.sqrt((i+.5)/35);return <path key={i} d={`M${280+53*r*Math.cos(t)-4} ${181+48*r*Math.sin(t)} q9 -9 14 0 t-10 7`} stroke="#795598" fill="none" strokeWidth="1.5"/>})}<circle cx="296" cy="170" r="12" fill={paint("purple")}/></g>}
 {spindle(280,181,128,positions.map((q,i)=>({x:q.x+(i%2?1:-1)*sep*25,y:q.y})),sp,"sp")}
 {p<2?<g opacity={cond}>{positions.map((q,i)=>chr(q.x,q.y,.9,mix((i-1)*25,0,align),"#8e5cae",1,"c"+i))}</g>:[-1,1].map((k,index)=><g key={k}>{positions.map((q,i)=>{const dx=mix(280+k*sep*68,daughterCenters[index],split),y=mix(q.y,155+i*26,split);return chr(dx,y,mix(.92,.68,split),k*mix(0,15,sep),"#8e5cae",0,"c"+i)})}</g>)}
 <path d="M90 311 H470" stroke="#94a3b8" strokeWidth="2"/><path d={`M90 311 H${90+95*p}`} stroke="#3c9273" strokeWidth="3"/>
 {["Interfase","Profase","Metafase","Anafase","Telofase"].map((n,i)=><g key={n}>{label(n,90+i*95,299,10,i===Math.floor(p)?"#246c58":"#475569",90)}<circle cx={90+i*95} cy="311" r="3.2" fill="#94a3b8"/></g>)}<circle cx={90+95*p} cy="311" r="6" fill="#16875b" stroke="#fff" strokeWidth="1"/>
 {label("Modelo de 3 cromosomas · transición didáctica, sin escala temporal",280,338,10,"#475569",530)}</g>}
 const meiosis=()=>{
 const second=p>=1,t=second?p-1:p,sep=f.separation,split=f.split,align=f.alignment
 const title=p===2?"Meiosis completa · cuatro células haploides":meiosisNames[(second?2:0)+(t>=.3?1:0)]
 const centers=second?[185,375]:[280]
 return <g>{label(title,280,25,18,"#17342f",530,700)}{label(second?"Meiosis II: se separan las cromátidas hermanas":"Meiosis I: se separan los cromosomas homólogos",280,72,12)}
 {centers.map((x,i)=>{const rx=second?82:151,ry=second?103:111,axis=second?73:105
 const daughters=second?[[x,181-axis*split],[x,181+axis*split]]:[[x-axis*split,181],[x+axis*split,181]]
 const targets=Array.from({length:second?2:4},(_,j)=>({x:mix(x+(j-(second?.5:1.5))*25,x,align),y:mix(181+(j%2?15:-15),143+j*(second?76:25),align)}))
 return <g key={i}>{split<1&&<g opacity={1-split}>{membrane(x,181,rx,ry,"m")}{nucleus(x,181,rx*.60,ry*.56,1-ease(t/.23),"n")}</g>}
 {split>0&&daughters.map(([dx,dy],j)=><g key={j} opacity={split}>{membrane(dx,dy,second?59:80,second?49:95,"d")}{nucleus(dx,dy,second?32:48,second?28:57,split,"n")}</g>)}
 {spindle(x,181,rx-15,targets,ease(t/.25)*(1-ease((t-.65)/.35)),"s")}
 {second?[-1,1].map((k,j)=><g key={j}>{[0,1].map(n=>chr(mix(x+(n?13:-13),x+(n?13:-13),split),mix(181+k*sep*42, daughters[j][1],split),.65,n*15,n===i?"#557eae":"#925fae",t<.3?1:0,"s"+n))}</g>):targets.map((q,j)=>{const k=j%2===0?-1:1;return chr(mix(q.x,mix(x+k*sep*69,daughters[k<0?0:1][0],split)+(j<2?-13:13),sep),mix(q.y,181+(j<2?-26:26),split),.83,j*11,k<0?"#925fae":"#557eae",1,"h"+j)})}
 </g>})}
 {label(p===2?"4 células haploides · n = 2":p>=1?"2 células haploides · cromosomas duplicados":"Célula diploide · 2n = 4",280,312,12,"#246c58",530,700)}
 {label("Ejemplo de dos pares homólogos · sin recombinación ni tiempos reales",280,338,10,"#475569",530)}</g>}
 return <g data-biology-atlas={m.type} data-division-dynamics={m.type} data-division-progress={p.toFixed(3)}>{defs}{mei?meiosis():mitosis()}</g>
}
