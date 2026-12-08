import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"
import { anatomyLayers,anatomyMask,anatomyFacts,anatomyRegions,anatomyViewBoxes } from "./human-anatomy"

const label=(text:string,x:number,y:number,size=11,color="#334155",available=180,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const silhouette="M0 0 C-29 -2 -39 20 -36 47 L-29 70 -20 81 -20 94 Q-35 99 -65 103 Q-81 112 -85 145 L-104 220 -118 309 -126 335 -122 352 -111 365 -98 354 -92 324 -79 250 -66 210 -53 164 -49 194 -52 237 -61 279 Q-58 335 -47 390 L-42 447 -39 512 -33 587 -42 609 -51 620 -47 633 -14 633 -8 621 -12 584 -8 499 -6 445 0 309 6 445 8 499 12 584 8 621 14 633 47 633 51 620 42 609 33 587 39 512 42 447 47 390 Q58 335 61 279 L52 237 49 194 53 164 66 210 79 250 92 324 98 354 111 365 122 352 126 335 118 309 104 220 85 145 Q81 112 65 103 Q35 99 20 94 L20 81 29 70 36 47 C39 20 29 -2 0 0Z"
export function HumanAnatomyScene({model:m,uid}:{model:MathModel;uid:string}){
 const mask=anatomyMask(m.b),selected=anatomyLayers.filter(l=>(mask&l.bit)!==0),region=m.a,zoom=m.c===1,detail=m.bioStyle!=="realistic"
 const paint=(n:string)=>"url(#"+uid+"-anatomy-"+n+")"
 const defs=<defs>{[["bone","#fff9e3","#d7b67f","#937044"],["muscle","#f5917d","#ba413f","#7c2430"],["tendon","#fff0d1","#d0b59a","#977b65"],["nerve","#fff08a","#e5ad16","#805300"],["brain","#f4d6cc","#cf9c98","#9b6e80"],["organ","#f5c8a7","#c28a70","#91554a"],["liver","#d6947a","#a86458","#773d3f"],["lung","#ffc3d0","#c25d85","#7c2c59"],["airway","#fdf3d9","#d1b5a2","#9e8077"]].map(([n,a,b,c])=><radialGradient key={n} id={uid+"-anatomy-"+n} cx="30%" cy="23%" r="90%"><stop stopColor={a}/><stop offset="55%" stopColor={b}/><stop offset="100%" stopColor={c}/></radialGradient>)}</defs>
 const bone=(d:string,r:number,key:string)=><path key={key} d={d} fill={paint("bone")} stroke="#a78f6c" strokeWidth={r} strokeLinejoin="round"/>
 const long=(x1:number,y1:number,x2:number,y2:number,w:number,key:string)=>{
 const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),a=Math.atan2(dy,dx)*180/Math.PI
 return <g key={key} transform={`translate(${x1} ${y1}) rotate(${a})`}><path d={`M-2 ${-w*.68} Q${l*.12} ${-w*.63} ${l*.25} ${-w*.38} L${l*.78} ${-w*.4} Q${l*.90} ${-w*.9} ${l} ${-w*.76} Q${l+w*.6} 0 ${l} ${w*.76} Q${l*.89} ${w*.9} ${l*.78} ${w*.4} L${l*.25} ${w*.38} Q${l*.12} ${w*.63} -2 ${w*.68} Q${-w*.7} 0 -2 ${-w*.68}Z`} fill={paint("bone")} stroke="#876139" strokeWidth="1.8"/>{detail&&<path d={`M${l*.12} ${-w*.15} L${l*.82} ${-w*.13}`} stroke="#fff8e4" strokeWidth="1.1" fill="none"/>}</g>
 }
 const muscle=(d:string,lines:string[],key:string)=><g key={key}><path d={d} fill={paint("muscle")} stroke="#944f4b" strokeWidth="1.15"/>{detail&&lines.map((p,i)=><path key={i} d={p} stroke="#ffd5bd" strokeWidth="1.4" fill="none" opacity=".68"/>)}</g>
 const nerve=(d:string,width=2)=> <path d={d} stroke="#bb810c" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none"/>
 const skeleton=<g data-anatomy-layer="skeletal">
 {bone("M0 4 C-25 1 -34 18 -32 40 L-27 56 -20 66 -17 77 Q0 87 17 77 L20 66 27 56 32 40 C34 18 25 1 0 4Z",1.6,"skull")}
 {[-1,1].map(k=><g key={k}><path d={`M${k*5} 38 Q${k*18} 27 ${k*27} 39 Q${k*25} 52 ${k*12} 51Z`} fill="#82705d" stroke="#b7a18a" strokeWidth="1.5"/><path d={`M${k*27} 54 Q${k*19} 65 ${k*9} 63`} fill="none" stroke="#a18b71" strokeWidth="2"/></g>)}<path d="M0 44 L-6 58 Q0 62 6 58Z" fill="#786956"/><path d="M-20 65 Q0 70 20 65 M-17 73 Q0 79 17 73" stroke="#a18b71" strokeWidth="1.5" fill="none"/>{Array.from({length:8},(_,i)=><path key={i} d={`M${-14+i*4} 65 v9`} stroke="#ab9475" strokeWidth=".8"/>)}
 {Array.from({length:24},(_,i)=>{const y=i<7?85+i*4.1:i<19?114+(i-7)*9:226+(i-19)*9.6,w=i<7?8:i<19?11:15;return <g key={i}><rect x={-w/2} y={y} width={w} height={i<7?3.7:8} rx="2" fill={paint("bone")} stroke="#a99170" strokeWidth=".8"/><path d={`M${-w*.7} ${y+2} H${w*.7}`} stroke="#a99170" strokeWidth=".9"/></g>})}
 {bone("M-8 267 L8 267 16 290 0 307 -16 290Z",1.3,"sacrum")}
 {[-1,1].map(k=><g key={k} transform={`scale(${k} 1)`}>
 {bone("M2 110 Q22 101 34 105 Q48 111 64 110 L65 117 Q47 119 33 112 Q15 109 3 117Z",1.3,"clavicle")}
 {Array.from({length:12},(_,i)=>{const y=119+i*8.8,w=23+Math.sin((i+1)/13*Math.PI)*30,tip=i<7?6:i<10?12+(i-7)*5:22+(i-10)*7;return <g key={i}><path d={`M5 ${y} C${w*.7} ${y-8} ${w+10} ${y+3} ${w} ${y+17} Q${w*.77} ${y+25} ${tip} ${y+24}`} stroke="#a88d6c" strokeWidth="5.3" fill="none" strokeLinecap="round"/><path d={`M5 ${y-1} C${w*.7} ${y-9} ${w+10} ${y+2} ${w} ${y+16} Q${w*.77} ${y+24} ${tip} ${y+23}`} stroke="#ead8ba" strokeWidth="2.9" fill="none" strokeLinecap="round"/></g>})}
 {long(66,122,85,221,7,"humerus")}{long(83,226,103,311,4.3,"ulna")}{long(91,226,112,311,4.1,"radius")}
 {Array.from({length:8},(_,i)=><ellipse key={i} cx={103+i%4*3.9} cy={316+Math.floor(i/4)*4.2} rx="2.8" ry="2.3" fill={paint("bone")} stroke="#a99170" strokeWidth=".6"/>)}
 {Array.from({length:5},(_,i)=>{const x=100+i*4.5,dx=(i-2)*1.8,y=330+(i===0?0:4),end=350-(i===0?8:Math.abs(i-2)*3);return <g key={i}>{long(x,322,x+dx,y,1.8,"metacarpal")}{long(x+dx,y+2,x+dx*1.5,end,1.6,"phalanges")}{long(x+dx*1.5,end+2,x+dx*1.6,end+6,1.25,"distal")}</g>})}
 {bone("M4 263 Q22 251 45 255 Q63 263 54 280 L43 299 31 308 14 304 7 290 Q19 279 4 263Z",1.6,"pelvis")}<ellipse cx="29" cy="292" rx="9" ry="12" fill="#f5efe0" stroke="#ae9674" strokeWidth="1.5"/>
 {long(31,305,29,440,10.5,"femur")}<ellipse cx="29" cy="445" rx="7.7" ry="9" fill={paint("bone")} stroke="#a58b68" strokeWidth="1.4"/>{long(27,455,25,590,7.4,"tibia")}{long(39,455,34,590,3.5,"fibula")}
 {bone("M22 588 Q35 585 38 599 L48 615 47 625 14 625 12 616 19 605Z",1.3,"foot")}
 {Array.from({length:5},(_,i)=><path key={i} d={`M${18+i*5} 605 l${i*.4} 18`} stroke="#a99170" strokeWidth="1.2"/>)}
 </g>)}{bone("M-6 115 L6 115 8 132 5 185 0 194 -5 185 -8 132Z",1.2,"sternum")}
 </g>
 const muscles=<g data-anatomy-layer="muscular">
 {[-1,1].map(k=><g key={k} transform={`scale(${k} 1)`}>
 {muscle("M7 40 Q27 37 27 52 L20 71 11 67Z",["M12 43 L18 66","M18 42 L22 62"],"masseter")}
 {muscle("M10 76 L22 78 39 107 16 102Z",["M14 79 L30 104","M19 82 L35 106"],"neck")}
 {muscle("M5 111 Q33 102 56 113 L65 134 Q40 157 7 148Z",Array.from({length:6},(_,i)=>`M7 ${115+i*5} Q35 ${113+i*7} 60 132`),"pectoral")}
 {muscle("M61 111 Q82 107 87 138 L77 166 62 148Z",["M66 116 Q78 137 73 156","M73 115 Q83 134 77 147"],"deltoid")}
 {muscle("M77 157 Q91 168 94 197 L87 218 Q75 209 71 185Z",["M78 164 Q84 185 83 211","M84 168 Q91 190 88 210"],"biceps")}
 {muscle("M87 226 Q100 221 107 254 L115 306 103 312 96 278Z",["M91 231 L107 303","M97 232 L111 296"],"forearm")}
 {muscle("M38 153 L55 151 49 197 54 236 34 252 24 216Z",Array.from({length:6},(_,i)=>`M${40+i*2} 160 Q${31+i*3} 195 ${36+i*2} 235`),"oblique")}
 {Array.from({length:4},(_,i)=>muscle(`M5 ${153+i*22} Q21 ${149+i*22} 31 ${155+i*22} L29 ${172+i*22} Q16 ${178+i*22} 5 ${174+i*22}Z`,[`M12 ${157+i*22} v13`,`M21 ${156+i*22} v14`],"abs"+i))}
 {muscle("M9 259 Q34 245 52 265 L48 313 26 329 12 304Z",["M17 265 L35 309","M29 259 L43 303"],"hip")}
 {muscle("M18 304 Q41 291 48 319 Q50 374 34 433 L21 441 Q11 379 18 304Z",Array.from({length:7},(_,i)=>`M${19+i*3} 314 Q${17+i*4} 373 ${23+i} 426`),"quadriceps")}
 {muscle("M10 307 Q19 324 23 354 L15 416 10 382Z",["M13 322 L17 355 12 400"],"adductors")}
 {muscle("M31 456 Q45 475 36 517 L29 582 20 587 21 535 24 478Z",["M30 467 L26 577","M35 477 L30 540"],"tibial")}
 <path d="M24 431 Q29 426 35 436 L35 451 23 452Z M24 584 L33 584 30 603 21 603Z" fill={paint("tendon")} stroke="#b5a08a" strokeWidth="1"/>
 </g>)}
 </g>
 const nerves=<g data-anatomy-layer="nervous"><path d="M0 8 C-20 5 -31 18 -29 35 Q-30 54 -13 58 L-3 66 0 61 3 66 13 58 Q30 54 29 35 C31 18 20 5 0 8Z" fill={paint("brain")} stroke="#b57f85" strokeWidth="1.5"/>{[-1,1].map(k=><g key={k} transform={`scale(${k} 1)`}>{Array.from({length:6},(_,i)=><path key={i} d={`M4 ${13+i*7} q12 -6 ${20-i} 4 q-7 4 -13 2`} fill="none" stroke="#ad7b86" strokeWidth="1.3"/> )}{nerve("M2 79 Q20 95 40 108 L64 132 88 221 106 319",3)}{nerve("M46 111 L75 144 90 215 96 273",1.6)}{nerve("M87 220 Q103 247 110 278 L117 320",1.7)}{[0,1,2,3,4].map(i=><g key={i}>{nerve(`M106 320 L${100+i*5} ${348-Math.abs(i-2)*3}`,1.1)}</g>)}{Array.from({length:11},(_,i)=><g key={i}>{nerve(`M0 ${119+i*9} Q25 ${119+i*9} ${45-i*.8} ${137+i*9}`,1.5)}</g>)}{nerve("M0 235 Q20 251 31 288 L31 375 30 442 26 503 27 595",3.5)}{nerve("M3 258 Q40 265 44 304 L40 378 38 444 35 519 37 590",2)}{Array.from({length:5},(_,i)=><g key={i}>{nerve(`M27 594 L${16+i*6} 622`,1.3)}</g>)}</g>)}<path d="M0 59 V238" stroke={paint("nerve")} strokeWidth="6" fill="none" strokeLinecap="round"/><path d="M-1 65 V235" stroke="#fff2b7" strokeWidth="1.3"/>{[-3,-1,1,3].map((k,i)=><g key={i}>{nerve(`M${k*.4} 234 Q${k*2} 253 ${k*3} 278`,1.4)}</g>)}</g>
 const digestion=<g data-anatomy-layer="digestive">
 <path d="M-15 53 Q0 49 15 53 L11 61 Q0 66 -11 61Z" fill="#bd7b73" stroke="#a36861"/><path d="M1 61 Q-5 75 1 88 V198 Q3 205 20 213" stroke={paint("organ")} strokeWidth="9" fill="none" strokeLinecap="round"/><path d="M-44 181 Q-12 167 20 182 L16 203 Q-15 218 -45 201Z" fill={paint("liver")} stroke="#8d554b" strokeWidth="1.5"/><ellipse cx="-11" cy="207" rx="4.5" ry="10" fill="#7e9e62" stroke="#597c4c"/>
 <path d="M19 198 Q35 185 44 201 Q55 217 41 238 Q25 252 10 233 Q2 222 19 198Z" fill={paint("organ")} stroke="#a26658" strokeWidth="1.5"/>{detail&&[0,1,2,3].map(i=><path key={i} d={`M${15+i*6} 208 q13 10 -2 23`} stroke="#f1b99b" strokeWidth="1.4" fill="none"/>)}<path d="M25 237 Q4 241 -21 232" stroke="#d5ac70" strokeWidth="8" fill="none" strokeLinecap="round"/>
 <path d="M-35 288 V242 Q-34 231 -23 231 H34 Q46 232 46 245 V286 Q46 296 30 297 H12 Q0 300 0 313" stroke="#9f6853" strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="M-35 288 V242 Q-34 231 -23 231 H34 Q46 232 46 245 V286 Q46 296 30 297 H12 Q0 300 0 313" stroke={paint("organ")} strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
 <path d="M-22 242 Q25 232 30 246 T-19 256 Q-30 267 21 266 T23 281 Q-21 274 -19 289 T18 288" stroke="#a96858" strokeWidth="9" fill="none" strokeLinecap="round"/><path d="M-22 242 Q25 232 30 246 T-19 256 Q-30 267 21 266 T23 281 Q-21 274 -19 289 T18 288" stroke="#eab292" strokeWidth="6" fill="none" strokeLinecap="round"/>
 </g>
 const respiratory=<g data-anatomy-layer="respiratory"><path d="M-14 40 Q2 32 13 44 L7 54 1 63 V116" stroke={paint("airway")} strokeWidth="10" fill="none" strokeLinecap="round"/>{Array.from({length:12},(_,i)=><path key={i} d={`M-4 ${70+i*4} h10`} stroke="#a38a79" strokeWidth="1"/> )}{[-1,1].map(k=><g key={k} transform={`scale(${k} 1)`}><path d={k<0?"M8 119 Q17 100 31 111 Q57 132 56 174 L52 205 Q26 217 8 197 L10 167 Q19 147 8 119Z":"M8 119 Q17 100 31 111 Q57 132 56 174 L52 205 Q23 216 8 195 L12 178 Q25 165 9 154Z"} fill={paint("lung")} stroke="#a36e88" strokeWidth="1.5"/><path d="M0 116 Q15 126 25 142 L37 163 M25 142 L20 174 M37 163 L46 187 M20 174 L13 192 M25 142 L36 125" stroke="#efdcc8" strokeWidth="4" fill="none" strokeLinecap="round"/><path d="M9 176 Q34 164 54 153" stroke="#ab7891" strokeWidth="1.2" fill="none"/>{k<0&&<path d="M12 152 Q34 142 52 143" stroke="#ab7891" fill="none"/>}{detail&&Array.from({length:34},(_,i)=>{const t=i*2.39996,r=Math.sqrt((i+.5)/34);return <circle key={i} cx={32+17*r*Math.cos(t)} cy={163+34*r*Math.sin(t)} r="1.7" fill="#a46d8a" opacity=".22"/>})}</g>)}<path d="M-57 211 Q-29 195 0 209 Q29 195 57 211" stroke="#a76769" strokeWidth="4.5" fill="none" strokeLinecap="round"/></g>
 const drawings=[skeleton,muscles,nerves,digestion,respiratory],opacity=1-.65*m.d
 return <g data-biology-atlas="skeleton" data-human-anatomy={mask}>{defs}
 {label("Atlas humano · "+anatomyRegions[region],280,25,18,"#17342f",530,700)}
 <rect x="12" y="43" width="295" height="282" rx="10" fill="#fff" stroke="#d4e3dd"/>
 <svg x="16" y="47" width="287" height="263" viewBox={zoom?anatomyViewBoxes[region]:"-145 -8 290 650"} preserveAspectRatio="xMidYMid meet" overflow="hidden">
 <path d={silhouette} fill="#e8dcd0" fillOpacity=".35" stroke="#ab9480" strokeWidth="1.6"/>
 {[0,1,3,4,2].map(i=>(mask&anatomyLayers[i].bit)!==0&&<g key={i} opacity={selected.length===1?opacity:(i===1?.80:i===0?.95:1)*opacity}>{drawings[i]}</g>)}
 </svg>
 {label(zoom?"Ampliación regional":"Vista anterior · adulto masculino",160,320,9,"#64748b",285)}
 <rect x="318" y="77" width="230" height="248" rx="9" fill="#fff" stroke="#d4e3dd"/>
 {label("Estructuras y funciones",433,94,12,"#285f51",220,700)}
 {selected.map((l,i)=>{const idx=anatomyLayers.indexOf(l),f=anatomyFacts[idx][region],row=102+i*(213/selected.length),height=213/selected.length;return <g key={l.key}><rect x="324" y={row} width="218" height={height-3} rx="5" fill="#f8faf9"/><rect x="324" y={row} width="4" height={height-3} rx="2" fill={l.color}/>{label(l.name+" · "+f[0],433,row+13,10,"#334155",203,700)}{(()=>{const words=f[1].split(" "),lines:string[]=[];let line="";for(const word of words){if(line.length+word.length+1>37&&line){lines.push(line);line=word}else line+=(line?" ":"")+word}if(line)lines.push(line);return lines.map((v,j)=>label(v,433,row+25+j*10,9,"#64748b",205))})()}</g>})}
 {label("Ilustración vectorial original · anatomía simplificada, sin escala clínica",280,338,10,"#64748b",530)}
 </g>
}
