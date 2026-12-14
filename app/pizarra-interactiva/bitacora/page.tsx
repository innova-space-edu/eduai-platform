"use client"
import {useEffect,useState} from "react"
import {LabJournal} from "@/components/whiteboard/LabJournal"
import {readEvents,type LabEvent} from "@/components/whiteboard/lab-missions"
import {readLabLog,mergeLabLog} from "@/components/whiteboard/lab-link"
type Book={id:string;title:string}
export default function JournalPage(){
 const [books,setBooks]=useState<Book[]>([]),[selected,setSelected]=useState(""),[events,setEvents]=useState<LabEvent[]>([]),[status,setStatus]=useState("Cargando cuadernos…")
 useEffect(()=>{let alive=true;async function load(){try{
 const response=await fetch("/api/whiteboard/notebooks",{cache:"no-store"});if(!response.ok)throw Error("No se pudieron consultar los cuadernos de tu cuenta.")
 const data=await response.json(), list:Book[]=Array.isArray(data.notebooks)?data.notebooks:[]
 const current=readLabLog(),requested=new URLSearchParams(window.location.search).get("notebook")
 if(!alive)return
 setBooks(list);setSelected(list.find(b=>b.id===requested)?.id||list.find(b=>b.id===current?.id)?.id||list[0]?.id||"");setStatus(list.length?"":"No hay cuadernos sincronizados.")
 }catch(e){if(alive)setStatus(e instanceof Error?e.message:"Error al consultar cuadernos.")}}void load();return()=>{alive=false}},[])
 useEffect(()=>{if(!selected)return;let alive=true;setEvents([]);setStatus("Cargando bitácoras…");async function load(){try{
 const response=await fetch("/api/whiteboard/notebooks/"+encodeURIComponent(selected),{cache:"no-store"});if(!response.ok)throw Error("No se pudo abrir el cuaderno.")
 const {notebook}=await response.json();const raw=notebook?.labEvents??notebook?.pages?.flatMap((p:any)=>Array.isArray(p.blocks)?p.blocks:[]).find((b:any)=>b.kind==="page-settings"&&Array.isArray(b.labEvents))?.labEvents
 const remote=readEvents(raw),local=readLabLog()
 const merged=mergeLabLog(selected,remote)
 const seen=new Set(merged.map(e=>JSON.stringify([e.at,e.id,e.key,e.text,e.run])))
 if(local?.id===selected)for(const e of local.events){const key=JSON.stringify([e.at,e.id,e.key,e.text,e.run]);if(!seen.has(key)){seen.add(key);merged.push(e)}}
 if(alive){setEvents(merged);setStatus("")}
 }catch(e){if(alive)setStatus(e instanceof Error?e.message:"Error de carga.")}}void load();return()=>{alive=false}},[selected])
 return <main className="min-h-screen bg-slate-50 text-slate-900"><header className="border-b bg-white"><div className="mx-auto flex max-w-5xl items-center gap-4 p-4"><a href="/pizarra-interactiva" className="rounded-lg border px-3 py-2 text-sm">← Cuaderno</a><h1 className="text-lg font-bold">Bitácoras EduAI</h1></div></header><div className="mx-auto max-w-5xl space-y-4 p-4"><label className="flex flex-wrap items-center gap-2 text-sm font-semibold">Cuaderno<select value={selected} onChange={e=>setSelected(e.target.value)} className="max-w-full rounded-lg border bg-white p-2 font-normal"><option value="" disabled>Seleccionar cuaderno</option>{books.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select></label>{status?<p role="status" className="text-sm text-slate-600">{status}</p>:<LabJournal events={events}/>}</div></main>
}
