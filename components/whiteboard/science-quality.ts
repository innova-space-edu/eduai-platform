import { animalPartAt } from "./animal-cell"
// Stable coordinates and scales shared by the renderer and pointer handles.
export function motionScale(v:number,a:number){return Math.max(1,...Array.from({length:101},(_,i)=>Math.abs(v*i/10+a*(i/10)**2/2)))}
export function reactionScale(h:number,o:number){return Math.max(1,h,o,Math.min(h,2*o))}
export function refractionArc(angle:number,radius:number,side:"incident"|"reflected"|"transmitted"){
 const t=angle*Math.PI/180,sgn=side==="incident"?-1:1,down=side==="transmitted"?1:-1
 return {x:280+sgn*radius*Math.sin(t),y:175+down*radius*Math.cos(t)}
}
export const moleculeNames=["Agua · H₂O","Dióxido de carbono · CO₂","Metano · CH₄","Amoníaco · NH₃","Oxígeno · O₂","Nitrógeno · N₂","Etanol · C₂H₅OH","Benceno · C₆H₆"] as const
export type Atom={x:number;y:number;z:number;e:string}
type Bond=[number,number,number]
export type Molecule={atoms:Atom[];bonds:Bond[];geometry:string;formula:string}
const atom=(e:string,x:number,y:number,z=0):Atom=>({e,x,y,z})
const k=1/Math.sqrt(3),angle=104.5*Math.PI/360
export function moleculeModel(index:number):Molecule{
 switch(index){
 case 0:return {atoms:[atom("O",0,0),atom("H",Math.sin(angle),-Math.cos(angle)),atom("H",-Math.sin(angle),-Math.cos(angle))],bonds:[[0,1,1],[0,2,1]],geometry:"Angular · 104,5°",formula:"H₂O"}
 case 1:return {atoms:[atom("C",0,0),atom("O",1.15,0),atom("O",-1.15,0)],bonds:[[0,1,2],[0,2,2]],geometry:"Lineal · 180°",formula:"CO₂"}
 case 2:return {atoms:[atom("C",0,0),...[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(([x,y,z])=>atom("H",x*k,y*k,z*k))],bonds:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],geometry:"Tetraédrica · 109,5°",formula:"CH₄"}
 case 3:return {atoms:[atom("N",0,.25),...Array.from({length:3},(_,i)=>atom("H",.94*Math.cos(i*2*Math.PI/3),-.1,.94*Math.sin(i*2*Math.PI/3)))],bonds:[[0,1,1],[0,2,1],[0,3,1]],geometry:"Piramidal trigonal · ≈107°",formula:"NH₃"}
 case 4:return {atoms:[atom("O",-.6,0),atom("O",.6,0)],bonds:[[0,1,2]],geometry:"Diatómica · lineal",formula:"O₂"}
 case 5:return {atoms:[atom("N",-.55,0),atom("N",.55,0)],bonds:[[0,1,3]],geometry:"Diatómica · lineal",formula:"N₂"}
 case 6:return {atoms:[atom("C",-.85,0),atom("C",.45,.2),atom("O",1.35,-.65),atom("H",-1.3,.75,.5),atom("H",-1.3,-.8,.2),atom("H",-.9,.1,-1),atom("H",.55,.85,.8),atom("H",.55,.65,-.85),atom("H",2.05,-.35)],bonds:[[0,1,1],[1,2,1],[0,3,1],[0,4,1],[0,5,1],[1,6,1],[1,7,1],[2,8,1]],geometry:"Conformación esquemática",formula:"C₂H₆O"}
 case 7:return {atoms:[...Array.from({length:6},(_,i)=>atom("C",Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3))),...Array.from({length:6},(_,i)=>atom("H",1.75*Math.cos(i*Math.PI/3),1.75*Math.sin(i*Math.PI/3)))],bonds:[...Array.from({length:6},(_,i):Bond=>[i,(i+1)%6,i%2?1:2]),...Array.from({length:6},(_,i):Bond=>[i,i+6,1])],geometry:"Anillo plano · resonancia (forma de Kekulé)",formula:"C₆H₆"}
 default:return moleculeModel(0)
 }
}
export function projectMolecule(molecule:Molecule,azimuth:number,elevation:number,spaceFill:boolean){
 const ry=azimuth*Math.PI/180,rx=elevation*Math.PI/180,extent=Math.max(1,...molecule.atoms.map(p=>Math.hypot(p.x,p.y,p.z))),scale=102/extent
 return molecule.atoms.map(p=>{const x=p.x*Math.cos(ry)+p.z*Math.sin(ry),z=-p.x*Math.sin(ry)+p.z*Math.cos(ry),y=p.y*Math.cos(rx)-z*Math.sin(rx),depth=p.y*Math.sin(rx)+z*Math.cos(rx)
 return {x:222+scale*x,y:184-scale*y,z:depth,e:p.e,r:(spaceFill?(p.e==="H"?33:53):(p.e==="H"?16:25))*(1+.10*depth/extent)}
 })
}
export const cellPartLabels=["Núcleo","Membrana plasmática","Mitocondria","Ribosomas / cloroplastos","Citoplasma / vacuola","Retículo endoplasmático","Aparato de Golgi"] as const
export function cellPartName(plant:boolean,index:number){return !plant&&index>6?animalPartAt(index).title:index===3?(plant?"Cloroplastos":"Ribosomas"):index===4?(plant?"Vacuola central":"Citoplasma"):cellPartLabels[index]}
export const mitosisDescriptions=["ADN duplicado antes de la división","Condensación y formación del huso","Cromosomas alineados en el ecuador","Separación de cromátidas hermanas","Dos núcleos y división del citoplasma"] as const
