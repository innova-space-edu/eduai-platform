import type { MathModel } from "./smart-math"

// A bounded parser: no eval, Function, property access, assignment or arbitrary identifiers.
export function compileMathExpression(input:string,allowY=true):(x:number,y?:number)=>number {
 const source=input.toLowerCase().replace(/\s+/g,"").replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/²/g,"^2").replace(/³/g,"^3").replace(/sen/g,"sin")
 if(!source||source.length>160)throw Error("Expresión demasiado extensa o vacía.")
 const rawTokens=source.match(/\d+(?:\.\d+)?|\.\d+|[a-z]+|[+\-*/^()]/g)||[]
 if(rawTokens.join("")!==source||rawTokens.length>100)throw Error("Símbolo no admitido.")
 const tokens:string[]=[]
 for(const token of rawTokens){const prev=tokens.at(-1);if(prev&&(/^(?:[0-9.]|x$|y$|pi$|\)$)/.test(prev))&&(/^(?:x$|y$|pi$|\(|sin$|cos$|tan$|sqrt$|abs$|exp$|log$)/.test(token)||prev===")"&&/^[0-9.]/.test(token)))tokens.push("*");tokens.push(token)}
 let i=0
 type Fn=(x:number,y:number)=>number
 const functions:Record<string,(n:number)=>number>={sin:Math.sin,cos:Math.cos,tan:Math.tan,sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp,log:Math.log}
 function primary(depth:number):Fn {
  if(depth>20)throw Error("Expresión demasiado profunda.")
  const token=tokens[i++]
  if(token==="("){const fn=expr(0,depth+1);if(tokens[i++]!==")")throw Error("Falta cerrar paréntesis.");return fn}
  if(token==="+"||token==="-"){const fn=expr(3,depth+1);return (x,y)=>token==="-"?-fn(x,y):fn(x,y)}
  if(token==="x")return x=>x
  if(token==="y"&&allowY)return (_,y)=>y
  if(token==="pi")return ()=>Math.PI
  if(token&&/^(?:\d|\.)/.test(token)){const n=Number(token);if(!Number.isFinite(n))throw Error("Número inválido.");return ()=>n}
  if(token&&Object.hasOwn(functions,token)){if(tokens[i++]!=="(")throw Error("Usa paréntesis en las funciones.");const fn=expr(0,depth+1);if(tokens[i++]!==")")throw Error("Falta cerrar paréntesis.");return(x,y)=>functions[token](fn(x,y))}
  throw Error("Expresión no admitida.")
 }
 function expr(min:number,depth:number):Fn {
  let left=primary(depth)
  while(i<tokens.length){
   const op=tokens[i],precedence=op==="+"||op==="-"?1:op==="*"||op==="/"?2:op==="^"?3:0
   if(!precedence||precedence<min)break
   i++;const right=expr(precedence+(op==="^"?0:1),depth+1),prev=left
   left=(x,y)=>{const a=prev(x,y),b=right(x,y);switch(op){case "+":return a+b;case "-":return a-b;case "*":return a*b;case "/":return a/b;default:return Math.abs(b)>100?NaN:Math.pow(a,b)}}
  }
  return left
 }
 const fn=expr(0,0)
 if(i!==tokens.length)throw Error("Expresión incompleta.")
 return(x,y=0)=>fn(x,y)
}
const clean=(s:string)=>s.trim().replace(/\\(?:left|right)/g,"").replace(/\\(?:cdot|times)/g,"*").replace(/\\div/g,"/").replace(/\\sin/g,"sin").replace(/\\cos/g,"cos").replace(/\^\{([23])\}/g,"^$1").replace(/²/g,"^2").replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/\s+/g,"").replace(/^\$|\$$/g,"")
// Accept only unambiguous degree <= 2 terms. Never fit coefficients from sampled values.
export function polynomial(value:string):[number,number,number]|null{
 if(!value||value.length>100||!/^[0-9x.+\-*^]+$/.test(value))return null
 const terms=value.match(/[+-]?[^+-]+/g)||[]
 if(terms.join("")!==value)return null
 const coefficients:[number,number,number]=[0,0,0]
 for(const term of terms){
  const m=/^([+-]?)(?:(\d+(?:\.\d+)?|\.\d+)?\*?x(?:\^([12]))?|(\d+(?:\.\d+)?|\.\d+))$/.exec(term)
  if(!m)return null
  const degree=m[4]!==undefined?0:Number(m[3]||1),n=Number(m[4]??m[2]??1)*(m[1]==="-"?-1:1)
  coefficients[degree]+=n
 }
 return coefficients.every(Number.isFinite)?coefficients:null
}
function fractionLiteral(raw:string):[number,number]|null{
 const match=/^([+-]?\d+)\/([+-]?\d+)$/.exec(raw)
 if(!match)return null
 const a=Number(match[1]),b=Number(match[2])
 if(!b||Math.abs(a)>20||Math.abs(b)>20)return null
 return [a*Math.sign(b),Math.abs(b)]
}
function systemRow(raw:string):[number,number,number]|null{
 const sides=raw.split("=");if(sides.length!==2||!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(sides[1]))return null
 const terms=sides[0].match(/[+-]?[^+-]+/g)||[]
 if(terms.join("")!==sides[0])return null
 let a=0,b=0
 for(const term of terms){const m=/^([+-]?)(?:(\d+(?:\.\d+)?|\.\d+)\*?)?([xy])$/.exec(term);if(!m)return null;const n=Number(m[2]??1)*(m[1]==="-"?-1:1);if(m[3]==="x")a+=n;else b+=n}
 const c=Number(sides[1]);return [a,b,c].every(v=>Number.isFinite(v)&&Math.abs(v)<=20)?[a,b,c]:null
}
export function expressionModel(raw:string):MathModel|null{
 const cases=raw.trim().replace(/^\$+|\$+$/g,"")
 const systemLatex=/^\\begin\{(?:cases|aligned)\}([\s\S]+)\\end\{(?:cases|aligned)\}$/.exec(cases)
 const prepared=systemLatex?systemLatex[1].replace(/\\\\/g,";").replace(/&/g,""):raw
 const s=clean(prepared).toLowerCase().replace(/\\frac\{([+-]?\d+)\}\{([+-]?\d+)\}/g,"($1/$2)")
 if(!s||s.length>120)return null
 const base={a:0,b:0,c:0,d:0,operation:"+" as const}
 const supported=(m:MathModel)=>[m.a,m.b,m.c,m.d].every(n=>Number.isFinite(n)&&Math.abs(n)<=20)?m:null
 const rows=s.split(";")
 if(rows.length===2){const l=systemRow(rows[0]),r=systemRow(rows[1]);return l&&r?{...base,type:"system",a:l[0],b:l[1],c:l[2],d:r[0],e:r[1],f:r[2]}:null}
 const single=/^\(([+-]?\d+\/[+-]?\d+)\)$/.exec(s)
 if(single){const l=fractionLiteral(single[1]);return l?{...base,type:"fraction-op",a:l[0],b:l[1],c:0,d:1}:null}
 const frac=/^\(?([+-]?\d+\/[+-]?\d+)\)?([+\-*\/])\(?([+-]?\d+\/[+-]?\d+)\)?$/.exec(s)
 if(frac){if(frac[2]==="/"&&!/^\([^()]+\)\/\([^()]+\)$/.test(s))return null;const l=fractionLiteral(frac[1]),r=fractionLiteral(frac[3]);const ops={"+":"+","-":"-","*":"×","/":"÷"} as const;return l&&r?{...base,type:"fraction-op",a:l[0],b:l[1],c:r[0],d:r[1],operation:ops[frac[2] as keyof typeof ops]}:null}
 const fn=/^(?:y|f\(x\))=(.+)$/.exec(s)
 if(fn){
  const p=polynomial(fn[1])
  if(!p){try{compileMathExpression(fn[1],false);return {...base,type:"function",a:6,b:6,expression:fn[1]}}catch{return null}}
  return supported(p[2]!==0?{...base,type:"quadratic",a:p[2],b:p[1],c:p[0]}:{...base,type:"linear",a:p[1],b:p[0]})
 }
 if(s.includes("=")){
  const sides=s.split("=");if(sides.length!==2)return null
  const l=polynomial(sides[0]),r=polynomial(sides[1]);if(!l||!r||l[2]!==r[2])return null
  return supported({...base,type:"equation",a:l[1]-r[1],b:l[0],c:r[0]})
 }
 const arithmetic=/^([+-]?\d+(?:\.\d+)?)([+\-*/])([+-]?\d+(?:\.\d+)?)$/.exec(s)
 if(arithmetic){const ops={"+":"+","-":"-","*":"×","/":"÷"} as const;return supported({...base,type:"arithmetic",a:Number(arithmetic[1]),b:Number(arithmetic[3]),operation:ops[arithmetic[2] as keyof typeof ops]})}
 return null
}

export function editableFormula(m:MathModel):string|null{
 const signed=(n:number)=>n<0?String(n):"+"+n
 const op=m.operation==="×"?"*":m.operation==="÷"?"/":m.operation
 switch(m.type){
 case "function":return "y="+(m.expression||"sin(x)")
 case "linear":return "y="+m.a+"x"+signed(m.b)
 case "quadratic":return "y="+m.a+"x^2"+signed(m.b)+"x"+signed(m.c)
 case "equation":return m.a+"x"+signed(m.b)+"="+m.c
 case "system":return m.a+"x"+signed(m.b)+"y="+m.c+";"+m.d+"x"+signed(m.e??0)+"y="+(m.f??0)
 case "arithmetic":return m.a+op+m.b
 case "fraction-op":return "("+m.a+"/"+m.b+")"+op+"("+m.c+"/"+m.d+")"
 default:return null
 }
}
export function editFormulaModel(old:MathModel,raw:string):MathModel|null{
 const next=expressionModel(raw)
 if(!next)return null
 if(old.type==="function"&&next.type==="function")return {...next,a:old.a,b:old.b}
 return next
}
