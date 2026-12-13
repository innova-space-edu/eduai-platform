import assert from "node:assert/strict"
import { isLocalMathCandidate } from "../lib/math/local-python"
import { exactMathFallback } from "../lib/math/exact-fallback"
import { evaluateLatex, solveDeterministically, verifyProcedure } from "../lib/whiteboard/math-engine"
import { expressionModel } from "../components/whiteboard/math-expression"
import { equationSolution, practiceExercise } from "../components/whiteboard/smart-math"
for(const q of ["2x+5=17","1/3+1/6","Resuelve paso a paso: 3x=12","derivada: x^3","media: 2,4,6","25 % de 80","límite x->0: sin(x)/x","x+y=5; x-y=1"])assert(isLocalMathCandidate(q),q)
for(const q of ["crea una guía de matemática","2026","12/12/2026","calcula una planificación","sube el archivo","haz un examen de 10 preguntas","2+3 y genera un PDF"])assert(!isLocalMathCandidate(q),q)
assert(exactMathFallback("1/3")?.includes("\\frac{1}{3}"))
assert(exactMathFallback("2x+5=17")?.includes("$$x=6$$"))
assert.equal(exactMathFallback("resuelve 2x+5=17 y crea una guía"),null)
assert.equal(evaluateLatex("-2^2"),-4)
assert.equal(evaluateLatex("2^-2"),0.25)
assert.equal(evaluateLatex("2^3^2"),512)
assert.equal(evaluateLatex("2*-3"),-6)
assert.equal(verifyProcedure(["2x+6=10","x=2"])[1].valid,true)
assert.equal(verifyProcedure(["2x+6=10","x=3"])[1].valid,false)
assert.equal(verifyProcedure(["x^2=0","x=0"])[1].valid,null)
assert.equal(verifyProcedure(["sin(x)^2+cos(x)^2","1"])[1].valid,null)
assert.equal(solveDeterministically("2x+6=10",["2x+6=10","x=3"])?.verified,false)
assert.equal(solveDeterministically("2x+6=10",["2x+6=10","x=3"])?.classification,"procedure")
assert.notEqual(solveDeterministically("x*(x-1)*(x+1)*(x+3)*(x+2)*(x-.5)*(x-2)*(x-4)=0")?.classification,"identity")
for(const level of ["initial","advanced"])for(let i=0;i<20;i++){
 const e=practiceExercise(i,level),model=expressionModel(e.question)
 assert(model,e.question);assert.deepEqual(equationSolution(model),{kind:"unique",x:e.answer})
}
console.log("PASS: local math routing, no false verification, power precedence and 40 practice equations")

for(const q of ["determinante: 1,2;3,4","producto escalar: 1,2 | 3,4","integral definida 0 a 2: x","inecuación: 2x<4","binomial: 3,1/2,1","verifica pasos: 2x=4;x=2","regresión lineal: 1,2;2,4"])assert(isLocalMathCandidate(q),q)
