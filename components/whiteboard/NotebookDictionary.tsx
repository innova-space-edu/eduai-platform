import React, { useRef, useState } from "react"
import { BookOpen, Search, X, ExternalLink } from "lucide-react"
import { biologyPoints } from "./biology-hotspots"
import { findConcepts, type Concept } from "./notebook-glossary"
import type { MathModel } from "./smart-math"

export function NotebookDictionary({ model }: { model?: MathModel }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [context, setContext] = useState<{ kind: string; points: Concept[] } | null>(null)
  const [query, setQuery] = useState("")
  const [picked, setPicked] = useState("")
  const results = React.useMemo(
    () => (context ? findConcepts(context.kind, query, context.points) : []),
    [context, query],
  )
  const current = results.find((t) => t.title === picked) ?? results[0]
  const external = useRef<HTMLAnchorElement>(null)
  const open = () => {
    const kind = model?.type ?? ""
    const points = model
      ? biologyPoints(model)
          .filter((p) => !p.id.startsWith("division-"))
          .map((p) => ({ ...p, models: [kind] }))
      : []
    const selection = window.getSelection()?.toString().trim() || ""
    setQuery(selection.length < 48 && findConcepts(kind, selection, points).length ? selection : "")
    setPicked("")
    setContext({ kind, points })
    dialog.current?.showModal()
    if (!window.matchMedia("(pointer: coarse)").matches) input.current?.focus()
  }
  return (
    <>
      <button
        type="button"
        title="Diccionario EduAI"
        aria-label="Diccionario EduAI"
        aria-haspopup="dialog"
        onClick={open}
        className="inline-flex h-9 gap-1.5 px-2 shrink-0 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
      >
        <BookOpen size={18} /><span className="hidden sm:inline text-xs font-semibold">Diccionario EduAI</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Diccionario EduAI"
        onClose={() => setContext(null)}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === "Escape") {
            e.preventDefault()
            dialog.current?.close()
          }
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
        className="fixed inset-auto right-2 top-12 m-0 w-[min(23rem,calc(100vw-1rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/10"
      >
        <div className="flex max-h-[calc(100dvh-4rem)] flex-col gap-3 overflow-y-auto p-4 text-sm">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-indigo-600" />
            <strong className="flex-1">Diccionario EduAI</strong>
            <button
              type="button"
              aria-label="Cerrar diccionario"
              className="rounded-lg p-2 hover:bg-slate-100"
              onClick={() => dialog.current?.close()}
            >
              <X size={17} />
            </button>
          </div>
          <label className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-300 px-3 focus-within:border-indigo-500">
            <Search size={16} />
            <input
              type="search"
              ref={input}
              aria-label="Buscar término"
              placeholder="Buscar término"
              className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none"
              enterKeyHint="search"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && !current && query.trim()) {
                  e.preventDefault()
                  external.current?.click()
                }
              }}
              maxLength={80}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPicked("")
              }}
            />
          </label>
          <div aria-live="polite" className="rounded-xl bg-indigo-50 p-3 leading-relaxed">
            {current ? (
              <>
                <strong className="text-base text-indigo-900">{current.title}</strong>
                <p>{current.description}</p>
                {current.detail && (
                  <p className="mt-2 text-xs leading-relaxed text-indigo-800">{current.detail}</p>
                )}
              </>
            ) : (
              <div className="grid gap-1">
                <p>No encontramos ese término en el diccionario EduAI.</p>
                <a
                  ref={external}
                  href={"https://es.wiktionary.org/w/index.php?" + new URLSearchParams({ search: query.trim() })}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  className="inline-flex min-w-0 shrink-0 items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:underline"
                  title="Abrir la búsqueda en otra pestaña"
                >
                  <ExternalLink size={14} className="shrink-0" />
                  <span className="truncate">Buscar «{query.trim()}» en Wikcionario</span>
                </a>
              </div>
            )}
          </div>
          {context && results.length > 0 && (
            <div key={query} className="max-h-[32dvh] min-h-24 overflow-y-auto overscroll-contain">
              {([true, false] as const).map((local) => {
                const list = results.filter((t) => t.models.includes(context.kind) === local)
                return list.length ? (
                  <div key={String(local)}>
                    <p className="sticky top-0 bg-white py-2 text-xs font-semibold text-slate-500">
                      {local ? "En este modelo" : "Diccionario general"}
                    </p>
                    {list.map((t) => (
                      <button
                        key={t.title}
                        type="button"
                        aria-pressed={current === t}
                        onClick={() => setPicked(t.title)}
                        className="block w-full rounded-lg px-3 py-2 text-left hover:bg-slate-50 aria-pressed:bg-indigo-50 aria-pressed:font-semibold aria-pressed:text-indigo-800"
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                ) : null
              })}
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
