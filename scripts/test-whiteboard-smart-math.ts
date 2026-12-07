import { compileMathExpression, expressionModel } from "../components/whiteboard/math-expression"
import {strict as assert} from "node:assert"
import {smartShape, mathTemplates, normalizeMath, arithmeticValue, mathValue, graphPath, pinchTransform, equationSolution, vectorResult, tangentValue, integralValue, secantValue, binomialDistribution, transformPoint, mathHandles, dragMathHandle, polygonMetrics, practiceExercise, mathParameters} from "../components/whiteboard/smart-math"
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

const close=(a:number,b:number)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`)
assert.equal(compileMathExpression("x^2+y^2")(2,3),13)
assert.equal(compileMathExpression("-2^2")(0),-4)
assert.equal(compileMathExpression("2^3^2")(0),512)
assert.throws(()=>compileMathExpression("constructor"))
assert.throws(()=>compileMathExpression("x;alert(1)"))
assert.throws(()=>compileMathExpression("x.y"))
assert.throws(()=>compileMathExpression("sin("))
assert.equal(expressionModel("y=x^2-3")?.c,-3)
assert.equal(expressionModel("f(x)=-2x+3")?.a,-2)
assert.deepEqual(equationSolution(expressionModel("2x+3=11")!),{kind:"unique",x:4})
assert.deepEqual(equationSolution(expressionModel("2x+3=x+7")!),{kind:"unique",x:4})
assert.equal(arithmeticValue(expressionModel("8×3")!),24)
assert.equal(expressionModel("y=x^3"),null)
assert.equal(expressionModel("y=100x"),null)
assert.equal(expressionModel("2x+3=11=2"),null)
const get=(key:string)=>mathTemplates.find(([k])=>k===key)![2]
close(integralValue({...get("integral"),a:1,b:0,c:0,d:3}),9)
close(integralValue({...get("integral"),a:1,b:0,c:0,d:-3}),-9)
close(secantValue({...get("secant"),a:1,b:.1,d:2}).slope,4.1)
close(binomialDistribution(8,.5).reduce((sum,p)=>sum+p,0),1)
assert.equal(binomialDistribution(8,0)[0],1)
assert.equal(binomialDistribution(8,1)[8],1)
const transformed=transformPoint({x:1,y:0},{...get("transform"),a:2,b:90})
close(transformed.x,0);close(transformed.y,2)
const vm=get("vectors"),handles=mathHandles(vm,560,350)
assert.equal(handles.length,2)
assert.deepEqual(dragMathHandle(vm,"u",handles[0],560,350),vm)
const tm=get("tangent"),th=mathHandles(tm,560,350)[0]
assert.equal(dragMathHandle(tm,"point",th,560,350).d,tm.d)
assert.deepEqual(polygonMetrics([{x:0,y:0},{x:3,y:0},{x:3,y:4},{x:0,y:4}]),{area:12,perimeter:14})
for(let i=0;i<20;i++){const e=practiceExercise(i),answer=equationSolution(expressionModel(e.question)!);assert.deepEqual(answer,{kind:"unique",x:e.answer})}
for(const [key,,model] of mathTemplates){assert(normalizeMath(model),key);assert(mathParameters(model).length>0,key)}
console.log("[whiteboard-dynamics] safe parser, formulas, calculus, vectors, transformations, probability, practice and geometry OK")
