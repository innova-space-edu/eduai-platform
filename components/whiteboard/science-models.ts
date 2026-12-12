import { imageCell,imageCellMax,cellImageRow,cellImageRowStep } from "./cell-image-atlas"
import { motion } from "./science-calculations"
export { motion, force, circuit, reaction, refraction } from "./science-calculations"
import { measurementDefinitions, sampleGeometry, type MeasurementKind } from "./lab-measurements"
import { spatialDefinitions, spatialKinds, normalizeTransfer, type SpatialKind } from "./spatial-science"
import { motionScale, moleculeNames } from "./science-quality"
import { advancedDefinitions, type AdvancedKind } from "./advanced-science"
export type ScienceKind="lab-bench"|"motion"|"forces"|"wave"|"refraction"|"circuit"|"atom"|"molecule"|"reaction"|"cell"|"osmosis"|"mitosis"|AdvancedKind|SpatialKind|MeasurementKind
type Key="a"|"b"|"c"|"d"
export type ScienceParameter={key:Key;label:string;min:number;max:number;step:number;initial:number}
type Definition={kind:ScienceKind;subject:"Física"|"Química"|"Biología";label:string;parameters:ScienceParameter[];animation?:{key:Key;from:number;to:number}}
const p=(key:Key,label:string,min:number,max:number,step:number,initial:number):ScienceParameter=>({key,label,min,max,step,initial})
export const scienceDefinitions:Definition[]=[
 {kind:"motion",subject:"Física",label:"Movimiento rectilíneo",parameters:[p("a","Velocidad inicial (m/s)",-10,10,.5,2),p("b","Aceleración (m/s²)",-5,5,.25,1),p("c","Tiempo (s)",0,10,.1,3)],animation:{key:"c",from:0,to:10}},
 {kind:"forces",subject:"Física",label:"Segunda ley de Newton",parameters:[p("a","Masa (kg)",1,20,.5,5),p("b","Fuerza aplicada (N)",0,100,1,30),p("c","Fuerza opuesta (N)",0,100,1,10)]},
 {kind:"wave",subject:"Física",label:"Onda transversal",parameters:[p("a","Amplitud (m)",.1,3,.1,1),p("b","Longitud de onda (m)",.5,5,.1,2),p("c","Frecuencia (Hz)",.1,3,.1,1),p("d","Tiempo (s)",0,10,.05,0)],animation:{key:"d",from:0,to:5}},
 {kind:"refraction",subject:"Física",label:"Reflexión y refracción",parameters:[p("a","Índice n₁",1,2.5,.05,1),p("b","Índice n₂",1,2.5,.05,1.5),p("c","Incidencia (°)",0,85,1,40)],animation:{key:"c",from:0,to:85}},
 {kind:"circuit",subject:"Física",label:"Circuito en serie",parameters:[p("a","Voltaje (V)",0,24,.5,12),p("b","Resistencia 1 (Ω)",1,50,1,4),p("c","Resistencia 2 (Ω)",1,50,1,8)]},
 {kind:"lab-bench",subject:"Química",label:"Laboratorio abierto · mezclas y reacciones",parameters:[p("a","Frasco",0,7,1,0),p("b","Recipiente",0,2,1,0),p("c","Posición del instrumento",60,500,1,145),p("d","Avance",0,1,.01,1)],animation:{key:"d",from:0,to:1}},
 {kind:"atom",subject:"Química",label:"Átomo e ion (Bohr)",parameters:[p("a","Número atómico Z",1,18,1,8),p("b","Neutrones",0,30,1,8),p("c","Carga iónica", -2,2,1,0),p("d","Transferencia",0,1,.01,1)],animation:{key:"d",from:0,to:1}},
 {kind:"molecule",subject:"Química",label:"Moléculas y geometría 3D",parameters:[p("a","Molécula",0,moleculeNames.length-1,1,0),p("b","Rotación horizontal (°)",-180,180,1,25),p("c","Rotación vertical (°)",-180,180,1,15),p("d","Representación: 0 bolas y enlaces / 1 espacio lleno",0,1,1,0)],animation:{key:"b",from:-180,to:180}},
 {kind:"reaction",subject:"Química",label:"Reactivo limitante: síntesis de agua",parameters:[p("a","H₂ inicial (mol)",0,10,.5,4),p("b","O₂ inicial (mol)",0,10,.5,3),p("c","Avance relativo",0,1,.05,0)],animation:{key:"c",from:0,to:1}},
 {kind:"cell",subject:"Biología",label:"Célula animal y vegetal",parameters:[p("a","Tipo: 0 animal / 1 vegetal",0,1,1,0),p("b","Estructura destacada",0,13,1,0),p("c","Vista de estructura",0,1,1,0)]},
 {kind:"osmosis",subject:"Biología",label:"Ósmosis: modelo cualitativo",parameters:[p("a","Soluto interno (u. relativas)",0,10,1,3),p("b","Soluto externo (u. relativas)",0,10,1,7),p("c","Progreso visual",0,1,.05,0)],animation:{key:"c",from:0,to:1}},
 {kind:"mitosis",subject:"Biología",label:"Mitosis: etapas",parameters:[p("a","Etapa (0–4)",0,4,1,0),p("b","Transición a la etapa siguiente",0,1,.01,0),p("c","Ampliación celular",0,1,1,0)],animation:{key:"a",from:0,to:4}},
 ...advancedDefinitions,
 ...spatialDefinitions,
 ...measurementDefinitions
]
export const scienceKinds=new Set<string>(scienceDefinitions.map(d=>d.kind))
export function scienceDefinition(kind:string){return scienceDefinitions.find(d=>d.kind===kind)}
export function normalizeScience(kind:string,input:Partial<Record<Key,number>>&{bioStyle?:string}){
 const def=scienceDefinition(kind);if(!def)return null
 const out={a:0,b:0,c:0,d:0}
 for(const p of def.parameters){const v=input[p.key];const n=typeof v==="number"&&Number.isFinite(v)?v:p.initial;out[p.key]=Number((Math.max(p.min,Math.min(p.max,Math.round((n-p.min)/p.step)*p.step+p.min))).toFixed(6))}
 // Preserve the exact equivalence point across save/load without changing manual slider steps.
 if(kind==="neutralization"){
  const equivalence=out.a*out.b/out.c
  if(input.d===equivalence&&equivalence<=100)out.d=equivalence
 }
 if(kind==="skeleton"&&out.b===32&&input.bioStyle==="schematic")out.b=1
 if(kind==="cell")out.b=Math.min(imageCellMax({...out,bioStyle:input.bioStyle}),out.b)
 if(kind==="lab-transfer")Object.assign(out,normalizeTransfer(out.a,out.b))
 if(kind==="atom")out.c=Math.max(out.a-18,Math.min(out.a,out.c))
 if(((kind==="mitosis"||kind==="digestion")&&out.a===4)||(kind==="meiosis"&&out.a===2))out.b=0
 return out
}
export function wave(a:number,lambda:number,f:number,t:number,x:number){return a*Math.sin(2*Math.PI*(x/lambda-f*t))}
export const elements=["","H","He","Li","Be","B","C","N","O","F","Ne","Na","Mg","Al","Si","P","S","Cl","Ar"]
export function shells(z:number,charge:number){let e=z-charge;return [2,8,8].map(cap=>{const n=Math.max(0,Math.min(cap,e));e-=n;return n})}
export function osmoticDirection(inside:number,outside:number){return inside===outside?"Equilibrio dinámico":inside<outside?"Sale agua":"Entra agua"}
export const mitosisStages=["Interfase (antes de mitosis)","Profase","Metafase","Anafase","Telofase y citocinesis"]

