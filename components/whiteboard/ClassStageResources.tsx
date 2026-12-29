"use client"
import {useEffect,useState} from "react"
import {ExternalLink,FileText,Image as ImageIcon,Plus,Video,X} from "lucide-react"
import {resource,type ClassStep,type ClassResource} from "./class-session"
import {classResourcePreview,inferClassResourceKind,safeClassLink} from "./class-resource-preview"

const btn="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-50 disabled:opacity-40"
const field="min-w-0 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm focus:border-blue-500 focus:outline-none"

export function ClassStageResources({step,editing,onPatch,resourcePreview}:{step:ClassStep;editing:boolean;onPatch:(fn:(step:ClassStep)=>ClassStep)=>void;resourcePreview:{url:string;revision:number}|null}){
  const [link,setLink]=useState("")
  const [label,setLabel]=useState("")
  const [kind,setKind]=useState<ClassResource["kind"]>("archivo")
  const [preview,setPreview]=useState("")
  useEffect(()=>{setLink("");setLabel("");setKind("archivo");setPreview("")},[step.id])
  useEffect(()=>{if(resourcePreview?.url)setPreview(resourcePreview.url)},[resourcePreview])
  const selected=step.resources.find(r=>r.url===preview)
  const media=selected?classResourcePreview(selected.url,selected.kind):null
  const safe=safeClassLink(link)
  const duplicate=step.resources.some(r=>r.url===safe)
  function addResource(){
    if(!safe||duplicate||step.resources.length>=20)return
    const actual=inferClassResourceKind(safe,kind)
    const r=resource(label.trim()||(actual==="video"?"Video":actual==="imagen"?"Imagen":"Recurso")+" · "+new URL(safe).hostname,safe,actual)
    if(!r)return
    onPatch(s=>s.resources.length>=20||s.resources.some(item=>item.url===r.url)?s:{...s,resources:[...s.resources,r]})
    setLink("");setLabel("")
  }
  if(!editing&&!step.resources.length)return null
  return <div data-class-stage-resources="true" className="mt-3 space-y-2 border-t border-slate-100 pt-3">
    <h4 className="text-xs font-bold text-blue-950">Recursos de la actividad</h4>
    {editing&&<div className="space-y-2 rounded-xl border border-blue-100 bg-blue-50/50 p-2">
      <label className="block text-xs font-semibold text-slate-600">Nombre del recurso (opcional)<input className={field} maxLength={160} value={label} onChange={e=>setLabel(e.target.value)}/></label>
      <label className="block text-xs font-semibold text-slate-600">Enlace HTTPS<input className={field} aria-label="Enlace HTTPS a imagen, video o archivo" inputMode="url" maxLength={2048} placeholder="YouTube, Vimeo, MP4, imagen u otro enlace" value={link} onChange={e=>setLink(e.target.value)}/></label>
      <div className="flex flex-wrap items-center gap-2"><select aria-label="Tipo de recurso" className="rounded-lg border border-slate-200 bg-white p-1 text-sm" value={kind} onChange={e=>setKind(e.target.value as ClassResource["kind"])}><option value="archivo">Detectar / enlace</option><option value="video">Video</option><option value="imagen">Imagen</option></select><button type="button" className={btn} disabled={!safe||duplicate||step.resources.length>=20} onClick={addResource}><Plus size={14}/> Agregar recurso</button></div>
      {link.trim()&&!safe&&<p role="status" className="text-xs text-rose-700">Introduce un enlace HTTPS válido, sin credenciales.</p>}
      {duplicate&&<p role="status" className="text-xs text-amber-800">El recurso ya está en esta actividad.</p>}
      {step.resources.length>=20&&<p className="text-xs text-slate-600">Máximo de 20 recursos por actividad.</p>}
    </div>}
    {!!step.resources.length&&<ul className="space-y-1" aria-label="Recursos de esta actividad">{step.resources.map((r,i)=>{
      const safeLink=safeClassLink(r.url),p=classResourcePreview(r.url,r.kind)
      const Icon=p?.type==="image"?ImageIcon:p||r.kind==="video"?Video:FileText
      return <li className="flex min-w-0 flex-wrap items-center gap-1" key={i+":"+r.url}>
        {p?<button type="button" className={btn+" flex-1 justify-start"} aria-expanded={preview===r.url} aria-label={(preview===r.url?"Cerrar vista previa: ":"Ver vista previa: ")+r.label} onClick={()=>setPreview(v=>v===r.url?"":r.url)}><Icon size={15} className="shrink-0"/><span className="min-w-0 break-all text-left">{r.label}</span></button>:safeLink?<a className={btn+" flex-1 justify-start"} href={safeLink} target="_blank" rel="noopener noreferrer"><Icon size={15} className="shrink-0"/><span className="min-w-0 break-all text-left">{r.label}</span><ExternalLink size={13}/></a>:<span className="flex-1 text-xs text-slate-500">Enlace no válido</span>}
        {p&&safeLink&&<a className={btn} href={safeLink} target="_blank" rel="noopener noreferrer" aria-label={"Abrir enlace: "+r.label} title="Abrir enlace"><ExternalLink size={14}/></a>}
        {editing&&<button type="button" className={btn} aria-label={"Quitar recurso "+r.label} onClick={()=>{onPatch(s=>({...s,resources:s.resources.filter((_,j)=>i!==j)}));if(preview===r.url)setPreview("")}}><X size={14}/></button>}
      </li>
    })}</ul>}
    {selected&&media&&<div className="rounded-lg border border-blue-100 p-2"><div className="mb-2 flex flex-wrap items-center justify-between gap-1"><strong className="min-w-0 break-all text-xs text-blue-950">{selected.label}</strong><button type="button" className={btn} onClick={()=>setPreview("")}><X size={14}/> Cerrar vista previa</button></div>
      {media.type==="youtube"||media.type==="vimeo"?<iframe key={media.src} className="aspect-video w-full max-w-3xl rounded-lg" title={"Video: "+selected.label} src={media.src} sandbox="allow-scripts allow-same-origin allow-presentation" referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy"/>:media.type==="video"?<video className="max-h-72 w-full rounded-lg" controls preload="metadata" src={media.src}/>:<img alt={selected.label} className="max-h-72 max-w-full rounded-lg object-contain" src={media.src} referrerPolicy="no-referrer"/>}
      <p className="mt-1 text-xs text-slate-500">Si el sitio no permite la vista previa, abre el enlace.</p>
    </div>}
  </div>
}
