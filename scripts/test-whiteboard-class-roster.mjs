import { strict as assert } from "node:assert"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { parseManualClassRoster, parseRosterScope, readClassRoster } from "../components/whiteboard/class-roster.ts"

const route = readFileSync(new URL("../app/api/whiteboard/class-roster/route.ts", import.meta.url), "utf8")
const picker = readFileSync(new URL("../components/whiteboard/ClassRosterPicker.tsx", import.meta.url), "utf8")

test("roster scope is a single exact course and four-digit school year", () => {
  assert.deepEqual(parseRosterScope(" 1° Medio A ", "2026"), { course: "1° Medio A", schoolYear: "2026" })
  assert.deepEqual(parseRosterScope("1° Medio B", "2027"), { course: "1° Medio B", schoolYear: "2027" })
  assert.equal(parseRosterScope("", "2026"), null)
  assert.equal(parseRosterScope("1° Medio A", "2026 OR true"), null)
  assert.equal(parseRosterScope("a\nb", "2026"), null)
  assert.equal(parseRosterScope("x".repeat(121), "2026"), null)
  assert.equal(parseRosterScope("1° Medio A", null), null)
})

test("roster read preserves only member ids and names, rejects invalid and repeated ids", () => {
  const result = readClassRoster([{ id: "abc", name: "  Ana   Pérez ", rut: "not-for-roster" },
    { id: "abc", name: "otra" }, { id: "a/b", name: "x" }, { id: "def", name: "" },
    { id: "2", name: "Ana Pérez" }, undefined, { id: 5, name: "x" }])
  assert.deepEqual(result, [{ id: "abc", name: "Ana Pérez" }, { id: "2", name: "Ana Pérez" }])
  assert.deepEqual(readClassRoster(null), [])
  assert.equal(readClassRoster(Array.from({ length: 210 }, (_, i) => ({ id: String(i), name: "Estudiante" }))).length, 200)
})

test("manual lists use stable private ids and distinguish students", () => {
  let num = 0
  const id = () => "manual-" + ++num
  const a = parseManualClassRoster("Ana Pérez\n  Pedro Soto\n", [], id)
  assert.deepEqual(a, [{ id: "manual-1", name: "Ana Pérez" }, { id: "manual-2", name: "Pedro Soto" }])
  const b = parseManualClassRoster("Pedro Soto\nana pérez\nM. Diaz", a, id)
  assert.deepEqual(b.map(s => s.id), ["manual-2", "manual-1", "manual-3"])
  assert.throws(() => parseManualClassRoster("Ana Pérez\n ANA PÉREZ", [], id), /repetidos/)
  assert.throws(() => parseManualClassRoster(Array.from({ length: 201 }, (_, i) => "Persona " + i).join("\n"), [], id), /200/)
})

test("institutional endpoint fails closed and only requests minimum active-course data", () => {
  assert.match(route, /auth\.getUser\(\)/)
  assert.match(route, /if \(authError \|\| !user\?\.email\).*status: 401/)
  assert.match(route, /\.from\("admin_emails"\)\.select\("email"\)\.eq\("email", user\.email\)\.maybeSingle\(\)/)
  assert.match(route, /if \(membershipError \|\| !membership\).*status: 403/)
  assert.ok(route.indexOf('status: 403') < route.indexOf('.from("student_roster")'))
  assert.match(route, /\.select\("id,student_name"\)\.eq\("course", scope\.course\)\.eq\("school_year", scope\.schoolYear\)/)
  assert.match(route, /\.eq\("active", true\)/)
  assert.doesNotMatch(route, /\.select\("\*"\)|\.ilike\(|\.select\("[^"]*rut|console\.log\(/)
  assert.match(route, /private, no-store/)
})

test("names are hidden initially; lookup is explicit; intervention can be anonymous", () => {
  assert.match(picker, /\[open, setOpen\] = useState\(false\)/)
  assert.match(picker, /\{open && <section/)
  assert.match(picker, /onRegister\(null\); close\(\)/)
  assert.match(picker, /onRegister\(selectedStudent\); close\(\)/)
  assert.match(picker, /onClick=\{\(\) => void loadRoster\(\)\}/)
  assert.match(picker, /request\.current\?\.abort\(\)/)
  assert.match(picker, /controller\.signal\.aborted/)
  assert.match(picker, /response\.status === 401 \|\| response\.status === 403/)
  assert.match(picker, /parseManualClassRoster\(/)
})
