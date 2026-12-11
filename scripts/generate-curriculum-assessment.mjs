import { readFileSync,writeFileSync } from "node:fs"
import { resolve } from "node:path"
import assert from "node:assert/strict"
import { enrichObjective } from "../lib/curriculum-assessment.ts"
const root=resolve("data/mineduc")
const index=JSON.parse(readFileSync(resolve(root,"index.json"),"utf8"))
const rows=[]
const catalog={}
const collect=d=>[...(d.unidades??[]),...(d.modulos??[])].flatMap(u=>u.oa??[]).concat((d.ambitos??[]).flatMap(a=>(a.nucleos??[]).flatMap(n=>[...(n.oa_contenido??[]),...(n.oa_transversales??[])])))
const totals={objectives:0,proposals:0,adapted:0,ministerialProposal:0,preexisting:0,unclassified:0,files:0}
for(const f of index.niveles.flatMap(l=>l.files)){
 const d=JSON.parse(readFileSync(resolve(root,f.path),"utf8"))
 const oas=collect(d)
 let missing=0
 const byId={}
 for(const oa of oas){
  assert.ok(oa.id&&oa.descripcion?.trim(),f.path)
  assert.ok(!byId[oa.id],f.path+" duplicate ID")
  const result=enrichObjective(oa,"data/mineduc/"+f.path)
  assert.ok(result.indicadores.length,oa.id)
  assert.ok(result.indicadoresDetalle.every(i=>i.origen&&i.texto.trim()),oa.id)
  for(const previous of oa.indicadores??[])if(typeof previous==="string"&&previous.trim())assert.ok(result.indicadores.includes(previous),oa.id+" lost indicator")
  assert.ok(result.pensamiento.ordenInferior.every(x=>["recordar","comprender","aplicar"].includes(x)))
  assert.ok(result.pensamiento.ordenSuperior.every(x=>["analizar","evaluar","crear"].includes(x)))
  if(result.pensamiento.dominio==="sin_clasificar")missing++
  byId[oa.id]=result
  totals.objectives++
  for(const i of result.indicadoresDetalle){if(i.origen==="propuesta_eduai")totals.proposals++;else if(i.origen==="adaptado_programa_mineduc")totals.adapted++;else if(i.origen==="indicador_propuesta_mineduc")totals.ministerialProposal++;else totals.preexisting++}
 }
 totals.files++;totals.unclassified+=missing
 catalog[f.path]=byId
 rows.push({path:f.path,objectives:oas.length,pendingCognitiveClassification:missing})
}
const output={version:1,status:"propuestas_pedagogicas_pendientes_revision_docente",totals,rows,catalog}
if(process.argv.includes("--write"))writeFileSync(resolve(root,"meta","assessment-catalog.generated.json"),JSON.stringify(output,null,2)+"\n")
console.log(JSON.stringify({totals,rows},null,2))
