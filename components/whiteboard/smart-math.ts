import { skeletalPartAt } from "./skeletal-image-atlas"
import { imageCellMax } from "./cell-image-atlas"
import { normalizeInheritanceLab, type InheritanceLab } from "./inheritance-lab"
import { biologyStyleKinds, normalizeBiologyStyle, type BiologyStyle } from "./biology-visuals"
import { histogramLayout } from "./graph-workspace"
import { normalizeMeasurements, type LabMeasurement } from "./lab-measurements"
import { normalizeLabNotes, type LabNotes } from "./advanced-science"
import { scienceDefinitions, scienceDefinition, normalizeScience, scienceHandles, dragScienceHandle, type ScienceKind } from "./science-models"
import { constructionKinds, normalizeConstruction, defaultPoints, constructionToCanvas, canvasToConstruction, type ConstructionKind } from "./construction-math"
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
export type MathKind="arithmetic"|"fraction"|"linear"|"quadratic"|"trig"|"vectors"|"equation"|"tangent"|"integral"|"secant"|"transform"|"histogram"|"probability"|"section"|"fraction-op"|"system"|"dataset"|"function"|"oblique"|ConstructionKind|ScienceKind
export type MathModel={bench?:number[];type:MathKind;a:number;b:number;c:number;d:number;e?:number;f?:number;expression?:string;data?:number[];points?:Point[];labNotes?:LabNotes;measurements?:LabMeasurement[];bioStyle?:BiologyStyle;skeletalPart?:string;divisionFocus?:string;calvinDetail?:boolean;acidCompare?:boolean;acidFocus?:string;digestiveFocus?:string;heartFocus?:string;heartView?:"auto"|"outer"|"inner";heartCase?:"normal"|"plaque"|"weak"|"arrest";heartReveal?:number;lungView?:"auto"|"outer"|"tree"|"sacs";lungReveal?:number;lungFocus?:string;inheritanceLab?:InheritanceLab;operation:"+"|"-"|"×"|"÷"}
export const mathTemplates:[MathKind,string,MathModel][]=[
 ["arithmetic","Operaciones",{type:"arithmetic",a:8,b:3,c:0,d:0,operation:"+"}],
 ["fraction","Fracciones",{type:"fraction",a:3,b:4,c:0,d:0,operation:"+"}],
 ["linear","Función lineal",{type:"linear",a:1,b:0,c:0,d:0,operation:"+"}],
 ["quadratic","Parábola",{type:"quadratic",a:1,b:0,c:-3,d:0,operation:"+"}],
 ["trig","Seno y frecuencia",{type:"trig",a:1,b:1,c:0,d:0,operation:"+"}],
 ["vectors","Suma y resta vectorial",{type:"vectors",a:3,b:2,c:1,d:2,operation:"+"}],
 ["equation","Ecuación de primer grado",{type:"equation",a:2,b:3,c:11,d:0,operation:"+"}],
 ["tangent","Derivada y tangente",{type:"tangent",a:1,b:0,c:0,d:1,operation:"+"}],
 ["integral","Integral definida",{type:"integral",a:.5,b:0,c:1,d:2,operation:"+"}],
 ["secant","Límite de una secante",{type:"secant",a:1,b:0,c:0,d:1,operation:"+"}],
 ["transform","Homotecia y simetría",{type:"transform",a:1.5,b:0,c:0,d:0,operation:"+"}],
 ["histogram","Histograma de frecuencias",{type:"histogram",a:3,b:7,c:5,d:2,operation:"+"}],
 ["probability","Distribución binomial",{type:"probability",a:8,b:.5,c:3,d:0,operation:"+"}],
 ["section","Corte horizontal de cubo",{type:"section",a:4,b:0,c:0,d:0,operation:"+"}],
 ["oblique","Corte oblicuo de cubo",{type:"oblique",a:4,b:0,c:45,d:45,operation:"+"}],
 ["fraction-op","Operaciones con fracciones",{type:"fraction-op",a:1,b:2,c:1,d:3,operation:"+"}],
 ["system","Sistema de dos ecuaciones",{type:"system",a:1,b:1,c:5,d:1,e:-1,f:1,operation:"+"}],
 ["dataset","Datos y estadísticas",{type:"dataset",a:5,b:0,c:0,d:0,data:[2,4,4,5,7,8,10],operation:"+"}],
 ["function","Función personalizada",{type:"function",a:6,b:6,c:0,d:0,expression:"sin(x)",operation:"+"}],
 ["ruler","Regla virtual",{type:"ruler",a:0,b:0,c:0,d:0,points:defaultPoints(),operation:"+"}],
 ["compass","Compás virtual",{type:"compass",a:0,b:0,c:0,d:0,points:defaultPoints(),operation:"+"}],
 ["protractor","Transportador virtual",{type:"protractor",a:0,b:0,c:0,d:0,points:defaultPoints(),operation:"+"}],
 ["triangle","Triángulo dinámico",{type:"triangle",a:0,b:0,c:0,d:0,points:defaultPoints(),operation:"+"}],
 ["pythagoras","Teorema de Pitágoras",{type:"pythagoras",a:3,b:4,c:1,d:0,operation:"+"}]
]
export const scienceTemplates:[ScienceKind,string,MathModel][]=scienceDefinitions.map(def=>[def.kind,def.label,{type:def.kind,...normalizeScience(def.kind,{})!,operation:"+"}])
export function normalizeMath(value:unknown):MathModel|null{
 const v=value as Partial<MathModel>|null
 if(!v)return null
 const science=normalizeScience(String(v.type),v)
 if(science){const inheritanceLab=v.type==="punnett"?normalizeInheritanceLab(v.inheritanceLab):undefined,labNotes=normalizeLabNotes(v.labNotes),measurements=normalizeMeasurements(v.measurements),bioStyle=biologyStyleKinds.has(String(v.type))?normalizeBiologyStyle(v.bioStyle):undefined;return {type:v.type as ScienceKind,...science,operation:"+",...(v.type==="lab-bench"&&Array.isArray(v.bench)?{bench:v.bench.slice(0,12).filter((n:unknown)=>typeof n==="number"&&Number.isInteger(n)&&n>=0&&n<=9)}:{}),...(labNotes?{labNotes}:{}),...(measurements?{measurements}:{}),...(bioStyle?{bioStyle}:{}),...(inheritanceLab?{inheritanceLab}:{}),...(v.type==="skeleton"&&skeletalPartAt(v.skeletalPart,science.b)?{skeletalPart:v.skeletalPart}:{})}}
 if(!mathTemplates.some(([k])=>k===v.type))return null
 const clamp=(x:unknown,f:number)=>typeof x==="number"&&Number.isFinite(x)?Math.max(-20,Math.min(20,x)):f
 const type=v.type!,a=clamp(v.a,1),b=clamp(v.b,1)
 const c=clamp(v.c,0),d=clamp(v.d,type==="vectors"?2:0)
 const bounded=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n))
 if(type==="pythagoras")return {type,a:bounded(a,1,5),b:bounded(b,1,5),c:bounded(c,0,1),d:0,operation:"+"}
 if(constructionKinds.includes(type as ConstructionKind))return {type,a:0,b:0,c:0,d:0,points:normalizeConstruction(v.points)||defaultPoints(),operation:"+"}
 if(type==="fraction-op")return {type,a:Math.round(a),b:bounded(Math.round(b),1,20),c:Math.round(c),d:bounded(Math.round(d),1,20),operation:["+", "-", "×", "÷"].includes(v.operation||"")?v.operation!:"+"}
 if(type==="system")return {type,a,b,c,d,e:clamp(v.e,1),f:clamp(v.f,0),operation:"+"}
 if(type==="dataset")return {type,a:bounded(Math.round(a),1,12),b:0,c:0,d:0,data:Array.isArray(v.data)?v.data.filter(x=>typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=1e6).slice(0,100):[],operation:"+"}
 if(type==="function")return {type,a:bounded(a,1,20),b:bounded(b,1,20),c:0,d:0,expression:typeof v.expression==="string"?v.expression.slice(0,160):"sin(x)",operation:"+"}
 if(type==="oblique")return {type,a:bounded(a,.5,10),b:bounded(b,-1,1),c:bounded(typeof v.c==="number"&&Number.isFinite(v.c)?v.c:0,-180,180),d:bounded(typeof v.d==="number"&&Number.isFinite(v.d)?v.d:0,0,90),operation:"+"}
 return {type,a:type==="fraction"?bounded(Math.round(a),0,12):type==="histogram"?bounded(Math.round(a),0,20):type==="probability"?bounded(Math.round(a),1,20):type==="section"?bounded(a,.5,10):type==="transform"?bounded(a,-3,3):a,b:type==="fraction"?bounded(Math.round(b),1,12):type==="probability"?bounded(b,0,1):type==="histogram"?bounded(Math.round(b),0,20):type==="secant"?bounded(b,.05,4):type==="section"?bounded(b,-1,1):type==="transform"?bounded(typeof v.b==="number"&&Number.isFinite(v.b)?v.b:0,-180,180):b,c:type==="histogram"?bounded(Math.round(c),0,20):type==="probability"?bounded(Math.round(c),0,bounded(Math.round(a),1,20)):c,d:type==="histogram"?bounded(Math.round(d),0,20):type==="integral"||type==="tangent"||type==="secant"?bounded(d,-6,6):d,operation:["+", "-", "×", "÷"].includes(v.operation||"")?v.operation!:"+"}
}
export function arithmeticValue(m:MathModel):number|null{
 switch(m.operation){case "+":return m.a+m.b;case "-":return m.a-m.b;case "×":return m.a*m.b;case "÷":return m.b===0?null:m.a/m.b}
}
export function mathValue(m:MathModel,x:number){
 if(m.type==="linear")return m.a*x+m.b
 if(m.type==="secant")return m.a*x*x+m.c
 if(["quadratic","tangent","integral"].includes(m.type))return m.a*x*x+m.b*x+m.c
 if(m.type==="trig")return m.a*Math.sin(m.b*x)+m.c
 return 0
}
export function equationSolution(m:MathModel):{kind:"unique";x:number}|{kind:"all"|"none"}{
 if(m.a===0)return {kind:m.b===m.c?"all":"none"}
 return {kind:"unique",x:(m.c-m.b)/m.a}
}
export function vectorResult(m:MathModel){const sign=m.operation==="-"?-1:1;return {x:m.a+sign*m.c,y:m.b+sign*m.d,sign}}
export function tangentValue(m:MathModel,x:number){return mathValue(m,m.d)+(2*m.a*m.d+m.b)*(x-m.d)}
export function integralValue(m:MathModel){return m.a*m.d**3/3+m.b*m.d**2/2+m.c*m.d}
export function secantValue(m:MathModel){const h=Math.max(.05,Math.abs(m.b));return {h,slope:m.a*(2*m.d+h),y0:m.a*m.d*m.d+m.c,y1:m.a*(m.d+h)**2+m.c}}
export function binomialDistribution(n:number,p:number){
 n=Math.max(1,Math.min(20,Math.round(n)));p=Math.max(0,Math.min(1,p))
 let choose=1;return Array.from({length:n+1},(_,k)=>{if(k)choose=choose*(n-k+1)/k;return choose*p**k*(1-p)**(n-k)})
}
export function transformPoint(p:Point,m:MathModel):Point{
 const angle=m.b*Math.PI/180,x=p.x*m.a,y=p.y*m.a*(m.c<0?-1:1)
 return {x:x*Math.cos(angle)-y*Math.sin(angle),y:x*Math.sin(angle)+y*Math.cos(angle)}
}
export function graphPath(m:MathModel,w:number,h:number,tangent=false){
 const parts:string[]=[];let drawing=false
 for(let i=0;i<=160;i++){const x=-6+12*i/160,y=tangent?tangentValue(m,x):mathValue(m,x);if(!Number.isFinite(y)||Math.abs(y)>6){drawing=false;continue}parts.push((drawing?"L":"M")+" "+(w/2+x*w/12).toFixed(2)+" "+(h/2-y*h/12).toFixed(2));drawing=true}
 return parts.join(" ")
}
export function pinchTransform(a:Point,b:Point,c:Point,d:Point){
 const old=Math.max(8,distance(a,b)),scale=Math.max(.2,Math.min(5,distance(c,d)/old))
 return {scale,dx:(c.x+d.x-a.x-b.x)/2,dy:(c.y+d.y-a.y-b.y)/2,angle:((Math.atan2(d.y-c.y,d.x-c.x)-Math.atan2(b.y-a.y,b.x-a.x))*180/Math.PI+540)%360-180}
}

