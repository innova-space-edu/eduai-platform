import assert from "node:assert/strict"
import {buildClawImageRequest} from "../lib/superagent/claw-image-prompt"
import {getToolByName} from "../lib/superagent/tool-registry"
import {shouldOptimizePrompt} from "../lib/image-config"
async function main(){
 const request=buildClawImageRequest("crea una imagen sobre un robot en navidad")
 assert.equal(request.style,"digital art")
 assert.equal(request.textPriority,false)
 assert.ok(request.customPrompt.includes(request.prompt))
 assert.match(request.customPrompt,/Imagen sin texto añadido/)
 assert.match(request.customPrompt,/No convertir la escena en una lámina técnica/)
 assert.equal(shouldOptimizePrompt("quality",request.customPrompt),false)
 const visual=buildClawImageRequest('Genera una infografía en vertical sobre fotosíntesis. Con título: "La fotosíntesis"')
 assert.equal(visual.style,"infographic")
 assert.equal(visual.textPriority,true)
 assert.equal(visual.width,576);assert.equal(visual.height,1024)
 assert.match(visual.customPrompt,/en español/)
 assert.ok(visual.customPrompt.includes('"La fotosíntesis"'))
 const noText=buildClawImageRequest("Genera una imagen educativa sin texto de la biología en 1:1")
 assert.equal(noText.textPriority,false);assert.equal(noText.width,noText.height)
 assert.equal(buildClawImageRequest("Crea una imagen realista de un gato").style,"realistic")
 const tool=getToolByName("generate_image")!
 const original=globalThis.fetch
 const bodies:any[]=[]
 const png="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF1sAAAAASUVORK5CYII="
 globalThis.fetch=async(url,init)=>{assert.equal(new URL(String(url)).pathname,"/api/agents/imagenes");const body=JSON.parse(String(init?.body));bodies.push(body);return Response.json({success:true,imageUrl:body.privateResult?png:"https://example.org/test.png",provider:"test",reused:!body.privateResult})}
 try{
  const normal=await tool.execute({prompt:request.prompt},"https://eduai.invalid")
  assert.equal(normal.success,true);assert.equal(normal.reused,true)
  assert.equal(bodies.length,1);assert.equal(bodies[0].style,"digital art");assert.equal(bodies[0].textPriority,false);assert.equal(bodies[0].requireStorage,true);assert.equal(shouldOptimizePrompt("quality",bodies[0].customPrompt),false)
  const secret="DOCUMENTO SINTÉTICO PRIVADO 907"
  const privateResult=await tool.execute({prompt:"Transforma este PDF en infografía",sourceContext:secret},"https://eduai.invalid")
  assert.equal(privateResult.success,true);assert.equal(bodies.length,2);assert.equal(bodies[1].privateResult,true);assert.equal(bodies[1].requireStorage,false);assert.ok(bodies[1].customPrompt.includes(secret));assert.equal(privateResult.artifacts?.[0].src,png)
 } finally {globalThis.fetch=original}
 console.log("PASS Claw image: natural brief without labels, Spanish infographic, requested format, no extra optimizer, attachment privacy")
}
main().catch(e=>{console.error(e);process.exitCode=1})
