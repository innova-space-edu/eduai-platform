"use client"

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react"

export type TeachingTool = "off" | "pan" | "laser" | "spotlight" | "curtain"
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))
type Point = { x: number; y: number }
export const teachingTools: readonly [TeachingTool, string][] = [
  ["off", "Herramientas de clase"], ["pan", "Desplazar lienzo"], ["laser", "Puntero láser"],
  ["spotlight", "Foco de atención"], ["curtain", "Cortina interactiva"],
]

// Presentation gestures operate on the viewport, never on notebook items or strokes.
export function TeachingOverlay({ tool, scrollRef, onClose }: {
  tool: Exclude<TeachingTool, "off">
  scrollRef: RefObject<HTMLDivElement | null>
  onClose: () => void
}) {
  const [position, setPosition] = useState<Point>({ x: 50, y: 50 })
  const [radius, setRadius] = useState(100)
  const [trail, setTrail] = useState<Point[]>([])
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null)
  const expiry = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (expiry.current) clearTimeout(expiry.current) }, [])
  function update(event: PointerEvent<HTMLDivElement>, start = false) {
    const rect = event.currentTarget.getBoundingClientRect()
    const next = { x: clamp((event.clientX - rect.left) / Math.max(1, rect.width) * 100, 0, 100),
      y: clamp((event.clientY - rect.top) / Math.max(1, rect.height) * 100, 0, 100) }
    if (tool === "pan") {
      const prev = pointer.current
      if (!prev || prev.id !== event.pointerId || start) return
      scrollRef.current?.scrollBy({ left: prev.x - event.clientX, top: prev.y - event.clientY })
      pointer.current = { id: prev.id, x: event.clientX, y: event.clientY }
    } else if (tool === "laser") {
      setTrail(points => [...(start ? [] : points.slice(-31)), next])
      if (expiry.current) clearTimeout(expiry.current)
      expiry.current = setTimeout(() => setTrail([]), 900)
    } else {
      setPosition(next)
    }
  }
  const label = teachingTools.find(([id]) => id === tool)?.[1] || "Presentación"
  const last = trail.at(-1)
  return <div className="pointer-events-none absolute inset-0 z-20" data-teaching-overlay={tool}>
    <div
      aria-label={label + ". Usa Escape para cerrar; flechas para ajustar el foco, la cortina o el desplazamiento."}
      tabIndex={0}
      className={`pointer-events-auto absolute inset-0 touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${tool === "pan" ? "cursor-grab active:cursor-grabbing" : "cursor-crosshair"}`}
      onPointerDown={event => {
        if (pointer.current || event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
        update(event, true)
      }}
      onPointerMove={event => {
        if (pointer.current && pointer.current.id !== event.pointerId) return
        if (pointer.current || ((tool === "laser" || tool === "spotlight") && event.pointerType === "mouse")) update(event)
      }}
      onPointerUp={event => { if (pointer.current?.id === event.pointerId) pointer.current = null }}
      onPointerCancel={event => { if (pointer.current?.id === event.pointerId) pointer.current = null; if (tool === "laser") setTrail([]) }}
      onLostPointerCapture={event => { if (pointer.current?.id === event.pointerId) pointer.current = null }}
      onKeyDown={event => {
        if (event.key === "Escape") { event.preventDefault(); onClose(); return }
        const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
        const delta = arrows[event.key]
        if (!delta || tool === "laser") return
        event.preventDefault()
        if (tool === "pan") scrollRef.current?.scrollBy({ left: delta[0] * 80, top: delta[1] * 80 })
        else setPosition(p => ({ x: clamp(p.x + delta[0] * 4, 0, 100), y: clamp(p.y + delta[1] * 4, 0, 100) }))
      }}
      style={tool === "spotlight" ? { background: `radial-gradient(circle ${radius}px at ${position.x}% ${position.y}%, transparent 0%, transparent 92%, rgba(15,23,42,.80) 100%)` } : undefined}
    >
      {tool === "curtain" && <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t-4 border-blue-400 bg-slate-800" style={{ top: position.y + "%" }}><span className="absolute left-1/2 top-1 -translate-x-1/2 rounded-full bg-white px-4 py-1 text-xs font-semibold text-slate-700">Arrastra para revelar</span></div>}
      {tool === "laser" && <svg className="pointer-events-none absolute h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={trail.map(p => p.x + "," + p.y).join(" ")} fill="none" stroke="#ef4444" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" opacity=".72"/>
      </svg>}
      {tool === "laser" && last && <div className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500 ring-4 ring-red-200/70" style={{ left: last.x + "%", top: last.y + "%" }}/>}
    </div>
    <div className="pointer-events-auto absolute left-2 top-2 flex max-w-[calc(100%-1rem)] flex-wrap items-center gap-2 rounded-xl border bg-white px-2 py-1 text-xs shadow-md">
      <span className="font-semibold text-slate-700">{label}</span>
      {tool === "spotlight" && <label className="flex items-center gap-2">Radio <input aria-label="Radio del foco" type="range" min={45} max={240} value={radius} onChange={e => setRadius(Number(e.target.value))} className="w-20"/></label>}
      {tool === "curtain" && <label className="flex items-center gap-2">Revelar <input aria-label="Porcentaje revelado" type="range" min={0} max={100} value={position.y} onChange={e => setPosition(p => ({ ...p, y: Number(e.target.value) }))} className="w-20"/></label>}
      <button type="button" onClick={onClose} className="rounded-lg border px-2 py-1 font-semibold text-blue-700">Cerrar herramienta</button>
    </div>
  </div>
}

// Wall-clock deadline avoids drift when the browser throttles background tabs.
export function ClassroomTimer({ onClose }: { onClose: () => void }) {
  const [minutes, setMinutes] = useState(5)
  const [remaining, setRemaining] = useState(300)
  const [deadline, setDeadline] = useState<number | null>(null)
  useEffect(() => {
    if (deadline === null) return
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setRemaining(next)
      if (!next) setDeadline(null)
    }
    tick()
    const timer = window.setInterval(tick, 200)
    return () => window.clearInterval(timer)
  }, [deadline])
  const reset = (value = minutes) => { setDeadline(null); setRemaining(value * 60) }
  const pause = () => { if (deadline !== null) setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))); setDeadline(null) }
  return <section aria-label="Temporizador de clase" className="absolute bottom-3 right-3 z-30 w-52 rounded-2xl border bg-white p-3 text-slate-800 shadow-lg">
    <div className="flex items-center justify-between text-xs font-semibold"><span>Temporizador</span><button type="button" aria-label="Cerrar temporizador" onClick={onClose} className="rounded border px-2 py-1">×</button></div>
    <output aria-live={remaining === 0 ? "polite" : "off"} className={`block py-2 text-center text-3xl font-bold tabular-nums ${remaining === 0 ? "text-rose-700" : "text-slate-900"}`}>{String(Math.floor(remaining / 60)).padStart(2, "0")}:{String(remaining % 60).padStart(2, "0")}{remaining === 0 && <span className="block text-xs">Tiempo terminado</span>}</output>
    <div className="flex gap-1">
      <label className="flex flex-1 items-center gap-1 text-xs">Min <input aria-label="Minutos del temporizador" className="w-14 rounded border p-1" type="number" min={1} max={120} disabled={deadline !== null} value={minutes} onChange={e => { const n = clamp(Math.trunc(Number(e.target.value) || 1), 1, 120); setMinutes(n); reset(n) }}/></label>
      <button type="button" onClick={() => deadline === null ? setDeadline(Date.now() + (remaining || minutes * 60) * 1000) : pause()} className="rounded-lg bg-blue-600 px-2 py-1 text-xs font-bold text-white">{deadline === null ? "Iniciar" : "Pausar"}</button>
      <button type="button" onClick={() => reset()} className="rounded-lg border px-2 py-1 text-xs">Reiniciar</button>
    </div>
  </section>
}
