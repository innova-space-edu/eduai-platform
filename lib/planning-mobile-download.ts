import type { jsPDF } from "jspdf"

// The shipped Android v0.6 GeckoView extension marks its EDUAI pages.
// An actual user-activated, persistent download link lets its native
// ContentDelegate handle the download, without uploading any PDF bytes.
export function savePlanningPdf(pdf: jsPDF, filename: string): "native-prompt" | "browser" {
  if (typeof document === "undefined" || !document.documentElement.hasAttribute("data-eduai-mobile-page")) {
    pdf.save(filename)
    return "browser"
  }
  const existing = document.getElementById("eduai-planning-pdf-download") as HTMLDialogElement | null
  if (existing?.open) existing.close()
  existing?.remove()
  const fileName = filename.replace(/[\\/\u0000-\u001f\u007f]/g, "-").slice(0, 120).replace(/\.pdf$/i, "") + ".pdf"
  const blob = pdf.output("blob")
  if (!blob.size) throw new Error("No se pudo preparar el PDF.")
  const pdfUrl = URL.createObjectURL(blob)
  // Force a downloadable response if Gecko attempts to open the PDF viewer.
  const compatibleUrl = URL.createObjectURL(new Blob([blob], { type: "application/octet-stream" }))
  const dialog = document.createElement("dialog")
  dialog.id = "eduai-planning-pdf-download"
  dialog.setAttribute("aria-labelledby", "eduai-pdf-ready-title")
  dialog.style.cssText = "width:calc(100% - 32px);max-width:420px;max-height:90dvh;overflow:auto;margin:auto;padding:24px;border:1px solid #cbd5e1;border-radius:20px;background:white;color:#0f172a;box-shadow:0 24px 80px #0f172a55;font:inherit;"
  const title = document.createElement("h2")
  title.id = "eduai-pdf-ready-title"
  title.textContent = "PDF preparado"
  title.style.cssText = "margin:0 0 10px;font-size:20px;font-weight:800;"
  const hint = document.createElement("p")
  hint.textContent = "Pulsa Guardar PDF y confirma Guardar en Android. El archivo quedará en Descargas."
  hint.style.cssText = "margin:0 0 16px;line-height:1.5;font-size:14px;"
  const makeLink = (label: string, href: string, primary: boolean) => {
    const link = document.createElement("a")
    link.textContent = label
    link.href = href
    link.download = fileName
    link.style.cssText = "display:block;text-align:center;text-decoration:none;padding:13px 14px;border-radius:12px;font-weight:700;margin:8px 0;" + (primary ? "background:#047857;color:white;" : "border:1px solid #94a3b8;color:#0f172a;background:#f8fafc;")
    return link
  }
  const primary = makeLink("Guardar PDF", pdfUrl, true)
  primary.id = "eduai-pdf-save"
  const alternative = makeLink("Descarga compatible", compatibleUrl, false)
  alternative.id = "eduai-pdf-compatible"
  const retry = document.createElement("p")
  retry.textContent = "Si no aparece la ventana de descarga, utiliza la opción compatible. No necesitas volver a generar el documento."
  retry.style.cssText = "font-size:13px;line-height:1.5;margin:12px 0;color:#475569;"
  const close = document.createElement("button")
  close.type = "button"
  close.textContent = "Cerrar"
  close.addEventListener("click", () => dialog.close())
  close.style.cssText = "width:100%;padding:12px;border-radius:12px;background:#e2e8f0;color:#0f172a;font-weight:700;"
  dialog.append(title, hint, primary, alternative, retry, close)
  const release = () => {
    URL.revokeObjectURL(pdfUrl)
    URL.revokeObjectURL(compatibleUrl)
  }
  // The Android confirmation and stream reading can outlive the web click.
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
