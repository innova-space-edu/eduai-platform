import { enrichObjective } from "@/lib/curriculum-assessment"
import transversal from "@/data/mineduc/meta/transversal-fg-hc.json"
import englishPrograms from "@/data/mineduc/meta/english-proposals/indicators.json"
import officialPrograms from "@/data/mineduc/meta/official-program-units.json"
import {
  cursoToKey,
  getCurriculumRecord,
  getOAs,
  getParvulariaIntegratedItems,
  getParvulariaAmbitoForCurso,
  getParvulariaOATForCurso,
  normalizeAsignatura,
  type NivelKey,
  type OA,
} from "@/lib/mineduc-oa"

export type TiempoPlanificacion = "diaria" | "semanal" | "quincenal" | "mensual" | "semestral" | "anual"

export interface PlanningHorizonConfig {
  id: TiempoPlanificacion
  label: string
  shortLabel: string
  description: string
  defaultSesiones: number
  minSesiones: number
  maxSesiones: number
  defaultDuracionMinutos: number
  periodOptions: Array<{ id: string; label: string; inicio?: string; fin?: string }>
  expectedStructure: string[]
}

export const PLANNING_HORIZONS: PlanningHorizonConfig[] = [
  {
    id: "diaria",
    label: "Planificación diaria",
    shortLabel: "Diaria",
    description: "Clase específica con inicio, desarrollo, cierre, evaluación y materiales.",
    defaultSesiones: 1,
    minSesiones: 1,
    maxSesiones: 3,
    defaultDuracionMinutos: 90,
    periodOptions: [{ id: "clase", label: "Clase única" }],
    expectedStructure: ["datos generales", "OA", "objetivo de clase", "inicio", "desarrollo", "cierre", "evaluación", "materiales"],
  },
  {
    id: "semanal",
    label: "Planificación semanal",
    shortLabel: "Semanal",
    description: "Secuencia de una semana, distribuida por sesiones y evidencias de avance.",
    defaultSesiones: 3,
    minSesiones: 1,
    maxSesiones: 8,
    defaultDuracionMinutos: 90,
    periodOptions: [{ id: "semana", label: "Semana lectiva" }],
    expectedStructure: ["propósito semanal", "progresión por sesión", "evaluación formativa", "recursos", "evidencias"],
  },
  {
    id: "quincenal",
    label: "Planificación quincenal",
    shortLabel: "Quincenal",
    description: "Experiencias articuladas para dos semanas, con progresión flexible según la jornada y el ritmo del grupo.",
    defaultSesiones: 10,
    minSesiones: 1,
    maxSesiones: 20,
    defaultDuracionMinutos: 0,
    periodOptions: [{ id: "quincena", label: "Quincena" }],
    expectedStructure: ["datos generales", "OA y OAT", "experiencias", "orientaciones", "roles", "recursos", "evaluación"],
  },
  {
    id: "mensual",
    label: "Planificación mensual",
    shortLabel: "Mensual",
    description: "Organización de una unidad o subunidad durante varias semanas.",
    defaultSesiones: 8,
    minSesiones: 4,
    maxSesiones: 24,
    defaultDuracionMinutos: 90,
    periodOptions: [
      { id: "marzo", label: "Marzo" },
      { id: "abril", label: "Abril" },
      { id: "mayo", label: "Mayo" },
      { id: "junio", label: "Junio" },
      { id: "julio", label: "Julio" },
      { id: "agosto", label: "Agosto" },
      { id: "septiembre", label: "Septiembre" },
      { id: "octubre", label: "Octubre" },
      { id: "noviembre", label: "Noviembre" },
      { id: "diciembre", label: "Diciembre" },
    ],
    expectedStructure: ["objetivos del mes", "semanas", "actividades centrales", "evaluaciones", "recursos", "ajustes"],
  },
  {
    id: "semestral",
    label: "Planificación semestral",
    shortLabel: "Semestral",
    description: "Distribución macro del semestre con unidades, OA, semanas, evaluaciones y productos.",
    defaultSesiones: 18,
    minSesiones: 8,
    maxSesiones: 60,
    defaultDuracionMinutos: 90,
    periodOptions: [
      { id: "primer-semestre", label: "Primer semestre · marzo a junio", inicio: "marzo", fin: "junio" },
      { id: "segundo-semestre", label: "Segundo semestre · julio a diciembre", inicio: "julio", fin: "diciembre" },
    ],
    expectedStructure: ["marco semestral", "distribución mensual", "semanas", "OA por tramo", "evaluaciones", "productos", "seguimiento"],
  },
  {
    id: "anual",
    label: "Planificación anual",
    shortLabel: "Anual",
    description: "Vista completa marzo-diciembre con semestres, unidades, OA, hitos y evaluaciones.",
    defaultSesiones: 36,
    minSesiones: 16,
    maxSesiones: 120,
    defaultDuracionMinutos: 90,
    periodOptions: [{ id: "anio-escolar", label: "Año escolar · marzo a diciembre", inicio: "marzo", fin: "diciembre" }],
    expectedStructure: ["visión anual", "primer semestre", "segundo semestre", "unidades", "OA", "evaluaciones", "hitos", "cierre"],
  },
]

