import assert from "node:assert/strict"
import { jsPDF } from "jspdf"
import { PDFParse } from "pdf-parse"
import sharp from "sharp"
import { extractClawPdfText } from "../lib/superagent/claw-document-text"
import { parseDocumentGraphic, renderDocumentGraphic, wantsDocumentGraphic } from "../lib/superagent/claw-document-graphic"
import { runCoreCycle } from "../lib/superagent/superagent-core"
import { normalizeChatText } from "../lib/text/normalize-chat-text"

async function main(){
  // Synthetic two-page PDF with content-stream column order; no user data.
  const original=new jsPDF()
  original.text("Síntesis de actividades",15,15)
  original.text("Acuerdos para el próximo año",15,24)
  original.text("Institución de prueba | Equipo | 2026 1 / 2",15,35)
  original.text("MANTENER",15,48)
  original.text("Clases colaborativas.",15,58)
  original.text("AJUSTAR",15,72)
  original.text("Reforzar comprensión de instrucciones.",15,82)
  original.text("INSTALAR",15,96)
  original.text("Seguimiento con 12 actividades.",15,106)
  original.addPage()
  original.text("Preguntas de cierre",15,15)
  original.text("Aprendizajes de 2026 y compromisos 2027",15,24)
  original.text("¿Qué decisión no podemos",15,38)
  original.text("postergar para 2027?",15,44)
  original.text("Planificar ferias y proyectos.",15,55)
  const bytes=Buffer.from(original.output("arraybuffer"))
  const extracted=await extractClawPdfText(bytes)
  assert.equal(extracted.total,2)
  assert.match(extracted.text,/MANTENER[\s\S]*AJUSTAR[\s\S]*INSTALAR/)
  const source="[ARCHIVO 1: prueba.pdf · pdf]\n"+normalizeChatText(extracted.text)+"\nANÁLISIS VISUAL Y CONTENIDO DEL PDF\nGrade 3 English invented 9999"
  assert.equal(wantsDocumentGraphic("Crea una imagen con esta información",source),true)
  assert.equal(wantsDocumentGraphic("Crea una ilustración sin texto del tema",source),false)
  assert.equal(wantsDocumentGraphic("Crea una imagen de un robot",""),false)
  const sections=parseDocumentGraphic(source)
  assert.equal(sections.length,2)
  assert.deepEqual(sections[0].cards.map(c=>c.heading),["MANTENER","AJUSTAR","INSTALAR"])
  assert.equal(sections[1].cards[0].heading,"¿Qué decisión no podemos postergar para 2027?")
  assert.ok(!JSON.stringify(sections).includes("9999"))
  const rendered=await renderDocumentGraphic(source)
  const png=await sharp(rendered.png).metadata()
  assert.equal(png.format,"png")
  assert.ok(png.width!==undefined&&png.width>=1998&&png.width<=2000)
  assert.ok(rendered.png.length<=2_500_000)
  const vertical=await renderDocumentGraphic("[ARCHIVO 1: simple.pdf · pdf]\nTítulo sencillo\n\n- Texto breve y fiel.","formato vertical 9:16")
  const v=await sharp(vertical.png).metadata()
  assert.ok(Math.abs((v.width||0)/(v.height||1)-9/16)<0.01)
  // Verify the actual typeset PDF master text, not simply the prompt.
  const parser=new PDFParse({data:rendered.pdf})
  try {
    const text=(await parser.getText()).text
    for(const phrase of ["Síntesis de actividades","MANTENER","AJUSTAR","INSTALAR","12 actividades","próximo año","2027"])assert.ok(text.includes(phrase),text)
    assert.ok(!text.includes("Grade 3")&&!text.includes("9999"))
  }finally{await parser.destroy()}
  let requests=0
  const originalFetch=globalThis.fetch
  globalThis.fetch=async()=>{requests++;throw new Error("No provider should be invoked")}
  try{
    const made=await runCoreCycle([{role:"user",content:"Crea una imagen con esta información"}],{hasPdfAttachment:true,sourceContext:source},"https://eduai.invalid")
    assert.equal(made.actionStatus,"completed",made.text)
    assert.equal(made.engine,"deterministic")
    assert.equal(made.toolResult?.artifacts?.[0].mimeType,"image/png")
    assert.equal(made.metrics?.gatewayRequests,0);assert.equal(made.metrics?.specializedExecutions,0)
    assert.equal(requests,0)
    const scanned=await runCoreCycle([{role:"user",content:"Crea una imagen con la información del PDF"}],{hasPdfAttachment:true,sourceContext:"[ARCHIVO 1: escaneado.pdf · pdf]\nANÁLISIS VISUAL Y CONTENIDO DEL PDF\nTexto estimado"},"https://eduai.invalid")
    assert.equal(scanned.actionStatus,"prepared");assert.equal(requests,0)
    const huge=await runCoreCycle([{role:"user",content:"Crea una infografía con el documento"}],{sourceContext:"[ARCHIVO 1: largo.pdf · pdf]\n"+"Texto. ".repeat(1800)},"https://eduai.invalid")
    assert.equal(huge.actionStatus,"prepared");assert.equal(requests,0)
  }finally{globalThis.fetch=originalFetch}
  console.log("PASS: local PDF order, Spanish glyphs, source-only document graphic, high-resolution PNG, no model calls, no fabricated text")
}
main().catch(e=>{console.error(e);process.exitCode=1})
