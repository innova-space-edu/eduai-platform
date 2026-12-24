/** Render the original PDF, not AI-reconstructed text. Only one requested
 * page, bounded dimensions and response size; no storage or provider calls. */
export async function renderClawPdfPage(bytes: Uint8Array, page: number, preferredWidth=1400) {
  if (!Number.isInteger(page) || page<1 || page>999) throw new Error("Número de página inválido.")
  if (bytes.byteLength<5 || Buffer.from(bytes.subarray(0,5)).toString()!=="%PDF-") throw new Error("El archivo no es un PDF válido.")
  const {PDFParse}=await import("pdf-parse")
  const parser=new PDFParse({data:bytes})
  try {
    const info=await parser.getInfo({partial:[page],parsePageInfo:true})
    const dimension=info.pages.find(item=>item.pageNumber===page)
    if(!dimension || page>info.total) throw new Error(`El PDF tiene ${info.total} páginas; selecciona una página válida.`)
    if(!Number.isFinite(dimension.width)||!Number.isFinite(dimension.height)||dimension.width<=0||dimension.height<=0||dimension.height/dimension.width>5) throw new Error("La página tiene dimensiones no compatibles.")
    const result=await parser.getScreenshot({partial:[page],desiredWidth:Math.max(800,Math.min(2000,Math.round(preferredWidth))),imageDataUrl:false,imageBuffer:true})
    const rendered=result.pages.find(item=>item.pageNumber===page)
    if(!rendered?.data?.length) throw new Error(`El PDF tiene ${result.total} páginas; selecciona una página válida.`)
    if(rendered.data.byteLength>2_500_000) throw new Error("La página supera el tamaño máximo de imagen.")
    return {png:Buffer.from(rendered.data),page,total:result.total}
  }finally{await parser.destroy()}
}
