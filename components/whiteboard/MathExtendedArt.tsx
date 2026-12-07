import { histogramLayout } from "./graph-workspace"
import { ModelFrame, fitSceneText, CenteredGrid } from "./model-visuals"
import React from "react"
import { binomialDistribution, graphPath, integralValue, mathValue, secantValue, transformPoint, type MathModel } from "./smart-math"
const fmt=(n:number)=>Number(n.toFixed(3)).toString()
export function MathExtendedArt({model:m,width:w,height:h}:{model:MathModel;width:number;height:number}){
 const title=(s:string,y=26)=><text x={w/2} y={y} textAnchor="middle" fontWeight={700} fontSize={fitSceneText(s,Math.min(20,w/21),w-24)} fill="#0f172a">{s}</text>
 const base=<ModelFrame width={w} height={h}/>
 if(m.type==="histogram"||m.type==="probability"){
 const probability=m.type==="probability",values=probability?binomialDistribution(m.a,m.b):[m.a,m.b,m.c,m.d],q=histogramLayout(w,h),max=probability?1:q.max,bw=(q.right-q.left)/values.length,plotHeight=q.bottom-q.top,total=values.reduce((a,b)=>a+b,0)
 return <g>{base}{title(probability?`Distribución binomial: n=${m.a}, p=${fmt(m.b)}`:"Histograma · intervalos de igual amplitud")}{title(probability?`P(X=${m.c}) = ${fmt(values[m.c]||0)}`:`n = ${total} · amplitud = 5`,49)}
 <rect x={q.left} y={q.top} width={q.right-q.left} height={plotHeight} fill="#fff" stroke="#e2e8f0"/>
 {Array.from({length:5},(_,i)=>{const v=max*i/4,y=q.bottom-plotHeight*i/4;return <g key={i}><line x1={q.left} x2={q.right} y1={y} y2={y} stroke="#e2e8f0"/><text x={q.left-6} y={y+3} textAnchor="end" fontSize={10} fill="#475569">{fmt(v)}</text></g>})}
 <text x={12} y={(q.top+q.bottom)/2} transform={`rotate(-90 12 ${(q.top+q.bottom)/2})`} textAnchor="middle" fontSize="10" fill="#334155">{probability?"Probabilidad":"Frecuencia absoluta"}</text>
 {values.map((v,i)=>{const bh=v/max*plotHeight;return <g key={i}><rect x={q.left+i*bw} y={q.bottom-bh} width={Math.max(1,bw-(probability?3:0))} height={bh} fill={probability&&i===m.c?"#16a34a":"#60a5fa"} stroke="#fff"/>{values.length<=12&&<text x={q.left+(i+.5)*bw} y={q.bottom-bh-6} textAnchor="middle" fontSize={11} fill="#0f172a">{fmt(v)}</text>}{(values.length<=12||i%2===0)&&<text x={q.left+(i+.5)*bw} y={q.bottom+15} textAnchor="middle" fontSize={10} fill="#475569">{probability?i:`${i*5}–${(i+1)*5}`}</text>}</g>})}
 <path d={`M${q.left} ${q.top} V${q.bottom} H${q.right}`} stroke="#64748b" fill="none" strokeWidth="1.5"/><text x={w/2} y={h-8} fontSize="11" fill="#334155" textAnchor="middle">{probability?"Número de éxitos":"Intervalo de valores"}</text></g>
 }
 if(m.type==="transform"){
  const points=[{x:1,y:1},{x:3,y:1},{x:2,y:3}],s=Math.min(w-40,h-65)/20,ox=w/2,oy=45+(h-65)/2
  const xy=(p:{x:number;y:number})=>`${ox+p.x*s},${oy-p.y*s}`
  return <g>{base}{title(`k=${fmt(m.a)} · Giro ${fmt(m.b)}° · ${m.c<0?"Reflexión":"Sin reflexión"}`)}
   <line x1={20} x2={w-20} y1={oy} y2={oy} stroke="#cbd5e1"/><line x1={ox} x2={ox} y1={45} y2={h-20} stroke="#cbd5e1"/>
   <polygon points={points.map(xy).join(" ")} fill="#93c5fd" fillOpacity=".45" stroke="#2563eb" strokeWidth={2}/>
   {points.map((p,i)=>{const q=transformPoint(p,m);return <line key={i} x1={ox+p.x*s} y1={oy-p.y*s} x2={ox+q.x*s} y2={oy-q.y*s} stroke="#94a3b8" strokeDasharray="5 4"/>})}
   <polygon points={points.map(p=>xy(transformPoint(p,m))).join(" ")} fill="#86efac" fillOpacity=".4" stroke="#16a34a" strokeWidth={3}/><circle cx={ox} cy={oy} r={4} fill="#0f172a"/>
  </g>
 }
 if(m.type==="section"){
  const size=Math.min(w*.42,h*.49),ox=w*.36,oy=h*.77
  const p=(x:number,y:number,z:number)=>`${ox+size*(x*.72+z*.30)},${oy-size*(y*.88+z*.25)}`
  const face=(pts:number[][])=>pts.map(([x,y,z])=>p(x,y,z)).join(" ")
  const t=(m.b+1)/2
  return <g>{base}{title(`Cubo de arista ${fmt(m.a)} · corte a altura ${fmt(m.a*t)}`)}
    <polygon points={face([[0,0,0],[1,0,0],[1,1,0],[0,1,0]])} fill="#bfdbfe" fillOpacity=".3" stroke="#2563eb" strokeWidth="2"/>
    <polygon points={face([[1,0,0],[1,0,1],[1,1,1],[1,1,0]])} fill="#93c5fd" fillOpacity=".3" stroke="#2563eb" strokeWidth="2"/>
    <polygon points={face([[0,1,0],[1,1,0],[1,1,1],[0,1,1]])} fill="#dbeafe" fillOpacity=".5" stroke="#2563eb" strokeWidth="2"/>
    <polygon points={face([[0,t,0],[1,t,0],[1,t,1],[0,t,1]])} fill="#fbbf24" fillOpacity=".65" stroke="#b45309" strokeWidth="3"/>
    {title(`Área del corte = ${fmt(m.a*m.a)} u²  ·  V inferior = ${fmt(m.a**3*t)} u³`,h-15)}
   </g>
 }
 if(m.type!=="integral"&&m.type!=="secant")return null
 const gw=w-40,gh=h-65,px=(x:number)=>gw*(x+6)/12,py=(y:number)=>gh*(6-y)/12
 const sec=secantValue(m),start=Math.min(0,m.d),end=Math.max(0,m.d)
 const curve=Array.from({length:81},(_,i)=>{const x=start+(end-start)*i/80;return `${px(x)} ${py(mathValue(m,x))}`})
 // SVG clipping path uses a unique id derived from the outer object in the caller.
 return <g>{base}{title(m.type==="integral"?`Integral de 0 a ${fmt(m.d)} = ${fmt(integralValue(m))}`:`h = ${fmt(sec.h)} · pendiente secante = ${fmt(sec.slope)}`)}
 <svg x={20} y={45} width={gw} height={gh} viewBox={`0 0 ${gw} ${gh}`} overflow="hidden">
   <CenteredGrid width={gw} height={gh}/>
   {m.type==="integral"&&<path d={`M ${px(start)} ${py(0)} L ${curve.join(" L ")} L ${px(end)} ${py(0)} Z`} fill="#60a5fa" fillOpacity=".4"/>}
   <path d={graphPath(m,gw,gh)} fill="none" stroke="#2563eb" strokeWidth={3}/>
   {m.type==="secant"&&<g><line x1={px(-6)} x2={px(6)} y1={py(sec.y0+sec.slope*(-6-m.d))} y2={py(sec.y0+sec.slope*(6-m.d))} stroke="#16a34a" strokeWidth={2} strokeDasharray="7 4"/><circle cx={px(m.d+sec.h)} cy={py(sec.y1)} r={5} fill="#16a34a"/></g>}
 </svg></g>
}
