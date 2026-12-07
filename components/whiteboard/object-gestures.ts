export type ObjectTap={pageId:string;itemId:string;pointerType:string;x:number;y:number;time:number}
export type ObjectGesture=ObjectTap&{pointerId:number;moved:boolean;multi:boolean;cancelled?:boolean}
export const TAP_SLOP=10
export function tapMoved(start:{x:number;y:number},end:{x:number;y:number}){return Math.hypot(end.x-start.x,end.y-start.y)>TAP_SLOP}
export function isObjectTap(g:ObjectGesture,end:{x:number;y:number;time:number},cancelled:boolean){
 return !cancelled&&!g.cancelled&&!g.moved&&!g.multi&&!tapMoved(g,end)&&end.time>=g.time&&end.time-g.time<=350
}
export function isDoubleObjectTap(previous:ObjectTap|null,next:ObjectTap){
 if(!previous)return false
 const elapsed=next.time-previous.time
 return previous.pageId===next.pageId&&previous.itemId===next.itemId&&previous.pointerType===next.pointerType&&elapsed>=0&&elapsed<=420&&Math.hypot(next.x-previous.x,next.y-previous.y)<=32
}
