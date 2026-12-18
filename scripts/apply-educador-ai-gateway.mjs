import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const routePath = path.join(root, "app", "api", "agents", "educador", "route.ts")

if (!fs.existsSync(routePath)) throw new Error(`No se encontró ${routePath}`)

let source = fs.readFileSync(routePath, "utf8")
let changed = false

function replaceRequired(oldText, newText, label) {
  const withoutMetrics = source.replace(/^[ \t]*(?:planningGenerationCalls \+= 1|if \(![A-Za-z]+\.reused\) planningFreshResults \+= 1)\n/gm, "")
  const withoutTracking = withoutMetrics.replaceAll("messages: recordPlanningPrompt([", "messages: [").replace(/(\n[ \t]*)\]\),(\n[ \t]*capability:)/g, "$1],$2")
  if (source.includes(newText) || withoutTracking.includes(newText)) return
  if (!source.includes(oldText)) throw new Error(`[educador-ai-gateway] No se encontró ${label}`)
  source = source.replace(oldText, newText)
  changed = true
}

replaceRequired(
  'import { callAI, getEducadorModelStrategy } from "@/lib/ai-router-v4"',
  'import { getEducadorModelStrategy } from "@/lib/ai-router-v4"\nimport { runAIText } from "@/lib/ai/gateway"\nimport { assertAICapabilityAllowed } from "@/lib/ai/access-policy"',
  "import del router antiguo",
)

replaceRequired(
  '  const gKey = process.env.GEMINI_API_KEY\n  if (!gKey) return ""',
  '  const gKey = process.env.GEMINI_API_KEY_TEXT || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY\n  if (!gKey) return ""',
  "API key de búsqueda docente",
)

replaceRequired(
  '`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${gKey}`',
  '`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GOOGLE_TEXT_MODEL_PRIMARY || process.env.GEMINI_TEXT_MODEL_PRIMARY || "gemini-3.6-flash"}:generateContent?key=${gKey}`',
  "modelo de búsqueda web docente",
)

const authMarker = '  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })\n\n  const body = await req.json().catch(() => null)'
const authReplacement = `  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    await assertAICapabilityAllowed({
      supabase,
      userId: user.id,
      capability: "text",
    })
  } catch (error) {
    const typed = error instanceof Error ? error : new Error("Acceso restringido")
    const status = typeof error === "object" && error && "status" in error ? Number(error.status) || 403 : 403
    const code = typeof error === "object" && error && "code" in error ? String(error.code || "EDUAI_ACCESS_RESTRICTED") : "EDUAI_ACCESS_RESTRICTED"
    return NextResponse.json({ error: typed.message, code }, { status })
  }

  const body = await req.json().catch(() => null)`
replaceRequired(authMarker, authReplacement, "guard de acceso docente")

const suggestionOld = `      const result = await callAI(
        [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        {
          maxTokens: strategy.maxTokens,
          preferProvider: strategy.preferProvider,
          openrouterModel: strategy.openrouterModel,
        }
      )`
const suggestionNew = `      const suggestionAI = await runAIText({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        capability: "text",
        maxOutputTokens: strategy.maxTokens,
        context: {
          userId: user.id,
          module: "educador-parvularia-suggestion",
          reusePolicy: forceNewGeneration ? "never" : "exact_private",
          visibility: "private",
        },
        supabase,
      })
      const result = {
        text: suggestionAI.data,
        provider: suggestionAI.provider,
        model: suggestionAI.model,
        reused: suggestionAI.reused,
      }`
replaceRequired(suggestionOld, suggestionNew, "generación de sugerencias de parvularia")

const mainOld = `    let result = await callAI(aiMessages, {
      maxTokens: strategy.maxTokens,
      preferProvider: strategy.preferProvider,
      openrouterModel: strategy.openrouterModel,
    })`
const mainOldConst = `      const result = await callAI(aiMessages, {
        maxTokens: strategy.maxTokens,
        preferProvider: strategy.preferProvider,
        openrouterModel: strategy.openrouterModel,
      })`
const mainNew = `    const initialAI = await runAIText({
      messages: aiMessages,
      capability: isStructuredParvularia || isInstitutionalMacro || (!useCompactResourcePrompt && (sesiones > 1 || selectedOAIds.length > 1)) ? "long_context" : "text",
      maxOutputTokens: strategy.maxTokens,
      context: {
        userId: user.id,
        module: \`educador-\${outputIntent}\`,
        reusePolicy: forceNewGeneration ? "never" : "exact_private",
        visibility: "private",
      },
      supabase,
    })
    let result = {
      text: initialAI.data,
      provider: initialAI.provider,
      model: initialAI.model,
      reused: initialAI.reused,
    }`
const mainAlreadyMigrated =
  source.includes("const initialAI = await runAIText({") &&
  source.includes("module: `educador-${outputIntent}`")

