import { CardiacAtlas } from "./CardiacAtlas"
import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"
import { respiratoryCycle } from "./cardiorespiratory"
const label=(text:string,x:number,y:number,size=11,color="#334155",available=150,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const fmt=(v:number)=>Number(v.toFixed(2)).toString()
const red="#ba263b",blue="#235aa2",ink="#334155"
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function CardioRespiratoryScene({model:m,uid}:{model:MathModel;uid:string}){
 const heart=m.type==="heart",r=respiratoryCycle(m.c,m.b,m.a),detail=m.bioStyle!=="realistic"
 const paint=(n:string)=>"url(#"+uid+"-cr-"+n+")"
 const defs=<defs>{[["muscle","#f4ac92","#a64148","#651a31"],["red","#ed9691","#bf3043","#76152f"],["blue","#9ec9ed","#326cae","#173d77"],["lung","#ffc4bd","#c05c77","#7e3153"],["airway","#fff5df","#e1bda1","#a17c6b"],["alveolus","#ffcfb8","#d0808e","#8e4168"]].map(([n,a,b,c])=><radialGradient key={n} id={uid+"-cr-"+n} cx="30%" cy="22%" r="85%"><stop stopColor={a}/><stop offset="55%" stopColor={b}/><stop offset="100%" stopColor={c}/></radialGradient>)}</defs>
 const box=(x:number,y:number,w:number,height:number)=><rect {...{x,y,width:w,height}} rx="8" fill="#fff" stroke="#d4e3dd"/>
 const title=(s:string)=>label(s,280,25,18,"#17342f",530,700)
 const footer=(s:string)=>label(s,280,338,10,"#64748b",530)
 const flow=(points:number[][],color:string,active:boolean,progress:number,key:string)=>{
 const len=points.length-1,d=points.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(" "),last=points[len],prev=points[len-1],ang=Math.atan2(last[1]-prev[1],last[0]-prev[0])
 return <g key={key} opacity={active?1:.28}><path d={d} stroke={color} strokeWidth="3.1" strokeDasharray="5 3" fill="none" strokeLinejoin="round"/><path d={`M${last[0]} ${last[1]} l${-9*Math.cos(ang-.45)} ${-9*Math.sin(ang-.45)} M${last[0]} ${last[1]} l${-9*Math.cos(ang+.45)} ${-9*Math.sin(ang+.45)}`} stroke={color} strokeWidth="2" fill="none"/>{active&&[0,.34,.67].map((o,i)=>{const v=((progress+o)%1)*len,j=Math.min(len-1,Math.floor(v)),t=v-j;return <circle key={i} cx={mix(points[j][0],points[j+1][0],t)} cy={mix(points[j][1],points[j+1][1],t)} r="4.1" fill={color} stroke="#fff" strokeWidth="1"/>})}</g>
 }
 const lungs=()=>{
 const volume=r.volume,scale=1+.15*volume,branch=(x:number,y:number,dx:number,dy:number,depth:number,key:string):React.ReactNode=>{const ex=x+dx,ey=y+dy;return <g key={key}><path d={`M${x} ${y} Q${x+dx*.75} ${y+dy*.3} ${ex} ${ey}`} stroke={depth>1?"#f1bd91":"#ffe2ad"} strokeWidth={depth*1.8+1} fill="none" strokeLinecap="round"/>{depth>0&&[-1,1].map(k=>branch(ex,ey,dx*.57+k*dy*.27,dy*.57-k*dx*.27,depth-1,key+k))}</g>}
 const airway=r.direction===1?[[185,66],[185,115],[147,152],[110,191]]:[[110,191],[147,152],[185,115],[185,66]]
 return <g>{title("Pulmones · ventilación e intercambio gaseoso")}
 <path d="M185 73 V119 M185 119 Q166 130 147 150 M185 119 Q204 130 223 150" stroke="#a37a70" strokeWidth="15" fill="none" strokeLinecap="round"/><path d="M185 73 V119" stroke={paint("airway")} strokeWidth="11"/>
 {Array.from({length:9},(_,i)=><path key={i} d={`M179 ${75+i*5} h12`} stroke="#a97c6c" strokeWidth="1.3"/>)}
 {[-1,1].map(k=><g key={k} transform={`translate(${185+k*(69+volume*4)} 187) scale(${scale})`}>
 <path d={k<0?"M47 -44 C35 -100 0 -97 -34 -61 C-69 -20 -75 48 -55 88 Q-4 106 48 87 L52 30 Q24 10 47 -44Z":"M-47 -44 C-35 -100 0 -97 34 -61 C69 -20 75 48 55 88 Q4 106 -48 87 L-47 28 Q-20 12 -47 -44Z"} fill={paint("lung")} stroke="#94586a" strokeWidth="2.2"/>
 {detail&&Array.from({length:75},(_,i)=>{const t=i*2.39996,v=Math.sqrt((i+.5)/75);return <circle key={i} cx={42*v*Math.cos(t)+k*5} cy={65*v*Math.sin(t)+5} r={1.5+i%4} fill="#a75970" opacity=".15"/>})}
 <path d="M-49 21 Q0 0 49 -12" stroke="#80334e" strokeWidth="2.8" fill="none"/>{k<0&&<path d="M-47 -15 Q-9 -34 37 -25" stroke="#a86071" strokeWidth="2" fill="none"/>}
 {branch(-k*40,-34,k*41,20,4,"u")}{branch(-k*29,-18,k*23,53,4,"l")}{detail&&<g opacity=".65"><path d={`M${-k*42} -22 Q0 0 ${k*44} 67 M${-k*36} -30 Q0 -27 ${k*29} -57`} stroke="#9a2949" strokeWidth="2.8" fill="none"/><path d={`M${-k*38} -26 Q4 8 ${k*39} 72 M${-k*32} -37 Q8 -36 ${k*21} -61`} stroke="#406caa" strokeWidth="2" fill="none"/></g>}
 </g>)}
 {flow(airway,r.direction===1?"#337fa5":"#9c6c8c",r.direction!==0,r.p*2,"air-l")}
 {flow(airway.map(([x,y])=>[370-x,y]),r.direction===1?"#337fa5":"#9c6c8c",r.direction!==0,r.p*2+.2,"air-r")}
 <path d={`M28 303 Q185 ${259+volume*43} 342 303`} stroke="#993d48" strokeWidth="9" fill="none" strokeLinecap="round"/>
 {label(r.direction===1?"Diafragma desciende":r.direction===-1?"Diafragma asciende":"Diafragma · transición",185,320,10,ink,320)}
 {box(357,79,188,215)}{label("Alvéolo y capilar",451,95,12,"#285f51",180,700)}
 <g transform={`translate(449 169) scale(${1+volume*.06})`}>
 <path d="M-63 -51 Q-36 -44 -23 -25" stroke={paint("airway")} strokeWidth="13" fill="none" strokeLinecap="round"/>
 <path d="M-30 -28 C-54 -44 -63 -12 -47 0 C-69 19 -46 43 -25 33 C-17 58 14 49 20 30 C46 44 62 14 43 -1 C65 -20 38 -47 20 -35 Q-1 -60 -30 -28Z" fill={paint("alveolus")} stroke="#b97989" strokeWidth="2"/>
 <path d="M-46 -12 Q-22 -11 -25 32 M-25 0 Q4 11 20 -35 M20 30 Q20 2 43 -1" stroke="#be8a93" strokeWidth="1.4" fill="none"/>
 <path d="M-69 38 Q-40 62 0 51" stroke={blue} strokeWidth="10" fill="none" strokeLinecap="round"/><path d="M0 51 Q45 58 69 24" stroke={red} strokeWidth="10" fill="none" strokeLinecap="round"/>
 {[-1,1].map(k=><g key={k}>{flow(k===1?[[19,11],[19,29],[26,46]]:[[-26,46],[-24,29],[-24,9]],k===1?"#0069bb":"#a01985",true,r.p*2,"gas"+k)}{label(k===1?"O₂":"CO₂",k*31,-3,11,k===1?"#28769a":"#8a5781",46,700)}</g>)}
 </g>
 {label("O₂ → sangre",451,244,12,"#005aa8",181,700)}{label("CO₂ → alvéolo",451,259,12,"#92147e",181,700)}
 {label(r.stage,451,280,12,"#285f51",181,700)}
 {label("Ventilación: "+fmt(r.minute)+" L/min",451,310,11,ink,188,700)}{label("ΔV: "+fmt(r.displaced)+" mL",451,323,10,ink,188)}
 {footer("Volumen relativo y difusión cualitativa · no estima saturación ni capacidad pulmonar")}</g>}
 return <g data-biology-atlas={m.type} data-cardiorespiratory={m.type}>{defs}{heart?<CardiacAtlas m={m} uid={uid}/>:lungs()}</g>
}