type Position={x:number;y:number}
type Scene=Record<Key,number>&{type:string;bioStyle?:"schematic"|"realistic"|"detailed"}
function toCanvas(p:Position,w:number,h:number){const scale=Math.min(w/560,h/350);return {x:(w-560*scale)/2+p.x*scale,y:(h-350*scale)/2+p.y*scale}}
function toScene(p:Position,w:number,h:number){const scale=Math.min(w/560,h/350);return {x:(p.x-(w-560*scale)/2)/scale,y:(p.y-(h-350*scale)/2)/scale}}
export function scienceHandles(m:Scene,w:number,h:number){
 const handles:{key:string;label:string;x:number;y:number}[]=[]
 const add=(key:string,label:string,pos:Position)=>handles.push({key,label,...toCanvas(pos,w,h)})
 if(m.type==="lab-heat")add("science-heat","Temperatura caliente",{x:475,y:162-m.d*.83})
 if(m.type==="lab-bench")add("science-bench","Mover instrumento",{x:m.c,y:104})
 if(m.type==="lab-mix")add("science-doser","Mover dosificador",{x:m.c,y:66})
 if(m.type==="lab-density"){const q=sampleGeometry(m.a,m.b,m.c,m.d);add("science-sample","Mover muestra",{x:m.c,y:q.y-22})}
 if(m.type==="lab-transfer"){add("science-pipette","Mover pipeta",{x:m.c,y:57});add("science-receiver","Mover vaso receptor",{x:m.d,y:139})}
 else if(m.type==="crystal-space")add("science-spatial-rotate","Girar red",{x:410+m.b/3,y:294-m.c/18})
 else if(spatialKinds.has(m.type))add("science-spatial-rotate","Girar modelo espacial",{x:467+m.b/180*50,y:120-m.c/75*36})
 if(m.type==="molecule")add("science-control","Girar molécula",{x:410+m.b/3,y:294-m.c/18})
 if(m.type==="motion"){const range=motionScale(m.a,m.b);add("science-control","Tiempo del movimiento",{x:42+m.c*48.3,y:235-motion(m.a,m.b,m.c).x/range*70})}
 if(m.type==="mitosis")add("science-control","Etapa celular",{x:90+Math.min(4,m.a+(m.bioStyle==="schematic"?0:m.b))*95,y:311})
 if(m.type==="forces"){add("science-applied","Fuerza aplicada",{x:340+m.b*1.6,y:168});add("science-opposed","Fuerza opuesta",{x:220-m.c*1.6,y:215})}
 if(m.type==="refraction")add("science-angle","Ángulo de incidencia",{x:280-120*Math.sin(m.c*Math.PI/180),y:175-120*Math.cos(m.c*Math.PI/180)})
 if(m.type==="cell"&&m.c!==1)add("science-cell","Seleccionar estructura",imageCell(m)?{x:369,y:cellImageRow(m,m.b)}:{x:392,y:77+34*m.b})
 const track=scienceTrack(m)
 if(track)add("science-track",track.label,{x:track.x+track.length*track.value/track.max,y:track.y})
 return handles
}
export function scienceTrack(m:Scene){
 const advanced=advancedDefinitions.find(d=>d.kind===m.type)
 if(m.type==="meiosis"&&m.bioStyle!=="schematic")return {x:90,y:311,length:380,value:Math.min(2,m.a+m.b),max:2,label:"Avance de meiosis",key:"a" as const,min:0}
 if(m.type==="digestion"&&m.bioStyle!=="schematic")return {x:350,y:53,length:170,value:Math.min(4,m.a+m.b),max:4,label:"Recorrido del alimento",key:"a" as const,min:0}
 if(advanced){const p=advanced.parameters.find(p=>p.key===advanced.animation?.key)||advanced.parameters[0];return {x:350,y:53,length:170,value:m[p.key]-p.min,max:p.max-p.min,label:p.label,key:p.key,min:p.min}}
 if(m.type==="wave")return {x:350,y:53,length:170,value:m.d,max:10,label:"Tiempo"}
 if(m.type==="circuit")return {x:350,y:53,length:170,value:m.a,max:24,label:"Voltaje"}
 if(m.type==="atom")return {x:350,y:53,length:170,value:m.a-1,max:17,label:"Número atómico"}
 if(m.type==="reaction")return {x:350,y:53,length:170,value:m.c,max:1,label:"Avance"}
 if(m.type==="osmosis")return {x:350,y:53,length:170,value:m.c,max:1,label:"Progreso"}
 return null
}
export function dragScienceHandle(m:Scene,p:Position,w:number,h:number,key="science-control"){
 const q=toScene(p,w,h)
 if(m.type==="lab-bench")return normalizeScience(m.type,{...m,c:q.x})
 if(m.type==="molecule"||m.type==="crystal-space")return normalizeScience(m.type,{...m,b:(q.x-410)*3,c:(294-q.y)*18})
 const track=scienceTrack(m),value=track?Math.max(0,Math.min(track.max,(q.x-track.x)*track.max/track.length)):0
 const advanced=advancedDefinitions.find(d=>d.kind===m.type)
 if((m.type==="mitosis"&&key==="science-control")||((m.type==="meiosis"||m.type==="digestion")&&key==="science-track")){
  const max=m.type==="meiosis"?2:4,raw=m.type==="mitosis"?(q.x-90)/95:value
  if(m.bioStyle==="schematic")return normalizeScience(m.type,{...m,a:raw,b:0})
  const progress=Math.max(0,Math.min(max,Math.round(raw*100)/100))
  if(Math.abs(progress-(m.a+m.b))<1e-7)return normalizeScience(m.type,m)
  const a=Math.floor(progress);return normalizeScience(m.type,{...m,a,b:progress-a})
 }
 if(advanced&&key==="science-track"){const p=advanced.parameters.find(p=>p.key===advanced.animation?.key)||advanced.parameters[0];return normalizeScience(m.type,{...m,[p.key]:p.min+value})}
 if(m.type==="lab-heat"&&key==="science-heat")return normalizeScience(m.type,{...m,d:(162-q.y)/.83})
 if((m.type==="lab-mix"&&key==="science-doser")||(m.type==="lab-density"&&key==="science-sample"))return normalizeScience(m.type,{...m,c:q.x})
 if(key==="science-spatial-rotate"&&spatialKinds.has(m.type))return normalizeScience(m.type,{...m,b:(q.x-467)*180/50,c:(120-q.y)*75/36})
 if(m.type==="lab-transfer"&&(key==="science-pipette"||key==="science-receiver"))return normalizeScience(m.type,{...m,[key==="science-pipette"?"c":"d"]:q.x})
 const patch=key==="science-applied"&&m.type==="forces"?{b:(q.x-340)/1.6}:key==="science-opposed"&&m.type==="forces"?{c:(220-q.x)/1.6}:key==="science-angle"&&m.type==="refraction"?{c:Math.atan2(280-q.x,175-q.y)*180/Math.PI}:key==="science-cell"&&m.type==="cell"?{b:imageCell(m)?(q.y-cellImageRow(m,0))/cellImageRowStep(m):(q.y-77)/34}:key==="science-track"&&track?m.type==="wave"?{d:value}:m.type==="circuit"?{a:value}:m.type==="atom"?{a:value+1}:{c:value}:m.type==="molecule"?{b:(q.x-475)*180/50,c:(120-q.y)*90/40}:m.type==="motion"?{c:(q.x-42)/48.3}:m.type==="mitosis"?{a:(q.x-90)/95}:{}
 return normalizeScience(m.type,{...m,...patch})
}
