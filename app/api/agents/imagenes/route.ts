// app/api/agents/imagenes/route.ts
// Motor multiproveedor con límites por proveedor, fallback y reutilización persistente.

import { createClient } from "@/lib/supabase/server"
import { EDUAI_IMAGE_PROVIDER, EDUAI_IMAGE_MODEL, EDUAI_IMAGE_PROMPT_VERSION, buildEduAIImagePrompt, generateEduAIImage } from "@/lib/eduai-image-hybrid"
import { recordImageProviderFailures, recordAdminIncident } from "@/lib/admin/edu-claw-incidents"
import { createClient as createAdmin } from "@supabase/supabase-js"
import { assertAICapabilityAllowed } from "@/lib/ai/access-policy"
import { generationFingerprint } from "@/lib/ai/fingerprint"
import {
  createEduAIAsset,
  findReusableGeneration,
  finishGenerationRequest,
  recordGenerationStart,
  saveReusableGeneration,
} from "@/lib/ai/reuse"
import {
  GEMINI_FREE_PROMPT_MODELS,
  GROQ_PROMPT_MODELS,
  HUGGINGFACE_IMAGE_MODELS,
  OPENROUTER_PROMPT_MODELS,
  POLLINATIONS_IMAGE_MODELS,
  TOGETHER_IMAGE_MODELS,
  TEXT_CRITICAL_PROVIDER_ORDER,
  TEXT_CRITICAL_POLLINATIONS_MODELS,
  type GenerationMode,
  type ProviderId,
  type ProviderResult,
  STYLE_GUIDES,
  aspectRatio,
  basicPrompt,
  clamp,
  errMsg,
  GEMINI_IMAGE_MODELS,
  getGeminiImageKeys,
  getGroqKeys,
  getHuggingFaceTokens,
  getOpenRouterKeys,
  getPromptOptimizerKeys,
  getTogetherKeys,
  openRouterImageModels,
  providerOrder,
  safeText,
  shouldOptimizePrompt,
} from "@/lib/image-config"

export const runtime = "nodejs"
export const maxDuration = 55

type ConcreteProviderId = Exclude<ProviderId, "auto">

type HuggingFaceModel = {
  id: string
  steps: number
  guidance: number
  supportsNegative?: boolean
}

type ProviderAttempt = {
  provider: ConcreteProviderId
  label: string
  model?: string
  error: string
  elapsedMs: number
}

type StoredImage = {
  publicUrl: string
  storagePath: string
  mimeType: string
  storageFolder: string
}

const DEFAULT_TOTAL_TIMEOUT_MS = 48_000
const DEFAULT_PROVIDER_TIMEOUT_MS: Record<ConcreteProviderId, number> = {
  pollinations: 9_000,
  openrouter: 11_000,
  gemini: 10_000,
  together: 10_000,
  huggingface: 10_000,
  [EDUAI_IMAGE_PROVIDER]: 20_000,
}

function envNumber(name: string, fallback: number, min: number, max: number): number {
  const value = Number(process.env[name])
  if (!Number.isFinite(value)) return fallback
  return Math.max(min, Math.min(max, Math.round(value)))
}

function totalTimeoutMs(): number {
  return envNumber("IMAGE_TOTAL_TIMEOUT_MS", DEFAULT_TOTAL_TIMEOUT_MS, 20_000, 52_000)
}

function providerTimeoutMs(provider: ConcreteProviderId): number {
  const envName = `IMAGE_PROVIDER_TIMEOUT_${provider.toUpperCase()}_MS`
  return envNumber(envName, DEFAULT_PROVIDER_TIMEOUT_MS[provider], 4_000, 20_000)
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && (error.name === "AbortError" || /aborted|timeout/i.test(error.message))
}

function getNegativePrompt(style: string): string {
  const common = [
    "blurry",
    "low quality",
    "worst quality",
    "pixelated",
    "deformed",
    "distorted",
    "extra fingers",
    "bad anatomy",
    "cropped",
    "watermark",
    "signature",
  ]

  if (style === "educational" || style === "infographic" || style === "flat design") {
    return [...common, "photorealistic skin", "dark background", "messy layout", "garbled text", "pseudo-text", "random letters", "misspelled labels", "illegible labels", "dense paragraphs"].join(", ")
  }

  const withText = [...common, "text"]

  if (style === "realistic" || style === "cinematic") {
    return [...withText, "cgi", "3d render", "plastic skin", "oversaturated", "cartoon"].join(", ")
  }

  return withText.join(", ")
}

async function responseError(res: Response): Promise<string> {
  const body = (await safeText(res)).replace(/\s+/g, " ").trim().slice(0, 180)
  const retryAfter = res.headers.get("retry-after")
  const suffix = retryAfter ? `; reintentar en ${retryAfter}s` : ""
  return `HTTP ${res.status}${body ? `: ${body}` : ""}${suffix}`
}

async function fetchBase64(url: string, signal: AbortSignal): Promise<string | null> {
  const res = await fetch(url, {
    headers: { "User-Agent": "EduAI/1.0" },
    signal,
  })
  if (!res.ok) return null
  const buf = await res.arrayBuffer()
  if (!buf.byteLength) return null
  const mime = res.headers.get("content-type") || "image/png"
  return `data:${mime};base64,${Buffer.from(buf).toString("base64")}`
}

