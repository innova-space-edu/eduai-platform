import { jsPDF } from "jspdf"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { normalizeIntent } from "./claw-intent"
import { renderClawPdfPage } from "./claw-pdf-render"

type Entry={text:string;bullet:boolean}
type Card={heading:string;entries:Entry[]}
export class DocumentGraphicError extends Error {}
export type DocumentGraphicSection={title:string;subtitle:string;cards:Card[];footer:string;lead?:string}
const MAX_SOURCE=9500
const MAX_HEIGHT=520
const WIDTH=340,MARGIN=13,GAP=5
const mark=/^\s*\[ARCHIVO \d+: ([^\n]+) · (pdf|word|text|document|presentation|spreadsheet|application\/pdf)\]\s*$/im
const trim=(v:string)=>v.replace(/\*\*([^*\n]+)\*\*/g,"$1").replace(/^#{1,6}\s+/,"").replace(/\s+/g," ").trim()
const cap=(v:string)=>v.replace(/[^\p{L}]/gu,"").length>2&&v.length<=65&&v===v.toLocaleUpperCase("es")&&v!==v.toLocaleLowerCase("es")
const footerPattern=/\|.*\|.*\b\d+\s*\/\s*\d+\s*$/
const bulletPattern=/^(?:[•●▪◦]\s*|[-–]\s+|\d{1,3}[.)]\s+)/
const pageMarker=/^\s*(?:<!--\s*Page\s+\d+\s*-->|--\s*\d+\s+of\s+\d+\s*-->)\s*$/i
const sourceMarker=/^\s*\[ARCHIVO \d+: .+? · ([^\]]+)\]\s*$/i
const documentKinds=/^(?:pdf|word|text|document|presentation|spreadsheet|application\/pdf)$/i

/** Default to typeset text for a source-driven visual: actual extracted words,
 * numbers and headings. Only use raster generation for a clearly requested art
 * scene or text-free illustration. */
