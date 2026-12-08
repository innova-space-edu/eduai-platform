import type { MathModel } from "./smart-math"
import { scienceDefinition, normalizeScience } from "./science-models"
export type DemoTarget={key:"a"|"b"|"c"|"d";from:number;to:number}
export function demonstrationTarget(m:MathModel):DemoTarget|null{
 return m.type==="secant"?{key:"b",from:2,to:.05}:m.type==="integral"?{key:"d",from:0,to:m.d}:m.type==="transform"?{key:"a",from:1,to:m.a}:m.type==="oblique"?{key:"b",from:-1,to:1}:m.type==="pythagoras"?{key:"c",from:0,to:1}:scienceDefinition(m.type)?.animation||null
}
const continuous=(m:MathModel)=>(m.type==="mitosis"||m.type==="meiosis")&&m.bioStyle!=="schematic"
export function demonstrationFrame(m:MathModel,target:DemoTarget,progress:number):MathModel{
 const p=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0))
 const value=p===0?target.from:p===1?target.to:Math.round((target.from+(target.to-target.from)*p)*100)/100
 const next=continuous(m)?{...m,a:Math.floor(value),b:value-Math.floor(value)}:{...m,[target.key]:value}
 const values=normalizeScience(m.type,next)
 return values?{...next,...values}:next
}
export function demonstrationDuration(m:MathModel,speed:number){
 const base=continuous(m)?14000:m.type==="heart"?Math.max(1600,60000/m.a*3):m.type==="lung"?Math.max(2000,60000/m.b):scienceDefinition(m.type)?8000:2400
 return base/(speed===.5||speed===1||speed===2?speed:1)
}
export function demonstrationPercent(base:MathModel,frame:MathModel){
 const target=demonstrationTarget(base)
 if(!target)return 0
 const value=continuous(base)?frame.a+frame.b:frame[target.key],range=target.to-target.from
 return range===0?100:Math.max(0,Math.min(100,Math.round((value-target.from)/range*100)))
}
