import "server-only"
import { isLocalMathCandidate } from "./local-python"

/** Optional private service; browser-first mode does not require this deployment. */
export async function calculateOnPythonServer(message: string): Promise<{text:string;provider:string;verified:boolean}|null>{
  const endpoint=process.env.WHITEBOARD_MATH_ENGINE_URL?.trim()
  const token=process.env.WHITEBOARD_MATH_ENGINE_TOKEN?.trim()
  if(!endpoint||!token||!isLocalMathCandidate(message))return null
  try{
    const url=new URL(endpoint)
    if(url.username||url.password||url.search||url.hash||!(url.protocol==="https:"||(url.protocol==="http:"&&["localhost","127.0.0.1","[::1]"].includes(url.hostname))))return null
    const response=await fetch(url.href.replace(/\/$/,"")+"/calculate",{
      method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
      body:JSON.stringify({message}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)
    })
    if(!response.ok)return null
    const result=await response.json()
    if(typeof result?.text!=="string"||result.text.length>12000||result.provider!=="Python · SymPy servidor"||typeof result.verified!=="boolean")return null
    return result
  }catch{return null}
}
