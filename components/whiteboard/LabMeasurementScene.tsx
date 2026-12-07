import { SceneText } from "./model-visuals"
import React from "react"
import { mixResult,densityResult,densityMaterials,sampleGeometry,heatResult } from "./lab-measurements"
import type { MathModel } from "./smart-math"
const label=(s:string,x:number,y:number,size=13,color="#334155")=><SceneText text={s} x={x} y={y} size={size} color={color} available={Math.max(65,Math.min(520,2*Math.min(x,560-x)-8))} weight={y<=27?700:400}/>
const f=(n:number)=>Number(n.toFixed(3)).toString()
function Vessel({x,y,v,capacity,name,color}:{x:number;y:number;v:number;capacity:number;name:string;color:string}){
 const w=54,h=120,level=h*v/capacity
 return <g><ellipse cx={x} cy={y+h+4} rx={60} ry={9} fill="#94a3b8" opacity=".2"/><path d={`M${x-w} ${y} V${y+h-8} Q${x-w} ${y+h} ${x-w+8} ${y+h} H${x+w-8} Q${x+w} ${y+h} ${x+w} ${y+h-8} V${y}`} fill="#e0f2fe" fillOpacity=".35" stroke="#64748b" strokeWidth="2"/>{v>0&&<g><rect x={x-w+3} y={y+h-level} width={2*w-6} height={level} rx="3" fill={color} opacity=".65"/><ellipse cx={x} cy={y+h-level} rx={w-3} ry="5" fill={color} opacity=".75"/></g>}<path d={`M${x-w+8} ${y+10} V${y+h-12}`} stroke="white" strokeWidth="5" strokeLinecap="round" opacity=".8"/>{Array.from({length:17},(_,i)=><path key={"minor"+i} d={`M${x+43} ${y+h-i*h/16} h7`} stroke="#64748b" strokeWidth=".8"/>)}<ellipse cx={x} cy={y} rx={w} ry="7" fill="none" stroke="#94a3b8" strokeWidth="2"/>{Array.from({length:5},(_,i)=><g key={i}><path d={`M${x+35} ${y+h-i*h/4} h15`} stroke="#475569"/>{label(String(capacity*i/4),x+25,y+h-i*h/4+3,9)}</g>)}{label(name,x,y+h+25,12)}{label(v+" mL",x,y+h+43,15,"#2563eb")}</g>
}
export function LabMeasurementScene({model:m}:{model:MathModel}){
 const {a,b,c,d}=m
 if(m.type==="lab-heat"){
 const q=heatResult(a,b,c,d)
 const thermometer=(x:number,temp:number)=> <g><rect x={x-5} y={77} width={10} height={88} rx={5} fill="#fff" stroke="#64748b"/><rect x={x-2.5} y={162-temp*.83} width={5} height={temp*.83} rx={2.5} fill="#dc2626"/><circle cx={x} cy={166} r={8} fill="#dc2626" stroke="#991b1b"/>{label(f(temp)+" °C",x,65,13,"#991b1b")}</g>
 return <g>{label("Calorimetría · equilibrio térmico ideal",280,25,18)}{label("Agua + agua · sin pérdidas ni calor del recipiente",280,45,11)}
 <Vessel x={85} y={120} v={a} capacity={200} name="Agua fría (mL aprox.)" color="#60a5fa"/><Vessel x={475} y={120} v={c} capacity={200} name="Agua caliente (mL aprox.)" color="#f87171"/><Vessel x={280} y={120} v={q.mass} capacity={400} name="Mezcla (mL aprox.)" color="#a78bfa"/>
 {thermometer(85,b)}{thermometer(475,d)}{thermometer(280,q.equilibrium)}
 <path d="M145 183 h58 l-10 -7 m10 7 l-10 7 M415 183 h-58 l10 -7 m-10 7 l10 7" stroke="#64748b" strokeWidth="2" fill="none"/>
 {label("T final = "+f(q.equilibrium)+" °C",280,307,15,"#1e40af")}{label("Q fría = "+f(q.qCold/1000)+" kJ · Q caliente = "+f(q.qHot/1000)+" kJ",280,328,12)}{label("ΣQ = 0 · c = 4,184 J/(g·°C) · ρ ≈ 1 g/mL",280,344,10)}</g>
 }
 if(m.type==="lab-mix"){
 const q=mixResult(a,b)
 return <g>{label("Preparación de una dilución",280,25,18)}{label("Patrón 1 mol/L · agua sin soluto · volúmenes aditivos",280,49,12)}
 <Vessel x={85} y={120} v={q.stockLeft} capacity={100} name="Solución patrón" color="#2563eb"/><Vessel x={475} y={120} v={q.waterLeft} capacity={100} name="Agua" color="#bae6fd"/><Vessel x={280} y={120} v={q.volume} capacity={200} name="Mezcla" color={`rgb(${Math.round(190-125*(q.concentration??0))},${Math.round(225-100*(q.concentration??0))},250)`}/>
 <g transform={`translate(${c} 0)`}><rect x="-17" y="73" width="34" height="20" rx="5" fill="#475569"/><path d="M-8 93 V104 L0 117 L8 104 V93Z" fill="#bae6fd" stroke="#64748b"/><circle cx="0" cy="66" r="5" fill="#16a34a"/>{label(d+" mL",28,87,10)}</g>
 {label(q.concentration===null?"Sin mezcla":`C = ${f(q.concentration)} mol/L · n = ${f(q.moles)} mol`,280,311,14,"#1e40af")}{label("200 mL totales entre los tres vasos · dosificador ideal",280,337,11)}</g>
 }
 const q=densityResult(a,b,c,d),{size,y}=sampleGeometry(a,b,c,d)
 return <g>{label("Masa y densidad · desplazamiento de agua",280,25,18)}{label("Muestra sólida ideal · inmersión completa",280,48,12)}
 <ellipse cx="100" cy="251" rx="70" ry="8" fill="#94a3b8" opacity=".3"/><rect x="38" y="204" width="124" height="46" rx="10" fill="#475569"/><path d="M45 211 H155" stroke="#94a3b8" strokeWidth="2"/><circle cx="48" cy="243" r="2" fill="#22c55e"/><rect x="53" y="215" width="94" height="24" rx="4" fill="#e0f2fe"/>{label(f(q.scale)+" g",100,232,15)}<rect x="30" y="197" width="140" height="9" rx="4" fill="#94a3b8"/>{label("Balanza",100,274,13)}
 <Vessel x={450} y={120} v={q.final} capacity={100} name="Probeta ideal" color="#60a5fa"/>
 <g transform={`translate(${c} ${y})`}><rect x={-size/2} y={-size/2} width={size} height={size} rx="3" fill={densityMaterials[a].color} stroke="#475569" strokeWidth="2"/><path d={`M${-size/2} ${-size/2} l8 -6 h${size} l-8 6Z`} fill="#cbd5e1"/><circle cx="0" cy="-22" r="5" fill="#16a34a"/></g>
 {label(q.material,280,152,14)}{label("Agua inicial: "+d+" mL",280,180,12)}{label(q.immersed?"ΔV = "+b+" cm³":"Arrastra hacia la probeta",280,207,12)}{label(q.weighing?"Masa medida: "+f(q.mass)+" g":"Arrastra hacia la balanza",280,230,12)}{label("ρ = m / ΔV · registra ambas mediciones",280,337,12,"#1e40af")}</g>
}
