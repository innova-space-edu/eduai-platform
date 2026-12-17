import test from "node:test";
import assert from "node:assert/strict";
import {readCompleteFavorites} from "../lib/music/favorites-sync.mjs";
const id=r=>r.track_id;
const rows=Array.from({length:1234},(_,i)=>({track_id:"song-"+i,track:{title:"Song "+i}}));
test("all favorites beyond API page limit, including final page",async()=>{
 const read=(start,end)=>Promise.resolve({data:rows.slice(start,end+1),count:rows.length});
 const complete=await readCompleteFavorites(read,id);
 assert.deepEqual(complete,rows);
});
test("empty confirmed library and partial failure are distinguishable",async()=>{
 assert.deepEqual(await readCompleteFavorites(async()=>({data:[],count:0}),id),[]);
 await assert.rejects(readCompleteFavorites(async()=>({data:rows.slice(0,20),count:99}),id));
 await assert.rejects(readCompleteFavorites(async()=>({data:[],count:null}),id));
});
test("later page error, duplicate or count change cannot replace local state",async()=>{
 for(const page of [{data:null,error:"network",count:1234},{data:rows.slice(0,250),count:1234},{data:rows.slice(250,500),count:1233}]){
  await assert.rejects(readCompleteFavorites(async(start)=>start===0?{data:rows.slice(0,250),count:1234}:page,id));
 }
});
