"use client"
import React,{useId} from "react"
import {scienceTemplates,normalizeMath} from "./smart-math"
import {MathInteractiveArt} from "./MathInteractiveArt"
import {renders} from "./chem-assets"
export default function JournalReferencePreview({simulation,missionId}:{simulation?:string;missionId?:number}){
 const uid=useId().replace(/[^a-zA-Z0-9]/g,"")
 const template=scienceTemplates.find(([kind])=>kind===simulation)
 const model=template&&normalizeMath(template[2])
 return <figure className="mt-2 max-w-xl overflow-hidden rounded-xl border bg-slate-50"><div inert aria-hidden="true" className="pointer-events-none">
 <style>{".journal-static-preview *{animation:none!important;transition:none!important}"}</style>
 {model?<svg className="journal-static-preview block h-auto w-full" viewBox="0 0 560 350"><MathInteractiveArt model={model} width={560} height={350} id={"journal-"+uid}/></svg>:missionId!==undefined?<div className="flex items-end justify-center gap-4 p-4">{[missionId<=1?"flask":"glass","bottle","dropper"].map((key,i)=><img key={i} src={renders[key]} alt="" className="h-28 w-auto object-contain"/>)}</div>:null}
 </div><figcaption className="border-t bg-white p-2 text-xs text-slate-500">{model?"Vista estática del modelo predefinido":"Materiales gráficos reutilizados del laboratorio de química"} · Referencia ilustrativa, no captura de los resultados obtenidos.</figcaption></figure>
}
