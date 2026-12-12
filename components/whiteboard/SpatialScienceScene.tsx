import { SpatialHeart } from "./SpatialHeart"
import { SceneText } from "./model-visuals"
import React from "react"
import { cellBodies,heartBodies,ellipsoidMesh,project3,crystalSites,transferState } from "./spatial-science"
import type { MathModel } from "./smart-math"
const ink="#334155",blue="#2563eb",green="#16a34a"
const label=(text:string,x:number,y:number,size=13,color=ink)=><SceneText text={text} x={x} y={y} size={size} color={color} available={Math.max(65,Math.min(520,2*Math.min(x,560-x)-8))} weight={y<=27?700:400}/>
const line=(x1:number,y1:number,x2:number,y2:number,color=ink,width=2)=><line {...{x1,y1,x2,y2}} stroke={color} strokeWidth={width} strokeLinecap="round"/>
function shade(hex:string,light:number){const n=parseInt(hex.slice(1),16);return "#"+[n>>16&255,n>>8&255,n&255].map(c=>Math.round(c*light).toString(16).padStart(2,"0")).join("")}
export function SpatialScienceScene({model:m}:{model:MathModel}){
 const {a,b,c,d}=m
 if(m.type==="lab-transfer"){
  const state=transferState(a,b)
  const beaker=(x:number,v:number,name:string)=><g><ellipse cx={x} cy={275} rx={58} ry={11} fill="#cbd5e1" opacity=".4"/><path d={`M${x-51} 159 L${x-43} 263 Q${x} 281 ${x+43} 263 L${x+51} 159`} fill="#e0f2fe" fillOpacity=".3" stroke="#64748b" strokeWidth="2"/>{v>0&&<g><path d={`M${x-43} ${263-v*.94} H${x+43} V263 Q${x} 278 ${x-43} 263Z`} fill="#60a5fa" fillOpacity=".63"/><ellipse cx={x} cy={263-v*.94} rx={43} ry={5} fill="#93c5fd" stroke="#2563eb"/></g>}<ellipse cx={x} cy={159} rx={51} ry={9} fill="none" stroke="#94a3b8" strokeWidth="2"/>{[0,25,50,75,100].map(q=><g key={q}>{line(x+29,263-q*.94,x+42,263-q*.94,"#64748b",1)}{label(String(q),x+22,266-q*.94,9)}</g>)}{label(name,x,300,13)}{label(v+" mL",x,318,15,blue)}</g>
  return <g>{label("Mesa virtual · transferencia volumétrica",280,25,18)}{label("Total conservado: 100 mL",280,47,13,green)}{beaker(120,state.source,"Vaso fuente")}{beaker(d,state.receiver,"Vaso receptor")}
  <g transform={`translate(${c} 0)`}><rect x={-12} y={64} width={24} height={25} rx={8} fill="#475569"/><rect x={-7} y={88} width={14} height={56} rx={3} fill="#e0f2fe" stroke="#64748b"/>{state.pipette>0&&<rect x={-5} y={142-state.pipette*5} width={10} height={state.pipette*5} rx={2} fill="#2563eb" opacity=".8"/>}<path d="M-7 144 L0 165 L7 144Z" fill="#bae6fd" stroke="#64748b"/>{label(state.pipette+" mL",25,112,11,blue)}<circle cx={0} cy={57} r={5} fill={green}/></g>
  <circle cx={d} cy={139} r={5} fill={green}/>{label("Arrastra los puntos verdes · aspira y dispensa desde el panel",280,340,11)}</g>
 }
 if(m.type==="crystal-space"){
  const sites=crystalSites(a,d),points=sites.map(s=>({...project3(s.p,b,c),element:s.element,p:s.p})),corners=crystalSites(0,d).map(s=>project3(s.p,b,c))
  return <g>{label(["Red cúbica simple","Red tipo NaCl · coordinación 6","Red tipo CsCl · coordinación 8"][a],280,25,17)}
  {corners.flatMap((p,i)=>[1,2,4].filter(bit=>(i&bit)===0).map(bit=><g key={i+":"+bit}>{line(p.x,p.y,corners[i|bit].x,corners[i|bit].y,"#94a3b8",1.5)}</g>))}
  {[...points].sort((p,q)=>p.z-q.z).map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r={p.element==="Na"?9:15} fill={p.element==="Cl"?"#22c55e":p.element==="Na"?"#6366f1":p.element==="Cs"?"#f59e0b":"#60a5fa"} stroke="#475569"/><circle cx={p.x-4} cy={p.y-4} r={3.5} fill="white" opacity=".55"/>{label(p.element,p.x,p.y+3,8,"#fff")}</g>)}
  {label(a===1?"Na⁺ / Cl⁻":a===2?"Cs⁺ / Cl⁻":"Átomos equivalentes",460,195,12)}{label("Geometría idealizada · no tamaños iónicos reales",280,338,11)}</g>
 }
 if(m.type==="heart-space"&&m.bioStyle!=="schematic")return <SpatialHeart m={m}/>
 const cell=m.type==="cell-space",plant=cell&&a===1,bodies=cell?cellBodies(plant,d):heartBodies(a===1,d),faces=bodies.flatMap(body=>ellipsoidMesh(body,b,c,m.bioStyle==="schematic"?8:m.bioStyle==="realistic"?12:14,m.bioStyle==="schematic"?12:m.bioStyle==="realistic"?18:22)).sort((p,q)=>p.depth-q.depth)
 // Show the cell envelope as a wireframe, leaving organelles visible from every direction.
 const wire=Array.from({length:3},(_,axis)=>Array.from({length:49},(_,i)=>{const t=2*Math.PI*i/48,p:[number,number,number]=axis===0?[0,1.28*Math.cos(t),1.08*Math.sin(t)]:axis===1?[1.48*Math.cos(t),0,1.08*Math.sin(t)]:[1.48*Math.cos(t),1.28*Math.sin(t),0];const q=project3(p,b,c);return (i?"L":"M")+q.x+" "+q.y}).join(" "))
 const legend=bodies.filter((item,i)=>bodies.findIndex(x=>x.name===item.name)===i)
 return <g>{label(cell?(plant?"Célula vegetal espacial":"Célula animal espacial"):"Corazón · cuatro cavidades en 3D",280,25,17)}
 {cell&&<ellipse cx={220} cy={181} rx={138} ry={116} fill={plant?"#dcfce7":"#dbeafe"} opacity=".22"/>}{cell&&wire.map((path,i)=><path key={i} d={path} stroke={plant?"#16a34a":"#64748b"} strokeOpacity=".5" fill="none" strokeWidth="2.5"/>)}
 {faces.map((p,i)=><polygon key={i} points={p.points} fill={shade(p.color,p.light)} fillOpacity={p.opacity} stroke={shade(p.color,p.light)} strokeWidth={m.bioStyle==="schematic"?.65:.25}/>)}
 {legend.map((body,i)=><g key={body.name}><circle cx={401} cy={181+i*17} r={5} fill={body.color}/><text x={411} y={185+i*17} fontSize="11" fill={ink}>{body.name}</text></g>)}
 {label(cell?"Envoltura transparente · organelos simplificados":"Cavidades aisladas; no reproduce válvulas ni flujo",280,338,11)}</g>
}
export function SpatialRotationControl({model:m}:{model:MathModel}){
 if(m.type==="lab-transfer")return null
 return <g><rect x={401} y={61} width={132} height={108} rx={10} fill="#f8fafc" stroke="#cbd5e1"/>{label("Girar modelo",467,75,11)}{line(417,120,517,120,"#94a3b8",1)}{line(467,84,467,156,"#94a3b8",1)}<circle cx={467+m.b/180*50} cy={120-m.c/75*36} r={5} fill={green}/></g>
}
