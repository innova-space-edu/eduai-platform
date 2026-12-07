"use client"
import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function FamilyAuthorizationPending() {
  const router = useRouter()
  const [busy,setBusy]=useState(false)
  const [loading,setLoading]=useState(true)
  const [guardianEmail,setGuardianEmail]=useState("")
  const [status,setStatus]=useState("")
  const [message,setMessage]=useState("")

  const verify=useCallback(async () => {
    setBusy(true);setMessage("")
    try {
      const response=await fetch("/api/privacy/self",{cache:"no-store"})
      const access=await response.json()
      if(!response.ok)throw Error(access.error||"No se pudo consultar tu cuenta.")
      if(!access.ageKnown||!access.accepted){router.replace("/consentimiento");return}
      if(!access.minorRestricted||access.familyApproved){router.replace("/dashboard");router.refresh();return}
      const result=await fetch("/api/family-consent/self/invite",{cache:"no-store"})
      const data=await result.json()
      if(!result.ok)throw Error(data.error||"No se pudo consultar la solicitud.")
      setStatus(data.status||"not_requested")
      if(data.guardianEmail)setGuardianEmail(current=>current||data.guardianEmail)
      if(data.status==="submitted")setMessage("Tu apoderado ya respondió. Falta la validación institucional.")
      else if(data.status==="invited")setMessage("Hay una invitación registrada. Revisa el correo del apoderado y la carpeta de spam.")
      else if(data.status==="rejected"||data.status==="revoked")setMessage("La autorización no está vigente. Solicita una nueva invitación o contacta a soporte.")
    }catch(e){setMessage(e instanceof Error?e.message:"No se pudo consultar tu cuenta.")}
    finally{setBusy(false);setLoading(false)}
  },[router])

  useEffect(()=>{void verify()},[verify])

  async function send(event:React.FormEvent){
    event.preventDefault()
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardianEmail.trim())){setMessage("Ingresa un correo válido.");return}
    setBusy(true);setMessage("")
    try{
      const result=await fetch("/api/family-consent/self/invite",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({guardianEmail:guardianEmail.trim()}),cache:"no-store"})
      const data=await result.json()
      if(!result.ok){setMessage(data.error||"No se confirmó el envío.");return}
      setStatus(data.status)
      if(data.status==="approved"){router.replace("/dashboard");router.refresh();return}
      setMessage(data.message||"Solicitud registrada.")
    }catch{setMessage("No se confirmó el envío. Intenta nuevamente.")}
    finally{setBusy(false)}
  }

  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-slate-900">
    <div className="w-full max-w-xl space-y-5 rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
      <p className="text-xs font-bold uppercase tracking-widest text-blue-700">Protección de estudiantes</p>
      <h1 className="text-2xl font-bold">Autorización de tu apoderado</h1>
      <p className="text-sm leading-6">Ingresa el correo de tu madre, padre o representante legal. EDUAI le enviará un enlace privado para revisar y firmar la autorización de uso de la plataforma.</p>
      <form onSubmit={send} className="space-y-3">
        <label className="block text-sm font-medium">Correo del apoderado
          <input type="email" autoComplete="email" required maxLength={254} value={guardianEmail} onChange={e=>setGuardianEmail(e.target.value)} disabled={loading||busy||status==="submitted"} placeholder="apoderado@ejemplo.cl" className="mt-2 w-full rounded-xl border p-3 text-sm"/>
        </label>
        <p className="text-xs text-slate-600">Debe ser distinto de tu propio correo. Puedes corregirlo antes de solicitar otro envío, sujeto al límite de seguridad.</p>
        <button type="submit" disabled={loading||busy||status==="submitted"} className="w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?"Procesando…":status==="invited"?"Solicitar nuevo correo":"Enviar autorización al apoderado"}</button>
      </form>
      <button type="button" onClick={verify} disabled={busy} className="w-full rounded-xl border px-4 py-3 text-sm font-semibold text-blue-700 disabled:opacity-50">Comprobar estado de la autorización</button>
      {message&&<p role="status" className="rounded-xl border bg-slate-100 p-3 text-sm">{message}</p>}
      <p className="text-xs leading-5 text-slate-600">Tu cuenta queda pendiente hasta recibir la firma y verificar la identidad y representación del apoderado. El enlace no sustituye esa verificación. No necesitas crear otra cuenta.</p>
      <div className="flex flex-wrap gap-4 text-sm"><a href="mailto:contacto@innova-space-edu.cl?subject=Autorizacion%20familiar%20pendiente" className="font-semibold text-blue-700 underline">Contactar soporte</a><Link href="/privacidad" className="text-blue-700 underline">Privacidad</Link></div>
    </div>
  </main>
}
