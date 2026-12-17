export type StageKind="inicio"|"desarrollo"|"cierre"|"ticket-entrada"|"ticket-salida"|"pregunta"
export type ClassResource={label:string;url:string;kind:"imagen"|"video"|"archivo"}
export type ClassStep={id:string;kind:StageKind;title:string;body:string;minutes:number;question:string;answer:string;revealed:boolean;completed:boolean;remaining:number;deadline:number|null;elapsedSeconds:number;participation:number;understanding:[number,number,number];resources:ClassResource[]}
export type ClassRun={v:1;ownerId:string;planningId:string;planningSession?:number;planningUpdatedAt?:string;objectives?:string[];unit?:string;title:string;course:string;subject:string;objective:string;scheduledDate:string;startedAt:string;finishedAt:string|null;notes:string;indicators:{text:string;met:boolean}[];nee:string;steps:ClassStep[]}
export type PlanningSource={id:string;title?:string|null;curso?:string|null;course?:string|null;asignatura?:string|null;subject?:string|null;nivel?:string|null;content?:string|null;planning_text?:string|null;planning_json?:Record<string,unknown>|null;duracion_minutos?:number|null;updated_at?:string|null}
export type ClassDraft={planningId:string;planningSession?:number;planningUpdatedAt?:string;objectives?:string[];unit?:string;title:string;course:string;subject:string;objective:string;scheduledDate:string;indicators:string[];nee:string;steps:Omit<ClassStep,"id"|"revealed"|"completed"|"remaining"|"deadline"|"elapsedSeconds"|"participation"|"understanding">[]}
const clean=(s:unknown,max=12000)=>typeof s==="string"?s.slice(0,max).trim():""
const obj=(s:unknown):Record<string,unknown>=>s&&typeof s==="object"&&!Array.isArray(s)?s as Record<string,unknown>:{}
const count=(n:unknown,max=999)=>typeof n==="number"&&Number.isFinite(n)?Math.max(0,Math.min(max,Math.round(n))):0
const kinds:StageKind[]=["inicio","desarrollo","cierre","ticket-entrada","ticket-salida","pregunta"]
export const stageNames:Record<StageKind,string>={inicio:"Inicio",desarrollo:"Desarrollo",cierre:"Cierre","ticket-entrada":"Ticket de entrada","ticket-salida":"Ticket de salida",pregunta:"Pregunta"}
export const chileDate=(ms=Date.now())=>new Date(ms).toLocaleDateString("sv-SE",{timeZone:"America/Santiago"})
export function safeResourceURL(value:unknown){try{const u=new URL(clean(value,2048));return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch{return ""}}
export function resource(label:string,url:string,kind:ClassResource["kind"]="archivo"):ClassResource|null{const safe=safeResourceURL(url);return safe?{label:clean(label,160)||"Recurso",url:safe,kind}:null}
export function extractClassResources(content:string):ClassResource[]{const seen=new Set<string>(),out:ClassResource[]=[];for(const m of content.matchAll(/(!?)\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g)){const kind=m[1]?"imagen":/youtube\.com|youtu\.be|\.mp4(?:\?|$)/i.test(m[3])?"video":"archivo";const r=resource(m[2],m[3],kind);if(r&&!seen.has(r.url)){out.push(r);seen.add(r.url)}}return out.slice(0,20)}
const blankStep=(kind:StageKind,body="",minutes=0):ClassDraft["steps"][number]=>({kind,title:stageNames[kind],body,minutes,question:kind.startsWith("ticket")||kind==="pregunta"?body:"",answer:"",resources:extractClassResources(body)})
export function manualClass():ClassDraft{return {planningId:"",title:"Clase sin planificación",course:"",subject:"",objective:"",scheduledDate:chileDate(),indicators:[],nee:"",steps:[blankStep("inicio"),blankStep("desarrollo"),blankStep("cierre")]}}
/** Import the exact rendered daily planning contract; never guess dates, answers or durations. */
export function parseClassPlanning(plan:PlanningSource):ClassDraft[]{
 const content=clean(plan.content||plan.planning_text,200000),config=obj(plan.planning_json)
 if(plan.nivel==="parvularia"||(config.outputIntent&&config.outputIntent!=="planificacion")||!/^# Planificación docente\s*$/m.test(content))return []
 const oaBlock=content.split(/^## Objetivos de Aprendizaje\s*$/mi)[1]?.split(/^#{2,3} /m)[0]||""
 const objectives=oaBlock.split("\n").filter(l=>/^\s*[-*]\s+/.test(l)).map(l=>clean(l.replace(/^\s*[-*]\s+/,"").replace(/\*\*/g,""),2000)).filter(Boolean).slice(0,80)
 const unit=clean(oaBlock.match(/^Unidad:\s*(.+)$/mi)?.[1],240)
 const indicatorBlock=content.split(/^## Indicadores de evaluación o progreso\s*$/m)[1]?.split(/^#{2,3} /m)[0]||""
 const indicators=indicatorBlock.split("\n").filter(s=>s.trim().startsWith("|")).map(s=>s.trim().replace(/^\||\|$/g,"").split("|").map(c=>c.trim())).filter(c=>c[0]!=="OA"&&!/^:?-+:?$/.test(c[0])&&c[1]).map(c=>c.join(" · ")).slice(0,80)
 const parts=content.split(/(?=^### Sesión \d+(?: · [^\n]+)?\s*$)/m).filter(p=>/^## Objetivo de clase\s*$/m.test(p))
 return parts.flatMap((part,index)=>{
  const objective=part.match(/^## Objetivo de clase[^\S\n]*\n([\s\S]*?)(?=^\| Etapa \||^## |(?![\s\S]))/m)?.[1]?.trim()||""
  const steps:ClassDraft["steps"]=[]
  for(const row of part.split("\n")){
   const cells=row.trim().replace(/^\||\|$/g,"").split("|").map(s=>s.trim())
   const match=({Introducción:"inicio",Desarrollo:"desarrollo",Finalización:"cierre"} as Record<string,StageKind>)[cells[0]]
   const time=cells[1]?.match(/^(\d+)\s*min$/i)
   if(match&&time&&cells[2])steps.push(blankStep(match,cells[2].replace(/｜/g,"|"),count(Number(time[1]),600)))
  }
  if(steps.length!==3||!objective)return []
  const ticket=part.match(/^## Ticket de (entrada|salida)[^\S\n]*\n([\s\S]*?)(?=^## |(?![\s\S]))/m)
  if(ticket&&ticket[2].trim()){
   const isEntry=ticket[1]==="entrada",host=steps[isEntry?0:2],minutes=Math.min(2,Math.max(0,host.minutes-1))
   host.minutes-=minutes
   const step=blankStep(isEntry?"ticket-entrada":"ticket-salida",ticket[2].trim(),minutes)
   isEntry?steps.unshift(step):steps.push(step)
  }
  const explicit=part.match(/^### Sesión \d+ · (\d{4}-\d{2}-\d{2})/m)?.[1],dates=Array.isArray(config.sessionDates)?config.sessionDates:[]
  const date=explicit||clean(dates[index],10)
  const nee=part.split(/^## Adaptación NEE\s*$/m)[1]?.split(/^#{2,3} |^Generado por Eduai Platform/m)[0]?.trim()||""
  return [{planningId:plan.id,planningSession:index,planningUpdatedAt:clean(plan.updated_at,80),objectives,unit,title:clean(plan.title,180)||"Planificación docente",course:clean(plan.curso||plan.course,120),subject:clean(plan.asignatura||plan.subject,120),objective:clean(objective,2000),scheduledDate:/^\d{4}-\d{2}-\d{2}$/.test(date)?date:"",indicators,nee,steps}]
 })
}
export function makeStep(d:ClassDraft["steps"][number],id:string):ClassStep{return {...d,id,revealed:false,completed:false,remaining:d.minutes*60,deadline:null,elapsedSeconds:0,participation:0,understanding:[0,0,0]}}
export function createClassRun(d:ClassDraft,ownerId:string,ids:string[],now=new Date().toISOString()):ClassRun{return {v:1,ownerId,planningId:d.planningId,planningSession:d.planningSession,planningUpdatedAt:d.planningUpdatedAt,objectives:d.objectives||[],unit:d.unit||"",title:d.title,course:d.course,subject:d.subject,objective:d.objective,scheduledDate:d.scheduledDate,startedAt:now,finishedAt:null,notes:"",indicators:d.indicators.map(text=>({text,met:false})),nee:d.nee,steps:d.steps.map((s,i)=>makeStep(s,ids[i]))}}
export function secondsLeft(step:ClassStep,now=Date.now()){return step.deadline===null?step.remaining:Math.max(0,Math.ceil((step.deadline-now)/1000))}
export function elapsedTime(step:ClassStep,now=Date.now()){return step.elapsedSeconds+Math.max(0,step.remaining-secondsLeft(step,now))}
export function pauseStep(step:ClassStep,now=Date.now()):ClassStep{return {...step,elapsedSeconds:elapsedTime(step,now),remaining:secondsLeft(step,now),deadline:null}}
export function startStep(step:ClassStep,now=Date.now()):ClassStep{return step.deadline!==null||step.remaining<=0?step:{...step,deadline:now+step.remaining*1000}}
export function resetStep(step:ClassStep):ClassStep{return {...pauseStep(step),remaining:step.minutes*60,deadline:null}}
export function readClassRun(value:unknown,pageIds?:string[]):ClassRun|undefined{
 const v=obj(value),ownerId=clean(v.ownerId,100),startedAt=clean(v.startedAt,80)
 if(v.v!==1||!ownerId||!Number.isFinite(Date.parse(startedAt))||!Array.isArray(v.steps)||!v.steps.length||v.steps.length>80)return
 const ids=new Set<string>(),steps:ClassStep[]=[]
 for(const raw of v.steps){const x=obj(raw),id=clean(x.id,120),kind=x.kind as StageKind;if(!id||ids.has(id)||!kinds.includes(kind)||(pageIds&&!pageIds.includes(id)))continue;ids.add(id)
  const minutes=count(x.minutes,600),deadline=typeof x.deadline==="number"&&Number.isFinite(x.deadline)&&x.deadline>0?x.deadline:null
  const understanding=Array.isArray(x.understanding)?x.understanding:[]
  const resources=Array.isArray(x.resources)?x.resources.slice(0,20).flatMap(raw=>{const a=obj(raw),r=resource(clean(a.label,160),clean(a.url,2048),a.kind==="imagen"||a.kind==="video"?a.kind:"archivo");return r?[r]:[]}):[]
  steps.push({id,kind,title:clean(x.title,160)||stageNames[kind],body:clean(x.body),minutes,question:clean(x.question,4000),answer:clean(x.answer,4000),revealed:x.revealed===true,completed:x.completed===true,remaining:count(x.remaining,36000),deadline,elapsedSeconds:count(x.elapsedSeconds,86400),participation:count(x.participation),understanding:[count(understanding[0]),count(understanding[1]),count(understanding[2])],resources})
 }
 if(!steps.length)return
 return {v:1,ownerId,planningId:clean(v.planningId,120),planningSession:count(v.planningSession,999),planningUpdatedAt:clean(v.planningUpdatedAt,80),objectives:Array.isArray(v.objectives)?v.objectives.slice(0,80).map(x=>clean(x,2000)).filter(Boolean):[],unit:clean(v.unit,240),title:clean(v.title,180)||"Clase",course:clean(v.course,120),subject:clean(v.subject,120),objective:clean(v.objective,2000),scheduledDate:clean(v.scheduledDate,10),startedAt,finishedAt:typeof v.finishedAt==="string"&&Number.isFinite(Date.parse(v.finishedAt))?v.finishedAt:null,notes:clean(v.notes,8000),indicators:Array.isArray(v.indicators)?v.indicators.slice(0,80).map(x=>{const r=obj(x);return {text:clean(r.text,1000),met:r.met===true}}).filter(x=>x.text):[],nee:clean(v.nee,8000),steps}
}
export function classRunFromNotebook(value:unknown){const n=obj(value),pages=Array.isArray(n.pages)?n.pages.map(obj):[];const stored=pages.flatMap(p=>Array.isArray(p.blocks)?p.blocks.map(obj):[]).find(b=>b.kind==="page-settings"&&b.classRun)?.classRun;return readClassRun(n.classRun??stored,pages.map(p=>clean(p.id,120)))}

export function youtubeEmbed(value:string){try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password)return "";const host=u.hostname.toLowerCase();let id="";if(host==="youtu.be")id=u.pathname.split("/")[1];else if(["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com"].includes(host))id=u.searchParams.get("v")||u.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1]||"";return /^[A-Za-z0-9_-]{11}$/.test(id)?"https://www.youtube-nocookie.com/embed/"+id:""}catch{return ""}}

/** Refresh imported teaching content without deleting pages, drawings or completed work. */
export function syncClassPlanning(run:ClassRun,draft:ClassDraft,newId:()=>string,now=Date.now()):ClassRun{
 const used=new Set<string>()
 const steps=draft.steps.map(d=>{
  const old=run.steps.find(s=>s.kind===d.kind&&!used.has(s.id))
  if(!old)return makeStep(d,newId())
  used.add(old.id)
  const paused=pauseStep(old,now)
  const resources=[...d.resources,...old.resources.filter(r=>!d.resources.some(x=>x.url===r.url))].slice(0,20)
  return {...paused,...d,resources,answer:old.answer,question:d.question||old.question,revealed:old.revealed&&old.question===(d.question||old.question),remaining:d.minutes===old.minutes?paused.remaining:Math.max(0,d.minutes*60-paused.elapsedSeconds)}
 })
 const extra=run.steps.filter(s=>!used.has(s.id)).map(s=>pauseStep(s,now))
 return {...run,planningId:draft.planningId,planningSession:draft.planningSession,planningUpdatedAt:draft.planningUpdatedAt,objectives:draft.objectives||[],unit:draft.unit||"",title:draft.title,course:draft.course,subject:draft.subject,objective:draft.objective,scheduledDate:draft.scheduledDate,nee:draft.nee,indicators:draft.indicators.map(text=>({text,met:run.indicators.find(i=>i.text===text)?.met||false})),steps:[...steps,...extra]}
}
