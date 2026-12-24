/** Extract source-order text using the existing pdf-parse / PDF.js motor.
 * pdf-inspector's Markdown is useful as a fallback but can merge adjacent
 * table columns. PDF.js preserves the reading order in text-based tables. */
export async function extractClawPdfText(buffer:Buffer){
  const {PDFParse}=await import("pdf-parse")
  const parser=new PDFParse({data:new Uint8Array(buffer)})
  try{
    const result=await parser.getText()
    const pages=Array.isArray(result.pages)?result.pages:[]
    return {
      text:pages.length?pages.filter(p=>p.text.trim()).map(p=>`<!-- Page ${p.num} -->\n${p.text.trim()}`).join("\n\n"):String(result.text||"").trim(),
      missingPages:pages.filter(p=>!p.text.trim()).map(p=>p.num),
      sufficient:pages.length>0&&pages.every(p=>p.text.trim().length>=70),
      total:result.total,
    }
  }finally{await parser.destroy()}
}
