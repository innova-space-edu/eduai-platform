import assert from "node:assert/strict"
import {test} from "node:test"
import {classVideoPreview,classResourcePreview,inferClassResourceKind,safeClassLink} from "../components/whiteboard/class-resource-preview.ts"
import {manualClass,makeStep,createClassRun,readClassRun,resource} from "../components/whiteboard/class-session.ts"

const id="dQw4w9WgXcQ"
const yt={type:"youtube",src:"https://www.youtube-nocookie.com/embed/"+id}
test("canonical YouTube previews include mobile, shorts, live, and share links",()=>{
  for (const url of [
    "https://youtu.be/"+id+"?si=test",
    "https://www.youtube.com/watch?feature=share&v="+id,
    "https://m.youtube.com/watch?v="+id,
    "https://www.youtube.com/shorts/"+id,
    "https://www.youtube.com/live/"+id,
    "https://www.youtube-nocookie.com/embed/"+id,
  ]) assert.deepEqual(classVideoPreview(url),yt)
})
test("Vimeo video ID is isolated; external query options cannot alter embed",()=>{
  const vimeo={type:"vimeo",src:"https://player.vimeo.com/video/123456789?dnt=1"}
  assert.deepEqual(classVideoPreview("https://vimeo.com/123456789?autoplay=1"),vimeo)
  assert.deepEqual(classVideoPreview("https://player.vimeo.com/video/123456789"),vimeo)
})
test("no arbitrary iframe, credentials, host tricks, unsafe protocols, ports or malformed IDs",()=>{
  for (const url of [
    "javascript:alert(1)","data:text/html,<script>1</script>","http://youtu.be/"+id,
    "https://www.youtube.com.evil.test/watch?v="+id,"https://evil.test/?v="+id,
    "https://www.youtube.com@evil.test/watch?v="+id,"https://u:p@youtube.com/watch?v="+id,
    "https://youtube.com:444/watch?v="+id,"https://youtube.com/redirect?v="+id,
    "https://youtu.be/"+id+"/other","https://youtube.com/watch?v="+id+"&v=OTHER",
    "https://www.youtube.com/watch?v=%3Cscript%3E","https://vimeo.com.evil.test/123",
    "https://player.vimeo.com/evil/123","https://evil.test/video",
  ]) assert.equal(classVideoPreview(url),null,url)
  for(const url of ["http://example.test","https://name:pw@example.test","data:video/mp4,a","javascript:alert(1)","https://a.test/"+"x".repeat(2048)])assert.equal(safeClassLink(url),"",url)
})
test("direct videos use the native player, old generic video resources upgrade to previews",()=>{
  for(const ext of ["mp4","webm","ogg","ogv"]){
    const src="https://cdn.example.test/video."+ext+"?token=test"
    assert.deepEqual(classVideoPreview(src),{type:"video",src})
    assert.equal(inferClassResourceKind(src,"archivo"),"video")
  }
  assert.equal(classVideoPreview("https://example.test/page?file=movie.mp4"),null)
  assert.deepEqual(classResourcePreview("https://youtu.be/"+id,"archivo"),yt)
  assert.equal(inferClassResourceKind("https://youtu.be/"+id,"archivo"),"video")
  assert.equal(inferClassResourceKind("https://example.test/a.png","archivo"),"imagen")
  assert.deepEqual(classResourcePreview("https://example.test/a.jpg","imagen"),{type:"image",src:"https://example.test/a.jpg"})
  assert.equal(classResourcePreview("https://example.test/lecture","archivo"),null)
})
test("tickets are optional and existing class storage keeps text, questions, and preview links",()=>{
  const draft=manualClass()
  assert.equal(draft.steps.some(s=>s.kind.startsWith("ticket")),false)
  const run=createClassRun(draft,"teacher",["i","d","c"],"2026-12-29T13:00:00Z")
  const link=resource("Video","https://youtu.be/"+id,"video")
  assert.ok(link)
  run.steps.unshift(makeStep({kind:"ticket-entrada",title:"Ticket de entrada",body:"Piensa y explica.",question:"¿Qué observas?\n¿Por qué?",answer:"Respuesta de ejemplo",minutes:2,resources:[link]},"entry"))
  run.steps.push(makeStep({kind:"ticket-salida",title:"Ticket de salida",body:"Escribe una conclusión.",question:"¿Qué aprendimos?",answer:"",minutes:2,resources:[]},"exit"))
  const loaded=readClassRun(JSON.parse(JSON.stringify(run)),run.steps.map(s=>s.id))
  assert.equal(loaded?.steps[0].body,"Piensa y explica.")
  assert.equal(loaded?.steps[0].question,"¿Qué observas?\n¿Por qué?")
  assert.equal(loaded?.steps[0].revealed,false)
  assert.deepEqual(classResourcePreview(loaded?.steps[0].resources[0].url,"video"),yt)
  assert.equal(loaded?.steps.at(-1)?.kind,"ticket-salida")
  assert.equal(loaded?.steps.at(-1)?.question,"¿Qué aprendimos?")
})
