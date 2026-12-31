import * as T from 'three';
export async function gunzip(b64){
  const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
export const rnd=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sm=t=>t*t*(3-2*t);
export const wrap=a=>{a%=Math.PI*2;return a>Math.PI?a-Math.PI*2:a<-Math.PI?a+Math.PI*2:a};
export const TL=new T.TextureLoader();
export const stat={n:0,t:0,cb:null};
export function tex(n,srgb=false,rep=true,aniso=8){
  stat.t++;const t=TL.load('tex/'+n,()=>{stat.n++;stat.cb&&stat.cb()});if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;return t}
export const img=n=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src='tex/'+n});
export function pixels(i){const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,i.width,i.height).data}
// uniformes partilhados
export const U={noite:{value:0},tempo:{value:0},molhado:{value:0}};
export class Builder{ // acumulador de geometria
  constructor(extra={}){this.p=[];this.n=[];this.i=[];this.x={};this.d=extra;for(const k in extra)this.x[k]=[]}
  v(x,y,z,nx,ny,nz,...e){this.p.push(x,y,z);this.n.push(nx,ny,nz);let k=0;for(const q in this.d){for(let j=0;j<this.d[q];j++)this.x[q].push(e[k++]||0)}return this.p.length/3-1}
  t(a,b,c){this.i.push(a,b,c)}
  geo(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));const n=new Int8Array(this.n.length);for(let i=0;i<n.length;i++)n[i]=Math.round(this.n[i]*127);g.setAttribute('normal',new T.BufferAttribute(n,3,true));
    for(const q in this.d)g.setAttribute(q,new T.Float32BufferAttribute(this.x[q],this.d[q]));g.setIndex(this.p.length/3>65535?new T.Uint32BufferAttribute(this.i,1):new T.Uint16BufferAttribute(this.i,1));return g}
}