export function getPlanningHorizonConfig(tiempo: TiempoPlanificacion): PlanningHorizonConfig {
  return PLANNING_HORIZONS.find((item) => item.id === tiempo) || PLANNING_HORIZONS[0]
}

export function isTiempoPlanificacion(value: unknown): value is TiempoPlanificacion {
  return typeof value === "string" && PLANNING_HORIZONS.some((item) => item.id === value)
}

export function getPlanningPeriodOptions(tiempo: TiempoPlanificacion) {
  return getPlanningHorizonConfig(tiempo).periodOptions
}

export interface PlannerUnit {
  id: string
  label: string
  oaIds: string[]
  kind?: "official_program" | "study_proposal" | "axis" | "module"
  sourceDocument?: string
  sourcePages?: number[]
  estimatedHours?: number
  estimatedWeeks?: number
  sourceUrl?: string
  skillLetters?: string[]
  moduleId?: string
  sourceUnitNumber?: number
  axisName?: string
  thematicFocus?: string
}

export interface PlannerOption {
  id: string
  label: string
  description?: string
  ambito?: string
  nucleo?: string
}

export interface PlannerCurriculumState {
  nivel: NivelKey
  curso: string
  asignatura: string
}

interface RawOAItem {
  id: string
  codigo_oficial?: string
  descripcion: string
  eje?: string
  indicadores?: string[]
}

interface RawUnidad {
  numero?: number
  unidad?: number
  id?: string
  nombre?: string
  titulo?: string
  tipo_agrupacion?: string
  oa: RawOAItem[]
}

interface RawModulo {
  id: string
  nombre: string
  descripcion_modulo?: string
  oa: RawOAItem[]
}

interface RawParvNucleo {
  nombre: string
  oa_transversales?: RawOAItem[]
  oa_contenido?: RawOAItem[]
}

interface RawParvAmbito {
  nombre: string
  nucleos: RawParvNucleo[]
}

interface StandardCurriculumFile {
  metadata?: Record<string, unknown>
  objetivos_habilidad?: unknown[]
  objetivos_actitud?: unknown[]
  unidades?: RawUnidad[]
  modulos?: RawModulo[]
  estructura_planificacion?: {
    tipo?: string
    modulos_disponibles?: string[]
    sugerencia_uso?: string
  }
  usa_base_compartida?: string
}

interface ParvulariaCurriculumFile {
  metadata?: Record<string, unknown>
  ambitos: RawParvAmbito[]
}

export function getCurriculumIdentity({ nivel, curso, asignatura }: PlannerCurriculumState) {
  const cursoKey = cursoToKey(curso)
  const asigKey = normalizeAsignatura(asignatura, nivel)
  return { cursoKey, asigKey, mapKey: `${nivel}|${cursoKey}|${asigKey}` }
}

function getUnidadNumero(unidad: RawUnidad): number | string | undefined {
  return unidad.numero ?? unidad.unidad
}

function getUnidadNombre(unidad: RawUnidad): string {
  return unidad.nombre ?? unidad.titulo ?? ""
}

function getUnidadId(unidad: RawUnidad): string {
  return unidad.id || `u${String(getUnidadNumero(unidad) ?? "").trim()}`
}