function storageFolderFor(source: string): string {
  if (source === "image-studio-pro") return "image-studio/pro"
  if (source === "manual") return "image-studio/manual"
  if (source === "auto_study") return "image-studio/auto-study"
  const safe = source.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48)
  return safe ? `image-studio/${safe}` : "image-studio/other"
}

async function uploadToStorage(imageBase64: string, userId: string, source: string): Promise<StoredImage | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null

  try {
    const admin = createAdmin(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    const match = imageBase64.match(/^data:(image\/[\w.+-]+);base64,(.+)$/)
    if (!match) return null

    const mimeType = match[1]
    const rawExt = mimeType.split("/")[1] || "png"
    const ext = rawExt.replace(/[^a-zA-Z0-9]/g, "") || "png"
    const buf = Buffer.from(match[2], "base64")
    const storageFolder = storageFolderFor(source)
    const now = new Date()
    const year = String(now.getUTCFullYear())
    const month = String(now.getUTCMonth() + 1).padStart(2, "0")
    const storagePath = `${userId}/${storageFolder}/${year}/${month}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`

    const { error } = await admin.storage
      .from("generated-images")
      .upload(storagePath, buf, { contentType: mimeType, upsert: false })

    if (error) {
      console.warn("[Image][Storage]", error.message)
      return null
    }

    const { data } = admin.storage.from("generated-images").getPublicUrl(storagePath)
    if (!data?.publicUrl) return null
    return { publicUrl: data.publicUrl, storagePath, mimeType, storageFolder }
  } catch (error) {
    console.error("[Image][Storage]", errMsg(error))
    return null
  }
}

function detectComposition(prompt: string): string | null {
  const p = prompt.toLowerCase()
  if (/full.?body|cuerpo.?completo|de.?cuerpo.?entero|figura.?completa|full.?length/.test(p)) {
    return "full body, full figure visible from head to toe"
  }
  if (/half.?body|medio.?cuerpo|waist.?up|hasta.?cintura/.test(p)) {
    return "half body shot, waist up"
  }
  if (/bust|torso|chest.?up|pecho|busto/.test(p)) {
    return "bust shot, chest and shoulders"
  }
  if (/close.?up|primer.?plano|rostro|cara\b/.test(p)) {
    return "close-up portrait, tight face framing"
  }
  if (/wide.?shot|toma.?amplia|paisaje\b|ambiente\b|escena\b/.test(p)) {
    return "wide shot, environment visible"
  }
  return null
}

async function optimizePrompt(
  userPrompt: string,
  style: string,
  educationalCtx?: string
): Promise<string> {
  const fallback = basicPrompt(userPrompt, style)
  const geminiKeys = getPromptOptimizerKeys()
  const groqKeys = getGroqKeys()
  const openRouterKeys = getOpenRouterKeys()

  if (!geminiKeys.length && !groqKeys.length && !openRouterKeys.length) return fallback

  const styleDesc = STYLE_GUIDES[style] || STYLE_GUIDES.realistic
  const isPortrait = style === "realistic" || style === "portrait"
  const userComposition = detectComposition(userPrompt)
  const compositionNote = userComposition
    ? `IMPORTANT — The user explicitly requested this framing: "${userComposition}". Respect it.`
    : isPortrait
      ? "Default to close-up portrait framing unless the user specified otherwise."
      : "Include a composition note matching the content."

  const systemInstruction = isPortrait
    ? `You are an expert image prompt engineer specializing in photorealistic photography.
Transform the user description into a detailed English prompt.
Include subject, camera/lens, lighting, composition and quality.
${compositionNote}
Do not add NSFW content. Output only the prompt.`
    : `You are an expert image prompt engineer.
Transform the user description into a detailed English prompt.
Style: ${styleDesc}.
Add visual details, palette, lighting, mood and composition.
${compositionNote}
Output only the prompt.`

  const userInput = `User request: "${userPrompt}"
Style: ${style}
${educationalCtx ? `Context: "${educationalCtx.slice(0, 400)}"` : ""}
Optimized prompt:`

  const optimizerDeadline = Date.now() + 7_500

  const extractChatText = (data: any): string => {
    const content = data?.choices?.[0]?.message?.content
    if (typeof content === "string") return content.trim()
    if (Array.isArray(content)) {
      return content
        .map((item) => typeof item?.text === "string" ? item.text : "")
        .join("")
        .trim()
    }
    return ""
  }

  const fetchWithBudget = async (
    url: string,
    init: RequestInit,
    maxMs = 2_600
  ): Promise<Response | null> => {
    const remaining = optimizerDeadline - Date.now()
    if (remaining < 500) return null
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), Math.min(maxMs, remaining))
    try {
      return await fetch(url, { ...init, signal: controller.signal })
    } catch {
      return null
    } finally {
      clearTimeout(timer)
    }
  }

  // 1) Gemini Free Tier para preparar el prompt. Los modelos de esta lista
  // producen texto; no se usan como generadores de imagen.
  for (const model of GEMINI_FREE_PROMPT_MODELS) {
    for (const apiKey of geminiKeys) {
      if (Date.now() >= optimizerDeadline) break
      const res = await fetchWithBudget(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents: [{ parts: [{ text: userInput }] }],
            generationConfig: { temperature: 0.45, maxOutputTokens: 600 },
          }),
        }
      )

      if (!res?.ok) continue
      const data = await res.json()
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((part: any) => typeof part?.text === "string" ? part.text : "")
        ?.join("")
        ?.trim()
      if (text) return text.replace(/^[\"']|[\"']$/g, "")
    }
  }

  // 2) Groq Free Plan como fallback rápido. Groq no genera la imagen; solo
  // mejora la instrucción que recibirá el proveedor visual.
  for (const model of GROQ_PROMPT_MODELS) {
    for (const apiKey of groqKeys) {
      if (Date.now() >= optimizerDeadline) break
      const res = await fetchWithBudget(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: userInput },
            ],
            temperature: 0.45,
            max_tokens: 600,
          }),
        }
      )
      if (!res?.ok) continue
      const text = extractChatText(await res.json())
      if (text) return text.replace(/^[\"']|[\"']$/g, "")
    }
  }

  // 3) OpenRouter free router como último optimizador gratuito.
  for (const model of OPENROUTER_PROMPT_MODELS) {
    for (const apiKey of openRouterKeys) {
      if (Date.now() >= optimizerDeadline) break
      const res = await fetchWithBudget(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.OPENROUTER_REFERER || "https://eduai.innova-space-edu.cl",
            "X-Title": process.env.OPENROUTER_APP_TITLE || "EduAI Image Studio",
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: systemInstruction },
              { role: "user", content: userInput },
            ],
            temperature: 0.45,
            max_tokens: 600,
            provider: {
              sort: process.env.OPENROUTER_PROVIDER_SORT || "price",
              data_collection:
                (process.env.OPENROUTER_ALLOW_DATA_COLLECTION || "false").toLowerCase() === "true"
                  ? "allow"
                  : "deny",
              ...((process.env.OPENROUTER_ZDR_ONLY || "false").toLowerCase() === "true"
                ? { zdr: true }
                : {}),
            },
          }),
        }
      )
      if (!res?.ok) continue
      const text = extractChatText(await res.json())
      if (text) return text.replace(/^[\"']|[\"']$/g, "")
    }
  }

  return fallback
}

