// Exercise the real POST route + real curriculum and templates. Fake only the
// authenticated transport, provider, private-document store and optional web retrieval.
// No external requests or provider credits are used.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
const require=createRequire(import.meta.url)
const {build}=createRequire(require.resolve("tsx"))("esbuild")
const stubs={
 "next/server":'export class NextResponse{static json(body,options={}){return Response.json(body,options)}}',
 "@/lib/supabase/server":'export async function createClient(){return {auth:{getUser:async()=>({data:{user:globalThis.__plannerFixture.auth?{id:"fixture-user"}:null}})},from:()=>({upsert:async row=>{globalThis.__plannerFixture.phases.push(row);return {error:null}}})}}',
 "@/lib/ai/access-policy":'export async function assertAICapabilityAllowed({userId}){if(userId!=="fixture-user")throw Error("Invalid auth fixture")}',
 "@/lib/ai/gateway":'export const runAIStructured=(input)=>globalThis.__plannerFixture.structured(input);export const runAIText=(input)=>globalThis.__plannerFixture.text(input);',
 "@/lib/ai-router-v4":'export const getEducadorModelStrategy=()=>({maxTokens:8000})',
 "@/lib/ai/planning-library":'export const reusePlanning=async()=>null;export const planningReferences=async()=>({prompt:"",count:0});export const rememberPlanning=async()=>({referenceCount:0})',
 "@/lib/parvularia-web":'export const searchMissingParvulariaIdeas=async()=>{throw Error("Unexpected web request")}',
 "@/lib/parvularia-knowledge":'export const buildParvulariaKnowledgeContext=async()=>{throw Error("Unexpected preschool retrieval")};export const evaluateParvulariaNovelty=()=>{throw Error("Unexpected preschool audit")};export const rememberParvulariaGeneration=async()=>{throw Error("Unexpected preschool write")}'
}
const {outputFiles}=await build({
 stdin:{contents:'export {POST} from "./app/api/agents/educador/route";export * from "./lib/educador-resource-templates";export {getPlannerUnits,getPlannerOAOptions} from "./lib/planificador-curriculum";export {buildSchoolWeekPlan} from "./lib/school-planning-template";export {planningDates,buildLessonSchedule,plannerEndDate} from "./lib/planner-selection";',resolveDir:process.cwd(),sourcefile:"educador-resource-fixture.ts"},
 bundle:true,write:false,platform:"node",format:"cjs",plugins:[{name:"fixture-infrastructure",setup(b){
  b.onResolve({filter:/.*/},a=>Object.hasOwn(stubs,a.path)?{path:a.path,namespace:"fixture"}:undefined)
  b.onLoad({filter:/.*/,namespace:"fixture"},a=>({contents:stubs[a.path],loader:"ts",resolveDir:process.cwd()}))
 }}]
})
const module={exports:{}}
new Function("require","module","exports",outputFiles[0].text)(require,module,module.exports)
const api=module.exports
const fixture={auth:true,phases:[],requests:[],structured:async()=>{throw Error("No provider configured")},text:async()=>{throw Error("Unexpected free text provider")}}
globalThis.__plannerFixture=fixture
const originalFetch=globalThis.fetch
globalThis.fetch=async()=>{throw Error("Unexpected external fetch in mocked planner test")}
const credit="Generado por Eduai Platform . 2026"
const curriculum={nivel:"media",curso:"1° Medio",asignatura:"Inglés"}
const unit=api.getPlannerUnits(curriculum)[0]
const oas=api.getPlannerOAOptions(curriculum,unit.id).slice(0,2)
assert.equal(oas.length,2)
const base={...curriculum,unidadId:unit.id,selectedOAIds:oas.map(o=>o.id),selectedOATIds:[],profesor:"Docente de prueba",contexto:"Practicar comprensión y expresión oral con materiales escolares y evidencia individual.",mes:"mayo",duracionMinutos:45,sesiones:1,tiempoPlanificacion:"diaria",fechaInicioPlanificacion:"2027-05-03",fechaFinPlanificacion:"2027-05-03",regionCalendario:"antofagasta",ciudad:"ANTOFAGASTA",jecCalendario:true,plannerContractVersion:3,sessionDates:["2027-05-03"],anioPlanificacion:2027,horasSemanales:"4 horas"}
const run=async(outputIntent,resourceOptions,config=base)=>{
 fixture.phases=[]
 const res=await api.POST(new Request("http://fixture/api/agents/educador",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({message:"Genera el documento pedagógico con la configuración seleccionada y el contexto indicado.",config,outputIntent,resourceOptions,generationRunId:"12345678-1234-4234-8234-123456789abc"})}))
 return {status:res.status,data:await res.json(),phases:fixture.phases.map(p=>p.phase_key)}
}
function makeDraft(intent,options){
 return {objetivo:"Practicar la expresión oral con evidencia.",nee:"Entregar instrucciones visuales y tiempo flexible.",tables:api.resourceSections(intent,options,oas.length).map(section=>Array.from({length:section.min},(_,i)=>section.columns.map((column,j)=>column==="OA"?oas[i%oas.length].id:`Ejemplo observable ${i+1} columna ${j+1}`)))}
}
let verified=0
try{
 for(const intent of Object.keys(api.RESOURCE_FORMS)){
  const requirements=Object.fromEntries(api.RESOURCE_FORMS[intent].map(f=>[f.key,f.choices?.[0]||"Ejemplo pedagógico "+f.key]))
  const baseOptions={criteria:7,levels:3,formVersion:1,requirements:{...requirements,unknown:"ignored"}}
  const selected=intent==="rubrica"?baseOptions:{...baseOptions,sectionRows:Object.fromEntries(api.RESOURCE_TEMPLATES[intent].sections.map((s,i)=>[String(i),Math.min(s.max,Math.max(s.min+(i===0?1:0),s.oa?oas.length:0))]))}
  const options=api.normalizeResourceOptions(selected,intent)
  const good=makeDraft(intent,options)
  fixture.requests=[]
  fixture.structured=async(input)=>{fixture.requests.push(input);return {data:good,provider:"fixture",model:"fake",reused:false}}
  let result=await run(intent,selected)
  assert.equal(result.status,200,intent+" "+JSON.stringify(result.data))
  assert.equal(fixture.requests.length,1)
  assert.equal(fixture.requests[0].context.userId,"fixture-user")
  assert.equal(fixture.requests[0].context.visibility,"private")
  assert.equal(fixture.requests[0].schema.properties.tables.minItems,good.tables.length)
  assert.equal(result.data.outputIntent,intent)
  assert.deepEqual(result.data.resourceOptions,options)
  assert.deepEqual(result.data.resourceOptions.requirements,requirements)
  assert(fixture.requests[0].messages.some(m=>m.content.includes("Requisitos específicos del formulario")&&m.content.includes(JSON.stringify(requirements))))
  assert(api.isCleanResourceDocument(result.data.text))
  assert(result.data.text.endsWith(credit)&&result.data.text.includes("Docente de prueba"))
  assert(result.phases.includes("completed")&&result.phases.includes("validation"))
  if(intent==="rubrica")assert(result.data.text.includes("Puntaje máximo: 21 puntos (7 criterios"))
  // A malformed model document at the 70% validation step must get exactly
  // one fresh structured retry without stale response reuse, then render.
  fixture.requests=[]
  fixture.structured=async(input)=>{fixture.requests.push(input);return {data:fixture.requests.length===1?{...good,tables:[]}:good,provider:"fixture",model:"fake",reused:fixture.requests.length===1}}
  result=await run(intent,selected)
  assert.equal(result.status,200,intent+" "+JSON.stringify(result.data))
  assert.equal(fixture.requests.length,2)
  assert.equal(fixture.requests[1].context.reusePolicy,"never")
  assert(result.phases.includes("repair")&&result.phases.includes("completed"))
  assert.equal(result.data.reused,false)
  // Persistent malformed content is never returned as a successful document.
  fixture.requests=[]
  fixture.structured=async(input)=>{fixture.requests.push(input);return {data:{...good,tables:[]},provider:"fixture",model:"fake",reused:false}}
  result=await run(intent,selected)
  assert.equal(result.status,422,intent+" "+JSON.stringify(result.data))
  assert.equal(result.data.code,"RESOURCE_DRAFT_RETRY")
  assert.equal(result.data.retryable,true)
  assert.equal(fixture.requests.length,2)
  assert(result.phases.includes("failed")&&!result.phases.includes("completed"))
  assert.equal(result.data.text,undefined)
  verified++
 }
 fixture.requests=[]
 let removed=await run("carta",{criteria:4,levels:4})
 assert.equal(removed.status,400);assert.equal(removed.data.code,"RESOURCE_REMOVED")
 assert.equal(fixture.requests.length,0)
 let unsupported=await run("guia",{criteria:4,levels:4,formVersion:1,requirements:{}},{...base,nivel:"parvularia"})
 assert.equal(unsupported.status,400);assert.equal(unsupported.data.code,"RESOURCE_LEVEL_UNSUPPORTED")
 let missing=await run("rubrica",{criteria:4,levels:4,formVersion:1,requirements:{}})
 assert.equal(missing.status,400);assert.equal(missing.data.code,"RESOURCE_SELECTION_INVALID")
 assert.equal(fixture.requests.length,0)
 // The gateway is not called when the rubric count cannot cover selected OA.
 const more=api.getPlannerOAOptions(curriculum,unit.id).slice(0,3)
 assert.equal(more.length,3)
 fixture.requests=[]
 let result=await run("rubrica",{criteria:2,levels:4},{...base,selectedOAIds:more.map(x=>x.id)})
 assert.equal(result.status,400)
 assert.equal(result.data.code,"RESOURCE_SELECTION_INVALID")
 assert.equal(fixture.requests.length,0)
 // Provider outages must be explicit, never a fake success or a generic
 // parser exception; permission denials must remain denials.
 fixture.structured=async()=>{throw Error("EduAI Structured Gateway: todos los proveedores fallaron. fixture")}
 result=await run("rubrica",{criteria:4,levels:4})
 assert.equal(result.status,503);assert.equal(result.data.code,"AI_PROVIDERS_UNAVAILABLE")
 fixture.structured=async()=>{throw Object.assign(Error("Restricted"),{code:"EDUAI_ACCESS_RESTRICTED"})}
 result=await run("guia",{criteria:4,levels:4})
 assert.equal(result.status,403);assert.equal(result.data.code,"EDUAI_ACCESS_RESTRICTED")
 fixture.auth=false
 result=await run("rubrica",{criteria:4,levels:4})
 assert.equal(result.status,401)
 fixture.auth=true
 // Cover all six school planning horizons on the same actual route.
 const dailyDraft={indicadores:oas.map(oa=>({oaId:oa.id,texto:"Demuestra comprensión de una instrucción oral."})),sesiones:[{objetivo:"Identificar ideas en mensajes orales.",introduccion:"Escuchar un ejemplo y comentar.",desarrollo:"Trabajar en parejas y presentar ejemplos.",finalizacion:"Compartir y revisar respuestas.",ticketTipo:"salida",ticket:"Explica una idea clave escuchada.",nee:"Usar apoyos visuales.",minutos:[10,25,10]}]}
 fixture.structured=async(input)=>{
   if(input.schema.properties.indicadores)return {data:dailyDraft,provider:"fixture",model:"fake",reused:false}
   const user=input.messages.at(-1).content
   const line=user.split("\n").find(l=>l.startsWith("Claves y asignaciones exactas (fechas lectivas y OA): "))
   assert(line,"Missing real institutional batch input")
   const batch=JSON.parse(line.slice(line.indexOf("[") ))
   return {data:{filas:batch.map(w=>({key:w.key,indicadores:["Identifica información explícita.","Explica la idea central.","Comunica una conclusión."],objetivos:["Escuchar textos y localizar ideas.","Preparar una breve presentación."]}))},provider:"fixture",model:"fake",reused:false}
 }
 for(const horizon of ["diaria","semanal","quincenal","mensual","semestral","anual"]){
   const config={...base,tiempoPlanificacion:horizon,periodoId:horizon==="mensual"?"mayo":horizon==="semestral"?"primer-semestre":horizon==="anual"?"anio-escolar":horizon,fechaFinPlanificacion:api.plannerEndDate(base.fechaInicioPlanificacion,horizon)}
   const options={year:2027,region:"antofagasta",commune:"ANTOFAGASTA",jec:true,school:true}
   if(["mensual","semestral","anual"].includes(horizon)){
     config.weeklyOAPlan=api.buildSchoolWeekPlan(horizon,config.periodoId,"mayo",[],options).map(w=>({...w,oaIds:base.selectedOAIds,unitIds:[unit.id]}))
   }else{
     config.sesiones=horizon==="diaria"?1:3
     config.sessionDates=api.buildLessonSchedule(api.planningDates(config.fechaInicioPlanificacion,config.fechaFinPlanificacion,horizon,options),config.sesiones)
   }
   result=await run("planificacion",undefined,config)
   assert.equal(result.status,200,horizon+" "+JSON.stringify(result.data))
   assert.equal(result.data.institutionalPlanning,horizon!=="diaria")
   assert(result.data.text.endsWith(credit),horizon)
   assert(result.phases.includes("completed"))
 }
 console.log("PASS actual educador POST: "+verified+" resource modes (success/repair/rejection), auth/access, quota outage, exact counts, OA validation and 6 school planning horizons")
}finally{
 globalThis.fetch=originalFetch
 delete globalThis.__plannerFixture
}
