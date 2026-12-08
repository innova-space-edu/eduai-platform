export const toolCategories=[
 {key:"notebook",title:"Cuaderno",description:"Páginas, archivos y guardado",keywords:"crear abrir exportar importar guardar cuadernos",group:"Organización"},
 {key:"page",title:"Diseño de página",description:"Fondos, cuadrículas y formato",keywords:"hoja fondo líneas puntos",group:"Organización"},
 {key:"insert",title:"Insertar",description:"Figuras, gráficos y simulaciones",keywords:"matemática física química biología 2D 3D imágenes texto",group:"Crear y editar"},
 {key:"formula",title:"Ecuaciones",description:"Fórmulas editables y manuscritas",keywords:"ecuación funciones reconocimiento IA matemáticas",group:"Crear y editar"},
 {key:"properties",title:"Propiedades",description:"Variables, datos y animaciones",keywords:"editar objetos parámetros doble toque tamaño",group:"Crear y editar"},
 {key:"style",title:"Estilo",description:"Colores y grosor del trazo",keywords:"lápiz resaltar paleta",group:"Crear y editar"},
 {key:"practice",title:"Práctica",description:"Ejercicios, desafíos y pistas",keywords:"resolver ecuaciones actividades IA",group:"Aprender y experimentar"},
 {key:"lab",title:"Registro de laboratorio",description:"Variables, mediciones y observaciones",keywords:"experimento datos tabla resultados informe",group:"Aprender y experimentar"},
 {key:"library",title:"Biblioteca científica",description:"Recursos y referencias externas",keywords:"fuentes imágenes referencias ciencia",group:"Aprender y experimentar"}
] as const
export type GuideSection=typeof toolCategories[number]["key"]
export type GuideSubject="Matemática"|"Física"|"Química"|"Biología"
export const toolGroups=["Organización","Crear y editar","Aprender y experimentar"] as const
const folded=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()
export function searchGuideTools(query:string){const tokens=folded(query).trim().split(/\s+/).filter(Boolean);return toolCategories.filter(t=>tokens.every(q=>folded(t.title+" "+t.description+" "+t.keywords+" "+t.group).includes(q)))}
type Preview={kind:string;title:string;patch?:{a?:number;b?:number;c?:number;d?:number}}
type GuideSlide={title:string;subtitle:string;description:string;tip:string;previews:readonly Preview[];section:GuideSection;subject?:GuideSubject;action:string}
export const guideSlides:readonly GuideSlide[]=[
 {title:"Tu clase empieza aquí",subtitle:"Una pizarra para cualquier asignatura",description:"Escribe a mano, dibuja y combina textos e imágenes con figuras, gráficos y simulaciones. Organiza el contenido en páginas y guarda tu cuaderno.",tip:"El modo clase protege los objetos del arrastre durante la presentación.",previews:[{kind:"quadratic",title:"Funciones editables"},{kind:"cell",title:"Biología interactiva"}],section:"notebook",action:"Explorar cuadernos"},
 {title:"Encuentra cada herramienta",subtitle:"Un solo panel, nueve categorías",description:"Abre Panel en la barra superior. Las categorías están organizadas por tarea y puedes buscar por nombre o función.",tip:"Selecciona un objeto o tócalo dos veces para recuperar sus propiedades.",previews:[],section:"insert",action:"Explorar herramientas"},
 {title:"Matemática en movimiento",subtitle:"De una fórmula a una representación visual",description:"Explora funciones, geometría, cálculo y datos. Modifica los parámetros y reproduce demostraciones cuando estén disponibles.",tip:"En Insertar → Matemática encontrarás los modelos y las herramientas geométricas.",previews:[{kind:"integral",title:"Integral definida"},{kind:"oblique",title:"Corte de un cubo"}],section:"insert",subject:"Matemática",action:"Explorar matemática"},
 {title:"Experimenta con las ciencias",subtitle:"Física y química en el mismo cuaderno",description:"Investiga fenómenos mediante modelos de óptica, movimiento, electricidad, moléculas y reacciones. Cambia los parámetros para comparar resultados.",tip:"Las simulaciones son representaciones educativas; algunas son cualitativas.",previews:[{kind:"refraction",title:"Reflexión y refracción"},{kind:"molecule",title:"Moléculas y geometría"}],section:"insert",subject:"Física",action:"Explorar física"},
 {title:"Descubre el interior de la vida",subtitle:"Biología con estructuras seleccionables",description:"Explora las células animal y vegetal, los sistemas humanos y los procesos biológicos. Toca un micropunto para leer la función y el dato clave de una estructura.",tip:"En las células puedes cambiar a vista ampliada desde Propiedades.",previews:[{kind:"cell",title:"Célula animal",patch:{a:0}},{kind:"cell",title:"Célula vegetal",patch:{a:1}}],section:"insert",subject:"Biología",action:"Explorar biología"},
 {title:"Investiga, registra y presenta",subtitle:"Del experimento a la explicación",description:"En las simulaciones compatibles registra mediciones, compara resultados y anota observaciones. Utiliza el modo clase para presentar el cuaderno en una pantalla interactiva.",tip:"Selecciona primero una simulación para abrir su registro de laboratorio.",previews:[{kind:"reaction",title:"Reactivo limitante"},{kind:"heart",title:"Ciclo cardíaco"}],section:"lab",action:"Abrir registro de laboratorio"}
]
export const guideStorageKey=(userId:string)=>"eduai-whiteboard-guide-v1:"+userId
type GuideStorage=Pick<Storage,"getItem"|"setItem">
export function guideWasSeen(storage:GuideStorage,userId:string){try{return !!userId&&storage.getItem(guideStorageKey(userId))==="seen"}catch{return false}}
export function rememberGuide(storage:GuideStorage,userId:string){if(!userId)return false;try{storage.setItem(guideStorageKey(userId),"seen");return true}catch{return false}}
