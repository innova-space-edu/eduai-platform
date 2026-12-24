import assert from "node:assert/strict"
import { loadHtml } from "../lib/html-extraction"

const $ = loadHtml(`<!doctype html><title>Biblioteca &amp; MINEDUC</title>
<meta name="description" content="Ficha"><main><article class="result">
<h3><a href="/texto">Texto del estudiante</a></h3>
<img src="/portada.png" alt="Portada"><table><tr><th>OA</th><td>01</td></tr></table>
<p>Contenido <b>educativo</b>.</p><script>throw new Error("No ejecutar")</script>
<iframe src="https://invalid.example/"></iframe></article></main>`)
$("script,style,nav,footer,aside,iframe").remove()
assert.equal($("title").text(), "Biblioteca & MINEDUC")
assert.equal($("meta[name='description']").attr("content"), "Ficha")
assert.equal($("h3").find("a").first().attr("href"), "/texto")
assert.equal($("h3").closest("article, li, .item, .result, div").find("img").first().attr("src"), "/portada.png")
assert.equal($("a[href]").parent("h3").text(), "Texto del estudiante")
assert.deepEqual($("tr").find("th,td").map((_i, node) => $(node).text()).get(), ["OA", "01"])
assert.equal($("main").find("p").text(), "Contenido educativo.")
assert.equal($("script,iframe").length, 0)
assert.equal($("img").toArray().map(node => $(node).attr("alt")).join(), "Portada")
assert.equal($("missing").attr("href"), undefined)
let count=0
$("a[href]").each((_i,node)=>{assert.equal($(node).text(),"Texto del estudiante");count++})
assert.equal(count,1)
assert.equal(loadHtml("<main><p>incompleto")("main p").text(), "incompleto")
console.log("PASS: extracción HTML segura, selectores, enlaces, tablas, texto y contenido malformado")
