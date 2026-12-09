import fs from "node:fs"
import path from "node:path"

const root = process.cwd()
const failures = []
const read = (file) => fs.readFileSync(path.join(root, file), "utf8")
const exists = (file) => fs.existsSync(path.join(root, file))
const check = (condition, message) => { if (!condition) failures.push(message) }

const requiredFiles = [
  "app/pizarra-interactiva/page.tsx",
  "components/whiteboard/WhiteboardMathStudio.tsx",
  "app/api/whiteboard/notebooks/route.ts",
  "app/api/whiteboard/notebooks/[id]/route.ts",
  "supabase/migrations/202607260004_whiteboard_math_studio.sql",
  "scripts/whiteboard-template/rotation-upgrade.b64",
  "scripts/whiteboard-template/ai-visual-upgrade.b64",
  "scripts/whiteboard-template/layout-folders-upgrade.b64",
]

for (const file of requiredFiles) check(exists(file), `Falta el archivo requerido: ${file}`)

const page = read("components/whiteboard/WhiteboardMathStudio.tsx")
check(page.trimStart().startsWith('"use client"'),"La directiva client debe preceder a las importaciones")
for (const feature of [
  "Cuaderno digital interactivo",
  "shapes2d",
  "shapes3d",
  "graphs",
  "page-settings",
  "getUserMedia",
  "/api/agents/imagenes",
  "exportJson",
  "importMaterial",
  "exportPage",
  "reorder",
  "/api/whiteboard/notebooks",
  "panelOpen",
  "rotationX",
  "rotationY",
  "rotationZ",
  "plot3d",
  "parentId",
  "compileSeries",
  "GraphEditor",
  "EditableGraphArt",
  "normalizeGraphConfig",
  "freePlacement",
  "geometryMetrics",
  "CoordinateEditor",
  "Contenido interno",
  'data-object-properties="compact"',
  "PanelSection",
  "PanelAction",
  "Elementos matemáticos 3D",
  "Animación y reproducción",
  "sciencePanelGroups",
  'mode: "drag" | "resize" | "rotate"',
  'interaction.mode==="rotate"',
  "Arrastra para girar la figura o el gráfico",
  'data-shape-render="sphere-shell"',
  'data-graph-render="rotatable-3d"',
  'type AiVisualMode = "image" | "sticker"',
  'data-ai-visual-panel="compact"',
  "Imagen / Sticker IA",
  "Generar e insertar sticker",
  "transparentBackground: isSticker",
  "setAiPreview(imageUrl)",
  'data-whiteboard-layout="left-sidebar"',
  'data-whiteboard-sidebar="left"',
  'data-whiteboard-tools="left"',
  "const deletePage =",
  "const clearPage =",
  "Eliminar hoja",
  "Borrar todo",
  "Guardado en Supabase",
  "Carpeta de cuadernos",
  "Mis cuadernos",
]) check(page.includes(feature), `La pizarra digital no contiene: ${feature}`)

check(page.indexOf("topItems.map") >= 0 && page.indexOf("topItems.map") < page.indexOf("strokes.map((s)"), "Los trazos no se renderizan por encima de los objetos")
check(page.includes("useState(false), [zoom"), "El panel de herramientas no comienza cerrado")
check(page.includes('pointerEvents={interactive?"all":"none"}'), "Los objetos bloquean el dibujo cuando está activo el lápiz")
check(page.includes('onPointerDown={(e)=>beginItem(e,selected,"rotate")}'), "El botón Girar no inicia la rotación con el mouse")
check(page.includes("rotationX:original.rotationX-dy*.72"), "El arrastre vertical no modifica la rotación X")
check(page.includes("rotationY:original.rotationY+dx*.72"), "El arrastre horizontal no modifica la rotación Y")
check(page.includes("notebook.pages.length<=1"), "No se protege la eliminación de la única hoja")
check(page.includes("notebook.folder"), "La carpeta del cuaderno no se conserva en la interfaz")
check(!page.includes("Generar imagen para tus apuntes"), "El generador IA todavía usa el modal grande anterior")
check(!page.includes('setShowAi(true)} className="flex w-full'), "El botón antiguo del modal IA sigue presente")

