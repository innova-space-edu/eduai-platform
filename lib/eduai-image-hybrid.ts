/**
 * EDUAI Image Hybrid experimental hosted adapter.
 * I07-r1 evaluated the open-weight FLUX.2 Klein 4B revision
 * e7b7dc27f91deacad38e78976d1f2b499d76a294 in Kaggle. Hosted inference is
 * the same published model ID, not a certified byte-exact checkpoint.
 * Only the authenticated administrative laboratory uses this adapter.
 */
export const EDUAI_IMAGE_MODEL = "black-forest-labs/flux.2-klein-4b" as const
export const EDUAI_IMAGE_LABEL = "EDUAI Image Hybrid · Pollinations" as const
export const EDUAI_IMAGE_PROMPT_VERSION = "i07-r1-guidance-v1" as const

type ImageResult = { imageBase64: string | null; label: string; model?: string; error?: string }

export function buildEduAIImagePrompt(original: string, style: string, brief = ""): string {
  const request = original.trim()
  const refinement = brief.trim()
  return [
    "ORIGINAL REQUEST (highest priority):",
    request,
    ...(refinement && refinement !== request
      ? ["Optional design brief (only when consistent with the original request):", refinement]
      : []),
    "Render one coherent image. Respect the requested style: " + style + ".",
    "Preserve all explicitly requested counts, distinct objects, colors, relative positions, and visible actions. Keep objects fully visible when requested. For a transfer, show the same object being offered and received, not an invented extra copy.",
    "For scientific depictions preserve the requested physical structure and geometry. Do not invent objects, labels or content not requested.",
    "When exact visible words are requested, preserve original spelling, language, accents and placement; do not translate or repeat them. When no text is requested, avoid decorative lettering.",
  ].join("\n")
}

function trustedImageData(value: unknown): string | null {
  if (typeof value !== "string" || value.length < 16 || value.length > 3_600_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return null
  const bytes = Buffer.from(value, "base64")
  const png = bytes.length > 24 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
  const jpeg = bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[bytes.length - 2] === 0xff && bytes[bytes.length - 1] === 0xd9
  const webp = bytes.length > 12 && bytes.subarray(0,4).toString("ascii") === "RIFF" && bytes.subarray(8,12).toString("ascii") === "WEBP"
  const mime = png ? "image/png" : jpeg ? "image/jpeg" : webp ? "image/webp" : null
  return mime ? `data:${mime};base64,${value}` : null
}

export async function generateEduAIImage(
  prompt: string, width: number, height: number, signal: AbortSignal,
  apiKey = process.env.POLLINATIONS_API_KEY, fetcher: typeof fetch = fetch, seed?: number,
): Promise<ImageResult> {
  const failure = (error: string): ImageResult => ({ imageBase64: null, label: EDUAI_IMAGE_LABEL, model: EDUAI_IMAGE_MODEL, error })
  if (!apiKey?.trim()) return failure("FLUX 4B no está disponible: falta la configuración de Pollinations.")
  if (signal.aborted) return failure("Solicitud cancelada.")
  if (!prompt.trim() || prompt.length > 12_000) return failure("La solicitud visual excede el límite o está vacía.")
  // Preserve the requested aspect ratio while limiting this pilot to 1 MP.
  const maxSide = Math.max(width,height)
  const scale = Math.min(1, 1024 / maxSide)
  const w = Math.max(256, Math.round(width * scale / 16) * 16)
  const h = Math.max(256, Math.round(height * scale / 16) * 16)
  try {
    const response = await fetcher("https://gen.pollinations.ai/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: EDUAI_IMAGE_MODEL, prompt, n: 1, size: `${w}x${h}`, response_format: "b64_json", safe: true, ...(Number.isInteger(seed) ? { seed } : {}) }),
      signal,
      redirect: "error",
      cache: "no-store",
    })
    if (!response.ok) return failure(`FLUX 4B no disponible (HTTP ${response.status}). No se sustituyó por otro modelo.`)
    const data = await response.json()
    // If the service reports a different model, reject rather than mislabel.
    if (typeof data?.model === "string" && data.model.toLowerCase() !== EDUAI_IMAGE_MODEL) return failure("El proveedor devolvió otro modelo.")
    if (typeof data?.data?.[0]?.model === "string" && data.data[0].model.toLowerCase() !== EDUAI_IMAGE_MODEL) return failure("El proveedor devolvió otro modelo.")
    const imageBase64 = trustedImageData(data?.data?.[0]?.b64_json)
    if (!imageBase64) return failure("FLUX 4B no devolvió una imagen base64 válida.")
    return { imageBase64, label: EDUAI_IMAGE_LABEL, model: EDUAI_IMAGE_MODEL }
  } catch {
    return failure(signal.aborted ? "Tiempo máximo agotado." : "No se pudo conectar con FLUX 4B.")
  }
}
