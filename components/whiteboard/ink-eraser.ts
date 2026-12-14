type Point={x:number;y:number}
type Ink={id:string;points:Point[];width:number}
type Interval=[number,number]
const EPS=1e-8
const dot=(a:Point,b:Point)=>a.x*b.x+a.y*b.y
const minus=(a:Point,b:Point)=>({x:a.x-b.x,y:a.y-b.y})
const cross=(a:Point,b:Point)=>a.x*b.y-a.y*b.x
const at=(a:Point,b:Point,t:number)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})
const same=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)<EPS
function band(value:number,delta:number,lo:number,hi:number):Interval|null{
 if(Math.abs(delta)<EPS)return value>=lo&&value<=hi?[0,1]:null
 const a=(lo-value)/delta,b=(hi-value)/delta,l=Math.max(0,Math.min(a,b)),r=Math.min(1,Math.max(a,b))
 return l<=r?[l,r]:null
}
function disk(a:Point,d:Point,center:Point,r:number):Interval|null{
 const q=minus(a,center),aa=dot(d,d),bb=dot(q,d),cc=dot(q,q)-r*r
 if(aa<EPS)return cc<=0?[0,1]:null
 const disc=bb*bb-aa*cc
 if(disc<0)return null
 const root=Math.sqrt(disc),l=Math.max(0,(-bb-root)/aa),h=Math.min(1,(-bb+root)/aa)
 return l<=h?[l,h]:null
}
/** Exact intersection of a line segment with the swept circular eraser (capsule). */
function capsule(a:Point,b:Point,from:Point,to:Point,r:number):Interval|null{
 if(Math.max(a.x,b.x)<Math.min(from.x,to.x)-r||Math.min(a.x,b.x)>Math.max(from.x,to.x)+r||Math.max(a.y,b.y)<Math.min(from.y,to.y)-r||Math.min(a.y,b.y)>Math.max(from.y,to.y)+r)return null
 const d=minus(b,a),v=minus(to,from),length=Math.hypot(v.x,v.y),intervals:Interval[]=[]
 const first=disk(a,d,from,r);if(first)intervals.push(first)
 if(length>EPS){
  const last=disk(a,d,to,r);if(last)intervals.push(last)
  const u={x:v.x/length,y:v.y/length},q=minus(a,from)
  const along=band(dot(q,u),dot(d,u),0,length),across=band(cross(q,u),cross(d,u),-r,r)
  if(along&&across){const lo=Math.max(along[0],across[0]),hi=Math.min(along[1],across[1]);if(lo<=hi)intervals.push([lo,hi])}
 }
 if(!intervals.length)return null
 // A capsule is convex, so the union is one interval.
 return [Math.min(...intervals.map(x=>x[0])),Math.max(...intervals.map(x=>x[1]))]
}
/** Keep the untouched parts, including segments that have only two sampled points. */
export function eraseInk<T extends Ink>(strokes:T[],from:Point,to:Point,radius:number,newId:()=>string):T[]{
 if(!Number.isFinite(radius)||radius<=0||![from.x,from.y,to.x,to.y].every(Number.isFinite))return strokes
 const result:T[]=[]
 let changed=false
 for(const stroke of strokes){
  const points=stroke.points,r=radius+Math.max(0,stroke.width)/2
  if(!points.length){result.push(stroke);continue}
  if(points.length===1){if(capsule(points[0],points[0],from,to,r))changed=true;else result.push(stroke);continue}
  let touched=false,part:Point[]=[],parts:Point[][]=[]
  const push=(p:Point)=>{if(!part.length||!same(part[part.length-1],p))part.push(p)}
  const flush=()=>{if(part.length>=2)parts.push(part);part=[]}
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],cut=capsule(a,b,from,to,r)
   if(!cut||cut[1]-cut[0]<EPS){push(a);push(b);continue}
   touched=true
   if(cut[0]>EPS){push(a);push(at(a,b,cut[0]))}
   flush()
   if(cut[1]<1-EPS){push(at(a,b,cut[1]));push(b)}
  }
  flush()
  if(!touched){result.push(stroke);continue}
  changed=true
  parts.forEach((p,i)=>result.push({...stroke,id:i===0?stroke.id:newId(),points:p}))
 }
 return changed?result:strokes
}
