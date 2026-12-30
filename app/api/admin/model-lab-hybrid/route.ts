import { NextRequest, NextResponse } from "next/server";
import { getImageLab, postImageLab } from "@/lib/ai/model-lab/image-lab-handler";
import { createClient as sessionClient } from "@/lib/supabase/server";
import { createClient as serviceClient } from "@supabase/supabase-js";
import {
  HYBRID_MODEL, HYBRID_VERSION, HYBRID_POLICY, HYBRID_AREAS, probeHybrid, enqueueHybrid, inspectHybrid,
  LabInferenceError, type HybridArea, type HybridJob, type HybridReply, type LabChatMessage,
} from "@/lib/ai/model-lab/private-gateway";

export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=30;
const HEADERS={"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"};
const TABLE="eduai_hybrid_lab_turns";
const FIELDS="id,conversation_id,prompt,area,state,reply,error_code,created_at,completed_at";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PAGE=100;
type Turn={id:string;conversation_id:string;prompt:string;area:HybridArea;state:"pending"|"answered"|"failed";
  reply:HybridReply|null;error_code:string|null;created_at:string;completed_at:string|null;remote_job_id?:string|null};
function response(data:unknown,status=200){return NextResponse.json(data,{status,headers:HEADERS})}
function db(){
  const url=process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error("History unavailable");
  return serviceClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
}
async function identity(){
  const auth=await sessionClient();
  const {data:{user},error}=await auth.auth.getUser();
  if(error||!user?.email)return null;
  const admin=await auth.from("admin_emails").select("email").eq("email",user.email).maybeSingle();
  return !admin.error&&admin.data?user.id:null;
}
function legalOrigin(req:NextRequest){
  const origin=req.headers.get("origin");
  if(!origin)return true;
  try{
    const u=new URL(origin);
    return u.host===(req.headers.get("x-forwarded-host")||req.headers.get("host")) &&
      (u.protocol==="https:"||(u.protocol==="http:"&&["localhost","127.0.0.1"].includes(u.hostname)));
  }catch{return false}
}
function publicTurn(t:Turn){const {remote_job_id:_,...safe}=t;return safe}
function historyUnavailable(){return response({error:"El historial privado de Hybrid no está disponible. Revisa la migración antes de enviar preguntas.",historyReady:false},503)}
function jobUpdate(job:HybridJob){
  if(job.state==="running")return {remote_job_id:job.jobId};
  if(job.state==="completed")return {state:"answered",reply:job.result,remote_job_id:null,error_code:null,completed_at:new Date().toISOString()};
  return {state:"failed",reply:null,remote_job_id:null,error_code:job.state==="unavailable"?"LLM_NOT_CERTIFIED":"INFERENCE_FAILED",completed_at:new Date().toISOString()};
}
async function updateTurn(user:string,id:string,updates:Record<string,unknown>){
  const result=await db().from(TABLE).update(updates).eq("user_id",user).eq("id",id).eq("state","pending").select(FIELDS).maybeSingle();
  if(result.error)throw new Error("History update failed");
  if(result.data)return result.data;
  const stored=await db().from(TABLE).select(FIELDS).eq("user_id",user).eq("id",id).maybeSingle();
  if(stored.error||!stored.data)throw new Error("History lookup failed");
  return stored.data;
}
function expired(t:Turn,ms:number){return Date.now()-Date.parse(t.created_at)>ms}
function failed(code:string){return {state:"failed",reply:null,remote_job_id:null,error_code:code,completed_at:new Date().toISOString()}}
export async function GET(req:NextRequest){
  if(req.nextUrl.searchParams.get("engine")==="image") return getImageLab();
  const user=await identity();
  if(!user)return response({error:"Acceso solo para administración."},403);
  const turn=req.nextUrl.searchParams.get("turn");
  try{
    if(turn!==null){
      if(!UUID.test(turn))return response({error:"Conversación inválida."},400);
      const stored=await db().from(TABLE).select(FIELDS+",remote_job_id").eq("user_id",user).eq("id",turn).maybeSingle();
      if(stored.error)return historyUnavailable();
      if(!stored.data)return response({error:"No se encontró la consulta."},404);
      const t=stored.data as unknown as Turn;
      if(t.state!=="pending")return response({turn:publicTurn(t)});
      if(!t.remote_job_id){
        if(expired(t,120000))return response({turn:await updateTurn(user,t.id,failed("SUBMISSION_UNCONFIRMED"))});
        return response({turn:publicTurn(t)});
      }
      try{
        const job=await inspectHybrid(t.remote_job_id);
        if(job.state==="running")return response({turn:publicTurn(t)});
        return response({turn:await updateTurn(user,t.id,jobUpdate(job))});
      }catch(error){
        if(error instanceof LabInferenceError&&error.status===404)
          return response({turn:await updateTurn(user,t.id,failed("JOB_EXPIRED"))});
        return response({turn:publicTurn(t),temporary:true});
      }
    }
    const raw=req.nextUrl.searchParams.get("offset")||"0";
    const offset=Number(raw);
    if(!Number.isSafeInteger(offset)||offset<0||offset>50000)return response({error:"Página inválida."},400);
    const conversation=req.nextUrl.searchParams.get("conversation");
    if(conversation!==null&&!UUID.test(conversation))return response({error:"Conversación inválida."},400);
    let query=db().from(TABLE).select(FIELDS).eq("user_id",user);
    if(conversation)query=query.eq("conversation_id",conversation);
    const [history,status]=await Promise.all([
      query.order("created_at",{ascending:false}).order("id",{ascending:false}).range(offset,offset+PAGE-1),
      probeHybrid(),
    ]);
    if(history.error)return response({status,historyReady:false,turns:[],error:"Falta habilitar el historial privado de Hybrid."},503);
    return response({status,historyReady:true,turns:history.data||[],nextOffset:history.data?.length===PAGE?offset+PAGE:null,
      model:HYBRID_MODEL,version:HYBRID_VERSION,policy:HYBRID_POLICY});
  }catch{return historyUnavailable()}
}
export async function POST(req:NextRequest){
  if(req.nextUrl.searchParams.get("engine")==="image") return postImageLab(req);
  const user=await identity();
  if(!user)return response({error:"Acceso solo para administración."},403);
  if(!legalOrigin(req))return response({error:"Origen no permitido."},403);
  if(!req.headers.get("content-type")?.startsWith("application/json"))return response({error:"Formato no admitido."},415);
  let body:Record<string,unknown>;
  try{
    const raw=await req.text();
    if(new TextEncoder().encode(raw).length>12000)return response({error:"Solicitud demasiado grande."},413);
    const value=JSON.parse(raw);
    if(!value||typeof value!=="object"||Array.isArray(value))throw new Error();
    body=value;
  }catch{return response({error:"JSON inválido."},400)}
  const prompt=typeof body.prompt==="string"?body.prompt.trim():"";
  const id=String(body.id||"");const conversation=String(body.conversationId||"");
  const area=body.area;
  if(!prompt||prompt.length>2500||!UUID.test(id)||!UUID.test(conversation)||
    typeof area!=="string"||!(HYBRID_AREAS as readonly string[]).includes(area))
    return response({error:"Pregunta o conversación inválida."},400);
  try{
    const admin=db();
    const existing=await admin.from(TABLE).select(FIELDS).eq("user_id",user).eq("id",id).maybeSingle();
    if(existing.error)return historyUnavailable();
    if(existing.data)return response({turn:existing.data});
    // History is loaded by authenticated owner, not supplied from the browser.
    const prev=await admin.from(TABLE).select("prompt,reply").eq("user_id",user).eq("conversation_id",conversation)
      .eq("state","answered").order("created_at",{ascending:false}).limit(3);
    if(prev.error)return historyUnavailable();
    const recent=await admin.from(TABLE).select("id",{count:"exact",head:true})
      .eq("user_id",user).gte("created_at",new Date(Date.now()-300000).toISOString());
    if(recent.error)return historyUnavailable();
    if((recent.count||0)>=12)return response({error:"Límite de pruebas alcanzado; vuelve a intentarlo en unos minutos."},429);
    const history:LabChatMessage[]=[];
    // Bound the wire request by UTF-8 bytes, not only JavaScript code units.
    const enc=new TextEncoder();
    let budget=10000-enc.encode(prompt).length;
    for(const p of prev.data||[]){
      const q=String(p.prompt||"").slice(0,1500),a=typeof p.reply?.text==="string"?p.reply.text.slice(0,1500):"";
      const bytes=enc.encode(q+a).length+100;
      if(q&&a&&bytes<=budget){
        history.unshift({role:"user",content:q},{role:"assistant",content:a});budget-=bytes;
      }
    }
    const created=await admin.from(TABLE).insert({user_id:user,id,conversation_id:conversation,prompt,area,state:"pending"}).select(FIELDS).single();
    if(created.error){
      if(created.error.code==="23505"){
        const duplicate=await admin.from(TABLE).select(FIELDS).eq("user_id",user).eq("id",id).maybeSingle();
        if(duplicate.data)return response({turn:duplicate.data});
        return response({error:"Hay una consulta pendiente; espera o recupérala desde el historial."},409);
      }
      return historyUnavailable();
    }
    try{
      const job=await enqueueHybrid(prompt,area as HybridArea,history);
      return response({turn:await updateTurn(user,id,jobUpdate(job))});
    }catch{
      return response({turn:await updateTurn(user,id,failed("SERVICE_UNAVAILABLE"))});
    }
  }catch{return historyUnavailable()}
}
