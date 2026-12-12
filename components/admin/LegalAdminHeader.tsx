import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"

const links = [
  ["self", "/consentimiento?return=admin", "Mis condiciones"],
  ["family", "/admin/autorizaciones-familiares", "Autorizaciones"],
  ["privacy", "/admin/actas-privacidad", "Actas de privacidad"],
  ["acts", "/admin/actas-familiares", "Actas familiares"],
  ["exports", "/admin/registros", "Exportar registros"],
] as const
export default function LegalAdminHeader({current,title,description}:{current:typeof links[number][0];title:string;description:string}) {
  return <header className="rounded-xl border border-slate-200 bg-white">
    <div className="flex items-start gap-3 px-4 py-3">
      <Link href="/admin" prefetch={false} aria-label="Volver a Administración" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-700 hover:bg-violet-50"><ArrowLeft size={17}/></Link>
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-violet-700 text-white"><ShieldCheck size={18}/></div>
      <div className="min-w-0"><p className="text-xs text-slate-600">EduAI · Innova Space Education</p><h1 className="text-lg font-semibold text-slate-900">{title}</h1><p className="mt-1 text-sm text-slate-600">{description}</p></div>
    </div>
    <nav aria-label="Privacidad y autorizaciones" className="flex flex-wrap gap-x-1 border-t border-slate-100 px-3">
      {links.map(([id,href,label])=><Link key={id} href={href} prefetch={false} aria-current={id===current?"page":undefined} className={"border-b-2 px-3 py-2.5 text-sm "+(id===current?"border-violet-700 font-semibold text-violet-700":"border-transparent text-slate-600 hover:text-violet-700")}>{label}</Link>)}
    </nav>
  </header>
}
