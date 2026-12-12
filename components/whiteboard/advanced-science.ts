// All quantities are bounded by the existing science-model normalization.
export type AdvancedKind="projectile"|"pendulum"|"spring"|"friction"|"interference"|"standing"|"lens"|"parallel"|"electric-field"|"gravity"|"ph"|"dilution"|"kinetics"|"bonding"|"heart"|"lung"|"dna"|"punnett"|"photosynthesis"|"meiosis"|"neuron"|"magnetism"|"digestion"|"neutralization"|"mass-balance"|"respiration"|"skeleton"
type Key="a"|"b"|"c"|"d"
type Parameter={key:Key;label:string;min:number;max:number;step:number;initial:number}
type Definition={kind:AdvancedKind;subject:"Física"|"Química"|"Biología";label:string;parameters:Parameter[];animation?:{key:Key;from:number;to:number}}
const p=(key:Key,label:string,min:number,max:number,step:number,initial:number):Parameter=>({key,label,min,max,step,initial})
const sweep=(key:Key,from:number,to:number)=>({key,from,to})
export const advancedDefinitions:Definition[]=[
 {kind:"projectile",subject:"Física",label:"Lanzamiento parabólico y caída libre",parameters:[p("a","Velocidad inicial (m/s)",0,30,1,15),p("b","Ángulo (°)",0,90,1,45),p("c","Altura inicial (m)",0,30,1,0),p("d","Fracción del vuelo",0,1,.01,.4)],animation:sweep("d",0,1)},
 {kind:"pendulum",subject:"Física",label:"Péndulo simple",parameters:[p("a","Longitud (m)",.2,3,.1,1),p("b","Amplitud (°)",0,15,1,12),p("c","Tiempo (s)",0,10,.05,0)],animation:sweep("c",0,10)},
 {kind:"spring",subject:"Física",label:"Resorte y energía",parameters:[p("a","Masa (kg)",.5,5,.5,1),p("b","Constante k (N/m)",5,100,5,20),p("c","Amplitud (m)",.05,.5,.05,.3),p("d","Tiempo (s)",0,5,.05,0)],animation:sweep("d",0,5)},
 {kind:"friction",subject:"Física",label:"Fricción cinética",parameters:[p("a","Masa (kg)",1,20,1,5),p("b","Coeficiente cinético μ",0,1,.05,.3),p("c","Velocidad inicial (m/s)",0,15,.5,8),p("d","Tiempo (s)",0,10,.1,2)],animation:sweep("d",0,10)},
 {kind:"interference",subject:"Física",label:"Interferencia y superposición",parameters:[p("a","Amplitud",.2,2,.1,1),p("b","Longitud de onda (m)",1,5,.1,2),p("c","Desfase (°)",0,360,5,90),p("d","Tiempo (s)",0,5,.05,0)],animation:sweep("d",0,5)},
 {kind:"standing",subject:"Física",label:"Onda estacionaria",parameters:[p("a","Armónico",1,6,1,2),p("b","Longitud (m)",1,5,.25,2),p("c","Amplitud",.1,1,.1,.5),p("d","Tiempo (s)",0,5,.05,0)],animation:sweep("d",0,5)},
 {kind:"lens",subject:"Física",label:"Lente delgada convergente / divergente",parameters:[p("a","Distancia focal (cm)",5,25,1,12),p("b","Distancia objeto (cm)",5,60,1,30),p("c","Altura objeto (cm)",1,10,1,5),p("d","Tipo: 0 convergente / 1 divergente",0,1,1,0)]},
 {kind:"parallel",subject:"Física",label:"Circuito en paralelo",parameters:[p("a","Voltaje (V)",0,24,.5,12),p("b","R₁ (Ω)",1,50,1,6),p("c","R₂ (Ω)",1,50,1,12)]},
 {kind:"electric-field",subject:"Física",label:"Campo eléctrico de dos cargas",parameters:[p("a","Carga izquierda (μC)",-5,5,1,2),p("b","Carga derecha (μC)",-5,5,1,-2),p("c","Separación (m)",1,4,.25,2),p("d","Punto de prueba x (m)",-4,4,.25,0)]},
 {kind:"gravity",subject:"Física",label:"Gravitación y órbita circular",parameters:[p("a","Masa central (masas terrestres)",.5,10,.5,1),p("b","Radio orbital (radios terrestres)",1.1,8,.1,2),p("c","Fase (°)",0,360,5,40)],animation:sweep("c",0,360)},
 {kind:"magnetism",subject:"Física",label:"Campo magnético de un conductor",parameters:[p("a","Corriente (A)",-10,10,.5,5),p("b","Distancia (cm)",1,20,1,5)]},
 {kind:"ph",subject:"Química",label:"pH e indicadores (modelo ideal)",parameters:[p("a","pH",0,14,.1,7)],animation:sweep("a",0,14)},
 {kind:"dilution",subject:"Química",label:"Dilución y concentración",parameters:[p("a","Concentración inicial (mol/L)",.1,2,.1,1),p("b","Volumen inicial (mL)",10,100,5,50),p("c","Agua añadida (mL)",0,200,5,50)],animation:sweep("c",0,200)},
 {kind:"kinetics",subject:"Química",label:"Cinética de primer orden",parameters:[p("a","Concentración inicial (mol/L)",.1,2,.1,1),p("b","Constante k (s⁻¹)",.05,1,.05,.2),p("c","Tiempo (s)",0,20,.2,0)],animation:sweep("c",0,20)},
 {kind:"bonding",subject:"Química",label:"Enlaces iónico, covalente y metálico",parameters:[p("a","Tipo: 0 iónico / 1 covalente / 2 metálico",0,2,1,0),p("b","Etapa visual",0,1,.05,0)],animation:sweep("b",0,1)},
 {kind:"heart",subject:"Biología",label:"Corazón y circulación sanguínea",parameters:[p("a","Frecuencia (latidos/min)",40,160,5,75),p("b","Volumen sistólico (mL)",40,100,5,70),p("c","Fase del ciclo",0,1,.025,0)],animation:sweep("c",0,1)},
 {kind:"lung",subject:"Biología",label:"Pulmones y ventilación",parameters:[p("a","Volumen corriente (mL)",200,800,50,500),p("b","Frecuencia respiratoria (min⁻¹)",8,30,1,12),p("c","Fase respiratoria",0,1,.025,0)],animation:sweep("c",0,1)},
 {kind:"dna",subject:"Biología",label:"ADN y ARN · hebras y nucleótidos",parameters:[p("a","Bases por hebra",4,16,1,10),p("b","Giro (°)",0,360,5,0),p("c","Separación de hebras",0,1,.05,0),p("d","Tipo de hebra",0,2,1,0)],animation:sweep("b",0,360)},
 {kind:"punnett",subject:"Biología",label:"Herencia mendeliana: cuadro de Punnett",parameters:[p("a","Progenitor 1: 0 AA / 1 Aa / 2 aa",0,2,1,1),p("b","Progenitor 2: 0 AA / 1 Aa / 2 aa",0,2,1,1)]},
 {kind:"photosynthesis",subject:"Biología",label:"Fotosíntesis: factores limitantes",parameters:[p("a","Luz relativa",0,100,5,70),p("b","CO₂ relativo",0,100,5,60),p("c","Agua relativa",0,100,5,80),p("d","Avance visual",0,1,.025,0)],animation:sweep("d",0,1)},
 {kind:"meiosis",subject:"Biología",label:"Meiosis y reducción cromosómica",parameters:[p("a","Etapa: 0 inicial / 1 meiosis I / 2 meiosis II",0,2,1,0),p("b","Transición a la etapa siguiente",0,1,.01,0),p("c","Ampliación celular",0,1,1,0)],animation:sweep("a",0,2)},
 {kind:"neuron",subject:"Biología",label:"Neurona: propagación del impulso",parameters:[p("a","Progreso del impulso",0,1,.025,0),p("b","Mielina: 0 no / 1 sí",0,1,1,1),p("c","Tipo de neurona",0,2,1,0),p("d","Vista de señal",0,1,1,0)],animation:sweep("a",0,1)},
 {kind:"digestion",subject:"Biología",label:"Sistema digestivo: recorrido del alimento",parameters:[p("a","Etapa (0–4)",0,4,1,0),p("b","Avance dentro de la etapa",0,1,.025,0)],animation:sweep("a",0,4)},
 {kind:"neutralization",subject:"Química",label:"Laboratorio virtual: neutralización",parameters:[p("a","Ácido fuerte (mol/L)",.01,.1,.01,.1),p("b","Volumen ácido (mL)",10,50,5,25),p("c","Base fuerte (mol/L)",.01,.1,.01,.1),p("d","Volumen base añadido (mL)",0,100,.01,0)],animation:sweep("d",0,100)},
 {kind:"mass-balance",subject:"Química",label:"Balance y conservación de masa",parameters:[p("a","Mol de carbono inicial",1,8,1,3),p("b","Mol de oxígeno inicial",1,8,1,4),p("c","Avance relativo",0,1,.05,0)],animation:sweep("c",0,1)},
 {kind:"respiration",subject:"Biología",label:"Respiración celular: balance global",parameters:[p("a","Glucosa disponible (mol)",0,5,.5,1),p("b","Oxígeno disponible (mol)",0,30,1,6),p("c","Avance relativo",0,1,.05,0)],animation:sweep("c",0,1)},
 {kind:"skeleton",subject:"Biología",label:"Anatomía humana: esqueleto y sistemas",parameters:[p("a","Región anatómica",0,4,1,0),p("b","Capas visibles",1,32,1,1),p("c","Vista regional",0,1,1,0),p("d","Transparencia de capas",0,1,.1,0)]}
]
export const advancedKinds=new Set<string>(advancedDefinitions.map(d=>d.kind))
export const G=9.81
export function projectile(v:number,angle:number,height:number,fraction:number){const t=angle*Math.PI/180,vx=v*Math.cos(t),vy=v*Math.sin(t),duration=(vy+Math.sqrt(vy*vy+2*G*height))/G,time=duration*fraction;return {duration,time,x:vx*time,y:Math.max(0,height+vy*time-G*time*time/2),range:vx*duration,peak:height+vy*vy/(2*G)}}
export function pendulum(l:number,amplitude:number,t:number){const omega=Math.sqrt(G/l);return {period:2*Math.PI/omega,angle:amplitude*Math.cos(omega*t)*Math.PI/180}}
export function spring(m:number,k:number,A:number,t:number){const omega=Math.sqrt(k/m),x=A*Math.cos(omega*t),v=-A*omega*Math.sin(omega*t);return {x,v,potential:k*x*x/2,kinetic:m*v*v/2,period:2*Math.PI/omega}}
export function friction(m:number,mu:number,v:number,t:number){const a=mu*G,dt=a>0?Math.min(t,v/a):t;return {force:m*a,x:v*dt-a*dt*dt/2,v:Math.max(0,v-a*dt)}}
export function lens(f:number,object:number,height:number){if(Math.abs(object-f)<1e-9)return null;const image=f*object/(object-f);return {image,height:-image/object*height,magnification:-image/object}}
export function parallel(v:number,r1:number,r2:number){return {r:r1*r2/(r1+r2),i1:v/r1,i2:v/r2,total:v/r1+v/r2}}
export function field(q1:number,q2:number,d:number,x:number,y=0){let ex=0,ey=0;for(const [q,cx] of [[q1,-d/2],[q2,d/2]]){if(!q)continue;const dx=x-cx,r=Math.hypot(dx,y);if(r<.05)return null;ex+=8987.5517923*q*dx/r**3;ey+=8987.5517923*q*y/r**3}return {ex,ey}}
export function orbit(m:number,r:number){const R=r*6371000,GM=m*3.986004418e14;return {speed:Math.sqrt(GM/R),period:2*Math.PI*Math.sqrt(R**3/GM)}}
export function magnetic(i:number,cm:number){return 2e-7*i/(cm/100)}
export function dilution(c:number,v:number,water:number){return {moles:c*v/1000,concentration:c*v/(v+water),volume:v+water}}
export function kinetics(c:number,k:number,t:number){return c*Math.exp(-k*t)}
export function punnett(a:number,b:number){const genes=["AA","Aa","aa"];const cells=[...genes[a]].flatMap(x=>[...genes[b]].map(y=>[x,y].sort().join("")));return {cells,dominant:cells.filter(x=>x!=="aa").length/4}}
export const labResources=[
 {subject:"Física",label:"NASA — imágenes y vídeos",url:"https://images.nasa.gov/",description:"Fotografías y observaciones espaciales."},
 {subject:"Química",label:"PubChem — estructuras 3D",url:"https://pubchem.ncbi.nlm.nih.gov/docs/3d-structure-viewer",description:"Conformaciones moleculares y datos químicos."},
 {subject:"Biología",label:"OpenStax Biology 2e",url:"https://openstax.org/books/biology-2e/pages/1-introduction",description:"Ilustraciones y textos de referencia; revisar licencia de cada recurso."}
] as const
export const labNotesFields=["question","hypothesis","variables","procedure","observations","conclusion"] as const
export type LabNotes=Partial<Record<typeof labNotesFields[number],string>>
export function normalizeLabNotes(value:unknown):LabNotes|undefined{
 if(!value||typeof value!=="object")return undefined
 const result:LabNotes={}
 for(const key of labNotesFields){const v=(value as Record<string,unknown>)[key];if(typeof v==="string"&&v.trim())result[key]=v.slice(0,1200)}
 return Object.keys(result).length?result:undefined
}

