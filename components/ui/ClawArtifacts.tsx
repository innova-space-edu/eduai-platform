"use client"
import { useState } from "react"
import type { ClawArtifact } from "@/lib/superagent/tool-registry"

/** Only server-produced raster/audio artifacts; never render arbitrary HTML. */
export function safeClawArtifacts(raw: unknown): ClawArtifact[] {
  if(!Array.isArray(raw))return []
  return raw.slice(0,3).filter((item):item is ClawArtifact=>{
    if(!item||typeof item!=="object"||typeof item.src!=="string"||typeof item.name!=="string"||item.src.length>3_500_000)return false
    const type=item.src.match(/^data:(image\/(?:png|jpeg|webp)|audio\/mpeg);base64,[A-Za-z0-9+/]+={0,2}$/)?.[1]
    return Boolean(type&&type===item.mimeType&&type.startsWith(item.kind+"/")&&["audio","image"].includes(item.kind))
  })
}
export default function ClawArtifacts({artifacts}:{artifacts?:ClawArtifact[]}) {
  const [expanded,setExpanded]=useState<number|null>(null)
  return <>{safeClawArtifacts(artifacts).map((item,index)=>{
    const ext=item.mimeType==="audio/mpeg"?"mp3":item.mimeType.split("/")[1]
    const name=item.name.replace(/[^\p{L}\p{N}_.-]/gu,"_").slice(0,120)
    const filename=name.endsWith("."+ext)?name:name+"."+ext
    return <figure key={index} className="my-3 min-w-0 max-w-full rounded-xl border border-soft bg-card-theme p-2 overflow-x-auto">
      {item.kind==="image"?<img src={item.src} alt="Imagen obtenida por Claw" className={expanded===index?"block h-auto max-w-none rounded-lg":"mx-auto block h-auto max-h-[70vh] max-w-full rounded-lg object-contain"} />:<audio controls preload="metadata" src={item.src} className="w-full max-w-full"/>}
      <figcaption className="mt-2 flex flex-wrap items-center gap-2 text-xs"><a href={item.src} download={filename} className="rounded-lg border border-soft px-3 py-2 font-semibold text-blue-600">Descargar {ext.toUpperCase()}</a>{item.kind==="image"&&<button type="button" className="rounded-lg border border-soft px-3 py-2 font-semibold text-blue-600" onClick={()=>setExpanded(expanded===index?null:index)}>{expanded===index?"Ajustar a pantalla":"Ver tamaño real"}</button>}<span className="text-muted2">Resultado en esta conversación</span></figcaption>
    </figure>
  })}</>
}
