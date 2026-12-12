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
export function plannerHorizonChange<T extends PlannerCurriculumState & {tiempoPlanificacion:TiempoPlanificacion;unidadId:string;selectedOAIds:string[];periodoId:string;mes:string;fechaInicioPlanificacion:string;fechaFinPlanificacion:string;fechaInicioParvularia:string;fechaFinParvularia:string;sesiones:number;weeklyOAPlan:unknown[]}>(p:T,horizon:TiempoPlanificacion):T {
  const macro=p.nivel!=="parvularia"&&isSchoolPlanningMacro(horizon)
  const wasMacro=p.nivel!=="parvularia"&&isSchoolPlanningMacro(p.tiempoPlanificacion)
  const month=SCHOOL_YEAR_MONTHS.includes(p.mes as typeof SCHOOL_YEAR_MONTHS[number])?p.mes:"marzo"
  const scope=selectPlannerScope(p,horizon,p.unidadId,p.selectedOAIds)
  return {...p,...scope,tiempoPlanificacion:horizon,mes:month,
    periodoId: horizon==="mensual"?month:horizon==="semestral"?(SCHOOL_YEAR_MONTHS.indexOf(month as typeof SCHOOL_YEAR_MONTHS[number])>=4?"segundo-semestre":"primer-semestre"):horizon==="anual"?"anio-escolar":horizon,
    fechaFinPlanificacion:plannerEndDate(p.fechaInicioPlanificacion,horizon),
    fechaFinParvularia:plannerEndDate(p.fechaInicioParvularia,horizon),
    sesiones:p.nivel==="parvularia"?p.sesiones:getPlanningHorizonConfig(horizon).defaultSesiones,
    weeklyOAPlan:macro&&wasMacro&&horizon===p.tiempoPlanificacion?p.weeklyOAPlan:[]}
}
