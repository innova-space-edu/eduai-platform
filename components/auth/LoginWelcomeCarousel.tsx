"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, ImageIcon, MessageCircle, Smartphone } from "lucide-react"

const slides = [
  {
    label: "Claw y asistentes",
    title: "Aprende a tu propio ritmo",
    description: "Conversa con Claw, resuelve dudas, explora conceptos y recibe ayuda de los agentes especializados.",
    accent: "#2563eb",
    background: "linear-gradient(135deg, #eff6ff 0%, #e0e7ff 55%, #ede9fe 100%)",
    icon: MessageCircle,
  },
  {
    label: "Planificación y cuadernos",
    title: "Transforma tus clases",
    description: "Planifica actividades, trabaja con cuadernos interactivos, diseña evaluaciones y organiza tus recursos educativos.",
    accent: "#0d9488",
    background: "linear-gradient(135deg, #ecfdf5 0%, #ccfbf1 55%, #e0f2fe 100%)",
    icon: BookOpen,
  },
  {
    label: "Creatividad digital",
    title: "Dale vida a tus ideas",
    description: "Crea imágenes, materiales visuales, recursos multimedia y proyectos con las herramientas de EduAI.",
    accent: "#7c3aed",
    background: "linear-gradient(135deg, #faf5ff 0%, #ede9fe 55%, #fce7f3 100%)",
    icon: ImageIcon,
  },
  {
    label: "EduAI Mobile",
    title: "Lleva EduAI contigo",
    description: "Accede a tus agentes y herramientas con tu misma cuenta. Ya puedes descargar la versión de prueba para Android.",
    accent: "#1d4ed8",
    background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 55%, #e0e7ff 100%)",
    icon: Smartphone,
  },
] as const

