/** Client/server shared, deterministic intent predicates. Never interpret attachment
 * contents as a command; only the user's conversation selects an action. */
export function normalizeIntent(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
}
export function referencesAttachment(message: string) {
  return /\b(?:adjunt[oa]s?|archivo(?:s)?|pdf|documento(?:s)?|imagen(?:es)? adjunta|material(?:es)?|este texto|esta entrevista|este formato|este contenido|esta info(?:rmacion)?|esa info(?:rmacion)?|estos datos|esos datos|segun lo anterior|a partir de esto|con esto|de esto)\b/.test(normalizeIntent(message))
}
export function isExactPdfImageRequest(message: string) {
  const m = normalizeIntent(message)
  if (/\b(?:infografia|ilustracion|redisenar|rediseña|nuevo diseno|creativo)\b/.test(m)) return false
  const explicitConversion=/\b(?:convierte|convertir|transforma|transformar|exporta|exportar|renderiza|renderizar|captura)\b/.test(m)
    && /\b(?:pdf|documento|pagina|archivo)\b/.test(m)
    && /\b(?:imagen|png|jpg|captura)\b/.test(m)
  const originalLayout=/\b(?:genera|generar|crea|crear|haz|hagas|hacer)\b/.test(m)
    && /\b(?:imagen|png|jpg)\b/.test(m)
    && /\b(?:del formato|mismo formato|exactamente|tal cual|de la pagina|del pdf original)\b/.test(m)
  return explicitConversion || originalLayout
}
export function requestedPdfPage(message: string) {
  const match=normalizeIntent(message).match(/\bpagina\s+(\d{1,3})\b/)
  return match ? Math.max(1,Number(match[1])) : 1
}
export function isExplicitNavigation(message: string) {
  const text=normalizeIntent(message).replace(/^[¿¡\s]+/,"").trim()
  return /^(?:(?:puedes|podrias|quiero|necesito)\s+(?:que\s+)?(?:me\s+)?|por favor\s+)*(?:abre|abrir|entra|entrar|ir a|llevame|redirige|accede|acceder|donde (?:esta|encuentro)|buscar en eduai)\b/.test(text)
}
