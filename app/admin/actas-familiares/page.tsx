"use client"
import LegalAdminHeader from "@/components/admin/LegalAdminHeader"
import { familyPurposes } from "@/lib/family-consent/config"
import { useEffect, useMemo, useState, useCallback } from "react"

type Act = {
  request_id: string; folio: string; student_name: string | null; guardian_name: string
  guardian_relationship: string | null; institution_name: string; reviewer_name: string
  approved_at: string; archived_at: string; identity_verified_at: string
  legal_capacity_verified_at: string; verified_method: string; evidence_reference: string | null
  document_version: string; authorization_status: string; revoked_at: string | null
  decisions: Record<string,boolean>
}
function timeCL(value: string | null) {
  if (!value) return "—"
  return new Date(value).toLocaleString("es-CL", { timeZone: "America/Santiago",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
}
export default function FamilyActsPage() {
  const [records,setRecords]=useState<Act[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState("")
  const [term,setTerm]=useState("")
  const [hasMore,setHasMore]=useState(false)
  const [page,setPage]=useState(1)
  const load=useCallback(async (n:number,signal?:AbortSignal)=>{
    setLoading(true);setError("")
    try{
      const r=await fetch("/api/admin/actas-familiares?page="+n,{cache:"no-store",signal})
      const body=await r.json()
      if(!r.ok)throw Error(body.error||"No fue posible cargar actas")
      if(signal?.aborted)return
      setRecords(old=>n===1?(body.acts||[]):Array.from(new Map<string,Act>([...old,...(body.acts||[])].map((a:Act)=>[a.request_id,a])).values()))
      setPage(n);setHasMore(body.hasMore===true)
    }catch(err){if(!signal?.aborted)setError(err instanceof Error?err.message:"No fue posible cargar actas")}
    finally{if(!signal?.aborted)setLoading(false)}
  },[])
  useEffect(()=>{const controller=new AbortController();void load(1,controller.signal);return()=>controller.abort()},[load])
  const shown=useMemo(()=>records.filter(a=>
    [a.folio,a.student_name,a.guardian_name,a.reviewer_name]
      .some(value=>String(value||"").toLocaleLowerCase("es-CL").includes(term.toLocaleLowerCase("es-CL")))
  ),[records,term])
  return <main className="min-h-screen bg-slate-50 p-4 text-slate-900 sm:p-4">
    <div className="mx-auto max-w-6xl space-y-3">
      <LegalAdminHeader current="acts" title="Actas familiares" description="Archivo privado de aprobaciones, responsables y verificaciones. El acta no reemplaza el respaldo privado de identidad y representación."/>
      <section className="rounded-xl border bg-white p-4">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <p className="text-sm"><strong>{records.length}</strong> acta(s) cargadas</p>
          <input aria-label="Buscar actas" placeholder="Buscar folio, estudiante o responsable"
            value={term} onChange={e=>setTerm(e.target.value)}
            className="w-full rounded-xl border px-3 py-2 text-sm sm:w-80"/>
        </div>
        {hasMore && <p className="mt-3 text-xs text-amber-700">Hay más actas disponibles. La búsqueda se aplica a los registros cargados.</p>}
        {loading && <p className="mt-4 text-sm">Cargando actas…</p>}
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        {!loading && !error && shown.length===0 && <p className="mt-4 text-sm text-slate-500">Sin actas que coincidan.</p>}
        <div className="mt-3 divide-y divide-slate-100">
          {shown.map(a=><details key={a.request_id} className="py-3">
            <summary className="cursor-pointer text-sm">
              <span className="font-semibold text-violet-700">{a.folio}</span> · <span>{a.student_name||"No declarado"}</span> · <span className="text-xs text-slate-600">{timeCL(a.approved_at)}</span>
              <span className={a.authorization_status==="approved"?"rounded-full bg-emerald-100 px-3 py-1 text-xs text-emerald-800":"rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-800"}>
                {a.authorization_status==="approved"?"Acceso aprobado":a.authorization_status==="revoked"?"Autorización revocada":a.authorization_status}
              </span>
            </summary>
            <dl className="mt-3 grid gap-2 rounded-lg bg-slate-50 p-3 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-slate-500">Estudiante</dt><dd>{a.student_name||"No declarado"}</dd></div>
              <div><dt className="text-xs text-slate-500">Apoderado firmante</dt><dd>{a.guardian_name} · {a.guardian_relationship||"Relación no declarada"}</dd></div>
              <div><dt className="text-xs text-slate-500">Administrador que aprobó</dt><dd>{a.reviewer_name}</dd></div>
              <div><dt className="text-xs text-slate-500">Método de verificación</dt><dd>{a.verified_method==="manual_institution"?"Verificación institucional":a.verified_method}</dd></div>
              <div><dt className="text-xs text-slate-500">Referencia de verificación</dt><dd className="break-all">{a.evidence_reference||"Sin folio externo"}</dd></div>
              <div><dt className="text-xs text-slate-500">Versión de formulario</dt><dd>{a.document_version}</dd></div>
            <div><dt className="text-xs text-slate-500">Institución</dt><dd>{a.institution_name}</dd></div><div><dt className="text-xs text-slate-500">Archivada</dt><dd>{timeCL(a.archived_at)}</dd></div><div><dt className="text-xs text-slate-500">Identidad verificada</dt><dd>{timeCL(a.identity_verified_at)}</dd></div><div><dt className="text-xs text-slate-500">Facultad legal verificada</dt><dd>{timeCL(a.legal_capacity_verified_at)}</dd></div></dl>
            <details className="mt-3 rounded-lg border border-slate-200 p-3 text-sm"><summary className="cursor-pointer font-medium">Decisiones del formulario</summary><dl className="mt-2 divide-y divide-slate-100">{familyPurposes("eduai").map(p=><div key={p.key} className="flex justify-between gap-3 py-2"><dt>{p.title}</dt><dd className="font-medium">{a.decisions?.[p.key]===true?"Sí":a.decisions?.[p.key]===false?"No":"No consta"}</dd></div>)}</dl></details>
            {a.authorization_status==="revoked" && <p className="mt-2 text-xs text-red-700">Revocación: {timeCL(a.revoked_at)}. El acta histórica se conserva.</p>}
          </details>)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">{hasMore&&<button disabled={loading} onClick={()=>void load(page+1)} className="rounded-lg border px-3 py-2 text-sm">Cargar más actas</button>}<button disabled={loading} onClick={()=>void load(1)} className="rounded-lg border px-3 py-2 text-sm">Actualizar</button></div>
      </section>
    </div>
  </main>
}
