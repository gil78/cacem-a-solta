// Terreno, estradas, passeios, viadutos, ribeira
import * as T from 'three';import{gunzip,tex,U,Builder,clamp}from'./util.js';
export const CS=5,X0=-1260,Z0=-1055,NX=504,NZ=404,X1=X0+NX*CS,Z1=Z0+NZ*CS;
let G,NG;export const CL=new Uint8Array((X1-X0)*(Z1-Z0));   // 1 asfalto 2 passeio 3 pedonal
const un16=(u,off,n)=>{const o=new Int32Array(n),h=u.length/2;let s=0;for(let i=0;i<n;i++){s+=u[off+i]|u[h+off+i]<<8;o[i]=s&65535}return o};
export function H(x,z){let fx=(x-X0)/CS,fz=(z-Z0)/CS;fx=fx<0?0:fx>NX-1e-4?NX-1e-4:fx;fz=fz<0?0:fz>NZ-1e-4?NZ-1e-4:fz;const i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*(NX+1)+i,a=G[k],b=G[k+1],c=G[k+NX+1],d=G[k+NX+2];
  return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
export function Nn(x,z,o){const e=2.5,a=H(x-e,z)-H(x+e,z),b=H(x,z-e)-H(x,z+e);return o.set(a,2*e,b).normalize()}
// triângulos de passeio por célula do relevo, para saber ao certo onde o passeio começa
let PF=null;const PT=new Map;function passeio(x,z){const i=(x-X0)/CS|0,j=(z-Z0)/CS|0;if(x<X0||z<Z0||i>=NX||j>=NZ)return false;const c=j*NX+i,u=(x-X0)/CS-i,v=(z-Z0)/CS-j;if(PF[u+v<=1?c:c+NX*NZ]==2)return true;const L=PT.get(c);if(L)for(let k=0;k<L.length;k+=6){const a=(L[k+2]-L[k])*(z-L[k+1])-(L[k+3]-L[k+1])*(x-L[k]),b=(L[k+4]-L[k+2])*(z-L[k+3])-(L[k+5]-L[k+3])*(x-L[k+2]),d=(L[k]-L[k+4])*(z-L[k+5])-(L[k+1]-L[k+5])*(x-L[k+4]);if(a>=-1e-3&&b>=-1e-3&&d>=-1e-3||a<=1e-3&&b<=1e-3&&d<=1e-3)return true}return false}
export const classe=(x,z)=>{const i=x-X0|0,j=z-Z0|0;return i<0||j<0||i>=X1-X0||j>=Z1-Z0?0:CL[j*(X1-X0)+i]};
// tabuleiros de pontes
const dk=new Map,kk=(x,z)=>(x>>5)*4096+(z>>5);
// pisos interiores (lojas)
const pis=new Map;export const PISOS=[];export function novoPiso(m,ux,uz,nx,nz,hw,d,y){const o={m,ux,uz,nx,nz,hw,d,y},v=new Set;PISOS.push(o);for(const u of[-hw,hw])for(const w of[0,d]){const k=kk(Math.floor(m[0]+ux*u-nx*w),Math.floor(m[1]+uz*u-nz*w));if(!v.has(k)){v.add(k);pis.has(k)||pis.set(k,[]);pis.get(k).push(o)}}}
export const ganchos=[]; // pisos sobrepostos (estação): f(x,z,yr) devolve altura ou null
export function alturaEm(x,z,yr=1e9){for(const f of ganchos){const y=f(x,z,yr);if(y!=null)return y}const S=pis.get(kk(Math.floor(x),Math.floor(z)));if(S)for(const o of S){const dx=x-o.m[0],dz=z-o.m[1],w=-(dx*o.nx+dz*o.nz);if(w>-.12&&w<o.d+.05&&Math.abs(dx*o.ux+dz*o.uz)<o.hw&&yr>o.y-1.2)return o.y}let y=H(x,z);if(passeio(x,z))y+=.13;const L=dk.get(kk(Math.floor(x),Math.floor(z)));if(L)for(const s of L){const dx=s[3]-s[0],dz=s[5]-s[2],l=dx*dx+dz*dz;let t=((x-s[0])*dx+(z-s[2])*dz)/l;if(t<-.05||t>1.05)continue;const d=Math.abs((x-s[0])*dz-(z-s[2])*dx)/Math.sqrt(l);if(d<s[6]+.9){const h=s[1]+(s[4]-s[1])*t;if(h>y&&h<yr+1.3)y=h}}return y}
const COMUM=`varying vec3 vW;varying vec3 vNW;`;
function chaoMat(frag,un,rough=.95){
  const m=new T.MeshStandardMaterial({roughness:rough});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,un,{uMol:U.molhado,uRu:{value:RU}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+COMUM).replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vNW=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+COMUM+'uniform float uMol;uniform sampler2D uRu;vec3 nT;float rgh;\n'+frag.dec).replace('#include <color_fragment>','{vec2 q=vW.xz-vec2(34.94,117.8233);q=vec2(dot(q,vec2(-.3172684564,-.9483357668)),dot(q,vec2(.9483357668,-.3172684564)));if(q.x>-12.3&&q.x<16.3&&q.y>-2.9&&q.y<26.3||q.x>-10.3&&q.x<12.3&&q.y>-9.4&&q.y<=-2.9||q.x>-10.5&&q.x<-3.5&&q.y>=26.3&&q.y<41.)discard;}\n'+frag.cor)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(rgh,rgh*.35,uMol);')
    .replace('#include <normal_fragment_maps>','{float ds=1.-smoothstep(40.,140.,length(vViewPosition));vec3 nw=normalize(vNW);nw=normalize(nw+vec3(nT.x,0.,-nT.y)*ds);normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}')};
  m.customProgramCacheKey=()=>frag.k;return m}
