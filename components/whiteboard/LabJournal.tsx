"use client"
import React,{lazy,Suspense,useMemo,useState} from "react"
const ReferencePreview=lazy(()=>import("./JournalReferencePreview"))
import {journal,journalMission,type LabEvent} from "./lab-missions"
import {scienceDefinition} from "./science-models"
import {experimentGuide} from "./advanced-science"
export function groupJournal(events:LabEvent[]){
 const ordered=[...events].sort((a,b)=>a.at-b.at)
 const rows=journal(ordered).rows
 const groups=new Map<string,{key:string,date:string,title:string,subject:string,goal:string,procedure:string,variables:string,expected:string,simulation?:string,missionId?:number,rows:typeof rows}>()
 rows.forEach((row,index)=>{
  const event=ordered[ordered.length-index-1], def=event.simulation?scienceDefinition(event.simulation):undefined
  const date=new Date(row.at).toLocaleDateString("sv-SE",{timeZone:"America/Santiago"})
  const key=[date,event.simulation||row.title,event.run||"",row.attempt,row.archive].join("|")
  let group=groups.get(key)
  if(!group){const mission=event.simulation||row.title==="Mesa libre"?undefined:journalMission(row.id,row.archive),guide=def?experimentGuide(def):undefined
   group={key,date,title:def?.label||row.title,subject:def?.subject||"Química",goal:guide?.question||mission?.goal||"Explorar y observar los cambios de la mesa libre.",procedure:guide?.procedure||mission?.steps.map(step=>step[1]).join("\n")||"Exploración libre.",variables:guide?.variables||"",expected:mission?.result||"",simulation:def?.kind,missionId:mission?row.id:undefined,rows:[]}
   groups.set(key,group)
  }
  group.rows.unshift(row)
 })
 return [...groups.values()]
}
export function LabJournal({events,compact=false}:{events:LabEvent[];compact?:boolean}){
 const groups=useMemo(()=>groupJournal(events),[events]),[year,setYear]=useState(""),[query,setQuery]=useState(""),[subject,setSubject]=useState(""),[previews,setPreviews]=useState<Record<string,boolean>>({})
 const years=[...new Set(groups.map(g=>g.date.slice(0,4)))]
 const visible=groups.filter(g=>(!year||g.date.startsWith(year))&&(!subject||g.subject===subject)&&(!query||(g.title+" "+g.date+" "+g.subject).toLocaleLowerCase("es").includes(query.toLocaleLowerCase("es"))))
 return <section aria-label="Bitácoras de investigación" className="space-y-3 text-slate-900">
 <div className="flex flex-wrap items-center gap-2"><h2 className="font-semibold">Bitácoras de investigación</h2><span className="text-xs text-slate-500">{groups.length} registros · {events.length} eventos</span></div>
 {!compact&&<div className="flex flex-wrap gap-2"><input aria-label="Buscar experimento o fecha" placeholder="Experimento o fecha" value={query} onChange={e=>setQuery(e.target.value)} className="min-w-0 rounded-lg border p-2 text-sm"/><select aria-label="Año" value={year} onChange={e=>setYear(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">Todos los años</option>{years.map(y=><option key={y}>{y}</option>)}</select><select aria-label="Asignatura" value={subject} onChange={e=>setSubject(e.target.value)} className="rounded-lg border p-2 text-sm"><option value="">Todas las asignaturas</option>{["Física","Química","Biología"].map(v=><option key={v}>{v}</option>)}</select></div>}
 {!visible.length&&<p className="rounded-lg border p-3 text-sm text-slate-500">No hay registros para esta selección. Activa la bitácora antes de experimentar.</p>}
 {visible.map(g=><details key={g.key} className="rounded-xl border bg-white p-3"><summary className="cursor-pointer text-sm font-semibold">{g.title} <span className="ml-1 text-xs font-normal text-slate-500">{g.date} · {g.subject} · {g.rows.length} eventos{g.rows[0]?.attempt?" · Intento "+g.rows[0].attempt:""}{g.rows[0]?.archive?" · histórico":""}</span></summary><div className="mt-3 space-y-3 text-sm"><div><strong>Objetivo / pregunta de investigación</strong><p>{g.goal}</p></div><div><strong>Procedimiento de referencia</strong><p className="whitespace-pre-line">{g.procedure}</p></div>{g.variables&&<div><strong>Variables</strong><p>{g.variables}</p></div>}{g.expected&&<div><strong>Resultado esperado (guía)</strong><p>{g.expected}</p></div>}{!compact&&(g.simulation||g.missionId!==undefined)&&<div><button type="button" onClick={()=>setPreviews(v=>({...v,[g.key]:!v[g.key]}))} className="rounded-lg border px-3 py-2 text-xs font-semibold text-blue-700">{previews[g.key]?"Ocultar":"Ver"} imagen de referencia</button>{previews[g.key]&&<Suspense fallback={<p className="text-xs text-slate-500">Cargando imagen…</p>}><ReferencePreview simulation={g.simulation} missionId={g.missionId}/></Suspense>}</div>}<div><strong>Actividad registrada</strong>{g.rows.map((r,i)=><div key={r.at+":"+i} className="border-b py-2"><time className="block text-xs text-slate-500">{new Date(r.at).toLocaleTimeString("es-CL",{timeZone:"America/Santiago"})}</time><p className={"whitespace-pre-wrap break-words "+(r.alert?"text-red-700":"")}>{r.detail||"Evento registrado"}</p></div>)}</div></div></details>)}
 </section>
}
