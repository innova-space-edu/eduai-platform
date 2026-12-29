"use client"
import PythonMathWorksheet from "@/components/educador/PythonMathWorksheet"

import TrainingFeedback from "@/components/ai/TrainingFeedback"
import Link from "next/link"
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { RESOURCE_TEMPLATES, RUBRIC_MIN_CRITERIA, RUBRIC_MAX_CRITERIA, resourceSelectionError, RESOURCE_FORMS, isActiveResourceIntent, normalizeResourceOptions, resourceRequirementsText, type ActiveResourceIntent, type ResourceOptions } from "@/lib/educador-resource-templates"
import { exportCleanClassPlanningPdf, exportCleanResourcePdf } from "@/lib/clean-class-planning-pdf"
import { exportSchoolPlanningPdf, type SchoolPlanningPdfMeta } from "@/lib/school-planning-pdf"
import SchoolPlanningPreview from "@/components/educador/SchoolPlanningPreview"
import ParvulariaPlanningPreview from "@/components/educador/ParvulariaPlanningPreview"
import { exportParvulariaPlanningPdf } from "@/lib/parvularia-planning-pdf"
import { CHILE_REGIONS, chileToday, schoolCalendarYear, schoolCalendarStatus, type ChileRegion } from "@/lib/chile-school-calendar"
import { buildParvulariaDateLabel } from "@/lib/parvularia-planning"
import { plannerEndDate, plannerHorizonChange, planningDates, selectPlannerScope, buildLessonSchedule, generationProgress } from "@/lib/planner-selection"
import {
  buildPlanningHorizonText,
  getPlannerOAOptions,
  getPlannerUnits,
  suggestCurriculumWeeks,
  type TiempoPlanificacion,
} from "@/lib/planificador-curriculum"
import type { PlanningProfileId } from "@/lib/school-planning-profiles"
import {
  SCHOOL_SEMESTER_OPTIONS,
  SCHOOL_YEAR_MONTHS,
  buildSchoolWeekPlan,
  getSchoolPlanningPeriodLabel,
  isSchoolPlanningMacro,
  isShortSchoolChronogram,
  buildShortSchoolChronogram,
  schoolPlanningMonthLabel,
  type SchoolPlanningWeek,
} from "@/lib/school-planning-template"
import {
  getAvailableAsignaturas,
  getCurriculumVerification,
  getParvulariaAmbitoForCurso,
  getParvulariaOATForCurso,
  hasLocalCurriculumForAsignatura,
  type NivelKey,
} from "@/lib/mineduc-oa"

const LEVELS = [
  { id: "parvularia", icon: "🌸", label: "Parvularia", detail: "Sala cuna, nivel medio y transición" },
  { id: "basica", icon: "📚", label: "Educación Básica", detail: "1° a 8° Básico" },
  { id: "media", icon: "🎓", label: "Educación Media", detail: "1° a 4° Medio" },
] as const

const COURSES: Record<NivelKey, string[]> = {
  parvularia: ["Sala Cuna Menor (0 a 1 año)", "Sala Cuna Mayor (1 a 2 años)", "Medio Menor (2 a 3 años)", "Medio Mayor (3 a 4 años)", "NT1 - Pre Kinder (4-5 años)", "NT2 - Kinder (5-6 años)"],
  basica: ["1° Básico", "2° Básico", "3° Básico", "4° Básico", "5° Básico", "6° Básico", "7° Básico", "8° Básico"],
  media: ["1° Medio", "2° Medio", "3° Medio", "4° Medio"],
}

type PlanModeId = "clase" | "secuencia" | "unidad" | "proyecto" | "feria" | "especial"
type PlanMode = {
  id: PlanModeId
  icon: string
  label: string
  detail: string
  profile: PlanningProfileId
  horizon: TiempoPlanificacion
  sessions: number
}

const PLAN_MODES: PlanMode[] = [
  { id: "clase", icon: "📘", label: "Clase", detail: "Inicio, desarrollo, cierre y evaluación.", profile: "clase", horizon: "diaria", sessions: 1 },
  { id: "secuencia", icon: "🧭", label: "Secuencia de clases", detail: "Sesiones conectadas con progresión didáctica.", profile: "clase", horizon: "semanal", sessions: 3 },
  { id: "unidad", icon: "🗂️", label: "Unidad didáctica", detail: "Planificación de mediano plazo por sesiones.", profile: "clase", horizon: "mensual", sessions: 8 },
  { id: "proyecto", icon: "🧩", label: "Proyecto ABP / STEAM", detail: "Desafío, producto, etapas y evidencias.", profile: "proyecto_abp", horizon: "mensual", sessions: 8 },
  { id: "feria", icon: "🔬", label: "Feria científica", detail: "Investigación, stands, seguridad y presentación.", profile: "feria_cientifica", horizon: "mensual", sessions: 8 },
  { id: "especial", icon: "🎪", label: "Actividad especial", detail: "Evento, taller o experiencia vinculada a OA.", profile: "evento_escolar", horizon: "semanal", sessions: 2 },
]

const STEPS = ["Tipo, nivel y período", "Currículum y OA", "Diseño y semanas", "Revisar y generar"]
const PARVULARIA_GENERATION_PHASES = [
  "Revisando base pedagógica",
  "Aplicando reglas pedagógicas",
  "Construyendo planificación",
  "Revisando estructura y seguridad",
  "Corrigiendo detalles",
  "Verificando diversidad y memoria",
] as const

type GenerationPhaseState = {
  status: "running" | "completed" | "fallback" | "failed"
  phaseIndex: number
  totalPhases: number
  label: string
  detail: string
}

const inputClass = "w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-100"
const choiceClass = (selected: boolean, accent: "emerald" | "indigo" = "emerald") => {
  if (accent === "indigo") return selected
    ? "border-indigo-700 bg-indigo-50 shadow-sm"
    : "border-slate-300 bg-white hover:border-indigo-500"
  return selected
    ? "border-emerald-700 bg-emerald-50 shadow-sm"
    : "border-slate-300 bg-white hover:border-emerald-500"
}

interface Message { role: "user" | "assistant"; content: string; provider?: string; webSources?: Array<{ title: string; uri: string }>; learning?: { assetId: string | null; requestKey: string; curriculumHash: string; version: number; source: string; referenceCount: number } }
interface Config {
  nivel: NivelKey
  curso: string
  asignatura: string
  contexto: string
  mes: string
  unidadId: string
  selectedOAIds: string[]
  selectedOATIds: string[]
  tiempoPlanificacion: TiempoPlanificacion
  sesiones: number
  duracionMinutos: number
  profesor: string
  horasSemanales: string
  establecimiento: string
  ciudad: string
  periodoId: string
  regionCalendario: ChileRegion
  jecCalendario: boolean
  fechaInicioPlanificacion: string
  fechaFinPlanificacion: string
  anioPlanificacion: number
  weeklyOAPlan: SchoolPlanningWeek[]
  sessionDates: string[]
  parvulariaJourneyNucleos: string[]
  parvulariaJourneyOAIds: string[][]
  parvulariaJourneyOATIds: string[][]
  parvulariaHeterogenea: boolean
  parvulariaSegundoCurso: string
  parvulariaMotivoFusion: string
  educadoraParvularia: string
  asistentesParvularia: string
  fechaInicioParvularia: string
  fechaFinParvularia: string
  planningProfile: PlanningProfileId
}
interface SavedPlanningInsert {
  user_id: string; title: string; course: string; subject: string; unit: string
  planning_text: string; planning_json: Record<string, unknown>; nivel: string
  curso: string; asignatura: string; contexto: string; mes: string; unidad_id: string
  selected_oa_ids: string[]; selected_oat_ids: string[]; tiempo_planificacion: string
  sesiones: number; duracion_minutos: number; content: string
}

