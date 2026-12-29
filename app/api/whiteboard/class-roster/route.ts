import { NextResponse } from "next/server"
import { createClient as createAdminClient } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/server"
import { CLASS_ROSTER_LIMIT, parseRosterScope, readClassRoster } from "@/components/whiteboard/class-roster"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
const NO_CACHE = { "Cache-Control": "private, no-store, max-age=0" }

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user?.email) return NextResponse.json({ error: "Inicia sesión." }, { status: 401, headers: NO_CACHE })

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !serviceKey) throw new Error("Servicio no configurado")
    const admin = createAdminClient(url, serviceKey, { auth: { persistSession: false } })

    // student_roster has no teacher/course membership relation; retain its existing
    // admin_emails authorization. Never grant global student access to ordinary users.
    const { data: membership, error: membershipError } = await admin
      .from("admin_emails").select("email").eq("email", user.email).maybeSingle()
    if (membershipError || !membership) return NextResponse.json({ error: "Este listado institucional requiere acceso autorizado. Puedes usar tu lista privada." }, { status: 403, headers: NO_CACHE })

    const params = new URL(request.url).searchParams
    const scope = parseRosterScope(params.get("course"), params.get("schoolYear"))
    if (!scope) return NextResponse.json({ error: "Selecciona un curso exacto y año válido." }, { status: 400, headers: NO_CACHE })

    // Only active students in one exact course and year; no RUT, contacts or other data.
    const { data, error } = await admin.from("student_roster")
      .select("id,student_name").eq("course", scope.course).eq("school_year", scope.schoolYear)
      .eq("active", true).order("student_name").limit(CLASS_ROSTER_LIMIT + 1)
    if (error) throw error
    if ((data || []).length > CLASS_ROSTER_LIMIT) return NextResponse.json({ error: "El curso supera el límite de 200 estudiantes." }, { status: 422, headers: NO_CACHE })
    return NextResponse.json({ students: readClassRoster((data || []).map(row => ({ id: row.id, name: row.student_name }))) }, { headers: NO_CACHE })
  } catch {
    // Do not log roster content or expose backend/auth details.
    return NextResponse.json({ error: "No fue posible cargar el listado autorizado." }, { status: 503, headers: NO_CACHE })
  }
}
