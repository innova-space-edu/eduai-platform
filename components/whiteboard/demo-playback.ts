import type { MathModel } from "./smart-math"
import { scienceDefinition, normalizeScience } from "./science-models"
export type DemoTarget={key:"a"|"b"|"c"|"d";from:number;to:number}
export function demonstrationTarget(m:MathModel):DemoTarget|null{
 if(m.type==="punnett"&&m.bioStyle!=="schematic")return {key:"d",from:0,to:1}
 return m.type==="secant"?{key:"b",from:2,to:.05}:m.type==="integral"?{key:"d",from:0,to:m.d}:m.type==="transform"?{key:"a",from:1,to:m.a}:m.type==="oblique"?{key:"b",from:-1,to:1}:m.type==="pythagoras"?{key:"c",from:0,to:1}:scienceDefinition(m.type)?.animation||null
}
const continuous=(m:MathModel)=>(m.type==="mitosis"||m.type==="meiosis"||m.type==="digestion")&&m.bioStyle!=="schematic"
export function demonstrationFrame(m:MathModel,target:DemoTarget,progress:number):MathModel{
 const p=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0))
 if(continuous(m)){
  const progress=target.from+(target.to-target.from)*p
  return {...m,a:Math.floor(progress),b:progress-Math.floor(progress)}
 }
 const value=p===0?target.from:p===1?target.to:Math.round((target.from+(target.to-target.from)*p)*100)/100
 const next=continuous(m)?{...m,a:Math.floor(value),b:value-Math.floor(value)}:{...m,[target.key]:value}
 // Preview frames are ephemeral. Keep sub-step motion between slider ticks.
 if(m.bioStyle!=="schematic"&&["punnett","dna","cell-space","osmosis","photosynthesis","respiration"].includes(m.type))return {...next,[target.key]:target.from+(target.to-target.from)*p}
 if(scienceDefinition(m.type)?.subject==="Química")return {...next,[target.key]:target.from+(target.to-target.from)*p}
 const values=normalizeScience(m.type,next)
 return values?{...next,...values}:next
}
export function demonstrationDuration(m:MathModel,speed:number){
 const base=scienceDefinition(m.type)?.subject==="Química"?(m.type==="kinetics"?20000:m.type==="lab-bench"?3700:m.type==="atom"?3200:m.type==="bonding"?5500:m.type==="neutralization"?18000:12000):m.type==="photosynthesis"?25000:m.type==="punnett"?12000:continuous(m)?(m.type==="meiosis"?56000:m.type==="mitosis"?30000:14000):m.type==="heart"?Math.max(1600,60000/m.a*3):m.type==="lung"?Math.max(2000,60000/m.b):scienceDefinition(m.type)?8000:2400
 return Math.min(60000,base/(speed===.5||speed===1||speed===2?speed:1))
}
export function demonstrationPercent(base:MathModel,frame:MathModel){
 const target=demonstrationTarget(base)
 if(!target)return 0
 const value=continuous(base)?frame.a+frame.b:frame[target.key],range=target.to-target.from
 return range===0?100:Math.max(0,Math.min(100,Math.round((value-target.from)/range*100)))
}

// Extended playback repeats real visual cycles, with a hard wall-clock limit.
export const extendedBiologyKinds=new Set(["heart","lung","neuron","digestion","heart-space"])
export function biologyPlaybackDuration(seconds:number){return Math.min(60,Math.max(5,Number.isFinite(seconds)?seconds:15))*1000}
export const digestiveBeats=[0,.44,1.53,2.4,3.44,3.61,3.94,4]
// Give the long intestinal path more screen time than the short exit.
const digestiveTimes=[0,.14,.29,.48,.72,.79,.93,1]
export function digestiveProgress(p:number){
 const step=p>=1?6:digestiveTimes.findIndex(end=>end>p)-1
 const fraction=(p-digestiveTimes[step])/(digestiveTimes[step+1]-digestiveTimes[step])
 return digestiveBeats[step]+fraction*(digestiveBeats[step+1]-digestiveBeats[step])
}
export function biologyPlaybackFrame(m:MathModel,target:DemoTarget,elapsedMs:number,totalMs:number,speed:number){
 const duration=Math.min(m.type==="digestion"?120000:60000,Math.max(1,totalMs)),elapsed=Math.max(0,Math.min(duration,elapsedMs)),rate=speed===.5||speed===2?speed:1
 if(m.type==="digestion"&&m.bioStyle!=="schematic"){
  return demonstrationFrame(m,target,digestiveProgress(elapsed/duration)/4)
 }
 if(m.type==="heart"&&m.bioStyle!=="schematic"&&elapsed<duration){
  const opening=Math.min(3600,duration*.42)
  const u=Math.max(0,Math.min(1,(elapsed/opening-.45)/.55))
  return {...m,c:(elapsed*rate*m.a/120000)%1,heartReveal:u*u*(3-2*u)}
 }
 if((m.type==="lung"||m.type==="heart-space")&&m.bioStyle!=="schematic"&&elapsed<duration){
  if(m.type==="heart-space")return {...m,d:(elapsed*rate/1600)%1}
  const t=Math.max(0,Math.min(1,elapsed/Math.min(1600,duration*.25)-.65))
  return {...m,c:(elapsed*rate*m.b/60000)%1,lungReveal:t*t*(3-2*t)}
 }
 const period=m.type==="heart"?60000/m.a*2:m.type==="lung"?60000/m.b:m.type==="heart-space"?1600:m.type==="neuron"?4500:12000
 const progress=elapsed===duration?1:((elapsed*rate)%period)/period
 return demonstrationFrame(m,target,progress)
}