// Lightweight local product illustrations; no remote images or personal data.
export function WelcomeArtwork({ index, accent }: { index: number; accent: string }) {
  return (
    <svg viewBox="0 0 440 224" className="block h-full w-full" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="welcome-glow">
          <stop stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="welcome-gradient" x2="1" y2="1">
          <stop stopColor={accent} stopOpacity=".9" />
          <stop offset="1" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <ellipse cx="219" cy="108" rx="180" ry="108" fill="url(#welcome-glow)" />
      <circle cx="220" cy="113" r="91" fill="none" stroke={accent} strokeOpacity=".12" strokeWidth="1.5" strokeDasharray="4 6" />
      <circle cx="220" cy="113" r="105" fill="none" stroke={accent} strokeOpacity=".08" />
      <g fill={accent} opacity=".5">
        <circle cx="44" cy="54" r="4" /><circle cx="394" cy="162" r="5" />
        <circle cx="367" cy="43" r="3" /><circle cx="85" cy="190" r="3" />
        <path d="M382 77v18m-9-9h18M60 120v16m-8-8h16" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {index === 0 && <>
        <rect x="107" y="35" width="228" height="162" rx="22" fill={accent} opacity=".12" />
        <rect x="98" y="27" width="228" height="162" rx="22" fill="#fff" stroke="#bfdbfe" />
        <rect x="98" y="27" width="228" height="40" rx="22" fill="#fff" />
        <circle cx="120" cy="47" r="5" fill={accent} /><circle cx="135" cy="47" r="4" fill="#93c5fd" />
        <rect x="149" y="43" width="60" height="8" rx="4" fill="#cbd5e1" />
        <rect x="116" y="82" width="153" height="35" rx="15" fill="#eff6ff" />
        <rect x="128" y="93" width="113" height="5" rx="2.5" fill="#60a5fa" />
        <rect x="128" y="104" width="76" height="4" rx="2" fill="#93c5fd" />
        <rect x="157" y="129" width="151" height="28" rx="14" fill="url(#welcome-gradient)" />
        <rect x="174" y="141" width="112" height="5" rx="2.5" fill="#fff" opacity=".85" />
        <rect x="116" y="168" width="127" height="8" rx="4" fill="#dbeafe" />
        <rect x="278" y="64" width="72" height="59" rx="20" fill={accent} />
        <path d="M313 76l4 12 12 5-12 4-4 12-5-12-12-4 12-5z" fill="#fff" />
        <circle cx="339" cy="77" r="4" fill="#a5f3fc" />
        <path d="M287 116l-4 14 17-9" fill={accent} />
      </>}
      {index === 1 && <>
        <rect x="80" y="53" width="178" height="145" rx="18" fill={accent} opacity=".12" />
        <rect x="70" y="43" width="178" height="145" rx="18" fill="#fff" stroke="#99f6e4" />
        <path d="M70 72h178" stroke="#ccfbf1" strokeWidth="2" />
        <circle cx="87" cy="57" r="4" fill="#14b8a6" />
        <rect x="100" y="54" width="73" height="7" rx="4" fill="#cbd5e1" />
        {[0,1,2,3].map(i => <g key={i}>
          <rect x="84" y={84+i*22} width="12" height="12" rx="3" fill={i < 3 ? "#ccfbf1" : "#f1f5f9"} />
          {i < 3 && <path d={`M87 ${90+i*22}l3 3 4-6`} fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
          <rect x="105" y={87+i*22} width={96-i*8} height="6" rx="3" fill={i===1 ? "#5eead4" : "#cbd5e1"} />
        </g>)}
        <rect x="225" y="27" width="134" height="140" rx="17" fill={accent} opacity=".13" />
        <rect x="218" y="20" width="134" height="140" rx="17" fill="#fff" stroke="#99f6e4" />
        <rect x="218" y="20" width="134" height="40" rx="17" fill={accent} />
        <path d="M248 15v14M322 15v14" stroke="#134e4a" strokeWidth="5" strokeLinecap="round" />
        <text x="285" y="47" textAnchor="middle" fontSize="12" fontWeight="700" fill="white">Mi semana</text>
        {Array.from({length:16},(_,i) => <rect key={i} x={232+(i%4)*27} y={69+Math.floor(i/4)*20} width="19" height="14" rx="4" fill={i===5 || i===10 ? "#2dd4bf" : i===14 ? "#a5b4fc" : "#f1f5f9"} />)}
        <circle cx="343" cy="163" r="27" fill="#ecfdf5" stroke="#5eead4" strokeWidth="3" />
        <path d="M331 163l8 8 15-17" stroke={accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>}
      {index === 2 && <>
        <rect x="82" y="35" width="214" height="157" rx="18" fill={accent} opacity=".13" />
        <rect x="73" y="27" width="214" height="157" rx="18" fill="#fff" stroke="#c4b5fd" />
        <circle cx="89" cy="43" r="4" fill="#a78bfa" /><circle cx="102" cy="43" r="4" fill="#ddd6fe" />
        <rect x="85" y="57" width="190" height="114" rx="10" fill="#dbeafe" />
        <circle cx="230" cy="84" r="17" fill="#fde68a" />
        <path d="M85 147l53-56 52 56 33-35 52 49v10H85z" fill="#a78bfa" />
        <path d="M85 160l43-31 29 19 35-21 31 28 52-19v35H85z" fill="#6366f1" />
        <path d="M85 166c51-7 83-29 124-14 25 9 43 10 66 6v13H85z" fill="#4338ca" opacity=".9" />
        <rect x="247" y="48" width="101" height="124" rx="17" fill="#fff" stroke="#ddd6fe" />
        <rect x="259" y="61" width="77" height="34" rx="8" fill="#ede9fe" />
        <path d="M273 85l14-13 12 13 13-13 13 13" stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="273" cy="113" r="10" fill="#7c3aed" /><circle cx="298" cy="113" r="10" fill="#ec4899" /><circle cx="323" cy="113" r="10" fill="#06b6d4" />
        <rect x="259" y="136" width="77" height="20" rx="10" fill="url(#welcome-gradient)" />
        <path d="M296 140l2 5 5 1-5 2-2 5-2-5-5-2 5-1z" fill="white" />
        <path d="M354 28l5 13 13 5-13 4-5 13-5-13-13-4 13-5z" fill="#c084fc" />
      </>}
      {index === 3 && <>
        <rect x="171" y="16" width="106" height="197" rx="22" fill={accent} opacity=".2" />
        <rect x="161" y="8" width="106" height="197" rx="22" fill="#1e293b" />
        <rect x="167" y="15" width="94" height="183" rx="17" fill="#fff" />
        <rect x="198" y="21" width="32" height="4" rx="2" fill="#cbd5e1" />
        <image href="/eduai-logo.svg" x="188" y="32" width="52" height="52" />
        <text x="214" y="92" textAnchor="middle" fill="#0f172a" fontWeight="700" fontSize="12">EduAI</text>
        <rect x="176" y="103" width="76" height="32" rx="10" fill="#eff6ff" />
        <rect x="184" y="112" width="50" height="5" rx="2" fill="#60a5fa" />
        <rect x="184" y="122" width="37" height="4" rx="2" fill="#93c5fd" />
        {[0,1,2,3].map(i=><rect key={i} x={176+(i%2)*39} y={143+Math.floor(i/2)*17} width="36" height="13" rx="6" fill="#e2e8f0" />)}
        <rect x="176" y="179" width="76" height="11" rx="5.5" fill={accent} />
        <g transform="translate(102 77)">
          <rect width="49" height="49" rx="15" fill="#fff" />
          <path d="M11 21h27v13H11zM12 19a12.5 12.5 0 0 1 25 0z" fill="#34a853" />
          <path d="M15 8l4 6M34 8l-4 6M7 23v10M42 23v10" stroke="#34a853" strokeLinecap="round" strokeWidth="3" />
          <circle cx="19" cy="17" r="1.5" fill="white" /><circle cx="30" cy="17" r="1.5" fill="white" />
        </g>
        <g transform="translate(283 99)">
          <rect width="61" height="61" rx="18" fill={accent} />
          <path d="M30.5 13v22m-9-9 9 9 9-9M16 41v6h29v-6" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </>}
    </svg>
  )
}

export default function LoginWelcomeCarousel() {
  const [active, setActive] = useState(0)
  const slide = slides[active]
  const Icon = slide.icon
  const change = (offset: number) => setActive(index => (index + offset + slides.length) % slides.length)
  const controlClass = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"

  return (
    <section aria-labelledby="welcome-heading" className="min-w-0 rounded-[28px] border border-medium bg-card-theme p-5 shadow-sm sm:p-8 lg:p-9">
      <span className="badge badge-blue gap-1.5">Tu espacio educativo con IA</span>
      <h1 id="welcome-heading" className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-main sm:text-4xl">
        Bienvenido a <span className="gradient-text-blue">EduAI Platform</span>
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted2 sm:text-base">
        Un solo lugar para aprender, enseñar y crear.
      </p>

      <a href="#iniciar-sesion" className="mt-3 inline-flex items-center gap-2 rounded-lg border border-medium px-3 py-2 text-sm font-semibold text-main focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden">Ir al inicio de sesión <span aria-hidden="true">↓</span></a>

      <div role="region" aria-roledescription="carrusel" aria-label="Descubre EduAI" className="mt-5">
        <div aria-live="polite" aria-atomic="true">
          <div className="h-36 overflow-hidden rounded-2xl sm:h-52 lg:h-60" style={{ background: slide.background }}>
            <WelcomeArtwork index={active} accent={slide.accent} />
          </div>
          <div className="mt-4 min-h-[122px] sm:min-h-[116px]">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: slide.accent + "18", color: slide.accent }}>
                <Icon size={16} aria-hidden="true" />
              </span>
              {slide.label}
            </div>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-main sm:text-2xl">{slide.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted2">{slide.description}</p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1" aria-label="Diapositivas">
            {slides.map((item, index) => (
              <button key={item.label} type="button" aria-label={`Mostrar ${item.label} (${index + 1} de ${slides.length})`} aria-current={index === active ? "true" : undefined}
                onClick={() => setActive(index)} className="flex h-10 w-7 items-center sm:w-9 justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                <span aria-hidden="true" className={`block h-2 rounded-full ${index === active ? "w-7 bg-blue-600" : "w-2 bg-slate-400"}`} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="button" className={controlClass} aria-label="Diapositiva anterior" onClick={() => change(-1)}><ChevronLeft size={20} aria-hidden="true" /></button>
            <button type="button" className={controlClass} aria-label="Diapositiva siguiente" onClick={() => change(1)}><ChevronRight size={20} aria-hidden="true" /></button>
          </div>
        </div>
      </div>

      <Link href="/descargar" className="mt-4 flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-left text-slate-900 transition-colors hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:p-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm"><Smartphone size={22} aria-hidden="true" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold">EduAI Mobile ya está disponible</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">Descarga gratuita para Android · versión de prueba</span>
        </span>
        <ArrowRight size={19} className="shrink-0 text-blue-700" aria-hidden="true" />
      </Link>
    </section>
  )
}
