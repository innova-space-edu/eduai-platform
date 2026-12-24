"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import { Zap, Mail, Lock, Eye, EyeOff, AlertCircle } from "lucide-react"
import { Smartphone, ArrowRight } from "lucide-react"
import LegalFooter from "@/components/legal/LegalFooter"
import { PRIVACY_TERMS_VERSION } from "@/components/legal/PrivacyConsentPanel"
import { hasLegacyConsentGrace } from "@/lib/family-consent/transition"

export default function LoginPage() {
  const [email, setEmail]                 = useState("")
  const [password, setPassword]           = useState("")
  const [showPass, setShowPass]           = useState(false)
  const [error, setError]                 = useState("")
  const [loading, setLoading]             = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError("")

    setLoading(true)
    const supabase = createClient()
    const { data: signedIn, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError("Email o contraseña incorrectos"); setLoading(false); return }
    // Preferencias persistentes: solo pedir aceptación cuando falte la versión vigente.
    const legacyGrace = hasLegacyConsentGrace(signedIn.user?.created_at)
    if (!legacyGrace) {
      const { data: consent, error: consentError } = await supabase.from("eduai_privacy_choices")
        .select("policy_version,terms_acknowledged_at,data_warning_acknowledged_at")
        .eq("user_id", signedIn.user!.id).maybeSingle()
      if (consentError) {
        await supabase.auth.signOut()
        setError("No fue posible verificar tus preferencias. Intenta nuevamente.")
        setLoading(false)
        return
      }
      if (consent?.policy_version !== PRIVACY_TERMS_VERSION ||
          !consent?.terms_acknowledged_at || !consent?.data_warning_acknowledged_at) {
        const status=await fetch("/api/privacy/self",{cache:"no-store"}).then(async res=>res.ok?res.json():null).catch(()=>null)
        if(status?.isAdmin===true){router.push("/consentimiento?return=admin");return}
        router.push("/consentimiento")
        return
      }
    }
    const dob = String(signedIn.user?.user_metadata?.birth_date || "")
    const date = new Date(dob + "T00:00:00")
    const today = new Date()
    const minor = !dob || Number.isNaN(date.getTime()) ||
      date > new Date(today.getFullYear() - 18,today.getMonth(),today.getDate())
    if (minor && !legacyGrace) {
      const status=await fetch("/api/privacy/self",{cache:"no-store"}).then(async res=>res.ok?res.json():null).catch(()=>null)
      if(status?.isAdmin===true){router.push("/admin");return}
      router.push("/autorizacion-pendiente")
      return
    }
    router.push("/dashboard")
  }

  const inputStyle = {
    background: "var(--bg-input)",
    border: "1px solid var(--border-medium)",
    color: "var(--text-primary)",
  }

  return (
    <main className="min-h-screen bg-app flex flex-col items-center justify-center px-4 py-8 relative overflow-x-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(37,99,235,0.07) 0%, transparent 70%)" }} />
      <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 70%)" }} />

      <div className="w-full max-w-xl relative z-10 animate-fade-in-scale">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: "linear-gradient(135deg, #2563eb, #7c3aed)", boxShadow: "0 8px 32px rgba(37,99,235,0.28)" }}>
            <Zap size={28} className="text-main" />
          </div>
          <h1 className="text-3xl font-bold text-main">
            Edu<span style={{ color: "var(--accent-blue)" }}>AI</span>
          </h1>
          <p className="text-muted2 text-sm mt-1">Tu espacio educativo con IA</p>
        </div>

        <div className="rounded-2xl p-6 border"
          style={{
            background: "var(--bg-card)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderColor: "var(--border-soft)",
            boxShadow: "var(--shadow-lg)",
          }}>
          <h2 className="text-xl font-bold text-main mb-6">Iniciar sesión</h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sub text-sm mb-2 block font-medium">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="tu@email.com" required
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm transition-all focus:outline-none"
                  style={inputStyle}
                  onFocus={e => (e.currentTarget.style.borderColor = "rgba(37,99,235,0.45)")}
                  onBlur={e => (e.currentTarget.style.borderColor = "var(--border-medium)")} />
              </div>
            </div>

            <div>
              <label className="text-sub text-sm mb-2 block font-medium">Contraseña</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2" />
                <input type={showPass ? "text" : "password"} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" required
                  className="w-full rounded-xl pl-10 pr-10 py-3 text-sm transition-all focus:outline-none"
                  style={inputStyle}
                  onFocus={e => (e.currentTarget.style.borderColor = "rgba(37,99,235,0.45)")}
                  onBlur={e => (e.currentTarget.style.borderColor = "var(--border-medium)")} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted2 hover:text-sub transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <p className="rounded-xl border border-soft bg-card-soft-theme p-3 text-xs leading-5 text-sub">
              Las condiciones y las preferencias opcionales guardadas en tu cuenta se conservan al iniciar sesión.
              Solo se solicitará el formulario si todavía falta registrar la versión vigente, después de comprobar tu identidad y antes de ingresar a EduAI.
              <span className="mt-1 block"><Link href="/terminos" target="_blank" className="text-blue-600 underline">Condiciones de uso</Link> · <Link href="/privacidad" target="_blank" className="text-blue-600 underline">Tratamiento de datos</Link></span>
            </p>

            {error && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl border"
                style={{ background: "rgba(220,38,38,0.07)", borderColor: "rgba(220,38,38,0.20)" }}>
                <AlertCircle size={14} className="flex-shrink-0" style={{ color: "var(--accent-red)" }} />
                <p className="text-sm" style={{ color: "var(--accent-red)" }}>{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-white text-sm transition-all disabled:opacity-50"
              style={{
                background: loading ? "var(--border-medium)" : "linear-gradient(135deg, #1d4ed8, #2563eb)",
                boxShadow: loading ? "none" : "0 4px 16px rgba(37,99,235,0.28)",
              }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-blue-300/40 border-t-blue-500 animate-spin" />
                  Entrando...
                </span>
              ) : "Entrar"}
            </button>
          </form>

          <p className="text-center text-muted2 text-sm mt-5">
            ¿No tienes cuenta?{" "}
            <Link href="/register" className="font-medium transition-colors"
              style={{ color: "var(--accent-blue)" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#1d4ed8")}
              onMouseLeave={e => (e.currentTarget.style.color = "var(--accent-blue)")}>
              Regístrate
            </Link>
          </p>
        </div>

        <Link href="/descargar" className="mt-4 flex items-center gap-3 rounded-2xl border border-medium bg-card-theme p-4 text-left transition-colors hover:bg-card-soft-theme">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-300"><Smartphone size={21} aria-hidden="true" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-main">EduAI en Android</span>
            <span className="mt-0.5 block text-xs text-muted2">Descarga gratuita · requisitos e instalación</span>
          </span>
          <ArrowRight size={18} className="shrink-0 text-muted2" aria-hidden="true" />
        </Link>

        <LegalFooter compact />
      </div>
    </main>
  )
}
