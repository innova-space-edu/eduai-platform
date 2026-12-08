import { punnett } from "./advanced-science"

export type Genotype="AA"|"Aa"|"aa"
export type Counts=[number,number,number]
export type InheritanceLab={observed:Counts;sampleSize:number;seed:number}
export const genotypes:Genotype[]=["AA","Aa","aa"]
const bounded=(v:unknown,lo:number,hi:number,fallback:number)=>typeof v==="number"&&Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):fallback
export function normalizeInheritanceLab(v:unknown):InheritanceLab|undefined{
 if(!v||typeof v!=="object")return undefined
 const x=v as Partial<InheritanceLab>,o=Array.isArray(x.observed)?x.observed:[]
 return {observed:[bounded(o[0],0,100000,0),bounded(o[1],0,100000,0),bounded(o[2],0,100000,0)],sampleSize:bounded(x.sampleSize,1,1000,100),seed:bounded(x.seed,1,2147483647,1)}
}
export function inheritanceSummary(a:number,b:number,observed:Counts){
 const {cells}=punnett(a,b),probabilities=genotypes.map(g=>cells.filter(c=>c===g).length/4) as Counts
 const total=observed.reduce((x,y)=>x+y,0),expected=probabilities.map(p=>total*p) as Counts
 const frequencies=observed.map(n=>total?n/total:0) as Counts
 const incompatible=observed.some((n,i)=>n>0&&probabilities[i]===0)
 const nonzero=expected.filter(n=>n>0),df=nonzero.length-1
 const chiSquare=total>0&&!incompatible&&df>0&&nonzero.every(n=>n>=5)?observed.reduce((sum,n,i)=>sum+(expected[i]>0?(n-expected[i])**2/expected[i]:0),0):null
 return {probabilities,total,expected,frequencies,incompatible,df,chiSquare,dominant:probabilities[0]+probabilities[1],observedDominant:total?(observed[0]+observed[1])/total:null}
}
export function simulateInheritance(a:number,b:number,size:number,seed:number){
 const cells=punnett(a,b).cells,result:Counts=[0,0,0]
 let state=bounded(seed,1,2147483647,1)
 for(let i=0;i<bounded(size,1,1000,100);i++){
 state=state*16807%2147483647
 const cell=cells[Math.floor(state/2147483647*4)]
 result[genotypes.indexOf(cell as Genotype)]++
 }
 return {observed:result,sampleSize:bounded(size,1,1000,100),seed:state}
}
export function inheritanceCSV(a:number,b:number,lab:InheritanceLab){
 const s=inheritanceSummary(a,b,lab.observed)
 return ["genotipo,observado,esperado,probabilidad_teorica,frecuencia_observada",...genotypes.map((g,i)=>[g,lab.observed[i],s.expected[i],s.probabilities[i],s.total?s.frequencies[i]:""].join(","))].join("\n")
}
