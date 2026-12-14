import {scienceDefinition} from "./science-models"
import {captureMeasurement} from "./lab-measurements"
import type {MathModel} from "./smart-math"
import type {LabEvent} from "./lab-missions"
export const backgroundInk=(background:string)=>background==="black"||background==="blue"?"#ffffff":"#0f172a"
export function simulationRecordText(model:MathModel){
 const def=scienceDefinition(model.type)
 if(!def)return ""
 const params=def.parameters.map(p=>p.label+": "+String(model[p.key])).join(" · ")
 const measurement=captureMeasurement(model)
 const result=measurement?" · Resultado simulado: "+measurement.result+" "+measurement.unit:""
 const notes=model.labNotes?Object.entries(model.labNotes).filter(([,v])=>v).map(([k,v])=>k+": "+v).join(" · "):""
 const measurements=model.measurements?.length?" · Mediciones registradas: "+model.measurements.length:""
 return (params+result+measurements+(notes?" · "+notes:"")).slice(0,700)||def.label
}

/** Coalesce a continuous drag or slider adjustment; the final parameter value remains. */
export function appendSimulationChanges(existing:LabEvent[],changes:LabEvent[]){
 const next=[...existing]
 for(const event of changes){
  const last=next.at(-1)
  if(last?.key==="sim-change"&&event.key==="sim-change"&&last.run===event.run&&last.simulation===event.simulation&&event.at>=last.at&&event.at-last.at<700)next[next.length-1]=event
  else next.push(event)
 }
 return next
}
