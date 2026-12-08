import React from "react"
import type { MathModel } from "./smart-math"
import { SceneText } from "./model-visuals"
import { anatomyRenderAssets } from "./anatomy-render-assets"
import { skeletalFrame,skeletalView,skeletalPartAt,skeletalPoints,skeletalDetailView,anatomyImageWidth,anatomyImageName,anatomyImageKey } from "./skeletal-image-atlas"
const label=(text:string,x:number,y:number,size=11,color="#334155",available=200,weight=400)=><SceneText {...{text,x,y,size,color,available,weight}}/>
const lines=(s:string,limit=34)=>{const out:string[]=[];let line="";for(const word of s.split(" ")){if(line&&line.length+word.length+1>limit){out.push(line);line=word}else line+=(line?" ":"")+word}if(line)out.push(line);return out}
export function SkeletalImageScene({model:m}:{model:MathModel}){
 const f=skeletalFrame,points=skeletalPoints(m),active=points.find(q=>q.id===m.skeletalPart),p=active?skeletalPartAt(active.id,m.b):undefined
 const img=<image href={anatomyRenderAssets[m.b]} x="0" y="0" width={anatomyImageWidth(m.b)} height="1000" preserveAspectRatio="none" pointerEvents="none"/>
 const detail=p?skeletalDetailView(p,m.b).join(" "):""
 return <g data-biology-atlas="skeleton" data-human-anatomy={m.b} data-anatomy-layer={anatomyImageKey(m.b)} data-anatomy-image={anatomyImageKey(m.b)} data-skeletal-image="true">
 {label("Atlas humano · Sistema "+anatomyImageName(m.b).toLowerCase(),280,25,18,"#17342f",530,700)}
 <rect x="12" y="42" width="295" height="283" rx="10" fill="#fff" stroke="#d4e3dd"/>
 <svg x={f.x} y={f.y} width={f.w} height={f.h} viewBox={skeletalView(m).join(" ")} preserveAspectRatio="xMidYMid meet" overflow="hidden">{img}</svg>
 {active&&<path d={`M${active.x} ${active.y} L305 ${active.y} L317 100`} fill="none" stroke="#2563eb" strokeWidth=".9" opacity=".65" pointerEvents="none"/>}
 <rect x="318" y="77" width="230" height="248" rx="9" fill="#fff" stroke="#d4e3dd"/>
 {p?<g data-skeletal-card={p.id}><rect x="324" y="82" width="218" height="25" rx="6" fill="#e8f1ff"/>{label(p.title,427,98,12,"#17468c",192,700)}<g data-skeletal-action="close" role="button" tabIndex={0} aria-label="Cerrar ficha" style={{cursor:"pointer"}}><rect x="521" y="83" width="20" height="22" rx="4" fill="#dbeafe"/>{label("×",531,98,15,"#17468c",18,700)}</g>
 <svg x="333" y="112" width="200" height="92" viewBox={detail} preserveAspectRatio="xMidYMid meet" overflow="hidden">{img}</svg>
 {label("FUNCIÓN",433,216,9,"#2563eb",205,700)}{lines(p.description).map((l,i)=><g key={i}>{label(l,433,228+i*10,9.5,"#334155",207)}</g>)}
 {label("DATO CLAVE",433,260,9,"#2563eb",205,700)}{lines(p.detail).map((l,i)=><g key={i}>{label(l,433,272+i*10,9.5,"#334155",207)}</g>)}
 <g data-skeletal-action="zoom" role="button" tabIndex={0} aria-label="Ampliar estructura seleccionada" style={{cursor:"pointer"}}><rect x="330" y="303" width="206" height="17" rx="5" fill="#e0efff"/>{label("Acercar a esta estructura",433,315,10,"#17468c",195,700)}</g></g>:<g>{label("Explora el sistema",433,110,14,"#17468c",220,700)}{(points.length?["Selecciona un micropunto","para consultar su función.","Usa la ampliación regional","para distinguir estructuras."]:["No hay puntos en esta región.","Vuelve al cuerpo completo","o cambia la región anatómica."]).map((l,i)=><g key={i}>{label(l,433,142+i*16,11,"#475569",220)}</g>)}<g data-skeletal-action="region" role="button" tabIndex={0} aria-label="Ampliar región anatómica" style={{cursor:"pointer"}}><rect x="330" y="222" width="206" height="23" rx="5" fill="#e0efff"/>{label("Ampliar región seleccionada",433,237,10,"#17468c",195,700)}</g></g>}
 {m.c===1&&<g data-skeletal-action="reset" role="button" tabIndex={0} aria-label="Volver a cuerpo completo" style={{cursor:"pointer"}}><rect x="22" y="47" width="99" height="18" rx="5" fill="#e0efff"/>{label("Cuerpo completo",71.5,60,10,"#17468c",95,700)}</g>}
 {label("Ilustración anatómica didáctica · ampliación de la imagen, no malla clínica",280,338,10,"#64748b",530)}
 </g>
}
