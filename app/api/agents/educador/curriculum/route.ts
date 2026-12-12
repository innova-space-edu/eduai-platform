import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getAvailableAsignaturas, getCurriculumVerification, type NivelKey } from "@/lib/mineduc-oa"
import { getPlannerOAOptions, getPlannerSummary, getPlannerUnits, getPlannerSupplementalObjectives, getEnglishStudyProposal, getCurriculumIdentity, resolveCurricularSelection } from "@/lib/planificador-curriculum"

export const runtime = "nodejs"

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const params = req.nextUrl.searchParams
  const nivel = (params.get("nivel") || "basica") as NivelKey
  const curso = params.get("curso") || "1° Básico"
  const asignatura = params.get("asignatura") || "Matemática"
  const unidadId = params.get("unidadId") || undefined
  const state = { nivel, curso, asignatura }

  if (!["parvularia","basica","media"].includes(nivel)) return NextResponse.json({error:"Nivel curricular inválido."},{status:400})
  const selection = resolveCurricularSelection(state,unidadId)
  if (!selection.validUnit) return NextResponse.json({error:"Nivel o unidad curricular inválidos."},{status:400})
  return NextResponse.json({
    ok: true,
    identity: getCurriculumIdentity(state),
    source: "data/mineduc",
    verification: getCurriculumVerification(nivel, curso, asignatura),
    asignaturas: getAvailableAsignaturas(nivel, curso),
    units: getPlannerUnits(state),
    oas: getPlannerOAOptions(state, unidadId),
    summary: getPlannerSummary(state),
    supplemental: getPlannerSupplementalObjectives(state),
    englishStudyProposal: getEnglishStudyProposal(state),
  })
}
