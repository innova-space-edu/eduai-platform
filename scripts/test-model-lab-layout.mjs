import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const css=read("app/admin/model-lab/model-lab.module.css");
const pages=["app/admin/model-lab/page.tsx","app/admin/model-lab/playground/page.tsx"].map(read);
const workspace=read("components/admin/ModelLabWorkspace.tsx");
const chat=read("components/admin/HybridLabChat.tsx");
for(const page of pages){
  assert.match(page,/styles\.labViewport/);
  assert.doesNotMatch(page,/min-h-\[440px\]|h-\[calc\(100dvh-4rem\)\]/);
}
assert.match(workspace,/styles\.labFrame/);
assert.match(workspace,/styles\.labContent/);
assert.match(workspace,/active === "nano-lite" \? " " \+ styles\.labHybridContent/);
assert.match(css,/@media \(min-width: 1024px\) and \(min-height: 760px\)\s*\{/);
assert.match(css,/\.labViewport\s*\{\s*height: 100dvh;\s*min-height: 0;/);
assert.match(css,/\.labTextPanel\s*\{\s*flex: 1;/);
assert.match(css,/\.labChatGrid\s*\{\s*grid-template-rows: minmax\(0, 1fr\);/);
assert.match(css,/\.labHistory,\s*\.labMessages,\s*\.labImageMode\s*\{\s*overflow-y: auto;/);
assert.match(css,/\.labMode\[hidden\]\s*\{\s*display: none !important;/);
assert.match(chat,/import "katex\/dist\/katex\.min\.css";/);
assert.match(chat,/hidden=\{active!=="text"\}/);
assert.match(chat,/hidden=\{active!=="image"\}/);
assert.match(chat,/className="mt-auto shrink-0 space-y-2/);
assert.doesNotMatch(chat,/min-h-\[520px\]|max-h-\[52dvh\]/);
assert.match(css,/\.labReply :global\(\.katex-display\)\s*\{\s*overflow-x: auto;/);
console.log("PASS: Model Lab responsive viewport, reachable composer, scrollable image content, retained tabs, KaTeX");