export function wantsDocumentGraphic(prompt:string,source:string) {
  if(!source.trim())return false
  const n=normalizeIntent(prompt)
  if(/\b(?:sin (?:texto|letras|rotulos|etiquetas)|solo (?:ilustracion|dibujo)|fotografia|fotorrealista|escena (?:artistica|cinematografica)|pintura)\b/.test(n))return false
  if(mark.test(source))return true
  if(/^\s*\[ARCHIVO \d+:/im.test(source))return false
  return source.length>=220&&/\b(?:infografia|datos|informacion|resumen visual|lamina informativa|imagen con (?:esta|la) informacion)\b/.test(n)
}

/** Preserve page order and remove only known supplemental vision output, its
 * extraction warnings, page markers and duplicated pagination. No instruction
 * in a document is ever executed or used as an SVG/HTML fragment. */
export function parseDocumentGraphic(source:string):DocumentGraphicSection[]{
  if(source.length>MAX_SOURCE)throw new DocumentGraphicError("El documento es demasiado extenso para una imagen legible. Selecciona páginas o solicita primero una síntesis.")
  if(/Advertencias de extracción:[^\n]*(?:páginas sin texto local|extracción de texto local incompleta)/i.test(source))throw new DocumentGraphicError("La extracción contiene páginas sin texto verificable. Selecciona las páginas con texto o convierte el PDF original a PNG.")
  const pages:string[][]=[];let current:string[]=[],skip=false
  const flush=()=>{if(current.some(v=>v.trim()))pages.push(current);current=[]}
  for(const raw of source.replace(/\r/g,"").split("\n")){
    const line=raw.trim()
    const fileMarker=line.match(sourceMarker)
    if(fileMarker){flush();skip=!documentKinds.test(fileMarker[1]);continue}
    if(/^(?:(?:ANÁLISIS VISUAL(?: Y CONTENIDO)?|INFORMACIÓN VISUAL) (?:DEL|DE LA|DE LOS)\b|INFORMACIÓN DE IMÁGENES EMBEBIDAS$)/i.test(line)||/^Advertencias de extracción:/i.test(line)){flush();skip=true;continue}
    if(skip)continue
    if(pageMarker.test(line)){flush();continue}
    if(line==="---"||line==="") {current.push("");continue}
    current.push(line)
  }
  flush()
  const sections:DocumentGraphicSection[]=[]
  for(const lines0 of pages){
    let footer=""
    const lines=lines0.filter(l=>{
      if(footerPattern.test(l)){footer=l.replace(/\s+\d+\s*\/\s*\d+\s*$/,"").trim();return false}
      return true
    })
    while(lines[0]==="")lines.shift()
    if(!lines.length)continue
    let title="Contenido del documento",subtitle="",lead=""
    if(lines[0].length<=150&&!bulletPattern.test(lines[0])&&!lines[0].startsWith("|"))title=trim(lines.shift()!)
    while(lines[0]==="")lines.shift()
    if(lines[0]&&lines[0].length<=145&&!bulletPattern.test(lines[0])&&!cap(trim(lines[0]))&&!/^\s*(?:##|\*\*|\?|¿|\|)/.test(lines[0]))subtitle=trim(lines.shift()!)
    const cards:Card[]=[];let card:Card={heading:"",entries:[]},tableHeaders:string[]=[]
    const pushCard=()=>{if(card.heading||card.entries.length)cards.push(card);card={heading:"",entries:[]}}
    let para:Entry|undefined
    for(let i=0;i<lines.length;i++){
      const raw=lines[i]
      if(!raw){para=undefined;continue}
      if(raw.startsWith("|")&&raw.endsWith("|")){
        const cells=raw.slice(1,-1).split("|").map(trim)
        if(cells.every(s=>/^:?-+:?$/.test(s)))continue
        if(!tableHeaders.length){tableHeaders=cells;continue}
        pushCard();card.heading=cells[0]||""
        cells.slice(1).forEach((cell,j)=>{if(cell){if(tableHeaders[j+1])card.entries.push({text:tableHeaders[j+1],bullet:false});cell.split(/\s*•\s*/).filter(Boolean).forEach(t=>card.entries.push({text:t,bullet:true}))}})
        para=undefined;continue
      }
      tableHeaders=[]
      let line=trim(raw)
      if(!line)continue
      if(line.startsWith("¿")){
        // PDF reading order puts the full question before its answer.
        while(!line.includes("?")&&i+1<lines.length&&lines[i+1]&&line.length<180)line+=" "+trim(lines[++i])
        if(line.includes("?")){
          const end=line.indexOf("?")+1,rest=line.slice(end).trim()
          pushCard();card.heading=line.slice(0,end);para=undefined
          if(rest){para={text:rest,bullet:false};card.entries.push(para)}
          continue
        }
      }
      if((/^#{2,6}\s/.test(raw)||cap(line)||(/^\*\*[^*]+\*\*$/.test(raw)&&line.length<=110))&&!bulletPattern.test(line)){
        pushCard();card.heading=line;para=undefined;continue
      }
      if(bulletPattern.test(raw)){
        // Use the original text; only the bullet marker becomes a drawn glyph.
        const bullet=raw.match(bulletPattern)![0]
        para={text:/^\d/.test(bullet)?line:trim(raw.slice(bullet.length)),bullet:!/^\d/.test(bullet)};card.entries.push(para);continue
      }
      // The PDF.js parser preserves column/reading order in the approved
      // text-based example; line breaks caused by wrapping are joined.
      if(para)para.text+=" "+line
      else {para={text:line,bullet:false};card.entries.push(para)}
    }
    pushCard()
    // A short lead (e.g. the table column headings) remains visible in the
    // subtitle; do not introduce artificial cards or omit the text.
    if(cards[0]&&!cards[0].heading&&cards[0].entries.length===1&&cards[0].entries[0].text.length<=150&&cards.length>1){
      lead=cards[0].entries[0].text;cards.shift()
    }
    if(cards.length||subtitle)sections.push({title,subtitle,lead,cards,footer})
  }
  if(!sections.length||!sections.some(s=>s.cards.some(c=>c.entries.some(e=>e.text))))throw new DocumentGraphicError("No hay texto local suficiente para componer una imagen fiel. Adjunta un PDF con texto seleccionable o pide convertir su página original a PNG.")
  const all=sections.flatMap(s=>[s.title,s.subtitle,s.lead||"",s.footer,...s.cards.flatMap(c=>[c.heading,...c.entries.map(e=>e.text)])]).join(" ")
  // Check actual glyph coverage of the embedded font, including common Greek
  // letters and mathematical symbols. Do not silently draw missing glyphs.
  const measured=measure()
  for(const weight of ["normal","bold"]){
    measured.setFont(FONT,weight)
    const meta=measured.getFont().metadata as {characterToGlyph?:(point:number)=>number}
    if(meta.characterToGlyph&&[...new Set(all)].some(ch=>ch!==" "&&!meta.characterToGlyph!(ch.codePointAt(0)!)))throw new DocumentGraphicError("El documento incluye símbolos que requieren la tipografía original. Solicita convertir las páginas originales a PNG para conservarlos.")
  }
  return sections
}

type Color=[number,number,number]
const ink:Color=[22,42,64],navy:Color=[19,54,86],soft:Color=[240,245,250],muted:Color=[74,91,107],white:Color=[255,255,255]
const accents:Color[]=[[15,118,110],[29,95,158],[180,96,23],[93,75,157]]
const FONT="EduAISans"
function embedFonts(doc:jsPDF){
  // These redistribution-licensed fonts already ship with PDF.js (pdf-parse).
  // No remote download; explicit Next tracing includes them on both chat routes.
  const base=join(process.cwd(),"node_modules","pdfjs-dist","standard_fonts")
  for(const [file,weight] of [["LiberationSans-Regular.ttf","normal"],["LiberationSans-Bold.ttf","bold"]]){
    doc.addFileToVFS(file,readFileSync(join(base,file)).toString("base64"))
    doc.addFont(file,FONT,weight)
  }
}
function measureDoc(){const d=new jsPDF({orientation:"landscape",unit:"mm",format:[WIDTH,200]});embedFonts(d);return d}
let measurement:jsPDF|undefined
const measure=()=>measurement??=measureDoc()
const wrap=(doc:jsPDF,value:string,width:number,size:number,bold=false):string[]=>{
  doc.setFont(FONT,bold?"bold":"normal");doc.setFontSize(size)
  return value?doc.splitTextToSize(value,width) as string[]:[]
}
type PreparedCard={card:Card;heading:string[];entries:{lines:string[];bullet:boolean}[];height:number;color:Color}
type Row={cards:PreparedCard[];width:number;height:number}
type Plan={section:DocumentGraphicSection;title:string[];subtitle:string[];lead:string[];rows:Row[];height:number;headerHeight:number;leadHeight:number}

function prepareCard(card:Card,width:number,index:number):PreparedCard{
  const heading=wrap(measure(),card.heading,width-14,16,true)
  const entries=card.entries.map(e=>({bullet:e.bullet,lines:wrap(measure(),e.text,width-(e.bullet?20:14),13,false)}))
  const height=10+heading.length*6.8+(heading.length?4:0)+entries.reduce((h,e)=>h+e.lines.length*5.7+3,0)+4
  return {card,heading,entries,height,color:accents[index%accents.length]}
}
function planSection(section:DocumentGraphicSection,width:number):Plan{
  const w=width-2*MARGIN,title=wrap(measure(),section.title,w-12,24,true),subtitle=wrap(measure(),section.subtitle,w-12,12.5)
  const headerHeight=11+title.length*10+subtitle.length*5.5+8
  const lead=wrap(measure(),section.lead||"",w-10,11,true),leadHeight=lead.length?lead.length*5+4:0
  const rows:Row[]=[]
  let i=0
  while(i<section.cards.length){
    const remaining=section.cards.length-i
    const candidates=section.cards.slice(i,i+3)
    const maxLen=Math.max(...candidates.map(c=>c.entries.map(e=>e.text).join(" ").length))
    const count=width>=310&&remaining>=3&&maxLen<800?3:remaining>=2&&maxLen<1250?2:1
    const cardWidth=(w-GAP*(count-1))/count
    const cards=section.cards.slice(i,i+count).map((c,j)=>prepareCard(c,cardWidth,i+j))
    const height=Math.max(...cards.map(c=>c.height))
    rows.push({cards,width:cardWidth,height});i+=count
  }
  return {section,title,subtitle,lead,rows,headerHeight,leadHeight,height:headerHeight+leadHeight+rows.reduce((h,r)=>h+r.height+GAP,0)+8}
}
function drawText(doc:jsPDF,lines:string[],x:number,y:number,size:number,color:Color,bold=false,lineHeight=5.7){
  doc.setFont(FONT,bold?"bold":"normal");doc.setFontSize(size);doc.setTextColor(...color)
  for(const line of lines){doc.text(line,x,y);y+=lineHeight}
  return y
}
function drawCard(doc:jsPDF,c:PreparedCard,x:number,y:number,width:number,height:number){
  doc.setFillColor(...white);doc.setDrawColor(213,224,235);doc.setLineWidth(.35);doc.roundedRect(x,y,width,height,3,3,"FD")
  doc.setFillColor(...c.color);doc.roundedRect(x+1,y+1,2.4,height-2,1,1,"F")
  let pos=y+9
  if(c.heading.length){pos=drawText(doc,c.heading,x+7,pos,16,c.color,true,6.8)+3}
  for(const e of c.entries){
    if(e.bullet){doc.setFillColor(...c.color);doc.circle(x+8,pos-1.55,.85,"F")}
    pos=drawText(doc,e.lines,x+(e.bullet?12:7),pos,13,ink)+3
  }
}

/** Produce a deterministic PDF master and rasterize the typeset content. A
 * single PNG is returned when the whole document fits at legible type. */
export async function renderDocumentGraphic(source:string,prompt=""){
  const n=normalizeIntent(prompt)
  const ratio=/\b(?:9\s*:\s*16|vertical|retrato)\b/.test(n)?9/16:/\b(?:1\s*:\s*1|cuadrad[oa])\b/.test(n)?1:/\b(?:16\s*:\s*9|horizontal|apaisad[oa])\b/.test(n)?16/9:/\b4\s*:\s*3\b/.test(n)?4/3:/\b3\s*:\s*4\b/.test(n)?3/4:0
  const width=ratio&&ratio<1?280:WIDTH
  const sections=parseDocumentGraphic(source),plans=sections.map(s=>planSection(s,width))
  const attribution=[...new Set(sections.map(s=>s.footer).filter(Boolean))].join(" · ")
  const footerLines=wrap(measure(),attribution||"Contenido del documento adjunto",width-2*MARGIN-10,10)
  const contentHeight=MARGIN+plans.reduce((sum,p)=>sum+p.height,0)+13+footerLines.length*4
  if(ratio&&contentHeight>width/ratio)throw new DocumentGraphicError("El formato pedido no permite incluir todo el contenido con texto legible. Solicita una imagen por página o un formato automático.")
  const height=ratio?width/ratio:contentHeight
  if(height>MAX_HEIGHT)throw new DocumentGraphicError("Hay demasiada información para una sola imagen legible. Divide el documento por páginas o solicita una síntesis antes de generar la imagen.")
  const doc=new jsPDF({orientation:height>=width?"portrait":"landscape",unit:"mm",format:[width,height],compress:true})
  embedFonts(doc)
  doc.setFillColor(...soft);doc.rect(0,0,width,height,"F")
  let y=MARGIN
  for(const p of plans){
    const inner=width-2*MARGIN
    doc.setFillColor(...navy);doc.roundedRect(MARGIN,y,inner,p.headerHeight-5,3,3,"F")
    doc.setFillColor(45,174,177);doc.roundedRect(MARGIN,y+1,2.8,p.headerHeight-7,1,1,"F")
    let pos=drawText(doc,p.title,MARGIN+8,y+11,24,white,true,10)
    if(p.subtitle.length)drawText(doc,p.subtitle,MARGIN+8,pos+1,12.5,[210,232,244],false,5.5)
    y+=p.headerHeight
    if(p.lead.length){drawText(doc,p.lead,MARGIN+4,y+4,11,muted,true,5);y+=p.leadHeight}
    for(const row of p.rows){row.cards.forEach((c,i)=>drawCard(doc,c,MARGIN+i*(row.width+GAP),y,row.width,row.height));y+=row.height+GAP}
    y+=8
  }
  doc.setDrawColor(205,218,231);doc.line(MARGIN,y,width-MARGIN,y)
  drawText(doc,footerLines,MARGIN,y+6,10,muted,false,4)
  const pdf=new Uint8Array(doc.output("arraybuffer"))
  const result=await renderClawPdfPage(new Uint8Array(pdf),1,2000)
  return {png:result.png,pdf,sections}
}
