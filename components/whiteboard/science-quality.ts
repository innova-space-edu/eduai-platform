import { animalPartAt } from "./animal-cell"
// Stable coordinates and scales shared by the renderer and pointer handles.
export function motionScale(v:number,a:number){return Math.max(1,...Array.from({length:101},(_,i)=>Math.abs(v*i/10+a*(i/10)**2/2)))}
export function reactionScale(h:number,o:number){return Math.max(1,h,o,Math.min(h,2*o))}
export function refractionArc(angle:number,radius:number,side:"incident"|"reflected"|"transmitted"){
 const t=angle*Math.PI/180,sgn=side==="incident"?-1:1,down=side==="transmitted"?1:-1
 return {x:280+sgn*radius*Math.sin(t),y:175+down*radius*Math.cos(t)}
}
export const moleculeNames=["Agua · H₂O","Dióxido de carbono · CO₂","Metano · CH₄","Amoníaco · NH₃","Oxígeno · O₂","Nitrógeno · N₂","Etanol · C₂H₅OH","Benceno · C₆H₆","Hidrógeno · H₂","Cloro · Cl₂","Cloruro de hidrógeno · HCl","Eteno · C₂H₄","Etino · C₂H₂","Metanal · CH₂O","Peróxido · H₂O₂","Metanol · CH₃OH","Etano · C₂H₆","Ácido acético · CH₃COOH","Acetona · C₃H₆O","Glicina · C₂H₅NO₂"] as const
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
 case 8:case 9:case 10:return {atoms:[atom(index===9?"Cl":"H",-.65,0),atom(index===8?"H":"Cl",.65,0)],bonds:[[0,1,1]],geometry:"Lineal",formula:["H₂","Cl₂","HCl"][index-8]}
 case 11:return {atoms:[atom("C",-.65,0),atom("C",.65,0),...[-1,1].flatMap(x=>[-1,1].map(y=>atom("H",1.15*x,.87*y)))],bonds:[[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]],geometry:"Trigonal plana",formula:"C₂H₄"}
 case 12:return {atoms:[atom("H",-1.6,0),atom("C",-.6,0),atom("C",.6,0),atom("H",1.6,0)],bonds:[[0,1,1],[1,2,3],[2,3,1]],geometry:"Lineal",formula:"C₂H₂"}
 case 13:return {atoms:[atom("C",0,0),atom("O",1.2,0),atom("H",-.5,.87),atom("H",-.5,-.87)],bonds:[[0,1,2],[0,2,1],[0,3,1]],geometry:"Trigonal plana",formula:"CH₂O"}
 case 14:return {atoms:[atom("H",-.9,.95),atom("O",-.7,0),atom("O",.7,0),atom("H",.9,-.35,.88)],bonds:[[0,1,1],[1,2,1],[2,3,1]],geometry:"No coplanar",formula:"H₂O₂"}
 case 15:case 16:case 17:case 18:case 19:{
 const atoms=[atom("C",-.75,0),atom(index===15?"O":"C",.75,0)],bonds:Bond[]=[[0,1,1]]
 const add=(i:number,e:string,x:number,y:number,z=0,n=1)=>{bonds.push([i,atoms.length,n]);atoms.push(atom(e,x,y,z))}
 const methyl=(i:number,sign:number)=>{for(let j=0;j<3;j++){const t=Math.PI*2*j/3;add(i,"H",atoms[i].x+sign*.36,atoms[i].y+sign*.99*Math.cos(t),sign*.99*Math.sin(t))}}
 if(index===19){add(0,"N",-1.3,1.31);add(2,"H",-2.28,1.24);add(2,"H",-1,1.8,.81);add(0,"H",-1.1,-.53,.88);add(0,"H",-1.1,-.53,-.88)}
 else methyl(0,-1)
 if(index===15)add(1,"H",1.08,.91)
 else if(index===16)methyl(1,1)
 else {add(1,"O",1.36,1.06,0,2)
 if(index===18){add(1,"C",1.5,-1.3);const i=atoms.length-1;add(i,"H",2.57,-1.12);add(i,"H",1.23,-1.88,.89);add(i,"H",1.23,-1.88,-.89)}
 else{add(1,"O",1.42,-1.16);add(atoms.length-1,"H",2.36,-1.02)}}
 return {atoms,bonds,geometry:index<17?"Carbono tetraédrico":"Grupo carbonilo",formula:moleculeNames[index].split(" · ")[1]}
 }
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
