import React from "react"
import { rotate3, type Vec3 } from "./spatial-science"
import { SceneText } from "./model-visuals"
import type { MathModel } from "./smart-math"

type Organelle={name:string;kind:string;center:Vec3;radii:Vec3;color:string}
const tau=2*Math.PI
const palette:Record<string,[string,string,string]>={cyto:["#f4fffa","#b6dcd0","#458c80"],wall:["#eff8d5","#8eba77","#416f43"],nucleus:["#f9e7ff","#b79aca","#674782"],nucleolus:["#f3cdeb","#a865aa","#623966"],mito:["#fff0c3","#e3a078","#9a4c40"],er:["#e9f3fc","#8fa9c8","#4e6b92"],golgi:["#fff1d7","#d8a17e","#995a46"],chloroplast:["#edf8bd","#82b96a","#326d43"],vacuole:["#f7ffff","#b4dce2","#5d9ca8"],vesicle:["#fff5db","#d6b48f","#a57359"],ribo:["#b8c6c6","#637b80","#324f58"]}
export function organelles(plant:boolean,spread:number):Organelle[]{
 const s=1+.38*Math.max(0,Math.min(1,spread))
 const o=(name:string,kind:string,center:Vec3,radii:Vec3):Organelle=>({name,kind,center:center.map(x=>x*s) as Vec3,radii,color:palette[kind][1]})
 const result=[o("Núcleo","nucleus",plant?[-.91,.05,.04]:[-.48,.12,.05],[.37,.40,.35]),
 o("Retículo","er",plant?[-.77,.55,-.02]:[-.20,.47,-.03],[.37,.19,.28]),
 o("Golgi","golgi",plant?[-.68,-.55,.34]:[.47,-.10,.24],[.28,.24,.22]),
 ...([[-.82,-.48,-.30],[.52,-.57,.31],[.69,.34,-.34],[-.10,.70,.38]] as Vec3[]).map(p=>o("Mitocondrias","mito",p,[.26,.13,.16])),
 ...Array.from({length:plant?5:9},(_,i)=>{const t=i*2.39996;return o("Vesículas","vesicle",[.86*Math.cos(t),.69*Math.sin(t),.52*Math.sin(t*1.7)],[.065,.069,.066])}),
 ...Array.from({length:24},(_,i)=>{const t=i*2.39996,r=Math.sqrt((i+.5)/24);return o("Ribosomas","ribo",[1.05*r*Math.cos(t),.78*r*Math.sin(t),.55*Math.sin(t*1.9)],[.022,.022,.022])})]
 if(plant){result.push(o("Vacuola","vacuole",[.35,.02,-.06],[.63,.80,.54]));result.push(...([[.92,.68,.22],[.96,-.53,-.20],[-.26,-.80,.34],[-1.04,.57,-.25],[.38,.78,-.39]] as Vec3[]).map(p=>o("Cloroplastos","chloroplast",p,[.23,.13,.16])))}
 return result
}
export function projectedEllipsoid(r:Vec3,yaw:number,pitch:number,scale:number){
 const axes:Vec3[]=[[r[0],0,0],[0,r[1],0],[0,0,r[2]]]
 const a=axes.map(v=>rotate3(v,yaw,pitch))
 const xx=a.reduce((n,v)=>n+v[0]**2,0),yy=a.reduce((n,v)=>n+v[1]**2,0),xy=-a.reduce((n,v)=>n+v[0]*v[1],0)
 const delta=Math.hypot(xx-yy,2*xy)
 return {rx:scale*Math.sqrt(Math.max(0,(xx+yy+delta)/2)),ry:scale*Math.sqrt(Math.max(0,(xx+yy-delta)/2)),angle:Math.atan2(2*xy,xx-yy)*90/Math.PI}
}
const label=(text:string,x:number,y:number,size=11,color="#334155",available=150,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
export function SpatialCellAtlas({model:m,uid}:{model:MathModel;uid:string}){
 const plant=m.a===1,yaw=m.b,pitch=m.c,spread=m.d,detailed=m.bioStyle!=="realistic",scale=spread>.01?86-15*spread:86
 const paint=(kind:string)=>"url(#"+uid+"-spcell-"+kind+")"
 const project=(p:Vec3)=>{const v=rotate3(p,yaw,pitch);return {x:212+v[0]*scale,y:181-v[1]*scale,z:v[2]}}
 const trace=(o:Organelle,points:Vec3[])=>points.map((p,i)=>{const v=project(p.map((n,k)=>o.center[k]+n*o.radii[k]) as Vec3);return (i?"L":"M")+v.x.toFixed(2)+" "+v.y.toFixed(2)}).join(" ")
 const stroke=(o:Organelle,points:Vec3[],color:string,width:number,key:string)=><path key={key} d={trace(o,points)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none"/>
 const shell=projectedEllipsoid(plant?[1.48,1.24,.95]:[1.52,1.27,1.05],yaw,pitch,scale)
 const outline=(r:number)=>plant?<rect x={-shell.rx*r} y={-shell.ry*r} width={2*shell.rx*r} height={2*shell.ry*r} rx={22*r}/>:<ellipse rx={shell.rx*r} ry={shell.ry*r}/>
 const all=organelles(plant,spread).filter(o=>detailed||o.kind!=="ribo"||o.center[0]>0).map(o=>({...o,pos:project(o.center),shape:projectedEllipsoid(o.radii,yaw,pitch,scale)})).sort((a,b)=>a.pos.z-b.pos.z)
 const renderOrg=(o:typeof all[number],i:number)=>{
 const {pos,shape}=o,front=rotate3([0,0,1],yaw,pitch)[2]>=0?1:-1
 const ell=<ellipse rx={shape.rx} ry={shape.ry} fill={paint(o.kind)} stroke={palette[o.kind][2]} strokeWidth={o.kind==="ribo"?.3:1.1}/>
 const detail=<g transform={`translate(${pos.x} ${pos.y}) rotate(${shape.angle})`}>{ell}{o.kind!=="ribo"&&<ellipse cx={-shape.rx*.2} cy={-shape.ry*.34} rx={shape.rx*.55} ry={shape.ry*.20} fill="#fff" opacity=".23"/>}</g>
 if(o.kind==="mito"||o.kind==="chloroplast")return <g key={i} data-organelle={o.kind}>{detail}
 {o.kind==="mito"?Array.from({length:7},(_,j)=>stroke(o,Array.from({length:13},(_,k)=>{const t=k/12;return [-.72+j*.24+.10*Math.sin(t*tau),-.62+1.24*t,front*.47] as Vec3}),"#96513f",1.8,"crista"+j)):
 Array.from({length:4},(_,j)=><g key={j}>{Array.from({length:4},(_,k)=>stroke(o,Array.from({length:21},(_,l)=>{const t=l*tau/20;return [-.57+j*.38+.16*Math.cos(t),-.35+k*.19+.09*Math.sin(t),front*.52] as Vec3}),"#347047",1.55,"granum"+k))}</g>)}</g>
 if(o.kind==="er"||o.kind==="golgi")return <g key={i} data-organelle={o.kind}>{Array.from({length:6},(_,j)=>{const pts=Array.from({length:33},(_,k)=>{const t=k/32;return [(t-.5)*1.85,(-.77+j*.28)+.23*Math.sin(t*Math.PI),.32*Math.sin(t*tau)+front*.14] as Vec3});return <g key={j}>{stroke(o,pts,palette[o.kind][2],o.kind==="er"?5.5:6.5,"rim")}{stroke(o,pts,palette[o.kind][1],o.kind==="er"?3.4:4.2,"fill")}{o.kind==="er"&&j<3&&pts.filter((_,k)=>k%5===0).map((p,k)=>{const v=project(p.map((n,i)=>o.center[i]+n*o.radii[i]) as Vec3);return <circle key={k} cx={v.x} cy={v.y} r="1.4" fill="#42596e"/>})}</g>})}</g>
 if(o.kind==="nucleus")return <g key={i} data-organelle="nucleus">{detail}<g transform={`translate(${pos.x} ${pos.y}) rotate(${shape.angle})`}><ellipse rx={shape.rx*.90} ry={shape.ry*.90} fill="none" stroke="#f4e6f8" strokeWidth="1.2"/>{Array.from({length:detailed?20:10},(_,j)=>{const t=j*2.39996,r=Math.sqrt((j+.5)/(detailed?20:10));return <path key={j} d={`M${shape.rx*.67*r*Math.cos(t)-3} ${shape.ry*.67*r*Math.sin(t)} q5 -7 9 0 t-7 5`} stroke="#71538d" fill="none" strokeWidth=".9" opacity=".64"/>})}<circle cx={shape.rx*.17} cy={-shape.ry*.14} r={Math.min(shape.rx,shape.ry)*.29} fill={paint("nucleolus")}/>{Array.from({length:24},(_,j)=><circle key={j} cx={shape.rx*.95*Math.cos(j*tau/24)} cy={shape.ry*.95*Math.sin(j*tau/24)} r="1.25" fill="#e4d5eb" stroke="#8e75a4" strokeWidth=".4"/>)}</g></g>
 return <g key={i} data-organelle={o.kind}>{detail}</g>
 }
 return <g data-cell-architecture={plant?"plant":"animal"}><defs>{Object.entries(palette).map(([kind,[l,mid,dark]])=><radialGradient key={kind} id={uid+"-spcell-"+kind} cx="31%" cy="24%" r="86%"><stop offset="0%" stopColor={l}/><stop offset="57%" stopColor={mid}/><stop offset="100%" stopColor={dark}/></radialGradient>)}</defs>
 {label(plant?"Célula vegetal · exploración espacial":"Célula animal · exploración espacial",280,25,17,"#17342f",530,700)}
 <ellipse cx="212" cy="307" rx="122" ry="8" fill="#365b52" opacity=".13"/>
 <g transform={`translate(212 181) rotate(${shell.angle})`}>
 <g fill={paint(plant?"wall":"cyto")} stroke={plant?"#57834d":"#528c82"} strokeWidth={plant?6:3} opacity={spread>.01?.28:.65}>{outline(1)}</g>
 <g fill="none" stroke="#ecfbf2" strokeWidth="3" opacity=".8">{outline(.956)}</g></g>
 {Array.from({length:detailed?92:40},(_,i)=>{const t=i*2.39996,r=Math.sqrt((i+.5)/(detailed?92:40)),v=project([1.29*r*Math.cos(t),1.02*r*Math.sin(t),.40*Math.sin(t*1.5)]);return <circle key={i} cx={v.x} cy={v.y} r={1+i%3*.5} fill="#538f84" opacity=".16"/>})}
 {all.map(renderOrg)}
 <g transform={`translate(212 181) rotate(${shell.angle})`} fill="none" stroke={plant?"#4b854d":"#538f85"} strokeWidth={plant?3:2} opacity=".75">{outline(1)}{plant&&outline(.92)}</g>
 {(plant?["Núcleo","Mitocondrias","Retículo","Golgi","Cloroplastos","Vacuola","Ribosomas"]:["Núcleo","Mitocondrias","Retículo","Golgi","Vesículas","Ribosomas"]).map((name,i)=>{const o=all.find(v=>v.name===name);return <g key={name}><circle cx="407" cy={183+i*18} r="5" fill={o?.color||"#94a3b8"}/><text x="417" y={187+i*18} fontSize="11" fill="#334155">{name}</text></g>})}
 {label(spread>0?"Vista separada · "+Math.round(spread*100)+" %":"Envoltura semitransparente · corte didáctico",212,321,10,"#475569",340)}
 {label("Geometría procedural orientable · no reconstrucción microscópica ni escala real",280,338,10,"#475569",530)}
 </g>
}
