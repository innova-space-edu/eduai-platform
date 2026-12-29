import { savePlanningPdf } from "@/lib/planning-mobile-download"
import jsPDF from "jspdf"
import { parseParvulariaPlanningDocument, type ParvulariaPlanningRow } from "@/lib/parvularia-planning"

const PEACH: [number, number, number] = [251, 228, 213]
const BLACK: [number, number, number] = [0, 0, 0]

function clean(value: string) {
  return String(value || "")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/\r/g, "")
    .replace(/\t/g, " ")
    .trim()
}

function wrap(doc: jsPDF, value: string, width: number, fontSize = 7.4, bold = false) {
  doc.setFont("times", bold ? "bold" : "normal")
  doc.setFontSize(fontSize)
  const out: string[] = []
  for (const logical of clean(value).split("\n")) {
    if (!logical.trim()) {
      out.push("")
      continue
    }
    const lines = doc.splitTextToSize(logical, Math.max(4, width)) as string[]
    out.push(...(lines.length ? lines : [""]))
  }
  return out.length ? out : [""]
}

function drawRect(doc: jsPDF, x: number, y: number, w: number, h: number, fill?: [number, number, number]) {
  doc.setDrawColor(...BLACK)
  doc.setLineWidth(0.25)
  if (fill) {
    doc.setFillColor(...fill)
    doc.rect(x, y, w, h, "FD")
  } else {
    doc.rect(x, y, w, h)
  }
}

function drawTextLines(
  doc: jsPDF,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
  options?: { bold?: boolean; center?: boolean; fontSize?: number }
) {
  doc.setFont("times", options?.bold ? "bold" : "normal")
  doc.setFontSize(options?.fontSize || 7.4)
  doc.setTextColor(...BLACK)
  lines.forEach((line, index) => {
    doc.text(line, options?.center ? x : x, y + index * lineHeight, options?.center ? { align: "center" } : undefined)
  })
}

function drawTitleAndMeta(doc: jsPDF, content: ReturnType<typeof parseParvulariaPlanningDocument>, margin: number, tableWidth: number) {
  let y = 12
  doc.setFont("times", "bold")
  doc.setFontSize(14)
  const title = clean(content.titulo) || "Planificación de Educación Parvularia"
  const titleLines = wrap(doc, title, tableWidth - 4, 14, true)
  for (const line of titleLines) {
    doc.text(line, margin + tableWidth / 2, y, { align: "center" })
    const titleWidth = doc.getTextWidth(line)
    doc.setLineWidth(0.3)
    doc.line(margin + tableWidth / 2 - titleWidth / 2, y + 1, margin + tableWidth / 2 + titleWidth / 2, y + 1)
    y += 6
  }
  y += 2

  doc.setFontSize(9.5)
  const meta = [
    ["Nivel Educativo", content.nivelEducativo],
    ["Fechas", content.fechas],
    ["Educadora de Párvulos", content.educadoraParvulos],
    ["Asistentes de Párvulos", content.asistentesParvulos],
  ]
  for (const [label, value] of meta) {
    doc.setFont("times", "bold")
    doc.text(`${label}:`, margin, y)
    const labelWidth = doc.getTextWidth(`${label}: `)
    doc.setFont("times", "normal")
    const valueLines = wrap(doc, value, tableWidth - labelWidth - 2, 9.5)
    drawTextLines(doc, valueLines, margin + labelWidth, y, 4.5, { fontSize: 9.5 })
    y += valueLines.length * 4.5
  }
  y += 1.5

  const leftWidth = tableWidth * 0.35
  const rightWidth = tableWidth - leftWidth
  const summaryRows = [
    ["Objetivo de aprendizaje:", content.objetivoAprendizaje],
    ["Principio de Juego:", content.principioJuego],
    ["Principio de actividad:", content.principioActividad],
    ["Foco de experiencia:", content.focoExperiencia],
  ]

  const bottom = doc.internal.pageSize.getHeight() - 9
  for (const [label, value] of summaryRows) {
    const leftLines = wrap(doc, label, leftWidth - 4, 8.5, true)
    const rightLines = wrap(doc, value, rightWidth - 4, 8.5)
    const lineHeight = 3.5
    const total = Math.max(leftLines.length, rightLines.length)
    let offset = 0
    while (offset < total) {
      let capacity = Math.floor((bottom - y - 4) / lineHeight)
      if (capacity < 1) {
        doc.addPage()
        y = 12
        capacity = Math.floor((bottom - y - 4) / lineHeight)
      }
      const count = Math.min(total - offset, capacity)
      if (count < 1) throw new Error("No hay espacio para continuar el resumen.")
      const height = count * lineHeight + 4
      drawRect(doc, margin, y, leftWidth, height, PEACH)
      drawRect(doc, margin + leftWidth, y, rightWidth, height)
      drawTextLines(doc, leftLines.slice(offset, offset + count), margin + 2, y + 3.5, lineHeight, { bold: true, fontSize: 8.5 })
      drawTextLines(doc, rightLines.slice(offset, offset + count), margin + leftWidth + 2, y + 3.5, lineHeight, { fontSize: 8.5 })
      y += height
      offset += count
    }
  }

  return y
}

function mainWidths(total: number) {
  const ratios = [0.134, 0.134, 0.257, 0.157, 0.101, 0.085, 0.132]
  const widths = ratios.map((ratio) => total * ratio)
  const used = widths.reduce((sum, value) => sum + value, 0)
  widths[widths.length - 1] += total - used
  return widths
}

