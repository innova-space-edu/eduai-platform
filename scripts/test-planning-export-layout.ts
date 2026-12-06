import { strict as assert } from "node:assert"
import { unzipSync, strFromU8 } from "fflate"
import { exportPlanningPdf } from "../lib/planning-pdf"
import { exportSchoolPlanningPdf } from "../lib/school-planning-pdf"
import { exportParvulariaPlanningPdf } from "../lib/parvularia-planning-pdf"
import { buildVisualPlanningDocx } from "../lib/planning-visual-docx"

function checkPdf(doc: Awaited<ReturnType<typeof exportPlanningPdf>>, label: string, tokens: string[]) {
  assert(doc.getNumberOfPages() > 1, label + ": long cell should paginate")
  const raw = doc.output()
  for (const token of tokens) assert(raw.includes(token), label + ": missing " + token)
  console.log("[planning-export] " + label + ": " + doc.getNumberOfPages() + " pages; all sentinels preserved")
}

async function main() {
  const huge = "Actividad con materiales concretos y observaciones. ".repeat(180)
  const generic = "| HUNO | HDOS | HTRES | HCUATRO | HCINCO | HSEIS | HSIETE |\n|---|---|---|---|---|---|---|\n| " + huge + " FINGENERICO | DOS | TRES | CUATRO | CINCO | SEIS | FINSEPTIMA |"
  checkPdf(await exportPlanningPdf({ title: "Prueba de siete columnas" }, generic, false), "general", ["FINGENERICO", "FINSEPTIMA", "HSIETE"])
  const school = "| SEMANA / FECHA | OA | INDICADORES DE EVALUACIÓN | OBJETIVO DE LA CLASE |\n|---|---|---|---|\n| Semana 1 | " + huge + " FINOA | Indicador | FINOBJETIVO |\n| Semana 2 | OA | Indicador | FINCRONOGRAMA |"
  checkPdf(await exportSchoolPlanningPdf({ year: 2026, periodLabel: "Planificación mensual", professor: "Docente", subject: "Matemática", hours: "4", course: "2 medio", preferContentRows: true }, school, false), "institutional", ["FINOA", "FINOBJETIVO", "FINCRONOGRAMA"])
  const preschool = JSON.stringify({ titulo: "Planificación semanal", nivelEducativo: "NT1", objetivoAprendizaje: huge + " FINRESUMEN", filas: [{ jornada: "Jornada uno", ambitoNucleo: "Exploración", objetivosAprendizajes: "OA", experienciaAprendizaje: "Inicio: " + huge + " Desarrollo: " + huge + " Finalización: FINEXPERIENCIA", orientacionesRelevantes: "Orientaciones", rolEquipoFamilia: "Familia", recursos: "Recursos", evaluacion: "FINEVALUACION" }] })
  checkPdf(await exportParvulariaPlanningPdf(preschool, false), "preschool", ["FINRESUMEN", "FINEXPERIENCIA", "FINEVALUACION"])
  const dataUrl = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+X2ioAAAAASUVORK5CYII="
  const archive = unzipSync(buildVisualPlanningDocx([{ width: 794, height: 1123, dataUrl }, { width: 1248, height: 816, dataUrl }]))
  const xml = strFromU8(archive["word/document.xml"])
  assert.equal((xml.match(/<wp:inline /g) || []).length, 2)
  assert.equal((xml.match(/<w:sectPr>/g) || []).length, 2)
  assert(xml.includes('w:w="11910" w:h="16845"'))
  assert(xml.includes('w:w="18720" w:h="12240" w:orient="landscape"'))
  assert(archive["word/media/page1.png"] && archive["word/media/page2.png"])
  assert(strFromU8(archive["word/_rels/document.xml.rels"]).includes('Target="media/page2.png"'))
  assert.throws(() => buildVisualPlanningDocx([]))
  assert.throws(() => buildVisualPlanningDocx([{ width: 794, height: 1123, dataUrl: "data:text/plain;base64,AAAA" }]))
  console.log("[planning-export] native DOCX, two page orientations, invalid input rejection OK")
}
main().catch(error => { console.error(error); process.exitCode = 1 })
