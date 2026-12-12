import { getPlannerOAOptions } from "@/lib/planificador-curriculum"
import { getSchoolPlanningPeriodLabel, type SchoolPlanningWeek } from "@/lib/school-planning-template"
import type { SchoolPlanningPdfMeta } from "@/lib/school-planning-pdf"
import type { NivelKey } from "@/lib/mineduc-oa"
type SavedPlanning = {planning_json:Record<string,unknown>|null;tiempo_planificacion:string|null;nivel:string|null;curso:string|null;asignatura:string|null;mes:string|null;created_at:string}
export function buildSavedInstitutionalMeta(item: SavedPlanning): SchoolPlanningPdfMeta | null {
  const saved = item.planning_json || {}
  const horizon = String(saved.tiempoPlanificacion || item.tiempo_planificacion || "")
  const nivel = String(saved.nivel || item.nivel || "")
  const institutional = (nivel === "basica" || nivel === "media") && ["semanal","quincenal","mensual", "semestral", "anual"].includes(horizon)
  const weeklyOAPlan = Array.isArray(saved.weeklyOAPlan) ? saved.weeklyOAPlan as unknown as SchoolPlanningWeek[] : []
  if (!institutional || !weeklyOAPlan.length) return null

  const course = String(saved.curso || item.curso || "")
  const subject = String(saved.asignatura || item.asignatura || "")
  const month = String(saved.mes || item.mes || "marzo")
  const periodoId = String(saved.periodoId || month)
  const year = Number(saved.anioPlanificacion || new Date(item.created_at).getFullYear() || new Date().getFullYear())
  const allOA = getPlannerOAOptions({ nivel: nivel as NivelKey, curso: course, asignatura: subject })
  const byId = new Map(allOA.map((oa) => [oa.id, oa]))
  const periodLabel = getSchoolPlanningPeriodLabel(horizon as "semanal"|"quincenal"|"mensual" | "semestral" | "anual", periodoId, month)

  return {
    year,
    periodLabel,
    professor: String(saved.profesor || ""),
    subject,
    hours: String(saved.horasSemanales || ""),
    course,
    establishment: String(saved.establecimiento || "Colegio Providencia"),
    city: String(saved.ciudad || "ANTOFAGASTA"),
    baseCurricular: `Base curricular utilizada: ${subject} ${course}, Currículum Nacional MINEDUC. Planificación organizada para ${periodLabel.toLowerCase()} con los OA seleccionados.`,
    schedule: weeklyOAPlan.map((week) => ({ month: week.month, week: week.week, dates: week.dates })),
    oaByWeek: weeklyOAPlan.map((week) => ({
      oas: week.oaIds.flatMap((id) => {
        const oa = byId.get(id)
        return oa ? [{ code: oa.codigoOficial || oa.id, text: oa.texto }] : []
      }),
    })),
    preferContentRows: true,
  }
}