type EnglishProposal = { document: {filename:string;pages:number;sha256:string}; canonicalCompatibility:string; units:Array<{number:number;name:string;sourcePages:number[];expectedOA:number;indicators:Array<{oa:number;indicador:string;pagina:number}>}> }
export function getEnglishStudyProposal(state: PlannerCurriculumState): EnglishProposal | null {
  const subject = state.asignatura.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  if (!/\bingles\b/.test(subject)) return null
  return (englishPrograms.programs as Record<string,EnglishProposal>)[cursoToKey(state.curso)] || null
}
export function getPlannerUnits(state: PlannerCurriculumState): PlannerUnit[] {
  const record = getCurriculumRecord(state.nivel, state.curso, state.asignatura)
  if (!record) return []

  if (record.kind === "parvularia") {
    const raw = record.raw as ParvulariaCurriculumFile
    const nucleoNormalizado = normalizeAsignatura(state.asignatura, "parvularia")

    for (const ambito of raw.ambitos || []) {
      for (const nucleo of ambito.nucleos || []) {
        if (normalizeAsignatura(nucleo.nombre, "parvularia") !== nucleoNormalizado) continue

        const oaIds = getParvulariaIntegratedItems(state.curso).filter(item=>normalizeAsignatura(item.nucleo||"", "parvularia")===nucleoNormalizado).map(item=>item.id)
        const courseKey = cursoToKey(state.curso)

        return [
          {
            id: `parv-${courseKey}-${nucleoNormalizado.toLowerCase().replace(/\s+/g, "-")}`,
            label: `${state.curso} · ${ambito.nombre} · ${nucleo.nombre}`,
            oaIds,
          },
        ]
      }
    }

    return []
  }

  const raw = record.raw as StandardCurriculumFile
  const english = getEnglishStudyProposal(state)
  if (english?.canonicalCompatibility === "numeracion_compatible_revisar_texto") {
    const all = getOAs(state.nivel, state.curso, state.asignatura)
    const byNumber = new Map(all.map(oa => [Number(oa.codigoOficial?.match(/\d+$/)?.[0]), oa.id]))
    if (english.units.every(u => u.expectedOA === all.length && u.indicators.every(x=>byNumber.has(x.oa)))) {
      return english.units.map(u=>({
        id:"propuesta-ingles-u"+u.number, label:"Unidad "+u.number+" · "+u.name+" (propuesta MINEDUC)",
        oaIds:u.indicators.map(x=>byNumber.get(x.oa)!), kind:"study_proposal",
        sourceDocument:english.document.filename, sourcePages:u.sourcePages
      }))
    }
  }

  const program = (officialPrograms.programs as Record<string, {
    sourceUrl: string
    sourcePages?: number[]
    units: Array<{ id: string; number: number; name: string; oaCodes: string[]; skillLetters: string[]; estimatedHours?:number; estimatedWeeks?:number; sourcePages?:number[]; sourceUnitNumber?:number; axisName?:string; sourceUrl?:string; moduleId?:string; thematicFocus?:string }>
  }>)[record.sourceFile]
  if (program) {
    const all = getOAs(state.nivel, state.curso, state.asignatura)
    const byCode = new Map(all.map(oa => [oa.codigoOficial, oa.id]))
    // Never expose a partially resolved mapping as an official program.
    if (program.units.length > 0 && new Set(program.units.flatMap(unit => unit.oaCodes)).size === byCode.size && program.units.every(unit => unit.oaCodes.length > 0 && unit.oaCodes.every(code => byCode.has(code)))) {
      return program.units.map(unit => ({
        id: unit.id,
        label: unit.axisName ? `${unit.axisName} · Unidad ${unit.sourceUnitNumber ?? unit.number} · ${unit.name}` : unit.name === `Unidad ${unit.number}` ? unit.name : `Unidad ${unit.number} · ${unit.name}`,
        oaIds: unit.oaCodes.map(code => byCode.get(code)!),
        kind: "official_program",
        sourceUrl: unit.sourceUrl || program.sourceUrl,
        skillLetters: unit.skillLetters,
        moduleId: unit.moduleId,
        sourceUnitNumber: unit.sourceUnitNumber,
        axisName: unit.axisName,
        thematicFocus: unit.thematicFocus,
        sourcePages: unit.sourcePages || program.sourcePages,
        estimatedHours: unit.estimatedHours,
        estimatedWeeks: unit.estimatedWeeks,
      }))
    }
  }

  if (record.sharedBaseKey) {
    const sharedOAs = getOAs(state.nivel, state.curso, state.asignatura)
    const grouped = new Map<string, PlannerUnit>()

    for (const oa of sharedOAs) {
      const id = oa.unidadId || "modulo"
      const prev = grouped.get(id)

      if (prev) {
        if (!prev.oaIds.includes(oa.id)) prev.oaIds.push(oa.id)
      } else {
        grouped.set(id, {
          id,
          label: oa.unidadNombre || id,
          oaIds: [oa.id],
        })
      }
    }

    return [...grouped.values()]
  }

  if (raw.unidades?.length) {
    return raw.unidades.map((unidad) => {
      const numero = getUnidadNumero(unidad)
      const nombre = getUnidadNombre(unidad)

      return {
        id: getUnidadId(unidad),
        label: unidad.tipo_agrupacion === "eje_curricular" || getUnidadId(unidad).startsWith("eje-")
          ? `Eje · ${nombre} (unidad oficial pendiente)`
          : `Agrupación · ${nombre} (unidad oficial pendiente)`,
        oaIds: (unidad.oa || []).map((item) => item.id),
        kind: "axis",
      }
    })
  }

  if (raw.modulos?.length) {
    return raw.modulos.map((modulo) => ({
      id: modulo.id,
      label: `Módulo · ${modulo.nombre}`,
      oaIds: (modulo.oa || []).map((item) => item.id),
    }))
  }

  return []
}

