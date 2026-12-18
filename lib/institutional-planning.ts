// Institutionally formatted plans: the model writes pedagogical content, never the table,
// the calendar or the official objectives. The caller validates each bounded batch.
export const INSTITUTIONAL_PLANNING_REVISION = "institutional-credit-v2"
export const INSTITUTIONAL_BATCH_SIZE = 7
export type InstitutionalWeek = { key: string; month: string; week: number; oaIds: string[]; dates?: string[]; unitIds?: string[] }
export type InstitutionalOA = { id: string; codigoOficial?: string; texto: string }
export type InstitutionalDraftRow = { key: string; indicadores: string[]; objetivos: string[] }

export const INSTITUTIONAL_DRAFT_SCHEMA = {
  type: "object", additionalProperties: false, required: ["filas"],
  properties: {
    filas: {
      type: "array",
      items: {
        type: "object", additionalProperties: false, required: ["key", "indicadores", "objetivos"],
        properties: {
          key: { type: "string" },
          indicadores: { type: "array", items: { type: "string" } },
          objetivos: { type: "array", items: { type: "string" } },
        },
      },
    },
  },
} as const

export function institutionalBatches(weeks: InstitutionalWeek[]) {
  const batches: InstitutionalWeek[][] = []
  for (let i = 0; i < weeks.length; i += INSTITUTIONAL_BATCH_SIZE) batches.push(weeks.slice(i, i + INSTITUTIONAL_BATCH_SIZE))
  return batches
}

function exact(value: unknown, keys: string[], label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Falta " + label)
  const record = value as Record<string, unknown>
  if (Object.keys(record).length !== keys.length || keys.some(key => !Object.hasOwn(record, key))) throw new Error("Campos incorrectos en " + label)
  return record
}

function contentList(value: unknown, min: number, max: number, label: string): string[] {
  if (!Array.isArray(value) || value.length < min || value.length > max) throw new Error("Cantidad inválida de " + label)
  const list = value.map(item => {
    if (typeof item !== "string") throw new Error("Texto inválido en " + label)
    const clean = item.trim().replace(/^[•·]\s*/, "").trim()
    if (!clean || clean.length > 500 || /[\r\n<>|\x00-\x1f]/u.test(clean)) throw new Error("Formato inválido en " + label)
    return clean
  })
  if (new Set(list).size !== list.length) throw new Error("Contenido duplicado en " + label)
  return list
}

export function parseInstitutionalDraft(value: unknown, weeks: InstitutionalWeek[]): InstitutionalDraftRow[] {
  const root = exact(value, ["filas"], "cronograma")
  if (!Array.isArray(root.filas) || root.filas.length !== weeks.length) throw new Error("Cantidad incompleta de filas")
  const expected = new Set(weeks.map(week => week.key))
  const rows = new Map<string, InstitutionalDraftRow>()
  for (const value of root.filas) {
    const row = exact(value, ["key", "indicadores", "objetivos"], "semana")
    if (typeof row.key !== "string" || !expected.has(row.key) || rows.has(row.key)) throw new Error("Semana desconocida o duplicada")
    rows.set(row.key, { key: row.key, indicadores: contentList(row.indicadores, 3, 6, "indicadores"), objetivos: contentList(row.objetivos, 2, 5, "objetivos") })
  }
  return weeks.map(week => {
    const row = rows.get(week.key)
    if (!row) throw new Error("Falta la semana " + week.key)
    return row
  })
}

function cell(s: string) {
  return s.replace(/\r?\n/g, " ").replace(/\\/g, "＼").replace(/\|/g, "｜").replace(/[<>]/g, c => c === "<" ? "‹" : "›").trim()
}

export function renderInstitutionalPlanning(
  meta: { year: number; periodLabel: string; subject: string; course: string },
  weeks: InstitutionalWeek[],
  oas: InstitutionalOA[],
  rows: InstitutionalDraftRow[],
) {
  const byKey = new Map(rows.map(row => [row.key, row]))
  const byId = new Map(oas.map(oa => [oa.id, oa]))
  if (!weeks.length || rows.length !== weeks.length || byKey.size !== weeks.length) throw new Error("Cronograma incompleto")
  const table = weeks.map(week => {
    const row = byKey.get(week.key)
    if (!row) throw new Error("Falta la semana " + week.key)
    const label = week.week === 1 ? cell(week.month.charAt(0).toUpperCase() + week.month.slice(1)) + "<br>1" : String(week.week)
    if (!week.oaIds.length) throw new Error("Semana sin OA: " + week.key)
    const objectives = week.oaIds.map(id => {
      const oa = byId.get(id)
      if (!oa) throw new Error("OA no disponible: " + id)
      return cell((oa.codigoOficial || oa.id) + ": " + oa.texto)
    }).join("<br><br>")
    const bullets = (items: string[]) => items.map(item => "• " + cell(item)).join("<br>")
    return "| " + [label, objectives, bullets(row.indicadores), bullets(row.objetivos)].join(" | ") + " |"
  })
  return [
    "# CRONOGRAMA " + meta.year, "## " + cell(meta.periodLabel), "",
    "| SEMANA / FECHA | OA | INDICADORES DE EVALUACIÓN | OBJETIVO DE LA CLASE |",
    "|---|---|---|---|", ...table, "",
    "Base curricular utilizada: " + cell(meta.subject) + " " + cell(meta.course) + ", Currículum Nacional MINEDUC. Planificación organizada para " + cell(meta.periodLabel.toLowerCase()) + " con los OA seleccionados.",
  ].join("\n")
}
