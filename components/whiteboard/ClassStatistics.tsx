"use client"
import {BarChart3,CheckCircle2,Clock,Users,X} from "lucide-react"
import {classStatistics,type ClassRun} from "./class-session"

const tones=["bg-emerald-500","bg-amber-500","bg-rose-500"] as const
const labels=["Todo claro","Hay dudas","Necesitan refuerzo"]
export function ClassStatistics({run,details=false}:{run:ClassRun;details?:boolean}){
 const stats=classStatistics(run)
 return <div data-class-statistics="true" className="space-y-3 text-sm text-slate-800">
  <div className="grid grid-cols-2 gap-2"><div className="rounded-xl bg-blue-50 p-3"><CheckCircle2 className="text-blue-600" size={18}/><strong className="block text-xl text-blue-950">{stats.completed}/{stats.totalSteps}</strong><span>Etapas completadas</span></div><div className="rounded-xl bg-sky-50 p-3"><Users className="text-sky-600" size={18}/><strong className="block text-xl text-blue-950">{stats.participation}</strong><span>Intervenciones</span></div></div>
  <div className="rounded-xl border border-blue-100 p-3"><h3 className="flex items-center gap-2 font-bold text-blue-950"><BarChart3 size={18}/> Semáforo de comprensión</h3><p className="my-1 text-xs text-slate-600">{stats.observations?stats.observations+" observaciones acumuladas por actividad (no estudiantes únicos).":"Sin observaciones registradas."}</p>
  {stats.observations>0&&<div className="my-3 flex h-3 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">{stats.percentages.map((n,i)=><div key={i} className={tones[i]} style={{width:n+"%"}}/>)}</div>}
  {labels.map((label,i)=><div key={label} className="flex items-center justify-between gap-2 py-1 text-xs"><span className="flex items-center gap-2"><span className={"h-2.5 w-2.5 rounded-full "+tones[i]}/>{label}</span><strong>{stats.understanding[i]}{stats.observations?" · "+stats.percentages[i].toFixed(1)+"%":""}</strong></div>)}</div>
  <p className="flex items-center gap-1 text-xs text-slate-600"><Clock size={15}/>Tiempo cronometrado: {Math.floor(stats.elapsed/60)} min {stats.elapsed%60} s</p>
  {details&&<details className="rounded-xl border border-blue-100 p-3"><summary className="cursor-pointer font-semibold text-blue-950">Seguimiento individual (solo docente)</summary><p className="mt-2 text-xs text-slate-600">{stats.anonymous} intervenciones sin nombre. No abras este apartado mientras proyectas a la clase.</p>{stats.students.length?<ul className="mt-2 space-y-1">{stats.students.map(student=><li className="flex justify-between gap-2 rounded-lg bg-slate-50 p-2" key={student.id}><span className="break-words">{student.name}</span><strong>{student.count}</strong></li>)}</ul>:<p className="mt-2 text-xs text-slate-500">No se registraron nombres.</p>}</details>}
 </div>
}
export function ClassSummaryDialog({run,onClose,onHistory,saveStatus}:{run:ClassRun;onClose:()=>void;onHistory:()=>void;saveStatus:string}){
 return <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-900/45 p-3" role="presentation"><section role="dialog" aria-modal="true" aria-label="Resumen de clase finalizada" className="max-h-[90dvh] w-full max-w-xl overflow-auto rounded-2xl bg-white p-5 shadow-2xl"><div className="mb-3 flex items-center justify-between gap-2"><h2 className="text-lg font-bold text-blue-950">Resumen de clase</h2><button type="button" aria-label="Cerrar resumen de clase" onClick={onClose} className="rounded-lg p-2 hover:bg-blue-50"><X size={20}/></button></div><p className="mb-3 text-sm text-slate-600">{run.course} · {run.subject}</p><ClassStatistics run={run} details/><p role="status" className="mt-3 text-xs text-slate-600">{saveStatus}</p><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={onHistory} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">Ver historial de clases</button><button type="button" onClick={onClose} className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-800">Volver al cuaderno</button></div></section></div>
}
