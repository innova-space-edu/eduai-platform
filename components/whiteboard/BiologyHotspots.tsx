import React from "react"
import type { MathModel } from "./smart-math"
import { biologyPoints } from "./biology-hotspots"
export function BiologyHotspots({model,width,height,selectedId,onSelect}:{model:MathModel;width:number;height:number;selectedId?:string;onSelect:(id:string)=>void}){
 const points=biologyPoints(model)
 if(!points.length)return null
 return <svg data-biology-hotspots={model.type} width={width} height={height} viewBox="0 0 560 350" preserveAspectRatio="xMidYMid meet" overflow="hidden" pointerEvents="none">{points.map((p,i)=><g key={p.id} role="button" tabIndex={0} aria-label={"Información: "+p.title} aria-pressed={selectedId===p.id} data-bio-point={p.id} transform={`translate(${p.x} ${p.y})`} pointerEvents="all" className="cursor-pointer" onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();onSelect(p.id)}} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();onSelect(p.id)}}}><title>{p.title}</title><circle r="12" fill="transparent"/><circle r={selectedId===p.id?9:6.5} fill={selectedId===p.id?"#f59e0b":"#075985"} stroke="white" strokeWidth="1.5"/><text textAnchor="middle" y="3" fontSize={8} fontWeight={800} fill="white" pointerEvents="none">{p.guide?i+1:"i"}</text></g>)}</svg>
}