// En Parvularia el selector principal queda estrictamente acotado al Ámbito/Núcleo elegido.
// Los núcleos de Desarrollo Personal y Social devuelven sus OAT como objetivos principales;
// los otros núcleos devuelven sus OA de contenido. Los OAT complementarios se eligen aparte.
export function getPlannerOAOptions(state: PlannerCurriculumState, selectedUnitId?: string): OA[] {
  if (state.nivel === "parvularia") {
    const target = normalizeAsignatura(state.asignatura, "parvularia")
    return getParvulariaIntegratedItems(state.curso).filter(
      (item) => normalizeAsignatura(item.nucleo || "", "parvularia") === target
    )
  }

  const all = getOAs(state.nivel, state.curso, state.asignatura)
  if (!selectedUnitId) return all
  const selected = getPlannerUnits(state).find(unit => unit.id === selectedUnitId)
  if (selected) {
    const ids = new Set(selected.oaIds)
    return all.filter(oa => ids.has(oa.id)).map(oa=>{
      if (selected.kind !== "study_proposal" && selected.kind !== "official_program") return oa
      const indicators = (oa.indicadoresDetalle || []).filter(i=>!i.unidadId || i.unidadId===selectedUnitId)
      return {...oa, indicadoresDetalle:indicators, indicadores:indicators.map(i=>i.texto)}
    })
  }
  // Compatibility with previously saved selections by curricular axis.
  return all.filter((oa) => oa.unidadId === selectedUnitId)
}

export function getParvulariaAmbito(curso: string, asignatura: string): string {
  return getParvulariaAmbitoForCurso(curso, asignatura)
}

export function getParvulariaOAT(curso: string, asignatura: string): PlannerOption[] {
  return getParvulariaOATForCurso(curso, asignatura)
}

