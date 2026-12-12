// Persisted progress remains 0..4 (mitosis) and 0..2 (meiosis).
export type DivisionModel={type:string;a:number;b:number;c:number;bioStyle?:string;divisionFocus?:string}
export const clamp=(x:number)=>Math.max(0,Math.min(1,x))
export const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t)}
export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t
type Phase={name:string;short:string;start:number;end:number;sample:number;description:string;detail:string;count:string}
const phase=(name:string,short:string,start:number,end:number,sample:number,description:string,detail:string,count:string):Phase=>({name,short,start,end,sample,description,detail,count})
export const mitosisPhases=[
 phase("Interfase","Interfase",0,.7,.25,"La célula crece y replica el ADN durante la fase S.","La cromatina permanece dentro del núcleo. La interfase precede a la mitosis.","2n = 4 · ADN 2C → 4C"),
 phase("Profase y prometafase","Profase",.7,1.85,1.36,"La cromatina se condensa y se organiza el huso.","La envoltura nuclear se desarma y los microtúbulos capturan los cinetocoros.","2n = 4 · ADN 4C"),
 phase("Metafase","Metafase",1.85,2.25,2,"Los cromosomas duplicados se alinean en el ecuador.","Las cromátidas hermanas permanecen unidas en el centrómero.","2n = 4 · ADN 4C"),
 phase("Anafase","Anafase",2.25,3.05,2.7,"Las cromátidas hermanas se separan hacia polos opuestos.","Cada polo recibe cuatro cromosomas de una cromátida.","4 cromosomas por polo"),
 phase("Telofase","Telofase",3.05,3.55,3.3,"Se reconstituyen las envolturas nucleares.","Los cromosomas se descondensan y el huso desaparece.","2 núcleos · 2n = 4 cada uno"),
 phase("Citocinesis","Citocinesis",3.55,4,3.8,"El surco de división se profundiza hasta separar el citoplasma.","El anillo contráctil divide la célula animal.","2 células hijas · 2n = 4"),
 phase("Mitosis completada","Resultado",4,4,4,"Se obtienen dos células hijas diploides.","Conservan el número de cromosomas de la célula original.","2 células · 2n = 4 · ADN 2C")
] as const
export const meiosisPhases=[
 phase("Interfase premeiótica","Interfase",0,.16,.05,"Se replica el ADN antes de comenzar la meiosis.","La replicación ocurre una sola vez antes de las dos divisiones.","2n = 4 · ADN 2C → 4C"),
 phase("Profase I","Profase I",.16,.42,.335,"Los homólogos se aparean e intercambian segmentos.","Observa cómo dos cromátidas no hermanas intercambian sus extremos.","2n = 4 · ADN 4C"),
 phase("Metafase I","Meta I",.42,.60,.50,"Los pares de homólogos se orientan en el ecuador.","La orientación de cada par puede variar. Se muestra una posibilidad.","2n = 4 · ADN 4C"),
 phase("Anafase I","Ana I",.60,.79,.69,"Los cromosomas homólogos migran a polos opuestos.","Las cromátidas hermanas permanecen unidas.","2 cromosomas duplicados por polo"),
 phase("Telofase I y citocinesis","Telo I",.79,1,.936,"Se forman dos células con un juego cromosómico.","Cada cromosoma conserva sus dos cromátidas.","2 células · n = 2 · ADN 2C"),
 phase("Profase II","Profase II",1,1.24,1.12,"En las dos células se organizan nuevos husos.","No se replica el ADN entre meiosis I y II.","2 células · n = 2 · ADN 2C"),
 phase("Metafase II","Meta II",1.24,1.44,1.34,"Los cromosomas se alinean individualmente.","Cada cromátida hermana se orienta hacia un polo opuesto.","2 células · n = 2 · ADN 2C"),
 phase("Anafase II","Ana II",1.44,1.70,1.58,"Las cromátidas hermanas se separan en ambas células.","Cada futuro núcleo recibe dos cromosomas no duplicados.","2 cromosomas por polo"),
 phase("Telofase II y citocinesis","Telo II",1.70,2,1.916,"Se forman cuatro núcleos y se divide el citoplasma.","Los productos son haploides; la recombinación favorece la diversidad.","4 células · n = 2"),
 phase("Meiosis completada","Resultado",2,2,2,"Se obtienen cuatro productos celulares haploides.","Este modelo representa una división simétrica, no todas las formas de gametogénesis.","4 células · n = 2 · ADN 1C")
] as const
export const isDivision=(m:{type:string;bioStyle?:string})=>(m.type==="mitosis"||m.type==="meiosis")&&m.bioStyle!=="schematic"
export const divisionPhases=(type:string):readonly Phase[]=>type==="meiosis"?meiosisPhases:mitosisPhases
export function divisionProgress(m:Pick<DivisionModel,"type"|"a"|"b">){return Math.max(0,Math.min(m.type==="meiosis"?2:4,m.a+clamp(m.b)))}
export function divisionFrame(type:string,progress:number){
 const mei=type==="meiosis",p=Math.max(0,Math.min(mei?2:4,progress)),phases=divisionPhases(type),stage=phases.reduce((i,s,j)=>p>=s.start?j:i,0),phase=phases[stage],t=phase.end===phase.start?1:clamp((p-phase.start)/(phase.end-phase.start))
 const second=mei&&p>=1,replication=smooth(p/(mei?.16:.7)),condensation=smooth((p-(mei?.16:.7))/(mei?.11:.45))
 const align=second?smooth((p-1.10)/.14):mei?smooth((p-.21)/.09):smooth((p-1.10)/.75)
 const separation=second?smooth((p-1.44)/.26):mei?smooth((p-.60)/.19):smooth((p-2.25)/.8)
 const split=second?smooth((p-1.76)/.24):mei?smooth((p-.86)/.14):smooth((p-3.55)/.45)
 const nuclear=second?1-smooth((p-1)/.18):1-smooth((p-(mei?.35:1.1))/(mei?.07:.75))
 const reform=second?smooth((p-1.70)/.14):mei?smooth((p-.79)/.12):smooth((p-3.05)/.5)
 return {p,stage,phase,t,second,replication,condensation,alignment:align,separation,split,nuclear,reform,recombined:mei?smooth((p-.30)/.06):0,spindle:(1-nuclear)*(1-reform)}
}
export const divisionFrameBox={x:12,y:43,w:336,h:239}
export function divisionCamera(m:DivisionModel){const f=divisionFrame(m.type,divisionProgress(m));if(m.type==="mitosis"&&m.c===1){
 const pan=smooth((f.p-2.25)/1.15)
 return [lerp(40,2,pan),lerp(26,13,pan),lerp(256,172,pan),lerp(186,212,pan)] as const
 }
 const t=smooth((f.p-.60)/.40)
 return m.c!==1?[0,0,336,239] as const:[lerp(53,4,t),lerp(35,8,t),lerp(230,168,t),lerp(164,224,t)] as const}

