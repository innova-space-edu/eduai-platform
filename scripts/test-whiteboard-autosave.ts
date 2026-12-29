import assert from "node:assert/strict"
import {NotebookAutosave,NotebookSaveError} from "../components/whiteboard/notebook-autosave"
const sleep=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms))
type Snapshot={id:string;value:number}
async function main(){
 const writes:Snapshot[]=[],events:string[]=[]
 let active=0,maximum=0
 const controller=new NotebookAutosave<Snapshot>(async snapshot=>{active++;maximum=Math.max(active,maximum===0?active:maximum);await sleep(10);writes.push(snapshot);active--},(snapshot,state)=>events.push(snapshot.id+":"+snapshot.value+":"+state),[10])
 const a=controller.put({id:"a",value:1},true,200)
 const b=controller.put({id:"b",value:2},true,200)
 assert.equal(controller.isDirty("a"),true);assert.equal(controller.isDirty("b"),true)
 assert(await controller.flush("b",b));assert(await controller.flush("a",a))
 assert.equal(writes.length,2);assert.equal(maximum,1);assert.equal(controller.isDirty("a"),false);assert.equal(controller.isDirty("b"),false)
 const r1=controller.put({id:"a",value:3},true,200)
 const inFlight=controller.flush("a",r1);await sleep(2)
 const r2=controller.put({id:"a",value:4},true,200)
 assert.equal(await inFlight,false);assert(await controller.flush("a",r2))
 assert.deepEqual(writes.filter(x=>x.id==="a").map(x=>x.value),[1,3,4]);assert(!events.includes("a:3:synced"))
 assert.equal(await controller.flush("a",r1),false)
 controller.clearTimers()
 let tries=0;const recovered:string[]=[]
 const retry=new NotebookAutosave<Snapshot>(async()=>{if(++tries===1)throw new Error("offline")},(_snapshot,status)=>recovered.push(status),[5])
 const rev=retry.put({id:"r",value:5},true,200)
 assert.equal(await retry.flush("r",rev),false);assert.equal(retry.isDirty("r"),true)
 await sleep(50);assert.equal(tries,2);assert.equal(recovered.at(-1),"synced");assert.equal(retry.isDirty("r"),false)
 retry.clearTimers()
 let blocked=0;const noLoop=new NotebookAutosave<Snapshot>(async()=>{blocked++;throw new NotebookSaveError("no access",false)},()=>{},[5])
 const deny=noLoop.put({id:"n",value:6},true,200)
 assert.equal(await noLoop.flush("n",deny),false);await sleep(30);assert.equal(blocked,1)
 noLoop.clearTimers()
 console.log("PASS notebook autosave: separate tabs/books queue, serial writes, stale outcome protection, retry, no permanent-error loop")
}
main().catch(error=>{console.error(error);process.exitCode=1})