let RU;
export async function carregarChao(scene,D,graf,obj){
  RU=tex('ruido.jpg');
  const R={};for(const k in D)R[k]=await gunzip(D[k]);
  {const n=(NX+1)*(NZ+1),h=R.h.length/2;G=new Float32Array(n);for(let j=0;j<=NZ;j++){let s=0;for(let i=0;i<=NX;i++){const k=j*(NX+1)+i;s=(s+(R.h[k]|R.h[h+k]<<8))&65535;G[k]=s/100}}
  NG=new Float32Array(n*3);const v=new T.Vector3;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){Nn(X0+i*CS,Z0+j*CS,v);NG.set([v.x,v.y,v.z],(j*(NX+1)+i)*3)}}
  const full=PF=R.full,NC=NX*NZ,CH=50,cx=Math.ceil(NX/CH),cz=Math.ceil(NZ/CH);
  const nrm=(x,z,o)=>{let fx=clamp((x-X0)/CS,0,NX-1e-4),fz=clamp((z-Z0)/CS,0,NZ-1e-4),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=(j*(NX+1)+i)*3,k2=k+(NX+1)*3;for(let a=0;a<3;a++)o[a]=(NG[k+a]*(1-u)+NG[k+3+a]*u)*(1-v)+(NG[k2+a]*(1-u)+NG[k2+3+a]*u)*v};
  const T1=(n,s)=>tex(n+'.jpg',s);
  const mats=[chaoMat({k:'terra',dec:`uniform sampler2D uSp,uA,uB,uC,uAn,uBn,uCn;`,cor:`{vec2 sp=vec2((vW.x+1260.)/2520.,1.-(vW.z+1055.)/2020.);vec3 s=texture2D(uSp,sp).rgb;vec3 r1=texture2D(uRu,vW.xz/90.).rgb,r2=texture2D(uRu,vW.xz/11.).rgb;s=clamp(s+(r2.r-.5)*.5*step(.03,s)*step(s,vec3(.97)),0.,1.);s/=max(.001,s.r+s.g+s.b);
vec2 u=vW.xz/3.1,u2=vW.xz/2.3+.37;vec3 a=mix(texture2D(uA,u).rgb,texture2D(uA,u*.23).rgb,.35),b=mix(texture2D(uB,u2).rgb,texture2D(uB,u2*.19).rgb,.4),c=texture2D(uC,vW.xz/4.).rgb;
a*=mix(vec3(.85,.9,.8),vec3(1.25,1.15,1.),r1.g);b*=mix(vec3(.8),vec3(1.2,1.1,1.),r1.b);c=mix(c,vec3(dot(c,vec3(.33))),.4)*mix(vec3(.55),vec3(.82,.81,.78),r1.r)*mix(.85,1.1,r2.g);
float sl=smoothstep(.86,.70,normalize(vNW).y);b=mix(b,vec3(.34,.27,.19)*(.7+r2.b*.6),sl*.7);
diffuseColor.rgb=a*s.r+b*s.g+c*s.b;nT=((texture2D(uAn,u).xyz*2.-1.)*s.r+(texture2D(uBn,u2).xyz*2.-1.)*s.g+(texture2D(uCn,vW.xz/4.).xyz*2.-1.)*s.b)*.7;rgh=.95;}`},{uSp:{value:tex('splat.png',false,false)},uA:{value:T1('relva',true)},uB:{value:T1('mato',true)},uC:{value:T1('betao',true)},uAn:{value:T1('relva_n')},uBn:{value:T1('mato_n')},uCn:{value:T1('betao_n')}}),
  chaoMat({k:'asf',dec:`uniform sampler2D uA,uAn;`,cor:`{vec2 u=vW.xz/7.;vec3 r1=texture2D(uRu,vW.xz/70.).rgb,r2=texture2D(uRu,vW.zx/19.).rgb;vec3 a=texture2D(uA,u).rgb;diffuseColor.rgb=vec3(dot(a,vec3(.33)))*mix(vec3(.40,.405,.42),vec3(.72,.72,.725),r1.r*.7+r2.g*.35);nT=(texture2D(uAn,u).xyz*2.-1.)*.55;rgh=.90-.12*r2.b;float po=smoothstep(.60,.70,r1.g+.12*r2.r)*uMol;rgh=mix(rgh,.08,po);nT*=1.-po;diffuseColor.rgb*=1.-.35*uMol;}`},{uA:{value:T1('asfalto',true)},uAn:{value:T1('asfalto_n')}}),
  chaoMat({k:'calc',dec:`uniform sampler2D uA,uAn;`,cor:`{vec2 u=vW.xz/2.;vec3 r1=texture2D(uRu,vW.xz/43.).rgb,r2=texture2D(uRu,vW.zx/7.).rgb;vec3 a=texture2D(uA,u).rgb;diffuseColor.rgb=a*mix(vec3(.66,.65,.62),vec3(1.05),r1.r*.6+r2.g*.45);nT=(texture2D(uAn,u).xyz*2.-1.)*.8;rgh=.82;diffuseColor.rgb*=1.-.25*uMol;}`},{uA:{value:T1('calcada',true)},uAn:{value:T1('calcada_n')}})];
  mats[1].side=mats[2].side=T.FrontSide;
  // juntar triângulos por bloco
  const B=[0,1,2].map(()=>new Map);const get=(m,c)=>{let b=B[m].get(c);if(!b)B[m].set(c,b={p:[],n:[],i:[],m:new Map});return b};const no=[0,0,0];
  const OFF=[0,0,.13,.02],MT=[0,1,2,2];
  const vert=(b,x,z,k)=>{const key=((x*25+.5|0)+32000)*131072+((z*25+.5|0)+30000);const kk2=key*2+(k==3?1:0);let i=b.m.get(kk2);if(i===undefined){i=b.p.length/3;b.m.set(kk2,i);b.p.push(x,H(x,z)+OFF[k],z);nrm(x,z,no);b.n.push(no[0]*127|0,no[1]*127|0,no[2]*127|0)}return i};
  const chunk=(x,z)=>clamp((x-X0)/CS/CH|0,0,cx-1)+cx*clamp((z-Z0)/CS/CH|0,0,cz-1);
  const W=X1-X0;const marca=(x,z,c)=>{const i=x-X0|0,j=z-Z0|0;if(i>=0&&j>=0&&i<W&&j<Z1-Z0)CL[j*W+i]=c};
  const pinta=(ax,az,bx,bz,cx_,cz_,c)=>{const x0=Math.floor(Math.min(ax,bx,cx_)),x1=Math.ceil(Math.max(ax,bx,cx_)),z0=Math.floor(Math.min(az,bz,cz_)),z1=Math.ceil(Math.max(az,bz,cz_)),ar=(bx-ax)*(cz_-az)-(bz-az)*(cx_-ax),s=ar<0?-1:1;
    for(let z=z0;z<z1;z++)for(let x=x0;x<x1;x++){const X=x+.5,Z=z+.5;if(s*((bx-ax)*(Z-az)-(bz-az)*(X-ax))>=0&&s*((cx_-bx)*(Z-bz)-(cz_-bz)*(X-bx))>=0&&s*((ax-cx_)*(Z-cz_)-(az-cz_)*(X-cx_))>=0)marca(X,Z,c)}};
  for(let q=0;q<2*NC;q++){const k=full[q];if(k==9)continue;const c=q%NC,i=c%NX,j=c/NX|0,x=X0+i*CS,z=Z0+j*CS;const b=get(MT[k],((i/CH)|0)+cx*((j/CH)|0));
    if(q<NC){b.i.push(vert(b,x,z,k),vert(b,x,z+CS,k),vert(b,x+CS,z,k));if(k)pinta(x,z,x+CS,z,x,z+CS,k)}else{b.i.push(vert(b,x+CS,z,k),vert(b,x,z+CS,k),vert(b,x+CS,z+CS,k));if(k)pinta(x+CS,z,x+CS,z+CS,x,z+CS,k)}}
  const bordas=[];
  for(let k=0;k<4;k++){const rv=R['s'+k+'v'],ri=R['s'+k+'i'],n=rv.length/4,m=ri.length/4,vx=un16(rv,0,n),vz=un16(rv,n,n),I=new Uint32Array(m);let s=0;for(let i=0;i<m;i++){s=(s+(ri[i]|ri[m+i]<<8|ri[2*m+i]<<16|ri[3*m+i]<<24))|0;I[i]=s}
    const E=k==2?new Map:null;
    for(let i=0;i<m;i+=3){const a=I[i],b=I[i+1],c=I[i+2],ax=X0+vx[a]/25,az=Z0+vz[a]/25,bx=X0+vx[b]/25,bz=Z0+vz[b]/25,cx2=X0+vx[c]/25,cz2=Z0+vz[c]/25;const bl=get(MT[k],chunk((ax+bx+cx2)/3,(az+bz+cz2)/3));
      const up=(bx-ax)*(cz2-az)-(bz-az)*(cx2-ax)<0;const A=vert(bl,ax,az,k),Bb=vert(bl,bx,bz,k),C=vert(bl,cx2,cz2,k);up?bl.i.push(A,Bb,C):bl.i.push(A,C,Bb);if(k)pinta(ax,az,bx,bz,cx2,cz2,k);if(k==2){const i0=Math.floor((Math.min(ax,bx,cx2)-X0)/CS+.01),i1=Math.floor((Math.max(ax,bx,cx2)-X0)/CS-.01),j0=Math.floor((Math.min(az,bz,cz2)-Z0)/CS+.01),j1=Math.floor((Math.max(az,bz,cz2)-Z0)/CS-.01);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*NX+i;PT.has(c)||PT.set(c,[]);PT.get(c).push(ax,az,bx,bz,cx2,cz2)}}
      if(E){const t=up?[a,b,c]:[a,c,b];for(let e=0;e<3;e++){const p=t[e],q=t[(e+1)%3],r=q*4194304+p;if(E.has(r))E.delete(r);else E.set(p*4194304+q,1)}}}
    if(E)for(const r of E.keys()){const p=Math.floor(r/4194304),q=r%4194304;bordas.push([X0+vx[p]/25,Z0+vz[p]/25,X0+vx[q]/25,Z0+vz[q]/25])}}
  B.forEach((M,mi)=>{for(const b of M.values()){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b.n),3,true));g.setIndex(b.i);const o=new T.Mesh(g,mats[mi]);o.receiveShadow=true;o.matrixAutoUpdate=false;scene.add(o);b.p=b.n=b.i=b.m=null}});
  // lancis
  {const CB=new Map;for(const[a,b,c,d]of bordas){const l=Math.hypot(c-a,d-b);if(l<.03)continue;const k=chunk(a,b);let B_=CB.get(k);if(!B_)CB.set(k,B_=new Builder);
    // interior à esquerda do sentido (para cima): normal exterior
    let nx=-(d-b)/l,nz=(c-a)/l;const mx=(a+c)/2,mz=(b+d)/2;if(classe(mx+nx*.5,mz+nz*.5)==2&&classe(mx-nx*.5,mz-nz*.5)!=2){nx=-nx;nz=-nz}
    const y1=H(a,b),y2=H(c,d),w=.13,i=B_.v(a+nx*.012,y1+.137,b+nz*.012,nx,0,nz),j=B_.v(c+nx*.012,y2+.137,d+nz*.012,nx,0,nz),k2=B_.v(a+nx*.02,y1-.12,b+nz*.02,nx,0,nz),l2=B_.v(c+nx*.02,y2-.12,d+nz*.02,nx,0,nz);
    const e=B_.v(a+nx*.012,y1+.138,b+nz*.012,0,1,0),f=B_.v(c+nx*.012,y2+.138,d+nz*.012,0,1,0),g=B_.v(a-nx*w,y1+.138,b-nz*w,0,1,0),h=B_.v(c-nx*w,y2+.138,d-nz*w,0,1,0);
    const flip=(c-a)*nz-(d-b)*nx>0;if(flip){B_.t(i,k2,j);B_.t(j,k2,l2);B_.t(e,f,g);B_.t(g,f,h)}else{B_.t(i,j,k2);B_.t(j,l2,k2);B_.t(e,g,f);B_.t(g,h,f)}}
   const m=new T.MeshStandardMaterial({color:0xb9b2a4,roughness:.85,side:T.DoubleSide});for(const b of CB.values()){const o=new T.Mesh(b.geo(),m);o.receiveShadow=true;scene.add(o)}}
  marcas(scene,graf,obj);pontes(scene,graf,mats);ribeira(scene,obj);
}
export function fita(B,pts,w,y=0,off=0){ // fita ao longo de pts [x,y,z]
  let p0=-1,p1=-1;for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[2]-a[2];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const p=pts[i],l0=off-w/2,l1=off+w/2;const a0=B.v(p[0]-dz*l0,p[1]+y,p[2]+dx*l0,0,1,0),a1=B.v(p[0]-dz*l1,p[1]+y,p[2]+dx*l1,0,1,0);if(p0>=0){B.t(p0,p1,a0);B.t(p1,a1,a0)}p0=a0;p1=a1}}
