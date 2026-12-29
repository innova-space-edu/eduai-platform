export type ClassRosterStudent = { id: string; name: string }

export const CLASS_ROSTER_LIMIT = 200
const ID = /^[A-Za-z0-9_-]{1,120}$/
const NAME_LIMIT = 160

function cleanName(value: unknown): string {
  return typeof value === "string" ? value.normalize("NFKC").replace(/[\s\u0000-\u001f\u007f]+/g, " ").trim().slice(0, NAME_LIMIT) : ""
}

export function readClassRoster(value: unknown): ClassRosterStudent[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const students: ClassRosterStudent[] = []
  for (const raw of value.slice(0, CLASS_ROSTER_LIMIT)) {
    if (!raw || typeof raw !== "object") continue
    const { id, name } = raw as Record<string, unknown>
    const label = cleanName(name)
    if (typeof id !== "string" || !ID.test(id) || !label || seen.has(id)) continue
    seen.add(id)
    students.push({ id, name: label })
  }
  return students
}

/** Manual names are private to the teacher's existing owner-scoped class record. */
export function parseManualClassRoster(input: string, previous: ClassRosterStudent[], makeId: () => string): ClassRosterStudent[] {
  const names = input.split(/\r?\n/).map(cleanName).filter(Boolean)
  if (names.length > CLASS_ROSTER_LIMIT) throw new Error("Máximo 200 estudiantes por curso.")
  const key = (name: string) => name.toLocaleLowerCase("es")
  const oldManual = new Map(previous.filter(s => s.id.startsWith("manual-")).map(s => [key(s.name), s.id]))
  const used = new Set<string>()
  return names.flatMap(name => {
    const normalized = key(name)
    if (used.has(normalized)) throw new Error("Hay nombres repetidos. Distingue a cada estudiante, por ejemplo con una inicial adicional.")
    used.add(normalized)
    return [{ id: oldManual.get(normalized) || makeId(), name }]
  })
}

export function parseRosterScope(course: unknown, schoolYear: unknown): { course: string; schoolYear: string } | null {
  if (typeof course !== "string" || typeof schoolYear !== "string") return null
  const value = course.trim()
  const year = schoolYear.trim()
  if (!value || value.length > 120 || /[\u0000-\u001f\u007f]/.test(value) || !/^(?:20\d{2}|2100)$/.test(year)) return null
  return { course: value, schoolYear: year }
}

/** PostgREST treats * as a % alias, and SQL ILIKE also recognizes %, _ and \\.
 * Permit only ordinary literal course labels; use equality otherwise. */
export function literalCoursePattern(course: string): string | null {
  return /^[\p{L}\p{N}\p{M} °ºª.()\/-]+$/u.test(course) ? course : null
}

/** A case-insensitive match must resolve to exactly one stored course label.
 * Distinct labels differing only in case may represent different records, so
 * never merge these cohorts or return a result for a nonmatching label. */
export function resolveRosterCourse(labels: unknown[], requested: string, insensitive: boolean): "unique" | "ambiguous" | "mismatch" {
  const requestedKey = insensitive ? requested.toLocaleLowerCase("es") : requested
  const distinct = new Set<string>()
  for (const label of labels) {
    if (typeof label !== "string" || (insensitive ? label.toLocaleLowerCase("es") : label) !== requestedKey) return "mismatch"
    distinct.add(label)
  }
  return distinct.size > 1 ? "ambiguous" : "unique"
}
