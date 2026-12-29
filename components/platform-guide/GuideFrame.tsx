import Link from "next/link"
import { ArrowLeft, ArrowRight, Smartphone } from "lucide-react"
import LegalFooter from "@/components/legal/LegalFooter"

export default function GuideFrame({children}:{children:React.ReactNode}) {
 return <main className="min-h-screen bg-app text-main" data-platform-guide="true">
   <header className="border-b border-medium bg-card-theme">
     <nav aria-label="Navegación de la guía" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
       <Link href="/acerca" className="inline-flex min-w-0 items-center gap-2.5 text-base font-bold tracking-tight text-main">
         {/* Logo original de la plataforma. */}
         {/* eslint-disable-next-line @next/next/no-img-element */}
         <img src="/eduai-logo.svg" alt="" width={38} height={38} className="shrink-0"/>
         <span>EduAI Platform <span className="block text-xs font-medium text-muted2 sm:inline sm:ml-2">· Guía de usuario</span></span>
       </Link>
       <div className="flex flex-wrap items-center gap-2">
         <Link href="/descargar" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-medium px-3 text-sm font-semibold text-main hover:bg-card-soft-theme">
           <Smartphone size={16} aria-hidden="true"/> App Android
         </Link>
         <Link href="/login" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">Entrar <ArrowRight size={15} aria-hidden="true"/></Link>
       </div>
     </nav>
   </header>
   <div className="mx-auto max-w-7xl px-4 pb-8 pt-5 sm:px-8 sm:pt-8">
      {children}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-medium bg-card-theme p-4 text-sm">
        <Link href="/acerca" className="inline-flex items-center gap-1.5 font-semibold text-main hover:underline"><ArrowLeft size={15} aria-hidden="true"/> Toda la guía</Link>
        <Link href="/login" className="font-semibold text-blue-600 hover:underline dark:text-blue-300">Iniciar sesión en EduAI</Link>
      </div>
      <LegalFooter className="mt-3"/>
   </div>
 </main>
}
