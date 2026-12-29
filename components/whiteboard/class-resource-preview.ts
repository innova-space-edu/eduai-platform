/** Safely classify class links. Embeds are generated from allowlisted origins and identifiers only. */
export type ClassPreview = { type: "youtube" | "vimeo" | "video" | "image"; src: string }
export type ResourceKind = "imagen" | "video" | "archivo"
export function safeClassLink(value: unknown): string {
  if (typeof value !== "string" || value.length > 2048) return ""
  try {
    const url = new URL(value.trim())
    return url.protocol === "https:" && !url.username && !url.password ? url.href : ""
  } catch { return "" }
}
export function classVideoPreview(value: unknown): ClassPreview | null {
  const safe = safeClassLink(value)
  if (!safe) return null
  const url = new URL(safe)
  const host = url.hostname.toLowerCase()
  if (!url.port) {
    let id = ""
    if (host === "youtu.be") {
      id = url.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/)?.[1] || ""
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
      if (url.pathname === "/watch" && url.searchParams.getAll("v").length === 1) {
        id = url.searchParams.get("v") || ""
      } else {
        id = url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})\/?$/)?.[1] || ""
      }
    }
    if (/^[A-Za-z0-9_-]{11}$/.test(id)) {
      return {type:"youtube",src:"https://www.youtube-nocookie.com/embed/"+id}
    }
    let vimeoId = ""
    if (host === "vimeo.com" || host === "www.vimeo.com") {
      vimeoId = url.pathname.match(/^\/(\d{1,12})\/?$/)?.[1] || ""
    } else if (host === "player.vimeo.com") {
      vimeoId = url.pathname.match(/^\/video\/(\d{1,12})\/?$/)?.[1] || ""
    }
    if (vimeoId) return {type:"vimeo",src:"https://player.vimeo.com/video/"+vimeoId+"?dnt=1"}
  }
  // Video files are played in a native video element, never a third-party iframe.
  if (/\.(?:mp4|webm|ogg|ogv)$/i.test(url.pathname)) return {type:"video",src:safe}
  return null
}
export function inferClassResourceKind(value: unknown, selected: ResourceKind): ResourceKind {
  if (selected !== "archivo") return selected
  if (classVideoPreview(value)) return "video"
  const safe = safeClassLink(value)
  return safe && /\.(?:png|jpe?g|gif|webp|avif)$/i.test(new URL(safe).pathname) ? "imagen" : "archivo"
}
export function classResourcePreview(value: unknown, kind: ResourceKind): ClassPreview | null {
  const safe = safeClassLink(value)
  if (!safe) return null
  // Recognise supported links in older notebooks saved as generic files.
  const video = classVideoPreview(safe)
  if (video) return video
  if (kind === "imagen") return {type:"image",src:safe}
  return null
}
