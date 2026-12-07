// Pure bounded numerical helpers shared by visuals and regression tests.
export type Vec3={x:number;y:number;z:number}
export function cubeSection(side:number,offset:number,azimuth:number,inclination:number){
 const a=azimuth*Math.PI/180,b=inclination*Math.PI/180,n={x:Math.sin(b)*Math.cos(a),y:Math.cos(b),z:Math.sin(b)*Math.sin(a)}
 const dot=(p:Vec3,q:Vec3)=>p.x*q.x+p.y*q.y+p.z*q.z
 const cross=(p:Vec3,q:Vec3):Vec3=>({x:p.y*q.z-p.z*q.y,y:p.z*q.x-p.x*q.z,z:p.x*q.y-p.y*q.x})
 const norm=(p:Vec3)=>{const length=Math.hypot(p.x,p.y,p.z);return {x:p.x/length,y:p.y/length,z:p.z/length}}
 const distance=offset*(Math.abs(n.x)+Math.abs(n.y)+Math.abs(n.z))/2
 const vertices:Vec3[]=Array.from({length:8},(_,i)=>({x:(i&1)?.5:-.5,y:(i&2)?.5:-.5,z:(i&4)?.5:-.5}))
 const points:Vec3[]=[]
 const add=(p:Vec3)=>{if(!points.some(q=>Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<1e-8))points.push(p)}
 for(let i=0;i<8;i++)for(const bit of [1,2,4]){
  const j=i^bit;if(j<=i)continue
  const p=vertices[i],q=vertices[j],u=dot(n,p)-distance,v=dot(n,q)-distance
  if(Math.abs(u)<1e-9)add(p)
  if(Math.abs(v)<1e-9)add(q)
  if(u*v< -1e-18){const t=u/(u-v);add({x:p.x+t*(q.x-p.x),y:p.y+t*(q.y-p.y),z:p.z+t*(q.z-p.z)})}
 }
 if(points.length<3)return {points,area:0}
 const center=points.reduce((s,p)=>({x:s.x+p.x/points.length,y:s.y+p.y/points.length,z:s.z+p.z/points.length}),{x:0,y:0,z:0})
 const u=norm(cross(n,Math.abs(n.y)<.9?{x:0,y:1,z:0}:{x:1,y:0,z:0})),v=cross(n,u)
 points.sort((p,q)=>Math.atan2(dot(p,v)-dot(center,v),dot(p,u)-dot(center,u))-Math.atan2(dot(q,v)-dot(center,v),dot(q,u)-dot(center,u)))
 let area=0
 for(let i=0;i<points.length;i++)area+=dot(n,cross(points[i],points[(i+1)%points.length]))
 return {points,area:Math.abs(area)*side*side/2}
}
export function fractionOperation(a:number,b:number,c:number,d:number,op:string){
 if(b===0||d===0||(op==="÷"&&c===0))return null
 let numerator=op==="×"?a*c:op==="÷"?a*d:a*d+(op==="-"?-1:1)*c*b
 let denominator=op==="÷"?b*c:b*d
 const gcd=(x:number,y:number):number=>y===0?Math.abs(x):gcd(y,x%y)
 const g=gcd(numerator,denominator)||1
 numerator=numerator/g*Math.sign(denominator);denominator=Math.abs(denominator/g)
 return {numerator,denominator}
}
export function linearSystem(a:number,b:number,c:number,d:number,e:number,f:number){
 const det=a*e-b*d
 if(Math.abs(det)>1e-9)return {kind:"unique" as const,x:(c*e-b*f)/det,y:(a*f-c*d)/det}
 if((a===0&&b===0&&c!==0)||(d===0&&e===0&&f!==0)||Math.abs(a*f-c*d)>1e-9||Math.abs(b*f-c*e)>1e-9)return {kind:"none" as const}
 return {kind:"all" as const}
}
export function parseDataset(raw:string):number[]|null{
 const parts=raw.trim().split(/[\s;,]+/)
 if(!raw.trim()||parts.length>100||parts.some(p=>!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(p)))return null
 const values=parts.map(Number);return values.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e6)?values:null
}
export function datasetSummary(values:number[],bins:number){
 const ordered=[...values].sort((a,b)=>a-b),n=ordered.length
 if(!n)return null
 const min=ordered[0],max=ordered[n-1],mean=ordered.reduce((s,x)=>s+x,0)/n,median=(ordered[Math.floor((n-1)/2)]+ordered[Math.ceil((n-1)/2)])/2
 bins=Math.max(1,Math.min(12,Math.round(bins)))
 const width=max===min?1:(max-min)/bins,counts=Array(bins).fill(0) as number[]
 for(const x of ordered)counts[Math.min(bins-1,Math.floor((x-min)/width))]++
 return {min,max,mean,median,counts,width,sd:Math.sqrt(ordered.reduce((s,x)=>s+(x-mean)**2,0)/n)}
}
