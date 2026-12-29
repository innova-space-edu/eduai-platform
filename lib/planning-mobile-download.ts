import type { jsPDF } from "jspdf"
import { MAX_PLANNING_PDF_BYTES, planningPdfFilename } from "@/lib/planning-download-contract"

// The shipped APK v0.6 marks these pages. Its native ContentDelegate accepts
// trusted HTTPS external responses, but both blob URL variants failed on the
// user's Huawei. Use an actual same-origin HTTPS attachment as the primary
// Android path; ordinary browser downloads remain entirely local.
export function savePlanningPdf(pdf: jsPDF, filename: string): "native-prompt" | "browser" {
  if (typeof document === "undefined" || !document.documentElement.hasAttribute("data-eduai-mobile-page")) {
    pdf.save(filename)
    return "browser"
  }
  const existing = document.getElementById("eduai-planning-pdf-download") as HTMLDialogElement | null
  if (existing?.open) existing.close()
  existing?.remove()
  const fileName = planningPdfFilename(filename)
  const blob = pdf.output("blob")
  if (!blob.size) throw new Error("No se pudo preparar el PDF.")
  const pdfUrl = URL.createObjectURL(blob)
  const dialog = document.createElement("dialog")
  dialog.id = "eduai-planning-pdf-download"
  dialog.setAttribute("aria-labelledby", "eduai-pdf-ready-title")
  dialog.style.cssText = "width:calc(100% - 32px);max-width:420px;max-height:90dvh;overflow:auto;margin:auto;padding:24px;border:1px solid #cbd5e1;border-radius:20px;background:white;color:#0f172a;box-shadow:0 24px 80px #0f172a55;font:inherit;"
  const title = document.createElement("h2")
  title.id = "eduai-pdf-ready-title"
  title.textContent = "PDF preparado"
  title.style.cssText = "margin:0 0 10px;font-size:20px;font-weight:800;"
  const hint = document.createElement("p")
  hint.style.cssText = "margin:0 0 16px;line-height:1.5;font-size:14px;"
  const status = document.createElement("p")
  status.setAttribute("role", "status")
  status.style.cssText = "font-size:13px;line-height:1.5;margin:12px 0;color:#475569;"
  const local = document.createElement("a")
  local.id = "eduai-pdf-local"
  local.textContent = "Descarga local alternativa"
  local.href = pdfUrl
  local.download = fileName
  local.style.cssText = "display:block;text-align:center;text-decoration:none;padding:13px 14px;border-radius:12px;font-weight:700;margin:8px 0;border:1px solid #94a3b8;color:#0f172a;background:#f8fafc;"
  dialog.append(title, hint)
  let primary: HTMLElement = local
  if (blob.size <= MAX_PLANNING_PDF_BYTES) {
    try {
      const form = document.createElement("form")
      form.id = "eduai-pdf-transfer"
      form.method = "POST"
      form.action = "/api/agents/educador/download"
      form.enctype = "multipart/form-data"
      // Explicit top-level navigation allows GeckoView to receive the HTTP
      // Content-Disposition response through onExternalResponse.
      form.target = "_self"
      const input = document.createElement("input")
      input.type = "file"
      input.name = "pdf"
      input.accept = "application/pdf"
      input.hidden = true
      const transfer = new DataTransfer()
      transfer.items.add(new File([blob], fileName, { type: "application/pdf" }))
      input.files = transfer.files
      if (input.files?.length !== 1 || input.files[0].size !== blob.size) throw new Error("PDF no preparado")
      const submit = document.createElement("button")
      submit.type = "submit"
      submit.id = "eduai-pdf-save"
      submit.textContent = "Guardar PDF en Descargas"
      submit.style.cssText = "display:block;width:100%;padding:13px 14px;border-radius:12px;font-weight:700;margin:8px 0;background:#047857;color:white;"
      form.append(input, submit)
      form.addEventListener("submit", () => {
        status.textContent = "Solicitando descarga HTTPS. Confirma Guardar en Android. Puedes reintentar si no aparece."
      })
      hint.textContent = "Pulsa Guardar PDF. EduAI devuelve el archivo por una conexión segura, sin guardarlo en la nube ni volver a usar IA."
      dialog.append(form)
      primary = submit
    } catch {
      hint.textContent = "El motor del teléfono no pudo preparar la descarga HTTPS. Intenta la descarga local o abre el documento guardado en el navegador web."
    }
  } else {
    hint.textContent = "El PDF supera los 4 MiB de la descarga HTTPS compatible. Puedes intentar la descarga local o abrir el documento guardado en el navegador web."
  }
  dialog.append(local, status)
  const close = document.createElement("button")
  close.type = "button"
  close.textContent = "Cerrar"
  close.addEventListener("click", () => dialog.close())
  close.style.cssText = "width:100%;padding:12px;border-radius:12px;background:#e2e8f0;color:#0f172a;font-weight:700;"
  dialog.append(close)
  const release = () => URL.revokeObjectURL(pdfUrl)
  dialog.addEventListener("close", () => {
    dialog.remove()
    window.setTimeout(release, 120_000)
  }, { once: true })
  document.body.append(dialog)
  try {
    dialog.showModal()
    primary.focus()
  } catch (error) {
    dialog.remove()
    release()
    throw error
  }
  return "native-prompt"
}
