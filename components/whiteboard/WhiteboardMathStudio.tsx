"use client"
import {simulationRecordText, backgroundInk, appendSimulationChanges} from "./journal-session"
import {eraseInk} from "./ink-eraser"
import {ClassPicker,ClassAgenda,ClassStage,ClassFlow,ClassTemplates,ClassUtilities} from "./ClassWorkspace"
import {ClassSummaryDialog} from "./ClassStatistics"
import {classResourcePreview as resolveClassResourcePreview,safeClassLink} from "./class-resource-preview"
import "./class-workspace.css"
import {NotebookAutosave,NotebookSaveError} from "./notebook-autosave"
import {readNotebookView,resolveNotebookView,notebookHref,chemistryHref,journalHref,classHistoryHref,replaceDestination,type NotebookView} from "./notebook-navigation"
import {classRunFromNotebook,createClassRun,syncClassPlanning,makeStep,pauseStep,stageNames,chileDate,classSchoolYear,type ClassDraft,type ClassRun,type ClassStep,type StageKind} from "./class-session"
import {currentNotebookKey,readLabLog,mergeLabLog,confirmLabLog} from "./lab-link"
import {phet,readEvents,type LabEvent} from "./lab-missions"
import {chemAction,orbitChem,crystals,materials} from "./chemistry"
import {strandModes} from "./nucleic-acids"
import { NotebookDictionary } from "./NotebookDictionary"
import { renderedSystems } from "./anatomy-image-catalog"
import { skeletalImageMode,skeletalPartAt } from "./skeletal-image-atlas"
import { WhiteboardToolMenu, WhiteboardWelcome } from "./WhiteboardDiscovery"
import { guideWasSeen, rememberGuide, type GuideSection, type GuideSubject } from "./whiteboard-guide"
import { createClient } from "@/lib/supabase/client"
import { cellPartsFor,cellImagePartAt,cellImagePartIndex,imageCell } from "./cell-image-atlas"
import { anatomyLayers, anatomyMask, anatomyRegions, toggleAnatomyLayer, anatomyFacts } from "./human-anatomy"
import { genotypes, inheritanceSummary, simulateInheritance, normalizeInheritanceLab, inheritanceCSV, type Counts } from "./inheritance-lab"

import { BiologyHotspots } from "./BiologyHotspots"
import { lungPoints, heartLandmarks, biologyPoints, layoutBiologyPoints } from "./biology-hotspots"
import { BiologyInformationPanel } from "./BiologyInformationPanel"
import { biologyStyleKinds, normalizeBiologyStyle } from "./biology-visuals"
import { sciencePanelGroups } from "./panel-catalog"
import { PanelSection, PanelAction, PlaybackControls } from "./PanelControls"
import { demonstrationTarget, demonstrationFrame, demonstrationDuration, demonstrationPercent, extendedBiologyKinds, biologyPlaybackDuration, biologyPlaybackFrame } from "./demo-playback"
import { EditableGraphArt, GraphEditor, CoordinateEditor } from "./GraphWorkspace"
import { normalizeGraphConfig, normalizeDimensions, geometryMetrics, geometryRatio, dimensionShapes, editableVertices, mathGroups, parseCoordinates, freePlacement, compileSeries, newSeries, type GraphConfig, type GeometryDimensions } from "./graph-workspace"
import SketchPanel, { Formula } from "./SketchPanel"
import { inkBounds, recognizeSketch } from "./sketch"
import { labResources, labNotesFields, normalizeLabNotes, experimentGuide } from "./advanced-science"
import { LabResultChart } from "./LabResultChart"
import { addMixDose, mixResult, densityMaterials, captureMeasurement, measurementsCsv, heatResult } from "./lab-measurements"
import { transferState, transferAction } from "./spatial-science"
import { moleculeNames, cellPartName } from "./science-quality"
import { scienceDefinitions, scienceDefinition } from "./science-models"
import { isDivision,divisionPhases } from "./division-timeline"
import { orbitCell, smartShape, mathTemplates, scienceTemplates, normalizeMath, pinchTransform, mathHandles, dragMathHandle, mathParameters, polygonMetrics, type MathModel } from "./smart-math"
import { parseDataset } from "./advanced-math"
import { isObjectTap, isDoubleObjectTap, tapMoved, type ObjectTap, type ObjectGesture } from "./object-gestures"
import { expressionModel, editableFormula, editFormulaModel } from "./math-expression"
import { MathInteractiveArt } from "./MathInteractiveArt"
import { center, edgeCount, extrudePolygon, getPolyhedron, solidFaces } from "./polyhedra"

import {
  ArrowLeft, BookOpen, Box, Brush, Camera, ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  Copy, Download, Eraser, Expand, FileJson, FileText, FolderOpen, Grid3X3, Highlighter, HelpCircle,
  Image as ImageIcon, Layers, LoaderCircle, Minimize2, MousePointer2, Palette, Plus, Redo2,
  RotateCw, Save, Settings, Shapes, Sparkles, Square, Trash2, Type, Undo2, Upload, X,
} from "lucide-react"
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"

const W = 1400
const H = 1050
const CURRENT = currentNotebookKey
const LIBRARY = "eduai-digital-whiteboard-library-v4"
const OLD_CURRENT = ["eduai-digital-whiteboard-current-v3", "eduai-whiteboard-math-current-v2", "eduai-whiteboard-current-notebook"]
const OLD_LIBRARY = ["eduai-digital-whiteboard-library-v3", "eduai-whiteboard-math-library-v2", "eduai-whiteboard-saved-notebooks"]
const button = "inline-flex h-9 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition disabled:opacity-35"

type Point = { x: number; y: number }
type Vec3 = { x: number; y: number; z: number }
type Stroke = { id: string; points: Point[]; color: string; width: number; opacity: number }
type Tool = "select" | "pen" | "marker" | "eraser" | "sketch" | "smart" | "formula"
type Background = "plain" | "ruled" | "grid" | "dots" | "black" | "blue"
type Tab = "background" | "2d" | "3d" | "graphs" | "media"
type AiVisualMode = "image" | "sticker"
type ShapeName = "extrusion" | "polygon" | "rectangle" | "square" | "circle" | "ellipse" | "triangle" | "diamond" | "pentagon" | "hexagon" | "star" | "line" | "arrow" | "vector" | "angle" | "cube" | "prism" | "pyramid" | "tetrahedron" | "triangular-prism" | "cylinder" | "cone" | "sphere"
type GraphName = "axes2d" | "axes3d" | "polar" | "number-line" | "science"
type Plot3DKind = "line" | "curve" | "surface" | "vector" | "points" | "solid"
type Base = { id: string; x: number; y: number; width: number; height: number; opacity: number; createdAt: string; parentId?: string | null }
type Rotation3D = { rotationX: number; rotationY: number; rotationZ: number }
type SolidMode = "solid" | "transparent" | "wireframe" | "separated" | "net"
type ShapeItem = Base & Rotation3D & { kind: "shape"; shape: ShapeName; stroke: string; fill: string; strokeWidth: number; solidMode?: SolidMode; unfolding?: number; showParts?: boolean; dimensions?: GeometryDimensions; sketchPoints?: Point[] }
type GraphItem = Base & Rotation3D & { kind: "graph"; graph: GraphName; fill: string; config?: GraphConfig }
type Plot3DItem = Base & { kind: "plot3d"; plot: Plot3DKind; color: string; strokeWidth: number; expression: string; coordinates?: number[][]; coefficients?: {a:number;b:number;c:number} }
type ImageItem = Base & { kind: "image"; src: string; alt: string }
type TextItem = Base & { kind: "text"; text: string; formula?: boolean; color: string; fontSize: number; fontWeight: number; align: "left" | "center" | "right" }
type Settings = { id: string; kind: "page-settings"; background: Background; createdAt: string }
type MathItem = Base & {kind:"math";model:MathModel}
type Item = ShapeItem | GraphItem | Plot3DItem | ImageItem | TextItem | MathItem
type Block = Item | Settings
type Page = { id: string; title: string; strokes: Stroke[]; blocks: Block[]; activeBlockId: string | null; canvasHeight: number; createdAt: string; updatedAt: string }
type Notebook = { localOwnerId?:string;localPending?:boolean; classRun?:ClassRun; labEvents?:LabEvent[]; id: string; title: string; folder: string; pages: Page[]; activePageId: string; createdAt: string; updatedAt: string; cloudSyncedAt?: string | null }
type Saved = { id: string; title: string; folder: string; pageCount: number; updatedAt: string; source: "cloud" | "local" }
type Interaction = { mode: "drag" | "resize" | "rotate" | "math-handle" | "vertex"; handle?:string; item: Item; start: Point; page: Page }

const backgrounds: { id: Background; label: string }[] = [
  { id: "plain", label: "Blanco" }, { id: "ruled", label: "Clásico" }, { id: "grid", label: "Cuadrícula" },
  { id: "dots", label: "Puntos" }, { id: "black", label: "Negro" }, { id: "blue", label: "Azul" },
]
const shapes2d: [ShapeName, string][] = [
  ["rectangle", "Rectángulo"], ["square", "Cuadrado"], ["circle", "Círculo"], ["ellipse", "Elipse"],
  ["triangle", "Triángulo"], ["diamond", "Rombo"], ["pentagon", "Pentágono"], ["hexagon", "Hexágono"],
  ["star", "Estrella"], ["line", "Recta"], ["arrow", "Flecha"], ["vector", "Vector"], ["angle", "Ángulo"],
]
const shapes3d: [ShapeName, string][] = [
  ["cube", "Cubo"], ["prism", "Prisma rectangular"], ["pyramid", "Pirámide"], ["tetrahedron", "Tetraedro"],
  ["triangular-prism", "Prisma triangular"], ["cylinder", "Cilindro"], ["cone", "Cono"], ["sphere", "Esfera"],
]
const graphs: [GraphName, string][] = [
  ["axes2d", "Plano cartesiano 2D"], ["axes3d", "Sistema de ejes 3D"], ["polar", "Plano polar"],
  ["number-line", "Recta numérica"], ["science", "Gráfico científico"],
]
const plotTemplates: [Plot3DKind, string, string][] = [
  ["line", "Recta 3D", "0"], ["curve", "Curva helicoidal", "0"], ["surface", "Superficie parabólica", "x^2+y^2"],
  ["vector", "Vector 3D", "0"], ["points", "Nube de puntos", "0"], ["solid", "Figura dentro", "0"],
]
const is3DShape = (shape: ShapeName) => shape === "extrusion" || shapes3d.some(([name]) => name === shape)
type SpatialShape = ShapeItem & {shape:"extrusion"|"cube"|"prism"|"pyramid"|"tetrahedron"|"triangular-prism"|"cylinder"|"cone"|"sphere"}
type SpatialGraph = GraphItem & {graph:"axes3d"}
const isContainer = (item: Item | null): item is SpatialShape | SpatialGraph => Boolean(item && ((item.kind === "shape" && is3DShape(item.shape)) || (item.kind === "graph" && item.graph === "axes3d")))
const isRotatable = (item: Item | null): item is SpatialShape | SpatialGraph => isContainer(item)
const now = () => new Date().toISOString()
function id() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16); return (c === "x" ? r : (r & 3) | 8).toString(16)
  })
}
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T
const number = (value: unknown, fallback: number) => Number.isFinite(value) ? Number(value) : fallback
function newPage(index: number): Page {
  const timestamp = now()
  return { id: id(), title: `Página ${index + 1}`, strokes: [], blocks: [{ id: id(), kind: "page-settings", background: "grid", createdAt: timestamp }], activeBlockId: null, canvasHeight: H, createdAt: timestamp, updatedAt: timestamp }
}
function newNotebook(): Notebook {
  const timestamp = now(), page = newPage(0)
  return { id: id(), title: "Mi cuaderno digital", folder: "Mis cuadernos", pages: [page], activePageId: page.id, createdAt: timestamp, updatedAt: timestamp, cloudSyncedAt: null }
}
function normalizeStroke(value: any, index: number): Stroke | null {
  if (!value || !Array.isArray(value.points)) return null
  const points = value.points.filter((p: any) => Number.isFinite(p?.x) && Number.isFinite(p?.y)).map((p: any) => ({ x: p.x, y: p.y }))
  return points.length ? { id: typeof value.id === "string" ? value.id : `s-${index}-${id()}`, points, color: typeof value.color === "string" ? value.color : "#0f172a", width: Math.max(1, number(value.width, 4)), opacity: Math.max(.1, Math.min(1, number(value.opacity, 1))) } : null
}
function normalizeSketchPoints(value: unknown): Point[] | undefined {
  if (!Array.isArray(value) || value.length < 2 || value.length > 32) return
  if (!value.every(point => Number.isFinite(point?.x) && Number.isFinite(point?.y) &&
    point.x >= 0 && point.x <= 1 && point.y >= 0 && point.y <= 1)) return
  return value.map(({ x, y }) => ({ x, y }))
}
function normalizeBlock(value: any): Block | null {
  if (!value || typeof value.id !== "string") return null
  if (value.kind === "page-settings") return { id: value.id, kind: "page-settings", background: backgrounds.some((b) => b.id === value.background) ? value.background : "grid", createdAt: value.createdAt || now() }
  const base = { id: value.id, x: number(value.x, 80), y: number(value.y, 80), width: Math.max(40, number(value.width, 260)), height: Math.max(40, number(value.height, 190)), opacity: Math.max(.1, Math.min(1, number(value.opacity, 1))), createdAt: value.createdAt || now(), parentId: typeof value.parentId === "string" ? value.parentId : null }
  if (value.kind === "math") { const model=normalizeMath(value.model); return model?{...base,width:Math.max(240,base.width),height:Math.max(180,base.height),kind:"math",model}:null }
  if (value.kind === "image" && typeof value.src === "string") return { ...base, kind: "image", src: value.src, alt: String(value.alt || "Imagen") }
  if (value.kind === "text") return { ...base, kind: "text", text: value.formula === true ? String(value.text || "").slice(0, 2000) : String(value.text || "Texto"), formula: value.formula === true, color: String(value.color || "#0f172a"), fontSize: Math.max(12, Math.min(100, number(value.fontSize, 32))), fontWeight: number(value.fontWeight, 500), align: ["left", "center", "right"].includes(value.align) ? value.align : "left" }
  if (value.kind === "shape" && (value.shape === "polygon" || value.shape === "extrusion" || [...shapes2d, ...shapes3d].some(([shape]) => shape === value.shape))) return { ...base, kind: "shape", shape: value.shape, stroke: String(value.stroke || "#2563eb"), fill: String(value.fill || "transparent"), strokeWidth: Math.max(1, Math.min(16, number(value.strokeWidth, 4))), rotationX: number(value.rotationX, 18), rotationY: number(value.rotationY, -24), rotationZ: number(value.rotationZ, 0),
    solidMode: ["solid", "transparent", "wireframe", "separated", "net"].includes(value.solidMode) ? value.solidMode : undefined,
    unfolding: Math.max(0, Math.min(1, number(value.unfolding, 0))),
    showParts: value.showParts === true, dimensions:normalizeDimensions(value.dimensions), sketchPoints: normalizeSketchPoints(value.sketchPoints) }
  if (value.kind === "graph" && graphs.some(([graph]) => graph === value.graph)) return { ...base, kind: "graph", width:Math.max(240,base.width),height:Math.max(value.graph==="number-line"?120:180,base.height),graph: value.graph, config:normalizeGraphConfig(value.graph,value.config), fill: String(value.fill || "#ffffff"), rotationX: number(value.rotationX, 28), rotationY: number(value.rotationY, -28), rotationZ: number(value.rotationZ, 0) }
  if (value.kind === "plot3d" && plotTemplates.some(([plot]) => plot === value.plot)) return { ...base, kind: "plot3d", x:0,y:0,plot: value.plot, color: String(value.color || "#7c3aed"), strokeWidth: Math.max(1, Math.min(12, number(value.strokeWidth, 4))), expression: String(value.expression || "x^2+y^2").slice(0,160), coordinates:Array.isArray(value.coordinates)?parseCoordinates(value.coordinates,3):undefined, coefficients:{a:Math.max(-100,Math.min(100,number(value.coefficients?.a,1))),b:Math.max(-100,Math.min(100,number(value.coefficients?.b,0))),c:Math.max(-100,Math.min(100,number(value.coefficients?.c,0)))} }
  return null
}
function normalizePage(value: any, index: number): Page | null {
  if (!value || typeof value !== "object") return null
  const timestamp = now()
  const strokes = Array.isArray(value.strokes) ? value.strokes.map(normalizeStroke).filter(Boolean) as Stroke[] : []
  const blocks = Array.isArray(value.blocks) ? value.blocks.map(normalizeBlock).filter(Boolean) as Block[] : []
  if (!blocks.some((b) => b.kind === "page-settings")) blocks.unshift({ id: id(), kind: "page-settings", background: "grid", createdAt: timestamp })
  const ids = new Set(blocks.filter((b): b is Item => b.kind !== "page-settings").map((b) => b.id))
  for (const block of blocks) if (block.kind !== "page-settings" && block.parentId && !ids.has(block.parentId)) block.parentId = null
  return { id: typeof value.id === "string" ? value.id : id(), title: String(value.title || `Página ${index + 1}`), strokes, blocks, activeBlockId: typeof value.activeBlockId === "string" && ids.has(value.activeBlockId) ? value.activeBlockId : null, canvasHeight: Math.max(H, number(value.canvasHeight, H)), createdAt: value.createdAt || timestamp, updatedAt: value.updatedAt || timestamp }
}
function normalizeNotebook(value: any): Notebook | null {
  if (!value || typeof value !== "object") return null
  let pages = Array.isArray(value.pages) ? value.pages.map(normalizePage).filter(Boolean) as Page[] : []
  if (!pages.length && Array.isArray(value.strokes)) { const p = normalizePage({ id: id(), title: "Página 1", strokes: value.strokes, blocks: [] }, 0); if (p) pages = [p] }
  if (!pages.length) return null
  const stored=Array.isArray(value.pages)?value.pages.flatMap((p:any)=>Array.isArray(p?.blocks)?p.blocks.filter((b:any)=>b?.kind==="page-settings"&&Array.isArray(b.labEvents)):[])[0]?.labEvents:undefined
  return { localOwnerId:typeof value.localOwnerId==="string"?value.localOwnerId:undefined,localPending:value.localPending===true,classRun:classRunFromNotebook(value),labEvents:readEvents(value.labEvents??stored),id: typeof value.id === "string" ? value.id : id(), title: String(value.title || "Mi cuaderno digital"), folder: String(value.folder || "Mis cuadernos"), pages, activePageId: typeof value.activePageId === "string" && pages.some((p) => p.id === value.activePageId) ? value.activePageId : pages[0].id, createdAt: value.createdAt || now(), updatedAt: value.updatedAt || now(), cloudSyncedAt: typeof value.cloudSyncedAt === "string" ? value.cloudSyncedAt : null }
}
function wireNotebook(snapshot:Notebook){
 return {...snapshot,localPending:undefined,classRun:undefined,labEvents:undefined,pages:snapshot.pages.map((page,i)=>i?page:{...page,blocks:page.blocks.map(block=>block.kind==="page-settings"?{...block,labEvents:snapshot.labEvents,classRun:snapshot.classRun}:block)})}
}
function firstLocal(keys: string[]) { for (const key of keys) { const value = localStorage.getItem(key); if (value) return value } return null }
function localLibrary(): Notebook[] {
  try { const parsed = JSON.parse(localStorage.getItem(LIBRARY) || firstLocal(OLD_LIBRARY) || "[]"); return Array.isArray(parsed) ? parsed.map(normalizeNotebook).filter(Boolean) as Notebook[] : [] } catch { return [] }
}
// Archive before replacing the current pointer. Never silently evict old/unsynced notebooks.
function hasNewerLocal(notebook:Notebook){try{const entries=JSON.parse(localStorage.getItem(LIBRARY)||firstLocal(OLD_LIBRARY)||"[]");return Array.isArray(entries)&&entries.some((entry:any)=>entry?.id===notebook.id&&entry.localOwnerId===notebook.localOwnerId&&Date.parse(entry.updatedAt)>Date.parse(notebook.updatedAt))}catch{return false}}
function saveLocal(notebook:Notebook,requireArchive=false,makeCurrent=true){
 let archived=false,current=false
 try{
  const raw=localStorage.getItem(LIBRARY)||firstLocal(OLD_LIBRARY)||"[]"
  const entries:unknown=JSON.parse(raw)
  if(Array.isArray(entries)){
   const previous=entries.filter((entry:any)=>entry?.id!==notebook.id)
   localStorage.setItem(LIBRARY,JSON.stringify([notebook,...previous]))
   archived=true
  }
 }catch{}
 if(makeCurrent&&(!requireArchive||archived)){try{localStorage.setItem(CURRENT,JSON.stringify(notebook));current=true}catch{}}
 if(archived||current)confirmLabLog(notebook.id,notebook.labEvents??[])
 return requireArchive?archived:archived||current
}
const itemsOf = (page: Page) => page.blocks.filter((b): b is Item => b.kind !== "page-settings")
const backgroundOf = (page: Page): Background => (page.blocks.find((b): b is Settings => b.kind === "page-settings")?.background || "grid")
const poly = (sides: number, w: number, h: number, rotation = -Math.PI / 2) => Array.from({ length: sides }, (_, i) => { const a = rotation + i * Math.PI * 2 / sides; return `${w / 2 + Math.cos(a) * (w / 2 - 5)},${h / 2 + Math.sin(a) * (h / 2 - 5)}` }).join(" ")
const star = (w: number, h: number) => Array.from({ length: 10 }, (_, i) => { const r = (i % 2 ? .22 : .47) * Math.min(w, h), a = -Math.PI / 2 + i * Math.PI / 5; return `${w / 2 + Math.cos(a) * r},${h / 2 + Math.sin(a) * r}` }).join(" ")
const radians = (degrees: number) => degrees * Math.PI / 180
function rotate3D(point: Vec3, rotation: Rotation3D): Vec3 {
  const rx = radians(rotation.rotationX), ry = radians(rotation.rotationY), rz = radians(rotation.rotationZ)
  let { x, y, z } = point
  ;[y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)]
  ;[x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)]
  ;[x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)]
  return { x, y, z }
}
function project3D(point: Vec3, width: number, height: number, rotation: Rotation3D): Point {
  const p = rotate3D(point, rotation), perspective = 4.4 / Math.max(1.4, 4.4 - p.z), scale = Math.min(width, height) * .26
  return { x: width / 2 + p.x * scale * perspective, y: height / 2 - p.y * scale * perspective }
}
const segment = (a: Vec3, b: Vec3, w: number, h: number, rotation: Rotation3D) => { const p1 = project3D(a, w, h, rotation), p2 = project3D(b, w, h, rotation); return { p1, p2 } }
function PolyhedronArt({ item, model }: { item: ShapeItem; model: NonNullable<ReturnType<typeof getPolyhedron>> }) {
  const { width, height, stroke, strokeWidth, fill, solidMode = "solid", showParts } = item
  const unfold = solidMode === "net" && item.shape !== "extrusion" ? item.unfolding ?? 1 : 0
  const faces = solidFaces(model, unfold, solidMode === "separated" ? .85 : 0)
  const rotation = {
    rotationX: item.rotationX * (1 - unfold),
    rotationY: item.rotationY * (1 - unfold),
    rotationZ: item.rotationZ * (1 - unfold),
  }
  const projected = faces.map((face, index) => ({
    index,
    vertices: face.map(vertex => rotate3D(vertex, rotation)),
  }))
  const vertices = projected.flatMap(face => face.vertices)
  const left = Math.min(...vertices.map(vertex => vertex.x))
  const right = Math.max(...vertices.map(vertex => vertex.x))
  const bottom = Math.min(...vertices.map(vertex => vertex.y))
  const top = Math.max(...vertices.map(vertex => vertex.y))
  const margin = Math.min(18, width * .18, height * .18)
  const scale = Math.min((width - 2 * margin) / Math.max(.000001,right - left), (height - 2 * margin) / Math.max(.000001,top - bottom))
  const point = (vertex: Vec3) => ({
    x: width / 2 + (vertex.x - (left + right) / 2) * scale,
    y: height / 2 - (vertex.y - (bottom + top) / 2) * scale,
  })
  const visibleVertices = new Set<number>()
  const ordered = projected.sort((a, b) => center(a.vertices).z - center(b.vertices).z)
  const colors = ["#bfdbfe", "#93c5fd", "#dbeafe", "#e0e7ff", "#a5b4fc", "#c7d2fe"]
  return <g aria-label="Poliedro interactivo">
    {ordered.map(({ index, vertices }) => {
      const polygon = vertices.map(point)
      const centroid = point(center(vertices))
      const u=vertices[1],v=vertices[2],o=vertices[0],nx=(u.y-o.y)*(v.z-o.z)-(u.z-o.z)*(v.y-o.y),ny=(u.z-o.z)*(v.x-o.x)-(u.x-o.x)*(v.z-o.z),nz=(u.x-o.x)*(v.y-o.y)-(u.y-o.y)*(v.x-o.x),length=Math.hypot(nx,ny,nz)||1,light=Math.max(.48,Math.min(1,.75+.25*(-.35*nx+.55*ny+.75*nz)/length)),faceColor=fill==="transparent"?colors[index%colors.length]:fill
      return <g key={index}>
        <polygon
          points={polygon.map(vertex => `${vertex.x},${vertex.y}`).join(" ")}
          fill={solidMode === "wireframe" ? "none" : faceColor}
          fillOpacity={solidMode === "transparent" ? .23 : 1}
          style={solidMode==="solid"||solidMode==="separated"?{filter:`brightness(${light})`}:undefined}
          stroke={stroke}
          strokeWidth={Math.max(1,strokeWidth*.65)}
          strokeLinejoin="round"
        />
        {showParts && <text x={centroid.x} y={centroid.y} textAnchor="middle" dominantBaseline="central"
          fontSize={12} fontWeight={700} fill="#0f172a" stroke="white" strokeWidth={3} paintOrder="stroke">
          {index + 1}
        </text>}
      </g>
    })}
    {showParts && ordered.slice().reverse().flatMap(({ index, vertices }) => vertices.map((vertex, localIndex) => {
      const id = model.faces[index][localIndex]
      const p = point(vertex)
      if (solidMode !== "net" && solidMode !== "separated") {
        if (visibleVertices.has(id)) return null
        visibleVertices.add(id)
      }
      return <g key={`${index}-${id}`}>
        <circle cx={p.x} cy={p.y} r={3} fill={stroke} stroke="white" />
        <text x={p.x + 5} y={p.y - 5} fontSize={11} fontWeight={700}
          fill="#0f172a" stroke="white" strokeWidth={3} paintOrder="stroke">
          {id < 26 ? String.fromCharCode(65 + id) : `V${id + 1}`}
        </text>
      </g>
    }))}
  </g>
}

function shapeModel(item: ShapeItem) {
  const model=item.shape === "extrusion" && item.sketchPoints?extrudePolygon(item.sketchPoints):getPolyhedron(item.shape)
  const d=item.dimensions
  if(!model||!d)return model
  if(item.shape==="prism")return {...model,vertices:model.vertices.map(p=>({x:p.x*d.a/2.7,y:p.y*d.b/2,z:p.z*d.c/2}))}
  if(item.shape==="pyramid")return {...model,vertices:model.vertices.map(p=>({x:p.x*d.a/2,y:p.y*d.a/2,z:p.z*d.b/2}))}
  return model
}

