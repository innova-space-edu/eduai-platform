const KEY="eduai-math-local-usage-v1"
export const MATH_USAGE_EVENT="eduai-math-usage"
export type MathUsage={answers:number;verified:number;generatedQuestions:number}
const blank=()=>({answers:0,verified:0,generatedQuestions:0})
function counter(v:unknown){return typeof v==="number"&&Number.isSafeInteger(v)&&v>=0&&v<=1e9?v:0}
export function readMathUsage():MathUsage{
 try{if(typeof window==="undefined")return blank();const x=JSON.parse(window.localStorage.getItem(KEY)||"{}");return {answers:counter(x?.answers),verified:counter(x?.verified),generatedQuestions:counter(x?.generatedQuestions)}}catch{return blank()}
}
export function recordMathUsage(kind:"answer"|"verified"|"generated",n=1){
 try{if(typeof window==="undefined")return;const m=readMathUsage();if(kind==="generated")m.generatedQuestions=Math.min(1e9,m.generatedQuestions+counter(n));else {m.answers=Math.min(1e9,m.answers+1);if(kind==="verified")m.verified=Math.min(1e9,m.verified+1)}window.localStorage.setItem(KEY,JSON.stringify(m));window.dispatchEvent(new Event(MATH_USAGE_EVENT))}catch{}
}
