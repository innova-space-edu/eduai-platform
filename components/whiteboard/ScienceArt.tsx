import { SkeletalImageScene } from "./SkeletalImageScene"
import { skeletalImageMode } from "./skeletal-image-atlas"
import { ModelFrame, SceneText } from "./model-visuals"
import { LabMeasurementScene } from "./LabMeasurementScene"
import { measurementKinds } from "./lab-measurements"
import { SpatialScienceScene, SpatialRotationControl } from "./SpatialScienceScene"
import { spatialKinds } from "./spatial-science"
import React from "react"
import { HumanAnatomyScene } from "./HumanAnatomyScene"
import { CardioRespiratoryScene } from "./CardioRespiratoryScene"
import { NeuralSignalingScene } from "./NeuralSignalingScene"
import { InheritanceScene } from "./InheritanceScene"
import { CellDivisionScene } from "./CellDivisionScene"
import { SpatialCellAtlas } from "./SpatialCellAtlas"
import { CellDetail } from "./CellDetail"
import { CellImageScene } from "./CellImageScene"
import { imageCell } from "./cell-image-atlas"
import { MetabolismScene, metabolismKinds } from "./MetabolismScene"
import { BiologyAtlas, atlasKinds } from "./BiologyAtlas"
import { BiologyAnatomy, anatomyKinds } from "./BiologyAnatomy"
import { CurrentFlow, ScienceBackdrop } from "./SciencePresentation"
import { motionScale,reactionScale,refractionArc,moleculeModel,projectMolecule,cellPartName,mitosisDescriptions } from "./science-quality"
import { AdvancedScienceScene } from "./AdvancedScienceScene"
import { advancedKinds } from "./advanced-science"
import { motion,force,wave,refraction,circuit,elements,shells,reaction,osmoticDirection,mitosisStages,scienceDefinition,scienceTrack } from "./science-models"
import type { MathModel } from "./smart-math"

