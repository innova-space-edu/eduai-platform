// Educational cycle timing, not a hemodynamic or pulmonary clinical model.
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const phase=(p:number,start:number,end:number)=>p<=start?0:p>=end?1:(p-start)/(end-start)
const ease=(t:number)=>t*t*(3-2*t)
export function cardiacCycle(progress:number,rate:number,strokeVolume:number){
 const p=clamp(progress),filling=p<.45||p>=.85,ejection=p>=.52&&p<.78
 const contraction=p<.45?0:p<.52?ease(phase(p,.45,.52))*.25:p<.78?.25+.75*ease(phase(p,.52,.78)):p<.85?1:1-ease(phase(p,.85,1))
 const stage=p<.35?"Llenado ventricular":p<.45?"Sístole auricular":p<.52?"Contracción isovolumétrica":p<.78?"Eyección ventricular":p<.85?"Relajación isovolumétrica":"Llenado ventricular"
 return {p,stage,avOpen:filling,semilunarOpen:ejection,contraction,output:rate*strokeVolume/1000,seconds:60/rate}
}
export function respiratoryCycle(progress:number,rate:number,tidalVolume:number){
 const p=clamp(progress),volume=(1-Math.cos(2*Math.PI*p))/2
 const direction=p===0||p===.5||p===1?0:p<.5?1:-1
 return {p,volume,direction,stage:direction===1?"Inspiración":direction===-1?"Espiración":"Transición respiratoria",displaced:tidalVolume*volume,minute:rate*tidalVolume/1000,seconds:60/rate}
}
