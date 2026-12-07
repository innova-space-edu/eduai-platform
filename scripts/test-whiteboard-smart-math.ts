import {strict as assert} from "node:assert"
import {smartShape, mathTemplates, normalizeMath, arithmeticValue, mathValue, graphPath, pinchTransform, equationSolution, vectorResult, tangentValue} from "../components/whiteboard/smart-math"
const p=(x:number,y:number)=>({x,y})
const square=[p(20,20),p(120,20),p(120,120),p(20,120),p(20,20)]
assert.equal(smartShape([square])?.kind,"polygon")
assert.equal(smartShape([[p(0,0),p(100,0)] ]),null)
assert.equal(smartShape([[p(0,0),p(20,0),p(20,20),p(0,20),p(0,0)]]),null)
assert.equal(smartShape([[p(0,60),p(140,60)],[p(70,0),p(70,120)]])?.kind,"axes")
const circle=Array.from({length:65},(_,i)=>p(100+60*Math.cos(i*Math.PI/32),100+60*Math.sin(i*Math.PI/32)))
assert.equal(smartShape([circle])?.kind,"ellipse")
const v=[p(20,60),p(120,60),p(120,160),p(20,160),p(60,20),p(160,20),p(160,120),p(60,120)]
const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]
assert.equal(smartShape(edges.map(([a,b])=>[v[a],v[b]]))?.kind,"cube")
const m=mathTemplates[0][2]
assert.equal(arithmeticValue(m),11)
assert.equal(arithmeticValue({...m,operation:"-"}),5)
assert.equal(arithmeticValue({...m,operation:"×"}),24)
assert.equal(arithmeticValue({...m,operation:"÷",b:0}),null)
assert.equal(normalizeMath({type:"fraction",a:-4,b:0,c:0})?.b,1)
assert.equal(normalizeMath({type:"invalid"}),null)
const q=mathTemplates.find(([k])=>k==="quadratic")![2]
assert.equal(mathValue(q,0),-3)
assert.equal(mathValue(q,2),1)
assert(!/NaN|Infinity/.test(graphPath(q,400,300)))
const t=pinchTransform(p(0,0),p(20,0),p(0,0),p(0,40))
assert.equal(t.scale,2);assert.equal(t.angle,90)
const eq=mathTemplates.find(([k])=>k==="equation")![2]
assert.deepEqual(equationSolution(eq),{kind:"unique",x:4})
assert.deepEqual(equationSolution({...eq,a:0,b:11}),{kind:"all"})
assert.deepEqual(equationSolution({...eq,a:0}),{kind:"none"})
const vec=mathTemplates.find(([k])=>k==="vectors")![2]
assert.deepEqual(vectorResult(vec),{x:4,y:4,sign:1})
assert.deepEqual(vectorResult({...vec,operation:"-"}),{x:2,y:0,sign:-1})
assert.equal(normalizeMath({type:"vectors",a:3,b:2,c:1,operation:"+"})?.d,2)
const tan=mathTemplates.find(([k])=>k==="tangent")![2]
assert.equal(tangentValue(tan,1),1)
assert.equal(tangentValue(tan,2),3)
assert(!/NaN|Infinity/.test(graphPath(tan,400,300,true)))
console.log("[whiteboard-smart-math] recognition, arithmetic, graphs, validation and touch transforms OK")