if (!mainAlreadyMigrated) {
  if (source.includes(mainOldConst)) {
    source = source.replace(mainOldConst, mainNew.replace(/^    /gm, "      "))
    changed = true
  } else {
    replaceRequired(mainOld, mainNew, "generación principal de Educador")
  }
}

const parvulariaRepairOld = "        const repaired = await callAI([\n          ...aiMessages,\n          { role: \"assistant\" as const, content: truncateForPrompt(result.text, 4500) },\n          {\n            role: \"user\" as const,\n            content: `La salida anterior no cumple el JSON institucional de Educación Parvularia. Regenera desde cero SOLO como JSON válido. Debe contener EXACTAMENTE TRES jornadas en filas: 1) Exploración y experiencia principal, 2) Expresión artística y sensorial, 3) Lenguaje verbal, lectura y comunicación. Cada jornada debe completar las siete columnas, incluir Inicio/Desarrollo/Finalización y, en semanal/quincenal, una actividad para cada fecha hábil. EN TODOS LOS HORIZONTES, cada actividad del Desarrollo debe ser una oración pedagógica completa y breve de aproximadamente 100-180 caracteres de contenido: acción de los párvulos + material/estímulo/espacio + forma de exploración o mediación + propósito o respuesta observable. No uses títulos telegráficos. Respeta esta asignación de ÁMBITO, NÚCLEO, OA Y OAT por jornada:\\n${parvulariaJourneyOAContext}\\nCada ambitoNucleo debe usar exactamente el ámbito/núcleo principal y los núcleos transversales OAT asignados a su fila. Cada objetivosAprendizajes debe usar solo los OA y OAT asignados a su fila. ${parvulariaHeterogeneousDevelopmentContext ? \`Además, corrige obligatoriamente la diferenciación por edad/subnivel dentro de Desarrollo:\\n${parvulariaHeterogeneousDevelopmentContext}\\n\` : \"\"}No uses markdown, horas ni minutos. Error detectado: ${firstError instanceof Error ? firstError.message : \"formato inválido\"}`,\n          },\n        ], {\n          maxTokens: strategy.maxTokens,\n          preferProvider: strategy.preferProvider,\n          openrouterModel: strategy.openrouterModel,\n        })"
const parvulariaRepairNew = "        const parvulariaRepairAI = await runAIText({\n          messages: [\n            ...aiMessages,\n            { role: \"assistant\" as const, content: truncateForPrompt(result.text, 4500) },\n            {\n              role: \"user\" as const,\n              content: `La salida anterior no cumple el JSON institucional de Educación Parvularia. Regenera desde cero SOLO como JSON válido. Debe contener EXACTAMENTE TRES jornadas en filas y cada fila debe corresponder al núcleo, OA y OAT asignados por el docente. No fuerces una función fija de exploración, arte o lenguaje según el número de jornada. Cada jornada debe completar las siete columnas, incluir Inicio/Desarrollo/Finalización y, en semanal/quincenal, una actividad para cada fecha hábil. EN TODOS LOS HORIZONTES, cada actividad del Desarrollo debe ser una oración pedagógica completa y breve de aproximadamente 100-180 caracteres de contenido: acción de los párvulos + material/estímulo/espacio + forma de exploración o mediación + propósito o respuesta observable. No uses títulos telegráficos. Respeta esta asignación de ÁMBITO, NÚCLEO, OA Y OAT por jornada:\\n${parvulariaJourneyOAContext}\\nCada ambitoNucleo debe usar exactamente el ámbito/núcleo principal y los núcleos transversales OAT asignados a su fila. Cada objetivosAprendizajes debe usar solo los OA y OAT asignados a su fila. ${parvulariaHeterogeneousDevelopmentContext ? \`Además, corrige obligatoriamente la diferenciación por edad/subnivel dentro de Desarrollo:\\n${parvulariaHeterogeneousDevelopmentContext}\\n\` : \"\"}No uses markdown, horas ni minutos. Usa únicamente español legible, sin fragmentos corruptos ni caracteres de otras escrituras. ${parvulariaSafetyPrompt} Corrige de forma prioritaria el error detectado: ${firstError instanceof Error ? firstError.message : \"formato inválido\"}`,\n            },\n          ],\n          capability: \"long_context\",\n          maxOutputTokens: strategy.maxTokens,\n          context: {\n            userId: user.id,\n            module: \"educador-parvularia-repair\",\n            reusePolicy: forceNewGeneration ? \"never\" : \"exact_private\",\n            visibility: \"private\",\n          },\n          supabase,\n        })\n        const repaired = {\n          text: parvulariaRepairAI.data,\n          provider: parvulariaRepairAI.provider,\n          model: parvulariaRepairAI.model,\n          reused: parvulariaRepairAI.reused,\n        }"
if (!source.includes("generateParvulariaByJourney")) {
  replaceRequired(parvulariaRepairOld, parvulariaRepairNew, "reparación de planificación parvularia")
}

