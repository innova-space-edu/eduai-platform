import {renderedSystems,renderedSystemFor,renderedRegionViews,type AnatomyPoint} from "./anatomy-image-catalog"
// Coordinates use the 750 × 1000 normalized space of the approved frontal illustration.
export type SkeletalModel={type:string;a:number;b:number;c:number;bioStyle?:string;skeletalPart?:string}
type Bone=AnatomyPoint
const bone=(id:string,title:string,region:number,u:number,v:number,zoom:number,description:string,detail:string):Bone=>({id,title,region,u,v,zoom,description,detail})
export const skeletalParts=[
 bone("skull","Cráneo",0,375,41,145,"Protege el encéfalo y aloja los órganos de los sentidos.","Los huesos del cráneo se unen principalmente por suturas."),
 bone("mandible","Mandíbula",0,375,110,100,"Sostiene los dientes inferiores y permite la masticación.","Se articula con los huesos temporales."),
 bone("cervical","Vértebras cervicales",0,375,147,100,"Sostienen y permiten mover la cabeza.","Son siete vértebras; atlas y axis intervienen en la movilidad de la cabeza."),
 bone("thoracic","Vértebras torácicas",1,375,301,190,"Sostienen la caja torácica y protegen la médula espinal.","Son doce vértebras, relacionadas con las costillas."),
 bone("lumbar","Vértebras lumbares",1,375,370,145,"Soportan una parte importante de la carga del tronco.","Habitualmente son cinco vértebras de cuerpos robustos."),
 bone("clavicle","Clavícula",2,324,179,180,"Conecta el miembro superior con el esqueleto axial.","Se articula con el esternón y la escápula."),
 bone("scapula","Escápula",2,300,203,140,"Forma parte de la cintura escapular.","Su cavidad glenoidea articula con el húmero; se ve parcialmente de frente."),
 bone("sternum","Esternón",2,375,222,135,"Forma la pared anterior de la caja torácica.","Presenta manubrio, cuerpo y apófisis xifoides."),
 bone("ribs","Costillas",2,423,268,205,"Protegen órganos torácicos y participan en la ventilación.","Habitualmente son doce pares; las inferiores tienen distintas uniones anteriores."),
 bone("humerus","Húmero",3,253,269,240,"Forma el brazo y permite movimientos del hombro y el codo.","Se articula con la escápula, el radio y el cúbito."),
 bone("radius","Radio",3,211,416,195,"Participa en movimientos de muñeca y rotación del antebrazo.","Está en el lado del pulgar en posición anatómica."),
 bone("ulna","Cúbito (ulna)",3,228,404,195,"Contribuye a la estabilidad del codo y antebrazo.","Su olécranon forma la prominencia posterior del codo."),
 bone("carpals","Carpos",3,190,480,95,"Forman la muñeca y permiten su movilidad.","Hay ocho huesos carpianos en cada mano."),
 bone("metacarpals","Metacarpos",3,183,510,100,"Constituyen la estructura ósea de la palma.","Hay cinco metacarpianos en cada mano."),
 bone("hand-phalanges","Falanges de la mano",3,170,552,115,"Permiten la prensión y movimientos de los dedos.","Cada mano tiene catorce falanges."),
 bone("pelvis","Pelvis ósea",4,325,423,200,"Transmite cargas y protege estructuras pélvicas.","Cada coxal integra ilion, isquion y pubis."),
 bone("sacrum","Sacro",4,375,432,130,"Conecta la columna con la cintura pélvica.","Se forma habitualmente por cinco vértebras fusionadas."),
 bone("femur","Fémur",4,315,560,235,"Soporta el peso corporal y participa en la marcha.","Es el hueso más largo del organismo."),
 bone("patella","Rótula",4,324,667,95,"Mejora la palanca del cuádriceps durante la extensión de rodilla.","Es un hueso sesamoideo."),
 bone("tibia","Tibia",4,323,790,230,"Transmite la mayor parte de la carga de la pierna.","Se articula con fémur, peroné y astrágalo."),
 bone("fibula","Peroné (fíbula)",4,305,790,230,"Contribuye a la estabilidad lateral del tobillo.","Es más delgado que la tibia."),
 bone("tarsals","Tarsos",4,322,910,105,"Constituyen el retropié y parte del mediopié.","Incluyen astrágalo y calcáneo; hay siete en cada pie."),
 bone("metatarsals","Metatarsos",4,310,940,95,"Transmiten carga y participan en la propulsión.","Son cinco por pie."),
 bone("foot-phalanges","Falanges del pie",4,302,962,85,"Contribuyen al equilibrio y a la marcha.","Son catorce por pie.")
] as const
export const skeletalImageMode=(m:SkeletalModel)=>m.type==="skeleton"&&(m.b===1||!!renderedSystemFor(m.b))&&m.bioStyle!=="schematic"
export const anatomyImageParts=(mask:number):readonly AnatomyPoint[]=>mask===1?skeletalParts:renderedSystemFor(mask)?.parts||[]
export const skeletalPartAt=(id:unknown,mask?:number)=> (mask===undefined?[...skeletalParts,...renderedSystems.flatMap(s=>s.parts)]:anatomyImageParts(mask)).find(p=>p.id===id)
export const anatomyImageWidth=(mask:number)=>mask===1?750:1000*1024/1536
export const anatomyImageName=(mask:number)=>mask===1?"Óseo":renderedSystemFor(mask)?.name||"Óseo"
export const anatomyImageKey=(mask:number)=>mask===1?"skeletal":renderedSystemFor(mask)?.key||"skeletal"
export const skeletalFrame={x:18,y:46,w:285,h:274}
export const skeletalRegionViews:readonly (readonly [number,number,number,number])[]=[[290,0,170,180],[295,130,160,325],[235,160,280,205],[115,160,520,430],[255,385,240,610]]
export function skeletalDetailView(p:AnatomyPoint,mask:number){const z=p.zoom,w=anatomyImageWidth(mask);return [Math.max(0,Math.min(w-z,p.u-z/2)),Math.max(0,Math.min(1000-z,p.v-z/2)),z,z] as const}
export function skeletalView(m:SkeletalModel){if(m.c!==1)return [0,0,anatomyImageWidth(m.b),1000] as const;const p=skeletalPartAt(m.skeletalPart,m.b);if(p&&p.region===m.a)return skeletalDetailView(p,m.b);return (m.b===1?skeletalRegionViews:renderedRegionViews)[Math.max(0,Math.min(4,Math.round(m.a)))]}
export function skeletalPoints(m:SkeletalModel){const [x,y,w,h]=skeletalView(m),f=skeletalFrame,s=Math.min(f.w/w,f.h/h),ox=f.x+(f.w-w*s)/2,oy=f.y+(f.h-h*s)/2;return anatomyImageParts(m.b).filter(p=>p.u>=x&&p.u<=x+w&&p.v>=y&&p.v<=y+h).map(p=>({...p,x:ox+(p.u-x)*s,y:oy+(p.v-y)*s}))}

export function skeletalHitRadius(p:{id:string;x:number;y:number},points:readonly {id:string;x:number;y:number}[]){const nearest=Math.min(18,...points.filter(q=>q.id!==p.id).map(q=>Math.hypot(q.x-p.x,q.y-p.y)));return Math.max(.5,Math.min(8,nearest*.45))}
