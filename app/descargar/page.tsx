import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Download, GraduationCap,
  Laptop, MessageCircle, RefreshCw, ShieldCheck, Smartphone, Wifi,
} from "lucide-react"
import LegalFooter from "@/components/legal/LegalFooter"

const DOWNLOAD_PAGE_URL = "https://eduai.innova-space-edu.cl/descargar"

export const metadata: Metadata = {
  title: "Descargar EduAI para Android | EduAI Platform",
  description: "Descarga gratuita de EduAI Mobile para Android. Conoce los requisitos de compatibilidad, los pasos de instalación y la versión disponible.",
  alternates: { canonical: DOWNLOAD_PAGE_URL },
}

type Release = {
  version: string
  tag: string
  date: string
  size: string
  sha256: string
  url: string
  sizeBytes?: number
}

// Keep the old official release available during the transition and count its
// historical downloads even after users are directed to the new release.
const LEGACY_RELEASE: Release = {
  version: "0.6",
  tag: "android-v0.6",
  date: "23 de diciembre de 2026",
  size: "116 MB",
  sha256: "536ee8ac1eba0de54fc48bb3a00d2228eee69c3c40a7d76d047070aa5a2d1924",
  url: "https://github.com/innova-space-edu/eduai-platform/releases/download/android-v0.6/EDUAI-Mobile-v0.6.apk",
}
const CURRENT_RELEASE: Release = {
  version: "0.9",
  tag: "android-v0.9",
  date: "30 de diciembre de 2026",
  size: "116 MB",
  sizeBytes: 116406511,
  sha256: "4626d9cb686165eb499d108eed8647ee8bfc0df3974ef103cadca69da028b1f0",
  url: "https://github.com/innova-space-edu/eduai-platform/releases/download/android-v0.9/EDUAI-Mobile-v0.9.apk",
}

// Revalidate publication and public counters on demand, at most every ten minutes.
export const revalidate = 600

type ReleaseCheck = {
  status: "verified" | "missing" | "invalid" | "unavailable"
  count: number | null
}

async function checkRelease(candidate: Release): Promise<ReleaseCheck> {
  try {
    const response = await fetch("https://api.github.com/repos/innova-space-edu/eduai-platform/releases/tags/" + candidate.tag, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(3500),
    })
    if (response.status === 404) return { status: "missing", count: null }
    if (!response.ok) return { status: "unavailable", count: null }

    const release = await response.json() as {
      tag_name?: unknown
      draft?: unknown
      assets?: Array<{ browser_download_url?: unknown; state?: unknown; size?: unknown; digest?: unknown; download_count?: unknown }>
    }
    if (release.tag_name !== candidate.tag || release.draft !== false || !Array.isArray(release.assets)) {
      return { status: "invalid", count: null }
    }
    const matches = release.assets.filter(item => item?.browser_download_url === candidate.url && item.state === "uploaded")
    if (matches.length !== 1) return { status: "invalid", count: null }
    const asset = matches[0]
    // A reported v0.9 asset must match the reviewed signed APK.
    if (candidate.sizeBytes !== undefined &&
        (asset.size !== candidate.sizeBytes || asset.digest !== "sha256:" + candidate.sha256)) {
      return { status: "invalid", count: null }
    }
    const count = asset.download_count
    return {
      status: "verified",
      count: typeof count === "number" && Number.isSafeInteger(count) && count >= 0 ? count : null,
    }
  } catch {
    return { status: "unavailable", count: null }
  }
}