async function tryGemini(
  prompt: string,
  width: number,
  height: number,
  style: string,
  signal: AbortSignal
): Promise<ProviderResult> {
  const label = "Gemini Imagen"
  const keys = getGeminiImageKeys()
  if (!keys.length) return { imageBase64: null, label, error: "No hay clave Gemini configurada" }

  let lastError = "Gemini no devolvió una imagen"
  const ratio = aspectRatio(width, height)
  const highFidelity = style === "infographic" || style === "educational" || style === "flat design"
  const requestedImageSize = highFidelity ? "2K" : "1K"

  for (const model of GEMINI_IMAGE_MODELS) {
    for (const apiKey of keys) {
      if (signal.aborted) return { imageBase64: null, label, model, error: lastError }

      try {
        // Gemini 3 image generation uses the Interactions API. The older
        // generateContent + generationConfig.responseFormat path rejects
        // aspect_ratio for these models.
        const res = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/interactions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              model,
              input: prompt,
              response_format: {
                type: "image",
                mime_type: "image/jpeg",
                aspect_ratio: ratio,
                image_size: model.includes("flash-lite-image") ? "1K" : requestedImageSize,
              },
            }),
            signal,
          }
        )

        if (!res.ok) {
          lastError = await responseError(res)
          console.warn(`[Gemini][${model}] ${lastError}`)
          continue
        }

        const data = await res.json()
        const direct = data?.output_image || data?.outputImage
        if (direct?.data) {
          const mimeType = direct?.mime_type || direct?.mimeType || "image/jpeg"
          return {
            imageBase64: `data:${mimeType};base64,${direct.data}`,
            label,
            model,
          }
        }

        // Be tolerant of interaction responses that expose model output
        // through steps/content instead of output_image.
        const steps = Array.isArray(data?.steps) ? data.steps : []
        for (const step of steps) {
          const content = Array.isArray(step?.content) ? step.content : []
          for (const block of content) {
            if (block?.type === "image" && block?.data) {
              const mimeType = block?.mime_type || block?.mimeType || "image/jpeg"
              return {
                imageBase64: `data:${mimeType};base64,${block.data}`,
                label,
                model,
              }
            }
          }
        }

        lastError = "Respuesta válida, pero sin datos de imagen"
      } catch (error) {
        if (signal.aborted || isAbortError(error)) break
        lastError = errMsg(error)
        console.warn(`[Gemini][${model}]`, lastError)
      }
    }
  }

  return { imageBase64: null, label, error: lastError }
}