function ShapeArt({ item }: { item: ShapeItem }) {
  const { width:w,height:h,stroke,fill,strokeWidth:sw,shape }=item
  const ratio=item.dimensions?geometryRatio(shape,item.dimensions):null
  if(ratio&&!item.sketchPoints){const iw=Math.max(1,w-10),ih=Math.max(1,h-10),dw=Math.min(iw,ih*ratio)+10,dh=Math.min(ih,iw/ratio)+10;if(Math.abs(dw-w)>.01||Math.abs(dh-h)>.01)return <g transform={`translate(${(w-dw)/2} ${(h-dh)/2})`}><ShapeArt item={{...item,width:dw,height:dh,dimensions:undefined}}/></g>}
  const p={fill,stroke,strokeWidth:sw,vectorEffect:"non-scaling-stroke" as const}
  if (item.sketchPoints && ["polygon", "line", "vector"].includes(shape)) {
    const points = item.sketchPoints.map(point => ({ x: point.x * w, y: point.y * h }))
    if (shape === "polygon") return <g>
      <polygon points={points.map(({x, y}) => `${x},${y}`).join(" ")} {...p} />
      {item.showParts && points.map(({x, y}, index) => <g key={index}>
        <circle cx={x} cy={y} r={4} fill={stroke} />
        <text x={x+6} y={y-6} fontSize={13} fill={stroke}>{index+1}</text>
      </g>)}
    </g>
    const [a, b] = points
    const angle = Math.atan2(b.y-a.y, b.x-a.x) * 180 / Math.PI
    return <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
      {shape === "vector" && <path d="M -13 -7 L 0 0 L -13 7" transform={`translate(${b.x} ${b.y}) rotate(${angle})`} />}
    </g>
  }
  if(["rectangle","square"].includes(shape)){const side=Math.min(w,h)-10,ww=shape==="square"?side:w-10,hh=shape==="square"?side:h-10;return <rect x={(w-ww)/2} y={(h-hh)/2} width={ww} height={hh} rx={0}{...p}/>}
  if(["circle","ellipse"].includes(shape))return <ellipse cx={w/2} cy={h/2} rx={(shape==="circle"?Math.min(w,h):w)/2-5} ry={(shape==="circle"?Math.min(w,h):h)/2-5}{...p}/>
  if(shape==="triangle")return <polygon points={`${w/2},5 ${w-5},${h-5} 5,${h-5}`}{...p}/>
  if(shape==="diamond")return <polygon points={`${w/2},5 ${w-5},${h/2} ${w/2},${h-5} 5,${h/2}`}{...p}/>
  if(["pentagon","hexagon"].includes(shape)){const side=Math.min(w,h);return <g transform={`translate(${(w-side)/2} ${(h-side)/2})`}><polygon points={poly(shape==="pentagon"?5:6,side,side)}{...p}/></g>}
  if(shape==="star")return <polygon points={star(w,h)}{...p}/>
  if(["line","arrow","vector"].includes(shape))return <g fill="none" stroke={stroke} strokeWidth={sw} vectorEffect="non-scaling-stroke"><line x1={8} y1={h*.58} x2={w-8} y2={h*.58}/>{shape!=="line"&&<polyline points={`${w-35},${h*.42} ${w-8},${h*.58} ${w-35},${h*.74}`}/>} {shape==="vector"&&<text x={w*.45} y={h*.42} fill={stroke} stroke="none" fontSize={26} fontWeight={800}>v⃗</text>}</g>
  if(shape==="angle")return <g fill="none" stroke={stroke} strokeWidth={sw}><polyline points={`${w*.12},${h*.82} ${w*.5},${h*.38} ${w*.9},${h*.78}`}/><path d={`M ${w*.35} ${h*.58} A ${w*.2} ${h*.2} 0 0 1 ${w*.66} ${h*.57}`}/></g>

  const tint=fill==="transparent"?"#bfdbfe":fill
  const gradientId=`solid-gradient-${item.id}`, sphereId=`sphere-gradient-${item.id}`
  const point=(value:Vec3)=>{const d=item.dimensions;if(d&&(shape==="cylinder"||shape==="cone")){const factor=d.b/(2*d.a)*(shape==="cylinder"?.88/.82:.92/.93),den=Math.max(1,factor);value={x:value.x/den,y:value.y*factor/den,z:value.z/den}}return segment(value,value,w,h,item).p1}
  const path=(points:Vec3[])=>points.map((value,index)=>{const q=point(value);return `${index?"L":"M"} ${q.x.toFixed(2)} ${q.y.toFixed(2)}`}).join(" ")
  const edge=(a:Vec3,b:Vec3,key:string|number,dashed=false)=>{const {p1,p2}=segment(a,b,w,h,item);return <line key={key} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={stroke} strokeWidth={sw} strokeDasharray={dashed?"8 7":undefined} strokeLinecap="round" vectorEffect="non-scaling-stroke"/>}
  const loop=(points:Vec3[],key:string,opacity=1)=> <path key={key} d={path([...points,points[0]])} fill="none" stroke={stroke} strokeWidth={Math.max(1.2,sw*(opacity<1?.55:.78))} strokeOpacity={opacity} vectorEffect="non-scaling-stroke"/>

  const model = shapeModel(item)
  if (model) return <PolyhedronArt item={item} model={model} />
  if (shape === "extrusion" || shape === "polygon") return null
  if(shape==="cylinder"){
    const ring=(y:number)=>Array.from({length:49},(_,i)=>{const angle=i*Math.PI*2/48;return{x:Math.cos(angle)*.88,y,z:Math.sin(angle)*.88}})
    const top=ring(.82),bottom=ring(-.82)
    return <g><defs><linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={.72}/><stop offset=".55" stopColor={tint} stopOpacity={.3}/><stop offset="1" stopColor={stroke} stopOpacity={.14}/></linearGradient></defs><path d={path([...top,...bottom.slice().reverse(),top[0]])} fill={`url(#${gradientId})`} opacity={.7}/>{loop(top,"top")}{loop(bottom,"bottom")}{[0,6,12,18,24,30,36,42].map((i)=>edge(top[i],bottom[i],`side-${i}`,i>18&&i<42))}</g>
  }
  if(shape==="cone"){
    const base=Array.from({length:49},(_,i)=>{const angle=i*Math.PI*2/48;return{x:Math.cos(angle)*.92,y:-.78,z:Math.sin(angle)*.92}}),apex:Vec3={x:0,y:1.08,z:0}
    return <g><defs><linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={.75}/><stop offset=".55" stopColor={tint} stopOpacity={.3}/><stop offset="1" stopColor={stroke} stopOpacity={.15}/></linearGradient></defs><path d={path([apex,...base,apex])} fill={`url(#${gradientId})`} opacity={.72}/>{loop(base,"base")}{[0,8,16,24,32,40].map((i)=>edge(apex,base[i],`ray-${i}`,i>16&&i<40))}</g>
  }
  const latitudes=[-.72,-.42,0,.42,.72].map((latitude)=>Array.from({length:49},(_,i)=>{const angle=i*Math.PI*2/48,r=Math.cos(latitude);return{x:r*Math.cos(angle),y:Math.sin(latitude),z:r*Math.sin(angle)}}))
  const meridians=Array.from({length:8},(_,m)=>{const azimuth=m*Math.PI/8;return Array.from({length:49},(_,i)=>{const angle=-Math.PI/2+i*Math.PI/48;return{x:Math.cos(angle)*Math.cos(azimuth),y:Math.sin(angle),z:Math.cos(angle)*Math.sin(azimuth)}})})
  return <g data-shape-render="sphere-shell"><defs><radialGradient id={sphereId} cx="35%" cy="28%" r="72%"><stop offset="0" stopColor="#fff" stopOpacity={.92}/><stop offset=".42" stopColor={tint} stopOpacity={.38}/><stop offset="1" stopColor={stroke} stopOpacity={.2}/></radialGradient></defs><circle cx={w/2} cy={h/2} r={Math.min(w,h)*.43} fill={`url(#${sphereId})`} stroke={stroke} strokeWidth={sw}/>{latitudes.map((points,index)=>loop(points,`lat-${index}`,index===2?.9:.48))}{meridians.map((points,index)=><path key={`meridian-${index}`} d={path(points)} fill="none" stroke={stroke} strokeWidth={Math.max(1,sw*.52)} strokeOpacity={index%2?.38:.68}/>) }<ellipse cx={w*.39} cy={h*.34} rx={Math.min(w,h)*.1} ry={Math.min(w,h)*.055} fill="#fff" opacity={.36} transform={`rotate(-28 ${w*.39} ${h*.34})`}/></g>
}
function GraphArt({ item }: { item: GraphItem }) {
  const {width:w,height:h,graph}=item
  if(graph!=="axes3d")return <EditableGraphArt config={normalizeGraphConfig(graph,item.config)} kind={graph} width={w} height={h} id={item.id}/>
  if(graph==="axes3d"){
    const config=normalizeGraphConfig(graph,item.config),extent=config.extent3d
    const lines:{a:Vec3;b:Vec3;color:string;width:number;opacity:number;dash?:string}[]=[]
    for(let i=-4;i<=4;i++){const t=i/4;lines.push({a:{x:-1,y:0,z:t},b:{x:1,y:0,z:t},color:"#93c5fd",width:1.3,opacity:.7},{a:{x:t,y:0,z:-1},b:{x:t,y:0,z:1},color:"#93c5fd",width:1.3,opacity:.7},{a:{x:-1,y:t,z:0},b:{x:1,y:t,z:0},color:"#bbf7d0",width:1,opacity:.42},{a:{x:t,y:-1,z:0},b:{x:t,y:1,z:0},color:"#bbf7d0",width:1,opacity:.42},{a:{x:0,y:-1,z:t},b:{x:0,y:1,z:t},color:"#fecaca",width:1,opacity:.34},{a:{x:0,y:t,z:-1},b:{x:0,y:t,z:1},color:"#fecaca",width:1,opacity:.34})}
    const cube: [Vec3,Vec3][]=[];const c=[-1,1]
    for(const y of c)for(const z of c)cube.push([{x:-1,y,z},{x:1,y,z}])
    for(const x of c)for(const z of c)cube.push([{x,y:-1,z},{x,y:1,z}])
    for(const x of c)for(const y of c)cube.push([{x,y,z:-1},{x,y,z:1}])
    const axes:[Vec3,Vec3,string,string][]=[[{x:-1.28,y:0,z:0},{x:1.38,y:0,z:0},"#ef4444",config.xLabel.toUpperCase()],[{x:0,y:-1.28,z:0},{x:0,y:1.38,z:0},"#16a34a",config.zLabel.toUpperCase()],[{x:0,y:0,z:1.28},{x:0,y:0,z:-1.38},"#2563eb",config.yLabel.toUpperCase()]]
    return <g data-graph-render="rotatable-3d" fill="none"><defs><radialGradient id={`graph-origin-${item.id}`}><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#6366f1"/></radialGradient></defs>{config.grid&&lines.map((line,index)=>{const{p1,p2}=segment(line.a,line.b,w,h,item);return <line key={index} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={line.color} strokeWidth={line.width} strokeOpacity={line.opacity}/>})}{cube.map(([a,b],index)=>{const{p1,p2}=segment(a,b,w,h,item);return <line key={`cube-${index}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#64748b" strokeWidth={1.6} strokeOpacity={.52} strokeDasharray={index%3===0?"7 6":undefined}/>})}{axes.map(([a,b,color,label])=>{const{p1,p2}=segment(a,b,w,h,item);return <g key={label}><line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={color} strokeWidth={4.2} strokeLinecap="round"/><circle cx={p2.x} cy={p2.y} r={5} fill={color}/><text x={p2.x+8} y={p2.y-8} fill={color} fontWeight={900} fontSize={17}>{label}</text></g>})}<text x={w/2} y={20} fontSize={15} textAnchor="middle" fill="#0f172a" fontWeight={700}>{config.title||"Sistema de coordenadas 3D"}</text><text x={w/2} y={h-9} textAnchor="middle" fontSize={11} fill="#475569">Rango común: −{extent} a {extent}</text><circle cx={w/2} cy={h/2} r={7} fill={`url(#graph-origin-${item.id})`} stroke="#fff" strokeWidth={2}/></g>
  }
  return null
}

function Plot3DArt({ item, parent }: { item: Plot3DItem; parent: GraphItem }) {
  const w = parent.width, h = parent.height, rotation = parent, extent=normalizeGraphConfig("axes3d",parent.config).extent3d, project = (p: Vec3) => project3D({x:p.x/extent,y:p.z/extent,z:-p.y/extent},w,h,rotation), color = item.color, sw = item.strokeWidth
  if (item.plot === "line" || item.plot === "vector") { const rows=item.coordinates?.length===2?item.coordinates:[[-1,-.7,-.5],[1,.8,.75]],a=project({x:rows[0][0],y:rows[0][1],z:rows[0][2]}),b=project({x:rows[1][0],y:rows[1][1],z:rows[1][2]}); return <g fill="none" stroke={color} strokeWidth={sw}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />{item.plot === "vector" && <polyline points={`${b.x-18},${b.y-5} ${b.x},${b.y} ${b.x-8},${b.y+17}`} />}</g> }
  if (item.plot === "curve") { const points = Array.from({ length: 90 }, (_, i) => { const t = -Math.PI * 2 + i * Math.PI * 4 / 89; return project({ x: Math.cos(t) * .72, y: t / (Math.PI * 2) * .9, z: Math.sin(t) * .72 }) }); return <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={color} strokeWidth={sw} /> }
  if (item.plot === "points") { return <g fill={color}>{(item.coordinates??Array.from({ length:22 },(_,i)=>[Math.sin(i*7.1)*.95,Math.cos(i*4.7)*.85,Math.sin(i*2.3)*.8])).map(([x,y,z],i)=>{const p=project({x,y,z}); return <circle key={i} cx={p.x} cy={p.y} r={4.5} /> })}</g> }
  if (item.plot === "solid") { const vertices = [{x:-.5,y:-.5,z:-.5},{x:.5,y:-.5,z:-.5},{x:.5,y:.5,z:-.5},{x:-.5,y:.5,z:-.5},{x:-.5,y:-.5,z:.5},{x:.5,y:-.5,z:.5},{x:.5,y:.5,z:.5},{x:-.5,y:.5,z:.5}], edges: [number, number][] = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]; return <g fill="none" stroke={color} strokeWidth={sw}>{edges.map(([a,b],i) => { const p=project(vertices[a]), q=project(vertices[b]); return <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} /> })}</g> }
  let fn:(x:number,y:number)=>number
  try{const evaluate=compileSeries({...newSeries("function"),expression:item.expression,...item.coefficients},true);fn=(x,y)=>{const z=evaluate(x,y);return Number.isFinite(z)&&Math.abs(z)<=extent?z:NaN}}catch{return <text x={w/2} y={h/2} fontSize={16} textAnchor="middle" fill="#b91c1c">Expresión inválida</text>}
  const lines: Point[][] = []
  for (let row = 0; row <= 10; row++) { const y = extent*(-1 + row * .2); lines.push(Array.from({ length: 31 }, (_, i) => { const x = extent*(-1 + i * 2 / 30); return project({ x, y, z: fn(x,y) }) })) }
  for (let column = 0; column <= 10; column++) { const x = extent*(-1 + column * .2); lines.push(Array.from({ length: 31 }, (_, i) => { const y = extent*(-1 + i * 2 / 30); return project({ x, y, z: fn(x,y) }) })) }
  return <g fill="none" stroke={color} strokeWidth={Math.max(1.2, sw * .55)} strokeOpacity={.92}>{lines.map((line,i) => <path key={i} d={line.reduce((d,p,j)=>Number.isFinite(p.x)&&Number.isFinite(p.y)?d+((j&&Number.isFinite(line[j-1].x)&&Number.isFinite(line[j-1].y))?" L ":" M ")+p.x+" "+p.y:d,"")} />)}</g>
}
function BackgroundLayer({ background, height, lesson=false }: { background: Background; height: number; lesson?:boolean }) {
  const base = background === "black" ? "#0b1220" : background === "blue" ? "#0b2a52" : "#fff", dark = background === "black" || background === "blue"
  return <g><rect width={W} height={height} fill={base} />{background === "ruled" && <>{Array.from({ length: Math.ceil(height / 38) }, (_, i) => <line key={i} x1={0} y1={(i + 1) * 38} x2={W} y2={(i + 1) * 38} stroke="#bfdbfe" />)}<line x1={90} y1={0} x2={90} y2={height} stroke="#fda4af" strokeWidth={2} /></>}{(background === "grid" || dark) && <>{Array.from({ length: 51 }, (_, i) => <line key={`v${i}`} x1={i * 28} y1={0} x2={i * 28} y2={height} stroke={dark ? (background === "black" ? "#1e293b" : "#17467a") : lesson?"#d5e5fa":"#e2e8f0"} />)}{Array.from({ length: Math.ceil(height / 28) }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 28} x2={W} y2={i * 28} stroke={dark ? (background === "black" ? "#1e293b" : "#17467a") : lesson?"#d5e5fa":"#e2e8f0"} />)}</>}{background === "dots" && Array.from({ length: Math.ceil(height / 30) }, (_, r) => Array.from({ length: 47 }, (_, c) => <circle key={`${r}-${c}`} cx={c * 30 + 15} cy={r * 30 + 15} r={1.5} fill="#94a3b8" />))}</g>
}
function fileData(file: File) { return new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => typeof r.result === "string" ? resolve(r.result) : reject(new Error("Archivo inválido")); r.onerror = () => reject(r.error); r.readAsDataURL(file) }) }
async function compress(src: string) { if (!src.startsWith("data:image/")) return src; return new Promise<string>((resolve) => { const image = new Image(); image.onload = () => { const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight)), canvas = document.createElement("canvas"); canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale)); const ctx = canvas.getContext("2d"); if (!ctx) return resolve(src); ctx.drawImage(image, 0, 0, canvas.width, canvas.height); resolve(canvas.toDataURL("image/jpeg", .8)) }; image.onerror = () => resolve(src); image.src = src }) }

