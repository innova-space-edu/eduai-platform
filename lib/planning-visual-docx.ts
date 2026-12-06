import { strToU8, zipSync } from "fflate"

export interface VisualPlanningPage {
  width: number
  height: number
  dataUrl: string
}

const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
const REL = "http://schemas.openxmlformats.org/package/2006/relationships"
const CT = "http://schemas.openxmlformats.org/package/2006/content-types"
const WP = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
const A = "http://schemas.openxmlformats.org/drawingml/2006/main"
const PIC = "http://schemas.openxmlformats.org/drawingml/2006/picture"
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'

export function buildVisualPlanningDocx(pages: VisualPlanningPage[]): Uint8Array {
  if (!pages.length) throw new Error("No hay páginas para exportar.")
  const files: Record<string, Uint8Array> = {}
  const put = (path: string, value: string) => { files[path] = strToU8(XML + value) }
  const sections: string[] = []
  const relations: string[] = []
  let lastSection = ""
  pages.forEach((page, index) => {
    if (!Number.isFinite(page.width) || !Number.isFinite(page.height) || page.width < 100 || page.height < 100 || page.width > 2112 || page.height > 2112) {
      throw new Error("Tamaño de página no válido.")
    }
    const match = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(page.dataUrl)
    if (!match) throw new Error("Imagen de página no válida.")
    const bytes = Uint8Array.from(atob(match[1]), char => char.charCodeAt(0))
    if (bytes.length < 8 || bytes[0] !== 137 || bytes[1] !== 80 || bytes[2] !== 78 || bytes[3] !== 71) throw new Error("PNG no válido.")
    const id = index + 1
    files[`word/media/page${id}.png`] = bytes
    relations.push(`<Relationship Id="rId${id}" Type="${R}/image" Target="media/page${id}.png"/>`)
    const pageW = Math.round(page.width * 15)
    const pageH = Math.round(page.height * 15)
    // 96 CSS px/in -> 9525 EMU/px. Leave 2 pt at the foot for Word's paragraph metrics.
    const scale = (pageH - 40) / pageH
    const cx = Math.round(page.width * 9525 * scale)
    const cy = Math.round(page.height * 9525 * scale)
    const section = `<w:sectPr><w:type w:val="nextPage"/><w:pgSz w:w="${pageW}" w:h="${pageH}"${pageW > pageH ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>`
    const isLast = index === pages.length - 1
    sections.push(`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/><w:rPr><w:sz w:val="2"/></w:rPr>${isLast ? "" : section}</w:pPr><w:r><w:rPr><w:sz w:val="2"/></w:rPr><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${id}" name="Página ${id}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="${PIC}"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="page${id}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`)
    if (isLast) lastSection = section
  })
  put("[Content_Types].xml", `<Types xmlns="${CT}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`)
  put("_rels/.rels", `<Relationships xmlns="${REL}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`)
  put("word/_rels/document.xml.rels", `<Relationships xmlns="${REL}">${relations.join("")}</Relationships>`)
  put("word/document.xml", `<w:document xmlns:w="${W}" xmlns:r="${R}" xmlns:wp="${WP}" xmlns:a="${A}" xmlns:pic="${PIC}"><w:body>${sections.join("")}${lastSection}</w:body></w:document>`)
  return zipSync(files, { level: 0 })
}
