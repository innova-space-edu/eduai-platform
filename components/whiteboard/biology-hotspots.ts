import {cardiacGeometry} from "./cardiac-geometry"
import {cardiacCycle,respiratoryCycle} from "./cardiorespiratory"
import {nucleicPoints} from "./nucleic-acids"
import { isDivision,divisionPoints } from "./division-timeline"
import { skeletalImageMode,skeletalPoints } from "./skeletal-image-atlas"
import { cellPartsFor,imageCell } from "./cell-image-atlas"
import type { MathModel } from "./smart-math"
import { anatomyLayers,anatomyFacts,anatomyViewBoxes } from "./human-anatomy"
export type BioPoint={id:string;title:string;description:string;detail:string;x:number;y:number;guide?:boolean;printed?:boolean}
type Entry=[string,string,string,string,number,number]
const make=(list:Entry[]):BioPoint[]=>list.map(([id,title,description,detail,x,y])=>({id,title,description,detail,x,y}))
const heart:Entry[]=[
["cava","Vena cava","Devuelve sangre sistémica pobre en oxígeno a la aurícula derecha.","Las venas cavas superior e inferior recogen sangre del organismo.",128,94],
["ad","Aurícula derecha","Recibe el retorno venoso sistémico.","La contracción auricular completa el llenado ventricular.",137,150],
["vd","Ventrículo derecho","Impulsa sangre hacia la circulación pulmonar.","Su pared es menos gruesa que la del ventrículo izquierdo.",158,225],
["ai","Aurícula izquierda","Recibe sangre oxigenada de las venas pulmonares.","La sangre pasa por la válvula mitral al ventrículo izquierdo.",260,147],
["vi","Ventrículo izquierdo","Impulsa sangre hacia la aorta y los tejidos.","El miocardio ventricular izquierdo es más grueso por la resistencia sistémica.",256,226],
["tricuspid","Válvula tricúspide","Evita el retorno a la aurícula derecha durante la sístole ventricular.","Las cuerdas tendinosas limitan el prolapso de sus valvas.",141,184],
["mitral","Válvula mitral","Regula el flujo de aurícula izquierda a ventrículo izquierdo.","Tiene dos valvas sujetas por cuerdas tendinosas.",251,174],
["pulmonary","Válvula pulmonar","Se abre durante la eyección del ventrículo derecho.","Impide el reflujo desde el tronco pulmonar.",178,158],
["aortic","Válvula aórtica","Permite la eyección del ventrículo izquierdo hacia la aorta.","Se cierra al disminuir la presión ventricular.",220,137],
["septum","Tabique interventricular","Separa los dos ventrículos.","Evita la mezcla directa de la sangre de ambas cavidades.",204,245],
["aorta","Aorta","Distribuye sangre oxigenada a la circulación sistémica.","Sus ramas principales abastecen cabeza, brazos y resto del cuerpo.",235,69],
["artery","Tronco pulmonar","Transporta sangre del ventrículo derecho a los pulmones.","Las arterias pulmonares transportan sangre pobre en oxígeno.",172,96],
["veins","Venas pulmonares","Devuelven sangre oxigenada al corazón.","Normalmente son cuatro venas que desembocan en la aurícula izquierda.",303,126]]
const coronary:Entry=["coronary","Arterias coronarias","Llevan oxígeno al músculo cardíaco.","Una placa en la pared puede reducir el flujo al miocardio.",202,197]
export function cardiacReveal(m:MathModel){
 if(m.heartFocus)return m.heartFocus==="coronary"?0:1
 return m.heartView==="inner"?1:m.heartView==="outer"?0:m.heartReveal??(m.c>0?1:0)
}
export function heartLandmarks(m:MathModel){
 const cut=cardiacReveal(m)
 const points=make([...heart,coronary])
 const beat=m.heartCase==="arrest"?0:cardiacCycle(m.c,m.a,m.b).contraction*(m.heartCase==="weak"?.4:1)
 return points.map(p=>{
  const outer:Record<string,number[]>={aorta:[210,64],artery:[230,98],cava:[126,83],veins:[300,118],ad:[132,145],ai:[268,139],vd:[147,214],vi:[247,232]}
  const inner:Record<string,number[]>={tricuspid:[142,187],mitral:[253,174],aorta:[215,64],septum:[209,241],artery:[158,94],veins:[302,116],cava:[130,100]}
  const [u,v]=inner[p.id]??[p.x,p.y]
  const [x,y]=outer[p.id]??[u,v]
  const moving=p.id==="vi"||p.id==="vd"
  return {...p,x:x+(u-x)*cut+(p.id==="coronary"?4*beat:0),y:y+(v-y)*cut-(moving?9*beat:0)}
 })
}
const lung:Entry[]=[
["trachea","Tráquea","Conduce aire hacia los bronquios.","Los anillos cartilaginosos ayudan a mantener abierta la vía aérea.",185,91],
["bronchi","Bronquios principales","Distribuyen aire hacia cada pulmón.","Se subdividen en bronquios lobares y bronquiolos.",205,135],
["bronchioles","Bronquiolos","Regulan y distribuyen el flujo hacia unidades respiratorias.","No tienen anillos cartilaginosos como la tráquea.",108,195],
["lobes","Lóbulos pulmonares","Organizan el tejido pulmonar en regiones.","El pulmón derecho tiene tres lóbulos y el izquierdo dos.",271,198],
["diaphragm","Diafragma","Su contracción aumenta el volumen torácico.","Desciende durante la inspiración y asciende al relajarse.",185,289],
["alveolus","Alvéolo","Superficie de intercambio de gases con la sangre.","La barrera alveolocapilar es muy delgada.",433,143],
["capillary","Capilar pulmonar","Recibe oxígeno y libera dióxido de carbono.","El gradiente de presión parcial dirige la difusión.",454,221],
["oxygen","Oxígeno (O₂)","Difunde desde el alvéolo hacia la sangre.","Se transporta principalmente unido a hemoglobina.",475,179],
["carbon","Dióxido de carbono (CO₂)","Difunde de la sangre hacia el alvéolo.","Luego se elimina por la espiración.",420,180]]
export const lungMacro=(m:MathModel)=>m.lungFocus?["alveolus","capillary","oxygen","carbon"].includes(m.lungFocus):m.lungView==="sacs"
export function lungPoints(m:MathModel){
 const v=respiratoryCycle(m.c,m.b,m.a).volume
 const positions=[[166,89],[195,132],[93,198+v*7],[260,179],[166,258+v*27],[442,146],[473,222],[410,186],[478,186]]
 return make(lung).map((p,i)=>({...p,x:positions[i][0],y:positions[i][1]}))
}
const neuron:Entry[]=[
["dendrites","Dendritas","Reciben señales de otras células.","Integran señales excitadoras e inhibidoras con el soma.",49,125],
["soma","Soma","Contiene organelos y mantiene el metabolismo neuronal.","Integra entradas sinápticas.",72,164],
["nucleus","Núcleo","Contiene el ADN y regula la expresión génica.","El nucléolo participa en la producción de ribosomas.",88,146],
["hillock","Cono axónico","Conecta el soma con el segmento inicial del axón.","En el segmento inicial suele iniciarse el potencial de acción.",130,156],
["axon","Axón","Conduce potenciales de acción a regiones distantes.","La señal se regenera por canales iónicos dependientes de voltaje.",300,159],
["myelin","Mielina","Aísla segmentos del axón.","La producen oligodendrocitos en el SNC y células de Schwann en el SNP.",218,152],
["node","Nodo de Ranvier","Interrupción entre vainas de mielina.","Allí se regenera el potencial de acción durante la conducción saltatoria.",340,159],
["terminal","Terminal sináptica","Libera neurotransmisores al recibir la señal.","La entrada de calcio desencadena exocitosis.",488,133],
["postsynaptic","Membrana postsináptica","Contiene receptores para neurotransmisores.","La respuesta depende del receptor activado.",511,177]]
const digestive:Entry[]=[
["mouth","Boca y saliva","Tritura y humedece el alimento.","La amilasa salival inicia la digestión de almidones.",221,91],
["esophagus","Esófago","Transporta el bolo mediante peristaltismo.","El movimiento muscular ocurre aunque el cuerpo esté horizontal.",221,136],
["liver","Hígado","Produce bilis y procesa nutrientes absorbidos.","La bilis facilita la emulsión de grasas.",192,164],
["gallbladder","Vesícula biliar","Almacena y concentra la bilis.","La libera hacia el duodeno.",239,188],
["stomach","Estómago","Mezcla el alimento con jugo gástrico.","El ácido y la pepsina favorecen la digestión de proteínas.",279,191],
["pancreas","Páncreas","Secreta enzimas digestivas y bicarbonato.","Sus secreciones desembocan en el duodeno.",261,215],
["small","Intestino delgado","Realiza gran parte de la digestión y absorción.","Las vellosidades aumentan la superficie de absorción.",244,258],
["colon","Intestino grueso","Absorbe agua y electrolitos.","La microbiota participa en la fermentación de residuos.",302,276],
["rectum","Recto","Almacena temporalmente las heces.","La defecación elimina los residuos.",235,315]]
// Coordinates in the atlas illustration, normalized to 460 × 690.
export const digestiveAtlas=make([...digestive,["ascending","Colon ascendente","Conduce los residuos hacia arriba.","El contenido entra por el ciego y pasa al colon transverso.",0,0]]).map((p,i)=>{
 const [x,y,cx,cy,height,side,row]=[
  [222,67,230,69,55,-1,78],[232,137,234,144,164,1,121],
  [196,212,225,221,96,-1,165],[195,239,210,240,58,-1,194],
  [264,224,248,222,81,1,174],[241,254,238,253,48,1,203],
  [231,310,230,302,99,-1,261],[277,307,231,303,128,1,243],
  [230,374,230,367,80,1,294],[183,300,193,299,110,-1,229]
 ][i]
 return {...p,x,y,cx,cy,height,side,row}
})
// Keep the anatomical reference and its interactive targets fixed during inspection.
export const digestiveView={scale:.7,left:138-230*.7,top:41}
const cell:Entry[]=[
["nucleus","Núcleo","Contiene el ADN y regula funciones celulares.","La envoltura nuclear tiene poros selectivos.",148,162],
["membrane","Membrana plasmática","Controla el intercambio con el exterior.","Es una bicapa lipídica con proteínas.",55,182],
["mitochondrion","Mitocondria","Participa en la producción aeróbica de ATP.","Las crestas aumentan la superficie de membrana interna.",110,264],
["ribosome","Ribosomas","Sintetizan proteínas.","Traducen ARN mensajero.",303,191],
["cytoplasm","Citoplasma","Medio donde ocurren múltiples reacciones.","Incluye citosol y estructuras celulares.",188,255],
["er","Retículo endoplasmático","Sintetiza proteínas y lípidos según su tipo.","El rugoso tiene ribosomas asociados.",235,138],
["golgi","Aparato de Golgi","Modifica y clasifica proteínas y lípidos.","Genera vesículas dirigidas a diferentes destinos.",244,228]]
const data:Record<string,Entry[]>={
 heart,lung,neuron,digestion:digestive,cell,
 photosynthesis:[["light","Luz","Proporciona energía para las reacciones luminosas.","La clorofila absorbe los fotones representados en amarillo.",52,116],["thylakoid","Tilacoides","Aquí se realizan reacciones dependientes de la luz.","Se forman ATP y NADPH y se libera O₂ a partir del agua.",318,174],["calvin","Ciclo de Calvin","Fija CO₂ utilizando ATP y NADPH.","Produce moléculas precursoras de carbohidratos.",480,199],["root","Raíces","Absorben agua del suelo.","El agua asciende por el xilema. Cada H₂O tiene dos hidrógenos blancos y un oxígeno rojo.",145,241],["stoma","Estomas","Son poros de la epidermis de la hoja.","El CO₂ tiene un carbono gris entre dos oxígenos rojos. El O₂ tiene dos oxígenos.",72,149],["sugars","Azúcares","La planta utiliza el G3P para producir azúcares.","El carbono de los azúcares procede del CO₂.",502,242]],
 respiration:[["glycolysis","Glucólisis","Convierte glucosa en piruvato en el citosol.","Genera una cantidad neta de ATP y NADH.",68,159],["krebs","Ciclo de Krebs","Oxida derivados del piruvato y libera CO₂.","Produce transportadores de electrones reducidos.",157,184],["chain","Cadena respiratoria","Genera un gradiente de protones que impulsa la síntesis de ATP.","El oxígeno actúa como aceptor final de electrones.",248,143]],
 dna:[["backbone","Esqueleto azúcar-fosfato","Conecta los nucleótidos de cada hebra.","Las hebras son antiparalelas.",190,125],["bases","Bases complementarias","A se aparea con T, y G con C.","Los puentes de hidrógeno estabilizan el apareamiento.",244,185],["helix","Doble hélice","Almacena información hereditaria.","La apertura ilustrada no representa por sí sola la replicación.",300,263]],
 osmosis:[["interior","Medio interno","La concentración de solutos influye en el potencial de agua.","El agua puede entrar o salir según el gradiente.",85,158],["bilayer","Membrana selectiva","Permite el paso de agua con diferente permeabilidad para solutos.","Las acuaporinas facilitan el movimiento del agua.",202,147],["exterior","Medio externo","La diferencia de potencial de agua determina el flujo neto.","En equilibrio persiste movimiento molecular.",329,158]],
 mitosis:[["chromosomes","Cromosomas","El ADN duplicado se condensa y distribuye.","Cada cromosoma duplicado tiene dos cromátidas hermanas.",280,162],["spindle","Huso mitótico","Organiza el movimiento cromosómico.","Sus microtúbulos conectan cromosomas y polos.",152,181],["division","Citocinesis","Divide el citoplasma en células hijas.","En animales interviene un anillo contráctil.",280,275]],
 meiosis:[["homologs","Cromosomas homólogos","Se separan durante la primera división.","La recombinación puede ocurrir en profase I.",205,153],["sisters","Cromátidas hermanas","Se separan durante meiosis II.","No hay otra fase S entre ambas divisiones.",355,181],["haploid","Células haploides","Contienen un juego cromosómico.","El modelo representa dos pares homólogos.",280,290]],
 punnett:[["gametes","Gametos","Cada progenitor aporta un alelo al descendiente.","El cuadro combina probabilidades de gametos.",77,100],["cross","Genotipos","Las casillas representan combinaciones posibles.","El fenotipo depende del patrón de dominancia supuesto.",166,185],["observed","Frecuencias","Compara los conteos con probabilidades esperadas.","La variación aleatoria no implica por sí misma un error.",416,198]],
 "cell-space":cell,
 "heart-space":heart
}
const guide=(points:BioPoint[])=>points.map((point,i)=>({...point,guide:true,x:28+i*24,y:55}))
export function biologyPoints(m:MathModel):BioPoint[]{
 if(m.type==="lung"&&m.bioStyle!=="schematic")return lungMacro(m)?lungPoints(m).slice(5):lungPoints(m)
 if(m.type==="heart"&&m.bioStyle!=="schematic"){
  const cut=cardiacReveal(m)
  return heartLandmarks(m).filter(p=>cut>.55?p.id!=="coronary":!["mitral","tricuspid","pulmonary","aortic","septum"].includes(p.id))
 }
 if(m.type==="digestion"&&m.bioStyle!=="schematic"){
  const {left,top,scale}=digestiveView
  return digestiveAtlas.map(p=>({...p,x:left+p.x*scale,y:top+p.y*scale,printed:true}))
 }
 if(m.type==="dna"&&m.bioStyle!=="schematic")return nucleicPoints(m)
 if(isDivision(m))return divisionPoints(m)
 if(m.type==="skeleton"){
  if(skeletalImageMode(m))return skeletalPoints(m).map(p=>({id:p.id,title:p.title,description:p.description,detail:p.detail,x:p.x,y:p.y,printed:p.printed}))
  const region=Math.min(4,Math.max(0,Math.round(m.a))),mask=Math.max(1,Math.round(m.b))
  const view=(m.c===1?anatomyViewBoxes[region]:"-145 -8 290 650").split(" ").map(Number),[vx,vy,vw,vh]=view,scale=Math.min(287/vw,263/vh)
 const xy=(x:number,y:number)=>[16+(287-vw*scale)/2+(x-vx)*scale,47+(263-vh*scale)/2+(y-vy)*scale]
 const coords=[[[23,55],[0,185],[44,149],[84,209],[28,401]],[[24,65],[23,197],[31,128],[77,174],[39,359]],[[0,24],[0,235],[41,171],[98,280],[35,498]],[[-14,56],[27,221],[0,174],null,[0,299]],[[8,77],[44,211],[28,177],null,null]] as const
 const points=anatomyLayers.flatMap((l,i)=>{if(!(mask&l.bit))return [];const c=coords[i][region],pos=c?xy(c[0],c[1]):null,valid=pos&&pos[0]>26&&pos[0]<293&&pos[1]>58&&pos[1]<300;return [{id:l.key,title:anatomyFacts[i][region][0],description:anatomyFacts[i][region][1],detail:"Sistema "+l.name.toLowerCase()+". Selecciona una región o una sola capa para explorar su anatomía.",x:valid?pos[0]:28+i*24,y:valid?pos[1]:55,guide:!valid}]})
 // In overlapping views, keep the marker readable instead of obscuring another system.
 return points.map((p,i)=>points.slice(0,i).some(q=>Math.hypot(q.x-p.x,q.y-p.y)<17)?{...p,guide:true,x:28+i*24,y:55}:p)
 }
 const entries=data[m.type];if(!entries)return []
 let result=make(entries)
 if(m.type==="heart-space"&&m.bioStyle!=="schematic"){
  const {centers,project}=cardiacGeometry(m)
  return result.filter(p=>centers[p.id]).map(p=>({...p,...project(centers[p.id])}))
 }
 if(m.type==="cell-space"&&m.bioStyle!=="schematic"){
  const ids=["nucleus","mitochondrion","er","golgi","ribosome","membrane","cytoplasm",...(m.a===1?["chloroplast","vacuole","wall"]:[])]
  const extra=cellPartsFor(m)
  return ids.map((id,i)=>{
   const part=result.find(p=>p.id===id)??extra.find(p=>p.id===id)!
   return {id,title:part.title,description:part.description,detail:part.detail,x:385,y:79+i*23}
  })
 }
 if(m.bioStyle==="schematic"||m.type==="cell-space"||m.type==="heart-space"||m.type==="dna"||m.type==="mitosis"||m.type==="meiosis")return guide(result)
 if(m.type==="cell"){
  if(imageCell(m)){const points=cellPartsFor(m).map(({id,title,description,detail,x,y,printed})=>({id,title,description,detail,x,y,printed}));return m.c===1?guide(points.map(p=>({...p,printed:false}))):points}
  if(m.a===1){result=result.map(x=>x.id==="nucleus"?{...x,x:113,y:180}:x.id==="ribosome"?{...x,id:"chloroplast",title:"Cloroplasto",description:"Realiza la fotosíntesis.",detail:"Los tilacoides contienen pigmentos fotosintéticos.",x:259,y:88}:x.id==="cytoplasm"?{...x,id:"vacuole",title:"Vacuola central",description:"Almacena agua y solutos y contribuye a la turgencia.",detail:"Está rodeada por el tonoplasto.",x:280,y:172}:x)}
  if(m.c===1)return guide(result)
 }
 if(m.type==="neuron"){
  if(m.d===1)return make([["presynaptic","Terminal presináptica","Recibe el potencial de acción.","El calcio desencadena la liberación vesicular.",190,142],["vesicles","Vesículas","Almacenan neurotransmisores.","Se fusionan con la membrana presináptica.",194,185],["cleft","Hendidura sináptica","Espacio entre células.","Los neurotransmisores difunden a través de ella.",298,169],["receptor","Receptores postsinápticos","Se unen a neurotransmisores.","Producen respuestas dependientes del receptor.",320,165]])
  if(m.c===1)result=result.filter(x=>x.id!=="hillock").map(x=>x.id==="soma"?{...x,x:155,y:109}:x.id==="nucleus"?{...x,x:173,y:109}:x.id==="dendrites"?{...x,title:"Terminación sensitiva",description:"Recibe estímulos periféricos.",detail:"El impulso puede pasar por la bifurcación sin atravesar el soma.",x:49,y:159}:x)
  if(m.b===0)result=result.filter(x=>x.id!=="myelin"&&x.id!=="node")
 }
 return result
}

