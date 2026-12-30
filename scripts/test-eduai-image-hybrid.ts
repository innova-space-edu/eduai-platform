import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { buildEduAIImagePrompt, generateEduAIImage, generateOpenRouterEduAIImage, EDUAI_IMAGE_MODEL, EDUAI_IMAGE_FREE_MODEL } from "../lib/eduai-image-hybrid"

async function main() {
  const original = 'Dos botas amarillas a la izquierda. Texto exacto "LEE CADA DÍA".'
  const guide = buildEduAIImagePrompt(original, "watercolor", "three blue boots")
  assert.ok(guide.includes(original))
  assert.ok(guide.indexOf(original) < guide.indexOf("three blue boots"))
  assert.ok(guide.includes("accents"))
  assert.equal(buildEduAIImagePrompt("x", "realistic", "x").split("\n").filter(x => x === "x").length, 1)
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
    assert.equal(body.seed,17)
    return Response.json({ model: EDUAI_IMAGE_MODEL, data: [{b64_json:png}] })
  }
  const success = await generateEduAIImage(guide,1024,576,signal,"fixture",mock,17)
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
  const authFail=await generateEduAIImage(guide,768,768,signal,"fixture",async()=>new Response("rejected",{status:401}),17)
  assert.equal(authFail.providerStatus,401)
  assert.ok(authFail.error?.includes("credencial"))
  let openCalls=0
  const mockOpen:typeof fetch=async(url,options)=>{openCalls++;assert.equal(url,"https://openrouter.ai/api/v1/images");const b=JSON.parse(String(options?.body));assert.equal(b.model,EDUAI_IMAGE_FREE_MODEL);assert.equal(b.seed,17);assert.equal(b.size,"768x768");assert.equal(b.provider.allow_fallbacks,false);assert.equal(b.provider.max_price.image,0);return Response.json({model:EDUAI_IMAGE_FREE_MODEL,data:[{b64_json:png}],usage:{cost:0}})}
  const free=await generateOpenRouterEduAIImage(guide,17,"openrouter-free",false,signal,["fixture"],mockOpen)
  assert.equal(free.imageBase64,"data:image/png;base64,"+png)
  assert.equal(free.costUsd,0)
  const noPaid=await generateOpenRouterEduAIImage(guide,17,"openrouter-paid",false,signal,["fixture"],mockOpen)
  assert.equal(noPaid.imageBase64,null);assert.equal(openCalls,1)
  const missingFree=await generateOpenRouterEduAIImage(guide,17,"openrouter-free",false,signal,["fixture"],async()=>{openCalls++;return new Response("no endpoint",{status:404})})
  assert.equal(missingFree.imageBase64,null);assert.equal(openCalls,2);assert.ok(missingFree.error?.includes("Ninguna ruta de pago"))
  const paid=await generateOpenRouterEduAIImage(guide,17,"openrouter-paid",true,signal,["fixture"],async(url,opt)=>{openCalls++;const b=JSON.parse(String(opt?.body));assert.equal(b.model,EDUAI_IMAGE_MODEL);assert.equal(b.provider.only[0],"black-forest-labs");assert.equal(b.provider.allow_fallbacks,false);assert.equal(b.provider.max_price.image,0.014);return Response.json({model:EDUAI_IMAGE_MODEL,data:[{b64_json:png}],usage:{cost:0.014}})})
  assert.equal(paid.costUsd,0.014);assert.equal(openCalls,3)
  const retryAuth=await generateOpenRouterEduAIImage(guide,17,"openrouter-free",false,signal,["bad","good"],async(url,opt)=>{const headers=opt?.headers as Record<string,string>;return headers.Authorization.endsWith("bad")?new Response("invalid",{status:401}):Response.json({model:EDUAI_IMAGE_FREE_MODEL,data:[{b64_json:png}]})})
  assert.ok(retryAuth.imageBase64)
  let forbiddenCalls=0
  const forbidden=await generateOpenRouterEduAIImage(guide,17,"openrouter-free",false,signal,["bad","good"],async()=>{forbiddenCalls++;return new Response("forbidden",{status:403})})
  assert.equal(forbidden.imageBase64,null);assert.equal(forbiddenCalls,1)
  const route=readFileSync("lib/ai/model-lab/image-lab-handler.ts","utf8")
  assert.ok(route.includes('auth.auth.getUser()'))
  assert.ok(route.includes('from("admin_emails")'))
  assert.ok(route.includes('assertAICapabilityAllowed'))
  assert.ok(route.includes('legalOrigin(req)'))
  assert.ok(route.includes('generateEduAIImage(submittedPrompt,768,768'))
  assert.ok(route.includes('host==="openrouter-paid"&&!confirmPaid'))
  assert.ok(readFileSync('components/admin/ImageHybridLab.tsx','utf8').includes('Autorizo esta única generación'))
  assert.ok(route.includes('Cache-Control":"private, no-store'))
  assert.ok(!readFileSync("app/api/agents/imagenes/route.ts","utf8").includes("eduai-image-hybrid"))
  assert.ok(!readFileSync("app/image-studio/page.tsx","utf8").includes("eduai-image-hybrid"))
  const chat=readFileSync("components/admin/HybridLabChat.tsx","utf8")
  assert.ok(chat.includes("<TextHybridLabChat/>"))
  assert.ok(chat.includes("<ImageHybridLab/>"))
  assert.ok(readFileSync("proxy.ts","utf8").includes('"__model_lab_image__":        { limit: 3'))
  const shared=readFileSync("app/api/admin/model-lab-hybrid/route.ts","utf8")
  assert.ok(shared.includes('searchParams.get("engine")==="image") return getImageLab()'))
  assert.ok(shared.includes('searchParams.get("engine")==="image") return postImageLab(req)'))
  assert.ok(readFileSync("components/admin/ImageHybridLab.tsx","utf8").includes("/api/admin/model-lab-hybrid?engine=image"))
  console.log("PASS EDUAI Image Hybrid: fixed model, prompt priority, private lab only, valid bytes, failure and UI wiring")
}
function cancelled(controller: AbortController){controller.abort()}
main().catch(error=>{console.error(error);process.exitCode=1})
