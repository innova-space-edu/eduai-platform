export type P={x:number;y:number}
export type ConstructionKind="ruler"|"compass"|"protractor"|"triangle"|"pythagoras"
export const constructionKinds:ConstructionKind[]=["ruler","compass","protractor","triangle","pythagoras"]
export function normalizeConstruction(value:unknown):P[]|undefined{
 if(!Array.isArray(value)||value.length!==3)return undefined
 if(!value.every(p=>p&&typeof p.x==="number"&&typeof p.y==="number"&&Number.isFinite(p.x)&&Number.isFinite(p.y)))return undefined
 return value.map(p=>({x:Math.max(-5,Math.min(5,p.x)),y:Math.max(-3,Math.min(3,p.y))}))
}
export const defaultPoints=():P[]=>[{x:-3,y:-1.5},{x:3,y:-1.5},{x:-1,y:2}]
export const distance=(a:P,b:P)=>Math.hypot(a.x-b.x,a.y-b.y)
export function angleAt(a:P,b:P,c:P):number|null{
 const u={x:a.x-b.x,y:a.y-b.y},v={x:c.x-b.x,y:c.y-b.y},den=Math.hypot(u.x,u.y)*Math.hypot(v.x,v.y)
 return den<1e-9?null:Math.acos(Math.max(-1,Math.min(1,(u.x*v.x+u.y*v.y)/den)))*180/Math.PI
}
export function triangleProperties(p:P[]){
 const [a,b,c]=p
 const sides=[distance(b,c),distance(c,a),distance(a,b)]
 const area=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))/2
 const angles=area<1e-9?[null,null,null]:[angleAt(b,a,c),angleAt(a,b,c),angleAt(a,c,b)]
 return {sides,area,perimeter:sides.reduce((s,v)=>s+v,0),angles}
}
export function constructionLayout(w:number,h:number){
 const s=Math.max(1,Math.min((w-48)/10,(h-94)/6))
 return {scale:s,ox:w/2,oy:45+(h-90)/2}
}
export function constructionToCanvas(p:P,w:number,h:number):P{
 const {scale,ox,oy}=constructionLayout(w,h);return {x:ox+p.x*scale,y:oy-p.y*scale}
}
export function canvasToConstruction(p:P,w:number,h:number):P{
 const {scale,ox,oy}=constructionLayout(w,h)
 return {x:Math.max(-5,Math.min(5,Math.round((p.x-ox)/scale*20)/20)),y:Math.max(-3,Math.min(3,Math.round((oy-p.y)/scale*20)/20))}
}
export function pythagoras(a:number,b:number){return {a2:a*a,b2:b*b,c:Math.hypot(a,b),c2:a*a+b*b}}
