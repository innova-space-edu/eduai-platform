import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ExternalLink, LockKeyhole, Wrench } from "lucide-react"
import { guideEntries,findGuide,formatGuides, type GuideEntry } from "@/lib/platform-guide"
import GuideFrame from "@/components/platform-guide/GuideFrame"
import GuideArtwork from "@/components/platform-guide/GuideArtwork"
import WhiteboardModelGallery from "@/components/platform-guide/WhiteboardModelGallery"

type Params = {params:Promise<{slug:string}>}
export function generateStaticParams(){return guideEntries.map(item=>({slug:item.slug}))}
export const dynamicParams=false
export async function generateMetadata({params}:Params):Promise<Metadata>{
 const item=findGuide((await params).slug)
 return item?{title:`${item.title} | Guía de EduAI Platform`,description:item.description}:{title:"Guía de EduAI Platform"}
}
function ToolLink({entry}:{entry:GuideEntry}){
 if(entry.status==="maintenance")return <span className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 font-semibold text-amber-900"><Wrench size={17} aria-hidden="true"/> Generación no disponible</span>
 if(entry.status==="restricted")return <Link href="/login" className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-slate-700 px-4 font-semibold text-white"><LockKeyhole size={17} aria-hidden="true"/> Entrar con cuenta autorizada</Link>
 return entry.href?<Link data-guide-open={entry.slug} href={entry.href} prefetch={false} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700"><ExternalLink size={17} aria-hidden="true"/>{entry.slug==="descargar"?"Ir a la descarga oficial":"Abrir "+entry.title}</Link>:null
}
function Related({entries,title}:{entries:GuideEntry[];title:string}){
 if(!entries.length)return null
 return <section className="mt-7" aria-label={title}>
   <h2 className="text-xl font-bold tracking-tight">{title}</h2>
   <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {entries.map(item=><Link key={item.slug} href={"/acerca/"+item.slug} prefetch={false} className="flex min-w-0 items-start gap-3 rounded-2xl border border-medium bg-card-theme p-3.5 hover:border-blue-400">
      <div className="w-24 shrink-0 overflow-hidden rounded-lg"><GuideArtwork entry={item}/></div>
      <div className="min-w-0 flex-1"><h3 className="font-semibold leading-tight">{item.title}</h3><p className="mt-1 text-xs leading-snug text-muted2">{item.description}</p></div>
      <ArrowRight size={15} className="mt-1 shrink-0 text-muted2" aria-hidden="true"/>
    </Link>)}
   </div>
 </section>
}
const realPreviews:Record<string,{src:string;alt:string;caption:string}> = {
  claw:{src:"/login/welcome-claw.png",alt:"Vista del copiloto Claw en el panel de EduAI",caption:"Captura real de la consola Claw, adaptada para la guía."},
  agentes:{src:"/login/welcome-agents.png",alt:"Catálogo de agentes de IA con tarjetas y buscador",caption:"Captura real del catálogo de agentes, adaptada para la guía."},
  "creator-hub":{src:"/login/welcome-creative.png",alt:"Tarjetas de herramientas creativas del catálogo EduAI",caption:"Captura real de la categoría creativa de agentes de EduAI."},
}
const whiteboardSections=[
 {title:"Organiza tu cuaderno",text:"Crea o retoma cuadernos y páginas; cambia fondos, cuadrícula, formato, tamaño, zoom y navegación. Revisa el indicador de guardado, importa o exporta según tus necesidades."},
 {title:"Escribe, dibuja y crea",text:"Lápiz, borrador, resaltador, boceto inteligente, texto, fórmulas, cámara e imágenes permitidas. Selecciona los objetos y abre sus propiedades para editar formas, colores y dimensiones."},
 {title:"Matemática y geometría",text:"Figuras 2D/3D, geometría dinámica, regla, compás, transportador, vectores, redes, funciones, ecuaciones, cálculo, probabilidad y datos. Explora los parámetros para observar los cambios."},
 {title:"Física, química y biología",text:"Fenómenos mecánicos, ópticos, eléctricos, modelos químicos, células, genética, anatomía, respiración y metabolismo. Las demostraciones, mediciones y puntos interactivos dependen de cada modelo."},
 {title:"Modo clase y pantalla completa",text:"En modo clase organiza objetivos, agenda, etapas y temporizador. Puedes trabajar con el cuaderno, usar pantalla completa, agregar tickets, registrar participación y semáforo y consultar el resumen de la actividad."},
 {title:"Recursos y bitácoras",text:"Terminal de química, biblioteca científica y diccionario curricular. Abre el laboratorio desde un cuaderno si deseas conservar los registros asociados. Consulta las bitácoras y estadísticas guardadas."},
]
export default async function PlatformGuideDetail({params}:Params){
 const {slug}=await params,item=findGuide(slug)
 if(!item)notFound()
 const related=(item.related||[]).map(findGuide).filter((x):x is GuideEntry=>Boolean(x))
 const realPreview=realPreviews[slug]
 return <GuideFrame>
   <nav aria-label="Ruta de navegación" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted2">
     <Link href="/acerca" className="inline-flex min-h-10 items-center gap-1.5 font-semibold hover:text-main hover:underline"><ArrowLeft size={16} aria-hidden="true"/> Volver a la guía</Link>
     <span aria-hidden="true">/</span><span>{item.category}</span>
   </nav>
   <article data-guide-detail={slug}>
     <section className="grid min-w-0 gap-6 overflow-hidden rounded-[2rem] border border-strong bg-card-theme p-5 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:items-center" aria-labelledby="tool-title">
       <div className="min-w-0">
         <p className="inline-flex items-center gap-2 rounded-full border border-medium px-3 py-1.5 text-xs font-bold text-sub"><BookOpen size={14} aria-hidden="true"/>{item.category}</p>
         <h1 id="tool-title" className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">{item.title}</h1>
         <p className="mt-4 text-base leading-relaxed text-muted2 sm:text-lg">{item.description}</p>
         <div className="mt-5 flex flex-wrap gap-2"><ToolLink entry={item}/><Link href="/acerca#explorar-herramientas" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-medium px-4 py-3 text-sm font-semibold hover:bg-card-soft-theme">Explorar otras herramientas</Link></div>
         <p className="mt-3 text-xs text-muted2">{item.status==="restricted"?"Solo cuentas y roles expresamente autorizados. Esta ficha no da acceso administrativo.":item.status==="maintenance"?"La generación y compra de créditos permanecen deshabilitadas. Ver alternativas abajo.":item.slug==="descargar"?"Página pública; consulta requisitos y versión disponible.":"Abrir esta herramienta puede requerir una cuenta y los permisos correspondientes."}</p>
       </div>
       <figure className="min-w-0 overflow-hidden rounded-2xl border border-soft">
         <GuideArtwork entry={item}/>
         <figcaption className="border-t border-soft bg-card-soft-theme px-4 py-2 text-xs text-muted2">Ilustración orientativa de las funciones.</figcaption>
       </figure>
     </section>

     {realPreview&&<figure className="mt-6 overflow-hidden rounded-2xl border border-medium bg-card-theme">
       {/* Las imágenes son capturas locales, seleccionadas y adaptadas; no contienen sesiones ni identificadores privados. */}
       {/* eslint-disable-next-line @next/next/no-img-element */}
       <img loading="lazy" src={realPreview.src} alt={realPreview.alt} className="block h-auto max-h-[460px] w-full object-contain p-3"/>
       <figcaption className="border-t border-soft px-4 py-2 text-xs text-muted2">{realPreview.caption}</figcaption>
     </figure>}
     <div className="mt-6 grid gap-5 lg:grid-cols-2">
       <section className="rounded-3xl border border-medium bg-card-theme p-5 sm:p-6" aria-labelledby="guide-features">
         <h2 id="guide-features" className="text-xl font-bold">Qué puedes hacer</h2>
         <ul className="mt-4 space-y-3 text-sm leading-relaxed text-sub">
           {item.features.map(feature=><li key={feature} className="flex items-start gap-2.5"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-300" aria-hidden="true"/><span>{feature}</span></li>)}
         </ul>
       </section>
       <section className="rounded-3xl border border-medium bg-card-theme p-5 sm:p-6" aria-labelledby="guide-steps">
         <h2 id="guide-steps" className="text-xl font-bold">Cómo utilizarlo</h2>
         <ol className="mt-4 space-y-4 text-sm leading-relaxed text-sub">
           {item.steps.map((step,i)=><li key={step} className="flex items-start gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-blue-100 font-bold text-blue-800">{i+1}</span><span className="pt-1">{step}</span></li>)}
         </ol>
       </section>
     </div>
     <section className="mt-5 flex flex-col gap-3 rounded-2xl border border-blue-500/30 bg-card-theme p-4 sm:flex-row sm:items-center sm:p-5" aria-labelledby="guide-example">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-100 text-blue-700"><BookOpen size={22} aria-hidden="true"/></span>
        <div><h2 id="guide-example" className="font-bold">Ejemplo de uso</h2><p className="mt-1 text-sm leading-relaxed text-muted2">{item.example}</p></div>
     </section>

     {item.slug==="pizarra-interactiva"&&<>
       <section className="mt-8" aria-labelledby="whiteboard-sections"><h2 id="whiteboard-sections" className="text-xl font-bold tracking-tight">Recorrido por el cuaderno digital</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{whiteboardSections.map((part,i)=><article className="rounded-2xl border border-medium bg-card-theme p-4" key={part.title}><span className="text-xs font-bold text-blue-600 dark:text-blue-300">0{i+1}</span><h3 className="mt-1 font-bold">{part.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted2">{part.text}</p></article>)}</div></section>
       <WhiteboardModelGallery/>
     </>}
     {(item.slug==="creator-hub"||item.slug==="crear-materiales")&&<Related entries={formatGuides} title="Todos los formatos de Creator Hub"/>}
     <Related entries={related} title="También puedes explorar"/>
   </article>
 </GuideFrame>
}
