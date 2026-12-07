import { ModelFrame, fitSceneText } from "./model-visuals"
import React from "react"
import { cubeSection, fractionOperation, linearSystem, datasetSummary } from "./advanced-math"
import { compileMathExpression } from "./math-expression"
import type { MathModel } from "./smart-math"
const fmt=(n:number)=>Number(n.toPrecision(5)).toString()
export function MathAdvancedArt({model:m,width:w,height:h}:{model:MathModel;width:number;height:number}){
 const title=(s:string,y=25)=><text x={w/2} y={y} textAnchor="middle" fontWeight={700} fontSize={fitSceneText(s,Math.min(18,w/25),w-24)} fill="#0f172a">{s}</text>
 const base=<ModelFrame width={w} height={h}/>
 if(m.type==="fraction-op"){
  const result=fractionOperation(m.a,m.b,m.c,m.d,m.operation)
  const frac=(a:number,b:number,x:number)=><g><text x={x} y={h*.35} textAnchor="middle" fontSize={30}>{a}</text><line x1={x-27} x2={x+27} y1={h*.42} y2={h*.42} stroke="#0f172a" strokeWidth={2}/><text x={x} y={h*.57} textAnchor="middle" fontSize={30}>{b}</text></g>
  return <g>{base}{title("Operaciones con fracciones")}{frac(m.a,m.b,w*.18)}{title(m.operation,h*.45)}{frac(m.c,m.d,w*.72)}{title(result?`Resultado simplificado: ${result.numerator}/${result.denominator}`:"División por cero: no definida",h*.88)}</g>
 }
 if(m.type==="oblique"){
  const size=Math.min(w*.43,h*.47),ox=w*.5,oy=h*.52
  const project=(p:{x:number;y:number;z:number})=>({x:ox+size*(p.x*.92+p.z*.5),y:oy-size*(p.y+p.z*.32)})
  const xy=(p:{x:number;y:number;z:number})=>{const q=project(p);return `${q.x},${q.y}`}
  const verts=Array.from({length:8},(_,i)=>({x:(i&1)?.5:-.5,y:(i&2)?.5:-.5,z:(i&4)?.5:-.5}))
  const cut=cubeSection(m.a,m.b,m.c,m.d)
  return <g>{base}{title(`Corte del cubo · inclinación ${m.d}° · azimut ${m.c}°`)}
   {verts.flatMap((p,i)=>[1,2,4].filter(bit=>(i^bit)>i).map(bit=>{const a=project(p),b=project(verts[i^bit]);return <line key={i+":"+bit} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#2563eb" strokeWidth={2}/> }))}
   {cut.points.length>=3?<polygon points={cut.points.map(xy).join(" ")} fill="#fbbf24" fillOpacity=".65" stroke="#b45309" strokeWidth={3}/>:cut.points.length===2?<polyline points={cut.points.map(xy).join(" ")} fill="none" stroke="#b45309" strokeWidth={4}/>:cut.points.map((p,i)=>{const q=project(p);return <circle key={i} cx={q.x} cy={q.y} r={5} fill="#b45309"/>})}
   {title(`${cut.points.length} vértices · Área = ${fmt(cut.area)} u²`,h-18)}
  </g>
 }
 if(m.type==="dataset"){
  const stats=datasetSummary(m.data||[],m.a)
  if(!stats)return <g>{base}{title("Introduce datos numéricos en Propiedades.")}</g>
  const max=Math.max(1,...stats.counts),bw=(w-60)/stats.counts.length
  return <g>{base}{title(`Media ${fmt(stats.mean)} · Mediana ${fmt(stats.median)}`)}{title(`Desviación poblacional ${fmt(stats.sd)} · n=${m.data?.length||0}`,48)}
    <line x1={30} x2={w-30} y1={h-40} y2={h-40} stroke="#64748b"/>
    {stats.counts.map((v,i)=>{const bh=(h-110)*v/max;return <g key={i}><rect x={30+i*bw} y={h-40-bh} width={bw} height={bh} fill="#60a5fa" stroke="white"/><text x={30+(i+.5)*bw} y={h-45-bh} textAnchor="middle" fontSize={11}>{v}</text><text x={30+i*bw} y={h-22} fontSize={9} textAnchor="middle">{fmt(stats.min+i*stats.width)}</text></g>})}
    <text x={w-30} y={h-22} fontSize={9} textAnchor="middle">{fmt(stats.min+stats.counts.length*stats.width)}</text>
  </g>
 }
 const gw=w-40,gh=h-80
 const solution=linearSystem(m.a,m.b,m.c,m.d,m.e??0,m.f??0)
 const range=m.type==="function"?m.a:solution.kind==="unique"?Math.max(6,Math.min(60,Math.abs(solution.x)*1.2),Math.min(60,Math.abs(solution.y)*1.2)):6,yr=m.type==="function"?m.b:range
 const px=(x:number)=>gw*(x+range)/(2*range),py=(y:number)=>gh*(yr-y)/(2*yr)
 let graph="",error=""
 if(m.type==="function"){
  try{const f=compileMathExpression(m.expression||"",false);let prev:number|null=null;for(let i=0;i<=320;i++){const x=-range+i*2*range/320,y=f(x);if(!Number.isFinite(y)||Math.abs(y)>yr*2){prev=null;continue}graph+=(prev===null||Math.abs(y-prev)>yr?" M ":" L ")+px(x).toFixed(2)+" "+py(y).toFixed(2);prev=y}}catch{error="Expresión inválida"}
 }
 const line=(a:number,b:number,c:number,color:string)=>b!==0?<line x1={px(-range)} x2={px(range)} y1={py((c+a*range)/b)} y2={py((c-a*range)/b)} stroke={color} strokeWidth={3}/>:a!==0?<line x1={px(c/a)} x2={px(c/a)} y1={0} y2={gh} stroke={color} strokeWidth={3}/>:null
 return <g>{base}{title(m.type==="system"?`${m.a}x + (${m.b})y = ${m.c} ; ${m.d}x + (${m.e??0})y = ${m.f??0}`:`y = ${(m.expression||"").slice(0,48)}`)}
 {title(m.type==="system"?solution.kind==="unique"?`x=${fmt(solution.x)} · y=${fmt(solution.y)}`:solution.kind==="none"?"Sin solución":"Infinitas soluciones":error,46)}
 <svg x={20} y={55} width={gw} height={gh} viewBox={`0 0 ${gw} ${gh}`} overflow="hidden">
 {Array.from({length:13},(_,i)=><g key={i}><line x1={i*gw/12} x2={i*gw/12} y1={0} y2={gh} stroke={i===6?"#64748b":"#e2e8f0"}/><line x1={0} x2={gw} y1={i*gh/12} y2={i*gh/12} stroke={i===6?"#64748b":"#e2e8f0"}/></g>)}
 {m.type==="system"?<g>{line(m.a,m.b,m.c,"#2563eb")}{line(m.d,m.e??0,m.f??0,"#16a34a")}{solution.kind==="unique"&&<circle cx={px(solution.x)} cy={py(solution.y)} r={5} fill="#dc2626"/>}</g>:<path d={graph} fill="none" stroke="#2563eb" strokeWidth={3}/>}
 </svg></g>
}
