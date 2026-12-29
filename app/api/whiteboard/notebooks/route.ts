import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import type { WhiteboardNotebook, WhiteboardPage } from "@/lib/whiteboard/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const NO_CACHE = { "Cache-Control": "no-store, max-age=0" }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function text(value: unknown, max: number, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : fallback
}

function cleanPage(value: any, index: number): WhiteboardPage | null {
  if (!value || !UUID.test(value.id)) return null
  const now = new Date().toISOString()
  return {
    id: value.id,
    title: text(value.title, 160, `Página ${index + 1}`),
    strokes: Array.isArray(value.strokes) ? value.strokes.slice(0, 900) : [],
    blocks: Array.isArray(value.blocks) ? value.blocks.slice(0, 80) : [],
    activeBlockId: typeof value.activeBlockId === "string" ? value.activeBlockId.slice(0, 120) : null,
    canvasHeight: Number.isFinite(value.canvasHeight) ? Math.max(400, Math.min(20000, Math.round(value.canvasHeight))) : 1200,
    createdAt: text(value.createdAt, 80, now),
    updatedAt: text(value.updatedAt, 80, now),
  }
}

function cleanNotebook(value: any): WhiteboardNotebook | null {
  if (!value || !UUID.test(value.id)) return null
  const pages: WhiteboardPage[] = Array.isArray(value.pages)
    ? value.pages.map(cleanPage).filter((page: WhiteboardPage | null): page is WhiteboardPage => Boolean(page)).slice(0, 80)
    : []
  if (!pages.length) return null
  const now = new Date().toISOString()
  return {
    id: value.id,
    title: text(value.title, 240, "Cuaderno sin título"),
    folder: text(value.folder, 120, "Mis cuadernos"),
    pages,
    activePageId: typeof value.activePageId === "string" && UUID.test(value.activePageId) && pages.some((page: WhiteboardPage) => page.id === value.activePageId) ? value.activePageId : pages[0].id,
    createdAt: text(value.createdAt, 80, now),
    updatedAt: now,
  }
}

async function upsertNotebook(supabase: Awaited<ReturnType<typeof createClient>>, notebook: WhiteboardNotebook) {
  const { error } = await supabase.rpc("save_whiteboard_notebook", {p_notebook:notebook})
  if(error)throw new Error("No fue posible sincronizar el cuaderno. La copia local se conserva.")
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401, headers: NO_CACHE })

    const params=new URL(request.url).searchParams,classes=params.get("folder")==="classes",offset=Math.max(0,Math.min(100000,Math.floor(Number(params.get("offset"))||0)))
    const query = supabase
      .from("whiteboard_notebooks")
      .select("id,title,active_page_id,settings,created_at,updated_at,whiteboard_pages(id)")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
    const {data,error}=await (classes?query.eq("settings->>folder","Clases EduAI").range(offset,offset+59):query.limit(60))
    if (error) throw error

    return NextResponse.json({
      hasMore:classes&&(data||[]).length===60,
      notebooks: (data || []).map((item: any) => ({
        id: item.id,
        title: item.title,
        folder: typeof item.settings?.folder === "string" && item.settings.folder.trim() ? item.settings.folder.trim() : "Mis cuadernos",
        activePageId: item.active_page_id,
        pageCount: Array.isArray(item.whiteboard_pages) ? item.whiteboard_pages.length : 0,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
      })),
    }, { headers: NO_CACHE })
  } catch (error) {
    console.error("[whiteboard/notebooks/get]", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "No fue posible cargar los cuadernos." }, { status: 500, headers: NO_CACHE })
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401, headers: NO_CACHE })
    const body = await request.json()
    if(body?.notebook?.localOwnerId&&body.notebook.localOwnerId!==user.id)return NextResponse.json({error:"Este cuaderno pertenece a otra cuenta. Se conserva la copia local."},{status:403,headers:NO_CACHE})
    const pages = body?.notebook?.pages
    if (Array.isArray(pages) && (pages.length > 80 || pages.some(page =>
      page?.strokes?.length > 900 || page?.blocks?.length > 80
    ))) {
      return NextResponse.json({
        error: "La copia local supera el límite de sincronización: 80 páginas, 900 trazos y 80 objetos por página.",
      }, { status: 422, headers: NO_CACHE })
    }
    const notebook = cleanNotebook(body?.notebook)
    if (!notebook) return NextResponse.json({ error: "El cuaderno no tiene un formato válido." }, { status: 400, headers: NO_CACHE })
    await upsertNotebook(supabase, notebook)
    return NextResponse.json({ notebook: { ...notebook, cloudSyncedAt: new Date().toISOString() } }, { headers: NO_CACHE })
  } catch (error) {
    console.error("[whiteboard/notebooks/post]", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "No fue posible guardar el cuaderno." }, { status: 500, headers: NO_CACHE })
  }
}