async function getDownloadState() {
  const configuredUrl = process.env.NEXT_PUBLIC_EDUAI_ANDROID_DOWNLOAD_URL
  // Only these exact HTTPS URLs from the official repository are trusted. The
  // previous configuration remains valid so there is no deployment/env race.
  if (configuredUrl !== LEGACY_RELEASE.url && configuredUrl !== CURRENT_RELEASE.url) {
    return { release: LEGACY_RELEASE, downloadUrl: null, downloadCount: null }
  }
  const [legacy, current] = await Promise.all([checkRelease(LEGACY_RELEASE), checkRelease(CURRENT_RELEASE)])
  // An explicit v0.9 setting, made after publication, preserves its link during
  // temporary API outages; a definite missing/invalid asset always falls back.
  const release = current.status === "verified" ||
    (configuredUrl === CURRENT_RELEASE.url && current.status === "unavailable")
    ? CURRENT_RELEASE : LEGACY_RELEASE

  let downloadCount: number | null = null
  if (legacy.count !== null && current.count !== null) {
    const total = legacy.count + current.count
    if (Number.isSafeInteger(total)) downloadCount = total
  } else if (legacy.count !== null && current.status === "missing" && configuredUrl === LEGACY_RELEASE.url) {
    // Before publication there are no downloads of v0.9 yet. On any transient
    // failure or invalid count, show unavailable instead of a misleading subtotal.
    downloadCount = legacy.count
  }
  return { release, downloadUrl: release.url, downloadCount }
}

const features = [
  { icon: MessageCircle, title: "Claw y agentes", text: "Consulta, investiga, planifica y trabaja con las herramientas educativas desde tu teléfono." },
  { icon: BookOpen, title: "Tus recursos", text: "Accede a tus documentos, cuadernos y espacio de trabajo con la misma cuenta de EduAI." },
  { icon: RefreshCw, title: "Conectada a EduAI", text: "Las mejoras de la plataforma web llegan al contenido de la app sin volver a instalar el APK." },
]

const steps = [
  { title: "Descarga el archivo APK", text: "En tu teléfono Android, descarga la versión disponible desde esta página oficial." },
  { title: "Abre el archivo", text: "Busca el APK en Descargas. Si Android solicita permiso para instalar desde este origen, habilítalo solo para esa instalación." },
  { title: "Instala e inicia sesión", text: "Abre EduAI Mobile e ingresa con tu cuenta de EduAI. Conserva las autorizaciones de seguridad de tu dispositivo." },
]

