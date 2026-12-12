import React from "react"
import type { MathModel } from "./smart-math"
import { biologyPoints, layoutBiologyPoints } from "./biology-hotspots"
import { skeletalImageMode, skeletalHitRadius } from "./skeletal-image-atlas"
import { imageCell } from "./cell-image-atlas"
export function BiologyHotspots({model,width,height,selectedId,onSelect}:{model:MathModel;width:number;height:number;selectedId?:string;onSelect:(id:string)=>void}){
 const boneMode=skeletalImageMode(model),raw=biologyPoints(model),points=boneMode?raw.map(p=>({...p,anchorX:undefined,anchorY:undefined})):layoutBiologyPoints(raw)
 if(!points.length||(imageCell(model)&&model.c===1))return null
 const guides=points.filter(p=>p.guide)
 return <svg data-biology-hotspots={model.type} width={width} height={height} viewBox="0 0 560 350" preserveAspectRatio="xMidYMid meet" overflow="hidden" pointerEvents="none">
 {guides.length>0&&<g pointerEvents="none"><rect x="12" y="44" width={Math.max(72,49+guides.length*18)} height="17" rx="5" fill="#fff" fillOpacity=".94" stroke="#cbd5e1" strokeWidth=".65"/><text x="19" y="55.5" fontSize="8" fill="#475569" fontWeight="600">Guía</text></g>}
 {points.map(p=><g key={p.id} role="button" tabIndex={0} aria-label={"Información: "+p.title} aria-pressed={selectedId===p.id} data-bio-point={p.id} data-bio-guide={String(!!p.guide)} transform={`translate(${p.x} ${p.y})`} pointerEvents="all" className="cursor-pointer outline-none focus-visible:stroke-blue-600" onPointerDown={e=>e.stopPropagation()} onDoubleClick={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();onSelect(p.id)}} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();onSelect(p.id)}}}>
 <title>{p.title}</title>
 {model.type==="cell-space"&&!p.guide&&<rect x="-10" y="-11" width="169" height="22" rx="6" fill={selectedId===p.id?"#059669":"transparent"} fillOpacity=".12"/>}
 {p.anchorX!==undefined&&p.anchorY!==undefined&&<path d={`M0 0 L${p.anchorX-p.x} ${p.anchorY-p.y}`} stroke="#075985" strokeWidth=".65" opacity=".7" pointerEvents="none"/>}
 <circle data-bio-hit="true" r={boneMode?skeletalHitRadius(p,points):8.5} fill="transparent"/>
 {selectedId===p.id&&(!p.printed||boneMode)&&<circle r={boneMode?3.5:5} stroke="#b45309" strokeWidth="1" fill="none" pointerEvents="none"/>}
 <circle data-bio-dot="true" r={boneMode?Math.min(selectedId===p.id?2.4:1.8,skeletalHitRadius(p,points)*.75):selectedId===p.id?3.2:2.5} fill={selectedId===p.id?"#d97706":"#075985"} stroke="white" strokeWidth=".9" opacity={p.printed?0:1} pointerEvents="none"/>
 </g>)}</svg>
}
