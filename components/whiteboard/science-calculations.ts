export function motion(v:number,a:number,t:number){return {x:v*t+a*t*t/2,v:v+a*t}}
export function force(m:number,applied:number,opposed:number){return (applied-opposed)/m}
export function refraction(n1:number,n2:number,angle:number){const s=n1/n2*Math.sin(angle*Math.PI/180);return s>1?null:Math.asin(Math.min(1,s))*180/Math.PI}
export function circuit(v:number,r1:number,r2:number){const i=v/(r1+r2);return {i,v1:i*r1,v2:i*r2,p:v*i}}
export function reaction(h:number,o:number,progress:number){const max=Math.min(h/2,o),extent=max*progress;return {h:h-2*extent,o:o-extent,water:2*extent,limiting:Math.abs(h/2-o)<1e-9?"Proporción estequiométrica":h/2<o?"H₂":"O₂"}}