export function neutralization(acid:number,va:number,base:number,vb:number){
 const excess=vb===acid*va/base?0:(acid*va-base*vb)/(va+vb)
 const hydrogen=(excess>=0?excess+Math.hypot(excess,2e-7):4e-14/(Math.hypot(excess,2e-7)-excess))/2
 return {ph:-Math.log10(hydrogen),equivalence:acid*va/base}
}
export function massBalance(carbon:number,oxygen:number,progress:number){const x=Math.min(carbon,oxygen)*progress;return {carbon:carbon-x,oxygen:oxygen-x,co2:x,initial:12*carbon+32*oxygen,final:12*(carbon-x)+32*(oxygen-x)+44*x}}
export function respiration(glucose:number,oxygen:number,progress:number){const x=Math.min(glucose,oxygen/6)*progress;return {glucose:glucose-x,oxygen:oxygen-6*x,co2:6*x,water:6*x}}
export function experimentGuide(def:{kind?:string;label:string;parameters:Parameter[]}){
 if(def.kind==="lab-heat")return {question:"¿Cómo influye la masa del agua caliente en la temperatura de equilibrio?",variables:"Independiente: masa de agua caliente. Dependiente: temperatura final. Controladas: masa fría, temperaturas iniciales y ausencia de pérdidas.",procedure:"1. Fija las temperaturas iniciales y la masa fría.\n2. Registra la temperatura final con tres masas calientes distintas.\n3. Grafica temperatura final frente a masa caliente.\n4. Compara el calor cedido y absorbido."}
 if(def.kind==="lab-bench")return {question:"¿Qué mezclas permite separar un filtro?",variables:"Cambia el material añadido al agua y compara el aspecto del filtrado.",procedure:"1. Elige la receta Arena y observa el depósito.\n2. Pulsa Filtrar y observa el residuo.\n3. Elige Sal y agita. Explica por qué el filtro no retiene los iones disueltos."}
 if(def.kind==="lab-mix")return {question:"¿Cómo cambia la concentración al añadir agua a una solución patrón?",variables:"Independiente: volumen de agua añadido. Dependiente: concentración en mol/L. Controladas: cantidad inicial de soluto y temperatura ideal.",procedure:"1. Añade 20 mL de solución patrón.\n2. Registra la concentración.\n3. Añade agua en tres dosis de 20 mL y registra cada resultado.\n4. Comprueba C₁V₁ = C₂V₂ y explica la conservación del soluto."}
 if(def.kind==="lab-density")return {question:"¿Cómo se distingue un material a partir de su masa y volumen?",variables:"Independiente: material. Dependientes: masa y densidad calculada. Controladas: volumen de muestra y condiciones de medición.",procedure:"1. Selecciona una muestra y mantén su volumen.\n2. Arrástrala sobre la balanza y registra la masa.\n3. Anota el nivel inicial de agua y arrastra la muestra a la probeta. Registra el nivel final.\n4. Calcula la densidad como masa dividida por volumen desplazado y compara los materiales."}
 if(def.kind==="lab-transfer")return {question:"¿Se conserva el volumen total al transferir agua entre los vasos?",variables:"Independiente: número de transferencias. Dependiente: volumen en cada vaso y en la pipeta. Controladas: capacidad y volumen total inicial.",procedure:"1. Restablece la mesa a 100 mL.\n2. Sitúa la pipeta sobre el vaso fuente y aspira 5 mL.\n3. Arrastra la pipeta al receptor y dispensa.\n4. Repite tres veces. Registra los tres volúmenes después de cada operación y verifica la suma."}
 const variable=def.parameters[0]?.label||"parámetro"
 return {question:"¿Cómo cambia el resultado de "+def.label.toLowerCase()+" al variar "+variable.toLowerCase()+"?",variables:"Independiente: "+variable+". Dependiente: resultado indicado en el modelo. Controladas: los demás parámetros.",procedure:"1. Registra el valor inicial y el resultado.\n2. Cambia solo "+variable.toLowerCase()+" en tres valores diferentes.\n3. Registra los resultados y compara la tendencia.\n4. Restablece los parámetros y contrasta con tu hipótesis."}
}