export default function WhiteboardMathStudio() {
  const shellRef=useRef<HTMLDivElement>(null),svgRef = useRef<SVGSVGElement>(null), scrollRef = useRef<HTMLDivElement>(null), imageRef = useRef<HTMLInputElement>(null), importRef = useRef<HTMLInputElement>(null), videoRef = useRef<HTMLVideoElement>(null), streamRef = useRef<MediaStream | null>(null), pendingImageParent = useRef<string | null>(null)
  const [notebook, setNotebook] = useState<Notebook>(() => newNotebook()), [tool, setTool] = useState<Tool>("pen"), [color, setColor] = useState("#0f172a"), [width, setWidth] = useState(5), [activeStrokes, setActiveStrokes] = useState<Stroke[]>([]), [interaction, setInteraction] = useState<Interaction | null>(null), [undoStack, setUndoStack] = useState<Page[]>([]), [redoStack, setRedoStack] = useState<Page[]>([]), [tab, setTab] = useState<Tab>("background"), [panelOpen, setPanelOpen] = useState(false), [zoom, setZoom] = useState(.85), [expanded, setExpanded] = useState(false), [cloud, setCloud] = useState<"idle" | "saving" | "synced" | "local" | "error">("idle"), [showLibrary, setShowLibrary] = useState(false), [saved, setSaved] = useState<Saved[]>([]), [libraryLoading, setLibraryLoading] = useState(false), [showAi, setShowAi] = useState(false), [aiPrompt, setAiPrompt] = useState(""), [aiStyle, setAiStyle] = useState("educational"), [aiLoading, setAiLoading] = useState(false), [aiError, setAiError] = useState(""), [aiMode, setAiMode] = useState<AiVisualMode>("image"), [aiPreview, setAiPreview] = useState(""), [camera, setCamera] = useState(false), [cameraError, setCameraError] = useState(""), [exporting, setExporting] = useState(false), [customExpression, setCustomExpression] = useState("sin(x)+cos(y)")
  const [eraserMode,setEraserMode]=useState<"ink"|"objects">("ink"),[eraserTarget,setEraserTarget]=useState<string|null>(null),[eraserRadius,setEraserRadius]=useState(12),[eraserCursor,setEraserCursor]=useState<Point|null>(null),[erasedPreview,setErasedPreview]=useState<Stroke[]|null>(null),[eraserWarning,setEraserWarning]=useState("")
  const activeStroke=activeStrokes[0]??null
  const page = useMemo(() => notebook.pages.find((p) => p.id === notebook.activePageId) || notebook.pages[0], [notebook]), items = useMemo(() => itemsOf(page), [page]), itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]), selected = items.find((i) => i.id === page.activeBlockId) || null, background = backgroundOf(page), strokes = [...(erasedPreview??page.strokes), ...activeStrokes]
  const childrenOf = useCallback((parentId: string) => items.filter((item) => item.parentId === parentId), [items])
  const topItems = useMemo(() => items.filter((item) => !item.parentId || !itemMap.has(item.parentId)), [items, itemMap])
  const absolutePosition = useCallback((item: Item) => { let x = item.x, y = item.y, parentId = item.parentId, guard = 0; while (parentId && guard++ < 12) { const parent = itemMap.get(parentId); if (!parent) break; x += parent.x; y += parent.y; parentId = parent.parentId } return { x, y } }, [itemMap])
  const [sideSection,setSideSection]=useState<"menu"|"notebook"|"page"|"insert"|"subject"|"content"|"formula"|"properties"|"style"|"lab"|"library">("menu")

  const [recording,setRecording]=useState<Record<string,{run:string;notebookId:string}>>({})
  const [pageMenu,setPageMenu]=useState(false)
  const recordSimulation=(item:MathItem,enabled:boolean)=>{
    const definition=scienceDefinition(item.model.type);if(!definition)return
    const run=enabled?id():recording[item.id]?.run;if(!run)return
    const event:LabEvent={v:2,id:6,key:enabled?"sim-start":"sim-end",simulation:item.model.type,run,at:Date.now(),text:simulationRecordText(item.model)}
    setRecording(previous=>{const next={...previous};if(enabled)next[item.id]={run,notebookId:notebook.id};else delete next[item.id];return next})
    setNotebook(n=>({...n,labEvents:[...(n.labEvents??[]),event],updatedAt:now()}))
  }
  const [subject,setSubject]=useState<"Matemática"|"Física"|"Química"|"Biología">("Matemática")
  const [modelSearch,setModelSearch]=useState("")
  const [fitWidth,setFitWidth]=useState(true),[fitPage,setFitPage]=useState(false),[classSummaryOpen,setClassSummaryOpen]=useState(false)
  const [entryChoice,setEntryChoice]=useState(false),[entryPrevious,setEntryPrevious]=useState<Notebook|null>(null),[accountId,setAccountId]=useState(""),[presentation,setPresentation]=useState(false),[compactControls,setCompactControls]=useState(false),[classDetailsOpen,setClassDetailsOpen]=useState(true),[scrollPercent,setScrollPercent]=useState(0)
  const previousView=useRef<{agenda:boolean;utilities:boolean;panel:boolean;details:boolean}|null>(null),fullscreenOwned=useRef(false),railPointer=useRef<{id:number;y:number;top:number}|null>(null)
  const [lessonMode,setLessonMode]=useState(false),[classLocked,setClassLocked]=useState(false),[classAgendaOpen,setClassAgendaOpen]=useState(true),[classPicker,setClassPicker]=useState(false),[initialPlanning,setInitialPlanning]=useState(""),[syncPlanning,setSyncPlanning]=useState(false)
  const [classUtilitiesOpen,setClassUtilitiesOpen]=useState(true),[classEditRequest,setClassEditRequest]=useState(0),[classResourcePreview,setClassResourcePreview]=useState<{url:string;revision:number}|null>(null),[classObjective,setClassObjective]=useState(false)
  const classMode=lessonMode&&classLocked
  const activeClass=notebook.classRun,activeStep=activeClass?.steps.find(s=>s.id===page.id)
  const currentView:NotebookView={book:notebook.id,page:page.id,mode:lessonMode&&activeClass?"class":"notebook",locked:classLocked}
  const journalUrl=journalHref(currentView)
  const updateScrollPercent=()=>{const el=scrollRef.current;if(el)setScrollPercent(el.scrollHeight>el.clientHeight?Math.round(el.scrollTop/(el.scrollHeight-el.clientHeight)*100):0)}
  const scrollNotebook=(direction:number)=>{const el=scrollRef.current;if(el)el.scrollBy({top:direction*Math.max(120,el.clientHeight*.7),behavior:"auto"})}
  const primaryScrollToCanvas=()=>{const el=scrollRef.current,svg=svgRef.current;if(el&&svg)el.scrollTop+=svg.getBoundingClientRect().top-el.getBoundingClientRect().top-8}
  const leavePresentation=()=>{setPresentation(false);setCompactControls(false);const before=previousView.current;previousView.current=null;if(before){setClassAgendaOpen(before.agenda);setClassUtilitiesOpen(before.utilities);setPanelOpen(before.panel);setClassDetailsOpen(before.details)}if(fullscreenOwned.current&&document.fullscreenElement===shellRef.current)void document.exitFullscreen?.().catch(()=>{});fullscreenOwned.current=false}
  const enterPresentation=()=>{if(busy())return;previousView.current={agenda:classAgendaOpen,utilities:classUtilitiesOpen,panel:panelOpen,details:classDetailsOpen};setPresentation(true);setCompactControls(true);setClassAgendaOpen(false);setClassUtilitiesOpen(false);setPanelOpen(false);setClassDetailsOpen(false);setClassLocked(false);setTouchMode(m=>m==="navigation"?"multi":m);const el=shellRef.current;if(el?.requestFullscreen&&!document.fullscreenElement){void el.requestFullscreen().then(()=>{fullscreenOwned.current=true},()=>{})}}
  useEffect(()=>{if(!presentation)return;const onFullscreen=()=>{if(fullscreenOwned.current&&!document.fullscreenElement)leavePresentation()};const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape"&&!document.fullscreenElement){e.preventDefault();leavePresentation()}};document.addEventListener("fullscreenchange",onFullscreen);window.addEventListener("keydown",onKey);return()=>{document.removeEventListener("fullscreenchange",onFullscreen);window.removeEventListener("keydown",onKey)}},[presentation])
  useEffect(()=>{const wide=window.matchMedia("(min-width:1024px)").matches;setClassAgendaOpen(wide);setClassUtilitiesOpen(wide);setClassSummaryOpen(false)},[notebook.id])
  useEffect(()=>{setClassEditRequest(0);setClassResourcePreview(null);setClassObjective(false)},[page.id])
  const [welcomeOpen,setWelcomeOpen]=useState(false)
  const welcomeUser=useRef(""),welcomeDismissed=useRef(false)
  useEffect(()=>{let alive=true;try{const client=createClient();void client.auth.getUser().then(({data:{user}})=>{if(!alive||!user)return;welcomeUser.current=user.id;if(!welcomeDismissed.current&&!guideWasSeen(window.localStorage,user.id))setWelcomeOpen(true)}).catch(()=>{})}catch{}return()=>{alive=false}},[])
  const dismissWelcome=()=>{welcomeDismissed.current=true;try{rememberGuide(window.localStorage,welcomeUser.current)}catch{}setWelcomeOpen(false)}
  const sideTrail=useRef<(typeof sideSection)[]>([])
  const goSide=(section:typeof sideSection)=>{if(section===sideSection)return;sideTrail.current=[...sideTrail.current.slice(-8),sideSection];setSideSection(section)}
  const openSide=(section:typeof sideSection)=>{goSide(section);setPanelOpen(true)}
  const toggleSide=(section:typeof sideSection)=>{if(panelOpen&&sideSection===section)setPanelOpen(false);else openSide(section)}
  const backSide=()=>setSideSection(sideTrail.current.pop()||"menu")
  const exploreWelcome=(section:GuideSection,subject?:GuideSubject)=>{dismissWelcome();setClassLocked(false);if(subject){setSubject(subject);setModelSearch("");sideTrail.current=["menu","insert"];setSideSection("subject");setPanelOpen(true)}else openSide(section)}
  useEffect(()=>{if(!fitWidth||!scrollRef.current)return;const el=scrollRef.current;const resize=()=>{const width=(el.clientWidth-20)/W;const height=(el.clientHeight-20)/Math.max(1,page.canvasHeight);setZoom(Math.max(fitPage ? .001 : .18,Math.min(1.35,width,fitPage?height:Infinity)))};const observer=new ResizeObserver(resize);observer.observe(el);resize();return()=>observer.disconnect()},[fitWidth,fitPage,page.canvasHeight])
  useEffect(()=>{if(!panelOpen)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setPanelOpen(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[panelOpen])
  const sketchStart = useRef<Point | null>(null)
  const [directTouch,setDirectTouch]=useState(true)
  const smartIds=useRef<{pageId:string;ids:string[]}>({pageId:"",ids:[]})
  const [touchLimit,setTouchLimit]=useState(40),[hardwareContacts,setHardwareContacts]=useState(0)
  const [touchMode,setTouchMode]=useState<"multi"|"single"|"navigation">("multi"),[touchSettings,setTouchSettings]=useState(false),[contactCount,setContactCount]=useState(0)
  const contactLimit=touchMode==="single"?1:Math.min(touchLimit,hardwareContacts||40)
  useEffect(()=>{if(!touchSettings)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setTouchSettings(false)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[touchSettings])
  useEffect(()=>{setHardwareContacts(Math.max(0,navigator.maxTouchPoints||0))},[])
  const inkPointers=useRef(new Map<number,{stroke:Stroke;tool:Tool}>()),finishedInk=useRef<Stroke[]>([]),inkPage=useRef<Page|null>(null),inkFrame=useRef<number|null>(null)
  const eraserGesture=useRef<{pointer:number;page:Page;last:Point;strokes:Stroke[];overflow:boolean;objectId?:string;clientStart?:Point;moved?:boolean}|null>(null)
  const objectPointers=useRef(new Map<number,{interaction:Interaction;gesture:ObjectGesture;point:Point}>())
  const objectBatch=useRef<{page:Page;changed:boolean;multi:boolean}|null>(null)
  const pinches=useRef(new Map<string,{ids:[number,number];item:Item;start:[Point,Point]}>())
  const previousTap=useRef<ObjectTap|null>(null),sketchPointer=useRef<number|null>(null)
  const navPointers=useRef(new Map<number,Point>())
  const navigation=useRef<{distance:number;zoom:number;x:number;y:number;left:number;top:number;sheetTop:number;sheetLeft:number}|null>(null)
  const countContacts=()=>setContactCount(Number(!!eraserGesture.current)+inkPointers.current.size+objectPointers.current.size+navPointers.current.size+(sketchPointer.current===null?0:1))
  const busy=()=>!!eraserGesture.current||inkPointers.current.size>0||objectPointers.current.size>0||navPointers.current.size>0||sketchPointer.current!==null
  const previewInk=()=>{if(inkFrame.current!==null)return;inkFrame.current=requestAnimationFrame(()=>{inkFrame.current=null;setActiveStrokes([...finishedInk.current,...Array.from(inkPointers.current.values(),v=>v.stroke)])})}
  useEffect(()=>{
    previousTap.current=null
    setActiveStrokes([]);setErasedPreview(null);setEraserCursor(null);setEraserTarget(null);setEraserWarning("");setInteraction(null);setContactCount(0)
    return ()=>{
      const ids=[...(eraserGesture.current?[eraserGesture.current.pointer]:[]),...inkPointers.current.keys(),...objectPointers.current.keys(),...navPointers.current.keys(),...(sketchPointer.current===null?[]:[sketchPointer.current])]
      eraserGesture.current=null;inkPointers.current.clear();finishedInk.current=[];inkPage.current=null
      objectPointers.current.clear();objectBatch.current=null;pinches.current.clear()
      navPointers.current.clear();navigation.current=null;sketchPointer.current=null;sketchStart.current=null
      if(inkFrame.current!==null){cancelAnimationFrame(inkFrame.current);inkFrame.current=null}
      const svg=svgRef.current
      for(const pointerId of ids)if(svg?.hasPointerCapture(pointerId))svg.releasePointerCapture(pointerId)
    }
  },[page.id,tool,eraserMode])
  const formulaIds=useRef<{pageId:string;ids:string[]}>({pageId:"",ids:[]})
  const formulaRequest=useRef<AbortController|null>(null)
  const [formulaDraft,setFormulaDraft]=useState(""),[formulaStatus,setFormulaStatus]=useState(""),[formulaBusy,setFormulaBusy]=useState(false)
  const formulaModel=useMemo(()=>expressionModel(formulaDraft),[formulaDraft])
  const [editFormulaDraft,setEditFormulaDraft]=useState(""),[editFormulaError,setEditFormulaError]=useState("")
  const savedFormula=selected?.kind==="math"?editableFormula(selected.model):null
  useEffect(()=>{setEditFormulaDraft(savedFormula??"");setEditFormulaError("")},[selected?.id,savedFormula])
  useEffect(()=>{formulaIds.current={pageId:page.id,ids:[]};setFormulaDraft("");setFormulaStatus("");setFormulaBusy(false);return()=>{formulaRequest.current?.abort();formulaRequest.current=null}},[page.id])
  const animationFrame=useRef<number|null>(null)
  const [foldPreview,setFoldPreview]=useState<{id:string;amount:number}|null>(null)
  const demoFrame=useRef<number|null>(null)
  const [mathDemo,setMathDemo]=useState<{id:string;model:MathModel;percent?:number}|null>(null)
  const [demoSpeed,setDemoSpeed]=useState(1),[demoPlaying,setDemoPlaying]=useState(false)
  const [bioDuration,setBioDuration]=useState(15)
  const [lungModes,setLungModes]=useState<Record<string,MathModel["lungView"]>>({})
  const [cardiacModes,setCardiacModes]=useState<Record<string,Pick<MathModel,"heartView"|"heartCase">>>({})
  const [acidId,setAcidId]=useState<string|null>(null)
  const [calvinId,setCalvinId]=useState<string|null>(null)
  const [showBioPoints,setShowBioPoints]=useState(true),[bioInfo,setBioInfo]=useState<{objectId:string;pointId:string}|null>(null)
  const demoProgress=useRef(0)
  const pauseMathDemo=()=>{if(demoFrame.current!==null)cancelAnimationFrame(demoFrame.current);demoFrame.current=null;setDemoPlaying(false)}
  const stopMathDemo=useCallback(()=>{if(demoFrame.current!==null)cancelAnimationFrame(demoFrame.current);demoFrame.current=null;demoProgress.current=0;setDemoPlaying(false);setMathDemo(null)},[])
  useEffect(()=>{stopMathDemo();return()=>{if(demoFrame.current!==null)cancelAnimationFrame(demoFrame.current);demoFrame.current=null}},[page.id,selected,stopMathDemo])
  const runMathDemo=(resume=false)=>{
    if(selected?.kind!=="math")return
    if(!resume)stopMathDemo();else if(demoFrame.current!==null)cancelAnimationFrame(demoFrame.current)
    const model=selected.model,objectId=selected.id
    const target=demonstrationTarget(model)
    if(!target)return
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){setMathDemo({id:objectId,model:demonstrationFrame(model,target,1)});demoProgress.current=1;setDemoPlaying(false);return}
    const fluid=scienceDefinition(model.type)?.subject==="Química"||["photosynthesis","mitosis","meiosis","punnett","dna"].includes(model.type)
    const extended=extendedBiologyKinds.has(model.type),duration=extended?biologyPlaybackDuration(bioDuration)/(model.type==="digestion"&&model.bioStyle!=="schematic"?demoSpeed:1):demonstrationDuration(model,demoSpeed),offset=resume&&demoProgress.current<1?demoProgress.current:0,start=performance.now()-offset*duration;let last=0;setDemoPlaying(true)
    const tick=(now:number)=>{const t=Math.max(0,Math.min(1,(now-start)/duration));demoProgress.current=t;if(now-last>=(fluid?24:extended?25:45)||t===1){last=now;setMathDemo({id:objectId,model:extended?biologyPlaybackFrame(model,target,t*duration,duration,demoSpeed):demonstrationFrame(model,target,t),percent:Math.round(t*100)})}if(t<1)demoFrame.current=requestAnimationFrame(tick);else {demoFrame.current=null;setDemoPlaying(false)}}
    demoFrame.current=requestAnimationFrame(tick)
  }
  useEffect(()=>{setFoldPreview(null);return()=>{if(animationFrame.current!==null){cancelAnimationFrame(animationFrame.current);animationFrame.current=null}}},[page.id])
  const [sketchBox, setSketchBox] = useState<{ pageId: string; bounds: ReturnType<typeof inkBounds> } | null>(null)
  const [inkSelection, setInkSelection] = useState<{ pageId: string; ids: Set<string> } | null>(null)
  const selectedInk = useMemo(() => inkSelection?.pageId === page.id
    ? page.strokes.filter(stroke => inkSelection.ids.has(stroke.id))
    : [], [inkSelection, page.id, page.strokes])
  const sketch = useMemo(() => recognizeSketch(selectedInk.map(stroke => stroke.points)), [selectedInk])
  const vector = useMemo(() => selectedInk.slice(0, 16)
    .map(stroke => recognizeSketch([stroke.points]))
    .filter(candidate => candidate?.kind === "line")
    .reduce<Point[] | undefined>((longest, candidate) => {
      const points = candidate?.points
      const length = (p: Point[]) => Math.hypot(p[1].x-p[0].x, p[1].y-p[0].y)
      return points && (!longest || length(points) > length(longest)) ? points : longest
    }, undefined), [selectedInk])
  const updatePage = useCallback((pageId: string, fn: (p: Page) => Page) => setNotebook(n=>{
    const current=n.pages.find(p=>p.id===pageId);if(!current)return n
    const next=fn(current),events:LabEvent[]=[]
    for(const block of next.blocks){if(block.kind!=="math")continue;const active=recording[block.id];if(!active||active.notebookId!==n.id)continue
      const before=current.blocks.find(b=>b.id===block.id)
      if(before?.kind!=="math"||JSON.stringify(before.model)===JSON.stringify(block.model))continue
      const text=simulationRecordText(block.model)
      if(text!==simulationRecordText(before.model))events.push({v:2,id:6,key:"sim-change",at:Date.now(),run:active.run,simulation:block.model.type,text})
    }
    return {...n,pages:n.pages.map(p=>p.id===pageId?next:p),labEvents:events.length?appendSimulationChanges(n.labEvents??[],events):n.labEvents,updatedAt:now()}
  }), [recording])
  const noHistory = useCallback((fn: (p: Page) => Page) => updatePage(notebook.activePageId, (p) => ({ ...fn(p), updatedAt: now() })), [notebook.activePageId, updatePage])
  const commit = useCallback((fn: (p: Page) => Page) => { const previous = clone(page), next = { ...fn(clone(page)), updatedAt: now() }; setUndoStack((s) => [...s.slice(-79), previous]); setRedoStack([]); updatePage(page.id, () => next) }, [page, updatePage])
  const point = useCallback((event: ReactPointerEvent<SVGSVGElement | SVGGElement | SVGRectElement>) => { const svg = svgRef.current; if (!svg) return { x: 0, y: 0 }; const p = svg.createSVGPoint(); p.x = event.clientX; p.y = event.clientY; const m = svg.getScreenCTM()?.inverse(), result = m ? p.matrixTransform(m) : p; return { x: result.x, y: result.y } }, [])
  const origin=()=>{const scroll=scrollRef.current,svg=svgRef.current,scale=svg?svg.clientWidth/W:1;const top=scroll&&svg?scroll.getBoundingClientRect().top-svg.getBoundingClientRect().top:0;return {x:100,y:Math.max(80,top/(scale||1)+80)}}

  const [hydrated, setHydrated] = useState(false)
  useEffect(() => {let alive=true;async function hydrate(){
    try{
      const params=new URLSearchParams(window.location.search),requested=readNotebookView(window.location.search),planning=params.get("planning")
      const owner=(await createClient().auth.getUser().catch(()=>null))?.data.user?.id||""
      if(alive)setAccountId(owner)
      const raw=localStorage.getItem(CURRENT)||firstLocal(OLD_CURRENT);let restored:Notebook|null=null
      try{restored=raw?normalizeNotebook(JSON.parse(raw)):localLibrary().find(n=>!(n.localOwnerId||n.classRun?.ownerId)||(n.localOwnerId||n.classRun?.ownerId)===owner)||null}catch(e){if(!requested.book)throw e}
      if(requested.book){
        const local=restored?.id===requested.book?restored:localLibrary().find(n=>n.id===requested.book)||null
        if(params.has("classNotebook")||!local){
          const response=await fetch("/api/whiteboard/notebooks/"+encodeURIComponent(requested.book),{cache:"no-store"})
          if(!response.ok)throw Error("No se pudo abrir el cuaderno solicitado.")
          const remote=normalizeNotebook((await response.json()).notebook)
          if(!remote||remote.id!==requested.book)throw Error("Cuaderno incompatible.")
          restored=local&&(local.localPending||local.updatedAt>remote.updatedAt)?local:remote
        }else restored=local
      }
      if(restored&&(restored.localOwnerId||restored.classRun?.ownerId)&&(restored.localOwnerId||restored.classRun?.ownerId)!==owner){if(requested.book)throw Error("No puedes abrir un cuaderno de otra cuenta.");restored=localLibrary().find(n=>(n.localOwnerId||n.classRun?.ownerId)===owner&&!!owner)||null}
      if(restored&&owner&&(requested.book||requested.page||planning))restored={...restored,localOwnerId:owner}
      if(!alive)return
      if(restored){
        const view=resolveNotebookView(requested,restored)
        setNotebook({...restored,activePageId:view.page,labEvents:mergeLabLog(restored.id,restored.labEvents??[])})
        setLessonMode(view.mode==="class");setClassLocked(view.locked)
      }else if(owner)setNotebook(n=>({...n,localOwnerId:owner}))
      setHydrated(true)
      if(!requested.book&&!requested.page&&!planning){setEntryPrevious(restored);setEntryChoice(true)}
      if(planning){setInitialPlanning(planning);setClassPicker(true)}
    }catch(e){if(alive)setSaveError(e instanceof Error?e.message:"No se pudo recuperar el cuaderno.")}
  }void hydrate();return()=>{alive=false}},[])
  useEffect(()=>{if(!hydrated||entryChoice||window.location.pathname!=="/pizarra-interactiva")return;const url=notebookHref(currentView);if(window.location.pathname+window.location.search!==url)window.history.replaceState(window.history.state,"",url)},[hydrated,entryChoice,notebook.id,page.id,lessonMode,classLocked])
  function saveBeforeNavigation(){
    if(busy()||!hydrated||entryChoice)return false
    const snapshot={...notebook,localOwnerId:notebook.localOwnerId||accountId||undefined,labEvents:mergeLabLog(notebook.id,notebook.labEvents??[])}
    if(hasNewerLocal(snapshot)||!saveLocal(snapshot,true)){setSaveError("No se pudo conservar el cuaderno en el historial local. Libera espacio o exporta una copia antes de crear otro.");return false}
    queueSave(snapshot,0)
    return true
  }
  function enterLaboratory(){if(notebook.classRun){void openSavedRoute(chemistryHref(currentView));return}if(saveBeforeNavigation())window.location.assign(chemistryHref(currentView))}
  function exitNotebook(){if(notebook.classRun&&hydrated){void openSavedRoute("/dashboard");return}if(!hydrated||saveBeforeNavigation())replaceDestination("/dashboard")}
  function openClassHistory(){void openSavedRoute(classHistoryHref(currentView))}
  useEffect(()=>{
    if(!hydrated)return
    function restoreLog(){
      const log=readLabLog()
      if(!log || log.id!==notebook.id)return
      setNotebook(previous=>previous.id===log.id && log.events.length>(previous.labEvents?.length??0)
        ?{...previous,labEvents:log.events,updatedAt:now()}:previous)
    }
    window.addEventListener("pageshow",restoreLog)
    return ()=>window.removeEventListener("pageshow",restoreLog)
  },[hydrated,notebook.id])
  const [saveError,setSaveError]=useState("")
  const currentNotebook=useRef(notebook),currentOwner=useRef(accountId),lastAutoNotebook=useRef<Notebook|null>(null),retriedArchived=useRef(false),saveReady=useRef(false),localFailed=useRef(false)
  currentNotebook.current=notebook;currentOwner.current=accountId
  saveReady.current=hydrated&&!entryChoice
  const autosave=useRef<NotebookAutosave<Notebook>|null>(null)
  if(!autosave.current)autosave.current=new NotebookAutosave(
    async snapshot=>{
     if(!snapshot.localOwnerId)throw new NotebookSaveError("Inicia sesión para sincronizar la copia local.",false)
     if(hasNewerLocal(snapshot))throw new NotebookSaveError("Existe una copia local más reciente. Abre el cuaderno guardado antes de volver a sincronizar.",false)
     const response=await fetch("/api/whiteboard/notebooks",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({notebook:wireNotebook(snapshot)}),signal:AbortSignal.timeout(30000)})
     const data=await response.json().catch(()=>null)
     if(!response.ok)throw new NotebookSaveError(data?.error||"No se pudo sincronizar el cuaderno.",response.status===408||response.status===429||response.status>=500)
    },
    (snapshot,status,message)=>{
      if(status==="synced"&&!hasNewerLocal(snapshot))saveLocal({...snapshot,localPending:false,cloudSyncedAt:now()},false,saveReady.current&&currentNotebook.current.id===snapshot.id)
      if(!saveReady.current||currentNotebook.current.id!==snapshot.id)return
      setCloud(status);setSaveError(message)
      if(status==="error")localFailed.current=true
      if(status==="local"||status==="synced")localFailed.current=false
    }
  )
  const queueSave=useCallback((snapshot:Notebook,delay:number)=>{
    const owned={...snapshot,localOwnerId:snapshot.localOwnerId||currentOwner.current||undefined,localPending:true}
    if(hasNewerLocal(owned)){setSaveError("Hay una copia local más reciente. No se ha reemplazado ni sincronizado.");setCloud("local");return -1}
    const local=saveLocal(owned,false,currentNotebook.current.id===owned.id)
    return autosave.current!.put(owned,local,delay)
  },[])
  useEffect(()=>{
    if(!hydrated||entryChoice||interaction||activeStroke||lastAutoNotebook.current===notebook)return
    lastAutoNotebook.current=notebook
    queueSave({...notebook,localOwnerId:notebook.localOwnerId||accountId||undefined},900)
  },[hydrated,entryChoice,notebook,queueSave,interaction,activeStroke,accountId])
  useEffect(()=>{if(!hydrated||entryChoice||!accountId||retriedArchived.current)return;retriedArchived.current=true;let delay=3000;for(const pending of localLibrary()){if(pending.id!==notebook.id&&pending.localOwnerId===accountId&&pending.localPending){autosave.current!.put(pending,true,delay);delay+=3000}}},[hydrated,entryChoice,accountId,notebook.id])
  useEffect(()=>{
    const retry=()=>autosave.current?.retryAll()
    const persist=()=>{if(!saveReady.current)return;const snapshot={...currentNotebook.current,localOwnerId:currentNotebook.current.localOwnerId||currentOwner.current||undefined,localPending:autosave.current?.isDirty(currentNotebook.current.id)??currentNotebook.current.localPending};if(hasNewerLocal(snapshot)||!saveLocal(snapshot))localFailed.current=true}
    const warn=(e:BeforeUnloadEvent)=>{persist();if(localFailed.current){e.preventDefault();e.returnValue=""}}
    const hidden=()=>{if(document.visibilityState==="hidden")persist()}
    window.addEventListener("online",retry);window.addEventListener("pagehide",persist);window.addEventListener("beforeunload",warn);document.addEventListener("visibilitychange",hidden)
    return()=>{window.removeEventListener("online",retry);window.removeEventListener("pagehide",persist);window.removeEventListener("beforeunload",warn);document.removeEventListener("visibilitychange",hidden);saveReady.current=false;autosave.current?.clearTimers()}
  },[])
  const [journalOpening,setJournalOpening]=useState(false)
  async function openJournal(){return openSavedRoute(journalUrl)}
  async function openSavedRoute(destination:string){
    if(journalOpening||busy()||!hydrated||entryChoice)return
    const snapshot={...notebook,labEvents:mergeLabLog(notebook.id,notebook.labEvents??[]),localOwnerId:notebook.localOwnerId||accountId||undefined}
    if(hasNewerLocal(snapshot)||!saveLocal(snapshot,true)){setSaveError("No se pudo guardar el cuaderno antes de salir; puede existir una copia local más reciente.");return}
    setJournalOpening(true)
    const revision=queueSave(snapshot,0)
    try{
      const synced=await autosave.current!.flush(snapshot.id,revision)
      if(!synced||!autosave.current!.isCurrent(snapshot.id,revision)){setSaveError("Se conserva una copia local. Espera la sincronización o vuelve a intentarlo si has editado el cuaderno.");return}
      window.location.assign(destination)
    }finally{setJournalOpening(false)}
  }
  useEffect(() => () => streamRef.current?.getTracks().forEach(track => track.stop()), [])
  useEffect(() => { if (camera && videoRef.current && streamRef.current) { videoRef.current.srcObject = streamRef.current; void videoRef.current.play().catch(() => undefined) } }, [camera])

  useEffect(()=>{
    if(tool!=="smart"||activeStroke||interaction||smartIds.current.pageId!==page.id||!smartIds.current.ids.length)return
    const recent=page.strokes.filter(stroke=>smartIds.current.ids.includes(stroke.id))
    if(!recent.length)return
    const timer=setTimeout(()=>{
      const candidate=smartShape(recent.map(stroke=>stroke.points))
      if(!candidate)return
      const bounds=inkBounds(recent.map(stroke=>stroke.points))
      const x=Math.max(0,bounds.x-8),y=Math.max(0,bounds.y-8),width=Math.max(60,bounds.width+16),height=Math.max(60,bounds.height+16)
      const base={id:id(),x,y,width,height,opacity:1,createdAt:now(),parentId:null,rotationX:18,rotationY:-24,rotationZ:0}
      const converted:Item=candidate.kind==="axes"?{...base,kind:"graph",graph:"axes2d",fill:"#ffffff"}:{...base,kind:"shape",shape:candidate.kind==="cube"?"cube":candidate.kind==="ellipse"?"ellipse":"polygon",stroke:recent[0].color,strokeWidth:Math.min(8,recent[0].width),fill:"transparent",sketchPoints:candidate.points?.map(p=>({x:(p.x-x)/width,y:(p.y-y)/height}))}
      const removed=new Set(recent.map(stroke=>stroke.id))
      smartIds.current={pageId:page.id,ids:[]}
      commit(p=>({...p,strokes:p.strokes.filter(stroke=>!removed.has(stroke.id)),blocks:[...p.blocks,converted],activeBlockId:converted.id}))
    },850)
    return ()=>clearTimeout(timer)
  },[tool,page,activeStroke,interaction,commit])
  const addMath=(model:MathModel)=>{const o=origin(),normalized=normalizeMath(model);if(!normalized)return;const item:MathItem={id:id(),kind:"math",model:normalized,...o,width:560,height:350,opacity:1,createdAt:now(),parentId:null};addItem(item);if(scienceDefinition(normalized.type)&&!busy()&&window.confirm("¿Deseas activar la bitácora de esta simulación?"))recordSimulation(item,true)}
  const recognizeFormula=async()=>{
    if(formulaBusy||activeStroke||interaction)return
    const ids=formulaIds.current.pageId===page.id?formulaIds.current.ids:[]
    const recent=page.strokes.filter(stroke=>ids.includes(stroke.id))
    if(!recent.length){setFormulaStatus("Primero escribe la fórmula con la herramienta Fórmula manuscrita.");return}
    if(recent.length>64){setFormulaStatus("Escribe una sola fórmula de hasta 64 trazos.");return}
    const controller=new AbortController()
    formulaRequest.current?.abort();formulaRequest.current=controller
    setFormulaBusy(true);setFormulaStatus("Reconociendo…")
    const timer=setTimeout(()=>controller.abort(),25000)
    try{
      const response=await fetch("/api/whiteboard/recognize",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({studioFormula:true,strokes:recent.map(({id,points})=>({id,points:points.length>120?Array.from({length:120},(_,i)=>points[Math.round(i*(points.length-1)/119)]):points}))}),signal:controller.signal})
      const data=await response.json()
      if(!response.ok||!data.latex)throw Error(data.error||"No fue posible reconocer la fórmula. Escribe o corrige el texto.")
      if(controller.signal.aborted)return
      setFormulaDraft(String(data.latex).slice(0,160))
      setFormulaStatus("Revisa la transcripción antes de insertar. Los trazos originales se conservan.")
    }catch(error){if(!controller.signal.aborted)setFormulaStatus(error instanceof Error?error.message:"Reconocimiento no disponible.")}
    finally{clearTimeout(timer);if(formulaRequest.current===controller){setFormulaBusy(false);if(controller.signal.aborted)setFormulaStatus("Reconocimiento cancelado o sin respuesta.")}}
  }
  const addItem = (item: Item) => { if(busy())return; commit((p) => {const placed=item.parentId?item:{...item,...freePlacement(item,topItems,W,p.canvasHeight)};return {...p,canvasHeight:Math.max(p.canvasHeight,placed.y+placed.height+60),blocks:[...p.blocks,placed],activeBlockId:placed.id}}); setTool("select"); if(panelOpen)goSide("properties") }
  const placement = (parentId: string | null, desiredWidth: number, desiredHeight: number) => { if (!parentId) { const o = origin(); return { x:o.x, y:o.y, width:desiredWidth, height:desiredHeight, parentId:null } } const parent = itemMap.get(parentId); if (!parent) { const o=origin(); return { x:o.x,y:o.y,width:desiredWidth,height:desiredHeight,parentId:null } } const width = Math.min(desiredWidth, Math.max(70,parent.width*.72)), height = Math.min(desiredHeight,Math.max(60,parent.height*.65)); return { x:Math.max(12,(parent.width-width)/2), y:Math.max(12,(parent.height-height)/2), width,height,parentId } }
  const addShape = (shape: ShapeName, parentId: string | null = null) => { const is3d = is3DShape(shape), line = ["line", "arrow", "vector", "angle"].includes(shape), p = placement(parentId, line ? 360 : is3d ? 300 : 250, line ? 150 : is3d ? 260 : ["square","circle","pentagon","hexagon"].includes(shape)?250:220); addItem({ id:id(),kind:"shape",shape,...p,stroke:background === "black" || background === "blue" ? "#f8fafc" : "#2563eb",fill:is3d || line ? "transparent" : "#dbeafe",strokeWidth:2.5,opacity:1,createdAt:now(),rotationX:18,rotationY:-24,rotationZ:0 }) }
  const replaceInk = (item: Item) => {
    const removed = new Set(selectedInk.map(stroke => stroke.id))
    commit(current => ({
      ...current,
      strokes: current.strokes.filter(stroke => !removed.has(stroke.id)),
      blocks: [...current.blocks, item],
      activeBlockId: item.id,
    }))
    setTool("select")
    setInkSelection(null)
    setSketchBox(null)
  }

  const convertSketch = (type: "figure" | "axes" | "vector" | "solid" | "extrude", solid?: string) => {
    if (!selectedInk.length) return
    const points = type === "vector" ? vector : sketch?.points
    const raw = inkBounds(points ? [points] : selectedInk.map(stroke => stroke.points))
    const boxWidth = Math.max(50, raw.width + 16)
    const boxHeight = Math.max(40, raw.height + 16)
    const x = Math.max(0, raw.x - (boxWidth - raw.width) / 2)
    const y = Math.max(0, raw.y - (boxHeight - raw.height) / 2)
    const base = { id: id(), x, y, width: boxWidth, height: boxHeight, opacity: 1, createdAt: now(), parentId: null }
    if (type === "axes" || (type === "solid" && solid === "axes3d")) {
      replaceInk({ ...base, kind: "graph", graph: type === "axes" ? "axes2d" : "axes3d",
        fill: "#ffffff", rotationX: 28, rotationY: -28, rotationZ: 0 })
      return
    }
    const normalized = (vertices: Point[]) => {
      const scale = Math.max(boxWidth, boxHeight)
      return vertices.map(point => ({
        x: .5 + (point.x-x-boxWidth/2)/scale,
        y: .5 + (point.y-y-boxHeight/2)/scale,
      }))
    }
    const shape = type === "extrude" ? (sketch?.kind === "polygon" && points && extrudePolygon(normalized(points)) ? "extrusion" : undefined)
      : type === "solid" ? shapes3d.find(([name]) => name === solid)?.[0]
      : type === "vector" ? (points ? "vector" : undefined)
      : sketch?.kind === "axes" ? undefined : sketch?.kind
    if (!shape) return
    const plane = shape === "vector" ? [...items].reverse().find(item => item.kind === "graph" &&
      item.graph === "axes2d" && !item.parentId && points?.every(p =>
        p.x >= item.x+4 && p.x <= item.x+item.width-4 && p.y >= item.y+4 && p.y <= item.y+item.height-4)) : undefined
    replaceInk({
      ...base, kind: "shape", shape,
      x: x - (plane?.x ?? 0), y: y - (plane?.y ?? 0), parentId: plane?.id ?? null,
      stroke: selectedInk[0].color, strokeWidth: Math.min(8, selectedInk[0].width), fill: "transparent",
      rotationX: 18, rotationY: -24, rotationZ: 0,
      sketchPoints: type === "solid" ? undefined : shape === "extrusion" && points ? normalized(points) : points?.map(point => ({
        x: (point.x - x) / boxWidth, y: (point.y - y) / boxHeight,
      })),
    })
  }

  const insertSketchText = (source: string, formula: boolean) => {
    const position = selectedInk.length ? inkBounds(selectedInk.map(stroke => stroke.points)) : origin()
    replaceInk({ id: id(), kind: "text", text: source, formula, x: position.x, y: position.y,
      width: Math.max(260, Math.min(600, W - position.x)), height: 120, opacity: 1, createdAt: now(),
      color: background === "black" || background === "blue" ? "#ffffff" : "#0f172a",
      fontSize: 28, fontWeight: 500, align: "left" })
  }
  const addGraph = (graph: GraphName) => { const o = origin(); addItem({ id:id(),kind:"graph",graph,config:normalizeGraphConfig(graph,undefined),x:o.x,y:o.y,width:graph === "number-line" ? 650 : 520,height:graph === "number-line" ? 150 : 390,fill:"#ffffff",opacity:1,createdAt:now(),parentId:null,rotationX:28,rotationY:-28,rotationZ:0 }) }
  const addText = (parentId: string | null = null) => { const p = placement(parentId, 480, 150); addItem({ id:id(),kind:"text",text:"Escribe aquí tus apuntes",...p,color:background === "black" || background === "blue" ? "#ffffff" : "#0f172a",fontSize:34,fontWeight:500,align:"left",opacity:1,createdAt:now() }) }
  const addImage = async (src: string, alt: string, parentId: string | null = null) => { const p = placement(parentId, 480, 320); addItem({ id:id(),kind:"image",src:await compress(src),alt,...p,opacity:1,createdAt:now() }) }
  const addPlot3D = (parentId: string, plot: Plot3DKind, expression = "x^2+y^2") => { const parent = itemMap.get(parentId); if (!parent || parent.kind !== "graph" || parent.graph !== "axes3d") return; addItem({ id:id(),kind:"plot3d",plot,x:0,y:0,width:parent.width,height:parent.height,opacity:1,createdAt:now(),parentId,color:plot === "surface" ? "#7c3aed" : "#0ea5e9",strokeWidth:4,expression }) }
  const uploadImage = async (file?: File) => { const parentId = pendingImageParent.current; pendingImageParent.current = null; if (!file) return; try { if (!file.type.startsWith("image/")) throw new Error("Selecciona una imagen."); await addImage(await fileData(file), file.name, parentId) } catch (e) { alert(e instanceof Error ? e.message : "No fue posible adjuntar la imagen.") } finally { if (imageRef.current) imageRef.current.value = "" } }
  const requestImage = (parentId: string | null = null) => { pendingImageParent.current = parentId; imageRef.current?.click() }
  const setBackground = (next: Background) => { commit((p) => ({ ...p, strokes:p.strokes.map(stroke=>stroke.color.toLowerCase()===backgroundInk(background)?{...stroke,color:backgroundInk(next)}:stroke),blocks:[...p.blocks.filter(b=>b.kind!=="page-settings").map(b=>b.kind==="text"&&b.color.toLowerCase()===backgroundInk(background)?{...b,color:backgroundInk(next)}:b),{id:id(),kind:"page-settings",background:next,createdAt:now()}] }));setColor(backgroundInk(next)) }
  useEffect(()=>{setColor(backgroundInk(background))},[page.id,background])
  const generateAi = async () => {
    if (!aiPrompt.trim()) return
    setAiLoading(true)
    setAiError("")
    setAiPreview("")
    try {
      const isSticker = aiMode === "sticker"
      const cleanPrompt = aiPrompt.trim()
      const enhancedPrompt = isSticker
        ? `Sticker educativo de ${cleanPrompt}. Objeto completo, centrado, contorno limpio, estilo ${aiStyle}, sin texto, sin marco, fondo transparente, listo para pegar en un cuaderno digital.`
        : `${cleanPrompt}. Imagen de apoyo para apuntes educativos, estilo ${aiStyle}, composición clara, limpia, sin texto ilegible y con el tema completo dentro del encuadre.`
      const response = await fetch("/api/agents/imagenes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: enhancedPrompt,
          style: aiStyle,
          width: 1024,
          height: isSticker ? 1024 : 768,
          provider: "auto",
          mode: isSticker ? "sticker" : "educational",
          source: "digital-whiteboard",
          transparentBackground: isSticker,
          background: isSticker ? "transparent" : "auto",
          outputFormat: isSticker ? "png" : "auto",
          educationalContext: isSticker
            ? "Sticker visual para decorar apuntes escolares. Debe ser recortable, sin fondo y sin texto."
            : "Imagen de apoyo para apuntes educativos, limpia, clara y sin texto ilegible.",
        }),
      })
      const data = await response.json().catch(() => ({}))
      const imageUrl = data.imageUrl || data.url || data.images?.[0]?.url
      if (!response.ok || !imageUrl) throw new Error(data.error || "No fue posible generar el recurso visual.")
      setAiPreview(imageUrl)
      await addImage(imageUrl, `${isSticker ? "Sticker" : "Imagen"} IA: ${cleanPrompt}`)
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "No fue posible generar el recurso visual.")
    } finally {
      setAiLoading(false)
    }
  }
  const openCamera = async () => { setCameraError(""); try { if (!navigator.mediaDevices?.getUserMedia) throw new Error("La cámara requiere HTTPS y un navegador compatible."); streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = await navigator.mediaDevices.getUserMedia({ video:{facingMode:{ideal:"environment"}},audio:false }); setCamera(true) } catch (e) { setCameraError(e instanceof Error ? e.message : "No fue posible abrir la cámara."); setCamera(true) } }
  const closeCamera = () => { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current=null; if (videoRef.current) videoRef.current.srcObject=null; setCamera(false); setCameraError("") }
  const capture = async () => { const video=videoRef.current; if (!video?.videoWidth) return; const canvas=document.createElement("canvas"), scale=Math.min(1,1200/video.videoWidth); canvas.width=video.videoWidth*scale; canvas.height=video.videoHeight*scale; canvas.getContext("2d")?.drawImage(video,0,0,canvas.width,canvas.height); await addImage(canvas.toDataURL("image/jpeg",.82),"Fotografía"); closeCamera() }

  const applyEraser=(p:Point)=>{
    const gesture=eraserGesture.current;if(!gesture||gesture.overflow||gesture.objectId)return
    const next=eraseInk(gesture.strokes,gesture.last,p,eraserRadius,id)
    gesture.last=p
    if(next.length>900){gesture.overflow=true;setErasedPreview(null);setEraserWarning("Se alcanzó el límite de trazos de la hoja. Esta pasada no se aplicó.");return}
    if(next!==gesture.strokes){gesture.strokes=next;setErasedPreview(next)}
  }
  const objectEraserTarget=(target:EventTarget|null)=>{
    const key=target instanceof Element?target.closest("[data-whiteboard-object]")?.getAttribute("data-whiteboard-object"):null
    const item=key?itemMap.get(key):undefined
    return item?.id||null
  }
  const pointerDown = (event: ReactPointerEvent<SVGSVGElement>) => {
    if(event.button!==0||eraserGesture.current||inkPointers.current.has(event.pointerId)||objectPointers.current.has(event.pointerId)||navPointers.current.has(event.pointerId)||sketchPointer.current===event.pointerId)return
    if(event.pointerType==="touch"&&touchMode==="navigation"&&!classMode){
      if(inkPointers.current.size||objectPointers.current.size||sketchPointer.current!==null||navPointers.current.size>=Math.min(2,contactLimit))return
      const scroll=scrollRef.current;if(!scroll)return
      event.currentTarget.setPointerCapture(event.pointerId)
      navPointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY})
      const [a,b]=[...navPointers.current.values()]
      navigation.current={distance:b?Math.max(8,Math.hypot(b.x-a.x,b.y-a.y)):0,zoom,x:b?(a.x+b.x)/2:a.x,y:b?(a.y+b.y)/2:a.y,left:scroll.scrollLeft,top:scroll.scrollTop,sheetTop:(svgRef.current?.getBoundingClientRect().top??scroll.getBoundingClientRect().top)-scroll.getBoundingClientRect().top+scroll.scrollTop,sheetLeft:(svgRef.current?.getBoundingClientRect().left??scroll.getBoundingClientRect().left)-scroll.getBoundingClientRect().left+scroll.scrollLeft}
      countContacts();return
    }
    if(classMode)return
    if(touchSettings)setTouchSettings(false)
    const p=point(event)
    if(objectPointers.current.size||navPointers.current.size||sketchPointer.current!==null)return
    previousTap.current=null
    if(tool==="sketch"){
      if(!event.isPrimary||inkPointers.current.size)return
      sketchStart.current=p;sketchPointer.current=event.pointerId
      event.currentTarget.setPointerCapture(event.pointerId)
      setInkSelection(null);setSketchBox({pageId:page.id,bounds:inkBounds([[p]])});countContacts();return
    }
    if(tool==="select"){if(!busy()&&page.activeBlockId)noHistory(current=>({...current,activeBlockId:null}));return}
    if(tool==="eraser"){
      if(busy()||!event.isPrimary)return
      if(eraserMode==="objects"){
        const target=objectEraserTarget(event.target)
        if(!target)return
        event.currentTarget.setPointerCapture(event.pointerId)
        eraserGesture.current={pointer:event.pointerId,page:clone(page),last:p,strokes:page.strokes,overflow:false,objectId:target,clientStart:{x:event.clientX,y:event.clientY},moved:false}
        setEraserTarget(target);setEraserCursor(null);setInkSelection(null);setSketchBox(null);countContacts();return
      }
      event.currentTarget.setPointerCapture(event.pointerId)
      eraserGesture.current={pointer:event.pointerId,page:clone(page),last:p,strokes:page.strokes,overflow:false}
      setEraserWarning("");setEraserCursor(p);setInkSelection(null);setSketchBox(null);applyEraser(p);countContacts();return
    }
    const parallel=touchMode==="multi"&&(tool==="pen"||tool==="marker")
    if(inkPointers.current.has(event.pointerId)||inkPointers.current.size>=(parallel?contactLimit:1)||(!parallel&&!event.isPrimary))return
    if(!inkPointers.current.size){inkPage.current=clone(page);finishedInk.current=[]}
    event.currentTarget.setPointerCapture(event.pointerId)
    inkPointers.current.set(event.pointerId,{tool,stroke:{id:id(),points:[p],color,width:tool==="marker"?Math.max(14,width*3):width,opacity:tool==="marker"?.28:1}})
    setActiveStrokes([...finishedInk.current,...Array.from(inkPointers.current.values(),v=>v.stroke)]);countContacts()
  }
  const pointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if(navPointers.current.has(event.pointerId)){
      navPointers.current.set(event.pointerId,{x:event.clientX,y:event.clientY})
      const start=navigation.current,scroll=scrollRef.current;if(!start||!scroll)return
      const [a,b]=[...navPointers.current.values()]
      const x=b?(a.x+b.x)/2:a.x,y=b?(a.y+b.y)/2:a.y
      const next=b&&start.distance?Math.max(.18,Math.min(1.35,start.zoom*Math.hypot(b.x-a.x,b.y-a.y)/start.distance)):start.zoom
      if(b){setFitWidth(false);setZoom(next)}
      const bounds=scroll.getBoundingClientRect(),ratio=next/start.zoom
      const left=start.sheetLeft+(start.left+start.x-bounds.left-start.sheetLeft)*ratio-(x-bounds.left),top=start.sheetTop+(start.top+start.y-bounds.top-start.sheetTop)*ratio-(y-bounds.top)
      scroll.scrollLeft=left;scroll.scrollTop=top
      return
    }
    const p=point(event)
    if(tool==="eraser"&&!classMode){
      if(eraserMode==="objects"){
        const g=eraserGesture.current
        if(g?.pointer===event.pointerId&&g.clientStart){
          if(Math.hypot(event.clientX-g.clientStart.x,event.clientY-g.clientStart.y)>12){g.moved=true;setEraserTarget(null)}
        }else if(!g&&event.isPrimary)setEraserTarget(objectEraserTarget(event.target))
        return
      }
      if(event.isPrimary)setEraserCursor(p)
      if(eraserGesture.current?.pointer===event.pointerId)applyEraser(p)
      return
    }
    if(sketchPointer.current===event.pointerId&&sketchStart.current){setSketchBox({pageId:page.id,bounds:inkBounds([[sketchStart.current,p]])});return}
    const contact=objectPointers.current.get(event.pointerId)
    if(contact){
      contact.point=p
      const {interaction,gesture}=contact
      const batch=objectBatch.current;if(!batch)return
      const pinch=pinches.current.get(interaction.item.id)
      if(pinch){
        const a=objectPointers.current.get(pinch.ids[0]),b=objectPointers.current.get(pinch.ids[1])
        if(!a||!b)return
        const original=pinch.item,t=pinchTransform(...pinch.start,a.point,b.point)
        const w=Math.max(original.kind==="math"?240:50,Math.min(2000,original.width*t.scale)),h=Math.max(original.kind==="math"?180:40,Math.min(2000,original.height*t.scale))
        batch.changed=true
        noHistory(current=>({...current,blocks:current.blocks.map(block=>block.id!==original.id||block.kind==="page-settings"?block:{...block,x:Math.max(0,original.x+t.dx+(original.width-w)/2),y:Math.max(0,original.y+t.dy+(original.height-h)/2),width:w,height:h,...(original.kind==="shape"||original.kind==="graph"?{rotationZ:original.rotationZ+t.angle,...(isRotatable(original)?{rotationX:original.rotationX-t.dy*.35,rotationY:original.rotationY+t.dx*.35}:{})}:{})})}))
        return
      }
      if(!gesture.moved){if(!tapMoved(gesture,{x:event.clientX,y:event.clientY}))return;gesture.moved=true;previousTap.current=null}
      batch.changed=true
      if(interaction.mode==="math-handle"||interaction.mode==="vertex"){
        const original=interaction.item,pos=absolutePosition(original),local={x:p.x-pos.x,y:p.y-pos.y}
        if(original.kind==="math"&&interaction.mode==="math-handle"){
          const dx=p.x-interaction.start.x,dy=p.y-interaction.start.y
          const start=original.model
          const orbit=interaction.handle==="chem-orbit"?orbitChem(start,dx,dy,original.width,original.height):interaction.handle!=="biology-orbit"?null:
            start.type==="dna"
              ? normalizeMath({...start,b:((start.b+dx/Math.min(original.width/560,original.height/350))%360+360)%360})
              : orbitCell(start,dx,dy,original.width,original.height)
          noHistory(current=>({...current,blocks:current.blocks.map(b=>b.id===original.id&&b.kind==="math"
            ? {...b,model:orbit??dragMathHandle(b.model,interaction.handle||"",local,b.width,b.height)}
            : b)}))
        }else if(original.kind==="shape"&&original.sketchPoints&&interaction.mode==="vertex"){
          const angle=-original.rotationZ*Math.PI/180,cx=original.width/2,cy=original.height/2,dx=local.x-cx,dy=local.y-cy
          const x=Math.max(0,Math.min(1,(cx+dx*Math.cos(angle)-dy*Math.sin(angle))/original.width)),y=Math.max(0,Math.min(1,(cy+dx*Math.sin(angle)+dy*Math.cos(angle))/original.height))
          noHistory(current=>({...current,blocks:current.blocks.map(b=>b.id===original.id&&b.kind==="shape"&&b.sketchPoints?{...b,sketchPoints:b.sketchPoints.map((q,i)=>i===Number(interaction.handle)?{x,y}:q)}:b)}))
        }
        return
      }
      const dx=p.x-interaction.start.x,dy=p.y-interaction.start.y
      const original=interaction.item.kind==="shape"||interaction.item.kind==="graph"?interaction.item:null
      noHistory((current)=>({
        ...current,
        blocks:current.blocks.map((b)=>{
          if(b.id!==interaction.item.id||b.kind==="page-settings")return b
          if(interaction.mode==="drag"&&b.kind!=="plot3d")return {...b,x:Math.max(0,interaction.item.x+dx),y:Math.max(0,interaction.item.y+dy)}
          if(interaction.mode==="resize"&&b.kind!=="plot3d")return {...b,width:Math.max(interaction.item.kind==="math"||interaction.item.kind==="graph"?240:50,Math.min(2000,interaction.item.width+dx)),height:Math.max(interaction.item.kind==="math"||interaction.item.kind==="graph"?180:40,Math.min(2000,interaction.item.height+dy))}
          if(interaction.mode==="rotate"&&original&&(b.kind==="shape"||b.kind==="graph"))return {...b,rotationX:original.rotationX-dy*.72,rotationY:original.rotationY+dx*.72,rotationZ:original.rotationZ+(event.shiftKey?dx*.45:0)}
          return b
        }),
      }))
      return
    }
    const ink=inkPointers.current.get(event.pointerId)
    if(ink&&ink.stroke.points.length<5000&&Math.hypot(p.x-ink.stroke.points.at(-1)!.x,p.y-ink.stroke.points.at(-1)!.y)>1.5){
      ink.stroke={...ink.stroke,points:[...ink.stroke.points,p]};previewInk()
    }
  }
  const pointerUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    const cancelled=event.type!=="pointerup"
    const release=()=>{if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId)}
    const erasing=eraserGesture.current
    if(erasing?.pointer===event.pointerId){
      if(erasing.objectId){
        eraserGesture.current=null
        const start=erasing.clientStart
        if(!cancelled&&!erasing.moved&&start&&Math.hypot(event.clientX-start.x,event.clientY-start.y)<=12&&erasing.page.id===page.id)deleteObject(erasing.objectId)
        setEraserTarget(null);countContacts();release();return
      }
      if(!cancelled)applyEraser(point(event))
      eraserGesture.current=null
      if(!cancelled&&!erasing.overflow&&erasing.page.id===page.id&&erasing.strokes!==page.strokes){
        setUndoStack(stack=>[...stack.slice(-79),erasing.page]);setRedoStack([])
        formulaIds.current={pageId:page.id,ids:[]};smartIds.current={pageId:"",ids:[]}
        updatePage(page.id,current=>({...current,strokes:erasing.strokes,updatedAt:now()}))
      }
      setErasedPreview(null);setEraserCursor(null);countContacts();release();return
    }
    if(navPointers.current.delete(event.pointerId)){
      const scroll=scrollRef.current,p=[...navPointers.current.values()][0]
      navigation.current=p&&scroll?{distance:0,zoom,x:p.x,y:p.y,left:scroll.scrollLeft,top:scroll.scrollTop,sheetTop:(svgRef.current?.getBoundingClientRect().top??scroll.getBoundingClientRect().top)-scroll.getBoundingClientRect().top+scroll.scrollTop,sheetLeft:(svgRef.current?.getBoundingClientRect().left??scroll.getBoundingClientRect().left)-scroll.getBoundingClientRect().left+scroll.scrollLeft}:null
      countContacts();release();return
    }
    if(sketchPointer.current===event.pointerId&&sketchStart.current){
      const bounds=inkBounds([[sketchStart.current,point(event)]])
      sketchStart.current=null;sketchPointer.current=null;countContacts();release()
      if(cancelled){setSketchBox(null);return}
      const enclosed=page.strokes.filter(stroke=>stroke.points.every(p=>p.x>=bounds.x&&p.x<=bounds.x+bounds.width&&p.y>=bounds.y&&p.y<=bounds.y+bounds.height))
      setSketchBox({pageId:page.id,bounds});setInkSelection({pageId:page.id,ids:new Set(enclosed.map(stroke=>stroke.id))});return
    }
    const contact=objectPointers.current.get(event.pointerId)
    if(contact){
      const {gesture,interaction}=contact,batch=objectBatch.current
      objectPointers.current.delete(event.pointerId)
      if(cancelled){
        const remaining=[...objectPointers.current.keys()]
        objectPointers.current.clear();pinches.current.clear();objectBatch.current=null;previousTap.current=null
        if(batch)updatePage(batch.page.id,()=>clone(batch.page))
        setInteraction(null);countContacts();release()
        for(const id of remaining)if(event.currentTarget.hasPointerCapture(id))event.currentTarget.releasePointerCapture(id)
        return
      }
      if(![...objectPointers.current.values()].some(v=>v.interaction.item.id===interaction.item.id))pinches.current.delete(interaction.item.id)
      countContacts();release()
      if(objectPointers.current.size)return
      pinches.current.clear();objectBatch.current=null
      const ended={x:event.clientX,y:event.clientY,time:performance.now()}
      if(!batch?.multi&&isObjectTap(gesture,ended,cancelled)){
        const tap={pageId:page.id,itemId:interaction.item.id,pointerType:event.pointerType,...ended}
        if(isDoubleObjectTap(previousTap.current,tap)){previousTap.current=null;reopenObjectProperties(interaction.item.id)}
        else previousTap.current=tap
      }else previousTap.current=null
      if(batch?.changed){setUndoStack(s=>[...s.slice(-79),batch.page]);setRedoStack([])}
      setInteraction(null);return
    }
    const ink=inkPointers.current.get(event.pointerId);if(!ink)return
    inkPointers.current.delete(event.pointerId)
    const stroke=ink.stroke
    if(!cancelled&&stroke.points.length>1){
      finishedInk.current.push(stroke)
    if(ink.tool==="formula"){
      const previous=formulaIds.current.pageId===page.id?formulaIds.current.ids:[]
      formulaIds.current={pageId:page.id,ids:[...previous,stroke.id]}
    }
    if(ink.tool==="smart"){
      const previous=smartIds.current.pageId===page.id?smartIds.current.ids:[]
      const bounds=inkBounds([stroke.points]),recent=page.strokes.filter(s=>previous.includes(s.id))
      const close=recent.length&&recent.some(s=>{const r=inkBounds([s.points]);return bounds.x<=r.x+r.width+30&&bounds.x+bounds.width>=r.x-30&&bounds.y<=r.y+r.height+30&&bounds.y+bounds.height>=r.y-30})
      smartIds.current={pageId:page.id,ids:[...(close?previous:[]),stroke.id].slice(-16)}
    }else smartIds.current={pageId:"",ids:[]}
    }
    countContacts();release()
    if(inkPointers.current.size){previewInk();return}
    const completed=finishedInk.current,previous=inkPage.current
    finishedInk.current=[];inkPage.current=null
    if(inkFrame.current!==null){cancelAnimationFrame(inkFrame.current);inkFrame.current=null}
    if(completed.length&&previous&&previous.id===page.id){
      setUndoStack(s=>[...s.slice(-79),previous]);setRedoStack([])
      updatePage(page.id,current=>({...current,strokes:[...current.strokes,...completed],updatedAt:now()}))
    }
    setActiveStrokes([])
  }
  // Use the same entry point for pointer, keyboard and explicit edit affordances.
  const reopenObjectProperties=(itemId:string)=>{
    if(classMode)return
    stopMathDemo()
    if(page.activeBlockId!==itemId)noHistory(p=>({...p,activeBlockId:itemId}))
    openSide("properties")
  }
  const beginItem = (event: ReactPointerEvent<SVGGElement | SVGRectElement>, item: Item, mode: Interaction["mode"], handle?:string) => {
    if(event.pointerType==="touch"&&touchMode==="navigation"&&!classMode)return
    if(classMode){event.stopPropagation();if(page.activeBlockId!==item.id)noHistory(p=>({...p,activeBlockId:item.id}));return}
    if(tool!=="select"&&!(directTouch&&event.pointerType==="touch"&&(tool==="pen"||tool==="smart")))return
    event.stopPropagation()
    if(event.button!==0||inkPointers.current.size||navPointers.current.size||sketchPointer.current!==null||objectPointers.current.has(event.pointerId)||objectPointers.current.size>=contactLimit)return
    const contacts=[...objectPointers.current.entries()],same=contacts.filter(([,v])=>v.interaction.item.id===item.id)
    const related=(a:Item,b:Item)=>{let parent=a.parentId,depth=0;while(parent&&depth++<12){if(parent===b.id)return true;parent=itemMap.get(parent)?.parentId}return false}
    if(contacts.some(([,v])=>v.interaction.item.id!==item.id&&(related(v.interaction.item,item)||related(item,v.interaction.item))))return
    if(pinches.current.has(item.id))return
    const isHandle=mode==="vertex"||mode==="math-handle"
    const pinch=same.length===1&&mode==="drag"&&same[0][1].interaction.mode==="drag"
    if(same.length&&!pinch&&(!isHandle||same.some(([,v])=>v.interaction.mode!==mode||v.interaction.handle===handle)))return
    const p=point(event)
    if(!objectBatch.current)objectBatch.current={page:clone(page),changed:false,multi:false}
    else {objectBatch.current.multi=true;previousTap.current=null;for(const [,v] of contacts)v.gesture.multi=true}
    const next:Interaction={mode,handle,item:clone(item),start:p,page:objectBatch.current.page}
    const gesture:ObjectGesture={pageId:page.id,itemId:item.id,pointerType:event.pointerType,pointerId:event.pointerId,x:event.clientX,y:event.clientY,time:performance.now(),moved:false,multi:contacts.length>0}
    svgRef.current?.setPointerCapture(event.pointerId)
    objectPointers.current.set(event.pointerId,{interaction:next,gesture,point:p})
    if(pinch)pinches.current.set(item.id,{ids:[same[0][0],event.pointerId],item:clone(item),start:[same[0][1].point,p]})
    if(!contacts.length){if(page.activeBlockId!==item.id)noHistory(current=>({...current,activeBlockId:item.id}));setInteraction(next)}
    countContacts()
  }
  const undo = () => { if(busy())return; smartIds.current={pageId:"",ids:[]}; const previous=undoStack.at(-1); if(!previous)return; setUndoStack((s)=>s.slice(0,-1)); setRedoStack((s)=>[...s.slice(-79),clone(page)]); updatePage(page.id,()=>clone(previous)) }
  const redo = () => { if(busy())return; smartIds.current={pageId:"",ids:[]}; const next=redoStack.at(-1); if(!next)return; setRedoStack((s)=>s.slice(0,-1)); setUndoStack((s)=>[...s.slice(-79),clone(page)]); updatePage(page.id,()=>clone(next)) }
  const patchSelected = (patch: Partial<Item>) => { if(selected) commit((p)=>({...p,blocks:p.blocks.map((b)=>b.id===selected.id && b.kind!=="page-settings" ? {...b,...patch} as Item : b)})) }
  const descendantIds = (rootId:string) => { const result=new Set([rootId]); let changed=true; while(changed){changed=false; for(const item of items) if(item.parentId && result.has(item.parentId) && !result.has(item.id)){result.add(item.id);changed=true}} return result }
  const deleteObject=(objectId:string)=>{
    if(!itemMap.has(objectId))return
    const remove=descendantIds(objectId)
    if(mathDemo&&remove.has(mathDemo.id))stopMathDemo()
    if(foldPreview&&remove.has(foldPreview.id)){if(animationFrame.current!==null)cancelAnimationFrame(animationFrame.current);animationFrame.current=null;setFoldPreview(null)}
    if(bioInfo&&remove.has(bioInfo.objectId))setBioInfo(null)
    commit(p=>({...p,blocks:p.blocks.filter(b=>b.kind==="page-settings"||!remove.has(b.id)),activeBlockId:p.activeBlockId&&remove.has(p.activeBlockId)?null:p.activeBlockId}))
  }
  const deleteSelected = () => {if(!busy()&&selected)deleteObject(selected.id)}
  const duplicate = () => { if(!selected)return; const ids=descendantIds(selected.id), originals=items.filter((item)=>ids.has(item.id)), remap=new Map(originals.map((item)=>[item.id,id()])); const clones=originals.map((item)=>({...clone(item),id:remap.get(item.id)!,parentId:item.parentId && remap.has(item.parentId) ? remap.get(item.parentId)! : item.parentId,x:item.id===selected.id ? item.x+30:item.x,y:item.id===selected.id ? item.y+30:item.y,createdAt:now()})); commit((p)=>({...p,blocks:[...p.blocks,...clones],activeBlockId:remap.get(selected.id)!})) }
  const reorder = (forward:boolean) => { if(!selected)return; commit((p)=>{ const settings=p.blocks.filter((b)=>b.kind==="page-settings"), visual=p.blocks.filter((b):b is Item=>b.kind!=="page-settings"), siblings=visual.filter((b)=>(b.parentId||null)===(selected.parentId||null)), i=siblings.findIndex((b)=>b.id===selected.id),j=forward?i+1:i-1; if(i<0||j<0||j>=siblings.length)return p; const target=siblings[j], ai=visual.findIndex((b)=>b.id===selected.id), bi=visual.findIndex((b)=>b.id===target.id); [visual[ai],visual[bi]]=[visual[bi],visual[ai]]; return {...p,blocks:[...settings,...visual]} }) }
  const selectedModel = selected?.kind === "shape" ? shapeModel(selected) : undefined

  const animateFold=()=>{
    if(selected?.kind!=="shape"||!selectedModel||selected.shape==="extrusion")return
    if(animationFrame.current!==null)cancelAnimationFrame(animationFrame.current)
    const itemId=selected.id,pageId=page.id,from=selected.solidMode==="net"?selected.unfolding??1:0,to=from>.5?0:1
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches){patchSelected({solidMode:to?"net":"solid",unfolding:to});return}
    const start=performance.now()
    let last=0
    const tick=(time:number)=>{
      const t=Math.min(1,(time-start)/1250),e=t*t*(3-2*t)
      if(time-last>32||t===1){setFoldPreview({id:itemId,amount:from+(to-from)*e});last=time}
      if(t<1){animationFrame.current=requestAnimationFrame(tick);return}
      animationFrame.current=null;setFoldPreview(null)
      updatePage(pageId,current=>({...current,blocks:current.blocks.map(b=>b.id===itemId&&b.kind==="shape"?{...b,solidMode:to?"net":"solid",unfolding:to}:b)}))
      setUndoStack(stack=>[...stack.slice(-79),clone(page)]);setRedoStack([])
    }
    animationFrame.current=requestAnimationFrame(tick)
  }
  const rotatePreset = (rotationX:number,rotationY:number,rotationZ:number) => patchSelected({rotationX,rotationY,rotationZ} as Partial<ShapeItem | GraphItem>)

  const clearPage = () => {
    if(busy())return
    if (!page.strokes.length && !items.length) return
    if (!confirm("¿Borrar todo el contenido de esta hoja? Esta acción se puede deshacer solo antes de cambiar de hoja.")) return
    commit((current)=>({...current,strokes:[],blocks:current.blocks.filter((block)=>block.kind==="page-settings"),activeBlockId:null}))
  }
  const deletePage = () => {
    if(busy())return
    if (notebook.pages.length <= 1 || notebook.classRun?.steps.some(s=>s.id===page.id)) return
    if (!confirm(`¿Eliminar ${page.title || "esta hoja"} del cuaderno?`)) return
    setNotebook((current)=>{
      const index=current.pages.findIndex((candidate)=>candidate.id===page.id)
      const pages=current.pages.filter((candidate)=>candidate.id!==page.id)
      const next=pages[Math.max(0,index-1)]||pages[0]
      return {...current,pages,activePageId:next.id,updatedAt:now()}
    })
    setUndoStack([]);setRedoStack([])
  }
  const addPage = () => { if(busy()||notebook.pages.length>=80)return; const p=newPage(notebook.pages.length); setNotebook((n)=>({...n,pages:[...n.pages,p],activePageId:p.id,updatedAt:now()})); setUndoStack([]);setRedoStack([]) }
  const openPage = (pageId:string) => { if(busy())return; setNotebook((n)=>({...n,activePageId:pageId,updatedAt:now()}));setUndoStack([]);setRedoStack([]);requestAnimationFrame(()=>scrollRef.current?.scrollTo({top:0})) }
  const loadLibrary = async () => { setLibraryLoading(true);const owner=(await createClient().auth.getUser().catch(()=>null))?.data.user?.id;const local=localLibrary().filter(n=>!(n.localOwnerId||n.classRun?.ownerId)||(n.localOwnerId||n.classRun?.ownerId)===owner).map((n)=>({id:n.id,title:n.title,folder:n.folder||"Mis cuadernos",pageCount:n.pages.length,updatedAt:n.updatedAt,source:"local" as const}));let remote:Saved[]=[];try{const response=await fetch("/api/whiteboard/notebooks",{cache:"no-store"});if(response.ok)remote=(await response.json()).notebooks.map((n:Saved)=>({...n,folder:n.folder||"Mis cuadernos",source:"cloud" as const}))}catch{}const seen=new Set<string>();setSaved([...remote,...local].filter((n)=>{const key=`${n.source}:${n.id}`;if(seen.has(key))return false;seen.add(key);return true}).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)));setShowLibrary(true);setLibraryLoading(false) }
  const openSaved = async (entry:Saved) => { if(busy())return; try{const restored=entry.source==="local"?localLibrary().find((n)=>n.id===entry.id)||null:normalizeNotebook((await(await fetch(`/api/whiteboard/notebooks/${entry.id}`,{cache:"no-store"})).json()).notebook);if(!restored)throw new Error("Cuaderno incompatible.");if((restored.localOwnerId||restored.classRun?.ownerId)&&(await createClient().auth.getUser()).data.user?.id!==(restored.localOwnerId||restored.classRun?.ownerId))throw Error("No puedes abrir un cuaderno de otra cuenta.");if(busy()||(!entryChoice&&!saveBeforeNavigation())||(entryChoice&&entryPrevious&&!saveLocal(entryPrevious,true,false)))return;setNotebook({...restored,localOwnerId:accountId||restored.localOwnerId});setEntryChoice(false);setEntryPrevious(null);setLessonMode(Boolean(restored.classRun));setClassLocked(false);setShowLibrary(false);setUndoStack([]);setRedoStack([])}catch(e){alert(e instanceof Error?e.message:"No fue posible abrir el cuaderno.")} }
  const patchClass=(fn:(run:ClassRun)=>ClassRun)=>setNotebook(n=>n.classRun?{...n,classRun:fn(n.classRun),updatedAt:now()}:n)
  const patchClassStep=(stepId:string,fn:(step:ClassStep)=>ClassStep)=>setNotebook(n=>{if(!n.classRun)return n;const steps=n.classRun.steps.map(step=>step.id===stepId?fn(step):step),next=steps.find(s=>s.id===stepId);return {...n,classRun:{...n.classRun,steps},pages:n.pages.map(p=>p.id===stepId&&next&&p.title!==next.title?{...p,title:next.title,updatedAt:now()}:p),updatedAt:now()}})
  const openPlanningSync=()=>{if(busy()||!activeClass)return;setInitialPlanning(activeClass.planningId);setSyncPlanning(true);setClassPicker(true)}
  const createClass=(draft:ClassDraft,ownerId:string)=>{
    if(busy()||!hydrated)return
    if(!saveBeforeNavigation())return
    if(syncPlanning&&activeClass){
      if(activeClass.ownerId!==ownerId||!draft.planningId)return
      const run=syncClassPlanning(activeClass,draft,()=>id());const missing=run.steps.filter(s=>!notebook.pages.some(p=>p.id===s.id));if(notebook.pages.length+missing.length>80){setSaveError("La sincronización supera el límite de páginas.");return}
      const pages=run.steps.map(s=>{const existing=notebook.pages.find(p=>p.id===s.id);return existing?{...existing,title:s.title}:{...newPage(0),id:s.id,title:s.title}});const extra=notebook.pages.filter(p=>!run.steps.some(s=>s.id===p.id));setNotebook(n=>({...n,classRun:run,pages:[...pages,...extra],title:[chileDate(Date.parse(run.startedAt)),run.course,run.subject,run.title].filter(Boolean).join(" · ").slice(0,240),updatedAt:now()}));setClassPicker(false);setSyncPlanning(false);setClassLocked(false);setUndoStack([]);setRedoStack([]);stopMathDemo();return
    }
    const pages=draft.steps.map((step,i)=>({...newPage(i),title:step.title})),run=createClassRun(draft,ownerId,pages.map(p=>p.id))
    const title=[chileDate(),draft.course,draft.subject,draft.title].filter(Boolean).join(" · ").slice(0,240)
    setNotebook({...newNotebook(),localOwnerId:ownerId,title,folder:"Clases EduAI",pages,activePageId:pages[0].id,classRun:run})
    setClassPicker(false);setLessonMode(true);setClassLocked(false);setClassAgendaOpen(window.matchMedia("(min-width:1024px)").matches);setClassUtilitiesOpen(window.matchMedia("(min-width:1024px)").matches);setPanelOpen(false);setTool("select");setUndoStack([]);setRedoStack([]);stopMathDemo();dismissWelcome()
  }
  const selectClassStep=(stepId:string)=>{
    if(busy()||!activeClass?.steps.some(s=>s.id===stepId))return
    patchClass(run=>({...run,steps:run.steps.map(s=>s.id===stepId?s:pauseStep(s))}))
    openPage(stepId);stopMathDemo();setPanelOpen(false)
    if(window.matchMedia("(max-width:1023px)").matches)setClassAgendaOpen(false)
  }
  const addClassStep=(kind:StageKind,customTitle?:string)=>{
    if(busy()||!activeClass||activeClass.finishedAt||notebook.pages.length>=80)return
    const existing=kind.startsWith("ticket")?activeClass.steps.find(s=>s.kind===kind):undefined
    if(existing){selectClassStep(existing.id);setClassLocked(false);return}
    const p={...newPage(notebook.pages.length),title:customTitle||stageNames[kind]},minutes=kind==="pregunta"||kind.startsWith("ticket")?2:5
    const step=makeStep({kind,title:p.title,body:"",minutes,question:"",answer:"",resources:[]},p.id)
    setNotebook(n=>{if(!n.classRun)return n;const steps=n.classRun.steps.map(s=>pauseStep(s)),index=steps.findIndex(s=>s.id===n.activePageId);steps.splice(kind==="ticket-entrada"?0:kind==="ticket-salida"?steps.length:index<0?steps.length:index+1,0,step);const pages=[...n.pages],pageIndex=pages.findIndex(p=>p.id===n.activePageId);pages.splice(kind==="ticket-entrada"?0:kind==="ticket-salida"?pages.length:pageIndex<0?pages.length:pageIndex+1,0,p);return {...n,pages,activePageId:p.id,classRun:{...n.classRun,steps},updatedAt:now()}})
    setUndoStack([]);setRedoStack([]);stopMathDemo();setPanelOpen(false);setClassLocked(false)
  }
  const moveClassStep=(stepId:string,direction:-1|1)=>{if(busy())return;setNotebook(n=>{if(!n.classRun)return n;const steps=[...n.classRun.steps],index=steps.findIndex(s=>s.id===stepId),next=index+direction;if(index<0||next<0||next>=steps.length)return n;[steps[index],steps[next]]=[steps[next],steps[index]];const ordered=steps.map(s=>n.pages.find(p=>p.id===s.id)).filter((p):p is Page=>!!p),extra=n.pages.filter(p=>!steps.some(s=>s.id===p.id));return {...n,pages:[...ordered,...extra],classRun:{...n.classRun,steps},updatedAt:now()}})}
  const deferClassStep=(stepId:string)=>{
    if(busy()||!activeClass)return
    const following=activeClass.steps.find(s=>s.id!==stepId&&!s.completed)||activeClass.steps.find(s=>s.id!==stepId)
    setNotebook(n=>{if(!n.classRun)return n;const step=n.classRun.steps.find(s=>s.id===stepId),p=n.pages.find(p=>p.id===stepId);if(!step||!p)return n;return {...n,pages:[...n.pages.filter(x=>x.id!==stepId),p],activePageId:following?.id||stepId,classRun:{...n.classRun,steps:[...n.classRun.steps.filter(s=>s.id!==stepId).map(s=>pauseStep(s)),pauseStep(step)]},updatedAt:now()}})
    setUndoStack([]);setRedoStack([]);stopMathDemo()
  }
  const finishClass=()=>{
    if(busy()||!activeClass)return
    if(activeClass.finishedAt){patchClass(run=>({...run,finishedAt:null}));return}
    if(!confirm("¿Finalizar esta clase? Los tickets pendientes y las actividades quedarán en el historial."))return
    const timestamp=now(),snapshot={...notebook,classRun:{...activeClass,finishedAt:timestamp,steps:activeClass.steps.map(s=>pauseStep(s,Date.parse(timestamp)))},updatedAt:timestamp}
    const savedLocally=saveLocal(snapshot);setCloud(savedLocally?"local":"error");setSaveError(savedLocally?"":"No se pudo guardar en este navegador.");setNotebook(snapshot);setClassSummaryOpen(true)
  }
  const advanceClass=()=>{if(busy()||!activeClass||!activeStep)return;const index=activeClass.steps.findIndex(s=>s.id===activeStep.id),next=activeClass.steps.slice(index+1).find(s=>!s.completed)||activeClass.steps.find(s=>s.id!==activeStep.id&&!s.completed);patchClassStep(activeStep.id,s=>({...pauseStep(s),completed:true}));if(next)selectClassStep(next.id)}
  const duplicateClassObject=(targets:string[])=>{
    if(busy()||!activeClass||!selected)return
    const root=selected.kind==="plot3d"&&selected.parentId?itemMap.get(selected.parentId)||selected:selected,ids=descendantIds(root.id),source=items.filter(i=>ids.has(i.id)),pos=absolutePosition(root),allowed=new Set(activeClass.steps.map(s=>s.id))
    const chosen=notebook.pages.filter(p=>p.id!==page.id&&targets.includes(p.id)&&allowed.has(p.id))
    if(!chosen.length)return
    if(chosen.some(p=>p.blocks.length+source.length>80)){setSaveError("La duplicación supera el límite de objetos en una de las páginas.");return}
    setNotebook(n=>({...n,pages:n.pages.map(p=>{if(!chosen.some(c=>c.id===p.id))return p;const mapping=new Map(source.map(i=>[i.id,id()]));const blocks=source.map(i=>({...clone(i),id:mapping.get(i.id)!,parentId:i.id===root.id?null:(i.parentId?mapping.get(i.parentId)||null:null),...(i.id===root.id?{x:pos.x,y:pos.y}:{}),createdAt:now()}));return {...p,blocks:[...p.blocks,...blocks],canvasHeight:Math.max(p.canvasHeight,pos.y+root.height+60),updatedAt:now()}}),updatedAt:now()}))
  }
  const toggleLessonMode=()=>{
    if(busy()||interaction||activeStroke)return
    if(!lessonMode&&!activeClass){setSyncPlanning(false);setInitialPlanning("");setClassPicker(true);return}
    setLessonMode(v=>!v);setClassLocked(false);setPanelOpen(false);setTouchSettings(false);setTool("select");stopMathDemo();previousTap.current=null
    if(!lessonMode&&activeClass&&!activeStep)openPage(activeClass.steps[0].id)
  }
  const openClassResource=(url:string)=>{const resource=activeStep?.resources.find(r=>r.url===url);if(!resource)return;const safe=safeClassLink(url);if(!safe)return;if(!resolveClassResourcePreview(safe,resource.kind)){window.open(safe,"_blank","noopener,noreferrer");return}setClassDetailsOpen(true);setClassResourcePreview({url,revision:Date.now()});requestAnimationFrame(()=>scrollRef.current?.scrollTo({top:0}));if(window.matchMedia("(max-width:1023px)").matches)setClassAgendaOpen(false)}
  const editClassResource=()=>{if(busy())return;setClassDetailsOpen(true);requestAnimationFrame(()=>scrollRef.current?.scrollTo({top:0}));setClassLocked(false);setClassEditRequest(v=>v+1);if(window.matchMedia("(max-width:1023px)").matches)setClassAgendaOpen(false)}
  const useClassTemplate=(action:"objective"|"question"|"activity"|"summary"|"challenge")=>{if(!activeClass||busy())return;if(action==="objective"){setClassDetailsOpen(true);setClassObjective(v=>!v);return}const kind:StageKind=action==="question"?"pregunta":action==="activity"?"desarrollo":action==="summary"?"cierre":"pregunta";const found=action==="challenge"?activeClass.steps.find(s=>s.title==="Tarea o desafío"):action==="question"?activeClass.steps.find(s=>s.kind==="ticket-entrada"||s.kind==="pregunta"):activeClass.steps.find(s=>s.kind===kind);if(found)selectClassStep(found.id);else addClassStep(kind,action==="challenge"?"Tarea o desafío":undefined)}
  const exportJson = () => { const {localOwnerId:_,localPending:__,...portable}=notebook;const url=URL.createObjectURL(new Blob([JSON.stringify({format:"eduai-digital-notebook",version:4,notebook:portable},null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=`${notebook.title.replace(/\W+/g,"-")||"cuaderno"}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),500) }
  const importMaterial = async (file?:File) => { if(!file||busy())return;try{if(file.type.startsWith("image/"))return await uploadImage(file);const data=JSON.parse(await file.text()),restored=normalizeNotebook(data.notebook||data);if(restored){if(restored.classRun)throw Error("Abre las clases guardadas desde su historial.");if(!saveBeforeNavigation())return;setNotebook({...restored,id:id(),localOwnerId:accountId||undefined,title:`${restored.title} (importado)`,updatedAt:now(),cloudSyncedAt:null});setLessonMode(false);setClassLocked(false);return}const imported=normalizePage(data.page||data,notebook.pages.length);if(!imported)throw new Error("Material incompatible.");const p={...imported,id:id(),title:`${imported.title} (importado)`};setNotebook((n)=>({...n,pages:[...n.pages,p],activePageId:p.id,updatedAt:now()}))}catch(e){alert(e instanceof Error?e.message:"No fue posible importar el material.")}finally{if(importRef.current)importRef.current.value=""} }
  const exportPage = async (format:"png"|"pdf") => { const svg=svgRef.current;if(!svg||exporting)return;setExporting(true);try{const copy=svg.cloneNode(true) as SVGSVGElement;copy.querySelectorAll("[data-selection]").forEach((n)=>n.remove());copy.setAttribute("width",String(W));copy.setAttribute("height",String(page.canvasHeight));const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:"image/svg+xml"})),image=new Image();await new Promise<void>((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error("No fue posible preparar la página."));image.src=url});const scale=Math.min(2,5000/Math.max(W,page.canvasHeight)),canvas=document.createElement("canvas");canvas.width=W*scale;canvas.height=page.canvasHeight*scale;canvas.getContext("2d")?.drawImage(image,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);if(format==="png"){const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download=`${page.title}.png`;a.click()}else{const{jsPDF}=await import("jspdf"),pw=1000,ph=pw*page.canvasHeight/W,pdf=new jsPDF({orientation:pw>ph?"landscape":"portrait",unit:"px",format:[pw,ph]});pdf.addImage(canvas.toDataURL("image/jpeg",.9),"JPEG",0,0,pw,ph);pdf.save(`${page.title}.pdf`)}}catch(e){alert(e instanceof Error?e.message:"No fue posible exportar la página.")}finally{setExporting(false)} }

  const replayChem=useRef<string|null>(null)
  useEffect(()=>{
    if(replayChem.current&&replayChem.current===selected?.id){
      replayChem.current=null
      runMathDemo()
    }
  },[selected])
  const chemistryAction=(item:Item,target:EventTarget|null)=>{
    if(item.kind!=="math"||selected?.id!==item.id||!(target instanceof Element))return false
    const action=target.closest("[data-chem-action]")?.getAttribute("data-chem-action")
    if(!action)return false
    const change=chemAction(item.model,action)
    if(change===item.model)return true
    const model=normalizeMath(change)
    if(model&&((model.type==="lab-bench"&&(action.startsWith("r")||["pour","stir","filter"].includes(action)))||(model.type==="atom"&&model.c!==0&&["gain","lose"].includes(action))||(model.type==="bonding"&&action.startsWith("a"))))replayChem.current=item.id
    if(model){stopMathDemo();patchSelected({model} as Partial<MathItem>)}
    return true
  }
  const anatomyAction=(item:Item,target:EventTarget|null)=>{
    if(item.kind!=="math"||selected?.id!==item.id||!(target instanceof Element))return false
    const action=target.closest("[data-anatomy-action]")?.getAttribute("data-anatomy-action")
    if(!action)return false
    if(item.model.type==="lung"&&(action==="auto"||action==="outer"||action==="tree"||action==="sacs")){
      setBioInfo(null)
      setLungModes(prev=>({...prev,[item.id]:action}))
      return true
    }
    if(item.model.type==="heart-space"&&["ad","vd","ai","vi"].includes(action)){
      setBioInfo(prev=>prev?.objectId===item.id&&prev.pointId===action?null:{objectId:item.id,pointId:action})
      return true
    }
    if(item.model.type==="heart-space"&&(action==="joined"||action==="apart")){
      const model=normalizeMath({...item.model,a:action==="apart"?1:0})
      if(model)patchSelected({model} as Partial<MathItem>)
      return true
    }
    return false
  }
  const cardiacAction=(item:Item,target:EventTarget|null)=>{
    if(item.kind!=="math"||item.model.type!=="heart"||selected?.id!==item.id||!(target instanceof Element))return false
    const action=target.closest("[data-cardiac-action]")?.getAttribute("data-cardiac-action")
    if(!action)return false
    setBioInfo(null)
    if(action==="close")return true
    const change=action==="auto"||action==="outer"||action==="inner"?{heartView:action}:action==="normal"||action==="plaque"||action==="weak"||action==="arrest"?{heartCase:action}:null
    if(change)setCardiacModes(prev=>({...prev,[item.id]:{...prev[item.id],...change} as Pick<MathModel,"heartView"|"heartCase">}))
    return true
  }
  const digestiveAction=(item:Item,target:EventTarget|null)=>{
    if(item.kind!=="math"||item.model.type!=="digestion"||selected?.id!==item.id||!(target instanceof Element))return false
    const pointId=target.closest("[data-digest-zoom]")?.getAttribute("data-digest-zoom")
    if(!pointId)return false
    setBioInfo(pointId==="back"?null:{objectId:item.id,pointId})
    return true
  }
  const strandAction=(item:Item,target:EventTarget|null)=>{
    if(item.kind!=="math"||item.model.type!=="dna"||selected?.id!==item.id||!(target instanceof Element))return false
    if(target.closest("[data-acid-compare]")){
      setAcidId(id=>id===item.id?null:item.id)
      setBioInfo(null)
      return true
    }
    const mode=target.closest("[data-strand-mode]")?.getAttribute("data-strand-mode")
    if(!mode)return false
    const frame=mathDemo?.id===item.id?mathDemo.model:item.model
    const next=normalizeMath({...frame,d:Number(mode)})
    if(next){stopMathDemo();setBioInfo(null);patchSelected({model:next} as Partial<MathItem>)}
    return true
  }
  const calvinAction=(item:Item,target:EventTarget|null)=>{
    if(item.kind!=="math"||item.model.type!=="photosynthesis"||!(target instanceof Element))return false
    const action=target.closest("[data-calvin-action]")?.getAttribute("data-calvin-action")
    if(!action)return false
    if(action==="open"||action==="back"){
      setCalvinId(action==="open"?item.id:null)
      return true
    }
    if(!["0","1","2"].includes(action)||selected?.id!==item.id)return false
    pauseMathDemo()
    const d=(Number(action)+.5)/3
    demoProgress.current=d
    setMathDemo({id:item.id,model:{...item.model,d},percent:Math.round(d*100)})
    return true
  }
  const toggleCellZoom=(item:MathItem)=>{
    const model=normalizeMath({...item.model,c:item.model.c===1?0:1})
    if(model)patchSelected({model} as Partial<MathItem>)
  }
  const chooseCellPart=(item:MathItem,pointId:string)=>{
    const b=cellImagePartIndex(item.model,pointId)
    if(b<0||!imageCell(item.model)||selected?.id!==item.id)return
    const model=normalizeMath({...item.model,b})
    if(model&&model.b!==item.model.b)patchSelected({model} as Partial<MathItem>)
    setBioInfo({objectId:item.id,pointId});openSide("properties")
  }
  const chooseBone=(item:MathItem,pointId:string)=>{if(!skeletalImageMode(item.model)||selected?.id!==item.id)return;const p=skeletalPartAt(pointId,item.model.b);const next=normalizeMath({...item.model,skeletalPart:item.model.skeletalPart===p?.id?undefined:p?.id,...(item.model.c===1&&p?{a:p.region}:{})});if(next)patchSelected({model:next} as Partial<MathItem>)}
  const skeletalAction=(item:MathItem,action:string)=>{if(!skeletalImageMode(item.model)||selected?.id!==item.id)return;const p=skeletalPartAt(item.model.skeletalPart,item.model.b);const next=normalizeMath(action==="close"?{...item.model,skeletalPart:undefined}:action==="reset"?{...item.model,c:0}:action==="region"?{...item.model,c:1,skeletalPart:undefined}:{...item.model,a:p?.region??item.model.a,c:1});if(next)patchSelected({model:next} as Partial<MathItem>)}
  const divisionAction=(item:MathItem,action:string,value?:number)=>{if(!isDivision(item.model)||selected?.id!==item.id)return;const frame=mathDemo?.id===item.id?mathDemo.model:item.model;if(action==="close"){setBioInfo(null);return}setBioInfo(null);stopMathDemo();const next=normalizeMath(action==="jump"&&Number.isFinite(value)?{...frame,a:Math.floor(value!),b:value!-Math.floor(value!)}:{...frame,c:action==="zoom-in"?1:0});if(next)patchSelected({model:next} as Partial<MathItem>)}
  const renderItem = (item:Item, parent:Item|null=null):ReactNode => {
    const children=childrenOf(item.id), clipId=`clip-${item.id}`, objectErase=!classMode&&tool==="eraser"&&eraserMode==="objects", interactive=classMode||tool==="select"||(directTouch&&(tool==="pen"||tool==="smart"))
    const flatRotation=item.kind==="shape"&&!is3DShape(item.shape)?item.rotationZ:0
    const displayItem=item.kind==="shape"&&foldPreview?.id===item.id?{...item,solidMode:"net" as const,unfolding:foldPreview.amount}:item
    const frame=item.kind==="math"?(mathDemo?.id===item.id?mathDemo.model:item.model):null
    const expanded=frame?.type==="photosynthesis"&&frame.bioStyle!=="schematic"&&calvinId===item.id
    const currentMath=expanded?{...frame,calvinDetail:true}:frame?.type==="lung"&&frame.bioStyle!=="schematic"?{...frame,lungView:lungModes[item.id],lungFocus:bioInfo?.objectId===item.id?bioInfo.pointId:undefined}:frame?.type==="heart-space"&&frame.bioStyle!=="schematic"?{...frame,heartFocus:bioInfo?.objectId===item.id?bioInfo.pointId:undefined}:frame?.type==="heart"&&frame.bioStyle!=="schematic"?{...frame,...cardiacModes[item.id],heartFocus:bioInfo?.objectId===item.id?bioInfo.pointId:undefined}:frame?.type==="digestion"&&frame.bioStyle!=="schematic"?{...frame,digestiveFocus:bioInfo?.objectId===item.id?bioInfo.pointId:undefined}:frame?.type==="dna"&&frame.bioStyle!=="schematic"
      ?{...frame,acidCompare:acidId===item.id,acidFocus:showBioPoints&&bioInfo?.objectId===item.id?bioInfo.pointId:undefined}:frame
    const visual = item.kind==="math"?<><MathInteractiveArt model={isDivision(currentMath!)?{...currentMath!,divisionFocus:bioInfo?.objectId===item.id?bioInfo.pointId:undefined}:currentMath!} width={item.width} height={item.height} id={item.id}/>{!classMode&&tool==="select"&&selected?.id===item.id&&!expanded&&showBioPoints&&biologyStyleKinds.has(item.model.type)&&<BiologyHotspots model={isDivision(currentMath!)||item.model.type==="dna"||item.model.type==="digestion"||item.model.type==="heart"||item.model.type==="lung"||item.model.type==="heart-space"?currentMath!:item.model} width={item.width} height={item.height} selectedId={skeletalImageMode(item.model)?item.model.skeletalPart:imageCell(item.model)?cellImagePartAt(item.model).id:bioInfo?.objectId===item.id?bioInfo.pointId:undefined} onSelect={pointId=>{if(skeletalImageMode(item.model))chooseBone(item,pointId);else if(imageCell(item.model))chooseCellPart(item,pointId);else if(isDivision(item.model)||item.model.type==="digestion"||item.model.type==="heart"||item.model.type==="lung"||item.model.type==="heart-space"){setBioInfo(bioInfo?.objectId===item.id&&bioInfo.pointId===pointId?null:{objectId:item.id,pointId})}else {setBioInfo({objectId:item.id,pointId});openSide("properties")}}}/>}</>:item.kind==="shape"?<g><ShapeArt item={displayItem as ShapeItem}/>{item.dimensions?.show&&geometryMetrics(item.shape,item.dimensions)&&<text x={item.width/2} y={item.height+17} textAnchor="middle" fontSize={12} fill="#334155" stroke="white" strokeWidth={3} paintOrder="stroke">{geometryMetrics(item.shape,item.dimensions)}</text>}</g>:item.kind==="graph"?<g><rect width={item.width} height={item.height} rx={12} fill={item.fill} stroke="#e2e8f0"/><GraphArt item={item}/></g>:item.kind==="plot3d" && parent?.kind==="graph"?<Plot3DArt item={item} parent={parent}/>:item.kind==="image"?<image href={item.src} width={item.width} height={item.height} preserveAspectRatio="xMidYMid meet"/>:item.kind==="text"?<foreignObject width={item.width} height={item.height}><div style={{width:"100%",height:"100%",overflow:"hidden",whiteSpace:"pre-wrap",overflowWrap:"anywhere",color:item.color,fontSize:item.fontSize,fontWeight:item.fontWeight,lineHeight:1.25,textAlign:item.align,padding:8}}>{item.formula ? <Formula source={item.text} /> : item.text}</div></foreignObject>:null
    return <g key={item.id} data-whiteboard-object={item.id} transform={`translate(${item.kind==="plot3d"?0:item.x} ${item.kind==="plot3d"?0:item.y})`} opacity={item.opacity}><defs><clipPath id={clipId}><rect x={4} y={4} width={Math.max(1,item.width-8)} height={Math.max(1,item.height-8)} rx={14}/></clipPath></defs><g transform={flatRotation?`rotate(${flatRotation} ${item.width/2} ${item.height/2})`:undefined} pointerEvents={interactive||objectErase?"all":"none"} tabIndex={interactive&&!classMode?0:undefined} role={interactive&&!classMode?"button":undefined} aria-label={interactive&&!classMode?"Objeto de pizarra. Pulsa Intro para editar":undefined} onKeyDown={e=>{if(!classMode&&interactive&&(e.key==="Enter"||e.key===" ")){e.preventDefault();e.stopPropagation();if(chemistryAction(item,e.target)||anatomyAction(item,e.target)||cardiacAction(item,e.target)||digestiveAction(item,e.target)||strandAction(item,e.target)||calvinAction(item,e.target)){e.stopPropagation();return}
    if(item.kind==="math"&&imageCell(item.model)&&selected?.id===item.id&&e.target instanceof Element&&e.target.closest("[data-cell-zoom]")){
      e.stopPropagation()
      toggleCellZoom(item)
      return
    }
    const divisionTarget=e.target instanceof Element?e.target.closest("[data-division-jump],[data-division-action]"):null;if(divisionTarget&&item.kind==="math"&&isDivision(item.model)&&selected?.id===item.id){e.stopPropagation();const jump=divisionTarget.getAttribute("data-division-jump");divisionAction(item,jump!==null?"jump":divisionTarget.getAttribute("data-division-action")||"",jump!==null?Number(jump):undefined);return}const action=e.target instanceof Element?e.target.closest("[data-skeletal-action]")?.getAttribute("data-skeletal-action"):null;if(action&&item.kind==="math"&&skeletalImageMode(item.model)){skeletalAction(item,action);return}const part=e.target instanceof Element?e.target.closest("[data-cell-part]")?.getAttribute("data-cell-part"):null;if(part&&item.kind==="math"&&imageCell(item.model)&&selected?.id===item.id)chooseCellPart(item,part);else reopenObjectProperties(item.id)}}} onPointerDown={(e)=>{if(!classMode&&tool==="select"&&e.button===0){if(chemistryAction(item,e.target)||anatomyAction(item,e.target)||cardiacAction(item,e.target)||digestiveAction(item,e.target)||strandAction(item,e.target)||calvinAction(item,e.target)){e.stopPropagation();return}
    if(item.kind==="math"&&imageCell(item.model)&&selected?.id===item.id&&e.target instanceof Element&&e.target.closest("[data-cell-zoom]")){
      e.stopPropagation()
      toggleCellZoom(item)
      return
    }
    const divisionTarget=e.target instanceof Element?e.target.closest("[data-division-jump],[data-division-action]"):null;if(divisionTarget&&item.kind==="math"&&isDivision(item.model)&&selected?.id===item.id){e.stopPropagation();const jump=divisionTarget.getAttribute("data-division-jump");divisionAction(item,jump!==null?"jump":divisionTarget.getAttribute("data-division-action")||"",jump!==null?Number(jump):undefined);return}}const action=e.target instanceof Element?e.target.closest("[data-skeletal-action]")?.getAttribute("data-skeletal-action"):null;if(action&&item.kind==="math"&&skeletalImageMode(item.model)&&selected?.id===item.id&&!classMode&&tool==="select"&&e.button===0){e.stopPropagation();skeletalAction(item,action);return}const target=e.target instanceof Element?e.target.closest("[data-cell-part]"):null,part=target?.getAttribute("data-cell-part");if(part&&item.kind==="math"&&imageCell(item.model)&&selected?.id===item.id&&!classMode&&tool==="select"&&e.button===0){e.stopPropagation();chooseCellPart(item,part);return}if(item.kind==="math"&&selected?.id===item.id&&e.target instanceof Element&&tool==="select"&&!classMode&&e.button===0){
      const drag=e.target.closest("[data-chem-drag]")?.getAttribute("data-chem-drag")
      if(drag){e.stopPropagation();if(mathDemo?.id===item.id)stopMathDemo();beginItem(e,{...item,model:currentMath!},"math-handle",drag);return}
    }
    if(item.kind==="math"&&(item.model.type==="cell-space"||item.model.type==="dna")&&e.target instanceof Element&&e.target.closest("[data-cell-orbit],[data-dna-orbit]")&&tool==="select"&&!classMode){
      if(mathDemo?.id===item.id)stopMathDemo()
      beginItem(e,{...item,model:currentMath!},"math-handle","biology-orbit")
      return
    }
    beginItem(e,item,"drag")}} className={objectErase?"cursor-pointer":interactive?"cursor-move":""}><title>{objectErase?"Toca para borrar el objeto completo":"Doble toque, doble clic o Intro para editar propiedades"}</title><rect width={item.width} height={item.height} fill="transparent"/>{visual}{children.length>0&&<g clipPath={`url(#${clipId})`}>{children.map((child)=>renderItem(child,item))}</g>}{objectErase&&eraserTarget===item.id&&<rect data-selection="true" data-object-eraser-highlight="true" x={1} y={1} width={Math.max(1,item.width-2)} height={Math.max(1,item.height-2)} rx={10} fill="#ef4444" fillOpacity={.08} stroke="#dc2626" strokeWidth={3} strokeDasharray="9 5" pointerEvents="none"/>}</g></g>
  }
  const selectionOverlay = selected&&!classMode&&tool!=="eraser" ? (()=>{const position=absolutePosition(selected),rotatable=isRotatable(selected);return <g data-selection="true" transform={`translate(${position.x} ${position.y})${selected.kind==="shape"&&!is3DShape(selected.shape)?` rotate(${selected.rotationZ} ${selected.width/2} ${selected.height/2})`:""}`}><rect x={-6} y={-6} width={selected.width+12} height={selected.height+12} rx={9} fill="none" stroke="#2563eb" strokeWidth={3} strokeDasharray="10 7" pointerEvents="none"/><g role="button" tabIndex={0} aria-label="Editar propiedades del objeto seleccionado" transform={`translate(${Math.max(5,selected.width-125)} ${position.y>=38?-36:selected.height+8})`} className="cursor-pointer" onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();reopenObjectProperties(selected.id)}} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();e.stopPropagation();reopenObjectProperties(selected.id)}}}><title>Recuperar parámetros y herramientas</title><rect width={115} height={28} rx={7} fill="#1d4ed8" stroke="white" strokeWidth={1.5}/><path d="M10 8 H23 M10 14 H23 M10 20 H23 M15 5 V11 M20 11 V17 M13 17 V23" stroke="white" fill="none" strokeWidth={1.5}/><text x={69} y={18} textAnchor="middle" fontSize={11} fontWeight={600} fill="white">Propiedades</text></g>{rotatable&&<g transform={`translate(${Math.max(8,selected.width/2-52)} -58)`} className="cursor-grab active:cursor-grabbing" onPointerDown={(e)=>beginItem(e,selected,"rotate")}><title>Arrastra para girar la figura o el gráfico</title><path d="M 52 40 L 52 52" stroke="#7c3aed" strokeWidth={3}/><rect width={104} height={40} rx={20} fill="#7c3aed" stroke="#fff" strokeWidth={3}/><path d="M 22 22a10 10 0 1 1 4 7" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round"/><path d="M 19 28l7 1-1-7" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"/><text x={61} y={25} fill="#fff" fontSize={14} fontWeight={900} textAnchor="middle">Girar</text></g>}{selected.kind==="math"&&!mathDemo&&mathHandles(selected.model,selected.width,selected.height).filter(h=>!(h.key==="science-spatial-rotate"&&selected.model.type==="cell-space"&&selected.model.bioStyle!=="schematic")&&!(h.key==="science-cell"&&imageCell(selected.model))).map(handle=><g key={handle.key} data-math-handle={handle.key} transform={`translate(${handle.x} ${handle.y})`} onPointerDown={e=>beginItem(e,selected,"math-handle",handle.key)} className="cursor-grab"><title>{handle.label}</title>{isDivision(selected.model)&&(handle.key==="science-control"||handle.key==="science-track")?<rect x={-20} y={-5} width={40} height={26} fill="transparent"/>:<circle r={20} fill="transparent"/>}<circle r={8} fill="#16a34a" stroke="white" strokeWidth={2}/></g>)}
    {selected.kind==="shape"&&selected.sketchPoints&&["polygon","line","vector"].includes(selected.shape)&&selected.sketchPoints.map((p,i)=><g key={i} data-vertex={i} transform={`translate(${p.x*selected.width} ${p.y*selected.height})`} onPointerDown={e=>beginItem(e,selected,"vertex",String(i))} className="cursor-grab"><title>Vértice {i+1}</title><circle r={20} fill="transparent"/><circle r={7} fill="#16a34a" stroke="white" strokeWidth={2}/></g>)}<rect x={selected.width-10} y={selected.height-10} width={22} height={22} rx={5} fill="#2563eb" stroke="#fff" strokeWidth={3} className="cursor-nwse-resize" onPointerDown={(e)=>beginItem(e,selected,"resize")}/></g>})():null
  const tabs:[Tab,string,ReactNode][]=[["background","Fondos",<Palette size={14}/>],["2d","2D",<Shapes size={14}/>],["3d","3D",<Box size={14}/>],["graphs","Gráficos",<Grid3X3 size={14}/>],["media","Contenido",<ImageIcon size={14}/>]]
  const selectedChildren = selected ? childrenOf(selected.id).length : 0

  const beginFreshNotebook=()=>{
    if(busy())return
    if(!entryChoice&&!saveBeforeNavigation())return
    if(entryChoice&&entryPrevious&&!saveLocal(entryPrevious,true,false)){setSaveError("No se pudo archivar el cuaderno anterior. Continúa o exporta una copia antes de crear otro.");return}
    setNotebook({...newNotebook(),localOwnerId:accountId||undefined});setEntryChoice(false);setEntryPrevious(null);setLessonMode(false);setClassLocked(false);setPanelOpen(false);setUndoStack([]);setRedoStack([]);setTool("pen");setClassSummaryOpen(false);setFitPage(false);setFitWidth(true);stopMathDemo();dismissWelcome();requestAnimationFrame(()=>scrollRef.current?.scrollTo({top:0,left:0}))
  }
  const resumeNotebook=()=>{if(!entryPrevious)return;setNotebook({...entryPrevious,localOwnerId:accountId||entryPrevious.localOwnerId});setEntryChoice(false);setEntryPrevious(null);setLessonMode(Boolean(entryPrevious.classRun));setClassLocked(false);dismissWelcome()}
  const guidedClass=Boolean(lessonMode&&activeClass)
  if(!hydrated&&saveError)return <main className="mx-auto max-w-xl space-y-4 p-6"><h1 className="text-xl font-bold">No se pudo abrir el cuaderno</h1><p role="alert" className="text-sm text-slate-700">{saveError}</p><p className="text-sm text-slate-600">No se ha reemplazado el cuaderno guardado.</p><div className="flex flex-wrap gap-2"><button className={button+" border"} onClick={()=>replaceDestination("/pizarra-interactiva?mode=notebook")}>Abrir cuaderno actual</button><button className={button+" border"} onClick={exitNotebook}>Volver al panel de EDUAI</button></div></main>
  return <div ref={shellRef} data-whiteboard-shell="true" data-whiteboard-presentation-mode={presentation?"true":"false"} data-whiteboard-controls-compact={compactControls?"true":"false"} data-class-shell={guidedClass?"true":undefined} data-whiteboard-expanded={expanded?"true":"false"} className="flex h-[100dvh] w-full min-w-0 max-w-full min-h-0 flex-col overflow-hidden bg-slate-100 text-slate-900">
    <header inert={entryChoice||undefined} data-whiteboard-header="true" data-class-header={guidedClass?"true":undefined} className="z-40 flex min-w-0 shrink-0 items-center gap-1 overflow-x-auto sm:gap-2 border-b bg-white px-2 py-1"><button title="Volver al panel de EDUAI" aria-label="Volver al panel de EDUAI" onClick={exitNotebook} className={button}><ArrowLeft size={16}/></button><h1 className="min-w-0 flex-1 truncate text-sm font-bold">Cuaderno digital interactivo</h1><button type="button" data-notebook-new="true" aria-label="Nuevo cuaderno" disabled={!hydrated||entryChoice} onClick={beginFreshNotebook} className={button+" shrink-0 border bg-blue-600 !text-white"}><Plus size={15}/>Nuevo cuaderno</button><span className="hidden max-w-32 truncate text-xs text-slate-500 md:block">{notebook.title}</span><span title={saveError||"Estado de guardado"} role="status" className={"shrink-0 text-xs "+(saveError?"text-rose-700":"text-slate-500")}>{cloud==="synced"?"Guardado automático ✓":cloud==="saving"?"Sincronizando…":cloud==="error"?"Sin guardar":saveError?"Copia local · pendiente":"Guardado local"}</span><button disabled={!hydrated||entryChoice} onClick={()=>queueSave({...notebook,localOwnerId:notebook.localOwnerId||accountId||undefined},0)} className={`${button} bg-blue-600 text-white`}><Save size={15}/>Guardar</button><button type="button" aria-pressed={lessonMode} onClick={toggleLessonMode} title={lessonMode?"Cambiar a modo cuaderno":"Abrir modo clase"} className={`${button} shrink-0 border ${lessonMode?"border-blue-300 bg-blue-50 text-blue-800":""}`}><BookOpen size={15}/>{lessonMode?"Modo cuaderno":"Modo clase"}</button><button className={button+" shrink-0 border text-teal-800"} onClick={enterLaboratory}>⚗ Terminal de química</button><button onClick={()=>void openJournal()} disabled={journalOpening} className={button+" shrink-0 border"}><Layers size={15}/>{journalOpening?"Abriendo…":"Bitácoras"}</button><NotebookDictionary model={selected?.kind==="math"?(mathDemo?.id===selected.id?mathDemo.model:selected.model):undefined}/><button type="button" aria-label="Guía de la pizarra" title="Guía de la pizarra" onClick={()=>setWelcomeOpen(true)} className={`${button} shrink-0 border px-2`}><HelpCircle size={17}/></button><button aria-label={expanded?"Reducir":"Expandir"} title={expanded?"Restaurar tamaño del lienzo":"Ampliar lienzo manteniendo paneles"} aria-pressed={expanded} onClick={()=>{setExpanded(v=>!v)}} className={button}>{expanded?<Minimize2 size={16}/>:<Expand size={16}/>}</button><button type="button" data-compact-toggle="true" className={button+" shrink-0 border"} aria-expanded={!compactControls} onClick={()=>setCompactControls(v=>!v)}>{compactControls?"Mostrar menús":"Ocultar menús"}</button><button type="button" data-presentation-toggle="true" className={button+" shrink-0 border"} aria-pressed={presentation} title={presentation?"Salir de pantalla completa":"Pantalla completa editable"} onClick={()=>presentation?leavePresentation():enterPresentation()}>{presentation?<Minimize2 size={16}/>:<Expand size={16}/>} {presentation?"Salir de pantalla completa":"Pantalla completa"}</button></header>
    <main inert={entryChoice||undefined} className="flex min-h-0 min-w-0 flex-1 flex-col gap-1 p-1">
      {guidedClass&&activeClass&&<div data-class-flow-container="true" hidden={compactControls}><ClassFlow run={activeClass} active={page.id} onSelect={selectClassStep} agendaOpen={classAgendaOpen} utilitiesOpen={classUtilitiesOpen} onAgenda={()=>{setPanelOpen(false);setClassAgendaOpen(v=>panelOpen||!v);if(window.matchMedia("(max-width:1023px)").matches)setClassUtilitiesOpen(false)}} onUtilities={()=>{setClassUtilitiesOpen(v=>!v);if(window.matchMedia("(max-width:1023px)").matches){setClassAgendaOpen(false);setPanelOpen(false)}}} onNew={()=>{if(!busy()){setSyncPlanning(false);setInitialPlanning("");setClassPicker(true)}}}/></div>}
      {guidedClass&&<div className="edu-class-status" data-class-status="true" hidden={compactControls}><span>{classLocked?"Edición bloqueada":"Clase editable"}</span><button className="edu-class-pill" onClick={()=>{if(!busy()){setClassLocked(v=>!v);setPanelOpen(false)}}}>{classLocked?"Activar edición":"Bloquear edición"}</button><button className="edu-class-pill" onClick={()=>presentation?leavePresentation():enterPresentation()}>{presentation?"Salir de presentación":"Modo presentación"}</button></div>}
      <div data-whiteboard-focus-toolbar="true" className="flex shrink-0 min-w-0 items-center gap-1 overflow-x-auto whitespace-nowrap rounded-lg border bg-white px-1 py-0.5"><button type="button" className={button+" shrink-0 border"} onClick={()=>setCompactControls(v=>!v)} aria-expanded={!compactControls}>{compactControls?"Mostrar menús":"Ocultar menús"}</button>{guidedClass&&<><button type="button" className={button+" shrink-0 border"} onClick={()=>{setPanelOpen(false);setClassAgendaOpen(v=>!v);if(window.matchMedia("(max-width:1023px)").matches)setClassUtilitiesOpen(false)}} aria-expanded={classAgendaOpen}>Agenda</button><button type="button" className={button+" shrink-0 border"} onClick={()=>{setClassUtilitiesOpen(v=>!v);if(window.matchMedia("(max-width:1023px)").matches){setClassAgendaOpen(false);setPanelOpen(false)}}} aria-expanded={classUtilitiesOpen}>Temporizador</button><button type="button" className={button+" shrink-0 border"} onClick={()=>setClassDetailsOpen(v=>!v)} aria-expanded={classDetailsOpen}>Actividad</button><span className="shrink-0 text-xs">{activeStep?.title}</span></>}{presentation&&<button type="button" data-presentation-exit="true" className={button+" shrink-0 border"} onClick={leavePresentation}>Salir de pantalla completa</button>}</div>{classMode?<div className="flex shrink-0 items-center gap-2 rounded-lg border bg-white p-1 text-xs" style={guidedClass&&!mathDemo&&!(selected?.kind==="math"&&scienceDefinition(selected.model.type)?.animation)?{display:"none"}:undefined}>{!guidedClass&&<span className="px-2">Presentación: objetos protegidos contra arrastre</span>}{selected?.kind==="math"&&scienceDefinition(selected.model.type)?.animation&&<button onClick={()=>runMathDemo()} className={`${button} bg-indigo-600 text-white`}>Animar</button>}{mathDemo&&<><button onClick={()=>demoPlaying?pauseMathDemo():runMathDemo(true)} className={button}>{demoPlaying?"Pausar":"Continuar / repetir"}</button><button onClick={stopMathDemo} className={button}>Restablecer</button></>}</div>:<div data-whiteboard-toolbar="compact" className="flex shrink-0 items-center gap-1 overflow-x-auto whitespace-nowrap rounded-lg border bg-white px-1 py-0.5">
        <button aria-expanded={panelOpen} onClick={()=>{if(!panelOpen){sideTrail.current=[];setSideSection("menu");if(guidedClass&&window.matchMedia("(max-width:1023px)").matches)setClassUtilitiesOpen(false)}setPanelOpen(v=>!v)}} className={`${button} shrink-0 border ${panelOpen?"bg-blue-50 text-blue-700":""}`}><Layers size={16}/>Panel</button>
        {([["select","Mover",<MousePointer2 size={16}/>],["pen","Lápiz",<Brush size={16}/>],["smart","Inteligente",<Sparkles size={16}/>],["formula","Fórmula",<Type size={16}/>],["marker","Resaltar",<Highlighter size={16}/>],["eraser","Borrar",<Eraser size={16}/>],["sketch","Boceto",<Shapes size={16}/>]] as [Tool,string,ReactNode][]).map(([key,label,icon])=><button key={key} title={label} aria-label={label} type="button" aria-pressed={tool===key} onClick={()=>{if(busy())return;smartIds.current={pageId:"",ids:[]};setTool(key);if(key==="formula"){formulaIds.current={pageId:page.id,ids:[]};openSide("formula");setFormulaStatus("Escribe una fórmula y pulsa Reconocer.")}else if(key==="sketch"){openSide("notebook")}}} className={`${button} shrink-0 px-2 ${tool===key?"bg-blue-600 text-white":"text-slate-700"}`}>{icon}<span className="hidden xl:inline">{label}</span></button>)}
        {tool==="eraser"&&<><label className="flex shrink-0 items-center gap-1 px-1 text-xs">Borrar<select aria-label="Modo de borrado" value={eraserMode} disabled={busy()} onChange={e=>{if(!busy())setEraserMode(e.target.value as "ink"|"objects")}} className="rounded-md border border-blue-200 bg-white px-1 py-1"><option value="ink">Goma parcial</option><option value="objects">Objeto completo</option></select></label>{eraserMode==="ink"?<label className="flex shrink-0 items-center gap-1 px-1 text-xs">Goma<select aria-label="Tamaño de la goma" value={eraserRadius} disabled={!!eraserGesture.current} onChange={e=>{if(!busy())setEraserRadius(Number(e.target.value))}} className="rounded-md border bg-white px-1 py-1"><option value={12}>Pequeña</option><option value={24}>Mediana</option><option value={40}>Grande</option></select></label>:<span className="shrink-0 px-1 text-xs text-slate-600">Toca un objeto para eliminarlo</span>}</>}
        {eraserWarning&&<span role="status" className="shrink-0 text-xs text-rose-700">{eraserWarning}</span>}
        <button aria-label="Estilo del trazo" title="Estilo del trazo" onClick={()=>toggleSide("style")} className={`${button} shrink-0 px-2 border`}><Palette size={15}/><span className="h-3 w-3 rounded-full border" style={{background:color}}/><ChevronDown size={12}/></button>
        <button onClick={()=>toggleSide("insert")} className={`${button} shrink-0 border`}><Plus size={15}/>Insertar</button>
        <button title="Diseño de página" aria-label="Diseño de página" onClick={()=>toggleSide("page")} className={`${button} shrink-0 px-2`}><Grid3X3 size={16}/></button>
        {selected&&<button title="Propiedades del objeto" aria-label="Propiedades del objeto" onClick={()=>toggleSide("properties")} className={`${button} shrink-0 px-2`}><Layers size={15}/></button>}
        <button aria-label="Deshacer" title="Deshacer" onClick={undo} disabled={!undoStack.length} className={`${button} shrink-0 px-2`}><Undo2 size={16}/></button><button aria-label="Rehacer" title="Rehacer" onClick={redo} disabled={!redoStack.length} className={`${button} shrink-0 px-2`}><Redo2 size={16}/></button>
      </div>}
      <section data-whiteboard-layout="left-sidebar" data-class-grid={guidedClass?"true":undefined} data-class-left={((panelOpen&&!classMode)||(guidedClass&&classAgendaOpen))?"true":"false"} data-class-right={guidedClass&&classUtilitiesOpen?"true":"false"} className={`relative grid min-h-0 min-w-0 flex-1 gap-1 ${!guidedClass&&panelOpen&&!classMode?"lg:grid-cols-[280px_minmax(0,1fr)]":"grid-cols-[minmax(0,1fr)]"}`}>
        {lessonMode&&activeClass&&classAgendaOpen&&(!panelOpen||classMode)&&<div data-class-left-panel="true" className="absolute inset-y-0 left-0 z-30 flex w-[min(86vw,280px)] min-h-0 flex-col lg:static lg:w-auto"><ClassAgenda run={activeClass} active={page.id} onSelect={selectClassStep} onPatch={patchClassStep} onNotes={notes=>patchClass(run=>({...run,notes}))} onAdd={addClassStep} onDefer={deferClassStep} onFinish={finishClass} onDuplicate={duplicateClassObject} canDuplicate={Boolean(selected)} onHistory={openClassHistory} onSync={openPlanningSync} onMeta={patch=>setNotebook(n=>{if(!n.classRun)return n;const nextCourse=patch.course??n.classRun.course;const run={...n.classRun,...patch,...(nextCourse!==n.classRun.course?{roster:[],rosterCourse:nextCourse}: {})};return {...n,title:[chileDate(Date.parse(run.startedAt)),run.course,run.subject,run.title].filter(Boolean).join(" · ").slice(0,240),classRun:run,updatedAt:now()}})} onResource={openClassResource} onResourceEdit={editClassResource} onClose={()=>setClassAgendaOpen(false)} onAdvance={advanceClass} onMove={moveClassStep} onIndicator={(index,met)=>patchClass(run=>({...run,indicators:run.indicators.map((item,i)=>i===index?{...item,met}:item)}))}/></div>}
        {panelOpen&&!classMode&&<><button aria-label="Cerrar panel" onClick={()=>setPanelOpen(false)} className="absolute inset-0 z-40 bg-slate-900/30 lg:hidden"/><aside data-whiteboard-sidebar="left" data-class-left-panel={guidedClass?"true":undefined} className="absolute inset-y-0 left-0 z-50 flex w-[min(86vw,280px)] min-h-0 flex-col overflow-hidden rounded-lg border bg-white shadow-lg lg:static lg:w-auto lg:shadow-none">
          <div className="flex shrink-0 items-center justify-between border-b px-2 py-1">{sideSection!=="menu"?<button title="Atrás" onClick={backSide} className={`${button} px-2`}><ChevronLeft size={15}/>Atrás</button>:<strong className="text-xs">Herramientas</strong>}<button title="Cerrar panel" aria-label="Cerrar panel" onClick={()=>setPanelOpen(false)} className={`${button} px-2`}><X size={15}/></button></div>
          <div data-whiteboard-tools="left" key={sideSection+":"+tab+":"+subject} className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50/60 p-2">
          {sideSection==="menu"&&<WhiteboardToolMenu onOpen={goSide} onHelp={()=>setWelcomeOpen(true)}/> }
          {sideSection==="notebook"&&<>            <div className="space-y-2 border-b border-slate-200 p-3">
              <label className="block text-[9px] font-black uppercase tracking-wider text-slate-400">Nombre del cuaderno</label>
              <input aria-label="Nombre del cuaderno" value={notebook.title} onChange={(e)=>setNotebook((n)=>({...n,title:e.target.value,updatedAt:now()}))} className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold outline-none focus:border-blue-400"/>
              <button onClick={()=>void loadLibrary()} className="flex w-full items-center gap-2 rounded-xl bg-blue-50 px-2.5 py-2 text-left text-[11px] font-bold text-blue-700"><BookOpen size={14}/><span className="min-w-0"><span className="block truncate">📁 {notebook.folder||"Mis cuadernos"}</span><small className="font-medium text-blue-500">Todos los cuadernos guardados</small></span></button>
              {saveError && <p role="status" className="text-xs text-rose-700">{saveError}</p>}
            </div>
            <div className="space-y-2 p-2">
              <div className="text-xs text-slate-500 px-2">Organización del cuaderno</div>
              {tool === "sketch" && <SketchPanel
                key={`${page.id}:${selectedInk.map(stroke => stroke.id).join(",")}`}
                strokes={selectedInk.map(({ id, points }) => ({ id, points }))}
                sketch={sketch} canConvertVector={Boolean(vector)}
                canExtrude={Boolean(sketch?.kind === "polygon" && sketch.points && extrudePolygon(sketch.points))}
                solids={[...shapes3d.map(([id, label]) => ({ id, label })), { id: "axes3d", label: "Sistema de ejes 3D" }]}
                convert={convertSketch} insertText={insertSketchText}
              />}
              <button onClick={beginFreshNotebook} className={`${button} w-full justify-start text-slate-700`}><Plus size={15}/>Nuevo cuaderno</button>
            </div>
</>}
          {sideSection==="style"&&<div className="space-y-3 rounded-lg border bg-white p-3"><div className="flex flex-wrap gap-2">{["#0f172a","#2563eb","#16a34a","#dc2626","#f59e0b","#7c3aed","#ffffff"].map(c=><button key={c} aria-label={`Color ${c}`} aria-pressed={color===c} onClick={()=>setColor(c)} className="h-8 w-8 rounded-full border" style={{background:c,outline:color===c?"2px solid #2563eb":"none"}}/>)}</div><label className="flex items-center justify-between text-xs">Personalizado<input type="color" value={color} onChange={e=>setColor(e.target.value)}/></label><label className="block text-xs">Grosor · {width}<input type="range" min={2} max={18} value={width} onChange={e=>setWidth(Number(e.target.value))} className="w-full"/></label></div>}
          {sideSection==="page"&&<h2 className="mb-2 text-xs font-bold">Diseño de página</h2>}
          {sideSection==="insert"&&<div className="space-y-2"><h2 className="text-xs font-bold">Insertar objeto</h2><PanelSection title="Matemática y ciencias" initialOpen>{(["Matemática","Física","Química","Biología"] as const).map(name=><button key={name} onClick={()=>{setSubject(name);setModelSearch("");goSide("subject")}} className="w-full rounded-lg border p-3 text-left text-xs font-semibold hover:bg-blue-50">{name} <ChevronRight size={14} className="float-right"/></button>)}</PanelSection><PanelSection title="Figuras, gráficos y contenido">{tabs.filter(([key])=>key!=="background").map(([key,label,icon])=><button key={key} onClick={()=>{setTab(key);goSide("content")}} className="flex w-full items-center gap-2 rounded-lg border p-3 text-left text-xs font-semibold">{icon}{label}<ChevronRight size={14} className="ml-auto"/></button>)}</PanelSection></div>}
          {sideSection==="library"&&<div className="space-y-3"><h2 className="text-sm font-bold">Biblioteca científica</h2><p className="text-xs text-slate-600">Fuentes externas de referencia. Se abren solo al pulsarlas; no se descargan recursos automáticamente. Revisa derechos de uso y créditos antes de importar.</p>{labResources.map(resource=><a key={resource.url} href={resource.url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border p-3 hover:bg-blue-50"><strong className="text-xs">{resource.label}</strong><p className="mt-1 text-xs text-slate-600">{resource.description}</p></a>)}<button onClick={()=>{setTab("media");goSide("content")}} className={`${button} w-full border`}>Importar imagen propia</button></div>}
          {sideSection==="lab"&&<div key={selected?.id||"empty"} className="space-y-2"><h2 className="text-sm font-bold">Registro de laboratorio</h2><button type="button" onClick={()=>void openJournal()} disabled={journalOpening} className="block w-full rounded-lg border p-3 text-left text-sm font-semibold text-blue-700">Abrir historial de bitácoras →</button>{selected?.kind==="math"&&scienceDefinition(selected.model.type)?<><p className="text-xs font-semibold">{scienceDefinition(selected.model.type)?.label}</p><p className="text-xs text-slate-600">Registra observaciones de la simulación, sin nombres ni datos personales. Se guardan con este objeto.</p><label className="flex items-center gap-2 rounded-lg border p-2 text-xs font-semibold"><input type="checkbox" checked={recording[selected.id]?.notebookId===notebook.id} onChange={e=>recordSimulation(selected,e.target.checked)}/> Activar bitácora para esta simulación</label><PanelSection title="Actividad guiada"><p className="mt-2 whitespace-pre-wrap text-xs">{experimentGuide(scienceDefinition(selected.model.type)!).question}</p><p className="mt-2 whitespace-pre-wrap text-xs">{experimentGuide(scienceDefinition(selected.model.type)!).variables}</p><p className="mt-2 whitespace-pre-wrap text-xs">{experimentGuide(scienceDefinition(selected.model.type)!).procedure}</p></PanelSection>{(captureMeasurement(selected.model)!==null||["lab-mix","lab-density","lab-heat","refraction"].includes(selected.model.type)||!!selected.model.measurements?.length)&&(()=>{const model=selected.model,rows=model.measurements||[],current=captureMeasurement(model),names=Array.from({length:4},(_,i)=>scienceDefinition(model.type)!.parameters.find(p=>p.key===["a","b","c","d"][i])?.label||"No utilizado "+(i+1));return <PanelSection title="Tabla de mediciones" meta={rows.length+"/30"}><p>{current?"Resultado simulado: "+current.result+" "+current.unit:"Sin resultado numérico en este estado. Ajusta los parámetros."}</p><button type="button" disabled={!current||rows.length>=30} onClick={()=>{if(current&&rows.length<30)patchSelected({model:{...model,measurements:[...rows,current]}} as Partial<MathItem>)}} className={`${button} w-full bg-blue-600 text-white disabled:opacity-40`}>Registrar medición actual</button>{rows.length>0&&<><div className="max-h-52 overflow-auto"><table className="w-full text-left text-xs"><thead><tr><th>#</th><th>Resultado</th><th>Unidad</th><th/></tr></thead><tbody>{rows.map((row,i)=><tr key={i} className="border-t"><td>{i+1}</td><td title={row.parameters.map((v,j)=>names[j]+": "+v).join(" · ")}>{row.result}</td><td>{row.unit}</td><td><button type="button" aria-label={"Quitar medición "+(i+1)} onClick={()=>patchSelected({model:{...model,measurements:rows.filter((_,j)=>j!==i)}} as Partial<MathItem>)} className="p-1 text-red-700">×</button></td></tr>)}</tbody></table></div><button type="button" onClick={()=>{const blob=new Blob(["\uFEFF",measurementsCsv(rows,[...names,"Resultado","Unidad"])],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="eduai-mediciones.csv";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}} className={`${button} w-full border`}>Exportar CSV</button><PanelSection title="Gráfico de resultados"><LabResultChart key={selected.id} kind={model.type} rows={rows} labels={names}/></PanelSection></>}</PanelSection>})()}<PanelSection title="Informe del experimento">{labNotesFields.map(key=><label key={key} className="block text-xs font-semibold">{{question:"Pregunta de investigación",hypothesis:"Hipótesis",variables:"Variables",procedure:"Procedimiento",observations:"Observaciones y resultados",conclusion:"Conclusión"}[key]}<textarea key={selected.id+":"+key} defaultValue={selected.model.labNotes?.[key]||""} rows={3} maxLength={1200} onBlur={e=>{const notes=normalizeLabNotes({...selected.model.labNotes,[key]:e.currentTarget.value});if((selected.model.labNotes?.[key]||"")!==e.currentTarget.value)patchSelected({model:{...selected.model,labNotes:notes}} as Partial<MathItem>)}} className="mt-1 w-full rounded-md border p-2 text-xs font-normal"/></label>)}</PanelSection><button type="button" disabled={!hydrated||entryChoice} onClick={()=>queueSave({...notebook,localOwnerId:notebook.localOwnerId||accountId||undefined},0)} className={`${button} w-full bg-blue-600 text-white`}>Guardar cuaderno</button></>:<p className="text-xs text-slate-500">Selecciona o inserta una simulación científica para iniciar su registro.</p>}</div>}
          {sideSection==="subject"&&<div className="space-y-3"><h2 className="text-sm font-bold">{subject}</h2>{subject==="Química"&&<div className="grid gap-2"><button onClick={enterLaboratory} className="rounded-xl bg-teal-700 p-3 text-sm font-bold text-white">Terminal de química · 1.º medio</button><a href={phet} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-700">Más simulaciones en PhET ↗</a></div>}<input aria-label="Buscar modelo" value={modelSearch} onChange={e=>setModelSearch(e.target.value)} placeholder="Buscar herramienta…" className="w-full rounded-lg border p-2 text-xs"/>{(()=>{const search=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),matches=(label:string)=>search(label).includes(search(modelSearch)),groups=subject==="Matemática"?mathGroups.map(g=>({label:g.label,items:mathTemplates.filter(([k,l])=>(g.keys as readonly string[]).includes(k)&&matches(l))})):sciencePanelGroups.filter(g=>g.subject===subject).map(g=>({label:g.label,items:scienceTemplates.filter(([k,l])=>(g.keys as readonly string[]).includes(k)&&matches(l))}));return <>{groups.filter(g=>g.items.length).map(g=><PanelSection key={g.label+":"+Boolean(modelSearch.trim())} title={g.label} initialOpen={Boolean(modelSearch.trim())} meta={String(g.items.length)}><div className="grid grid-cols-2 gap-1">{g.items.map(([key,label,model])=><button key={key} onClick={()=>addMath(model)} className="min-h-11 rounded-md border border-slate-200 bg-slate-50 p-2 text-left text-xs font-medium hover:border-blue-300 hover:bg-blue-50">{label}</button>)}</div></PanelSection>)}{groups.every(g=>!g.items.length)&&<p className="text-xs text-slate-500">No hay resultados.</p>}</>})()}</div>}
                    {sideSection==="page"&&<div className="space-y-3"><h2 className="text-sm font-bold">Fondos por página</h2><div className="grid grid-cols-2 gap-2">{backgrounds.map((b)=><button key={b.id} onClick={()=>setBackground(b.id)} className={`rounded-2xl border p-3 text-left ${background===b.id?"border-blue-500 bg-blue-50 ring-2 ring-blue-100":"border-slate-200"}`}><div className={`mb-1 h-9 rounded-xl border ${b.id==="black"?"bg-slate-950":b.id==="blue"?"bg-blue-950":b.id==="ruled"?"bg-[repeating-linear-gradient(to_bottom,#fff_0,#fff_14px,#bfdbfe_15px)]":b.id==="grid"?"bg-[linear-gradient(#e2e8f0_1px,transparent_1px),linear-gradient(90deg,#e2e8f0_1px,transparent_1px)] bg-[size:14px_14px]":b.id==="dots"?"bg-[radial-gradient(#94a3b8_1px,transparent_1px)] bg-[size:12px_12px]":"bg-white"}`}/><p className="text-xs font-bold">{b.label}</p></button>)}</div></div>}
          {sideSection==="content"&&tab==="2d"&&<div className="space-y-3"><h2 className="text-sm font-bold">Figuras y vectores 2D</h2>{[{"label":"Polígonos","keys":["rectangle","square","triangle","diamond","pentagon","hexagon","star"]},{"label":"Círculos y elipses","keys":["circle","ellipse"]},{"label":"Rectas, vectores y ángulos","keys":["line","arrow","vector","angle"]}].map((group,i)=><PanelSection key={group.label} title={group.label} initialOpen={i===0} meta={String(group.keys.length)}><div className="grid grid-cols-2 gap-2">{shapes2d.filter(([shape])=>group.keys.includes(shape)).map(([shape,label])=><button key={shape} onClick={()=>addShape(shape)} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs font-semibold hover:bg-blue-50"><svg viewBox="0 0 100 66" className="mb-1 h-12 w-full" aria-hidden="true"><ShapeArt item={{id:"preview-"+shape,kind:"shape",shape,x:0,y:0,width:100,height:66,opacity:1,createdAt:"",stroke:"#2563eb",fill:"#dbeafe",strokeWidth:1.6,rotationX:0,rotationY:0,rotationZ:0}}/></svg>{label}</button>)}</div></PanelSection>)}</div>}
          {sideSection==="content"&&tab==="3d"&&<div className="space-y-3"><h2 className="text-sm font-bold">Sólidos geométricos 3D</h2><p className="text-xs text-slate-500">Modelos rotables con contenido interno asociado.</p>{[{"label":"Poliedros","keys":["cube","prism","pyramid","tetrahedron","triangular-prism"]},{"label":"Cuerpos redondos","keys":["cylinder","cone","sphere"]}].map((group,i)=><PanelSection key={group.label} title={group.label} initialOpen={i===0} meta={String(group.keys.length)}><div className="grid grid-cols-2 gap-2">{shapes3d.filter(([shape])=>group.keys.includes(shape)).map(([shape,label])=><button key={shape} onClick={()=>addShape(shape)} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs font-semibold hover:bg-violet-50"><svg viewBox="0 0 100 76" className="mb-1 h-14 w-full" aria-hidden="true"><ShapeArt item={{id:"preview-"+shape,kind:"shape",shape,x:0,y:0,width:100,height:76,opacity:1,createdAt:"",stroke:"#475569",fill:"transparent",strokeWidth:1.6,rotationX:18,rotationY:-24,rotationZ:0}}/></svg>{label}</button>)}</div></PanelSection>)}</div>}
          {sideSection==="content"&&tab==="graphs"&&<div className="space-y-2"><h2 className="text-sm font-bold">Gráficos y datos</h2><p className="text-xs text-slate-500">Selecciona el tipo y añade funciones, datos y variables desde Propiedades.</p><PanelSection title="Insertar gráfico" initialOpen><PanelAction label="Tipo de gráfico" options={graphs.map(([value,label])=>({value,label}))} actionLabel="Insertar gráfico" onAction={value=>{const entry=graphs.find(([key])=>key===value);if(entry)addGraph(entry[0])}}/></PanelSection></div>}
          {sideSection==="content"&&tab==="media"&&<div className="space-y-2"><h2 className="text-sm font-bold">Contenido para tus apuntes</h2><p className="mb-3 text-xs text-slate-500">Las imágenes y textos se pueden mover, redimensionar y dibujar por encima.</p><button onClick={()=>addText()} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left"><Type size={18} className="text-blue-600"/><span className="text-xs font-bold">Agregar texto</span></button><button onClick={()=>requestImage()} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left"><Upload size={18} className="text-indigo-600"/><span className="text-xs font-bold">Adjuntar imagen</span></button><button onClick={()=>void openCamera()} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left"><Camera size={18} className="text-emerald-600"/><span className="text-xs font-bold">Tomar fotografía</span></button><div data-ai-visual-panel="compact" className="rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-3">
  <button onClick={()=>setShowAi((value)=>!value)} className="flex w-full items-center justify-between gap-3 text-left">
    <span className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 text-white"><Sparkles size={16}/></span><span><strong className="block text-xs text-violet-950">Imagen / Sticker IA</strong><small className="text-[10px] text-violet-600">Generador compacto para apuntes</small></span></span>
    {showAi?<ChevronUp size={16} className="text-violet-600"/>:<ChevronDown size={16} className="text-violet-600"/>}
  </button>
  {showAi&&<div className="mt-3 space-y-2 border-t border-violet-200 pt-3">
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1">
      <button onClick={()=>setAiMode("image")} className={`${button} h-8 ${aiMode==="image"?"bg-blue-600 text-white":"text-slate-600"}`}><ImageIcon size={13}/>Imagen</button>
      <button onClick={()=>setAiMode("sticker")} className={`${button} h-8 ${aiMode==="sticker"?"bg-fuchsia-600 text-white":"text-slate-600"}`}><Sparkles size={13}/>Sticker</button>
    </div>
    <textarea value={aiPrompt} onChange={(event)=>setAiPrompt(event.target.value)} rows={2} className="w-full resize-none rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs outline-none focus:border-violet-400" placeholder={aiMode==="sticker"?"Ej.: átomo feliz estilo científico":"Ej.: esquema del sistema solar"}/>
    <select value={aiStyle} onChange={(event)=>setAiStyle(event.target.value)} className="h-9 w-full rounded-xl border border-violet-200 bg-white px-2 text-xs">
      <option value="educational">Educativo</option><option value="infographic">Infografía</option><option value="flat design">Diseño plano</option><option value="sketch">Boceto</option><option value="3d render">Render 3D</option><option value="realistic">Realista</option><option value="kawaii">Kawaii</option>
    </select>
    {aiPreview&&<div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white p-2"><img src={aiPreview} alt="Último recurso generado" className="h-14 w-14 rounded-lg object-contain"/><span className="text-[10px] font-semibold text-emerald-700">Insertado en el lienzo. Puedes moverlo y cambiar su tamaño.</span></div>}
    {aiError&&<div className="rounded-xl bg-rose-100 px-3 py-2 text-[10px] text-rose-700">{aiError}</div>}
    <button onClick={()=>void generateAi()} disabled={!aiPrompt.trim()||aiLoading} className={`${button} w-full bg-violet-600 text-white`}>{aiLoading?<LoaderCircle size={14} className="animate-spin"/>:<Sparkles size={14}/>} {aiLoading?"Generando...":aiMode==="sticker"?"Generar e insertar sticker":"Generar e insertar imagen"}</button>
    <p className="text-center text-[9px] text-violet-500">El recurso se agrega directamente al cuaderno.</p>
  </div>}
</div><div className="my-3 h-px bg-slate-200"/><button onClick={()=>importRef.current?.click()} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left"><FileJson size={18}/><span className="text-xs font-bold">Importar material</span></button><button onClick={exportJson} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left"><Download size={18}/><span className="text-xs font-bold">Exportar cuaderno editable</span></button><div className="grid grid-cols-2 gap-2"><button onClick={()=>void exportPage("png")} disabled={exporting} className={`${button} border border-slate-200`}><ImageIcon size={14}/>PNG</button><button onClick={()=>void exportPage("pdf")} disabled={exporting} className={`${button} border border-slate-200`}><FileText size={14}/>PDF</button></div></div>}

                {sideSection==="formula"&&<div className="space-y-2 rounded-lg border bg-white p-2">
        <label className="block text-xs font-bold">Fórmula editable<input value={formulaDraft} onChange={e=>setFormulaDraft(e.target.value)} maxLength={160} placeholder="y=sin(x), 1/2+1/3, x+y=5;x-y=1" className="mt-1 w-full rounded-lg border p-2 text-sm"/></label>
        <button type="button" disabled={formulaBusy} onClick={()=>void recognizeFormula()} className={`${button} border`}>{formulaBusy?"Reconociendo…":"Reconocer manuscrito (IA)"}</button>
        <button type="button" disabled={!formulaModel||formulaBusy} onClick={()=>{if(formulaModel){addMath(formulaModel);setFormulaStatus("Objeto interactivo insertado.")}}} className={`${button} bg-blue-600 text-white`}>Insertar objeto</button>
        <button type="button" onClick={()=>{formulaRequest.current?.abort();backSide()}} className={button}>Cerrar</button>
        <p className="basis-full text-xs text-slate-600" role="status">{formulaStatus||"Escribe la fórmula o usa reconocimiento opcional. La conversión local admite operaciones, ecuaciones lineales y funciones de x, fracciones y sistemas separados por punto y coma."}{formulaDraft&&!formulaModel?" · No es una expresión compatible con el modelo interactivo.":""}</p>
      </div>}


          {sideSection==="properties"&&!selected&&<p className="p-2 text-xs text-slate-500">Selecciona un objeto o tócalo dos veces para recuperar sus propiedades.</p>}
                    {sideSection==="properties"&&selected&&<div key={selected.id} data-object-properties="compact" className="space-y-2"><div className="flex items-start justify-between gap-2 rounded-lg border border-blue-100 bg-blue-50 p-2.5"><div><p className="text-[10px] font-black uppercase text-blue-600">Elemento seleccionado</p><p className="text-xs font-bold">{selected.kind==="math"?(scienceDefinition(selected.model.type)?.label||mathTemplates.find(([key])=>key===selected.model.type)?.[1]||"Modelo matemático"):selected.kind==="shape"?([...shapes2d,...shapes3d].find(([key])=>key===selected.shape)?.[1]||"Figura libre"):selected.kind==="graph"?(graphs.find(([key])=>key===selected.graph)?.[1]||"Gráfico"):selected.kind==="plot3d"?(plotTemplates.find(([key])=>key===selected.plot)?.[1]||"Elemento 3D"):selected.kind==="text"?"Texto":"Imagen"} {selectedChildren?`· ${selectedChildren} dentro`:""}</p></div><Layers size={17} className="text-blue-600"/></div>{selected.kind==="math"&&<>{demonstrationTarget(selected.model)&&<PlaybackControls title="Animación y reproducción" playing={demoPlaying} active={mathDemo?.id===selected.id} percent={mathDemo?.id===selected.id?(mathDemo.percent??demonstrationPercent(selected.model,mathDemo.model)):0} speed={demoSpeed} onPlay={()=>runMathDemo(!!mathDemo)} onPause={pauseMathDemo} onReset={stopMathDemo} onSpeed={setDemoSpeed} durationSec={extendedBiologyKinds.has(selected.model.type)?bioDuration:undefined} onDuration={extendedBiologyKinds.has(selected.model.type)?seconds=>{stopMathDemo();setBioDuration(seconds)}:undefined}/> } {biologyStyleKinds.has(selected.model.type)&&<BiologyInformationPanel key={selected.id} points={selected.model.type==="lung"&&selected.model.bioStyle!=="schematic"?lungPoints(selected.model):selected.model.type==="heart"&&selected.model.bioStyle!=="schematic"?heartLandmarks(selected.model):skeletalImageMode(selected.model)?biologyPoints({...selected.model,c:0}):layoutBiologyPoints(biologyPoints(isDivision(selected.model)&&mathDemo?.id===selected.id?mathDemo.model:selected.model))} selectedId={skeletalImageMode(selected.model)?selected.model.skeletalPart:imageCell(selected.model)?cellImagePartAt(selected.model).id:bioInfo?.objectId===selected.id?bioInfo.pointId:undefined} visible={showBioPoints} onVisible={setShowBioPoints} requiredSelection={imageCell(selected.model)} showCard={!skeletalImageMode(selected.model)&&!isDivision(selected.model)} onSelect={pointId=>{if(skeletalImageMode(selected.model)){if(pointId)chooseBone(selected,pointId);else skeletalAction(selected,"close")}else if(pointId&&imageCell(selected.model))chooseCellPart(selected,pointId);else setBioInfo(pointId?{objectId:selected.id,pointId}:null)}}/>} {isDivision(selected.model)&&<PanelSection title="Fases de división celular"><div className="grid grid-cols-2 gap-1">{divisionPhases(selected.model.type).map(phase=><button key={phase.name} type="button" className={button+" border text-left"} onClick={()=>divisionAction(selected,"jump",phase.sample)}>{phase.name}</button>)}</div><p className="mt-1 text-xs text-slate-500">Elige una fase o usa la reproducción continua.</p></PanelSection>} {scienceDefinition(selected.model.type)&&<div className="rounded-lg border p-2 text-xs"><label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={recording[selected.id]?.notebookId===notebook.id} onChange={e=>recordSimulation(selected,e.target.checked)}/>Activar bitácora</label><p className="mt-1 text-slate-500">Registra los cambios de esta simulación solo si está activada.</p></div>}<PanelSection title="Parámetros dinámicos">{(selected.model.type==="arithmetic"||selected.model.type==="vectors"||selected.model.type==="fraction-op")&&<label className="block text-xs">Operación<select value={selected.model.operation} onChange={e=>patchSelected({model:{...selected.model,operation:e.target.value as MathModel["operation"]}} as Partial<MathItem>)} className="w-full rounded border p-2">{(selected.model.type==="vectors"?["+","-"]:["+","-","×","÷"]).map(op=><option key={op}>{op}</option>)}</select></label>}{mathParameters(selected.model).filter(p=>(selected.model.type!=="dna"||(p.key!=="d"||selected.model.bioStyle!=="schematic")&&(p.key!=="c"||!selected.model.d||selected.model.bioStyle==="schematic"))&&(!["lab-transfer","lab-mix"].includes(selected.model.type)||p.key==="c"||p.key==="d")&&(selected.model.type!=="skeleton"||(p.key!=="b"&&(selected.model.bioStyle!=="schematic"||p.key==="a")))).map(({key,label,min,max,step})=>{const model=selected.model;const choices=model.type==="dna"&&key==="d"?strandModes:model.type==="lab-density"&&key==="a"?densityMaterials.map(x=>x.name):model.type==="cell-space"&&key==="a"?["Animal","Vegetal"]:model.type==="heart-space"&&key==="a"?["Cavidades próximas","Cavidades separadas"]:model.type==="crystal-space"&&key==="a"?crystals:model.type==="lab-bench"&&key==="a"?materials:model.type==="lab-bench"&&key==="b"?["Vaso","Matraz","Tubo"]:model.type==="molecule"&&key==="a"?moleculeNames:model.type==="molecule"&&key==="d"?["Bolas y enlaces","Espacio lleno"]:model.type==="cell"&&key==="a"?["Animal","Vegetal"]:model.type==="cell"&&key==="c"?["Célula completa","Ampliación del organelo"]:model.type==="cell"&&key==="b"?(imageCell(model)?cellPartsFor(model).map(p=>p.title):Array.from({length:7},(_,i)=>cellPartName(model.a===1,i))):model.type==="skeleton"&&key==="a"?anatomyRegions:model.type==="skeleton"&&key==="c"?["Cuerpo completo","Ampliación regional"]:model.type==="neuron"&&key==="b"?["Sin mielina","Con mielina"]:model.type==="neuron"&&key==="c"?["Motora multipolar","Sensitiva pseudounipolar","Interneurona multipolar"]:model.type==="neuron"&&key==="d"?["Propagación y potencial","Ampliación de sinapsis"]:model.type==="punnett"&&(key==="a"||key==="b")?genotypes:model.type==="digestion"&&key==="a"?["Boca","Esófago","Estómago","Intestino delgado","Intestino grueso / salida"]:isDivision(model)&&key==="c"?["Vista completa","Ampliar célula"]:model.type==="mitosis"&&key==="a"?["Interfase","Profase","Metafase","Anafase","Resultado"]:model.type==="meiosis"&&key==="a"?["Inicio de meiosis I","Fin de meiosis I / inicio II","Fin de meiosis II"]:null;if(choices)return <label key={key} className="block space-y-1 text-xs font-semibold">{label}<select aria-label={label} value={model[key]??0} onChange={e=>{const next=normalizeMath({...model,[key]:Number(e.target.value),...(skeletalImageMode(model)&&key==="a"?{skeletalPart:undefined}:{}),...((model.type==="mitosis"||model.type==="meiosis"||model.type==="digestion")&&key==="a"?{b:0}:{}),...(imageCell(model)&&key==="a"?{b:Math.max(0,cellImagePartIndex({a:Number(e.target.value)},cellImagePartAt(model).id))}:{}),...(model.type==="punnett"&&(key==="a"||key==="b")?{inheritanceLab:undefined}:{})});if(next)patchSelected({model:next} as Partial<MathItem>)}} className="w-full rounded-md border bg-white p-2 text-xs">{choices.map((name,i)=><option key={i} value={i}>{name}</option>)}</select></label>;return <div key={key} className="space-y-1"><div className="flex items-center gap-2"><label htmlFor={`param-${selected.id}-${key}`} className="min-w-0 flex-1 text-xs font-semibold">{label}</label><input id={`param-${selected.id}-${key}`} key={`${selected.id}:${key}:${selected.model[key]??0}`} type="number" min={min} max={max} step={step} defaultValue={selected.model[key]??0} onBlur={e=>{const raw=e.currentTarget.value,number=Number(raw);if(!raw.trim()||!Number.isFinite(number)){e.currentTarget.value=String(selected.model[key]??0);return}const model=normalizeMath({...selected.model,[key]:Math.max(min,Math.min(max,number))});if(model&&model[key]!==selected.model[key])patchSelected({model} as Partial<MathItem>);else e.currentTarget.value=String(selected.model[key]??0)}} onKeyDown={e=>{if(e.key==="Enter")e.currentTarget.blur();if(e.key==="Escape"){e.currentTarget.value=String(selected.model[key]??0);e.currentTarget.blur()}}} className="w-20 rounded-md border bg-white px-1.5 py-1 text-right text-xs tabular-nums"/></div><input type="range" aria-label={label} min={min} max={max} step={step} value={selected.model[key]??0} onChange={e=>{const model=normalizeMath({...selected.model,[key]:Number(e.target.value)});if(model&&model[key]!==selected.model[key])patchSelected({model} as Partial<MathItem>)}} className="w-full"/></div>})}<p className="text-[10px] text-slate-500">{scienceDefinition(selected.model.type)?"Modifica los parámetros para explorar la simulación. Los cálculos son locales.":"Arrastra los puntos verdes del lienzo para modificar la gráfica o el vector."}</p></PanelSection>{biologyStyleKinds.has(selected.model.type)&&<PanelSection title={selected.model.type==="punnett"?"Vista del cruce":"Ilustración biológica"}><label className="block space-y-1 text-xs font-semibold">Nivel de detalle<select aria-label="Nivel de detalle biológico" value={selected.model.bioStyle||"detailed"} onChange={e=>{const model=normalizeMath({...selected.model,bioStyle:normalizeBiologyStyle(e.target.value)});if(model)patchSelected({model} as Partial<MathItem>)}} className="w-full rounded-md border bg-white p-2"><option value="schematic">Esquemático</option><option value="realistic">Ilustrado</option><option value="detailed">Detalle anatómico</option></select></label><p className="text-[10px] text-slate-500">Modelos educativos originales, no micrografías ni atlas clínicos. Los parámetros y la selección se conservan al cambiar el estilo.</p></PanelSection>}{selected.model.type==="skeleton"&&selected.model.bioStyle!=="schematic"&&(()=>{const model=selected.model,mask=anatomyMask(model.b);const setMask=(b:number)=>{const next=normalizeMath({...model,b,c:0,skeletalPart:undefined});if(next)patchSelected({model:next} as Partial<MathItem>)};return <PanelSection title="Sistemas del cuerpo"><div className="space-y-2 text-xs"><p className="font-semibold">Atlas individual en alta definición</p><div className="grid grid-cols-2 gap-1">{[{bit:1,name:"Óseo",color:"#b39b76"},...renderedSystems].map(l=><button key={l.bit} type="button" aria-pressed={mask===l.bit} data-anatomy-system={l.bit} onClick={()=>setMask(l.bit)} className={button+" border flex items-center gap-1 "+(mask===l.bit?"bg-blue-50 border-blue-400":"bg-white")}><span className="h-2 w-2 rounded-full shrink-0" style={{backgroundColor:l.color}}/>{l.name}</button>)}</div><PanelSection title="Superponer capas esquemáticas"><div className="grid grid-cols-2 gap-1">{anatomyLayers.map(l=><button key={l.key} type="button" aria-pressed={(mask&l.bit)!==0} aria-label={"Mostrar sistema "+l.name} disabled={mask===l.bit} onClick={()=>setMask(toggleAnatomyLayer(mask,l.bit))} className={button+" border flex items-center gap-1 "+((mask&l.bit)!==0?"bg-emerald-50 border-emerald-400":"bg-white")}><span aria-hidden="true" className="h-2 w-2 rounded-full shrink-0" style={{backgroundColor:l.color}}/>{l.name}</button>)}</div><div className="flex gap-1"><button type="button" onClick={()=>setMask(31)} className={button+" flex-1 border"}>Cinco capas combinables</button></div><p className="text-slate-500">La circulación tiene vista individual. Las demás capas pueden superponerse en modo esquemático.</p></PanelSection><p className="text-slate-500">Selecciona un sistema, toca un punto y usa la ampliación de la ficha. La vista combinada conserva sus controles anteriores.</p>{!skeletalImageMode(model)&&anatomyLayers.map((l,i)=>(mask&l.bit)!==0&&<div key={l.key} className="rounded-md border bg-slate-50 p-2"><p className="font-semibold">{anatomyFacts[i][model.a][0]}</p><p>{anatomyFacts[i][model.a][1]}</p></div>)}</div></PanelSection>})()}{selected.model.type==="punnett"&&(()=>{const model=selected.model,lab=normalizeInheritanceLab(model.inheritanceLab)||{observed:[0,0,0] as Counts,sampleSize:100,seed:1},summary=inheritanceSummary(model.a,model.b,lab.observed);const update=(next:typeof lab)=>{const m=normalizeMath({...model,inheritanceLab:next});if(m)patchSelected({model:m} as Partial<MathItem>)};return <PanelSection title="Experimento de herencia"><div className="space-y-2 text-xs"><p>Introduce conteos anónimos de un rasgo mendeliano ficticio o de un experimento didáctico. No se deben inferir genotipos humanos por apariencia.</p><div className="grid grid-cols-3 gap-1">{genotypes.map((g,i)=><label key={g} className="block font-semibold">{g}<input aria-label={"Conteo "+g} type="number" min={0} max={100000} step={1} key={selected.id+g+lab.observed[i]} defaultValue={lab.observed[i]} onBlur={e=>{const value=Number(e.target.value);if(!Number.isFinite(value)){e.target.value=String(lab.observed[i]);return}const observed=[...lab.observed] as Counts;observed[i]=Math.max(0,Math.min(100000,Math.round(value)));update({...lab,observed})}} className="mt-1 w-full rounded border bg-white p-1"/></label>)}</div><label className="block font-semibold">Tamaño de muestra<select value={lab.sampleSize} onChange={e=>update({...lab,sampleSize:Number(e.target.value)})} className="mt-1 w-full rounded border bg-white p-1">{[10,20,50,100,200,500,1000].map(n=><option key={n}>{n}</option>)}</select></label><button type="button" onClick={()=>update(simulateInheritance(model.a,model.b,lab.sampleSize,lab.seed))} className={button+" w-full bg-emerald-700 text-white"}>Simular descendencia</button><div className="flex gap-1"><button type="button" onClick={()=>update({...lab,observed:[0,0,0]})} className={button+" flex-1 border"}>Limpiar datos</button><button type="button" disabled={!summary.total} onClick={()=>{const url=URL.createObjectURL(new Blob([inheritanceCSV(model.a,model.b,lab)],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="herencia-experimento.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}} className={button+" flex-1 border"}>CSV</button></div><p className="rounded bg-emerald-50 p-2">n = {summary.total} · {summary.incompatible?"Conteo incompatible con el modelo teórico.":summary.chiSquare===null?"χ² no aplicable: se requieren categorías esperadas ≥ 5 y al menos dos posibles.":"χ² = "+summary.chiSquare.toFixed(3)+" · gl = "+summary.df}</p><p>La simulación usa muestreo pseudoaleatorio reproducible; al cambiar el cruce se reinician los conteos.</p></div></PanelSection>})()}{["lab-mix","lab-heat","lab-density","lab-transfer"].includes(selected.model.type)&&<PanelSection title="Instrumentos y mediciones">{selected.model.type==="lab-mix"&&(()=>{const model=selected.model,q=mixResult(model.a,model.b),next=addMixDose(model.a,model.b,model.c,model.d);return <div className="space-y-2 rounded-lg border bg-sky-50 p-2 text-xs"><p>Patrón: {q.stockLeft} mL · Agua: {q.waterLeft} mL · Mezcla: {q.volume} mL</p><p>Concentración: {q.concentration===null?"Sin mezcla":q.concentration.toFixed(4)+" mol/L"}</p><p>Mueve el dosificador sobre el vaso de origen; la dosis se agrega al vaso central.</p><button type="button" disabled={next.a===model.a&&next.b===model.b} onClick={()=>{const updated=normalizeMath({...model,...next});if(updated)patchSelected({model:updated} as Partial<MathItem>)}} className={`${button} w-full bg-blue-600 text-white disabled:opacity-40`}>Agregar dosis</button><button type="button" onClick={()=>{const updated=normalizeMath({...model,a:0,b:0,c:85,d:10});if(updated)patchSelected({model:updated} as Partial<MathItem>)}} className={`${button} w-full border`}>Restablecer mezcla</button></div>})()}{selected.model.type==="lab-heat"&&<p className="rounded-lg bg-sky-50 p-2 text-xs">Temperatura final: {heatResult(selected.model.a,selected.model.b,selected.model.c,selected.model.d).equilibrium.toFixed(2)} °C. Modelo ideal sin pérdidas. Registra distintas masas o temperaturas en el laboratorio.</p>}{selected.model.type==="lab-density"&&<p className="rounded-lg bg-sky-50 p-2 text-xs">Mueve la muestra a la balanza y después a la probeta. Anota la masa y el volumen desplazado para calcular la densidad.</p>}{selected.model.type==="lab-transfer"&&(()=>{const model=selected.model,state=transferState(model.a,model.b);return <div className="space-y-2 rounded-lg border bg-sky-50 p-2 text-xs"><p>Fuente: {state.source} mL · Pipeta: {state.pipette} mL · Receptor: {state.receiver} mL</p><p>Arrastra la pipeta hasta el vaso correspondiente. Capacidad: 10 mL. Cada operación transfiere hasta 5 mL.</p><div className="grid grid-cols-2 gap-1">{(["aspirate","dispense"] as const).map(action=>{const next=transferAction(model.a,model.b,model.c,model.d,action);return <button key={action} type="button" disabled={next.a===model.a&&next.b===model.b} onClick={()=>{const updated=normalizeMath({...model,...next});if(updated)patchSelected({model:updated} as Partial<MathItem>)}} className={`${button} bg-blue-600 text-white disabled:opacity-40`}>{action==="aspirate"?"Aspirar":"Dispensar"}</button>})}</div><button type="button" onClick={()=>{const updated=normalizeMath({...model,a:100,b:0,c:120,d:390});if(updated)patchSelected({model:updated} as Partial<MathItem>)}} className={`${button} w-full border`}>Restablecer experimento</button></div>})()}</PanelSection>}{savedFormula!==null&&<PanelSection title="Editar fórmula"><form className="space-y-2" onSubmit={e=>{e.preventDefault();const next=editFormulaModel(selected.model,editFormulaDraft);if(!next){setEditFormulaError("Fórmula no admitida. Revisa la expresión.");return}const model=normalizeMath(next);if(model){patchSelected({model} as Partial<MathItem>);setEditFormulaError("")}}}><label className="block text-xs font-semibold">Editar fórmula del objeto<input aria-label="Fórmula del objeto" value={editFormulaDraft} onChange={e=>{setEditFormulaDraft(e.target.value);setEditFormulaError("")}} maxLength={160} className="mt-1 w-full rounded border p-2"/></label><button type="submit" disabled={editFormulaDraft===savedFormula} className={`${button} w-full bg-blue-600 text-white`}>Aplicar cambios</button>{editFormulaError&&<p role="alert" className="text-xs text-red-700">{editFormulaError}</p>}</form></PanelSection>}{selected.model.type==="dataset"&&<PanelSection title="Datos estadísticos"><label className="block text-xs font-semibold">Datos (hasta 100, separados por espacios; punto decimal)<textarea key={selected.id} defaultValue={selected.model.data?.join(" ")} rows={4} maxLength={1600} onBlur={e=>{const data=parseDataset(e.target.value);if(data){patchSelected({model:{...selected.model,data}} as Partial<MathItem>);e.target.setCustomValidity("")}else{e.target.setCustomValidity("Introduce números válidos.");e.target.reportValidity()}}} className="w-full rounded border p-2"/></label></PanelSection>}{scienceDefinition(selected.model.type)&&<PanelSection title="Registro de laboratorio">{scienceDefinition(selected.model.type)&&<button type="button" onClick={()=>openSide("lab")} className={`${button} w-full border`}>Registro de laboratorio</button>}</PanelSection>}</>}{selected.kind==="text"&&<PanelSection title="Texto y tamaño" initialOpen><textarea value={selected.text} onChange={(e)=>patchSelected({text:e.target.value} as Partial<TextItem>)} rows={4} className="w-full rounded-xl border border-slate-200 bg-white p-2 text-xs"/><label className="block text-[10px] font-bold">Tamaño<input type="range" min={12} max={96} value={selected.fontSize} onChange={(e)=>patchSelected({fontSize:Number(e.target.value)} as Partial<TextItem>)} className="w-full"/></label></PanelSection>}{selected.kind==="shape"&&<PanelSection title="Color y relleno"><div className="grid grid-cols-2 gap-2"><label className="rounded-xl bg-white p-2 text-[10px] font-bold">Borde<input type="color" value={selected.stroke} onChange={(e)=>patchSelected({stroke:e.target.value} as Partial<ShapeItem>)} className="h-8 w-full"/></label><label className="rounded-xl bg-white p-2 text-[10px] font-bold">Relleno<input type="color" value={selected.fill==="transparent"?"#ffffff":selected.fill} onChange={(e)=>patchSelected({fill:e.target.value} as Partial<ShapeItem>)} className="h-8 w-full"/></label><button type="button" className="col-span-2 min-h-9 rounded-md border text-xs" onClick={()=>patchSelected({fill:"transparent"} as Partial<ShapeItem>)}>Sin relleno</button></div></PanelSection>}{selected.kind==="shape"&&selected.shape==="polygon"&&selected.sketchPoints&&(()=>{const m=polygonMetrics(selected.sketchPoints.map(p=>({x:p.x*selected.width,y:p.y*selected.height})));return <p className="text-xs text-slate-600">Área algebraica absoluta: {m.area.toFixed(1)} u² · Perímetro: {m.perimeter.toFixed(1)} u (unidades del lienzo; para polígonos simples)</p>})()}{selected.kind==="graph"&&<GraphEditor key={selected.id} kind={selected.graph} config={normalizeGraphConfig(selected.graph,selected.config)} onChange={config=>patchSelected({config} as Partial<GraphItem>)}/>} {selected.kind==="plot3d"&&<PanelSection title="Datos del elemento 3D" initialOpen>{selected.parentId&&<button type="button" onClick={()=>reopenObjectProperties(selected.parentId!)} className={`${button} w-full border`}>Volver a los ejes 3D</button>}{selected.plot==="surface"&&<label>Función z = f(x,y)<input className="w-full rounded border p-2" value={selected.expression} maxLength={160} onChange={e=>patchSelected({expression:e.target.value} as Partial<Plot3DItem>)}/></label>}{selected.plot==="surface"&&(["a","b","c"] as const).map(k=>{const coefficients=selected.coefficients??{a:1,b:0,c:0};return <label key={k} className="block">{k} = {coefficients[k]}<input type="range" min={-10} max={10} step={.1} value={coefficients[k]} onChange={e=>patchSelected({coefficients:{...coefficients,[k]:Number(e.target.value)}} as Partial<Plot3DItem>)} className="w-full"/></label>})}{["points","line","vector"].includes(selected.plot)&&<CoordinateEditor key={selected.id+JSON.stringify(selected.coordinates)} dimension={3} points={selected.coordinates??(selected.plot==="points"?Array.from({length:22},(_,i)=>[Math.sin(i*7.1)*.95,Math.cos(i*4.7)*.85,Math.sin(i*2.3)*.8]):[[-1,-.7,-.5],[1,.8,.75]])} onApply={rows=>{if(selected.plot!=="points"&&rows.length!==2)return;patchSelected({coordinates:rows} as Partial<Plot3DItem>)}}/>}<label>Color <input type="color" value={selected.color} onChange={e=>patchSelected({color:e.target.value} as Partial<Plot3DItem>)}/></label><p>Coordenadas en unidades del sistema 3D; ajusta el rango en los ejes principales.</p></PanelSection>}{selected.kind==="shape"&&!selected.sketchPoints&&editableVertices(selected.shape,selected.width,selected.height,selected.dimensions).length>0&&<button type="button" onClick={()=>{const vertices=editableVertices(selected.shape,selected.width,selected.height,selected.dimensions);patchSelected({shape:vertices.length>2?"polygon":selected.shape,sketchPoints:vertices,showParts:true,dimensions:undefined} as Partial<ShapeItem>)}} className={`${button} w-full border bg-white`}>Convertir a vértices libres</button>}{selected.kind==="shape"&&selected.sketchPoints&&["polygon","line","vector"].includes(selected.shape)&&<PanelSection title="Coordenadas de vértices" initialOpen meta={String(selected.sketchPoints.length)}><p>Coordenadas relativas de 0 a 1; también puedes arrastrar los puntos verdes. La conversión elimina las restricciones de la figura regular.</p>{selected.sketchPoints.map((v,i)=><div key={i} className="grid grid-cols-2 gap-2">{(["x","y"] as const).map(k=><label key={k}>{String.fromCharCode(65+i)} · {k}<input type="number" min="0" max="1" step=".01" key={i+k+v[k]} defaultValue={Number(v[k].toFixed(3))} className="w-full rounded border p-1" onBlur={e=>{const n=Number(e.target.value);if(!e.target.value.trim()||!Number.isFinite(n))return;patchSelected({sketchPoints:selected.sketchPoints!.map((q,j)=>j===i?{...q,[k]:Math.max(0,Math.min(1,n))}:q)} as Partial<ShapeItem>)}}/></label>)}</div>)}</PanelSection>}{selected.kind==="shape"&&dimensionShapes.includes(selected.shape)&&<PanelSection title="Dimensiones y medidas (u)" initialOpen>{(()=>{const shape=selected.shape,d=selected.dimensions??{a:4,b:3,c:2,show:true};return <><div className="grid grid-cols-2 gap-2">{(["a","b","c"] as const).filter(k=>k==="a"||k==="b"&&!["square","circle","cube","sphere"].includes(shape)||k==="c"&&shape==="prism").map(k=><label key={k}>{k==="a"?["circle","sphere","cylinder","cone"].includes(shape)?"Radio":shape==="ellipse"?"Semieje a":"Base / lado":k==="b"?shape==="ellipse"?"Semieje b":"Altura / lado":"Profundidad"}<input type="number" min=".1" max="1000" step=".1" key={k+d[k]} defaultValue={d[k]} onBlur={e=>{const next=normalizeDimensions({...d,[k]:Number(e.target.value)})!;patchSelected({dimensions:next} as Partial<ShapeItem>)}} className="w-full rounded border p-1"/></label>)}</div><p className="rounded bg-sky-50 p-2">{geometryMetrics(shape,d)}</p><label className="flex gap-2"><input type="checkbox" checked={!!selected.dimensions?.show} onChange={e=>patchSelected({dimensions:{...d,show:e.target.checked}} as Partial<ShapeItem>)}/>Mostrar medidas en el lienzo</label></>})()}</PanelSection>}{selected.kind === "shape" && selected.shape === "polygon" && selected.sketchPoints && (
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" checked={selected.showParts ?? false} onChange={event => patchSelected({ showParts: event.target.checked })} />
              Mostrar {selected.sketchPoints.length} vértices
            </label>
          )}{selected.kind==="shape"&&selectedModel&&selected.shape!=="extrusion"&&<button type="button" onClick={animateFold} className={`${button} w-full bg-indigo-600 text-white`}>Animar plegado / desplegado</button>}{selected.kind === "shape" && selectedModel && (
            <PanelSection title="Explorar sólido" initialOpen>
              <p className="text-xs text-slate-700">
                {selectedModel.faces.length} caras · {edgeCount(selectedModel)} aristas · {selectedModel.vertices.length} vértices
              </p>
              <label className="block text-xs font-bold">
                Vista del sólido
                <select className="mt-1 w-full rounded-lg border p-2" value={selected.solidMode ?? "solid"}
                  onChange={event => {
                    const solidMode = event.target.value as SolidMode
                    patchSelected({ solidMode, unfolding: solidMode === "net" ? 1 : 0 })
                  }}>
                  <option value="solid">Sólido</option>
                  <option value="transparent">Transparente</option>
                  <option value="wireframe">Solo aristas</option>
                  <option value="separated">Caras separadas</option>
                  {selected.shape !== "extrusion" && <option value="net">Desplegar y armar</option>}
                </select>
              </label>
              {selected.solidMode === "net" && selected.shape !== "extrusion" && (
                <label className="block text-xs font-bold">
                  Despliegue · {Math.round((selected.unfolding ?? 1) * 100)} %
                  <input className="w-full" type="range" min={0} max={1} step={.05}
                    value={selected.unfolding ?? 1}
                    onChange={event => patchSelected({ unfolding: Number(event.target.value) })} />
                </label>
              )}
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={selected.showParts ?? false}
                  onChange={event => patchSelected({ showParts: event.target.checked })} />
                Etiquetar caras y vértices
              </label>
            </PanelSection>
          )}{isRotatable(selected)&&<PanelSection title="Rotación 3D"><PanelAction label="Vista predefinida" options={[{value:"front",label:"Frontal"},{value:"horizontal",label:"Horizontal"},{value:"vertical",label:"Vertical"},{value:"diagonal",label:"Diagonal"}]} actionLabel="Aplicar vista" onAction={value=>{if(value==="front")rotatePreset(0,0,0);if(value==="horizontal")rotatePreset(70,0,0);if(value==="vertical")rotatePreset(0,70,0);if(value==="diagonal")rotatePreset(35,-35,35)}}/>{(["rotationX","rotationY","rotationZ"] as const).map((axis)=><label key={axis} className="block text-[10px] font-bold">{axis.replace("rotation","Eje ")} · {Math.round(selected[axis])}°<input type="range" min={-180} max={180} value={selected[axis]} onChange={(e)=>patchSelected({[axis]:Number(e.target.value)} as Partial<ShapeItem|GraphItem>)} className="w-full"/></label>)}</PanelSection>}{isContainer(selected)&&<PanelSection title="Contenido interno" meta={String(selectedChildren||0)}><PanelAction label="Tipo de contenido" options={[{value:"text",label:"Texto"},{value:"shape",label:"Figura"},{value:"vector",label:"Vector"},{value:"image",label:"Imagen"}]} actionLabel="Insertar contenido" onAction={value=>{if(value==="text")addText(selected.id);if(value==="shape")addShape("circle",selected.id);if(value==="vector")addShape("vector",selected.id);if(value==="image")requestImage(selected.id)}}/></PanelSection>}{selected.kind==="graph"&&selected.graph==="axes3d"&&<PanelSection title="Elementos matemáticos 3D" initialOpen meta={String(childrenOf(selected.id).filter(child=>child.kind==="plot3d").length)}><PanelAction label="Editar elemento existente" options={childrenOf(selected.id).filter(child=>child.kind==="plot3d").map((child,i)=>({value:child.id,label:(i+1)+". "+(child.kind==="plot3d"?plotTemplates.find(t=>t[0]===child.plot)?.[1]||"Elemento 3D":"Elemento")}))} actionLabel="Editar elemento" onAction={reopenObjectProperties}/><PanelAction label="Añadir elemento 3D" options={plotTemplates.map(([plot,label])=>({value:plot,label}))} actionLabel="Insertar elemento" onAction={value=>{const template=plotTemplates.find(([plot])=>plot===value);if(template)addPlot3D(selected.id,template[0],template[2])}}/><PanelSection title="Función personalizada"><label className="block text-xs">Función z = f(x,y)<input value={customExpression} onChange={e=>setCustomExpression(e.target.value)} className="mt-1 w-full rounded-md border px-2 py-2 text-xs" placeholder="sin(x)+cos(y)"/></label><button type="button" disabled={!customExpression.trim()} onClick={()=>addPlot3D(selected.id,"surface",customExpression)} className={`${button} w-full bg-blue-600 text-white`}><Plus size={14}/>Añadir función</button></PanelSection></PanelSection>}<PanelSection title="Apariencia"><label className="block text-xs font-semibold">Opacidad<input type="range" min={.15} max={1} step={.05} value={selected.opacity} onChange={(e)=>patchSelected({opacity:Number(e.target.value)})} className="w-full"/></label></PanelSection><PanelSection title="Organizar objeto"><PanelAction label="Acción" options={[{value:"back",label:"Enviar atrás"},{value:"forward",label:"Traer adelante"},{value:"duplicate",label:"Duplicar"}]} actionLabel="Aplicar acción" onAction={value=>{if(value==="back")reorder(false);if(value==="forward")reorder(true);if(value==="duplicate")duplicate()}}/><button type="button" onClick={deleteSelected} className={`${button} w-full border border-rose-200 bg-rose-50 text-rose-700`}><Trash2 size={14}/>Eliminar objeto</button></PanelSection></div>}

          </div>
        </aside></>}
        <div data-class-canvas-panel={guidedClass?"true":undefined} className="relative flex min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border bg-white">
          <div className="flex shrink-0 min-w-0 items-center gap-1 overflow-x-auto whitespace-nowrap border-b px-1 py-0.5 text-xs" data-whiteboard-view-controls="true">{guidedClass&&activeClass&&<span className="edu-class-page-count">Página {activeClass.steps.findIndex(s=>s.id===page.id)+1}/{activeClass.steps.length}</span>}{!lessonMode&&<><button aria-label="Páginas del cuaderno" disabled={classMode} onClick={()=>setPageMenu(v=>!v)} aria-expanded={pageMenu} className={`${button} h-7 px-2`}>Página {notebook.pages.findIndex(p=>p.id===page.id)+1}/{notebook.pages.length}<ChevronDown size={12}/></button><button title="Agregar página" aria-label="Agregar página" disabled={classMode} onClick={()=>{if(!busy())addPage()}} className={`${button} h-7 px-2`}><Plus size={15}/></button>{!classMode&&<><button title="Eliminar página actual" aria-label="Eliminar página actual" disabled={notebook.pages.length<=1||Boolean(activeClass?.steps.some(s=>s.id===page.id))} onClick={()=>{deletePage();setPageMenu(false)}} className={button+" text-rose-700"}><Trash2 size={14}/></button>{pageMenu&&<div className="absolute z-50 top-9 left-2 max-h-64 overflow-auto rounded-lg border bg-white p-2 shadow-lg">{notebook.pages.map((p,i)=><button key={p.id} onClick={()=>{openPage(p.id);setPageMenu(false)}} className={button+" w-full text-left "+(p.id===page.id?"bg-blue-50":"")}>Página {i+1}</button>)}<button onClick={()=>{clearPage();setPageMenu(false)}} className={button+" w-full text-rose-700"}>Limpiar hoja</button></div>}</>}</>}{selected&&!classMode&&<button title="Editar objeto seleccionado" onClick={()=>reopenObjectProperties(selected.id)} className={`${button} h-7 px-2 text-blue-700`}><Layers size={14}/>Editar objeto</button>}<div className="ml-auto flex shrink-0 items-center gap-1"><button aria-label="Alejar" onClick={()=>{setFitWidth(false);setZoom(z=>Math.max(.18,z-.1))}} className={`${button} h-7 px-2`}>−</button><button onClick={()=>{setFitPage(false);setFitWidth(true);const el=scrollRef.current;if(el)setZoom(Math.max(.18,Math.min(1.35,(el.clientWidth-20)/W)))}} className={`${button} h-7 px-2`} title="Ajustar al ancho">{Math.round(zoom*100)}%</button><button aria-label="Acercar" onClick={()=>{setFitWidth(false);setZoom(z=>Math.min(1.35,z+.1))}} className={`${button} h-7 px-2`}>+</button><button type="button" aria-label="Ajustar página completa" aria-pressed={fitWidth&&fitPage} title="Ver toda la página" onClick={()=>{if(busy())return;setFitPage(true);setFitWidth(true);const el=scrollRef.current;if(el)setZoom(Math.max(.001,Math.min(1.35,(el.clientWidth-20)/W,(el.clientHeight-20)/Math.max(1,page.canvasHeight))));requestAnimationFrame(primaryScrollToCanvas)}} className={button+" shrink-0 border"}>Página completa</button>{!classMode&&<button type="button" aria-label="Navegar lienzo" aria-pressed={touchMode==="navigation"} title="Arrastra con el dedo para desplazarte por la hoja" onClick={()=>{if(!busy())setTouchMode(v=>v==="navigation"?"multi":"navigation")}} className={button+" shrink-0 border"}>Navegar</button>}{!classMode&&<button type="button" aria-label="Configuración táctil" aria-controls={touchSettings?"whiteboard-touch-settings":undefined} aria-expanded={touchSettings} data-multitouch-count={contactCount} data-multitouch-limit={contactLimit} onClick={()=>setTouchSettings(v=>!v)} className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 ${touchSettings?"bg-slate-100 text-blue-700":""}`}><Settings size={17} aria-hidden="true"/></button>}</div></div>
          {touchSettings&&!classMode&&<div id="whiteboard-touch-settings" data-multitouch-settings="true" role="region" aria-label="Configuración táctil" className="absolute right-2 top-10 z-30 flex w-72 max-w-[calc(100%_-_1rem)] flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg">
            <div className="flex items-center justify-between gap-2"><strong>Configuración táctil</strong><button type="button" aria-label="Cerrar configuración táctil" onClick={()=>setTouchSettings(false)} className="rounded p-1 hover:bg-slate-100"><X size={16}/></button></div>
            <label className="flex items-center justify-between gap-2">Modo <select aria-label="Modo multitáctil" className="min-w-0 rounded border p-1" value={touchMode} disabled={contactCount>0} onChange={e=>{if(!busy())setTouchMode(e.target.value as typeof touchMode)}}><option value="multi">Varios estudiantes</option><option value="single">Individual</option><option value="navigation">Navegar lienzo</option></select></label>
            <label className="flex items-center justify-between gap-2">Contactos <select aria-label="Máximo de contactos" className="rounded border p-1" value={touchLimit} disabled={contactCount>0} onChange={e=>{if(!busy())setTouchLimit(Number(e.target.value))}}>{[2,5,10,20,40].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={directTouch} disabled={contactCount>0} onChange={e=>{if(!busy())setDirectTouch(e.target.checked)}}/>Tacto directo sobre objetos</label>
            <span className="text-slate-500">{hardwareContacts?`Dispositivo: ${hardwareContacts} contactos declarados`:"Capacidad táctil no declarada"} · {contactCount}/{contactLimit}</span>
          </div>}
          <div data-whiteboard-scroll-body="true"><div ref={scrollRef} data-whiteboard-scroll="true" role="region" aria-label="Lienzo desplazable del cuaderno" tabIndex={0} onScroll={updateScrollPercent} className="relative min-h-0 min-w-0 flex-1 overflow-auto bg-slate-100 p-2">{guidedClass&&<div data-class-activity-content="true" hidden={!classDetailsOpen}><ClassTemplates onTemplate={useClassTemplate}/>{activeStep&&<ClassStage key={activeStep.id} step={activeStep} onPatch={fn=>patchClassStep(activeStep.id,fn)} locked={classLocked} editRequest={classEditRequest} resourcePreview={classResourcePreview} objective={classObjective?activeClass?.objective||"Sin objetivo indicado":undefined}/>}</div>}<div data-whiteboard-sheet="true" className="mx-auto shadow-sm" style={{width:W*zoom,minWidth:W*zoom}}><svg data-whiteboard-canvas="true" data-whiteboard-presentation={classMode?"true":"false"} ref={svgRef} viewBox={`0 0 ${W} ${page.canvasHeight}`} width={W*zoom} height={page.canvasHeight*zoom} onPointerDownCapture={e=>{if(!classMode&&tool==="eraser"&&eraserMode==="objects"&&!(e.pointerType==="touch"&&touchMode==="navigation")){e.stopPropagation();pointerDown(e)}}} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onLostPointerCapture={pointerUp} onPointerLeave={()=>{if(!eraserGesture.current){setEraserCursor(null);setEraserTarget(null)}}} className={`block touch-none select-none ${tool==="eraser"?(eraserMode==="ink"?"cursor-none":"cursor-pointer"):tool==="select"?"cursor-default":"cursor-crosshair"}`}><BackgroundLayer background={background} height={page.canvasHeight} lesson={guidedClass}/>{topItems.map((item)=>renderItem(item))}{strokes.map((s)=><polyline key={s.id} data-whiteboard-stroke={s.id} points={s.points.map((p)=>`${p.x},${p.y}`).join(" ")} fill="none" stroke={s.color} strokeWidth={s.width} strokeOpacity={s.opacity} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none"/>)}{selectionOverlay}
            {tool==="eraser"&&eraserMode==="ink"&&eraserCursor&&!classMode&&<g data-selection="true" data-eraser-cursor="true" pointerEvents="none"><circle cx={eraserCursor.x} cy={eraserCursor.y} r={eraserRadius} fill="none" stroke="#0f172a" strokeWidth={2.5}/><circle cx={eraserCursor.x} cy={eraserCursor.y} r={eraserRadius} fill="none" stroke="#ffffff" strokeWidth={1.2} strokeDasharray="4 3"/></g>}
            {tool === "sketch" && sketchBox?.pageId === page.id && <rect data-selection="true"
              {...sketchBox.bounds} fill="#6366f1" fillOpacity={.12} stroke="#4f46e5" strokeWidth={2}
              strokeDasharray="8 5" pointerEvents="none" />}
            </svg></div></div><div data-whiteboard-scroll-rail="true" aria-label="Controles de desplazamiento"><button type="button" aria-label="Subir cuaderno" onClick={()=>scrollNotebook(-1)}>↑</button><div role="slider" tabIndex={0} aria-label="Desplazar cuaderno con el dedo" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={scrollPercent} className="edu-notebook-scroll-track" onPointerDown={e=>{if(e.button!==0)return;const el=scrollRef.current;if(!el)return;e.currentTarget.setPointerCapture(e.pointerId);railPointer.current={id:e.pointerId,y:e.clientY,top:el.scrollTop}}} onPointerMove={e=>{const drag=railPointer.current,el=scrollRef.current;if(drag?.id===e.pointerId&&el)el.scrollTop=drag.top+(e.clientY-drag.y)*Math.max(1,(el.scrollHeight-el.clientHeight)/Math.max(1,e.currentTarget.clientHeight))}} onPointerUp={()=>{railPointer.current=null}} onPointerCancel={()=>{railPointer.current=null}} onLostPointerCapture={()=>{railPointer.current=null}} onKeyDown={e=>{if(["ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].includes(e.key)){e.preventDefault();const el=scrollRef.current;if(el){if(e.key==="Home")el.scrollTop=0;else if(e.key==="End")el.scrollTop=el.scrollHeight;else scrollNotebook(e.key==="ArrowUp"||e.key==="PageUp"?-1:1)}}}}><span style={{top:scrollPercent+"%",transform:"translateY(-"+scrollPercent+"%)"}}/></div><button type="button" aria-label="Bajar cuaderno" onClick={()=>scrollNotebook(1)}>↓</button></div></div>
        </div>
        {guidedClass&&activeClass&&classUtilitiesOpen&&<div data-class-right-panel="true"><ClassUtilities step={activeStep} run={activeClass} onPatch={fn=>{if(activeStep)patchClassStep(activeStep.id,fn)}} onRosterChange={roster=>patchClass(run=>({...run,roster,rosterCourse:run.course,rosterYear:classSchoolYear(run.scheduledDate,run.startedAt)}))} onClose={()=>setClassUtilitiesOpen(false)}/></div>}
      </section>
    </main>
    <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={(e)=>void uploadImage(e.target.files?.[0])}/><input ref={importRef} type="file" accept="application/json,.json,image/*" className="hidden" onChange={(e)=>void importMaterial(e.target.files?.[0])}/>
    {entryChoice&&<section data-notebook-entry="true" className="edu-notebook-entry" role="dialog" aria-modal="true" aria-label="Abrir cuaderno digital"><div><BookOpen size={30}/><h2>Tu cuaderno digital</h2><p>Elige cómo quieres comenzar. Tus cuadernos anteriores permanecen en el historial.</p>{entryPrevious&&<button type="button" className="edu-notebook-entry-resume" onClick={resumeNotebook}><strong>Continuar cuaderno anterior</strong><span>{entryPrevious.title} · {entryPrevious.pages.length} página(s)</span></button>}<button type="button" onClick={beginFreshNotebook}><Plus size={20}/><strong>Nuevo cuaderno</strong></button><button type="button" onClick={()=>void loadLibrary()}><FolderOpen size={20}/><strong>Abrir cuadernos guardados</strong></button>{saveError&&<p role="alert">{saveError}</p>}<button type="button" onClick={()=>replaceDestination("/dashboard")}>Volver al panel</button></div></section>}
    {classSummaryOpen&&activeClass&&<ClassSummaryDialog run={activeClass} onClose={()=>setClassSummaryOpen(false)} onHistory={openClassHistory} saveStatus={cloud==="synced"?"Registro sincronizado con EduAI.":cloud==="saving"?"Sincronizando el registro…":saveError||"Registro conservado en el navegador; sincronización pendiente."}/>}
    {classPicker&&<ClassPicker initialId={initialPlanning} initialSession={syncPlanning?activeClass?.planningSession:0} sync={syncPlanning} onCreate={createClass} onClose={()=>{setClassPicker(false);setSyncPlanning(false)}} onPresent={()=>{setClassPicker(false);setClassLocked(false);enterPresentation();dismissWelcome()}}/>}
    {welcomeOpen&&!classPicker&&!entryChoice&&<WhiteboardWelcome onDismiss={dismissWelcome} onExplore={exploreWelcome}/>}
    {camera&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"><div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white"><div className="flex justify-between border-b px-5 py-4"><h2 className="text-lg font-black">Tomar fotografía</h2><button onClick={closeCamera}><X size={18}/></button></div><div className="bg-slate-950 p-4">{cameraError?<div className="rounded-2xl bg-rose-50 p-6 text-center text-sm text-rose-700">{cameraError}</div>:<video ref={videoRef} playsInline muted className="mx-auto max-h-[65vh] w-full rounded-2xl object-contain"/>}</div><div className="flex justify-end gap-2 p-4"><button onClick={closeCamera} className={`${button} border`}>Cancelar</button><button onClick={()=>void capture()} disabled={Boolean(cameraError)} className={`${button} bg-emerald-600 text-white`}><Camera size={15}/>Capturar y adjuntar</button></div></div></div>}
    {showLibrary&&<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"><div className="flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white"><div className="flex justify-between border-b px-5 py-4"><div><h2 className="text-lg font-black">Carpeta de cuadernos</h2><p className="text-xs text-slate-500">📁 Mis cuadernos · guardado local y en Supabase</p></div><button onClick={()=>setShowLibrary(false)}><X size={18}/></button></div><div className="flex-1 overflow-y-auto p-4">{libraryLoading?<div className="p-10 text-center"><LoaderCircle className="mx-auto animate-spin"/></div>:saved.length?saved.map((entry)=><button key={`${entry.source}-${entry.id}`} onClick={()=>void openSaved(entry)} className="mb-2 flex w-full items-center gap-3 rounded-2xl border p-3 text-left"><span className="text-xl">📓</span><span className="min-w-0"><small className="block truncate text-[10px] font-bold text-blue-600">📁 {entry.folder||"Mis cuadernos"}</small><strong className="block truncate text-sm">{entry.title}</strong><small className="text-slate-500">{entry.pageCount} páginas · {entry.source==="cloud"?"Supabase":"Local"}</small></span></button>):<div className="p-10 text-center text-sm text-slate-500">Aún no hay cuadernos guardados.</div>}</div></div></div>}
  </div>
}