export type MathHandle={key:string;x:number;y:number;label:string}
export function vectorLayout(m:MathModel,w:number,h:number){
 const r=vectorResult(m),range=Math.max(4,Math.abs(m.a),Math.abs(m.b),Math.abs(r.x),Math.abs(r.y))+1
 return {ox:w/2,oy:36+(h-65)/2,scale:Math.min(w-40,h-65)/(2*range)}
}
// Measure from pointer-down in scene units to avoid jumps on scaled boards.
export function orbitCell(m:MathModel,dx:number,dy:number,width:number,height:number){
 const scale=Math.min(width/560,height/350)
 if(m.type!=="cell-space"||scale<=0)return m
 const yaw=m.b+dx/scale
 const b=((yaw+180)%360+360)%360-180
 return normalizeMath({...m,b,c:m.c-dy/scale*.7})??m
}
export function mathHandles(m:MathModel,w:number,h:number):MathHandle[]{
 if(scienceDefinition(m.type))return scienceHandles(m,w,h)
 if(m.points&&constructionKinds.includes(m.type as ConstructionKind)){return m.points.slice(0,m.type==="ruler"||m.type==="compass"?2:3).map((p,i)=>({...constructionToCanvas(p,w,h),key:"construction-"+i,label:"Punto "+String.fromCharCode(65+i)}))}
 const graph=(x:number,y:number,key:string,label:string):MathHandle=>({key,label,x:20+(w-40)*(x+6)/12,y:45+(h-65)*(6-y)/12})
 if(m.type==="histogram"){const q=histogramLayout(w,h);return (["a","b","c","d"] as const).map((key,i)=>({key:"hist-"+key,label:"Frecuencia intervalo "+(i+1),x:q.left+(i+.5)*q.bw,y:q.bottom-(q.bottom-q.top)*m[key]/q.max}))}
 if(m.type==="vectors"){const {ox,oy,scale}=vectorLayout(m,w,h),r=vectorResult(m);return [{key:"u",label:"Extremo de u",x:ox+m.a*scale,y:oy-m.b*scale},{key:"v",label:"Extremo de u ± v",x:ox+r.x*scale,y:oy-r.y*scale}]}
 if(m.type==="tangent"||m.type==="secant")return [graph(m.d,mathValue(m,m.d),"point","Punto sobre la curva")].filter(p=>p.y>=45&&p.y<=h-20)
 if(m.type==="integral")return [graph(m.d,0,"bound","Límite de integración")]
 if(m.type==="linear")return [graph(0,m.b,"intercept","Ordenada al origen"),graph(1,m.a+m.b,"slope","Pendiente")].filter(p=>p.y>=45&&p.y<=h-20)
 if(m.type==="quadratic"&&m.a!==0){const x=-m.b/(2*m.a);return [graph(x,mathValue(m,x),"vertex","Vértice")].filter(p=>p.x>=20&&p.x<=w-20&&p.y>=45&&p.y<=h-20)}
 return []
}
export function dragMathHandle(m:MathModel,key:string,p:Point,w:number,h:number):MathModel{
 if(key.startsWith("science-")){const values=dragScienceHandle(m,p,w,h,key);if(!values)return m;const next={...m,...values};if(m.type==="punnett"&&(next.a!==m.a||next.b!==m.b))delete next.inheritanceLab;return next}
 if(key.startsWith("construction-")&&m.points){const i=Number(key.slice(13));return normalizeMath({...m,points:m.points.map((q,j)=>i===j?canvasToConstruction(p,w,h):q)})||m}
 if(m.type==="histogram"&&/^hist-[abcd]$/.test(key)){const q=histogramLayout(w,h);return normalizeMath({...m,[key.slice(5)]:Math.round((q.bottom-p.y)*q.max/(q.bottom-q.top))})||m}
 const round=(n:number)=>Math.round(n*4)/4
 const x=round((p.x-20)*12/(w-40)-6),y=round(6-(p.y-45)*12/(h-65))
 let patch:Partial<MathModel>={}
 if(m.type==="vectors"){const {ox,oy,scale}=vectorLayout(m,w,h),r=vectorResult(m),u=round((p.x-ox)/scale),v=round((oy-p.y)/scale);patch=key==="u"?{a:u,b:v}:{c:(u-m.a)*r.sign,d:(v-m.b)*r.sign}}
 else if(key==="bound"||key==="point")patch={d:Math.max(-6,Math.min(6,x))}
 else if(key==="intercept")patch={b:y}
 else if(key==="slope")patch={a:y-m.b}
 else if(key==="vertex")patch={b:-2*m.a*x,c:y+m.a*x*x}
 return normalizeMath({...m,...patch})||m
}

