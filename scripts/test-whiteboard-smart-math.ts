import { anatomyRenderAssets } from "../components/whiteboard/anatomy-render-assets"
import { renderedSystems } from "../components/whiteboard/anatomy-image-catalog"
import { anatomyImageParts,anatomyImageWidth } from "../components/whiteboard/skeletal-image-atlas"
import { skeletalParts,skeletalView,skeletalPoints,skeletalImageMode,skeletalHitRadius } from "../components/whiteboard/skeletal-image-atlas"
import { skeletonImage } from "../components/whiteboard/skeleton-render-assets"
import { guideSlides,toolCategories,searchGuideTools,guideWasSeen,rememberGuide } from "../components/whiteboard/whiteboard-guide"
import { createHash as hashCellAsset } from "node:crypto"
import { animalCellImage,plantCellImage } from "../components/whiteboard/cell-render-assets"
import { cellPartsFor,cellImagePartAt,cellDetailView,imageCell } from "../components/whiteboard/cell-image-atlas"
import { animalParts,animalPartAt,volumetricAnimal } from "../components/whiteboard/animal-cell"
import { layoutBiologyPoints, biologyPoints } from "../components/whiteboard/biology-hotspots"
import { BiologyHotspots } from "../components/whiteboard/BiologyHotspots"
import { biologyPlaybackDuration,biologyPlaybackFrame,extendedBiologyKinds } from "../components/whiteboard/demo-playback"
import { demonstrationTarget,demonstrationFrame,demonstrationDuration,demonstrationPercent } from "../components/whiteboard/demo-playback"
import { anatomyLayers,anatomyMask,toggleAnatomyLayer,anatomyFacts } from "../components/whiteboard/human-anatomy"
import { cardiacCycle, respiratoryCycle } from "../components/whiteboard/cardiorespiratory"
import { neuralState } from "../components/whiteboard/NeuralSignalingScene"
import { inheritanceSummary,simulateInheritance,normalizeInheritanceLab,inheritanceCSV } from "../components/whiteboard/inheritance-lab"
import { divisionProgress, divisionFrame } from "../components/whiteboard/CellDivisionScene"
import { organelles, projectedEllipsoid, wallContour } from "../components/whiteboard/SpatialCellAtlas"
import { PanelSection, PanelAction, PlaybackControls } from "../components/whiteboard/PanelControls"
import { sciencePanelGroups } from "../components/whiteboard/panel-catalog"
import { EditableGraphArt } from "../components/whiteboard/GraphWorkspace"
import { normalizeGraphConfig,newSeries,compileSeries,parseCoordinateText,sampleSeries,graphPathSegments,normalizeDimensions,geometryMetrics,geometryRatio,freePlacement,histogramLayout,editableVertices,mathGroups } from "../components/whiteboard/graph-workspace"
import { MathInteractiveArt } from "../components/whiteboard/MathInteractiveArt"
import { fitSceneText } from "../components/whiteboard/model-visuals"
import {heatResult,measurementSeries,measurementBounds} from "../components/whiteboard/lab-measurements"
import {measurementDefinitions,mixResult,addMixDose,densityResult,sampleGeometry,captureMeasurement,normalizeMeasurements,measurementsCsv} from "../components/whiteboard/lab-measurements"
import { spatialDefinitions,rotate3,project3,ellipsoidMesh,cellBodies,heartBodies,crystalSites,transferState,transferAction,normalizeTransfer } from "../components/whiteboard/spatial-science"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ScienceArt } from "../components/whiteboard/ScienceArt"
import { moleculeNames, moleculeModel, projectMolecule, motionScale, reactionScale, refractionArc, cellPartName } from "../components/whiteboard/science-quality"
import { advancedDefinitions, projectile, pendulum, spring, friction, lens, parallel, field, orbit, magnetic, dilution, kinetics, punnett, neutralization, massBalance, respiration, normalizeLabNotes, experimentGuide } from "../components/whiteboard/advanced-science"
import {isObjectTap,isDoubleObjectTap,tapMoved,type ObjectGesture} from "../components/whiteboard/object-gestures"
import { scienceDefinitions, normalizeScience, motion, force, wave, refraction, circuit, shells, reaction, osmoticDirection } from "../components/whiteboard/science-models"
import { scienceTemplates } from "../components/whiteboard/smart-math"
import { defaultPoints, constructionToCanvas, canvasToConstruction, angleAt, triangleProperties, pythagoras } from "../components/whiteboard/construction-math"
import { cubeSection, fractionOperation, linearSystem, parseDataset, datasetSummary } from "../components/whiteboard/advanced-math"
import { compileMathExpression, expressionModel, editableFormula, editFormulaModel } from "../components/whiteboard/math-expression"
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
assert.equal(expressionModel("y=x^3")?.type,"function")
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
for(const [key,,model] of mathTemplates){assert(normalizeMath(model),key);assert(mathParameters(model).length>0||mathHandles(model,560,350).length>0,key)}
console.log("[whiteboard-dynamics] safe parser, formulas, calculus, vectors, transformations, probability, practice and geometry OK")

assert.equal(compileMathExpression("2x(x+1)",false)(3),24)
assert.throws(()=>compileMathExpression("x+y",false))
assert.equal(expressionModel("y=sin(x)")?.type,"function")
assert.equal(expressionModel("y=1/x")?.type,"function")
assert.equal(expressionModel("1/2/3/4"),null)
assert.equal(expressionModel("1/2+1/3")?.type,"fraction-op")
assert.equal(expressionModel("\\frac{1}{2}+\\frac{1}{3}")?.type,"fraction-op")
assert.deepEqual(fractionOperation(1,2,1,3,"+"),{numerator:5,denominator:6})
assert.deepEqual(fractionOperation(1,2,1,3,"-"),{numerator:1,denominator:6})
assert.deepEqual(fractionOperation(1,2,1,3,"÷"),{numerator:3,denominator:2})
assert.equal(fractionOperation(1,2,0,3,"÷"),null)
const sys=expressionModel("x+y=5;x-y=1")!
assert.equal(sys.type,"system")
assert.deepEqual(linearSystem(sys.a,sys.b,sys.c,sys.d,sys.e!,sys.f!),{kind:"unique",x:3,y:2})
assert.deepEqual(linearSystem(1,1,2,2,2,4),{kind:"all"})
assert.deepEqual(linearSystem(1,1,2,2,2,5),{kind:"none"})
assert.deepEqual(linearSystem(0,0,1,0,0,0),{kind:"none"})
close(cubeSection(4,0,0,0).area,16)
close(cubeSection(4,0,0,45).area,16*Math.SQRT2)
assert.equal(cubeSection(4,0,45,Math.acos(1/Math.sqrt(3))*180/Math.PI).points.length,6)
assert.equal(cubeSection(4,1,45,45).points.length,1)
const dataset=parseDataset("1 2 3 4 5")!
assert.equal(parseDataset("1 abc"),null)
assert.equal(parseDataset("1e9"),null)
assert.equal(parseDataset(Array(101).fill("1").join(" ")),null)
const stats=datasetSummary(dataset,4)!
close(stats.mean,3);close(stats.median,3);close(stats.sd,Math.sqrt(2))
assert.equal(stats.counts.reduce((a,b)=>a+b,0),5)
assert.equal(datasetSummary([5,5,5],4)?.counts[0],3)
assert.deepEqual(normalizeMath(get("dataset"))?.data,get("dataset").data)
assert.equal(normalizeMath(get("oblique"))?.d,45)
console.log("[whiteboard-advanced] functions, fractions, systems, cube sections and datasets OK")

assert.equal(expressionModel("\\begin{cases}x+y=5\\\\x-y=1\\end{cases}")?.type,"system")
assert.equal(expressionModel("\\frac{3}{4}")?.type,"fraction-op")

const pts=[{x:0,y:0},{x:3,y:0},{x:0,y:4}]
const tp=triangleProperties(pts)
close(tp.area,6);close(tp.perimeter,12)
close(tp.angles.reduce<number>((sum,v)=>sum+(v??0),0),180)
assert.equal(angleAt(pts[1],pts[0],pts[2]),90)
assert.equal(angleAt(pts[0],pts[0],pts[2]),null)
assert.deepEqual(pythagoras(3,4),{a2:9,b2:16,c:5,c2:25})
for(const key of ["ruler","compass","protractor","triangle"]){const m=get(key);assert.equal(normalizeMath(m)?.points?.length,3);const handles=mathHandles(m,560,350);const dest={x:1,y:1},next=dragMathHandle(m,handles[0].key,constructionToCanvas(dest,560,350),560,350);assert.deepEqual(next.points?.[0],dest);assert.deepEqual(next.points?.[1],defaultPoints()[1])}
assert.deepEqual(canvasToConstruction(constructionToCanvas({x:2,y:-1},560,350),560,350),{x:2,y:-1})
console.log("[whiteboard-construction] instruments, angle, triangle, Pythagoras and touch controls OK")

assert.equal(scienceDefinitions.length,46)
assert.equal(advancedDefinitions.length,27)
for(const [kind,,model] of scienceTemplates){
 assert.deepEqual(normalizeMath(model),model,kind)
 assert(mathParameters(model).length>0,kind)
}
assert.deepEqual(motion(2,1,3),{x:10.5,v:5})
assert.equal(force(5,30,10),4)
close(wave(1,2,1,0,.5),1)
close(refraction(1,1.5,30)!,Math.asin(1/3)*180/Math.PI)
assert.equal(refraction(1.5,1,60),null)
assert.deepEqual(circuit(12,4,8),{i:1,v1:4,v2:8,p:12})
assert.deepEqual(shells(8,-2),[2,8,0])
assert.deepEqual(reaction(4,3,1),{h:0,o:1,water:4,limiting:"H₂"})
assert.equal(osmoticDirection(3,7),"Sale agua")
assert.equal(osmoticDirection(7,3),"Entra agua")
assert.equal(normalizeScience("mitosis",{a:2.8})?.a,3)
assert.equal(normalizeScience("atom",{a:1,c:2})?.c,1)
for(const kind of ["molecule","motion","mitosis"]){
 const model=scienceTemplates.find(([k])=>k===kind)![2]
 const handle=mathHandles(model,640,350)[0]
 assert(handle,kind)
 assert.deepEqual(dragMathHandle(model,handle.key,handle,640,350),model,kind)
}
console.log("[whiteboard-science] 46 models, physics, stoichiometry, biology and touch controls OK")

const gesture:ObjectGesture={pageId:"page1",itemId:"a",pointerType:"touch",pointerId:1,x:100,y:100,time:100,moved:false,multi:false}
const released={x:104,y:105,time:180}
assert(isObjectTap(gesture,released,false))
assert(!isObjectTap({...gesture,moved:true},released,false))
assert(!isObjectTap({...gesture,multi:true},released,false))
assert(!isObjectTap({...gesture,cancelled:true},released,false))
assert(!isObjectTap(gesture,released,true))
assert(!isObjectTap(gesture,{...released,time:600},false))
assert(tapMoved(gesture,{x:111,y:100}))
assert(isDoubleObjectTap(gesture,{...gesture,time:400,x:115}))
assert(!isDoubleObjectTap(gesture,{...gesture,time:600}))
assert(!isDoubleObjectTap(gesture,{...gesture,time:300,itemId:"b"}))
assert(!isDoubleObjectTap(gesture,{...gesture,time:300,pageId:"page2"}))
assert(!isDoubleObjectTap(gesture,{...gesture,time:300,pointerType:"mouse"}))
assert(!isDoubleObjectTap(gesture,{...gesture,time:300,x:150}))
for(const key of ["arithmetic","linear","quadratic","equation","system","fraction-op","function"]){
 const model=get(key),formula=editableFormula(model)
 assert(formula,key);assert.deepEqual(normalizeMath(editFormulaModel(model,formula)),normalizeMath(model),key)
}
const original={...get("function"),a:12,b:8}
const updated=editFormulaModel(original,"y=cos(x)")!
assert.equal(updated.expression,"cos(x)");assert.equal(updated.a,12);assert.equal(updated.b,8)
assert.equal(editFormulaModel(original,"y=alert(1)"),null)
const rough=Array.from({length:49},(_,i)=>{const t=i*Math.PI/24,r=60*(1+.06*Math.cos(3*t)+.035*Math.sin(5*t));return p(100+r*Math.cos(t),100+.88*r*Math.sin(t))})
assert.equal(smartShape([rough])?.kind,"ellipse")
const figureEight=Array.from({length:65},(_,i)=>{const t=i*Math.PI/32;return p(100+60*Math.sin(t),100+50*Math.sin(2*t))})
assert.notEqual(smartShape([figureEight])?.kind,"ellipse")
for(const [kind,,model] of scienceTemplates){
 const handles=mathHandles(model,640,350)
 assert(handles.length>0,kind)
 for(const handle of handles)assert.deepEqual(dragMathHandle(model,handle.key,handle,640,350),model,kind+":"+handle.key)
}
console.log("[whiteboard-object-edit] double tap, preserved formulas, rough loops and direct scientific parameters OK")

