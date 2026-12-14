"use client"
import {useEffect,useState} from "react"
import {ArrowLeft,BookOpen,FlaskConical,Sparkles} from "lucide-react"
import {LabJournal} from "@/components/whiteboard/LabJournal"
import {readEvents,type LabEvent} from "@/components/whiteboard/lab-missions"
import {readLabLog,mergeLabLog} from "@/components/whiteboard/lab-link"
import {journalReturnHref,replaceDestination} from "@/components/whiteboard/notebook-navigation"
type Book={id:string;title:string}
export default function JournalPage(){
 const [back,setBack]=useState("/pizarra-interactiva?mode=notebook"),[fromLab,setFromLab]=useState(false)
 const [books,setBooks]=useState<Book[]>([]),[selected,setSelected]=useState(""),[events,setEvents]=useState<LabEvent[]>([]),[status,setStatus]=useState("Cargando cuadernos…")
 useEffect(()=>{setBack(journalReturnHref(window.location.search));setFromLab(new URLSearchParams(window.location.search).get("from")==="lab");let alive=true;async function load(){try{
 const response=await fetch("/api/whiteboard/notebooks",{cache:"no-store"});if(!response.ok)throw Error("No se pudieron consultar los cuadernos de tu cuenta.")
 const data=await response.json(), list:Book[]=Array.isArray(data.notebooks)?data.notebooks:[]
 const current=readLabLog(),requested=new URLSearchParams(window.location.search).get("notebook")
 if(!alive)return
 setBooks(list);setSelected(list.find(b=>b.id===requested)?.id||list.find(b=>b.id===current?.id)?.id||list[0]?.id||"");setStatus(list.length?"":"No hay cuadernos sincronizados.")
 }catch(e){if(alive)setStatus(e instanceof Error?e.message:"Error al consultar cuadernos.")}}void load();return()=>{alive=false}},[])
 useEffect(()=>{if(!selected)return;let alive=true;setEvents([]);setStatus("Cargando bitácoras…");async function load(){try{
 const response=await fetch("/api/whiteboard/notebooks/"+encodeURIComponent(selected),{cache:"no-store"});if(!response.ok)throw Error("No se pudo abrir el cuaderno.")
 const {notebook}=await response.json();const raw=notebook?.labEvents??notebook?.pages?.flatMap((p:any)=>Array.isArray(p.blocks)?p.blocks:[]).find((b:any)=>b.kind==="page-settings"&&Array.isArray(b.labEvents))?.labEvents
 const remote=readEvents(raw),local=readLabLog(selected)
 const merged=mergeLabLog(selected,remote)
 const seen=new Set(merged.map(e=>JSON.stringify([e.at,e.id,e.key,e.text,e.run])))
 if(local?.id===selected)for(const e of local.events){const key=JSON.stringify([e.at,e.id,e.key,e.text,e.run]);if(!seen.has(key)){seen.add(key);merged.push(e)}}
 if(alive){setEvents(merged);setStatus("")}
 }catch(e){if(alive)setStatus(e instanceof Error?e.message:"Error de carga.")}}void load();return()=>{alive=false}},[selected])
 return <main className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-blue-50 text-slate-900"><header className="border-b border-blue-100 bg-white"><div className="mx-auto flex max-w-6xl items-center gap-4 p-4"><a href={back} onClick={e=>{e.preventDefault();replaceDestination(back)}} className="inline-flex items-center gap-1 rounded-xl border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-800"><ArrowLeft size={16}/>{fromLab?"Volver al laboratorio":"Volver al cuaderno"}</a><h1 className="text-lg font-bold text-blue-950">Bitácoras EduAI</h1></div></header><div className="mx-auto max-w-6xl space-y-4 p-4"><section className="relative isolate flex items-center gap-4 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-100 via-sky-50 to-cyan-100 p-5"><div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/80 text-blue-600 shadow-sm"><BookOpen size={32}/></div><div className="min-w-0 flex-1"><h2 className="text-2xl font-bold tracking-tight text-blue-950">Bitácoras <span className="text-blue-600">EduAI</span></h2><p className="mt-1 text-sm text-blue-900">Explora, organiza y revisa tus experimentos y descubrimientos.</p></div><FlaskConical size={78} className="hidden shrink-0 rotate-12 text-blue-500/65 sm:block"/><Sparkles size={30} className="absolute right-3 top-3 -z-10 text-blue-300"/></section><label className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-white p-3 text-sm font-semibold text-blue-950">Cuaderno<select value={selected} onChange={e=>setSelected(e.target.value)} className="max-w-full rounded-lg border border-blue-100 bg-blue-50 p-2 font-normal text-blue-900"><option value="" disabled>Seleccionar cuaderno</option>{books.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select></label>{status?<p role="status" className="text-sm text-slate-600">{status}</p>:<LabJournal events={events}/>}</div></main>
}
