"use client"
import { useMemo,useState } from "react"
import { mathTemplates,scienceTemplates,normalizeMath,mathParameters } from "@/components/whiteboard/smart-math"
import { scienceDefinition } from "@/components/whiteboard/science-models"
import { MathInteractiveArt } from "@/components/whiteboard/MathInteractiveArt"
import { ChevronLeft,ChevronRight, Search } from "lucide-react"

const featured = ["quadratic","oblique","motion","refraction","molecule","reaction","cell","heart"]
const subjects=["Todos","Matemática","Física","Química","Biología"] as const
const all = [
 ...mathTemplates.map(([kind,title,initial])=>({kind,title,initial,subject:"Matemática"})),
 ...scienceTemplates.map(([kind,title,initial])=>({kind,title,initial,subject:scienceDefinition(kind)?.subject||"Ciencias"}))
].sort((a,b)=>{
 const ai=featured.indexOf(a.kind),bi=featured.indexOf(b.kind)
 return (ai===-1?999:ai)-(bi===-1?999:bi)
})
const normalize=(value:string)=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
const PAGE_SIZE=8
export default function WhiteboardModelGallery(){
 const [subject,setSubject]=useState<string>("Todos"),[query,setQuery]=useState(""),[page,setPage]=useState(0)
 const filtered=useMemo(()=>all.filter(item=>(subject==="Todos"||item.subject===subject)&&normalize(item.title+" "+item.subject+" "+item.kind).includes(normalize(query.trim()))),[subject,query])
 const pageCount=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE)),current=Math.min(page,pageCount-1)
 return <section className="mt-8 scroll-mt-4" aria-labelledby="simulation-title" id="simulaciones">
   <div className="rounded-3xl border border-medium bg-card-theme p-4 sm:p-6">
     <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-300">Pizarra interactiva · catálogo real</p>
     <h2 id="simulation-title" className="mt-1 text-xl font-bold sm:text-2xl">Explora las {all.length} simulaciones y modelos</h2>
     <p className="mt-2 text-sm leading-relaxed text-muted2">Estas imágenes son vistas previas generadas por el mismo motor gráfico del cuaderno; no son datos de estudiantes ni resultados de una clase. En la herramienta puedes insertar el modelo, seleccionar propiedades, modificar parámetros, animar cuando corresponda y registrar observaciones.</p>
     <div className="mt-4 flex flex-wrap gap-2" aria-label="Asignatura de simulación">
       {subjects.map(item=><button key={item} type="button" onClick={()=>{setSubject(item);setPage(0)}} aria-pressed={subject===item} className={"min-h-10 rounded-full border px-3.5 py-2 text-xs font-semibold "+(subject===item?"border-blue-600 bg-blue-600 text-white":"border-medium hover:bg-card-soft-theme text-sub")}>{item}{item==="Todos"?"":` (${all.filter(x=>x.subject===item).length})`}</button>)}
     </div>
     <div className="relative mt-3">
       <Search size={16} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2"/>
       <input aria-label="Buscar simulaciones" type="search" placeholder="Ej.: mitosis, circuito, función…" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}} className="min-h-11 w-full rounded-xl border border-medium bg-input-theme py-3 pl-10 pr-3 text-sm text-main focus:border-blue-500 outline-none"/>
     </div>
   </div>
   <p className="my-3 text-sm text-muted2" role="status" aria-live="polite">{filtered.length?`Viendo ${current*PAGE_SIZE+1}–${Math.min((current+1)*PAGE_SIZE,filtered.length)} de ${filtered.length} modelos`:"No hay modelos que coincidan."}</p>
   <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
     {filtered.slice(current*PAGE_SIZE,(current+1)*PAGE_SIZE).map(item=>{
       const model=normalizeMath(item.initial)
       if(!model)return null
       const def=scienceDefinition(item.kind),parameters=mathParameters(model),controls=parameters.map(p=>p.label)
       return <figure key={item.kind} data-guide-simulation={item.kind} className="min-w-0 overflow-hidden rounded-2xl border border-medium bg-card-theme">
         <div inert aria-hidden="true" className="pointer-events-none overflow-hidden bg-white">
           <svg viewBox="0 0 560 350" width="560" height="350" className="block h-auto w-full" aria-hidden="true">
              <MathInteractiveArt model={model} width={560} height={350} id={"platform-guide-"+item.kind}/>
           </svg>
         </div>
         <figcaption className="border-t border-soft p-3">
           <p className="text-[11px] font-semibold uppercase tracking-wide text-muted2">{item.subject}{def?.animation?" · animación":""}</p>
           <h3 className="mt-1 font-bold leading-tight">{item.title}</h3>
           <p className="mt-1.5 text-xs leading-relaxed text-muted2">{controls.length?"Parámetros: "+controls.join(" · "):"Modelo con controles propios en el cuaderno."}</p>
         </figcaption>
       </figure>
     })}
   </div>
   {pageCount>1&&<nav aria-label="Páginas de simulaciones" className="mt-4 flex flex-wrap items-center justify-center gap-3">
     <button type="button" onClick={()=>setPage(Math.max(0,current-1))} disabled={current===0} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-medium bg-card-theme px-3.5 text-sm font-semibold disabled:opacity-40"><ChevronLeft size={17} aria-hidden="true"/> Anterior</button>
     <span aria-live="polite" className="text-sm text-muted2">Página {current+1} de {pageCount}</span>
     <button type="button" onClick={()=>setPage(Math.min(pageCount-1,current+1))} disabled={current===pageCount-1} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-medium bg-card-theme px-3.5 text-sm font-semibold disabled:opacity-40">Siguiente <ChevronRight size={17} aria-hidden="true"/></button>
   </nav>}
   <p className="mt-4 rounded-2xl border border-medium bg-card-theme p-4 text-sm leading-relaxed text-muted2">Los modelos son recursos educativos, algunos cualitativos o simplificados. Elige una simulación en Insertar y comprueba las condiciones y propiedades del modelo antes de utilizarla para enseñar.</p>
 </section>
}