const flight=projectile(20,45,0,1)
close(flight.range,400/9.81);close(flight.y,0)
close(projectile(0,0,10,1).duration,Math.sqrt(20/9.81))
close(pendulum(1,12,0).period,2*Math.PI/Math.sqrt(9.81))
for(const t of [0,.2,1,3.9]){const q=spring(1,20,.3,t);close(q.kinetic+q.potential,.9)}
close(friction(2,.5,5,10).v,0)
close(friction(2,0,5,10).x,50)
assert.deepEqual(lens(10,20,4),{image:20,height:-4,magnification:-1})
assert.equal(lens(10,10,4),null)
assert(lens(-10,20,4)!.image<0)
assert.deepEqual(parallel(12,6,12),{r:4,i1:2,i2:1,total:3})
close(field(2,2,2,0)!.ex,0);assert.equal(field(2,-2,2,1),null)
assert(orbit(1,2).period>orbit(1,1.1).period)
close(magnetic(5,5),2e-5)
assert.deepEqual(dilution(1,50,50),{moles:.05,concentration:.5,volume:100})
close(kinetics(1,.2,Math.LN2/.2),.5)
assert.deepEqual(punnett(1,1),{cells:["AA","Aa","Aa","aa"],dominant:.75})
assert.equal(punnett(2,2).dominant,0)
close(neutralization(.1,25,.1,25).ph,7)
assert(neutralization(.1,25,.1,0).ph<7)
assert(neutralization(.1,25,.1,50).ph>7)
for(const progress of [0,.25,.5,1]){const q=massBalance(3,4,progress);close(q.initial,q.final)}
assert.deepEqual(respiration(1,6,1),{glucose:0,oxygen:0,co2:6,water:6})
const labModel=scienceTemplates.find(([k])=>k==="projectile")![2]
const report={...labModel,labNotes:{hypothesis:"Aumenta la altura",observations:"Prueba 1"}}
assert.deepEqual(normalizeMath(report),report)
assert.equal(normalizeLabNotes({unknown:"x"}),undefined)
assert.equal(normalizeLabNotes({question:"x".repeat(2000)})?.question?.length,1200)
assert.equal(normalizeLabNotes({question:" "}),undefined)
for(const def of advancedDefinitions){
 const model=scienceTemplates.find(([k])=>k===def.kind)![2]
 const guide=experimentGuide(def)
 assert(guide.question&&guide.variables&&guide.procedure,def.kind)
 if(def.animation){for(const v of [def.animation.from,def.animation.to]){const normalized=normalizeMath({...model,[def.animation.key]:v});assert(normalized,def.kind);assert(Number.isFinite(normalized![def.animation.key]))}}
}
console.log("[whiteboard-advanced-science] 27 new models, calculations, guided activities and persisted reports OK")

assert.equal(moleculeNames.length,20)
for(let i=0;i<moleculeNames.length;i++){
 const mol=moleculeModel(i)
 assert(mol.atoms.length>=2)
 for(const [a,b,n] of mol.bonds){assert(a>=0&&b>=0&&a<mol.atoms.length&&b<mol.atoms.length&&n>=1&&n<=3)}
 for(const fill of [false,true])for(const angle of [-180,0,90,180]){
  const points=projectMolecule(mol,angle,45,fill)
  assert(points.every(p=>[p.x,p.y,p.z,p.r].every(Number.isFinite)))
 }
}
assert.equal(moleculeModel(6).atoms.length,9)
assert.equal(moleculeModel(7).atoms.length,12)
assert.equal(cellPartName(true,3),"Cloroplastos")
assert.equal(cellPartName(false,3),"Ribosomas")
assert.equal(motionScale(2,1),70)
assert.equal(reactionScale(4,3),4)
assert.equal(reactionScale(10,1),10)
close(refractionArc(90,50,"incident").x,230)
import {chloroplastImage,mitochondrionImage} from "../components/whiteboard/metabolism-assets"
import {osmoticFrame} from "../components/whiteboard/OsmosisScene"
import {photosynthesisState} from "../components/whiteboard/MetabolismScene"
import {orbitCell} from "../components/whiteboard/smart-math"
// The embedded WebP data is binary, not SVG geometry. Exclude only the
// known, separately SHA-256-verified assets from text-based geometry checks.
const geometryMarkup=(markup:string)=>[chloroplastImage,mitochondrionImage,...Object.values(anatomyRenderAssets)].reduce((s,asset)=>s.split(asset).join("[anatomy-webp]"),markup.split(animalCellImage).join("[animal-webp]").split(plantCellImage).join("[plant-webp]"))
assert.equal(geometryMarkup('<image href="'+animalCellImage+'"/><path d="MNaN 0"/>').includes("NaN"),true)
assert.equal(geometryMarkup('<image href="'+plantCellImage+'"/><path d="M0 Infinity"/>').includes("Infinity"),true)
assert.equal(geometryMarkup('<image href="'+animalCellImage+'"/><image href="'+plantCellImage+'"/>').match(/NaN|Infinity/),null)
let renderCount=0
const render=(model:Parameters<typeof ScienceArt>[0]["model"],id:string)=>renderToStaticMarkup(createElement("svg",null,createElement(ScienceArt,{model,width:560,height:350,id})))
for(const [kind,,base] of scienceTemplates){
 const def=scienceDefinitions.find(d=>d.kind===kind)!
 const cases=[base,...def.parameters.flatMap(p=>[normalizeMath({...base,[p.key]:p.min})!,normalizeMath({...base,[p.key]:p.max})!])]
 for(const model of cases){
  const html=render(model,"regression-"+renderCount++)
  assert(!/NaN|Infinity|Simulación no disponible|Modelo no disponible/.test(geometryMarkup(html)),kind)
  assert(html.includes("<svg"),kind)
 }
}
const sample=scienceTemplates.find(([k])=>k==="molecule")![2]
assert.notEqual(render(sample,"a"),render(sample,"b"))
console.log("[whiteboard-visual-quality] "+renderCount+" rendered science variants, 20 molecules, shared axes and unique gradients OK")

assert.equal(spatialDefinitions.length,4)
const vector3:[number,number,number]=[1,2,3]
for(const yaw of [-180,-45,0,90,180])for(const pitch of [-75,0,75]){
 const rotated=rotate3(vector3,yaw,pitch);close(Math.hypot(...rotated),Math.hypot(...vector3))
 assert(Object.values(project3(vector3,yaw,pitch)).every(Number.isFinite))
 for(const plant of [false,true])for(const split of [0,1]){
  const bodies=cellBodies(plant,split)
  const faces=bodies.flatMap(o=>ellipsoidMesh(o,yaw,pitch))
  assert(faces.length>0&&faces.length<=bodies.length*96)
  assert(faces.every(f=>Number.isFinite(f.depth)&&Number.isFinite(f.light)&&f.light>=.28&&f.light<=1))
 }
}
assert.equal(heartBodies(false,0).length,4)
assert.equal(crystalSites(0,0).length,8)
assert.equal(crystalSites(1,0).length,27)
assert.equal(crystalSites(2,0).length,9)
assert.deepEqual(transferState(100,0),{source:100,receiver:0,pipette:0,total:100})
assert.deepEqual(transferAction(100,0,390,390,"aspirate"),{a:100,b:0})
assert.deepEqual(transferAction(100,0,120,390,"aspirate"),{a:95,b:0})
assert.deepEqual(transferAction(90,0,120,390,"aspirate"),{a:90,b:0})
assert.deepEqual(transferAction(95,0,120,390,"dispense"),{a:95,b:0})
let liquid={a:100,b:0}
for(let i=0;i<20;i++){
 liquid=transferAction(liquid.a,liquid.b,120,390,"aspirate")
 let q=transferState(liquid.a,liquid.b)
 assert(q.pipette<=10&&q.source+q.receiver+q.pipette===100)
 liquid=transferAction(liquid.a,liquid.b,390,390,"dispense")
 q=transferState(liquid.a,liquid.b)
 assert.equal(q.pipette,0);assert.equal(q.source+q.receiver,100)
}
assert.deepEqual(liquid,{a:0,b:100})
assert.deepEqual(normalizeTransfer(1000,1000),{a:100,b:0})
assert.deepEqual(normalizeTransfer(NaN,Infinity),{a:100,b:0})
const transfer=scienceTemplates.find(([k])=>k==="lab-transfer")![2]
assert.equal(mathHandles(transfer,560,350).length,2)
const moved=dragMathHandle(transfer,"science-pipette",{x:390,y:57},560,350)
assert.equal(moved.c,390);assert.equal(moved.d,390)
assert.equal(moved.a,100);assert.equal(moved.b,0)
console.log("[whiteboard-spatial-lab] four new models, mesh rotations, crystal sites, independent instruments and 20 conserved transfers OK")

assert.equal(measurementDefinitions.length,3)
assert.equal(mixResult(0,0).concentration,null)
assert.deepEqual(addMixDose(0,0,280,10),{a:0,b:0})
assert.deepEqual(addMixDose(95,0,85,20),{a:100,b:0})
assert.deepEqual(addMixDose(0,95,475,20),{a:0,b:100})
let mixture={a:0,b:0}
for(let i=0;i<10;i++){
 mixture=addMixDose(mixture.a,mixture.b,85,10)
 mixture=addMixDose(mixture.a,mixture.b,475,10)
 const q=mixResult(mixture.a,mixture.b)
 assert.equal(q.stockLeft+q.waterLeft+q.volume,200)
 close(q.concentration!,.5)
 close(q.moles,mixture.a/1000)
}
assert.deepEqual(mixture,{a:100,b:100})
for(let a=0;a<3;a++)for(const b of [5,15,30])for(const d of [30,40,60]){
 const weighed=densityResult(a,b,100,d),immersed=densityResult(a,b,450,d)
 close(weighed.scale/(immersed.final-immersed.initial),weighed.density)
 assert.equal(immersed.scale,0);assert(immersed.final<=100)
 const geometry=sampleGeometry(a,b,450,d)
 assert(geometry.y-geometry.size/2>=240-immersed.final*1.2-1e-9)
}
const mixModel=scienceTemplates.find(([k])=>k==="lab-mix")![2]
const record=captureMeasurement({...mixModel,a:20,b:30})!
assert.equal(record.result,"0.4000")
assert.equal(captureMeasurement(mixModel),null)
assert.deepEqual(normalizeMath({...mixModel,measurements:[record]})?.measurements,[record])
assert.equal(normalizeMeasurements(Array(40).fill(record))?.length,30)
assert.equal(normalizeMeasurements([{parameters:[NaN,0,0,0],result:"x",unit:"x"}]),undefined)
assert(measurementsCsv([{...record,result:"=1+1"}],["A","B","C","D","Resultado","Unidad"]).includes("'=1+1"))
console.log("[whiteboard-measurement-lab] dilution, displacement, recorded data, capacity and CSV safety OK")

