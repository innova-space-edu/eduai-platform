import { buildVisualSkillPrompt, resolveDesignReference } from "@/lib/visual-design/design-references"
import { STYLE_GUIDES } from "@/lib/image-config"
import { normalizeIntent } from "./claw-intent"

export function buildClawImageRequest(rawPrompt: string, rawStyle = "") {
  const prompt = rawPrompt.trim()
  const n = normalizeIntent(prompt)
  const noText = /\b(?:sin (?:ningun |nada de )?(?:texto|letras|rotulos|etiquetas|palabras|tipografia|anotaciones)|no (?:incluyas|agregues|pongas|uses) (?:texto|letras|rotulos|etiquetas))\b/.test(n)
  const infographic = /\b(?:infografia|visualizacion de datos)\b/.test(n)
  const diagram = /\b(?:diagrama|esquema|lamina cientifica|poster cientifico|afiche cientifico|hoja de ejercicios|guia de ejercicios)\b/.test(n)
  const layout = /\b(?:afiche|poster|flyer|cartel|portada|banner|invitacion)\b/.test(n)
  const explicitText = /\b(?:texto|titulo|rotulos|etiquetas|leyenda|inscripcion|eslogan)\b|\b(?:que diga|con la frase|con las palabras|escribe en la imagen)\b/.test(n)
  const textPriority = !noText && (infographic || diagram || layout || explicitText)
  let format = "16:9", width = 1024, height = 576
  if (/\b(?:9\s*:\s*16|vertical|retrato)\b/.test(n)) { format = "9:16"; width = 576; height = 1024 }
  else if (/\b(?:1\s*:\s*1|cuadrad[oa])\b/.test(n)) { format = "1:1"; width = 1024; height = 1024 }
  else if (/\b(?:4\s*:\s*3)\b/.test(n)) { format = "4:3"; width = 1024; height = 768 }
  else if (/\b(?:3\s*:\s*4)\b/.test(n)) { format = "3:4"; width = 768; height = 1024 }
  const reference = resolveDesignReference("auto", prompt)
  const inferredStyle = infographic ? "infographic" : diagram ? "educational" : /\b(?:fotograf(?:ia|ico|ica|ica real)|fotorrealista|realista|photorealistic)\b/.test(n) ? "realistic" : /\b(?:anime|manga)\b/.test(n) ? "anime" : /\b(?:oleo|pintura al oleo)\b/.test(n) ? "oil painting" : /\b(?:cinematografico|cinematico|cinematic)\b/.test(n) ? "cinematic" : /\b(?:3d|tridimensional)\b/.test(n) ? "3d render" : /\b(?:dibujo a lapiz|boceto)\b/.test(n) ? "sketch" : reference.engineStyle || "digital art"
  const style = Object.hasOwn(STYLE_GUIDES, rawStyle) ? rawStyle : inferredStyle
  const primarySkill = infographic ? "infographic" : diagram ? "science-illustration" : layout ? "poster-design" : style === "realistic" ? "photorealism" : "visual-design"
  const enhanced = buildVisualSkillPrompt({ originalPrompt: prompt, format, selectedSkills: [primarySkill], primarySkill, textCritical: textPriority, level: "recommended" }).enhanced
  const brief = enhanced.includes(prompt) ? enhanced : prompt
  const direction = `Acabado y estilo visual: ${style === "educational" && !textPriority ? "ilustración didáctica visual sin rótulos" : STYLE_GUIDES[style] || STYLE_GUIDES["digital art"]}. Respeta el encuadre, estilo, colores, fondo, acción y sujetos solicitados; no cambies detalles expresos. ${infographic || diagram || layout ? "Composición equilibrada, clara, con espacio negativo y jerarquía visual." : "Escena visual unificada, sujeto protagonista, entorno coherente, profundidad, iluminación cuidada y atmósfera acorde con el tema. No convertir la escena en una lámina técnica o en un collage."}`
  const textRule = textPriority ? "Texto visible: conserva exactamente las palabras, nombres, datos, fórmulas e idioma expresamente pedidos. Si no se indica otro idioma, los títulos y etiquetas deben estar en español; no añadas frases ni términos inventados." : "Imagen sin texto añadido: no incluir letras, palabras, etiquetas, rótulos, anotaciones, flechas de llamada, marcas de agua ni pseudotexto."
  return {prompt, style, width, height, textPriority, customPrompt: `${brief}\n\n${direction}\n${textRule}`}
}
