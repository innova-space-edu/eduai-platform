"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, ImageIcon, Info, MessageCircle, Smartphone } from "lucide-react"

const slides = [
  {
    label: "Claw y asistentes",
    title: "Aprende a tu propio ritmo",
    description: "Conversa con Claw, resuelve dudas, explora conceptos y recibe ayuda de los agentes especializados.",
    accent: "#2563eb",
    background: "linear-gradient(135deg, #eff6ff 0%, #e0e7ff 55%, #ede9fe 100%)",
    icon: MessageCircle,
    screenshot: { src: "/login/welcome-claw.png", width: 1707, height: 903, alt: "Captura real de Claw: copilotaje educativo, planificación, creación, evaluación y revisión." },
  },
  {
    label: "Planificación y cuadernos",
    title: "Transforma tus clases",
    description: "Planifica actividades, trabaja con cuadernos interactivos, diseña evaluaciones y organiza tus recursos educativos.",
    accent: "#0d9488",
    background: "linear-gradient(135deg, #ecfdf5 0%, #ccfbf1 55%, #e0f2fe 100%)",
    icon: BookOpen,
    screenshot: { src: "/login/welcome-agents.png", width: 1630, height: 978, alt: "Captura real del catálogo: Planificador, Investigador, Redactor, Matemático, Pizarra interactiva y Cuaderno creativo." },
  },
  {
    label: "Creatividad digital",
    title: "Dale vida a tus ideas",
    description: "Crea imágenes, materiales visuales, recursos multimedia y proyectos con las herramientas de EduAI.",
    accent: "#7c3aed",
    background: "linear-gradient(135deg, #faf5ff 0%, #ede9fe 55%, #fce7f3 100%)",
    icon: ImageIcon,
    screenshot: { src: "/login/welcome-creative.png", width: 1612, height: 996, alt: "Captura real de los agentes creativos: Creator Hub, Editor Multimedia, Audio Lab, Image Studio y más. Video Studio figura no disponible." },
  },
  {
    label: "EduAI Mobile",
    title: "Lleva EduAI contigo",
    description: "Accede a tus agentes y herramientas con tu misma cuenta. Ya puedes descargar la versión de prueba para Android.",
    accent: "#1d4ed8",
    background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 55%, #e0e7ff 100%)",
    icon: Smartphone,
    screenshot: null,
  },
] as const

// The Android slide is a decorative device illustration; the other slides show real product captures.
function MobileArtwork() {
  return (
    <svg viewBox="0 0 440 224" className="block h-full w-full" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="welcome-mobile-glow">
          <stop stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="219" cy="108" rx="180" ry="108" fill="url(#welcome-mobile-glow)" />
      <circle cx="220" cy="113" r="91" fill="none" stroke="#1d4ed8" strokeOpacity=".12" strokeWidth="1.5" strokeDasharray="4 6" />
      <circle cx="220" cy="113" r="105" fill="none" stroke="#1d4ed8" strokeOpacity=".08" />
      <rect x="171" y="16" width="106" height="197" rx="22" fill="#1d4ed8" opacity=".2" />
      <rect x="161" y="8" width="106" height="197" rx="22" fill="#1e293b" />
      <rect x="167" y="15" width="94" height="183" rx="17" fill="#fff" />
      <rect x="198" y="21" width="32" height="4" rx="2" fill="#cbd5e1" />
      <image href="/eduai-logo.svg" x="179" y="59" width="70" height="70" />
      <text x="214" y="146" textAnchor="middle" fill="#0f172a" fontWeight="700" fontSize="15">EduAI</text>
      <rect x="194" y="185" width="40" height="4" rx="2" fill="#cbd5e1" />
      <g transform="translate(102 77)">
        <rect width="49" height="49" rx="15" fill="#fff" />
        <path d="M11 21h27v13H11zM12 19a12.5 12.5 0 0 1 25 0z" fill="#34a853" />
        <path d="M15 8l4 6M34 8l-4 6M7 23v10M42 23v10" stroke="#34a853" strokeLinecap="round" strokeWidth="3" />
        <circle cx="19" cy="17" r="1.5" fill="white" /><circle cx="30" cy="17" r="1.5" fill="white" />
      </g>
      <g transform="translate(283 99)">
        <rect width="61" height="61" rx="18" fill="#1d4ed8" />
        <path d="M30.5 13v22m-9-9 9 9 9-9M16 41v6h29v-6" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  )
}

export default function LoginWelcomeCarousel({ onEnter }: { onEnter: () => void }) {
  const [active, setActive] = useState(0)
  const slide = slides[active]
  const Icon = slide.icon
  const change = (offset: number) => setActive(index => (index + offset + slides.length) % slides.length)
  const controlClass = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"

  return (
    <section aria-labelledby="welcome-heading" className="min-w-0 rounded-[28px] border border-medium bg-card-theme p-4 shadow-sm sm:p-6 lg:p-9">
      <span className="badge badge-blue gap-1.5">Tu espacio educativo con IA</span>
      <h1 id="welcome-heading" className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-main sm:text-4xl">
        Bienvenido a <span className="gradient-text-blue">EduAI Platform</span>
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted2 sm:text-base">
        Un solo lugar para aprender, enseñar y crear.
      </p>

      <button id="mobile-enter-login" type="button" onClick={onEnter} aria-controls="iniciar-sesion" aria-expanded={false}
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:from-blue-800 hover:to-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden">
        Ingresar <ArrowRight size={18} aria-hidden="true" />
      </button>

      <div role="region" aria-roledescription="carrusel" aria-label="Descubre EduAI" className="mt-4 lg:mt-5">
        <div aria-live="polite" aria-atomic="true">
          <div className="h-32 overflow-hidden rounded-2xl sm:h-48 lg:h-60" style={{ background: slide.background }}>
            {slide.screenshot ? (
              <figure className="relative flex h-full w-full items-center justify-center p-2 sm:p-3">
                <Image
                  key={slide.screenshot.src}
                  src={slide.screenshot.src}
                  alt={slide.screenshot.alt}
                  width={slide.screenshot.width}
                  height={slide.screenshot.height}
                  sizes="(min-width: 1024px) 480px, 90vw"
                  loading={active === 0 ? "eager" : "lazy"}
                  className="max-h-full w-auto max-w-full rounded-lg border border-white bg-white object-contain shadow-md"
                />
              </figure>
            ) : <MobileArtwork />}
          </div>
          <div className="mt-3 min-h-[112px] sm:min-h-[116px] lg:mt-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: slide.accent + "18", color: slide.accent }}>
                <Icon size={16} aria-hidden="true" />
              </span>
              {slide.label}
              {slide.screenshot && <span className="ml-auto rounded-full border border-medium px-2 py-1 text-[10px] font-medium text-muted2">Vista real</span>}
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
      <Link href="/acerca" className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-medium px-3 py-2 text-center text-sm font-semibold text-main transition-colors hover:border-blue-400 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
        <Info size={17} aria-hidden="true" /> Acerca de EduAI Platform <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </section>
  )
}