const heat=heatResult(100,20,100,60)
close(heat.equilibrium,40);close(heat.qCold+heat.qHot,0)
for(const a of [50,100,200])for(const c of [50,100,200]){
 const result=heatResult(a,5,c,90)
 assert(result.equilibrium>5&&result.equilibrium<90)
 close(result.qCold+result.qHot,0)
}
const heatModel=scienceTemplates.find(([k])=>k==="lab-heat")![2]
assert.equal(captureMeasurement(heatModel)?.result,"40.00")
const points=measurementSeries("lab-mix",[{parameters:[20,40,85,20],result:"0.3333",unit:"mol/L"},{parameters:[20,0,85,20],result:"1.0000",unit:"mol/L"},{parameters:[20,20,85,20],result:"40",unit:"g"}],1,"mol/L").points
assert.deepEqual(points.map(p=>p.x),[0,40])
assert.equal(points.length,2)
const bounds=measurementBounds([{x:1,y:1,row:1}]);assert(bounds.x[1]>bounds.x[0]&&bounds.y[1]>bounds.y[0])
console.log("[whiteboard-experimental-analysis] calorimetry energy conservation, chart units and finite bounds OK")

assert.equal(fitSceneText("x",18,520),18)
assert(fitSceneText("Una descripción científica extensa ".repeat(4),18,300)<18)
let mathVisualCount=0
for(const [kind,,model] of mathTemplates){
 for(const [width,height] of [[560,350],[280,180],[960,600]]){
  const html=renderToStaticMarkup(createElement("svg",null,createElement(MathInteractiveArt,{model,width,height,id:"math-quality-"+mathVisualCount++})))
  assert(!/NaN|Infinity/.test(geometryMarkup(html)),kind+":"+width)
  assert(html.includes("<rect"),kind)
 }
}
assert.equal(mathVisualCount,mathTemplates.length*3)
console.log("[whiteboard-all-model-quality] "+mathVisualCount+" math size variants and "+renderCount+" scientific parameter variants rendered OK")

const graphFunction={...newSeries("function"),expression:"a*x^2+b*x+c",a:2,b:3,c:4}
close(compileSeries(graphFunction)(2),18)
close(compileSeries({...graphFunction,expression:"a*x+b*y+c"},true)(2,3),17)
assert.throws(()=>compileSeries({...graphFunction,expression:"globalThis.alert(1)"}))
assert.deepEqual(parseCoordinateText("0; 2\n1; 4\n2; 6",2),[[0,2],[1,4],[2,6]])
assert.throws(()=>parseCoordinateText("0; 2; 3",2))
assert.throws(()=>parseCoordinateText("NaN; 1",2))
assert.deepEqual(parseCoordinateText("1; 2; 3",3),[[1,2,3]])
const graphState=normalizeGraphConfig("science",{title:"Medición",xLabel:"Tiempo (s)",yLabel:"Masa (g)",series:[graphFunction,{...newSeries("points"),points:[[0,1],[1,2]]}]})
assert.deepEqual(normalizeGraphConfig("science",JSON.parse(JSON.stringify(graphState))),graphState)
assert.equal(normalizeGraphConfig("axes2d",{series:Array(20).fill(graphFunction)}).series.length,8)
const dis=sampleSeries({...graphFunction,expression:"1/x"},-6,6,-6,6)
assert(dis.some(p=>!Number.isFinite(p[1])))
assert((graphPathSegments(dis,(x,y)=>({x,y}),12).match(/M/g)||[]).length>=2)
let graphVariants=0
for(const kind of ["axes2d","science","polar","number-line"] as const)for(const [width,height] of [[520,390],[240,180],[960,600]]) {
 const config=normalizeGraphConfig(kind,{series:[graphFunction,{...newSeries("points"),points:[[0,1],[1,2]]},newSeries("line"),newSeries("bar")]})
 const html=renderToStaticMarkup(createElement("svg",null,createElement(EditableGraphArt,{config,kind,width,height,id:"graph-quality-"+graphVariants++})))
 assert(!/NaN|Infinity/.test(geometryMarkup(html)),kind)
 assert(html.includes("editable-graph"),kind)
}
const dims=normalizeDimensions({a:4,b:3,c:2,show:true})!
assert.equal(geometryMetrics("rectangle",dims),"Área 12 · Perímetro 14")
assert.equal(geometryMetrics("prism",dims),"Volumen 24 · Superficie 52")
assert.equal(geometryRatio("square",dims),1)
assert.equal(geometryRatio("rectangle",dims),4/3)
const placement=freePlacement({x:100,y:80,width:560,height:350},[{x:100,y:80,width:560,height:350}],1400,1050)
assert(placement.x>=686||placement.y>=456||placement.x+560+26<=100)
const histogram=mathTemplates.find(([k])=>k==="histogram")![2],layout=histogramLayout(560,350)
assert.equal(mathHandles(histogram,560,350).length,4)
for(const handle of mathHandles(histogram,560,350))assert.deepEqual(dragMathHandle(histogram,handle.key,handle,560,350),histogram)
assert.equal(dragMathHandle(histogram,"hist-a",{x:layout.left+layout.bw/2,y:layout.top},560,350).a,20)
console.log("[whiteboard-math-workspace] "+graphVariants+" graph variants, coordinate data, parameterized functions, geometry and direct histogram editing OK")

assert.deepEqual([...mathGroups.flatMap(g=>[...g.keys])].sort(),mathTemplates.map(([k])=>k).sort())
for(const shape of ["rectangle","square","triangle","diamond","pentagon","hexagon","star","line","vector"]){
 const pts=editableVertices(shape,250,220)
 assert(pts.length>=2&&pts.every(p=>p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1),shape)
}
assert.equal(editableVertices("pentagon",250,220).length,5)
assert.equal(editableVertices("circle",250,220).length,0)
console.log("[whiteboard-geometry-catalog] all 24 math tools categorized and vertex conversions valid")

const catalogKeys=sciencePanelGroups.flatMap(g=>[...g.keys])
assert.equal(new Set(catalogKeys).size,catalogKeys.length)
assert.deepEqual(catalogKeys.slice().sort(),scienceDefinitions.map(d=>d.kind).sort())
for(const g of sciencePanelGroups)for(const key of g.keys)assert.equal(scienceDefinitions.find(d=>d.kind===key)?.subject,g.subject)
const openPanel=renderToStaticMarkup(createElement(PanelSection,{title:"Parámetros",initialOpen:true,children:createElement("input",{defaultValue:5})}))
const closedPanel=renderToStaticMarkup(createElement(PanelSection,{title:"Apariencia",children:createElement("input",{defaultValue:8})}))
assert(openPanel.includes('open=""')&&openPanel.includes("value=\"5\""))
assert(!closedPanel.includes('open=""')&&closedPanel.includes("value=\"8\""))
const actionPanel=renderToStaticMarkup(createElement(PanelAction,{label:"Tipo",options:[{value:"vector",label:"Vector"}],actionLabel:"Insertar",onAction:()=>{throw Error("No action on render")}}))
assert(actionPanel.includes("<select")&&actionPanel.includes("disabled")&&actionPanel.includes("Vector"))
console.log("[whiteboard-compact-panels] 46 scientific models organized, disclosure defaults and inert action selection OK")

for(const kind of ["circuit","parallel"]){
 const m=scienceTemplates.find(([k])=>k===kind)![2]
 assert(render(m,"flow-"+kind).includes("animateMotion"),kind)
 assert(!render({...m,a:0},"zero-"+kind).includes("animateMotion"),kind)
}
assert.equal(captureMeasurement(scienceTemplates.find(([k])=>k==="circuit")![2])?.result,"1")
assert.equal(captureMeasurement(scienceTemplates.find(([k])=>k==="lab-transfer")![2])?.result,"0")
assert.equal(scienceTemplates.filter(([k,,m])=>captureMeasurement(k==="lab-mix"?{...m,a:20}:m)!==null).length,26)
console.log("[science-integral] circuit animation and quantitative recording coverage OK")

const atlasKindsTest=["cell","osmosis","mitosis","meiosis","dna","heart","lung","neuron","digestion","skeleton","photosynthesis"]
for(const kind of atlasKindsTest){
 const m=scienceTemplates.find(([k])=>k===kind)![2]
 const realistic=normalizeMath({...m,bioStyle:"realistic"})!,detailed=normalizeMath({...m,bioStyle:"detailed"})!,schematic=normalizeMath({...m,bioStyle:"schematic"})!
 assert.equal(realistic.bioStyle,"realistic",kind)
 assert.equal(detailed.bioStyle,"detailed",kind)
 assert.equal(schematic.bioStyle,"schematic",kind)
 assert.equal(normalizeMath({...m,bioStyle:"invalid"})?.bioStyle,undefined,kind)
 const a=render(realistic,"bio-"+kind),b=render(detailed,"bio-"+kind),c=render(schematic,"bio-"+kind)
 assert(a.includes('data-biology-atlas="'+kind+'"')&&b.includes('data-biology-atlas="'+kind+'"'),kind)
 assert(!c.includes("data-biology-atlas"),kind)
 assert(!/NaN|Infinity/.test(geometryMarkup(a+b+c)),kind)
 assert.notEqual(a,c,kind)
 assert.deepEqual(normalizeMath(JSON.parse(JSON.stringify(detailed))),detailed,kind)
}
for(const kind of ["cell-space","heart-space"]){
 const m=scienceTemplates.find(([k])=>k===kind)![2]
 for(const style of ["schematic","realistic","detailed"] as const){const model=normalizeMath({...m,bioStyle:style})!;assert.equal(model.bioStyle,style);assert(!/NaN|Infinity/.test(render(model,"spatial-"+kind+style)))}
}
console.log("[biology-atlas] 11 illustrated models, 2 spatial detail modes, preserved parameters and persisted styles OK")

for(const kind of ["photosynthesis","respiration"]){
 const m=scienceTemplates.find(([k])=>k===kind)![2]
 const key=kind==="photosynthesis"?"d":"c"
 const start=normalizeMath({...m,[key]:0})!,end=normalizeMath({...m,[key]:1})!
 const first=render(start,"met-"+kind),last=render(end,"met-"+kind)
 assert(first.includes('data-metabolism-process="'+kind+'"'),kind)
 assert(last.includes('data-metabolism-process="'+kind+'"'),kind)
 assert.notEqual(first,last,kind)
 assert(!/NaN|Infinity/.test(geometryMarkup(first+last)),kind)
 assert.equal(end.a,start.a);assert.equal(end.b,start.b)
 if(kind==="photosynthesis")assert.equal(end.c,start.c)
 assert(!render({...end,bioStyle:"schematic"},"met-old-"+kind).includes("data-metabolism-process"))
}
console.log("[metabolism-process] animated inputs and products, preserved reactant controls, legacy result view")

const spatialCell=scienceTemplates.find(([k])=>k==="cell-space")![2]
for(const a of [0,1]){
 for(const b of [-180,-90,0,90,180])for(const c of [-75,0,75])for(const d of [0,1]){
 const model=normalizeMath({...spatialCell,a,b,c,d})!
 const svg=render(model,"cell-architecture-"+[a,b,c,d].join("-"))
 assert(svg.includes("data-cell-architecture"))
 assert(svg.includes('data-organelle="mito"'))
 assert(svg.includes('data-organelle="er"'))
 assert.equal(svg.includes('data-organelle="chloroplast"'),a===1)
 assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
 }
 const base=scienceTemplates.find(([k])=>k==="cell")![2]
 for(let b=0;b<7;b++){
 const m=normalizeMath({...base,a,b,c:1})!
 assert.equal(m.c,1)
 assert(render(m,"cell-detail-"+a+"-"+b).includes('data-cell-detail="'+b+'"'))
 assert.equal(normalizeMath(JSON.parse(JSON.stringify(m)))?.b,b)
 }
 assert(organelles(a===1,0).length>30)
}
assert(Math.abs(projectedEllipsoid([1,1,1],90,45,86).rx-86)<1e-8)
assert(!render({...spatialCell,bioStyle:"schematic"},"cell-legacy").includes("data-cell-architecture"))
console.log("[cell-architecture] 60 spatial orientations/separation states and 14 structure closeups")

