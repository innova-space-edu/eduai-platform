import { CardiacAtlas } from "./CardiacAtlas"
import React from "react"
import type { MathModel } from "./smart-math"
import { PulmonaryAtlas } from "./PulmonaryAtlas"
export function CardioRespiratoryScene({model:m,uid}:{model:MathModel;uid:string}){
 const defs=<defs>{[["muscle","#f4ac92","#a64148","#651a31"],["red","#ed9691","#bf3043","#76152f"],["blue","#9ec9ed","#326cae","#173d77"],["lung","#ffc4bd","#c05c77","#7e3153"],["airway","#fff5df","#e1bda1","#a17c6b"],["alveolus","#ffcfb8","#d0808e","#8e4168"]].map(([n,a,b,c])=><radialGradient key={n} id={uid+"-cr-"+n} cx="30%" cy="22%" r="85%"><stop stopColor={a}/><stop offset="55%" stopColor={b}/><stop offset="100%" stopColor={c}/></radialGradient>)}</defs>
 return <g data-biology-atlas={m.type} data-cardiorespiratory={m.type}>{defs}{m.type==="heart"?<CardiacAtlas m={m} uid={uid}/>:<PulmonaryAtlas m={m} uid={uid}/>}</g>
}
