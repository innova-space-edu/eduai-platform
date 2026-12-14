export type NotebookView={book:string;page:string;mode:"notebook"|"class";locked:boolean}
const safeId=(s:unknown)=>typeof s==="string"&&/^[A-Za-z0-9_-]{1,120}$/.test(s)?s:""
export function readNotebookView(search:string):NotebookView{
 const p=new URLSearchParams(search)
 const mode=p.get("mode")==="class"||(!p.has("mode")&&!!p.get("classNotebook"))?"class":"notebook"
 return {book:safeId(p.get("book")||p.get("classNotebook")),page:safeId(p.get("page")),mode,locked:mode==="class"&&p.get("locked")==="1"}
}
function viewParams(view:NotebookView){
 const p=new URLSearchParams(),book=safeId(view.book),page=safeId(view.page)
 if(book)p.set("book",book)
 if(book&&page)p.set("page",page)
 p.set("mode",view.mode==="class"?"class":"notebook")
 if(view.mode==="class"&&view.locked)p.set("locked","1")
 return p
}
export const notebookHref=(view:NotebookView)=>"/pizarra-interactiva?"+viewParams(view)
export function chemistryHref(view:NotebookView,resume=false){const p=viewParams(view);if(resume)p.set("resume","1");return "/terminal-quimica?"+p}
export function journalHref(view:NotebookView,fromLab=false){
 const p=viewParams(view)
 if(view.book)p.set("notebook",safeId(view.book))
 if(fromLab)p.set("from","lab")
 return "/pizarra-interactiva/bitacora?"+p
}
export const classHistoryHref=(view:NotebookView)=>"/pizarra-interactiva/clases?"+viewParams(view)
export function journalReturnHref(search:string){
 const p=new URLSearchParams(search),view=readNotebookView(search)
 return p.get("from")==="lab"?chemistryHref(view,true):notebookHref(view)
}
export function resolveNotebookView(view:NotebookView,book:{id:string;activePageId:string;pages:{id:string}[];classRun?:{steps:{id:string}[]}}):NotebookView{
 const mode=view.mode==="class"&&book.classRun?"class":"notebook"
 const allowed=mode==="class"?book.classRun!.steps.map(s=>s.id):book.pages.map(p=>p.id)
 const requested=view.book===book.id?view.page:""
 const page=allowed.includes(requested)?requested:allowed.includes(book.activePageId)?book.activePageId:allowed[0]||book.pages[0]?.id||""
 return {book:book.id,page,mode,locked:mode==="class"&&view.locked}
}
// Explicit reverse navigation avoids traversing the browser history back into a child screen.
export function replaceDestination(href:string){window.location.replace(href)}
