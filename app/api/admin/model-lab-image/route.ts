import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { assertAICapabilityAllowed } from "@/lib/ai/access-policy"
import { createHash } from "node:crypto"
import { buildEduAIImagePrompt, generateEduAIImage, EDUAI_IMAGE_MODEL, EDUAI_IMAGE_PROMPT_VERSION } from "@/lib/eduai-image-hybrid"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const maxDuration = 40
const HEADERS = {"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"}
const response = (data: unknown,status=200) => NextResponse.json(data,{status,headers:HEADERS})

async function administrator() {
  const auth = await createClient()
  const {data:{user},error} = await auth.auth.getUser()
  if(error || !user?.email) return null
  const admin = await auth.from("admin_emails").select("email").eq("email",user.email).maybeSingle()
  if(admin.error || !admin.data) return null
  return {auth,user}
}
function legalOrigin(req: NextRequest) {
  const origin=req.headers.get("origin")
  if(!origin) return true
  try {
    const u=new URL(origin)
    return u.host===(req.headers.get("x-forwarded-host")||req.headers.get("host")) &&
      (u.protocol==="https:" || (u.protocol==="http:" && ["localhost","127.0.0.1"].includes(u.hostname)))
  } catch {return false}
}
export async function GET(){
  if(!await administrator()) return response({error:"Acceso solo para administración."},403)
  return response({configured:Boolean(process.env.POLLINATIONS_API_KEY?.trim()),model:EDUAI_IMAGE_MODEL,hosting:"Pollinations",revisionCertified:false,policy:EDUAI_IMAGE_PROMPT_VERSION})
}
export async function POST(req:NextRequest){
  const admin=await administrator()
  if(!admin) return response({error:"Acceso solo para administración."},403)
  if(!legalOrigin(req)) return response({error:"Origen no permitido."},403)
  if(!req.headers.get("content-type")?.startsWith("application/json")) return response({error:"Formato no admitido."},415)
  try {await assertAICapabilityAllowed({supabase:admin.auth,userId:admin.user.id,capability:"image"})}
  catch {return response({error:"La cuenta no tiene permiso para generar imágenes."},403)}
  let data:Record<string,unknown>
  try {
    const raw=await req.text()
    if(new TextEncoder().encode(raw).length>12000) return response({error:"Solicitud demasiado grande."},413)
    data=JSON.parse(raw)
    if(!data || typeof data!=="object" || Array.isArray(data)) throw new Error()
  } catch {return response({error:"JSON inválido."},400)}
  const prompt=typeof data.prompt==="string"?data.prompt.trim():""
  const mode=data.mode
  const seed=data.seed
  if(!prompt || prompt.length>2500 || (mode!=="raw"&&mode!=="guided") ||
     typeof seed!=="number" || !Number.isSafeInteger(seed) || seed<0 || seed>2147483647)
    return response({error:"Prompt, modo o semilla inválidos."},400)
  // A fixed model, resolution and one output keep measurements comparable.
  // No gallery, cache, external attachment, additional AI call or fallback.
  const submittedPrompt=mode==="guided"?buildEduAIImagePrompt(prompt,"as explicitly requested"):prompt
  const started=performance.now()
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),28_000)
  try {
    const result=await generateEduAIImage(submittedPrompt,768,768,controller.signal,undefined,undefined,seed)
    const latencyMs=Math.round(performance.now()-started)
    if(!result.imageBase64) return response({error:result.error||"Generación no disponible.",latencyMs,mode,seed,model:EDUAI_IMAGE_MODEL},503)
    const bytes=Buffer.from(result.imageBase64.split(",")[1],"base64")
    return response({
      success:true,imageUrl:result.imageBase64,originalPrompt:prompt,submittedPrompt,mode,seed,
      seedRequested:true,model:EDUAI_IMAGE_MODEL,hosting:"Pollinations",revisionCertified:false,
      policy:mode==="guided"?EDUAI_IMAGE_PROMPT_VERSION:"raw",requestedWidth:768,requestedHeight:768,
      latencyMs,sha256:createHash("sha256").update(bytes).digest("hex"),bytes:bytes.length,
      createdAt:new Date().toISOString(),training:false
    })
  } finally {clearTimeout(timer)}
}
