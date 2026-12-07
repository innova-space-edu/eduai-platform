// Calendario civil calculado sin servicios externos; recesos escolares sólo con datos publicados.
export const CALENDAR_VERSION = "2026-12-06.1"
export const CHILE_REGIONS = [
  ["arica", "Arica y Parinacota"], ["tarapaca", "Tarapacá"], ["antofagasta", "Antofagasta"],
  ["atacama", "Atacama"], ["coquimbo", "Coquimbo"], ["valparaiso", "Valparaíso"],
  ["metropolitana", "Metropolitana"], ["ohiggins", "O’Higgins"], ["maule", "Maule"],
  ["nuble", "Ñuble"], ["biobio", "Biobío"], ["araucania", "La Araucanía"],
  ["losrios", "Los Ríos"], ["loslagos", "Los Lagos"], ["aysen", "Aysén"], ["magallanes", "Magallanes"],
] as const
export type ChileRegion = typeof CHILE_REGIONS[number][0]
export function normalizeChileRegion(value: unknown): ChileRegion | undefined {
  return CHILE_REGIONS.find(([id]) => id === value)?.[0]
}
export function calendarDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const d = new Date(value + "T00:00:00Z")
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value ? d : null
}
export const isoDay = (d: Date) => d.toISOString().slice(0, 10)
const date = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d))
const shift = (d: Date, n: number) => new Date(d.getTime() + n * 86400000)
export const chileToday = () => new Intl.DateTimeFormat("en-CA", {timeZone:"America/Santiago", year:"numeric", month:"2-digit", day:"2-digit"}).format(new Date())
export function schoolCalendarYear(): number {
  const today = chileToday()
  return Number(today.slice(0,4)) + (today.slice(5,7) === "12" ? 1 : 0)
}
const solstice: Record<number, number> = {2026:21,2027:21,2028:20,2029:20,2030:21}
export function hasHolidayCoverage(year: number) { return year in solstice }
function easter(y: number): Date {
  const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3)
  const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451)
  const n=h+l-7*m+114
  return date(y,Math.floor(n/31),n%31+1)
}
export function chileHolidays(year: number, region?: ChileRegion, commune?: string): Map<string,string> {
  const result = new Map<string,string>()
  const put = (d: Date, label: string) => result.set(isoDay(d), label)
  const fixed: [number,number,string][] = [[1,1,"Año Nuevo"],[5,1,"Día del Trabajo"],[5,21,"Glorias Navales"],[7,16,"Virgen del Carmen"],[8,15,"Asunción"],[9,18,"Independencia"],[9,19,"Glorias del Ejército"],[11,1,"Todos los Santos"],[12,8,"Inmaculada Concepción"],[12,25,"Navidad"]]
  for(const [m,d,name] of fixed) put(date(year,m,d),name)
  put(shift(easter(year),-2),"Viernes Santo"); put(shift(easter(year),-1),"Sábado Santo")
  if(solstice[year]) put(date(year,6,solstice[year]),"Día Nacional de los Pueblos Indígenas")
  for(const [m,d,name] of [[6,29,"San Pedro y San Pablo"],[10,12,"Encuentro de Dos Mundos"]] as const){
    const original=date(year,m,d),w=original.getUTCDay()
    put(shift(original,w>=2&&w<=4?1-w:w===5?3:0),name)
  }
  const evangelical=date(year,10,31),w=evangelical.getUTCDay()
  put(shift(evangelical,w===2?-4:w===3?2:0),"Día de las Iglesias Evangélicas y Protestantes")
  if(date(year,1,1).getUTCDay()===0)put(date(year,1,2),"Feriado adicional Año Nuevo")
  const sep=date(year,9,18).getUTCDay()
  if(sep===2||sep===6)put(date(year,9,17),"Feriado adicional Fiestas Patrias")
  if(sep===3)put(date(year,9,20),"Feriado adicional Fiestas Patrias")
  if(region==="arica")put(date(year,6,7),"Asalto y Toma del Morro de Arica")
  if(region==="nuble"&&["chillan","chillan viejo"].includes((commune||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase()))put(date(year,8,20),"Natalicio de Bernardo O'Higgins")
  return result
}
export type CalendarOptions = { region?: ChileRegion; commune?: string; jec?: boolean; school?: boolean; extraClosed?: string[] }
type Recess = { start:string; end:string }
export function winterRecess(year:number,region?:ChileRegion): Recess | undefined {
  if(year===2026 && region==="antofagasta")return {start:"2026-07-06",end:"2026-07-17"}
  if(year!==2027||!region)return undefined
  if(region==="arica"||region==="tarapaca")return {start:"2027-07-12",end:"2027-07-27"}
  if(region==="aysen"||region==="magallanes")return {start:"2027-07-05",end:"2027-07-27"}
  if(region==="araucania")return {start:"2027-07-12",end:"2027-08-03"}
  return {start:"2027-07-05",end:"2027-07-20"}
}
export function schoolCalendarStatus(year:number,region?:ChileRegion): string {
  if(year===2027&&region==="antofagasta")return "Calendario regional 2027 publicado (régimen semestral; verificar adecuaciones del establecimiento)."
  if(year===2027&&region)return "Receso regional 2027 publicado; confirmar término de clases y jornadas especiales de la resolución regional."
  if(year===2026&&region==="antofagasta")return "Receso regional 2026 verificado; confirmar demás ajustes del establecimiento."
  return hasHolidayCoverage(year) ? "Calendario escolar regional pendiente de verificar; feriados legales proyectados, sin inventar vacaciones." : "Año sin cobertura completa de feriados: requiere actualización del calendario."
}
export function closedReason(value:string,options:CalendarOptions={}):string|null {
  const d=calendarDate(value)
  if(!d)return "Fecha inválida"
  const year=d.getUTCFullYear()
  const holiday=chileHolidays(year,options.region,options.commune).get(value)
  if(holiday)return holiday
  if(d.getUTCDay()===0||d.getUTCDay()===6)return "Fin de semana"
  if(options.extraClosed?.includes(value))return "Suspensión del establecimiento"
  if(options.school===false)return null
  const recess=winterRecess(year,options.region)
  if(recess&&value>=recess.start&&value<=recess.end)return "Receso de invierno o jornada sin clases"
  // El año parvulario tiene excepciones: aplicar límites escolares sólo al régimen escolar.
  if(year===2027&&options.region&&value<"2027-03-03"&&options.school===true)return "Antes del inicio de clases"
  if(year===2027&&options.region==="antofagasta"&&options.school===true){
    if(value==="2027-08-11")return "Jornada de reflexión docente"
    if(options.jec!==undefined && value>(options.jec?"2027-12-03":"2027-12-17"))return "Después del término de clases"
  }
  return null
}
export function instructionalDates(start:string,end:string,options:CalendarOptions={}):string[] {
  const first=calendarDate(start),last=calendarDate(end)
  if(!first||!last||last<first||(last.getTime()-first.getTime())/86400000>370)return []
  const days:string[]=[]
  for(let d=first;d<=last;d=shift(d,1)){
    const value=isoDay(d)
    if(!closedReason(value,options))days.push(value)
  }
  return days
}
export function invalidScheduledDates(text: string, allowed: string[]): string[] {
  const accepted = new Set(allowed)
  const invalid = new Set<string>()
  const months = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"]
  for (const match of text.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g)) if (!accepted.has(match[0])) invalid.add(match[0])
  for (const match of text.matchAll(/\b(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\s+(\d{1,2})(?:\s+de\s+|[-/])([a-záéíóúñ]+|\d{1,2})\b/gi)) {
    const m = /^\d+$/.test(match[3]) ? Number(match[3]) : months.indexOf(match[3].toLowerCase()) + 1
    const key = String(m).padStart(2,"0") + "-" + String(Number(match[2])).padStart(2,"0")
    const named = match[1].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    const names = ["domingo","lunes","martes","miercoles","jueves","viernes","sabado"]
    if (!allowed.some(d => d.slice(5) === key && names[calendarDate(d)!.getUTCDay()] === named)) invalid.add(match[0])
  }
  return [...invalid]
}
export function calendarPrompt(start:string,end:string,options:CalendarOptions={}):string {
  const days=instructionalDates(start,end,options)
  const year=Number(start.slice(0,4))
  return ["CALENDARIO OBLIGATORIO DE CHILE — "+CALENDAR_VERSION,schoolCalendarStatus(year,options.region),
    "Únicas fechas permitidas para actividades con estudiantes: "+(days.join(", ")||"NINGUNA"),
    "No programar clases, tareas fechadas ni evaluaciones en sábados, domingos, feriados o recesos. No inventar fechas ni compensar agregando días fuera del período.",
    "Si el calendario regional está pendiente, no afirmar que las fechas provisionales están certificadas."].join("\n")
}
