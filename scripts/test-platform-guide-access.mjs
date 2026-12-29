// Verify the new guide exemption at the real proxy entry point, with isolated auth.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import ts from "typescript"
let authCalls=0
class TestResponse {
  constructor(body, options={}){this.body=body;this.status=options.status||200;this.headers=new Headers(options.headers)}
  static next(){return new TestResponse(null)}
  static redirect(url){return new TestResponse(null,{status:307,headers:{location:String(url)}})}
  static json(body,options){return new TestResponse(JSON.stringify(body),options)}
}
const stubs={
 "@supabase/ssr":{createServerClient:()=>({auth:{getUser:async()=>{authCalls++;return {data:{user:null}}}}})},
 "next/server":{NextResponse:TestResponse},
 "@/lib/privacy/consent-guard":{requiredPrivacyPermissionsForRoute:()=>[]},
 "@/lib/repository/public-read":{isPublicRepositoryRead:()=>false,isPublicRepositorySubmission:()=>false},
 "@/lib/family-consent/server":{createFamilyAdminClient:()=>{throw Error("Anonymous request must not access administrative data")}},
 "@/lib/family-consent/transition":{hasLegacyConsentGrace:()=>false,shouldEnforceFamilyConsent:()=>false},
}
const source=readFileSync("proxy.ts","utf8")
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}})
const module={exports:{}}
new Function("exports","require","module",outputText)(module.exports,id=>{assert(Object.hasOwn(stubs,id),id);return stubs[id]},module)
const invoke=(path,method="GET")=>module.exports.proxy({nextUrl:new URL(path,"https://example.invalid"),url:new URL(path,"https://example.invalid").href,method,headers:new Headers(),cookies:{getAll:()=>[]}})
for(const path of ["/acerca","/acerca/","/acerca/pizarra-interactiva","/acerca/claw","/acerca/creator-hub","/descargar"]){
 for(const method of ["GET","HEAD"]){
  const prev=authCalls
  assert.equal((await invoke(path,method)).status,200)
  assert.equal(authCalls,prev,"Informational route should not call auth: "+path)
 }
}
for(const [path,method] of [["/acerca","POST"],["/acerca/pizarra-interactiva","PATCH"],["/acerca/pizarra-interactiva/private","GET"],["/acerca-extra","GET"],["/acerca/AbC","GET"]]){
 const prev=authCalls
 await invoke(path,method)
 assert.equal(authCalls,prev+1,"Must not grant guide bypass: "+method+" "+path)
}
for(const path of ["/dashboard","/pizarra-interactiva","/admin","/workspace","/repositorio","/creator-hub","/formularios"]){
 const prev=authCalls,response=await invoke(path)
 assert.equal(response.status,307,path)
 assert.match(response.headers.get("location"),/\/login$/)
 assert.equal(authCalls,prev+1)
}
assert.equal((await invoke("/api/whiteboard/notebooks","GET")).status,401)
const dashboard=readFileSync("app/dashboard/page.tsx","utf8")
const download=readFileSync("app/descargar/page.tsx","utf8")
const welcome=readFileSync("components/auth/LoginWelcomeCarousel.tsx","utf8")
assert.match(dashboard,/href: "\/acerca", icon: Info, label: "Acerca de EduAI"/)
assert.match(download,/href="\/acerca"/)
assert.match(welcome,/href="\/acerca"/)
assert.match(readFileSync("components/ui/HeaderNavigationGuard.tsx","utf8"),/pathname === "\/acerca"/)
assert.match(readFileSync("components/admin/AdminIncidentBell.tsx","utf8"),/platformGuide = pathname === "\/acerca"/)
console.log("PASS: only public guide GET/HEAD skips session lookup; authenticated tools and admin remain protected; guide entry links and UI isolation verified")
