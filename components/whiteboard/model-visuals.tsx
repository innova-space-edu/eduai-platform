import React from "react"
// Deterministic width estimate for SVG labels, without DOM measurement (also works in PDF/export).
export function fitSceneText(text:string,size:number,available:number){
 const em=Array.from(text).reduce((sum,ch)=>sum+(/[ilI1.,:;|°' ]/.test(ch)?.34:/[MW@%]/.test(ch)?.9:/[A-ZÁÉÍÓÚÑ]/.test(ch)?.68:.56),0)
 return Math.max(8,Math.min(size,available/Math.max(1,em)))
}
export function ModelFrame({width:w,height:h}:{width:number;height:number}){
 return <g pointerEvents="none"><rect width={w} height={h} rx={14} fill="#ffffff" stroke="#cbd5e1" strokeWidth={1.2}/><rect x={4} y={4} width={Math.max(1,w-8)} height={Math.max(1,h-8)} rx={11} fill="#f8fafc" stroke="#e2e8f0" strokeWidth=".6"/><path d={`M12 7 H${Math.max(12,w-12)}`} stroke="#bfdbfe" strokeWidth="2" strokeLinecap="round"/></g>
}
export function SceneText({text,x,y,size=13,color="#334155",available=520,weight=400}:{text:string;x:number;y:number;size?:number;color?:string;available?:number;weight?:number}){
 return <text x={x} y={y} textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize={fitSceneText(text,size,available)} fontWeight={weight} fill={color}>{text}</text>
}
export function PlotGrid({x,y,width,height,xMax,yMax,xLabel,yLabel}:{x:number;y:number;width:number;height:number;xMax:number;yMax:number;xLabel:string;yLabel:string}){
 const f=(v:number)=>Number(v.toPrecision(3)).toString()
 return <g pointerEvents="none"><rect x={x} y={y} width={width} height={height} rx={5} fill="white" stroke="#e2e8f0"/>{Array.from({length:5},(_,i)=><g key={i}><path d={`M${x+i*width/4} ${y} V${y+height} M${x} ${y+i*height/4} H${x+width}`} stroke="#e2e8f0"/><SceneText text={f(i*xMax/4)} x={x+i*width/4} y={y+height+13} size={10} available={width/5}/><text x={x-6} y={y+height-i*height/4+3} fontSize="9" textAnchor="end" fill="#64748b">{f(i*yMax/4)}</text></g>)}<path d={`M${x} ${y} V${y+height} H${x+width}`} fill="none" stroke="#64748b" strokeWidth="1.5"/><SceneText text={xLabel} x={x+width/2} y={y+height+27} size={11}/><text x={x} y={y-8} fontSize="11" fill="#475569">{yLabel}</text></g>
}

export function CenteredGrid({width:w,height:h,xRange=6,yRange=6}:{width:number;height:number;xRange?:number;yRange?:number}){
 const f=(n:number)=>Number(n.toPrecision(3)).toString()
 return <g pointerEvents="none"><rect width={w} height={h} fill="white" stroke="#e2e8f0"/>{Array.from({length:13},(_,i)=><g key={i}><path d={`M${i*w/12} 0 V${h} M0 ${i*h/12} H${w}`} stroke={i===6?"#64748b":"#e2e8f0"} strokeWidth={i===6?1.6:.8}/>{i%2===0&&i!==6&&i!==0&&i!==12&&<><text x={i*w/12} y={h/2+13} textAnchor="middle" fontSize="9" fill="#64748b">{f((i-6)*xRange/6)}</text><text x={w/2-5} y={i*h/12-3} textAnchor="end" fontSize="9" fill="#64748b">{f((6-i)*yRange/6)}</text></>}</g>)}<text x={w-9} y={h/2-7} fontSize="11" fill="#475569">x</text><text x={w/2+6} y="12" fontSize="11" fill="#475569">y</text></g>
}
