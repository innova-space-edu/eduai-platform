import type { jsPDF } from "jspdf"
import { MAX_PLANNING_PDF_BYTES, planningPdfFilename } from "@/lib/planning-download-contract"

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
  const file = new File([blob], fileName, { type: "application/pdf" })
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
  const form = document.createElement("form")
  form.id = "eduai-pdf-transfer"
  form.method = "POST"
  form.action = "/api/agents/educador/download"
  form.enctype = "multipart/form-data"
  form.target = "_self"
  const save = document.createElement("button")
  save.id = "eduai-pdf-save"
  save.type = "submit"
  save.textContent = "Descargar PDF"
  save.style.cssText = "display:block;width:100%;padding:13px 14px;border-radius:12px;font-weight:700;margin:8px 0;background:#047857;color:white;"
  form.append(save)
  dialog.append(title, hint, form, status)
  const picker = (window as Window & {
    showSaveFilePicker?: (options: { suggestedName: string }) => Promise<{
      createWritable(): Promise<{ write(data: Blob): Promise<void>; close(): Promise<void>; abort(): Promise<void> }>
    }>
  }).showSaveFilePicker
  let usePicker = !!picker
  let share = false
  try { share = !!navigator.share && navigator.canShare?.({ files: [file] }) === true } catch {}
  let canPost = false
  if (file.size <= MAX_PLANNING_PDF_BYTES) {
    try {
      const input = document.createElement("input")
      input.type = "file"
      input.name = "pdf"
      input.hidden = true
      const transfer = new DataTransfer()
      transfer.items.add(file)
      input.files = transfer.files
      canPost = input.files?.[0]?.size === file.size
      form.append(input)
    } catch { /* Some embedded browsers lack DataTransfer. */ }
  }
  hint.textContent = fileName
  let timer: number | undefined
  form.addEventListener("submit", async event => {
    if (save.disabled) { event.preventDefault(); return }
    // Prefer the verified native-compatible HTTPS attachment whenever it can be prepared.
    // Web Share / picker presence does not guarantee document delivery in an embedded shell.
    if (canPost) {
      save.disabled = true
      status.textContent = "Esperando a Android…"
      timer = window.setTimeout(() => {
        save.disabled = false
        status.textContent = "Comprueba Descargas. Si no aparece el PDF, puedes volver a intentarlo."
      }, 8000)
      return
    }
    event.preventDefault()
    save.disabled = true
    status.textContent = ""
    try {
      if (usePicker && picker) {
        const handle = await picker.call(window, { suggestedName: fileName })
        const stream = await handle.createWritable()
        try { await stream.write(file); await stream.close() }
        catch (error) { await stream.abort().catch(() => {}); throw error }
        status.textContent = "PDF guardado."
        return
      }
      if (share) {
        status.textContent = "Elige dónde guardar el PDF en Android."
        await navigator.share({ files: [file] })
        status.textContent = "Comprueba el archivo en la aplicación elegida."
        return
      }
      status.textContent = "Esta versión de la app no admite la descarga de este archivo. Abre el documento en el navegador."
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        status.textContent = "Operación cancelada."
      } else {
        if (usePicker) usePicker = false
        else share = false
        status.textContent = "No se pudo guardar. Pulsa Descargar PDF para reintentar."
      }
    } finally { save.disabled = false }
  })
  const close = document.createElement("button")
  close.type = "button"
  close.textContent = "Cerrar"
  close.addEventListener("click", () => dialog.close())
  close.style.cssText = "width:100%;padding:12px;border-radius:12px;background:#e2e8f0;color:#0f172a;font-weight:700;"
  dialog.append(close)
  dialog.addEventListener("close", () => {
    dialog.remove()
    window.clearTimeout(timer)
  }, { once: true })
  document.body.append(dialog)
  try {
    dialog.showModal()
    save.focus()
  } catch (error) {
    dialog.remove()
    throw error
  }
  return "native-prompt"
}
