"use client"
import { useEffect,useRef,useState } from "react"
import MathRenderer from "@/components/ui/MathRenderer"
import {generateMathQuestions,MATH_FAMILIES,type MathFamily,type GeneratedMathQuestion} from "@/lib/math/generate-exercises"
export default function PythonMathWorksheet({objectives,onInsert}:{objectives:{id:string;text:string}[];onInsert:(text:string)=>void}){
 const [family,setFamily]=useState<MathFamily>("linear"),[oa,setOA]=useState(""),[count,setCount]=useState(5),[busy,setBusy]=useState(false),[error,setError]=useState(""),[items,setItems]=useState<GeneratedMathQuestion[]>([])
 const request=useRef<AbortController|null>(null)
 const signature=JSON.stringify(objectives)
 useEffect(()=>{request.current?.abort();setItems([]);setBusy(false);setOA("");return()=>request.current?.abort()},[signature])
 async function run(){
  if(busy||objectives.length&&!objectives.some(o=>o.id===oa))return
  const controller=new AbortController();request.current=controller;setBusy(true);setError("");setItems([])
  try{const result=await generateMathQuestions({family,counts:{mc:0,tf:0,dev:count},difficulty:"medio"},controller.signal);if(!controller.signal.aborted)setItems(result)}
  catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:"No se pudo generar.")}
  finally{if(request.current===controller)setBusy(false)}
 }
 const sheet=(withKey:boolean)=>["Ejercicios matemáticos calculados por Python",oa?"OA seleccionado por docente: "+oa:"",...items.map((q,i)=>String(i+1)+". "+q.question),...(withKey?["\nPauta docente",...items.map((q,i)=>String(i+1)+". "+q.modelAnswer)]:[])].filter(Boolean).join("\n\n")
 function download(withKey:boolean){
  const url=URL.createObjectURL(new Blob([sheet(withKey)],{type:"text/plain;charset=utf-8"}))
  const a=document.createElement("a");a.href=url;a.download=withKey?"pauta-matematica.txt":"guia-matematica.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),0)
 }
 return <details className="my-4 rounded-xl border border-slate-300 bg-white p-3">
 <summary className="cursor-pointer font-semibold text-sm">Ejercicios matemáticos · Python</summary>
 <p className="mt-2 text-xs text-slate-600">Genera una guía de práctica y pauta exacta sin IA. Confirma la pertinencia del OA antes de incorporar.</p>
 <div className="mt-3 space-y-2">
 <select aria-label="Familia matemática" value={family} disabled={busy} onChange={e=>{setFamily(e.target.value as MathFamily);setItems([])}} className="w-full rounded border p-2 text-sm">{MATH_FAMILIES.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select>
 {objectives.length>0&&<select aria-label="OA para la guía" value={oa} disabled={busy} onChange={e=>{setOA(e.target.value);setItems([])}} className="w-full rounded border p-2 text-sm"><option value="">Selecciona el OA pertinente</option>{objectives.map(o=><option key={o.id} value={o.id}>{o.id} · {o.text}</option>)}</select>}
 <label className="block text-xs">Cantidad <input type="number" min={1} max={20} value={count} disabled={busy} onChange={e=>setCount(Math.max(1,Math.min(20,Number(e.target.value)||1)))} className="ml-2 w-20 rounded border p-1"/></label>
 <button type="button" disabled={busy||(objectives.length>0&&!objectives.some(o=>o.id===oa))} onClick={()=>void run()} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">{busy?"Calculando…":"Generar ejercicios"}</button>
 {error&&<p role="alert" className="text-xs text-red-700">{error}</p>}
 {items.length>0&&<div className="space-y-3"><div className="max-h-72 overflow-y-auto text-sm">{items.map((q,i)=><div key={i} className="border-b py-2"><MathRenderer content={String(i+1)+". "+q.question}/><details><summary className="text-xs text-slate-600">Pauta</summary><MathRenderer content={q.modelAnswer}/></details></div>)}</div><div className="flex flex-wrap gap-2"><button type="button" onClick={()=>download(false)} className="rounded border px-2 py-1 text-xs">Descargar guía</button><button type="button" onClick={()=>download(true)} className="rounded border px-2 py-1 text-xs">Descargar pauta</button><button type="button" onClick={()=>onInsert(sheet(true))} className="rounded border px-2 py-1 text-xs">Agregar al contexto del planificador</button></div></div>}
 </div></details>
}
