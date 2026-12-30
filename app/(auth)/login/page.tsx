"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowLeft } from "lucide-react"
import EduAIBrand from "@/components/branding/EduAIBrand"
import LoginWelcomeCarousel from "@/components/auth/LoginWelcomeCarousel"
// EDUAI_ANIMATED_BRAND_V1
import LegalFooter from "@/components/legal/LegalFooter"
import { PRIVACY_TERMS_VERSION } from "@/components/legal/PrivacyConsentPanel"
import { hasLegacyConsentGrace } from "@/lib/family-consent/transition"

export default function LoginPage() {
  const [email, setEmail]                 = useState("")
  const [password, setPassword]           = useState("")
  const [showPass, setShowPass]           = useState(false)
  const [error, setError]                 = useState("")
  const [loading, setLoading]             = useState(false)
  const [mobileLoginOpen, setMobileLoginOpen] = useState(false)
  const previousMobileView = useRef(false)
  const openedFromWelcome = useRef(false)
  const router = useRouter()

  // Keep one form for both layouts. The hash also preserves direct links and device Back.
  useEffect(() => {
    const syncMobileView = () => {
      setMobileLoginOpen(window.location.hash === "#iniciar-sesion")
    }
    if (window.location.hash === "#iniciar-sesion") syncMobileView()
    window.addEventListener("popstate", syncMobileView)
    window.addEventListener("hashchange", syncMobileView)
    return () => {
      window.removeEventListener("popstate", syncMobileView)
      window.removeEventListener("hashchange", syncMobileView)
    }
  }, [])

  useEffect(() => {
    if (previousMobileView.current === mobileLoginOpen) return
    previousMobileView.current = mobileLoginOpen
    if (!window.matchMedia("(max-width: 1023px)").matches) return
    const target = document.getElementById(mobileLoginOpen ? "login-heading" : "mobile-enter-login")
    target?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [mobileLoginOpen])

  function openMobileLogin() {
    if (window.location.hash !== "#iniciar-sesion") {
      window.history.pushState(window.history.state, "", "#iniciar-sesion")
      openedFromWelcome.current = true
    }
    setMobileLoginOpen(true)
  }

  function closeMobileLogin() {
    if (openedFromWelcome.current && window.location.hash === "#iniciar-sesion") {
      window.history.back()
      return
    }
    // A direct deep link has no guaranteed welcome entry in the browser history.
    if (window.location.hash === "#iniciar-sesion") {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search)
    }
    setMobileLoginOpen(false)
  }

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
        await supabase.auth.signOut({ scope: "local" })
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
    <main className="min-h-screen bg-app flex flex-col items-center justify-center px-4 py-5 relative overflow-x-hidden sm:py-8">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(37,99,235,0.07) 0%, transparent 70%)" }} />
      <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 70%)" }} />

      <div className="relative z-10 grid w-full max-w-md grid-cols-1 items-center gap-5 lg:max-w-6xl lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-8">
        <div id="login-welcome" className={mobileLoginOpen ? "hidden min-w-0 lg:block" : "min-w-0"}>
          <LoginWelcomeCarousel onEnter={openMobileLogin} />
          <LegalFooter compact className="lg:hidden" />
        </div>
        <div id="iniciar-sesion" className={mobileLoginOpen ? "min-w-0 scroll-mt-4" : "hidden min-w-0 scroll-mt-4 lg:block"}>
          <button type="button" onClick={closeMobileLogin} disabled={loading} aria-controls="login-welcome"
            className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-medium bg-card-theme px-3 py-2 text-sm font-semibold text-main transition-colors hover:border-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 lg:hidden">
            <ArrowLeft size={17} aria-hidden="true" /> Volver a bienvenida
          </button>
          <div className="mb-4 text-center">
            <EduAIBrand
              className="w-full"
              logoClassName="h-14 w-14 sm:h-16 sm:w-16"
              nameClassName="text-2xl font-bold tracking-tight text-main"
            />
            <p className="mt-1 text-xs text-muted2">Tu cuenta, tus recursos, tus clases</p>
          </div>

        <div className="rounded-2xl p-6 border"
          style={{
            background: "var(--bg-card)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderColor: "var(--border-soft)",
            boxShadow: "var(--shadow-lg)",
          }}>
          <h2 id="login-heading" tabIndex={-1} className="text-xl font-bold text-main mb-6">Iniciar sesión</h2>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="text-sub text-sm mb-2 block font-medium">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2" />
                <input id="login-email" autoComplete="username" type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="tu@email.com" required
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm transition-all focus:outline-none"
                  style={inputStyle}
                  onFocus={e => (e.currentTarget.style.borderColor = "rgba(37,99,235,0.45)")}
                  onBlur={e => (e.currentTarget.style.borderColor = "var(--border-medium)")} />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="text-sub text-sm mb-2 block font-medium">Contraseña</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2" />
                <input id="login-password" autoComplete="current-password" type={showPass ? "text" : "password"} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" required
                  className="w-full rounded-xl pl-10 pr-10 py-3 text-sm transition-all focus:outline-none"
                  style={inputStyle}
                  onFocus={e => (e.currentTarget.style.borderColor = "rgba(37,99,235,0.45)")}
                  onBlur={e => (e.currentTarget.style.borderColor = "var(--border-medium)")} />
                <button type="button" aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"} aria-controls="login-password" aria-pressed={showPass} onClick={() => setShowPass(!showPass)}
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
              <div role="alert" className="flex items-center gap-2.5 px-4 py-3 rounded-xl border"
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

          <LegalFooter compact />
        </div>
      </div>
    </main>
  )
}