export function reamostra(p,st){const o=[p[0]];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.ceil(l/st));for(let k=1;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,a[2]+(b[2]-a[2])*k/n])}return o}
export function troço(p,a,b){ // subtroço entre distâncias
  const o=[];let s=0;for(let i=1;i<p.length;i++){const u=p[i-1],v=p[i],l=Math.hypot(v[0]-u[0],v[2]-u[2]);const f=t=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,u[2]+(v[2]-u[2])*t];if(s+l>=a&&s<=b){const t0=clamp((a-s)/l,0,1),t1=clamp((b-s)/l,0,1);if(!o.length)o.push(f(t0));if(t1>t0)o.push(f(t1))}s+=l}return o}
export const comp=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][2]-p[i-1][2]);return s};
const cota=(p,e)=>p.map(q=>[q[0],Math.max(H(q[0],q[2]),e.br.length?q[1]:-1e9),q[2]]);
// faixa de rodagem dupla no mesmo sentido (só quando a largura mapeada o permite)
export const dupla=e=>!!e.o&&e.l>=3.4&&e.hw>=3.4&&(e.c=='secondary'||e.c=='primary');
// distância à faixa de sentido contrário, à esquerda de p (sentido dx,dz)
export function oposta(g,e,x,z,dx,dz){let m=null;for(const q of g.mesmo.get(e.n)||[]){if(q===e)continue;for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],ux=b[0]-a[0],uz=b[2]-a[2],l=Math.hypot(ux,uz);if(l<.5||(ux*dx+uz*dz)/l>-.93)continue;const t=((x-a[0])*dx+(z-a[2])*dz)/((ux*dx+uz*dz)||1);if(t<0||t>1)continue;const o=(a[0]+ux*t-x)*dz-(a[2]+uz*t-z)*dx;if(o>6&&o<13&&(m===null||o<m))m=o}}return m}
function marcas(scene,g,O){
  const B=new Map,ch=(x,z)=>{const k=((x-X0)/250|0)+100*((z-Z0)/250|0);let b=B.get(k);if(!b)B.set(k,b=new Builder);return b};
  const gr=new Int8Array(g.nodes.length);for(const e of g.edges)if(e.c!='service'){gr[e.a]++;gr[e.b]++}
  g.mesmo=new Map;for(const e of g.edges)if(dupla(e)&&e.n>=0){g.mesmo.has(e.n)||g.mesmo.set(e.n,[]);g.mesmo.get(e.n).push(e)}
  const em=(e,s)=>{const q=troço(e.p,s,s+.01)[0]||e.p[0],r=troço(e.p,Math.max(0,s-.6),s+.6),a=r[0],b=r[r.length-1],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;return[q[0],q[2],(b[0]-a[0])/l,(b[2]-a[2])/l,q[1]]};
  // passadeiras de cada troço, para não pintar por cima delas
  const zs=new Map;for(const z of O.zeb){let m=null,D=2.5;for(const e of g.edges){if(e.c=='service')continue;let c=0;for(let i=1;i<e.p.length;i++){const p=e.p[i-1],q=e.p[i],ux=q[0]-p[0],uz=q[2]-p[2],l=Math.hypot(ux,uz);if(l>.05&&Math.abs(p[0]-z[0])<l+3&&Math.abs(p[2]-z[1])<l+3&&Math.abs((ux*Math.sin(z[2])+uz*Math.cos(z[2]))/l)>.85){const t=clamp(((z[0]-p[0])*ux+(z[1]-p[2])*uz)/l/l,0,1),d=Math.hypot(z[0]-p[0]-ux*t,z[1]-p[2]-uz*t);if(d<D){D=d;m=[e,c+l*t,ux/l,uz/l]}}c+=l}}if(m){zs.has(m[0])||zs.set(m[0],[]);zs.get(m[0]).push(m[1]);z.m=m}}
  const seta=(e,s,d,off)=>{let[x,z,dx,dz,y]=em(e,s);dx*=d;dz*=d;x-=dz*off;z+=dx*off;const b=ch(x,z),V=(u,v)=>{const X=x+dx*u-dz*v,Z=z+dz*u+dx*v;return b.v(X,Math.max(H(X,Z),e.br.length?y:-1e9)+.024,Z,0,1,0)};
    const q=[V(-1.9,-.09),V(-1.9,.09),V(.5,-.09),V(.5,.09)];b.t(q[0],q[1],q[2]);b.t(q[1],q[3],q[2]);const t=[V(.4,-.36),V(.4,.36),V(1.9,0)];b.t(t[0],t[1],t[2])};
  for(const e of g.edges){const L=comp(e.p);if(L<7)continue;const c=e.c,big=c=='trunk'||c=='motorway',prin=c=='primary'||c=='secondary'||c=='tertiary',a=gr[e.a]>2?5.5:0,b=L-(gr[e.b]>2?5.5:0);if(b-a<3)continue;
    const Zs=zs.get(e)||[],an=dupla(e)?3.4:2.1,add=(s,t,w,off)=>{if(t-s<.25)return;if(w<1)for(const z of Zs)if(s<z+2.1&&t>z-an){{add(s,Math.min(t,z-an),w,off);add(Math.max(s,z+2.1),t,w,off)}return}const q=cota(reamostra(troço(e.p,s,t),2.5),e);if(q.length>1)fita(ch(q[0][0],q[0][2]),q,w,.022,off)},trac=(s,t,on,per,w,off)=>{for(let k=s;k<t-.6;k+=per)add(k,Math.min(t,k+on),w,off)};
    const meia=Math.min(e.l,e.hw),lat=[1,-1].map(sd=>sd*(e.pk==2||(e.pk==1&&sd>0)?e.hw-2.1:e.hw-.28));
    if(big){add(0,L,.16,-e.hw+.75);add(0,L,.16,e.hw-1.6);for(const o of[-e.hw+4.15,-e.hw+7.6])trac(2,L-2,4,10,.13,o)}
    else if(c=='link'){add(0,L,.14,-e.hw+.35);add(0,L,.14,e.hw-.35)}
    else if(c!='service'&&c!='living_street'&&!e.r){
      if(dupla(e)){ // duas vias no mesmo sentido
        const f=gr[e.b]>2&&b-a>24?b-11:b;const dv=e.dv||0;trac(a+.5,f,3,6.5,.13,dv);if(f<b)add(f,b,.13,dv);
        let run=[];const fecha=()=>{if(run.length>1)fita(ch(run[0][0],run[0][2]),run,.13,.022);run=[]};for(let s=a;;s+=1.5){const S=Math.min(s,b);if(Zs.some(z=>Math.abs(z-S)<2.1)){fecha();if(s>=b)break;continue}const [x,z,dx,dz]=em(e,S),D=oposta(g,e,x,z,dx,dz);if(D){const o=D/2-.15,X=x+dz*o,Z=z-dx*o;run.push([X,H(X,Z),Z])}else{fecha()}if(s>=b)break}fecha();
        for(const z of Zs)if(z>4)add(z-3.3,z-2.85,6.6-dv,.1+dv*.6);const vs=dv?[-3.2,1.27]:[-1.75,1.75];if(L>34&&gr[e.b]>2)for(const o of vs)seta(e,L-15,1,o);if(L>90)for(const o of vs)seta(e,L*.45,1,o)}
      else if(!e.o&&meia>=2.35){ // dois sentidos: eixo
        const f0=prin&&gr[e.a]>2&&b-a>26?a+9:a,f1=prin&&gr[e.b]>2&&b-a>26?b-9:b;if(f0>a)add(a,f0,.13,0);if(f1<b)add(f1,b,.13,0);prin?trac(f0+(f0>a?1.5:0),f1,3,6,.13,0):trac(a+.5,b,2,5,.11,0);
        if(prin&&L>40){if(gr[e.b]>2)seta(e,L-15,1,meia*.5);if(gr[e.a]>2)seta(e,15,-1,meia*.5)}}
      else if(e.o&&L>26)seta(e,Math.min(14,L*.4),1,0);
      // guias: contínua junto ao lancil, tracejada junto ao estacionamento
      lat.forEach((o,i)=>{const pk=e.pk==2||(e.pk==1&&!i);if(pk)trac(a+2,b-1,1.1,2.8,.1,o);else if(prin&&e.hw>=3)add(a,b,.1,o)});
      // paragem no cruzamento
      if(gr[e.b]>2&&L>16&&(c=='residential'||c=='tertiary'||c=='unclassified'))add(L-5.4,L-4.95,e.o?Math.min(meia,3)*1.8:meia*.92,e.o?0:meia*.5);
      if(!e.o&&gr[e.a]>2&&L>16&&(c=='residential'||c=='unclassified'))add(4.95,5.4,meia*.92,-meia*.5)}}
  for(const Q of O.zeb){let[x,z,a,hw]=Q,l0=-hw+.45;const b=ch(x,z);if(Q.m&&dupla(Q.m[0])){a=Math.atan2(Q.m[2],Q.m[3]);const D=oposta(g,Q.m[0],x,z,Q.m[2],Q.m[3]);if(D)l0=Math.max(l0,-D/2+.55)}const dx=Math.sin(a),dz=Math.cos(a);for(let o=l0;o<hw-.2;o+=1.0){const q=[-1.6,0,1.6].map(s=>{const X=x+dx*s-dz*o,Z=z+dz*s+dx*o;return[X,H(X,Z),Z]});fita(b,q,.5,.026)}}
  // marcas próprias de lugares (parques de estacionamento)
  for(const[pts,w]of O.tinta||[]){const q=reamostra(pts.map(p=>[p[0],0,p[1]]),1.25).map(p=>[p[0],H(p[0],p[2]),p[2]]);fita(ch(q[0][0],q[0][2]),q,w,.024)}
  const m=new T.MeshStandardMaterial({color:0xf1f1ec,roughness:.65,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,transparent:true,opacity:.95});
  m.onBeforeCompile=s=>{s.uniforms.uRu={value:RU};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D uRu;').replace('#include <color_fragment>','diffuseColor.a*=mix(.55,1.,smoothstep(.22,.45,texture2D(uRu,vW.xz/3.).r*.6+texture2D(uRu,vW.xz/37.).g*.55));')};
  for(const b of B.values()){const o=new T.Mesh(b.geo(),m);o.receiveShadow=true;o.renderOrder=1;scene.add(o)}}
export const pilares=[];
// superfície pisável acima do terreno (pontes, balastro): q = eixo, hw = meia largura, dy = acerto em altura
export function tabuleiro(q,hw,dy){for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],r=[...a,...b,hw];r[1]+=dy;r[4]+=dy;const vis=new Set;for(let t=0;t<=1;t+=.25)for(const dx of[-10,0,10])for(const dz of[-10,0,10]){const k=kk(Math.floor(a[0]+(b[0]-a[0])*t+dx),Math.floor(a[2]+(b[2]-a[2])*t+dz));if(!vis.has(k)){vis.add(k);dk.has(k)||dk.set(k,[]);dk.get(k).push(r)}}}}
function pontes(scene,g,mats){
  const A=new Builder,C=new Builder;
  for(const e of g.edges){if(!e.br.length)continue;const s=new Set(e.br);let run=[];const flush=()=>{if(run.length>1){const q=reamostra(run,3);const hw=e.hw+.05,al=e.hw+1.0;fita(A,q,hw*2,.03);
      tabuleiro(q,e.hw,.03);
      // laje, guardas
      const perfil=[[-al,.02],[-al,.95],[-al+.22,.95],[-hw,.16],[-hw,.03]];
      const bx=(l0,y0,l1,y1,nx,ny)=>{let p=-1,p2=-1;for(let i=0;i<q.length;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)];let dx=b[0]-a[0],dz=b[2]-a[2];const l=Math.hypot(dx,dz);dx/=l;dz/=l;const c=q[i],u=C.v(c[0]-dz*l0,c[1]+y0,c[2]+dx*l0,-dz*nx,ny,dx*nx),v=C.v(c[0]-dz*l1,c[1]+y1,c[2]+dx*l1,-dz*nx,ny,dx*nx);if(p>=0){C.t(p,u,p2);C.t(p2,u,v)}p=u;p2=v}};
      for(const sg of[-1,1]){bx(sg*al,-.9,sg*al,.85,sg,0);bx(sg*(al-.22),.85,sg*al,.85,0,1);bx(sg*(al-.22),0,sg*(al-.22),.85,-sg,0);bx(sg*(al-.22),.15,sg*hw,.15,0,1)}
      bx(-al,-.9,al,-.9,0,-1);
      const L=comp(q);if(L>24)for(const f of L>55?[.33,.66]:[.5]){const c=q[Math.round(f*(q.length-1))],h=H(c[0],c[2]);if(c[1]-h>3&&classe(c[0],c[2])!=1){cil(C,c[0],h-.5,c[2],.55,c[1]-h-.3);pilares.push([c[0],c[2],.6,c[1]-1])}}
    }run=[]};
    e.p.forEach((p,i)=>{const prev=s.has(i-1);if(s.has(i)){if(!run.length&&i>0&&!prev)run.push(e.p[i-1]);run.push(p)}else if(run.length){run.push(p);flush()}});flush()}
  const o=new T.Mesh(A.geo(),mats[1]);o.receiveShadow=true;scene.add(o);const c=new T.Mesh(C.geo(),new T.MeshStandardMaterial({color:0xaaa59b,roughness:.9,side:T.DoubleSide}));c.castShadow=c.receiveShadow=true;scene.add(c)}
