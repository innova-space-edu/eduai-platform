import { createClient } from "@/lib/supabase/server"
import { MAX_PLANNING_PDF_BYTES, planningPdfFilename } from "@/lib/planning-download-contract"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
}
function failure(status: number, message: string) {
  return new Response(message, { status, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } })
}

// The Android wrapper can handle ordinary HTTPS attachments. Do not write the
// submitted PDF to disk, Supabase Storage, logs, or any external service.
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin || request.headers.get("sec-fetch-site") === "cross-site") {
    return failure(403, "Solicitud de descarga no autorizada.")
  }
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return failure(401, "Inicia sesión nuevamente en EduAI para descargar.")
  const requestLength = Number(request.headers.get("content-length") || 0)
  if (requestLength > MAX_PLANNING_PDF_BYTES + 64 * 1024) return failure(413, "El PDF supera el límite de descarga compatible.")
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;")) {
    return failure(415, "Formato de descarga no admitido.")
  }
  let form: FormData
  try { form = await request.formData() } catch {
    return failure(400, "No se recibió un archivo PDF válido.")
  }
  const files = form.getAll("pdf")
  const file = files[0]
  if (files.length !== 1 || !(file instanceof File) || file.type !== "application/pdf" || file.size < 8) {
    return failure(400, "No se recibió un archivo PDF válido.")
  }
  if (file.size > MAX_PLANNING_PDF_BYTES) return failure(413, "El PDF supera el límite de descarga compatible.")
  const bytes = await file.arrayBuffer()
  const magic = new TextDecoder().decode(bytes.slice(0, 5))
  const end = new TextDecoder().decode(bytes.slice(Math.max(0, bytes.byteLength - 1024)))
  if (magic !== "%PDF-" || !/%%EOF\s*$/.test(end)) return failure(400, "El archivo no corresponde a un PDF válido.")
  const filename = planningPdfFilename(file.name)
  return new Response(bytes, {
    status: 200,
    headers: {
      ...headers,
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(bytes.byteLength),
    },
  })
}
