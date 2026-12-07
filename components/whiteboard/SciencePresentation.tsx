import React from "react"

// Qualitative conventional current; speed is compressed for legibility, not electron drift speed.
export function CurrentFlow({path,current,length=1000}:{path:string;current:number;length?:number}){
 if(!(current>0))return null
 const duration=Math.max(.8,Math.min(12,length/160/Math.sqrt(current)))
 const count=Math.max(2,Math.min(12,Math.round(length/85)))
 return <g pointerEvents="none" aria-hidden="true" className="science-current-flow"><style>{'@media (prefers-reduced-motion: reduce){.science-current-flow{display:none}}'}</style>
 {Array.from({length:count},(_,i)=><circle key={i} r="3.8" fill="#0284c7" stroke="#fff" strokeWidth="1"><animateMotion path={path} dur={duration+"s"} begin={-duration*i/count+"s"} repeatCount="indefinite"/></circle>)}</g>
}

export function ScienceBackdrop({subject}:{subject?:string}){
 const tint=subject==="Biología"?"#ecfdf5":subject==="Química"?"#f0fdfa":"#eff6ff"
 return <g pointerEvents="none"><rect x="10" y="10" width="540" height="330" rx="13" fill={tint} opacity=".55"/><path d="M24 38 H536" stroke="#cbd5e1" strokeOpacity=".7"/><path d="M24 326 H536" stroke="#cbd5e1" strokeOpacity=".45"/></g>
}
