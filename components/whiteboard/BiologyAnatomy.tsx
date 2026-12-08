import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"

export const anatomyKinds=new Set<string>(["heart","lung","neuron","digestion","skeleton","photosynthesis"])
const ink="#344b49"
const fmt=(v:number)=>Number(v.toPrecision(4)).toString()
const label=(text:string,x:number,y:number,size=12,color=ink,available=150,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const title=(s:string)=>label(s,280,25,18,"#17342f",530,700)
const footer=(s:string)=>label(s,280,338,11,"#475569",520)
const polar=(i:number,n:number,rx:number,ry:number)=>{const t=i*2.399963229728653,r=Math.sqrt((i+.5)/n);return [Math.cos(t)*rx*r,Math.sin(t)*ry*r]}
const palette=[["muscle","#ffd4bd","#c57770","#823d4b"],["artery","#ffe3ce","#dc6966","#8d293f"],["vein","#e5f3ff","#729dca","#335b83"],["lung","#ffefea","#d7a0a8","#994e67"],["airway","#fff3df","#d4aa95","#956b65"],["nerve","#fff5d8","#d8ad78","#946445"],["myelin","#fffef4","#ede3ca","#a89c82"],["bone","#fffdf4","#e8d9bc","#a28a6d"],["liver","#e4a58d","#9c524e","#673640"],["stomach","#ffe4c9","#d59b8c","#a05755"],["bowel","#ffe0ac","#d8a16f","#98654c"],["leaf","#f0f7bf","#73ad66","#326a48"]]

export function BiologyAnatomy({model:m,uid}:{model:MathModel;uid:string}){
 const {a,b,c}=m,detail=m.bioStyle!=="realistic"
 const paint=(name:string)=>"url(#"+uid+"-an-"+name+")"
 const defs=<defs>{palette.map(([n,l,mid,dark])=><radialGradient key={n} id={uid+"-an-"+n} cx="30%" cy="23%" r="85%"><stop offset="0%" stopColor={l}/><stop offset="56%" stopColor={mid}/><stop offset="100%" stopColor={dark}/></radialGradient>)}</defs>
 const card=(y:number,name:string,sub:string,color="#52786d")=><g><rect x="386" y={y} width="162" height="38" rx="7" fill="#fff" stroke="#d5e4df"/><circle cx="398" cy={y+12} r="3.5" fill={color}/>{label(name,468,y+14,11,ink,133,700)}{label(sub,467,y+28,10,ink,149)}</g>
 const heart=()=>{
 const beat=1-.07*Math.sin(c*2*Math.PI)**2
 const valve=(x:number,y:number)=><g><path d={`M${x-20} ${y-5} Q${x-8} ${y+15} ${x} ${y+6} Q${x+8} ${y+15} ${x+20} ${y-5}`} stroke="#ffe7c7" strokeWidth="4" fill="none" strokeLinecap="round"/><path d={`M${x-15} ${y+2} l8 22 M${x+15} ${y+2} l-8 22`} stroke="#f3ceb1" strokeWidth="1.2"/></g>
 const shape="M-5 -62 C-29 -105 -90 -86 -105 -38 C-132 36 -58 94 35 123 C73 97 119 35 117 -30 C115 -83 63 -97 20 -73Z"
 return <g>{title("Corazón · corte anatómico y circulación")}
 <g transform={`translate(207 187) scale(${beat})`}>
 <ellipse cx="5" cy="124" rx="99" ry="8" fill="#6b3035" opacity=".14"/>
 <path d="M39 -62 V-111 Q39 -133 13 -133 Q-8 -133 -8 -109 V-83 M37 -120 L61 -132 M18 -133 L21 -149 M2 -128 L-13 -145" stroke="#913c4b" strokeWidth="22" fill="none" strokeLinecap="round"/><path d="M39 -62 V-111 Q39 -133 13 -133 Q-8 -133 -8 -109" stroke={paint("artery")} strokeWidth="16" fill="none" strokeLinecap="round"/>
 <path d="M-71 -33 V-113 M-69 8 L-92 72" stroke="#416790" strokeWidth="22" fill="none" strokeLinecap="round"/><path d="M-71 -33 V-113 M-69 8 L-92 72" stroke={paint("vein")} strokeWidth="15" fill="none" strokeLinecap="round"/>
 <path d="M-15 17 Q-9 -61 -29 -91 Q-45 -115 -91 -99 M-26 -93 Q10 -106 52 -91" stroke="#6d91b5" strokeWidth="15" fill="none" strokeLinecap="round"/>
 <path d="M72 -66 L103 -83 M75 -43 L109 -49" stroke={paint("artery")} strokeWidth="12" fill="none" strokeLinecap="round"/>
 <path d={shape} fill={paint("muscle")} stroke="#803747" strokeWidth="3"/>
 {detail&&Array.from({length:13},(_,i)=><path key={i} d={`M${-92+i*14} -29 Q${-95+i*14} 47 ${23+i*2} 112`} stroke="#f3b1a0" strokeWidth="1.2" fill="none" opacity=".32"/>)}
 <path d="M-82 -58 C-106 -45 -91 -8 -60 4 Q-34 -8 -35 -31 Q-36 -62 -82 -58Z" fill={paint("vein")} stroke="#e4a598" strokeWidth="3"/>
 <path d="M-77 15 C-66 56 -28 80 24 97 Q-20 58 -14 1 Q-48 -10 -77 15Z" fill={paint("vein")} stroke="#e9ad99" strokeWidth="4"/>
 <path d="M23 -59 C45 -90 91 -71 94 -39 Q91 -12 55 -13 Q22 -17 23 -59Z" fill={paint("artery")} stroke="#efba9e" strokeWidth="4"/>
 <path d="M29 4 C51 -20 88 -5 86 26 C82 59 62 90 35 101 C25 80 8 37 29 4Z" fill="#a44750" stroke="#efb39e" strokeWidth="8"/><path d="M34 14 Q57 0 70 18 Q72 53 39 82 Q23 45 34 14Z" fill={paint("artery")}/>
 <path d="M-7 -32 Q-3 44 32 106" stroke="#edab99" strokeWidth="11" fill="none" strokeLinecap="round"/>{valve(-58,6)}{valve(54,-5)}
 {label("AD",-65,-26,13,"#fff",38,700)}{label("VD",-43,43,13,"#fff",38,700)}{label("AI",59,-39,13,"#fff",38,700)}{label("VI",51,41,13,"#fff",38,700)}
 {[-1,1].map(k=><g key={k}><path d={k<0?"M-64 -14 Q-48 7 -40 35 l-7 -9 m7 9 2 -11":"M57 -26 Q48 -1 51 28 l-5 -8 m5 8 6 -9"} stroke="#fff3df" strokeWidth="2" fill="none" strokeDasharray="4 3"/><circle cx={k<0?-61+21*c:57-6*c} cy={-15+c*49} r="4" fill="#fff3df"/></g>)}
 </g>{card(86,"Aurícula / ventrículo D","Retorno y salida pulmonar","#4875a7")}{card(132,"Aurícula / ventrículo I","Retorno y salida sistémica","#b84a56")}{card(178,"Tabique y válvulas","Separación y paso dirigido","#b78d63")}{card(224,"Gasto cardíaco",fmt(a*b/1000)+" L/min","#287865")}{label(a+" lat/min · "+b+" mL",467,282,12,ink,150)}
 {footer("Corte educativo frontal · válvulas y movimiento simplificados; colores convencionales")}</g>}
 const lung=()=>{
 const phase=(1-Math.cos(c*2*Math.PI))/2,scale=1+phase*.075
 const branch=(x:number,y:number,dx:number,dy:number,depth:number,key:string):React.ReactNode=>{const ex=x+dx,ey=y+dy;return <g key={key}><path d={`M${x} ${y} Q${x+dx*.75} ${y+dy*.35} ${ex} ${ey}`} stroke={depth>1?"#f5c2b5":"#f6dfc6"} strokeWidth={depth*1.65+1} strokeLinecap="round" fill="none"/>{depth>0&&[-1,1].map(k=>branch(ex,ey,dx*.59+k*dy*.31,dy*.59-k*dx*.31,depth-1,key+k))}</g>}
 return <g>{title("Pulmones · ventilación y alvéolos")}
 <path d="M207 76 V119 M207 119 Q190 128 163 149 M207 119 Q224 128 251 149" stroke="#9d7068" strokeWidth="16" fill="none" strokeLinecap="round"/><path d="M207 76 V119" stroke="#efd5b7" strokeWidth="11"/>{Array.from({length:8},(_,i)=><path key={i} d={`M200 ${77+i*5} h14`} stroke="#a67e6c" strokeWidth="1.4"/>)}
 {[-1,1].map(k=><g key={k} transform={`translate(${207+k*78} 188) scale(${scale})`}>
 <path d={k<0?"M52 -45 C39 -101 2 -100 -35 -65 C-76 -17 -79 56 -57 93 Q-3 116 52 90 L57 36 Q29 13 52 -45Z":"M-52 -45 C-39 -101 -2 -100 35 -65 C76 -17 79 56 57 93 Q3 116 -52 90 L-51 32 Q-24 12 -52 -45Z"} fill={paint("lung")} stroke="#8b4c61" strokeWidth="2.2"/>
 {detail&&Array.from({length:65},(_,i)=>{const [x,y]=polar(i,65,42,67);return <circle key={i} cx={x+k*6} cy={y+8} r={2+i%4} fill="#a45068" opacity=".12"/>})}
 <path d="M-55 24 Q-5 -2 56 -12" stroke="#a35b70" strokeWidth="2" fill="none"/>{k<0&&<path d="M-55 -12 Q-12 -35 42 -27" stroke="#a35b70" strokeWidth="2" fill="none"/>}
 {branch(-k*43,-38,k*42,21,3,"upper")}{branch(-k*30,-25,k*27,58,3,"lower")}
 </g>)}
 <path d={`M45 305 Q207 ${263+phase*37} 369 305`} stroke="#9e6468" strokeWidth="7" fill="none" strokeLinecap="round"/>
 <g transform="translate(459 181)"><circle r="67" fill="#fff" stroke="#b4cfc4" strokeWidth="2"/><path d="M-43 -41 Q-12 -17 -5 -4" stroke={paint("airway")} strokeWidth="12" fill="none" strokeLinecap="round"/>{Array.from({length:12},(_,i)=>{const [x,y]=polar(i,12,40,39);return <circle key={i} cx={x} cy={y+9} r="13" fill={paint("lung")} stroke="#b47083" strokeWidth="1.2"/>})}<path d="M-47 18 Q-10 59 44 32 M-40 -4 Q-8 25 47 7" stroke="#5889b4" strokeWidth="3" fill="none"/><path d="M-42 35 Q-6 65 46 30" stroke="#b64c56" strokeWidth="3" fill="none"/></g>
 {label("Alvéolos · ampliación",459,259,12,ink,143,700)}{label("Intercambio gaseoso",459,275,10,ink,143)}{label(fmt(a*phase)+" mL · "+fmt(a*b/1000)+" L/min",207,322,12,ink,320)}
 {footer("Esquema anatómico · expansión relativa; alvéolos no a escala")}</g>}
 const neuron=()=>{
 const branch=(t:number,i:number)=>{const x=118+42*Math.cos(t),y=183+42*Math.sin(t),ex=118+83*Math.cos(t),ey=183+83*Math.sin(t);return <g key={i}><path d={`M${x} ${y} Q${118+60*Math.cos(t+.15)} ${183+60*Math.sin(t+.15)} ${ex} ${ey}`} stroke={paint("nerve")} strokeWidth="7" strokeLinecap="round" fill="none"/>{[-.35,.35].map(j=><path key={j} d={`M${118+65*Math.cos(t)} ${183+65*Math.sin(t)} Q${118+77*Math.cos(t+j/2)} ${183+77*Math.sin(t+j/2)} ${118+95*Math.cos(t+j)} ${183+95*Math.sin(t+j)}`} stroke="#a57b53" strokeWidth="2.7" strokeLinecap="round" fill="none"/>)}</g>}
 return <g>{title("Neurona · propagación del impulso")}
 {Array.from({length:8},(_,i)=>branch(.55+i*5.1/7,i))}
 <path d="M76 179 Q64 151 93 150 Q98 129 122 142 Q147 131 157 157 Q184 156 174 183 Q182 205 155 215 Q140 239 118 226 Q93 240 85 212 Q63 210 76 179Z" fill={paint("nerve")} stroke="#a27852" strokeWidth="2.5"/>
 <circle cx="119" cy="183" r="21" fill="#b7869d" stroke="#875d7f"/><circle cx="113" cy="177" r="8" fill="#e8c3d1"/>{detail&&Array.from({length:22},(_,i)=>{const [x,y]=polar(i,22,34,34);return <path key={i} d={`M${118+x-3} ${183+y} h6`} stroke="#9a775f" strokeWidth="1.2" opacity=".5"/>})}
 <path d="M171 183 Q185 177 193 183 H463" stroke="#9c7556" strokeWidth="8" fill="none" strokeLinecap="round"/><path d="M174 181 H463" stroke="#f6d4ac" strokeWidth="3" fill="none"/>
 {b===1&&Array.from({length:6},(_,i)=><g key={i}><rect x={189+i*45} y="168" width="37" height="30" rx="14" fill={paint("myelin")} stroke="#a89c82" strokeWidth="1.4"/><path d={`M${194+i*45} 177 H${221+i*45} M${194+i*45} 189 H${221+i*45}`} stroke="#fffaf0" strokeWidth="2" strokeLinecap="round"/><ellipse cx={208+i*45} cy="172" rx="6" ry="2.5" fill="#c2b69f"/></g>)}
 {[138,183,228].map(y=><g key={y}><path d={`M460 183 Q480 183 505 ${y}`} stroke="#b48a62" strokeWidth="5" fill="none" strokeLinecap="round"/><circle cx="505" cy={y} r="8" fill={paint("nerve")} stroke="#a57b53"/>{detail&&[0,1,2].map(j=><circle key={j} cx={517+j*5} cy={y-4+j*4} r="2" fill="#be8260"/>)}</g>)}
 <circle cx={174+a*286} cy="183" r="8" fill="#d98b2b" stroke="#fff" strokeWidth="2"/>{label("Dendritas",95,82,12,ink,130,700)}{label("Soma",118,265,12)}{label("Axón",321,140,12,ink,160,700)}{label(b===1?"Mielina · nodos de Ranvier":"Axón sin mielina",323,226,12,ink,245)}{label("Terminal sináptico",466,264,11,ink,155)}
 {footer("Ilustración conceptual · el impulso no representa velocidad ni potencial medido")}</g>}
 const digestion=()=>{
 const names=["Boca","Esófago","Estómago","Intestino delgado","Intestino grueso / salida"],desc=["Masticación y saliva","Transporte peristáltico","Mezcla y digestión","Digestión y absorción","Absorción de agua"]
 const progress=Math.min(4,a+m.b),phase=progress-Math.floor(progress),routes=[[[221,90],[221,112],[221,136]],[[221,136],[221,163],[249,179],[270,184]],[[270,184],[281,200],[271,219],[211,228],[201,239],[270,247],[204,260],[280,273],[238,283]],[[238,283],[190,290],[183,258],[183,231],[207,214],[291,214],[307,232],[307,288],[292,302],[251,302],[235,312]]],route=routes[Math.min(3,Math.floor(progress))],segment=(progress===4?1:phase)*(route.length-1),index=Math.min(route.length-2,Math.floor(segment)),fraction=segment-index,px=route[index][0]+(route[index+1][0]-route[index][0])*fraction,py=route[index][1]+(route[index+1][1]-route[index][1])*fraction
 return <g>{title("Sistema digestivo · "+names[a])}
 <path d="M193 68 Q222 57 245 72 Q257 96 234 111 L234 125 H207 V109 Q188 105 193 68Z" fill="#f7e3ce" stroke="#bda18d" strokeWidth="2"/><path d="M199 89 Q223 105 240 89" stroke="#b66c6a" strokeWidth="7" strokeLinecap="round" fill="none"/>
 <path d="M221 109 V163 Q221 179 250 179" fill="none" stroke={paint("stomach")} strokeWidth="13" strokeLinecap="round"/>
 <path d="M179 153 Q239 129 292 154 Q298 175 260 187 L181 185 Q161 174 179 153Z" fill={paint("liver")} stroke="#80474a" strokeWidth="2"/>
 <path d="M252 163 Q269 154 293 171 C334 211 283 234 256 219 Q227 211 247 187Z" fill={paint("stomach")} stroke="#a86460" strokeWidth="2.5"/>{detail&&[0,1,2,3].map(i=><path key={i} d={`M${257+i*6} 176 Q${275+i*8} 187 ${259+i*5} 210`} stroke="#f2c5ac" strokeWidth="2" fill="none"/>)}
 <path d="M271 219 Q253 236 223 226 Q199 220 189 237" stroke="#d4a06e" strokeWidth="10" fill="none" strokeLinecap="round"/>
 <path d="M183 291 V231 Q183 214 200 214 H291 Q307 214 307 232 V288 Q307 302 292 302 H251 Q235 302 235 317" stroke="#815033" strokeWidth="21" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="M183 291 V231 Q183 214 200 214 H291 Q307 214 307 232 V288 Q307 302 292 302 H251 Q235 302 235 317" stroke={paint("bowel")} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
 {detail&&Array.from({length:7},(_,i)=><path key={i} d={`M177 ${235+i*8} h12 M301 ${235+i*8} h12`} stroke="#a27350" strokeWidth="1.5"/>)}
 <path d="M199 238 C219 219 289 232 284 248 S203 242 204 260 S286 252 286 273 S200 264 204 282 S252 290 264 286" stroke="#914c4c" strokeWidth="13" fill="none" strokeLinecap="round"/><path d="M199 238 C219 219 289 232 284 248 S203 242 204 260 S286 252 286 273 S200 264 204 282 S252 290 264 286" stroke={paint("stomach")} strokeWidth="7" fill="none" strokeLinecap="round"/>
 <g data-digestive-detail="true"><path d="M235 179 Q247 176 245 192 Q236 205 233 193Z" fill="#4f9e43" stroke="#245e30" strokeWidth="2"/><path d="M240 192 Q241 209 267 218" stroke="#528e38" strokeWidth="3" fill="none"/><path d="M215 212 Q233 202 253 208 Q277 201 289 212 Q278 221 251 220 Q230 224 215 218Z" fill="#e8a748" stroke="#a56727" strokeWidth="1.8"/><path d="M218 216 Q247 210 280 214" stroke="#fff1b3" strokeWidth="2" fill="none"/><ellipse cx="209" cy="84" rx="7" ry="5" fill="#e89a87" stroke="#a64b4b"/><ellipse cx="238" cy="84" rx="7" ry="5" fill="#e89a87" stroke="#a64b4b"/>{[["Boca",136,82,198,90],["Esófago",138,123,212,128],["Hígado",130,163,180,167],["Vesícula",130,197,232,187],["Páncreas",132,219,215,216],["Estómago",320,181,289,181],["Colon",132,254,182,254],["Intestino delgado",118,281,207,278],["Recto",294,318,242,314]].map(([name,x,y,tx,ty])=><g key={String(name)}><path d={`M${x} ${Number(y)+3} L${tx} ${ty}`} stroke="#6b4e42" strokeWidth="1" fill="none"/>{label(String(name),Number(x),Number(y),10,"#573b32",104,700)}</g>)}</g>
 <circle cx={px} cy={py} r={7+phase*1.5} fill="#087f54" stroke="#fff" strokeWidth="2.3"/>
 {names.map((name,i)=><g key={name}><rect x="365" y={78+i*46} width="180" height="40" rx="7" fill={a===i?"#e0f3df":"#fff"} stroke={a===i?"#4f9468":"#d5e4df"}/>{label(name,455,93+i*46,11,ink,170,700)}{label(desc[i],455,108+i*46,10,ink,170)}</g>)}
 {footer("Recorrido didáctico del alimento · órganos y tiempos no a escala")}</g>}
 const skeleton=()=>{
 const names=["Cráneo","Columna vertebral","Caja torácica","Extremidades superiores","Extremidades inferiores"],edge=(i:number)=>a===i?"#c18b38":"#a58d70",bone=(i:number)=>a===i?"#f5d28b":paint("bone")
 const long=(x1:number,y1:number,x2:number,y2:number,w:number,i:number)=><g><path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={edge(i)} strokeWidth={w+3} strokeLinecap="round"/><path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={bone(i)} strokeWidth={w} strokeLinecap="round"/><circle cx={x1} cy={y1} r={w*.65} fill={bone(i)} stroke={edge(i)}/><circle cx={x2} cy={y2} r={w*.58} fill={bone(i)} stroke={edge(i)}/></g>
 return <g>{title("Esqueleto humano · "+names[a])}
 <g transform="translate(215 0)">
 <path d="M-24 87 C-29 55 -13 50 0 50 C13 50 29 55 24 87 L18 99 L12 108 H-12 L-18 99Z" fill={bone(0)} stroke={edge(0)} strokeWidth="1.8"/><ellipse cx="-10" cy="79" rx="7" ry="6" fill="#766651"/><ellipse cx="10" cy="79" rx="7" ry="6" fill="#766651"/><path d="M0 83 l-4 9 h8Z" fill="#766651"/><path d="M-13 99 Q0 106 13 99 M-8 99 v6 M0 100 v6 M8 99 v6" stroke="#927c61" fill="none" strokeWidth="1.1"/>
 {Array.from({length:17},(_,i)=><rect key={i} x={-5-(i>10?1:0)} y={111+i*6.2} width={10+(i>10?2:0)} height="5.4" rx="2" fill={bone(1)} stroke={edge(1)} strokeWidth=".8"/>)}
 <path d="M-4 128 Q-25 119 -42 134 M4 128 Q25 119 42 134" stroke={bone(3)} strokeWidth="7" strokeLinecap="round" fill="none"/>
 {[-1,1].map(k=><g key={k}>{Array.from({length:9},(_,i)=><path key={i} d={`M${k*4} ${134+i*7} Q${k*(38-i*.8)} ${126+i*7} ${k*(36-i*.65)} ${147+i*6} Q${k*25} ${157+i*6} ${k*(6+i*.8)} ${148+i*6}`} fill="none" stroke={edge(2)} strokeWidth="4.6" strokeLinecap="round"/>)}{long(k*43,135,k*62,190,9,3)}{long(k*62,190,k*72,228,5,3)}{long(k*57,192,k*66,228,4,3)}{[0,1,2,3,4].map(i=><path key={i} d={`M${k*70} 228 l${k*(i-2)*2.4} ${10+Math.min(i,4-i)*3}`} stroke={edge(3)} strokeWidth="2.5" strokeLinecap="round"/>)}</g>)}
 <path d="M-36 211 Q-38 198 -18 200 Q-5 210 0 209 Q5 210 18 200 Q38 198 36 211 L28 235 Q11 244 0 232 Q-11 244 -28 235Z" fill={bone(4)} stroke={edge(4)} strokeWidth="2"/><ellipse cx="-17" cy="223" rx="8" ry="7" fill="#d9e8dd" stroke={edge(4)}/><ellipse cx="17" cy="223" rx="8" ry="7" fill="#d9e8dd" stroke={edge(4)}/>
 {[-1,1].map(k=><g key={k}>{long(k*22,232,k*25,273,12,4)}{long(k*25,273,k*27,313,7,4)}{long(k*32,275,k*33,311,4,4)}<path d={`M${k*23} 313 Q${k*39} 317 ${k*45} 323 H${k*17}Z`} fill={bone(4)} stroke={edge(4)} strokeWidth="1.5"/></g>)}
 </g>{names.map((n,i)=><g key={n}><rect x="360" y={82+i*42} width="185" height="35" rx="7" fill={a===i?"#fff0cb":"#fff"} stroke={a===i?"#c18b38":"#d5e4df"}/>{label(n,452,104+i*42,12,ink,170,a===i?700:400)}</g>)}{footer("Esqueleto ilustrado por regiones · no atlas clínico ni recuento completo de huesos")}</g>}
 const photosynthesis=()=>{
 const rate=Math.min(a,b,c),shape="M73 217 C96 80 247 80 414 90 C408 220 255 290 73 217Z"
 return <g>{title("Fotosíntesis · factores limitantes")}
 <path d={shape} fill={paint("leaf")} stroke="#43774b" strokeWidth="2.5"/><path d="M68 227 Q237 157 405 93" stroke="#e5f0be" strokeWidth="4" fill="none"/>
 {Array.from({length:10},(_,i)=><path key={i} d={`M${105+i*28} ${210-i*11} Q${126+i*26} ${130-i*4} ${160+i*24} ${112-i*.8} M${105+i*28} ${210-i*11} Q${135+i*26} ${244-i*6} ${177+i*24} ${238-i*9}`} stroke="#b4d49a" strokeWidth="1.6" fill="none"/>)}
 {detail&&Array.from({length:75},(_,i)=>{const [x,y]=polar(i,75,121,51);return <ellipse key={i} cx={242+x} cy={171+y} rx="2.5" ry="1.5" fill="#2f6946" opacity=".22"/>})}
 <rect x="138" y="151" width="225" height="33" rx="7" fill="#fff" fillOpacity=".89" stroke="#d5e4df"/>{label("CO₂ + H₂O → azúcares + O₂",250,172,13,"#2e6041",220,700)}
 {card(114,"Luz",a+" %","#d8a748")}{card(158,"CO₂",b+" %","#5e8e9a")}{card(202,"Agua",c+" %","#4c9bb2")}
 <rect x="80" y="299" width="400" height="12" rx="6" fill="#dce8d8"/><rect x="80" y="299" width={400*rate/100} height="12" rx="6" fill="#4c9663"/>{label("Actividad relativa: "+rate+" %",280,289,12,ink,500,700)}{footer("Modelo cualitativo del mínimo de tres factores; no cinética ni reacción balanceada")}</g>}
 return <g data-biology-atlas={m.type}>{defs}{m.type==="heart"?heart():m.type==="lung"?lung():m.type==="neuron"?neuron():m.type==="digestion"?digestion():m.type==="skeleton"?skeleton():photosynthesis()}</g>
}