function initialSubject(level: NivelKey, course: string) {
  return getAvailableAsignaturas(level, course)[0] || ""
}
function Label({ children, required }: { children: ReactNode; required?: boolean }) {
  return <label className="mb-2 block text-sm font-extrabold text-slate-800">{children}{required && <span className="ml-1 text-red-600">*</span>}</label>
}
function Check({ selected, color = "emerald" }: { selected: boolean; color?: "emerald" | "indigo" | "teal" }) {
  const active = color === "indigo" ? "border-indigo-700 bg-indigo-700" : color === "teal" ? "border-teal-700 bg-teal-700" : "border-emerald-700 bg-emerald-700"
  return <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-black ${selected ? `${active} text-white` : "border-slate-300 text-transparent"}`}>✓</span>
}

export default function PlannerPage() {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const month = new Date().toLocaleString("es-CL", { month: "long", timeZone:"America/Santiago" }).toLowerCase()
  const today = chileToday()
  const [step, setStep] = useState(1)
  const [planMode, setPlanMode] = useState<PlanModeId>("clase")
  const [resourceIntent,setResourceIntent]=useState<ActiveResourceIntent|null>(null)
  const [resourceOptions,setResourceOptions]=useState<ResourceOptions>({criteria:4,levels:4})
  const [config, setConfig] = useState<Config>({
    nivel: "parvularia", curso: COURSES.parvularia[0], asignatura: initialSubject("parvularia", COURSES.parvularia[0]),
    contexto: "", mes: month, unidadId: "", selectedOAIds: [], selectedOATIds: [], tiempoPlanificacion: "diaria",
    sesiones: 1, duracionMinutos: 30, profesor: "", horasSemanales: "", establecimiento: "Colegio Providencia", ciudad: "ANTOFAGASTA",
    periodoId: SCHOOL_YEAR_MONTHS.includes(month as (typeof SCHOOL_YEAR_MONTHS)[number]) ? month : "marzo", anioPlanificacion: schoolCalendarYear(), weeklyOAPlan: [], sessionDates: [], regionCalendario: "antofagasta", jecCalendario: true, fechaInicioPlanificacion: today, fechaFinPlanificacion: today,
    parvulariaJourneyNucleos: [
      initialSubject("parvularia", COURSES.parvularia[0]),
      initialSubject("parvularia", COURSES.parvularia[0]),
      initialSubject("parvularia", COURSES.parvularia[0]),
    ],
    parvulariaJourneyOAIds: [[], [], []],
    parvulariaJourneyOATIds: [[], [], []],
    parvulariaHeterogenea: false, parvulariaSegundoCurso: COURSES.parvularia[1],
    parvulariaMotivoFusion: "", educadoraParvularia: "", asistentesParvularia: "", fechaInicioParvularia: today, fechaFinParvularia: today,
    planningProfile: "experiencia_parvularia",
  })
  const [messages, setMessages] = useState<Message[]>([])
  const [reuseEnabled, setReuseEnabled] = useState(true)
  const [refinement, setRefinement] = useState("")
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [savedPlanningId, setSavedPlanningIdState] = useState("")
  const savedPlanningIdRef=useRef("")
  const savingLock=useRef(false)
  function setSavedPlanningId(id:string){savedPlanningIdRef.current=id;setSavedPlanningIdState(id)}
  const [userId, setUserId] = useState("")
  const [openOA, setOpenOA] = useState(true)
  const [oaQuery, setOAQuery] = useState("")
  const [onlySelectedOA, setOnlySelectedOA] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const generationLock = useRef(false)
  const [generationPhase, setGenerationPhase] = useState<GenerationPhaseState | null>(null)

  const recoverSession = useCallback(async () => {
    try { await supabase.auth.signOut({ scope: "local" }) } catch {}
    router.replace("/login?next=/educador")
  }, [router, supabase])

  useEffect(() => {
    let cancelled = false
    supabase.auth.getUser().then(async ({ data, error }) => {
      if (cancelled) return
      if (error || !data.user) return recoverSession()
      setUserId(data.user.id)
    })
    const { data } = supabase.auth.onAuthStateChange((event) => { if (event === "SIGNED_OUT") router.replace("/login?next=/educador") })
    return () => { cancelled = true; data.subscription.unsubscribe() }
  }, [recoverSession, router, supabase])

  const mode = useMemo(() => PLAN_MODES.find((item) => item.id === planMode) || PLAN_MODES[0], [planMode])
  const subjects = useMemo(() => getAvailableAsignaturas(config.nivel, config.curso), [config.nivel, config.curso])
  const curricularState = useMemo(() => ({ nivel: config.nivel, curso: config.curso, asignatura: config.asignatura }), [config.nivel, config.curso, config.asignatura])
  const isBasicaMedia = config.nivel === "basica" || config.nivel === "media"
  const isParvularia = config.nivel === "parvularia"
  const resource = resourceIntent
  const resourceLabel=resource ? RESOURCE_TEMPLATES[resource].label : ""
  const institutionalMacro = !resource && isBasicaMedia && isSchoolPlanningMacro(config.tiempoPlanificacion)
  const shortChronogram = !resource && isBasicaMedia && isShortSchoolChronogram(config.tiempoPlanificacion)
  const institutionalOutput = institutionalMacro || shortChronogram
  const units = useMemo(() => getPlannerUnits(curricularState), [curricularState])
  const oaOptions = useMemo(() => getPlannerOAOptions(curricularState, config.unidadId || undefined), [curricularState, config.unidadId, institutionalMacro])
  const parvulariaNucleos = useMemo(
    () => isParvularia ? getAvailableAsignaturas("parvularia", config.curso) : [],
    [isParvularia, config.curso]
  )
  const parvulariaJourneyOAOptions = useMemo(
    () => [0, 1, 2].map((index) => {
      if (!isParvularia) return []
      const nucleo = config.parvulariaJourneyNucleos[index] || config.asignatura
      return getPlannerOAOptions({ nivel: "parvularia", curso: config.curso, asignatura: nucleo })
    }),
    [isParvularia, config.curso, config.asignatura, config.parvulariaJourneyNucleos]
  )
  const allParvulariaOAOptions = useMemo(
    () => isParvularia
      ? parvulariaNucleos.flatMap((nucleo) => getPlannerOAOptions({ nivel: "parvularia", curso: config.curso, asignatura: nucleo }))
      : [],
    [isParvularia, config.curso, parvulariaNucleos]
  )
  const parvulariaJourneyOATOptions = useMemo(
    () => [0, 1, 2].map((index) => {
      if (!isParvularia) return []
      const nucleo = config.parvulariaJourneyNucleos[index] || config.asignatura
      return getParvulariaOATForCurso(config.curso, nucleo)
    }),
    [isParvularia, config.curso, config.asignatura, config.parvulariaJourneyNucleos]
  )
  const ambito = useMemo(() => config.nivel === "parvularia" ? getParvulariaAmbitoForCurso(config.curso, config.asignatura) : "", [config.nivel, config.curso, config.asignatura])
  const verification = useMemo(() => getCurriculumVerification(config.nivel, config.curso, config.asignatura), [config.nivel, config.curso, config.asignatura])
  const hasCurriculum = useMemo(() => hasLocalCurriculumForAsignatura(config.nivel, config.curso, config.asignatura), [config.nivel, config.curso, config.asignatura])
  const selectedUnit = units.find((item) => item.id === config.unidadId)
  const selectedOA = (isParvularia ? allParvulariaOAOptions : oaOptions).filter((item) => config.selectedOAIds.includes(item.id))
  const dateStart = isParvularia ? config.fechaInicioParvularia : config.fechaInicioPlanificacion
  const effectiveMonth = !institutionalMacro && /^\d{4}-\d{2}-\d{2}$/.test(dateStart) ? new Date(dateStart+"T12:00:00Z").toLocaleDateString("es-CL",{month:"long",timeZone:"UTC"}) : config.mes
  const dateEnd = config.tiempoPlanificacion==="diaria" ? dateStart : isParvularia ? config.fechaFinParvularia : config.fechaFinPlanificacion
  const availableDates = useMemo(()=>planningDates(dateStart,dateEnd,config.tiempoPlanificacion,{region:config.regionCalendario,commune:config.ciudad,jec:config.jecCalendario,school:isParvularia?undefined:true}),[dateStart,dateEnd,config.tiempoPlanificacion,config.regionCalendario,config.ciudad,config.jecCalendario,isParvularia])
  const sessionDates=useMemo(()=>!isParvularia&&!institutionalMacro?buildLessonSchedule(availableDates,config.sesiones,config.sessionDates):[],[availableDates,config.sesiones,config.sessionDates,isParvularia,institutionalMacro])
  const outputWeeks = useMemo(()=>shortChronogram?buildShortSchoolChronogram(sessionDates,config.selectedOAIds,config.unidadId):config.weeklyOAPlan,[shortChronogram,sessionDates,config.selectedOAIds,config.unidadId,config.weeklyOAPlan])
  const normalizeSearch=(v:string)=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
  const filteredOA=oaOptions.filter(o=>(!onlySelectedOA||config.selectedOAIds.includes(o.id))&&normalizeSearch(`${o.codigoOficial||o.id} ${o.texto}`).includes(normalizeSearch(oaQuery.trim())))
  const periodLabel = getSchoolPlanningPeriodLabel(config.tiempoPlanificacion, config.periodoId, config.mes)
  const weeklyPlanByMonth = config.weeklyOAPlan.reduce<Record<string, SchoolPlanningWeek[]>>((acc, item) => {
    if (!acc[item.month]) acc[item.month] = []
    acc[item.month].push(item)
    return acc
  }, {})
  const latest = [...messages].reverse().find((item) => item.role === "assistant")
  const resultReady = Boolean(latest?.content)

  useEffect(() => {
    setConfig((previous) => {
      if (previous.nivel === "parvularia") {
        const availableNuclei = getAvailableAsignaturas("parvularia", previous.curso)
        const fallbackNucleus = availableNuclei.includes(previous.asignatura)
          ? previous.asignatura
          : availableNuclei[0] || ""
        const parvulariaJourneyNucleos = [0, 1, 2].map((index) => {
          const current = previous.parvulariaJourneyNucleos[index]
          return availableNuclei.includes(current) ? current : fallbackNucleus
        })
        const parvulariaJourneyOAIds = parvulariaJourneyNucleos.map((nucleo, index) => {
          const allowed = new Set(
            getPlannerOAOptions({ nivel: "parvularia", curso: previous.curso, asignatura: nucleo }).map((item) => item.id)
          )
          return (previous.parvulariaJourneyOAIds[index] || []).filter((id) => allowed.has(id))
        })
        const parvulariaJourneyOATIds = parvulariaJourneyNucleos.map((nucleo, index) => {
          const allowed = new Set(getParvulariaOATForCurso(previous.curso, nucleo).map((item) => item.id))
          return (previous.parvulariaJourneyOATIds[index] || []).filter((id) => allowed.has(id))
        })
        return {
          ...previous,
          asignatura: fallbackNucleus,
          unidadId: "",
          selectedOAIds: [...new Set(parvulariaJourneyOAIds.flat())],
          selectedOATIds: [...new Set(parvulariaJourneyOATIds.flat())],
          parvulariaJourneyNucleos,
          parvulariaJourneyOAIds,
          parvulariaJourneyOATIds,
          weeklyOAPlan: [],
        }
      }

      const {unidadId:unitId,selectedOAIds}=selectPlannerScope(previous,previous.tiempoPlanificacion,previous.unidadId,previous.selectedOAIds)
      const selectedSet = new Set(selectedOAIds)
      return {
        ...previous,
        unidadId: unitId,
        selectedOAIds,
        selectedOATIds: [],
        parvulariaJourneyNucleos: ["", "", ""],
        parvulariaJourneyOAIds: [[], [], []],
        parvulariaJourneyOATIds: [[], [], []],
        weeklyOAPlan: previous.weeklyOAPlan.map((week) => ({ ...week, oaIds: week.oaIds.filter((id) => selectedSet.has(id)) })),
      }
    })
  }, [config.nivel, config.curso, config.asignatura, config.tiempoPlanificacion])

  useEffect(() => {
    setOAQuery("");setOnlySelectedOA(false);setOpenOA(true)
  },[config.nivel,config.curso,config.asignatura,config.unidadId])

  useEffect(() => {
    if (!(config.nivel === "basica" || config.nivel === "media") || !isSchoolPlanningMacro(config.tiempoPlanificacion)) {
      if (config.weeklyOAPlan.length) setConfig((previous) => ({ ...previous, weeklyOAPlan: [] }))
      return
    }
    setConfig((previous) => ({
      ...previous,
      weeklyOAPlan: buildSchoolWeekPlan(previous.tiempoPlanificacion, previous.periodoId, previous.mes, previous.weeklyOAPlan, { year: previous.anioPlanificacion, region: previous.regionCalendario, jec: previous.jecCalendario, commune: previous.ciudad }),
    }))
  }, [config.nivel, config.curso, config.asignatura, config.tiempoPlanificacion, config.periodoId, config.mes, config.anioPlanificacion, config.regionCalendario, config.jecCalendario, config.ciudad])

  function selectResource(next:ActiveResourceIntent|null){
    if(next===resourceIntent)return
    setResourceOptions({criteria:4,levels:4,...(next?{formVersion:1 as const,requirements:{}}:{})})
    setConfig(p=>({...p,contexto:""}))
    setResourceIntent(next)
    setStatus("")
    if(next)setConfig(p=>({...plannerHorizonChange(p,"diaria"),planningProfile:PLAN_MODES[0].profile,sesiones:1,weeklyOAPlan:[],sessionDates:[]}))
    else {setPlanMode("clase");setConfig(p=>({...plannerHorizonChange(p,"diaria"),planningProfile:p.nivel==="parvularia"?"experiencia_parvularia":PLAN_MODES[0].profile,sesiones:1}))}
  }
  function selectMode(next: PlanMode) {
    setPlanMode(next.id)
    setResourceIntent(null)
    setConfig((previous) => {
      const nextConfig=plannerHorizonChange(previous,next.horizon)
      return {...nextConfig,planningProfile:previous.nivel==="parvularia"&&["clase","secuencia","unidad"].includes(next.id)?"experiencia_parvularia":next.profile,sesiones:next.sessions}

    })
  }
  function selectLevel(level: NivelKey) {
    if(level===config.nivel)return
    const course = COURSES[level][0]
    const subject = initialSubject(level, course)
    setConfig((previous) => ({
      ...previous,
      nivel: level,
      curso: course,
      asignatura: subject,
      unidadId: "",
      selectedOAIds: [],
      selectedOATIds: [],
      parvulariaJourneyNucleos: level === "parvularia" ? [subject, subject, subject] : ["", "", ""],
      parvulariaJourneyOAIds: [[], [], []],
      parvulariaJourneyOATIds: [[], [], []],
      weeklyOAPlan: [],
      tiempoPlanificacion: level === "parvularia"
        ? (previous.tiempoPlanificacion === "anual" ? "diaria" : previous.tiempoPlanificacion)
        : previous.tiempoPlanificacion,
      fechaFinPlanificacion: plannerEndDate(previous.fechaInicioPlanificacion,previous.tiempoPlanificacion),
      fechaFinParvularia: plannerEndDate(previous.fechaInicioParvularia,previous.tiempoPlanificacion==="anual"?"diaria":previous.tiempoPlanificacion),
      sessionDates: [],
      duracionMinutos: level === "parvularia" ? 30 : 45,
      planningProfile: level === "parvularia" ? "experiencia_parvularia" : mode.profile,
    }))
  }
  function updateCourse(course: string) {
    setConfig((previous) => {
      const subject = initialSubject(previous.nivel, course)
      return {
        ...previous,
        curso: course,
        asignatura: subject,
        unidadId: "",
        selectedOAIds: [],
        selectedOATIds: [],
        parvulariaJourneyNucleos: previous.nivel === "parvularia" ? [subject, subject, subject] : ["", "", ""],
        parvulariaJourneyOAIds: [[], [], []],
        parvulariaJourneyOATIds: [[], [], []],
        weeklyOAPlan: [],
      }
    })
  }
  function changeUnit(id:string) {
    setConfig(p=>{const scope=selectPlannerScope(p,p.tiempoPlanificacion,id,p.selectedOAIds);const allowed=new Set(scope.selectedOAIds);return {...p,...scope,weeklyOAPlan:p.weeklyOAPlan.map(w=>({...w,unitIds:scope.unidadId?[scope.unidadId]:w.unitIds,oaIds:w.oaIds.filter(x=>allowed.has(x))}))}})
    setStatus("")
  }
  function toggleOA(id: string) {
    setConfig((previous) => {
      if (previous.nivel!=="parvularia"&&!getPlannerOAOptions(previous,previous.unidadId||undefined).some(o=>o.id===id)) return previous
      if (previous.selectedOAIds.includes(id)) {
        const nextSelectedOAIds = previous.selectedOAIds.filter((item) => item !== id)
        return {
          ...previous,
          selectedOAIds: nextSelectedOAIds,
          parvulariaJourneyOAIds: previous.parvulariaJourneyOAIds.map((ids) => {
            const next = ids.filter((item) => item !== id)
            if (next.length || !nextSelectedOAIds.length) return next
            return [nextSelectedOAIds[0]]
          }),
          weeklyOAPlan: previous.weeklyOAPlan.map((week) => ({ ...week, oaIds: week.oaIds.filter((item) => item !== id) })),
        }
      }
      const maxOA = previous.nivel === "parvularia"
        ? previous.tiempoPlanificacion === "diaria" ? 3
          : previous.tiempoPlanificacion === "semanal" ? 6
          : previous.tiempoPlanificacion === "quincenal" ? 10
          : previous.tiempoPlanificacion === "mensual" ? 16
          : 30
        : getPlannerOAOptions(previous,previous.unidadId||undefined).length
      if (previous.selectedOAIds.length >= maxOA) return previous
      const firstOA = previous.selectedOAIds.length === 0
      return {
        ...previous,
        selectedOAIds: [...previous.selectedOAIds, id],
        parvulariaJourneyOAIds: firstOA
          ? [[id], [id], [id]]
          : previous.parvulariaJourneyOAIds,
      }
    })
  }
  function updateParvulariaJourneyNucleus(journeyIndex: number, nucleo: string) {
    setConfig((previous) => {
      const nuclei = [...previous.parvulariaJourneyNucleos]
      while (nuclei.length < 3) nuclei.push(previous.asignatura)
      nuclei[journeyIndex] = nucleo

      const journeys = previous.parvulariaJourneyOAIds.map((ids) => [...ids])
      while (journeys.length < 3) journeys.push([])
      journeys[journeyIndex] = []

      const journeyOAT = previous.parvulariaJourneyOATIds.map((ids) => [...ids])
      while (journeyOAT.length < 3) journeyOAT.push([])
      journeyOAT[journeyIndex] = []

      return {
        ...previous,
        parvulariaJourneyNucleos: nuclei.slice(0, 3),
        parvulariaJourneyOAIds: journeys.slice(0, 3),
        parvulariaJourneyOATIds: journeyOAT.slice(0, 3),
        selectedOAIds: [...new Set(journeys.flat())],
        selectedOATIds: [...new Set(journeyOAT.flat())],
      }
    })
  }
  function toggleParvulariaJourneyOA(journeyIndex: number, oaId: string) {
    const allowed = new Set((parvulariaJourneyOAOptions[journeyIndex] || []).map((item) => item.id))
    if (!allowed.has(oaId)) return

    setConfig((previous) => {
      const next = previous.parvulariaJourneyOAIds.map((ids) => [...ids])
      while (next.length < 3) next.push([])
      const current = next[journeyIndex] || []
      next[journeyIndex] = current.includes(oaId)
        ? current.filter((id) => id !== oaId)
        : [...current, oaId]

      return {
        ...previous,
        parvulariaJourneyOAIds: next.slice(0, 3),
        selectedOAIds: [...new Set(next.flat())],
      }
    })
  }
  function toggleParvulariaJourneyOAT(journeyIndex: number, oatId: string) {
    const allowed = new Set((parvulariaJourneyOATOptions[journeyIndex] || []).map((item) => item.id))
    if (!allowed.has(oatId)) return

    setConfig((previous) => {
      const next = previous.parvulariaJourneyOATIds.map((ids) => [...ids])
      while (next.length < 3) next.push([])
      const current = next[journeyIndex] || []
      next[journeyIndex] = current.includes(oatId)
        ? current.filter((id) => id !== oatId)
        : [...current, oatId]

      return {
        ...previous,
        parvulariaJourneyOATIds: next.slice(0, 3),
        selectedOATIds: [...new Set(next.flat())],
      }
    })
  }
  function useSameParvulariaNucleusAndOAForAll() {
    setConfig((previous) => {
      const nucleo = previous.parvulariaJourneyNucleos[0] || previous.asignatura
      const oaIds = [...(previous.parvulariaJourneyOAIds[0] || [])]
      const oatIds = [...(previous.parvulariaJourneyOATIds[0] || [])]
      return {
        ...previous,
        parvulariaJourneyNucleos: [nucleo, nucleo, nucleo],
        parvulariaJourneyOAIds: [[...oaIds], [...oaIds], [...oaIds]],
        parvulariaJourneyOATIds: [[...oatIds], [...oatIds], [...oatIds]],
        selectedOAIds: [...oaIds],
        selectedOATIds: [...oatIds],
      }
    })
  }
  function suggestWeeksFromProgram() {
    const weeklyHours = Number(config.horasSemanales.match(/\d+(?:[.,]\d+)?/)?.[0]?.replace(",",".") || 0)
    if (!weeklyHours || !config.selectedOAIds.length) { setStatus("Selecciona OA y completa las horas semanales."); return }
    const next = suggestCurriculumWeeks(curricularState, config.weeklyOAPlan, config.selectedOAIds, weeklyHours, config.unidadId||undefined)
    if (next.every((w,i)=>w.oaIds.length===config.weeklyOAPlan[i].oaIds.length)) { setStatus("No hay semanas vacías que distribuir, o debes seleccionar un solo módulo de Ciencias para la Ciudadanía."); return }
    setConfig(p=>({...p,weeklyOAPlan:next}))
    setStatus("Propuesta de distribución aplicada a semanas vacías. Revisa y ajusta antes de generar.")
  }
  function changeWeekUnit(weekKey:string,unitId:string) {
    setConfig(p=>({...p,weeklyOAPlan:p.weeklyOAPlan.map(w=>w.key!==weekKey?w:{...w,unitIds:unitId?[unitId]:[],oaIds:w.oaIds.filter(id=>!unitId||getPlannerOAOptions(p,unitId).some(o=>o.id===id))})}))
  }
  function toggleWeekOA(weekKey: string, oaId: string) {
    setConfig((previous) => ({
      ...previous,
      weeklyOAPlan: previous.weeklyOAPlan.map((week) => week.key !== weekKey ? week : {
        ...week,
        oaIds: week.oaIds.includes(oaId) ? week.oaIds.filter((item) => item !== oaId) : previous.selectedOAIds.includes(oaId)&&(!week.unitIds?.length||week.unitIds.some(unit=>getPlannerOAOptions(previous,unit).some(o=>o.id===oaId))) ? [...week.oaIds, oaId] : week.oaIds,
      }),
    }))
  }
  function goTo(target: number) {
    if(generationLock.current||savingLock.current)return
    setStatus("")
    if(target>=2&&resource&&isParvularia)return setStatus("Este documento está disponible para Educación Básica o Media. Selecciona uno de esos niveles o vuelve a Planificación para Parvularia.")
    if (target >= 2 && (!config.curso || !config.asignatura)) return setStatus("Completa el nivel, curso y asignatura.")
    if (target >= 3 && selectedOA.length === 0) return setStatus("Selecciona al menos un Objetivo de Aprendizaje.")
    if (target >= 2 && isBasicaMedia && !config.profesor.trim()) return setStatus("Completa el nombre del docente.")
    if (target >= 2 && institutionalMacro && (!config.profesor.trim() || !config.horasSemanales.trim())) return setStatus("Completa profesor/a y horas semanales para el formato institucional.")
    if (target >= 2 && isParvularia && (!config.educadoraParvularia.trim() || !config.asistentesParvularia.trim() || !config.fechaInicioParvularia)) return setStatus("Completa educadora de párvulos, asistentes y fecha de inicio.")
    if (target >= 2 && isParvularia && config.tiempoPlanificacion !== "diaria" && !config.fechaFinParvularia) return setStatus("Completa la fecha de término del período.")
    if (target >= 2 && !resource && !institutionalMacro) {
      const start = isParvularia ? config.fechaInicioParvularia : config.fechaInicioPlanificacion
      const end = config.tiempoPlanificacion === "diaria" ? start : isParvularia ? config.fechaFinParvularia : config.fechaFinPlanificacion
      if (!planningDates(start, end, config.tiempoPlanificacion, { region: config.regionCalendario, commune: config.ciudad, jec: config.jecCalendario, school: isParvularia ? undefined : true }).length) return setStatus("El período no contiene días lectivos. Selecciona otras fechas.")
    }
    if (target >= 2 && institutionalMacro && !config.weeklyOAPlan.length) return setStatus("El período no contiene semanas lectivas. Revisa el año, mes y calendario regional.")
    if(target>=4&&resource){
      const error=resourceSelectionError(resource,resourceOptions,selectedOA.length)
      if(error)return setStatus(error)
    }
    if (target >= 4 && institutionalMacro) {
      if (!config.weeklyOAPlan.length) return setStatus("El período seleccionado no contiene semanas lectivas.")
      const incomplete = config.weeklyOAPlan.filter((week) => week.oaIds.length === 0 || (!config.unidadId&&units.length>0&&!week.unitIds?.length))
      if (incomplete.length) return setStatus(`Asigna una unidad y al menos un OA a cada semana. Faltan ${incomplete.length} semana(s).`)
    }
    if (target >= 4 && isParvularia && (config.parvulariaJourneyNucleos.some((nucleo) => !nucleo) || config.parvulariaJourneyOAIds.some((ids) => ids.length === 0))) {
      return setStatus("Selecciona un núcleo y al menos un OA para cada una de las tres jornadas parvularias.")
    }
    if(target<4&&resultReady){
      setMessages([]);setSavedPlanningId("");setGenerationPhase(null);setRefinement("")
      setStatus("Puedes modificar los datos y generar una nueva versión.")
    }
    setStep(target)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  function generationPrompt() {
    if (isParvularia) {
      return [
        `Genera la planificación parvularia ${config.tiempoPlanificacion} con los datos y OA/OAT seleccionados en la configuración.`,
        "Entrega tres jornadas completas y distintas, respetando el período, los subniveles y la plantilla institucional.",
        "Cada actividad debe desarrollar preparación, acción infantil, mediación, cierre y evidencia observable (350-650 caracteres).",
        "Prioriza el contexto de la educadora y el juego; no distribuyas por horas ni minutos.",
      ].join("\n")
    }
    if(resource)return `Genera ${resourceLabel} con la plantilla seleccionada y los OA locales. Solicitud: ${resourceRequirementsText(resource,resourceOptions.requirements)}. Observaciones: ${config.contexto.trim()}.`
    if (institutionalOutput) {
      return [
        `Genera el cronograma institucional ${periodLabel} para ${config.curso}, ${config.asignatura}.`,
        `Año: ${shortChronogram?dateStart.slice(0,4):config.anioPlanificacion}. Profesor/a: ${config.profesor}. Horas: ${shortChronogram?config.sesiones+" sesiones de "+config.duracionMinutos+" min":config.horasSemanales}.`,
        `Tipo de planificación: ${mode.label}. Respeta este enfoque en la progresión semanal sin alterar las cuatro columnas del formato institucional.`,
        "Usa exactamente la distribución semanal indicada. Para cada semana incluye todos los OA asignados, indicadores de evaluación observables y objetivos/actividades de clase coherentes con esos OA.",
        "No uses inicio-desarrollo-cierre ni minutos. La salida debe ser la tabla institucional de cuatro columnas requerida para exportar el PDF del colegio.",
        "La distribución semanal de OA y fechas se proporciona en el contexto curricular del servidor.",
        config.contexto.trim() ? `Contexto del docente: ${config.contexto.trim()}` : "",
      ].filter(Boolean).join("\n")
    }
    return [
      `Genera una planificación de tipo “${mode.label}” para ${config.curso}, ${config.asignatura}.`,
      `Debe usar los OA seleccionados y organizar ${config.sesiones} sesión(es) de ${config.duracionMinutos} minutos.`,
      config.contexto.trim() ? `Contexto del docente: ${config.contexto.trim()}` : "Propón un contexto pertinente y aplicable al aula chilena.",
      config.parvulariaHeterogenea ? `Sala heterogénea: ${config.curso} con ${config.parvulariaSegundoCurso}. Motivo: ${config.parvulariaMotivoFusion || "organización pedagógica"}.` : "",
      "Usa únicamente el esquema JSON de planificación diaria: indicadores, objetivo de clase, introducción, desarrollo, finalización, ticket y adaptación NEE. El servidor añade los datos y OA oficiales.",
    ].filter(Boolean).join("\n")
  }
  async function send(text: string, refinementMode = false) {
    if (!text.trim() || generationLock.current || savingLock.current) return
    if(resource){
      if(isParvularia){setStatus("Selecciona Educación Básica o Media para este documento.");return}
      if(!config.profesor.trim()){setStatus("Completa el nombre del docente.");return}
      const error=resourceSelectionError(resource,resourceOptions,selectedOA.length)
      if(error){setStatus(error);return}
    }
    if(!refinementMode&&(selectedOA.length===0||(!resource&&!institutionalMacro&&!availableDates.length)||(institutionalMacro&&(!config.weeklyOAPlan.length||config.weeklyOAPlan.some(w=>!w.oaIds.length||(!config.unidadId&&units.length>0&&!w.unitIds?.length)))))){setStatus("Completa las fechas, unidades y OA antes de generar.");return}
    generationLock.current=true
    setLoading(true)
    setStatus("")
    setGenerationPhase(null)
    setElapsedSeconds(0)
    const userMessage: Message = { role: "user", content: text }
    if(!refinementMode)setSavedPlanningId("")
    setMessages(refinementMode ? [...messages, userMessage] : [userMessage])

    const generationRunId = crypto.randomUUID()
    let finished=false
    const started=Date.now()
    const clock=window.setInterval(()=>setElapsedSeconds(Math.floor((Date.now()-started)/1000)),1000)
    let progressTimer: number | null = null

    const readProgress = async () => {
      if (finished || document.hidden) return
      try {
        const response = await fetch(`/api/agents/educador?runId=${encodeURIComponent(generationRunId)}`, { cache: "no-store" })
        if (!response.ok) return
        const payload = await response.json().catch(() => null)
        const run = payload?.run
        if (!run || finished) return
        setGenerationPhase(previous=>{
          const phaseIndex=Number(run.phase_index||0)
          if(previous&&phaseIndex<previous.phaseIndex)return previous
          return {
          status: run.status==="completed"||run.status==="fallback"?"running":run.status,
          phaseIndex: Number(run.phase_index || 0),
          totalPhases: Number(run.total_phases || 6),
          label: String(run.phase_label || "Procesando"),
          detail: String(run.detail || ""),
        }})
      } catch {
        // La generación principal continúa aunque el indicador de progreso no responda.
      }
    }

    if (generationRunId) {
      setGenerationPhase({
        status: "running",
        phaseIndex: 1,
        totalPhases: 6,
        label: resource?"Validando configuración del documento":"Validando calendario y currículo",
        detail: "Preparando la recuperación curricular y pedagógica.",
      })
      progressTimer = window.setInterval(() => { void readProgress() }, 3000)
    }

    try {
      const response = await fetch("/api/agents/educador", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: refinementMode ? messages.slice(-8) : [],
          forceNewGeneration: !reuseEnabled,
          config: {...config, ...(shortChronogram?{weeklyOAPlan:outputWeeks,anioPlanificacion:Number(dateStart.slice(0,4)),horasSemanales:config.sesiones+" sesiones de "+config.duracionMinutos+" min"}:{}), mes: effectiveMonth, sessionDates, plannerContractVersion: 3},
          outputIntent: resource||"planificacion",
          resourceOptions:resource?normalizeResourceOptions(resourceOptions,resource):undefined,
          generationRunId: generationRunId || undefined,
        }),
      })
      if (response.status === 401) {
        await recoverSession()
        throw new Error("Tu sesión expiró.")
      }
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(typeof data?.error === "string" ? data.error : resource?"No fue posible generar el documento. Tus datos se conservan.":"No fue posible generar la planificación.")

      if(typeof data?.text!=="string"||!data.text.trim())throw new Error("El servidor no devolvió una planificación completa.")
      finished=true
      setGenerationPhase({status:data?.aiFallback?"fallback":"completed",phaseIndex:6,totalPhases:6,label:data?.aiFallback?"Planificación de respaldo lista":resource?"Documento listo":"Planificación lista",detail:"Documento recibido y disponible para revisión."})
      if (data?.aiFallback) {
        setStatus("La planificación se generó con el respaldo seguro. Puedes revisarla, pero EduAI seguirá priorizando el flujo IA + RAG en la próxima generación.")
      }
      if (data?.generationAvoided) setStatus("Documento recuperado de tu biblioteca: se evitó generar nuevamente con IA.")
      else if (data?.learning?.referenceCount) setStatus(`Se aprovecharon ${data.learning.referenceCount} documentos propios como referencia.`)
      setMessages((previous) => [...previous, { role: "assistant", content: data.text, provider: data.provider, webSources: data.parvulariaKnowledge?.webSources?.length ? data.parvulariaKnowledge.webSources : data.optimization?.partial ? latest?.webSources || [] : [], learning: data.learning }])
      setStep(4)
      setRefinement("")
    } catch (error) {
      finished=true
      setGenerationPhase(p=>({...p,status:"failed",phaseIndex:p?.phaseIndex||1,totalPhases:6,label:"No se completó la generación",detail:error instanceof Error?error.message:"Error inesperado"}))
      setStatus(error instanceof Error ? error.message : "Ocurrió un error inesperado.")
    } finally {
      finished=true
      window.clearInterval(clock)
      if (progressTimer !== null) window.clearInterval(progressTimer)
      generationLock.current=false
      setLoading(false)
    }
  }
  function title() { return resource?`${resourceLabel} · ${config.curso} · ${config.asignatura}`:isParvularia ? `Planificación ${config.tiempoPlanificacion} · ${config.curso} · ${config.asignatura} · ${buildParvulariaDateLabel(config.fechaInicioParvularia, config.fechaFinParvularia || config.fechaInicioParvularia)}` : institutionalMacro ? `Cronograma ${config.anioPlanificacion} · ${periodLabel} · ${config.curso} · ${config.asignatura}` : `${mode.label} · ${config.curso} · ${config.asignatura} · ${new Date().toLocaleDateString("es-CL")}` }

  function localDateKey(date = new Date()) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    return local.toISOString().slice(0, 10)
  }

  function folderOrganization() {
    const planningStart =
      isParvularia && /^\d{4}-\d{2}-\d{2}$/.test(config.fechaInicioParvularia)
        ? config.fechaInicioParvularia
        : ""
    const date = planningStart || localDateKey()
    const parsed = new Date(`${date}T12:00:00`)

    return {
      version: 1,
      year: parsed.getFullYear(),
      month: parsed.getMonth() + 1,
      month_label: parsed.toLocaleDateString("es-CL", { month: "long" }),
      date,
      area: config.asignatura || (isParvularia ? "Ámbito sin nombre" : "Sin asignatura"),
      area_kind: isParvularia ? "ambito" : "asignatura",
      date_source: planningStart ? "planning_start" : "saved_on",
    }
  }

  function payload(content: string): SavedPlanningInsert | null {
    if (!userId || !content.trim()) return null
    return {
      user_id: userId, title: title(), course: config.curso, subject: config.asignatura, unit: config.unidadId || "", planning_text: content,
      planning_json: { ...config, ...(shortChronogram?{weeklyOAPlan:outputWeeks,anioPlanificacion:Number(dateStart.slice(0,4)),horasSemanales:config.sesiones+" sesiones de "+config.duracionMinutos+" min"}:{}), mes: effectiveMonth, sessionDates, plannerContractVersion: 3, _eduaiReuse: latest?.learning || null, webSources: latest?.webSources || [], plan_mode: planMode, ...(resource?{outputIntent:resource,resourceOptions:normalizeResourceOptions(resourceOptions,resource)}:{}), title: title(), content, created_at: new Date().toISOString(), folder_organization: folderOrganization() },
      nivel: config.nivel, curso: config.curso, asignatura: config.asignatura, contexto: config.contexto, mes: effectiveMonth,
      unidad_id: config.unidadId, selected_oa_ids: config.selectedOAIds, selected_oat_ids: config.selectedOATIds,
      tiempo_planificacion: config.tiempoPlanificacion, sesiones: config.sesiones, duracion_minutos: config.duracionMinutos, content,
    }
  }
  async function persistPlanning(openEditor = false) {
    if (!latest?.content || savingLock.current || generationLock.current) return
    const data = payload(latest.content)
    if (!data) return setStatus("No se pudo preparar la planificación para guardarla.")
    savingLock.current=true
    setSaving(true); setStatus("")
    try {
      let id = savedPlanningIdRef.current
      if (id) {
        const { data: updated, error } = await supabase.from("saved_plannings").update(data).eq("id", id).eq("user_id", userId).select("id").single()
        if (error) throw error
        if(updated?.id!==id)throw new Error("No se confirmó la actualización del documento.")
      } else {
        const { data: inserted, error } = await supabase.from("saved_plannings").insert(data).select("id").single()
        if (error) throw error
        id = String(inserted?.id || "")
        if (!id) throw new Error("No se confirmó el guardado del documento.")
        setSavedPlanningId(id)
      }
      if (openEditor && id) {
        router.push(`/educador/planificaciones/${id}?edit=1`)
        return
      }
      setStatus("Guardado correctamente en tu Archivo pedagógico. El PDF se descarga por separado.")
    } catch (error) {
      setStatus(`No se pudo guardar: ${error&&typeof error==="object"&&"message" in error?String(error.message):"error desconocido"}`)
    } finally {
      savingLock.current=false
      setSaving(false)
    }
  }
  async function save() { await persistPlanning(false) }
  async function saveAndEdit() { await persistPlanning(true) }
  function institutionalMeta(): SchoolPlanningPdfMeta {
    return {
      year: shortChronogram?Number(dateStart.slice(0,4)):config.anioPlanificacion,
      periodLabel,
      professor: config.profesor,
      subject: config.asignatura,
      hours: shortChronogram?config.sesiones+" sesiones de "+config.duracionMinutos+" min":config.horasSemanales,
      course: config.curso,
      establishment: config.establecimiento,
      city: config.ciudad,
      baseCurricular: `Base curricular utilizada: ${config.asignatura} ${config.curso}, Currículum Nacional MINEDUC. Planificación organizada para ${periodLabel.toLowerCase()} con los OA seleccionados.`,
      schedule: outputWeeks.map((week) => ({ month: week.month, week: week.week, dates: week.dates })),
      oaByWeek: outputWeeks.map((week) => ({
        oas: week.oaIds
          .map((id) => oaOptions.find((oa) => oa.id === id))
          .filter(Boolean)
          .map((oa) => ({ code: oa!.codigoOficial || oa!.id, text: oa!.texto })),
      })),
    }
  }

  async function exportPdf() {
    if (!latest?.content) return
    setExporting(true); setStatus("")
    try {
      if (isParvularia) {
        await exportParvulariaPlanningPdf(latest.content)
      } else if(resource){
        await exportCleanResourcePdf(latest.content)
      } else if (institutionalOutput) {
        await exportSchoolPlanningPdf(institutionalMeta(), latest.content)
      } else {
        await exportCleanClassPlanningPdf(latest.content)
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "No fue posible exportar el PDF.")
    } finally { setExporting(false) }
  }
  function copy() {
    if (!latest?.content) return
    navigator.clipboard.writeText(latest.content).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800) })
  }
  function editPlanning() { if(generationLock.current||savingLock.current)return; setGenerationPhase(null); setMessages([]); setSavedPlanningId(""); setRefinement(""); setStatus("Puedes modificar los datos y generar una nueva versión."); setStep(1); window.scrollTo({ top: 0, behavior: "smooth" }) }

  const stepOne = (
    <div className="space-y-7">
      <div><p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Paso 1</p><h2 className="mt-1 text-2xl font-black">¿Qué deseas planificar?</h2><p className="mt-2 text-sm text-slate-600">{isParvularia?"Planifica experiencias de aprendizaje con la plantilla institucional.":"Selecciona una planificación o un documento pedagógico con formato propio."}</p></div>
      {<div className="rounded-xl border border-slate-300 bg-white p-4"><Label>Tipo de documento</Label><select aria-label="Tipo de documento" value={resource||""} onChange={e=>selectResource(isActiveResourceIntent(e.target.value)?e.target.value:null)} className={inputClass}><option value="">Planificación / cronograma</option>{([["Evaluación y recursos de aula",["rubrica","indicadores","guia","tarea","adaptacion","actividad","secuencia"]],["Proyectos y experiencias",["interdisciplinario","proyecto","efemeride","feria","evento","salida","taller","campana"]]] as const).map(([group,ids])=><optgroup key={group} label={group}>{ids.map(id=><option key={id} value={id}>{RESOURCE_TEMPLATES[id].label}</option>)}</optgroup>)}</select>{resource&&<p className="mt-2 text-sm text-slate-600">{RESOURCE_TEMPLATES[resource].help} Completa el currículo y luego el formulario específico del documento.</p>}</div>}
      {isParvularia&&!resource ? (
        <div className="rounded-3xl border-2 border-rose-300 bg-gradient-to-br from-rose-50 via-white to-amber-50 p-5">
          <div className="flex items-start gap-4"><span className="text-3xl">🌸</span><div><p className="text-lg font-black text-rose-950">Planificación de Educación Parvularia</p><p className="mt-1 text-sm leading-6 text-slate-700">Plantilla institucional basada en BCEP con tres planificaciones diarias independientes dentro del mismo documento. Cada jornada puede usar un núcleo, OA y OAT distintos.</p><p className="mt-2 text-xs font-bold text-rose-800">Tres jornadas pedagógicas por día · sin horas pedagógicas ni bloques por minutos.</p></div></div>
        </div>
      ) : !resource ? (
        <div data-planning-modes className="grid gap-3 md:grid-cols-2 xl:grid-cols-3"><div className="md:col-span-2 xl:col-span-3"><Label>Modalidad de planificación</Label></div>
          {PLAN_MODES.map((item) => <button key={item.id} onClick={() => selectMode(item)} className={`rounded-2xl border-2 p-4 text-left transition ${choiceClass(planMode === item.id)}`}><div className="flex justify-between"><span className="text-2xl">{item.icon}</span><Check selected={planMode === item.id} /></div><p className="mt-3 font-black">{item.label}</p><p className="mt-1 text-sm text-slate-600">{item.detail}</p></button>)}
        </div>
      ) : <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="font-black">{resourceLabel}</p><p className="text-sm text-slate-700">Configura el nivel y la asignatura. El siguiente paso seleccionará los OA.</p>{isParvularia&&<p role="alert" className="mt-2 font-semibold text-amber-800">Este documento está disponible para Educación Básica y Media. Selecciona el nivel correspondiente; Parvularia conserva su formato de planificación.</p>}</div>}
      <div><Label required>Nivel educativo</Label><div className="grid gap-3 md:grid-cols-3">{LEVELS.map((item) => <button key={item.id} onClick={() => selectLevel(item.id)} className={`rounded-2xl border-2 p-4 text-left transition ${choiceClass(config.nivel === item.id, "indigo")}`}><div className="flex justify-between"><span className="text-2xl">{item.icon}</span><Check selected={config.nivel === item.id} color="indigo" /></div><p className="mt-2 font-black">{item.label}</p><p className="mt-1 text-sm text-slate-600">{item.detail}</p></button>)}</div></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div><Label required>Curso o subnivel</Label><select aria-label="Curso o subnivel" value={config.curso} onChange={(e) => updateCourse(e.target.value)} className={inputClass}>{COURSES[config.nivel].map((item) => <option key={item}>{item}</option>)}</select></div>
        <div><Label required>{config.nivel === "parvularia" ? "Núcleo base" : "Asignatura"}</Label><select aria-label="Asignatura o núcleo" value={config.asignatura} onChange={(e) => { const value = e.target.value; setConfig((p) => ({ ...p, asignatura: value, unidadId: "", selectedOAIds: [], selectedOATIds: [], parvulariaJourneyNucleos: p.nivel === "parvularia" ? [value, value, value] : p.parvulariaJourneyNucleos, parvulariaJourneyOAIds: p.nivel === "parvularia" ? [[], [], []] : p.parvulariaJourneyOAIds, parvulariaJourneyOATIds: p.nivel === "parvularia" ? [[], [], []] : p.parvulariaJourneyOATIds, weeklyOAPlan: [] })) }} className={inputClass}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></div>
      </div>
      {!resource&&<div className="grid gap-4 md:grid-cols-3">
        <div><Label>Horizonte</Label><select aria-label="Horizonte" value={config.tiempoPlanificacion} onChange={(e) => setConfig(p=>plannerHorizonChange(p,e.target.value as TiempoPlanificacion))} className={inputClass}><option value="diaria">Diaria</option><option value="semanal">Semanal</option><option value="quincenal">Quincenal</option><option value="mensual">Mensual</option><option value="semestral">Semestral</option>{isBasicaMedia && <option value="anual">Anual</option>}</select></div>
        {!isParvularia && !institutionalMacro && <><div><Label>Sesiones</Label><input type="number" min={1} max={30} value={config.sesiones} onChange={(e) => setConfig((p) => ({ ...p, sesiones: Math.max(1, Math.min(30,Number(e.target.value || 1))) }))} className={inputClass} /></div><div><Label>Minutos por sesión</Label><input type="number" min={15} max={240} step={5} value={config.duracionMinutos} onChange={(e) => setConfig((p) => ({ ...p, duracionMinutos: Math.max(15, Math.min(240, Number(e.target.value || 45))) }))} className={inputClass} /></div></>}
        {institutionalMacro && config.tiempoPlanificacion === "mensual" && <div><Label required>Mes</Label><select aria-label="Período institucional" value={config.periodoId} onChange={(e) => setConfig((p) => ({ ...p, periodoId: e.target.value, mes: e.target.value, weeklyOAPlan: [] }))} className={inputClass}>{SCHOOL_YEAR_MONTHS.map((item) => <option key={item} value={item}>{schoolPlanningMonthLabel(item)}</option>)}</select></div>}
        {institutionalMacro && config.tiempoPlanificacion === "semestral" && <div><Label required>Periodo</Label><select value={config.periodoId} onChange={(e) => setConfig((p) => ({ ...p, periodoId: e.target.value, weeklyOAPlan: [] }))} className={inputClass}>{SCHOOL_SEMESTER_OPTIONS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></div>}
        {institutionalMacro && config.tiempoPlanificacion === "anual" && <div><Label>Periodo</Label><div className="rounded-xl border-2 border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700">Año escolar · marzo a diciembre</div></div>}
      </div>}
      {resource&&<div><Label>Tiempo de ejecución (minutos de referencia)</Label><input type="number" min={15} max={300} value={config.duracionMinutos} onChange={e=>setConfig(p=>({...p,duracionMinutos:Math.max(15,Math.min(300,Number(e.target.value)||45))}))} className={inputClass}/></div>}
      {!resource&&<div className="rounded-2xl border-2 border-slate-300 bg-slate-50 p-4 space-y-3"><p className="font-black">Calendario lectivo chileno</p><div className="grid gap-3 md:grid-cols-2"><div><Label>Región</Label><select value={config.regionCalendario} onChange={e => setConfig(p => ({ ...p, regionCalendario: e.target.value as ChileRegion, weeklyOAPlan: [] }))} className={inputClass}>{CHILE_REGIONS.map(([id,label]) => <option key={id} value={id}>{label}</option>)}</select></div>{!isParvularia && <div><Label>Jornada escolar</Label><select value={config.jecCalendario ? "jec" : "sin-jec"} onChange={e => setConfig(p => ({ ...p, jecCalendario: e.target.value === "jec", weeklyOAPlan: [] }))} className={inputClass}><option value="jec">Con JEC</option><option value="sin-jec">Sin JEC</option></select></div>}{!institutionalMacro && !isParvularia && <><div><Label required>Fecha de inicio</Label><input aria-label="Fecha de inicio" type="date" value={config.fechaInicioPlanificacion} onChange={e => setConfig(p => ({ ...p, fechaInicioPlanificacion: e.target.value, fechaFinPlanificacion: plannerEndDate(e.target.value, p.tiempoPlanificacion) }))} className={inputClass}/></div>{config.tiempoPlanificacion !== "diaria" && <div><Label required>Fecha de término</Label><input aria-label="Fecha de término" type="date" min={config.fechaInicioPlanificacion} value={config.fechaFinPlanificacion} onChange={e => setConfig(p => ({...p, fechaFinPlanificacion: e.target.value}))} className={inputClass}/></div>}</>}</div><p className="text-xs text-slate-600">{schoolCalendarStatus(institutionalMacro ? config.anioPlanificacion : Number((isParvularia ? config.fechaInicioParvularia : config.fechaInicioPlanificacion).slice(0,4)), config.regionCalendario)} Se excluyen fines de semana y feriados.</p><div className="rounded-xl border border-slate-200 bg-white p-3"><p className="text-sm font-bold text-slate-800">{institutionalMacro ? config.weeklyOAPlan.flatMap(w=>w.dates||[]).length : availableDates.length} días lectivos · {institutionalMacro ? config.weeklyOAPlan.length+" semanas" : config.tiempoPlanificacion}</p>{!institutionalMacro&&<div className="mt-2 flex max-h-28 flex-wrap gap-1 overflow-auto">{availableDates.map(date=><span key={date} className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-900">{date.slice(8)}/{date.slice(5,7)}</span>)}</div>}{!institutionalMacro&&!availableDates.length&&<p className="mt-1 text-xs text-amber-800">Revisa las fechas: el período no tiene días lectivos válidos o supera el horizonte.</p>}</div></div>}
      {isParvularia&&!resource && <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-5">
        <div className="mb-4"><p className="font-black text-rose-950">Datos de la plantilla parvularia</p><p className="mt-1 text-sm text-rose-900">Estos datos aparecerán en el encabezado del documento, igual que en la planificación de referencia.</p></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><Label required>Educadora de Párvulos</Label><input value={config.educadoraParvularia} onChange={(e) => setConfig((p) => ({ ...p, educadoraParvularia: e.target.value }))} placeholder="Nombre de la educadora" className={inputClass} /></div>
          <div><Label required>Asistentes de Párvulos</Label><input value={config.asistentesParvularia} onChange={(e) => setConfig((p) => ({ ...p, asistentesParvularia: e.target.value }))} placeholder="Nombres separados por –" className={inputClass} /></div>
          <div><Label required>Fecha de inicio</Label><input type="date" value={config.fechaInicioParvularia} onChange={(e) => { const start = e.target.value; setConfig((p) => ({ ...p, fechaInicioParvularia: start, fechaFinParvularia: plannerEndDate(start, p.tiempoPlanificacion) })) }} className={inputClass} /><p className="mt-1 text-xs font-semibold text-rose-800">La fecha final se calcula automáticamente según el horizonte.</p></div>
          {config.tiempoPlanificacion !== "diaria" ? <div><Label required>Fecha de término (automática)</Label><input type="date" min={config.fechaInicioParvularia || undefined} value={config.fechaFinParvularia} onChange={(e) => setConfig((p) => ({ ...p, fechaFinParvularia: e.target.value }))} className={inputClass} /><p className="mt-1 text-xs text-slate-600">Puedes corregirla manualmente si el calendario institucional lo requiere.</p></div> : <div><Label>Período</Label><div className="rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700">Jornada del día seleccionado · sin horas pedagógicas</div></div>}
        </div>
      </div>}
      {isBasicaMedia&&!institutionalMacro&&<div><Label required>Profesor/a</Label><input aria-label="Profesor o profesora" value={config.profesor} onChange={e=>setConfig(p=>({...p,profesor:e.target.value}))} placeholder="Nombre del docente" className={inputClass}/>{shortChronogram&&<p className="mt-2 text-xs text-slate-600">El documento utiliza el cronograma institucional de cuatro columnas con las fechas seleccionadas.</p>}</div>}
      {institutionalMacro && <div className="rounded-2xl border-2 border-violet-300 bg-violet-50 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-black text-violet-950">Formato institucional Básica–Media</p><p className="mt-1 text-sm text-violet-900">El PDF se generará en A4 horizontal con el cronograma del Colegio Providencia: semana/fecha, OA, indicadores de evaluación y objetivo de la clase.</p></div><span className="rounded-full bg-white px-3 py-1 text-xs font-black text-violet-800 ring-1 ring-violet-300">{periodLabel}</span></div>
        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div><Label required>Profesor/a</Label><input aria-label="Profesor o profesora" value={config.profesor} onChange={(e) => setConfig((p) => ({ ...p, profesor: e.target.value }))} placeholder="Nombre del docente" className={inputClass} /></div>
          <div><Label required>Horas semanales</Label><input aria-label="Horas semanales" value={config.horasSemanales} onChange={(e) => setConfig((p) => ({ ...p, horasSemanales: e.target.value }))} placeholder="Ej.: 4 horas" className={inputClass} /></div>
          <div><Label required>Año</Label><input type="number" min={2020} max={2100} value={config.anioPlanificacion} onChange={(e) => setConfig((p) => ({ ...p, anioPlanificacion: Math.max(2020, Math.min(2100, Number(e.target.value || new Date().getFullYear()))) }))} className={inputClass} /></div>
          <div><Label>Establecimiento</Label><input value={config.establecimiento} onChange={(e) => setConfig((p) => ({ ...p, establecimiento: e.target.value }))} className={inputClass} /></div>
          <div><Label>Ciudad</Label><input value={config.ciudad} onChange={(e) => setConfig((p) => ({ ...p, ciudad: e.target.value }))} className={inputClass} /></div>
        </div>
      </div>}
    </div>
  )

  const stepTwo = (
    <div className="space-y-6">
      <div><p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Paso 2</p><h2 className="mt-1 text-2xl font-black">Currículum y Objetivos de Aprendizaje</h2><p className="mt-2 text-sm text-slate-600">{institutionalMacro ? "Selecciona todos los OA que podrían trabajarse durante el período. En el paso siguiente indicarás exactamente qué OA corresponde a cada semana." : isParvularia ? "Define un núcleo de aprendizaje y uno o más OA oficiales para cada una de las tres planificaciones del día." : "Selecciona el bloque o unidad y al menos un OA."}</p></div>
      <div className={`rounded-2xl border-2 p-4 ${hasCurriculum ? "border-emerald-600 bg-emerald-50" : "border-amber-500 bg-amber-50"}`}><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-black">{hasCurriculum ? "✓ Currículum MINEDUC disponible" : "⚠ Cobertura curricular parcial"}</p><p className="mt-1 text-xs text-slate-700">{config.curso} · {config.asignatura}</p></div>{verification?.sourceUrl && <a href={verification.sourceUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-white px-3 py-2 text-xs font-black text-emerald-800 ring-1 ring-emerald-300">Fuente oficial ↗</a>}</div></div>
      {config.nivel === "parvularia" && <div className="space-y-3 rounded-2xl border-2 border-rose-300 bg-rose-50 p-4">
        <div><p className="text-xs font-black uppercase text-rose-800">Currículum BCEP por jornada</p><p className="mt-1 font-black">Cada planificación del día puede usar un núcleo distinto</p><p className="mt-1 text-sm text-slate-700">Selecciona el núcleo y luego uno o más OA para cada jornada. EduAI conservará esa combinación en diaria, semanal, quincenal, mensual y semestral.</p></div>
        <div className="grid gap-2 md:grid-cols-3"><div className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-rose-200">1 · Mañana · núcleo independiente</div><div className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-rose-200">2 · Intermedia · núcleo independiente</div><div className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-rose-200">3 · Tarde · núcleo independiente</div></div>
      </div>}
      {!isParvularia && <div className="space-y-4">
        <div><Label>Unidad o módulo</Label><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{institutionalMacro&&<button type="button" aria-pressed={!config.unidadId} onClick={()=>changeUnit("")} className={`rounded-xl border p-3 text-left ${choiceClass(!config.unidadId,"indigo")}`}><p className="font-bold">Varias unidades</p><p className="text-xs text-slate-600">OA de todo el período</p></button>}{units.map(item=><button type="button" key={item.id} data-planner-unit={item.id} aria-pressed={config.unidadId===item.id} onClick={()=>changeUnit(item.id)} className={`rounded-xl border p-3 text-left ${choiceClass(config.unidadId===item.id,"indigo")}`}><div className="flex items-start justify-between gap-2"><div><p className="text-sm font-bold">{item.label}</p><p className="mt-1 text-xs text-slate-600">{item.oaIds.length} OA{item.estimatedHours?" · "+item.estimatedHours+" h":item.estimatedWeeks?" · "+item.estimatedWeeks+" semanas":""}</p></div><Check selected={config.unidadId===item.id} color="indigo"/></div></button>)}</div>
        <p className="mt-2 text-xs text-slate-600">Al cambiar de unidad se conservan los OA compartidos; se eliminan únicamente los incompatibles.</p>{selectedUnit?.thematicFocus&&<p className="mt-2 rounded-lg bg-indigo-50 p-2 text-xs leading-relaxed text-indigo-900">{selectedUnit.thematicFocus}</p>}{selectedUnit?.sourceUrl&&<a className="mt-1 inline-block text-xs text-indigo-700 underline" href={selectedUnit.sourceUrl} target="_blank" rel="noreferrer">Programa de la unidad ↗</a>}{config.asignatura==="Inglés"&&<p className="mt-2 text-xs text-slate-600">Los OA de las habilidades lingüísticas pueden repetirse durante el año; cada unidad cambia el tema y la progresión.</p>}</div>
        <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4"><button type="button" aria-expanded={openOA} onClick={()=>setOpenOA(!openOA)} className="flex w-full items-center justify-between gap-3 text-left"><div><p className="font-bold">Objetivos de Aprendizaje</p><p className="text-xs text-slate-600">{selectedOA.length} de {oaOptions.length} seleccionados</p></div><span>{openOA?"−":"+"}</span></button>
        {openOA&&<><div className="my-3 flex flex-wrap items-center gap-2"><input aria-label="Buscar objetivos" value={oaQuery} onChange={e=>setOAQuery(e.target.value)} placeholder="Buscar OA por código o contenido…" className="min-w-0 flex-1 rounded-lg border border-slate-300 p-2 text-sm"/><button type="button" aria-pressed={onlySelectedOA} onClick={()=>setOnlySelectedOA(!onlySelectedOA)} className={`rounded-lg border px-3 py-2 text-xs font-bold ${choiceClass(onlySelectedOA)}`}>Seleccionados</button><button type="button" onClick={()=>setConfig(p=>({...p,selectedOAIds:[...new Set([...p.selectedOAIds,...filteredOA.map(o=>o.id)])]}))} className="rounded-lg border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-800">Marcar visibles</button><button type="button" onClick={()=>setConfig(p=>({...p,selectedOAIds:[],weeklyOAPlan:p.weeklyOAPlan.map(w=>({...w,oaIds:[]}))}))} className="rounded-lg border border-slate-300 px-3 py-2 text-xs">Limpiar</button></div>
        <div className="grid gap-2 max-h-[460px] overflow-y-auto pr-1 md:grid-cols-2">{filteredOA.map(item=>{const selected=config.selectedOAIds.includes(item.id);return <button type="button" key={item.id} data-planner-oa={item.id} aria-pressed={selected} onClick={()=>toggleOA(item.id)} className={`rounded-xl border p-3 text-left ${choiceClass(selected)}`}><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="text-sm font-bold">{item.codigoOficial||item.id}</p><p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-700">{item.texto}</p>{!config.unidadId&&<p className="mt-1 text-xs text-indigo-700">{units.filter(u=>u.oaIds.includes(item.id)).map(u=>u.label).join(" · ")}</p>}</div><Check selected={selected}/></div></button>})}{!filteredOA.length&&<p className="p-3 text-sm text-slate-600">No hay OA que coincidan con la búsqueda.</p>}</div></>}</div>
        {institutionalMacro&&<button type="button" onClick={suggestWeeksFromProgram} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-bold text-white">Sugerir distribución semanal</button>}
      </div>}
      {config.nivel === "parvularia" && <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-black text-rose-950">Núcleo + OA + OAT distintos para cada una de las 3 planificaciones</p>
            <p className="mt-1 text-sm text-rose-900">Cada tarjeta es independiente: escoge su núcleo, sus OA y sus OAT. Los OAT aparecen separados por núcleo transversal.</p>
          </div>
          <button type="button" onClick={useSameParvulariaNucleusAndOAForAll} className="shrink-0 rounded-xl border-2 border-rose-700 bg-white px-4 py-2 text-xs font-black text-rose-800">Copiar Jornada 1 a las 3</button>
        </div>
        <div className="mt-4 grid gap-4 xl:grid-cols-3">
          {[
            "Jornada 1 · Mañana",
            "Jornada 2 · Intermedia",
            "Jornada 3 · Tarde",
          ].map((label, journeyIndex) => {
            const nucleo = config.parvulariaJourneyNucleos[journeyIndex] || config.asignatura
            const ambitoJornada = getParvulariaAmbitoForCurso(config.curso, nucleo)
            const journeyOptions = parvulariaJourneyOAOptions[journeyIndex] || []
            const journeyIds = config.parvulariaJourneyOAIds[journeyIndex] || []
            return (
              <div key={label} className="rounded-2xl border-2 border-rose-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-black text-slate-900">{label}</p>
                  <span className={`rounded-full px-2 py-1 text-[10px] font-black ${journeyIds.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {journeyIds.length} OA
                  </span>
                </div>
                <div className="mt-4">
                  <Label required>Núcleo de aprendizaje</Label>
                  <select value={nucleo} onChange={(e) => updateParvulariaJourneyNucleus(journeyIndex, e.target.value)} className={inputClass}>
                    {parvulariaNucleos.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                  <p className="mt-2 text-[11px] font-bold text-rose-800">{ambitoJornada || "Ámbito no identificado"}</p>
                </div>
                <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                  {journeyOptions.length ? journeyOptions.map((oa) => {
                    const active = journeyIds.includes(oa.id)
                    return (
                      <button
                        key={oa.id}
                        type="button"
                        onClick={() => toggleParvulariaJourneyOA(journeyIndex, oa.id)}
                        className={`w-full rounded-xl border-2 p-3 text-left text-xs transition ${active ? "border-rose-700 bg-rose-100 text-rose-950" : "border-slate-300 bg-white text-slate-700 hover:border-rose-400"}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div><p className="font-black">{oa.codigoOficial || oa.id}</p><p className="mt-1 leading-relaxed">{oa.texto}</p></div>
                          <span className="font-black">{active ? "✓" : "+"}</span>
                        </div>
                      </button>
                    )
                  }) : <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-3 text-xs font-bold text-slate-600">No hay OA disponibles para este núcleo.</div>}
                </div>
                <p className="mt-3 text-[11px] text-slate-600">Debe quedar al menos un OA en esta jornada. Puedes combinar más de uno.</p>
                <details className="group mt-5 overflow-hidden rounded-xl border-2 border-teal-200 bg-teal-50/50">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-3 text-left [&::-webkit-details-marker]:hidden">
                    <div>
                      <p className="text-xs font-black uppercase tracking-wide text-teal-900">OAT / focos transversales</p>
                      <p className="mt-1 text-[11px] text-slate-600">Desplegar para escoger OAT de esta jornada por ámbito y núcleo.</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-white px-2 py-1 text-[10px] font-black text-teal-800 ring-1 ring-teal-200">{config.parvulariaJourneyOATIds[journeyIndex]?.length || 0} OAT</span>
                      <span className="text-sm font-black text-teal-800 transition-transform group-open:rotate-180">⌄</span>
                    </div>
                  </summary>
                  <div className="border-t border-teal-200 p-3">
                    <p className="mb-3 text-[11px] font-semibold text-slate-600">Selecciona primero el ámbito/núcleo transversal y luego marca uno o más OAT.</p>
                    <div className="space-y-2">
                      {Object.entries((parvulariaJourneyOATOptions[journeyIndex] || []).reduce<Record<string, typeof parvulariaJourneyOATOptions[number]>>((groups, oat) => {
                        const key = oat.nucleo || "Núcleo transversal"
                        if (!groups[key]) groups[key] = []
                        groups[key].push(oat)
                        return groups
                      }, {})).map(([oatNucleo, items]) => {
                        const selectedInGroup = items.filter((oat) => config.parvulariaJourneyOATIds[journeyIndex]?.includes(oat.id)).length
                        return (
                          <details key={oatNucleo} className="group/oat overflow-hidden rounded-xl border border-teal-200 bg-white">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 [&::-webkit-details-marker]:hidden">
                              <div className="min-w-0">
                                <p className="truncate text-[11px] font-black uppercase text-teal-900">{items[0]?.ambito || "Desarrollo personal y social"}</p>
                                <p className="mt-0.5 truncate text-xs font-bold text-slate-800">{oatNucleo}</p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                {selectedInGroup > 0 && <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[10px] font-black text-teal-900">{selectedInGroup} sel.</span>}
                                <span className="text-sm font-black text-teal-800 transition-transform group-open/oat:rotate-180">⌄</span>
                              </div>
                            </summary>
                            <div className="space-y-2 border-t border-teal-100 bg-teal-50/40 p-2.5">
                              {items.map((oat) => {
                                const active = config.parvulariaJourneyOATIds[journeyIndex]?.includes(oat.id) || false
                                return (
                                  <button
                                    key={oat.id}
                                    type="button"
                                    onClick={() => toggleParvulariaJourneyOAT(journeyIndex, oat.id)}
                                    className={`w-full rounded-lg border-2 p-2.5 text-left text-xs transition ${active ? "border-teal-700 bg-white text-teal-950" : "border-slate-200 bg-white text-slate-700 hover:border-teal-500"}`}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div><p className="font-black">{oat.description || oat.id}</p><p className="mt-1 leading-relaxed">{oat.label}</p></div>
                                      <Check selected={active} color="teal" />
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                          </details>
                        )
                      })}
                    </div>
                  </div>
                </details>
              </div>
            )
          })}
        </div>
      </div>}
    </div>
  )

  const stepThree = (
    <div className="space-y-6">
      <div><p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Paso 3</p><h2 className="mt-1 text-2xl font-black">{institutionalMacro ? "Distribución semanal de OA" : resource ? `Formulario: ${resourceLabel}` : "Diseño pedagógico"}</h2><p className="mt-2 text-sm text-slate-600">{institutionalMacro ? "Asigna a cada semana el o los OA que se trabajarán. EduAI generará los indicadores de evaluación y los objetivos/actividades de clase de acuerdo con cada OA." : "Escribe el contenido, propósito, situación o recursos disponibles. No necesitas redactar la planificación."}</p></div>
      {resource&&<div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-4" data-resource-form={resource}><p className="font-black">Datos específicos de {resourceLabel.toLowerCase()}</p><p className="text-xs text-slate-600">No incluyas nombres, identificadores ni datos personales de estudiantes. Los datos no confirmados quedarán por confirmar.</p>{(resource==="interdisciplinario"||resource==="proyecto")&&<p className="text-xs font-semibold text-slate-700">Solo los OA de la asignatura principal seleccionada se consideran oficiales y verificados. Las otras asignaturas son referencias de integración.</p>}<div className="grid gap-4 sm:grid-cols-2">{RESOURCE_FORMS[resource].map(f=><label key={f.key} className="block text-sm font-semibold">{f.label}{f.required?" *":""}{f.choices?<select data-resource-field={f.key} data-required={Boolean(f.required)} aria-label={f.label} value={resourceOptions.requirements?.[f.key]||""} onChange={e=>setResourceOptions(p=>({...p,requirements:{...p.requirements,[f.key]:e.target.value}}))} className={inputClass}><option value="">Seleccionar</option>{f.choices.map(c=><option key={c}>{c}</option>)}</select>:<input data-resource-field={f.key} data-required={Boolean(f.required)} aria-label={f.label} maxLength={400} value={resourceOptions.requirements?.[f.key]||""} onChange={e=>setResourceOptions(p=>({...p,requirements:{...p.requirements,[f.key]:e.target.value}}))} placeholder={f.placeholder} className={inputClass}/>}</label>)}</div></div>}
      {resource==="rubrica"&&<div className="grid gap-4 rounded-xl border border-slate-300 bg-slate-50 p-4 sm:grid-cols-2">
        <div><Label>Número de criterios</Label><select aria-label="Número de criterios" value={resourceOptions.criteria} onChange={e=>{setResourceOptions(p=>({...p,criteria:Number(e.target.value)}));setStatus("")}} className={inputClass}>{Array.from({length:RUBRIC_MAX_CRITERIA-RUBRIC_MIN_CRITERIA+1},(_,i)=>i+RUBRIC_MIN_CRITERIA).map(count=><option key={count} value={count}>{count} criterios</option>)}</select></div>
        <div><Label>Niveles de logro</Label><select aria-label="Niveles de logro" value={resourceOptions.levels} onChange={e=>setResourceOptions(p=>({...p,levels:e.target.value==="3"?3:4}))} className={inputClass}><option value={3}>3 niveles</option><option value={4}>4 niveles</option></select></div>
        <p className="text-sm font-bold text-slate-700 sm:col-span-2">Puntaje máximo: {resourceOptions.criteria*resourceOptions.levels} puntos · igual ponderación. Seleccionaste {selectedOA.length} OA.</p>
        {selectedOA.length>resourceOptions.criteria&&<p role="alert" className="text-sm font-semibold text-amber-800 sm:col-span-2">Selecciona al menos un criterio por OA (máximo {RUBRIC_MAX_CRITERIA}) o vuelve al paso 2 para reducir los OA.</p>}
      </div>}
      {resource&&resource!=="rubrica"&&<div className="space-y-3 rounded-xl border border-slate-300 bg-slate-50 p-4">
        <p className="font-black">Cantidad de elementos por tabla</p><p className="text-sm text-slate-600">Puedes dejar que EduAI elija la cantidad o fijar exactamente las filas de cada sección.</p>
        <div className="grid gap-3 sm:grid-cols-2">{RESOURCE_TEMPLATES[resource].sections.map((section,index)=>{
          const key=String(index),minimum=section.oa?Math.max(section.min,selectedOA.length):section.min
          const chosen=resourceOptions.sectionRows?.[key]
          return <label key={section.title} className="block text-sm font-semibold">{section.title}<select aria-label={"Cantidad de "+section.title} value={chosen??""} onChange={e=>{const value=e.target.value;setResourceOptions(p=>{const next={...p.sectionRows};if(value)next[key]=Number(value);else delete next[key];return {...p,sectionRows:next}});setStatus("")}} className={inputClass}><option value="">Automático ({minimum}–{section.max})</option>{chosen!==undefined&&chosen<minimum&&<option value={chosen}>{chosen} filas (insuficiente para los OA)</option>}{Array.from({length:Math.max(0,section.max-minimum+1)},(_,i)=>minimum+i).map(count=><option key={count} value={count}>{count} filas</option>)}</select></label>
        })}</div>
        {resourceSelectionError(resource,resourceOptions,selectedOA.length)&&<p role="alert" className="text-sm font-semibold text-amber-800">{resourceSelectionError(resource,resourceOptions,selectedOA.length)}</p>}
      </div>}
      {!resource&&!isParvularia&&!institutionalMacro&&<div className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><p className="font-bold">Calendario de sesiones</p><p className="mt-1 text-xs text-slate-600">Ajusta la fecha de cada clase dentro del período lectivo. Puedes programar varias sesiones el mismo día.</p><div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{sessionDates.map((date,index)=><label key={index} className="rounded-xl border border-slate-200 bg-white p-2 text-xs font-semibold">Sesión {index+1}<select aria-label={"Fecha sesión "+(index+1)} value={date} onChange={e=>setConfig(p=>({...p,sessionDates:sessionDates.map((d,i)=>i===index?e.target.value:d).sort()}))} className="mt-1 block w-full rounded-lg border border-slate-200 p-2">{availableDates.map(d=><option key={d} value={d}>{new Date(d+"T12:00:00Z").toLocaleDateString("es-CL",{timeZone:"UTC",weekday:"short",day:"numeric",month:"short"})}</option>)}</select></label>)}</div></div>}
      {institutionalMacro && <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 p-3"><p className="text-sm font-bold">{config.weeklyOAPlan.filter(w=>w.oaIds.length&&(config.unidadId||w.unitIds?.length)).length}/{config.weeklyOAPlan.length} semanas configuradas</p><button type="button" onClick={suggestWeeksFromProgram} className="rounded-lg bg-indigo-700 px-3 py-2 text-xs font-bold text-white">Distribuir semanas vacías</button></div>
        {Object.entries(weeklyPlanByMonth).map(([monthName, weeks]) => <div key={monthName} className="overflow-hidden rounded-2xl border-2 border-slate-300">
          <div className="bg-[#fce4d6] px-4 py-3"><p className="font-black">{schoolPlanningMonthLabel(monthName)}</p><p className="text-xs text-slate-700">Selecciona al menos un OA por semana.</p></div>
          <div className="divide-y divide-slate-200">{weeks.map((week) => <div key={week.key} className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-black">Semana {week.week}{week.dates?.length ? ` · ${week.dates.map(d => d.slice(8)).join(", ")} (${week.dates.length} días lectivos)` : ""}</p><span className={`rounded-full px-2.5 py-1 text-xs font-black ${week.oaIds.length ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{week.oaIds.length ? `${week.oaIds.length} OA asignado(s)` : "Falta OA"}</span></div>
            {!config.unidadId&&units.length>0&&<div className="mt-2"><label className="text-xs font-semibold text-slate-700">Unidad de la semana<select aria-label={"Unidad "+week.key} value={week.unitIds?.length===1?week.unitIds[0]:week.unitIds?.length?"__multiple":""} onChange={e=>changeWeekUnit(week.key,e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white p-2 text-xs"><option value="">Selecciona unidad</option>{week.unitIds&&week.unitIds.length>1&&<option value="__multiple" disabled>{units.filter(u=>week.unitIds?.includes(u.id)).map(u=>u.label).join(" + ")}</option>}{units.filter(u=>u.oaIds.some(id=>config.selectedOAIds.includes(id))).map(u=><option key={u.id} value={u.id}>{u.label}</option>)}</select></label></div>}
            <div className="mt-3 flex flex-wrap gap-2">{selectedOA.filter(oa=>config.unidadId||!units.length||week.unitIds?.some(id=>units.find(u=>u.id===id)?.oaIds.includes(oa.id))).map((oa) => { const active = week.oaIds.includes(oa.id); return <button key={oa.id} type="button" onClick={() => toggleWeekOA(week.key, oa.id)} className={`rounded-xl border-2 px-3 py-2 text-left text-xs font-bold transition ${active ? "border-emerald-700 bg-emerald-50 text-emerald-900" : "border-slate-300 bg-white text-slate-700 hover:border-emerald-500"}`}><span className="mr-1">{active ? "✓" : "+"}</span>{oa.codigoOficial || oa.id}</button> })}</div>
          </div>)}</div>
        </div>)}
      </div>}
      <label className="flex items-start gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm">
        <input type="checkbox" checked={reuseEnabled} onChange={(event) => setReuseEnabled(event.target.checked)} className="mt-1" />
        <span><strong>Aprovechar mis documentos guardados</strong><br />Reutiliza versiones compatibles y toma mis trabajos anteriores como referencia. Desactívalo para solicitar una generación nueva.</span>
      </label>
      <div><Label>{resource?"Observaciones adicionales (opcional)":"Contexto, tema o idea central"}</Label><textarea value={config.contexto} onChange={(e) => setConfig((p) => ({ ...p, contexto: e.target.value }))} maxLength={resource?800:undefined} placeholder={resource?"Otros detalles pertinentes, sin información personal de estudiantes.":"Ejemplo: Trabajar los cambios de estación mediante exploración del patio. Hay lupas, cartulinas y elementos naturales."} className={`${inputClass} min-h-[190px] font-normal leading-relaxed`} /></div>
      {config.nivel === "parvularia" && <div className="rounded-2xl border-2 border-cyan-500 bg-cyan-50 p-5"><div className="flex flex-col gap-4 md:flex-row md:justify-between"><div><p className="font-black text-cyan-950">Sala heterogénea o niveles unidos</p><p className="mt-1 text-sm text-cyan-900">En Desarrollo separa las actividades por edad/subnivel, con una secuencia completa y distinta para cada grupo.</p></div><button onClick={() => setConfig((p) => ({ ...p, parvulariaHeterogenea: !p.parvulariaHeterogenea }))} className={`rounded-xl px-5 py-2.5 text-sm font-black ${config.parvulariaHeterogenea ? "bg-cyan-800 text-white" : "bg-white text-cyan-900 ring-2 ring-cyan-400"}`}>{config.parvulariaHeterogenea ? "Activada" : "Activar"}</button></div>{config.parvulariaHeterogenea && <div className="mt-5 grid gap-4 md:grid-cols-2"><div><Label>Segundo subnivel</Label><select value={config.parvulariaSegundoCurso} onChange={(e) => setConfig((p) => ({ ...p, parvulariaSegundoCurso: e.target.value }))} className={inputClass}>{COURSES.parvularia.filter((item) => item !== config.curso).map((item) => <option key={item}>{item}</option>)}</select></div><div><Label>Motivo o contexto</Label><input value={config.parvulariaMotivoFusion} onChange={(e) => setConfig((p) => ({ ...p, parvulariaMotivoFusion: e.target.value }))} placeholder="Ej.: jornada especial o baja asistencia" className={inputClass} /></div></div>}</div>}
    </div>
  )

  const result = latest && <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-700 bg-emerald-50 p-4"><div><p className="text-xs font-black uppercase text-emerald-800">{resource?"Documento generado":"Planificación generada"}</p><p className="mt-1 font-black">{isParvularia ? `Educación Parvularia · ${config.curso}` : `${resourceLabel||mode.label} · ${config.curso}`}</p></div><div className="flex flex-wrap gap-2"><button onClick={editPlanning} disabled={saving} className="rounded-xl border-2 border-slate-700 bg-white px-3 py-2 text-xs font-black">← Editar datos</button>{isParvularia && <button onClick={saveAndEdit} disabled={saving} className="rounded-xl border-2 border-sky-700 bg-sky-700 px-3 py-2 text-xs font-black text-white disabled:opacity-50">{saving ? "Abriendo editor…" : "✏️ Editar planificación"}</button>}{!isParvularia && <button onClick={copy} className="rounded-xl border-2 border-blue-700 bg-white px-3 py-2 text-xs font-black text-blue-800">{copied ? "✓ Copiado" : "📋 Copiar"}</button>}<button onClick={save} disabled={saving} className="rounded-xl border-2 border-emerald-700 bg-white px-3 py-2 text-xs font-black text-emerald-800">{saving ? "Guardando…" : savedPlanningId?"💾 Actualizar guardado":"💾 Guardar"}</button>{savedPlanningId&&<Link href={`/educador/planificaciones/${savedPlanningId}`} className="rounded-xl border-2 border-emerald-700 bg-white px-3 py-2 text-xs font-black text-emerald-800">Ver en Archivo pedagógico</Link>}<button onClick={exportPdf} disabled={exporting} className="rounded-xl border-2 border-amber-700 bg-white px-3 py-2 text-xs font-black text-amber-800">{exporting ? "Exportando…" : "📄 Exportar PDF"}</button></div></div><article className="rounded-3xl border-2 border-slate-300 bg-white p-5 md:p-8">{isParvularia ? <ParvulariaPlanningPreview content={latest.content} /> : institutionalOutput ? <SchoolPlanningPreview meta={institutionalMeta()} content={latest.content} /> : <div className="prose prose-slate max-w-none text-sm prose-h1:text-2xl prose-h2:text-base prose-h3:text-sm prose-headings:text-slate-900 prose-table:text-sm prose-table:border-collapse prose-th:border prose-th:border-slate-300 prose-th:bg-slate-100 prose-th:p-2 prose-td:border prose-td:border-slate-300 prose-td:p-2 prose-td:align-top break-words overflow-x-auto"><ReactMarkdown remarkPlugins={[remarkGfm]}>{latest.content}</ReactMarkdown></div>}{isParvularia && Boolean(latest.webSources?.length) && <div className="mt-5 border-t pt-4"><p className="text-sm font-bold">Fuentes web de inspiración</p><ul className="mt-2 space-y-1 text-xs">{latest.webSources?.filter((source) => source.uri.startsWith("https://")).map((source) => <li key={source.uri}><a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">{source.title}</a></li>)}</ul></div>}{isParvularia && latest.provider && <p className="mt-6 border-t pt-3 text-xs text-slate-500">Generado mediante {latest.provider}</p>}<TrainingFeedback answer={latest.content} prompt={messages.slice(0,messages.indexOf(latest)).reverse().find(m=>m.role==="user")?.content} module="educador" /></article><div className="rounded-2xl border-2 border-indigo-300 bg-indigo-50 p-5"><p className="font-black text-indigo-950">{resource?"Ajustar documento con IA":"Ajustar planificación con IA"}</p><div className="mt-3 flex flex-col gap-3 md:flex-row"><textarea value={refinement} onChange={(e) => setRefinement(e.target.value)} placeholder={isParvularia ? "Ej.: cambia solo los recursos de la jornada 2, o mejora la experiencia de la jornada 1." : "Ej.: reduce la clase a 45 minutos y agrega una actividad experimental."} className={`${inputClass} min-h-[90px] flex-1 font-normal`} /><button onClick={() => send(refinement, true)} disabled={!refinement.trim() || loading} className="rounded-xl bg-indigo-700 px-5 py-3 font-black text-white disabled:bg-slate-400 md:self-end">Aplicar ajuste</button></div></div></div>

  const stepFour = <div className="space-y-6"><div><p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Paso 4</p><h2 className="mt-1 text-2xl font-black">Revisar y generar</h2></div>{!resultReady && <><div className="grid gap-4 rounded-3xl border-2 border-slate-300 bg-slate-50 p-6 md:grid-cols-2"><div><p className="text-xs font-black uppercase text-slate-500">Planificación</p><p className="mt-1 text-lg font-black">{isParvularia ? "🌸 Educación Parvularia" : institutionalMacro ? "🏫 Cronograma institucional" : resourceLabel||`${mode.icon} ${mode.label}`}</p><p className="mt-2 text-sm text-slate-700">{isParvularia ? `${config.tiempoPlanificacion} · ${buildParvulariaDateLabel(config.fechaInicioParvularia, config.fechaFinParvularia || config.fechaInicioParvularia)}` : resource ? `${config.duracionMinutos} minutos de referencia` : institutionalMacro ? `${periodLabel} · ${config.weeklyOAPlan.length} semanas` : buildPlanningHorizonText(config.tiempoPlanificacion, config.sesiones, config.duracionMinutos)}</p>{resource==="rubrica"&&<p className="mt-2 text-sm font-bold">{resourceOptions.criteria} criterios · {resourceOptions.levels} niveles · {resourceOptions.criteria*resourceOptions.levels} puntos</p>}{resource&&resource!=="rubrica"&&<ul className="mt-2 list-disc pl-5 text-xs text-slate-600">{RESOURCE_TEMPLATES[resource].sections.map((section,i)=><li key={section.title}>{section.title}: {resourceOptions.sectionRows?.[String(i)]??"Automático"}</li>)}</ul>}{institutionalMacro && <p className="mt-2 text-xs text-slate-600">{config.profesor} · {config.horasSemanales}</p>}{isParvularia && <p className="mt-2 text-xs text-slate-600">{config.educadoraParvularia} · {config.asistentesParvularia} · 3 jornadas diarias</p>}</div><div><p className="text-xs font-black uppercase text-slate-500">{isParvularia ? "Curso y núcleos" : "Curso y asignatura"}</p><p className="mt-1 font-black">{config.curso}</p>{isParvularia ? <div className="mt-1 space-y-1 text-sm text-slate-700">{config.parvulariaJourneyNucleos.map((nucleo, index) => <p key={index}>J{index + 1}: {nucleo || "Sin núcleo"}</p>)}</div> : <p className="mt-1 text-sm text-slate-700">{config.asignatura}</p>}</div><div><p className="text-xs font-black uppercase text-slate-500">Currículum</p><p className="mt-1 text-sm font-bold">{institutionalMacro ? selectedUnit?.label || "Varias unidades · OA por semana" : selectedUnit?.label || "Sin unidad específica"}</p><p className="mt-2 text-sm text-slate-700">OA: {selectedOA.map((item) => item.codigoOficial || item.id).join(", ")}</p>{institutionalMacro && <p className="mt-2 text-xs text-slate-600">{config.weeklyOAPlan.filter((week) => week.oaIds.length > 0).length}/{config.weeklyOAPlan.length} semanas completas</p>}</div><div><p className="text-xs font-black uppercase text-slate-500">{resource?"Solicitud específica":"Idea central"}</p>{resource&&<p className="mt-1 whitespace-pre-line break-words text-sm text-slate-700">{resourceRequirementsText(resource,resourceOptions.requirements)}</p>}<p className="mt-1 text-sm text-slate-700">{config.contexto.trim() || (resource?"Sin observaciones adicionales.":"La IA propondrá un contexto pertinente.")}</p></div></div><button onClick={() => send(generationPrompt())} disabled={loading || config.selectedOAIds.length === 0 || (isParvularia && (config.parvulariaJourneyNucleos.some((nucleo) => !nucleo) || config.parvulariaJourneyOAIds.some((ids) => ids.length === 0))) || (institutionalMacro && config.weeklyOAPlan.some((week) => week.oaIds.length === 0))} className="w-full rounded-2xl bg-emerald-700 px-6 py-4 font-black text-white shadow-lg hover:bg-emerald-800 disabled:bg-slate-400">{resource?(loading?"Generando documento…":"Generar documento"):(loading ? "Generando planificación…" : "✨ Generar planificación")}</button></>}{generationPhase&&<div className="rounded-2xl border border-emerald-200 bg-white p-5" aria-live="polite"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-bold text-slate-900">{generationPhase.label}</p><p className="text-xs text-slate-600">{generationPhase.detail}</p></div><span className="text-xl font-black text-emerald-800">{generationPhase.status==="failed"?"Detenido":generationProgress(generationPhase.phaseIndex,generationPhase.status,!loading)+"%"}</span></div>{generationPhase.status!=="failed"&&<progress aria-label="Avance de generación" max={100} value={generationProgress(generationPhase.phaseIndex,generationPhase.status,!loading)} className="mt-3 h-3 w-full accent-emerald-600"/>}<p className="mt-2 text-xs text-slate-600">Tiempo transcurrido: {Math.floor(elapsedSeconds/60)} min {elapsedSeconds%60} s · avance por etapas, no tiempo estimado restante.</p>{loading&&isParvularia&&<div className="mt-3 grid gap-1 sm:grid-cols-2">{PARVULARIA_GENERATION_PHASES.map((phase,index)=><p key={phase} className="text-xs text-slate-600">{index+1<generationPhase.phaseIndex?"✓":"○"} {phase}</p>)}</div>}</div>}{resultReady && result}</div>

  const content = step === 1 ? stepOne : step === 2 ? stepTwo : step === 3 ? stepThree : stepFour

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <header className="sticky top-0 z-30 border-b border-slate-300 bg-white/95 shadow-sm backdrop-blur"><div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-3 md:px-6"><div className="flex min-w-0 items-center gap-3"><button onClick={() => router.push("/agentes")} className="flex shrink-0 items-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-xs font-black text-slate-800 hover:border-emerald-600 hover:text-emerald-800"><span aria-hidden="true">←</span><span className="hidden sm:inline">Volver a agentes</span></button><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-xl text-white">🏫</div><div className="min-w-0"><h1 className="truncate font-black">APl — Agente Planificador</h1><p className="truncate text-xs font-medium text-slate-600">Planificaciones con OA MINEDUC · Parvularia, Básica y Media</p></div></div><Link href="/educador/planificaciones" className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-black text-white">🗂️ Ver guardadas</Link></div></header>
      <main className="mx-auto max-w-[1500px] px-4 py-6 md:px-6">
        <nav className="mb-6 overflow-x-auto rounded-2xl border-2 border-slate-300 bg-white p-3"><div className="flex min-w-[680px] gap-2">{STEPS.map((label, index) => { const id = index + 1; const active = step === id; const done = step > id; return <button key={label} onClick={() => goTo(id)} disabled={loading||saving} className={`flex flex-1 items-center gap-3 rounded-xl px-3 py-2.5 text-left ${active ? "bg-emerald-700 text-white" : done ? "bg-emerald-100 text-emerald-950" : "bg-slate-100 text-slate-600"}`}><span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-black ${active ? "bg-white text-emerald-800" : done ? "bg-emerald-700 text-white" : "bg-white"}`}>{done ? "✓" : id}</span><span className="text-sm font-black">{label}</span></button> })}</div></nav>
        {status && <div className={`mb-5 rounded-2xl border-2 px-4 py-3 text-sm font-bold ${status.includes("correctamente") ? "border-emerald-500 bg-emerald-50 text-emerald-950" : "border-amber-500 bg-amber-50 text-amber-950"}`}>{status}</div>}
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <section className="rounded-3xl border-2 border-slate-300 bg-white p-5 shadow-sm md:p-7">{content}{!isParvularia&&!loading&&!resultReady&&step>=2&&/matem[aá]tica|c[aá]lculo|probabilidad|estad[ií]stica/i.test(config.asignatura)&&<PythonMathWorksheet key={config.nivel+config.curso+config.asignatura} objectives={selectedOA.map(o=>({id:o.codigoOficial||o.id,text:o.texto}))} onInsert={text=>setConfig(p=>({...p,contexto:[p.contexto,text].filter(Boolean).join("\n\n")}))}/>} {!resultReady && <div className="mt-8 flex justify-between border-t pt-5"><button onClick={() => goTo(Math.max(1, step - 1))} disabled={step === 1 || loading} className="rounded-xl border-2 border-slate-300 px-5 py-3 text-sm font-black disabled:opacity-30">← Atrás</button>{step < 4 && <button onClick={() => goTo(step + 1)} className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-black text-white">Continuar →</button>}</div>}</section>
          <aside className="xl:sticky xl:top-24 xl:self-start"><div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-slate-900 shadow-sm"><p className="text-xs font-black uppercase tracking-[.18em] text-emerald-700">Resumen</p><h2 className="mt-2 text-lg font-black">{resourceLabel||(isParvularia ? "🌸 Educación Parvularia" : `${mode.icon} ${mode.label}`)}</h2><div className="mt-5 space-y-4 text-sm"><div className="rounded-2xl bg-white border border-slate-200 p-4"><p className="text-xs font-black uppercase text-slate-600">Nivel y curso</p><p className="mt-1 font-black">{config.curso}</p><p className="mt-1 text-slate-600">{config.asignatura}</p></div><div className="rounded-2xl bg-white border border-slate-200 p-4"><p className="text-xs font-black uppercase text-slate-600">{isParvularia ? "Período" : institutionalMacro ? "Periodo" : "Duración"}</p><p className="mt-1 font-black">{isParvularia ? buildParvulariaDateLabel(config.fechaInicioParvularia, config.fechaFinParvularia || config.fechaInicioParvularia) : resource ? `${config.duracionMinutos} min de referencia` : institutionalMacro ? periodLabel : `${config.sesiones} sesión(es) · ${config.duracionMinutos} min`}</p>{isParvularia && <p className="mt-1 text-xs font-bold text-rose-800">3 planificaciones por día</p>}{!resource&&<p className="mt-1 capitalize text-slate-600">{isParvularia ? config.tiempoPlanificacion : institutionalMacro ? `${config.weeklyOAPlan.length} semanas · ${config.anioPlanificacion}` : config.tiempoPlanificacion}</p>}{institutionalMacro && <p className="mt-1 text-xs text-slate-500">{config.profesor || "Profesor por completar"} · {config.horasSemanales || "Horas por completar"}</p>}{isParvularia && <p className="mt-1 text-xs text-slate-500">{config.educadoraParvularia || "Educadora por completar"} · {config.asistentesParvularia || "Asistentes por completar"}</p>}</div><div className="rounded-2xl bg-white border border-slate-200 p-4"><p className="text-xs font-black uppercase text-slate-600">Currículum</p><p className="mt-1 font-black">{isParvularia ? "Núcleo y OA por jornada" : institutionalMacro ? selectedUnit?.label || "Varias unidades" : selectedUnit?.label || "Unidad por definir"}</p><p className="mt-2 text-slate-600">{config.selectedOAIds.length} OA seleccionado(s)</p>{isParvularia && <div className="mt-2 space-y-1 text-xs text-slate-500">{config.parvulariaJourneyNucleos.map((nucleo, index) => <p key={index}>J{index + 1}: {nucleo || "Sin núcleo"} · {config.parvulariaJourneyOAIds[index]?.length || 0} OA · {config.parvulariaJourneyOATIds[index]?.length || 0} OAT</p>)}</div>}{institutionalMacro && <p className="mt-1 text-xs text-slate-500">{config.weeklyOAPlan.filter((week) => week.oaIds.length).length}/{config.weeklyOAPlan.length} semanas con OA</p>}</div><div className={`rounded-2xl border p-4 ${hasCurriculum ? "border-emerald-500 bg-emerald-500/15" : "border-amber-400 bg-amber-400/15"}`}><p className="font-black">{hasCurriculum ? "✓ Currículum disponible" : "⚠ Cobertura parcial"}</p><p className="mt-1 text-xs text-slate-600">Solo se muestran opciones relacionadas con el currículo seleccionado.</p></div></div></div></aside>
        </div>
      </main>
    </div>
  )
}

