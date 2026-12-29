import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

const require = createRequire(import.meta.url)
const router = { push() {} }
const mockSupabase = { auth: {} }
const mocks = {
  "next/link": ({ children, ...props }) => React.createElement("a", props, children),
  "next/navigation": { useRouter: () => router, usePathname: () => "/dashboard" },
  "@/lib/supabase/client": { createClient: () => mockSupabase },
  "@/components/dashboard/ClawStudyConsole": () => React.createElement("section", { "data-test-claw": true }),
  "@/components/branding/EduAIBrand": () => React.createElement("span", null, "EduAI"),
  "@/components/legal/LegalFooter": () => React.createElement("footer", { "data-test-legal": true }),
}

function loadComponent(path) {
  const source = readFileSync(path, "utf8")
  const { outputText, diagnostics } = ts.transpileModule(source, {
    fileName: path,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
    reportDiagnostics: true,
  })
  assert.equal(diagnostics.filter(d => d.category === ts.DiagnosticCategory.Error).length, 0, path)
  const module = { exports: {} }
  const componentRequire = id => Object.hasOwn(mocks, id) ? mocks[id] : require(id)
  new Function("exports", "require", "module", outputText)(module.exports, componentRequire, module)
  return module.exports.default
}

assert(existsSync("app/descargar/page.tsx"), "La ruta App debe existir")
const Dashboard = loadComponent("app/dashboard/page.tsx")
const DashboardLegalFooter = loadComponent("components/legal/DashboardLegalFooter.tsx")
const dashboard = renderToStaticMarkup(React.createElement(Dashboard))
const footer = renderToStaticMarkup(React.createElement(DashboardLegalFooter))

// Render the actual collapsed (mobile/desktop) dashboard; safe route and mocks
// replace only authentication/network-dependent integrations.
const links = [...dashboard.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map(match => match[0])
const appLinks = links.filter(link => /href="\/descargar"/.test(link))
assert.equal(appLinks.length, 1, "Debe existir un único acceso App")
const [app] = appLinks
assert.match(app, /data-eduai-header-action="app"/)
assert.match(app, /aria-label="App"/)
assert.match(app, /<span>App<\/span>/, "El texto App no debe ocultarse en móviles")
assert.match(app, /aria-hidden="true"/, "El icono es decorativo; el texto da nombre accesible")
assert(dashboard.indexOf('data-eduai-header-action="app"') < dashboard.lastIndexOf('href="/biblioteca"'), "App debe aparecer primero en los accesos superiores")
assert.match(footer, /data-test-legal/, "Conservar el pie de página legal")
assert.doesNotMatch(footer, /href="\/descargar"/, "No duplicar acceso App fuera del dashboard")
console.log("[dashboard-app] acceso App único y visible, destino y pie legal verificados en render del dashboard")