type Parameter={key:"a"|"b"|"c"|"d"|"e"|"f";label:string;min:number;max:number;step:number}
export function mathParameters(m:MathModel):Parameter[]{
 const p=(key:Parameter["key"],label:string,min=-20,max=20,step=.25):Parameter=>({key,label,min,max,step})
 const def=scienceDefinition(m.type)
 if(def)return m.type==="cell"?def.parameters.map(p=>p.key==="b"?{...p,max:imageCellMax(m)}:p):def.parameters
 switch(m.type){
 case "arithmetic":return [p("a","Primer número",-20,20,1),p("b","Segundo número",-20,20,1)]
 case "fraction":return [p("a","Numerador",0,12,1),p("b","Denominador",1,12,1)]
 case "linear":return [p("a","Pendiente"),p("b","Ordenada al origen")]
 case "quadratic":return [p("a","Coeficiente cuadrático"),p("b","Coeficiente lineal"),p("c","Constante")]
 case "trig":return [p("a","Amplitud"),p("b","Frecuencia"),p("c","Desplazamiento vertical")]
 case "vectors":return [p("a","uₓ"),p("b","uᵧ"),p("c","vₓ"),p("d","vᵧ")]
 case "equation":return [p("a","Coeficiente de x"),p("b","Término izquierdo"),p("c","Término derecho")]
 case "tangent":case "integral":return [p("a","Coeficiente cuadrático"),p("b","Coeficiente lineal"),p("c","Constante"),p("d",m.type==="tangent"?"Punto x₀":"Extremo de integración",-6,6)]
 case "secant":return [p("a","Coeficiente cuadrático"),p("b","Incremento h",.05,4,.05),p("c","Constante"),p("d","Punto x₀",-6,6)]
 case "transform":return [p("a","Razón de homotecia",-3,3,.1),p("b","Ángulo de giro",-180,180,5),p("c","Reflexión (-1 = sí; 0 = no)",-1,0,1)]
 case "histogram":return [p("a","Frecuencia [0,5)",0,20,1),p("b","Frecuencia [5,10)",0,20,1),p("c","Frecuencia [10,15)",0,20,1),p("d","Frecuencia [15,20)",0,20,1)]
 case "probability":return [p("a","Ensayos n",1,20,1),p("b","Probabilidad p",0,1,.05),p("c","Éxitos k",0,m.a,1)]
 case "fraction-op":return [p("a","Numerador 1",-20,20,1),p("b","Denominador 1",1,20,1),p("c","Numerador 2",-20,20,1),p("d","Denominador 2",1,20,1)]
 case "system":return [p("a","Coeficiente x₁"),p("b","Coeficiente y₁"),p("c","Resultado 1"),p("d","Coeficiente x₂"),p("e","Coeficiente y₂"),p("f","Resultado 2")]
 case "dataset":return [p("a","Número de intervalos",1,12,1)]
 case "function":return [p("a","Rango horizontal",1,20,1),p("b","Rango vertical",1,20,1)]
 case "oblique":return [p("a","Arista",.5,10,.25),p("b","Posición del plano",-1,1,.05),p("c","Azimut",-180,180,5),p("d","Inclinación",0,90,5)]
 case "ruler":case "compass":case "protractor":case "triangle":return []
 case "pythagoras":return [p("a","Cateto a",1,5,.25),p("b","Cateto b",1,5,.25),p("c","Mostrar cuadrados",0,1,1)]
 case "section":return [p("a","Arista del cubo",.5,10,.25),p("b","Altura relativa del corte",-1,1,.05)]
 default:return []
 }
}

export function polygonMetrics(points:Point[]){
 if(points.length<3)return {area:0,perimeter:0}
 let sum=0,perimeter=0
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];sum+=a.x*b.y-b.x*a.y;perimeter+=Math.hypot(b.x-a.x,b.y-a.y)}
 return {area:Math.abs(sum)/2,perimeter}
}
export function practiceExercise(index:number,level="initial"){
 const i=Math.max(0,Math.floor(index))%20
 if(level==="advanced"){
  const a=i%4+3,b=i%4+2,d=i%2+1,x=i%2===0?-(i%3+1):i%3+1,c=(a-d)*x+b
  return {question:`${a}x + ${b} = ${d}x ${c<0?"-":"+"} ${Math.abs(c)}`,answer:x,hint:`Resta ${d}x y ${b} en ambos miembros; luego divide por ${a-d}.`}
 }
 const a=i%5+2,b=i%3+2,x=1+i%Math.max(1,Math.floor((20-b)/a)),c=a*x+b
 return {question:`${a}x + ${b} = ${c}`,answer:x,hint:`Resta ${b} a ambos lados y divide por ${a}.`}
}
