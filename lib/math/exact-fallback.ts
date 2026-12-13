import { referenceExactMath } from "@/lib/ai/model-lab/exact-reference"

/** Exact existing server-side fallback. Match the entire request before using the lab reference. */
export function exactMathFallback(message: string): string | null {
  const raw=message.trim()
  if(!raw||raw.length>180||/[\r\n]/.test(raw))return null
  const s=raw.replace(/[−]/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/^(?:resuelve|calcula)(?:\s+(?:paso a paso|con explicación))?\s*:?\s*/i,"").trim().replace(/[?]$/,"").trim()
  const numeric="[+-]?\\d{1,12}(?:\\.\\d{1,5})?"
  const arithmetic=new RegExp("^"+numeric+"\\s*[+*/-]\\s*"+numeric+"$")
  const percentage=new RegExp("^"+numeric+"\\s*%\\s+de\\s+"+numeric+"$","i")
  const linear=/^[+-]?\d{1,12}\s*x\s*(?:[+-]\s*\d{1,12})?\s*=\s*[+-]?\d{1,12}$/i
  if(!arithmetic.test(s)&&!percentage.test(s)&&!linear.test(s))return null
  const result=referenceExactMath(arithmetic.test(s)?"calcula "+s:s)
  if(!result.supported||!result.verified||!result.answer)return null
  const value=result.answer.replace(/^(-?\d+)\/(\d+)$/,(_,n,d)=>"\\frac{"+n+"}{"+d+"}")
  return "## Cálculo exacto\n\n"+(result.steps||[]).map(step=>"- "+step).join("\n")+"\n\n**Resultado**\n\n$$"+(result.family==="linear"?"x=":"")+value+"$$\n\nMotor determinista de respaldo; no se consultó un modelo de IA."
}
