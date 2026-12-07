import React,{useState} from "react"
import { measurementSeries,measurementBounds,type LabMeasurement } from "./lab-measurements"
export function LabResultChart({kind,rows,labels}:{kind:string;rows:LabMeasurement[];labels:string[]}){
 const [axis,setAxis]=useState(kind==="lab-mix"?1:kind==="lab-heat"?3:1)
 const units=[...new Set(rows.map(r=>r.unit))], [selectedUnit,setSelectedUnit]=useState("")
 const unit=units.includes(selectedUnit)?selectedUnit:units[0]||""
 const series=measurementSeries(kind,rows,axis,unit),bounds=measurementBounds(series.points)
 const px=(x:number)=>48+252*(x-bounds.x[0])/(bounds.x[1]-bounds.x[0]),py=(y:number)=>150-120*(y-bounds.y[0])/(bounds.y[1]-bounds.y[0])
 const fmt=(n:number)=>Number(n.toPrecision(3)).toString()
 if(!rows.length)return null
 return <div className="space-y-2 rounded-lg border p-2"><strong className="text-xs">Gráfico de resultados</strong><label className="block text-xs">Eje horizontal<select className="mt-1 w-full rounded border p-1" value={axis} onChange={e=>setAxis(Number(e.target.value))}><option value={-1}>Número de medición</option>{labels.map((s,i)=><option key={i} value={i}>{s}</option>)}</select></label>{units.length>1&&<label className="block text-xs">Unidad de resultado<select value={unit} onChange={e=>setSelectedUnit(e.target.value)} className="mt-1 w-full rounded border p-1">{units.map(u=><option key={u}>{u}</option>)}</select></label>}
 <svg viewBox="0 0 320 192" width="100%" role="img" aria-label={"Gráfico de mediciones en "+unit}><rect x="48" y="30" width="252" height="120" fill="#f8fafc"/>{Array.from({length:5},(_,i)=>{const x=bounds.x[0]+i*(bounds.x[1]-bounds.x[0])/4,y=bounds.y[0]+i*(bounds.y[1]-bounds.y[0])/4;return <g key={i}><path d={`M${px(x)} 30 V150 M48 ${py(y)} H300`} stroke="#e2e8f0"/><text x={px(x)} y="165" textAnchor="middle" fontSize="9" fill="#475569">{fmt(x)}</text><text x="43" y={py(y)+3} textAnchor="end" fontSize="9" fill="#475569">{fmt(y)}</text></g>})}<path d="M48 30 V150 H300" fill="none" stroke="#64748b"/><text x="48" y="20" fontSize="11" fill="#334155">{unit}</text>{series.points.map(p=><circle key={p.row} cx={px(p.x)} cy={py(p.y)} r="4.5" fill="#2563eb"><title>{`Medición ${p.row}: ${p.x}, ${p.y} ${unit}`}</title></circle>)}<text x="174" y="184" textAnchor="middle" fontSize="10" fill="#475569">{axis===-1?"Medición":labels[axis]?.slice(0,40)}</text></svg><p className="text-xs text-slate-500">{series.points.length} mediciones en {unit}. Puntos observados del modelo; sin interpolación automática. Las unidades distintas se muestran por separado.</p></div>
}