export function cil(B,x,y,z,r,h,n=10,r2=r,...e){let p=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);p.push(B.v(x+c*r,y,z+s*r,c,0,s,...e),B.v(x+c*r2,y+h,z+s*r2,c,0,s,...e))}for(let i=0;i<n;i++){const a=i*2;B.t(p[a],p[a+1],p[a+2]);B.t(p[a+2],p[a+1],p[a+3])}}
export function agua(){const m=new T.MeshStandardMaterial({color:0x2c3a2c,roughness:.12,metalness:.1,transparent:true,opacity:.86});m.onBeforeCompile=s=>{s.uniforms.uT=U.tempo;s.uniforms.uRu={value:RU};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uT;uniform sampler2D uRu;').replace('#include <normal_fragment_maps>','{vec2 a=texture2D(uRu,vW.xz/3.+uT*vec2(.03,.05)).rg+texture2D(uRu,vW.xz/1.3-uT*vec2(.05,.02)).gb-1.;normal=normalize((viewMatrix*vec4(normalize(vec3(a.x*.5,1.,a.y*.5)),0.)).xyz);}')};return m}
function ribeira(scene,O){const B=new Builder;for(const l of O.riv){let r=[];const f=()=>{if(r.length>2)fita(B,r,5.6);r=[]};for(const[x,z]of l){if(x<X0||x>X1||z<Z0||z>Z1){f();continue}if(classe(x,z)==1){f();continue}r.push([x,H(x,z)+.38,z])}f()}
  for(const p of O.ponds){const c=p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0]),y=Math.max(...p.map(q=>H(...q)))+.03;const i0=B.v(c[0],y,c[1],0,1,0),ix=p.map(q=>B.v(q[0],y,q[1],0,1,0));for(let i=0;i<ix.length;i++){const a=ix[i],b=ix[(i+1)%ix.length];B.t(i0,a,b)}}
  const m=agua();m.side=T.DoubleSide;const o=new T.Mesh(B.geo(),m);o.receiveShadow=true;scene.add(o)}