function drawMainHeader(doc: jsPDF, x: number, y: number, widths: number[]) {
  const labels = [
    "Ámbito\nNúcleo",
    "Objetivos de\nAprendizajes",
    "Experiencia de aprendizaje",
    "Orientaciones Relevantes",
    "Rol del equipo pedagógico y rol de la familia",
    "Recursos",
    "Evaluación",
  ]
  const lineHeight = 3
  const wrapped = labels.map((label, index) => wrap(doc, label, widths[index] - 3, 7.4, true))
  const height = Math.max(13, ...wrapped.map(lines => lines.length * lineHeight + 4))
  let cursor = x
  labels.forEach((label, index) => {
    drawRect(doc, cursor, y, widths[index], height, PEACH)
    const lines = wrapped[index]
    const block = lines.length * lineHeight
    drawTextLines(doc, lines, cursor + widths[index] / 2, y + (height - block) / 2 + 2.7, lineHeight, { bold: true, center: true, fontSize: 7.4 })
    cursor += widths[index]
  })
  return y + height
}

function drawJourneyHeader(doc: jsPDF, x: number, y: number, width: number, label: string) {
  const lines = wrap(doc, clean(label) || "Jornada", width - 4, 8.2, true)
  const height = Math.max(7, lines.length * 3.3 + 4)
  drawRect(doc, x, y, width, height, PEACH)
  drawTextLines(doc, lines, x + 2, y + 3.5, 3.3, { bold: true, fontSize: 8.2 })
  return y + height
}

function rowValues(row: ParvulariaPlanningRow) {
  return [
    row.ambitoNucleo,
    row.objetivosAprendizajes,
    clean(row.experienciaAprendizaje).replace(/\s+(?=(?:Inicio|Desarrollo|Finalización|Finalizacion):|Edades\s+\d|(?:Lunes|Martes|Miércoles|Miercoles|Jueves|Viernes|Sábado|Sabado|Domingo)\s+\d{1,2}-[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+:)/g, "\n\n").replace(/\n{3,}/g, "\n\n"),
    row.orientacionesRelevantes,
    row.rolEquipoFamilia,
    row.recursos,
    row.evaluacion,
  ]
}

export async function exportParvulariaPlanningPdf(content: string, download = true) {
  const planning = parseParvulariaPlanningDocument(content)
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [355.6, 215.9] })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const tableWidth = Math.min(287.4, pageWidth - 20)
  const margin = (pageWidth - tableWidth) / 2
  const widths = mainWidths(tableWidth)
  const bottom = pageHeight - 9
  const lineHeight = 3
  const fontSize = 7.2

  let y = drawTitleAndMeta(doc, planning, margin, tableWidth)

  const newContinuationPage = () => {
    doc.addPage([355.6, 215.9], "landscape")
    doc.setFont("times", "bold")
    doc.setFontSize(9)
    const titleLines = wrap(doc, planning.titulo, tableWidth, 9, true)
    drawTextLines(doc, titleLines, margin, 9, 3.5, { bold: true, fontSize: 9 })
    return drawMainHeader(doc, margin, 12 + (titleLines.length - 1) * 3.5, widths)
  }
  const headerHeight = 25 // conservative reserve for the seven fixed column headings
  y = bottom - y < headerHeight + 20 ? newContinuationPage() : drawMainHeader(doc, margin, y, widths)

  for (let rowIndex = 0; rowIndex < planning.filas.length; rowIndex += 1) {
    const row = planning.filas[rowIndex]
    const label = row.jornada || `Jornada ${rowIndex + 1}`
    const labelHeight = Math.max(7, wrap(doc, label, tableWidth - 4, 8.2, true).length * 3.3 + 4)
    if (bottom - y < labelHeight + 4 + 4 * lineHeight) y = newContinuationPage()
    if (bottom - y < labelHeight + 4 + 4 * lineHeight) throw new Error("El encabezado no deja espacio para la jornada.")
    y = drawJourneyHeader(doc, margin, y, tableWidth, label)
    const values = rowValues(row)
    const linesByCell = values.map((value, index) => wrap(doc, value, widths[index] - 3.4, fontSize))
    const offsets = new Array(linesByCell.length).fill(0)

    while (offsets.some((offset, index) => offset < linesByCell[index].length)) {
      const remainingHeight = bottom - y
      const availableLines = Math.floor((remainingHeight - 4) / lineHeight)

      if (availableLines < 4) {
        y = newContinuationPage()
        y = drawJourneyHeader(doc, margin, y, tableWidth, `${label} (continuación)`)
        if (bottom - y < 4 + 4 * lineHeight) throw new Error("No hay espacio para continuar la jornada.")
        continue
      }

      const chunks = linesByCell.map((lines, index) => lines.slice(offsets[index], offsets[index] + availableLines))
      const maxChunkLines = Math.max(1, ...chunks.map((chunk) => chunk.length))
      const rowHeight = Math.min(remainingHeight, maxChunkLines * lineHeight + 4)

      let cursorX = margin
      chunks.forEach((chunk, index) => {
        drawRect(doc, cursorX, y, widths[index], rowHeight)
        drawTextLines(doc, chunk, cursorX + 1.7, y + 3.2, lineHeight, { fontSize })
        offsets[index] += chunk.length
        cursorX += widths[index]
      })
      y += rowHeight

      if (offsets.some((offset, index) => offset < linesByCell[index].length)) {
        y = newContinuationPage()
        y = drawJourneyHeader(doc, margin, y, tableWidth, `${label} (continuación)`)
      }
    }
  }

  const safe = (planning.titulo || "planificacion-parvularia")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 70)

  if (download) savePlanningPdf(doc, `${safe || "planificacion-parvularia"}.pdf`)
  return doc
}
