import {scienceDefinition} from "./science-models"
import {captureMeasurement} from "./lab-measurements"
import type {MathModel} from "./smart-math"
export const backgroundInk=(background:string)=>background==="black"||background==="blue"?"#ffffff":"#0f172a"
export function simulationRecordText(model:MathModel){
 const def=scienceDefinition(model.type)
 if(!def)return ""
 const params=def.parameters.map(p=>p.label+": "+String(model[p.key])).join(" · ")
 const measurement=captureMeasurement(model)
 const result=measurement?" · Resultado simulado: "+measurement.result+" "+measurement.unit:""
 const notes=model.labNotes?Object.entries(model.labNotes).filter(([,v])=>v).map(([k,v])=>k+": "+v).join(" · "):""
 const measurements=model.measurements?.length?" · Mediciones registradas: "+model.measurements.length:""
 return (params+result+measurements+(notes?" · "+notes:"")).slice(0,700)
}
