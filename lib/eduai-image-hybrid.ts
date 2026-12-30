/**
 * EDUAI Image Hybrid experimental hosted adapter.
 * I07-r1 evaluated the open-weight FLUX.2 Klein 4B revision
 * e7b7dc27f91deacad38e78976d1f2b499d76a294 in Kaggle. Hosted inference is
 * the same published model ID, not a certified byte-exact checkpoint.
 * Only the authenticated administrative laboratory uses this adapter.
 */
export const EDUAI_IMAGE_MODEL = "black-forest-labs/flux.2-klein-4b" as const
export const EDUAI_IMAGE_LABEL = "EDUAI Image Hybrid · Pollinations" as const
export const EDUAI_IMAGE_FREE_MODEL = "black-forest-labs/flux.2-klein-4b:free" as const
export const IMAGE_LAB_HOSTS = ["openrouter-free", "pollinations", "openrouter-paid"] as const
export type ImageLabHost = typeof IMAGE_LAB_HOSTS[number]
export const PAID_ESTIMATE_USD = 0.014
export const EDUAI_IMAGE_PROMPT_VERSION = "i07-r1-guidance-v1" as const

type ImageResult = { imageBase64: string | null; label: string; model?: string; error?: string; costUsd?: number | null; providerStatus?: number }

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
  const failure = (error: string, providerStatus?: number): ImageResult => ({ imageBase64: null, label: EDUAI_IMAGE_LABEL, model: EDUAI_IMAGE_MODEL, error, providerStatus, costUsd: null })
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
    if (!response.ok) return failure(response.status === 401 || response.status === 403 ? `Pollinations rechazó la credencial (HTTP ${response.status}). Elige OpenRouter o revisa la clave de Pollinations. No se sustituyó por otro modelo.` : `FLUX 4B no disponible (HTTP ${response.status}). No se sustituyó por otro modelo.`, response.status)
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

/** OpenRouter uses an explicitly chosen slug. The free route never falls back
 * to the paid slug or another model. A paid call is impossible without a
 * separate confirmation in the admin form and a bounded single-image request. */
export async function generateOpenRouterEduAIImage(
  prompt:string, seed:number, host:"openrouter-free"|"openrouter-paid", confirmPaid:boolean,
  signal:AbortSignal, keys:string[], fetcher:typeof fetch=fetch
):Promise<ImageResult>{
  const paid=host==="openrouter-paid";
  const model=paid?EDUAI_IMAGE_MODEL:EDUAI_IMAGE_FREE_MODEL;
  const label=paid?"OpenRouter · Black Forest Labs (pago)":"OpenRouter · FLUX 4B gratuito";
  const failure=(error:string,providerStatus?:number):ImageResult=>({imageBase64:null,label,model,error,providerStatus,costUsd:null});
  if(paid&&!confirmPaid)return failure("Confirma explícitamente el coste de esta prueba antes de generar.");
  if(!prompt.trim()||prompt.length>12000||!Number.isInteger(seed)||seed<0||seed>2147483647)return failure("Solicitud de imagen inválida.");
  const validKeys=Array.from(new Set(keys.filter(k=>k.trim()))).slice(0,3);
  if(!validKeys.length)return failure("No hay clave de OpenRouter configurada.");
  for(const key of validKeys){
    if(signal.aborted)return failure("Solicitud cancelada.");
    try{
      const response=await fetcher("https://openrouter.ai/api/v1/images",{
        method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json",
          "HTTP-Referer":"https://eduai.innova-space-edu.cl","X-Title":"EDUAI Model Lab"},
        body:JSON.stringify({model,prompt,n:1,size:"768x768",seed,response_format:"b64_json",
          provider:{allow_fallbacks:false,data_collection:"deny",
            ...(paid?{only:["black-forest-labs"],max_price:{image:0.014}}:{max_price:{prompt:0,completion:0,image:0,request:0}})}}),
        signal,redirect:"error",cache:"no-store"
      });
      // Only retry an explicitly rejected credential; no paid retry after a
      // quota, timeout, declined/unknown generation, or other API error.
      if(response.status===401)continue;
      if(response.status===403)return failure("OpenRouter rechazó el acceso a esta ruta (HTTP 403).",403);
      if(!response.ok)return failure(!paid&&(response.status===404||response.status===402)
        ?"La ruta gratuita FLUX 4B no tiene acceso en este momento. Ninguna ruta de pago fue utilizada."
        :`OpenRouter no pudo generar (HTTP ${response.status}). No se sustituyó por otro modelo.`,response.status);
      const data=await response.json();
      const modelMatches=(value:unknown)=>typeof value!=="string"||([model,EDUAI_IMAGE_MODEL] as readonly string[]).includes(value.toLowerCase());
      if(!modelMatches(data?.model)||!modelMatches(data?.data?.[0]?.model))return failure("OpenRouter devolvió un modelo diferente.");
      const imageBase64=trustedImageData(data?.data?.[0]?.b64_json);
      if(!imageBase64)return failure("OpenRouter no devolvió una imagen base64 válida.");
      const cost=data?.usage?.cost;
      const costUsd=typeof cost==="number"&&Number.isFinite(cost)&&cost>=0?cost:null;
      return {imageBase64,label,model,costUsd};
    }catch{return failure(signal.aborted?"Tiempo máximo agotado.":"No se pudo conectar a OpenRouter; no se repitió la solicitud.");}
  }
  return failure("OpenRouter rechazó las credenciales disponibles. Revisa su configuración.",401);
}