// Marker locations are stable, bounded, and separated. Never move an anatomical
// anchor without a leader; unreliable/overlapping anchors become an explicit guide.
export type PositionedBioPoint=BioPoint&{anchorX?:number;anchorY?:number}
export function layoutBiologyPoints(points:BioPoint[]):PositionedBioPoint[]{
 const placed:PositionedBioPoint[]=[],guides:BioPoint[]=[]
 const clear=(x:number,y:number)=>x>=12&&x<=548&&y>=72&&y<=323&&placed.every(p=>Math.hypot(p.x-x,p.y-y)>=19)
 for(const p of points){
  if(p.guide){guides.push(p);continue}
  if(clear(p.x,p.y)){placed.push(p);continue}
  const offsets=[[0,-20],[20,0],[-20,0],[0,20],[14,-14],[-14,-14],[14,14],[-14,14]]
  const offset=offsets.find(([dx,dy])=>clear(p.x+dx,p.y+dy))
  if(offset){placed.push({...p,anchorX:p.x,anchorY:p.y,x:p.x+offset[0],y:p.y+offset[1]})}
  else guides.push({...p,guide:true})
 }
 const map=new Map<string,PositionedBioPoint>([...placed,...guides.map((p,i)=>({...p,guide:true,x:53+i*18,y:52.5}))].map(p=>[p.id,p]))
 return points.map(p=>map.get(p.id)!)
}
