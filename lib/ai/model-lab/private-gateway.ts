/** Fixed private inference bridge. Never accept an inference URL or token from the browser. */
export type LabRemoteModel = {
  id: string;
  available: boolean;
  loaded?: boolean;
  detail?: string;
};
export type LabChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type LabInferenceResponse = {
  model: string;
  text: string;
  latencyMs: number;
  promptTokens: number | null;
  completionTokens: number | null;
  engine: string;
};
export class LabInferenceError extends Error {
  readonly status:number;
  constructor(message:string,status:number=503){super(message);this.status=status}
}
function config(){
  const input=process.env.EDUAI_MODEL_LAB_INFERENCE_URL?.trim();
  const token=process.env.EDUAI_MODEL_LAB_INFERENCE_TOKEN?.trim();
  if(!input||!token)return null;
  let url:URL;
  try{url=new URL(input)}catch{return null}
  const allowedLocal=["localhost","127.0.0.1","[::1]","::1"].includes(url.hostname);
  if(url.username||url.password||url.search||url.hash||
    !(url.protocol==="https:"||(url.protocol==="http:"&&allowedLocal)))return null;
  // The browser cannot override the host; a fixed administrator-controlled URL is used.
  return {base:url.href.replace(/\/$/,""),token};
}
export function configuredLabInference():boolean{return Boolean(config())}
async function callRemote(path:string,init:RequestInit,deadlineMs:number){
  const cfg=config();
  if(!cfg)throw new LabInferenceError("El motor Nano/Lite todavía no está conectado al servidor Dell.",503);
  const controller=new AbortController();
  const id=setTimeout(()=>controller.abort(),deadlineMs);
  const headers:Record<string,string>={
    "Authorization":"Bearer "+cfg.token,"Content-Type":"application/json",
  };
  const cfId=process.env.EDUAI_MODEL_LAB_CF_CLIENT_ID?.trim();
  const cfSecret=process.env.EDUAI_MODEL_LAB_CF_CLIENT_SECRET?.trim();
  if(cfId&&cfSecret){
    headers["CF-Access-Client-Id"]=cfId;
    headers["CF-Access-Client-Secret"]=cfSecret;
  }
  try{
    const response=await fetch(cfg.base+path,{
      ...init,headers,
      cache:"no-store",redirect:"error",signal:controller.signal,
    });
    if(!response.ok){
      if(response.status===401)throw new LabInferenceError("Credencial interna del laboratorio rechazada.",503);
      if(response.status===404)throw new LabInferenceError("Motor o tarea no disponible en el Dell.",path.startsWith("/hybrid/")?404:503);
      if(response.status===429)throw new LabInferenceError("El motor está ocupado. Vuelve a intentarlo.",503);
      throw new LabInferenceError("Motor Nano/Lite no disponible (HTTP "+response.status+").",503);
    }
    return await response.json() as unknown;
  }catch(error){
    if(error instanceof LabInferenceError)throw error;
    throw new LabInferenceError("No se pudo conectar al motor del Dell o se agotó el tiempo de respuesta.",503);
  }finally{clearTimeout(id)}
}
export async function probeLabInference():Promise<{online:boolean;models:LabRemoteModel[];reason?:string}>{
  if(!configuredLabInference())return {online:false,models:[],reason:"Servicio Dell no configurado"};
  try{
    const payload=await callRemote("/models",{method:"GET"},4500) as Record<string,unknown>;
    const models=Array.isArray(payload.models)?payload.models.filter((item):item is LabRemoteModel=>{
      if(!item||typeof item!=="object")return false;
      const v=item as Record<string,unknown>;
      return typeof v.id==="string"&&typeof v.available==="boolean";
    }).map(model=>({id:model.id.slice(0,30),available:model.available,loaded:Boolean(model.loaded),detail:typeof model.detail==="string"?model.detail.slice(0,120):undefined})):[];
    return {online:true,models};
  }catch{return {online:false,models:[],reason:"Servicio Dell desconectado"}}
}
export async function inferLabModel(model:string,messages:LabChatMessage[]):Promise<LabInferenceResponse>{
  const started=Date.now();
  const payload=await callRemote("/chat",{
    method:"POST",
    body:JSON.stringify({model,messages,max_new_tokens:192,temperature:0.15}),
  },52000) as Record<string,unknown>;
  if(typeof payload.text!=="string"||!payload.text.trim()||payload.text.length>15000||payload.model!==model){
    throw new LabInferenceError("El servicio devolvió una respuesta inválida.",502);
  }
  const number=(value:unknown)=>typeof value==="number"&&Number.isFinite(value)&&value>=0?value:null;
  return {
    model,
    text:payload.text.slice(0,15000),
    latencyMs:number(payload.latency_ms)??Date.now()-started,
    promptTokens:number(payload.prompt_tokens),
    completionTokens:number(payload.completion_tokens),
    engine:typeof payload.engine==="string"?payload.engine.slice(0,70):"transformers-peft",
  };
}

