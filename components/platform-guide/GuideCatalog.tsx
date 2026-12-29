"use client"
import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, ChevronRight, Search, X } from "lucide-react"
import { agentGuides, formatGuides, spaceGuides, guideCategories, filterGuides, type GuideEntry } from "@/lib/platform-guide"
import GuideArtwork from "./GuideArtwork"

function Status({entry}:{entry:GuideEntry}){
 if(entry.status==="maintenance")return <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">En mantenimiento</span>
 if(entry.status==="restricted")return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">Acceso autorizado</span>
 return <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{background:entry.color+"14",color:"var(--text-secondary)"}}>{entry.kind==="agent"?"Agente":entry.kind==="format"?"Formato":"Espacio"}</span>
}

export function GuideCard({entry}:{entry:GuideEntry}){
 return <article data-guide-card={entry.slug} className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-medium bg-card-theme shadow-sm transition-colors hover:border-blue-400/60">
    <Link href={"/acerca/"+entry.slug} prefetch={false} className="block rounded-t-3xl focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-blue-600" aria-label={"Ver guía de "+entry.title}>
      <GuideArtwork entry={entry}/>
    </Link>
    <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-1"><Status entry={entry}/><span className="text-[10px] text-muted2">Ilustración</span></div>
      <h3 className="text-lg font-bold leading-tight tracking-tight">{entry.title}</h3>
      <p className="flex-1 text-sm leading-relaxed text-muted2">{entry.description}</p>
      <Link href={"/acerca/"+entry.slug} prefetch={false} className="mt-2 inline-flex min-h-11 items-center justify-between gap-2 rounded-xl border border-medium px-3.5 py-2.5 text-sm font-semibold hover:bg-card-soft-theme focus-visible:outline-2 focus-visible:outline-blue-600" aria-label={"Descubrir cómo usar "+entry.title}>
        Ver funciones y cómo usar <ChevronRight size={17} aria-hidden="true" className="shrink-0"/>
      </Link>
    </div>
 </article>
}