for (const removedFeature of [
  "MathRenderer",
  "segmentStrokes",
  "runMath(\"solve\")",
  "Editar LaTeX",
]) check(!page.includes(removedFeature), `La interfaz aún depende de la función retirada: ${removedFeature}`)

// The old automatic solver remains removed; only the explicit practice action may call it.
check(page.includes("studioPractice:true"), "Falta la generación de ejercicios bajo demanda")
check(page.includes("generatePractice"), "Falta acción explícita para ejercicios IA")
const solve = read("app/api/whiteboard/solve/route.ts")
check(solve.includes('body?.studioPractice===true'), "Falta separación de práctica del solucionador anterior")
check(solve.includes('profile.ageBand!=="adult"') && solve.includes('!privacy.ai_generation'), "La práctica IA debe exigir edad y permiso")
check(solve.includes("equationSolution(model)"), "La respuesta IA debe calcularse localmente")
check((page.match(/<aside\b/g)||[]).length===1,"Debe existir un único panel lateral")
check(page.includes('data-whiteboard-toolbar="compact"'),"Falta barra compacta")
check(page.includes("sideTrail.current.pop()"),"Falta navegación hacia atrás")
check(page.includes('sideSection==="formula"'),"El editor de ecuaciones debe estar dentro del panel")
check(page.includes('sideSection==="page"'),"El diseño de página debe estar dentro del panel")
check(page.includes("ResizeObserver"),"Falta ajuste al ancho disponible")
check(!read("app/pizarra-interactiva/page.tsx").includes("mobileToolsButton"),"La vista móvil no debe duplicar el panel")
check(page.includes('isDoubleObjectTap(previousTap.current,tap)'),"Falta doble toque sobre el objeto")
check(page.includes("reopenObjectProperties(interaction.item.id)"),"El doble toque debe recuperar el objeto exacto")
check(page.includes("reopenObjectProperties(selected.id)"),"Falta acceso contextual a propiedades")
check(!page.includes('interaction.mode==="drag"&&isObjectTap'),"Los controles no deben impedir recuperar propiedades")
check(page.includes('openSide("properties")'),"Falta recuperar el panel de propiedades")
check(page.includes("editFormulaModel(selected.model,editFormulaDraft)"),"La edición debe modificar el objeto existente")
check(page.includes("gesture.moved") && page.includes("gesture.multi"),"Los arrastres no deben abrir el panel")
check(page.includes('sideSection==="lab"'),"Falta registro de laboratorio en el panel único")
check(page.includes('sideSection==="library"'),"Falta biblioteca científica")
check(page.includes("experimentGuide"),"Falta actividad guiada")
check(page.includes("if(classMode)return"),"El modo clase debe proteger los trazos")
const discovery=read("components/whiteboard/WhiteboardDiscovery.tsx")
check(page.includes("<WhiteboardToolMenu")&&page.includes("<WhiteboardWelcome"),"Falta menú descriptivo o recorrido inicial")
check(page.includes("client.auth.getUser()")&&page.includes("guideWasSeen(window.localStorage,user.id)"),"La bienvenida debe distinguir usuarios")
check(discovery.includes("showModal()")&&discovery.includes("MathInteractiveArt"),"Falta ventana accesible con vistas reales")
const panelControls=read("components/whiteboard/PanelControls.tsx")
check(panelControls.includes("<details")&&panelControls.includes("<summary"),"Los grupos deben usar controles desplegables accesibles")
check(panelControls.includes("onToggle")&&panelControls.includes("open={open}"),"Debe conservarse el estado de cada grupo durante la edición")
check(panelControls.includes("disabled={!value||disabled}"),"Seleccionar una opción no debe ejecutar una acción por sí sola")
check(page.includes('<PlaybackControls title="Animación y reproducción"')&&panelControls.includes("data-panel-playback"),"Falta el reproductor unificado visible")
check(page.includes('key={selected.id} data-object-properties="compact"'),"Cada objeto debe recuperar sus propiedades sin arrastrar estado de otro")
check(page.includes('title="Organizar objeto"')&&page.includes("deleteSelected"),"Deben conservarse las acciones de objeto")
const graphEditor=read("components/whiteboard/GraphWorkspace.tsx")
check(graphEditor.includes('title="Título y ejes"')&&graphEditor.includes('title="Escalas y cuadrícula"')&&graphEditor.includes('title="Series y datos"'),"Faltan grupos de edición de gráficos")
const teaching = read("components/whiteboard/TeachingTools.tsx")
check(page.includes('data-teaching-viewport="true"') && page.includes('<TeachingOverlay') && page.includes('<ClassroomTimer'), "Falta integración de herramientas docentes")
check(page.includes('dockBottom?"order-last":""'), "La barra debe poder bajar sin duplicarse")
check(page.includes('aria-label="Página anterior"') && page.includes('aria-label="Página siguiente"'), "Falta navegación en presentación")
check(page.includes('key={teachingTool+":"+page.id}'), "Las capas temporales no deben arrastrarse entre páginas")
check(teaching.includes('scrollRef.current?.scrollBy') && teaching.includes('setTimeout(() => setTrail([]), 900)'), "Falta desplazamiento o limpieza del láser")
check(teaching.includes('onLostPointerCapture') && teaching.includes('onPointerCancel'), "Las capas deben liberar gestos cancelados")
check(teaching.includes('deadline - Date.now()') && teaching.includes('clearInterval'), "El temporizador debe usar plazo real y limpiar su intervalo")
check(!/queueSave|updatePage|commit\(|localStorage|supabase/i.test(teaching), "Las herramientas de presentación no deben persistir ni editar objetos")

const notebooks = read("app/api/whiteboard/notebooks/route.ts")
check(notebooks.includes("whiteboard_notebooks"), "No existe persistencia de cuadernos")
check(notebooks.includes("whiteboard_pages"), "No existe persistencia de páginas")
check(notebooks.includes("blocks: Array.isArray(value.blocks)"), "La API no conserva objetos visuales del lienzo")
check(notebooks.includes('rpc("save_whiteboard_notebook"'), "La API debe guardar el cuaderno en una transacción")
const recovery = read("supabase/migrations/202612070002_whiteboard_storage_recovery.sql")
check(recovery.includes("jsonb_build_object('folder'"), "La transacción no conserva la carpeta")
check(recovery.includes("security invoker"), "El guardado debe conservar RLS")
check(notebooks.includes('select("id,title,active_page_id,settings,created_at,updated_at,whiteboard_pages(id)")'), "La API no carga la carpeta desde Supabase")

const notebookById = read("app/api/whiteboard/notebooks/[id]/route.ts")
check(notebookById.includes('select("id,title,active_page_id,settings,created_at,updated_at")'), "La apertura individual no carga la carpeta")
check(notebookById.includes("notebook.settings?.folder"), "La carpeta no se devuelve al abrir el cuaderno")

const proxy = read("proxy.ts")
check(proxy.includes('\"/pizarra-interactiva\"'), "La ruta de la pizarra no está protegida")

const migration = read("supabase/migrations/202607260004_whiteboard_math_studio.sql")
for (const table of ["whiteboard_notebooks", "whiteboard_pages"]) {
  check(migration.includes(table), `La migración no crea ${table}`)
}
check(migration.includes("settings jsonb"), "La tabla de cuadernos no dispone de metadatos para carpetas")

if (failures.length) {
  console.error("\nEduAI Digital Whiteboard: FAILED")
  failures.forEach((failure) => console.error(` - ${failure}`))
  process.exit(1)
}

console.log(`EduAI Digital Whiteboard: OK (${requiredFiles.length} archivos y controles críticos validados)`)
