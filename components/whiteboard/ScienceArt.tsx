import { AdvancedScienceScene } from "./AdvancedScienceScene"
import { advancedKinds } from "./advanced-science"
import { motion,force,wave,refraction,circuit,elements,shells,reaction,osmoticDirection,mitosisStages,scienceDefinition,scienceTrack } from "./science-models"
import type { MathModel } from "./smart-math"

const f=(n:number)=>Number(n.toFixed(2)).toString()
const colors={blue:"#2563eb",green:"#16a34a",orange:"#d97706",red:"#dc2626",purple:"#7c3aed"}
export function ScienceArt({model:m,width:w,height:h}:{model:MathModel;width:number;height:number}){
 const {a,b,c,d}=m,def=scienceDefinition(m.type),label=(s:string,x:number,y:number,size=14,fill="#0f172a")=><text x={x} y={y} fontSize={size} textAnchor="middle" fill={fill}>{s}</text>
 const title=(s:string,y=27)=>label(s,280,y,18)
 const line=(x1:number,y1:number,x2:number,y2:number,stroke="#64748b",sw=2)=><line {...{x1,y1,x2,y2,stroke}} strokeWidth={sw} strokeLinecap="round"/>
 const arrow=(x1:number,y1:number,x2:number,y2:number,color:string)=>{const t=Math.atan2(y2-y1,x2-x1);return <g>{line(x1,y1,x2,y2,color,3)}<path d={`M ${x2-9*Math.cos(t-.5)} ${y2-9*Math.sin(t-.5)} L ${x2} ${y2} L ${x2-9*Math.cos(t+.5)} ${y2-9*Math.sin(t+.5)}`} fill="none" stroke={color} strokeWidth={3}/></g>}
 const track=scienceTrack(m)
 const body=()=>{
 if(m.type==="motion"){
 const state=motion(a,b,c),samples=Array.from({length:101},(_,i)=>motion(a,b,i/10).x),range=Math.max(1,...samples.map(Math.abs)),pos=280+state.x/range*235
 return <g>{title(`x = ${f(state.x)} m · v = ${f(state.v)} m/s · t = ${f(c)} s`)}
 {line(35,110,525,110)}{Array.from({length:9},(_,i)=><g key={i}>{line(45+i*58.75,105,45+i*58.75,115)}{label(f(range*(i-4)/4),45+i*58.75,130,10)}</g>)}
 <rect x={pos-15} y={80} width={30} height={25} rx={5} fill={colors.blue}/><circle cx={pos-9} cy={108} r={5} fill="#334155"/><circle cx={pos+9} cy={108} r={5} fill="#334155"/>
 {line(42,235,525,235)}{line(42,155,42,310)}<path d={samples.map((v,i)=>(i?"L":"M")+" "+(42+i*4.83)+" "+(235-v/range*70)).join(" ")} fill="none" stroke={colors.blue} strokeWidth={2.5}/><circle cx={42+c*48.3} cy={235-state.x/range*70} r={6} fill={colors.red}/>{label("Posición frente al tiempo (0–10 s)",280,335)}
 </g>
 }
 if(m.type==="forces"){
 const net=b-c,acc=force(a,b,c)
 return <g>{title(`F neta = ${f(net)} N · a = ${f(acc)} m/s²`)}
 {line(35,245,525,245)}<rect x={220} y={140} width={120} height={105} rx={10} fill="#dbeafe" stroke={colors.blue} strokeWidth={3}/>{label(f(a)+" kg",280,195,22)}
 {b>0&&arrow(340,168,340+b*1.6,168,colors.blue)}{label(f(b)+" N",405,145,14,colors.blue)}
 {c>0&&arrow(220,215,220-c*1.6,215,colors.orange)}{label(f(c)+" N",155,195,14,colors.orange)}
 {net!==0&&arrow(280,285,280+net*1.8,285,colors.green)}{label("F neta = F aplicada − F opuesta",280,330)}
 </g>
 }
 if(m.type==="wave"){
 const path=Array.from({length:201},(_,i)=>{const x=i/20;return (i?"L":"M")+" "+(40+x*48)+" "+(180-38*wave(a,b,c,d,x))}).join(" ")
 return <g>{title(`v = λf = ${f(b*c)} m/s · t = ${f(d)} s`)}{line(40,180,520,180)}{line(40,55,40,305)}
 <path d={path} stroke={colors.blue} strokeWidth={3} fill="none"/>{line(40,315,40+b*48,315,colors.green,3)}{label("λ = "+f(b)+" m",40+b*24,335,12)}
 </g>
 }
 if(m.type==="refraction"){
 const theta=c*Math.PI/180,r=refraction(a,b,c),t=r===null?0:r*Math.PI/180
 return <g><rect x={20} y={175} width={520} height={155} fill="#dbeafe"/>{title(r===null?"Reflexión interna total":`Ángulo refractado = ${f(r)}°`)}{line(20,175,540,175)}<path d="M280 50 V325" stroke="#64748b" strokeDasharray="6 5"/>
 {arrow(280-120*Math.sin(theta),175-120*Math.cos(theta),280,175,colors.red)}{arrow(280,175,280+120*Math.sin(theta),175-120*Math.cos(theta),colors.orange)}
 {r!==null&&arrow(280,175,280+130*Math.sin(t),175+130*Math.cos(t),colors.green)}
 {label("n₁ = "+f(a),75,65)}{label("n₂ = "+f(b),75,310)}{label("Ley de Snell: n₁ sen θ₁ = n₂ sen θ₂",280,340,12)}
 </g>
 }
 if(m.type==="circuit"){
 const q=circuit(a,b,c)
 return <g>{title(`I = ${f(q.i)} A · P = ${f(q.p)} W`)}<path d="M90 105 H145 M215 105 H345 M415 105 H470 V265 H90 V205 M90 165 V105" fill="none" stroke="#334155" strokeWidth="3"/>
 <rect x={145} y={88} width={70} height={34} rx={4} fill="#fef3c7" stroke="#a16207"/><rect x={345} y={88} width={70} height={34} rx={4} fill="#fef3c7" stroke="#a16207"/>
 {label(f(b)+" Ω",180,111)}{label(f(c)+" Ω",380,111)}{line(65,165,115,165,"#334155",4)}{line(76,205,104,205,"#334155",4)}{label(f(a)+" V",150,190)}
 {q.i>0&&arrow(350,265,260,265,colors.blue)}{label("Caídas de tensión: "+f(q.v1)+" V + "+f(q.v2)+" V",280,310)}
 </g>
 }
 if(m.type==="atom"){
 const rings=shells(a,c)
 return <g>{title(`${elements[a]} · Z = ${a} · A = ${a+b} · carga = ${c}`)}
 {rings.map((count,i)=><g key={i}><circle cx={280} cy={185} r={48+37*i} fill="none" stroke="#94a3b8"/>{Array.from({length:count},(_,j)=>{const t=2*Math.PI*j/count;return <circle key={j} cx={280+(48+37*i)*Math.cos(t)} cy={185+(48+37*i)*Math.sin(t)} r={5} fill={colors.blue}/>})}</g>)}
 <circle cx={280} cy={185} r={34} fill="#fee2e2" stroke={colors.red}/>{label(a+" p⁺",280,181,13)}{label(b+" n⁰",280,199,13)}
 {label(`Electrones: ${a-c} · Modelo de capas simplificado, no orbitales`,280,337,12)}
 </g>
 }
 if(m.type==="molecule"){
 const angle=104.5*Math.PI/360,k=1/Math.sqrt(3)
 const atoms=a===0?[{x:0,y:0,z:0,e:"O"},{x:Math.sin(angle),y:-Math.cos(angle),z:0,e:"H"},{x:-Math.sin(angle),y:-Math.cos(angle),z:0,e:"H"}]:a===1?[{x:0,y:0,z:0,e:"C"},{x:1,y:0,z:0,e:"O"},{x:-1,y:0,z:0,e:"O"}]:[{x:0,y:0,z:0,e:"C"},...[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(([x,y,z])=>({x:x*k,y:y*k,z:z*k,e:"H"}))]
 const ry=b*Math.PI/180,rx=c*Math.PI/180
 const points=atoms.map(p=>{const x=p.x*Math.cos(ry)+p.z*Math.sin(ry),z=-p.x*Math.sin(ry)+p.z*Math.cos(ry),y=p.y*Math.cos(rx)-z*Math.sin(rx);return {x:280+112*x,y:180-112*y,z:p.y*Math.sin(rx)+z*Math.cos(rx),e:p.e}})
 const palette:Record<string,string>={O:"#ef4444",C:"#334155",H:"#f1f5f9"}
 return <g>{title(["H₂O · angular (104,5°)","CO₂ · lineal (180°)","CH₄ · tetraédrica (109,5°)"][a])}
 {points.slice(1).map((p,i)=><g key={i}>{line(280,180,p.x,p.y,"#94a3b8",a===1?11:8)}{a===1&&line(280,184,p.x,p.y+4,"#334155",2)}</g>)}
 {[...points].sort((p,q)=>p.z-q.z).map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r={(p.e==="H"?19:29)*(1+p.z*.15)} fill={palette[p.e]} stroke="#64748b" strokeWidth={1.5}/><circle cx={p.x-7} cy={p.y-8} r={7} fill="white" opacity=".35"/>{label(p.e,p.x,p.y+5,14,p.e==="H"?"#334155":"white")}</g>)}
 {label("Modelo de bolas y enlaces; no está a escala",280,337,12)}<rect x={415} y={70} width={120} height={100} rx={8} fill="#f1f5f9" stroke="#cbd5e1"/>{line(425,120,525,120,"#94a3b8",1)}{line(475,80,475,160,"#94a3b8",1)}{label("Giro táctil",475,63,12)}<circle cx={475+b/180*50} cy={120-c/90*40} r={5} fill={colors.green}/>
 </g>
 }
 if(m.type==="reaction"){
 const q=reaction(a,b,c),max=Math.max(1,a,b,q.water)
 return <g>{title("2 H₂ + O₂ → 2 H₂O")}{title("Limitante: "+q.limiting,53)}
 {[["H₂",q.h,colors.blue],["O₂",q.o,colors.red],["H₂O",q.water,colors.green]].map(([name,value,color],i)=>{const v=Number(value);return <g key={i}><rect x={100+i*140} y={290-v/max*195} width={80} height={v/max*195} rx={4} fill={String(color)}/>{label(f(v)+" mol",140+i*140,282-v/max*195)}{label(String(name),140+i*140,312)}</g>})}
 {line(55,290,510,290)}{label("Balance estequiométrico ideal; sin cinética",280,337,12)}
 </g>
 }
 if(m.type==="cell"){
 const plant=a===1,parts=[["Núcleo","Contiene ADN"],["Membrana","Regula intercambio"],["Mitocondria","Respiración celular"],[plant?"Cloroplasto":"Ribosomas",plant?"Fotosíntesis":"Síntesis de proteínas"],[plant?"Vacuola central":"Citoplasma",plant?"Almacenamiento y turgencia":"Medio de reacciones celulares"]]
 const focus=(i:number)=>b===i?colors.orange:"#64748b"
 return <g>{title(plant?"Célula vegetal":"Célula animal")}
 {plant?<rect x={55} y={62} width={315} height={235} rx={27} fill="#bbf7d0" stroke="#15803d" strokeWidth={9}/>:<ellipse cx={210} cy={180} rx={156} ry={116} fill="#fce7f3" stroke={focus(1)} strokeWidth={5}/>}
 {plant&&<rect x={65} y={72} width={295} height={215} rx={20} fill="#dcfce7" stroke={focus(1)} strokeWidth={3}/>}
 {plant&&<ellipse cx={251} cy={177} rx={80} ry={79} fill="#bfdbfe" stroke={focus(4)} strokeWidth={3}/>}
 <circle cx={142} cy={150} r={42} fill="#c4b5fd" stroke={focus(0)} strokeWidth={4}/><circle cx={152} cy={142} r={13} fill="#7c3aed"/>
 {[0,1,2].map(i=><g key={i} transform={`translate(${100+i*62} ${237-i%2*25}) rotate(-20)`}><ellipse rx={24} ry={12} fill="#fdba74" stroke={focus(2)} strokeWidth={2}/><path d="M-16 0 Q-10 -10 -4 0 T8 0 T20 0" stroke="#c2410c" fill="none"/></g>)}
 {plant?[0,1,2].map(i=><g key={i}><ellipse cx={85+i*67} cy={91} rx={23} ry={11} fill="#4ade80" stroke={focus(3)} strokeWidth={2}/><path d={`M${70+i*67} 91 h30`} stroke="#166534"/></g>):Array.from({length:15},(_,i)=><circle key={i} cx={205+(i%5)*23} cy={110+Math.floor(i/5)*32} r={3} fill={b===3?colors.orange:"#64748b"}/>)}
 {parts.map(([name,desc],i)=><g key={i}><rect x={385} y={72+48*i} width={163} height={42} rx={6} fill={b===i?"#fef3c7":"#f8fafc"}/>{label(name,466,87+48*i,12)}{label(desc,466,103+48*i,9)}</g>)}
 {label("Esquema didáctico; organelos no a escala",280,337,12)}
 </g>
 }
 if(m.type==="osmosis"){
 const dir=osmoticDirection(a,b),sign=Math.sign(b-a)
 return <g>{title(dir)}<rect x={65} y={65} width={430} height={235} rx={12} fill="#e0f2fe" stroke="#64748b"/><path d="M280 65 V300" stroke="#2563eb" strokeWidth="4" strokeDasharray="6 6"/>
 {[a,b].map((n,i)=>Array.from({length:n},(_,j)=><circle key={i+":"+j} cx={100+215*i+j%4*40} cy={105+Math.floor(j/4)*56} r={6} fill="#7c3aed"/>))}
 {sign!==0&&arrow(280-sign*(40+c*65),185,280+sign*(40+c*65),185,colors.blue)}{label("Interior: "+a,172,90)}{label("Exterior: "+b,388,90)}
 {label("Flujo neto cualitativo hacia mayor concentración de soluto",280,337,12)}
 </g>
 }
 if(m.type==="mitosis"){
 const stage=Math.round(a)
 const chromosome=(x:number,y:number,rot=0)=><g transform={`translate(${x} ${y}) rotate(${rot})`} stroke="#7c3aed" strokeWidth="6" strokeLinecap="round"><path d="M-9 -17 L9 17 M9 -17 L-9 17"/></g>
 const chromatid=(x:number,y:number)=><path d={`M${x-9} ${y-12} L${x} ${y} L${x-9} ${y+12}`} fill="none" stroke="#7c3aed" strokeWidth={5}/>
 return <g>{title(mitosisStages[stage])}
 {stage===4?<g>{[205,355].map(x=><g key={x}><ellipse cx={x} cy={182} rx={86} ry={103} fill="#dbeafe" stroke="#2563eb"/><circle cx={x} cy={182} r={38} fill="#c4b5fd"/>{[0,1,2].map(i=><g key={i}>{chromatid(x-14+i*15,182)}</g>)}</g>)}</g>:<g><ellipse cx={280} cy={182} rx={150} ry={115} fill="#dbeafe" stroke="#2563eb" strokeWidth={2}/>
 {stage<2&&<circle cx={280} cy={182} r={65} fill="#ede9fe" stroke="#94a3b8" strokeDasharray={stage===1?"5 4":undefined}/>}
 {stage===0?<path d="M245 165 q35 -30 70 5 t-65 25 t55 15" stroke="#7c3aed" strokeWidth={3} fill="none"/>:stage===1?[0,1,2].map(i=><g key={i}>{chromosome(245+i*35,185,i*25)}</g>):<g>{[0,1,2].map(i=><g key={i}>{line(155,182,280,145+i*35,"#94a3b8",1)}{line(405,182,280,145+i*35,"#94a3b8",1)}{stage===2?chromosome(280,145+i*35):<>{chromatid(220,145+i*35)}<g transform="translate(560 0) scale(-1 1)">{chromatid(220,145+i*35)}</g></>}</g>)}</g>}</g>}
 {line(90,311,470,311,"#94a3b8",2)}{Array.from({length:5},(_,i)=><circle key={i} cx={90+i*95} cy={311} r={i===stage?6:3} fill={i===stage?colors.green:"#94a3b8"}/>)}{label("Esquema de tres cromosomas; no representa tiempos reales",280,337,12)}
 </g>
 }
 return title("Modelo no disponible")
 }
 return <g><rect width={w} height={h} rx={14} fill="#ffffff" stroke="#cbd5e1"/><svg width={w} height={h} viewBox="0 0 560 350" preserveAspectRatio="xMidYMid meet" overflow="hidden" aria-label={def?.label||"Simulación científica"}>{advancedKinds.has(m.type)?<AdvancedScienceScene model={m}/>:body()}{track&&<g><rect x={track.x-10} y={track.y-14} width={track.length+20} height={28} rx={7} fill="white" opacity=".9"/>{line(track.x,track.y,track.x+track.length,track.y,"#94a3b8",2)}<circle cx={track.x+track.length*track.value/track.max} cy={track.y} r={5} fill={colors.green}/>{label(track.label,track.x+track.length/2,track.y-8,10)}</g>}</svg></g>
}
