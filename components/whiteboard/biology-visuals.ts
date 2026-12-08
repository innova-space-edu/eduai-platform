export type BiologyStyle="schematic"|"realistic"|"detailed"
export const biologyStyleKinds=new Set<string>(["cell","osmosis","mitosis","meiosis","dna","punnett","heart","lung","neuron","digestion","skeleton","photosynthesis","respiration","cell-space","heart-space"])
export function normalizeBiologyStyle(value:unknown):BiologyStyle|undefined{return value==="schematic"||value==="realistic"||value==="detailed"?value:undefined}