const institutionalRepairOld = `        const repaired = await callAI([
          ...aiMessages,
          {
            role: "user" as const,
            content: \`La salida anterior no cumplió la tabla institucional. Regenera desde cero. Debe existir una sola tabla Markdown de 4 columnas y EXACTAMENTE \${weeklyOAPlan.length} filas de semanas, una por cada entrada de la distribución, sin omitir ninguna. Mantén todos los OA asignados y no agregues secciones.\`,
          },
        ], {
          maxTokens: strategy.maxTokens,
          preferProvider: strategy.preferProvider,
          openrouterModel: strategy.openrouterModel,
        })`
const institutionalRepairNew = `        const institutionalRepairAI = await runAIText({
          messages: [
            ...aiMessages,
            {
              role: "user" as const,
              content: \`La salida anterior no cumplió la tabla institucional. Regenera desde cero. Debe existir una sola tabla Markdown de 4 columnas y EXACTAMENTE \${weeklyOAPlan.length} filas de semanas, una por cada entrada de la distribución, sin omitir ninguna. Mantén todos los OA asignados y no agregues secciones.\`,
            },
          ],
          capability: "long_context",
          maxOutputTokens: strategy.maxTokens,
          context: {
            userId: user.id,
            module: "educador-institutional-repair",
            reusePolicy: forceNewGeneration ? "never" : "exact_private",
            visibility: "private",
          },
          supabase,
        })
        const repaired = {
          text: institutionalRepairAI.data,
          provider: institutionalRepairAI.provider,
          model: institutionalRepairAI.model,
          reused: institutionalRepairAI.reused,
        }`
if (source.includes("const generateInstitutionalPlanning = async () => {")) {
  // The current path validates and retries structured blocks; the obsolete
  // full-document repair is intentionally no longer present.
  const required = [
    "institutionalOutput ? await generateInstitutionalPlanning()",
    "const ai = await runAIStructuredGateway({",
    "schema: INSTITUTIONAL_DRAFT_SCHEMA",
    "module: \"educador-institutional-batch-v2\"",
    "parseInstitutionalDraft(ai.data, batch)",
    "renderInstitutionalPlanning(",
    "inspectInstitutionalTable(result.text, weeklyOAPlan)",
  ]
  if (required.some(marker => !source.includes(marker)) || source.includes("const institutionalRepairAI =")) {
    throw new Error("[educador-ai-gateway] Contrato incompleto del cronograma institucional por bloques")
  }
} else {
  replaceRequired(institutionalRepairOld, institutionalRepairNew, "reparación de cronograma institucional")
}

const repairOld = `      const repaired = await callAI([
        ...aiMessages,
        { role: "assistant" as const, content: truncateForPrompt(result.text, 2400) },
        { role: "user" as const, content: buildRepairInstruction(planningProfile, qualityAudit) },
      ], {
        maxTokens: strategy.maxTokens,
        preferProvider: strategy.preferProvider,
        openrouterModel: strategy.openrouterModel,
      })`
const repairNew = `      const repairedAI = await runAIText({
        messages: [
          ...aiMessages,
          { role: "assistant" as const, content: truncateForPrompt(result.text, 2400) },
          { role: "user" as const, content: buildRepairInstruction(planningProfile, qualityAudit) },
        ],
        capability: "long_context",
        maxOutputTokens: strategy.maxTokens,
        context: {
          userId: user.id,
          module: "educador-quality-repair",
          reusePolicy: forceNewGeneration ? "never" : "exact_private",
          visibility: "private",
        },
        supabase,
      })
      const repaired = {
        text: repairedAI.data,
        provider: repairedAI.provider,
        model: repairedAI.model,
        reused: repairedAI.reused,
      }`
replaceRequired(repairOld, repairNew, "reparación de calidad de Educador")

if (!source.includes("generationAvoided: Boolean(result.reused)")) {
  const responseMarker = `      compactPrompt: useCompactResourcePrompt,
      _design: designSummary,`
  if (!source.includes(responseMarker)) throw new Error("[educador-ai-gateway] No se encontró metadata de respuesta")
  source = source.replace(
    responseMarker,
    `      compactPrompt: useCompactResourcePrompt,
      reused: Boolean(result.reused),
      generationAvoided: Boolean(result.reused),
      _design: designSummary,`,
  )
  changed = true
}

if (changed) {
  fs.writeFileSync(routePath, source)
  console.log("[educador-ai-gateway] Educador conectado al AI Gateway")
} else {
  console.log("[educador-ai-gateway] Educador ya estaba conectado al AI Gateway")
}

