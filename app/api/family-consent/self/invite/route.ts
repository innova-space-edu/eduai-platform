import { NextRequest } from "next/server"
import { createClient as sessionClient } from "@/lib/supabase/server"
import { createFamilyAdminClient, createInvitationToken, privateResponse, safeEmail } from "@/lib/family-consent/server"
import { sendGuardianConsentEmail } from "@/lib/family-consent/email"
import { FAMILY_CONSENT_VERSION } from "@/lib/family-consent/config"

export const runtime = "nodejs"
const PLATFORM = "eduai" as const
export async function GET() {
  try {
    const auth = await sessionClient()
    const {data:{user},error}=await auth.auth.getUser()
    if(error||!user)return privateResponse({error:"Inicia sesión."},401)
    const db=createFamilyAdminClient()
    const {data:age,error:ageError}=await db.from("family_age_status").select("declared_birth_date").eq("user_id",user.id).maybeSingle()
    if(ageError)return privateResponse({error:"No se pudo verificar la edad."},503)
    if(!age?.declared_birth_date)return privateResponse({status:"age_required"})
    const {data:decision,error:decisionError}=await db.from("family_authorization_requests").select("status,decisions,document_version").eq("student_user_id",user.id).eq("platform",PLATFORM).in("status",["approved","revoked"]).order("updated_at",{ascending:false}).limit(1).maybeSingle()
    if(decisionError)return privateResponse({error:"No se pudo verificar el estado."},503)
    if(decision?.status==="approved"&&decision.document_version===FAMILY_CONSENT_VERSION&&decision.decisions?.platform_access===true)return privateResponse({status:"approved"})
    const {data:latest,error:latestError}=await db.from("family_authorization_requests").select("status,guardian_email,expires_at").eq("student_user_id",user.id).eq("platform",PLATFORM).order("issued_at",{ascending:false}).limit(1).maybeSingle()
    if(latestError)return privateResponse({error:"No se pudo verificar el estado."},503)
    return privateResponse({status:latest?.status||"not_requested",guardianEmail:latest?.guardian_email||safeEmail(user.user_metadata?.guardian_email),expiresAt:latest?.expires_at||null})
  }catch{return privateResponse({error:"No se pudo consultar la solicitud."},503)}
}

export async function POST(req: NextRequest) {
 try {
   const auth = await sessionClient()
   const { data: { user }, error } = await auth.auth.getUser()
   if (error || !user) return privateResponse({ error: "Inicia sesión para solicitar la autorización familiar." }, 401)
   const db = createFamilyAdminClient()
   const { data: lockedAge, error: lockedError } = await db.from("family_age_status")
     .select("declared_birth_date").eq("user_id",user.id).maybeSingle()
   if (lockedError) return privateResponse({error:"No se pudo verificar la edad de la cuenta."},503)
   const rawDOB = String(lockedAge?.declared_birth_date || "")
   const dob = new Date(rawDOB + "T00:00:00")
   const today = new Date()
   const minor = rawDOB && !Number.isNaN(dob.getTime()) &&
      dob > new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
   if (!minor) return privateResponse({ error: "No se puede confirmar que la cuenta corresponda a un menor." }, 409)
   const body=await req.json().catch(()=>null)
   const email = safeEmail(body?.guardianEmail)
   if (!email || email === user.email?.toLowerCase()) return privateResponse({ error: "Falta un correo diferente del estudiante para el representante legal." }, 400)
   // Never claim dispatch success if a verified transactional sender is unavailable.
   if (!process.env.RESEND_API_KEY || !process.env.FAMILY_CONSENT_FROM_EMAIL) {
     return privateResponse({ error: "Envío pendiente: correo institucional no configurado." }, 503)
   }
   const { data: previous, error: previousError } = await db.from("family_authorization_requests")
     .select("id,status,issued_at,expires_at,guardian_email")
     .eq("student_user_id",user.id).eq("platform",PLATFORM)
     .order("issued_at",{ascending:false}).limit(1).maybeSingle()
   if (previousError) return privateResponse({ error: "No se pudo verificar el estado de la autorización." }, 503)
   const {data:decision,error:decisionError}=await db.from("family_authorization_requests").select("status,decisions,document_version").eq("student_user_id",user.id).eq("platform",PLATFORM).in("status",["approved","revoked"]).order("updated_at",{ascending:false}).limit(1).maybeSingle()
   if(decisionError)return privateResponse({error:"No se pudo verificar la autorización."},503)
   if(decision?.status==="approved"&&decision.document_version===FAMILY_CONSENT_VERSION&&decision.decisions?.platform_access===true)
     return privateResponse({status:"approved",message:"Existe autorización institucional vigente."})
   if(previous?.status==="submitted")return privateResponse({status:"submitted",message:"El apoderado ya respondió. La autorización está en revisión institucional."})
   // Prevent repeated sends across addresses. A correction is possible after the cooldown.
   const {count,error:limitError}=await db.from("family_authorization_requests").select("id",{count:"exact",head:true}).eq("student_user_id",user.id).eq("platform",PLATFORM).gte("issued_at",new Date(Date.now()-24*3600000).toISOString())
   if(limitError)return privateResponse({error:"No se pudo comprobar el límite de solicitudes."},503)
   if((count||0)>=3)return privateResponse({error:"Límite de tres solicitudes por día. Intenta mañana o contacta a soporte."},429)
   if(previous?.status==="invited"&&Date.now()-Date.parse(previous.issued_at)<10*60000)return privateResponse({status:"invited",message:"Se solicitó un correo recientemente. Revisa la bandeja y espera diez minutos antes de reintentar."})

   if (previous && ["invited","submitted"].includes(previous.status) &&
       previous.guardian_email === email && Date.now()-Date.parse(previous.issued_at)<24*3600000 &&
       Date.parse(previous.expires_at)>Date.now())
     return privateResponse({ status:previous.status, message:"Existe una invitación reciente o un documento en revisión. Solicita ayuda a administración si no fue recibido." })
   const {token,tokenHash} = createInvitationToken()
   const expiry = new Date(Date.now()+7*86400000).toISOString()
   const {data:created,error:createError} = await db.from("family_authorization_requests")
     .insert({student_user_id:user.id,platform:PLATFORM,
       institution_name: "Innova Space Edu SpA",
       guardian_email:email,token_sha256:tokenHash,document_version:FAMILY_CONSENT_VERSION,
       status:"invited",expires_at:expiry,issued_by:user.id,
     }).select("id").single()
   if(createError||!created) return privateResponse({error:"No se pudo crear la solicitud familiar."},503)
   const link = new URL("/autorizacion-familiar/"+encodeURIComponent(token),"https://eduai.innova-space-edu.cl").toString()
   try {
     await sendGuardianConsentEmail(email,link,PLATFORM)
   } catch {
     await db.from("family_authorization_requests").update({status:"rejected",decision_note:"Fallo técnico de entrega; reintentar nueva solicitud",updated_at:new Date().toISOString()}).eq("id",created.id).eq("status","invited")
     return privateResponse({error:"No se confirmó el envío. La cuenta permanecerá bloqueada; reintenta más tarde."},503)
   }
   await db.from("family_authorization_events").insert({
     request_id:created.id,event_type:"guardian_email_provider_accepted",
     evidence_json:{sent_at:new Date().toISOString(),channel:"email",provider:"resend",delivery_verified:false},
   })
   return privateResponse({status:"invited",message:"El proveedor de correo aceptó la invitación. El menor seguirá sin acceso hasta la firma, entrega y validación institucional."})
 } catch {
   return privateResponse({error:"No se pudo tramitar la invitación."},503)
 }
}
