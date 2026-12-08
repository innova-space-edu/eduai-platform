export const anatomyLayers=[
 {key:"skeletal",name:"Óseo",color:"#b39b76",bit:1},
 {key:"muscular",name:"Muscular",color:"#a95752",bit:2},
 {key:"nervous",name:"Nervioso",color:"#c59a3e",bit:4},
 {key:"digestive",name:"Digestivo",color:"#ad7658",bit:8},
 {key:"respiratory",name:"Respiratorio",color:"#b67f9c",bit:16}
] as const
export const anatomyRegions=["Cabeza y cuello","Columna y tronco","Tórax","Extremidades superiores","Pelvis y extremidades inferiores"]
export const anatomyMask=(value:number)=>Math.max(1,Math.min(32,Math.round(Number.isFinite(value)?value:1)))
export function toggleAnatomyLayer(value:number,bit:number){
 const mask=anatomyMask(value)
 if(!anatomyLayers.some(l=>l.bit===bit))return mask
 return mask===32?bit:(mask^bit)||mask
}
export const anatomyFacts=[
 [["Cráneo y mandíbula","Protegen el encéfalo; la mandíbula permite masticar."],["Vértebras y discos","Sostienen el tronco y protegen la médula espinal."],["Costillas y esternón","Protegen corazón y pulmones; se movilizan al respirar."],["Húmero, radio y cúbito","Articulaciones del hombro, codo y muñeca; soporte de la mano."],["Pelvis, fémur, tibia y peroné","Transfieren cargas y permiten la locomoción."]],
 [["Masetero y músculos cervicales","Masticación, postura y movimiento de la cabeza."],["Recto abdominal y oblicuos","Flexión y estabilización del tronco."],["Pectorales e intercostales","Movimiento del brazo y contribución a la ventilación."],["Deltoides, bíceps y flexores","Elevación del brazo, flexión del codo y movimiento de la mano."],["Cuádriceps, aductores y tibial anterior","Extensión de rodilla, estabilidad y movimiento del pie."]],
 [["Encéfalo y nervios craneales","Integran información sensorial y control motor."],["Médula espinal y raíces","Comunican encéfalo y periferia; integran reflejos."],["Nervios intercostales","Inervan la pared torácica."],["Plexo braquial y nervios periféricos","Conducción sensitiva y motora del miembro superior."],["Plexos lumbar y sacro","Inervación de pelvis y extremidades inferiores."]],
 [["Boca y faringe","Ingestión, masticación y deglución."],["Estómago e intestinos","Digestión y absorción de nutrientes."],["Esófago","Conduce el bolo alimenticio hacia el estómago."],["Sin órganos digestivos","Los nutrientes llegan al miembro superior mediante la circulación."],["Colon distal y recto","Absorción de agua y eliminación de residuos; no hay órganos digestivos en las piernas."]],
 [["Cavidad nasal y laringe","Acondicionamiento del aire y conducción a la tráquea."],["Diafragma","Su contracción aumenta el volumen torácico."],["Pulmones y bronquios","Ventilación e intercambio gaseoso alveolar."],["Sin órganos respiratorios","El oxígeno llega a los tejidos por la circulación."],["Sin órganos respiratorios","El oxígeno llega a los tejidos por la circulación."]]
] as const
export const anatomyViewBoxes=["-51 -5 102 110","-85 80 170 235","-86 90 172 151","-140 88 280 279","-85 245 170 395"]