async function tryPollinations(
  prompt: string,
  width: number,
  height: number,
  style: string,
  signal: AbortSignal
): Promise<ProviderResult> {
  const label = "Pollinations"
  const apiKey = process.env.POLLINATIONS_API_KEY
  const safeW = clamp(width, 256, 1920, 1024)
  const safeH = clamp(height, 256, 1920, 768)
  let lastError = "Pollinations no devolvió una imagen"
  const textCritical = style === "infographic" || style === "educational" || style === "flat design"
  const modelOrder = textCritical
    ? [
        ...TEXT_CRITICAL_POLLINATIONS_MODELS.filter((model) => POLLINATIONS_IMAGE_MODELS.includes(model)),
        ...POLLINATIONS_IMAGE_MODELS.filter((model) => !TEXT_CRITICAL_POLLINATIONS_MODELS.includes(model as any)),
      ]
    : POLLINATIONS_IMAGE_MODELS

  for (const model of modelOrder) {
    if (signal.aborted) break
    try {
      if (apiKey) {
        const res = await fetch("https://gen.pollinations.ai/v1/images/generations", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            prompt,
            n: 1,
            size: `${safeW}x${safeH}`,
            quality: "medium",
            response_format: "b64_json",
            safe: true,
          }),
          signal,
        })

        if (!res.ok) {
          lastError = await responseError(res)
          console.warn(`[Pollinations][${model}] ${lastError}`)
          continue
        }

        const data = await res.json()
        const item = data?.data?.[0]
        if (item?.b64_json) {
          return { imageBase64: `data:image/png;base64,${item.b64_json}`, label, model }
        }
        if (item?.url) {
          const converted = await fetchBase64(String(item.url), signal)
          if (converted) return { imageBase64: converted, label, model }
        }
        lastError = "Respuesta válida, pero sin imagen"
        continue
      }

      const seed = Math.floor(Math.random() * 2_147_483_647)
      const encoded = encodeURIComponent(prompt)
      const url = `https://gen.pollinations.ai/image/${encoded}?model=${encodeURIComponent(model)}&width=${safeW}&height=${safeH}&seed=${seed}&enhance=true&safe=true`
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; EduAI/1.0)" },
        signal,
      })

      if (!res.ok) {
        lastError = await responseError(res)
        console.warn(`[Pollinations][${model}] ${lastError}`)
        continue
      }

      const contentType = res.headers.get("content-type") || ""
      if (!contentType.startsWith("image/")) {
        lastError = `Tipo de contenido inesperado: ${contentType || "vacío"}`
        continue
      }

      const buf = await res.arrayBuffer()
      if (!buf.byteLength) {
        lastError = "Imagen vacía"
        continue
      }

      return {
        imageBase64: `data:${contentType};base64,${Buffer.from(buf).toString("base64")}`,
        label,
        model,
      }
    } catch (error) {
      if (signal.aborted || isAbortError(error)) break
      lastError = errMsg(error)
      console.warn(`[Pollinations][${model}]`, lastError)
    }
  }

  return { imageBase64: null, label, error: lastError }
}

async function tryTogether(
  prompt: string,
  width: number,
  height: number,
  style: string,
  signal: AbortSignal
): Promise<ProviderResult> {
  const label = "Together AI"
  const keys = getTogetherKeys()
  if (!keys.length) return { imageBase64: null, label, error: "No hay clave Together configurada" }

  let lastError = "Together no devolvió una imagen"
  const textCritical = style === "infographic" || style === "educational" || style === "flat design"
  const modelOrder = textCritical
    ? [
        ...TOGETHER_IMAGE_MODELS.filter((model) => /FLUX\.1\.1-pro/i.test(model.id)),
        ...TOGETHER_IMAGE_MODELS.filter((model) => !/FLUX\.1\.1-pro/i.test(model.id)),
      ]
    : TOGETHER_IMAGE_MODELS

  for (const { id, steps, guidance, useAspectRatio } of modelOrder) {
    for (const key of keys) {
      if (signal.aborted) return { imageBase64: null, label, model: id, error: lastError }
      try {
        const sizeParams = useAspectRatio
          ? { aspect_ratio: aspectRatio(width, height) }
          : {
              width: clamp(width, 256, 1440, 1024),
              height: clamp(height, 256, 1440, 768),
            }

        const res = await fetch("https://api.together.xyz/v1/images/generations", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: id,
            prompt,
            ...sizeParams,
            steps,
            n: 1,
            guidance_scale: guidance,
            response_format: "base64",
            output_format: "png",
          }),
          signal,
        })

        if (!res.ok) {
          lastError = await responseError(res)
          console.warn(`[Together][${id}] ${lastError}`)
          continue
        }

        const data = await res.json()
        const base64 = data?.data?.[0]?.b64_json || data?.data?.[0]?.base64
        if (base64) return { imageBase64: `data:image/png;base64,${base64}`, label, model: id }

        const imageUrl = data?.data?.[0]?.url
        if (imageUrl) {
          const converted = await fetchBase64(String(imageUrl), signal)
          if (converted) return { imageBase64: converted, label, model: id }
        }
        lastError = "Respuesta válida, pero sin imagen"
      } catch (error) {
        if (signal.aborted || isAbortError(error)) break
        lastError = errMsg(error)
        console.warn(`[Together][${id}]`, lastError)
      }
    }
  }

  return { imageBase64: null, label, error: lastError }
}

