"use client"
import React, { useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"

// Native disclosure preserves mounted inputs and their drafts while the group is closed.
// The selected object owns the component key; switching objects starts with relevant defaults.
export function PanelSection({title,children,initialOpen=false,meta}:{title:string;children:ReactNode;initialOpen?:boolean;meta?:string}){
 const [open,setOpen]=useState(initialOpen)
 return <details data-panel-section={title} open={open} onToggle={e=>setOpen(e.currentTarget.open)} className="group min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
  <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 [&::-webkit-details-marker]:hidden">
   <span className="min-w-0 flex-1 break-words">{title}</span>{meta&&<span className="shrink-0 text-[10px] font-normal text-slate-500">{meta}</span>}<ChevronDown size={15} aria-hidden="true" className="shrink-0 text-slate-500 transition-transform group-open:rotate-180"/>
  </summary>
  <div className="min-w-0 space-y-2 border-t border-slate-100 p-2.5 text-xs">{children}</div>
 </details>
}
export type PanelOption={value:string;label:string}
export function PanelAction({label,options,actionLabel,onAction,disabled=false}:{label:string;options:PanelOption[];actionLabel:string;onAction:(value:string)=>void;disabled?:boolean}){
 const [draft,setDraft]=useState("")
 const value=options.some(o=>o.value===draft)?draft:""
 return <div className="space-y-1.5"><label className="block text-xs font-medium text-slate-700">{label}<select value={value} onChange={e=>setDraft(e.target.value)} disabled={disabled||!options.length} className="mt-1 min-h-10 w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 py-2 text-xs focus:border-blue-500 focus:outline-none"><option value="">Seleccionar…</option>{options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
 <button type="button" disabled={!value||disabled} onClick={()=>{if(!value||disabled)return;onAction(value);setDraft("")}} className="min-h-9 w-full rounded-md bg-blue-600 px-2 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40">{actionLabel}</button></div>
}

// Shared controls for mathematical and scientific demonstrations; no action fires on render.
export function PlaybackControls({title="Animación y reproducción",playing,active,percent,speed,onPlay,onPause,onReset,onSpeed,durationSec,onDuration}:{title?:string;playing:boolean;active:boolean;percent:number;speed:number;onPlay:()=>void;onPause:()=>void;onReset:()=>void;onSpeed:(value:number)=>void;durationSec?:number;onDuration?:(value:number)=>void}){
 const action="min-h-10 rounded-md px-2 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
 return <div data-panel-playback="true" className="min-w-0 space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2"><div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-emerald-900">{title}</span><span className="text-[10px] tabular-nums text-slate-600">{active?percent+" %":"Lista"}</span></div><div className="flex flex-wrap gap-1.5"><button type="button" aria-label={playing?"Pausar demostración":"Reproducir demostración"} onClick={playing?onPause:onPlay} className={action+" flex-1 bg-emerald-700 text-white"}>{playing?"Pausar":active&&percent<100?"Continuar":active?"Repetir":"▶ Reproducir"}</button><button type="button" disabled={!active} onClick={onReset} className={action+" border bg-white disabled:opacity-40"}>Reiniciar</button><select aria-label="Velocidad de animación" value={speed} disabled={playing} onChange={e=>onSpeed(Number(e.target.value))} className="min-h-10 rounded-md border bg-white px-1.5 text-xs"><option value={.5}>0,5×</option><option value={1}>1×</option><option value={2}>2×</option></select></div>{onDuration&&<label className="flex items-center justify-between gap-2 text-xs">Duración total<select aria-label="Duración de reproducción" value={durationSec} disabled={playing} onChange={e=>onDuration(Number(e.target.value))} className="min-h-10 rounded-md border bg-white px-2">{[5,10,15,30,45,60].map(s=><option key={s} value={s}>{s} s</option>)}</select></label>}{active&&<progress aria-label="Avance de la demostración" max={100} value={percent} className="block h-1.5 w-full accent-emerald-700"/>}</div>
}
