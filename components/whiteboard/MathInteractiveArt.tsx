import { ModelFrame, fitSceneText, CenteredGrid } from "./model-visuals"
import React from "react"
import { ScienceArt } from "./ScienceArt"
import { scienceKinds } from "./science-models"
import { MathConstructionArt } from "./MathConstructionArt"
import { MathAdvancedArt } from "./MathAdvancedArt"
import { MathExtendedArt } from "./MathExtendedArt"
import { arithmeticValue, graphPath, equationSolution, vectorResult, mathValue, vectorLayout, type MathModel } from "./smart-math"

export function MathInteractiveArt({model:m,width:w,height:h,id}:{model:MathModel;width:number;height:number;id:string}){
 if(scienceKinds.has(m.type))return <ScienceArt model={m} width={w} height={h} id={id}/>
 if(["ruler","compass","protractor","triangle","pythagoras"].includes(m.type))return <MathConstructionArt model={m} width={w} height={h}/>
 if(["fraction-op","system","dataset","function","oblique"].includes(m.type))return <MathAdvancedArt model={m} width={w} height={h}/>
 if(["integral","secant","transform","histogram","probability","section"].includes(m.type))return <MathExtendedArt model={m} width={w} height={h}/>
 const fs=Math.max(12,Math.min(25,w/19)),pad=20
 const label=(s:string,y:number)=> <text x={w/2} y={y} textAnchor="middle" fontSize={fitSceneText(s,fs,w-24)} fontWeight={700} fill="#0f172a">{s}</text>
 const fmt=(n:number)=>Number(n.toFixed(3)).toString()
 const graphW=Math.max(1,w-2*pad),graphH=Math.max(1,h-65)
 if(m.type==="arithmetic"){
   const result=arithmeticValue(m)
   const max=Math.max(10,Math.abs(m.a),Math.abs(m.b),Math.abs(result||0))
   const x=(n:number)=>w/2+n*(w-56)/(2*max)
   return <g><ModelFrame width={w} height={h}/>{label(`${fmt(m.a)} ${m.operation} ${fmt(m.b)} = ${result===null?"Indefinido":fmt(result)}`,36)}
    <line x1={28} y1={h*.66} x2={w-28} y2={h*.66} stroke="#64748b" strokeWidth={2}/>
    {Array.from({length:11},(_,i)=>{const v=(i-5)*max/5;return <g key={i}><line x1={x(v)} y1={h*.66-5} x2={x(v)} y2={h*.66+5} stroke="#64748b"/><text x={x(v)} y={h*.66+20} fontSize={fs*.5} textAnchor="middle">{fmt(v)}</text></g>})}
    <line x1={x(0)} y1={h*.48} x2={x(m.a)} y2={h*.48} stroke="#2563eb" strokeWidth={5} strokeLinecap="round"/>
    {result!==null&&<><line x1={x(m.a)} y1={h*.48} x2={x(result)} y2={h*.56} stroke="#16a34a" strokeWidth={5} strokeLinecap="round"/><circle cx={x(result)} cy={h*.66} r={6} fill="#16a34a"/></>}
   </g>
 }
 if(m.type==="fraction"){
   const den=Math.max(1,Math.round(m.b)),num=Math.max(0,Math.round(m.a)),unit=(w-40)/den
   return <g><ModelFrame width={w} height={h}/>{label(`${num}/${den} = ${fmt(num/den)}`,36)}
    {Array.from({length:Math.max(1,Math.ceil(num/den))},(_,row)=>Array.from({length:den},(_,i)=><rect key={row+":"+i} x={20+i*unit} y={58+row*Math.min(35,(h-76)/Math.max(1,Math.ceil(num/den)))} width={unit-2} height={Math.max(5,Math.min(28,(h-76)/Math.max(1,Math.ceil(num/den))-3))} rx={3} fill={row*den+i<num?"#60a5fa":"#e2e8f0"} stroke="#94a3b8"/>))}
   </g>
 }
 if(m.type==="equation"){
   const result=equationSolution(m)
   const answer=result.kind==="unique"?`x = ${fmt(result.x)}`:result.kind==="all"?"Todos los números reales":"Sin solución"
   return <g><ModelFrame width={w} height={h}/>{label(`${fmt(m.a)}x + (${fmt(m.b)}) = ${fmt(m.c)}`,h*.18)}<line x1={w*.12} x2={w*.88} y1={h*.27} y2={h*.27} stroke="#cbd5e1"/>{label(`Restar (${fmt(m.b)}) en ambos lados`,h*.41)}{label(`${fmt(m.a)}x = ${fmt(m.c-m.b)}`,h*.57)}{m.a!==0&&label(`Dividir ambos lados por ${fmt(m.a)}`,h*.72)}<rect x={w*.1} y={h*.78} width={w*.8} height={h*.16} rx={10} fill="#dbeafe"/>{label(answer,h*.89)}</g>
 }
 if(m.type==="vectors"){
   const result=vectorResult(m),{scale,ox,oy}=vectorLayout(m,w,h)
   const line=(x1:number,y1:number,x2:number,y2:number,color:string,key:string)=> <line key={key} x1={ox+x1*scale} y1={oy-y1*scale} x2={ox+x2*scale} y2={oy-y2*scale} stroke={color} strokeWidth={3} markerEnd={`url(#arrow-${id}-${key})`}/>
   return <g><ModelFrame width={w} height={h}/>
    {label(`u=(${m.a}, ${m.b}) ${result.sign<0?"−":"+"} v=(${m.c}, ${m.d}) = (${result.x}, ${result.y})`,24)}
    <defs>{[["u","#2563eb"],["v","#16a34a"],["r","#7c3aed"]].map(([k,c])=><marker key={k} id={`arrow-${id}-${k}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={5} markerHeight={5} orient="auto"><path d="M0 0 L10 5 L0 10Z" fill={c}/></marker>)}</defs>
    {(()=>{const max=Math.max(1,Math.floor(Math.min((w/2-20)/scale,(oy-36)/scale,(h-30-oy)/scale))),step=Math.max(1,Math.ceil(max/6));return Array.from({length:2*Math.floor(max/step)+1},(_,i)=>{const n=(i-Math.floor(max/step))*step;return <g key={i}><path d={`M${ox+n*scale} 36 V${h-30} M20 ${oy-n*scale} H${w-20}`} stroke={n===0?"#64748b":"#e2e8f0"}/>{n!==0&&<><text x={ox+n*scale} y={oy+13} fontSize={10} textAnchor="middle" fill="#64748b">{n}</text><text x={ox-6} y={oy-n*scale-3} fontSize={10} textAnchor="end" fill="#64748b">{n}</text></>}</g>})})()}
    <text x={w-18} y={oy-7} fontSize={11} fill="#475569">x</text><text x={ox+8} y={44} fontSize={11} fill="#475569">y</text>
    <path d={`M${ox} ${oy} L${ox+(result.x-m.a)*scale} ${oy-(result.y-m.b)*scale} L${ox+result.x*scale} ${oy-result.y*scale}`} stroke="#94a3b8" strokeDasharray="5 4" strokeWidth="1.4" fill="none"/>
    {["u",result.sign<0?"−v":"v","Resultado"].map((v,i)=><g key={i}><line x1={w*.18+i*w*.28-20} x2={w*.18+i*w*.28-7} y1={h-13} y2={h-13} stroke={["#2563eb","#16a34a","#7c3aed"][i]} strokeWidth="3"/><text x={w*.18+i*w*.28} y={h-9} fontSize="10" fill="#334155">{v}</text></g>)}
    {line(0,0,m.a,m.b,"#2563eb","u")}{line(m.a,m.b,result.x,result.y,"#16a34a","v")}{line(0,0,result.x,result.y,"#7c3aed","r")}
   </g>
 }
 const equation=m.type==="linear"?`y = ${fmt(m.a)}x + (${fmt(m.b)})`:(m.type==="quadratic"||m.type==="tangent")?`y = ${fmt(m.a)}x² + (${fmt(m.b)})x + (${fmt(m.c)})`:`y = ${fmt(m.a)} sen(${fmt(m.b)}x) + (${fmt(m.c)})`
 return <g><ModelFrame width={w} height={h}/>{label(equation,28)}
  <g transform={`translate(${pad} 45)`}>
   <CenteredGrid width={graphW} height={graphH}/>
   <path d={graphPath(m,graphW,graphH)} fill="none" stroke="#2563eb" strokeWidth={3} strokeLinejoin="round"/>
   {m.type==="tangent"&&<g><path d={graphPath(m,graphW,graphH,true)} fill="none" stroke="#16a34a" strokeWidth={2.5} strokeDasharray="7 4"/>{Math.abs(m.d)<=6&&Math.abs(mathValue(m,m.d))<=6&&<circle cx={graphW/2+m.d*graphW/12} cy={graphH/2-mathValue(m,m.d)*graphH/12} r={6} fill="#16a34a"/>}<text x={8} y={18} fontSize={12} fill="#166534">Pendiente: {fmt(2*m.a*m.d+m.b)}</text></g>}
   
  </g>
 </g>
}
