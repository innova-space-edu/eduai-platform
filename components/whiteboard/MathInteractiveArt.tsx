import { arithmeticValue, graphPath, type MathModel } from "./smart-math"

export function MathInteractiveArt({model:m,width:w,height:h,id}:{model:MathModel;width:number;height:number;id:string}){
 const fs=Math.max(12,Math.min(25,w/19)),pad=20
 const label=(s:string,y:number)=> <text x={w/2} y={y} textAnchor="middle" fontSize={fs} fontWeight={700} fill="#0f172a">{s}</text>
 const fmt=(n:number)=>Number(n.toFixed(3)).toString()
 const graphW=w-2*pad,graphH=h-65
 if(m.type==="arithmetic"){
   const result=arithmeticValue(m)
   const max=Math.max(10,Math.abs(m.a),Math.abs(m.b),Math.abs(result||0))
   const x=(n:number)=>w/2+n*(w-56)/(2*max)
   return <g><rect width={w} height={h} rx={14} fill="#fff" stroke="#cbd5e1"/>{label(`${fmt(m.a)} ${m.operation} ${fmt(m.b)} = ${result===null?"Indefinido":fmt(result)}`,36)}
    <line x1={28} y1={h*.66} x2={w-28} y2={h*.66} stroke="#64748b" strokeWidth={2}/>
    {Array.from({length:11},(_,i)=>{const v=(i-5)*max/5;return <g key={i}><line x1={x(v)} y1={h*.66-5} x2={x(v)} y2={h*.66+5} stroke="#64748b"/><text x={x(v)} y={h*.66+20} fontSize={fs*.5} textAnchor="middle">{fmt(v)}</text></g>})}
    <line x1={x(0)} y1={h*.48} x2={x(m.a)} y2={h*.48} stroke="#2563eb" strokeWidth={5} strokeLinecap="round"/>
    {result!==null&&<><line x1={x(m.a)} y1={h*.48} x2={x(result)} y2={h*.56} stroke="#16a34a" strokeWidth={5} strokeLinecap="round"/><circle cx={x(result)} cy={h*.66} r={6} fill="#16a34a"/></>}
   </g>
 }
 if(m.type==="fraction"){
   const den=Math.max(1,Math.round(m.b)),num=Math.max(0,Math.round(m.a)),unit=(w-40)/den
   return <g><rect width={w} height={h} rx={14} fill="#fff" stroke="#cbd5e1"/>{label(`${num}/${den} = ${fmt(num/den)}`,36)}
    {Array.from({length:Math.max(1,Math.ceil(num/den))},(_,row)=>Array.from({length:den},(_,i)=><rect key={row+":"+i} x={20+i*unit} y={58+row*Math.min(35,(h-76)/Math.max(1,Math.ceil(num/den)))} width={unit-2} height={Math.max(5,Math.min(28,(h-76)/Math.max(1,Math.ceil(num/den))-3))} rx={3} fill={row*den+i<num?"#60a5fa":"#e2e8f0"} stroke="#94a3b8"/>))}
   </g>
 }
 if(m.type==="vectors"){
   const scale=Math.min(graphW,graphH)/44,ox=w/2,oy=36+graphH/2
   const line=(x1:number,y1:number,x2:number,y2:number,color:string,key:string)=> <line key={key} x1={ox+x1*scale} y1={oy-y1*scale} x2={ox+x2*scale} y2={oy-y2*scale} stroke={color} strokeWidth={3} markerEnd={`url(#arrow-${id}-${key})`}/>
   return <g><rect width={w} height={h} rx={14} fill="#fff" stroke="#cbd5e1"/>
    {label(`u=(${m.a}, ${m.b}) + v=(${m.c}, 2) = (${m.a+m.c}, ${m.b+2})`,24)}
    <defs>{[["u","#2563eb"],["v","#16a34a"],["r","#7c3aed"]].map(([k,c])=><marker key={k} id={`arrow-${id}-${k}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={5} markerHeight={5} orient="auto"><path d="M0 0 L10 5 L0 10Z" fill={c}/></marker>)}</defs>
    <line x1={pad} y1={oy} x2={w-pad} y2={oy} stroke="#cbd5e1"/><line x1={ox} y1={36} x2={ox} y2={h-20} stroke="#cbd5e1"/>
    {line(0,0,m.a,m.b,"#2563eb","u")}{line(m.a,m.b,m.a+m.c,m.b+2,"#16a34a","v")}{line(0,0,m.a+m.c,m.b+2,"#7c3aed","r")}
   </g>
 }
 const equation=m.type==="linear"?`y = ${fmt(m.a)}x + (${fmt(m.b)})`:m.type==="quadratic"?`y = ${fmt(m.a)}x² + (${fmt(m.b)})x + (${fmt(m.c)})`:`y = ${fmt(m.a)} sen(${fmt(m.b)}x) + (${fmt(m.c)})`
 return <g><rect width={w} height={h} rx={14} fill="#fff" stroke="#cbd5e1"/>{label(equation,28)}
  <g transform={`translate(${pad} 45)`}>
   {Array.from({length:13},(_,i)=><g key={i}><line x1={i*graphW/12} y1={0} x2={i*graphW/12} y2={graphH} stroke={i===6?"#64748b":"#e2e8f0"}/><line x1={0} y1={i*graphH/12} x2={graphW} y2={i*graphH/12} stroke={i===6?"#64748b":"#e2e8f0"}/></g>)}
   <path d={graphPath(m,graphW,graphH)} fill="none" stroke="#2563eb" strokeWidth={3} strokeLinejoin="round"/>
   <text x={graphW-10} y={graphH/2-8} fontSize={12}>x</text><text x={graphW/2+8} y={12} fontSize={12}>y</text>
  </g>
 </g>
}
