import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"
import { cardiacCycle,respiratoryCycle } from "./cardiorespiratory"
const label=(text:string,x:number,y:number,size=11,color="#334155",available=150,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const fmt=(v:number)=>Number(v.toFixed(2)).toString()
const red="#ba263b",blue="#235aa2",ink="#334155"
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export function CardioRespiratoryScene({model:m,uid}:{model:MathModel;uid:string}){
 const heart=m.type==="heart",h=cardiacCycle(m.c,m.a,m.b),r=respiratoryCycle(m.c,m.b,m.a),detail=m.bioStyle!=="realistic"
 const paint=(n:string)=>"url(#"+uid+"-cr-"+n+")"
 const defs=<defs>{[["muscle","#f4ac92","#a64148","#651a31"],["red","#ed9691","#bf3043","#76152f"],["blue","#9ec9ed","#326cae","#173d77"],["lung","#ffc4bd","#c05c77","#7e3153"],["airway","#fff5df","#e1bda1","#a17c6b"],["alveolus","#ffcfb8","#d0808e","#8e4168"]].map(([n,a,b,c])=><radialGradient key={n} id={uid+"-cr-"+n} cx="30%" cy="22%" r="85%"><stop stopColor={a}/><stop offset="55%" stopColor={b}/><stop offset="100%" stopColor={c}/></radialGradient>)}</defs>
 const box=(x:number,y:number,w:number,height:number)=><rect {...{x,y,width:w,height}} rx="8" fill="#fff" stroke="#d4e3dd"/>
 const title=(s:string)=>label(s,280,25,18,"#17342f",530,700)
 const footer=(s:string)=>label(s,280,338,10,"#64748b",530)
 const flow=(points:number[][],color:string,active:boolean,progress:number,key:string)=>{
 const len=points.length-1,d=points.map(([x,y],i)=>(i?"L":"M")+x+" "+y).join(" "),last=points[len],prev=points[len-1],ang=Math.atan2(last[1]-prev[1],last[0]-prev[0])
 return <g key={key} opacity={active?1:.28}><path d={d} stroke={color} strokeWidth="3.1" strokeDasharray="5 3" fill="none" strokeLinejoin="round"/><path d={`M${last[0]} ${last[1]} l${-9*Math.cos(ang-.45)} ${-9*Math.sin(ang-.45)} M${last[0]} ${last[1]} l${-9*Math.cos(ang+.45)} ${-9*Math.sin(ang+.45)}`} stroke={color} strokeWidth="2" fill="none"/>{active&&[0,.34,.67].map((o,i)=>{const v=((progress+o)%1)*len,j=Math.min(len-1,Math.floor(v)),t=v-j;return <circle key={i} cx={mix(points[j][0],points[j+1][0],t)} cy={mix(points[j][1],points[j+1][1],t)} r="4.1" fill={color} stroke="#fff" strokeWidth="1"/>})}</g>
 }
 const valve=(x:number,y:number,open:boolean,key:string)=><g key={key} data-valve={key} data-open={String(open)}><path d={open?`M${x-13} ${y-6} q3 11 5 19 M${x+13} ${y-6} q-3 11 -5 19`:`M${x-14} ${y-5} Q${x-5} ${y+7} ${x} ${y+2} Q${x+5} ${y+7} ${x+14} ${y-5}`} stroke="#fff6d7" strokeWidth="5" fill="none" strokeLinecap="round"/></g>
 const cardiac=()=>{
 const k=1-.23*h.contraction,ap=h.p>=.35&&h.p<.45?1-.09*Math.sin((h.p-.35)/.1*Math.PI):1
 return <g>{title("Corazón · ciclo cardíaco y circulación")}
 <g data-heart-beat={h.contraction.toFixed(3)} transform={`translate(200 182) scale(${1-.035*h.contraction} ${1-.065*h.contraction})`}>
 <path d="M35 -64 V-105 Q35 -128 9 -128 Q-15 -128 -15 -105 M30 -119 L51 -133 M9 -127 L11 -143 M-9 -123 L-21 -139" stroke={paint("red")} strokeWidth="17" fill="none" strokeLinecap="round"/>
 <path d="M-72 -24 V-103 M-70 8 L-88 80" stroke={paint("blue")} strokeWidth="18" fill="none" strokeLinecap="round"/>
 <path d="M-20 20 Q-8 -58 -27 -85 Q-43 -102 -90 -90 M-28 -85 Q10 -95 54 -83" stroke={paint("blue")} strokeWidth="14" fill="none" strokeLinecap="round"/>
 <path d="M75 -57 L108 -72 M79 -35 L111 -35" stroke={paint("red")} strokeWidth="11" strokeLinecap="round"/>
 <path d="M-7 -60 C-28 -101 -89 -82 -104 -35 C-127 31 -52 102 31 124 C74 94 117 28 112 -28 C109 -76 60 -91 19 -70Z" fill={paint("muscle")} stroke="#803747" strokeWidth="2.5"/>
 {detail&&Array.from({length:16},(_,i)=><path key={i} d={`M${-94+i*12} -22 Q${-83+i*10} 55 ${22+i*1.4} 115`} stroke="#f1ac99" opacity=".30" strokeWidth="1.4" fill="none"/>)}
 <g transform={`translate(-62 -31) scale(${ap})`}><path d="M-21 -25 C-43 -14 -34 22 -3 30 Q24 24 27 -3 Q23 -30 -21 -25Z" fill={paint("blue")} stroke="#e6ad9c" strokeWidth="2.5"/>{label("AD",0,3,11,"#fff",35,700)}</g>
 <g transform={`translate(58 -36) scale(${ap})`}><path d="M-31 -15 Q-6 -42 26 -25 Q43 -10 32 11 Q15 30 -15 20 Q-39 12 -31 -15Z" fill={paint("red")} stroke="#f1bca3" strokeWidth="2.5"/>{label("AI",0,2,11,"#fff",35,700)}</g>
 <g transform={`translate(-39 37) scale(${k})`}><path d="M-39 -20 C-31 23 8 48 57 63 Q21 28 19 -25 Q-9 -42 -39 -20Z" fill={paint("blue")} stroke="#eeb29e" strokeWidth="4"/>{label("VD",0,10,11,"#fff",35,700)}</g>
 <g transform={`translate(53 37) scale(${k})`}><path d="M-25 -28 Q3 -46 27 -25 C44 6 15 51 -18 67 Q-31 39 -25 -28Z" fill={paint("red")} stroke="#d48373" strokeWidth="12"/>{label("VI",0,10,11,"#fff",35,700)}</g>
 <path d="M-5 -28 Q-3 45 31 112" stroke="#e29c82" strokeWidth="13" fill="none" strokeLinecap="round"/>
 {detail&&<g data-heart-internal="chordae"><g stroke="#f7d5b8" fill="none" strokeWidth="1.5" strokeLinecap="round">{[-1,1].map(k=> <g key={k}>{[0,1,2,3].map(i=><path key={i} d={k<0?`M${-70+i*7} 12 Q-55 30 -43 53`:`M${40+i*7} 0 Q54 28 57 53`}/>)}</g>)}</g><path d="M-52 63 Q-55 43 -43 44 Q-33 46 -28 69 M44 67 Q45 42 56 43 Q66 49 65 66" fill="#d48b78" stroke="#f3bf9e" strokeWidth="1.7"/>{[0,1,2,3,4].map(i=><g key={i} opacity=".8"><path d={`M${-67+i*6} ${36+i*5} q12 6 18 15`} stroke="#91b4d7" strokeWidth="2.2" fill="none"/><path d={`M${76-i*4} ${24+i*9} q-11 12 -17 14`} stroke="#ed8d86" strokeWidth="2.3" fill="none"/></g>)}</g>}
 {valve(-58,5,h.avOpen,"tricuspide")}{valve(53,-8,h.avOpen,"mitral")}{valve(-22,-24,h.semilunarOpen,"pulmonar")}{valve(22,-45,h.semilunarOpen,"aortica")}
 {flow([[-72,-93],[-65,-38],[-58,-9],[-48,32]],"#dceeff",h.avOpen,h.p*3,"fill-r")}
 {flow([[103,-66],[65,-37],[54,-12],[53,34]],"#fff1d6",h.avOpen,h.p*3,"fill-l")}
 {flow([[-40,46],[-22,14],[-22,-25],[-30,-84],[-83,-90]],"#dceeff",h.semilunarOpen,h.p*4,"out-r")}
 {flow([[53,47],[27,1],[22,-45],[35,-89],[35,-120]],"#fff1d6",h.semilunarOpen,h.p*4,"out-l")}
 </g>
 {label("Vena cava",91,70,10,"#173d77",100,700)}{label("Aorta",272,62,10,"#76152f",83,700)}{label("Arteria pulmonar",92,103,9,"#173d77",110,700)}{label("Venas pulmonares",304,107,9,"#76152f",102,700)}
 {box(353,79,193,78)}{label(h.stage,449,95,12,"#285f51",184,700)}{label("AV: "+(h.avOpen?"abiertas":"cerradas"),449,115,11,ink,184)}{label("Semilunares: "+(h.semilunarOpen?"abiertas":"cerradas"),449,135,11,ink,184)}
 {box(353,166,193,126)}{label("Circuitos sanguíneos",449,181,11,"#285f51",185,700)}
 <rect x="411" y="191" width="76" height="22" rx="6" fill="#eef5fa" stroke="#91afc9"/>{label("Pulmones",449,205,10)}
 <rect x="411" y="259" width="76" height="22" rx="6" fill="#f9efed" stroke="#d5a19e"/>{label("Tejidos",449,273,10)}
 <circle cx="419" cy="236" r="11" fill={blue}/><circle cx="479" cy="236" r="11" fill={red}/>{label("D",419,240,9,"#fff",20,700)}{label("I",479,240,9,"#fff",20,700)}
 {flow([[411,229],[386,229],[386,202],[408,202]],blue,true,h.p,"to-lung")}
 {flow([[489,202],[513,202],[513,229],[490,229]],red,true,h.p,"from-lung")}
 {flow([[489,244],[516,244],[516,270],[490,270]],red,true,h.p,"to-body")}
 {flow([[408,270],[383,270],[383,244],[408,244]],blue,true,h.p,"from-body")}
 {label("Gasto: "+fmt(h.output)+" L/min · ciclo: "+fmt(h.seconds)+" s",449,313,11,ink,200,700)}
 {footer("Corte didáctico · flechas de flujo, no presión medida ni tiempos clínicos")}
 </g>}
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
 return <g data-biology-atlas={m.type} data-cardiorespiratory={m.type}>{defs}{heart?cardiac():lungs()}</g>
}
