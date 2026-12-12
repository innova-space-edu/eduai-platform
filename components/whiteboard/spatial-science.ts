export type SpatialKind="cell-space"|"heart-space"|"crystal-space"|"lab-transfer"
type Key="a"|"b"|"c"|"d"
type Parameter={key:Key;label:string;min:number;max:number;step:number;initial:number}
type Definition={kind:SpatialKind;subject:"Física"|"Química"|"Biología";label:string;parameters:Parameter[];animation?:{key:Key;from:number;to:number}}
const p=(key:Key,label:string,min:number,max:number,step:number,initial:number):Parameter=>({key,label,min,max,step,initial})
export const spatialDefinitions:Definition[]=[
 {kind:"cell-space",subject:"Biología",label:"Célula espacial · organelos y envoltura",parameters:[p("a","Tipo de célula",0,1,1,0),p("b","Giro horizontal (°)",-180,180,5,25),p("c","Giro vertical (°)",-75,75,5,15),p("d","Separación de organelos",0,1,.05,0)],animation:{key:"b",from:-180,to:180}},
 {kind:"heart-space",subject:"Biología",label:"Corazón espacial · cuatro cavidades",parameters:[p("a","Vista: cavidades próximas / separadas",0,1,1,0),p("b","Giro horizontal (°)",-180,180,5,25),p("c","Giro vertical (°)",-75,75,5,10),p("d","Fase del latido (visual)",0,1,.025,0)],animation:{key:"d",from:0,to:1}},
 {kind:"crystal-space",subject:"Química",label:"Red cristalina · celda y coordinación",parameters:[p("a","Estructura",0,5,1,1),p("b","Giro horizontal (°)",-180,180,1,30),p("c","Giro vertical (°)",-180,180,1,20),p("d","Separación visual de la red",0,1,.05,0)],animation:{key:"b",from:-180,to:180}},
 {kind:"lab-transfer",subject:"Química",label:"Mesa virtual · pipeta y transferencia",parameters:[p("a","Volumen en vaso fuente (mL)",0,100,5,100),p("b","Volumen en vaso receptor (mL)",0,100,5,0),p("c","Posición de la pipeta",100,480,5,120),p("d","Posición del receptor",290,480,5,390)]}
]
export const spatialKinds=new Set<string>(spatialDefinitions.map(d=>d.kind))
export type Vec3=[number,number,number]
type Body={center:Vec3;radii:Vec3;color:string;name:string;opacity?:number}
export function rotate3(p:Vec3,yaw:number,pitch:number):Vec3{
 const a=yaw*Math.PI/180,b=pitch*Math.PI/180,x=p[0]*Math.cos(a)+p[2]*Math.sin(a),z=-p[0]*Math.sin(a)+p[2]*Math.cos(a)
 return [x,p[1]*Math.cos(b)-z*Math.sin(b),p[1]*Math.sin(b)+z*Math.cos(b)]
}
export function project3(p:Vec3,yaw:number,pitch:number){const [x,y,z]=rotate3(p,yaw,pitch);return {x:220+x*92,y:181-y*92,z}}
export function ellipsoidMesh(body:Body,yaw:number,pitch:number,rows=8,cols=12){
 const vertex=(i:number,j:number):Vec3=>{const t=Math.PI*i/rows,phi=2*Math.PI*j/cols;return [body.center[0]+body.radii[0]*Math.sin(t)*Math.cos(phi),body.center[1]+body.radii[1]*Math.cos(t),body.center[2]+body.radii[2]*Math.sin(t)*Math.sin(phi)]}
 const faces:{points:string;depth:number;light:number;color:string;opacity:number}[]=[]
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const vertices=[vertex(i,j),vertex(i+1,j),vertex(i+1,j+1),vertex(i,j+1)]
  const p=vertices.map(v=>project3(v,yaw,pitch)),center:Vec3=[0,0,0]
  for(const v of vertices)for(let k=0;k<3;k++)center[k]+=v[k]/4
  const n=rotate3([(center[0]-body.center[0])/body.radii[0]**2,(center[1]-body.center[1])/body.radii[1]**2,(center[2]-body.center[2])/body.radii[2]**2],yaw,pitch)
  const norm=Math.hypot(...n)||1
  if(n[2]<0)continue
  const light=Math.max(.28,Math.min(1,.62+.38*(-.35*n[0]+.45*n[1]+.82*n[2])/norm))
  faces.push({points:p.map(q=>q.x.toFixed(2)+","+q.y.toFixed(2)).join(" "),depth:p.reduce((sum,q)=>sum+q.z,0)/4,light,color:body.color,opacity:body.opacity??1})
 }
 return faces
}
export function cellBodies(plant:boolean,explode:number):Body[]{
 const bodies:Body[]=[
 {center:[-.43,.17,.08],radii:[.42,.38,.36],color:"#8b5cf6",name:"Núcleo"},
 {center:[.52,-.36,.24],radii:[.31,.13,.16],color:"#f59e0b",name:"Mitocondrias"},
 {center:[-.65,-.43,-.15],radii:[.29,.12,.17],color:"#f59e0b",name:"Mitocondrias"},
 {center:[.27,.49,-.20],radii:[.30,.12,.25],color:"#6366f1",name:"Retículo endoplasmático"},
 {center:[.46,.10,.48],radii:[.25,.10,.19],color:"#ec4899",name:"Golgi"},
 ...Array.from({length:6},(_,i):Body=>({center:[.12+.53*Math.cos(i*2.4),-.1+.43*Math.sin(i*2.4),-.48+(i%3)*.32],radii:[.045,.045,.045],color:"#334155",name:"Ribosomas"}))
 ]
 if(plant)bodies.push({center:[.37,-.03,-.22],radii:[.52,.52,.39],color:"#38bdf8",name:"Vacuola central"},...[[-.72,.56,.21],[.78,.46,.13],[.48,-.63,-.24]].map((center):Body=>({center:center as Vec3,radii:[.24,.12,.15],color:"#16a34a",name:"Cloroplastos"})))
 return bodies.map(o=>({...o,center:o.center.map(x=>x*(1+.48*explode)) as Vec3}))
}
export function heartBodies(explode:boolean,phase:number):Body[]{
 const k=1-.09*Math.cos(2*Math.PI*phase)
 const positions:Body[]=[
 {center:[-.49,.45,.08],radii:[.34,.34,.30],color:"#60a5fa",name:"Aurícula derecha"},
 {center:[-.39,-.25,.13],radii:[.39,.53,.34],color:"#2563eb",name:"Ventrículo derecho"},
 {center:[.45,.43,-.10],radii:[.32,.32,.28],color:"#f87171",name:"Aurícula izquierda"},
 {center:[.39,-.36,-.06],radii:[.42,.64,.39],color:"#dc2626",name:"Ventrículo izquierdo"}
 ]
 return positions.map(o=>({...o,center:o.center.map(x=>x*(explode?1.35:1)) as Vec3,radii:o.radii.map(r=>r*k) as Vec3}))
}
export function crystalSites(kind:number,spread:number){
 const scale=1+.25*spread
 const corners=Array.from({length:8},(_,i)=>({p:[(i&1?1:-1)*.82*scale,(i&2?1:-1)*.82*scale,(i&4?1:-1)*.82*scale] as Vec3,element:kind===2?"Cl":"A"}))
 if(kind>=3){
 const element=["Fe","Cu","C"][kind-3],sites=corners.map(q=>({...q,element}))
 if(kind===3)return [...sites,{p:[0,0,0] as Vec3,element}]
 for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){const p:Vec3=[0,0,0];p[axis]=sign*.82*scale;sites.push({p,element})}
 if(kind===5)for(const x of [-1,1])for(const y of [-1,1])sites.push({p:[x*.41*scale,y*.41*scale,-x*y*.41*scale],element})
 return sites
 }
 if(kind===0)return corners
 if(kind===2)return [...corners,{p:[0,0,0] as Vec3,element:"Cs"}]
 return Array.from({length:27},(_,i)=>{const x=i%3-1,y=Math.floor(i/3)%3-1,z=Math.floor(i/9)-1;return {p:[x*.82*scale,y*.82*scale,z*.82*scale] as Vec3,element:(x+y+z)%2===0?"Na":"Cl"}})
}
export function normalizeTransfer(a:number,b:number){
 const source=Math.max(0,Math.min(100,Math.round((Number.isFinite(a)?a:100)/5)*5)),receiver=Math.max(0,Math.min(100-source,Math.max(90-source,Math.round((Number.isFinite(b)?b:0)/5)*5)))
 return {a:source,b:receiver}
}
export function transferState(a:number,b:number){const v=normalizeTransfer(a,b);return {source:v.a,receiver:v.b,pipette:100-v.a-v.b,total:100}}
export function transferAction(a:number,b:number,pipetteX:number,receiverX:number,action:"aspirate"|"dispense"){
 const state=transferState(a,b)
 if(action==="aspirate"&&Math.abs(pipetteX-120)<=25){const v=Math.min(5,state.source,10-state.pipette);return {a:state.source-v,b:state.receiver}}
 if(action==="dispense"&&Math.abs(pipetteX-receiverX)<=25){const v=Math.min(5,state.pipette);return {a:state.source,b:state.receiver+v}}
 return {a:state.source,b:state.receiver}
}
