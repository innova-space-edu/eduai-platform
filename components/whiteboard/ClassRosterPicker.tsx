"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, Plus, Users, X } from "lucide-react"
import { parseManualClassRoster, parseRosterScope, readClassRoster, type ClassRosterStudent } from "./class-roster"

type Props = {
  course: string
  schoolYear: string
  roster: ClassRosterStudent[]
  onRosterChange: (roster: ClassRosterStudent[]) => void
  onRegister: (student: ClassRosterStudent | null) => void
  disabled?: boolean
}

const pill = "edu-class-pill"
const field = "min-w-0 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm focus:border-blue-500 focus:outline-none"

export function ClassRosterPicker({ course, schoolYear, roster, onRosterChange, onRegister, disabled = false }: Props) {
  const [open, setOpen] = useState(false)
  const [manual, setManual] = useState(false)
  const [selected, setSelected] = useState("")
  const [names, setNames] = useState("")
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(false)
  const request = useRef<AbortController | null>(null)
  const selectedStudent = roster.find(student => student.id === selected)
  const scope = parseRosterScope(course, schoolYear)

  useEffect(() => {
    request.current?.abort()
    setOpen(false)
    setManual(false)
    setSelected("")
    setNames("")
    setStatus("")
    setLoading(false)
    return () => request.current?.abort()
  }, [course, schoolYear])

  function close() {
    request.current?.abort()
    request.current = null
    setOpen(false)
    setManual(false)
    setSelected("")
    setNames("")
    setStatus("")
    setLoading(false)
  }

  async function loadRoster() {
    if (!scope || loading || disabled) return
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setLoading(true)
    setStatus("")
    try {
      const query = new URLSearchParams(scope)
      const response = await fetch("/api/whiteboard/class-roster?" + query, { cache: "no-store", signal: controller.signal })
      if (controller.signal.aborted) return
      if (response.status === 401 || response.status === 403) {
        setStatus("El listado institucional requiere permiso administrativo. Puedes crear una lista privada del curso.")
        return
      }
      if (response.status === 409) {
        setStatus("El listado institucional no identifica un curso único. Revisa el curso o usa una lista privada.")
        return
      }
      const data = await response.json().catch(() => ({}))
      if (controller.signal.aborted) return
      if (!response.ok) throw new Error("No fue posible consultar el listado autorizado.")
      const students = readClassRoster(data.students)
      if (!students.length) {
        setStatus("No hay estudiantes activos para ese curso y año exactos. Puedes usar una lista privada.")
        return
      }
      onRosterChange(students)
      setSelected("")
      setManual(false)
      setNames("")
      setStatus("Listado vinculado al cuaderno: " + students.length + " estudiantes.")
    } catch (error) {
      if (!controller.signal.aborted) setStatus(error instanceof Error ? error.message : "No fue posible cargar el listado.")
    } finally {
      if (request.current === controller) {
        request.current = null
        setLoading(false)
      }
    }
  }

  function saveManualRoster() {
    try {
      const students = parseManualClassRoster(names, roster, () => "manual-" + (typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("")))
      if (!students.length) {
        setStatus("Escribe al menos un nombre. La lista actual no cambió.")
        return
      }
      onRosterChange(students)
      setSelected("")
      setManual(false)
      setNames("")
      setStatus("Lista privada guardada en el cuaderno: " + students.length + " estudiantes.")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "No se pudo guardar la lista.")
    }
  }

  return <div className="mt-2 space-y-2">
    <button type="button" className={pill + " w-full"} disabled={disabled} onClick={() => { onRegister(null); close() }} aria-label="Registrar participación"><Plus size={15}/> Registrar sin nombre</button>
    <button type="button" className={pill + " w-full"} disabled={disabled} aria-expanded={open} onClick={() => open ? close() : setOpen(true)}><Users size={15}/> Seleccionar estudiante <ChevronDown size={15}/></button>
    {open && <section aria-label="Control privado del listado del curso" className="space-y-2 rounded-xl border border-blue-100 bg-blue-50/40 p-2">
      <div className="flex items-center justify-between gap-2"><strong className="text-xs text-blue-950">Listado del curso</strong><button type="button" className="rounded p-1" aria-label="Ocultar nombres" onClick={close}><X size={15}/></button></div>
      <p className="text-xs text-slate-600">{course || "Curso sin indicar"} · {schoolYear || "Año sin indicar"}. Oculta este control al proyectar la clase.</p>
      <button type="button" className={pill + " w-full"} disabled={!scope || loading || disabled} onClick={() => void loadRoster()}>{loading ? "Consultando…" : "Vincular listado autorizado"}</button>
      <button type="button" className={pill + " w-full"} disabled={!scope || disabled || loading} onClick={() => { setManual(value => !value); setNames(roster.map(student => student.name).join("\n")); setStatus("") }}>{manual ? "Cancelar edición" : "Usar lista privada"}</button>
      {manual && <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700">Nombres (uno por línea, sin RUT ni otros datos)<textarea rows={5} className={field + " mt-1"} value={names} onChange={e => setNames(e.target.value.slice(0, 32200))}/></label>
        <button type="button" className={pill + " w-full"} disabled={!names.trim() || disabled} onClick={saveManualRoster}>Guardar lista privada</button>
      </div>}
      {roster.length > 0 && !manual && <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-700">Estudiante<select aria-label="Estudiante del curso" className={field + " mt-1"} value={selectedStudent?.id || ""} onChange={e => setSelected(e.target.value)}><option value="">Seleccionar ({roster.length})</option>{roster.map(student => <option key={student.id} value={student.id}>{student.name}</option>)}</select></label>
        <button type="button" className={pill + " w-full"} disabled={!selectedStudent || disabled} onClick={() => { if (selectedStudent) { onRegister(selectedStudent); close() } }}><Plus size={15}/> Registrar intervención</button>
      </div>}
      {status && <p className="text-xs text-slate-700" role="status">{status}</p>}
    </section>}
  </div>
}