// Local cell coordinates shared by the artwork and the touch targets.
type Frame=ReturnType<typeof divisionFrame>
export function mitoticPosition(f:Frame,i:number,side:number){
 const row=i-1.5, gather=smooth((f.p-2.32)/.75)
 const x=lerp(i%2?23:-23,0,f.alignment)
 const y=lerp(row*16,row*37,f.alignment)
 return {x:lerp(x,side*(80+(i%2?12:-12)*gather),f.separation),
 y:lerp(y,row*16,gather)}
}
export function mitoticEnvelope(f:Frame){
 const t=f.split, blend=smooth((t-.62)/.38)
 return {x:168-lerp((132+18*t)*(.7071-.17*t),80,blend),
 y:119-lerp(95*(1-.10*t)*(.7071+.293*t),84,blend),blend}
}
export const unwind=(f:Frame)=>smooth((f.p-3.18)/.46)
// Local coordinates. Meiosis II rotates the cell axes by 90 degrees.
export function meioticPosition(f:Frame,i:number,side:number){
 if(!f.second){
   const pair=i<2?-1:1, k=i%2?1:-1
   const radius=lerp(24,14,f.alignment)
   const gather=smooth((f.p-.745)/.145)
   return {x:k*lerp(radius,80,f.separation)+pair*14*gather,
    y:pair*lerp(lerp(19,27,f.alignment),0,gather)}
 }
 const row=i===0?1:-1
 return {x:side*56*f.separation-row*6*f.reform,
  y:row*lerp(lerp(14,21,smooth((f.p-1)/.14)),13,f.reform)}
}
export function divisionPoints(m:DivisionModel){
 const f=divisionFrame(m.type,divisionProgress(m)),[vx,vy,vw,vh]=divisionCamera(m),box=divisionFrameBox,s=Math.min(box.w/vw,box.h/vh)
 const to=(id:string,title:string,description:string,detail:string,x:number,y:number)=>({id,title,description,detail,x:box.x+(box.w-vw*s)/2+(x-vx)*s,y:box.y+(box.h-vh*s)/2+(y-vy)*s})
 if(m.type==="mitosis"){
 const edge=mitoticEnvelope(f),q=mitoticPosition(f,1,-1)
 const points=[to("division-membrane","Membrana plasmática","Delimita el citoplasma de la célula animal.","Durante la citocinesis se estrecha entre los dos núcleos.",edge.x,edge.y)]
 const daughter=f.reform>.3
 if(f.nuclear>.3||daughter)points.push(to("division-nucleus","Envoltura nuclear",daughter?"Se forma una envoltura alrededor de cada grupo de cromosomas.":"Rodea el ADN y lo separa del citoplasma.","Se desarma en prometafase y se reconstruye en telofase.",daughter?88:168,119-(daughter?47:55.1)))
 const diffuse=f.condensation<.5||unwind(f)>.5
 points.push(to("division-chromosomes",diffuse?"Cromatina":f.separation>0?"Cromosomas hijos":"Cromosomas duplicados",f.phase.description,f.phase.detail,168+q.x,119+q.y))
 if(f.spindle>.18)points.push(to("division-spindle","Huso mitótico","Sus fibras conectan los polos con los cromosomas.","Los microtúbulos se acortan al separar las cromátidas.",49,119))
 if(f.split>.01&&edge.blend<.55)points.push(to("division-cytokinesis","Surco de división","La membrana se hunde por acción del anillo contráctil.","El surco se cierra y separa las dos células hijas.",168,119-95*(1-.98*f.split)))
 return points.filter(p=>p.x>box.x+8&&p.x<box.x+box.w-8&&p.y>=73&&p.y<box.y+box.h-8)
 }
 const t=f.split,blend=smooth((t-.89)/.11),second=f.second
 const spot=meioticPosition(f,0,-1)
 const x=second?88-spot.y:168+spot.x,y=119+(second?spot.x:spot.y)
 const points=[to("division-chromosomes",f.condensation<.5?"Cromatina":second?(f.separation>0?"Cromosomas hijos":"Cromátidas hermanas"):"Cromosomas homólogos",f.phase.description,f.phase.detail,x,y)]

 // The left boundary follows the outermost point of the upper lobe.
 const mx=second?88-lerp(70*(1-.1*t)*(.7071+.293*t),60,blend):168-lerp((132+18*t)*(.7071-.17*t),80,blend)
 const my=second?119-lerp((84+17*t)*(.7071-.17*t),56,blend):119-lerp(95*(1-.10*t)*(.7071+.293*t),84,blend)
 points.push(to("division-membrane","Membrana plasmática","Delimita el citoplasma de la célula.","El surco estrecha la membrana al final de cada división.",mx,my))
 if(f.nuclear>.3||f.reform>.3){
  const daughter=f.reform>.3
  points.push(to("division-nucleus","Envoltura nuclear","Rodea el material genético dentro del núcleo.","Se reorganiza al finalizar cada división en este modelo.",second?88+(daughter?37:42):daughter?88:168,second?(daughter?63:119):119-(daughter?47:55.1)))
 }
 if(f.spindle>.2)points.push(to("division-spindle","Huso de división","Sus fibras conectan los polos con los cromosomas.",second?"Separa las cromátidas hermanas.":"Separa los homólogos sin dividir las cromátidas hermanas.",second?88:49,second?190:119))
 if(t>.03&&blend<.45)points.push(to("division-cytokinesis","Surco de división","La membrana se estrecha y divide el citoplasma.","No se vuelve a copiar el ADN entre meiosis I y II.",second?88+70*(1-.98*t):168,second?119:119-95*(1-.98*t)))
 if(!second&&f.p>=.30&&f.p<.40)points.push(to("division-crossing","Entrecruzamiento","Dos cromátidas no hermanas intercambian segmentos.","Los extremos de distinto color permiten seguir el intercambio.",168,106))
 if(second&&f.split>.995)points.push(to("division-product","Célula haploide","Cada célula recibe un cromosoma de cada par original.","En el ejemplo hay dos cromosomas por célula, cada uno con una cromátida.",88,175))
 return points.filter(p=>p.x>box.x+8&&p.x<box.x+box.w-8&&p.y>=73&&p.y<box.y+box.h-8)
}
