import { compileMathExpression } from "./math-expression"
export type GraphKind="axes2d"|"axes3d"|"polar"|"number-line"|"science"
export type GraphSeries={kind:"function"|"points"|"line"|"bar";name:string;color:string;expression:string;a:number;b:number;c:number;points:[number,number][]}
export type GraphConfig={title:string;xLabel:string;yLabel:string;zLabel:string;extent3d:number;xMin:number;xMax:number;yMin:number;yMax:number;grid:boolean;series:GraphSeries[]}
const clamp=(v:unknown,lo:number,hi:number,f:number)=>typeof v==="number"&&Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):f
const str=(v:unknown,f:string,max=80)=>typeof v==="string"?v.slice(0,max):f
export const graphColors=["#2563eb","#059669","#dc2626","#7c3aed","#d97706","#0891b2"]
export function compileSeries(s:GraphSeries,allowY=false){
 // Substitute only standalone parameter tokens; the original bounded parser rejects all other identifiers.
 const expression=s.expression.toLowerCase().replace(/[a-z]+/g,t=>t==="a"||t==="b"||t==="c"?"("+String(Number(s[t].toFixed(6)))+")":t)
 return compileMathExpression(expression,allowY)
}
export function newSeries(kind:GraphSeries["kind"],index=0):GraphSeries{return {kind,name:kind==="function"?"Función "+(index+1):"Serie "+(index+1),color:graphColors[index%graphColors.length],expression:"a*x+b",a:1,b:0,c:0,points:[[0,0],[1,2],[2,3]]}}
export function normalizeGraphConfig(kind:GraphKind,value:unknown):GraphConfig{
 const v=(value&&typeof value==="object"?value:{}) as Partial<GraphConfig>,positive=kind==="science"||kind==="polar"
 const range=(min:unknown,max:unknown,lo:number,hi:number)=>{const a=clamp(min,-1000,1000,lo),b=clamp(max,-1000,1000,hi);return b-a>=.01?[a,b]:[lo,hi]}
 const [xMin,xMax]=range(v.xMin,v.xMax,positive?0:-6,positive?10:6),[yMin,yMax]=range(v.yMin,v.yMax,positive?0:-6,positive?10:6)
 const series:GraphSeries[]=Array.isArray(v.series)?v.series.slice(0,8).flatMap((r,i)=>{if(!r||!["function","points","line","bar"].includes(r.kind))return [];const d=newSeries(r.kind,i);return [{...d,name:str(r.name,d.name,40),color:typeof r.color==="string"&&/^#[0-9a-f]{6}$/i.test(r.color)?r.color:d.color,expression:str(r.expression,d.expression,160),a:clamp(r.a,-100,100,1),b:clamp(r.b,-100,100,0),c:clamp(r.c,-100,100,0),points:parseCoordinates(r.points,2,200) as [number,number][]}] }):[]
 return {title:str(v.title,""),xLabel:str(v.xLabel,kind==="polar"?"θ (°)":"x",40),yLabel:str(v.yLabel,kind==="polar"?"r":"y",40),zLabel:str(v.zLabel,"z",40),extent3d:clamp(v.extent3d,1,100,1),xMin,xMax,yMin,yMax,grid:v.grid!==false,series}
}
export function parseCoordinates(value:unknown,dimension:number,limit=200):number[][]{
 if(!Array.isArray(value))return []
 return value.slice(0,limit).filter(r=>Array.isArray(r)&&r.length===dimension&&r.every(n=>typeof n==="number"&&Number.isFinite(n)&&Math.abs(n)<=1e6)).map(r=>r.slice())
}
export function parseCoordinateText(text:string,dimension:number){
 const lines=text.trim().split(/\r?\n/).filter(l=>l.trim());if(lines.length>200)throw Error("Máximo 200 filas.")
 const rows=lines.map(l=>l.trim().split(/[;,\t ]+/).map(n=>Number(n)))
 const valid=parseCoordinates(rows,dimension)
 if(valid.length!==rows.length)throw Error("Cada fila debe contener "+dimension+" números finitos (punto decimal).")
 return valid
}
export function sampleSeries(s:GraphSeries,min:number,max:number,yMin:number,yMax:number){
 if(s.kind!=="function")return s.points
 const fn=compileSeries(s),range=yMax-yMin
 return Array.from({length:241},(_,i)=>{const x=min+(max-min)*i/240,y=fn(x);return [x,Number.isFinite(y)&&Math.abs(y-(yMin+yMax)/2)<=range*4?y:NaN] as [number,number]})
}
export function graphPathSegments(points:[number,number][],project:(x:number,y:number)=>{x:number;y:number},jump:number){
 let prev:{x:number;y:number}|null=null,d=""
 for(const [x,y] of points){if(!Number.isFinite(x)||!Number.isFinite(y)){prev=null;continue}const p=project(x,y);if(!Number.isFinite(p.x)||!Number.isFinite(p.y)){prev=null;continue}d+=(prev&&Math.abs(p.y-prev.y)<=jump?"L":"M")+p.x.toFixed(2)+" "+p.y.toFixed(2)+" ";prev=p}
 return d
}
export type GeometryDimensions={a:number;b:number;c:number;show:boolean}
export function normalizeDimensions(v:unknown):GeometryDimensions|undefined{if(!v||typeof v!=="object")return;const d=v as Partial<GeometryDimensions>;return {a:clamp(d.a,.1,1000,4),b:clamp(d.b,.1,1000,3),c:clamp(d.c,.1,1000,2),show:d.show!==false}}
export function geometryMetrics(shape:string,d:GeometryDimensions){
 const {a,b,c}=d;const f=(n:number)=>Number(n.toPrecision(5)).toString()
 const pair=(names:string[],values:number[])=>names.map((name,i)=>name+" "+f(values[i])).join(" · ")
 if(shape==="square")return pair(["Área","Perímetro"],[a*a,4*a])
 if(shape==="rectangle")return pair(["Área","Perímetro"],[a*b,2*(a+b)])
 if(shape==="circle")return pair(["Área","Circunferencia"],[Math.PI*a*a,2*Math.PI*a])
 if(shape==="ellipse")return pair(["Área"],[Math.PI*a*b])
 if(shape==="triangle")return pair(["Área"],[a*b/2])
 if(shape==="diamond")return pair(["Área"],[a*b/2])
 if(shape==="cube")return pair(["Volumen","Superficie"],[a**3,6*a*a])
 if(shape==="prism")return pair(["Volumen","Superficie"],[a*b*c,2*(a*b+a*c+b*c)])
 if(shape==="sphere")return pair(["Volumen","Superficie"],[4*Math.PI*a**3/3,4*Math.PI*a*a])
 if(shape==="cylinder")return pair(["Volumen","Superficie"],[Math.PI*a*a*b,2*Math.PI*a*(a+b)])
 if(shape==="cone")return pair(["Volumen","Superficie"],[Math.PI*a*a*b/3,Math.PI*a*(a+Math.hypot(a,b))])
 if(shape==="pyramid")return pair(["Volumen"],[a*a*b/3])
 return ""
}
export const dimensionShapes=["square","rectangle","circle","ellipse","triangle","diamond","cube","prism","sphere","cylinder","cone","pyramid"]
export function geometryRatio(shape:string,d:GeometryDimensions){if(["square","circle"].includes(shape))return 1;if(["rectangle","ellipse","triangle","diamond"].includes(shape))return d.a/d.b;return null}

export function freePlacement(item:{x:number;y:number;width:number;height:number},occupied:{x:number;y:number;width:number;height:number}[],pageWidth:number,pageHeight:number){
 const gap=26,w=item.width,h=item.height,start=Math.max(20,item.y)
 const fits=(x:number,y:number)=>x+w<=pageWidth-16&&occupied.every(q=>x+w+gap<=q.x||x>=q.x+q.width+gap||y+h+gap<=q.y||y>=q.y+q.height+gap)
 if(fits(item.x,start))return {x:item.x,y:start}
 for(let y=start;y<=Math.max(start,pageHeight-h);y+=Math.max(45,Math.min(100,h/3)))for(let x=30;x+w<=pageWidth-16;x+=Math.max(45,Math.min(100,w/3)))if(fits(x,y))return {x,y}
 return {x:30,y:Math.max(start,...occupied.map(q=>q.y+q.height+gap))}
}
export function histogramLayout(w:number,h:number){return {left:48,right:w-20,top:76,bottom:h-43,max:20,bw:(w-68)/4}}

export function editableVertices(shape:string,w:number,h:number,d?:GeometryDimensions){
 const ratio=d?geometryRatio(shape,d):null,iw=Math.max(1,w-10),ih=Math.max(1,h-10),ww=ratio?Math.min(iw,ih*ratio):shape==="square"?Math.min(iw,ih):iw,hh=ratio?Math.min(ih,iw/ratio):shape==="square"?Math.min(iw,ih):ih
 const map=(x:number,y:number)=>({x:(w/2+(x-.5)*ww)/w,y:(h/2+(y-.5)*hh)/h})
 if(shape==="rectangle"||shape==="square")return [[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>map(x,y))
 if(shape==="triangle")return [[.5,0],[1,1],[0,1]].map(([x,y])=>map(x,y))
 if(shape==="diamond")return [[.5,0],[1,.5],[.5,1],[0,.5]].map(([x,y])=>map(x,y))
 if(shape==="pentagon"||shape==="hexagon"||shape==="star"){const n=shape==="pentagon"?5:shape==="hexagon"?6:10,r=Math.min(w,h);return Array.from({length:n},(_,i)=>{const angle=-Math.PI/2+i*2*Math.PI/n,radius=shape==="star"?(i%2?.22:.47)*r:r/2-5;return {x:(w/2+radius*Math.cos(angle))/w,y:(h/2+radius*Math.sin(angle))/h}})}
 if(shape==="line"||shape==="vector")return [{x:8/w,y:.58},{x:1-8/w,y:.58}]
 return []
}
export const mathGroups=[
 {label:"Aritmética y álgebra",keys:["arithmetic","fraction","fraction-op","equation","system"]},
 {label:"Funciones y cálculo",keys:["linear","quadratic","trig","function","tangent","secant","integral"]},
 {label:"Geometría y vectores",keys:["vectors","transform","section","oblique","triangle","pythagoras","ruler","compass","protractor"]},
 {label:"Probabilidad y estadística",keys:["histogram","probability","dataset"]}
] as const
