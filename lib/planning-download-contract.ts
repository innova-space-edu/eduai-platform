// Stay below the default 4.5 MB function request and response limits,
// including multipart overhead. This is not a storage quota.
export const MAX_PLANNING_PDF_BYTES = 4 * 1024 * 1024

export function planningPdfFilename(filename: string) {
  const stem = String(filename || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\.pdf$/i, "").replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 100)
  return (stem || "documento-pedagogico") + ".pdf"
}