for(const kind of ["mitosis","meiosis"]){
 const base=scienceTemplates.find(([k])=>k===kind)![2],max=kind==="mitosis"?4:2
 for(let i=0;i<=max*20;i++){
 const a=Math.floor(i/20),b=i/20-a,m=normalizeMath({...base,a,b})!
 assert(Math.abs(divisionProgress(m)-i/20)<1e-7)
 const svg=render(m,"division-"+kind+"-"+i)
 assert(svg.includes('data-division-dynamics="'+kind+'"'))
 assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
 }
 assert.equal(divisionFrame(kind,max).split,1)
 assert(!render({...base,bioStyle:"schematic"},"division-legacy-"+kind).includes("data-division-dynamics"))
}
const dnaModel=scienceTemplates.find(([k])=>k==="dna")![2]
for(const a of [4,10,16])for(const b of [0,90,180,270,360])for(const c of [0,.5,1]){
 const svg=render(normalizeMath({...dnaModel,a,b,c})!,"dna-bonds-"+[a,b,c].join("-"))
 assert(svg.includes("#31936a")&&svg.includes("#d18a3a"))
 assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
}
console.log("[division-dynamics] 122 continuous division frames and 45 DNA orientations/openings")

for(let a=0;a<3;a++)for(let b=0;b<3;b++){
 const data=simulateInheritance(a,b,100,123)
 assert.deepEqual(data,simulateInheritance(a,b,100,123))
 const s=inheritanceSummary(a,b,data.observed)
 assert.equal(s.total,100)
 assert.equal(s.probabilities.reduce((x,y)=>x+y,0),1)
 assert(!s.incompatible)
 const m=normalizeMath({...scienceTemplates.find(([k])=>k==="punnett")![2],a,b,inheritanceLab:data})!
 assert.deepEqual(m.inheritanceLab,data)
 assert(render(m,"inheritance-"+a+"-"+b).includes("data-inheritance-lab"))
 assert(!/NaN|Infinity/.test(render(m,"inheritance-values-"+a+"-"+b)))
 assert.equal(inheritanceCSV(a,b,data).split("\n").length,4)
}
assert.equal(inheritanceSummary(1,1,[25,50,25]).chiSquare,0)
assert.equal(inheritanceSummary(0,0,[0,0,1]).incompatible,true)
assert.equal(inheritanceSummary(1,1,[1,1,1]).chiSquare,null)
assert.deepEqual(normalizeInheritanceLab({observed:[-1,2.8,Infinity],sampleSize:9999,seed:0}),{observed:[0,3,0],sampleSize:1000,seed:1})
console.log("[inheritance-lab] nine crosses, reproducible counts, chi-square applicability and persisted data")

const neuralBase=scienceTemplates.find(([k])=>k==="neuron")![2]
for(const c of [0,1,2])for(const b of [0,1])for(const d of [0,1])for(const a of [0,.1,.25,.5,.65,.8,1]){
 const m=normalizeMath({...neuralBase,a,b,c,d})!,svg=render(m,"neuron-"+[a,b,c,d].join("-"))
 assert(svg.includes('data-neural-signaling="'+c+'"'))
 assert.equal(svg.includes('data-synapse="chemical"'),d===1)
 assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
 assert.equal(normalizeMath(JSON.parse(JSON.stringify(m)))?.c,c)
}
assert.equal(neuralState(0).voltage,-70)
assert(Math.abs(neuralState(.12+.55*.43).voltage-30)<1e-6)
assert.equal(neuralState(1).binding,1)
assert.equal(neuralState(0).release,0)
assert.equal(neuralState(.10).axon,0)
assert.equal(neuralState(.63).axon,1)
assert.equal(neuralState(.63).release,0)
assert.equal(neuralState(.80).release,1)
assert.equal(neuralState(.80).binding,0)
assert.equal(neuralState(.67).t,1)
for(let i=0;i<=1000;i++){const s=neuralState(i/1000);for(const v of [s.t,s.axon,s.release,s.binding])assert(v>=0&&v<=1)}
assert(!render({...neuralBase,bioStyle:"schematic"},"legacy-neuron").includes("data-neural-signaling"))
console.log("[neural-signaling] 84 morphology/myelin/view/progress combinations and conceptual voltage curve")

for(const a of [40,75,160])for(const b of [40,70,100]){
 for(let i=0;i<=100;i++){
 const h=cardiacCycle(i/100,a,b)
 assert(!(h.avOpen&&h.semilunarOpen))
 assert(h.contraction>=0&&h.contraction<=1)
 assert.equal(h.output,a*b/1000)
 }
}
assert.equal(cardiacCycle(.48,75,70).avOpen,false)
assert.equal(cardiacCycle(.48,75,70).semilunarOpen,false)
assert.equal(cardiacCycle(.6,75,70).semilunarOpen,true)
assert.equal(cardiacCycle(.8,75,70).semilunarOpen,false)
assert.equal(cardiacCycle(1,75,70).contraction,0)
for(const a of [200,500,800])for(const b of [8,12,30]){
 for(let i=0;i<=100;i++){
 const r=respiratoryCycle(i/100,b,a)
 assert(r.volume>=0&&r.volume<=1)
 assert.equal(r.minute,a*b/1000)
 }
}
assert.equal(respiratoryCycle(0,12,500).volume,0)
assert.equal(respiratoryCycle(.5,12,500).volume,1)
assert.equal(respiratoryCycle(1,12,500).volume,0)
assert.equal(respiratoryCycle(.25,12,500).direction,1)
assert.equal(respiratoryCycle(.75,12,500).direction,-1)
for(const kind of ["heart","lung"]){
 const base=scienceTemplates.find(([k])=>k===kind)![2]
 for(const c of [0,.25,.45,.5,.55,.65,.8,.85,1]){
 const model=normalizeMath({...base,c})!,svg=render(model,"cardiorespiratory-"+kind+c)
 assert(svg.includes('data-cardiorespiratory="'+kind+'"'))
 assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
 if(kind==="heart")assert.equal((svg.match(/data-valve=/g)||[]).length,4)
 }
 assert(!render({...base,bioStyle:"schematic"},"cardio-legacy-"+kind).includes("data-cardiorespiratory"))
}
console.log("[cardiorespiratory] 1818 cycle evaluations, 18 scene states, four valves and preserved output calculations")

const anatomicalBase=scienceTemplates.find(([k])=>k==="skeleton")![2]
assert.equal(normalizeMath({...anatomicalBase,b:0})?.b,1)
assert.equal(anatomyMask(0),1)
assert.equal(toggleAnatomyLayer(1,1),1)
assert.equal(toggleAnatomyLayer(1,2),3)
assert.equal(toggleAnatomyLayer(31,16),15)
assert.equal(toggleAnatomyLayer(1,32),1)
for(let b=1;b<=31;b++){
 const model=normalizeMath({...anatomicalBase,b})!
 const svg=render(model,"anatomical-mask-"+b)
 assert(svg.includes('data-human-anatomy="'+b+'"'))
 for(const l of anatomyLayers)assert.equal(svg.includes('data-anatomy-layer="'+l.key+'"'),(b&l.bit)!==0)
 assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
 assert.equal(normalizeMath(JSON.parse(JSON.stringify(model)))?.b,b)
}
for(let a=0;a<5;a++)for(const c of [0,1])for(const d of [0,1]){
 const model=normalizeMath({...anatomicalBase,a,b:31,c,d})!,svg=render(model,"anatomical-region-"+a+c+d)
 assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
 assert.equal((svg.match(/data-anatomy-layer=/g)||[]).length,5)
 assert(anatomyFacts.every(f=>f[a].length===2))
}
assert(!render({...anatomicalBase,bioStyle:"schematic"},"legacy-skeleton").includes("data-human-anatomy"))
console.log("[human-anatomy] 31 independent layer combinations and 20 region/zoom/transparency render cases")

assert.equal(scienceTemplates.length,46)
assert.equal(mathTemplates.length,24)
let demoCases=0
for(const [, ,model] of [...scienceTemplates,...mathTemplates]){
 const target=demonstrationTarget(model);if(!target)continue
 const before=JSON.stringify(model)
 for(const progress of [0,.01,.25,.5,.75,.99,1]){
  const frame=demonstrationFrame(model,target,progress)
  assert.equal(frame.type,model.type)
  assert([frame.a,frame.b,frame.c,frame.d].every(Number.isFinite))
  const percent=demonstrationPercent(model,frame)
  assert(percent>=0&&percent<=100)
  demoCases++
 }
 assert.equal(JSON.stringify(model),before)
 assert(demonstrationDuration(model,.5)>demonstrationDuration(model,2))
}
const mit=scienceTemplates.find(([k])=>k==="mitosis")![2]
const mitMid=dragMathHandle(mit,"science-control",{x:90+95*1.37,y:311},560,350)
assert.equal(mitMid.a,1);assert.equal(mitMid.b,.37)
assert.equal(mathHandles(mitMid,560,350)[0].x,90+95*1.37)
assert.deepEqual(dragMathHandle(mitMid,"science-control",mathHandles(mitMid,560,350)[0],560,350),mitMid)
const mei=scienceTemplates.find(([k])=>k==="meiosis")![2]
const meiMid=dragMathHandle(mei,"science-track",{x:90+380*.625,y:311},560,350)
assert.equal(meiMid.a,1);assert.equal(meiMid.b,.25)
assert.deepEqual(dragMathHandle(meiMid,"science-track",mathHandles(meiMid,560,350)[0],560,350),meiMid)
const oldMit=dragMathHandle({...mit,bioStyle:"schematic"},"science-control",{x:90+95*1.37,y:311},560,350)
assert.equal(oldMit.a,1);assert.equal(oldMit.b,0)
const cross=normalizeMath({...scienceTemplates.find(([k])=>k==="punnett")![2],inheritanceLab:{observed:[25,50,25],sampleSize:100,seed:1}})!
assert.deepEqual(dragMathHandle(cross,"science-track",mathHandles(cross,560,350)[0],560,350),cross)
const changedCross=dragMathHandle(cross,"science-track",{x:350,y:53},560,350)
assert.equal(changedCross.a,0);assert.equal(changedCross.inheritanceLab,undefined)
const controls=renderToStaticMarkup(createElement(PlaybackControls,{playing:false,active:true,percent:50,speed:1,onPlay:()=>{throw Error("No action on render")},onPause:()=>{},onReset:()=>{},onSpeed:()=>{}}))
assert(controls.includes("Continuar")&&controls.includes("Reiniciar")&&controls.includes("<progress")&&controls.includes("Velocidad de animación"))
console.log("[whiteboard-final] "+demoCases+" demonstration frames; continuous direct controls and stale cross data reset")

assert.equal(biologyPlaybackDuration(99),60000)
assert.equal(biologyPlaybackDuration(60),60000)
assert.equal(biologyPlaybackDuration(-1),5000)
for(const [, ,m] of scienceTemplates.filter(([k])=>extendedBiologyKinds.has(k))){
 const target=demonstrationTarget(m)!
 for(const speed of [.5,1,2])for(const elapsed of [0,100,500,1000,1600,5000,15000,59900,60000]){
 const frame=biologyPlaybackFrame(m,target,elapsed,60000,speed)
 assert([frame.a,frame.b,frame.c,frame.d].every(Number.isFinite))
 }
 assert.deepEqual(biologyPlaybackFrame(m,target,60000,60000,1),demonstrationFrame(m,target,1))
}
const bioModels=scienceTemplates.filter(([, ,m])=>biologyPoints(m).length)
assert.equal(bioModels.length,15)
for(const [kind,,m] of bioModels){
 const points=biologyPoints(m)
 assert(points.length>=1)
 assert.equal(new Set(points.map(p=>p.id)).size,points.length)
 assert(points.every(p=>p.x>=0&&p.x<=560&&p.y>=0&&p.y<=350&&p.description.length>10&&p.detail.length>10))
 const svg=renderToStaticMarkup(createElement(BiologyHotspots,{model:m,width:560,height:350,onSelect:()=>{throw Error("No action during render")}}))
 assert(svg.includes('data-biology-hotspots="'+kind+'"'))
 assert.equal((svg.match(/data-bio-point=/g)||[]).length,points.length)
}
console.log("[biology-depth] bounded repeated playback and educational points for 15 biology models")

