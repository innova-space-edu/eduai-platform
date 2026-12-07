import { SceneText, PlotGrid } from "./model-visuals"
import React from "react"
import { projectile,pendulum,spring,friction,lens,parallel,field,orbit,magnetic,dilution,kinetics,punnett,neutralization,massBalance,respiration } from "./advanced-science"
import type { MathModel } from "./smart-math"
const f=(v:number)=>Number(v.toPrecision(4)).toString()
const blue="#2563eb",green="#16a34a",red="#dc2626",orange="#d97706",purple="#7c3aed"
export function AdvancedScienceScene({model:m}:{model:MathModel}){
 const {a,b,c,d}=m
 const label=(s:string,x:number,y:number,size=13,color="#0f172a")=><SceneText text={s} x={x} y={y} size={size} color={color} available={Math.max(65,Math.min(520,2*Math.min(x,560-x)-8))} weight={y<=27?700:400}/>
 const title=(s:string)=>label(s,280,25,17)
 const footer=(s:string)=>label(s,280,338,12)
 const line=(x1:number,y1:number,x2:number,y2:number,color="#64748b",width=2)=><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round"/>
 const arrow=(x1:number,y1:number,x2:number,y2:number,color=blue)=>{const t=Math.atan2(y2-y1,x2-x1);return <g>{line(x1,y1,x2,y2,color,2.5)}<path d={`M${x2-8*Math.cos(t-.5)} ${y2-8*Math.sin(t-.5)} L${x2} ${y2} L${x2-8*Math.cos(t+.5)} ${y2-8*Math.sin(t+.5)}`} fill="none" stroke={color} strokeWidth={2.5}/></g>}
 const path=(fn:(t:number)=>[number,number],color=blue,n=100)=><path d={Array.from({length:n+1},(_,i)=>{const p=fn(i/n);return (i?"L":"M")+p[0]+" "+p[1]}).join(" ")} fill="none" stroke={color} strokeWidth={2.5}/>
 const bar=(x:number,y:number,width:number,value:number,color:string,name:string)=><g><rect x={x} y={y} width={width} height={15} rx={4} fill="#e2e8f0"/><rect x={x} y={y} width={width*Math.max(0,Math.min(1,value))} height={15} rx={4} fill={color}/>{label(name,x+width/2,y-5,12)}</g>
 if(m.type==="projectile"){
  const s=projectile(a,b,c,d),scale=Math.min(460/Math.max(1,s.range),205/Math.max(1,s.peak)),sx=scale,sy=scale,coord=(t:number):[number,number]=>{const p=projectile(a,b,c,t);return [45+p.x*sx,295-p.y*sy]}
  const p=coord(d)
  return <g>{title("Tiro parabólico · sin resistencia del aire")}<PlotGrid x={45} y={90} width={460} height={205} xMax={460/sx} yMax={205/sy} xLabel="Distancia horizontal (m)" yLabel="Altura (m)"/>{path(coord)}{line(p[0],p[1],p[0],295,"#94a3b8",1)}<circle cx={p[0]} cy={p[1]} r={8} fill={red}/>{label("t = "+f(s.time)+" s",95,70)}{footer("x = "+f(s.x)+" m · y = "+f(s.y)+" m · alcance = "+f(s.range)+" m · escala uniforme")}</g>
 }
 if(m.type==="pendulum"){
  const s=pendulum(a,b,c),length=65+a*50,x=280+length*Math.sin(s.angle),y=80+length*Math.cos(s.angle)
  return <g>{title("Péndulo · aproximación de ángulo pequeño")}<rect x={225} y={73} width={110} height={8} rx={3} fill="#475569"/>{line(280,80,280,300,"#cbd5e1")}<path d={`M${280-length*Math.sin(b*Math.PI/180)} ${80+length*Math.cos(b*Math.PI/180)} A${length} ${length} 0 0 0 ${280+length*Math.sin(b*Math.PI/180)} ${80+length*Math.cos(b*Math.PI/180)}`} fill="none" stroke="#94a3b8" strokeDasharray="4 4"/>{line(280,80,x,y,blue,3)}<circle cx={280} cy={80} r={5} fill="#334155"/><circle cx={x} cy={y} r={16} fill={orange} stroke="#92400e"/><circle cx={x-5} cy={y-5} r={4} fill="white" opacity=".65"/>{label("L = "+f(a)+" m",230,130,12)}{footer("T = "+f(s.period)+" s · θ = "+f(s.angle*180/Math.PI)+"°")}</g>
 }
 if(m.type==="spring"){
  const s=spring(a,b,c,d),x=300+s.x*200,total=s.potential+s.kinetic
  return <g>{title("Oscilador armónico y conservación de energía")}{line(55,100,55,215,"#334155",5)}<path d={"M55 155 "+Array.from({length:20},(_,i)=>"L"+(60+(x-100)*i/19)+" "+(155+(i%2?15:-15))).join(" ")+" L"+(x-30)+" 155"} stroke={blue} strokeWidth={3} fill="none"/><rect x={x-30} y={125} width={60} height={60} rx={5} fill="#93c5fd" stroke={blue}/>{label(a+" kg",x,160,13)}{line(45,186,520,186,"#94a3b8",2)}{line(300,195,300,208,"#64748b")}{label("Equilibrio",300,221,10)}
  {bar(80,235,400,s.potential/total,orange,"E potencial "+f(s.potential)+" J")}{bar(80,280,400,s.kinetic/total,green,"E cinética "+f(s.kinetic)+" J")}{footer("E total = "+f(total)+" J · T = "+f(s.period)+" s")}</g>
 }
 if(m.type==="friction"){
  const s=friction(a,b,c,d),max=Math.max(1,friction(a,b,c,10).x),x=60+410*s.x/max
  return <g>{title("Fricción sobre una superficie horizontal")}{line(30,230,530,230,"#334155",3)}{Array.from({length:25},(_,i)=><path key={i} d={`M${35+i*20} 230 l-8 12`} stroke="#94a3b8"/>)}<rect x={x-28} y={172} width={56} height={58} rx={5} fill="#bfdbfe" stroke={blue}/>{s.v>0&&arrow(x,158,x-Math.min(70,s.force*2),158,red)}{label("v = "+f(s.v)+" m/s",280,125,18)}{label("μ = "+f(b)+" · m = "+f(a)+" kg",280,90,13)}{line(60,267,470,267,"#64748b")}{Array.from({length:5},(_,i)=><g key={i}>{line(60+i*102.5,263,60+i*102.5,271,"#64748b",1)}{label(f(max*i/4),60+i*102.5,285,10)}</g>)}{label("Posición (m)",280,304,11)}{footer("F cinética = "+f(s.force)+" N durante deslizamiento · x = "+f(s.x)+" m")}</g>
 }
 if(m.type==="interference"||m.type==="standing"){
  const standing=m.type==="standing",u=(t:number)=>standing?c*Math.sin(a*Math.PI*t)*Math.cos(2*Math.PI*d):a*Math.sin(2*Math.PI*(t*10/b-d)),v=(t:number)=>a*Math.sin(2*Math.PI*(t*10/b-d)+c*Math.PI/180)
  return <g>{title(standing?"Onda estacionaria · extremos fijos":"Superposición de dos ondas")}<rect x={35} y={72} width={490} height={96} rx={5} fill="white" stroke="#e2e8f0"/><rect x={35} y={188} width={490} height={124} rx={5} fill="white" stroke="#e2e8f0"/>{line(35,120,525,120)}{line(35,250,525,250)}{label(standing?"Perfil instantáneo":"Onda 1 (azul) + onda 2 (naranja)",150,67,11)}{label(standing?"Nodos y vientres":"Onda resultante",125,184,11)}{path(t=>[35+490*t,120-23*u(t)],blue)}{!standing&&path(t=>[35+490*t,120-23*v(t)],orange)}{path(t=>[35+490*t,250-23*(standing?u(t):u(t)+v(t))],green)}{footer(standing?"λ = "+f(2*b/a)+" m · modo normal "+a:"Amplitud resultante = "+f(2*a*Math.abs(Math.cos(c*Math.PI/360))))}</g>
 }
 if(m.type==="lens"){
 const focal=d?-a:a,s=lens(focal,b,c),scale=Math.min(3.4,215/Math.max(b,Math.abs(s?.image||0),a)),ys=Math.min(10,92/Math.max(c,Math.abs(s?.height||0))),ox=280,oy=205,obj=ox-b*scale,top=oy-c*ys
 const slope1=(oy-top)/(focal*scale),slope2=(oy-top)/(b*scale)
 const ray=(y:number,slope:number,col:string)=>{const dx=Math.min(245,slope>0?(310-y)/slope:slope<0?(y-78)/(-slope):245);return line(ox,y,ox+Math.max(0,dx),y+Math.max(0,dx)*slope,col)}
 return <g>{title(d?"Lente divergente":"Lente convergente")}{line(30,oy,530,oy)}<path d={d?"M265 80 Q285 195 265 310 H295 Q275 195 295 80Z":"M280 80 Q245 195 280 310 Q315 195 280 80Z"} fill="#dbeafe" stroke={blue} strokeWidth="2" opacity=".85"/>{arrow(obj,oy,obj,top,green)}{[-1,1].map(k=><g key={k}><circle cx={ox+k*a*scale} cy={oy} r={4} fill={orange}/>{label("F",ox+k*a*scale,oy+18,11)}</g>)}{line(obj,top,ox,top,red)}{line(obj,top,ox,oy,purple)}{ray(top,slope1,red)}{ray(oy,slope2,purple)}
 {s&&<g>{s.image<0&&<g strokeDasharray="5 4">{line(ox,top,ox+s.image*scale,oy-s.height*ys,red)}{line(ox,oy,ox+s.image*scale,oy-s.height*ys,purple)}</g>}{arrow(ox+s.image*scale,oy,ox+s.image*scale,oy-s.height*ys,orange)}</g>}{footer(s?"Imagen "+(s.image>0?"real":"virtual")+" · di = "+f(s.image)+" cm · M = "+f(s.magnification):"Objeto en el foco: imagen al infinito")}</g>
 }
 if(m.type==="parallel"){
  const s=parallel(a,b,c)
  return <g>{title("Resistencias en paralelo")}{line(100,105,460,105)}{line(100,270,460,270)}{[170,390].map((x,i)=><g key={i}>{line(x,105,x,160)}{line(x,207,x,270)}<rect x={x-25} y={160} width={50} height={47} fill="#fef3c7" stroke={orange}/>{label((i?c:b)+" Ω",x,189)}{label("I = "+f(i?s.i2:s.i1)+" A",x,235)}</g>)}{line(100,105,100,165)}{line(100,210,100,270)}{line(80,165,120,165)}{line(88,210,112,210)}{label(a+" V",62,190)}{label("+",78,155,12)}{label("−",78,223,12)}{a>0&&<g>{arrow(120,105,153,105,blue)}{arrow(220,105,255,105,blue)}{arrow(170,120,170,146,blue)}{arrow(390,120,390,146,blue)}</g>}{footer("Req = "+f(s.r)+" Ω · I total = "+f(s.total)+" A")}</g>
 }
 if(m.type==="electric-field"){
  const s=field(a,b,c,d)
  return <g>{title("Campo eléctrico · cargas puntuales")}{Array.from({length:7},(_,i)=>Array.from({length:11},(_,j)=>{const x=(j-5)*.8,y=(i-3)*.55,E=field(a,b,c,x,y);if(!E)return null;const norm=Math.hypot(E.ex,E.ey);return norm>0?<g key={i+":"+j}>{arrow(280+56*x,187-55*y,280+56*x+17*E.ex/norm,187-55*y-17*E.ey/norm,"#94a3b8")}</g>:null}))}{[a,b].map((q,i)=><g key={i}><circle cx={280+(i?1:-1)*c*28} cy={187} r={16} fill={q>0?red:q<0?blue:"#94a3b8"}/>{label(String(q),280+(i?1:-1)*c*28,192,13,"white")}{label((q>0?"+":"")+q+" μC",280+(i?1:-1)*c*28,219,11)}</g>)}<circle cx={280+d*56} cy={187} r={6} fill={green}/>{footer(s?"Eₓ = "+f(s.ex)+" N/C en el punto verde":"Punto demasiado próximo a una carga")}</g>
 }
 if(m.type==="gravity"){
  const s=orbit(a,b),r=45+b*9,t=c*Math.PI/180
  return <g>{title("Órbita circular ideal · masa central fija")}<circle cx={280} cy={185} r={r} fill="none" stroke="#94a3b8" strokeDasharray="5 5"/><circle cx={280} cy={185} r={20+Math.cbrt(a)*8} fill="#60a5fa" stroke={blue}/><circle cx={280+r*Math.cos(t)} cy={185+r*Math.sin(t)} r={9} fill={orange} stroke="#92400e"/>{arrow(280+r*Math.cos(t),185+r*Math.sin(t),280+r*Math.cos(t)-30*Math.sin(t),185+r*Math.sin(t)+30*Math.cos(t),green)}{label("v tangencial",105,106,12,green)}{label("a centrípeta",105,126,12,red)}{arrow(280+r*Math.cos(t),185+r*Math.sin(t),280+(r-30)*Math.cos(t),185+(r-30)*Math.sin(t),red)}{footer("v = "+f(s.speed/1000)+" km/s · T = "+f(s.period/3600)+" h")}</g>
 }
 if(m.type==="magnetism"){
  return <g>{title("Campo magnético de un hilo rectilíneo ideal")}{[32,62,92,122].map(r=><circle key={r} cx={280} cy={185} r={r} fill="none" stroke={a===0?"#cbd5e1":blue} strokeDasharray="6 3"/>)}<circle cx={280} cy={185} r={18} fill="#e2e8f0" stroke="#334155"/>{label(a>0?"⊙":a<0?"⊗":"0",280,191,24)}{a!==0&&arrow(280,93,280+(a>0?40:-40),93,blue)}<circle cx={280+b*5} cy={185} r={6} fill={green}/>{footer("B = "+f(Math.abs(magnetic(a,b))*1e6)+" μT · sentido según regla de la mano derecha")}</g>
 }
 if(m.type==="ph"){
  const colors=["#b91c1c","#ef4444","#f97316","#f59e0b","#eab308","#84cc16","#65a30d","#16a34a","#0d9488","#0891b2","#2563eb","#4338ca","#6d28d9","#7e22ce","#581c87"]
  return <g>{title("Escala de pH · solución acuosa ideal a 25 °C")}{label("Ácido",100,92,12,"#b91c1c")}{label("Neutro",280,92,12,"#166534")}{label("Básico",460,92,12,"#4338ca")}{colors.map((color,i)=><g key={i}><rect x={40+i*32} y={105} width={32} height={35} fill={color}/>{label(String(i),56+i*32,157,11)}</g>)}<path d={`M${56+a*32} 98 l-7 -13 h14Z`} fill="#0f172a"/><path d="M215 182 V280 Q215 295 230 295 H330 Q345 295 345 280 V182" fill="none" stroke="#64748b" strokeWidth={3}/><rect x={219} y={210} width={122} height={81} rx={5} fill={colors[Math.round(a)]} opacity=".7"/>{footer("pH "+f(a)+" · [H₃O⁺] ≈ "+(10**(-a)).toExponential(2)+" mol/L · "+(a<7?"ácido":a>7?"básico":"neutro"))}</g>
 }
 if(m.type==="dilution"){
  const s=dilution(a,b,c)
  return <g>{title("Dilución: conservación de cantidad de soluto")}{[b,s.volume].map((vol,i)=><g key={i}><path d={`M${125+i*235} 90 v200 h90 V90`} fill="none" stroke="#64748b" strokeWidth={3}/><rect x={128+i*235} y={287-vol*.6} width={84} height={vol*.6} fill="#60a5fa" opacity={i?.25+.65*s.concentration/a:.9}/>{label(vol+" mL",170+i*235,310)}{Array.from({length:12},(_,j)=><circle key={j} cx={140+i*235+j%4*19} cy={284-(Math.floor(j/4)+.5)*vol*.18} r={3} fill={blue}/>)}</g>)}{arrow(235,180,345,180,green)}{label("+ "+c+" mL agua",290,165)}{label("C inicial: "+f(a)+" mol/L",170,76,12)}{label("C final: "+f(s.concentration)+" mol/L",405,76,12)}{footer("n = "+f(s.moles)+" mol · concentración final = "+f(s.concentration)+" mol/L")}</g>
 }
 if(m.type==="kinetics"){
  const current=kinetics(a,b,c)
  return <g>{title("Cinética de primer orden: [A] = [A]₀ e⁻ᵏᵗ")}<PlotGrid x={50} y={95} width={470} height={195} xMax={20} yMax={a} xLabel="Tiempo (s)" yLabel="[A] (mol/L)"/>{path(t=>[50+470*t,290-195*kinetics(a,b,20*t)/a])}{line(50+470*c/20,95,50+470*c/20,290,"#94a3b8",1)}<circle cx={50+470*c/20} cy={290-195*current/a} r={7} fill={green}/>{footer("[A] = "+f(current)+" mol/L · t½ = "+f(Math.LN2/b)+" s")}</g>
 }
 if(m.type==="bonding"){
  return <g>{title(["Enlace iónico · transferencia idealizada","Enlace covalente · par compartido","Enlace metálico · electrones deslocalizados"][a])}{a===2?<g>{Array.from({length:12},(_,i)=><g key={i}><circle cx={135+i%4*95} cy={120+Math.floor(i/4)*65} r={23} fill="#bfdbfe" stroke={blue}/>{label("+",135+i%4*95,125+Math.floor(i/4)*65,18)}</g>)}{Array.from({length:16},(_,i)=><circle key={i} cx={100+((i*53+b*80)%360)} cy={95+(i*37)%170} r={4} fill={purple}/>)}</g>:<g><circle cx={195} cy={183} r={68} fill="#bfdbfe" fillOpacity=".6" stroke={blue}/><circle cx={365} cy={183} r={68} fill="#fecaca" fillOpacity=".6" stroke={red}/>{label(a===0?(b>.95?"Na⁺":"Na"):"H",195,188,22)}{label(a===0?(b>.95?"Cl⁻":"Cl"):"H",365,188,22)}{a===0?<circle cx={245+b*70} cy={183} r={7} fill={purple}/>:<g><circle cx={245+b*30} cy={175} r={6} fill={purple}/><circle cx={315-b*30} cy={191} r={6} fill={purple}/></g>}</g>}{footer("Representación conceptual; no muestra orbitales ni escalas reales")}</g>
 }
 if(m.type==="heart"){
  const beat=1-.08*Math.cos(2*Math.PI*c)
  return <g>{title("Corazón · circulación y ciclo cardíaco")}<g transform={`translate(280 185) scale(${beat})`}><path d="M35 -78 V-117 Q35 -135 65 -135 H92" stroke="#ef4444" strokeWidth="20" strokeLinecap="round" fill="none"/><path d="M-48 -72 V-116" stroke="#60a5fa" strokeWidth="18" strokeLinecap="round"/><path d="M-24 -10 V-85 Q-24 -104 -54 -104 H-95" stroke="#60a5fa" strokeWidth="14" fill="none" strokeLinecap="round"/><path d="M0 115 C-100 42 -145 -30 -95 -83 C-60 -115 -10 -100 0 -65 C30 -110 85 -115 105 -60 C145 15 75 77 0 115Z" fill="#fee2e2" stroke="#991b1b" strokeWidth="3"/><path d="M-6 -66 V82 M-85 -16 H-6 M8 -16 H87" stroke="#991b1b" strokeWidth="3"/><ellipse cx={-48} cy={-46} rx={36} ry={28} fill="#93c5fd"/><ellipse cx={-48} cy={30} rx={36} ry={45} fill="#60a5fa"/><ellipse cx={49} cy={-46} rx={36} ry={28} fill="#fca5a5"/><ellipse cx={49} cy={30} rx={36} ry={45} fill="#f87171"/>{label("AD",-48,-42)}{label("VD",-48,34)}{label("AI",49,-42)}{label("VI",49,34)}{arrow(-48,-25,-48,8,blue)}{arrow(49,-25,49,8,red)}</g>{label("Vena cava / AD",97,96,12,blue)}{label("AD: aurícula derecha",90,130,10,blue)}{label("VD: ventrículo derecho",90,145,10,blue)}{label("AI: aurícula izquierda",470,130,10,red)}{label("VI: ventrículo izquierdo",470,145,10,red)}{label("Aorta / VI",464,96,12,red)}{label("AD → VD → pulmones",105,291,11,blue)}{label("Pulmones → AI → VI",450,291,11,red)}{footer("Gasto cardíaco = "+f(a*b/1000)+" L/min · esquema frontal simplificado")}</g>
 }
 if(m.type==="lung"){
  const phase=(1-Math.cos(c*2*Math.PI))/2,scale=1+phase*.10
  return <g>{title("Ventilación pulmonar · modelo de volumen")}<path d="M280 75 V135 L220 175 M280 135 L340 175" stroke="#64748b" strokeWidth="14" strokeLinecap="round" fill="none"/>{[-1,1].map(k=><g key={k} transform={`translate(${280+k*86} 195) scale(${scale})`}><path d={k<0?"M12 -90 C-50 -104 -84 -30 -76 55 C-69 96 -21 110 24 91 L35 -45Z":"M-12 -90 C50 -104 84 -30 76 55 C69 96 21 110 -24 91 L-35 -45Z"} fill="#fecdd3" stroke="#be123c" strokeWidth="2"/><path d="M0 -60 V55 M0 -10 l-42 32 M0 -10 l42 32 M-42 22 l-13 20 M-42 22 l18 25 M42 22 l13 20 M42 22 l-18 25 M0 -35 l-25 -18 M0 -35 l25 -18" stroke="#be123c" strokeWidth="3" fill="none" strokeLinecap="round"/></g>)}<path d={`M100 310 Q280 ${255+phase*52} 460 310`} stroke="#64748b" strokeWidth={5} fill="none"/>{footer("Ventilación minuto = "+f(a*b/1000)+" L/min · volumen corriente desplazado = "+f(a*phase)+" mL")}</g>
 }
 if(m.type==="dna"){
  const colors=["#2563eb","#f97316","#16a34a","#a855f7"],bases=["A","T","G","C"],p=(i:number,k:number)=>{const theta=i*.6+b*Math.PI/180+k*Math.PI;return [280+Math.cos(theta)*(72+c*50),85+i*220/(a-1),Math.sin(theta)]}
  return <g>{title("ADN · pares A–T y G–C")}{[0,1].map(k=><path key={k} d={Array.from({length:a},(_,i)=>{const q=p(i,k);return (i?"L":"M")+q[0]+" "+q[1]}).join(" ")} stroke={k?orange:blue} strokeWidth="5" fill="none"/>)}{Array.from({length:a},(_,i)=>{const x=p(i,0),y=p(i,1),k=i%4,j=k^1;return <g key={i}>{c<.5&&line(x[0],x[1],y[0],y[1],"#94a3b8",2)}<circle cx={x[0]} cy={x[1]} r={7} fill={colors[k]}/><circle cx={y[0]} cy={y[1]} r={7} fill={colors[j]}/>{label(bases[k],x[0],x[1]+3,8,"white")}{label(bases[j],y[0],y[1]+3,8,"white")}</g>})}{footer("Modelo esquemático de doble hélice; no representa una secuencia real")}</g>
 }
 if(m.type==="punnett"){
  const s=punnett(a,b),genes=["AA","Aa","aa"]
  return <g>{title("Cruce monohíbrido · dominancia completa")}{[0,1].map(i=><g key={i}>{label(genes[b][i],235+i*105,100,19)}{label(genes[a][i],150,155+i*85,19)}</g>)}{s.cells.map((v,i)=><g key={i}><rect x={182+i%2*105} y={113+Math.floor(i/2)*85} width={105} height={85} fill={v==="aa"?"#fef3c7":"#dbeafe"} stroke="#94a3b8"/>{label(v,235+i%2*105,160+Math.floor(i/2)*85,22)}</g>)}{footer("Fenotipo dominante: "+s.dominant*100+" % · recesivo: "+(1-s.dominant)*100+" %")}</g>
 }
 if(m.type==="photosynthesis"){
  const rate=Math.min(a,b,c)
  return <g>{title("Fotosíntesis · modelo cualitativo del factor limitante")}<path d="M280 255 C95 165 150 65 420 95 C430 225 355 265 280 255Z" fill="#86efac" stroke={green} strokeWidth={3}/>{line(180,225,395,115,green,3)}{label("CO₂ + H₂O → azúcares + O₂",280,175,16)}{arrow(105,105,180,140,orange)}{label("Luz",95,90)}{Array.from({length:6},(_,i)=><path key={i} d={`M${195+i*30} ${215-i*16} q-20 -35 -36 -43 M${195+i*30} ${215-i*16} q30 17 51 4`} fill="none" stroke="#16a34a" opacity=".6" strokeWidth="1.5"/>)}{label("Luz "+a+" % · CO₂ "+b+" % · Agua "+c+" %",280,274,11)}{bar(90,300,380,rate/100,green,"Actividad relativa ilustrativa: "+rate+" %")}{footer("No es una predicción cinética; mínimo de tres factores normalizados")}</g>
 }
 if(m.type==="meiosis"){
  const count=2**a
  return <g>{title(["Célula diploide · cromosomas duplicados","Meiosis I · separación de homólogos","Meiosis II · separación de cromátidas"][a])}{Array.from({length:count},(_,i)=>{const x=280+(i-(count-1)/2)*(count===4?110:170);return <g key={i}><ellipse cx={x} cy={190} rx={count===4?48:75} ry={count===4?72:100} fill="#dbeafe" stroke={blue}/>{(a===0?[0,1,2,3]:[0,1]).map(j=><g key={j} transform={`translate(${x+(j-((a===0?4:2)-1)/2)*16} 190)`} stroke={j%2?purple:orange} strokeWidth={4}><path d={a===2?"M0 -16 V16":"M-6 -16 L6 16 M6 -16 L-6 16"}/></g>)}</g>})}{footer(a===0?"2n = 4 · ejemplo didáctico":a===1?"n = 2 · cromosomas todavía duplicados":"Cuatro células haploides · n = 2")}</g>
 }
 if(m.type==="neuron"){
  return <g>{title("Neurona · transmisión de señal (esquema)")}<circle cx={125} cy={185} r={45} fill="#c4b5fd" stroke={purple}/><circle cx={125} cy={185} r={15} fill={purple}/>{Array.from({length:7},(_,i)=>{const t=(i+2)*Math.PI/5;return <g key={i}>{line(125+40*Math.cos(t),185+40*Math.sin(t),125+83*Math.cos(t),185+83*Math.sin(t),purple,4)}</g>})}{line(170,185,475,185,purple,6)}{b===1&&Array.from({length:6},(_,i)=><rect key={i} x={185+i*45} y={172} width={34} height={26} rx={12} fill="#bfdbfe" stroke={blue}/>)}{[140,185,230].map(y=><g key={y}>{line(475,185,510,y,purple,4)}<circle cx={510} cy={y} r={6} fill={purple}/></g>)}<circle cx={170+a*305} cy={185} r={9} fill={orange}/>{footer(b?"Con mielina · conducción saltatoria (representación conceptual)":"Sin mielina · conducción continua (representación conceptual)")}</g>
 }
 if(m.type==="digestion"){
  const pts=[[280,91],[280,142],[325,192],[280,260],[280,305]],names=["Boca","Esófago","Estómago","Intestino delgado","Intestino grueso / salida"]
  return <g>{title("Recorrido del alimento · "+names[a])}<ellipse cx={280} cy={91} rx={33} ry={13} fill="#fecaca" stroke={red}/><path d="M280 105 V160 Q360 145 355 200 Q350 235 280 230 V250" stroke="#be123c" strokeWidth="20" fill="none" strokeLinecap="round"/><path d="M220 235 H340 V300 H220Z" stroke="#d97706" strokeWidth="12" fill="none" strokeLinejoin="round"/><path d="M245 250 h70 l-70 13 h70 l-70 13 h70" fill="none" stroke="#fbbf24" strokeWidth={8}/><circle cx={pts[a][0]} cy={pts[a][1]} r={9} fill={green}/>{footer("Esquema anatómico no a escala · etapas, no tiempos reales")}</g>
 }
 if(m.type==="neutralization"){
 const result=neutralization(a,b,c,d),color=result.ph<6?"#fb7185":result.ph>8?"#60a5fa":"#86efac"
 return <g>{title("Laboratorio virtual · ácido fuerte + base fuerte")}{line(155,80,155,275,"#64748b",5)}{line(100,275,210,275,"#64748b",5)}<rect x={215} y={73} width={24} height={115} rx={5} fill="#e0f2fe" stroke={blue}/><rect x={218} y={76+d*.9} width={18} height={Math.max(0,109-d*.9)} fill="#93c5fd"/>{line(227,188,227,202,blue,2)}<circle cx={227} cy={209+d%3*5} r={3} fill={blue}/><path d="M185 220 L195 295 Q227 309 259 295 L269 220" fill="none" stroke="#64748b" strokeWidth={3}/><path d="M190 243 H264 L255 293 Q227 302 199 293Z" fill={color} opacity=".75"/>{label("pH = "+f(result.ph),402,130,22)}{label("Equivalencia: "+f(result.equivalence)+" mL",402,156)}{label("Base agregada: "+d+" mL",402,180)}{footer("Modelo ideal a 25 °C, sin actividad iónica; color ilustrativo")}</g>
 }
 if(m.type==="mass-balance"||m.type==="respiration"){
 const mass=m.type==="mass-balance",v=mass?massBalance(a,b,c):respiration(a,b,c)
 const amounts=mass&&"carbon" in v?[["C",v.carbon],["O₂",v.oxygen],["CO₂",v.co2]]:"glucose" in v?[["C₆H₁₂O₆",v.glucose],["O₂",v.oxygen],["CO₂",v.co2],["H₂O",v.water]]:[]
 const max=Math.max(1,a,b,...amounts.map(q=>Number(q[1]))),bw=420/amounts.length
 return <g>{title(mass?"C + O₂ → CO₂":"C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O")}{line(70,290,490,290)}{amounts.map(([name,value],i)=>{const height=170*Number(value)/max;return <g key={i}><rect x={70+i*bw+12} y={290-height} width={bw-24} height={height} fill={[orange,blue,green,purple][i]} rx={4}/>{label(f(Number(value))+" mol",70+(i+.5)*bw,281-height)}{label(String(name),70+(i+.5)*bw,312)}</g>})}{footer(mass&&"initial" in v?"Masa inicial "+f(v.initial)+" g · masa final "+f(v.final)+" g (masas molares redondeadas)":"Balance global idealizado; no representa las etapas bioquímicas")}</g>
 }
 if(m.type==="skeleton"){
 const color=(region:number)=>a===region?orange:"#94a3b8"
 return <g>{title("Esqueleto humano · "+["Cráneo","Columna vertebral","Caja torácica","Extremidades superiores","Extremidades inferiores"][a])}<ellipse cx={280} cy={95} rx={27} ry={34} fill="#f8fafc" stroke={color(0)} strokeWidth={4}/><path d="M265 107 Q280 120 295 107" stroke={color(0)} fill="none"/>{Array.from({length:13},(_,i)=><rect key={i} x={274} y={128+i*8} width={12} height={7} rx={2} fill="#f8fafc" stroke={color(1)} strokeWidth={2}/>)}{Array.from({length:5},(_,i)=><path key={i} d={`M280 ${142+i*12} Q${222-i*2} ${128+i*13} ${235+i*2} ${160+i*10} M280 ${142+i*12} Q${338+i*2} ${128+i*13} ${325-i*2} ${160+i*10}`} fill="none" stroke={color(2)} strokeWidth={4}/>)}{[-1,1].map(k=><g key={k}>{line(280,139,280+k*48,145,color(3),8)}{line(280+k*48,145,280+k*70,198,color(3),8)}{line(280+k*70,198,280+k*87,241,color(3),7)}{line(280+k*18,235,280+k*25,278,color(4),10)}{line(280+k*25,278,280+k*29,321,color(4),8)}</g>)}<path d="M252 215 Q280 239 308 215 L303 244 Q280 258 257 244Z" fill="#f8fafc" stroke={color(4)} strokeWidth={4}/>{footer("Esquema regional, no atlas anatómico ni recuento de huesos")}</g>
 }
 return title("Simulación no disponible")
}