export default async function DownloadPage() {
  const { release: RELEASE, downloadUrl, downloadCount } = await getDownloadState()

  return (
    <main className="min-h-screen bg-app text-main">
      <header className="border-b border-soft bg-card-theme">
        <nav aria-label="Navegación de descarga" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-main">
            <Image src="/eduai-logo.svg" width={38} height={38} alt="" unoptimized className="block h-[38px] w-[38px] object-contain" />
            EduAI Platform
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-medium px-4 py-2.5 text-sm font-semibold text-sub hover:bg-card-soft-theme">
            <ArrowLeft size={15} aria-hidden="true" /> Volver a EduAI
          </Link>
        </nav>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-10 pt-4 sm:px-8 sm:pt-6">
        <section className="relative isolate overflow-hidden rounded-[2rem] border border-strong bg-card-theme p-5 sm:p-7 lg:p-8" aria-labelledby="download-title">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,.14),transparent_54%),radial-gradient(ellipse_at_bottom_left,rgba(124,58,237,.10),transparent_48%)]" />
          <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_.85fr] lg:gap-10">
            <div className="lg:pt-1">
              <div className="mb-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300"><CheckCircle2 size={14} /> Acceso gratuito</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1.5 text-xs font-bold text-blue-700 dark:text-blue-300"><Smartphone size={14} /> Android</span>
                <span className="rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">Versión de prueba</span>
              </div>
              <h1 id="download-title" className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Lleva EduAI <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">contigo.</span>
              </h1>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-muted2 sm:text-lg">
                Tu espacio educativo, ahora desde el teléfono. Accede a Claw, tus agentes, herramientas y recursos con la misma cuenta de EduAI Platform.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {downloadUrl ? (
                  <a href={downloadUrl} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 sm:w-auto">
                    <Download size={20} aria-hidden="true" /> Descargar APK gratis
                  </a>
                ) : (
                  <span role="status" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-medium bg-card-soft-theme px-6 py-3.5 text-sm font-semibold text-sub sm:w-auto">
                    <Download size={18} aria-hidden="true" /> Descarga en preparación
                  </span>
                )}
                <Link href="/" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-medium bg-card-theme px-5 py-3 text-sm font-semibold text-main hover:bg-card-soft-theme sm:w-auto">
                  <Laptop size={17} aria-hidden="true" /> Usar versión web
                </Link>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted2">Android 10 o posterior · ARM64 · {RELEASE.size} aprox. · Internet requerido</p>

              <aside aria-label="Descarga desde tu teléfono" className="mt-5 flex max-w-lg items-center gap-3 rounded-2xl border border-blue-500/20 bg-card-theme p-3 shadow-sm sm:gap-4">
                <a href={DOWNLOAD_PAGE_URL} className="block shrink-0 rounded-lg bg-white p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" aria-label="Abrir página oficial de descarga de EduAI">
                  <Image src="/eduai-download-qr.svg" alt="Código QR para abrir la página oficial de descarga de EduAI" width={120} height={120} unoptimized className="block h-24 w-24 sm:h-28 sm:w-28" />
                </a>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-main sm:text-base">Escanea y descarga</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted2 sm:text-sm">Abre la cámara de tu Android, escanea el código QR y descarga la app desde EduAI.</p>
                  <a href={DOWNLOAD_PAGE_URL} className="mt-1.5 block break-all text-xs font-semibold text-blue-600 hover:underline dark:text-blue-300">eduai.innova-space-edu.cl/descargar</a>
                </div>
              </aside>
            </div>

            <div className="mx-auto flex w-full max-w-[300px] flex-col gap-3">
              <div aria-hidden="true" className="mx-auto w-full max-w-[238px] rounded-[2rem] border-[6px] border-slate-900 bg-white p-3 text-slate-800 shadow-2xl dark:border-slate-600">
              <div className="mx-auto mb-2 h-1.5 w-16 rounded-full bg-slate-200" />
              <div className="flex flex-col items-center pb-3 pt-1 text-center">
                <Image src="/eduai-logo.svg" alt="" width={66} height={66} unoptimized className="block h-[66px] w-[66px] object-contain" />
                <p className="mt-1.5 text-lg font-bold tracking-tight">EduAI Mobile</p>
                <p className="text-[10px] text-slate-500">Tu espacio educativo con IA</p>
              </div>
              <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-violet-50 p-3">
                <div className="flex items-center gap-2 text-xs font-semibold"><MessageCircle size={15} className="text-blue-600" /> Claw</div>
                <p className="mt-2 text-[10px] text-slate-600">¿En qué podemos ayudarte a aprender hoy?</p>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {["Planificar", "Investigar", "Matemática", "Crear recursos"].map((label) => (
                  <div key={label} className="rounded-xl border border-slate-100 bg-slate-50 p-2 text-[10px] font-medium">{label}</div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-blue-600 px-3 py-2.5 text-[10px] font-semibold text-white"><span>Explorar agentes</span><ArrowRight size={14} /></div>
              <div className="mx-auto mt-3 h-1.5 w-20 rounded-full bg-slate-200" />
              </div>
              <aside aria-label="Descargas de EduAI Mobile" className="flex items-center gap-3 rounded-2xl border border-blue-500/20 bg-card-theme p-3 shadow-sm">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-300"><Download size={21} aria-hidden="true" /></div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted2">Descargas de la app</p>
                  <p className="mt-0.5 text-3xl font-bold tabular-nums tracking-tight text-main">
                    {downloadCount === null ? <span aria-label="Conteo temporalmente no disponible">—</span> : new Intl.NumberFormat("es-CL").format(downloadCount)}
                  </p>
                  <p className="mt-1 text-xs text-muted2">v{RELEASE.version} beta · {downloadCount === null ? "Consulta no disponible" : "Total histórico: GitHub Releases"}</p>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section aria-labelledby="features-title" className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="features-title" className="text-2xl font-bold tracking-tight">Aprende donde estés</h2>
            <Link href="/acerca" className="inline-flex items-center gap-2 rounded-full border border-medium px-4 py-2 text-sm font-semibold text-sub hover:bg-card-soft-theme"><BookOpen size={15} aria-hidden="true" /> Acerca de EduAI</Link>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-medium bg-card-theme p-5">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-300"><Icon size={21} aria-hidden="true" /></div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted2">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-2" aria-label="Compatibilidad e instalación">
          <article className="rounded-[1.5rem] border border-medium bg-card-theme p-6 sm:p-8">
            <h2 className="flex items-center gap-2.5 text-xl font-bold"><Smartphone size={23} className="text-blue-600" aria-hidden="true" /> Requisitos de Android</h2>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-sub">
              <li className="flex gap-2.5"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" /> Android 10 (API 29) o posterior.</li>
              <li className="flex gap-2.5"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" /> Dispositivo de 64 bits ARM (arm64-v8a).</li>
              <li className="flex gap-2.5"><Wifi size={17} className="mt-0.5 shrink-0 text-blue-600" /> Conexión a Internet y espacio para instalar el archivo de {RELEASE.size}.</li>
              <li className="flex gap-2.5"><GraduationCap size={17} className="mt-0.5 shrink-0 text-blue-600" /> Cuenta EduAI para entrar a los servicios; se mantienen los permisos habituales.</li>
            </ul>
            <p className="mt-5 rounded-xl bg-card-soft-theme p-3 text-xs leading-relaxed text-muted2">La app es una versión preliminar para Android, incluido Huawei compatible con esos requisitos. La compatibilidad de cada función sigue en evaluación; en iOS o equipos no compatibles puedes utilizar EduAI desde el navegador.</p>
          </article>
          <article className="rounded-[1.5rem] border border-medium bg-card-theme p-6 sm:p-8">
            <h2 className="flex items-center gap-2.5 text-xl font-bold"><Download size={23} className="text-blue-600" aria-hidden="true" /> Cómo instalar</h2>
            <ol className="mt-5 space-y-5">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-sm font-bold text-blue-700 dark:text-blue-300">{index + 1}</span>
                  <div><h3 className="text-sm font-bold">{step.title}</h3><p className="mt-1 text-sm leading-relaxed text-muted2">{step.text}</p></div>
                </li>
              ))}
            </ol>
          </article>
        </section>

        <section aria-labelledby="release-title" className="mt-6 rounded-[1.5rem] border border-medium bg-card-theme p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="release-title" className="flex items-center gap-2.5 text-xl font-bold"><ShieldCheck size={23} className="text-emerald-600" aria-hidden="true" /> Información de la versión</h2>
              <p className="mt-2 text-sm text-muted2">EduAI Mobile v{RELEASE.version} beta · {RELEASE.date}</p>
            </div>
            <span className="rounded-full bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300">Prueba pública</span>
          </div>
          {RELEASE.version === CURRENT_RELEASE.version && (
            <div className="mt-4 rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-sm leading-relaxed text-sub">
              <p className="font-semibold text-main">Novedades de v0.9</p>
              <p className="mt-1">Corrige la descarga de PDF del Planificador en Android, verificada en un Motorola Moto G30. Si tienes la v0.6 oficial, instala esta actualización encima de la app, sin desinstalarla.</p>
            </div>
          )}
          <p className="mt-4 text-sm leading-relaxed text-muted2">Es una compilación de prueba, no una publicación de Google Play. Descárgala únicamente desde EduAI. Puede requerir una instalación nueva cuando se publique una versión con firma de distribución definitiva.</p>
          <details className="mt-4 rounded-xl border border-medium p-3">
            <summary className="cursor-pointer text-sm font-semibold text-sub">Verificar integridad del APK (SHA-256)</summary>
            <code className="mt-2 block break-all text-xs text-muted2">{RELEASE.sha256}</code>
          </details>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a href="mailto:contacto@innova-space-edu.cl?subject=Soporte%20EduAI%20Mobile" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-300"><MessageCircle size={17} aria-hidden="true" /> Soporte Android</a>
            <span className="text-xs text-muted2">¿Tienes problemas con la instalación o el acceso?</span>
          </div>
        </section>

        <LegalFooter className="mt-5" />
      </div>
    </main>
  )
}