for(const [, ,m] of bioModels){
 if(skeletalImageMode(m))continue
 const points=biologyPoints(m),layout=layoutBiologyPoints(points)
 assert.equal(layout.length,points.length)
 assert.deepEqual(layout,layoutBiologyPoints(points))
 for(const [i,p] of layout.entries()){
  assert(p.x>=12&&p.x<=548&&p.y>=44&&p.y<=323)
  for(const q of layout.slice(0,i))assert(Math.hypot(p.x-q.x,p.y-q.y)>=17.9)
  if(p.anchorX!==undefined){assert.equal(p.anchorX,points[i].x);assert.equal(p.anchorY,points[i].y)}
 }
 const markup=renderToStaticMarkup(createElement(BiologyHotspots,{model:m,width:560,height:350,onSelect:()=>{}}))
 assert(markup.includes('data-bio-dot="true" r="2.5"'))
 assert(markup.includes('data-bio-hit="true" r="8.5"'))
}
console.log("[biology-markers] stable nonoverlapping microdots, explicit guide strip and invisible hit targets")

const animalTemplate=scienceTemplates.find(([k])=>k==="cell")![2]
for(const style of ["detailed","realistic"] as const)for(let b=0;b<animalParts.length;b++)for(const c of [0,1]){
 const m=normalizeMath({...animalTemplate,a:0,b,c,bioStyle:style})!
 assert(volumetricAnimal(m));assert.equal(m.b,b)
 assert.equal(normalizeMath(JSON.parse(JSON.stringify(m)))?.b,b)
 const svg=render(m,"animal-volume-"+style+b+c)
 assert(svg.includes('data-cell-image="animal"'))
 assert(svg.includes('data-cell-selected="'+animalPartAt(b).id+'"'))
 assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
 assert.equal(biologyPoints(m).length,12)
 if(c===1)assert(svg.includes('data-cell-detail="'+b+'"'))
 else {for(const part of animalParts)assert(svg.includes('data-cell-part="'+part.id+'"'));for(const handle of mathHandles(m,560,350))assert.deepEqual(dragMathHandle(m,handle.key,handle,560,350),m)}
}
assert.equal(normalizeMath({...animalTemplate,a:1,b:11})?.b,11)
assert.equal(normalizeMath({...animalTemplate,a:0,b:11,bioStyle:"schematic"})?.b,6)
assert.equal(mathParameters(normalizeMath({...animalTemplate,a:1})!).find(p=>p.key==="b")?.max,13)
assert.equal(mathParameters(normalizeMath({...animalTemplate,a:0})!).find(p=>p.key==="b")?.max,11)
console.log("[animal-cell] 48 volumetric scene configurations, twelve persisted organelles, legacy plant and schematic bounds")

for(const [asset,expected] of [[animalCellImage,"be0fa2a541c8d1383dfdd9f5ef105f722d79c0c9a39d9b42dbaedaad6006c551"],[plantCellImage,"6f33f5f2733d8d4a1e52bdc7d1424f26d2296f236c083b0d91d1c052ed1c912d"]]){
 const bytes=Buffer.from(asset.split(",")[1],"base64")
 assert.equal(bytes.toString("ascii",0,4),"RIFF")
 assert.equal(bytes.toString("ascii",8,12),"WEBP")
 assert.equal(hashCellAsset("sha256").update(bytes).digest("hex"),expected)
}
for(const a of [0,1])for(const style of ["realistic","detailed"] as const)for(let b=0;b<cellPartsFor({a}).length;b++)for(const c of [0,1]){
 const m=normalizeMath({...animalTemplate,a,b,c,bioStyle:style})!,p=cellImagePartAt(m),svg=render(m,"image-cell-"+a+b+c+style)
 assert(imageCell(m));assert.equal(m.b,b);assert.deepEqual(normalizeMath(JSON.parse(JSON.stringify(m))),m)
 assert(svg.includes('data-cell-image="'+(a===1?"plant":"animal")+'"'))
 assert(svg.includes('data-cell-selected="'+p.id+'"'))
 assert(svg.includes('data-cell-raster="true"'))
 assert(svg.includes(a===1?plantCellImage:animalCellImage))
 assert(!svg.includes("data-spatial-rotation"))
 const points=biologyPoints(m);assert.equal(points.length,a===1?14:12)
 assert.equal(new Set(points.map(p=>p.id)).size,points.length)
 const bounds=cellDetailView(p).split(" ").map(Number)
 assert(bounds[0]>=0&&bounds[1]>=0&&bounds[0]+bounds[2]<=1000&&bounds[1]+bounds[3]<=1000)
 if(c===0){for(const part of cellPartsFor(m))assert(svg.includes('data-cell-part="'+part.id+'"'));for(const h of mathHandles(m,560,350))assert.deepEqual(dragMathHandle(m,h.key,h,560,350),m)}
 else assert(svg.includes('data-cell-detail="'+b+'"'))
}
assert.equal(normalizeMath({...animalTemplate,a:0,b:13})?.b,11)
assert.equal(normalizeMath({...animalTemplate,a:1,b:13,bioStyle:"schematic"})?.b,6)
console.log("[cell-images] 104 image-backed views; original WebP SHA256; 12 animal and 14 plant structures; no rotation")

assert.equal(toolCategories.length,6)
assert.equal(new Set(toolCategories.map(t=>t.key)).size,6)
assert.equal(guideSlides.length,6)
assert(searchGuideTools("ecuacion").some(t=>t.key==="formula"))
assert(searchGuideTools("gráficos").some(t=>t.key==="insert"))
assert.equal(searchGuideTools("imposiblexyz").length,0)
const fakeSeen=new Map<string,string>()
const storage={getItem:(k:string)=>fakeSeen.get(k)||null,setItem:(k:string,v:string)=>{fakeSeen.set(k,v)}}
assert(!guideWasSeen(storage,"teacher-a"))
assert(rememberGuide(storage,"teacher-a"))
assert(guideWasSeen(storage,"teacher-a"))
assert(!guideWasSeen(storage,"teacher-b"))
assert(!rememberGuide(storage,""))
for(const slide of guideSlides){
 assert(toolCategories.some(t=>t.key===slide.section))
 for(const example of slide.previews){const template=[...mathTemplates,...scienceTemplates].find(([k])=>k===example.kind);assert(template,example.kind);assert(normalizeMath({...template[2],...example.patch}))}
}
console.log("[whiteboard-guide] six searchable categories, six slides, real templates and independent per-user browser persistence")

assert.equal(skeletalParts.length,24)
assert.equal(new Set(skeletalParts.map(p=>p.id)).size,24)
for(const part of skeletalParts){
 const m=normalizeMath({...anatomicalBase,b:1,a:part.region,c:1,skeletalPart:part.id})!
 assert.equal(m.skeletalPart,part.id)
 assert(skeletalPoints(m).some(p=>p.id===part.id))
 assert(skeletalView(m).every(Number.isFinite))
 const markup=render(m,"skeletal-"+part.id)
 assert(markup.includes('data-skeletal-card="'+part.id+'"'))
 assert(!/NaN|Infinity/.test(geometryMarkup(markup)))
}
assert.equal(normalizeMath({...anatomicalBase,skeletalPart:"invalid"})?.skeletalPart,undefined)
console.log("[skeletal-image] 24 individual bone groups, image crops and persisted selection")

assert.equal(hashCellAsset("sha256").update(Buffer.from(skeletonImage.split(",")[1],"base64")).digest("hex"),"e519d58844ba19e9ea63f1d240c96b4dd3558b21c95c6f71eb50a27d02b90f59")
const skeletalFull=normalizeMath({...anatomicalBase,b:1,c:0})!
const fullBonePoints=skeletalPoints(skeletalFull)
assert.equal(fullBonePoints.length,24)
for(const p of fullBonePoints)for(const q of fullBonePoints)if(p.id!==q.id)assert(skeletalHitRadius(p,fullBonePoints)+skeletalHitRadius(q,fullBonePoints)<=Math.hypot(p.x-q.x,p.y-q.y)+1e-8)
for(let a=0;a<5;a++){const m=normalizeMath({...skeletalFull,a,c:1})!;assert(skeletalPoints(m).length>0);assert(render(m,"regional-bone-"+a).includes('data-skeletal-image="true"'))}
assert(!render(skeletalFull,"no-selection").includes("data-skeletal-card="))
console.log("[skeletal-image] SHA256, 24 precise non-overlapping hit areas, 5 regional views")

const expectedAnatomyHashes:Record<number,string>={2:"0790557278a147640888a1ad619f5bbbf9b26737f490c5ef5e557ba1074bbea3",4:"2eb641f28e5e5edd7204009a680954ddb043b132e7becbdb821e08c4f9526c8a",8:"264cda2cef8f0a660291854f6720440155cddc7b423e701d918a93fe48034d6d",16:"ff8af8e66d9a1655ad6efcdf30333cd23684e8671dc4035c894227b0caec8711",32:"dece42d1a5c7033d2d10fc2c34b20c4afd60818b8743aa348f2fee85f6abbe76"}
let newAnatomyCases=0
for(const system of renderedSystems){
 assert.equal(hashCellAsset("sha256").update(Buffer.from(anatomyRenderAssets[system.bit].split(",")[1],"base64")).digest("hex"),expectedAnatomyHashes[system.bit])
 const model=normalizeMath({...anatomicalBase,b:system.bit,c:0})!
 assert.equal(model.b,system.bit);assert(skeletalImageMode(model))
 assert.equal(skeletalPoints(model).length,system.parts.length)
 assert.equal(new Set(system.parts.map(p=>p.id)).size,system.parts.length)
 assert(render(model,"system-"+system.key).includes('data-anatomy-image="'+system.key+'"'))
 for(const part of anatomyImageParts(system.bit)){
  assert(part.u>=0&&part.u<=anatomyImageWidth(system.bit)&&part.v>=0&&part.v<=1000)
  const selected=normalizeMath({...model,a:part.region,c:1,skeletalPart:part.id})!
  assert.equal(selected.skeletalPart,part.id)
  assert(skeletalPoints(selected).some(p=>p.id===part.id))
  const svg=render(selected,"atlas-"+part.id)
  assert(svg.includes('data-skeletal-card="'+part.id+'"'))
  assert.equal((svg.match(/data-skeletal-card=/g)||[]).length,1)
  assert(!/NaN|Infinity/.test(geometryMarkup(svg)))
  newAnatomyCases++
 }
 assert.equal(normalizeMath({...model,skeletalPart:"skull"})?.skeletalPart,undefined)
}
assert.equal(normalizeMath({...anatomicalBase,b:32,bioStyle:"schematic"})?.b,1)
console.log("[anatomy-images] five original WebP assets verified; "+newAnatomyCases+" individual structure zoom and card cases")

import {divisionPhases,divisionPoints,divisionCamera} from "../components/whiteboard/division-timeline"
for(const kind of ["mitosis","meiosis"]){
 const base=scienceTemplates.find(([k])=>k===kind)![2]
 for(const phase of divisionPhases(kind)){
  const a=Math.floor(phase.sample),b=phase.sample-a
  const model=normalizeMath({...base,a,b})!
  const svg=render(model,"phase-"+kind+"-"+a+"-"+b)
  assert(svg.includes('data-division-phase="'+phase.name+'"'),phase.name)
  assert.equal(divisionPhases(kind).length,kind==="mitosis"?7:10)
  assert(divisionPoints(model).length>0)
  assert(divisionCamera({...model,c:1}).every(Number.isFinite))
 }
}
console.log("[division-visual] 17 named phase states, dynamic anchors, bounded zoom and preserved progress")

