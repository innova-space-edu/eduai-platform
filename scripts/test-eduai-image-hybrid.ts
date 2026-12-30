import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { buildEduAIImagePrompt, generateEduAIImage, EDUAI_IMAGE_MODEL, EDUAI_IMAGE_PROVIDER } from "../lib/eduai-image-hybrid"
import { providerOrder } from "../lib/image-config"

async function main() {
  const original = 'Dos botas amarillas a la izquierda. Texto exacto "LEE CADA DÍA".'
  const guide = buildEduAIImagePrompt(original, "watercolor", "three blue boots")
  assert.ok(guide.includes(original))
  assert.ok(guide.indexOf(original) < guide.indexOf("three blue boots"))
  assert.ok(guide.includes("accents"))
  assert.equal(buildEduAIImagePrompt("x", "realistic", "x").split("\n").filter(x => x === "x").length, 1)
  assert.deepEqual(providerOrder(EDUAI_IMAGE_PROVIDER, "quality"), [EDUAI_IMAGE_PROVIDER])
  for (const mode of ["fast","quality","educational"] as const) assert.ok(!providerOrder("auto",mode).includes(EDUAI_IMAGE_PROVIDER))
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF1sAAAAASUVORK5CYII="
  let calls = 0
  const signal = new AbortController().signal
  const mock: typeof fetch = async (url, options) => {
    calls++
    assert.equal(url, "https://gen.pollinations.ai/v1/images/generations")
    assert.equal(options?.signal, signal)
    const body = JSON.parse(String(options?.body))
    assert.equal(body.model, EDUAI_IMAGE_MODEL)
    assert.equal(body.prompt, guide)
    assert.equal(body.size, "1024x576")
    assert.equal(body.n, 1)
    assert.equal(body.safe, true)
    return Response.json({ model: EDUAI_IMAGE_MODEL, data: [{b64_json:png}] })
  }
  const success = await generateEduAIImage(guide,1024,576,signal,"fixture",mock)
  assert.equal(success.imageBase64, "data:image/png;base64,"+png)
  assert.equal(success.model, EDUAI_IMAGE_MODEL)
  assert.equal(calls, 1)
  const missing = await generateEduAIImage(guide,1024,576,signal,"",mock)
  assert.equal(missing.imageBase64, null)
  assert.equal(calls, 1)
  const wrong = await generateEduAIImage(guide,1024,576,signal,"fixture",async()=>Response.json({model:"different",data:[{b64_json:png}]}))
  assert.equal(wrong.imageBase64, null)
  const invalid = await generateEduAIImage(guide,1024,576,signal,"fixture",async()=>Response.json({data:[{b64_json:"not-an-image"}]}))
  assert.equal(invalid.imageBase64, null)
  let failures=0
  const error = await generateEduAIImage(guide,1024,576,signal,"fixture",async()=>{failures++;return new Response("quota",{status:429})})
  assert.equal(error.imageBase64,null)
  assert.equal(failures,1)
  assert.ok(error.error?.includes("No se sustituyó"))
  const canceled = new AbortController();cancelled(canceled)
  const none=await generateEduAIImage(guide,1024,576,canceled.signal,"fixture",mock)
  assert.equal(none.imageBase64,null)
  assert.equal(calls,1)
  const route=readFileSync("app/api/agents/imagenes/route.ts","utf8")
  assert.ok(route.includes('provider === EDUAI_IMAGE_PROVIDER ? false'))
  assert.ok(route.includes('provider === EDUAI_IMAGE_PROVIDER\n      ? buildEduAIImagePrompt'))
  assert.ok(route.includes('case EDUAI_IMAGE_PROVIDER:'))
  assert.ok(route.includes('assertAICapabilityAllowed'))
  assert.ok(readFileSync("app/image-studio/page.tsx","utf8").includes('eduai-image-hybrid'))
  assert.ok(readFileSync("lib/visual-design/eduai-adapter.ts","utf8").includes('eduai-image-hybrid'))
  console.log("PASS EDUAI Image Hybrid: fixed model, prompt priority, no auto fallback, valid bytes, failure and UI wiring")
}
function cancelled(controller: AbortController){controller.abort()}
main().catch(error=>{console.error(error);process.exitCode=1})
