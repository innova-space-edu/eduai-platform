import { ModelFrame, fitSceneText } from "./model-visuals"
import React from "react"
import { constructionToCanvas, constructionLayout, defaultPoints, distance, angleAt, triangleProperties, pythagoras } from "./construction-math"
import type { MathModel } from "./smart-math"
const fmt=(n:number)=>Number(n.toFixed(2)).toString()
export function MathConstructionArt({model:m,width:w,height:h}:{model:MathModel;width:number;height:number}){
 const title=(s:string,y=25)=><text x={w/2} y={y} textAnchor="middle" fontWeight={700} fontSize={fitSceneText(s,Math.min(19,w/22),w-24)} fill="#0f172a">{s}</text>
 const base=<ModelFrame width={w} height={h}/>
 const raw=m.points||defaultPoints(),[a,b,c]=raw.map(p=>constructionToCanvas(p,w,h)),{scale}=constructionLayout(w,h)
 const line=(p:{x:number;y:number},q:{x:number;y:number},color="#2563eb")=><line x1={p.x} x2={q.x} y1={p.y} y2={q.y} stroke={color} strokeWidth={3}/>
 const labels=(n:number)=>[a,b,c].slice(0,n).map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r={4} fill="#1d4ed8"/><text x={p.x+10} y={p.y-10} fontSize={14} fontWeight={700}>{String.fromCharCode(65+i)}</text></g>)
 if(m.type==="ruler"){
  const length=distance(raw[0],raw[1]),theta=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,px=length*scale
  return <g>{base}{title("Regla virtual · "+fmt(length)+" u")}
   <g transform={`translate(${a.x} ${a.y}) rotate(${theta})`}><rect x={0} y={-20} width={px} height={40} rx={4} fill="#fef3c7" stroke="#a16207"/>
    {Array.from({length:Math.floor(length*5)+1},(_,i)=><g key={i}><line x1={i*scale/5} x2={i*scale/5} y1={-20} y2={i%5===0?-5:-12} stroke="#92400e"/>{i%5===0&&<text x={i*scale/5} y={8} fontSize={11} textAnchor="middle">{i/5}</text>}</g>)}
    </g>{line(a,b)}{labels(2)}{title("Arrastra A y B para medir",h-13)}</g>
 }
 if(m.type==="compass"){
  const r=distance(raw[0],raw[1])
  return <g>{base}{title("Compás · radio "+fmt(r)+" u")}<svg x={0} y={40} width={w} height={h-75} viewBox={`0 40 ${w} ${h-75}`} overflow="hidden"><circle cx={a.x} cy={a.y} r={r*scale} fill="#dbeafe" fillOpacity=".35" stroke="#2563eb" strokeWidth={2.5}/>{line(a,b)}{labels(2)}</svg>{title("Área "+fmt(Math.PI*r*r)+" u² · Circunferencia "+fmt(2*Math.PI*r)+" u",h-13)}</g>
 }
 if(m.type==="protractor"){
  const angle=angleAt(raw[0],raw[1],raw[2]),r=Math.min(65,Math.max(25,scale*1.5))
  return <g>{base}{title("Transportador · "+(angle===null?"ángulo indefinido":fmt(angle)+"°"))}
   <g transform={`translate(${b.x} ${b.y})`}><circle r={r} fill="#fef3c7" fillOpacity=".4" stroke="#a16207"/>{Array.from({length:36},(_,i)=>{const t=i*Math.PI/18;return <line key={i} x1={r*Math.cos(t)} y1={r*Math.sin(t)} x2={(r-(i%3===0?10:5))*Math.cos(t)} y2={(r-(i%3===0?10:5))*Math.sin(t)} stroke="#92400e"/>})}</g>
   {line(b,a)}{line(b,c,"#16a34a")}{labels(3)}{title("Mueve los tres puntos",h-13)}</g>
 }
 if(m.type==="triangle"){
  const t=triangleProperties(raw)
  return <g>{base}{title("Triángulo dinámico")}<polygon points={[a,b,c].map(p=>p.x+","+p.y).join(" ")} fill="#bfdbfe" fillOpacity=".6" stroke="#2563eb" strokeWidth={3}/>{labels(3)}
   {title(t.angles.every(v=>v!==null)?t.angles.map(v=>fmt(v!)+"°").join(" + ")+" = 180°":"Triángulo degenerado",h-33)}
   {title("Área "+fmt(t.area)+" u² · Perímetro "+fmt(t.perimeter)+" u",h-12)}</g>
 }
 const p=pythagoras(m.a,m.b),s=Math.min((w-40)/(m.a+m.b+2*p.c),(h-95)/(m.a+m.b+p.c)),o={x:w/2-m.a*s/2,y:h*.55},u={x:o.x+m.a*s,y:o.y},v={x:o.x,y:o.y-m.b*s}
 const square=(p:{x:number;y:number},q:{x:number;y:number},sign:number,fill:string)=>{const dx=(q.y-p.y)*sign,dy=-(q.x-p.x)*sign;return <polygon points={[p,q,{x:q.x+dx,y:q.y+dy},{x:p.x+dx,y:p.y+dy}].map(t=>t.x+","+t.y).join(" ")} fill={fill} fillOpacity=".65" stroke="#475569" strokeWidth={1.5}/>}
 return <g>{base}{title("Teorema de Pitágoras")}
  <g opacity={Math.max(0,Math.min(1,m.c))}>{square(o,u,-1,"#93c5fd")}{square(v,o,-1,"#86efac")}{square(u,v,-1,"#fcd34d")}</g>
  <polygon points={[o,u,v].map(t=>t.x+","+t.y).join(" ")} fill="white" stroke="#0f172a" strokeWidth={2.5}/>
  {title(fmt(p.a2)+" + "+fmt(p.b2)+" = "+fmt(p.c2),h-31)}{title("Hipotenusa = "+fmt(p.c)+" u",h-12)}
 </g>
}
