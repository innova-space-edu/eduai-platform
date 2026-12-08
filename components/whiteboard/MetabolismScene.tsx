import React from "react"
import type { MathModel } from "./smart-math"
import { respiration } from "./advanced-science"
import { SceneText } from "./model-visuals"

export const metabolismKinds=new Set<string>(["photosynthesis","respiration"])
const label=(text:string,x:number,y:number,size=12,color="#334155",available=130,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const title=(s:string)=>label(s,280,25,18,"#17342f",530,700)
const f=(v:number)=>Number(v.toPrecision(4)).toString()
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const lerp=(x:number,y:number,t:number)=>x+(y-x)*t
export function photosynthesisState(light:number,co2:number,water:number,progress:number){
 const rate=Math.max(0,Math.min(100,light,co2,water)),p=clamp(progress)
 return {rate,progress:p,output:rate*p,limiting:["Luz","CO₂","Agua"].filter((_,i)=>[light,co2,water][i]===rate).join(" / ")}
}
export function MetabolismScene({model:m,uid}:{model:MathModel;uid:string}){
 const photo=m.type==="photosynthesis",p=clamp(photo?m.d:m.c),detail=m.bioStyle!=="realistic"
 const ps=photosynthesisState(m.a,m.b,m.c,m.d),q=respiration(m.a,m.b,m.c)
 const active=photo?ps.rate>0:Math.min(m.a,m.b/6)>0
 const paint=(n:string)=>"url(#"+uid+"-met-"+n+")"
 const defs=<defs>{[["leaf","#e8f5bf","#82b477","#3b7350"],["chloroplast","#e8f7c8","#8bc77e","#397f57"],["mito","#ffe8ae","#e7a17b","#985145"],["matrix","#fff4d4","#f2c18e","#c48069"],["blue","#eafaff","#89c9e3","#3187af"],["gold","#fff7be","#f6c65f","#b97c1e"],["purple","#f6e5ff","#b88ed6","#755098"]].map(([n,a,b,c])=><radialGradient key={n} id={uid+"-met-"+n} cx="30%" cy="22%" r="85%"><stop offset="0%" stopColor={a}/><stop offset="55%" stopColor={b}/><stop offset="100%" stopColor={c}/></radialGradient>)}</defs>
 const flow=(x:number,y:number,ex:number,ey:number,color:string,strength:number,offset=0)=><g opacity={strength>0?1:.22}><path d={`M${x} ${y} L${ex} ${ey}`} stroke={color} strokeWidth="2" strokeDasharray="4 4" fill="none"/><path d={`M${ex} ${ey} l${-8*Math.cos(Math.atan2(ey-y,ex-x)-.45)} ${-8*Math.sin(Math.atan2(ey-y,ex-x)-.45)} M${ex} ${ey} l${-8*Math.cos(Math.atan2(ey-y,ex-x)+.45)} ${-8*Math.sin(Math.atan2(ey-y,ex-x)+.45)}`} stroke={color} strokeWidth="2" fill="none"/>{strength>0&&Array.from({length:3},(_,i)=>{const t=(p+(i/3)+offset)%1;return <circle key={i} cx={lerp(x,ex,t)} cy={lerp(y,ey,t)} r={2.2+strength*1.7} fill={color} stroke="#fff" strokeWidth=".8"/>})}</g>
 const badge=(s:string,x:number,y:number,color:string)=><g><rect x={x-43} y={y-11} width="86" height="22" rx="7" fill="#fff" stroke={color}/>{label(s,x,y+4,10,color,82,700)}</g>
 const panel=(x:number,y:number,w:number,h:number)=><rect {...{x,y,width:w,height:h}} rx="10" fill="#fff" fillOpacity=".92" stroke="#d5e4df"/>
 const product=(s:string,v:number,x:number,y:number,color:string)=> <g>{label(s,x,y,10,color,105,700)}{label(f(v)+" mol",x,y+14,12,"#334155",105)}</g>
 return <g data-biology-atlas={m.type} data-metabolism-process={m.type}>{defs}{photo?<g>
 {title("Fotosíntesis · de la luz a los azúcares")}
 <path d="M25 165 C37 86 100 82 171 92 C151 175 103 216 25 165Z" fill={paint("leaf")} stroke="#3b7350" strokeWidth="2"/>
 <path d="M24 178 L159 99 M61 155 Q48 132 52 111 M90 139 Q86 114 96 99 M78 145 Q110 171 136 145" stroke="#e5f3ca" strokeWidth="2" fill="none"/>
 {Array.from({length:5},(_,i)=>{const t=(p+i*.16)%1;return <g key={i} opacity={m.a/100}><path d={`M${24+i*21} 70 l23 23`} stroke="#dda332" strokeWidth="3" strokeLinecap="round"/><circle cx={24+i*21+23*t} cy={70+23*t} r="3.5" fill="#f1c04a" stroke="#fff"/></g>})}
 {label("Luz",87,64,11,"#976816",130,700)}{label("Hoja",83,199,12,"#39734c",150,700)}
 <path d="M132 159 L185 118 M132 181 L185 224" stroke="#71978a" strokeDasharray="3 3" fill="none"/>
 <ellipse cx="302" cy="171" rx="119" ry="83" fill={paint("chloroplast")} stroke="#397f57" strokeWidth="3"/>
 <ellipse cx="302" cy="171" rx="113" ry="77" fill="none" stroke="#e7f6da" strokeWidth="2"/>
 {detail&&Array.from({length:45},(_,i)=>{const t=i*2.39996,r=Math.sqrt((i+.5)/45);return <circle key={i} cx={302+106*r*Math.cos(t)} cy={171+66*r*Math.sin(t)} r="1.2" fill="#357450" opacity=".24"/>})}
 {[[232,133],[244,189],[283,155]].map(([x,y],i)=><g key={i}>{Array.from({length:5},(_,j)=><ellipse key={j} cx={x} cy={y+j*6} rx="20" ry="5" fill={paint("leaf")} stroke="#326c48" strokeWidth=".8"/>)}<path d={`M${x+20} ${y+12} h18`} stroke="#d1edb8" strokeWidth="3"/></g>)}
 <path d="M340 139 A30 30 0 1 1 339 138" stroke="#417e58" strokeWidth="4" fill="none" strokeDasharray="40 10"/><path d="M340 139 l11 1 -6 8" stroke="#417e58" strokeWidth="2" fill="none"/>
 {active&&<circle cx={340+30*Math.cos(p*2*Math.PI-Math.PI/2)} cy={169+30*Math.sin(p*2*Math.PI-Math.PI/2)} r="5" fill={paint("gold")}/>}
 {flow(20,240,220,214,"#3187af",m.c/100)}{badge("H₂O",67,245,"#3187af")}
 {flow(290,83,360,125,"#64748b",m.b/100)}{badge("CO₂",289,76,"#64748b")}
 {flow(257,116,441,94,"#3187af",active?ps.rate/100:0,.12)}{badge("O₂",482,94,"#3187af")}
 {flow(286,174,316,174,"#bb8224",active?ps.rate/100:0)}
 {flow(365,195,441,223,"#397f57",active?ps.rate/100:0,.25)}{badge("Azúcares",482,223,"#397f57")}
 {label("Tilacoides",245,112,10,"#245f42",120,700)}{label("Calvin",340,173,11,"#245f42",80,700)}
 {label("ATP + NADPH",300,231,10,"#245f42",150)}
 {panel(21,267,518,57)}{label("Luz "+m.a+" %   ·   CO₂ "+m.b+" %   ·   Agua "+m.c+" %",280,282,11,"#334155",510)}
 <rect x="42" y="290" width="210" height="10" rx="5" fill="#dce8d8"/><rect x="42" y="290" width={210*ps.output/100} height="10" rx="5" fill="#4c9663"/>
 {label("Actividad relativa: "+ps.rate+" %",147,315,11,"#39734c",240,700)}{label("Limita: "+ps.limiting,403,302,11,"#334155",255,700)}
 {label("Modelo cualitativo · O₂ procede del agua; el ciclo de Calvin fija CO₂",280,338,10,"#475569",530)}
 </g>:<g>
 {title("Respiración celular · transformación de energía")}
 {panel(18,82,143,148)}{label("Citosol",89,99,12,"#755098",135,700)}{badge("Glucosa",89,121,"#a8762a")}
 <path d="M89 136 V157" stroke="#a8762a" strokeWidth="2"/>{label("Glucólisis",89,169,11,"#755098",140,700)}{badge("Piruvato",89,193,"#755098")}{label("ATP + NADH",89,218,10,"#755098",136)}
 <path d="M182 144 C207 81 347 76 400 142 C443 206 344 255 240 231 C193 219 169 181 182 144Z" fill={paint("mito")} stroke="#984f42" strokeWidth="3"/>
 <path d="M196 150 C219 100 344 94 386 150 C421 202 335 239 246 220 C207 210 184 180 196 150Z" fill={paint("matrix")} stroke="#a85b4e" strokeWidth="2"/>
 {Array.from({length:7},(_,i)=><path key={i} d={`M${210+i*24} 132 q14 15 2 31 t2 28`} stroke="#a85b4e" strokeWidth="5" strokeLinecap="round" fill="none"/>)}
 {detail&&Array.from({length:36},(_,i)=>{const t=i*2.39996,r=Math.sqrt((i+.5)/36);return <circle key={i} cx={295+90*r*Math.cos(t)} cy={170+43*r*Math.sin(t)} r="1.5" fill="#9d5947" opacity=".25"/>})}
 <rect x="229" y="143" width="95" height="44" rx="8" fill="#fff8e7" stroke="#b57a56"/>{label("Ciclo de Krebs",276,158,11,"#8d5040",90,700)}{label("CO₂ + NADH",276,174,10,"#8d5040",90)}
 {flow(132,193,229,165,"#755098",active?1:0)}{flow(325,167,367,167,"#a8762a",active?1:0,.15)}
 <rect x="333" y="147" width="62" height="42" rx="8" fill="#fff8e7" stroke="#b57a56"/>{label("Cadena",364,162,10,"#8d5040",60,700)}{label("respiratoria",364,175,9,"#8d5040",60)}
 {flow(477,84,379,146,"#3187af",m.b>0?1:0)}{badge("O₂",485,76,"#3187af")}
 {flow(275,143,282,80,"#64748b",active?1:0,.25)}{badge("CO₂",282,75,"#64748b")}
 {flow(395,170,446,152,"#3187af",active?1:0,.1)}{badge("H₂O",487,150,"#3187af")}
 {flow(386,190,446,225,"#c38c27",active?1:0,.2)}{badge("ATP",486,227,"#a8762a")}
 {label("Mitocondria",292,250,12,"#984f42",230,700)}{panel(18,266,524,57)}
 {product("Glucosa restante",q.glucose,82,282,"#a8762a")}{product("O₂ restante",q.oxygen,213,282,"#3187af")}{product("CO₂ producido",q.co2,344,282,"#64748b")}{product("H₂O producida",q.water,475,282,"#3187af")}
 {label("Avance: "+Math.round(p*100)+" % · ATP ilustrativo, sin rendimiento fijo",280,317,10,"#475569",510)}
 {label("Balance aeróbico idealizado · glucólisis, Krebs y fosforilación oxidativa",280,338,10,"#475569",530)}
 </g>}</g>
}
