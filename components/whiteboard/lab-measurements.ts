import { motion, force, circuit, reaction, refraction } from "./science-calculations"
import { projectile, pendulum, spring, friction, parallel, orbit, magnetic, dilution, kinetics, neutralization, massBalance, respiration, punnett } from "./advanced-science"
import { transferState } from "./spatial-science"
export type MeasurementKind="lab-mix"|"lab-density"|"lab-heat"
type Key="a"|"b"|"c"|"d"
type Parameter={key:Key;label:string;min:number;max:number;step:number;initial:number}
const p=(key:Key,label:string,min:number,max:number,step:number,initial:number):Parameter=>({key,label,min,max,step,initial})
export const measurementDefinitions:{kind:MeasurementKind;subject:"Química"|"Física";label:string;parameters:Parameter[]}[]=[
 {kind:"lab-mix",subject:"Química",label:"Mesa virtual · preparar una dilución",parameters:[p("a","Solución patrón añadida (mL)",0,100,5,0),p("b","Agua añadida (mL)",0,100,5,0),p("c","Posición del dosificador",85,475,5,85),p("d","Dosis (mL)",5,20,5,10)]},
 {kind:"lab-density",subject:"Física",label:"Mesa virtual · masa y densidad",parameters:[p("a","Material",0,2,1,0),p("b","Volumen de la muestra (cm³)",5,30,1,15),p("c","Posición horizontal de muestra",100,450,5,100),p("d","Agua inicial (mL)",30,60,5,40)]},
 {kind:"lab-heat",subject:"Física",label:"Calorimetría · mezcla de agua",parameters:[p("a","Masa de agua fría (g)",50,200,10,100),p("b","Temperatura fría (°C)",5,30,1,20),p("c","Masa de agua caliente (g)",50,200,10,100),p("d","Temperatura caliente (°C)",35,90,1,60)]}
]
export const measurementKinds=new Set<string>(measurementDefinitions.map(x=>x.kind))
export const densityMaterials=[{name:"Aluminio",density:2.70,color:"#94a3b8"},{name:"Hierro",density:7.87,color:"#64748b"},{name:"Cobre",density:8.96,color:"#c87941"}] as const
export function mixResult(a:number,b:number){
 const total=a+b
 return {stockLeft:100-a,waterLeft:100-b,volume:total,moles:a/1000,concentration:total===0?null:a/total,totalLiquid:200}
}
// Stock concentration 1 mol/L. Ideal additive volumes, no chemical reaction.
export function addMixDose(a:number,b:number,x:number,dose:number){
 const step=Math.max(5,Math.min(20,Math.round(dose/5)*5))
 if(Math.abs(x-85)<=25)return {a:a+Math.min(100-a,step),b}
 if(Math.abs(x-475)<=25)return {a,b:b+Math.min(100-b,step)}
 return {a,b}
}
export function densityResult(a:number,b:number,c:number,d:number){
 const material=densityMaterials[Math.max(0,Math.min(2,Math.round(a)))]
 const weighing=Math.abs(c-100)<=30,immersed=Math.abs(c-450)<=30
 return {material:material.name,density:material.density,mass:material.density*b,scale:weighing?material.density*b:0,initial:d,final:d+(immersed?b:0),immersed,weighing}
}
export function sampleGeometry(a:number,b:number,c:number,d:number){const q=densityResult(a,b,c,d),size=24*Math.cbrt(b/15);return {size,y:q.immersed?Math.min(240-size/2,240-q.final*1.2+size/2+4):q.weighing?197-size/2:100}}
export function heatResult(a:number,b:number,c:number,d:number){
 const equilibrium=(a*b+c*d)/(a+c),qCold=a*4.184*(equilibrium-b),qHot=c*4.184*(equilibrium-d)
 return {equilibrium,qCold,qHot,mass:a+c}
}
export type LabMeasurement={parameters:[number,number,number,number];result:string;unit:string}
export function normalizeMeasurements(value:unknown):LabMeasurement[]|undefined{
 if(!Array.isArray(value))return undefined
 const rows:LabMeasurement[]=[]
 for(const item of value.slice(0,30)){
  if(!item||typeof item!=="object")continue
  const v=item as Record<string,unknown>
  if(!Array.isArray(v.parameters)||v.parameters.length!==4||!v.parameters.every(x=>typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=1000000))continue
  if(typeof v.result!=="string"||typeof v.unit!=="string")continue
  rows.push({parameters:[...v.parameters] as LabMeasurement["parameters"],result:v.result.slice(0,160),unit:v.unit.slice(0,32)})
 }
 return rows.length?rows:undefined
}
export function captureMeasurement(m:{type:string;a:number;b:number;c:number;d:number}):LabMeasurement|null{
 const parameters:[number,number,number,number]=[m.a,m.b,m.c,m.d]
 if(m.type==="lab-mix"){
  const q=mixResult(m.a,m.b)
  if(q.concentration===null)return null
  return {parameters,result:q.concentration.toFixed(4),unit:"mol/L"}
 }
 if(m.type==="lab-heat")return {parameters,result:heatResult(m.a,m.b,m.c,m.d).equilibrium.toFixed(2),unit:"°C"}
 if(m.type==="lab-density"){
  const q=densityResult(m.a,m.b,m.c,m.d)
  if(!q.weighing&&!q.immersed)return null
  return {parameters,result:(q.weighing?q.scale:q.final).toFixed(2),unit:q.weighing?"g":"mL"}
 }
 const {a,b,c,d}=m
 const numeric=(value:number|null,unit:string):LabMeasurement|null=>value!==null&&Number.isFinite(value)?{parameters,result:Number(value.toPrecision(7)).toString(),unit}:null
 switch(m.type){
 case "motion":return numeric(motion(a,b,c).x,"m")
 case "forces":return numeric(force(a,b,c),"m/s²")
 case "wave":return numeric(b*c,"m/s")
 case "refraction":return numeric(refraction(a,b,c),"°")
 case "circuit":return numeric(circuit(a,b,c).i,"A")
 case "parallel":return numeric(parallel(a,b,c).total,"A")
 case "projectile":return numeric(projectile(a,b,c,d).x,"m")
 case "pendulum":return numeric(pendulum(a,b,c).period,"s")
 case "spring":return numeric(spring(a,b,c,d).x,"m")
 case "friction":return numeric(friction(a,b,c,d).v,"m/s")
 case "gravity":return numeric(orbit(a,b).speed,"m/s")
 case "magnetism":return numeric(magnetic(a,b),"T")
 case "reaction":return numeric(reaction(a,b,c).water,"mol")
 case "ph":return numeric(a,"pH")
 case "dilution":return numeric(dilution(a,b,c).concentration,"mol/L")
 case "kinetics":return numeric(kinetics(a,b,c),"mol/L")
 case "neutralization":return numeric(neutralization(a,b,c,d).ph,"pH")
 case "mass-balance":return numeric(massBalance(a,b,c).final,"g")
 case "respiration":return numeric(respiration(a,b,c).co2,"mol")
 case "heart":case "lung":return numeric(a*b/1000,"L/min")
 case "punnett":return numeric(punnett(a,b).dominant*100,"%")
 case "lab-transfer":return numeric(transferState(a,b).receiver,"mL")
 default:return null
 }
}
// Numeric measurements and trusted labels only. Quote cells and neutralize formula prefixes.
export function measurementsCsv(rows:LabMeasurement[],headers:string[]){
 const cell=(s:string)=>'"'+(/^[=+@\-\t\r]/.test(s)&&!/^-[0-9]+(?:\.[0-9]+)?$/.test(s)?"'"+s:s).replace(/"/g,'""')+'"'
 return [headers.map(cell).join(";"),...rows.map(r=>[...r.parameters.map(String),r.result,r.unit].map(cell).join(";"))].join("\r\n")
}

export type MeasurementPoint={x:number;y:number;row:number}
export function measurementSeries(kind:string,rows:LabMeasurement[],axis:number,unit:string){
 const points:MeasurementPoint[]=[]
 for(let i=0;i<rows.length;i++){
  const r=rows[i],x=axis===-1?i+1:r.parameters[axis],y=Number(r.result)
  if(r.unit===unit&&r.result.trim()!==""&&Number.isFinite(x)&&Number.isFinite(y))points.push({x,y,row:i+1})
 }
 const ordered=points.slice().sort((a,b)=>a.x-b.x||a.row-b.row)
 return {points:ordered,unit,kind}
}
export function measurementBounds(points:MeasurementPoint[]){
 const extent=(values:number[])=>{if(!values.length)return [0,1] as const;const lo=Math.min(...values),hi=Math.max(...values);const pad=lo===hi?Math.max(1,Math.abs(lo)*.1):(hi-lo)*.08;return [lo-pad,hi+pad] as const}
 return {x:extent(points.map(p=>p.x)),y:extent(points.map(p=>p.y))}
}