export function buildSelectedOAContext(
  state: PlannerCurriculumState,
  selectedOAIds: string[] = [],
  selectedUnitId?: string
) {
  const oaOptions = getPlannerOAOptions(state, selectedUnitId)
  const picked = selectedOAIds.length
    ? oaOptions.filter((oa) => selectedOAIds.includes(oa.id))
    : oaOptions

  if (!picked.length) return ""

  const units = getPlannerUnits(state)
  const unit = units.find((u) => u.id === selectedUnitId)

  const lines = picked.map((oa) => {
    const extra: string[] = []
    if (oa.codigoOficial) extra.push(oa.codigoOficial)
    if (oa.unidadNombre) extra.push(oa.unidadId?.startsWith("eje-") ? `Eje curricular: ${oa.unidadNombre}` : `Agrupación curricular: ${oa.unidadNombre}`)
    if (oa.ambito) extra.push(`Ámbito: ${oa.ambito}`)
    if (oa.nucleo) extra.push(`Núcleo: ${oa.nucleo}`)
    if (oa.verificationStatus !== "verificado_oficial") {
      extra.push(oa.verificationLabel || "Pendiente de verificación oficial")
    }

    const indicators = (oa.indicadoresDetalle || []).map(i => `  - ${i.texto} (${i.origen})`)
    const thinking = oa.pensamiento ? `  Bloom (propuesta pendiente de revisión): inferior=${oa.pensamiento.ordenInferior.join(", ") || "no explícito"}; superior=${oa.pensamiento.ordenSuperior.join(", ") || "no explícito"}; dominio=${oa.pensamiento.dominio}` : ""
    return [`- ${oa.id}: ${oa.texto}${extra.length ? ` [${extra.join(" · ")}]` : ""}`, thinking, ...indicators].filter(Boolean).join("\n")
  })

  return [
    unit ? `AGRUPACIÓN SELECCIONADA: ${unit.label}` : "",
    unit?.sourceDocument ? `PROPUESTA CURRICULAR MINEDUC: ${unit.sourceDocument}, páginas ${unit.sourcePages?.join(", ")}. No es una unidad normativa obligatoria.` : "",
    unit?.sourceUrl ? `PROGRAMA OFICIAL MINEDUC (propuesta de planificación, no unidad normativa obligatoria): ${unit.sourceUrl}${unit.sourcePages?.length ? `; páginas ${unit.sourcePages.join(", ")}` : ""}` : "",
    unit?.thematicFocus ? `ENFOQUE TEMÁTICO DEL PROGRAMA (síntesis): ${unit.thematicFocus}` : "",
    unit?.estimatedHours ? `TIEMPO ESTIMADO POR EL PROGRAMA: ${unit.estimatedHours} horas pedagógicas.` : "",
    unit?.estimatedWeeks ? `TIEMPO ESTIMADO POR EL PROGRAMA: ${unit.estimatedWeeks} semanas.` : "",
    unit?.skillLetters?.length ? `HABILIDADES DEL PROGRAMA (códigos de letra): ${unit.skillLetters.join(", ")}` : "",
    unit?.kind === "axis" ? "La unidad oficial del programa no está verificada; no presentar este eje como unidad oficial." : "",
    `OA SELECCIONADOS (${picked.length}):`,
    ...lines,
  ]
    .filter(Boolean)
    .join("\n")
}