async function tryHuggingFace(
  prompt: string,
  width: number,
  height: number,
  style: string,
  signal: AbortSignal
): Promise<ProviderResult> {
  const label = "Hugging Face"
  const tokens = getHuggingFaceTokens()
  if (!tokens.length) return { imageBase64: null, label, error: "No hay token Hugging Face configurado" }

  const negativePrompt = getNegativePrompt(style)
  let lastError = "Hugging Face no devolvió una imagen"

  for (const hfModel of HUGGINGFACE_IMAGE_MODELS as HuggingFaceModel[]) {
    const { id, steps, guidance, supportsNegative } = hfModel
    for (const token of tokens) {
      if (signal.aborted) return { imageBase64: null, label, model: id, error: lastError }
      try {
        const res = await fetch(`https://router.huggingface.co/hf-inference/models/${id}`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: prompt,
            parameters: {
              negative_prompt: supportsNegative ? negativePrompt : undefined,
              width: clamp(width, 256, 1024, 1024),
              height: clamp(height, 256, 1024, 768),
              num_inference_steps: steps,
              guidance_scale: guidance,
            },
          }),
          signal,
        })

        if (!res.ok) {
          lastError = await responseError(res)
          console.warn(`[HF][${id}] ${lastError}`)
          continue
        }

        const contentType = res.headers.get("content-type") || ""
        if (contentType.includes("application/json")) {
          lastError = "El proveedor devolvió JSON en vez de una imagen"
          continue
        }

        const buf = await res.arrayBuffer()
        if (!buf.byteLength) {
          lastError = "Imagen vacía"
          continue
        }

        return {
          imageBase64: `data:${contentType || "image/png"};base64,${Buffer.from(buf).toString("base64")}`,
          label,
          model: id,
        }
      } catch (error) {
        if (signal.aborted || isAbortError(error)) break
        lastError = errMsg(error)
        console.warn(`[HF][${id}]`, lastError)
      }
    }
  }

  return { imageBase64: null, label, error: lastError }
}

async function tryOpenRouter(
  prompt: string,
  width: number,
  height: number,
  mode: GenerationMode,
  signal: AbortSignal
): Promise<ProviderResult> {
  const label = "OpenRouter"
  const keys = getOpenRouterKeys()
  if (!keys.length) return { imageBase64: null, label, error: "No hay clave OpenRouter configurada" }

  let lastError = "OpenRouter no devolvió una imagen"

  for (const { id } of openRouterImageModels(mode)) {
    for (const key of keys) {
      if (signal.aborted) return { imageBase64: null, label, model: id, error: lastError }
      try {
        const res = await fetch("https://openrouter.ai/api/v1/images", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.OPENROUTER_REFERER || "https://eduaiplatformclon.vercel.app",
            "X-Title": process.env.OPENROUTER_APP_TITLE || "EduAI Image Studio",
          },
          body: JSON.stringify({
            model: id,
            prompt,
            n: 1,
            aspect_ratio: aspectRatio(width, height),
            ...(id.startsWith("openai/gpt-image-")
              ? { quality: mode === "quality" ? "high" : "medium" }
              : { resolution: mode === "quality" ? "2K" : "1K" }),
            provider: {
              sort: process.env.OPENROUTER_PROVIDER_SORT || "price",
              data_collection:
                (process.env.OPENROUTER_ALLOW_DATA_COLLECTION || "false").toLowerCase() === "true"
                  ? "allow"
                  : "deny",
              ...((process.env.OPENROUTER_ZDR_ONLY || "false").toLowerCase() === "true"
                ? { zdr: true }
                : {}),
            },
          }),
          signal,
        })

        if (!res.ok) {
          lastError = await responseError(res)
          console.warn(`[OpenRouter][${id}] ${lastError}`)
          // 402 significa que esta clave/cuenta no tiene saldo. No tiene sentido
          // gastar el presupuesto de tiempo probando más modelos pagados con ella.
          if (res.status === 402) {
            return { imageBase64: null, label, model: id, error: lastError }
          }
          continue
        }

        const data = await res.json()
        const item = data?.data?.[0]
        if (item?.b64_json) {
          const mediaType = item.media_type || "image/png"
          return { imageBase64: `data:${mediaType};base64,${item.b64_json}`, label, model: id }
        }
        if (item?.url) {
          const converted = await fetchBase64(String(item.url), signal)
          if (converted) return { imageBase64: converted, label, model: id }
        }
        lastError = "Respuesta válida, pero sin imagen"
      } catch (error) {
        if (signal.aborted || isAbortError(error)) break
        lastError = errMsg(error)
        console.warn(`[OpenRouter][${id}]`, lastError)
      }
    }
  }

  return { imageBase64: null, label, error: lastError }
}

async function runProvider(
  id: ConcreteProviderId,
  prompt: string,
  width: number,
  height: number,
  style: string,
  mode: GenerationMode,
  signal: AbortSignal
): Promise<ProviderResult> {
  switch (id) {
    case EDUAI_IMAGE_PROVIDER:
      return generateEduAIImage(prompt, width, height, signal)
    case "gemini":
      return tryGemini(prompt, width, height, style, signal)
    case "pollinations":
      return tryPollinations(prompt, width, height, style, signal)
    case "together":
      return tryTogether(prompt, width, height, style, signal)
    case "huggingface":
      return tryHuggingFace(prompt, width, height, style, signal)
    case "openrouter":
      return tryOpenRouter(prompt, width, height, mode, signal)
  }
}

