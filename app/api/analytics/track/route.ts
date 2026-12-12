import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createClient as createServiceClient } from "@supabase/supabase-js"
import { resolveAnalyticsModule } from "@/lib/admin/analytics-catalog"

export const runtime = "nodejs"
export const maxDuration = 15

const EVENT_TYPES = new Set([
  "page_view",
  "action",
  "generation",
  "export",
  "upload",
  "download",
  "error",
])

function safeInteger(value: unknown, max: number) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) return null
  return Math.min(Math.round(parsed), max)
}

function safeCost(value: unknown) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) return null
  return Math.min(parsed, 1_000_000)
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const body = await request.json().catch(() => ({}))
    if (!user) {
      // Only aggregate visits to the public entry screens; no visitor identifiers.
      const origin = request.headers.get("origin")
      const host = request.headers.get("host")
      const sameOrigin = origin && host && (() => { try { return new URL(origin).host === host } catch { return false } })()
      if (!sameOrigin || (request.headers.get("sec-fetch-site") && request.headers.get("sec-fetch-site") !== "same-origin") || body.eventType !== "page_view" || !["/login", "/register"].includes(body.path) || /bot|crawler|spider|headless/i.test(request.headers.get("user-agent") || "")) return NextResponse.json({ tracked: false })
      const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
      const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
      if (!url || !key) return NextResponse.json({ tracked: false })
      const service = createServiceClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
      const { data, error } = await service.rpc("record_eduai_public_view")
      return NextResponse.json({ tracked: !error && data === true })
    }
    const path = typeof body.path === "string" ? body.path.slice(0, 500) : ""
    const module = resolveAnalyticsModule(path)

    if (!module) {
      return NextResponse.json({ tracked: false, reason: "unknown_module" }, { status: 200 })
    }

    const eventType = EVENT_TYPES.has(body.eventType) ? body.eventType : "action"
    const metadata = body.metadata && typeof body.metadata === "object" && !Array.isArray(body.metadata)
      ? body.metadata
      : {}

    const { error } = await supabase.from("eduai_usage_events").insert({
      user_id: user.id,
      module_key: module.key,
      module_name: module.name,
      module_category: module.category,
      agent_key: module.agentKey || null,
      agent_name: module.agentName || null,
      event_type: eventType,
      path,
      success: body.success !== false,
      latency_ms: safeInteger(body.latencyMs, 3_600_000),
      input_tokens: safeInteger(body.inputTokens, 10_000_000),
      output_tokens: safeInteger(body.outputTokens, 10_000_000),
      estimated_cost: safeCost(body.estimatedCost),
      error_code: typeof body.errorCode === "string" ? body.errorCode.slice(0, 120) : null,
      metadata,
    })

    if (error) {
      const tableMissing = error.code === "42P01" || /eduai_usage_events/i.test(error.message || "")
      return NextResponse.json({
        tracked: false,
        reason: tableMissing ? "analytics_table_missing" : "insert_failed",
      }, { status: 200 })
    }

    return NextResponse.json({ tracked: true })
  } catch {
    return NextResponse.json({ tracked: false, reason: "unexpected_error" }, { status: 200 })
  }
}