const stats=[
  {count:agentGuides.length,label:"Agentes del catálogo"},
  {count:formatGuides.length,label:"Formatos de Creator Hub"},
  {count:spaceGuides.length,label:"Espacios y herramientas"},
]
const PAGE_SIZE=12
export default function GuideCatalog(){
  const [query,setQuery]=useState(""),[category,setCategory]=useState("Todos"),[limit,setLimit]=useState(PAGE_SIZE)
  const results=useMemo(()=>filterGuides(query,category),[query,category])
  const choose=(next:string)=>{setCategory(next);setLimit(PAGE_SIZE)}
  const changeQuery=(next:string)=>{setQuery(next);setLimit(PAGE_SIZE)}
  const featured=["claw","pizarra-interactiva","creator-hub"].map(slug=>[...agentGuides,...spaceGuides].find(x=>x.slug===slug)!)
  return <>
    <section className="relative isolate overflow-hidden rounded-[2rem] border border-strong bg-card-theme p-6 sm:p-10" aria-labelledby="guide-title" style={{backgroundImage:"radial-gradient(ellipse at 95% 20%,rgba(99,102,241,.16),transparent 54%),radial-gradient(ellipse at 0% 100%,rgba(14,165,233,.11),transparent 55%)"}}>
      <div className="grid gap-7 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-800"><BookOpen size={15} aria-hidden="true"/> Recorrido visual</span>
          <h1 id="guide-title" className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">Acerca de <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">EduAI Platform</span></h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted2 sm:text-lg">Un espacio educativo para aprender, enseñar, investigar y crear. Conoce las herramientas, descubre sus funciones y aprende a usarlas paso a paso, sin iniciar sesión.</p>
          <a href="#explorar-herramientas" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-blue-600 px-5 text-sm font-bold text-white shadow-lg shadow-blue-500/15 hover:bg-blue-700">Explorar la guía <ArrowRight size={19} aria-hidden="true"/></a>
        </div>
        <div className="grid gap-3 self-stretch md:grid-cols-3 lg:grid-cols-1">
          {featured.map((item)=><Link key={item.slug} href={"/acerca/"+item.slug} prefetch={false} className="flex min-w-0 items-center gap-3 rounded-2xl border border-medium bg-card-theme p-3 shadow-sm hover:border-blue-400 md:flex-col md:items-start lg:flex-row lg:items-center">
            <div className="w-[104px] shrink-0 overflow-hidden rounded-lg md:w-full lg:w-[104px]"><GuideArtwork entry={item}/></div>
            <div className="min-w-0"><p className="font-bold text-main">{item.title}</p><span className="text-xs font-medium text-muted2">Explorar funciones <ArrowRight size={12} className="inline" aria-hidden="true"/></span></div>
          </Link>)}
        </div>
      </div>
      <dl className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {stats.map(s=><div key={s.label} className="rounded-xl border border-medium bg-card-theme px-4 py-3"><dt className="text-xs font-semibold text-muted2">{s.label}</dt><dd className="mt-0.5 text-2xl font-bold tabular-nums">{s.count}</dd></div>)}
      </dl>
      <p className="mt-3 text-xs leading-relaxed text-muted2">La guía presenta capacidades del catálogo actual. Algunos servicios pueden depender de disponibilidad, permisos, conexión o cuenta; Video Studio está en mantenimiento. No se necesita cuenta para consultar esta página; abrir herramientas puede requerirla.</p>
    </section>

    <section id="explorar-herramientas" aria-labelledby="guide-explore-title" className="mt-8 scroll-mt-4">
      <h2 id="guide-explore-title" className="text-2xl font-bold tracking-tight">Descubre cada herramienta</h2>
      <p className="mt-1 text-sm text-muted2">Busca por nombre, función o asignatura. Selecciona una tarjeta para ver su recorrido completo.</p>
      <div className="mt-4 rounded-3xl border border-medium bg-card-theme p-4 sm:p-5">
        <div className="relative">
          <label htmlFor="guide-search" className="text-sm font-semibold">Buscar en la guía</label>
          <div className="relative mt-2">
            <Search size={19} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted2"/>
            <input id="guide-search" type="search" value={query} onChange={e=>changeQuery(e.target.value)} placeholder="Ej.: pizarra, química, PDF, evaluación…" className="min-h-12 w-full rounded-2xl border border-medium bg-input-theme py-3 pl-12 pr-14 text-main outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-400/30"/>
            {query&&<button type="button" aria-label="Limpiar búsqueda" onClick={()=>changeQuery("")} className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-muted2 hover:bg-card-soft-theme"><X size={17}/></button>}
          </div>
        </div>
        <fieldset className="mt-4">
          <legend className="text-xs font-semibold uppercase tracking-wide text-muted2">Categorías</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Todos",...guideCategories].map(item=><button key={item} type="button" aria-pressed={category===item} onClick={()=>choose(item)} className={"min-h-10 rounded-full border px-3 py-2 text-xs font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-blue-600 "+(category===item?"border-blue-600 bg-blue-600 text-white":"border-medium text-sub hover:bg-card-soft-theme")}>{item}</button>)}
          </div>
        </fieldset>
      </div>
      <p role="status" aria-live="polite" className="mb-3 mt-4 text-sm font-medium text-muted2">{results.length===0?"No hay herramientas que coincidan":`Viendo ${Math.min(limit,results.length)} de ${results.length} herramientas`}</p>
      {results.length===0?<div className="rounded-2xl border border-medium bg-card-theme p-8 text-center"><h3 className="font-bold">No encontramos ese tema</h3><p className="mt-2 text-sm text-muted2">Prueba con un término más corto o elige otra categoría.</p><button type="button" className="mt-4 rounded-xl border border-medium px-4 py-2 font-semibold" onClick={()=>{choose("Todos");changeQuery("")}}>Mostrar todo</button></div>:
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{results.slice(0,limit).map(entry=><GuideCard key={entry.slug} entry={entry}/>)}</div>}
      {limit<results.length&&<div className="mt-5 flex justify-center"><button type="button" onClick={()=>setLimit(n=>Math.min(results.length,n+PAGE_SIZE))} className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-medium bg-card-theme px-5 font-semibold hover:bg-card-soft-theme">Mostrar más herramientas <ChevronRight size={17} aria-hidden="true"/></button></div>}
    </section>
  </>
}