for(const [image,sha] of [[chloroplastImage,"791ff0e79701f818c76b8d11602fefdbc89bbb8f47979b31d52abced475d14d4"],[mitochondrionImage,"3221815747d3f8c6489554af17fb29afe0f793dbcd33570e6ca34c16a6fcd516"]] as const){
 assert.equal(hashCellAsset("sha256").update(Buffer.from(image.split(",")[1],"base64")).digest("hex"),sha)
}
for(let a=0;a<=10;a++)for(let b=0;b<=10;b++)for(const t of [0,.25,.5,.75,1]){
 const volumes=osmoticFrame(a,b,t)
 assert(Math.abs(volumes.inside+volumes.outside-2)<1e-10)
 assert.equal(Math.sign(a/volumes.inside-b/volumes.outside),Math.sign(a-b))
 if(t>0)assert.equal(Math.sign(volumes.inside-1),Math.sign(a-b))
}
for(let yaw=-180;yaw<=180;yaw+=15)for(let pitch=-75;pitch<=75;pitch+=15){
 const wall=wallContour(yaw,pitch)
 const scale=Math.min(86,...wall.map(([,y])=>125/Math.max(.01,Math.abs(y))))
 assert(wall.every(([x,y])=>Math.abs(x*scale)<163&&Math.abs(y*scale)<126))
}
const biologyTemplate=(kind:string)=>scienceTemplates.find(([k])=>k===kind)![2]
for(const key of ["a","b","c"]){
 const m={...biologyTemplate("photosynthesis"),[key]:0}
 assert.equal(photosynthesisState(m.a,m.b,m.c,1).rate,0)
 assert(render(m,"dark").includes('data-active="false"'))
}
for(const key of ["a","b"])assert(render({...biologyTemplate("respiration"),[key]:0},"no-reactant").includes('data-active="false"'))
for(const a of [0,1]){
 const model={...spatialCell,a,b:175,c:0}
 const rotated=orbitCell(model,20,-200,560,350)
 assert.equal(rotated.b,-165);assert.equal(rotated.c,75)
 assert.deepEqual(rotated,orbitCell(model,40,-400,1120,700))
 assert.deepEqual(normalizeMath(rotated),rotated)
 const html=render(model,"drag")
 assert(html.includes("data-cell-orbit")&&!html.includes("Girar modelo"))
 for(const point of biologyPoints(model))assert(html.includes(point.title))
 for(const c of [0,1])assert(render({...animalTemplate,a,c},"zoom").includes("data-cell-zoom"))
}
console.log("[cell-lab] embedded organelles, 605 osmotic states, limiting inputs, scaled orbit, sidebar and zoom")

import {leafImage} from "../components/whiteboard/leaf-asset"
import {dnaPoint} from "../components/whiteboard/DnaScene"
import {cleavageContour} from "../components/whiteboard/CellDivisionScene"
assert.equal(hashCellAsset("sha256").update(Buffer.from(leafImage.split(",")[1],"base64")).digest("hex"),"8a3d550ad409c84e9c78f23465b703b8173b897dfd485ac1ad9d6719a4e773fa")
const leafMarkup=render(biologyTemplate("photosynthesis"),"leaf")
assert(leafMarkup.includes(leafImage)&&leafMarkup.includes(chloroplastImage))
for(const kind of ["mitosis","meiosis","dna","punnett"]){
 const base=biologyTemplate(kind),target=demonstrationTarget(base)!
 const values=new Set<number>()
 for(let i=0;i<=200;i++){
  const frame=demonstrationFrame(base,target,i/200)
  values.add(kind==="mitosis"||kind==="meiosis"?divisionProgress(frame):frame[target.key])
  if(kind==="punnett")assert.deepEqual([frame.a,frame.b],[base.a,base.b])
 }
 assert.equal(values.size,201)
}
for(let i=0;i<=100;i++){
 const path=cleavageContour(132,95,i/100,18)
 const coords=path.match(/-?\d+(?:\.\d+)?/g)!.map(Number)
 assert.equal(coords.length,50)
 for(let k=0;k<24;k++)assert(Math.abs(coords[k]+coords[k+24])<.001)
}
for(const open of [0,.25,.5,.75,1])for(let angle=0;angle<=360;angle+=5)for(let i=0;i<16;i++){
 const a=dnaPoint(i,0,16,angle,open),b=dnaPoint(i,1,16,angle,open)
 assert(Math.abs(a.x+b.x-370)<1e-8&&a.y===b.y&&a.z===-b.z)
 if(angle===360)assert(Math.abs(a.x-dnaPoint(i,0,16,0,open).x)<1e-8)
}
for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let i=0;i<4;i++){
 const base={...cross,a,b},frame=demonstrationFrame(base,demonstrationTarget(base)!,(i+.5)/4)
 assert(render(frame,"pair").includes('data-gamete-pair="'+i+'"'))
 assert.deepEqual(frame.inheritanceLab,base.inheritanceLab)
}
console.log("[biology-motion] leaf + chloroplast, mirrored cleavage, periodic DNA, 36 gamete paths, continuous playback")

import {plantImage} from "../components/whiteboard/plant-asset"
import {pathPoint} from "../components/whiteboard/PhotosynthesisScene"
assert.equal(hashCellAsset("sha256").update(Buffer.from(plantImage.split(",")[1],"base64")).digest("hex"),"ac373f6191b5ac24d0ab51766ddac58edf095d08b3d3b6e60283f0a98ad8c999")
assert(leafMarkup.includes(plantImage))
assert.deepEqual(pathPoint([[0,0],[3,0],[3,7]],.5),[3,2])
const plantBase=biologyTemplate("photosynthesis")
for(const a of [0,70])for(const b of [0,60])for(const c of [0,80]){
 for(let i=0;i<5;i++){
  const m={...plantBase,a,b,c,d:(i+.5)/5}
  const html=render(m,"photo-flow")
  assert(html.includes('data-photo-stage="'+i+'"'))
  for(const [kind,active] of Object.entries({light:a,water:c,oxygen:a*c,carbon:a*b*c,energy:a*b*c,sugar:a*b*c})){
   assert.equal(html.includes('data-particle="'+kind+'"'),active>0,kind)
  }
 }
}
const molecularMotion=(d:number)=>[...render({...plantBase,d},"plant").matchAll(/data-particle="(\w+)" transform="([^"]+)"/g)].map(m=>m[1]+m[2])
const positions=molecularMotion(.2)
assert(positions.length>10)
assert(molecularMotion(.21).every((value,i)=>value!==positions[i]))
console.log("[photosynthesis] three scales, six moving particle types, 40 phase and resource combinations")

import {calvinFrame} from "../components/whiteboard/CalvinScene"
assert(leafMarkup.includes('data-calvin-action="open"'))
for(let i=0;i<=300;i++){
 const f=calvinFrame(i/300)
 assert.equal(f.stage,Math.min(2,Math.floor(i/100)))
 assert(f.phase>=0&&f.phase<=1)
}
for(const key of ["a","b","c","none"])for(const stage of [0,1,2]){
 const d=(stage+.5)/3
 const m={...plantBase,...(key==="none"?{}:{[key]:0}),calvinDetail:true,d}
 const html=render(m,"calvin")
 assert(html.includes('data-calvin-stage="'+stage+'"'))
 assert.equal(html.includes('data-carbon-motion="true"'),key==="none")
 assert(html.includes("9 ATP")&&html.includes("6 NADPH")&&html.includes("1 G3P neto"))
 assert(!/NaN|Infinity/.test(html))
 assert.equal(normalizeMath(m)?.calvinDetail,undefined)
}
console.log("[calvin] 301 timeline positions, 12 phase/resource states, balance and transient zoom")

import {mitoticPosition} from "../components/whiteboard/division-timeline"
for(let step=0;step<=400;step++){
 const progress=step/100, frame=divisionFrame("mitosis",progress)
 const left=mitoticPosition(frame,1,-1)
 for(const c of [0,1]){
  const model={...mit,a:Math.floor(progress),b:progress%1,c}
  const anchors=divisionPoints(model)
  const marker=anchors.find(q=>q.id==="division-chromosomes")!
  const [x,y,w,h]=divisionCamera(model), scale=Math.min(336/w,239/h)
  assert(Math.abs(marker.x-(180+(168+left.x-x-w/2)*scale))<1e-6)
  assert(Math.abs(marker.y-(162.5+(119+left.y-y-h/2)*scale))<1e-6)
  for(const a of anchors)for(const b of anchors)if(a!==b)assert(Math.hypot(a.x-b.x,a.y-b.y)>=19)
 }
 if(progress>=2.25)for(let i=0;i<4;i++){
  const l=mitoticPosition(frame,i,-1),r=mitoticPosition(frame,i,1)
  assert(l.x===-r.x&&l.y===r.y)
 }
}
console.log("[mitosis] 802 views with aligned markers and mirrored segregation")

import {findConcepts,glossary} from "../components/whiteboard/notebook-glossary"
for(const [kind] of [...scienceTemplates,...mathTemplates]){
 assert(findConcepts(kind,"")[0].models.includes(kind),kind)
}
assert.equal(new Set(glossary.map(t=>t.title)).size,glossary.length)
for(const [query,title] of [["huso","Huso mitótico"],["CINETOCOROS","Cinetocoro"],["microtubulos","Microtúbulo"],[" CO2 ","Dióxido de carbono"],["osmosis","Ósmosis"]]){
 assert.equal(findConcepts("mitosis",query)[0].title,title)
}
assert.equal(findConcepts("","zzzzz").length,0)
console.log("[dictionary] contextual results, accents, plurals, chemical notation and empty results")

import {strandPoint} from "../components/whiteboard/nucleic-acids"
for(const d of [0,1,2])for(const a of [4,10,16])for(const c of [0,.5,1]){
 const model=normalizeMath({...dnaModel,a,c,d})!
 assert.equal(model.d,d)
 const svg=render(model,"nucleic-"+d+"-"+a+"-"+c)
 assert.equal((svg.match(/data-nucleotide=/g)||[]).length,d===0?2*a:a)
 assert.equal(svg.includes("Uracilo"),d===2)
 assert.equal(svg.includes('data-nucleotide="Timina"'),d!==2)
 for(let b=0;b<=360;b+=5){
  const frame={...model,b}
  const dots=biologyPoints(frame)
  assert.equal(dots.length,d===0?12:10)
  const anchor=strandPoint(frame,(a-1)*.24,0)
  assert.equal(dots[0].x,anchor.x)
  for(const dot of dots)for(const other of dots)if(dot!==other)assert(Math.hypot(dot.x-other.x,dot.y-other.y)>=19)
 }
}
console.log("[nucleic-acids] 27 strand configurations, 1971 marker positions")

for(const d of [0,1,2]){
 const frame={...dnaModel,d,acidCompare:true}
 const comparison=render(frame,"compare-"+d)
 assert(comparison.includes('data-acid-table="true"'))
 for(const label of ["Desoxirribosa","Ribosa","Timina","Uracilo","Forma habitual","Función en la célula"])assert(comparison.includes(label),label)
 assert.deepEqual(biologyPoints(frame).map(p=>p.id),d?["backbone"]:["backbone","helix"])
 assert(!normalizeMath(frame)?.acidCompare)
 const focused=render({...frame,acidCompare:false,acidFocus:"base-2"},"focus-"+d)
 assert(focused.includes("#ffbe38"))
 assert(!focused.includes("data-acid-table"))
}
console.log("[dna-compare] three reversible comparisons and highlighted bases")

import {meioticPosition} from "../components/whiteboard/division-timeline"
for(let tick=0;tick<=1000;tick++){
 const p=tick/500, frame=divisionFrame("meiosis",p)
 for(const c of [0,1]){
  const points=divisionPoints({...mei,a:Math.floor(p),b:p%1,c})
  assert(points.some(q=>q.id==="division-chromosomes"))
  for(const a of points)for(const b of points)if(a!==b)assert(Math.hypot(a.x-b.x,a.y-b.y)>=19)
  if(frame.split===0||frame.split===1)assert(!points.some(q=>q.id==="division-cytokinesis"))
 }
 if(frame.second)for(const i of [0,1]){
  const low=meioticPosition(frame,i,-1),high=meioticPosition(frame,i,1)
  assert(Math.abs(high.x-low.x-112*frame.separation)<1e-6&&low.y===high.y)
 }
}
for(const p of [.5,.99,1,1.34,1.58,2]){
 const svg=render({...mei,a:Math.floor(p),b:p%1},"meiosis-trace")
 assert.equal((svg.match(/data-exchanged="true"/g)||[]).length,2)
}
assert.equal(demonstrationDuration(mei,1),56000)
console.log("[meiosis] 2002 marker views, both exchanged tips retained through both divisions")

