import assert from "node:assert/strict"
import curriculum from "../data/mineduc/meta/asignaturas_por_curso.json"
import { dictionaryLevels, dictionarySubjects, findConcepts, glossary, type DictionaryLevel } from "../components/whiteboard/notebook-glossary"

const norm = (text: string) => text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase()
assert(glossary.length >= 500, "El diccionario debe ampliar sustancialmente el banco anterior")
assert.equal(new Set(glossary.map(c => norm(c.title))).size, glossary.length, "Títulos únicos")
for (const term of glossary) {
  assert(term.title.trim().length > 1 && term.description.trim().length > 12, term.title)
  assert(term.models.length > 0, term.title)
  for (const subject of term.subjects ?? []) assert(dictionarySubjects().includes(subject), subject)
}
assert.deepEqual(dictionaryLevels, Object.keys(curriculum))
let levelSubjectPairs = 0
let courseSubjectPairs = 0
for (const level of dictionaryLevels) {
  const expected = new Set(Object.values(curriculum[level]).flat())
  assert.deepEqual(new Set(dictionarySubjects(level)), expected)
  for (const subject of expected) {
    const results = findConcepts("", "", [], { level, subject })
    assert(results.length >= 5, `${level}: ${subject} (${results.length})`)
    assert(results.every(term => term.levels?.includes(level) && term.subjects?.includes(subject)))
    levelSubjectPairs++
  }
  for (const subjects of Object.values(curriculum[level])) courseSubjectPairs += subjects.length
}
for (const [query, title] of [
  ["fotosintesis", "Fotosíntesis"],
  ["orgánulo", "Organelo"],
  ["hipotesis", "Hipótesis"],
  ["numero primo", "Número primo"],
  ["vo2 máx", "Consumo máximo de oxígeno"],
  ["presente simple", ""], // no invented result, only defined terms
  ["present perfect", "Present perfect"],
  ["silaba", "Sílaba"],
  ["costo de oportunidad", "Costo de oportunidad"],
  ["autonomia", "Autonomía"],
]) {
  if (title) assert(findConcepts("", query).some(term => term.title === title), query)
}
assert.equal(findConcepts("mitosis", "huso de division")[0].title, "Huso mitótico")
assert(findConcepts("mitosis", "")[0].models.includes("mitosis"))
assert(!findConcepts("", "present perfect", [], { level: "Parvularia", subject: "Inglés" }).length)
assert(!findConcepts("", "hipotesis", [], { subject: "Música" }).length)
const point = { title: "Punto dinámico de prueba", description: "Definición específica del modelo de demostración." }
assert.equal(findConcepts("cell", point.title, [point,point]).length, 1)
assert.equal(findConcepts("cell", "Organelo", [{ title: "Organelo", description: "No sobrescribir la descripción original." }])[0].description, "Estructura especializada que realiza una función dentro de la célula.")
console.log(`[diccionario-cuaderno] ${glossary.length} definiciones únicas; ${dictionarySubjects().length} asignaturas/núcleos; ${levelSubjectPairs} pares nivel-asignatura y ${courseSubjectPairs} registros curso-asignatura cubiertos`)
