import { inkBounds, recognizeSketch } from "./sketch"
export type Point={x:number;y:number}
export type SmartShape="polygon"|"ellipse"|"line"|"axes"|"cube"|"vector"
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
export function smartShape(paths:Point[][]):{kind:SmartShape;points?:Point[]}|null{
  if(!paths.length||paths.length>16||paths.some(p=>p.length<2))return null
  const bounds=inkBounds(paths)
  if(Math.max(bounds.width,bounds.height)<65)return null
  // Only convert multi-stroke cube candidates with a connected 7–8 vertex wireframe.
  const lines=paths.map(p=>recognizeSketch([p]))
  if(paths.length>=9&&paths.length<=12&&lines.every(p=>p?.kind==="line")){
    const vertices:Point[]=[],edges=new Set<string>(),degree:number[]=[]
    const vertex=(p:Point)=>{let i=vertices.findIndex(v=>distance(v,p)<Math.max(9,Math.max(bounds.width,bounds.height)*.065));if(i<0){i=vertices.length;vertices.push(p);degree.push(0)}return i}
    for(const line of lines){const [p,q]=line!.points!;const a=vertex(p),b=vertex(q),key=[a,b].sort().join(":");if(a===b||edges.has(key))continue;edges.add(key);degree[a]++;degree[b]++}
    if(vertices.length>=7&&vertices.length<=8&&edges.size>=9&&degree.every(d=>d>=2&&d<=3)&&Math.min(bounds.width,bounds.height)>55)return {kind:"cube"}
  }
  // Do not turn ordinary handwriting or isolated lines into figures by default.
  const candidate=recognizeSketch(paths)
  if(candidate?.kind==="axes")return candidate
  if(candidate?.kind==="ellipse"&&Math.min(bounds.width,bounds.height)>=55)return candidate
  if(candidate?.kind==="polygon"&&candidate.points&&candidate.points.length>=3&&candidate.points.length<=6&&Math.min(bounds.width,bounds.height)>=55)return candidate
  return null
}
export type MathKind="arithmetic"|"fraction"|"linear"|"quadratic"|"trig"|"vectors"|"equation"|"tangent"
export type MathModel={type:MathKind;a:number;b:number;c:number;d:number;operation:"+"|"-"|"×"|"÷"}
export const mathTemplates:[MathKind,string,MathModel][]=[
 ["arithmetic","Operaciones",{type:"arithmetic",a:8,b:3,c:0,d:0,operation:"+"}],
 ["fraction","Fracciones",{type:"fraction",a:3,b:4,c:0,d:0,operation:"+"}],
 ["linear","Función lineal",{type:"linear",a:1,b:0,c:0,d:0,operation:"+"}],
 ["quadratic","Parábola",{type:"quadratic",a:1,b:0,c:-3,d:0,operation:"+"}],
 ["trig","Seno y frecuencia",{type:"trig",a:1,b:1,c:0,d:0,operation:"+"}],
 ["vectors","Suma y resta vectorial",{type:"vectors",a:3,b:2,c:1,d:2,operation:"+"}],
 ["equation","Ecuación de primer grado",{type:"equation",a:2,b:3,c:11,d:0,operation:"+"}],
 ["tangent","Derivada y tangente",{type:"tangent",a:1,b:0,c:0,d:1,operation:"+"}]
]
export function normalizeMath(value:unknown):MathModel|null{
 const v=value as Partial<MathModel>|null
 if(!v||!mathTemplates.some(([k])=>k===v.type))return null
 const clamp=(x:unknown,f:number)=>typeof x==="number"&&Number.isFinite(x)?Math.max(-20,Math.min(20,x)):f
 const type=v.type!,a=clamp(v.a,1),b=clamp(v.b,1)
 return {type,a:type==="fraction"?Math.max(0,Math.min(12,Math.round(a))):a,b:type==="fraction"?Math.max(1,Math.min(12,Math.round(b))):b,c:clamp(v.c,0),d:clamp(v.d,type==="vectors"?2:0),operation:["+", "-", "×", "÷"].includes(v.operation||"")?v.operation!:"+"}
}
export function arithmeticValue(m:MathModel):number|null{
 switch(m.operation){case "+":return m.a+m.b;case "-":return m.a-m.b;case "×":return m.a*m.b;case "÷":return m.b===0?null:m.a/m.b}
}
export function mathValue(m:MathModel,x:number){
 if(m.type==="linear")return m.a*x+m.b
 if(m.type==="quadratic"||m.type==="tangent")return m.a*x*x+m.b*x+m.c
 if(m.type==="trig")return m.a*Math.sin(m.b*x)+m.c
 return 0
}
export function equationSolution(m:MathModel):{kind:"unique";x:number}|{kind:"all"|"none"}{
 if(m.a===0)return {kind:m.b===m.c?"all":"none"}
 return {kind:"unique",x:(m.c-m.b)/m.a}
}
export function vectorResult(m:MathModel){const sign=m.operation==="-"?-1:1;return {x:m.a+sign*m.c,y:m.b+sign*m.d,sign}}
export function tangentValue(m:MathModel,x:number){return mathValue(m,m.d)+(2*m.a*m.d+m.b)*(x-m.d)}
export function graphPath(m:MathModel,w:number,h:number,tangent=false){
 const parts:string[]=[];let drawing=false
 for(let i=0;i<=160;i++){const x=-6+12*i/160,y=tangent?tangentValue(m,x):mathValue(m,x);if(!Number.isFinite(y)||Math.abs(y)>6){drawing=false;continue}parts.push((drawing?"L":"M")+" "+(w/2+x*w/12).toFixed(2)+" "+(h/2-y*h/12).toFixed(2));drawing=true}
 return parts.join(" ")
}
export function pinchTransform(a:Point,b:Point,c:Point,d:Point){
 const old=Math.max(8,distance(a,b)),scale=Math.max(.2,Math.min(5,distance(c,d)/old))
 return {scale,dx:(c.x+d.x-a.x-b.x)/2,dy:(c.y+d.y-a.y-b.y)/2,angle:((Math.atan2(d.y-c.y,d.x-c.x)-Math.atan2(b.y-a.y,b.x-a.x))*180/Math.PI+540)%360-180}
}
