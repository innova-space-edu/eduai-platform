import { calendarDate, instructionalDates, type CalendarOptions } from "@/lib/chile-school-calendar"
import { calculateParvulariaEndDate, type ParvulariaPlanningHorizon } from "@/lib/parvularia-planning"
import { getPlannerUnits, getPlannerOAOptions, getPlanningHorizonConfig, type PlannerCurriculumState, type TiempoPlanificacion } from "@/lib/planificador-curriculum"
import { isSchoolPlanningMacro, SCHOOL_YEAR_MONTHS } from "@/lib/school-planning-template"

export function selectPlannerScope(state: PlannerCurriculumState, horizon: TiempoPlanificacion, unitId: string, selectedIds: string[]) {
  if(state.nivel==="parvularia") return {unidadId:"",selectedOAIds:selectedIds}
  const units=getPlannerUnits(state)
  const macro=isSchoolPlanningMacro(horizon)
  const unidadId=units.some(u=>u.id===unitId)?unitId:macro?"":units[0]?.id||""
  const available=new Set(getPlannerOAOptions(state,unidadId||undefined).map(o=>o.id))
  return {unidadId, selectedOAIds:[...new Set(selectedIds)].filter(id=>available.has(id))}
}
export function plannerEndDate(start:string,horizon:TiempoPlanificacion) {
  if(horizon==="anual")return start
  return calculateParvulariaEndDate(start,horizon as ParvulariaPlanningHorizon)
}
export function planningDates(start:string,end:string,horizon:TiempoPlanificacion,options:CalendarOptions) {
  if(!calendarDate(start)||!calendarDate(end)||end<start)return []
  // Limit short horizons to their actual calendar window.
  if(["diaria","semanal","quincenal"].includes(horizon)&&end>plannerEndDate(start,horizon))return []
  return instructionalDates(start,horizon==="diaria"?start:end,options)
}
export function plannerHorizonChange<T extends PlannerCurriculumState & {tiempoPlanificacion:TiempoPlanificacion;unidadId:string;selectedOAIds:string[];periodoId:string;mes:string;fechaInicioPlanificacion:string;fechaFinPlanificacion:string;fechaInicioParvularia:string;fechaFinParvularia:string;sesiones:number;anioPlanificacion:number;weeklyOAPlan:{dates?:string[]}[];sessionDates?:string[]}>(p:T,horizon:TiempoPlanificacion):T {
  const macro=p.nivel!=="parvularia"&&isSchoolPlanningMacro(horizon)
  const wasMacro=p.nivel!=="parvularia"&&isSchoolPlanningMacro(p.tiempoPlanificacion)
  const originalStart=p.nivel==="parvularia"?p.fechaInicioParvularia:p.fechaInicioPlanificacion
  const startDate=calendarDate(originalStart)
  const dateMonth=startDate?SCHOOL_YEAR_MONTHS[startDate.getUTCMonth()-2]:undefined
  const month=wasMacro&&SCHOOL_YEAR_MONTHS.includes(p.mes as typeof SCHOOL_YEAR_MONTHS[number])?p.mes:dateMonth||"marzo"
  const year=macro&&!wasMacro&&startDate?startDate.getUTCFullYear():p.anioPlanificacion
  const first=wasMacro&&!macro?p.weeklyOAPlan.flatMap(w=>w.dates||[])[0]||p.fechaInicioPlanificacion:p.fechaInicioPlanificacion
  const scope=selectPlannerScope(p,horizon,p.unidadId,p.selectedOAIds)
  return {...p,...scope,tiempoPlanificacion:horizon,mes:month,anioPlanificacion:year,
    periodoId: horizon==="mensual"?month:horizon==="semestral"?(SCHOOL_YEAR_MONTHS.indexOf(month as typeof SCHOOL_YEAR_MONTHS[number])>=4?"segundo-semestre":"primer-semestre"):horizon==="anual"?"anio-escolar":horizon,
    fechaInicioPlanificacion:first,
    fechaFinPlanificacion:plannerEndDate(first,horizon),
    fechaFinParvularia:plannerEndDate(p.fechaInicioParvularia,horizon),
    sesiones:p.nivel==="parvularia"?p.sesiones:getPlanningHorizonConfig(horizon).defaultSesiones,
    sessionDates:[],
    weeklyOAPlan:macro&&wasMacro&&horizon===p.tiempoPlanificacion?p.weeklyOAPlan:[]}
}

/** Dates are assigned to sessions, not assumed to be every school day. Teacher overrides
 * survive only if the entire schedule remains valid, otherwise derive a fresh sequence. */
export function buildLessonSchedule(dates:string[],sessions:number,previous:string[]=[]):string[] {
  const count=Math.min(120,Math.max(1,Math.floor(sessions||1)))
  if(!dates.length)return []
  if(previous.length===count&&previous.every((d,i)=>dates.includes(d)&&(!i||d>=previous[i-1])))return [...previous]
  return Array.from({length:count},(_,i)=>dates[count===1?0:Math.round(i*(dates.length-1)/(count-1))])
}

export function validateLessonSchedule(dates:string[],sessions:number,requested:unknown):requested is string[] {
  return Array.isArray(requested)&&requested.length===sessions&&requested.every((d,i)=>typeof d==="string"&&dates.includes(d)&&(!i||d>=requested[i-1]))
}

export function generationProgress(phase:number,status:string,requestFinished:boolean) {
  return requestFinished&&(status==="completed"||status==="fallback")?100:Math.min(95,Math.max(5,Math.round((phase-1)/6*100)+5))
}
