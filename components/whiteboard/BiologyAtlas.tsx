import React from "react"
import { SceneText } from "./model-visuals"
import { cellPartName,mitosisDescriptions } from "./science-quality"
import { mitosisStages,osmoticDirection } from "./science-models"
import type { MathModel } from "./smart-math"

export const atlasKinds=new Set<string>(["cell","osmosis","mitosis","meiosis","dna"])
const ink="#334155"
const label=(s:string,x:number,y:number,size=12,color=ink,available=140,weight=400)=><SceneText text={s} x={x} y={y} size={size} color={color} available={available} weight={weight}/>
const title=(s:string)=>label(s,280,25,18,"#17342f",530,700)
const footer=(s:string)=>label(s,280,338,11,"#475569",520)
const oval=(i:number,n:number,rx:number,ry:number)=>{const t=i*2.399963229728653,r=Math.sqrt((i+.5)/n);return [Math.cos(t)*rx*r,Math.sin(t)*ry*r]}
const radial=[["cyto","#f9fdf9","#c9e4da","#6eafa4"],["plant","#f4fae0","#c7e5a0","#6da16d"],["nucleus","#fff4fc","#b99bd6","#60428a"],["nucleolus","#e7c7f3","#9254b2","#4b275c"],["mito","#fff0b8","#edaa68","#a14337"],["chloroplast","#e9f7ae","#6eb75c","#245f42"],["vacuole","#f1fcff","#b4e0e5","#68aeb7"],["golgi","#fff2ca","#e6b078","#ad674e"],["vesicle","#fff1d7","#dda97f","#9d644c"],["lung","#ffe9e7","#d5949e","#97455d"],["muscle","#f9c6b3","#b75357","#753040"],["artery","#ffe3cf","#e46767","#8b253a"],["vein","#dceaff","#709bce","#315989"],["nerve","#fff2d3","#d3a975","#976340"],["myelin","#fffaf1","#e9e2d2","#aa9f87"],["bone","#fffdf3","#e6d8bd","#998465"],["chromosome","#f6d1f8","#a87bc9","#623e86"],["water","#f6fdff","#9bdaeb","#388eb7"],["baseA","#b7f0cf","#3ab67d","#12734c"],["baseT","#ffe3b1","#df9a44","#98571d"],["baseG","#b9defb","#5196cd","#255982"],["baseC","#efd4fa","#b26cca","#774695"]]
export function BiologyAtlas({model:m,uid}:{model:MathModel;uid:string}){
 const {a,b,c}=m
 const paint=(n:string)=>"url(#"+uid+"-bio-"+n+")"
 const detailed=m.bioStyle!=="realistic"
 const defs=<defs>{radial.map(([n,l,mid,dark])=><radialGradient key={n} id={uid+"-bio-"+n} cx="30%" cy="24%" r="85%"><stop offset="0%" stopColor={l}/><stop offset="52%" stopColor={mid}/><stop offset="100%" stopColor={dark}/></radialGradient>)}<clipPath id={uid+"-bio-cellclip"}><path d={a===1?"M62 80 Q80 68 110 68 H322 Q354 70 359 98 V270 Q355 301 325 304 H88 Q52 299 49 265 V108 Q49 89 62 80Z":"M45 174 C40 104 115 67 193 69 C280 60 358 96 370 166 C387 243 319 303 221 307 C121 316 48 260 45 174Z"}/></clipPath></defs>
 const outline=(i:number)=>b===i?"#c47b13":"#52786d"
 const active=(i:number)=>b===i?3:1.2
 const mitochondrion=(x:number,y:number,r:number,scale=1)=><g transform={`translate(${x} ${y}) rotate(${r}) scale(${scale})`}><ellipse rx="32" ry="15" fill={paint("mito")} stroke={outline(2)} strokeWidth={active(2)}/><ellipse rx="27" ry="11" fill="#f8d3a0" fillOpacity=".58" stroke="#a6503c" strokeWidth="1"/>{Array.from({length:6},(_,j)=><path key={j} d={`M${-22+j*8} -8 Q${-16+j*8} -2 ${-22+j*8} 1 T${-19+j*8} 9`} fill="none" stroke="#a34b3a" strokeWidth="2.2" strokeLinecap="round"/>)}<path d="M-23 -10 Q0 -17 23 -10" fill="none" stroke="#fff8da" strokeWidth="1.5" opacity=".8"/></g>
 const chloroplast=(x:number,y:number,r:number)=><g transform={`translate(${x} ${y}) rotate(${r})`}><ellipse rx="29" ry="15" fill={paint("chloroplast")} stroke={outline(3)} strokeWidth={active(3)}/>{[-17,-5,7,19].map((q,i)=><g key={q}>{Array.from({length:4},(_,j)=><ellipse key={j} cx={q} cy={-5+j*3} rx="4.5" ry="1.8" fill={j%2?"#276747":"#408a4a"} stroke="#195e3d" strokeWidth=".4"/>)}{i<3&&<path d={`M${q+4} 0 h4`} stroke="#e4f3b8"/>}</g>)}</g>
 const cell=()=>{
 const plant=a===1,shape=plant?"M62 80 Q80 68 110 68 H322 Q354 70 359 98 V270 Q355 301 325 304 H88 Q52 299 49 265 V108 Q49 89 62 80Z":"M45 174 C40 104 115 67 193 69 C280 60 358 96 370 166 C387 243 319 303 221 307 C121 316 48 260 45 174Z"
 const descriptions=["ADN y regulación","Intercambio selectivo","Respiración celular",plant?"Captura de luz":"Síntesis proteica",plant?"Turgencia y reserva":"Medio de reacciones","Síntesis y transporte","Modificación y envío"]
 const nx=plant?113:148,ny=plant?180:162
 return <g>{title(plant?"Célula vegetal · corte ilustrado":"Célula animal · corte ilustrado")}
 <ellipse cx="210" cy="307" rx="151" ry="9" fill="#375c55" opacity=".12"/>
 {plant&&<g><path d={shape} fill="none" stroke="#477e48" strokeWidth="17" strokeLinejoin="round"/><path d={shape} fill="none" stroke="#b4cf94" strokeWidth="11" strokeLinejoin="round"/><path d={shape} fill="none" stroke="#608f59" strokeWidth="7" strokeLinejoin="round"/></g>}
 <path d={shape} fill={paint(plant?"plant":"cyto")} stroke={outline(1)} strokeWidth={active(1)+3}/>
 <g clipPath={"url(#"+uid+"-bio-cellclip)"}>
 <path d={shape} fill="none" stroke="#f0fff9" strokeWidth="13" opacity=".72"/>
 {Array.from({length:detailed?150:55},(_,i)=>{const [x,y]=oval(i,detailed?150:55,153,116);return <ellipse key={i} cx={208+x} cy={186+y} rx={1.3+i%4*.55} ry={1+i%3*.4} fill={i%3===0?"#fffdf2":"#548d82"} opacity={.12+i%4*.04}/>})}
 {detailed&&Array.from({length:12},(_,i)=><path key={i} d={`M${70+i*22} 285 Q${220-i*9} ${130+i*7} ${85+i*19} 84`} stroke="#568f7e" opacity=".13" strokeWidth="1.2" fill="none"/>)}
 {plant&&<path d="M198 101 C247 85 314 102 328 142 C344 185 330 254 298 271 C256 292 190 263 184 219 C177 183 165 130 198 101Z" fill={paint("vacuole")} stroke={outline(4)} strokeWidth={active(4)}/>}
 {!plant&&b===4&&<path d={shape} fill="#fff0ae" opacity=".17"/>}
 {[[87,115,-30],[110,264,17],[275,273,-20],[321,119,32]].map(([x,y,r],i)=><g key={i}>{mitochondrion(x,y,r,.86)}</g>)}
 <g>{[0,1,2,3,4].map(i=><g key={i}><path d={`M${nx+24+i*7} ${ny-48-i*5} C${nx+95+i*4} ${ny-70+i*8} ${nx+100+i*8} ${ny+25} ${nx+25+i*9} ${ny+51+i*5}`} stroke={b===5?"#c47b13":"#7287a4"} strokeWidth="8" strokeLinecap="round" fill="none"/><path d={`M${nx+24+i*7} ${ny-49-i*5} C${nx+95+i*4} ${ny-71+i*8} ${nx+100+i*8} ${ny+24} ${nx+25+i*9} ${ny+50+i*5}`} stroke="#dae5e9" strokeWidth="3" fill="none"/>{i<3&&Array.from({length:7},(_,j)=><circle key={j} cx={nx+40+i*9+j*5} cy={ny-53-i*4+Math.sin(j/2)*5} r="2" fill="#414b5d"/>)}</g>)}</g>
 <circle cx={nx} cy={ny} r="52" fill={paint("nucleus")} stroke={outline(0)} strokeWidth={active(0)+1.5}/><circle cx={nx} cy={ny} r="47" fill="none" stroke="#eee0f8" strokeWidth="1.5" opacity=".85"/>
 {Array.from({length:22},(_,i)=>{const [x,y]=oval(i,22,38,37);return <path key={i} d={`M${nx+x-4} ${ny+y} q7 -10 13 0 t-8 7`} stroke="#704b93" opacity=".55" strokeWidth="1.3" fill="none"/>})}
 <ellipse cx={nx+9} cy={ny-8} rx="17" ry="15" fill={paint("nucleolus")} stroke="#6d4389"/>{Array.from({length:24},(_,i)=><circle key={i} cx={nx+49*Math.cos(i*Math.PI/12)} cy={ny+49*Math.sin(i*Math.PI/12)} r="1.9" fill="#f4e9fa" stroke="#855d9d" strokeWidth=".5"/>)}
 {plant?[[82,93,-12],[259,88,12],[330,226,-55],[162,280,12]].map(([x,y,r],i)=><g key={i}>{chloroplast(x,y,r)}</g>):Array.from({length:detailed?68:32},(_,i)=>{const [x,y]=oval(i,detailed?68:32,65,86);return <circle key={i} cx={282+x} cy={190+y} r={b===3?2.6:1.6} fill={b===3?"#c47b13":"#516768"} opacity=".88"/>})}
 <g transform="translate(243 228) rotate(-18)">{Array.from({length:5},(_,i)=><g key={i}><path d={`M${-33+i*2} ${-18+i*9} Q0 ${-37+i*9} ${33-i*2} ${-18+i*9}`} stroke={b===6?"#c47b13":"#a56553"} strokeWidth="8" strokeLinecap="round" fill="none"/><path d={`M${-32+i*2} ${-20+i*9} Q0 ${-39+i*9} ${32-i*2} ${-20+i*9}`} stroke="#f5cf9f" strokeWidth="3" strokeLinecap="round" fill="none"/></g>)}{[[-39,5],[41,12],[37,-20],[47,-6]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={4+i%2*2} fill={paint("vesicle")} stroke="#b27559"/>)}</g>
 {!plant&&[[75,207,11],[342,205,9],[201,93,7],[206,280,8],[334,162,5]].map(([x,y,r],i)=><g key={i}><circle cx={x} cy={y} r={r} fill={paint("vesicle")} stroke="#b77c61"/>{Array.from({length:5},(_,j)=><circle key={j} cx={x+r*.45*Math.cos(j*2.4)} cy={y+r*.45*Math.sin(j*2.4)} r={1.1} fill="#98694e" opacity=".55"/>)}</g>)}
 </g><path d={shape} fill="none" stroke={outline(1)} strokeWidth={active(1)+1.5}/>
 {descriptions.map((s,i)=><g key={i}><rect x="385" y={61+34*i} width="166" height="32" rx="6" fill={b===i?"#fff0cb":"#ffffff"} stroke={b===i?"#c47b13":"#d4e3dd"}/>{label(cellPartName(plant,i),468,74+i*34,11,"#17342f",152,b===i?700:500)}{label(s,468,86+i*34,9,ink,152)}</g>)}
 {footer("Ilustración científica original · estructuras no a escala; colores didácticos")}</g>}
 const dna=()=>{
 const colors=["baseA","baseT","baseG","baseC"],letters=["A","T","G","C"],bondColors=["#31936a","#d18a3a","#4e83b3","#9a60b0"]
 const pos=(t:number,k:number)=>{const theta=t*2*Math.PI/10.5*(1-c)+b*Math.PI/180*(1-c)+(k===0?0:Math.PI);return {x:244+Math.cos(theta)*65*(1-c)+(k===0?1:-1)*c*90,y:78+t*226/(a-1),z:Math.sin(theta)*(1-c)}}
 const pieces:{z:number;key:string;node:React.ReactNode}[]=[]
 for(let k=0;k<2;k++)for(let i=0;i<(a-1)*6;i++){const p=pos(i/6,k),q=pos((i+1)/6,k),z=(p.z+q.z)/2;pieces.push({z,key:"s"+k+"-"+i,node:<g><path d={`M${p.x} ${p.y} L${q.x} ${q.y}`} stroke={k?"#966d51":"#426a82"} strokeWidth={9+z*2} strokeLinecap="round"/><path d={`M${p.x-1} ${p.y-1} L${q.x-1} ${q.y-1}`} stroke={k?"#e6bd94":"#b4dae5"} strokeWidth="3" strokeLinecap="round" opacity=".8"/></g>})}
 for(let i=0;i<a;i++){const p=pos(i,0),q=pos(i,1),idx=i%4,j=idx^1,mid=(p.x+q.x)/2,gap=Math.min(Math.abs(p.x-q.x)*.39,3+c*45)
 const end1=mid+(p.x<q.x?-gap:gap),end2=mid+(p.x<q.x?gap:-gap)
 pieces.push({z:(p.z+q.z)/2,key:"pair"+i,node:<g>{[p,q].map((v,k)=><path key={k} d={`M${v.x} ${v.y} H${k?end2:end1}`} stroke={bondColors[k?j:idx]} strokeWidth="7" strokeLinecap="round"/>)}{c<.15&&Math.abs(p.x-q.x)>8&&Array.from({length:idx<2?2:3},(_,n)=><path key={n} d={`M${Math.min(end1,end2)} ${p.y-2+n*2} H${Math.max(end1,end2)}`} stroke="#725b80" strokeWidth="1.2" strokeDasharray="1.5 1.5"/> )}</g>})
 for(const [k,v] of [p,q].entries())pieces.push({z:v.z+.03,key:"atom"+i+"-"+k,node:<g><circle cx={v.x} cy={v.y} r={5.8+v.z} fill={paint(colors[k?j:idx])} stroke="#fff" strokeWidth=".6"/>{detailed&&label(letters[k?j:idx],v.x,v.y+3,7,"#fff",12,700)}</g>})
 }
 return <g>{title("ADN · estructura molecular ilustrada")}<ellipse cx="244" cy="311" rx="115" ry="7" fill="#385b65" opacity=".12"/>{pieces.sort((p,q)=>p.z-q.z).map(p=><g key={p.key}>{p.node}</g>)}{[["A","T"],["G","C"]].map(([x,y],i)=><g key={x}><rect x="408" y={126+i*45} width="123" height="36" rx="8" fill="#fff" stroke="#d4e3dd"/>{label(x+" — "+y,469,142+i*45,14,ink,110,700)}{label((i?3:2)+" puentes de H",469,155+i*45,10,ink,110)}</g>)}{label("Azúcar–fosfato",465,235,11,ink,125)}{label(c>0?"Separación ilustrativa":"≈10,5 pares/vuelta",465,253,10,ink,125)}{footer("Modelo B-ADN simplificado · secuencia de ejemplo; separación no simula replicación")}</g>}
 const chromosome=(x:number,y:number,rot:number,single=false,color="chromosome",size=1)=><g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size})`}><path d={single?"M-7 -17 Q5 0 -7 17":"M-9 -18 Q-3 -9 0 0 T9 18 M9 -18 Q3 -9 0 0 T-9 18"} fill="none" stroke={paint(color)} strokeWidth="8" strokeLinecap="round"/><circle r="3" fill="#f6d4a9" stroke="#93665b" strokeWidth=".5"/></g>
 const division=()=>{
 const meiosis=m.type==="meiosis",stage=a,count=meiosis?2**stage:stage===4?2:1
 const cells=Array.from({length:count},(_,i)=>({x:280+(i-(count-1)/2)*(count===4?118:190),rx:count===4?52:count===2?83:151,ry:count===4?80:count===2?99:113}))
 return <g>{title(meiosis?["Meiosis · célula diploide","Meiosis I · homólogos separados","Meiosis II · cromátidas separadas"][stage]:mitosisStages[stage])}
 {label(meiosis?"Ejemplo: dos pares homólogos (2n = 4)":mitosisDescriptions[stage],280,68,12,ink,520)}
 {cells.map(({x,rx,ry},i)=><g key={i}><ellipse cx={x} cy="184" rx={rx} ry={ry} fill={paint("cyto")} stroke="#508f7d" strokeWidth="3"/><ellipse cx={x} cy="184" rx={rx-5} ry={ry-5} fill="none" stroke="#e9fcf6" strokeWidth="2"/>
 {Array.from({length:detailed?44:18},(_,j)=>{const [dx,dy]=oval(j,detailed?44:18,rx-9,ry-9);return <circle key={j} cx={x+dx} cy={184+dy} r={1+j%3*.5} fill="#5d9c91" opacity=".22"/>})}
 {!meiosis&&stage===0?<g><circle cx={x} cy="184" r="66" fill={paint("nucleus")} stroke="#8b6fa8" strokeWidth="2"/>{Array.from({length:30},(_,j)=>{const [dx,dy]=oval(j,30,49,49);return <path key={j} d={`M${x+dx-5} ${184+dy} q12 -12 17 0 t-12 8`} stroke="#765497" fill="none" opacity=".55" strokeWidth="1.5"/>})}<circle cx={x+15} cy="170" r="13" fill={paint("nucleolus")}/></g>:<g>{(!meiosis&&stage===1||count>1)&&<ellipse cx={x} cy="184" rx={rx*.63} ry={ry*.64} fill={paint("nucleus")} fillOpacity=".26" stroke="#a68ab9" strokeDasharray={stage===1&&!meiosis?"6 4":undefined}/>}
 {!meiosis&&stage>=1&&stage<=3&&[-1,1].map(k=><g key={k}><circle cx={x+k*(rx-21)} cy="184" r="7" fill={paint("mito")}/>{Array.from({length:12},(_,j)=><path key={j} d={`M${x+k*(rx-21)} 184 Q${x+k*60} ${118+j*12} ${x+(stage===3?k*56:0)} ${132+j*9}`} fill="none" stroke="#549b92" strokeWidth="1.3" opacity=".65"/>)}</g>)}
 {meiosis?Array.from({length:stage===0?4:2},(_,j)=><g key={j}>{chromosome(x+(j-(stage===0?1.5:.5))*24,184+(j%2?12:-12),j*18,stage===2,(stage===0?j%2:i%2)?"baseG":"chromosome",count===4?.74:1)}</g>):stage===3?[-1,1].map(k=><g key={k}>{[0,1,2].map(j=><g key={j}>{chromosome(x+k*56,146+j*38,k*20,true)}</g>)}</g>):[0,1,2].map(j=><g key={j}>{chromosome(x+(stage===2?0:(j-1)*34),stage===2?146+j*38:184+(j%2?15:-10),j*15,stage===4,"chromosome",stage===4?.8:1)}</g>)}</g>}
 </g>)}
 {!meiosis?<g><path d="M90 311 H470" stroke="#94a3b8" strokeWidth="2"/>{["Interfase","Profase","Metafase","Anafase","Telofase"].map((s,i)=><g key={s}>{label(s,90+i*95,299,10,stage===i?"#326b57":ink,90,stage===i?700:400)}<circle cx={90+i*95} cy="311" r={stage===i?6:3} fill={stage===i?"#16a34a":"#94a3b8"}/></g>)}</g>:label(count+" "+(count===1?"célula diploide":"células haploides"),280,292,13,ink,500)}
 {footer(meiosis?"Ejemplo 2n = 4 · no representa todas las fases ni recombinación":"Tres cromosomas ilustrativos · etapas sin escala temporal")}</g>}
 const osmosis=()=>{const sign=Math.sign(b-a),shift=sign*c*26
 return <g>{title("Ósmosis · "+osmoticDirection(a,b))}
 <rect x="65" y="74" width="430" height="226" rx="18" fill="#f8fcfc" stroke="#789b9e" strokeWidth="2"/>
 <path d={`M66 ${114+shift} Q172 ${109+shift} 278 ${114+shift} V298 H66Z M282 ${114-shift} Q388 ${109-shift} 494 ${114-shift} V298 H282Z`} fill={paint("water")} opacity=".8"/>
 {Array.from({length:20},(_,i)=><g key={i}><path d={`M270 ${81+i*11} l9 3 M290 ${81+i*11} l-9 3`} stroke="#806f9f" strokeWidth="2"/><circle cx="268" cy={81+i*11} r="5" fill={paint("chromosome")}/><circle cx="292" cy={81+i*11} r="5" fill={paint("chromosome")}/></g>)}
 {[a,b].map((n,k)=>Array.from({length:n},(_,j)=><g key={k+"-"+j}><circle cx={100+k*215+j%4*40} cy={164+Math.floor(j/4)*43} r="8" fill={paint("chromosome")} stroke="#6d4e9d"/><circle cx={98+k*215+j%4*40} cy={162+Math.floor(j/4)*43} r="2" fill="#fff" opacity=".55"/></g>))}
 {Array.from({length:22},(_,i)=>{const t=(i/22+c*.68)%1,x=sign===0?86+(i*59)%389:280+sign*(t-.5)*370,y=182+(i*19)%98;return <g key={i}><circle cx={x} cy={y} r="3.8" fill="#167fa8" opacity=".8"/><circle cx={x-2.8} cy={y-3} r="1.8" fill="#f4feff"/><circle cx={x+2.8} cy={y-3} r="1.8" fill="#f4feff"/></g>})}
 {sign===0?<g><path d="M237 141 H321 l-10 -6 m10 6 -10 6 M321 157 H237 l10 -6 m-10 6 10 6" fill="none" stroke="#075985" strokeWidth="2.5"/></g>:<g transform={`translate(280 147) scale(${sign} 1)`}><path d="M-49 0 H49 l-12 -8 m12 8 -12 8" fill="none" stroke="#075985" strokeWidth="3" strokeLinecap="round"/></g>}
 {label("Interior · "+a,170,98,13,ink,180)}{label("Exterior · "+b,390,98,13,ink,180)}{label("Soluto retenido",173,315,12,"#6d4e9d",160)}{label("Agua permeable",390,315,12,"#075985",160)}{footer("Bicapa esquemática y niveles ilustrativos · no calcula equilibrio osmótico")}</g>}
 return <g data-biology-atlas={m.type}>{defs}{m.type==="cell"?cell():m.type==="dna"?dna():m.type==="mitosis"||m.type==="meiosis"?division():osmosis()}</g>
}