const f=(n:number)=>Number(n.toFixed(2)).toString()
const colors={blue:"#2563eb",green:"#16a34a",orange:"#d97706",red:"#dc2626",purple:"#7c3aed"}
export function ScienceArt({model:m,width:w,height:h,id}:{model:MathModel;width:number;height:number;id:string}){
 const {a,b,c,d}=m,def=scienceDefinition(m.type),label=(s:string,x:number,y:number,size=14,fill="#0f172a")=><SceneText text={s} x={x} y={y} size={size} color={fill} available={Math.max(65,Math.min(520,2*Math.min(x,560-x)-8))} weight={y<=27?700:400}/>
 const title=(s:string,y=27)=>label(s,280,y,18)
 const line=(x1:number,y1:number,x2:number,y2:number,stroke="#64748b",sw=2)=><line {...{x1,y1,x2,y2,stroke}} strokeWidth={sw} strokeLinecap="round"/>
 const arrow=(x1:number,y1:number,x2:number,y2:number,color:string)=>{const t=Math.atan2(y2-y1,x2-x1);return <g>{line(x1,y1,x2,y2,color,3)}<path d={`M ${x2-9*Math.cos(t-.5)} ${y2-9*Math.sin(t-.5)} L ${x2} ${y2} L ${x2-9*Math.cos(t+.5)} ${y2-9*Math.sin(t+.5)}`} fill="none" stroke={color} strokeWidth={3}/></g>}
 const uid="sci-"+Array.from(id).map(ch=>ch.codePointAt(0)!.toString(16)).join("-"),paint=(name:string)=>"url(#"+uid+"-"+name+")"
 const track=scienceTrack(m)
 const body=()=>{
 if(m.type==="motion"){
 const state=motion(a,b,c),samples=Array.from({length:101},(_,i)=>motion(a,b,i/10).x),range=motionScale(a,b),pos=280+state.x/range*235
 return <g>{title("Movimiento rectilíneo · x(t) = v₀t + ½at²")}
 {label("x = "+f(state.x)+" m",95,56,15,colors.blue)}{label("v = "+f(state.v)+" m/s",280,56,15,colors.green)}{label("t = "+f(c)+" s",465,56,15)}
 <rect x={35} y={106} width={490} height={10} rx={5} fill="#cbd5e1"/>{line(45,110,515,110,"#64748b")}
 {Array.from({length:9},(_,i)=><g key={i}>{line(45+i*58.75,105,45+i*58.75,118)}{label(f(range*(i-4)/4),45+i*58.75,133,10)}</g>)}
 <g transform={`translate(${pos} 0)`}><path d="M-18 100 V87 Q-18 82 -12 82 H-7 L0 72 H13 L21 84 V100Z" fill={paint("blue")} stroke="#1d4ed8" strokeWidth={1.5}/><path d="M-4 83 L2 75 H11 L17 83Z" fill="#e0f2fe"/><circle cx={-10} cy={103} r={7} fill="#334155"/><circle cx={13} cy={103} r={7} fill="#334155"/><circle cx={-10} cy={103} r={3} fill="#cbd5e1"/><circle cx={13} cy={103} r={3} fill="#cbd5e1"/></g>
 <rect x={42} y={155} width={483} height={155} rx={6} fill="#f8fafc"/>
 {Array.from({length:6},(_,i)=><g key={i}>{line(42+i*96.6,155,42+i*96.6,310,"#e2e8f0",1)}{label(String(i*2),42+i*96.6,324,10)}</g>)}{[-1,-.5,0,.5,1].map(v=><g key={v}>{line(42,235-v*70,525,235-v*70,v===0?"#64748b":"#e2e8f0",1)}{label(f(v*range),22,239-v*70,9)}</g>)}
 {line(42,155,42,310)}<path d={samples.map((v,i)=>(i?"L":"M")+" "+(42+i*4.83)+" "+(235-v/range*70)).join(" ")} fill="none" stroke={colors.blue} strokeWidth={3}/>{line(42+c*48.3,155,42+c*48.3,310,"#94a3b8",1)}<circle cx={42+c*48.3} cy={235-state.x/range*70} r={6} fill={colors.red}/>{label("x (m)",23,149,10)}{label("Tiempo (s)",280,341,11)}
 </g>
 }
 if(m.type==="forces"){
 const net=b-c,acc=force(a,b,c)
 return <g>{title("Segunda ley de Newton · ΣF = ma")}
 {label("F neta = "+f(net)+" N",155,57,16,colors.green)}{label("a = "+f(acc)+" m/s²",405,57,16,colors.blue)}
 <rect x={35} y={245} width={490} height={13} rx={3} fill="#cbd5e1"/>{Array.from({length:24},(_,i)=><path key={i} d={`M${40+i*20} 258 l-8 8`} stroke="#cbd5e1"/>)}<rect x={220} y={140} width={120} height={105} rx={12} fill={paint("blue")} stroke="#1d4ed8" strokeWidth={2}/><path d="M232 152 H328" stroke="white" opacity=".5" strokeWidth={3}/>{label(f(a)+" kg",280,198,23,"#fff")}
 {b>0&&arrow(340,168,340+b*1.6,168,colors.blue)}{label(f(b)+" N",420,148,14,colors.blue)}
 {c>0&&arrow(220,215,220-c*1.6,215,colors.orange)}{label(f(c)+" N",140,195,14,colors.orange)}
 {arrow(280,140,280,93,"#64748b")}{arrow(280,245,280,281,"#64748b")}{label("N",295,108,11)}{label("mg",297,278,11)}
 {net!==0?arrow(280,309,280+net*1.8,309,colors.green):label("Equilibrio horizontal",280,309,13,colors.green)}{label("Fuerzas horizontales · N y mg se compensan",280,337,12)}
 </g>
 }
 if(m.type==="wave"){
 const curve=Array.from({length:201},(_,i)=>{const x=i/20;return (i?"L":"M")+" "+(40+x*48)+" "+(180-37*wave(a,b,c,d,x))}).join(" ")
 return <g>{title("Onda transversal · y(x,t)")}
 {label("v = "+f(b*c)+" m/s",100,56,14,colors.blue)}{label("T = "+f(1/c)+" s",228,56,13)}
 <rect x={40} y={67} width={480} height={226} rx={7} fill="#f8fafc"/>
 {Array.from({length:11},(_,i)=><g key={i}>{line(40+i*48,67,40+i*48,293,"#e2e8f0",1)}{label(String(i),40+i*48,306,10)}</g>)}{[-3,-2,-1,0,1,2,3].map(v=><g key={v}>{line(40,180-v*37,520,180-v*37,v===0?"#94a3b8":"#e2e8f0",1)}{label(String(v),23,184-v*37,9)}</g>)}{line(40,67,40,293)}
 <path d={curve+" L520 180 L40 180 Z"} fill="#dbeafe" opacity=".65"/><path d={curve} stroke={colors.blue} strokeWidth={3} fill="none"/>
 {line(40,320,40+b*48,320,colors.green,3)}{label("λ = "+f(b)+" m",40+b*24,340,12)}{label("x (m) · t = "+f(d)+" s",420,336,11)}
 </g>
 }
 if(m.type==="refraction"){
 const theta=c*Math.PI/180,r=refraction(a,b,c),t=r===null?0:r*Math.PI/180
 const arc=(angle:number,radius:number,side:"incident"|"reflected"|"transmitted",color:string)=>{const p=refractionArc(angle,radius,side);return <path d={`M280 ${175+(side==="transmitted"?radius:-radius)} A${radius} ${radius} 0 0 ${side==="reflected"?1:0} ${p.x} ${p.y}`} stroke={color} fill="none" strokeWidth={1.8}/>}
 return <g><rect x={20} y={55} width={520} height={120} rx={8} fill="#f1f5f9"/><rect x={20} y={175} width={520} height={151} rx={8} fill={paint("water")}/>{title(r===null?"Reflexión interna total":`Ley de Snell · θ₂ = ${f(r)}°`)}{line(20,175,540,175,"#475569",2)}<path d="M280 55 V325" stroke="#64748b" strokeDasharray="6 5"/>
 {arrow(280-120*Math.sin(theta),175-120*Math.cos(theta),280,175,colors.red)}{arrow(280,175,280+120*Math.sin(theta),175-120*Math.cos(theta),colors.orange)}
 {arc(c,42,"incident",colors.red)}{arc(c,48,"reflected",colors.orange)}{r!==null&&arc(r,52,"transmitted",colors.green)}
 {r!==null&&arrow(280,175,280+130*Math.sin(t),175+130*Math.cos(t),colors.green)}
 {label("Medio 1 · n₁ = "+f(a),100,76,12)}{label("Medio 2 · n₂ = "+f(b),100,308,12)}{label("Incidencia "+c+"°",104,116,13,colors.red)}{label("Reflexión "+c+"°",445,116,13,colors.orange)}{r!==null&&label("Refracción "+f(r)+"°",442,284,13,colors.green)}{label("n₁ sen θ₁ = n₂ sen θ₂",280,340,12)}
 </g>
 }
 if(m.type==="circuit"){
 const q=circuit(a,b,c)
 return <g>{title("Circuito en serie · ley de Ohm")}{label("I = "+f(q.i)+" A",105,55,15,colors.blue)}{label("P = "+f(q.p)+" W",245,55,13)}
 <path d="M90 105 H145 M215 105 H345 M415 105 H470 V265 H90 V205 M90 165 V105" fill="none" stroke="#475569" strokeWidth="4" strokeLinejoin="round"/>
 {[{x:145,r:b,v:q.v1},{x:345,r:c,v:q.v2}].map((p,i)=><g key={i}><rect x={p.x} y={87} width={70} height={36} rx={6} fill={paint("amber")} stroke="#b45309"/>{label("R"+(i+1),p.x+35,110,14,"#78350f")}{label(f(p.r)+" Ω",p.x+35,145,13)}{label("ΔV = "+f(p.v)+" V",p.x+35,164,12,colors.blue)}</g>)}
 {line(65,165,115,165,"#334155",4)}{line(76,205,104,205,"#334155",4)}{label("+",57,165,14)}{label("−",64,210,14)}{label(f(a)+" V",148,194)}
 <CurrentFlow path="M90 105 H470 V265 H90 V205" current={q.i} length={1100}/>{q.i>0&&<g>{arrow(260,105,315,105,colors.blue)}{arrow(470,175,470,225,colors.blue)}{arrow(350,265,260,265,colors.blue)}</g>}{label("R total = "+f(b+c)+" Ω · V = "+f(q.v1)+" + "+f(q.v2)+" V",280,315,14)}{label("Corriente convencional · velocidad visual cualitativa",280,337,11)}
 </g>
 }
 if(m.type==="atom"){
 const rings=shells(a,c)
 return <g>{title(`${elements[a]} · Z = ${a} · A = ${a+b} · carga = ${c}`)}
 {rings.map((count,i)=><g key={i}><circle cx={190} cy={185} r={48+37*i} fill="none" stroke="#cbd5e1" strokeWidth="1.6"/>{Array.from({length:count},(_,j)=>{const t=2*Math.PI*j/count+i*.5;return <circle key={j} cx={190+(48+37*i)*Math.cos(t)} cy={185+(48+37*i)*Math.sin(t)} r={7} fill={paint("blue")} stroke="#1d4ed8"/>})}</g>)}
 <circle cx={190} cy={185} r={35} fill={paint("nucleus")} stroke="#9333ea" strokeWidth="2"/>{Array.from({length:a+b},(_,i)=>{const radius=30*Math.sqrt(i/Math.max(1,a+b));return <circle key={i} cx={190+Math.cos(i*2.4)*radius} cy={185+Math.sin(i*2.4)*radius} r={Math.min(7,34/Math.sqrt(Math.max(1,a+b)))} fill={i<a?paint("red"):paint("carbon")} opacity=".85"/>})}{label("Núcleo",190,189,11,"white")}
 <rect x={345} y={85} width={185} height={210} rx={12} fill="#f8fafc" stroke="#e2e8f0"/>
 {[[a+" protones",colors.red],[b+" neutrones","#64748b"],[(a-c)+" electrones",colors.blue],["Capas: "+rings.join(" · "),colors.purple]].map(([name,col],i)=><g key={i}><circle cx={360} cy={114+i*43} r={5} fill={String(col)}/>{label(String(name),439,119+i*43,14)}</g>)}
 {label("Modelo de Bohr simplificado · tamaños y distancias no a escala",280,337,11)}
 </g>
 }
 if(m.type==="molecule"){
 const mol=moleculeModel(a),points=projectMolecule(mol,b,c,d===1)
 return <g>{title(mol.formula+" · "+mol.geometry)}
 {d!==1&&mol.bonds.map(([i,j,n],idx)=>{const p=points[i],q=points[j],dx=q.x-p.x,dy=q.y-p.y,length=Math.max(1,Math.hypot(dx,dy));return <g key={idx}>{Array.from({length:n},(_,k)=>{const o=(k-(n-1)/2)*8;return line(p.x-dy/length*o,p.y+dx/length*o,q.x-dy/length*o,q.y+dx/length*o,"#64748b",n===1?9:5)})}</g>})}
 {[...points].sort((p,q)=>p.z-q.z).map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r={p.r} fill={paint(p.e==="H"?"hydrogen":p.e==="O"?"red":p.e==="N"?"blue":"carbon")} stroke="#64748b" strokeWidth=".8"/>{label(p.e,p.x,p.y+4,13,p.e==="H"?"#334155":"white")}</g>)}
 <rect x={415} y={70} width={120} height={100} rx={9} fill="#f8fafc" stroke="#cbd5e1"/>{line(425,120,525,120,"#94a3b8",1)}{line(475,80,475,160,"#94a3b8",1)}{label("Rotación 3D",475,63,12)}<circle cx={475+b/180*50} cy={120-c/90*40} r={5} fill={colors.green}/>
 {["C","H","O","N"].filter(e=>mol.atoms.some(p=>p.e===e)).map((e,i)=><g key={e}><circle cx={420} cy={200+i*25} r={7} fill={paint(e==="H"?"hydrogen":e==="O"?"red":e==="N"?"blue":"carbon")}/>{label(e,449,204+i*25,12)}</g>)}{label((d?"Espacio lleno":"Bolas y enlaces")+" · geometría esquemática, no coordenadas experimentales",280,337,11)}
 </g>
 }
 if(m.type==="reaction"){
 const q=reaction(a,b,c),max=reactionScale(a,b)
 return <g>{title("2 H₂ + O₂ → 2 H₂O")}{label("Limitante: "+q.limiting,135,55,13,colors.purple)}
 <rect x={55} y={100} width={455} height={190} rx={8} fill="#f8fafc"/>{Array.from({length:5},(_,i)=><g key={i}>{line(55,290-i*45,510,290-i*45,"#e2e8f0",1)}{label(f(max*i/4),36,294-i*45,9)}</g>)}
 {[["H₂",q.h,"blue",a],["O₂",q.o,"red",b],["H₂O",q.water,"green",0]].map(([name,value,color,initial],i)=>{const v=Number(value);return <g key={i}><rect x={100+i*140} y={290-Number(initial)/max*180} width={80} height={Number(initial)/max*180} rx={5} fill="none" stroke="#94a3b8" strokeDasharray="4 3"/><rect x={100+i*140} y={290-v/max*180} width={80} height={v/max*180} rx={5} fill={paint(String(color))}/>{label(f(v)+" mol",140+i*140,282-v/max*180,14)}{label(String(name),140+i*140,312,14)}</g>})}
 {line(55,290,510,290)}{label("Escala fija · contorno = cantidad inicial · balance ideal",280,337,11)}
 </g>
 }
 if(m.type==="cell"){
 const plant=a===1,descriptions=["Material genético","Intercambio selectivo","Producción de ATP",plant?"Fotosíntesis":"Síntesis de proteínas",plant?"Turgencia y reserva":"Medio de reacciones","Síntesis y transporte","Modifica y empaqueta"]
 const focus=(i:number)=>b===i?"#f59e0b":"#64748b",edge=(i:number)=>b===i?4:1.6
 return <g>{title(plant?"Célula vegetal · organización interna":"Célula animal · organización interna")}
 {plant?<g><rect x={43} y={65} width={324} height={245} rx={30} fill="#a7d9a2" stroke="#166534" strokeWidth="7"/><rect x={54} y={76} width={302} height={223} rx={24} fill={paint("cyto")} stroke={focus(1)} strokeWidth={edge(1)}/></g>:<path d="M42 175 C38 102 122 64 210 68 C305 65 372 113 368 193 C365 268 282 307 188 302 C101 308 47 259 42 175Z" fill={paint("cyto")} stroke={focus(1)} strokeWidth={edge(1)+2}/>}
 {Array.from({length:38},(_,i)=><circle key={"cyto"+i} cx={205+133*Math.cos(i*2.399)*Math.sqrt((i+.5)/38)} cy={185+100*Math.sin(i*2.399)*Math.sqrt((i+.5)/38)} r={2+i%3*.6} fill="#7dd3fc" opacity=".24"/>)}{plant&&<ellipse cx={253} cy={184} rx={77} ry={80} fill={paint("water")} stroke={focus(4)} strokeWidth={edge(4)}/>}
 {!plant&&b===4&&<ellipse cx={205} cy={185} rx={147} ry={100} fill="#fef3c7" opacity=".35"/>}
 <g><circle cx={141} cy={159} r={48} fill={paint("nucleus")} stroke={focus(0)} strokeWidth={edge(0)}/><circle cx={149} cy={150} r={15} fill={paint("purple")}/>{Array.from({length:9},(_,i)=><path key={i} d={`M${112+i*6} ${165+i%3*7} q8 -12 15 3`} stroke="#7c3aed" opacity=".5" fill="none" strokeWidth="1.5"/>)}{Array.from({length:12},(_,i)=><circle key={i} cx={141+47*Math.cos(i*Math.PI/6)} cy={159+47*Math.sin(i*Math.PI/6)} r={2.5} fill="#ddd6fe"/>)}</g>
 {[[100,242,-22],[173,258,15],[286,262,-24],[309,110,20]].map(([x,y,rot],i)=><g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}><ellipse rx={27} ry={13} fill={paint("amber")} stroke={focus(2)} strokeWidth={edge(2)}/><ellipse rx={23} ry={9} fill="none" stroke="#fef3c7" strokeWidth="1.5"/><path d="M-19 0 Q-13 -13 -7 0 T5 0 T17 0" stroke="#b45309" strokeWidth="2" fill="none"/></g>)}
 {plant?[[91,102],[232,94],[318,225]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y}) rotate(-15)`}><ellipse rx={29} ry={14} fill={paint("green")} stroke={focus(3)} strokeWidth={edge(3)}/>{[-12,0,12].map(q=><path key={q} d={`M${q-4} -7 v14 m4 -14 v14 m4 -14 v14`} stroke="#166534" opacity=".75"/>)}</g>):Array.from({length:30},(_,i)=><circle key={i} cx={211+(i*37)%130} cy={101+(i*29)%130} r={b===3?3.2:2.1} fill={b===3?"#f59e0b":"#64748b"}/>)}
 {[0,1,2,3].map(i=><g key={i}><path d={`M${176+i*3} ${116-i*6} C230 ${105-i*5} 238 ${144+i*6} 191 ${175+i*7}`} fill="none" stroke={b===5?"#f59e0b":"#818cf8"} strokeWidth="5" strokeLinecap="round"/>{Array.from({length:4},(_,j)=><circle key={j} cx={192+j*10} cy={114-i*5+j*3} r={2} fill="#475569"/>)}</g>)}
 {[0,1,2,3].map(i=><path key={i} d={`M228 ${219+i*7} Q249 ${204+i*9} 271 ${219+i*7}`} stroke={b===6?"#f59e0b":"#db2777"} strokeWidth={5} strokeLinecap="round" fill="none"/>)}{[0,1,2].map(i=><circle key={i} cx={278+i*9} cy={224-i*8} r={4} fill="#f9a8d4"/>)}
 {descriptions.map((desc,i)=><g key={i}><rect x={385} y={61+34*i} width={166} height={32} rx={6} fill={b===i?"#fef3c7":"#f8fafc"} stroke={b===i?"#f59e0b":"#e2e8f0"}/>{label(cellPartName(plant,i),468,74+34*i,10.6)}{label(desc,468,86+34*i,9)}</g>)}
 {label("Corte didáctico con profundidad visual · estructuras no a escala",280,337,11)}
 </g>
 }
 if(m.type==="osmosis"){
 const dir=osmoticDirection(a,b),sign=Math.sign(b-a),shift=sign*c*28
 return <g>{title("Ósmosis · "+dir)}
 <rect x={65} y={74} width={430} height={226} rx={14} fill="#f8fafc" stroke="#94a3b8"/>
 <path d={`M66 ${116+shift} H278 V299 H66Z`} fill={paint("water")}/><path d={`M282 ${116-shift} H494 V299 H282Z`} fill={paint("water")}/>
 {line(66,116+shift,278,116+shift,colors.blue,2)}{line(282,116-shift,494,116-shift,colors.blue,2)}
 {Array.from({length:20},(_,i)=><g key={i}><circle cx={274} cy={80+i*11} r={4} fill="#a78bfa"/><circle cx={286} cy={80+i*11} r={4} fill="#a78bfa"/></g>)}
 {[a,b].map((n,i)=>Array.from({length:n},(_,j)=><circle key={i+":"+j} cx={100+215*i+j%4*40} cy={164+Math.floor(j/4)*48} r={7} fill={paint("purple")} stroke="#7c3aed"/>))}
 {Array.from({length:10},(_,i)=>{const t=(i/10+c*.65)%1;return <circle key={i} cx={sign===0?180+i*22:280+sign*(t-.5)*210} cy={202+(i%3)*24} r={4} fill="#0284c7" opacity=".65"/>})}
 {sign!==0?arrow(280-sign*(38+c*28),147,280+sign*(38+c*28),147,colors.blue):<g>{arrow(225,146,335,146,colors.blue)}{arrow(335,160,225,160,colors.blue)}</g>}
 {label("Interior · "+a,166,99,13)}{label("Exterior · "+b,394,99,13)}<circle cx={134} cy={311} r={5} fill="#7c3aed"/>{label("Soluto retenido",190,315,12)}<circle cx={314} cy={311} r={4} fill="#0284c7"/>{label("Agua permeable",380,315,12)}{label("Cambio de niveles ilustrativo; no es un cálculo de equilibrio",280,337,11)}
 </g>
 }
 if(m.type==="mitosis"){
 const stage=Math.round(a)
 const chromosome=(x:number,y:number,rot=0)=><g transform={`translate(${x} ${y}) rotate(${rot})`} stroke="#7c3aed" strokeWidth="6" strokeLinecap="round"><path d="M-9 -17 L9 17 M9 -17 L-9 17"/></g>
 const chromatid=(x:number,y:number)=><path d={`M${x-9} ${y-12} L${x} ${y} L${x-9} ${y+12}`} fill="none" stroke="#7c3aed" strokeWidth={5}/>
 return <g>{title(mitosisStages[stage])}{label(mitosisDescriptions[stage],280,54,13,colors.purple)}
 {stage===4?<g>{[205,355].map(x=><g key={x}><ellipse cx={x} cy={182} rx={86} ry={103} fill="#dbeafe" stroke="#2563eb"/><circle cx={x} cy={182} r={38} fill="#c4b5fd"/>{[0,1,2].map(i=><g key={i}>{chromatid(x-14+i*15,182)}</g>)}</g>)}</g>:<g><ellipse cx={280} cy={182} rx={150} ry={115} fill={paint("cyto")} stroke="#2563eb" strokeWidth={2}/>
 {stage<2&&<circle cx={280} cy={182} r={65} fill={paint("nucleus")} stroke="#94a3b8" strokeDasharray={stage===1?"5 4":undefined}/>}
 {stage===0?<g>{Array.from({length:7},(_,i)=><path key={i} d={`M${237+i*8} ${150+i*8} q22 -25 42 0 t-32 22 t22 -10`} stroke="#7c3aed" opacity=".65" strokeWidth={2.3} fill="none"/>)}<circle cx={310} cy={159} r={11} fill={paint("purple")}/></g>:stage===1?[0,1,2].map(i=><g key={i}>{chromosome(245+i*35,185,i*25)}</g>):<g>{[0,1,2].map(i=><g key={i}>{line(155,182,280,145+i*35,"#94a3b8",1)}{line(405,182,280,145+i*35,"#94a3b8",1)}{stage===2?chromosome(280,145+i*35):<>{chromatid(220,145+i*35)}<g transform="translate(560 0) scale(-1 1)">{chromatid(220,145+i*35)}</g></>}</g>)}</g>}</g>}
 {line(90,311,470,311,"#94a3b8",2)}{["Interfase","Profase","Metafase","Anafase","Telofase"].map((name,i)=><g key={i}>{label(name,90+i*95,299,10,i===stage?colors.purple:"#64748b")}</g>)}{Array.from({length:5},(_,i)=><circle key={i} cx={90+i*95} cy={311} r={i===stage?6:3} fill={i===stage?colors.green:"#94a3b8"}/>)}{label("Esquema de tres cromosomas; no representa tiempos reales",280,337,12)}
 </g>
 }
 return title("Modelo no disponible")
 }
 return <g><ModelFrame width={w} height={h}/><svg width={w} height={h} viewBox="0 0 560 350" preserveAspectRatio="xMidYMid meet" overflow="hidden" aria-label={def?.label||"Simulación científica"}><defs>{[["blue","#bfdbfe","#2563eb","#1e40af"],["red","#fecaca","#ef4444","#991b1b"],["green","#bbf7d0","#22c55e","#166534"],["purple","#ddd6fe","#8b5cf6","#5b21b6"],["amber","#fef3c7","#f59e0b","#b45309"],["hydrogen","#ffffff","#e2e8f0","#94a3b8"],["carbon","#94a3b8","#475569","#0f172a"],["nucleus","#f5f3ff","#c4b5fd","#7c3aed"],["cyto","#ffffff","#e0f2fe","#bcd4e8"],["water","#eff6ff","#bfdbfe","#93c5fd"]].map(([name,light,mid,dark])=><radialGradient key={name} id={uid+"-"+name} cx="34%" cy="26%" r="85%"><stop offset="0%" stopColor={light}/><stop offset="55%" stopColor={mid}/><stop offset="100%" stopColor={dark}/></radialGradient>)}</defs><ScienceBackdrop subject={def?.subject}/>{skeletalImageMode(m)?<SkeletalImageScene model={m}/>:m.type==="skeleton"&&m.bioStyle!=="schematic"?<HumanAnatomyScene model={m} uid={uid}/>: (m.type==="heart"||m.type==="lung")&&m.bioStyle!=="schematic"?<CardioRespiratoryScene model={m} uid={uid}/>:m.type==="neuron"&&m.bioStyle!=="schematic"?<NeuralSignalingScene model={m} uid={uid}/>:m.type==="punnett"&&m.bioStyle!=="schematic"?<InheritanceScene model={m} uid={uid}/>:m.bioStyle!=="schematic"&&(m.type==="mitosis"||m.type==="meiosis")?<CellDivisionScene model={m} uid={uid}/>:m.bioStyle!=="schematic"&&m.type==="cell-space"?<><SpatialCellAtlas model={m} uid={uid}/><SpatialRotationControl model={m}/></>:imageCell(m)?<CellImageScene model={m}/>:m.type==="cell"&&m.c===1?<CellDetail model={m} uid={uid}/>:m.bioStyle!=="schematic"&&metabolismKinds.has(m.type)?<MetabolismScene model={m} uid={uid}/>:m.bioStyle!=="schematic"&&atlasKinds.has(m.type)?<BiologyAtlas model={m} uid={uid}/>:m.bioStyle!=="schematic"&&anatomyKinds.has(m.type)?<BiologyAnatomy model={m} uid={uid}/>:measurementKinds.has(m.type)?<LabMeasurementScene model={m}/>:spatialKinds.has(m.type)?<><SpatialScienceScene model={m}/><SpatialRotationControl model={m}/></>:advancedKinds.has(m.type)?<AdvancedScienceScene model={m}/>:body()}{track&&!(m.type==="meiosis"&&m.bioStyle!=="schematic")&&<g><rect x={track.x-10} y={track.y-14} width={track.length+20} height={28} rx={7} fill="white" opacity=".9"/>{line(track.x,track.y,track.x+track.length,track.y,"#94a3b8",2)}<circle cx={track.x+track.length*track.value/track.max} cy={track.y} r={5} fill={colors.green}/>{label(track.label,track.x+track.length/2,track.y-8,10)}</g>}</svg></g>
}
