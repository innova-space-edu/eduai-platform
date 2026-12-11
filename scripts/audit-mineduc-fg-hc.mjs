import { readFileSync, existsSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
const root = resolve("data/mineduc")
const read = p => JSON.parse(readFileSync(resolve(root,p),"utf8"))
const index = read("index.json")
const programs = read("meta/official-program-units.json").programs
const args = process.argv.slice(2)
const strict = args.includes("--strict")
const snapshotDir = args.find(x=>x.startsWith("--snapshots="))?.slice(12)
const normalize = s => String(s??"").normalize("NFC").replace(/\s+/g," ").trim()
const code = x => String(x.codigo_oficial??x.id??"").trim()
const sections = {contenido: d=>[...(d.unidades??[]),...(d.modulos??[])].flatMap(u=>u.oa??[]),habilidades:d=>d.objetivos_habilidad??[],actitudes:d=>d.objetivos_actitud??[]}
const officialHost = url => {try {const u=new URL(url);return u.protocol==="https:"&&["www.curriculumnacional.cl","curriculumnacional.cl","aprendoenlinea.mineduc.gob.cl","www.bcn.cl"].includes(u.hostname)}catch{return false}}
const rows=[]
const errors=[]
const entries=index.niveles.filter(n=>["basica","media"].includes(n.id)).flatMap(n=>n.files)
for(const f of entries){
 const d=read(f.path), localPath="data/mineduc/"+f.path, program=programs[localPath]
 const row={path:f.path,source:d.metadata?.source_url,counts:{},comparison:{},program:program?"mapeo_contenido_documentado":"pendiente",indicators:"pendiente",oat:"pendiente"}
 for(const [name,extract] of Object.entries(sections)){
  const values=extract(d);row.counts[name]=values.length
  const seen=new Set()
  for(const x of values){if(!code(x)||!normalize(x.descripcion)||seen.has(code(x)))errors.push(f.path+": registro inválido o repetido "+name+" "+code(x));seen.add(code(x))}
  row.comparison[name]={status:"sin_fuente_independiente"}
 }
 if(program){
  const actual=new Set(sections.contenido(d).map(code))
  const referenced=new Set(program.units.flatMap(u=>u.oaCodes))
  if(!officialHost(program.sourceUrl)||new Set(program.units.map(u=>u.id)).size!==program.units.length||[...referenced].some(x=>!actual.has(x))||[...actual].some(x=>!referenced.has(x)))errors.push(f.path+": mapeo oficial inválido")
 }
 const sourceFile=snapshotDir&&resolve(snapshotDir,f.path)
 if(sourceFile&&existsSync(sourceFile)){
  const source=JSON.parse(readFileSync(sourceFile,"utf8"))
  for(const [name,extract] of Object.entries(sections)){
   const section=source.sections?.[name]
   if(!section||section.status!=="reviewed_complete"||!officialHost(section.url)||!section.reviewedAt||!Array.isArray(section.items))continue
   const local=new Map(extract(d).map(x=>[code(x),normalize(x.descripcion)]))
   const official=new Map(section.items.map(x=>[code(x),normalize(x.descripcion)]))
   if(official.size!==section.items.length||[...official].some(([k,v])=>!k||!v)||(!official.size&&!section.notApplicableReason)){errors.push(f.path+": fuente incompleta o ambigua "+name);continue}
   const missing=[...official.keys()].filter(k=>!local.has(k)),extra=[...local.keys()].filter(k=>!official.has(k)),different=[...official.keys()].filter(k=>local.has(k)&&local.get(k)!==official.get(k))
   row.comparison[name]={status:missing.length||extra.length||different.length?"diferencias":"coincide_con_snapshot_revisado",missing,extra,different,source:section.url,reviewedAt:section.reviewedAt}
  }
 }
 rows.push(row)
}
for(const key of Object.keys(programs))if(!entries.some(x=>"data/mineduc/"+x.path===key))errors.push("programa huérfano "+key)
const pendingScope=["Religión según programas aprobados","Lengua y Cultura de los Pueblos Originarios Ancestrales / Lengua Indígena según aplicabilidad","OAT por ciclo y habilidades/actitudes siglo XXI","Indicadores de evaluación y relación completa con unidades"]
const report={scope:"basica + media FG/HC (sin TP ni diferenciada artística)",files:rows.length,programMappings:rows.filter(r=>r.program==="mapeo_contenido_documentado").length,fullyCertified:false,pendingScope,errors,rows}
console.log(JSON.stringify(report,null,2))
// Strict certification deliberately stays closed until scope, units, OAT and indicators have reviewed evidence.
if(errors.length||strict)process.exitCode=1
