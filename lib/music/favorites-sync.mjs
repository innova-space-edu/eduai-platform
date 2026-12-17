/** Read a complete, counted snapshot before replacing the visible library.
 *  Any missing/duplicate page is a failure, not an empty favorites list.
 * @template T
 * @param {(start:number,end:number)=>Promise<{data:T[]|null,error?:unknown,count?:number|null}>} fetchPage
 * @param {(row:T)=>string} rowId
 * @param {number} [pageSize]
 * @returns {Promise<T[]>}
 */
export async function readCompleteFavorites(fetchPage,rowId,pageSize=250){
 const seen=new Set(),rows=[];
 let expected=null;
 for(let start=0;;start+=pageSize){
  const result=await fetchPage(start,start+pageSize-1);
  if(result.error||!Array.isArray(result.data))throw Error("No se pudo consultar la biblioteca completa");
  if(start===0){
   if(!Number.isSafeInteger(result.count)||result.count<0)throw Error("No se confirmó el total de favoritos");
   expected=result.count;
  }else if(result.count!=null&&result.count!==expected)throw Error("La biblioteca cambió durante la sincronización");
  for(const row of result.data){
   const id=rowId(row);
   if(!id||seen.has(id))throw Error("Página de favoritos inconsistente");
   seen.add(id);rows.push(row);
  }
  if(rows.length===expected)return rows;
  if(rows.length>expected||result.data.length!==pageSize)throw Error("Respuesta incompleta de favoritos");
 }
}
