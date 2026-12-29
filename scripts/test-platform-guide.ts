import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { guideEntries, agentGuides, spaceGuides, formatGuides, findGuide,filterGuides } from "../lib/platform-guide"
import { CREATOR_HUB_FORMATS, CREATOR_HUB_CORE_TOOLS, CREATOR_HUB_LABS } from "../components/creator-hub/catalog"
import { mathTemplates,scienceTemplates } from "../components/whiteboard/smart-math"
import GuideArtwork from "../components/platform-guide/GuideArtwork"

const catalogSource=readFileSync("app/agentes/page.tsx","utf8")
const entriesSection=catalogSource.slice(catalogSource.indexOf("const AGENTS:"),catalogSource.indexOf("// AGENT_LIBRARY_REPOSITORY_CARDS_V1"))
const canonical=[...entriesSection.matchAll(/\bid:\s*"([^"]+)"[\s\S]*?\bhref:\s*"([^"]+)"/g)].map(match=>({slug:match[1],href:match[2]}))
assert.equal(canonical.length,23)
assert.deepEqual(agentGuides.map(({slug,href})=>({slug,href})),canonical,"Every catalogue agent must be covered with its exact route")
assert.equal(formatGuides.length,23)
assert.deepEqual(formatGuides.map(({slug,href})=>({slug,href})),CREATOR_HUB_FORMATS.map(f=>({slug:"format-"+f.id,href:"/creator-hub/"+f.id})))
assert.equal(guideEntries.length,agentGuides.length+spaceGuides.length+formatGuides.length)
assert.equal(new Set(guideEntries.map(x=>x.slug)).size,guideEntries.length)
assert.equal(new Set(guideEntries.map(x=>x.artwork)).size,guideEntries.length,"each guide has an identified artwork")
assert.deepEqual(filterGuides("pizarra interactiva").some(x=>x.slug==="pizarra-interactiva"),true)
assert(filterGuides("matematica").some(x=>x.slug==="matematico"||x.slug==="pizarra-interactiva"))
assert.equal(filterGuides("zzzzzzzz-absent").length,0)
for(const tool of [...CREATOR_HUB_CORE_TOOLS,...CREATOR_HUB_LABS]){
 assert(guideEntries.some(x=>x.href===tool.href),"Missing Creator Hub tool "+tool.href)
}
for(const item of guideEntries){
 assert(/^[a-z0-9-]+$/.test(item.slug),item.slug)
 assert(findGuide(item.slug)===item)
 assert(item.description.length>30 && item.features.length>=3 && item.steps.length>=3 && item.example.length>18,item.slug)
 for(const id of item.related||[])assert(findGuide(id),"Missing related guide "+id)
 if(item.status==="restricted")assert.equal(item.href,undefined)
 else if(item.kind==="format")assert(existsSync("app/creator-hub/[format]/page.tsx"))
 else {assert(item.href && /^\/[a-z0-9/-]+$/.test(item.href),item.slug);assert(existsSync("app"+item.href+"/page.tsx"),"Missing route "+item.href)}
 const svg=renderToStaticMarkup(React.createElement(GuideArtwork,{entry:item}))
 assert(svg.includes('data-platform-artwork="'+item.slug+'"')&&svg.includes("<svg")&&svg.includes("Ilustración orientativa"),item.slug)
 assert(!/href="https?:|<script|NaN|Infinity/.test(svg),"External or malformed artwork "+item.slug)
}
assert.equal(findGuide("video-studio")?.status,"maintenance")
assert.equal(mathTemplates.length+scienceTemplates.length,70)
assert.equal(new Set([...mathTemplates,...scienceTemplates].map(([kind])=>kind)).size,70)
console.log(`PASS: ${agentGuides.length} agents, ${spaceGuides.length} spaces, ${formatGuides.length} Creator formats, 70 actual whiteboard models and ${guideEntries.length} illustrations/links verified`)