/** Non-blocking inference tickets; Vercel does not hold a request while the Dell loads weights. */
export type LabJobState = {
  model:string;
  state:"running"|"completed"|"error";
  result?:LabInferenceResponse;
  error?:string;
};
export async function enqueueLabInference(model:string,messages:LabChatMessage[]){
  const payload=await callRemote("/jobs",{
    method:"POST",
    body:JSON.stringify({model,messages,max_new_tokens:96}),
  },12000) as Record<string,unknown>;
  if(payload.model!==model||typeof payload.job_id!=="string"||!(/^[A-Za-z0-9_-]{24,64}$/.test(payload.job_id))){
    throw new LabInferenceError("El servidor no devolvió un identificador de tarea válido.",502);
  }
  return payload.job_id;
}
export async function inspectLabInferenceJob(model:string,jobId:string):Promise<LabJobState>{
  if(!/^[A-Za-z0-9_-]{24,64}$/.test(jobId))throw new LabInferenceError("Identificador de tarea inválido.",400);
  const body=await callRemote("/jobs/"+jobId,{method:"GET"},8000) as Record<string,unknown>;
  if(body.model!==model)throw new LabInferenceError("La tarea no corresponde al modelo solicitado.",403);
  if(body.state==="running")return {model,state:"running"};
  if(body.state==="error")return {model,state:"error",error:"El modelo falló durante la inferencia. Revisa el registro del Dell."};
  const val=body.result;
  if(body.state!=="completed"||!val||typeof val!=="object")
    throw new LabInferenceError("Estado de tarea inesperado.",502);
  const reply=val as Record<string,unknown>;
  if(reply.model!==model||typeof reply.text!=="string"||!reply.text.trim()||reply.text.length>15000)
    throw new LabInferenceError("Respuesta del modelo inválida.",502);
  const number=(value:unknown)=>typeof value==="number"&&Number.isFinite(value)&&value>=0?value:null;
  return {model,state:"completed",result:{
    model,text:reply.text,engine:typeof reply.engine==="string"?reply.engine.slice(0,70):"transformers-peft",
    latencyMs:number(reply.latency_ms)??0,
    promptTokens:number(reply.prompt_tokens),completionTokens:number(reply.completion_tokens),
  }};
}

/** Uses the same private host/token as inference, without probing or loading models. */
export async function verifyLabSubtraction(prompt:string,candidate?:string){
  const {parseExactVerification}=await import("./exact-verification");
  const payload=await callRemote("/verify-math",{
    method:"POST",body:JSON.stringify({prompt,candidate:candidate??null}),
  },8000);
  try{return parseExactVerification(payload)}
  catch{throw new LabInferenceError("El Dell devolvió una comprobación inválida.",502)}
}


