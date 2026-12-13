import { recordMathUsage } from "./usage"
/** Browser-only shared calculation. Nothing is sent to an AI provider here. */
export type PythonMathAnswer = { text: string; provider: string; verified: boolean }
let worker: Worker | null = null
let nextId = 0
let pending = false

// Avoid delaying unrelated chat requests or extracting a formula from prose.
export function isLocalMathCandidate(input: string): boolean {
  const s=input.trim()
  if (!s || s.length>512 || /[\r\n]/.test(s) || /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) return false
  if (/^(?:derivada|deriva|integral|integra|factoriza|simplifica|l[ií]mite|media|promedio|mediana|varianza poblacional|desviaci[oó]n est[aá]ndar poblacional)\b/i.test(s)) return true
  if (/^(?:determinante|inversa|transpuesta|rango|producto matricial|suma matricial|producto escalar|producto vectorial|distancia|inecuaci[oó]n|integral definida|combinaciones|permutaciones|binomial|normal acumulada|varianza muestral|desviaci[oó]n est[aá]ndar muestral|regresi[oó]n lineal|histograma|dispersi[oó]n|verifica pasos)\b[^:]{0,45}:\s*\S/i.test(s)) return true
  if (/^[\dxy\s.+*/^()≤≥<>-]+$/.test(s)&&/[<>≤≥]/.test(s)&&/x/.test(s))return true
  const rest=s.replace(/^(?:resuelve|calcula)(?:\s+(?:paso a paso|con explicación))?\s*:?\s*/i,"").trim()
  return (/^(?:resuelve|calcula)\b/i.test(s) || /[+*/^=;%²³×÷·−()-]/.test(rest)) && /[\dxyπ]/i.test(rest) && /^[\dxyπe\s.+*/^()=;,%$\\{}²³−×÷·?-]+$/.test(rest.replace(/\bde\b/g,"").replace(/\\?(?:sqrt|sin|cos|tan|ln|log|exp|abs|pi|frac|dfrac|tfrac|cdot|times|div|left|right)\b/g,""))
}

export function calculateLocally(message: string, signal?: AbortSignal): Promise<PythonMathAnswer | null> {
  // Keep assessment interfaces and their existing controls separate from tutoring.
  if (typeof location!=="undefined" && /^\/(?:examen|exam)(?:\/|$)/.test(location.pathname)) return Promise.resolve(null)
  if (typeof Worker==="undefined"||pending||signal?.aborted||!isLocalMathCandidate(message)) return Promise.resolve(null)
  return new Promise(resolve=>{
    try { if(!worker)worker=new Worker("/eduai-math-worker.js?v=2") } catch { resolve(null);return }
    const current=worker, id=++nextId
    if(!current){resolve(null);return}
    pending=true
    let timer: ReturnType<typeof setTimeout>
    const finish=(answer: PythonMathAnswer | null, reset=false)=>{
      if(answer)recordMathUsage(answer.verified?"verified":"answer")
      clearTimeout(timer);signal?.removeEventListener("abort",abort)
      current.onmessage=null;current.onerror=null
      if(reset){current.terminate();if(worker===current)worker=null}
      pending=false;resolve(answer)
    }
    const abort=()=>finish(null,true)
    current.onmessage=e=>{
      if(e.data?.id!==id)return
      const r=e.data.result
      finish(r&&typeof r.text==="string"&&r.text.length<=12000&&r.provider==="Python · SymPy local"&&typeof r.verified==="boolean"?r:null,Boolean(e.data.error))
    }
    current.onerror=()=>finish(null,true)
    timer=setTimeout(()=>finish(null,true),35000)
    signal?.addEventListener("abort",abort,{once:true})
    if(signal?.aborted){abort();return}
    try{current.postMessage({id,message})}catch{finish(null,true)}
  })
}
