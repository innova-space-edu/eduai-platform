"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import styles from "@/app/admin/model-lab/model-lab.module.css";
import { Bot, Clock3, Download, FlaskConical, History, LoaderCircle, Plus, RefreshCw, Send, WifiOff } from "lucide-react";
import ImageHybridLab from "./ImageHybridLab";
import type { HybridReply, HybridStatus, HybridArea } from "@/lib/ai/model-lab/private-gateway";

const API="/api/admin/model-lab-hybrid";
const AREAS:[HybridArea,string][]=[["auto","Automática"],["general","General"],["matematica","Matemática"],["ciencias","Ciencias"],["lenguaje","Lenguaje"],["tecnologia","Tecnología"],["ingles","Inglés"],["artes","Artes"],["historia","Historia"],["musica","Música"],["parvularia","Parvularia"],["seguridad","Seguridad"]];
const ERRORS:Record<string,string>={
  LLM_NOT_CERTIFIED:"Esta pregunta requiere el LLM. El artefacto K1 cuantizado aún no está certificado en el Dell; no se usó otro modelo.",
  SERVICE_UNAVAILABLE:"No fue posible conectar con el Hybrid en Dell. No se generó una respuesta.",
  INFERENCE_FAILED:"El motor encontró un error durante la inferencia; revisa el servicio Dell.",
  JOB_EXPIRED:"La tarea ya no está disponible en el Dell.",
  SUBMISSION_UNCONFIRMED:"No se pudo confirmar la recepción de la pregunta.",
};
type Turn={id:string;conversation_id:string;prompt:string;area:HybridArea;state:"pending"|"answered"|"failed";reply:HybridReply|null;error_code:string|null;created_at:string;completed_at:string|null};
function order(ts:Turn[]){return [...ts].sort((a,b)=>a.created_at.localeCompare(b.created_at)||a.id.localeCompare(b.id))}
function combine(old:Turn[],incoming:Turn[]){
  const map=new Map(old.map(t=>[t.id,t]));
  for(const t of incoming)map.set(t.id,t);
  return order([...map.values()]);
}
function exportHistory(turns:Turn[]){
  const url=URL.createObjectURL(new Blob([JSON.stringify({experiment:"EDUAI Hybrid D33.2 P6",conversations:turns},null,2)],{type:"application/json"}));
  const a=document.createElement("a");a.href=url;a.download="eduai-hybrid-historial-visible.json";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function TextHybridLabChat(){
  const [turns,setTurns]=useState<Turn[]>([]);
  const [conversation,setConversation]=useState("");
  const [prompt,setPrompt]=useState("");
  const [area,setArea]=useState<HybridArea>("auto");
  const [status,setStatus]=useState<HybridStatus|null>(null);
  const [historyReady,setHistoryReady]=useState(false);
  const [next,setNext]=useState<number|null>(null);
  const [loading,setLoading]=useState(true);
  const [sending,setSending]=useState(false);
  const [error,setError]=useState("");
  const [showHistory,setShowHistory]=useState(false);
  const [temporary,setTemporary]=useState(false);
  const scroll=useRef<HTMLDivElement>(null);
  const alive=useRef(true);

  const refresh=useCallback(async(offset=0)=>{
    setLoading(true);setError("");
    try{
      const res=await fetch(API+"?offset="+offset,{cache:"no-store"});
      const payload=await res.json();
      if(!alive.current)return;
      if(payload.status)setStatus(payload.status);
      setHistoryReady(payload.historyReady===true);
      if(!res.ok)throw new Error(payload.error||"No se pudo consultar el laboratorio.");
      const data=Array.isArray(payload.turns)?payload.turns as Turn[]:[];
      setTurns(prev=>combine(prev,data));
      setNext(typeof payload.nextOffset==="number"?payload.nextOffset:null);
      setConversation(prev=>prev||data[0]?.conversation_id||crypto.randomUUID());
    }catch(e){if(alive.current)setError(e instanceof Error?e.message:"Laboratorio no disponible.")}
    finally{if(alive.current)setLoading(false)}
  },[]);
  useEffect(()=>{alive.current=true;void refresh();return()=>{alive.current=false}},[refresh]);
  const pending=turns.find(t=>t.state==="pending")?.id;
  useEffect(()=>{
    if(!pending)return;
    let stop=false;
    let timer:ReturnType<typeof setTimeout>;
    const controller=new AbortController();
    const poll=async()=>{
      try{
        const res=await fetch(API+"?turn="+pending,{cache:"no-store",signal:controller.signal});
        const data=await res.json();
        if(stop)return;
        if(res.ok&&data.turn){
          setTurns(prev=>combine(prev,[data.turn as Turn]));
          setTemporary(Boolean(data.temporary));
          if(data.turn.state!=="pending")return;
        }else{setTemporary(true)}
      }catch{if(!stop)setTemporary(true)}
      if(!stop)timer=setTimeout(poll,2500);
    };
    timer=setTimeout(poll,900);
    return()=>{stop=true;clearTimeout(timer);controller.abort()};
  },[pending]);
  const current=useMemo(()=>turns.filter(t=>t.conversation_id===conversation),[turns,conversation]);
  const chats=useMemo(()=>{
    const set=new Map<string,Turn>();
    for(const t of turns)if(!set.has(t.conversation_id))set.set(t.conversation_id,t);
    return [...set.values()].reverse();
  },[turns]);
  useEffect(()=>{scroll.current?.scrollTo({top:scroll.current.scrollHeight,behavior:"smooth"})},[current.length,conversation,pending]);
  function createChat(){setConversation(crypto.randomUUID());setPrompt("");setArea("auto");setError("");setShowHistory(false)}
  const ready=historyReady&&Boolean(status?.online&&(status.cpuAvailable||status.llmAvailable));
  const canSend=ready&&!sending&&!pending&&Boolean(prompt.trim());
  async function send(){
    if(!canSend)return;
    const text=prompt.trim();const chat=conversation||crypto.randomUUID();const id=crypto.randomUUID();
    setConversation(chat);setSending(true);setError("");setTemporary(false);
    try{
      const res=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,conversationId:chat,prompt:text,area})});
      const data=await res.json();
      if(!alive.current)return;
      if(!res.ok)throw new Error(data.error||"No se pudo registrar la consulta.");
      if(!data.turn)throw new Error("Consulta no registrada.");
      setTurns(prev=>combine(prev,[data.turn as Turn]));setPrompt("");
    }catch(e){if(alive.current){void refresh().finally(()=>{if(alive.current)setError(e instanceof Error?e.message:"No se pudo enviar.")})}}
    finally{if(alive.current)setSending(false)}
  }
  return <section className={styles.labTextPanel + " flex min-w-0 flex-col rounded-[22px] border border-white/10 bg-[#081526] text-slate-100"}>
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-cyan-400/10 p-2.5 text-cyan-300"><FlaskConical className="h-5 w-5"/></span>
        <div><h2 className="text-lg font-extrabold">EDUAI Hybrid</h2><p className="text-xs text-slate-400">D33.2 · P6 · Laboratorio experimental privado</p></div></div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={()=>setShowHistory(!showHistory)} className="rounded-lg border border-white/10 p-2 lg:hidden" aria-label="Historial"><History className="h-4 w-4"/></button>
        <button type="button" onClick={()=>void refresh()} disabled={loading} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-bold disabled:opacity-50"><RefreshCw className={"h-4 w-4 "+(loading?"animate-spin":"")}/> Conexión</button>
        <span className={"rounded-full px-3 py-1.5 text-xs font-bold "+(status?.online?"bg-emerald-400/10 text-emerald-200":"bg-amber-400/10 text-amber-200")}>
          {status?.online?(status.llmLoaded?"Hybrid conectado":status.llmAvailable?"Artefacto configurado":"Núcleo CPU conectado"):<><WifiOff className="mr-1 inline h-3.5 w-3.5"/>Sin conexión</>}
        </span>
      </div>
    </header>
    <div className={"shrink-0 text-xs leading-5 px-4 py-2 border-b border-white/10 "+(status?.llmAvailable?"text-slate-300":"text-amber-200")}>
      {status?.reason||"Candidato experimental; la calidad del chat y del artefacto cuantizado debe verificarse de forma independiente."}
      {" "}Las conversaciones se guardan exclusivamente en tu historial privado; no se incorporan a entrenamiento automáticamente.
    </div>
    <div className={styles.labChatGrid + " grid min-h-0 flex-1 lg:grid-cols-[250px_minmax(0,1fr)]"}>
      <aside className={styles.labHistory + " " + (showHistory?"block":"hidden")+" min-h-0 border-b border-white/10 bg-[#0a1728] p-3 lg:block lg:border-b-0 lg:border-r"}>
        <button type="button" onClick={createChat} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-3 py-2.5 text-sm font-extrabold text-slate-950"><Plus className="h-4 w-4"/>Nuevo chat</button>
        <div className="mt-4 mb-2 flex items-center justify-between text-xs font-bold text-slate-400"><span>HISTORIAL</span><History className="h-4 w-4"/></div>
        <div className="max-h-72 space-y-1 overflow-y-auto lg:max-h-[400px]">
          {chats.map(t=><button type="button" key={t.conversation_id} onClick={()=>{setConversation(t.conversation_id);setShowHistory(false);setPrompt("");setError("")}}
            className={"block w-full rounded-lg border px-3 py-2 text-left text-sm "+(conversation===t.conversation_id?"border-cyan-400/40 bg-cyan-500/10":"border-transparent hover:bg-white/5")}>
            <span className="block truncate">{t.prompt}</span><span className="block text-[10px] text-slate-400">{new Date(t.created_at).toLocaleString("es-CL")}</span></button>)}
          {!chats.length&&<p className="px-2 py-4 text-xs text-slate-500">No tienes conversaciones guardadas.</p>}
        </div>
        {next!==null&&<button type="button" disabled={loading} onClick={()=>void refresh(next)} className="mt-3 w-full rounded-lg border border-white/10 p-2 text-xs">Cargar más</button>}
        <button type="button" disabled={!current.length} onClick={()=>exportHistory(current)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-2 py-2 text-xs disabled:opacity-40"><Download className="h-4 w-4"/>Exportar chat visible</button>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-col">
        <div ref={scroll} className={styles.labMessages + " min-h-0 min-w-0 flex-1 space-y-5 px-4 py-5 sm:px-6"} aria-live="polite">
          {!current.length&&<div className="mx-auto flex min-h-[100px] max-w-md flex-col items-center justify-center text-center">
            <span className="mb-4 rounded-2xl bg-cyan-400/10 p-4 text-cyan-200"><Bot className="h-9 w-9"/></span>
            <h3 className="text-lg font-bold">Prueba EDUAI Hybrid</h3><p className="mt-2 text-sm leading-6 text-slate-400">Escribe una pregunta educativa, observa las respuestas reales y vuelve al historial para analizar sus aciertos y errores. No hay respuestas simuladas.</p>
          </div>}
          {current.map(t=><article key={t.id} className="space-y-3">
            <div className="ml-auto max-w-[92%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-[#17394c] px-4 py-3 text-sm leading-6">{t.prompt}</div>
            <div className="mr-auto w-fit max-w-full rounded-2xl rounded-tl-sm border border-white/10 bg-slate-950/45 px-4 py-3 sm:max-w-[90%]">
              <p className="mb-2 flex items-center gap-2 text-xs font-black text-cyan-300"><Bot className="h-4 w-4"/>EDUAI Hybrid</p>
              {t.state==="pending"?<p className="flex items-center gap-2 text-sm text-slate-300"><LoaderCircle className="h-4 w-4 animate-spin"/>{temporary?"Esperando conexión con Dell…":"Procesando consulta real…"}</p>:t.state==="failed"?
                <p className="text-sm text-amber-200">{ERRORS[t.error_code||""]||"Consulta no completada."}</p>:t.reply?
                <>
                  <div className={styles.labReply + " prose prose-invert prose-sm max-w-none break-words"}><ReactMarkdown remarkPlugins={[remarkGfm,remarkMath]} rehypePlugins={[rehypeKatex]} skipHtml components={{img:()=>null}}>{t.reply.text}</ReactMarkdown></div>
                  <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-white/10 pt-2 text-[10px] text-slate-400">
                    <span>{t.reply.version} · {t.reply.policy}</span><span>{t.reply.checkpoint||"Herramienta CPU"}</span><span>{t.reply.route}</span>
                    {t.reply.latencyMs!==null&&<span><Clock3 className="inline h-3 w-3"/> {Math.round(t.reply.latencyMs)} ms</span>}
                    <span>{t.reply.promptTokens??"—"} entrada / {t.reply.completionTokens??"—"} salida</span>
                    {t.reply.truncated&&<span className="text-amber-200">Límite de longitud alcanzado</span>}
                  </div>
                </>:null}
            </div>
          </article>)}
        </div>
        <form onSubmit={e=>{e.preventDefault();void send()}} className="mt-auto shrink-0 space-y-2 border-t border-white/10 bg-[#0a1728] p-3 sm:p-4">
          {error&&<p role="alert" className="rounded-lg bg-amber-400/10 px-3 py-2 text-xs text-amber-200">{error}</p>}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <label className="flex items-center gap-2">Área <select value={area} onChange={e=>setArea(e.target.value as HybridArea)} className="rounded-lg border border-white/10 bg-slate-900 p-1.5 text-slate-100">{AREAS.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
            <span>{prompt.length}/2500</span>
          </div>
          <div className="flex items-end gap-2">
            <textarea aria-label="Tu pregunta" value={prompt} onChange={e=>setPrompt(e.target.value)} maxLength={2500} rows={2} placeholder="Escribe tu pregunta…" className="min-w-0 max-h-[20dvh] flex-1 resize-y rounded-xl border border-white/15 bg-[#071221] p-3 text-sm placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"/>
            <button type="submit" disabled={!canSend} className="flex min-h-12 items-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-extrabold text-slate-950 disabled:opacity-40" aria-label="Enviar pregunta"><Send className="h-4 w-4"/><span className="hidden sm:inline">Enviar</span></button>
          </div>
          {!ready&&<p className="text-xs text-slate-400">El envío se habilita cuando el servicio real y el historial privado estén disponibles.</p>}
          {ready&&!status?.llmAvailable&&<p className="text-xs text-slate-400">En modo CPU, prueba una pregunta aislada en Nuevo chat; las conversaciones con contexto requieren el LLM certificado.</p>}
        </form>
      </div>
    </div>
  </section>
}

/** Both experimental engines share the existing administrator laboratory. */
export default function HybridLabChat(){
  const [active,setActive]=useState<"text"|"image">("text");
  const [imageOpened,setImageOpened]=useState(false);
  return <div className={styles.labHybrid + " min-w-0"}>
    <div className="flex shrink-0 flex-wrap gap-2 rounded-xl border border-white/10 bg-[#0a1728] p-2" role="group" aria-label="Modelos experimentales">
      <button type="button" aria-pressed={active==="text"} onClick={()=>setActive("text")} className={"rounded-lg px-4 py-2 text-sm font-bold "+(active==="text"?"bg-cyan-400/15 text-cyan-200":"text-slate-400")}>EDUAI Hybrid · Texto</button>
      <button type="button" aria-pressed={active==="image"} onClick={()=>{setImageOpened(true);setActive("image")}} className={"rounded-lg px-4 py-2 text-sm font-bold "+(active==="image"?"bg-violet-400/15 text-violet-200":"text-slate-400")}>EDUAI Image Hybrid</button>
    </div>
    <div className={styles.labMode} hidden={active!=="text"}><TextHybridLabChat/></div>
    {imageOpened&&<div className={styles.labMode + " " + styles.labImageMode} hidden={active!=="image"}><ImageHybridLab/></div>}
  </div>
}
