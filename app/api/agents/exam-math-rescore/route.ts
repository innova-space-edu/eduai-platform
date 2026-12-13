import { NextResponse } from "next/server"

// EXAM_MATH_RESCORE_RETIRED_V1: never award full credit by matching the last number.
// The official grading and teacher review paths remain authoritative. No service-role client,
// submission lookup, student data or grade mutation is permitted through this legacy endpoint.
export async function POST() {
  return NextResponse.json({success:false,changed:false,requiresTeacherReview:true,error:"La recalificación automática por coincidencia numérica fue retirada. Usa la revisión docente del procedimiento."},{status:410})
}
