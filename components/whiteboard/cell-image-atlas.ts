import { animalParts } from "./animal-cell"
export type CellImageModel={type:string;a:number;b:number;c:number;bioStyle?:string}
type Anchor=readonly [number,number]
type Fact={id:string;title:string;color:string;description:string;detail:string;facts:readonly string[]}
export type ImageCellPart=Fact&{u:number;v:number;x:number;y:number;printed:boolean;hit:readonly [number,number];zoom:number;extra?:readonly Anchor[]}
export const cellImageFrame={x:42,y:38,size:288} as const
export const imageCell=(m:{type:string;bioStyle?:string})=>m.type==="cell"&&m.bioStyle!=="schematic"
const coords=(f:Fact,u:number,v:number,printed=false,hit:readonly [number,number]=[13,10],zoom=320,extra?:readonly Anchor[]):ImageCellPart=>({...f,u,v,x:cellImageFrame.x+cellImageFrame.size*u/1000,y:cellImageFrame.y+cellImageFrame.size*v/1000,printed,hit,zoom,extra})
const a=animalParts
export const animalImageParts=[
 coords(a[0],314,281,false,[24,19],420),
 coords(a[1],30,478,false,[7,24],220),
 coords(a[2],212,177,true,[20,12],290,[[811,225],[190,696],[746,727]]),
 coords(a[3],817,315,false,[8,8],240),
 coords(a[4],884,540,false,[12,11],280),
 coords(a[5],444,537,true,[23,11],420),
 coords(a[6],719,563,true,[25,21],390),
 coords(a[7],393,369,true,[15,15],240),
 coords(a[8],245,577,true,[22,20],330),
 coords(a[9],903,416,true,[12,12],220),
 coords(a[10],582,765,true,[13,13],250,[[100,425]]),
 coords(a[11],434,731,true,[21,21],320)
] as const
const chloroplast={id:"chloroplast",title:"Cloroplasto",color:"#367d32",description:"Realiza la fotosíntesis y convierte energía luminosa en energía química.",detail:"Los tilacoides apilados en grana albergan los complejos fotosintéticos; en el estroma ocurre el ciclo de Calvin.",facts:["Doble membrana y estroma","Grana y tilacoides con clorofila","Reacciones luminosas y fijación de carbono"]}
const vacuole={id:"vacuole",title:"Vacuola central",color:"#38b5de",description:"Almacena agua y solutos y contribuye a la turgencia de la célula vegetal.",detail:"Su membrana, el tonoplasto, regula el transporte; las vacuolas líticas también participan en degradación y reciclaje.",facts:["Tonoplasto: membrana vacuolar","Agua, iones y metabolitos","Turgencia, almacenamiento y reciclaje"]}
const wall={id:"wall",title:"Pared celular",color:"#5cae24",description:"Aporta soporte, protección y resistencia frente a la presión osmótica.",detail:"La pared primaria contiene microfibrillas de celulosa, hemicelulosas y pectinas; no reemplaza la membrana plasmática.",facts:["Microfibrillas de celulosa","Matriz de polisacáridos","Soporte estructural y crecimiento"]}
const plasmodesmata={id:"plasmodesmata",title:"Plasmodesmos",color:"#547d37",description:"Canales que conectan el citoplasma de células vegetales vecinas.",detail:"Atraviesan la pared celular y permiten el transporte regulado de sustancias y señales entre células.",facts:["Canales a través de la pared","Continuidad de la membrana plasmática","Comunicación intercelular"]}
export const plantImageParts=[
 coords({...a[0],color:"#b38b50"},620,520,false,[16,14],350),
 coords({...a[1],color:"#d9bd4d"},225,726,false,[12,7],220),
 coords({...a[2],color:"#7774d8"},381,640,true,[19,10],260),
 coords(chloroplast,276,548,true,[26,20],350),
 coords(vacuole,807,420,true,[26,37],440),
 coords({...a[5],color:"#9e35bc"},685,455,false,[17,21],400),
 coords({...a[6],color:"#70586e"},599,664,true,[23,16],350),
 coords({...a[7],color:"#b53e58"},529,552,true,[13,13],240),
 coords({...a[8],color:"#c02a90"},634,283,true,[22,17],370),
 coords(a[3],739,615,false,[8,8],210),
 coords({...a[4],color:"#c4b9bb"},419,369,false,[10,10],270),
 coords({...a[9],color:"#e1d5ca"},363,455,false,[13,12],250),
 coords(wall,103,652,false,[18,24],320),
 coords(plasmodesmata,164,401,false,[9,11],230)
] as const
// Plant indices 0–6 and animal indices 0–11 retain their historical meanings.
export const cellPartsFor=(m:{a:number})=>m.a===1?plantImageParts:animalImageParts
export const imageCellMax=(m:{a:number;bioStyle?:string})=>m.bioStyle==="schematic"?6:cellPartsFor(m).length-1
export const cellImagePartAt=(m:{a:number;b:number})=>cellPartsFor(m)[Math.max(0,Math.min(cellPartsFor(m).length-1,Math.round(m.b)||0))]
export const cellImagePartIndex=(m:{a:number},id:string)=>cellPartsFor(m).findIndex(p=>p.id===id)
export const cellImageRowStep=(m:{a:number})=>Math.min(22,274/cellPartsFor(m).length)
export const cellImageRow=(m:{a:number},index:number)=>51+cellImageRowStep(m)*index
export function cellDetailView(p:ImageCellPart){const size=p.zoom;return [Math.max(0,Math.min(1000-size,p.u-size/2)),Math.max(0,Math.min(1000-size,p.v-size/2)),size,size].join(" ")}
