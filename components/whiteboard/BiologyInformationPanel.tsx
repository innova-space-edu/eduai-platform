import React from "react"
import type { BioPoint } from "./biology-hotspots"
export function BiologyInformationPanel({points,selectedId,visible,onVisible,onSelect,requiredSelection=false,showCard=true}:{points:BioPoint[];selectedId?:string;visible:boolean;onVisible:(value:boolean)=>void;onSelect:(id:string|null)=>void;requiredSelection?:boolean;showCard?:boolean}){
 const active=points.find(p=>p.id===selectedId),hasPrintedPoints=points.some(p=>p.printed)
 return <section data-bio-info-section="true" aria-label="Información de estructuras" className="min-w-0 space-y-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
 <div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-slate-800">Información de estructuras</h3><label className="flex shrink-0 items-center gap-1 text-[10px] text-slate-600"><input type="checkbox" checked={visible} onChange={e=>onVisible(e.target.checked)}/> {hasPrintedPoints?"Puntos extra":"Puntos"}</label></div>
 <select aria-label="Explorar estructura biológica" value={active?.id||""} onChange={e=>onSelect(e.target.value||null)} className="min-h-10 w-full rounded-md border border-slate-300 bg-white px-2 text-xs">{!requiredSelection&&<option value="">Seleccionar estructura…</option>}{points.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select>
 {hasPrintedPoints&&<p className="text-[10px] leading-snug text-slate-500">Las marcas originales de la ilustración permanecen visibles.</p>}
 {showCard?<div data-bio-info-card="true" aria-live="polite" className="min-h-[56px] rounded-md border border-slate-100 bg-slate-50 p-2.5">
 {active?<><div className="flex items-start justify-between gap-2"><p className="font-bold leading-snug text-sky-900">{active.title}</p>{!requiredSelection&&<button type="button" aria-label="Cerrar ficha informativa" onClick={()=>onSelect(null)} className="shrink-0 rounded px-2 text-slate-600">×</button>}</div><p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Función</p><p className="leading-relaxed text-slate-800">{active.description}</p><p className="mt-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Dato clave</p><p className="leading-relaxed text-slate-700">{active.detail}</p></>:<p className="leading-relaxed text-slate-500">Toca un punto pequeño o selecciona una estructura. Su ficha aparecerá siempre aquí.</p>}
 </div>:<p className="text-[10px] leading-snug text-slate-500">Toca un punto o elige una estructura para ver su ficha junto a la ilustración.</p>}
 </section>
}
