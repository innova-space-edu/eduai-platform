"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import EduAIBrand from "@/components/branding/EduAIBrand"
import PrivacyConsentPanel, { EMPTY_OPTIONAL_PRIVACY_CHOICES, PRIVACY_TERMS_VERSION, type OptionalPrivacyChoices } from "@/components/legal/PrivacyConsentPanel"
import { User, Mail, Lock, Eye, EyeOff, AlertCircle, CalendarDays, GraduationCap } from "lucide-react"
// EDUAI_ANIMATED_BRAND_V1

type AccountType = "teacher" | "university_student" | "researcher" | "professional" | "other"

function isUnder14(birthDate: string) {
  if (!birthDate) return false
  const date = new Date(`${birthDate}T00:00:00`)
  if (Number.isNaN(date.getTime())) return false
  const today = new Date()
  return date > new Date(today.getFullYear() - 14, today.getMonth(), today.getDate())
}

function isUnder18(birthDate: string) {
  if (!birthDate) return false
  const birth = new Date(`${birthDate}T00:00:00`)
  if (Number.isNaN(birth.getTime())) return false
  const today = new Date()
  const threshold = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
  return birth > threshold
}

export default function RegisterPage() {
  const [name,             setName]             = useState("")
  const [email,            setEmail]            = useState("")
  const [password,         setPassword]         = useState("")
  const [birthDate,        setBirthDate]        = useState("")
  const [guardianEmail, setGuardianEmail] = useState("")
  const [accountType,      setAccountType]      = useState<AccountType>("teacher")
  const [acceptedTerms,    setAcceptedTerms]    = useState(false)
  const [acknowledgedDataWarning, setAcknowledgedDataWarning] = useState(false)
  const [optionalChoices, setOptionalChoices] = useState<OptionalPrivacyChoices>({ ...EMPTY_OPTIONAL_PRIVACY_CHOICES })
  const [showPass,         setShowPass]         = useState(false)
  const [error,            setError]            = useState("")
  const [loading,          setLoading]          = useState(false)
  const [registrationOpen, setRegistrationOpen] = useState(true)
  const [,                 setUserCount]        = useState(0)
  const router   = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function checkCapacity() {
      const { data } = await supabase
        .from("platform_config").select("key, value").in("key", ["registration_open","current_users","max_users"])
      if (data) {
        const config = Object.fromEntries(data.map((r) => [r.key, r.value]))
        setRegistrationOpen(config.registration_open === "true")
        setUserCount(parseInt(config.current_users || "0"))
      }
    }
    checkCapacity()
  }, [])

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError("")
    if (!registrationOpen) { setError("La plataforma ha alcanzado su capacidad máxima de 200 usuarios."); setLoading(false); return }
    if (password.length < 6) { setError("La contraseña debe tener al menos 6 caracteres"); setLoading(false); return }
    if (!birthDate) { setError("Debes indicar tu fecha de nacimiento"); setLoading(false); return }
    const parsedBirth = new Date(`${birthDate}T00:00:00`)
    if (Number.isNaN(parsedBirth.getTime()) || parsedBirth > new Date()) {
      setError("La fecha de nacimiento no es válida"); setLoading(false); return
    }
    if (isUnder18(birthDate) && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guardianEmail.trim()) || guardianEmail.trim().toLowerCase() === email.trim().toLowerCase())) { setError("Indica un correo válido del representante, diferente del tuyo."); setLoading(false); return }
    if (!acceptedTerms || !acknowledgedDataWarning) { setError("Debes reconocer las condiciones necesarias y la advertencia sobre datos personales."); setLoading(false); return }
    if (isUnder18(birthDate) && Object.values(optionalChoices).some(Boolean)) { setError("Los permisos opcionales de menores requieren validación separada."); setLoading(false); return }

    const { data: signUpData, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          birth_date: birthDate,
          guardian_email: isUnder18(birthDate) ? guardianEmail.trim().toLowerCase() : null,
          account_type: accountType,
          country_code: "CL",
          terms_accepted: acceptedTerms,
          terms_version: PRIVACY_TERMS_VERSION,
          privacy_information_acknowledged: true,
          privacy_version: PRIVACY_TERMS_VERSION,
          data_warning_acknowledged: acknowledgedDataWarning,
          optional_privacy_choices_requested: optionalChoices,
        },
      },
    })
    if (error) { setError(error.message); setLoading(false); return }

    if (signUpData.user) {
      const userCode = (Math.random().toString(36).substring(2, 6) + Math.random().toString(36).substring(2, 6)).toUpperCase().slice(0, 8)
      await supabase.from("profiles").upsert({
        id: signUpData.user.id, name, email, user_code: userCode,
        is_online: false, last_seen: new Date().toISOString(), created_at: new Date().toISOString(),
      }, { onConflict: "id" })

      if (signUpData.session) {
        await supabase.from("eduai_user_access").upsert({
          user_id: signUpData.user.id,
          birth_date: birthDate,
          age_band: isUnder18(birthDate) ? "under_18" : "adult",
          account_type: accountType,
          access_tier: isUnder18(birthDate) ? "restricted" : "standard",
          country_code: "CL",
          age_self_declared: true,
          terms_version: PRIVACY_TERMS_VERSION,
          terms_accepted_at: new Date().toISOString(),
          privacy_version: PRIVACY_TERMS_VERSION,
          privacy_accepted_at: new Date().toISOString(),
        }, { onConflict: "user_id" })
      }
    }

    if (signUpData.session) {
      // The signup trigger already records the declaration. Only repair a missing record.
      const {data:existing,error:readError}=await supabase.from("eduai_privacy_choices")
        .select("policy_version,terms_acknowledged_at,data_warning_acknowledged_at").eq("user_id",signUpData.user!.id).maybeSingle()
      const current=existing?.policy_version===PRIVACY_TERMS_VERSION&&existing.terms_acknowledged_at&&existing.data_warning_acknowledged_at
      const { error: privacyError } = readError?{error:readError}:current?{error:null}:await supabase.rpc("record_eduai_privacy_choices", {
        p_policy_version: PRIVACY_TERMS_VERSION,
        p_terms_acknowledged: acceptedTerms,
        p_data_warning_acknowledged: acknowledgedDataWarning,
        p_choices: isUnder18(birthDate)?EMPTY_OPTIONAL_PRIVACY_CHOICES:optionalChoices,
      })
      if (privacyError) {
        await supabase.auth.signOut()
        setError("La cuenta se creó, pero falta registrar las decisiones de privacidad. Inicia sesión y confirma los permisos.")
        setLoading(false)
        return
      }
    }

    if (!signUpData.session) {
      router.push("/login?registered=1")
    } else {
      if (isUnder18(birthDate)) {
        const invitation = await fetch("/api/family-consent/self/invite", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({guardianEmail:guardianEmail.trim()})}).catch(() => null)
        if (!invitation?.ok) setError("Cuenta creada, pero el envío familiar aún no pudo confirmarse. El acceso estará restringido.")
        router.push("/autorizacion-pendiente")
      } else router.push("/dashboard")
    }
    router.refresh()
  }

  const inputStyle = {
    background: "var(--bg-input)",
    border: "1px solid var(--border-medium)",
    color: "var(--text-primary)",
  }

  if (!registrationOpen) {
    return (
      <main className="min-h-screen bg-app flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="rounded-2xl p-8 border"
            style={{ background: "rgba(220,38,38,0.05)", borderColor: "rgba(220,38,38,0.20)" }}>
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-semibold text-main mb-2">Capacidad máxima alcanzada</h2>
            <p className="text-muted2 text-sm">La plataforma ha alcanzado el límite de 200 usuarios. Contacta al administrador.</p>
          </div>
        </div>
      </main>
    )
  }

  const restricted = isUnder18(birthDate)

  return (
    <main className="min-h-screen bg-app flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.06) 0%, transparent 70%)" }} />

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        <div className="mb-7 text-center">
          <EduAIBrand
            className="w-full"
            logoClassName="h-20 w-20"
            nameClassName="text-3xl font-bold tracking-tight text-main"
          />
          <p className="mt-2 text-sm text-muted2">Crea tu cuenta</p>
        </div>

        <div className="rounded-2xl p-6 border"
          style={{
            background: "var(--bg-card)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderColor: "var(--border-soft)",
            boxShadow: "var(--shadow-lg)",
          }}>
          <h2 className="text-xl font-bold text-main mb-2">Crear cuenta</h2>
          <p className="text-muted2 text-xs mb-6">El acceso se adapta automáticamente según tu perfil y edad.</p>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="text-sub text-sm mb-2 block font-medium">Nombre</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2" />
                <input type="text" value={name} onChange={e => setName(e.target.value)}
                  placeholder="Tu nombre" required
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm transition-all focus:outline-none"
                  style={inputStyle} />
              </div>
            </div>

            <div>
              <label className="text-sub text-sm mb-2 block font-medium">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="tu@email.com" required
                  className="w-full rounded-xl pl-10 pr-4 py-3 text-sm transition-all focus:outline-none"
                  style={inputStyle} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-sub text-sm mb-2 block font-medium">Fecha de nacimiento</label>
                <div className="relative">
                  <CalendarDays size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2" />
                  <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} required
                    max={new Date().toISOString().slice(0, 10)}
                    className="w-full rounded-xl pl-10 pr-3 py-3 text-sm transition-all focus:outline-none"
                    style={inputStyle} />
                </div>
              </div>

              <div>
                <label className="text-sub text-sm mb-2 block font-medium">Perfil principal</label>
                <div className="relative">
                  <GraduationCap size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2 pointer-events-none" />
                  <select value={accountType} onChange={e => setAccountType(e.target.value as AccountType)}
                    className="w-full rounded-xl pl-10 pr-3 py-3 text-sm transition-all focus:outline-none appearance-none"
                    style={inputStyle}>
                    <option value="teacher">Docente</option>
                    <option value="university_student">Estudiante universitario</option>
                    <option value="researcher">Investigador/a</option>
                    <option value="professional">Profesional</option>
                    <option value="other">Otro</option>
                  </select>
                </div>
              </div>
            </div>

            {birthDate && (
              <div className="rounded-xl border px-3.5 py-3 text-xs"
                style={{
                  borderColor: restricted ? "rgba(245,158,11,0.30)" : "rgba(34,197,94,0.25)",
                  background: restricted ? "rgba(245,158,11,0.06)" : "rgba(34,197,94,0.05)",
                  color: "var(--text-secondary)",
                }}>
                {restricted
                  ? "Tu cuenta se creará con acceso restringido. Algunas capacidades de IA y herramientas estarán deshabilitadas."
                  : "Cuenta adulta: tendrás acceso a las capacidades disponibles para tu perfil."}
              </div>
            )}

            <div>
              <label className="text-sub text-sm mb-2 block font-medium">Contraseña</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted2" />
                <input type={showPass ? "text" : "password"} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres" required
                  className="w-full rounded-xl pl-10 pr-10 py-3 text-sm transition-all focus:outline-none"
                  style={inputStyle} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted2 hover:text-sub transition-colors">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {restricted && <div className="rounded-xl border border-amber-500/30 p-3 space-y-2">
              <p className="text-xs font-semibold text-main">Autorización obligatoria de representante para menores</p>
              <label className="block text-xs text-sub">Correo electrónico del padre, madre o representante con facultades
                <input type="email" required value={guardianEmail} onChange={e => setGuardianEmail(e.target.value)}
                  placeholder="familia@correo.cl" className="mt-2 w-full rounded-lg border p-3 text-sm" />
              </label>
              <p className="text-xs text-sub">Se enviará un enlace individual. El menor no podrá ingresar antes de la firma y aprobación institucional.</p>
            </div>}
            <PrivacyConsentPanel
              acceptedTerms={acceptedTerms}
              onAcceptedTerms={setAcceptedTerms}
              acknowledgedDataWarning={acknowledgedDataWarning}
              onAcknowledgedDataWarning={setAcknowledgedDataWarning}
              value={optionalChoices}
              onChange={setOptionalChoices}
              minorRestricted={restricted}
            />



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
                background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
                boxShadow: !loading ? "0 4px 16px rgba(124,58,237,0.28)" : "none",
              }}>
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-purple-300/40 border-t-purple-500 animate-spin" />
                    Creando cuenta...
                  </span>
                : "Crear cuenta"}
            </button>
          </form>

          <p className="text-center text-muted2 text-sm mt-5">
            ¿Ya tienes cuenta?{" "}
            <Link href="/login" className="font-medium transition-colors"
              style={{ color: "var(--accent-blue)" }}>
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}
