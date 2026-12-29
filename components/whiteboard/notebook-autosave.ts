// A single serialized writer; each notebook owns its debounce and revision.
// A switch/new notebook never discards another book's pending snapshot.
export type NotebookSaveStatus = "local" | "saving" | "synced" | "error"
type Entry<T> = {snapshot:T;revision:number;local:boolean;attempt:number;dirty:boolean;timer?:ReturnType<typeof setTimeout>;running?:Promise<boolean>}
export class NotebookAutosave<T extends {id:string}> {
 private entries=new Map<string,Entry<T>>()
 private serial:Promise<unknown>=Promise.resolve()
 constructor(private write:(snapshot:T)=>Promise<void>, private report:(snapshot:T,status:NotebookSaveStatus,message:string)=>void, private delays=[3000,10000,30000]){}
 put(snapshot:T,local:boolean,delay=900){
  const old=this.entries.get(snapshot.id)
  if(old?.timer)clearTimeout(old.timer)
  const entry:Entry<T>={snapshot,revision:(old?.revision??0)+1,local,dirty:true,attempt:0}
  this.entries.set(snapshot.id,entry)
  this.report(snapshot,local?"local":"error",local?"":"No se pudo conservar una copia en este navegador.")
  this.schedule(entry,delay)
  return entry.revision
 }
 private schedule(entry:Entry<T>,delay:number){
  if(entry.timer)clearTimeout(entry.timer)
  entry.timer=setTimeout(()=>{entry.timer=undefined;void this.send(entry)},delay)
 }
 private current(e:Entry<T>){return this.entries.get(e.snapshot.id)===e}
 private send(entry:Entry<T>):Promise<boolean>{
  if(!this.current(entry))return Promise.resolve(false)
  if(!entry.dirty)return Promise.resolve(true)
  if(entry.running)return entry.running
  if(entry.timer){clearTimeout(entry.timer);entry.timer=undefined}
  const action=this.serial.then(async()=>{
   if(!this.current(entry))return false
   if(!entry.dirty)return true
   this.report(entry.snapshot,"saving","")
   try{
    await this.write(entry.snapshot)
    if(!this.current(entry))return false
    entry.dirty=false;this.report(entry.snapshot,"synced","");return true
   }catch(error){
    if(!this.current(entry))return false
    const message=error instanceof Error?error.message:"No se pudo sincronizar el cuaderno."
    this.report(entry.snapshot,entry.local?"local":"error",entry.local?message:message+" Tampoco se pudo guardar una copia local.")
    // Do not hammer unauthorised or invalid requests; wait for a user action.
    if(!(error instanceof NotebookSaveError)||error.retryable){const delay=this.delays[entry.attempt++];if(delay!==undefined)this.schedule(entry,delay)}
    return false
   }
  })
  entry.running=action
  this.serial=action.catch(()=>undefined)
  void action.finally(()=>{if(entry.running===action)entry.running=undefined})
  return action
 }
 flush(id:string,revision?:number){const e=this.entries.get(id);return e&&(revision===undefined||e.revision===revision)?this.send(e):Promise.resolve(false)}
 isDirty(id:string){return this.entries.get(id)?.dirty}
 isCurrent(id:string,revision:number){return this.entries.get(id)?.revision===revision}
 retryAll(){for(const e of this.entries.values())if(e.dirty){e.attempt=0;void this.send(e)}}
 clearTimers(){for(const e of this.entries.values())if(e.timer){clearTimeout(e.timer);e.timer=undefined}}
}
export class NotebookSaveError extends Error {
 constructor(message:string,readonly retryable:boolean){super(message)}
}
