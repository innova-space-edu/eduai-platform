// Complementos pedagógicos: no constituyen una clasificación normativa MINEDUC.
export type BloomLevel = "recordar" | "comprender" | "aplicar" | "analizar" | "evaluar" | "crear"
export type Indicator = { id: string; texto: string; origen: "catalogo_preexistente_sin_cotejo" | "adaptado_programa_mineduc" | "propuesta_eduai"; fuente?: string; paginaPdf?: number; revision: "pendiente" | "referencia_consultada"; evidencia?: string }
export type ThinkingProfile = { taxonomia: "Bloom revisada (2001)"; origen: "clasificacion_pedagogica_eduai"; revision: "pendiente_revision_docente"; ordenInferior: BloomLevel[]; ordenSuperior: BloomLevel[]; principal: BloomLevel | null; acciones: Array<{ verbo: string; nivel: BloomLevel }>; dominio: "cognitivo" | "socioafectivo" | "psicomotor" | "mixto" | "sin_clasificar" }
type Objective = { id: string; codigo_oficial?: string; descripcion: string; indicadores?: string[]; indicadores_detalle?: Indicator[] }
const levels: BloomLevel[] = ["recordar","comprender","aplicar","analizar","evaluar","crear"]
type Rule = { nivel: BloomLevel; presente: string; evidencia: string }
const rules: Record<string,Rule> = {}
function add(nivel: BloomLevel, evidencia: string, verbs: string) {
  for (const pair of verbs.split("|")) { const [verbo,presente]=pair.split(":"); rules[verbo]={nivel,presente,evidencia} }
}
add("recordar","identificación o recuperación correcta de información","identificar:Identifica|reconocer:Reconoce|nombrar:Nombra|enumerar:Enumera|recordar:Recuerda|memorizar:Memoriza|listar:Lista|localizar:Localiza|señalar:Señala|distinguir:Distingue")
add("comprender","explicación, ejemplo o representación pertinente","comprender:Explica|explicar:Explica|describir:Describe|interpretar:Interpreta|comparar:Compara|clasificar:Clasifica|resumir:Resume|ejemplificar:Ejemplifica|relacionar:Relaciona|comunicar:Comunica|expresar:Expresa|inferir:Infiere|predecir:Predice|ilustrar:Ilustra|representar:Representa|caracterizar:Caracteriza|leer:Lee|escuchar:Escucha|ordenar:Ordena|parafrasear:Parafrasea|traducir:Traduce|formular:Formula")
add("aplicar","ejecución correcta del procedimiento o desempeño","aplicar:Aplica|utilizar:Utiliza|usar:Usa|emplear:Emplea|calcular:Calcula|medir:Mide|resolver:Resuelve|determinar:Determina|ejecutar:Ejecuta|realizar:Realiza|demostrar:Demuestra|practicar:Practica|experimentar:Experimenta|manipular:Manipula|registrar:Registra|completar:Completa|operar:Opera|estimar:Estima|simular:Simula|transferir:Transfiere|implementar:Implementa|reproducir:Reproduce|seguir:Sigue|contar:Cuenta|escribir:Escribe|tocar:Toca|cantar:Canta|combinar:Combina|conducir:Conduce|participar:Participa|organizar:Organiza|seleccionar:Selecciona|adaptar:Adapta")
add("analizar","relaciones entre elementos y evidencia que las sustenta","analizar:Analiza|contrastar:Contrasta|diferenciar:Diferencia|examinar:Examina|investigar:Investiga|descomponer:Descompone|correlacionar:Correlaciona|indagar:Indaga|sintetizar:Sintetiza|problematizar:Problematiza|deducir:Deduce|cuestionar:Cuestiona")
add("evaluar","juicio explícito fundamentado en criterios y evidencias","evaluar:Evalúa|argumentar:Argumenta|justificar:Justifica|fundamentar:Fundamenta|verificar:Verifica|comprobar:Comprueba|criticar:Critica|juzgar:Juzga|validar:Valida|defender:Defiende|revisar:Revisa|decidir:Decide|reflexionar:Reflexiona|valorar:Valora|apreciar:Aprecia|concluir:Concluye|debatir:Debate")
add("crear","producto, propuesta o modelo coherente con sus requisitos","crear:Crea|diseñar:Diseña|elaborar:Elabora|construir:Construye|producir:Produce|modelar:Modela|planificar:Planifica|proponer:Propone|inventar:Inventa|innovar:Innova|componer:Compone|desarrollar:Desarrolla|generar:Genera|programar:Programa|improvisar:Improvisa|redactar:Redacta|reescribir:Reescribe|gestionar:Gestiona")
const affective = /^(manifestar|mostrar|disfrutar|respetar|cuidar|colaborar|cooperar|asumir|aceptar|fortalecer|favorecer|adquirir|progresar|demostrar\s+(?:inter[eé]s|disposici[oó]n|respeto|valoraci[oó]n|confianza|actitud)|valorar\s+(?:la importancia|la diversidad)|apreciar\s+(?:la importancia|la diversidad))/iu
const motor = /^(coordinar|desplazarse|saltar|correr|caminar|gatear|lanzar|atrapar|mantener\s+(?:el equilibrio|una postura)|controlar\s+(?:el cuerpo|sus movimientos)|ejecutar\s+(?:movimientos|habilidades motrices)|practicar\s+(?:actividad f[ií]sica|ejercicios))/iu
const verbPattern=Object.keys(rules).sort((a,b)=>b.length-a.length).join("|")
const normalize=(s:string)=>s.replace(/\u0002\s*/g,"").replace(/\s+/g," ").trim()
function actions(text:string) {
  const found:Array<{verbo:string;nivel:BloomLevel}>=[] 
  // Enunciado principal y verbos coordinados explícitos. No clasificar sustantivos como acciones.
  const rx=new RegExp("(^|(?:;|\\by\\b|\\be\\b|\\bo\\b)\\s*)("+verbPattern+")\\b","giu")
  for(const match of text.matchAll(rx)){
    const verbo=match[2].toLowerCase()
    if(!found.some(x=>x.verbo===verbo)) found.push({verbo,nivel:rules[verbo].nivel})
  }
  return found
}
export function classifyThinking(description:string):ThinkingProfile {
  const text=normalize(description)
  const socio=affective.test(text), motriz=motor.test(text)
  const parsed=actions(text)
  // Valorar actitudes, participar o desarrollar hábitos no equivalen automáticamente a evaluar/crear.
  const explicit=parsed.filter((a,i)=>!(i===0&&(socio||motriz)))
  const active=levels.filter(n=>explicit.some(a=>a.nivel===n))
  return {taxonomia:"Bloom revisada (2001)",origen:"clasificacion_pedagogica_eduai",revision:"pendiente_revision_docente",
    ordenInferior:active.filter(n=>levels.indexOf(n)<3),ordenSuperior:active.filter(n=>levels.indexOf(n)>=3),
    principal:active.at(-1)??null,acciones:explicit,dominio:socio||motriz?(active.length?"mixto":socio?"socioafectivo":"psicomotor"):active.length?"cognitivo":"sin_clasificar"}
}
const program = "https://aprendoenlinea.mineduc.gob.cl/sites/default/files/adjuntos/recursos/2024-12/articles-140143_programa.pdf"
const adapted:Record<string,{page:number;texts:string[]}>={
  "MA-LIDI-3y4-OAC-01":{page:61,texts:["Representa composiciones e inversas mediante expresiones algebraicas y gráficos coherentes entre sí.","Usa una composición o una función inversa para modelar una situación, justificando los parámetros elegidos."]},
  "MA-LIDI-3y4-OAC-02":{page:100,texts:["Estima límites a partir de tablas o gráficos y contrasta la estimación mediante cálculo.","Justifica si una sucesión o función converge, apoyándose en representaciones y procedimientos de cálculo."]},
  "MA-LIDI-3y4-OAC-03":{page:135,texts:["Interpreta la derivada como rapidez de cambio instantánea en una situación contextualizada.","Resuelve un problema de razón de cambio y fundamenta la interpretación del resultado mediante la derivada."]},
  "MA-LIDI-3y4-OAC-04":{page:135,texts:["Calcula derivadas y determina extremos o inflexiones, contrastando el resultado con la gráfica.","Resuelve un problema de optimización explicando la elección de puntos críticos y las restricciones del contexto."]},
  "MA-LIDI-3y4-OAC-05":{page:180,texts:["Interpreta gráficamente una integral definida como acumulación de una razón de cambio.","Calcula una integral definida mediante una antiderivada y explica su significado en un problema contextualizado."]}
}
function proposed(item:Objective, sourceFile:string, profile:ThinkingProfile):Indicator[] {
  const raw=normalize(item.descripcion)
  const goal=raw.replace(/[.;:\s]+$/u,"")
  if(!goal)return []
  const verb=profile.acciones[0]?.verbo
  const rule=verb?rules[verb]:undefined
  const isEarly=sourceFile.includes("/parvularia/")
  // Transform the actual OA's infinitive into an observable statement; retain its objects/conditions.
  const first=rule&&goal.toLowerCase().startsWith(verb+" ")?rule.presente+goal.slice(verb.length):"Evidencia, en "+(isEarly?"una experiencia de juego o rutina":"una tarea pertinente")+", su capacidad de "+goal.charAt(0).toLowerCase()+goal.slice(1)
  const evidence=profile.dominio==="socioafectivo"?"observación situada y registro anecdótico":profile.dominio==="psicomotor"?"ejecución observable y registro de desempeño":rule?.evidencia??"registro observable del desempeño descrito"
  const sentences=[first+". "+(isEarly?"Se registra el desempeño durante una experiencia adecuada al tramo.":"Se comprueba el cumplimiento de las condiciones explícitas del OA.")]
  // Coordinated verbs may describe separate assessment evidence; avoid imposing unrelated higher-level skills.
  for(const action of profile.acciones.slice(1,4)){
    const pattern=new RegExp("\\b(?:y|e|o)\\s+"+action.verbo+"\\b","iu")
    const m=pattern.exec(goal);if(!m)continue
    const rest=goal.slice(m.index+m[0].length).trim()
    if(rest.length>12)sentences.push(rules[action.verbo].presente+" "+rest+".")
  }
  // Preserve any enumerated criteria rather than replace them with an arbitrary generic task.
  const details=item.descripcion.split(/\n\s*[-•›]\s*/u).slice(1).map(x=>normalize(x).replace(/[.;:\s]+$/u,"")).filter(Boolean)
  for(const part of details.slice(0,8))sentences.push("Demuestra en la tarea del OA el siguiente aspecto: "+part+".")
  return [...new Set(sentences)].map((texto,i)=>({id:item.id+"-IE-P"+String(i+1).padStart(2,"0"),texto,origen:"propuesta_eduai",revision:"pendiente",evidencia:evidence}))
}
export function enrichObjective(item:Objective,sourceFile:string){
  const thinking=classifyThinking(item.descripcion)
  const code=item.codigo_oficial??item.id
  const existing=(item.indicadores??[]).filter(x=>typeof x==="string"&&x.trim())
  const details=(item.indicadores_detalle??[]).filter(x=>typeof x.texto==="string"&&x.texto.trim())
  // Explicit detailed records are preferred, but never silently discard preexisting string indicators.
  const recorded=existing.filter(t=>!details.some(x=>x.texto===t)).map((texto,i):Indicator=>({id:item.id+"-IE-E"+String(i+1).padStart(2,"0"),texto,origen:"catalogo_preexistente_sin_cotejo",revision:"pendiente"}))
  const official=adapted[code]
  const found:Indicator[]=official?official.texts.map((texto,i)=>({id:item.id+"-IE-M"+String(i+1).padStart(2,"0"),texto,origen:"adaptado_programa_mineduc",fuente:program,paginaPdf:official.page,revision:"referencia_consultada"})):[]
  const nonProposal=[...details.filter(x=>x.origen!=="propuesta_eduai"),...recorded,...found]
  const indicators=nonProposal.length?nonProposal:[...details,...proposed(item,sourceFile,thinking)]
  const unique=indicators.filter((x,i,a)=>a.findIndex(y=>y.texto===x.texto)===i)
  return {indicadores:unique.map(x=>x.texto),indicadoresDetalle:unique,pensamiento:thinking}
}
