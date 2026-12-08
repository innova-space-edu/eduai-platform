import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"

export const neuronTypes=["Motora multipolar","Sensitiva pseudounipolar","Interneurona multipolar"]
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
// Explicit bounds avoid rounding a completed phase to 0.9999999999999998.
const phase=(p:number,start:number,end:number)=>p<=start?0:p>=end?1:(p-start)/(end-start)
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
const label=(text:string,x:number,y:number,size=11,color="#334155",available=150,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
// Conceptual normalized time; the example voltage curve is not a membrane differential equation.
export function neuralState(progress:number){
 const p=clamp(progress),t=phase(p,.12,.67),knots=[[0,-70],[.17,-70],[.25,-55],[.43,30],[.64,-70],[.81,-80],[1,-70]]
 let voltage=-70
 for(let i=1;i<knots.length;i++)if(t>=knots[i-1][0]&&t<=knots[i][0]){voltage=lerp(knots[i-1][1],knots[i][1],(t-knots[i-1][0])/(knots[i][0]-knots[i-1][0]));break}
 return {p,t,voltage,axon:phase(p,.10,.63),release:phase(p,.63,.80),binding:phase(p,.80,1),stage:p<.10?"Recepción de señal":p<.63?"Potencial de acción":p<.80?"Liberación de neurotransmisor":"Unión a receptores"}
}
export function NeuralSignalingScene({model:m,uid}:{model:MathModel;uid:string}){
 const s=neuralState(m.a),kind=m.c,myelin=m.b===1,close=m.d===1,detail=m.bioStyle!=="realistic"
 const paint=(n:string)=>"url(#"+uid+"-neural-"+n+")"
 const defs=<defs>{[["soma","#ffe0a1","#c48b4d","#86502c"],["nucleus","#edb6ed","#9b5db0","#592d83"],["sheath","#fff8d6","#d9bb77","#a38440"],["terminal","#ffc68d","#bd7655","#84402f"],["post","#e5f5f1","#9bc6bd","#568e85"],["ion","#fff7bb","#f0bd48","#b67b22"]].map(([n,a,b,c])=><radialGradient key={n} id={uid+"-neural-"+n} cx="28%" cy="20%" r="90%"><stop stopColor={a}/><stop offset="55%" stopColor={b}/><stop offset="100%" stopColor={c}/></radialGradient>)}</defs>
 const soma=(x:number,y:number,r:number)=><g transform={`translate(${x} ${y}) scale(${r/35})`}><path d="M-33 -7 Q-38 -27 -15 -27 Q-5 -43 13 -32 Q35 -36 33 -13 Q48 3 32 17 Q30 39 8 32 Q-10 44 -24 28 Q-42 21 -33 -7Z" fill={paint("soma")} stroke="#996b50" strokeWidth="2"/><circle cx="2" cy="-2" r="15" fill={paint("nucleus")} stroke="#875b7b"/><circle cx="-2" cy="-7" r="5" fill="#edd4e4"/>{detail&&Array.from({length:15},(_,i)=>{const a=i*2.39996;return <path key={i} d={`M${25*Math.cos(a)-2} ${25*Math.sin(a)} h4`} stroke="#9c735c" strokeWidth="1.4" opacity=".6"/>})}</g>
 const tree=(x:number,y:number,r:number,n:number,angle:number,span:number)=>Array.from({length:n},(_,i)=>{const t=angle+span*i/Math.max(1,n-1),ex=x+r*Math.cos(t),ey=y+r*Math.sin(t),mx=x+r*.57*Math.cos(t),my=y+r*.57*Math.sin(t);return <g key={i}><path d={`M${x} ${y} Q${mx} ${my} ${ex} ${ey}`} stroke={paint("soma")} strokeWidth="6" strokeLinecap="round" fill="none"/>{[-.46,.43].map(k=><path key={k} d={`M${mx} ${my} Q${mx+14*Math.cos(t+k/2)} ${my+14*Math.sin(t+k/2)} ${mx+31*Math.cos(t+k)} ${my+31*Math.sin(t+k)}`} stroke="#996234" strokeWidth="2.6" fill="none" strokeLinecap="round"/>)}</g>})
 const graph=()=>{
 const X=345,Y=252,W=177,H=52,points=Array.from({length:61},(_,i)=>{const v=neuralState(.12+.55*i/60).voltage;return (i?"L":"M")+(X+i/60*W)+" "+(Y+(35-v)/120*H)}).join(" ")
 return <g><rect x="318" y="226" width="230" height="100" rx="8" fill="#fff" stroke="#d4e3dd"/>{label("Potencial de acción · ejemplo",433,241,11,"#285f51",220,700)}<path d={`M${X} ${Y} V${Y+H} H${X+W}`} stroke="#94a3b8" fill="none"/>{[-70,-55,30].map(v=><g key={v}><path d={`M${X} ${Y+(35-v)/120*H} H${X+W}`} stroke="#d7e0df" strokeDasharray="2 3"/>{label(String(v),331,Y+(35-v)/120*H+3,8,"#64748b",24)}</g>)}<path d={points} fill="none" stroke="#127a69" strokeWidth="3"/><circle cx={X+s.t*W} cy={Y+(35-s.voltage)/120*H} r="3.5" fill="#d28c27" stroke="#fff"/>{label("mV · tiempo relativo",435,318,9,"#64748b",190)}</g>}
 const synapse=(x:number,y:number,scale:number)=><g transform={`translate(${x} ${y}) scale(${scale})`} data-synapse="chemical">
 <path d="M-88 -23 H-62 Q-42 -54 -6 -44 Q31 -44 34 -17 L34 9 Q25 36 -8 34 Q-44 36 -61 12 H-88Z" fill={paint("terminal")} stroke="#9b6657" strokeWidth="2"/>
 <path d="M62 -43 Q91 -41 96 -10 V17 Q93 47 61 44 L46 22 V-20Z" fill={paint("post")} stroke="#5d968b" strokeWidth="2"/>
 {Array.from({length:6},(_,i)=><g key={i}><circle cx={-31+(i%3)*18} cy={-17+Math.floor(i/3)*26} r="8" fill="#f8dfba" stroke="#a96f50"/>{[0,1,2].map(j=><circle key={j} cx={-31+(i%3)*18+3*Math.cos(j*2.4)} cy={-17+Math.floor(i/3)*26+3*Math.sin(j*2.4)} r="1.7" fill="#b56c90"/>)}</g>)}
 {[ -19,0,19 ].map((v,i)=><g key={i}><path d={`M45 ${v-5} h10 v10 h-10`} fill="#537f91" stroke="#345b70" strokeWidth="1"/>{s.binding>i*.27&&<circle cx="44" cy={v} r="3.8" fill="#a66697"/>}</g>)}
 {s.release>0&&Array.from({length:9},(_,i)=>{const t=clamp(s.release*1.2-i*.07);return <circle key={i} cx={lerp(23,45,t)} cy={-22+(i%5)*11} r="2.6" fill="#a21caf" opacity={s.binding>0&&i%2===0?1-s.binding*.75:1}/>})}
 {s.p>=.63&&s.p<.82&&[0,1,2].map(i=><g key={i}><circle cx={-15+i*13} cy={-43+20*s.release} r="3.4" fill="#4291bb"/>{label("Ca²⁺",-14+i*13,-48,6,"#2875a1",20)}</g>)}
 {label("Presináptica",-23,-59,10,"#885b48",100,700)}{label("Postsináptica",73,-59,10,"#417d71",98,700)}{label("Vesículas",-23,53,9,"#885b48",95)}{label("Receptores",73,53,9,"#417d71",90)}{label("Hendidura",40,70,9,"#64748b",112)}</g>
 return <g data-biology-atlas="neuron" data-neural-signaling={kind}>{defs}{label(neuronTypes[kind]+" · señal neuronal",280,25,18,"#17342f",530,700)}
 {close?<g>{synapse(233,171,1.65)}<rect x="407" y="91" width="141" height="131" rx="8" fill="#fff" stroke="#d4e3dd"/>{["1. Llega el potencial","2. Entra Ca²⁺","3. Exocitosis vesicular","4. Unión a receptores"].map((v,i)=><g key={v}><rect x="414" y={103+i*27} width="127" height="24" rx="4" fill={i===Math.min(3,Math.floor(s.p*4))?"#e2f2e8":"#f8fafc"}/>{label(v,477,119+i*27,10,"#334155",122)}</g>)}{label("Respuesta postsináptica dependiente del receptor",280,301,12,"#334155",530)}{label(s.stage,280,320,12,"#285f51",530,700)}</g>:<g>
 {kind===1?<g>{tree(50,159,28,5,2.3,1.65)}<path d="M50 159 H460 M173 159 Q173 114 173 111" stroke="#aa8060" strokeWidth="7" fill="none" strokeLinecap="round"/>{soma(173,109,24)}{label("Soma lateral",173,76,10,"#64748b",145)}</g>:<g>{tree(87,151,kind===2?47:59,kind===2?8:7,1.1,4.1)}{soma(87,151,kind===2?28:34)}<path d="M116 151 Q133 159 145 159 H460" stroke="#aa8060" strokeWidth="7" fill="none" strokeLinecap="round"/></g>}
 <path d={kind===1?"M50 157 H460":"M128 157 H460"} stroke="#f7d7b3" strokeWidth="2" fill="none"/>
 {myelin&&Array.from({length:kind===2?4:6},(_,i)=>{const x=kind===2?166+i*70:145+i*51;return <g key={i}><rect x={x} y="145" width={kind===2?54:43} height="28" rx="13" fill={paint("sheath")} stroke="#907041"/><path d={`M${x+6} 153 h${kind===2?40:29} M${x+6} 165 h${kind===2?40:29}`} stroke="#fffaf1" strokeWidth="2.2" strokeLinecap="round"/><ellipse cx={x+17} cy="149" rx="5" ry="2.1" fill="#b9a991"/></g>})}
 {[133,159,185].map(y=><g key={y}><path d={`M460 159 Q479 159 488 ${y}`} stroke="#ad8060" strokeWidth="4.5" fill="none" strokeLinecap="round"/><circle cx="488" cy={y} r="7.5" fill={paint("terminal")} stroke="#9c6b55"/></g>)}
 <path d="M510 116 Q501 159 510 201" stroke="#67988e" strokeWidth="8" fill="none" strokeLinecap="round"/>
 {s.p>=.10&&s.p<=.63&&<g>{myelin&&Array.from({length:kind===2?4:6},(_,i)=>{const x=kind===2?224+i*70:192+i*51;return <circle key={i} cx={x} cy="159" r="9" fill="#ffcf45" opacity={Math.max(0,1-Math.abs(x-lerp(kind===1?50:128,460,s.axon))/35)}/>})}<circle cx={lerp(kind===1?50:128,460,s.axon)} cy="159" r="12" fill="#f5cd69" opacity=".35"/><circle cx={lerp(kind===1?50:128,460,s.axon)} cy="159" r="7" fill={paint("ion")} stroke="#fff" strokeWidth="1.3"/></g>}
 {s.release>0&&[0,1,2].map(i=><circle key={i} cx={lerp(490,505,s.release)} cy={133+i*26} r="3.3" fill="#aa6a99"/>)}
 {kind!==1&&<g>{label("Dendritas",49,79,10,"#70431c",95,700)}<path d="M49 83 L62 110" stroke="#70431c" fill="none"/>{label("Núcleo",88,99,10,"#633188",80,700)}<path d="M88 103 L88 135" stroke="#633188" fill="none"/>{label("Cono axónico",134,118,9,"#70431c",95,700)}<path d="M134 122 L124 151" stroke="#70431c" fill="none"/></g>}{label("Axón",300,109,11,"#70431c",90,700)}<path d="M300 113 V155" stroke="#70431c" fill="none"/>{myelin&&<g>{label("Mielina",228,130,10,"#76591c",80,700)}{label("Nodo de Ranvier",373,130,10,"#76591c",130,700)}<path d="M228 133 L225 145 M373 133 L396 158" stroke="#76591c" fill="none"/></g>}{label("Terminales",480,105,10,"#70431c",105,700)}<path d="M480 109 L488 125" stroke="#70431c" fill="none"/>
 {label(kind===1?"Terminación sensitiva":"Dendritas y soma",88,221,11,"#475569",155)}{label(myelin?"Axón mielinizado · nodos de Ranvier":"Axón no mielinizado",302,193,11,"#64748b",270)}{label("Sinapsis",488,221,11,"#64748b",115)}
 <rect x="20" y="235" width="282" height="91" rx="8" fill="#fff" stroke="#d4e3dd"/>{label(s.stage,161,252,12,"#285f51",270,700)}
 {label(s.p<.63?"Na⁺: despolarización · K⁺: repolarización":"Ca²⁺: liberación de neurotransmisores",161,271,10,"#334155",270)}
 {label(myelin?"Conducción saltatoria (representación cualitativa)":"Conducción continua (representación cualitativa)",161,289,10,"#64748b",270)}
 {label("Avance "+Math.round(s.p*100)+" %",161,311,11,"#334155",270)}{graph()}</g>}
 {label("Modelo educativo · voltajes típicos ilustrativos; sin escala espacial ni temporal",280,338,10,"#64748b",530)}</g>
}
