import assert from "node:assert/strict"
import {createClassRun,manualClass,readClassRun,classRunFromNotebook,classStatistics,changeUnderstanding,recordIntervention,undoIntervention,syncClassPlanning,parseClassPlanning,pauseStep} from "../components/whiteboard/class-session"
const draft={...manualClass(),course:"1° Medio A",subject:"Matemática",scheduledDate:"2026-12-29"}
const run=createClassRun(draft,"teacher",["a","b","c"],"2026-12-29T14:00:00Z")
const student={id:"manual-alfa",name:"Alumno de prueba"}
run.roster=[student]
run.steps[0]=changeUnderstanding(changeUnderstanding(run.steps[0],0,3),1,1)
run.steps[1]=changeUnderstanding(changeUnderstanding(run.steps[1],2,2),0,4)
run.steps[0]=recordIntervention(recordIntervention(recordIntervention(run.steps[0],student),null),student)
run.steps[0]=undoIntervention(run.steps[0])
run.steps[1]=recordIntervention(run.steps[1],student)
run.steps[0].completed=true
const stats=classStatistics(run)
assert.deepEqual(stats.understanding,[7,1,2])
assert.equal(stats.observations,10)
assert.deepEqual(stats.percentages,[70,10,20])
assert.equal(stats.participation,3)
assert.equal(stats.anonymous,1)
assert.deepEqual(stats.students,[{...student,count:2}])
assert.equal(stats.completed,1)
assert.equal(stats.totalSteps,3)
assert.equal(changeUnderstanding(run.steps[0],1,-10).understanding[1],0)
assert.equal(changeUnderstanding(run.steps[0],2,10000).understanding[2],999)
assert.equal(recordIntervention({...run.steps[0],participation:999},student).participation,999)
const finished={...run,finishedAt:"2026-12-29T14:45:00Z",steps:run.steps.map(s=>pauseStep(s))}
const wire={pages:finished.steps.map((s,i)=>({id:s.id,blocks:i?[]:[{kind:"page-settings",classRun:finished}]}))}
const restored=classRunFromNotebook(JSON.parse(JSON.stringify(wire)))!
assert.ok(restored.finishedAt)
assert.deepEqual(restored.roster,[student])
assert.deepEqual(classStatistics(restored),classStatistics(finished))
assert.equal(readClassRun({...finished,rosterYear:"2025"})!.roster?.length,0)
const next=syncClassPlanning(finished,{...draft,course:"2° Medio B"},()=>"new")
assert.deepEqual(next.roster,[])
assert.equal(classStatistics(next).participation,3)
assert.deepEqual(classStatistics(next).students,stats.students)
const legacy={...run,steps:run.steps.map(s=>({...s,interventions:undefined,participation:1}))}
assert.equal(classStatistics(readClassRun(legacy)!).anonymous,3)
assert.equal(classStatistics(createClassRun(draft,"teacher",["a","b","c"])).observations,0)
const plan={id:"plan",curso:"1° Medio A",asignatura:"Matemática",content:`# Planificación docente
### Sesión 1 · 2026-12-29
## Objetivo de clase
Resolver problemas.
| Etapa | Tiempo | Actividad |
| Introducción | 10 min | Inicio |
| Desarrollo | 20 min | Trabajo |
| Finalización | 10 min | Cierre |
## Ticket de entrada
Pregunta inicial
## Ticket de salida
Pregunta final
`}
const both=parseClassPlanning(plan)[0]
assert.deepEqual(both.steps.map(s=>s.kind),["ticket-entrada","inicio","desarrollo","cierre","ticket-salida"])
assert.equal(both.steps.reduce((sum,s)=>sum+s.minutes,0),40)
assert.equal(both.steps[4].question,"Pregunta final")
console.log("PASS: clase, semáforo, porcentajes, persistencia, anonimato, periodos, retención y dos tickets")