async function runProviderWithTimeout(
  id: ConcreteProviderId,
  prompt: string,
  width: number,
  height: number,
  style: string,
  mode: GenerationMode,
  timeoutMs: number
): Promise<{ result: ProviderResult; elapsedMs: number }> {
  const startedAt = Date.now()
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const result = await runProvider(id, prompt, width, height, style, mode, controller.signal)
    if (!result.imageBase64 && controller.signal.aborted) {
      return {
        result: {
          ...result,
          error: `Tiempo máximo agotado (${Math.round(timeoutMs / 1000)}s)`,
        },
        elapsedMs: Date.now() - startedAt,
      }
    }
    return { result, elapsedMs: Date.now() - startedAt }
  } catch (error) {
    return {
      result: {
        imageBase64: null,
        label: id,
        error: controller.signal.aborted
          ? `Tiempo máximo agotado (${Math.round(timeoutMs / 1000)}s)`
          : errMsg(error),
      },
      elapsedMs: Date.now() - startedAt,
    }
  } finally {
    clearTimeout(timer)
  }
}

function formatAttempt(attempt: ProviderAttempt): string {
  const model = attempt.model ? `/${attempt.model}` : ""
  return `${attempt.label}${model}: ${attempt.error}`
}

export async function POST(req: Request) {
  const startedAt = Date.now()
  const deadline = startedAt + totalTimeoutMs()
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ success: false, error: "No autorizado" }, { status: 401 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ success: false, error: "Solicitud JSON inválida" }, { status: 400 })
  }

  const prompt = String(body?.prompt || "").trim()
  const style = String(body?.style || "realistic")
  const width = clamp(Number(body?.width), 256, 1920, 1024)
  const height = clamp(Number(body?.height), 256, 1920, 768)
  const provider = (body?.provider || "auto") as ProviderId
  const allowProviderFallback = provider === EDUAI_IMAGE_PROVIDER ? false : body?.source === "image-studio-pro" && body?.allowProviderFallback === true
  const rawMode = String(body?.mode || "fast").toLowerCase()
  const mode: GenerationMode =
    rawMode === "pro" || rawMode === "quality"
      ? "quality"
      : rawMode === "educational"
        ? "educational"
        : "fast"
  const customPrompt = String(body?.customPrompt || "").trim()
  const source = String(body?.source || "manual")
  const topic = body?.topic ?? null
  const educationalContext = body?.educationalContext
    ? String(body.educationalContext)
    : undefined
  const textPriority = body?.textPriority === true
  // Attachment-derived output stays in the private chat. Do not upload it to
  // the existing public-URL bucket, gallery, asset index or reusable cache.
  const privateResult = source === "superagent" && body?.privateResult === true
  const requireStorage = !privateResult && (body?.requireStorage === true || source === "image-studio-pro")

  if (provider === EDUAI_IMAGE_PROVIDER && source !== "manual" && source !== "image-studio-pro") {
    return Response.json({ success: false, error: "EDUAI Image Hybrid está disponible únicamente por selección explícita en Image Studio." }, { status: 400 })
  }

  if (!prompt) {
    return Response.json({ success: false, error: "Prompt requerido" }, { status: 400 })
  }

  try {
    await assertAICapabilityAllowed({
      supabase,
      userId: user.id,
      capability: "image",
    })
  } catch (error) {
    const typed = error as Error & { status?: number; code?: string }
    return Response.json(
      { success: false, error: typed.message, code: typed.code || "ACCESS_RESTRICTED" },
      { status: typed.status || 403 }
    )
  }

  const fingerprint = generationFingerprint({
    capability: "image",
    scopeKey: user.id,
    payload: {
      prompt,
      style,
      width,
      height,
      provider,
      mode,
      customPrompt: customPrompt || null,
      educationalContext: educationalContext || null,
      source,
      textPriority,
      requireStorage,
      ...(privateResult?{privateResult:true}:{}),
      ...(provider === EDUAI_IMAGE_PROVIDER ? { model: EDUAI_IMAGE_MODEL, promptPolicy: EDUAI_IMAGE_PROMPT_VERSION, hosting: "pollinations" } : {}),
    },
  })

  const reusable = privateResult ? null : await findReusableGeneration({
    supabase,
    userId: user.id,
    fingerprint,
    capability: "image",
    reusePolicy: "exact_private",
  })

  if (reusable && typeof reusable.result.imageUrl === "string") {
    const requestId = await recordGenerationStart({
      supabase,
      userId: user.id,
      capability: "image",
      fingerprint,
      module: source || "image-studio",
      provider: reusable.provider,
      model: reusable.model,
      reusePolicy: "exact_private",
      requestJson: { reusedCacheId: reusable.id },
    })

    await finishGenerationRequest({
      supabase,
      requestId,
      status: "reused",
      provider: reusable.provider,
      model: reusable.model,
      assetId: reusable.assetId,
      latencyMs: Date.now() - startedAt,
      metadata: { cacheId: reusable.id, generationAvoided: true },
    })

    return Response.json(
      {
        success: true,
        imageUrl: reusable.result.imageUrl,
        optimizedPrompt: reusable.result.optimizedPrompt || prompt,
        provider: reusable.provider || reusable.result.provider || "cache",
        model: reusable.model || reusable.result.model || "cached",
        mode,
        type: "url",
        reused: true,
        generationAvoided: true,
        assetId: reusable.assetId,
        cacheId: reusable.id,
        promptOptimized: Boolean(reusable.result.promptOptimized),
        elapsedMs: Date.now() - startedAt,
      },
      { headers: { "Cache-Control": "private, max-age=60" } }
    )
  }

  const requestId = await recordGenerationStart({
    supabase,
    userId: user.id,
    capability: "image",
    fingerprint,
    module: source || "image-studio",
    reusePolicy: privateResult ? "never" : "exact_private",
    requestJson: privateResult ? { style,width,height,provider,mode,privateResult:true } : { prompt, style, width, height, provider, mode, topic },
  })

  try {
    const promptWasOptimized = provider === EDUAI_IMAGE_PROVIDER ? false : !customPrompt && shouldOptimizePrompt(mode, customPrompt)
    const optimizedPrompt = provider === EDUAI_IMAGE_PROVIDER
      ? buildEduAIImagePrompt(prompt, style, customPrompt)
      : customPrompt
        ? customPrompt
        : promptWasOptimized
          ? await optimizePrompt(prompt, style, educationalContext)
          : basicPrompt(prompt, style)

    const baseOrder = provider === "auto" || !allowProviderFallback
      ? providerOrder(provider, mode)
      : [provider, ...providerOrder("auto", mode).filter((candidate) => candidate !== provider)]
    const textSafeOrder = TEXT_CRITICAL_PROVIDER_ORDER.filter((candidate) => baseOrder.includes(candidate))
    const order = textPriority && textSafeOrder.length
      ? provider === "auto"
        ? textSafeOrder
        : allowProviderFallback
          ? [provider, ...textSafeOrder.filter((candidate) => candidate !== provider)]
          : baseOrder
      : baseOrder
    const attempts: ProviderAttempt[] = []
    let imageBase64: string | null = null
    let usedProvider = ""
    let usedModel = ""
    let qualityTier: "text_fidelity" | "general" = textPriority ? "text_fidelity" : "general"

    for (let index = 0; index < order.length; index += 1) {
      const currentProvider = order[index]
      const remainingMs = deadline - Date.now()
      if (remainingMs < 1_500) {
        attempts.push({
          provider: currentProvider,
          label: currentProvider,
          error: "Presupuesto total agotado antes del intento",
          elapsedMs: 0,
        })
        break
      }

      const providersLeft = order.length - index
      const fairShareMs = Math.max(4_000, Math.floor(remainingMs / providersLeft))
      const timeoutMs = Math.min(providerTimeoutMs(currentProvider), fairShareMs, remainingMs - 500)

      console.log(`[Image] Intentando ${currentProvider} con límite ${timeoutMs}ms`)
      const { result, elapsedMs } = await runProviderWithTimeout(
        currentProvider,
        optimizedPrompt,
        width,
        height,
        style,
        mode,
        timeoutMs
      )

      if (result.imageBase64) {
        imageBase64 = result.imageBase64
        usedProvider = result.label
        usedModel = result.model || ""
        if (textPriority) {
          const textCapable =
            currentProvider === "gemini" ||
            currentProvider === "openrouter" ||
            (currentProvider === "pollinations" && /qwen-image/i.test(result.model || ""))
          qualityTier = textCapable ? "text_fidelity" : "general"
        }
        break
      }

      attempts.push({
        provider: currentProvider,
        label: result.label,
        model: result.model,
        error: result.error || "Falló sin detalle",
        elapsedMs,
      })
    }

    if (privateResult) {
      await recordImageProviderFailures(attempts.map(attempt => ({ ...attempt, error: "Proveedor no disponible para solicitud privada" })))
    } else {
      await recordImageProviderFailures(attempts)
    }

    if (!imageBase64) {
      const details = attempts.map(formatAttempt)
      const compactDetails = details.join(" | ").slice(0, 1_600)
      const qualityHint = textPriority && provider === "auto"
        ? " Diseño Pro evitó proveedores con baja fidelidad de texto; revisa Gemini/Pollinations/OpenRouter."
        : ""
      await finishGenerationRequest({
        supabase,
        requestId,
        status: "failed",
        error: privateResult ? "No private image provider succeeded" : compactDetails || "Ningún proveedor quedó disponible",
        latencyMs: Date.now() - startedAt,
        metadata: privateResult ? {providerOrder:order,privateResult:true} : { attempts, providerOrder: order },
      })
      return Response.json(
        {
          success: false,
          code: "IMAGE_PROVIDERS_FAILED",
          error: privateResult ? "No se pudo generar la imagen privada." : `No se pudo generar la imagen. ${compactDetails || "Ningún proveedor quedó disponible."}${qualityHint}`,
          attempts: privateResult ? [] : attempts,
          providerOrder: order,
          elapsedMs: Date.now() - startedAt,
        },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      )
    }

    if (privateResult) {
      // Bound the response to the platform's function payload limit.
      if (!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(imageBase64) || imageBase64.length > 3_500_000) {
        await finishGenerationRequest({supabase,requestId,status:"failed",error:"Private image exceeded the response limit",latencyMs:Date.now()-startedAt})
        return Response.json({success:false,error:"La imagen privada excede el tamaño permitido. Solicita una imagen más sencilla."},{status:413,headers:{"Cache-Control":"no-store"}})
      }
      await finishGenerationRequest({supabase,requestId,status:"completed",provider:usedProvider,model:usedModel,latencyMs:Date.now()-startedAt,metadata:{privateResult:true,persistentReuseReady:false}})
      return Response.json({success:true,imageUrl:imageBase64,provider:usedProvider,model:usedModel,type:"base64",privateResult:true},{headers:{"Cache-Control":"private, no-store"}})
    }

    let stored: StoredImage | null = null
    let assetId: string | null = null

    try {
      stored = await uploadToStorage(imageBase64, user.id, source)
      const permanentImageUrl = stored?.publicUrl ?? imageBase64

      const { error: legacyInsertError } = await supabase.from("generated_images").insert({
        user_id: user.id,
        prompt,
        optimized_prompt: optimizedPrompt,
        image_url: permanentImageUrl,
        provider: usedModel ? `${usedProvider} · ${usedModel}` : usedProvider,
        style,
        width,
        height,
        source,
        topic,
      })
      if (legacyInsertError) console.error("[Image][DB]", legacyInsertError.message)

      if (stored) {
        assetId = await createEduAIAsset(supabase, {
          ownerId: user.id,
          assetType: "image",
          title: prompt.slice(0, 180),
          mimeType: stored.mimeType,
          storageBucket: "generated-images",
          storagePath: stored.storagePath,
          externalUrl: stored.publicUrl,
          sourceModule: source || "image-studio",
          sourceId: topic ? String(topic) : null,
          generationRequestId: requestId,
          fingerprint,
          visibility: "private",
          metadata: {
            provider: usedProvider,
            model: usedModel,
            style,
            width,
            height,
            optimizedPrompt,
            promptOptimized: promptWasOptimized,
            storageFolder: stored.storageFolder,
            storagePath: stored.storagePath,
            textPriority,
            qualityTier,
          },
        })

        await saveReusableGeneration({
          supabase,
          userId: user.id,
          capability: "image",
          fingerprint,
          provider: usedProvider,
          model: usedModel,
          assetId,
          reusePolicy: "exact_private",
          visibility: "private",
          result: {
            imageUrl: stored.publicUrl,
            optimizedPrompt,
            provider: usedProvider,
            model: usedModel,
            promptOptimized: promptWasOptimized,
            width,
            height,
            style,
          },
        })
      }
      if (requireStorage && !stored) {
        throw new Error("No fue posible guardar la imagen en la carpeta de Image Studio")
      }
    } catch (saveError) {
      console.error("[Image][Save]", errMsg(saveError))
      if (requireStorage) {
        await recordAdminIncident({
          fingerprint: "image:storage:failure", category: "storage", severity: "high",
          module: "image-studio", title: "Error de almacenamiento de imágenes",
          message: "Image Studio no pudo guardar un resultado. Comprueba el bucket y los permisos de almacenamiento.",
        })
        await finishGenerationRequest({
          supabase,
          requestId,
          status: "failed",
          provider: usedProvider,
          model: usedModel,
          latencyMs: Date.now() - startedAt,
          metadata: { storageRequired: true, storageSaved: false },
          error: errMsg(saveError).slice(0, 1_900),
        })
        return Response.json(
          {
            success: false,
            code: "IMAGE_STORAGE_FAILED",
            error: "La imagen se generó, pero no pudo guardarse en la carpeta de Image Studio. Intenta nuevamente.",
            elapsedMs: Date.now() - startedAt,
          },
          { status: 500, headers: { "Cache-Control": "no-store" } }
        )
      }
    }

    await finishGenerationRequest({
      supabase,
      requestId,
      status: "completed",
      provider: usedProvider,
      model: usedModel,
      assetId,
      latencyMs: Date.now() - startedAt,
      metadata: {
        persistentReuseReady: Boolean(stored),
        providerOrder: order,
        attempts,
      },
    })

    return Response.json(
      {
        success: true,
        // Claw embeds the result as Markdown, where data:image URLs are rejected.
        // Send a compact permanent URL only for this chat integration.
        imageUrl: source === "superagent" && stored ? stored.publicUrl : imageBase64,
        optimizedPrompt,
        provider: usedProvider,
        model: usedModel,
        mode,
        type: source === "superagent" && stored ? "url" : "base64",
        providerOrder: order,
        attempts,
        promptOptimized: promptWasOptimized,
        reused: false,
        generationAvoided: false,
        assetId,
        persistentUrl: stored?.publicUrl || null,
        storagePath: stored?.storagePath || null,
        qualityTier,
        storageFolder: stored?.storageFolder || null,
        elapsedMs: Date.now() - startedAt,
      },
      { headers: { "Cache-Control": "no-store" } }
    )
  } catch (error) {
    console.error("[Image][POST]", privateResult ? "Private image request failed" : error)
    await finishGenerationRequest({
      supabase,
      requestId,
      status: "failed",
      error: privateResult ? "Private image request failed" : errMsg(error).slice(0, 1_900),
      latencyMs: Date.now() - startedAt,
    })
    return Response.json(
      {
        success: false,
        code: "IMAGE_INTERNAL_ERROR",
        error: privateResult ? "Error en la generación privada." : `Error interno de generación: ${errMsg(error)}`,
        elapsedMs: Date.now() - startedAt,
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    )
  }
}
