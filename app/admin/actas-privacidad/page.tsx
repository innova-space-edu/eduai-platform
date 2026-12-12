"use client"
import LegalAdminHeader from "@/components/admin/LegalAdminHeader"
import {useEffect,useMemo,useState} from "react"
import {OPTIONAL_PRIVACY_PURPOSES} from "@/components/legal/PrivacyConsentPanel"
type Act={folio:string;accountId:string;name:string;email:string|null;version:string;date:string;origin:string;choices:Record<string,boolean>}
export default function PrivacyActs(){
 const [acts,setActs]=useState<Act[]>([]),[next,setNext]=useState<string|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState("")
 const [term,setTerm]=useState("")
 const shown=useMemo(()=>acts.filter(a=>[a.folio,a.name,a.email,a.version].some(v=>String(v||"").toLocaleLowerCase("es-CL").includes(term.trim().toLocaleLowerCase("es-CL")))),[acts,term])
 async function load(before?:string){
  setBusy(true);setError("")
  try{
   const res=await fetch("/api/admin/actas-privacidad?compact=1"+(before?"&before="+encodeURIComponent(before):""),{cache:"no-store"})
   const data=await res.json()
   if(!res.ok)throw Error(data.error||"No se pudieron cargar las actas.")
   setActs(old=>before?[...old,...data.acts]:data.acts);setNext(data.next)
  }catch(e){setError(e instanceof Error?e.message:"No se pudo cargar el archivo.")}
  finally{setBusy(false)}
 }
 useEffect(()=>{void load()},[])
 return <main className="min-h-screen bg-slate-50 px-4 py-4 text-slate-900"><div className="mx-auto max-w-6xl space-y-3">
  <LegalAdminHeader current="privacy" title="Actas de privacidad" description="Archivo histórico de declaraciones y modificaciones, con titular, folio, versión y fecha. No equivale a una firma de identidad verificada."/>
  <section className="rounded-xl border border-slate-200 bg-white">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-3"><p className="text-sm font-medium">{shown.length} de {acts.length} actas cargadas</p><input aria-label="Buscar actas de privacidad" value={term} onChange={e=>setTerm(e.target.value)} placeholder="Buscar folio, titular o versión" className="min-h-9 w-full rounded-lg border border-slate-300 px-3 text-sm sm:w-80"/></div>
    {error&&<p role="alert" className="p-3 text-sm text-red-700">{error} <button className="underline" onClick={()=>void load()}>Reintentar</button></p>}
    <div className="divide-y divide-slate-100">{shown.map(a=><details key={a.folio} className="p-3">
      <summary className="cursor-pointer text-sm"><span className="font-semibold text-violet-700">{a.folio}</span><span className="ml-2 font-medium">{a.name}</span><span className="ml-2 text-xs text-slate-600">{new Date(a.date).toLocaleString("es-CL",{timeZone:"America/Santiago"})} · Versión {a.version}</span></summary>
      <div className="mt-3 rounded-lg bg-slate-50 p-3"><p className="break-all text-sm">{a.email||a.accountId}</p><p className="mt-1 text-xs text-slate-600">{a.origin==="signup_declarations"?"Declaración de registro":"Registro o modificación de decisiones"}</p><dl className="mt-3 divide-y divide-slate-200 text-sm"><div className="flex justify-between gap-3 py-2"><dt>Condiciones necesarias</dt><dd>Sí</dd></div><div className="flex justify-between gap-3 py-2"><dt>Advertencia de datos</dt><dd>Sí</dd></div>{OPTIONAL_PRIVACY_PURPOSES.map(p=><div key={p.key} className="flex justify-between gap-3 py-2"><dt>{p.title}</dt><dd className="font-medium">{a.choices?.[p.key]===true?"Sí":a.choices?.[p.key]===false?"No":"No consta"}</dd></div>)}</dl></div>
    </details>)}</div>
    {!busy&&!shown.length&&!error&&<p className="p-4 text-sm text-slate-600">No hay actas que coincidan con los registros cargados.</p>}
    {busy&&<p role="status" className="p-4 text-sm text-slate-600">Consultando actas…</p>}
    {next&&<div className="border-t border-slate-100 p-3"><button type="button" disabled={busy} onClick={()=>void load(next)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">Cargar actas anteriores</button><p className="mt-1 text-xs text-slate-500">La búsqueda se aplica a las actas cargadas; puedes cargar más.</p></div>}
  </section>
 </div></main>
}
