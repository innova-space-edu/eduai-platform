/* Fixed, bounded Python; no code from the user or a model is executed. */
let enginePromise;
const base="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
async function load(){
 if(!enginePromise)enginePromise=(async()=>{
  importScripts(base+"pyodide.js");
  const py=await loadPyodide({indexURL:base});
  await py.loadPackage("sympy");
  const source=await fetch("/eduai-math-engine.py?v=1",{cache:"no-cache"});
  if(!source.ok)throw Error("Motor Python no disponible");
  await py.runPythonAsync(await source.text());
  return py;
 })().catch(error=>{enginePromise=null;throw error;});
 return enginePromise;
}
let busy=false;
self.onmessage=async({data})=>{
 const id=data?.id;
 if(busy||typeof data?.message!=="string"||data.message.length>512){self.postMessage({id,result:null});return;}
 busy=true;
 try{
  const py=await load();
  py.globals.set("math_input",data.message);
  const raw=await py.runPythonAsync("json.dumps(solve_query(math_input), ensure_ascii=False)");
  self.postMessage({id,result:JSON.parse(raw)});
 }catch{self.postMessage({id,error:"Motor local no disponible"});}
 finally{busy=false;}
};