export function buildPlanningHorizonText(
  tiempo: TiempoPlanificacion,
  sesiones?: number | string,
  duracion?: number | string,
  periodoLabel?: string
) {
  const sesionesNum = Number(sesiones || 0)
  const duracionNum = Number(duracion || 0)
  const config = getPlanningHorizonConfig(tiempo)

  const extra = [
    periodoLabel ? `Periodo: ${periodoLabel}.` : "",
    sesionesNum > 0 ? `Cantidad de sesiones estimadas: ${sesionesNum}.` : "",
    duracionNum > 0 ? `Duración referencial por sesión: ${duracionNum} minutos.` : "",
    config.expectedStructure.length ? `Debe incluir: ${config.expectedStructure.join(", ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ")

  return `${config.label}: ${config.description}${extra ? ` ${extra}` : ""}`
}

export function hasLocalCurriculum(state: PlannerCurriculumState) {
  return getPlannerOAOptions(state).length > 0
}


// Shared normative objectives are kept separate from content OA and from program-unit mappings.
export function getPlannerSupplementalObjectives(state: PlannerCurriculumState) {
  const record = getCurriculumRecord(state.nivel, state.curso, state.asignatura)
  const empty = { habilidades: [] as unknown[], actitudes: [] as unknown[], oat: [] as unknown[], actitudesComunes: [] as unknown[], estado: "sin_registro" }
  if (!record || record.kind === "parvularia") return empty
  const raw = record.raw as StandardCurriculumFile
  const course = cursoToKey(state.curso)
  const primary = ["1B", "2B", "3B", "4B", "5B", "6B"].includes(course)
  const middle = ["7B", "8B", "1M", "2M"].includes(course)
  const senior = ["3M", "4M"].includes(course)
  const slug = record.sourceFile.split("/").pop()?.replace(/\.json$/, "") || ""
  const subject = ["biologia", "fisica", "quimica"].includes(slug) && middle ? "ciencias_naturales" : slug
  const shared = (transversal.actitudes_asignatura_7b_2m as Record<string, unknown[]>)[subject] || []
  const sharedPrimary = (transversal.actitudes_asignatura_1b_6b as Record<string, unknown[]>)[subject] || []
  const primaryAttitudes = primary && (subject !== "ingles" || ["5B","6B"].includes(course)) ? sharedPrimary : []
  const enrich = (list: unknown[]) => list.map((value) => {
    if (!value || typeof value !== "object") return value
    const item = value as { id?: string; descripcion?: string; texto?: string; codigo_oficial?: string; indicadores?: string[] }
    const description = item.descripcion || item.texto
    if (!item.id || !description) return value
    return { ...item, ...enrichObjective({ ...item, id: item.id, descripcion: description }, record.sourceFile) }
  })
  const previousAttitudes = raw.objetivos_actitud || []
  const normalizedText=(a:unknown)=>{const x=a as {texto?:string;descripcion?:string};return (x.texto || x.descripcion || "").normalize("NFC").toLowerCase().replace(/[.\s]+/g," ").trim()}
  // Keep prior objective IDs when the literal attitude is the same; retain unmatched legacy items explicitly.
  const mergeAttitudes=(reference:unknown[])=>reference.length ? [...reference.map(a=>{const match=previousAttitudes.find(p=>normalizedText(p)===normalizedText(a));return match ? {...(a as object),...(match as object)} : a}),...previousAttitudes.filter(p=>!reference.some(a=>normalizedText(a)===normalizedText(p))).map(p=>({...p as object,estado_revision:"preexistente_pendiente_cotejo"}))] : previousAttitudes
  return {
    habilidades: enrich(raw.objetivos_habilidad || []),
    actitudes: enrich(middle && shared.length ? shared : mergeAttitudes(primaryAttitudes)),
    oat: enrich(primary ? transversal.oat_1b_6b : middle ? transversal.oat_7b_2m : []),
    actitudesComunes: enrich(senior ? transversal.actitudes_comunes_3m_4m : []),
    estado: transversal.estado,
  }
}

export function getPlannerSummary(state: PlannerCurriculumState) {
  const units = getPlannerUnits(state)
  const oas = getPlannerOAOptions(state)

  return {
    hasCurriculum: oas.length > 0,
    units: units.length,
    oas: oas.length,
  }
}


// Shared deterministic context for every pedagogical consumer; do not duplicate canonical OA.
export function getCurriculumSnapshot(state: PlannerCurriculumState) {
  return { identity: getCurriculumIdentity(state), units: getPlannerUnits(state),
    objectives: getPlannerOAOptions(state), supplemental: getPlannerSupplementalObjectives(state),
    englishProposal: getEnglishStudyProposal(state) }
}

export function resolveCurricularSelection(state: PlannerCurriculumState, unitId?: string, identifiers: string[] = []) {
  const units = getPlannerUnits(state)
  const all = getPlannerOAOptions(state)
  const unit = units.find(u => u.id === unitId)
  const scoped = unitId ? getPlannerOAOptions(state, unitId) : all
  // Old saved axis/module IDs remain accepted if they really exist in the same subject.
  const validUnit = !unitId || !!unit || all.some(o => o.unidadId === unitId)
  const byId = new Map(scoped.flatMap(o => [[o.id,o], ...(o.codigoOficial ? [[o.codigoOficial,o] as [string,OA]] : [])] as [string,OA][]))
  const picked = identifiers.length ? [...new Map(identifiers.flatMap(id => {
    const oa = byId.get(id)
    return oa ? [[oa.id,oa] as const] : []
  })).values()] : []
  return { unit, validUnit, all: scoped, picked, invalidIds: identifiers.filter(id => !byId.has(id)) }
}

export function buildCurriculumSequence(state: PlannerCurriculumState, selectedIds: string[] = [], unitId?: string) {
  const all = getPlannerOAOptions(state)
  const byId = new Map(all.map(o => [o.id,o]))
  const ids = new Set(selectedIds)
  const units = getPlannerUnits(state).filter(u => (!unitId || u.id===unitId) && (!ids.size || u.oaIds.some(id=>ids.has(id))))
  return units.length ? ["SECUENCIA DEL PROGRAMA (orientativa; no convierte unidades en obligaciones normativas):",
    ...units.map(u => "- "+u.label+": "+u.oaIds.filter(id=>!ids.size||ids.has(id)).map(id=>byId.get(id)?.codigoOficial||id).join(", ")+
      (u.estimatedHours ? "; "+u.estimatedHours+" horas pedagógicas" : u.estimatedWeeks ? "; "+u.estimatedWeeks+" semanas" : "; duración no documentada")+
      (u.sourceUrl ? "; fuente "+u.sourceUrl+(u.sourcePages?.length?" pp. "+u.sourcePages.join(","):"") : "")+
      (u.skillLetters?.length ? "; habilidades "+u.skillLetters.join(", ") : "")+(u.thematicFocus?"; enfoque "+u.thematicFocus:"")),
    "Los módulos de Ciencias para la Ciudadanía son alternativas; no asignar automáticamente los cuatro a un año."
  ].join("\n") : ""
}

export function buildSupplementalCurriculumContext(state: PlannerCurriculumState) {
  const supplemental = getPlannerSupplementalObjectives(state)
  const groups = [["Habilidades",supplemental.habilidades],["Actitudes",supplemental.actitudes],["OAT",supplemental.oat],["Actitudes comunes",supplemental.actitudesComunes]] as const
  const lines = groups.flatMap(([label,items]) => items.length ? [label+":", ...items.map(value => {
    const x = value as {id?:string;codigo_oficial?:string;texto?:string;descripcion?:string}
    return "- "+(x.codigo_oficial||x.id||"")+": "+(x.descripcion||x.texto||"")
  })] : [])
  return lines.length ? ["OBJETIVOS COMPLEMENTARIOS DEL CATÁLOGO (cotejo y asociación por unidad aún parciales; elegir solo los pertinentes):",...lines].join("\n") : ""
}

// Suggest a distribution, never overwrite teacher assignments. Relative weighting when exact
// durations are unavailable or the period is shorter than the program; dates come from school calendar.
export function suggestCurriculumWeeks<T extends {oaIds:string[];dates?:string[];unitIds?:string[]}>(state: PlannerCurriculumState, weeks:T[], selectedIds:string[], weeklyHours:number, unitId?:string): T[] {
  if (!weeks.length || !Number.isFinite(weeklyHours) || weeklyHours<=0) return weeks
  const selected = new Set(selectedIds)
  let units = getPlannerUnits(state).filter(u=>!unitId||u.id===unitId)
  units = units.filter(u=>u.oaIds.some(id=>selected.has(id)))
  if (!units.length) return weeks
  // CPC: require an explicit teacher selection confined to a single module if suggesting automatically.
  const modules = new Set(units.map(u=>u.moduleId).filter(Boolean))
  if (modules.size>1) return weeks
  const weights = units.map(u=>u.estimatedHours || (u.estimatedWeeks ? u.estimatedWeeks*weeklyHours : weeklyHours))
  const total = weights.reduce((a,b)=>a+b,0)
  const capacities = weeks.map(w=>w.dates?.length ? w.dates.length/5*weeklyHours : weeklyHours)
  const capacity = capacities.reduce((a,b)=>a+b,0)
  let elapsed=0
  return weeks.map((week,i)=>{
    const start=elapsed/capacity*total
    elapsed+=capacities[i]
    const end=elapsed/capacity*total
    if(week.oaIds.length) return week
    let cursor=0
    const assigned=units.filter((unit,j)=>{
      const from=cursor;cursor+=weights[j]
      return cursor>start+1e-9 && from<end-1e-9
    })
    const ids=assigned.flatMap(unit=>unit.oaIds.filter(id=>selected.has(id)))
    return {...week,oaIds:[...new Set(ids)],unitIds:assigned.map(u=>u.id)}
  })
}
