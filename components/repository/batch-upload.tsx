"use client"

import { formatBytes, MAX_REPOSITORY_FILE_SIZE } from "@/lib/repository/catalog"

export type BatchFile = {
  id: string
  file: File
  title: string
  error?: string
  storagePath?: string
}

export function appendBatchFiles(current: BatchFile[], incoming: File[]): BatchFile[] {
  return [...current, ...incoming.map((file) => ({
    id: crypto.randomUUID(),
    file,
    title: (file.name.replace(/\.[^.]+$/, "") || file.name).slice(0, 240),
  }))]
}

export function validateBatchFiles(rows: BatchFile[]): string {
  if (!rows.length) return "Selecciona al menos un archivo."
  for (const row of rows) {
    if (!row.title.trim() || row.title.trim().length > 240) return "Completa un título de hasta 240 caracteres para cada archivo."
    if (row.file.size <= 0 || row.file.size > MAX_REPOSITORY_FILE_SIZE) return row.file.name + ": el tamaño debe estar entre 1 byte y 100 MB."
  }
  return ""
}

export default function BatchUpload({ rows, onChange, disabled }: {
  rows: BatchFile[]
  onChange: (next: BatchFile[] | ((current: BatchFile[]) => BatchFile[])) => void
  disabled: boolean
}) {
  const add = (files: File[]) => onChange((current) => appendBatchFiles(current, files))
  return (
    <div className="space-y-3">
      <label
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          if (!disabled) add(Array.from(event.dataTransfer.files))
        }}
        className="flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center hover:border-blue-400">
        <span className="text-sm font-bold text-blue-700">{rows.length ? "Agregar más archivos" : "Seleccionar archivos"}</span>
        <span className="mt-1 text-xs text-slate-500">Selecciona varios o arrástralos aquí · máximo 100 MB por archivo</span>
        <input type="file" multiple disabled={disabled} className="sr-only" onChange={(event) => {
          add(Array.from(event.currentTarget.files || []))
          event.currentTarget.value = ""
        }} />
      </label>
      {rows.length > 0 && <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-600">{rows.length} archivo(s) · {formatBytes(rows.reduce((sum, row) => sum + row.file.size, 0))}</p>
        {rows.map((row) => <div key={row.id} className="rounded-xl border border-slate-200 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 break-all text-xs text-slate-500">{row.file.name} · {formatBytes(row.file.size)}</p>
            <button type="button" disabled={disabled} aria-label={"Quitar " + row.file.name} onClick={() => onChange((current) => current.filter((item) => item.id !== row.id))} className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50">Quitar</button>
          </div>
          <label className="mt-2 block text-xs font-semibold text-slate-600">Título del material
            <input required maxLength={240} disabled={disabled} value={row.title} onChange={(event) => {
              const title = event.target.value
              onChange((current) => current.map((item) => item.id === row.id ? { ...item, title } : item))
            }} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </label>
          {row.error && <p role="alert" className="mt-2 break-words text-xs text-red-700">{row.error}</p>}
        </div>)}
        <p className="text-xs text-slate-500">El curso, asignatura, año, tipo y cantidad de preguntas se aplican a todos los archivos de esta carga.</p>
      </div>}
    </div>
  )
}
