import type { TiempoPlanificacion } from "@/lib/planificador-curriculum"
import { instructionalDates, calendarDate, winterRecess, type CalendarOptions } from "@/lib/chile-school-calendar"

export type SchoolPlanningHorizon = Extract<TiempoPlanificacion, "mensual" | "semestral" | "anual">

export interface SchoolPlanningWeek {
  key: string
  month: string
  week: number
  oaIds: string[]
  dates?: string[]
  unitIds?: string[]
}

export const SCHOOL_YEAR_MONTHS = [
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const

export const SCHOOL_SEMESTER_OPTIONS = [
  { id: "primer-semestre", label: "I SEMESTRE · marzo a junio" },
  { id: "segundo-semestre", label: "II SEMESTRE · julio a diciembre" },
] as const

export function isSchoolPlanningMacro(value: TiempoPlanificacion): value is SchoolPlanningHorizon {
  return value === "mensual" || value === "semestral" || value === "anual"
}

export function getSchoolPlanningMonths(
  horizon: TiempoPlanificacion,
  periodoId: string,
  fallbackMonth = "marzo"
): string[] {
  if (horizon === "mensual") {
    const month = SCHOOL_YEAR_MONTHS.includes(periodoId as (typeof SCHOOL_YEAR_MONTHS)[number])
      ? periodoId
      : SCHOOL_YEAR_MONTHS.includes(fallbackMonth as (typeof SCHOOL_YEAR_MONTHS)[number])
        ? fallbackMonth
        : "marzo"
    return [month]
  }

  if (horizon === "semestral") {
    return periodoId === "segundo-semestre"
      ? ["julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
      : ["marzo", "abril", "mayo", "junio"]
  }

  if (horizon === "anual") return [...SCHOOL_YEAR_MONTHS]
  return []
}

export function getSchoolPlanningPeriodLabel(
  horizon: TiempoPlanificacion,
  periodoId: string,
  fallbackMonth = "marzo"
): string {
  if (horizon === "mensual") {
    const month = getSchoolPlanningMonths(horizon, periodoId, fallbackMonth)[0] || fallbackMonth
    return `PLANIFICACIÓN MENSUAL · ${month.toUpperCase()}`
  }
  if (horizon === "semestral") {
    return periodoId === "segundo-semestre" ? "II SEMESTRE" : "I SEMESTRE"
  }
  if (horizon === "anual") return "PLANIFICACIÓN ANUAL"
  if (horizon === "semanal") return "PLANIFICACIÓN SEMANAL"
  if (horizon === "quincenal") return "PLANIFICACIÓN QUINCENAL"
  return "PLANIFICACIÓN DIARIA"
}

export function buildSchoolWeekPlan(
  horizon: TiempoPlanificacion,
  periodoId: string,
  fallbackMonth = "marzo",
  previous: SchoolPlanningWeek[] = [],
  calendar?: CalendarOptions & { year: number }
): SchoolPlanningWeek[] {
  const previousByKey = new Map(previous.map((item) => [item.key, item]))
  const months = getSchoolPlanningMonths(horizon, periodoId, fallbackMonth)
  // Preserve legacy saved chronograms when no calendar was provided.
  if (calendar) {
    const year = calendar.year
    const recess = winterRecess(year, calendar.region)
    const actualMonths = horizon === "semestral" && recess && periodoId !== "segundo-semestre" && recess.start.slice(5,7) === "07" ? [...months, "julio"] : months
    return actualMonths.flatMap(month => {
      const monthIndex = SCHOOL_YEAR_MONTHS.indexOf(month as typeof SCHOOL_YEAR_MONTHS[number]) + 3
      if (monthIndex < 3) return []
      const prefix = `${year}-${String(monthIndex).padStart(2,"0")}`
      const end = new Date(Date.UTC(year,monthIndex,0)).getUTCDate()
      const firstDay = calendarDate(`${prefix}-01`)!
      const mondayOffset = (firstDay.getUTCDay()+6)%7
      const dates = instructionalDates(`${prefix}-01`,`${prefix}-${end}`,{...calendar,school:true}).filter(value => {
        if(!recess||horizon!=="semestral") return true
        return periodoId==="segundo-semestre" ? value>recess.end : value<recess.start
      })
      const groups = new Map<number,string[]>()
      for (const day of dates) {
        const week = 1+Math.floor((Number(day.slice(-2))-1+mondayOffset)/7)
        groups.set(week,[...(groups.get(week)||[]),day])
      }
      return [...groups].map(([week, dates])=>{const key=`${month}-${week}`;const old=previousByKey.get(key);const same=old?.dates?.join(",")===dates.join(",");return {key,month,week,dates,oaIds:same?old!.oaIds:[],...(same&&old?.unitIds?.length?{unitIds:old.unitIds}:{})}})
    })
  }
  return months.flatMap((month) =>
    [1, 2, 3, 4].map((week) => {
      const key = `${month}-${week}`
      return {
        key,
        month,
        week,
        oaIds: previousByKey.get(key)?.oaIds || [],
        ...(previousByKey.get(key)?.unitIds?.length?{unitIds:previousByKey.get(key)!.unitIds}:{}),
      }
    })
  )
}

export function schoolPlanningMonthLabel(month: string) {
  return month ? month.charAt(0).toUpperCase() + month.slice(1) : month
}

export function expectedSchoolWeekLabel(month: string, week: number) {
  return week === 1 ? `${schoolPlanningMonthLabel(month)}\n1` : String(week)
}

export function normalizeSchoolWeekLabel(value: string) {
  return String(value || "")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
}

export function validateSchoolPlanningWeeks(
  actual: SchoolPlanningWeek[],
  horizon: TiempoPlanificacion,
  periodoId: string,
  fallbackMonth = "marzo",
  calendar?: CalendarOptions & { year: number }
) {
  const expected = buildSchoolWeekPlan(horizon, periodoId, fallbackMonth, [], calendar)
  if (actual.length !== expected.length) {
    return { valid: false, error: `Se esperaban ${expected.length} semanas y se recibieron ${actual.length}.`, expected }
  }
  for (let index = 0; index < expected.length; index += 1) {
    const got = actual[index]
    const want = expected[index]
    if (!got || got.key !== want.key || got.month !== want.month || got.week !== want.week) {
      return {
        valid: false,
        error: `La semana ${index + 1} no corresponde al período solicitado. Se esperaba ${want.key}.`,
        expected,
      }
    }
  }
  return { valid: true, error: "", expected }
}


// Short chronograms reuse the institutional four-column template, while retaining
// the short-horizon calendar/session editor. Dates are already validated upstream.
export function isShortSchoolChronogram(horizon: TiempoPlanificacion) {
  return horizon==="semanal"||horizon==="quincenal"
}
export function buildShortSchoolChronogram(dates:string[],oaIds:string[],unitId?:string):SchoolPlanningWeek[]{
  const groups=new Map<string,SchoolPlanningWeek>()
  for(const date of [...new Set(dates)].sort()){
    const d=calendarDate(date)
    if(!d)continue
    const month=SCHOOL_YEAR_MONTHS[d.getUTCMonth()-2]
    if(!month)continue
    const first=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1))
    const week=1+Math.floor((d.getUTCDate()-1+(first.getUTCDay()+6)%7)/7)
    const key=month+"-"+week
    const row=groups.get(key)||{key,month,week,dates:[],oaIds:[...new Set(oaIds)],...(unitId?{unitIds:[unitId]}:{})}
    row.dates!.push(date)
    groups.set(key,row)
  }
  return [...groups.values()]
}