{
 const m=scienceTemplates.find(([kind])=>kind==="digestion")![2]
 const target=demonstrationTarget(m)!
 let prev=-1
 for(let i=0;i<=600;i++){
  const frame=biologyPlaybackFrame(m,target,100*i,60000,1)
  assert(frame.a+frame.b>prev)
  prev=frame.a+frame.b
 }
 assert.equal(prev,4)
 for(const p of biologyPoints(m)){
  const zoom={...m,digestiveFocus:p.id}
  const marker=biologyPoints(zoom).find(q=>q.id===p.id)!
  assert.deepEqual(marker,p)
  assert.deepEqual(biologyPoints(zoom),biologyPoints(m))
  const detail=render(zoom,"digest-"+p.id)
  assert(detail.includes('data-organ="'+p.id+'"')&&detail.includes('data-digest-flow="meal"'))
  assert(detail.includes('data-digest-section="'+p.id+'"'))
  assert(render(zoom,"digest-"+p.id).includes('data-digest-zoom="back"'))
 }
}

{
 const base=scienceTemplates.find(([kind])=>kind==="heart")![2]
 const frameAt=(ms:number)=>biologyPlaybackFrame(base,demonstrationTarget(base)!,ms,15000,1)
 assert.equal(frameAt(0).heartReveal,0)
 assert.equal(frameAt(4200).heartReveal,1)
 const mid=frameAt(2500).heartReveal!
 assert(mid>0&&mid<1)
 const ids=new Set([0,4200].flatMap(time=>biologyPoints(frameAt(time)).map(p=>p.id)))
 assert.equal(ids.size,14)
 for(const id of ids){
  const model={...base,heartFocus:id}
  assert(biologyPoints(model).some(p=>p.id===id))
  assert(render(model,"focus-"+id).includes('data-heart-zoom="'+id+'"'))
 }
 const states=["normal","plaque","weak","arrest"] as const
 for(const heartCase of states){
  const html=render({...base,c:.72,heartCase},"heart-"+heartCase)
  assert.equal(html.includes('data-blood='),heartCase!=="arrest")
  assert.equal(html.includes('data-blood="coronary"'),heartCase==="plaque")
  if(heartCase==="arrest")assert(html.includes('data-heart-beat="0.000"')&&!html.includes('data-open="true"'))
 }
}
console.log("[heart] vertical reveal, 14 landmarks and four circulatory states")

{
 const lungs=scienceTemplates.find(([k])=>k==="lung")![2]
 const target=demonstrationTarget(lungs)!
 for(const c of [.25,.75]){
  const html=render({...lungs,c,lungView:"tree"},"bronchi-"+c)
  assert(html.includes('data-air-direction="'+(c<.5?"in":"out")+'"'))
  assert(html.includes('data-gas="oxygen-to-blood"')&&html.includes('data-gas="carbon-to-air"'))
  assert(render({...lungs,c,lungView:"sacs"},"alveoli").includes('data-alveolar-exchange="true"'))
 }
 assert.equal(biologyPlaybackFrame(lungs,target,0,15000,1).lungReveal,0)
 assert.equal(biologyPlaybackFrame(lungs,target,3500,15000,1).lungReveal,1)
 assert.equal(biologyPoints(lungs).length,9)
 assert.equal(biologyPoints({...lungs,lungView:"sacs"}).length,4)
 const heart=scienceTemplates.find(([k])=>k==="heart-space")![2]
 for(const a of [0,1])for(const b of [-180,-90,0,25,90,180])for(const c of [-75,0,75]){
  const model={...heart,a,b,c,d:.7}
  const points=biologyPoints(model)
  assert.equal(points.length,8)
  assert(points.every(p=>p.x>0&&p.x<395&&p.y>30&&p.y<295))
  const html=render(model,"heart-rotation")
  assert.equal((html.match(/data-spatial-chamber=/g)||[]).length,4)
  assert(!/NaN|Infinity/.test(geometryMarkup(html)))
 }
}
console.log("[pulmonary-spatial] bidirectional ventilation, gas exchange and 36 spatial views")

import {chemAction,orbitChem,mixture as benchMixture,presets} from "../components/whiteboard/chemistry"
for(let i=0;i<moleculeNames.length;i++){
 const {atoms,bonds}=moleculeModel(i)
 atoms.forEach(({e},k)=>assert.equal(bonds.reduce((v,[a,b,n])=>v+(a===k||b===k?n:0),0),({C:4,N:3,O:2,H:1,Cl:1} as Record<string,number>)[e],moleculeNames[i]))
 assert(!/NaN|Infinity/.test(render({...sample,a:i},"mol"+i)))
}
assert.deepEqual([3,4,5].map(k=>crystalSites(k,0).length),[9,14,18])
assert.deepEqual(orbitChem(sample,360,360,560,350),sample)
assert(benchMixture(presets[0]).gas===1&&benchMixture([0,2,9]).sand===false)
assert(!benchMixture([2,4,5]).supported)
const benchModel=scienceTemplates.find(([k])=>k==="lab-bench")![2]
assert.deepEqual(normalizeMath({...benchModel,bench:[0,-1,2,"3",9]})?.bench,[0,2,9])
assert.deepEqual(chemAction(chemAction(benchModel,"r1"),"filter").bench,[0,2,9])
assert.equal(chemAction({...benchModel,c:400},"pour").bench,undefined)

const titrationModel=scienceTemplates.find(([k])=>k==="neutralization")![2]
for(const base of [.03,.07,.09,.01]){
 const m={...titrationModel,a:.1,b:25,c:base}
 const volume=neutralization(m.a,m.b,m.c,0).equivalence
 const saved=normalizeMath(chemAction(m,"d"+volume))!
 const restored=normalizeMath(JSON.parse(JSON.stringify(saved)))!
 assert.equal(restored.d,Math.min(volume,100))
 const {ph}=neutralization(m.a,m.b,m.c,restored.d)
 if(volume<=100)assert.equal(ph,7)
 else assert(ph<7)
}
assert.equal(normalizeMath({...titrationModel,c:.03,d:83.333})!.d,83.33)

import { missions as chemistryMissions, journal as chemistryJournal, readEvents as parseLabEvents, FIRE_DRILL_ID, order as chemistryOrder } from "../components/whiteboard/lab-missions"
for(const [id,mission] of chemistryMissions.entries()){
 const events=["spill",mission.steps[0][0],"restart",...mission.steps.flatMap(step=>step[0]==="Simulacro"?[step[0],"alerta"]:[step[0]]),String(mission.answer)].map((key,at)=>({key,id,v:2,at:at+1}))
 const saved=parseLabEvents(JSON.parse(JSON.stringify(events)))
 const {records,rows}=chemistryJournal(saved)
 assert.equal(records[id].tries,2)
 assert.equal(records[id].done,true)
 assert(rows.some(row=>row.alert))
 assert(rows.some(row=>row.detail.includes(mission.result)))
 assert.equal(chemistryJournal(saved.slice(0,2)).records[id].step,0)
}
assert.deepEqual(parseLabEvents([null,{id:500,key:"glass",at:1}]),[])
assert.equal(chemistryMissions.length,8)
assert.equal(chemistryOrder.at(-1),FIRE_DRILL_ID)
assert.equal(chemistryMissions[5].name,"Calor de disolución")
assert.equal(chemistryMissions[6].name,"Seguridad y limpieza")
const fireReplay=(keys:string[])=>chemistryJournal(parseLabEvents(keys.map((key,i)=>({key,id:FIRE_DRILL_ID,v:2,at:i+1}))))
const firePreparation=["Delantal","Gafas","Guantes","Simulacro"]
assert.equal(fireReplay(firePreparation).records[FIRE_DRILL_ID].issue,"fire")
assert.equal(fireReplay([...firePreparation,"restart","1"]).records[FIRE_DRILL_ID].issue,"fire")
assert.equal(fireReplay([...firePreparation,"alerta"]).records[FIRE_DRILL_ID].issue,undefined)
assert.equal(fireReplay([...firePreparation,"alerta","1"]).records[FIRE_DRILL_ID].done,true)
assert(fireReplay([...firePreparation,"alerta"]).rows.some(row=>row.alert))
assert.equal(fireReplay([...firePreparation,"alerta","restart"]).records[FIRE_DRILL_ID].tries,2)
console.log("[chemistry-fire-drill] restored visual emergency, mandatory alert, assessment, stable mission indices and replay")

const emergency=["Gafas","Frasco X","restart","alerta","nota","restart"].map((key,i)=>({id:5,key,at:i+1,text:"Prueba de registro"}))
const incidentLog=parseLabEvents(emergency)
assert.equal(chemistryJournal(incidentLog.slice(0,3)).rows[0].alert,true)
assert.equal(chemistryJournal(incidentLog.slice(0,4)).rows[0].detail.includes("alerta"),true)
assert.equal(chemistryJournal(incidentLog).rows[0].attempt,2)
assert(chemistryJournal(incidentLog).rows.some(row=>row.detail.includes("Prueba de registro")))
assert.equal(parseLabEvents([{id:5,key:"nota",text:"",at:1}]).length,0)
const replayBench=(keys:string[])=>chemistryJournal(parseLabEvents(keys.map((key,i)=>({key,id:0,v:2,at:i+1,text:"Anotación propia"}))))
const equipped=["Delantal","Gafas","Guantes"]
assert.equal(replayBench([...equipped,"Sal"]).records[0].issue,"contamination")
assert.equal(replayBench([...equipped,"Guardar"]).records[0].step,3)
const accident=replayBench([...equipped,"nota","glass","restart"])
assert(accident.rows.some(r=>r.manual && r.detail.includes("Anotación propia")))
assert(accident.rows.some(r=>r.alert))
assert.equal(accident.records[0].tries,2)

import {initialBench,perform,volume} from "../components/whiteboard/bench"
{
 const acid=perform(initialBench(),{kind:"add",cup:0,index:1})
 const gas=perform(acid.state,{kind:"add",cup:0,index:2})
 assert(gas.bubbles)
 const split=perform(gas.state,{kind:"pour",cup:0})
 assert(!split.bubbles)
 assert.equal(volume(split.state.cups[1]),25)
 assert.equal(volume(split.state.cups[0]),25)
 assert.equal(volume(gas.state.cups[0]),50)
 assert.deepEqual(split.state.cups[0].ml,split.state.cups[1].ml)
 const wash=perform(split.state,{kind:"station",cup:0,index:3})
 assert(wash.state.cups[0].dirty)
 const dropped=perform(wash.state,{kind:"drop",cup:0})
 assert(dropped.state.incident)
 assert.equal(volume(perform(dropped.state,{kind:"add",cup:0}).state.cups[0]),25)
 const log=chemistryJournal(parseLabEvents(["apunte","mesa","incidente"].map((key,i)=>({id:6,key,v:2,at:i+1,text:"mesa libre"}))))
 assert.equal(log.records[6].step,0)
 assert(log.rows[0].alert&&log.rows[2].manual)
}

