import {normalizeIntent} from "./claw-intent"

/** No model is consulted to pick these bounded, explicit operations. */
export type DirectToolName =
  | "list_resources" | "search_library" | "lookup_curriculum"
  | "create_workspace" | "create_notebook" | "create_whiteboard"
  | "create_collaboration_room" | "create_support_report"
  | "create_creator_document" | "revise_creator_document" | "make_data_table" | "save_workspace_note" | "admin_summary" | "create_creative_template" | "make_chart" | "ask_paper" | "search_web_sources" | "search_music_catalog"

export function manualMediaIntent(text:string):"video"|"editing"|null {
  const n=normalizeIntent(text)
  if(/\bvideo studio\b/.test(n)&&/\b(?:abre|abrir|accede|donde|disponible|usar|usa|genera|crear)\b/.test(n))return "video"
  if(/\b(?:edita|editar|edicion|recorta|recortar|mezcla|mezclar|corta|cortar|monta|montar|ajusta|ajustar|elimina ruido|eliminar ruido)\b[^.!?\n]{0,100}\b(?:audio|video|multimedia|grabacion|pista sonora|clip)\b/.test(n))return "editing"
  if(/\b(?:crea|crear|genera|generar|haz|hacer|hagas|abre|abrir|entra|accede|convierte|transforma)\b[^.!?\n]{0,100}\b(?:video studio|video|animacion audiovisual)\b/.test(n)&&!/\b(?:guion|texto|idea|transcripcion|resumen|explicacion)\b/.test(n))return "video"
  return null
}
export function directIntent(message:string):DirectToolName|null{
  const n=normalizeIntent(message).replace(/^[¿¡\s]+/,"").trim()
  if(/^\s*(?:como|explica como|ensename a)\b/.test(n)||/\b(?:no|sin)\s+(?:crees|crear|genera|generar|guardes|guardar|reportes|reportar)\b/.test(n))return null
  const create=/\b(?:crea|crear|creame|genera|generar|generame|haz|hazme|hagas|hacer|prepara|preparar|abre un nuevo|nuevo)\b/
  const query=/\b(?:lista|listar|muestra|muestrame|consulta|consultar|busca|buscar|encuentra|que tengo|cuales son|que hay|revisa mis|ver mis)\b/
  if(/\b(?:guarda|guardar|almacena|almacenar|agrega|agregar)\b[^.!?]{0,150}\b(?:workspace|proyecto)\b/.test(n)&&/\b(?:nota|texto|apunte|respuesta|contenido|anterior)\b/.test(n)) return "save_workspace_note";
  if(query.test(n)&&/\b(?:panel administrativo|panel de administracion|estadisticas administrativas|estadisticas de eduai)\b/.test(n))return "admin_summary";
  if (/\b(?:reporta|reportar|registra|registrar)\s+(?:(?:una|un|esta|este)\s+)?(?:falla|problema|incidencia|error)\b/.test(n))return "create_support_report"
  if(/\b(?:grafica|graficar|grafica de|genera un grafico|crea un grafico|haz un grafico)\b/.test(n)&&(/\b(?:datos|barras|lineas)\b/.test(n)||/\b(?:y|f\(x\))\s*=/.test(n)))return "make_chart"
  if(create.test(n)){
    if(/\b(?:proyecto|carpeta)\b[^.!?\n]{0,70}\b(?:workspace|espacio de trabajo)\b|\bworkspace\b[^.!?\n]{0,70}\b(?:proyecto|carpeta)\b/.test(n))return "create_workspace"
    if(/\b(?:cuaderno|notebook)\b[^.!?\n]{0,60}\b(?:open eduai work|open work|workspace|trabajo|investigacion)\b/.test(n)||/\b(?:open eduai work|open work)\b[^.!?\n]{0,60}\b(?:cuaderno|notebook)\b/.test(n))return "create_notebook"
    if(/\b(?:plantilla|hoja)\b[^.!?]{0,70}\b(?:cuaderno creativo|cuaderno de dibujo)\b/.test(n))return "create_creative_template";
    if(/\b(?:pizarra|cuaderno digital interactivo|cuaderno interactivo)\b/.test(n))return "create_whiteboard"
    if(/\b(?:sala|espacio)\s+(?:de trabajo |de estudio )?(?:colaborativ[oa]|de colaboracion|colaboracion)\b/.test(n))return "create_collaboration_room"
    if(/\b(?:tabla de datos|tabla estadistica|tabla con datos)\b/.test(n))return "make_data_table"
    if(/\b(?:guia de trabajo|guia de estudio|guia de aprendizaje|hoja de trabajo|ficha de laboratorio|ticket de salida|lista de cotejo|pauta de correccion|rubrica|presentacion|mapa mental|linea de tiempo|glosario|tarjetas de estudio|flashcards|resumen cornell|cuento educativo|poster educativo)\b/.test(n))return "create_creator_document"
  }
  if(/\b(?:chatpaper|chat paper)\b/.test(n)&&/\b(?:analiza|analizar|pregunta|preguntar|resume|resumen|resumir|consulta)\b/.test(n)&&!/\b(?:mis documentos|mis archivos|mis papers)\b/.test(n))return "ask_paper";
  if(query.test(n)&&/\b(?:eduai music|catalogo de musica|catalogo musical)\b/.test(n))return "search_music_catalog";
  if(query.test(n)||/^(?:mis|mi)\s+/.test(n)){
    if(/\b(?:biblioteca|mineduc|curriculum nacional)\b/.test(n)&&/\b(?:libro|libros|textos? escolares?|material|recurso|recursos|biblioteca)\b/.test(n))return "search_library"
    if(/\b(?:mis|mi|guardad[oa]s?|propios?|en (?:la|el|mi|mis) (?:galeria|nube|repositorio|workspace|creator hub|biblioteca|pizarra|open eduai work))\b/.test(n)&&/\b(?:proyectos?|archivos?|documentos?|recursos?|imagen(?:es)?|galeria|planificaciones?|cuadernos?|formularios?|encuestas?|salas?|reportes?|fallas|incidencias|qr|workspace|repositorio|nube|creator hub|pizarra|open eduai work|plantillas?|cuaderno creativo)\b/.test(n))return "list_resources"
  }
  if(/\b(?:busca|buscar|encuentra|dame)\b[^.!?]{0,50}\b(?:fuentes|enlaces|paginas web|en la web)\b/.test(n))return "search_web_sources";
  if(/\b(?:busca|buscar|dame|muestra|consultar|consulta|lista|cual(?:es)? (?:es|son))\b/.test(n)&&/\b(?:oa(?:s)?|objetivos? de aprendizaje)\b/.test(n))return "lookup_curriculum"
  return null
}
