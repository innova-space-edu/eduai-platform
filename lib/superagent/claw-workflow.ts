import { normalizeIntent } from "./claw-intent"
import type { ToolName } from "./tool-registry"

const ACTION = /^(?:ahora\s+)?(?:crea|creame|genera|generame|haz|hazme|prepara|redacta|escribe|resume|analiza|investiga|busca|consulta|muestra|calcula|grafica|traduce|adapta|guarda|guardala|guardalo|almacena|convierte|transforma|explica|planifica|edita|publica|comparte|elimina|borra|envia|invita)\b/
const CONNECTOR = /^(?:[,;.]\s*)?(?:y\s+(?:luego\s+|despu[eé]s\s+|a continuaci[oó]n\s+)?|luego\s+|despu[eé]s\s+|a continuaci[oó]n\s+)|^[,;]\s+/i

/** Explicit, bounded sequencing. Do not split quoted titles or pasted literal data.
 * A connector has to be followed by an actual imperative, not a noun. */
export function splitClawWorkflow(message: string): string[] {
  if(!ACTION.test(normalizeIntent(message).replace(/^(?:necesito que|quiero que)\s+/,"")))return [message]
  const result: string[] = []
  let from=0, quote="", literal=false
  for(let i=0;i<message.length;i++){
    const ch=message[i]
    if(ch==="“"||ch==="”"||ch==='"'||ch==="`"){
      if(!quote)quote=ch==="“"?"”":ch
      else if(ch===quote)quote=""
      continue
    }
    if(quote)continue
    if(ch===":" && /\b(?:contenido|texto|datos|preguntas|descripcion|nota)\s*$/i.test(normalizeIntent(message.slice(from,i))))literal=true
    // Literal payload is user data; only an explicit newline + "luego" can
    // separate a further command after it; never parse a pasted row as action.
    if(literal && ch!=="\n")continue
    if(i>0 && !/[\s,;.]/.test(message[i-1]) && !/[,;]/.test(ch))continue
    const match=message.slice(i).match(literal?/^\n\s*(?:luego|despu[eé]s|a continuaci[oó]n)\s+/i:CONNECTOR)
    if(!match)continue
    const next=message.slice(i+match[0].length)
    if(!ACTION.test(normalizeIntent(next)))continue
    if(literal && !/^\s*(?:luego|despu[eé]s|a continuaci[oó]n)/i.test(message.slice(i+1)))continue
    const part=message.slice(from,i).trim().replace(/[,;.]$/,"")
    if(!part)continue
    result.push(part);from=i+match[0].length; i=from-1;literal=false
  }
  const tail=message.slice(from).trim()
  if(tail)result.push(tail)
  return result.length?result:[message]
}

export function isWorkflowRequest(message:string) { return splitClawWorkflow(message).length>1 }
export function isCreatorRevision(message:string){
  return /^(?:ahora\s+)?(?:modifical[oa]|mejoral[oa]|amplial[oa]|hazl[oa] mas|modifica (?:lo anterior|la presentacion anterior|el documento anterior)|mejora (?:lo anterior|la presentacion anterior|el documento anterior)|revisa (?:el borrador anterior|lo anterior))\b/.test(normalizeIntent(message).trim())
}
export function isImageRevision(message:string){
  if(/^(?:ahora\s+)?(?:genera|crea|haz) otra imagen (?:de|sobre|acerca de)\b/.test(normalizeIntent(message).trim()))return false
  return /^(?:ahora\s+)?(?:regenera (?:la|esa|esta) imagen|genera otra imagen|crea otra imagen|haz otra imagen|mejora (?:la|esa|esta) imagen|hazl[oa] mas|hazl[oa] con|hazl[oa] en|cambia (?:el estilo|los colores) de la imagen)\b/.test(normalizeIntent(message).trim())
}
export function isPriorReference(message:string) {
  return /\b(?:lo anterior|la anterior|el anterior|respuesta anterior|resultado anterior|con eso|con esto|con este analisis|con el analisis anterior|a partir de este analisis|a partir de eso|a partir de lo anterior|basad[oa] en lo anterior|guardal[oa]|hazl[oa]|mejoral[oa]|modifical[oa]|resumel[oa]|traducel[oa]|conviertel[oa]|amplial[oa])\b/.test(normalizeIntent(message))
}
export function isRepeatReference(message:string) {
  return /^(?:por favor\s+)?(?:repite|muestrame de nuevo|vuelve a mostrar|muestra otra vez)\s+(?:lo anterior|la respuesta anterior|el resultado anterior|tu respuesta anterior)[.!?]*$/.test(normalizeIntent(message).trim())
}
export function isAmbiguousActionReplay(message:string) {
  return /^(?:ahora\s+)?(?:hazlo otra vez|repite la accion|ejecutalo de nuevo|vuelve a hacerlo|haz lo mismo)[.!?]*$/.test(normalizeIntent(message).trim())
}
export function isUnsafeSequencePart(message:string){
  const n=normalizeIntent(message)
  return /\b(?:publica|comparte|elimina|borra|envia|invita|cambia permisos|modifica permisos|hace publico)\b/.test(n) ||
    /\b(?:no|sin)\s+(?:crea|crear|genera|generar|guarda|guardar|publicar|comparte|enviar|elimina)\w*\b/.test(n)
}
// Prevent implicit side effects and model-powered command parsing within a chain.
export const CHAIN_TOOLS = new Set<ToolName>([
  "list_resources","search_library","lookup_curriculum","search_web_sources","ask_paper",
  "solve_math","make_chart","summarize_text","translate_text","proofread_text","adapt_for_pie",
  "explain_concept","research_topic","write_document","generate_rubric","plan_curriculum",
  "generate_exam_questions","create_creator_document","create_workspace","save_workspace_note",
  "create_whiteboard","make_data_table","create_notebook","generate_form","generate_qr","generate_image",
])
export const SOURCE_CHAIN_TOOLS=new Set<ToolName>([
 "summarize_text","translate_text","proofread_text","adapt_for_pie","explain_concept","write_document",
 "generate_rubric","plan_curriculum","generate_exam_questions","create_creator_document",
 "create_whiteboard","make_data_table","generate_form","generate_image",
])
export type ClawStep = {tool: string; label: string; status: "completed"|"queued"|"failed"|"prepared"|"recommendation"; engine: "deterministic"|"agent"|"ai"|"manual"|"navigation"; elapsedMs:number}
export type ClawMetrics = {
  toolExecutions:number
  deterministicSteps:number
  gatewayRequests:number
  specializedExecutions:number
  reusedResults:number
  reportedTokens:number | null
}
export const emptyClawMetrics=():ClawMetrics=>({toolExecutions:0,deterministicSteps:0,gatewayRequests:0,specializedExecutions:0,reusedResults:0,reportedTokens:null})
