import { readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
const root=resolve("data/mineduc")
const read=p=>JSON.parse(readFileSync(resolve(root,p),"utf8"))
const source={
 "articles-20546_programa.pdf":[214,"030dd644d6b67a302f1c00ff6580afdff690ca4a49f7e73028de0b9694b6a1b0"],
 "articles-22394_bases.pdf":[414,"b3593a69a6a8cf27e28c46200c21622254b1a6d12819652e99bf115fb0a2b96f"],
 "articles-37136_bases.pdf":[402,"2c3f13f251c7d6f349cb1b73c379592da2bcf1f550cec3380132eb4ea887109f"],
 "articles-69957_bases.pdf":[136,"2e02f65c22c987e833a7b656cfbd3fc9e6a947306d7d23c2a1733e01c693a7ad"],
 "articles-91414_bases.pdf":[372,"88c085fbbbad5833f90ca88bc2daefb3251fe5507903edbe9e4b966614c7aab4"]
}
for(const p of Object.values(read("meta/english-proposals/indicators.json").programs))source[p.document.filename]=[p.document.pages,p.document.sha256]
const errors=[]
const valid=(item,path)=>{
 const r=item.referencia_pdf
 if(!r)return false
 const known=source[r.archivo]
 if(!known||r.sha256!==known[1]||!Number.isInteger(r.pagina_pdf)||r.pagina_pdf<1||r.pagina_pdf>known[0]){
  errors.push(path+": referencia inválida "+item.id);return false
 }
 return true
}
const rows=[]
for(const f of read("index.json").niveles.flatMap(n=>n.files)){
 const d=read(f.path)
 const oa=[...(d.unidades??[]),...(d.modulos??[])].flatMap(u=>u.oa??[]).concat((d.ambitos??[]).flatMap(a=>(a.nucleos??[]).flatMap(n=>[...(n.oa_contenido??[]),...(n.oa_transversales??[])])))
 const skills=d.objetivos_habilidad??[]
 const refs=oa.filter(x=>valid(x,f.path)).length
 rows.push({path:f.path,objectives:oa.length,referenced:refs,missing:oa.filter(x=>!x.referencia_pdf).map(x=>x.id),skills:skills.length,skillsReferenced:skills.filter(x=>valid(x,f.path)).length})
}
const expectedExceptions=new Set()
for(const r of rows)if(r.missing.length&&!expectedExceptions.has(r.path))errors.push(r.path+": OA sin referencia PDF")
const oats=read("meta/transversal-fg-hc.json").oat_1b_6b
if(oats.length!==32||oats.some((o,i)=>o.numero_oficial!==i+1||!o.texto||!valid(o,"oat_1b_6b")))errors.push("OAT 1-6 incompletos")
const primaryAttitudes=Object.values(read("meta/transversal-fg-hc.json").actitudes_asignatura_1b_6b).flat()
if(primaryAttitudes.length!==59||primaryAttitudes.some(a=>!a.texto||!valid(a,"actitudes_1b_6b")))errors.push("Actitudes 1-6 incompletas")
const totals={files:rows.length,filesWithAllReferences:rows.filter(r=>r.objectives>0&&r.referenced===r.objectives).length,objectives:rows.reduce((s,r)=>s+r.objectives,0),referenced:rows.reduce((s,r)=>s+r.referenced,0),skills:rows.reduce((s,r)=>s+r.skills,0),skillsReferenced:rows.reduce((s,r)=>s+r.skillsReferenced,0),primaryOAT:oats.length}
console.log(JSON.stringify({status:"referencias_documentales_no_certificacion_literal",totals,exceptions:[...expectedExceptions],errors,rows},null,2))
if(errors.length)process.exitCode=1
