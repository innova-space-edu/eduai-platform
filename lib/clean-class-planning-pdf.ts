import { savePlanningPdf } from "@/lib/planning-mobile-download"
import { isCleanResourceDocument } from "@/lib/educador-resource-templates"
import jsPDF from "jspdf"
import { PLANNING_CREDIT } from "@/lib/clean-class-planning"

export function isCleanClassPlanning(content:string) {
  return /^# Planificación docente\s*$/m.test(content) && /^## Indicadores de evaluación o progreso\s*$/m.test(content) && /^## Adaptación NEE\s*$/m.test(content)
}
const strip=(s:string)=>s.replace(/\*\*/g,"").replace(/[‹›｜＼]/g,c=>(({ "‹":"<","›":">","｜":"|","＼":"\\" } as Record<string,string>)[c]||c)).trim()
async function exportCleanDocument(content:string,download:boolean,resource:boolean){
  if(resource?!isCleanResourceDocument(content):!isCleanClassPlanning(content))throw Error("El documento no corresponde a la plantilla seleccionada.")
  const landscape=resource&&content.split("\n").some(l=>l.startsWith("|")&&l.split("|").length>=7)
  const doc=new jsPDF({orientation:landscape?"landscape":"portrait",unit:"mm",format:"a4"})
  const x=16,w=doc.internal.pageSize.getWidth()-32,bottom=doc.internal.pageSize.getHeight()-18,lh=4.5
  let y=17
  const next=()=>{doc.addPage();y=17}
  const room=(h:number)=>{if(y+h>bottom)next()}
  const font=(bold=false,size=10)=>{doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(size);doc.setTextColor(31,41,55)}
  const wrap=(s:string,width:number,bold=false,size=10)=>{font(bold,size);return doc.splitTextToSize(strip(s),width) as string[]}
  const paragraph=(s:string,bold=false,size=10)=>{for(const line of wrap(s,w,bold,size)){room(lh);font(bold,size);doc.text(line,x,y+3.5);y+=lh}y+=2}
  function drawTable(rows:string[][]){
    const head=rows[0],n=head.length
    const ratios=n>=5?[.11,.19,...Array(n-2).fill(.70/(n-2))]:resource?Array(n).fill(1/n):head[0]==="Etapa"?[.20,.12,.68]:head[0]==="OA"?[.23,.77]:n===3?[.34,.24,.42]:[.56,.44]
    const widths=ratios.map(v=>v*w)
    const cells=(row:string[],bold:boolean)=>widths.map((width,i)=>wrap(row[i]||"",width-5,bold,9.5))
    const hdr=cells(head,true)
    const hHeader=Math.max(...hdr.map(c=>c.length))*lh+5
    const draw=(parts:string[][],height:number,bold:boolean)=>{
      let left=x
      parts.forEach((lines,i)=>{
        doc.setDrawColor(190,198,208);doc.setLineWidth(.18)
        if(bold){doc.setFillColor(239,243,248);doc.rect(left,y,widths[i],height,"FD")}else doc.rect(left,y,widths[i],height,"S")
        font(bold,9.5);lines.forEach((line,j)=>doc.text(line,left+2.5,y+3.8+j*lh));left+=widths[i]
      });y+=height
    }
    room(hHeader+lh+5);draw(hdr,hHeader,true)
    for(const row of rows.slice(1)){
      const lines=cells(row,false),total=Math.max(...lines.map(c=>c.length))
      let offset=0
      while(offset<total){
        let capacity=Math.floor((bottom-y-5)/lh)
        if(capacity<1 || (offset===0&&total>capacity&&total*lh+5+hHeader<bottom-17)){
          next();draw(hdr,hHeader,true);capacity=Math.floor((bottom-y-5)/lh)
        }
        const count=Math.min(total-offset,capacity)
        if(count<1)throw Error("No hay espacio para la tabla.")
        draw(lines.map(c=>c.slice(offset,offset+count)),count*lh+5,false);offset+=count
      }
    }
    y+=4
  }
  const lines=content.replace(/\r/g,"").split("\n")
  for(let i=0;i<lines.length;){
    const s=lines[i].trim();i++
    if(!s||s===PLANNING_CREDIT)continue
    if(s.startsWith("|")){
      const rows=[s]
      while(i<lines.length&&lines[i].trim().startsWith("|"))rows.push(lines[i++].trim())
      drawTable(rows.map(r=>r.slice(1,-1).split("|").map(c=>c.trim())).filter(r=>!r.every(c=>/^:?-{2,}:?$/.test(c))))
    }else if(/^#{1,3} /.test(s)){
      const size=s.startsWith("# ")?17:11
      room(18);paragraph(s.replace(/^#+ /,""),true,size)
    }else paragraph(s.replace(/^- /,"• "))
  }
  room(10);y+=3;font(false,9);doc.setTextColor(90,100,115);doc.text(PLANNING_CREDIT,x+w/2,y+4,{align:"center"})
  if(download)savePlanningPdf(doc, resource?"documento-pedagogico.pdf":"planificacion-docente.pdf")
  return doc
}

export function exportCleanClassPlanningPdf(content:string,download=true){return exportCleanDocument(content,download,false)}
export function exportCleanResourcePdf(content:string,download=true){return exportCleanDocument(content,download,true)}
