"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import Link from "next/link"
import ClawStudyConsole from "@/components/dashboard/ClawStudyConsole"
import {
  BookOpen,
  Bot,
  FolderKanban,
  LibraryBig,
  Info,
  LogOut,
  MessageCircle,
  MessageSquareWarning,
  Music2,
  QrCode,
  ShieldCheck,
  Smartphone,
  UserCircle2,
  Users,
  Zap,
} from "lucide-react"

const NAV_LINKS = [
  { href: "/agentes", icon: Bot, label: "Agentes", color: "#2563eb" },
  { href: "/sessions", icon: BookOpen, label: "Sesiones", color: "#7c3aed" },
  { href: "/chat", icon: MessageCircle, label: "Chat", color: "#059669" },
  { href: "/music", icon: Music2, label: "Música", color: "#10b981" },
  { href: "/collab", icon: Users, label: "Colaborar", color: "#0d9488" },
  { href: "/workspace", icon: FolderKanban, label: "Workspace", color: "#4338ca" },
  { href: "/qr-studio", icon: QrCode, label: "QR Studio", color: "#0891b2" },
  { href: "/profile", icon: UserCircle2, label: "Perfil", color: "#64748b" },
  { href: "/acerca", icon: Info, label: "Acerca de EduAI", color: "#2563eb" },
]

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [expanded, setExpanded] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/login")
        return
      }

      setUser(user)

      const { data: adminData } = await supabase
        .from("admin_emails")
        .select("email")
        .eq("email", user.email)
        .maybeSingle()
      setIsAdmin(Boolean(adminData))

    }

    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router])

  const displayName = user?.user_metadata?.name || user?.email?.split("@")[0] || "Usuario"

  return (
    <div className="flex h-[calc(100dvh-var(--legacy-consent-banner-height,0px))] min-h-0 overflow-hidden bg-app [--sidebar-closed:56px] [--sidebar-open:184px] lg:[--sidebar-closed:68px] lg:[--sidebar-open:220px] min-[2048px]:[--sidebar-closed:84px] min-[2048px]:[--sidebar-open:280px]">
      <style data-eduai-dashboard-refresh>{`

/* Claw robot welcome. Scoped to the dashboard; chat and dark-theme tokens remain intact. */
div:has(> style[data-eduai-dashboard-refresh]) {
  --claw-lavender: rgba(139,92,246,.055);
  --claw-blue: rgba(96,165,250,.07);
  --claw-mint: rgba(45,212,191,.07);
}
div:has(> style[data-eduai-dashboard-refresh]) .eduai-dashboard-topbar a {
  border-radius:999px; flex-shrink:0;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh {
  min-height:0; gap:10px; background:transparent; border:0; box-shadow:none; overflow:hidden;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header {
  position:relative; isolation:isolate; align-items:center; border:1px solid var(--border-soft);
  border-radius:20px; overflow:hidden; background:var(--bg-card);
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header > div:first-child {
  z-index:1; position:relative; min-width:0;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header > span {
  z-index:1; position:relative; flex-shrink:0; white-space:nowrap;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-hero-robot,
div:has(> style[data-eduai-dashboard-refresh]) .claw-welcome-art {display:none;pointer-events:none;}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-transcript {
  background:var(--bg-card); border:1px solid var(--border-soft); border-radius:20px 20px 0 0; overflow-x:hidden;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-transcript[data-claw-empty="true"] {
  flex:1 1 0%; min-height:0; container-type:size;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-transcript[data-claw-empty="true"] > div {
  display:flex; flex-direction:column; height:100%; min-height:0; margin-block:0;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start {
  background:transparent; border:0; box-shadow:none; flex:1 1 0%; min-width:0; min-height:min-content;
  display:flex; flex-direction:column; padding:8px;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start > section,
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start > div:not(.claw-welcome-art) {flex:0 0 auto;}
div:has(> style[data-eduai-dashboard-refresh]) .claw-sparkle {
  display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:50%;
  color:#7c3aed;background:var(--claw-lavender);
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action {
  min-height:78px; min-width:0; border-radius:18px; box-shadow:0 3px 9px #64748b0a;
  padding:10px; background-color:var(--bg-card);
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action:hover,
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-shortcut:hover {
  border-color:#93b5e9!important; box-shadow:0 3px 12px #64748b18;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-action-arrow {
  display:grid;place-items:center;margin-left:auto;flex:none;width:27px;height:27px;
  border-radius:50%;background:var(--bg-card);color:var(--text-secondary);
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-assistant {
  background:var(--bg-card-soft); overflow-wrap:anywhere;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-user {background:#2563b8;}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-send {
  background:#6255c7; box-shadow:0 2px 6px #5148ad20;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-send:hover:not(:disabled) {background:#5144ae;}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-send:disabled {opacity:.48;}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-footer {
  margin-top:-10px; border:1px solid var(--border-soft); border-top:0;
  border-radius:0 0 20px 20px; background:var(--bg-card);
  position:relative; z-index:2; flex-shrink:0;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-composer {
  background:var(--bg-card-soft); border-color:#b9cde9; box-shadow:0 3px 14px #64748b0c;
}
div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-composer:focus-within {
  border-color:#669ee2;box-shadow:0 0 0 2px #60a5fa22;
}
div:has(> style[data-eduai-dashboard-refresh]) :is(a,button):focus-visible {
  outline:2px solid #4f83d3;outline-offset:2px;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) {
  background:#f1f5fa;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) aside > div:first-child {
  background:#f5f8fc!important;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .eduai-dashboard-topbar {
  background:#f8fafc!important;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) aside nav a > div:first-child {
  box-shadow:0 2px 5px #64748b0a;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header {
  background:linear-gradient(108deg,#e2eafa 0%,#d5eafa 58%,#c3eff1 100%);
  border-color:#fff;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header[data-claw-welcome="true"]::before {
  content:"";position:absolute;inset:auto -10% -86% -10%;height:135%;border-radius:50%;
  background:#ffffff45;transform:rotate(-4deg);z-index:-1;pointer-events:none;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header h1 {
  color:#152947;letter-spacing:-.035em;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header p {color:#405675;}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-transcript[data-claw-empty="true"] {
  background:linear-gradient(120deg,#f4f5fc,#f5f9fd 65%,#f0f9fa);
  border-color:#fff;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start h2 {
  color:#152947;font-weight:800;letter-spacing:-.025em;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start h2 + p {color:#52627a;}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action {
  background:linear-gradient(135deg,#fff,color-mix(in srgb,var(--claw-action-accent) 7%,#f7f9fc));
  border-color:color-mix(in srgb,var(--claw-action-accent) 17%,#e2e8f0)!important;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action p:first-child {color:#152947;}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action p + p {color:#52627a;}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-footer {
  background:#f7faff;border-color:#fff;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-composer {
  background:#fff;border:1.5px solid #b9cde9;
}
html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-composer textarea::placeholder {color:#64748b;}
.dark div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action > div:first-child {
  color:#dbeafe!important;
}
@media(min-width:1024px) {
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header {
    min-height:clamp(84px,14vh,138px);padding:14px 24px;
  }
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header h1 {font-size:clamp(21px,2.1vw,34px);}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header p {font-size:clamp(12px,1vw,16px);}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header > div:first-child > div:first-child {
    width:50px;height:50px;border-radius:50%;background:#357ed8;
  }
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header[data-claw-welcome="true"] > div:first-child {max-width:65%;}
  html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-hero-robot {
    display:block;position:absolute;right:12%;bottom:0;width:clamp(150px,18vw,285px);height:100%;object-fit:contain;object-position:center bottom;
    mask-image:linear-gradient(to right,transparent,#000 8%,#000 88%,transparent);
  }
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-transcript[data-claw-empty="true"] > div,
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-composer {width:97%;max-width:none;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start {padding:6px 8px 0;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start h2 {font-size:clamp(20px,1.7vw,28px);}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start h2 + p {font-size:13px;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action {min-height:clamp(78px,11vh,110px);}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action > div:first-child {width:42px;height:42px;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action p:first-child {font-size:clamp(13px,1.1vw,18px);}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action p + p {font-size:clamp(11px,.9vw,14px);}
  html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-welcome-art {
    display:block;position:relative;isolation:isolate;flex:1 1 0%;min-height:0;width:100%;overflow:hidden;margin-top:8px;
  }
  html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-welcome-art::before {
    content:"";position:absolute;inset:auto -6% -30% -6%;height:70%;border-radius:50% 45% 0 0;
    background:linear-gradient(110deg,#e8e8fa,#e2f0fa,#e1f5f3);opacity:.65;z-index:-1;
  }
  html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-art-robot {
    position:absolute;inset:0;margin:auto;width:min(100%,620px);height:100%;max-height:230px;object-fit:contain;
    mask-image:radial-gradient(ellipse 65% 70% at center,#000 54%,transparent 96%);
  }
}
@media(min-width:1024px) and (max-width:1250px) {
  html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-hero-robot {display:none;}
}
@media(max-width:640px) {
  div:has(> style[data-eduai-dashboard-refresh]) .claw-action-arrow {display:none;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start {padding:4px;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-sparkle {width:30px;height:30px;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh {gap:7px;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-footer {margin-top:-7px;}
}
@media(min-width:1024px) and (max-height:760px) {
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-header {min-height:78px;padding:8px 18px;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-action {min-height:74px;padding:7px 9px;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-footer {padding:8px 14px;}
}
@container (max-height:260px) {
  html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-welcome-art {display:none;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-transcript[data-claw-empty="true"] > div {height:auto;min-height:100%;}
  div:has(> style[data-eduai-dashboard-refresh]) .claw-refresh-start {flex:0 0 auto;}
}
@media(min-width:1024px) and (max-height:570px) {
  html:not(.dark) div:has(> style[data-eduai-dashboard-refresh]) .claw-welcome-art {display:none;}
}
@media(prefers-reduced-motion:reduce) {
  div:has(> style[data-eduai-dashboard-refresh]) :is(aside,main,.claw-refresh-action) {transition:none;}
}
`}</style>
      <aside
        style={{ width: expanded ? "var(--sidebar-open)" : "var(--sidebar-closed)" }}
        className="fixed left-0 top-[var(--legacy-consent-banner-height,0px)] z-20 flex h-[calc(100dvh-var(--legacy-consent-banner-height,0px))] min-h-0 flex-col overflow-hidden transition-[width] duration-300"
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setExpanded(false) }}
        onFocusCapture={() => setExpanded(true)}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false) }}
        aria-label="Navegación EduAI"
      >
        <div
          className="absolute inset-0 border-r backdrop-blur-xl"
          style={{
            background: "var(--bg-sidebar)",
            borderColor: "var(--border-soft)",
            boxShadow: "var(--shadow-sm)",
          }}
        />

        <div className="relative flex h-full flex-col">
          <div className="flex h-12 flex-shrink-0 items-center gap-2 border-b px-2.5 lg:h-14 lg:gap-3 lg:px-4 min-[2048px]:h-16 min-[2048px]:px-5" style={{ borderColor: "var(--border-soft)" }}>
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/20 lg:h-9 lg:w-9 lg:rounded-2xl min-[2048px]:h-11 min-[2048px]:w-11">
              <Zap size={18} className="text-main min-[2048px]:h-5 min-[2048px]:w-5" />
            </div>
            {expanded && (
              <span className="animate-fade-in whitespace-nowrap text-sm font-bold text-main lg:text-base min-[2048px]:text-lg">
                Edu<span className="text-blue-600">AI</span>
              </span>
            )}
          </div>

          <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden px-1.5 py-2 lg:px-2 lg:py-3 min-[2048px]:gap-1 min-[2048px]:px-3 min-[2048px]:py-4">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  title={!expanded ? item.label : undefined}
                  className="group flex items-center gap-2 rounded-xl border border-transparent px-1.5 py-2 transition-all lg:gap-3 lg:rounded-2xl lg:px-2.5 lg:py-2.5 min-[2048px]:py-3"
                  onMouseEnter={(event) => (event.currentTarget.style.background = `${item.color}0d`)}
                  onMouseLeave={(event) => (event.currentTarget.style.background = "")}
                >
                  <div
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-all group-hover:scale-105 lg:h-9 lg:w-9 lg:rounded-xl min-[2048px]:h-11 min-[2048px]:w-11"
                    style={{ background: `${item.color}15`, border: `1px solid ${item.color}28` }}
                  >
                    <Icon size={17} style={{ color: item.color }} />
                  </div>
                  {expanded && (
                    <span className="whitespace-nowrap text-xs font-medium text-sub transition-colors group-hover:text-main lg:text-sm min-[2048px]:text-[15px]">
                      {item.label}
                    </span>
                  )}
                </Link>
              )
            })}

            {isAdmin && (
              <Link
                href="/admin"
                aria-label="Administración"
                title={!expanded ? "Administración" : undefined}
                className="group mt-1 flex items-center gap-2 rounded-xl border border-transparent px-1.5 py-2 transition-all lg:gap-3 lg:rounded-2xl lg:px-2.5 lg:py-2.5 min-[2048px]:py-3"
                onMouseEnter={(event) => (event.currentTarget.style.background = "rgba(124,58,237,0.07)")}
                onMouseLeave={(event) => (event.currentTarget.style.background = "")}
              >
                <div
                  className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-all group-hover:scale-105 lg:h-9 lg:w-9 lg:rounded-xl min-[2048px]:h-11 min-[2048px]:w-11"
                  style={{
                    background: "rgba(124,58,237,0.12)",
                    border: "1px solid rgba(124,58,237,0.25)",
                  }}
                >
                  <ShieldCheck size={17} style={{ color: "#7c3aed" }} />
                </div>
                {expanded && (
                  <span className="whitespace-nowrap text-xs font-medium text-purple-600 transition-colors group-hover:text-purple-700 lg:text-sm min-[2048px]:text-[15px]">
                    Administración
                  </span>
                )}
              </Link>
            )}
          </nav>

          <div className="flex-shrink-0 border-t px-1.5 py-2 lg:px-2 lg:py-3 min-[2048px]:px-3" style={{ borderColor: "var(--border-soft)" }}>
            <button
              onClick={async () => {
                await supabase.auth.signOut()
                router.push("/login")
              }}
              className="group flex w-full items-center gap-2 rounded-xl border border-transparent px-1.5 py-2 transition-all hover:border-red-100 hover:bg-red-50 lg:gap-3 lg:rounded-2xl lg:px-2.5 lg:py-2.5 min-[2048px]:py-3"
              aria-label="Cerrar sesión"
              title={!expanded ? "Salir" : undefined}
            >
              <div
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg lg:h-9 lg:w-9 lg:rounded-xl min-[2048px]:h-11 min-[2048px]:w-11"
                style={{ background: "var(--bg-card-soft)", border: "1px solid var(--border-soft)" }}
              >
                <LogOut size={16} className="text-muted2 transition-colors group-hover:text-red-500" />
              </div>
              {expanded && (
                <span className="whitespace-nowrap text-xs text-muted2 transition-colors group-hover:text-red-500 lg:text-sm min-[2048px]:text-[15px]">
                  Cerrar sesión
                </span>
              )}
            </button>
          </div>
        </div>
      </aside>

      <main
        style={{ marginLeft: expanded ? "var(--sidebar-open)" : "var(--sidebar-closed)" }}
        className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden transition-[margin] duration-300"
      >
        <div
          className="eduai-dashboard-topbar z-10 shrink-0 border-b backdrop-blur-xl"
          style={{ background: "var(--bg-header)", borderColor: "var(--border-soft)" }}
        >
          <div className="mx-auto flex h-12 w-full max-w-[1660px] items-center justify-between px-3 lg:h-14 lg:px-6 min-[2048px]:h-16 min-[2048px]:max-w-[1960px] min-[2048px]:px-10">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted2 lg:text-xs min-[2048px]:text-[13px]">EduAI</p>
              <p className="hidden text-xs text-sub lg:block min-[2048px]:text-sm">Claw es tu espacio principal de trabajo en EduAI</p>
            </div>
            <div className="flex min-w-0 items-center gap-2 overflow-x-auto lg:gap-2.5 min-[2048px]:gap-3">
              <Link
                href="/descargar"
                aria-label="App"
                data-eduai-header-action="app"
                className="group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-all hover:-translate-y-0.5 lg:rounded-xl lg:px-3 lg:text-xs min-[2048px]:px-4 min-[2048px]:py-2 min-[2048px]:text-sm"
                style={{
                  background: "rgba(37,99,235,0.10)",
                  borderColor: "rgba(37,99,235,0.24)",
                  color: "#1d4ed8",
                }}
                title="Descargar la app EduAI"
              >
                <Smartphone size={14} aria-hidden="true" className="transition-transform group-hover:scale-110" />
                <span>App</span>
              </Link>
              <Link
                href="/biblioteca"
                aria-label="Biblioteca"
                className="group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-all hover:-translate-y-0.5 lg:rounded-xl lg:px-3 lg:text-xs min-[2048px]:px-4 min-[2048px]:py-2 min-[2048px]:text-sm"
                style={{
                  background: "rgba(124,58,237,0.08)",
                  borderColor: "rgba(124,58,237,0.18)",
                  color: "#6d28d9",
                }}
              >
                <LibraryBig size={14} className="transition-transform group-hover:scale-110" />
                <span className="hidden lg:inline">Biblioteca</span>
              </Link>
              <Link
                href="/music"
                aria-label="Música"
                data-eduai-header-action="music"
                className="group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-all hover:-translate-y-0.5 lg:rounded-xl lg:px-3 lg:text-xs min-[2048px]:px-4 min-[2048px]:py-2 min-[2048px]:text-sm"
                style={{
                  background: "rgba(16,185,129,0.08)",
                  borderColor: "rgba(16,185,129,0.20)",
                  color: "#047857",
                }}
                title="Abrir EduAI Music"
              >
                <Music2 size={14} className="transition-transform group-hover:scale-110" />
                <span className="hidden lg:inline">Música</span>
              </Link>
              <Link
                href="/soporte"
                aria-label="Reportar una falla"
                data-eduai-header-action="report"
                className="group flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-all hover:-translate-y-0.5 lg:rounded-xl lg:px-3 lg:text-xs min-[2048px]:px-4 min-[2048px]:py-2 min-[2048px]:text-sm"
                style={{
                  background: "rgba(37,99,235,0.07)",
                  borderColor: "rgba(37,99,235,0.18)",
                  color: "#2563eb",
                }}
                title="Reportar una falla"
              >
                <MessageSquareWarning size={14} className="transition-transform group-hover:scale-110" />
                <span className="hidden xl:inline">Reportar una falla</span>
                <span className="hidden lg:inline xl:hidden">Reporte</span>
              </Link>
              <span className="hidden text-sm text-sub lg:inline min-[2048px]:text-[15px]">{displayName}</span>
            </div>
          </div>
        </div>

        <div className="mx-auto flex min-h-0 w-full max-w-[1660px] flex-1 gap-3 overflow-hidden px-2 py-2 lg:gap-5 lg:px-5 lg:py-4 min-[2048px]:max-w-[1960px] min-[2048px]:gap-8 min-[2048px]:px-10 min-[2048px]:py-6">
          <div className="h-full min-h-0 min-w-0 flex-1">
            <ClawStudyConsole displayName={displayName} isAdmin={isAdmin} />
          </div>


        </div>
      </main>
    </div>
  )
}
