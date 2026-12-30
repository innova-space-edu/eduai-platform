"use client";
import { useEffect,useState,useRef } from "react";
import { Download,RefreshCw,LoaderCircle,Clock3,Image as ImageIcon } from "lucide-react";

const API="/api/admin/model-lab-hybrid?engine=image";
type Mode="raw"|"guided";
type Host="openrouter-free"|"pollinations"|"openrouter-paid";
const HOSTS:[Host,string][]=[["openrouter-free","OpenRouter · gratis, según disponibilidad"],["pollinations","Pollinations · cuota existente"],["openrouter-paid","OpenRouter · Black Forest Labs (aprox. US$0,014/imagen)"]];
type FailedTrial={host:Host;mode:Mode;seed:number;prompt:string;error:string;providerStatus:number|null;latencyMs:number|null;createdAt:string};
type Grade="C"|"P"|"E";
type Receipt={success:true;imageUrl:string;originalPrompt:string;submittedPrompt:string;mode:Mode;seed:number;model:string;hosting:string;host:Host;costUsd:number|null;revisionCertified:false;policy:string;requestedWidth:number;requestedHeight:number;latencyMs:number;sha256:string;bytes:number;createdAt:string;training:false};
type Trial=Receipt&{id:string;grade:Grade|null;notes:string;actualWidth?:number;actualHeight?:number};
type Status={configured:boolean;model:string;hosts:Record<Host,boolean>;revisionCertified:false;policy:string};
function download(name:string,url:string){const a=document.createElement("a");a.href=url;a.download=name;a.click()}
export default function ImageHybridLab(){
  const [status,setStatus]=useState<Status|null>(null);
  const [prompt,setPrompt]=useState("");
  const [mode,setMode]=useState<Mode>("guided");
  const [seed,setSeed]=useState("17");
  const [host,setHost]=useState<Host>("openrouter-free");
  const [confirmPaid,setConfirmPaid]=useState(false);
  const [failures,setFailures]=useState<FailedTrial[]>([]);
  const [trials,setTrials]=useState<Trial[]>([]);
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const busyRef=useRef(false);
  async function refresh(){
    setLoading(true);setError("");
    try{const r=await fetch(API,{cache:"no-store"});const d=await r.json();
      if(!r.ok)throw new Error(d.error||"No se pudo verificar el laboratorio.");
      setStatus(d);
      setHost(prev=>d.hosts?.[prev]?prev:d.hosts?.["openrouter-free"]?"openrouter-free":d.hosts?.pollinations?"pollinations":"openrouter-free");
    }catch(e){setStatus(null);setError(e instanceof Error?e.message:"No se pudo consultar el servicio.")}
    finally{setLoading(false)}
  }
  useEffect(()=>{void refresh()},[]);
  const numericSeed=Number(seed);
  const validSeed=seed.trim()!==""&&Number.isSafeInteger(numericSeed)&&numericSeed>=0&&numericSeed<=2147483647;
  const providerReady=Boolean(status?.hosts?.[host]);
  async function run(){
    if(busyRef.current||!providerReady||!prompt.trim()||!validSeed||trials.length+failures.length>=20||(host==="openrouter-paid"&&!confirmPaid))return;
    busyRef.current=true;setBusy(true);setError("");
    try {
      const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:prompt.trim(),mode,seed:numericSeed,host,confirmPaid})});
      const d=await r.json();
      if(!r.ok||d.success!==true||typeof d.imageUrl!=="string"||!/^data:image\/(png|jpeg|webp);base64,/.test(d.imageUrl)){
        const message=d.error||"El servicio no devolvió una imagen válida.";
        setFailures(prev=>[{host,mode,seed:numericSeed,prompt:prompt.trim(),error:message,providerStatus:typeof d.providerStatus==="number"?d.providerStatus:null,latencyMs:typeof d.latencyMs==="number"?d.latencyMs:null,createdAt:new Date().toISOString()},...prev]);
        setError(message);return;
      }
      setTrials(prev=>[{...d,id:crypto.randomUUID(),grade:null,notes:""},...prev]);
    }catch(e){const message=e instanceof Error?e.message:"La generación falló. No se usó otro modelo.";setError(message);setFailures(prev=>[{host,mode,seed:numericSeed,prompt:prompt.trim(),error:message,providerStatus:null,latencyMs:null,createdAt:new Date().toISOString()},...prev]);}
    finally{busyRef.current=false;setBusy(false);setConfirmPaid(false)}
  }
  function edit(id:string,change:Partial<Trial>){setTrials(prev=>prev.map(t=>t.id===id?{...t,...change}:t))}
  function exportResults(){
    // Images are downloaded individually; the private JSON includes exact prompts and evaluation.
    const data=trials.map(({imageUrl:_,...trial})=>trial);
    const url=URL.createObjectURL(new Blob([JSON.stringify({experiment:"EDUAI Image Hybrid I07-r1 · piloto hospedado",results:data,transportFailures:failures},null,2)],{type:"application/json"}));
    download("eduai-image-hybrid-pruebas.json",url);setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const summary=(m:Mode)=>{const r=trials.filter(t=>t.mode===m&&t.host===host),rated=r.filter(t=>t.grade!==null);
    const c=rated.filter(t=>t.grade==="C").length,p=rated.filter(t=>t.grade==="P").length,e=rated.filter(t=>t.grade==="E").length;
    return {n:r.length,c,p,e,failed:failures.filter(t=>t.mode===m&&t.host===host).length,percent:rated.length?Math.round(c/rated.length*100):null,mean:r.length?Math.round(r.reduce((a,t)=>a+t.latencyMs,0)/r.length):null}};
  return <section className="flex min-h-[520px] flex-col gap-4 rounded-[22px] border border-white/10 bg-[#081526] p-4 text-slate-100 sm:p-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3"><span className="rounded-xl bg-violet-400/10 p-3 text-violet-300"><ImageIcon className="h-5 w-5"/></span><div><h2 className="text-lg font-extrabold">EDUAI Image Hybrid</h2><p className="text-xs text-slate-400">I07-r1 · FLUX.2 Klein 4B · Laboratorio privado</p></div></div>
      <button type="button" onClick={()=>void refresh()} disabled={loading||busy} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-bold"><RefreshCw className={"h-4 w-4 "+(loading?"animate-spin":"")}/> Conexión</button>
    </header>
    <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100">
      {providerReady?"Credencial configurada; ejecución real se confirma al generar.":"Proveedor no configurado."} Se solicita FLUX.2 Klein 4B hospedado. La revisión exacta de Kaggle no está certificada. Pollinations puede rechazar su clave; la variante gratuita de OpenRouter depende de disponibilidad. Ninguna ruta de pago se usa automáticamente. Usa descripciones no sensibles; resultados de sesión, no galería ni entrenamiento.
    </div>
    <form onSubmit={e=>{e.preventDefault();void run()}} className="space-y-3">
      <textarea aria-label="Descripción de imagen" maxLength={2500} rows={3} placeholder="Describe una imagen educativa para probar…" value={prompt} onChange={e=>setPrompt(e.target.value)} className="w-full resize-y rounded-xl border border-white/15 bg-[#071221] p-3 text-sm"/>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-slate-400">Proveedor<select aria-label="Proveedor FLUX" disabled={busy} value={host} onChange={e=>{setHost(e.target.value as Host);setConfirmPaid(false);setError("");}} className="max-w-full rounded-lg border border-white/10 bg-slate-900 p-2 text-slate-100">{HOSTS.map(([id,label])=><option key={id} value={id} disabled={!status?.hosts?.[id]}>{label}</option>)}</select></label>
        <label className="flex flex-col gap-1 text-xs text-slate-400">Modo de prueba<select disabled={busy} value={mode} onChange={e=>setMode(e.target.value as Mode)} className="rounded-lg border border-white/10 bg-slate-900 p-2 text-slate-100"><option value="guided">Con guía EDUAI</option><option value="raw">Sin guía (referencia)</option></select></label>
        <label className="flex flex-col gap-1 text-xs text-slate-400">Semilla solicitada<input disabled={busy} type="number" min="0" max="2147483647" value={seed} onChange={e=>setSeed(e.target.value)} className="w-32 rounded-lg border border-white/10 bg-slate-900 p-2 text-slate-100"/></label>
        <span className="pb-2 text-xs text-slate-400">768 × 768 · 1 imagen</span>
        <button type="submit" disabled={busy||loading||!providerReady||!validSeed||!prompt.trim()||trials.length+failures.length>=20||(host==="openrouter-paid"&&!confirmPaid)} className="ml-auto flex min-h-10 items-center gap-2 rounded-xl bg-violet-400 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-40">{busy?<><LoaderCircle className="h-4 w-4 animate-spin"/>Generando…</>:<>Generar prueba</>}</button>
      </div>
      {host==="openrouter-paid"&&<label className="flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-100"><input type="checkbox" disabled={busy} checked={confirmPaid} onChange={e=>setConfirmPaid(e.target.checked)}/> Autorizo esta única generación con un coste estimado de US$0,014; usa el saldo actual de OpenRouter.</label>}
      {error&&<p role="alert" className="rounded-xl bg-amber-400/10 p-3 text-xs text-amber-200">{error}</p>}
      {trials.length+failures.length>=20&&<p className="text-xs text-amber-200">20 pruebas en esta sesión. Exporta y recarga antes de continuar.</p>}
    </form>
    <div className="grid gap-2 sm:grid-cols-2">
      {(["raw","guided"] as const).map(m=>{const s=summary(m);return <div key={m} className="rounded-xl border border-white/10 bg-slate-950/30 p-3"><p className="text-xs font-bold text-slate-300">{m==="raw"?"Sin guía":"Con guía EDUAI"}</p><p className="mt-1 text-xl font-black">{s.percent===null?"—":s.percent+"%"}</p><p className="text-xs text-slate-400">{s.n} imágenes · {s.c} completas / {s.p} parciales / {s.e} incorrectas · {s.failed} fallos de servicio · {s.mean===null?"—":(s.mean/1000).toFixed(2)+" s"} promedio</p></div>})}
    </div>
    <div className="flex items-center justify-between"><h3 className="text-sm font-bold">Resultados de esta sesión</h3><button type="button" disabled={!trials.length&&!failures.length} onClick={exportResults} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs disabled:opacity-40"><Download className="h-4 w-4"/>Exportar métricas</button></div>
    <div className="grid gap-3 lg:grid-cols-2">
      {trials.map(t=><article key={t.id} className="min-w-0 space-y-3 rounded-xl border border-white/10 bg-[#071221] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400"><span>{t.mode==="raw"?"Sin guía":"Con guía"} · semilla {t.seed}</span><span><Clock3 className="inline h-3 w-3"/> {(t.latencyMs/1000).toFixed(2)} s</span></div>
        <img src={t.imageUrl} alt="Resultado de la prueba de imagen" className="mx-auto max-h-[360px] w-full rounded-lg object-contain" onLoad={e=>edit(t.id,{actualWidth:e.currentTarget.naturalWidth,actualHeight:e.currentTarget.naturalHeight})}/>
        <p className="break-words text-xs text-slate-300">{t.originalPrompt}</p>
        <p className="text-[11px] text-slate-400">{t.model} · {t.hosting} · {t.costUsd===null?"coste no informado":"US$"+t.costUsd.toFixed(4)} · {t.actualWidth&&t.actualHeight?t.actualWidth+" × "+t.actualHeight:"tamaño solicitado: 768 × 768"} · {(t.bytes/1024).toFixed(0)} KB</p>
        <details className="text-xs text-slate-400"><summary>Prompt ejecutado y huella SHA256</summary><p className="mt-2 whitespace-pre-wrap break-words">{t.submittedPrompt}</p><p className="mt-2 break-all">{t.sha256}</p></details>
        <label className="flex flex-wrap items-center gap-2 text-xs">Calificación<select value={t.grade||""} onChange={e=>edit(t.id,{grade:e.target.value?(e.target.value as Grade):null})} className="rounded-lg bg-slate-900 p-2"><option value="">Sin calificar</option><option value="C">Correcta</option><option value="P">Parcial</option><option value="E">Incorrecta</option></select></label>
        <textarea aria-label="Observaciones" rows={2} value={t.notes} maxLength={1000} onChange={e=>edit(t.id,{notes:e.target.value})} placeholder="Anota lo que falta o está mal…" className="w-full rounded-lg border border-white/10 bg-slate-900 p-2 text-xs"/>
        <button type="button" onClick={()=>download("eduai-image-"+t.sha256.slice(0,12)+(t.imageUrl.startsWith("data:image/jpeg")?".jpg":t.imageUrl.startsWith("data:image/webp")?".webp":".png"),t.imageUrl)} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs"><Download className="h-4 w-4"/>Descargar imagen</button>
      </article>)}
      {failures.length>0&&<div className="space-y-1 rounded-xl border border-amber-400/20 p-3 text-xs text-amber-100"><h4 className="font-bold">Fallos de servicio (no cuentan como calidad visual)</h4>{failures.map((f,i)=><p key={f.createdAt+i}>{f.host} · {f.mode} · semilla {f.seed} · {f.error}</p>)}</div>}
      {!trials.length&&<p className="text-sm text-slate-400">Genera una imagen; repite la misma descripción y semilla con el otro modo para comparar. Usa el mismo proveedor para comparar. El proveedor puede reutilizar una generación previa.</p>}
    </div>
  </section>
}
