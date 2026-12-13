import {recordMathUsage} from "./usage"
export const MATH_FAMILIES = [
 {id:"linear",label:"Ecuaciones lineales"},
 {id:"fractions",label:"Suma de fracciones"},
 {id:"percentages",label:"Porcentajes"},
 {id:"quadratic",label:"Ecuaciones cuadráticas (raíz positiva)"},
 {id:"mean",label:"Media aritmética"},
 {id:"binomial",label:"Probabilidad binomial"},
] as const
export type MathFamily=typeof MATH_FAMILIES[number]["id"]
export type GeneratedMathQuestion={type:"multiple_choice"|"true_false"|"development";question:string;expectedLatex:string;modelAnswer:string;solutionSteps:string[];explanation:string;oaCodes:string[];pedagogicalMode:string;options?:string[];correctAnswer?:number;maxPoints:number;rubric?:{criteria:string;points:number}[]}
export type MathGenerationRequest={family:MathFamily;counts:{mc:number;tf:number;dev:number};difficulty:"facil"|"medio"|"dificil"|"mixto";existing?:string[]}
export function generateMathQuestions(request:MathGenerationRequest,signal?:AbortSignal):Promise<GeneratedMathQuestion[]>{
 return new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(new DOMException("Cancelado","AbortError"));return}
  let w:Worker
  try{w=new Worker("/eduai-math-worker.js?v=2")}catch{reject(Error("Python no está disponible."));return}
  const finish=(error?:Error,questions?:GeneratedMathQuestion[])=>{
   clearTimeout(timer);signal?.removeEventListener("abort",abort);w.terminate()
   if(error)reject(error);else resolve(questions||[])
  }
  const abort=()=>finish(new DOMException("Cancelado","AbortError"))
  const timer=setTimeout(()=>finish(Error("El motor Python agotó el tiempo de carga.")),45000)
  signal?.addEventListener("abort",abort,{once:true})
  w.onmessage=e=>{
   const q=e.data?.result, total=request.counts.mc+request.counts.tf+request.counts.dev
   const expected={multiple_choice:request.counts.mc,true_false:request.counts.tf,development:request.counts.dev}
   if(e.data?.id!==1)return
   if(!Array.isArray(q)||q.length!==total||Object.entries(expected).some(([type,n])=>q.filter(x=>x?.type===type).length!==n)||q.some(x=>!x.question||!x.expectedLatex||!x.modelAnswer||!Array.isArray(x.solutionSteps)||!x.solutionSteps.length||(x.type==="development"?!Array.isArray(x.rubric)||!x.rubric.length:!Number.isInteger(x.correctAnswer)||x.correctAnswer<0||x.correctAnswer>=x.options?.length))){
    finish(Error("No se generó una tanda completa y válida."));return
   }
   recordMathUsage("generated",q.length)
   finish(undefined,q)
  }
  w.onerror=()=>finish(Error("No se pudo iniciar Python."))
  try{w.postMessage({id:1,action:"generate",request:{...request,existing:(request.existing||[]).slice(-200).map(s=>s.slice(0,450)),seed:crypto.getRandomValues(new Uint32Array(1))[0]}})}catch{finish(Error("No se pudo enviar la solicitud al motor."))}
 })
}