/** Version-matched experimental Hybrid using the existing private Dell bridge. */
export const HYBRID_MODEL = "eduai-hybrid-d332-p6";
export const HYBRID_VERSION = "D33.2";
export const HYBRID_POLICY = "P6";
export const HYBRID_AREAS = ["auto","general","matematica","ciencias","lenguaje","tecnologia","ingles","artes","historia","musica","parvularia","seguridad"] as const;
export type HybridArea = typeof HYBRID_AREAS[number];
export type HybridReply = {
  model:typeof HYBRID_MODEL; version:typeof HYBRID_VERSION; policy:typeof HYBRID_POLICY;
  area:string; route:string; engine:string; text:string; checkpoint:"K1"|null;
  artifactSha256:string|null; latencyMs:number|null; promptTokens:number|null;
  completionTokens:number|null; truncated:boolean;
};
export type HybridStatus = {
  online:boolean; cpuAvailable:boolean; llmAvailable:boolean; llmLoaded:boolean; reason:string|null;
};
export type HybridJob = {state:"running";jobId:string}|{state:"completed";result:HybridReply}|{state:"unavailable"|"error"};
const record=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:{};
const numeric=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)&&v>=0?v:null;
export function parseHybridReply(value:unknown):HybridReply{
  const r=record(value);
  if(r.model!==HYBRID_MODEL||r.version!==HYBRID_VERSION||r.policy!==HYBRID_POLICY||
    typeof r.text!=="string"||!r.text.trim()||r.text.length>15000||
    typeof r.route!=="string"||!(/^[a-z0-9_]{1,64}$/.test(r.route))||
    typeof r.area!=="string"||!(HYBRID_AREAS as readonly string[]).includes(r.area)||typeof r.truncated!=="boolean")
    throw new LabInferenceError("Respuesta Hybrid no válida; no se registró como respuesta del modelo.",502);
  const llm=r.route==="model";
  if(llm&&(r.checkpoint!=="K1"||r.engine!=="llama.cpp-gguf-cpu"||
    typeof r.artifact_sha256!=="string"||!/^[a-f0-9]{64}$/.test(r.artifact_sha256)))
    throw new LabInferenceError("El artefacto Hybrid no corresponde al candidato certificado.",502);
  if(!llm&&(r.engine!=="python-p6"||r.checkpoint!==null||r.artifact_sha256!==null||
    r.prompt_tokens!==0||r.completion_tokens!==0||r.truncated))
    throw new LabInferenceError("Metadatos de ruta determinista no válidos.",502);
  return {model:HYBRID_MODEL,version:HYBRID_VERSION,policy:HYBRID_POLICY,area:r.area,route:r.route,
    engine:llm?"llama.cpp-gguf-cpu":"python-p6",text:r.text,checkpoint:llm?"K1":null,
    artifactSha256:llm?r.artifact_sha256 as string:null,
    latencyMs:numeric(r.latency_ms),promptTokens:numeric(r.prompt_tokens),
    completionTokens:numeric(r.completion_tokens),truncated:r.truncated};
}
export async function probeHybrid():Promise<HybridStatus>{
  try{
    const r=record(await callRemote("/hybrid/status",{method:"GET"},4500));
    if(r.model!==HYBRID_MODEL||r.version!==HYBRID_VERSION||r.policy!==HYBRID_POLICY||
      typeof r.cpu_available!=="boolean"||typeof r.llm_available!=="boolean")
      return {online:false,cpuAvailable:false,llmAvailable:false,llmLoaded:false,reason:"El Dell aún no anuncia D33.2 P6."};
    return {online:true,cpuAvailable:r.cpu_available,llmAvailable:r.llm_available,
      llmLoaded:r.llm_available&&r.llm_loaded===true,
      reason:r.llm_available?null:"El núcleo CPU está disponible; falta certificar el artefacto K1 cuantizado."};
  }catch{
    return {online:false,cpuAvailable:false,llmAvailable:false,llmLoaded:false,
      reason:configuredLabInference()?"Dell desconectado o Hybrid sin instalar.":"Puente privado Dell no configurado."};
  }
}
export function parseHybridJob(value:unknown):HybridJob{
  const r=record(value);
  if(r.model!==HYBRID_MODEL)throw new LabInferenceError("Tarea de modelo inesperada.",502);
  if(r.state==="completed")return {state:"completed",result:parseHybridReply(r.result)};
  if(r.state==="unavailable"||r.state==="error")return {state:r.state};
  if(r.state==="running"&&typeof r.job_id==="string"&&/^[A-Za-z0-9_-]{24,64}$/.test(r.job_id))
    return {state:"running",jobId:r.job_id};
  throw new LabInferenceError("Estado de inferencia Hybrid no válido.",502);
}
export async function enqueueHybrid(prompt:string,area:HybridArea,history:LabChatMessage[]):Promise<HybridJob>{
  return parseHybridJob(await callRemote("/hybrid/jobs",{method:"POST",body:JSON.stringify({
    model:HYBRID_MODEL,prompt,area,history,
  })},12000));
}
export async function inspectHybrid(jobId:string):Promise<HybridJob>{
  if(!/^[A-Za-z0-9_-]{24,64}$/.test(jobId))throw new LabInferenceError("Tarea inválida.",400);
  const r=record(await callRemote("/hybrid/jobs/"+jobId,{method:"GET"},8000));
  return parseHybridJob(r.state==="running"?{...r,job_id:jobId}:r);
}
