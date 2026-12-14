"use client"
import React,{lazy,Suspense,useMemo,useState} from "react"
import {Activity,AlertTriangle,Atom,CalendarDays,ChevronRight,Clock,FlaskConical,Leaf,Search,ShieldCheck,Target,Thermometer,Wind} from "lucide-react"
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
 <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold text-blue-950">Bitácoras de investigación</h2><span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">{groups.length} registros · {events.length} eventos</span></div>
 {!compact&&<div className="flex flex-wrap gap-2 rounded-xl border border-blue-100 bg-white p-2.5 shadow-sm"><label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-2"><Search size={16} className="shrink-0 text-blue-600"/><input aria-label="Buscar experimento o fecha" placeholder="Experimento o fecha" value={query} onChange={e=>setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent p-2 text-sm outline-none"/></label><select aria-label="Año" value={year} onChange={e=>setYear(e.target.value)} className="max-w-full rounded-lg border border-blue-100 bg-blue-50 p-2 text-sm text-blue-900"><option value="">Todos los años</option>{years.map(y=><option key={y}>{y}</option>)}</select><select aria-label="Asignatura" value={subject} onChange={e=>setSubject(e.target.value)} className="max-w-full rounded-lg border border-blue-100 bg-blue-50 p-2 text-sm text-blue-900"><option value="">Todas las asignaturas</option>{["Física","Química","Biología"].map(v=><option key={v}>{v}</option>)}</select></div>}
 {!visible.length&&<p className="rounded-lg border p-3 text-sm text-slate-500">No hay registros para esta selección. Activa la bitácora antes de experimentar.</p>}
 {visible.map((g,index)=>{const Art=/alerta/i.test(g.title)?AlertTriangle:/seguridad|limpieza/i.test(g.title)?ShieldCheck:/calor|térmic/i.test(g.title)?Thermometer:/gas/i.test(g.title)?Wind:g.subject==="Biología"?Leaf:g.subject==="Física"?Atom:FlaskConical;return <details key={g.key} className={"group rounded-xl border bg-white p-3 shadow-sm transition-colors hover:border-blue-300 "+(!compact&&g.key===groups[0]?.key?"border-blue-300 bg-gradient-to-r from-white to-blue-50":"border-blue-100")}><summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden"><ChevronRight size={17} className="shrink-0 text-blue-600 transition-transform group-open:rotate-90"/><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600"><Art size={20}/></span><span className="min-w-[120px] flex-1 break-words text-blue-950">{g.title}</span><span className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600"><span className="inline-flex items-center gap-1"><CalendarDays size={14}/>{g.date}</span><span className="rounded-md bg-blue-50 px-2 py-1 text-blue-800">{g.subject}</span><span className="inline-flex items-center gap-1"><Activity size={14}/>{g.rows.length} {g.rows.length===1?"evento":"eventos"}</span>{!!g.rows[0]?.attempt&&<span className="inline-flex items-center gap-1"><Target size={14}/>Intento {g.rows[0].attempt}</span>}{g.rows[0]?.archive&&<span className="inline-flex items-center gap-1 text-slate-500"><Clock size={14}/>Histórico</span>}{!compact&&g.key===groups[0]?.key&&<span className="rounded-md border border-blue-200 px-2 py-1 text-blue-800">Más reciente</span>}</span></summary><div className="mt-3 space-y-3 text-sm"><div><strong>Objetivo / pregunta de investigación</strong><p>{g.goal}</p></div><div><strong>Procedimiento de referencia</strong><p className="whitespace-pre-line">{g.procedure}</p></div>{g.variables&&<div><strong>Variables</strong><p>{g.variables}</p></div>}{g.expected&&<div><strong>Resultado esperado (guía)</strong><p>{g.expected}</p></div>}{!compact&&(g.simulation||g.missionId!==undefined)&&<div><button type="button" onClick={()=>setPreviews(v=>({...v,[g.key]:!v[g.key]}))} className="rounded-lg border px-3 py-2 text-xs font-semibold text-blue-700">{previews[g.key]?"Ocultar":"Ver"} imagen de referencia</button>{previews[g.key]&&<Suspense fallback={<p className="text-xs text-slate-500">Cargando imagen…</p>}><ReferencePreview simulation={g.simulation} missionId={g.missionId}/></Suspense>}</div>}<div><strong>Actividad registrada</strong>{g.rows.map((r,i)=><div key={r.at+":"+i} className="border-b py-2"><time className="block text-xs text-slate-500">{new Date(r.at).toLocaleTimeString("es-CL",{timeZone:"America/Santiago"})}</time><p className={"whitespace-pre-wrap break-words "+(r.alert?"text-red-700":"")}>{r.detail||"Evento registrado"}</p></div>)}</div></div></details>})}
 </section>
}