import {appendSimulationChanges,backgroundInk,simulationRecordText} from "../components/whiteboard/journal-session"
import {groupJournal} from "../components/whiteboard/LabJournal"
import type {LabEvent} from "../components/whiteboard/lab-missions"
const journalBase=Date.parse("2026-12-12T15:00:00Z")
const simEvents:LabEvent[]=[
 {v:2,id:6,key:"sim-start",simulation:"heart",run:"run-a",at:journalBase,text:"Frecuencia: 72"},
 {v:2,id:6,key:"sim-change",simulation:"heart",run:"run-a",at:journalBase+100,text:"Frecuencia: 90"},
 {v:2,id:6,key:"sim-change",simulation:"heart",run:"run-a",at:journalBase+200,text:"Frecuencia: 95"},
 {v:2,id:6,key:"sim-start",simulation:"heart",run:"run-b",at:journalBase+300,text:"Frecuencia: 72"},
 {v:2,id:0,key:"Gafas",at:journalBase+400},
 {v:2,id:6,key:"sim-start",simulation:"heart",run:"run-a",at:journalBase+86400000,text:"Frecuencia: 72"}
]
assert.deepEqual(parseLabEvents(simEvents),simEvents)
assert.equal(groupJournal(simEvents).length,4)
assert.equal(groupJournal(simEvents).find(g=>g.key.includes("run-a")&&g.date==="2026-12-12")?.rows.length,3)
assert.equal(appendSimulationChanges(simEvents.slice(0,2),[simEvents[2]]).length,2)
assert.equal(appendSimulationChanges(simEvents.slice(0,2),[simEvents[2]])[1].text,"Frecuencia: 95")
assert.deepEqual(parseLabEvents([{...simEvents[0],run:"<bad>"}]),[])
assert.equal(backgroundInk("black"),"#ffffff")
assert.equal(backgroundInk("blue"),"#ffffff")
assert.equal(backgroundInk("grid"),"#0f172a")
const journalModel=scienceTemplates.find(([kind])=>kind==="heart")![2]
assert(simulationRecordText(journalModel).length>0)
assert(!toolCategories.some(t=>["practice","style","properties"].includes(t.key)))
for(const term of ["Variable independiente","Cartografía","Algoritmo","Estequiometría","Metacognición"])assert(findConcepts("",term).some(t=>t.title===term),term)
console.log("[organized-lab-journal] event validation, date/run grouping, coalescing, contrast, glossary and menu checks")

const guidedRecording:LabEvent[]=[
 {v:2,id:0,key:"Gafas",at:journalBase,run:"guided-1",prior:{step:1,tries:2}},
 {v:2,id:6,key:"mesa",text:"Primera experiencia",at:journalBase+1,run:"free-1"},
 {v:2,id:6,key:"mesa",text:"Segunda experiencia",at:journalBase+2,run:"free-2"}
]
assert.deepEqual(parseLabEvents(guidedRecording),guidedRecording)
assert.equal(groupJournal(guidedRecording).length,3)
assert.equal(chemistryJournal(parseLabEvents(guidedRecording)).rows.find(r=>r.id===0)?.attempt,2)
assert.equal(parseLabEvents([{...guidedRecording[0],prior:{step:1000000,tries:-1}}])[0].prior,undefined)

import {eraseInk} from "../components/whiteboard/ink-eraser"
let eraserSeq=0
const eraserId=()=>"fragment-"+(++eraserSeq)
const inkLine={id:"ink-original",points:[{x:0,y:0},{x:200,y:0}],width:4,color:"#2563eb",opacity:.28}
const cutInk=eraseInk([inkLine],{x:100,y:0},{x:100,y:0},12,eraserId)
assert.equal(cutInk.length,2)
assert(Math.abs(cutInk[0].points.at(-1)!.x-86)<1e-8)
assert(Math.abs(cutInk[1].points[0].x-114)<1e-8)
assert.equal(cutInk[0].id,inkLine.id)
assert.notEqual(cutInk[1].id,inkLine.id)
assert(cutInk.every(s=>s.color===inkLine.color&&s.opacity===inkLine.opacity&&s.width===4))
assert.equal(inkLine.points.length,2)
const swept=eraseInk([inkLine],{x:50,y:-30},{x:150,y:30},12,eraserId)
assert.equal(swept.length,2)
assert(swept[0].points.at(-1)!.x<100&&swept[1].points[0].x>100)
const distant=[inkLine]
assert.equal(eraseInk(distant,{x:0,y:100},{x:200,y:100},12,eraserId),distant)
assert.equal(eraseInk([inkLine],{x:0,y:0},{x:200,y:0},12,eraserId).length,0)
assert.equal(eraseInk([{...inkLine,points:[{x:0,y:0}]}],{x:0,y:0},{x:0,y:0},12,eraserId).length,0)
const zigzag={...inkLine,points:[{x:0,y:0},{x:100,y:0},{x:0,y:20},{x:100,y:20}]}
assert.equal(eraseInk([zigzag],{x:50,y:-30},{x:50,y:50},12,eraserId).length,4)
assert.equal(eraseInk(distant,{x:0,y:0},{x:0,y:0},NaN,eraserId),distant)
console.log("[whiteboard-eraser] exact sparse segments, swept path, multiple crossings, immutable fragments, color and opacity preserved")

import {renderClassPlanning} from "../lib/clean-class-planning"
import {parseClassPlanning,manualClass,createClassRun,readClassRun,classRunFromNotebook,startStep,pauseStep,resetStep,secondsLeft,elapsedTime,extractClassResources,safeResourceURL,youtubeEmbed} from "../components/whiteboard/class-session"
const classContent=renderClassPlanning({profesor:"Docente",curso:"1° medio A",asignatura:"Matemática",duracion:45,sesiones:2,fechas:["2026-12-14","2026-12-15"]},[{id:"oa",texto:"OA real"}],{indicadores:[{oaId:"oa",texto:"Resuelve ejemplos"}],sesiones:[{objetivo:"Resolver sistemas.",introduccion:"Activar saberes",desarrollo:"Resolver en parejas",finalizacion:"Sintetizar",ticketTipo:"entrada",ticket:"¿Qué recuerdas?",nee:"Dar ejemplos",minutos:[10,25,10]},{objetivo:"Aplicar sistemas.",introduccion:"Revisar",desarrollo:"Desarrollar",finalizacion:"Concluir",ticketTipo:"salida",ticket:"¿Qué aprendiste?",nee:"Apoyo visual",minutos:[5,30,10]}]})
const classSource={id:"plan",title:"Sistemas",curso:"1° medio A",asignatura:"Matemática",nivel:"media",content:classContent}
const classDrafts=parseClassPlanning(classSource)
assert.equal(classDrafts.length,2)
assert.equal(classDrafts[0].objective,"Resolver sistemas.")
assert.equal(classDrafts[1].scheduledDate,"2026-12-15")
assert.equal(classDrafts[0].steps[0].kind,"ticket-entrada")
assert.equal(classDrafts[1].steps.at(-1)?.kind,"ticket-salida")
assert(classDrafts.every(d=>d.steps.reduce((n,s)=>n+s.minutes,0)===45))
assert.equal(classDrafts[0].steps[0].answer,"")
assert.equal(classDrafts[0].nee,"Dar ejemplos")
assert.equal(classDrafts[0].indicators.length,1)
assert.equal(parseClassPlanning({...classSource,nivel:"parvularia"}).length,0)
assert.equal(parseClassPlanning({...classSource,content:"Otro documento"}).length,0)
const classRun=createClassRun(classDrafts[0],"owner",["p0","p1","p2","p3"],"2026-12-14T14:00:00.000Z")
const startedClassStep=startStep(classRun.steps[0],1000)
assert.equal(secondsLeft(startedClassStep,31000),90)
const pausedClassStep=pauseStep(startedClassStep,31000)
assert.equal(pausedClassStep.remaining,90)
assert.equal(elapsedTime(pausedClassStep,31000),30)
assert.equal(resetStep(pausedClassStep).remaining,120)
assert.equal(resetStep(pausedClassStep).elapsedSeconds,30)
assert.equal(readClassRun(classRun)?.steps.length,4)
assert.equal(classRunFromNotebook({pages:classRun.steps.map((s,i)=>({id:s.id,blocks:i?[]:[{kind:"page-settings",classRun}]}))})?.course,"1° medio A")
assert.equal(safeResourceURL("javascript:alert(1)"),"")
assert.equal(extractClassResources("![Figura](https://example.com/fig.png) [video](https://youtu.be/abcdefghijk)").length,2)
assert.equal(youtubeEmbed("https://youtu.be/abcdefghijk"),"https://www.youtube-nocookie.com/embed/abcdefghijk")
assert.equal(youtubeEmbed("https://youtube.com.example.org/watch?v=abcdefghijk"),"")
assert.equal(manualClass().steps.length,3)
console.log("[guided-class-workspace] daily planner sessions, dates, duration conservation, indicators, hidden answers, clock, media URL safety and notebook persistence")

import {readNotebookView,resolveNotebookView,notebookHref,chemistryHref,journalHref,journalReturnHref,classHistoryHref} from "../components/whiteboard/notebook-navigation"
import {readBench} from "../components/whiteboard/bench"
const navBook={id:"book-a",activePageId:"p2",pages:[{id:"p1"},{id:"p2"},{id:"extra"}],classRun:{steps:[{id:"p1"},{id:"p2"}]}}
const plainView={book:"book-a",page:"p2",mode:"notebook" as const,locked:false}
const lessonView={...plainView,mode:"class" as const,locked:true}
for(const view of [plainView,lessonView]){
 for(const href of [notebookHref(view),chemistryHref(view),classHistoryHref(view),journalHref(view)]){
  assert.deepEqual(readNotebookView(new URL(href,"https://eduai.test").search),view)
 }
 assert.equal(journalReturnHref(new URL(journalHref(view),"https://eduai.test").search),notebookHref(view))
 assert.equal(journalReturnHref(new URL(journalHref(view,true),"https://eduai.test").search),chemistryHref(view,true))
 assert.deepEqual(resolveNotebookView(view,navBook),view)
}
assert.equal(resolveNotebookView(readNotebookView(""),navBook).mode,"notebook")
assert.equal(readNotebookView("?classNotebook=book-a").mode,"class")
assert.equal(resolveNotebookView({...lessonView,page:"extra"},navBook).page,"p2")
assert.equal(resolveNotebookView(lessonView,{...navBook,classRun:undefined}).mode,"notebook")
assert.equal(readNotebookView("?book=https://evil.example&mode=bad&locked=1").book,"")
assert.equal(journalReturnHref("?from=https://evil.example"),"/pizarra-interactiva?mode=notebook")
assert.deepEqual(readBench(initialBench()),initialBench())
assert.equal(readBench({...initialBench(),dose:500}),null)
assert.equal(readBench({...initialBench(),cups:[]}),null)
console.log("[whiteboard-navigation] explicit mode, notebook and page round trips, allowlisted destinations and virtual bench restore")

import {syncClassPlanning,parseClassPlanning as parseSyncPlan,createClassRun as createSyncRun} from "../components/whiteboard/class-session"
const syncPlan={id:"saved-plan",title:"Química",curso:"1° medio",asignatura:"Química",updated_at:"2026-12-16T10:00:00Z",content:`# Planificación docente

## Objetivos de Aprendizaje

Unidad: Reacciones

- **OA 17:** Explicar reacciones químicas.

## Indicadores de evaluación o progreso

| OA | Indicador pedagógico propuesto |
| --- | --- |
| OA 17 | Identifica evidencias |

## Objetivo de clase

Reconocer evidencias.

| Etapa | Tiempo | Actividad |
| --- | --- | --- |
| Introducción | 10 min | Observar |
| Desarrollo | 25 min | Investigar |
| Finalización | 10 min | Concluir |

## Ticket de salida

¿Qué evidencia observaste?

## Adaptación NEE

Apoyo visual.
`};
const linkedDraft=parseSyncPlan(syncPlan)[0];
assert.deepEqual(linkedDraft.objectives,["OA 17: Explicar reacciones químicas."]);
assert.equal(linkedDraft.unit,"Reacciones");
const linkedRun=createSyncRun(linkedDraft,"owner",["start","work","end","ticket"]);
linkedRun.steps[1].completed=true;linkedRun.steps[1].participation=5;linkedRun.notes="Notas conservadas";linkedRun.indicators[0].met=true;
const refreshed=syncClassPlanning(linkedRun,{...linkedDraft,objective:"Objetivo actualizado",steps:linkedDraft.steps.map(x=>x.kind==="desarrollo"?{...x,body:"Investigar y comparar"}:x)},()=>"new");
assert.equal(refreshed.steps[1].id,"work");assert.equal(refreshed.steps[1].body,"Investigar y comparar");assert.equal(refreshed.steps[1].participation,5);assert.equal(refreshed.steps[1].completed,true);assert.equal(refreshed.notes,"Notas conservadas");assert.equal(refreshed.indicators[0].met,true);assert.equal(refreshed.objective,"Objetivo actualizado");
console.log("[class-planning-sync] imported OA, unit and stages; preserved page identity, progress and notes");
