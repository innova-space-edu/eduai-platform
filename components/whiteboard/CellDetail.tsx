import React from "react"
import { SceneText } from "./model-visuals"
import { cellPartName } from "./science-quality"
import type { MathModel } from "./smart-math"

const label=(text:string,x:number,y:number,size=12,color="#334155",available=320,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const facts=[
 ["Envoltura nuclear doble","Poros: intercambio selectivo con el citosol","Nucléolo: ensamblaje de subunidades ribosómicas"],
 ["Bicapa de fosfolípidos","Proteínas: transporte y señalización","Cabezas hidrófilas y colas hidrófobas"],
 ["Membrana externa e interna","Crestas: superficie para fosforilación oxidativa","Matriz: enzimas del ciclo de Krebs"],
 ["Subunidades mayor y menor","ARN mensajero y ARN de transferencia","Traducción: síntesis de proteínas"],
 ["Citosol y citoesqueleto","Reacciones metabólicas y transporte","Filamentos: soporte y organización"],
 ["Retículo rugoso: ribosomas","Retículo liso: lípidos y otras funciones","Continuidad con la envoltura nuclear"],
 ["Cisternas apiladas: cara cis y trans","Modificación y clasificación de proteínas","Vesículas de transporte"]
]
export function CellDetail({model:m,uid}:{model:MathModel;uid:string}){
 const plant=m.a===1,k=m.b,name=cellPartName(plant,k)
 const info=plant&&k===3?["Doble membrana y estroma","Grana: apilamientos de tilacoides","Reacciones luminosas y fijación de carbono"]:plant&&k===4?["Tonoplasto: membrana de la vacuola","Almacenamiento de agua, iones y solutos","Contribuye a la presión de turgencia"]:facts[k]
 const paint=(n:string)=>"url(#"+uid+"-detail-"+n+")"
 return <g data-cell-detail={k}><defs>{[["purple","#fbebff","#ad86cb","#684580"],["amber","#fff0c8","#dba479","#9c5142"],["green","#ecf9be","#81be72","#36754a"],["blue","#effcff","#abd9e0","#589da7"],["er","#e9f4ff","#98b1d3","#4c6c96"]].map(([n,a,b,c])=><radialGradient key={n} id={uid+"-detail-"+n} cx="30%" cy="25%" r="85%"><stop offset="0%" stopColor={a}/><stop offset="55%" stopColor={b}/><stop offset="100%" stopColor={c}/></radialGradient>)}</defs>
 {label("Ampliación · "+name,280,25,18,"#17342f",520,700)}
 <g transform="translate(200 180)">
 {k===0?<g><circle r="103" fill={paint("purple")} stroke="#79548c" strokeWidth="3"/><circle r="96" fill="none" stroke="#f1dafa" strokeWidth="3"/>{Array.from({length:42},(_,i)=>{const t=i*2.39996,r=83*Math.sqrt((i+.5)/42);return <path key={i} d={`M${r*Math.cos(t)-6} ${r*Math.sin(t)} q12 -13 18 0 t-12 8`} stroke="#77528f" strokeWidth="2" fill="none" opacity=".55"/>})}<circle cx="18" cy="-13" r="30" fill={paint("purple")} stroke="#76518c" strokeWidth="2"/>{Array.from({length:36},(_,i)=><circle key={i} cx={99*Math.cos(i*Math.PI/18)} cy={99*Math.sin(i*Math.PI/18)} r="3" fill="#f8e6fa" stroke="#74548d"/>)}</g>:
 k===1?<g>{Array.from({length:16},(_,i)=>{const x=-135+i*18;return <g key={i}>{[-1,1].map(s=><g key={s}><path d={`M${x-3} ${s*25} l-3 ${-s*22} M${x+3} ${s*25} l4 ${-s*22}`} stroke="#ae895f" strokeWidth="2.4"/><circle cx={x} cy={s*33} r="7.3" fill={paint("blue")} stroke="#477d8b"/></g>)}</g>})}<rect x="-61" y="-49" width="30" height="98" rx="11" fill={paint("purple")} stroke="#76518c" strokeWidth="2"/><rect x="-51" y="-48" width="10" height="96" rx="5" fill="#fff" opacity=".68"/>{label("Exterior",0,-78,12)}{label("Citosol",0,79,12)}{label("Canal proteico",-46,105,11)}</g>:
 k===2?<g><ellipse rx="137" ry="79" fill={paint("amber")} stroke="#9b5446" strokeWidth="3"/><ellipse rx="126" ry="68" fill="#f5d2a4" stroke="#ae7059" strokeWidth="2"/>{Array.from({length:11},(_,i)=><path key={i} d={`M${-104+i*20} -40 q16 13 0 30 t3 45`} stroke="#a85c4b" strokeWidth="6" fill="none" strokeLinecap="round"/>)}{label("Matriz",0,99,12)}</g>:
 k===3&&plant?<g><ellipse rx="137" ry="78" fill={paint("green")} stroke="#407c49" strokeWidth="3"/><ellipse rx="128" ry="69" fill="none" stroke="#dbeec2" strokeWidth="2"/>{[-91,-46,0,46,91].map(x=><g key={x}>{Array.from({length:6},(_,i)=><ellipse key={i} cx={x} cy={-24+i*9} rx="19" ry="5.4" fill={paint("green")} stroke="#346f43"/>)}<path d={`M${x+18} 0 h11`} stroke="#5c9a5b" strokeWidth="3"/></g>)}{label("Grana y estroma",0,101,12)}</g>:
 k===3?<g><path d="M-142 36 C-75 15 61 57 140 21" fill="none" stroke="#397a83" strokeWidth="5"/><path d="M-72 5 C-94 -53 -34 -101 25 -83 C93 -100 115 -30 79 5 Q0 36 -72 5Z" fill={paint("purple")} stroke="#76518c" strokeWidth="2"/><ellipse cy="35" rx="67" ry="31" fill={paint("blue")} stroke="#589da7" strokeWidth="2"/>{[-34,0,34].map(x=><g key={x}><path d={`M${x} -18 v36 m-12 -30 h24`} stroke="#a26845" strokeWidth="4" fill="none" strokeLinecap="round"/><circle cx={x} cy="-24" r="6" fill={paint("amber")}/></g>)}{label("ARNm",0,87,12)}</g>:
 k===4&&plant?<g><path d="M-111 -72 Q-32 -112 82 -76 Q138 -22 106 67 Q17 106 -91 78 Q-143 19 -111 -72Z" fill={paint("blue")} stroke="#5197a3" strokeWidth="5"/><path d="M-101 -63 Q-22 -99 73 -66 Q123 -17 96 58" stroke="#f5ffff" strokeWidth="3" fill="none"/>{Array.from({length:27},(_,i)=>{const t=i*2.4,r=Math.sqrt((i+.5)/27);return <circle key={i} cx={98*r*Math.cos(t)} cy={66*r*Math.sin(t)} r="3" fill="#68aeba" opacity=".45"/>})}</g>:
 k===4?<g>{Array.from({length:16},(_,i)=><path key={i} d={`M${-125+i*16} -93 Q${80-i*11} 0 ${-110+i*15} 92`} stroke={i%3===0?"#7395ad":"#88b4a2"} strokeWidth={i%3===0?3.2:1.6} opacity=".8" fill="none"/>)}{Array.from({length:45},(_,i)=>{const t=i*2.4,r=Math.sqrt((i+.5)/45);return <circle key={i} cx={115*r*Math.cos(t)} cy={88*r*Math.sin(t)} r="2" fill="#688b86"/>})}</g>:
 <g>{Array.from({length:7},(_,i)=><g key={i}><path d={`M${-119+i*4} ${-70+i*22} Q${k===5?-15:0} ${-111+i*21} ${119-i*4} ${-70+i*22}`} stroke={k===5?"#58759c":"#9f604e"} strokeWidth="15" fill="none" strokeLinecap="round"/><path d={`M${-117+i*4} ${-73+i*22} Q0 ${-114+i*21} ${117-i*4} ${-73+i*22}`} stroke={k===5?"#c6dbef":"#f3c9a6"} strokeWidth="6" fill="none" strokeLinecap="round"/>{k===5&&i<4&&Array.from({length:9},(_,j)=><circle key={j} cx={-91+j*23} cy={-86+i*22-13*Math.sin(j*Math.PI/8)} r="2.7" fill="#42526a"/> )}</g>)}{k===6&&[[128,-48],[129,0],[111,57],[-127,59]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={8+i} fill={paint("amber")} stroke="#9c604d"/>)}</g>}
 </g>
 {info.map((s,i)=><g key={s}><rect x="367" y={91+i*59} width="176" height="51" rx="8" fill="#fff" stroke="#d1e3da"/>{label(["Estructura","Función","Importancia"][i],455,107+i*59,11,"#246c58",167,700)}{label(s,455,126+i*59,11,"#334155",166)}</g>)}
 {label("Ampliación didáctica · sin escala microscópica ni proporciones moleculares",280,338,10,"#475569",530)}</g>
}
