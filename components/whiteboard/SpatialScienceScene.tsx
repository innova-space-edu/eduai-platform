import { SpatialHeart } from "./SpatialHeart"
import { SceneText } from "./model-visuals"
import React from "react"
import { cellBodies,heartBodies,ellipsoidMesh,project3 } from "./spatial-science"
import type { MathModel } from "./smart-math"
const ink="#334155",blue="#2563eb",green="#16a34a"
const label=(text:string,x:number,y:number,size=13,color=ink)=><SceneText text={text} x={x} y={y} size={size} color={color} available={Math.max(65,Math.min(520,2*Math.min(x,560-x)-8))} weight={y<=27?700:400}/>
const line=(x1:number,y1:number,x2:number,y2:number,color=ink,width=2)=><line {...{x1,y1,x2,y2}} stroke={color} strokeWidth={width} strokeLinecap="round"/>
function shade(hex:string,light:number){const n=parseInt(hex.slice(1),16);return "#"+[n>>16&255,n>>8&255,n&255].map(c=>Math.round(c*light).toString(16).padStart(2,"0")).join("")}
export function SpatialScienceScene({model:m}:{model:MathModel}){
 const {a,b,c,d}=m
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
