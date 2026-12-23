"use client"
import {useEffect,useState} from "react"
import {usePathname} from "next/navigation"
import Link from "next/link"
type Call={id:string;caller:string;code:string;topic:string;created_at:string}
export default function IncomingCallNotice(){
 const pathname=usePathname()
 const [calls,setCalls]=useState<Call[]>([])
 const [dismissed,setDismissed]=useState<string[]>([])
 useEffect(()=>{
  if(pathname.startsWith("/collab")||pathname.startsWith("/login")){setCalls([]);return}
  let stopped=false,busy=false
  const refresh=async()=>{if(stopped||busy||document.visibilityState!=="visible")return;busy=true;try{const r=await fetch("/api/rooms?action=incoming",{cache:"no-store"});const data=r.ok?await r.json():{calls:[]};if(!stopped)setCalls(data.calls||[])}catch{}finally{busy=false}}
  void refresh();const timer=window.setInterval(refresh,5000)
  document.addEventListener("visibilitychange",refresh)
  return()=>{stopped=true;window.clearInterval(timer);document.removeEventListener("visibilitychange",refresh)}
 },[pathname])
 const call=calls.find(c=>!dismissed.includes(c.id)&&Date.now()-Date.parse(c.created_at)<60000)
 if(!call||pathname.startsWith("/collab"))return null
 return <aside role="alert" className="fixed bottom-20 left-4 z-50 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-violet-300 bg-card-theme p-4 text-main shadow-xl"><p className="font-bold">Videollamada de {call.caller}</p><p className="text-sm">{call.topic}</p><div className="mt-3 flex gap-2"><Link className="rounded-xl bg-violet-600 px-3 py-2 text-sm text-white" href={"/collab/"+encodeURIComponent(call.code)}>Abrir sala</Link><button type="button" className="rounded-xl border border-soft px-3 py-2 text-sm" onClick={()=>setDismissed(p=>[...p,call.id])}>Descartar</button></div></aside>
}
