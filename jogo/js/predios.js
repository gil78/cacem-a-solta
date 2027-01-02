// Edifícios, lojas, sítios conhecidos, estação
import * as T from 'three';import{tex,img,pixels,U,Builder,rnd,clamp}from'./util.js';import*as Lj from'./lojas.js';import{H,alturaEm,PISOS,classe,novoPiso,tabuleiro,cil,X0,Z0,X1,Z1,fita,reamostra,comp,troço}from'./chao.js';
let MF,MT;
export async function materiais(){
  const[a,m,n]=await Promise.all(['fac_a.jpg','fac_m.png','fac_n.jpg'].map(img));const pa=pixels(a),pm=pixels(m),pn=pixels(n),S=512,N=25,W=2560;
  const A=new Uint8Array(S*S*4*N),B=new Uint8Array(S*S*4*N);
  for(let l=0;l<N;l++){const ox=l%5*S,oy=(l/5|0)*S;for(let y=0;y<S;y++){let i=((oy+y)*W+ox)*4,o=(l*S*S+(S-1-y)*S)*4;for(let x=0;x<S;x++,i+=4,o+=4){A[o]=pa[i];A[o+1]=pa[i+1];A[o+2]=pa[i+2];A[o+3]=pm[i];B[o]=pn[i];B[o+1]=pn[i+1];B[o+2]=pn[i+2];B[o+3]=pm[i+1]}}}
  const mk=(d,s)=>{const t=new T.DataArrayTexture(d,S,S,N);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;if(s)t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return t};
  const tA=mk(A,true),tB=mk(B,false),ru=tex('ruido.jpg');
  MF=new T.MeshStandardMaterial({roughness:.9});MF.envMapIntensity=1;
  MF.onBeforeCompile=s=>{Object.assign(s.uniforms,{uA:{value:tA},uB:{value:tB},uN:U.noite,uRu:{value:ru}});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 aU;attribute vec3 aT;varying vec4 vU;varying vec3 vT;varying vec3 vW;varying vec3 vWN;`).replace('#include <begin_vertex>','#include <begin_vertex>\nvU=aU;vT=aT;vW=position;vWN=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray uA,uB;uniform sampler2D uRu;uniform float uN;varying vec4 vU;varying vec3 vT;varying vec3 vW;varying vec3 vWN;vec4 fB;float acesa;vec3 fA;
float h2(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}`)
    .replace('#include <color_fragment>',`{vec2 c=floor(vU.xy+1e-4),f=clamp(vU.xy-c,0.,1.);float l=floor(vU.z+.5);float h=h2(vec3(c,floor(vU.w+.5)+3.));
if(l==1.)l=h<.34?1.:h<.7?2.:h<.88?3.:1.;else if(l==5.)l=h<.55?5.:6.;else if(l==7.)l=h<.5?7.:8.;else if(l==12.)l=h<.5?12.:h<.82?13.:24.;
vec2 dx=dFdx(vU.xy),dy=dFdy(vU.xy);vec4 a=textureGrad(uA,vec3(f,l),dx,dy);fB=textureGrad(uB,vec3(f,l),dx,dy);
vec3 r1=texture2D(uRu,vec2(vW.x+vW.z,vW.y)/17.).rgb;float esc=1.-.22*smoothstep(.52,.75,texture2D(uRu,vec2((vW.x+vW.z)/2.6,vW.y/34.)).g)*(1.-abs(vWN.y));
vec3 tt=mix(vec3(1.),vT,a.a);fA=a.rgb*tt*mix(.86,1.07,r1.r)*mix(1.,esc,a.a);diffuseColor.rgb=fA;
bool loja=l==12.||l==13.;float hn=h2(vec3(c.yx,vU.w+11.));acesa=fB.a*uN*(loja?1.:step(hn,.42))*(l==24.||l==3.?0.:1.);}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(fB.b,.05,step(.9,fB.a)*.9);').replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
    .replace('#include <normal_fragment_maps>',`{vec3 N=normalize(vWN);if(!gl_FrontFacing)N=-N;vec3 Tn=abs(N.y)>.9?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x));vec3 Bn=cross(N,Tn);vec2 t=(fB.rg*2.-1.)*1.1;float ds=1.-smoothstep(60.,170.,length(vViewPosition));normal=normalize((viewMatrix*vec4(normalize(N+(Tn*t.x+Bn*t.y)*ds),0.)).xyz);}`)
    .replace('#include <emissivemap_fragment>',`{float hc=h2(vec3(floor(vU.xy+1e-4),vU.w+5.));vec3 lc=mix(vec3(1.,.72,.38),vec3(.95,.93,.85),step(.7,hc));totalEmissiveRadiance+=acesa*lc*(fA*1.5+.10)*(.55+.6*hc);}`)};
  MT=new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide});const t1=tex('telha.jpg',true),t2=tex('telha_n.jpg');
  MT.onBeforeCompile=s=>{Object.assign(s.uniforms,{uA:{value:t1},uB:{value:t2},uRu:{value:ru}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aU;attribute vec3 aT;varying vec4 vU;varying vec3 vT;varying vec3 vWN;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvU=aU;vT=aT;vWN=normal;vW=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uA,uB,uRu;varying vec4 vU;varying vec3 vT;varying vec3 vWN;varying vec3 vW;').replace('#include <color_fragment>','diffuseColor.rgb=texture2D(uA,vU.xy/2.4).rgb*vT*mix(.62,1.12,texture2D(uRu,vW.xz/23.).g);').replace('#include <normal_fragment_maps>','{vec3 N=normalize(vWN);vec3 D=normalize(vec3(-vU.z,0.,-vU.w)+1e-4);vec3 S=normalize(cross(N,D));vec2 t=texture2D(uB,vU.xy/2.4).xy*2.-1.;normal=normalize((viewMatrix*vec4(normalize(N+S*t.x*.9+cross(S,N)*t.y*.5),0.)).xyz);}')};
  return{MF,MT}}
const hex=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
// paletas observadas em fotografias públicas da zona: creme, branco, rosa, amarelo, verde, laranja-tijolo
const PAR=['#e9e2d0','#f0ece2','#e7d3b0','#dcc59a','#e3b9a4','#d9a184','#e8d58a','#cfd3c2','#d8dcdc','#efe9dd','#c9b79c','#e5c7b8','#b9c4b0','#d6ae6e'].map(hex),
 FAI=['#a4452f','#8a4a34','#b7603c','#f3f0e8','#6f7f55','#7a4b3a','#c9a05a','#5f6f78','#b04a3c','#e9e4d8','#507a58','#94604a'].map(hex),CAS=['#f4f1ea','#f1ede2','#ece0c4','#e6cf9f','#dba690','#f0e4d6','#e3d7b8','#cfd8d6'].map(hex);
export const colis=new Map;export const ck=(x,z)=>(Math.floor(x/16)+500)*2000+Math.floor(z/16)+500;
// patamares e degraus: quem vem de baixo bate no lado, não entra por dentro
export function ladosPisos(){for(const o of PISOS){const P=(u,w)=>[o.m[0]+o.ux*u+o.nx*w,o.m[1]+o.uz*u+o.nz*w],lado=(u,w,a,b)=>{const q=P(u,w);if(alturaEm(q[0],q[1],o.y-.65)<o.y-.65)parede(...a,...b,o.y-4,o.y-.25)};
  for(const s of[-1,1])lado(s*(o.hw+.2),o.d/2,P(s*o.hw,0),P(s*o.hw,o.d));lado(0,o.d+.25,P(-o.hw,o.d),P(o.hw,o.d))}}
export const POR=[];export function parede(ax,az,bx,bz,y0,y1,veic=0){const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(l/8)),s=[ax,az,bx,bz,y0,y1,veic],v=new Set;for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=ck(x+a*3,z+b*3);if(!v.has(k)){v.add(k);colis.has(k)||colis.set(k,[]);colis.get(k).push(s)}}}}
export const E={aU:4,aT:3};
// quad vertical: a->b no sentido CCW, normal exterior (dz,-dx)
function qv(B,ax,az,bx,bz,y0,y1,nx,nz,u0,v0,u1,v1,l,s,c){const i=B.v(ax,y0,az,nx,0,nz,u0,v0,l,s,...c),j=B.v(bx,y0,bz,nx,0,nz,u1,v0,l,s,...c),k=B.v(bx,y1,bz,nx,0,nz,u1,v1,l,s,...c),m=B.v(ax,y1,az,nx,0,nz,u0,v1,l,s,...c);const f=(bx-ax)*nz-(bz-az)*nx<0;f?(B.t(i,k,j),B.t(i,m,k)):(B.t(i,j,k),B.t(i,k,m))}
function plano(B,p,y,up,l,s,c,h){const v=p.map(q=>new T.Vector2(q[0],q[1])),hs=(h||[]).map(r=>r.map(q=>new T.Vector2(q[0],q[1])));const f=T.ShapeUtils.triangulateShape(v,hs),al=v.concat(...hs);const ix=al.map(q=>B.v(q.x,y,q.y,0,up,0,q.x/3.2,q.y/3.2,l,s,...c));for(const t of f){const[a,b,d]=t.map(i=>al[i]);const o=(b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x)<0;(o==(up>0))?B.t(ix[t[0]],ix[t[1]],ix[t[2]]):B.t(ix[t[0]],ix[t[2]],ix[t[1]])}}
export function caixa(B,x,y,z,w,h,d,a,c,l=0,s=0){ // centro base
  const ca=Math.cos(a),sa=Math.sin(a),P=(u,v)=>[x+u*ca+v*sa,z-u*sa+v*ca];const q=[P(-w/2,-d/2),P(w/2,-d/2),P(w/2,d/2),P(-w/2,d/2)];for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]);qv(B,a[0],a[1],b[0],b[1],y,y+h,(b[1]-a[1])/L,-(b[0]-a[0])/L,0,0,l?1:.02,l?1:.02,l,s,c)}plano(B,q,y+h,1,0,s,c);plano(B,q,y,-1,0,s,c)}
function telhado(B,p,y,rng,cor,inc=.42,bei=.35){ // duas/quatro águas sobre o retângulo envolvente ou leque
  let best=[0,0];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>best[0])best=[l,Math.atan2(b[1]-a[1],b[0]-a[0])]}
  const ca=Math.cos(best[1]),sa=Math.sin(best[1]);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9,ar=0;p.forEach((q,i)=>{const u=q[0]*ca+q[1]*sa,v=-q[0]*sa+q[1]*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);const r=p[(i+1)%p.length];ar+=q[0]*r[1]-q[1]*r[0]});ar=Math.abs(ar/2);
  const bb=(u1-u0)*(v1-v0);if(ar/bb<.80)return null;u0-=bei;u1+=bei;v0-=bei;v1+=bei;
  let W=v1-v0,L=u1-u0,sw=false;if(W>L){sw=true}
  const Q=(u,v)=>[u*ca-v*sa,u*sa+v*ca];const pt=(l,w)=>sw?Q(u0+w,v0+l):Q(u0+l,v0+w);if(sw)[W,L]=[L,W];
  const hh=Math.min(3.2,W/2*inc),hip=rng<.62?W/2:0;const a=pt(0,0),b=pt(L,0),c=pt(L,W),d=pt(0,W),e=pt(Math.max(hip,0),W/2),f=pt(L-Math.max(hip,0),W/2),yb=y-.05,yt=y+hh;
  const tri=(P)=>{ // P: [x,z,y]..., inclinação para fora
    const A=P[0],Bb=P[1];let ex=Bb[0]-A[0],ez=Bb[1]-A[1];const l=Math.hypot(ex,ez);ex/=l;ez/=l;let dx=ez,dz=-ex;const C=P[2];if((C[0]-A[0])*dx+(C[1]-A[1])*dz>0){dx=-dx;dz=-dz}
    const dist=Math.abs((C[0]-A[0])*dx+(C[1]-A[1])*dz),sl=Math.hypot(dist,C[2]-A[2]),ny=dist/sl,nn=(C[2]-A[2])/sl;const ix=P.map(q=>{const u=(q[0]-A[0])*ex+(q[1]-A[1])*ez,v=q[2]>yb+.01?sl:0;return B.v(q[0],q[2],q[1],dx*nn,ny,dz*nn,u,v,dx,dz,...cor)});
    const up=(P[1][0]-A[0])*(C[1]-A[1])-(P[1][1]-A[1])*(C[0]-A[0])<0;for(let i=1;i<P.length-1;i++)up?B.t(ix[0],ix[i],ix[i+1]):B.t(ix[0],ix[i+1],ix[i])};
  const g=(q,h)=>[q[0],q[1],h];tri([g(a,yb),g(b,yb),g(f,yt),g(e,yt)]);tri([g(c,yb),g(d,yb),g(e,yt),g(f,yt)]);
  if(hip){tri([g(b,yb),g(c,yb),g(f,yt)]);tri([g(d,yb),g(a,yb),g(e,yt)])}
  return{hip,a,b,c,d,e,f,yb,yt}}
// ---------- entradas
const gB=new Map;const dentroP=(p,x,z)=>{let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!=p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])d=!d;return d};
function gradeB(D){for(const b of D){let a=1e9,c=-1e9,e=1e9,f=-1e9;for(const q of b.p){a=Math.min(a,q[0]);c=Math.max(c,q[0]);e=Math.min(e,q[1]);f=Math.max(f,q[1])}for(let i=Math.floor(a/20);i<=Math.floor(c/20);i++)for(let j=Math.floor(e/20);j<=Math.floor(f/20);j++){const k=i*4096+j;gB.has(k)||gB.set(k,[]);gB.get(k).push(b)}}}
const tapado=(x,z)=>(gB.get(Math.floor(x/20)*4096+Math.floor(z/20))||[]).some(o=>o.t!='cob'&&dentroP(o.p,x,z));
function escolheEntrada(b,Ls,base){if(['anexo','cob'].includes(b.t)||['pred','casa'].includes(b.t)&&(b.nr||[]).length)return null;const p=b.p,n=p.length,mn=Math.min(1.5,Math.max(...Ls)*.9);let m=null,V=-1e9;for(let i=0;i<n;i++){const l=Ls[i];if(l<mn)continue;const a=p[i],c=p[(i+1)%n],ux=(c[0]-a[0])/l,uz=(c[1]-a[1])/l,nx=uz,nz=-ux,nb=Math.max(1,Math.round(l/3.2)),bw=l/nb;for(let k=0;k<nb;k++){const x=a[0]+ux*(k+.5)*bw,z=a[1]+uz*(k+.5)*bw;let v=Math.min(bw,3)*1.2-Math.abs(k-(nb-1)/2)*.12-Math.abs(H(x+nx,z+nz)-base)*1.6+Math.min(l,20)*.05;if((b.lj||[]).some(q=>q[0]==i&&q[1]==k))v-=40;if(tapado(x+nx*.5,z+nz*.5))v-=100;else if(tapado(x+nx*1.8,z+nz*1.8))v-=12;let r=0;for(const d of[1.5,3,5,8,12]){const C=classe(x+nx*d,z+nz*d);if(C){r=C==2?8-d*.3:C==1?(d<2.5?-2:5-d*.25):5-d*.3;break}}v+=r;if(v>V){V=v;m={i,k,v}}}}return m}
// porta ao nível do chão que tem à frente, com soleira, degraus, pala e número
function entrada(F,NUM,b,q,w,nx,nz,ux,uz,bw,base,lay,num,S,wc,top){const mx=(q[0]+w[0])/2,mz=(q[1]+w[1])/2;let g=-1e9;for(const d of[.35,.9])for(const u of[-.8,0,.8])g=Math.max(g,H(mx+nx*d+ux*u,mz+nz*d+uz*u)+(classe(mx+nx*d+ux*u,mz+nz*d+uz*u)==2?.13:0));let yd=g+.03,nd=0;
  if(base>yd&&base-yd<=.62){nd=Math.ceil((base-yd)/.17);yd=base}const rua=H(mx+nx*1.5,mz+nz*1.5)+(classe(mx+nx*1.5,mz+nz*1.5)==2?.13:0);if(!nd&&yd-rua>.2)nd=Math.min(4,Math.ceil((yd-rua)/.17));
  const at=Math.min(3,Math.max(2.3,top-.05-yd)),o=.055,lg=Math.min(bw,3.2),A=[mx-ux*lg/2+nx*o,mz-uz*lg/2+nz*o],C=[mx+ux*lg/2+nx*o,mz+uz*lg/2+nz*o],ry=-Math.atan2(uz,ux);
  qv(F,A[0],A[1],C[0],C[1],yd,yd+at,nx,nz,0,0,1,at/3,lay,S,lay==18?wc:[1,1,1]);
  for(const e of[-1,1])caixa(F,mx+ux*e*(lg/2-.05)+nx*.05,yd-.3,mz+uz*e*(lg/2-.05)+nz*.05,.12,at+.32,.14,ry,wc.map(v=>v*.8),0,S);caixa(F,mx+nx*.05,yd+at-.06,mz+nz*.05,lg,.12,.16,ry,wc.map(v=>v*.8),0,S);
  const la=Math.min(lg,lay==15?lg:1.9),cp=[.60,.58,.54];if(lay!=15||nd){const p0=nd?.85:.42;caixa(F,mx+nx*p0/2,yd-1.4,mz+nz*p0/2,la,1.4,p0,ry,cp,0,S);novoPiso([mx+nx*p0,mz+nz*p0],ux,uz,nx,nz,la/2,p0-.03,yd);for(let i=1;i<nd;i++){const y=yd-i*(yd-Math.min(rua,g))/nd,f=p0+(i-.5)*.32;caixa(F,mx+nx*f,y-1.2,mz+nz*f,la,1.2,.34,ry,cp.map(v=>v*(i%2?.93:1)),0,S);novoPiso([mx+nx*(f+.16),mz+nz*(f+.16)],ux,uz,nx,nz,la/2,.26,y)}}
  if(lay==14)caixa(F,mx+nx*.55,yd+2.72,mz+nz*.55,Math.min(lg*.9,2.6),.12,1.1,ry,[.80,.78,.73],0,S);
  if(num)NUM.push([mx+nx*.13+ux*lg*.36,mz+nz*.13+uz*lg*.36,yd+1.95,nx,nz,num]);if(lay!=15)POR.push([mx+nx*.05,mz+nz*.05,yd,nx,nz]);b.nent=(b.nent||0)+1}
export function construir(scene,D,O,graf){
  const BL=new Map,bl=(x,z)=>{const k=((x-X0)/250|0)+100*((z-Z0)/250|0);let b=BL.get(k);if(!b)BL.set(k,b={f:new Builder(E),t:new Builder(E),s:new Builder({uv:2})});return b};
  const SIG=[],NUM=[],LOJ=[];const marcos={};
  const gav=graf.edges.filter(e=>graf.names[e.n]=='Avenida dos Bons Amigos').flatMap(e=>e.p),naAv=p=>gav.some(q=>p.some(a=>(a[0]-q[0])**2+(a[1]-q[2])**2<324));const AVP=['#e9dcb8','#e3bd87','#dccfae','#f0ece0','#d8c39c','#e8d5a6'].map(hex),AVF=['#7d989b','#8fa5a3','#b98a5e','#efe9da','#6f8a92'].map(hex);
  gradeB(D);for(const b of D){const p=b.p,n=p.length;let cx=0,cz=0,hmin=1e9,hmax=-1e9,hs=0;for(const q of p){cx+=q[0]/n;cz+=q[1]/n;const h=H(q[0],q[1]);hmin=Math.min(hmin,h);hmax=Math.max(hmax,h);hs+=h/n}
    const r=rnd(Math.round(cx*7)*31+Math.round(cz*7)),rg=rnd(b.s*977+5),S=b.s%97+r()*50|0,C=bl(cx,cz),F=C.f;const base=hmax-hmin>2.6?hs+.1:Math.max(hs,hmax-.6)+.05;b.y0=base;b.cx=cx;b.cz=cz;
    if(b.k)marcos[b.k]=b;if(['mercado','quiosque'].includes(b.k)){for(let i=0;i<n;i++){const a=p[i],c=p[(i+1)%n];parede(a[0],a[1],c[0],c[1],base-2,base+6)}b.topo=base+5;continue}
    const t=b.t,fh=t=='ind'?3.6:t=='igreja'?3.4:3;let f=b.k=='igreja'?3:b.f;const top=base+f*fh+(t=='casa'?.1:0);b.topo=top;b.fh=fh;
    let wc,bc,est=0,dado=0,var_=0;
    if(t=='pred'){const i=rg()*PAR.length|0;wc=PAR[i];bc=FAI[rg()*FAI.length|0];est=rg()*4|0;dado=rg();var_=rg();b.av=naAv(p);if(b.av){wc=AVP[rg()*AVP.length|0];bc=AVF[rg()*AVF.length|0]}}else if(t=='casa'){wc=CAS[rg()*CAS.length|0];bc=hex('#d8d2c4')}else if(t=='ind'){const w=['#d9dad6','#c4c9cc','#e3ddcf','#a9b4bb','#cdbda4'].map(hex);wc=w[rg()*5|0];bc=wc}else if(t=='escola'){wc=hex(['#efe6d2','#e8d9b8','#f1efe8'][rg()*3|0]);bc=hex('#a4452f')}else{wc=hex('#f3f0e8');bc=wc}
    if(t=='pred'){ // Praceta da Fraternidade Universal
      const ns=(b.nr||[]).map(q=>q[2]);
      if(cx>248&&cx<292&&cz>-190&&cz<-162&&ns.some(n=>['38','40','42'].includes(n))){b.gal=1;wc=hex('#dccfab');bc=hex('#a08468');var_=.5} // visto em fotografias
      else if(cx>322&&cx<422&&cz>-226&&cz<-128&&b.f<6){const i=Math.round((cx-329)/11);b.praca=i+6;wc=hex(['#efe3c4','#e9d8b0','#f1ead8'][i%3]);bc=hex(['#6f9a7c','#7f9fb5','#c9825a','#ead9a8'][i%4]);var_=.5}
      else if(cx>240&&cx<425&&cz>-235&&cz<-120)b.praca=Math.round(cx)%5+6}
    if(b.k=='smaria'||b.k=='capela'||b.k=='bombeiros'||b.k=='igreja'||b.k=='baptista')wc=hex('#f6f4ee');
    if(b.k=='edcacem')wc=hex('#eceae2');
    const Ls=p.map((a,i)=>{const c=p[(i+1)%n];return Math.hypot(c[0]-a[0],c[1]-a[1])});const mx=Math.max(...Ls);
    if(b.k=='terminal'){for(let i=0;i<n;i++){const a=p[i],c=p[(i+1)%n],l=Ls[i];if(l<20||l>200)continue;
      parede(a[0],a[1],c[0],c[1],hmin-1,hmax+3);const m=Math.ceil(l/3),ry=-Math.atan2(c[1]-a[1],c[0]-a[0]);for(let k=0;k<m;k++){const t=(k+.5)/m,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t;if(classe(x,z)==1)continue;caixa(F,x,H(x,z)-1,z,l/m+.02,2.1,.16,ry,[.62,.61,.58],0,S)}}continue} // o contorno do terminal no mapa é o recinto, atravessado pela rua: não é um edifício com telhado. Fica só o muro do lado da linha
    if(t=='cob'){const yc=Math.max(base+4.4,hmax+3.7);plano(F,p,yc,1,0,S,wc,b.h);plano(F,p,yc-.3,-1,0,S,wc,b.h);for(let i=0;i<n;i++){const a=p[i],c=p[(i+1)%n],l=Ls[i];if(l>.1)qv(F,a[0],a[1],c[0],c[1],yc-.3,yc,(c[1]-a[1])/l,-(c[0]-a[0])/l,0,0,.1,.1,0,S,wc);cil(F,a[0]*.94+cx*.06,hmin-.2,a[1]*.94+cz*.06,.14,yc-.1-hmin,6,.14,0,0,0,0,.5,.5,.5)}continue}
    const lo=b.lo;const y1s=lo?base+4.6:base; // passagem por baixo
    if(lo){for(const q of lo)for(let i=0;i<q.length;i++){const a=q[i],c=q[(i+1)%q.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.05)continue;qv(F,a[0],a[1],c[0],c[1],hmin-.5,y1s,(c[1]-a[1])/l,-(c[0]-a[0])/l,0,0,.1,.1,0,S,wc);parede(a[0],a[1],c[0],c[1],hmin-1,y1s)}plano(F,p,y1s,-1,0,S,[.6,.6,.58])}
    const rings=[p,...(b.h||[]).map(h=>{let a=0;h.forEach((q,i)=>{const r=h[(i+1)%h.length];a+=q[0]*r[1]-q[1]*r[0]});return a>0?h.slice().reverse():h})];
    let lojaD=0,porta=false;
    // entrada: porta com número, ou a fachada com melhor acesso à rua
    const ent=escolheEntrada(b,Ls,base);b.ent=ent;
    rings.forEach((R,ri)=>{for(let i=0;i<R.length;i++){const a=R[i],c=R[(i+1)%R.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.06)continue;const nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l,ux=(c[0]-a[0])/l,uz=(c[1]-a[1])/l;
      const lj=ri?[]:(b.lj||[]).filter(q=>q[0]==i),nr=ri?[]:(b.nr||[]).filter(q=>q[0]==i);if(nr.length)porta=true;
      const at=s=>[a[0]+ux*s,a[1]+uz*s],nb=Math.max(1,Math.round(l/3.2)),bw=l/nb,vao=new Map;
      if(!lo&&t=='pred'&&l>=1.5)for(const q of lj)if(!nr.some(u=>Math.min(nb-1,Math.max(0,u[1]/bw|0))==q[1])&&!vao.has(q[1])){const v=Lj.cabe(b,a,ux,uz,nx,nz,q[1],bw,base,q[2]);if(v)vao.set(q[1],v)}
      if(!lo&&ri==0){let s0=0;const pa=(s,e,f)=>{if(e-s>.02)parede(...at(s),...at(e),hmin-1,top,f)};for(const[k,v]of[...vao].sort((m,n)=>m[0]-n[0])){const c=(k+.5)*bw+v.du;pa(s0,c-.58);pa(c-.58,c+.58,1);s0=c+.58}pa(s0,l)}
const mxx=(a[0]+c[0])/2,mzz=(a[1]+c[1])/2;
      if(!lo&&hmin<base+.3)for(let k=0;k<(vao.size?nb:1);k++){const q=vao.size?at(k*bw):a,w=vao.size?at((k+1)*bw):c,v=vao.get(k),yt=v?Math.min(base,v.yf-.02):base;if(yt>hmin-.6)qv(F,q[0],q[1],w[0],w[1],hmin-.6,yt,nx,nz,0,0,(vao.size?bw:l)/3.2,1,0,S,t=='pred'?[.46,.43,.39]:[.58,.55,.5])}
      if(b.cv&&!lo&&ri==0&&l>3){const nb=Math.max(1,Math.round(l/3.2)),bw=l/nb;for(let k=0;k<nb;k++){if(vao.has(k)||ent&&ent.i==i&&ent.k==k||nr.some(u=>Math.min(nb-1,Math.max(0,u[1]/bw|0))==k))continue;const m=at((k+.5)*bw),hc=H(m[0]+nx*.6,m[1]+nz*.6);for(let j=1;j<=b.cv;j++)if(base-3*j>=hc-.7){const q=at(k*bw),w=at((k+1)*bw);qv(F,q[0]+nx*.03,q[1]+nz*.03,w[0]+nx*.03,w[1]+nz*.03,base-3*j,base-3*j+3,nx,nz,k,0,k+1,1,1,S+j,wc)}}}
      const v0=lo?1.55:0,yB=lo?y1s:base;
      if(!ri&&ent&&ent.i==i&&(t=='ind'||t=='igreja'||t=='escola'))entrada(F,NUM,b,at(ent.k*bw),at((ent.k+1)*bw),nx,nz,ux,uz,bw,base,t=='ind'?15:14,0,S,wc,top);
      if(l<1.5||t=='anexo'){if(!ri&&ent&&ent.i==i&&t!='anexo')entrada(F,NUM,b,a,c,nx,nz,ux,uz,l,base,t=='casa'?18:14,0,S,wc,top);const g=t=='anexo'&&l==mx&&l<4.5&&l>2?15:0;qv(F,a[0],a[1],c[0],c[1],yB,top,nx,nz,0,0,g?1:l/3.2,g?1:(top-yB)/3,g,S,wc);continue}
      if(t=='ind'){qv(F,a[0],a[1],c[0],c[1],base,base+fh,nx,nz,0,0,nb,1,r()<.35?20:19,S,wc);if(l>9&&r()<.7){const k=Math.floor(nb/2)*bw,q=at(k),w=at(k+bw);qv(F,q[0]+nx*.06,q[1]+nz*.06,w[0]+nx*.06,w[1]+nz*.06,base,base+3.4,nx,nz,0,0,1,1,15,S,wc)}if(f>1)qv(F,a[0],a[1],c[0],c[1],base+fh,top,nx,nz,0,0,nb,f-1,b.k=='shopping'?22:20,S,wc);continue}
      if(t=='igreja'){qv(F,a[0],a[1],c[0],c[1],base,top,nx,nz,0,0,l/3.2,f,0,S,wc);continue}
      if(t=='escola'){qv(F,a[0],a[1],c[0],c[1],base,top,nx,nz,0,0,nb,f,l>6?21:0,S,wc);continue}
      if(t=='casa'){for(let k=0;k<nb;k++){const q=at(k*bw),w=at((k+1)*bw);const num=nr.find(u=>Math.min(nb-1,Math.max(0,u[1]/bw|0))==k);const pt=!ri&&(num||ent&&ent.i==i&&ent.k==k);if(pt)entrada(F,NUM,b,q,w,nx,nz,ux,uz,bw,base,18,num&&num[2],S,wc,top);const g=pt?17:(l>7&&k==nb-1&&r()<.4?15:r()<.75?17:0);qv(F,q[0],q[1],w[0],w[1],base,Math.min(top,base+3),nx,nz,k,0,k+1,Math.min(top-base,3)/3,g,S+k,wc);if(f>1)qv(F,q[0],q[1],w[0],w[1],base+3,top,nx,nz,k,1,k+1,f+.03,r()<.8?17:0,S+k,wc)}
        qv(F,a[0]+nx*.03,a[1]+nz*.03,c[0]+nx*.03,c[1]+nz*.03,base,base+.55,nx,nz,0,0,.2,.1,0,S,bc);continue}
      // prédios
      const princ=l>mx*.55||l>9;const rua=ri==0?[4,7,10].some(d=>{const k=classe(mxx+nx*d,mzz+nz*d);return k==1||k==2}):false;
      const rf=rnd(b.s*131+(princ?7:3));
      const tipos=[];for(let k=0;k<nb;k++){const e=Math.min(k,nb-1-k);let y;if(!princ||nb<2)y=nb<3?(r()<.6?9:0):(e%2?1:0);else{const g=(k+est)%4;y=est==0?(g==1||g==2?'m':1):est==1?(g==0?'m':g==2?'v':1):est==2?(g==1?'v':g==3?11:1):(g==0?'m':g==1?10:4);if(e==0&&y=='v')y=1}tipos.push(y)}
      if(princ&&nb>1&&f>2&&!tipos.some(y=>y=='m'||y=='v'))tipos[nb>>1]='v';if(b.gal)for(let k=0;k<nb;k++)tipos[k]=l>8?[5,5,9,5][k%4]:9;if(b.praca&&princ&&nb>1)for(let k=0;k<nb;k++)tipos[k]=(k+(b.praca&1))%3==1?'v':(k+(b.praca&1))%3==2&&b.praca%3==0?'m':1;
      for(let k=0;k<nb;k++){const q=at(k*bw),w=at((k+1)*bw),y=tipos[k];
        // rés-do-chão
        let g;if(!lo){const nome=(lj.find(q=>q[1]==k)||[])[2],num=nr.filter(q=>Math.min(nb-1,Math.max(0,q[1]/bw|0))==k);
          g=num.length||!nome&&ent&&!ri&&ent.i==i&&ent.k==k?14:nome?12:(princ&&rua&&dado>.72&&!b.gal&&r()<.3?15:y===0&&!b.gal?0:b.gal?(r()<.6?9:0):dado<.5?16:1);
          const va=vao.get(k);if(g==14&&!va){entrada(F,NUM,b,q,w,nx,nz,ux,uz,bw,base,14,num.length&&num[0][2],S,wc,top);g=0}if(va)qv(F,q[0],q[1],w[0],w[1],va.sg-.02,base+3,nx,nz,k,.8,k+1,1,0,S,wc);else qv(F,q[0],q[1],w[0],w[1],base,base+3,nx,nz,k,0,k+1,1,g,S,g==16||g==14?[1,1,1]:wc);
          if(nome)LOJ.push([(q[0]+w[0])/2+nx*1.3,(q[1]+w[1])/2+nz*1.3,Math.atan2(nx,nz),nome,va]);
          if(nome){const ys=va?va.sg-2.42:base;SIG.push([q[0]+nx*.07,q[1]+nz*.07,w[0]+nx*.07,w[1]+nz*.07,ys+2.42,Math.min(ys+2.96,base+3.1),nx,nz,nome,r()]);
            if(r()<.4){const tc=[hex('#a32a24'),hex('#235c3c'),hex('#284a7c'),hex('#d8d2c0'),hex('#c98a22')][r()*5|0],B=F,o=1.15,i0=B.v(q[0]+nx*.05,ys+2.42,q[1]+nz*.05,nx*.5,.85,nz*.5,0,0,0,S,...tc),i1=B.v(w[0]+nx*.05,ys+2.42,w[1]+nz*.05,nx*.5,.85,nz*.5,0,0,0,S,...tc),i2=B.v(w[0]+nx*o,ys+2.05,w[1]+nz*o,nx*.5,.85,nz*.5,0,0,0,S,...tc),i3=B.v(q[0]+nx*o,ys+2.05,q[1]+nz*o,nx*.5,.85,nz*.5,0,0,0,S,...tc);B.t(i0,i1,i2);B.t(i0,i2,i3);B.t(i0,i2,i1);B.t(i0,i3,i2);qv(F,q[0]+nx*o,q[1]+nz*o,w[0]+nx*o,w[1]+nz*o,ys+1.87,ys+2.05,nx,nz,0,0,.1,.1,0,S,tc)}}}
        const yy=lo?y1s:base+3,vv=lo?(y1s-base)/3:1;if(top<=yy+.1)continue;
        const lay=y==='m'?0:y==='v'?7:y;
        qv(F,q[0],q[1],w[0],w[1],yy,top,nx,nz,k,vv,k+1,f,lay,S,y===10?PAR[(b.s+3)%PAR.length]:(var_>.6&&(k%4<2)&&princ?bc.map((v,i)=>v*.35+wc[i]*.65):wc));
        if(y==='m'){const o=.95,y0=base+3-.02,A=[q[0],q[1]],Bb=[w[0],w[1]],A2=[q[0]+nx*o,q[1]+nz*o],B2=[w[0]+nx*o,w[1]+nz*o],yb=Math.max(y0,yy);
          qv(F,A2[0],A2[1],B2[0],B2[1],yb,top-.15,nx,nz,k,Math.round(vv),k+1,f-.05,5,S,bc);
          qv(F,A[0],A[1],A2[0],A2[1],yb,top-.15,-ux,-uz,0,1,.28,f-.05,0,S,bc);qv(F,B2[0],B2[1],Bb[0],Bb[1],yb,top-.15,ux,uz,0,1,.28,f-.05,0,S,bc);
          const Q=[A,Bb,B2,A2];plano(F,Q,yb,-1,0,S,[.75,.73,.7]);plano(F,Q,top-.15,1,0,S,[.7,.68,.64]);
          for(let j=1;j<f;j++){const yj=base+j*3;if(yj<yy-.1)continue;qv(F,A2[0]+nx*.04,A2[1]+nz*.04,B2[0]+nx*.04,B2[1]+nz*.04,yj-.09,yj+.09,nx,nz,0,0,.1,.05,0,S,[.92,.9,.86])}}
        else if(y==='v'){const o=1.1;for(let j=1;j<f;j++){const yj=base+j*3;if(yj<yy-.1)continue;const A2=[q[0]+nx*o,q[1]+nz*o],B2=[w[0]+nx*o,w[1]+nz*o];const Q=[q,w,B2,A2];plano(F,Q,yj-.14,-1,0,S,[.8,.78,.74]);plano(F,Q,yj+.02,1,0,S,[.55,.42,.36]);const ly=var_<.4?23:0;
            qv(F,A2[0],A2[1],B2[0],B2[1],yj-.14,yj+.98,nx,nz,0,0,1,.37,ly,S,bc);qv(F,A2[0]-nx*.1,A2[1]-nz*.1,B2[0]-nx*.1,B2[1]-nz*.1,yj,yj+.98,-nx,-nz,0,0,1,.33,0,S,bc);qv(F,q[0],q[1],A2[0],A2[1],yj-.14,yj+.98,-ux,-uz,0,0,.34,.37,ly,S,bc);qv(F,B2[0],B2[1],w[0],w[1],yj-.14,yj+.98,ux,uz,0,0,.34,.37,ly,S,bc);
            qv(F,A2[0]+nx*.03,A2[1]+nz*.03,B2[0]+nx*.03,B2[1]+nz*.03,yj+.95,yj+1.02,nx,nz,0,0,.1,.05,0,S,[.9,.88,.84]);
            if(r()<.22){for(let g=0;g<4;g++){const s=.25+g*.62,cc=[[.8,.2,.2],[.9,.9,.88],[.2,.35,.6],[.85,.75,.4],[.15,.15,.17]][r()*5|0],e0=[A2[0]+ux*s+nx*.2,A2[1]+uz*s+nz*.2],e1=[e0[0]+ux*.5,e0[1]+uz*.5];qv(F,e0[0],e0[1],e1[0],e1[1],yj+.25+r()*.2,yj+.95,nx,nz,0,0,.1,.1,0,S,cc);qv(F,e1[0],e1[1],e0[0],e0[1],yj+.25,yj+.95,-nx,-nz,0,0,.1,.1,0,S,cc)}}}}
        else if((y===1||y===4||y===9)&&princ)for(let j=1;j<f;j++)if(r()<.13){const e=at((k+.5)*bw+(r()<.5?-1.25:1.25)*bw/3.2);caixa(F,e[0]+nx*.2,base+j*3+.55,e[1]+nz*.2,.8,.58,.34,-Math.atan2(uz,ux),[.88,.88,.86],0,S)}
      }
      if(b.gal)for(let j=1;j<f;j++)qv(F,a[0]+nx*.07,a[1]+nz*.07,c[0]+nx*.07,c[1]+nz*.07,base+j*3-.18,base+j*3+.92,nx,nz,0,0,l/3.2,.34,0,S,bc);
      if(!lo&&princ)qv(F,a[0]+nx*.05,a[1]+nz*.05,c[0]+nx*.05,c[1]+nz*.05,base+2.98,base+3.12,nx,nz,0,0,.1,.05,0,S,[.9,.88,.83]);
      if(var_<.35&&f>2)for(let j=2;j<=f;j++)qv(F,a[0]+nx*.025,a[1]+nz*.025,c[0]+nx*.025,c[1]+nz*.025,base+j*3-.12,base+j*3+.1,nx,nz,0,0,.1,.05,0,S,bc.map(v=>v*.5+.42));
    }});
    // cobertura
    let R=null;const telha=t=='casa'||(t=='pred'&&f<=6&&rg()<.9)||(t=='escola'&&rg()<.6)||t=='igreja'&&b.k!='smaria'||t=='anexo'&&r()<.6;
    if(telha&&!b.h&&b.k!='bombeiros'){const kc=.85+rg()*.25;R=telhado(C.t,p,top,b.j?1:rg(),[kc,kc*(.92+rg()*.1),kc*(.88+rg()*.1)],t=='igreja'?.75:.40,t=='anexo'?.15:.38);if(R){plano(F,p,top-.02,1,0,S,[.5,.48,.45]);const q=[R.a,R.b,R.c,R.d];plano(F,q,R.yb-.02,-1,0,S,[.86,.84,.8]);
        if(!R.hip)for(const[u,v,w]of[[R.b,R.c,R.f],[R.d,R.a,R.e]]){const l=Math.hypot(v[0]-u[0],v[1]-u[1]),nx=(v[1]-u[1])/l,nz=-(v[0]-u[0])/l;for(const s of[1,-1]){const o=[u,v,w].map((g,i)=>F.v(g[0]-nx*.36,i==2?R.yt-.12:R.yb,g[1]-nz*.36,nx*s,0,nz*s,i*.3,0,0,S,...wc));F.t(o[0],o[1],o[2]);F.t(o[0],o[2],o[1])}}
        const nc=t=='pred'?2+(r()*3|0):r()<.6?1:0;for(let k=0;k<nc;k++){const s=.2+.6*r(),x=R.e[0]+(R.f[0]-R.e[0])*s+(R.a[0]-R.e[0])*.25,z=R.e[1]+(R.f[1]-R.e[1])*s+(R.a[1]-R.e[1])*.25;caixa(F,x,top+.3,z,.55,1.6+(R.yt-top)*.5,.8,r()*0,[.9,.87,.8],0,S)}}}
    if(!R){const y=t=='pred'?top+.0:top;plano(F,p,y-.0,1,0,S,t=='ind'?[.62,.63,.63]:[.52,.40,.35],b.h);
      if(t!='igreja')rings.forEach(Q=>{for(let i=0;i<Q.length;i++){const a=Q[i],c=Q[(i+1)%Q.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.06)continue;const nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l,h=t=='pred'?.95:.5;qv(F,a[0],a[1],c[0],c[1],y,y+h,nx,nz,0,0,l/3.2,.3,0,S,wc);const x=a[0]-nx*.2,z=a[1]-nz*.2,x2=c[0]-nx*.2,z2=c[1]-nz*.2;qv(F,x,z,x2,z2,y,y+h,-nx,-nz,0,0,l/3.2,.3,0,S,wc);const e=[a,c,[x2,z2],[x,z]];plano(F,e,y+h,1,0,S,[.85,.83,.78])}});
      if(t=='pred'&&f>5){caixa(F,cx,y,cz,3.4,2.6,4.2,Math.atan2(p[1][0]-p[0][0],p[1][1]-p[0][1]),wc,0,S)}
      if(t=='ind')for(let k=0;k<3;k++)if(r()<.6)caixa(F,cx+(r()-.5)*8,y,cz+(r()-.5)*8,1.8,1.2,1.4,r()*3,[.7,.72,.73],0,S)}
    if(t=='pred'&&r()<.6){const x=cx+(r()-.5)*3,z=cz+(r()-.5)*3,y=top+(R?R.yt-top-.3:0);cil(F,x,y,z,.025,2.6,4,.025,0,0,0,0,.4,.4,.4);for(let k=0;k<4;k++)caixa(F,x,y+1.5+k*.28,z,1.1-k*.2,.02,.02,.6,[.55,.55,.55],0,S)}
  }
  // letreiros
  const nomes=[...new Set(SIG.map(s=>s[8]))],cv=document.createElement('canvas');cv.width=2048;cv.height=2048;const x=cv.getContext('2d'),TE=[['#a11d20','#fff'],['#f2efe6','#1f4a33'],['#1d3f73','#fff'],['#e6b422','#1b1b1b'],['#1c1c1e','#f0e6cf'],['#22603f','#fff']],cel=new Map;let ci=0;
  const FN=['800 52px "Barlow Condensed",Arial Narrow,Arial','600 48px Georgia,serif','italic 700 50px Georgia,serif','700 46px "Barlow Condensed",Arial'];
  const cela=(n,v)=>{const k=n+v;if(cel.has(k))return cel.get(k);if(ci>=148)return cel.values().next().value;const u=ci%4,w=ci/4|0;ci++;const[a,b]=TE[v];x.fillStyle=a;x.fillRect(u*512,w*55,512,55);x.fillStyle=b;x.font=FN[v%4].replace(/(\d+)px/,(m,d)=>(d*.86|0)+'px');x.textAlign='center';x.textBaseline='middle';x.fillText(n,u*512+256,w*55+29,480);cel.set(k,[u,w]);return[u,w]};
  for(const s of SIG){const C=bl(s[0],s[1]).s,[u,w]=cela(s[8],(s[8].length*5+(s[9]<.5?0:1))%6),u0=u/4+.002,u1=(u+1)/4-.002,v1=1-w*55/2048-.0006,v0=1-(w+1)*55/2048+.0006;const nx=s[6],nz=s[7];const i=C.v(s[0],s[4],s[1],nx,0,nz,u1,v0),j=C.v(s[2],s[4],s[3],nx,0,nz,u0,v0),k=C.v(s[2],s[5],s[3],nx,0,nz,u0,v1),m=C.v(s[0],s[5],s[1],nx,0,nz,u1,v1);C.t(i,k,j);C.t(i,m,k)}
  const ts=new T.CanvasTexture(cv);ts.colorSpace=T.SRGBColorSpace;ts.anisotropy=8;const MS=new T.MeshStandardMaterial({map:ts,roughness:.5,side:T.DoubleSide,emissive:0xffffff,emissiveMap:ts,emissiveIntensity:0});
  MS.onBeforeCompile=s=>{s.uniforms.uN=U.noite;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uN;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance=diffuseColor.rgb*uN*1.1;')};
  // números de polícia
  {const ids=[...new Set(NUM.map(n=>n[5]))].slice(0,640),cn=document.createElement('canvas');cn.width=cn.height=2048;const c=cn.getContext('2d');c.textAlign='center';c.textBaseline='middle';ids.forEach((n,i)=>{const u=i%20*102,v=(i/20|0)*64;c.fillStyle='#1d3f86';c.fillRect(u,v,102,64);c.fillStyle='#f6f4ec';c.fillRect(u+4,v+4,94,56);c.fillStyle='#15233f';c.font='700 44px "Barlow Condensed",Arial Narrow,Arial';c.fillText(n,u+51,v+34,84)});
    const tn=new T.CanvasTexture(cn);tn.colorSpace=T.SRGBColorSpace;tn.anisotropy=8;const G=new Builder({uv:2}),ix=new Map(ids.map((n,i)=>[n,i]));for(const[x,z,y,nx,nz,n]of NUM){const i=ix.get(n);if(i==null)continue;const u=i%20*102/2048,v=1-(i/20|0)*64/2048,w=.21,h=.13;const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>G.v(x+nz*w*a,y+h*b,z-nx*w*a,nx,0,nz,a<0?u:u+102/2048,b<0?v-64/2048:v));G.t(q[0],q[1],q[2]);G.t(q[0],q[2],q[3])}
    if(G.i.length)scene.add(new T.Mesh(G.geo(),new T.MeshStandardMaterial({map:tn,roughness:.35})))}
  Lj.erguerLojas(scene,parede);marcosEspeciais(bl,marcos,O,scene);estacao(bl(20,100),O,scene);
  for(const C of BL.values())for(const[k,m]of[['f',MF],['t',MT],['s',MS]]){if(!C[k].i.length)continue;const o=new T.Mesh(C[k].geo(),m);o.castShadow=k!='s';o.receiveShadow=true;o.matrixAutoUpdate=false;scene.add(o);C[k]=null}
  return{marcos,SIG,LOJ}}
function marcosEspeciais(bl,M,O,scene){
  const w=hex('#f5f3ec'),ci=hex('#c9c3b5');
  let b=M.mercado;if(b){ // Mercado e Loja do Cidadão: volume branco com cobertura inclinada
    const F=bl(b.cx,b.cz).f,p=b.p,y=b.y0;let u=[1,0],bl_=0;p.forEach((a,i)=>{const c=p[(i+1)%p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>bl_){bl_=l;u=[(c[0]-a[0])/l,(c[1]-a[1])/l]}});const pr=p.map(q=>q[0]*u[0]+q[1]*u[1]),mn=Math.min(...pr),mx=Math.max(...pr),h=q=>y+5.5+7.5*((q[0]*u[0]+q[1]*u[1]-mn)/(mx-mn));
    p.forEach((a,i)=>{const c=p[(i+1)%p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.1)return;const nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l;const long=l>bl_*.6,h0=h(a),h1=h(c);const e=(ya0,ya1,yb0,yb1,ly,cc,o=0)=>{const n=l/3.2;const I=[[a,ya0,0],[c,yb0,n],[c,yb1,n],[a,ya1,0]].map(([q,yy,uu])=>F.v(q[0]+nx*o,yy,q[1]+nz*o,nx,0,nz,uu,(yy-y)/3,ly,3,...cc));F.t(I[0],I[2],I[1]);F.t(I[0],I[3],I[2])};
      e(y-3,h0,y-3,h1,0,w);if(long)e(y+1.2,h0-1.6,y+1.2,h1-1.6,22,w,.05);else e(y+.1,y+3,y+.1,y+3,12,w,.05)});
    const I=p.map(q=>F.v(q[0],h(q),q[1],0,1,0,0,0,0,3,.8,.79,.76));T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).forEach(t=>{F.t(I[t[0]],I[t[2]],I[t[1]]);F.t(I[t[0]],I[t[1]],I[t[2]])})}
  b=M.smaria;if(b){const F=bl(b.cx,b.cz).f;const q=b.p.reduce((a,c)=>c[0]<a[0]?c:a);const x=q[0]+3.2,z=q[1]+1.5;caixa(F,x,b.y0-2,z,3.4,26,3.4,.15,w);caixa(F,x,b.y0+24,z,2.4,3.2,2.4,.15,w);for(const s of[-1,0,1])caixa(F,x+s*.8,b.y0+11,z,.35,11,3.6,.15,[.35,.4,.45]);caixa(F,x,b.y0+27.2,z,.14,2.6,.14,0,ci);caixa(F,x,b.y0+28.7,z,1.3,.14,.14,.4,ci)}
  b=M.capela;if(b){const F=bl(b.cx,b.cz).f;let k=0,l0=1e9;b.p.forEach((a,i)=>{const c=b.p[(i+1)%b.p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>4&&l<l0){l0=l;k=i}});const a=b.p[k],c=b.p[(k+1)%b.p.length],x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,an=-Math.atan2(c[1]-a[1],c[0]-a[0]);const nx=(c[1]-a[1])/l0,nz=-(c[0]-a[0])/l0;caixa(F,x+nx*.06,b.y0-.4,z+nz*.06,1.9,3.6,.2,an,ci);caixa(F,x+nx*.1,b.y0-.3,z+nz*.1,1.4,3.1,.2,an,hex('#5a3a28'));caixa(F,x+nx*.1,b.y0+5,z+nz*.1,.9,1.2,.1,an,[.2,.22,.25]);caixa(F,a[0]*.85+x*.15,b.topo,a[1]*.85+z*.15,1.3,2.4,.8,an,w);for(const s of[a,c])caixa(F,s[0],b.y0-1,s[1],.5,b.topo-b.y0+1.4,.5,an,ci)}
  b=M.bombeiros;if(b){const F=bl(b.cx,b.cz).f;caixa(F,b.cx,b.topo-1,b.cz,4,8,4,.4,w);caixa(F,b.cx,b.topo+7,b.cz,4.6,.4,4.6,.4,hex('#a4452f'));for(let i=0;i<b.p.length;i++){const a=b.p[i],c=b.p[(i+1)%b.p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>14){const nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l;for(let s=2;s+4.2<l;s+=5){const g=k=>[a[0]+(c[0]-a[0])*k/l+nx*.08,a[1]+(c[1]-a[1])*k/l+nz*.08],q=g(s),v=g(s+4);qv(F,q[0],q[1],v[0],v[1],b.y0-.2,b.y0+3.6,nx,nz,0,0,1,1.25,15,2,hex('#b3261e'));}break}}}
  b=M.quiosque;if(b){const F=bl(b.cx,b.cz).f,p=b.p,y=H(b.cx,b.cz);const br=hex('#6b3b2e');p.forEach((a,i)=>{const c=p[(i+1)%p.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<.1)return;const nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l;qv(F,a[0],a[1],c[0],c[1],y-1,y+3.2,nx,nz,0,0,l/3.2,1.3,0,1,br);if(l>6)qv(F,a[0]+nx*.05,a[1]+nz*.05,c[0]+nx*.05,c[1]+nz*.05,y,y+2.7,nx,nz,0,0,Math.round(l/3.2),1,13,1,br);qv(F,a[0]+nx*.35,a[1]+nz*.35,c[0]+nx*.35,c[1]+nz*.35,y+2.9,y+3.6,nx,nz,0,0,.1,.1,0,1,[.06,.06,.065])});plano(F,p,y+3.6,1,0,1,[.12,.12,.12]);
    // esplanada com cadeiras amarelas
    const r=rnd(9);for(let k=0;k<40;k++){const an=r()*6.28,d=11+r()*9,x=b.cx+Math.cos(an)*d,z=b.cz+Math.sin(an)*d;if(classe(x,z)==1||colis.get(ck(x,z))?.some(s=>dseg(x,z,s)<1.3))continue;if(classe(x,z)<2)continue;const yy=H(x,z)+.03;caixa(F,x,yy+.7,z,.7,.04,.7,an,[.75,.75,.74]);cil(F,x,yy,z,.04,.7,6,.04,0,0,0,1,.3,.3,.3);for(let c=0;c<3;c++){const g=an+c*2.1,X=x+Math.cos(g)*.75,Z=z+Math.sin(g)*.75;caixa(F,X,yy+.42,Z,.42,.05,.42,-g,hex('#e8b81c'));caixa(F,X+Math.cos(g)*.2,yy+.45,Z+Math.sin(g)*.2,.05,.42,.42,-g,hex('#e8b81c'));cil(F,X,yy,Z,.03,.42,4,.03,0,0,0,1,.5,.4,.1)}if(k%3==0){cil(F,x,yy,z,.03,2.4,5,.03,0,0,0,1,.8,.8,.8);cil(F,x,yy+2.05,z,1.4,.5,8,.05,0,0,0,1,...(k%2?hex('#e8b81c'):hex('#cbbd9c')))}}}
  // fonte do Largo da República
  {let best=null;for(let k=0;k<400&&!best;k++){const a=k*2.4,d=2+k*.09,x=112.8+Math.cos(a)*d*2,z=-566+Math.sin(a)*d*2;let ok=true;for(let i=0;i<8;i++){const c=classe(x+Math.cos(i*.785)*5,z+Math.sin(i*.785)*5);if(c==1||colis.get(ck(x,z))?.some(s=>dseg(x,z,s)<7))ok=false}if(ok)best=[x,z]}
    if(best){const[x,z]=best,F=bl(x,z).f,y=H(x,z);cil(F,x,y-.3,z,4.2,.75,28,4.2,0,0,0,1,...ci);const ag=new T.Mesh(new T.CircleGeometry(4,28).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x5b6b46,roughness:.06,metalness:.1}));ag.position.set(x,y+.36,z);scene.add(ag);M.fonte={x,y:y+.36,z}}}
  // Chafariz de D. Maria II (1849)
  {const c=[-605,-245];const x=c[0]+.5,z=c[1]+.5,F=bl(x,z).f,y=H(x,z),st=hex('#bdb4a0');cil(F,x,y-.3,z,2.7,.95,8,2.8,0,0,0,1,...st);cil(F,x,y+.55,z,2.3,.02,8,2.3,0,0,0,1,.12,.16,.13);caixa(F,x,y,z,.95,2.9,.95,.4,st);caixa(F,x,y+2.9,z,1.35,.22,1.35,.4,st);caixa(F,x,y+3.12,z,1,.25,1,.4,st);cil(F,x,y+3.37,z,.14,.25,8,.3,0,0,0,1,...st);cil(F,x,y+3.62,z,.3,.35,8,.22,0,0,0,1,...st);cil(F,x,y+3.97,z,.12,.2,8,.02,0,0,0,1,...st);for(const s of[-1,1])caixa(F,x+Math.cos(.4)*s*1,y+1.5,z-Math.sin(.4)*s*1,1,.06,.06,.4,[.1,.1,.1]);for(let i=0;i<8;i++){const a=i*.785,b=a+.785;parede(x+Math.cos(a)*2.8,z+Math.sin(a)*2.8,x+Math.cos(b)*2.8,z+Math.sin(b)*2.8,y-1,y+1)}M.chafariz={cx:x,cz:z}}
  // muros saloios brancos
  for(const m of O.walls){for(let i=1;i<m.length;i++){const a=m[i-1],c=m[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.ceil(l/4);for(let k=0;k<n;k++){const g=t=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t],p=g((k+.5)/n);if(p[0]<X0||p[0]>X1||p[1]<Z0||p[1]>Z1||classe(...p)==1)continue;caixa(bl(...p).f,p[0],H(...p)-.6,p[1],l/n+.05,2.1,.35,-Math.atan2(c[1]-a[1],c[0]-a[0]),hex('#efece2'),0,k)}parede(a[0],a[1],c[0],c[1],-50,H(a[0],a[1])+1.4)}}
  for(const m of O.fences)for(let i=1;i<m.length;i++){const a=m[i-1],c=m[i],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.ceil(l/2.5);for(let k=0;k<n;k++){const t=(k+.5)/n,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t;if(x<X0||x>X1||z<Z0||z>Z1||classe(x,z)==1)continue;const F=bl(x,z).f,y=H(x,z),an=-Math.atan2(c[1]-a[1],c[0]-a[0]),g=[.32,.38,.36];caixa(F,x,y-.2,z,.06,1.7,.06,an,g);for(const h of[.3,.8,1.3])caixa(F,x,y+h,z,l/n,.04,.03,an,g)}}
}
export const dseg=(x,z,s)=>{const dx=s[2]-s[0],dz=s[3]-s[1],l=dx*dx+dz*dz,t=l?clamp(((x-s[0])*dx+(z-s[1])*dz)/l,0,1):0;return Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)};
export let linhas=[];
function estacao(C,O,scene){
  const F=C.f,RA=new Builder,BA=new Builder,CO=new Builder(E);linhas=O.rail;
  const conc=hex('#b9b5ab'),br=[.80,.80,.79];
  for(const r of O.rail){const q=reamostra(r.p,4);fita(BA,q,3.6,-.22);tabuleiro(q,1.05,-.2);
    // taludes do balastro
    for(const s of[-1,1]){let p=-1,p2=-1;q.forEach((c,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)];let dx=b[0]-a[0],dz=b[2]-a[2];const l=Math.hypot(dx,dz);dx/=l;dz/=l;const u=BA.v(c[0]-dz*s*1.8,c[1]-.22,c[2]+dx*s*1.8,-dz*s*.7,.7,dx*s*.7),v=BA.v(c[0]-dz*s*2.6,c[1]-1,c[2]+dx*s*2.6,-dz*s*.7,.7,dx*s*.7);if(p>=0){if(s<0){BA.t(p,u,p2);BA.t(p2,u,v)}else{BA.t(p,p2,u);BA.t(p2,v,u)}}p=u;p2=v})}
    for(const s of[-.75,.75]){fita(RA,q,.075,0,s);fita(RA,q,.13,-.13,s);for(const o of[-.0375,.0375]){let p=-1,p2=-1;q.forEach((c,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)];let dx=b[0]-a[0],dz=b[2]-a[2];const l=Math.hypot(dx,dz);dx/=l;dz/=l;const k=s+o,sg=Math.sign(o),u=RA.v(c[0]-dz*k,c[1],c[2]+dx*k,-dz*sg,0,dx*sg),v=RA.v(c[0]-dz*k,c[1]-.14,c[2]+dx*k,-dz*sg,0,dx*sg);if(p>=0){RA.t(p,u,p2);RA.t(p2,u,v)}p=u;p2=v})}}
    // tabuleiro onde o terreno desce
    for(let i=1;i<q.length;i++){const c=q[i],a=q[i-1],g=Math.min(H(c[0],c[2]),H(c[0]+3,c[2]),H(c[0]-3,c[2]));if(c[1]-g>2.2){const l=Math.hypot(c[0]-a[0],c[2]-a[2]);caixa(CO,(c[0]+a[0])/2,c[1]-1.25,(c[2]+a[2])/2,l+.1,.95,4.6,-Math.atan2(c[2]-a[2],c[0]-a[0]),conc)}}
    // catenária
    const L=comp(r.p);for(let s=20;s<L-5;s+=48){const t=troço(r.p,s,s+1);if(t.length<2)continue;const[a,b]=t;const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,X=a[0]-dz/l*3,Z=a[2]+dx/l*3;if(X<X0||X>X1||Z<Z0||Z>Z1||classe(X,Z)==1)continue;let ok=true;for(const o of O.rail)for(const p of o.p)if(o!==r&&Math.hypot(p[0]-X,p[2]-Z)<1.6)ok=false;if(!ok)continue;const y=H(X,Z);caixa(CO,X,y-.5,Z,.28,a[1]+7-y,.28,0,[.42,.45,.45]);caixa(CO,(X+a[0])/2,a[1]+5.9,(Z+a[2])/2,3.1,.08,.08,-Math.atan2(a[2]-Z,a[0]-X),[.45,.47,.47])}
    fita(RA,q,.02,5.55);fita(RA,q,.025,6.6)}
  // plataformas reais (OSM) e cobertura
  for(const p of O.plat){let cx=0,cz=0;p.forEach(q=>{cx+=q[0]/p.length;cz+=q[1]/p.length});if(Math.hypot(cx-43,cz-115)>160)continue;let a=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];a+=q[0]*r[1]-q[1]*r[0]});const P=a>0?p:p.slice().reverse();let y=0,k=0;for(const r of O.rail)for(const q of r.p){const d=Math.hypot(q[0]-cx,q[2]-cz);if(d<25){y+=q[1];k++}}y=y/(k||1)+.85;plat.push({P,y});plano(F,P,y,1,0,1,[.72,.70,.66]);P.forEach((q,i)=>{const r=P[(i+1)%P.length],l=Math.hypot(r[0]-q[0],r[1]-q[1]);if(l>.1)qv(F,q[0],q[1],r[0],r[1],y-1.6,y,(r[1]-q[1])/l,-(r[0]-q[0])/l,0,0,.2,.1,0,1,[.6,.58,.55])});
    // pala metálica ao longo da plataforma
    let u=[1,0],bL=0;P.forEach((q,i)=>{const r=P[(i+1)%P.length],l=Math.hypot(r[0]-q[0],r[1]-q[1]);if(l>bL){bL=l;u=[(r[0]-q[0])/l,(r[1]-q[1])/l]}});}
  // linha de referência: média das vias junto à estação
  const near=O.rail.filter(r=>r.p.some(q=>Math.hypot(q[0]-43,q[2]-115)<30));let ref=null;for(const r of near)if(!ref||comp(r.p)>comp(ref.p))ref=r;
  if(ref){const q=reamostra(ref.p,2);let k=0;q.forEach((c,i)=>{if(Math.hypot(c[0]-43,c[2]-115)<Math.hypot(q[k][0]-43,q[k][2]-115))k=i});const c=q[k],a=q[Math.max(0,k-15)],b=q[Math.min(q.length-1,k+15)];let ux=b[0]-a[0],uz=b[2]-a[2];const l=Math.hypot(ux,uz);ux/=l;uz/=l;const vx=-uz,vz=ux;
    // centro transversal: média das vias paralelas
    let os=[];for(const r of near)for(const p of r.p){const s=(p[0]-c[0])*ux+(p[2]-c[2])*uz;if(Math.abs(s)<20)os.push((p[0]-c[0])*vx+(p[2]-c[2])*vz)}const o0=Math.min(...os)-6,o1=Math.max(...os)+6,y=c[1];const P=(s,o)=>[c[0]+ux*s+vx*o,c[2]+uz*s+vz*o];ES.p=P;ES.y=y;ES.o0=o0;ES.o1=o1;ES.u=[ux,uz];
    // três abóbadas brancas onduladas
    const NS=72,NO=10,L=78,B=F;for(const lado of[1,-1]){const G=[];for(let i=0;i<=NS;i++){const row=[];for(let j=0;j<=NO;j++){const s=-L/2+L*i/NS,t=j/NO,o=o0+(o1-o0)*t;const w=Math.abs(Math.sin((s/L+.5)*3*Math.PI)),h=y+6.6+2.6*Math.pow(w,.75)+.9*Math.pow(Math.abs(t-.5)*2,2)-(lado<0?.22:0);const[X,Z]=P(s,o);const e=.05,w2=Math.abs(Math.sin(((s+e)/L+.5)*3*Math.PI)),dh=(2.6*Math.pow(w2,.75)-2.6*Math.pow(w,.75))/e;const nl=Math.hypot(1,Math.min(3,Math.abs(dh)));const d=clamp(dh,-3,3);row.push(B.v(X,h,Z,-d*ux/nl*lado,lado/nl,-d*uz/nl*lado,.1,.1,0,1,...br))}G.push(row)}for(let i=0;i<NS;i++)for(let j=0;j<NO;j++){const a=G[i][j],b=G[i+1][j],c2=G[i+1][j+1],d=G[i][j+1];if(lado>0){B.t(a,d,b);B.t(b,d,c2);}else{B.t(a,b,d);B.t(b,c2,d)}}}
    for(let i=0;i<=3;i++)for(const o of[o0+1.2,o1-1.2]){const[X,Z]=P(-L/2+L*i/3,o);cil(F,X,y-2.5,Z,.35,9.2,10,.28,0,0,0,1,.12,.13,.14);}
    // mastros inclinados
    for(const i of[1,2,3])for(const o of[o0-1,o1+1]){const[X,Z]=P(-L/2+L*(i-.5)/3,o),[X2,Z2]=P(-L/2+L*(i-.5)/3+4,o);const n=8;for(let k=0;k<n;k++){const t=k/n;cil(F,X+(X2-X)*t,y-1+13*t,Z+(Z2-Z)*t,.24,13/n+.05,7,.24,0,0,0,1,...br)}}
    // palas longas
    for(const sg of[-1,1])for(const p of plat){let mo=0;p.P.forEach(q=>mo+=((q[0]-c[0])*vx+(q[1]-c[2])*vz)/p.P.length);for(let s=L/2+2;s<L/2+62;s+=6){const[X,Z]=P(sg*(s+3),mo);caixa(F,X,p.y+3.9,Z,6.02,.22,6.4,-Math.atan2(uz,ux),[.78,.79,.8]);if(Math.round((s-L/2)/6)%2==0)caixa(F,X,p.y,Z,.3,3.9,.3,-Math.atan2(uz,ux),[.15,.16,.17])}}
    // átrio envidraçado do lado de Agualva
    const lado=P(0,o1+4)[0]>P(0,o0-4)[0]?1:-1,oe=lado>0?o1:o0;for(let s=-30;s<30;s+=6){const[X,Z]=P(s+3,oe+lado*4.5),g=H(X,Z);if(classe(X,Z)==1)continue;caixa(F,X,g-.3,Z,6,4.4,6,-Math.atan2(uz,ux),[.5,.52,.54],s%12?22:12,s);const e=[[-3,-3],[3,-3],[3,3],[-3,3]].map(([a,b])=>[X+ux*a+vx*b,Z+uz*a+vz*b]);e.forEach((q,i)=>parede(...q,...e[(i+1)%4],g-3,g+4.1))}
  }
  const add=(b,m)=>{const o=new T.Mesh(b.geo(),m);o.castShadow=o.receiveShadow=true;scene.add(o)};
  const tb=tex('balastro.jpg',true),mb=new T.MeshStandardMaterial({roughness:1});mb.onBeforeCompile=s=>{s.uniforms.uA={value:tb};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D uA;').replace('#include <color_fragment>','diffuseColor.rgb=texture2D(uA,vW.xz/1.7).rgb;')};
  mb.side=T.DoubleSide;add(BA,mb);scene.children[scene.children.length-1].name='balastro';add(RA,new T.MeshStandardMaterial({color:0x7d7a76,metalness:.85,roughness:.35,side:T.DoubleSide}));add(CO,MF);
  // travessas
  const pts=[];for(const r of O.rail){for(const q of reamostra(r.p,.72))pts.push(q)}const tv=new T.InstancedMesh(new T.BoxGeometry(2.5,.16,.26),new T.MeshStandardMaterial({color:0x9a948a,roughness:.95}),pts.length),m=new T.Matrix4;let k=0;for(const r of O.rail){const q=reamostra(r.p,.72);q.forEach((c,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)];m.makeRotationY(Math.atan2(b[0]-a[0],b[2]-a[2])).setPosition(c[0],c[1]-.2,c[2]);tv.setMatrixAt(k++,m)})}tv.receiveShadow=true;scene.add(tv);
}
export const plat=[],ES={};
export function longe(scene,D){
  const n=D.x.length,h=(x,z)=>{let i=0,j=0;while(i<n-2&&D.x[i+1]<x)i++;while(j<n-2&&D.x[j+1]<z)j++;const u=clamp((x-D.x[i])/(D.x[i+1]-D.x[i]),0,1),v=clamp((z-D.x[j])/(D.x[j+1]-D.x[j]),0,1),g=(a,b)=>D.h[b*n+a];return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v};
  const B=new Builder(E),r=rnd(3);for(const[k,p]of D.b){const f=Math.floor((k-1)/3)||1,ind=k%3==2;let cx=0,cz=0,a=0;p.forEach((q,i)=>{cx+=q[0]/p.length;cz+=q[1]/p.length;const s=p[(i+1)%p.length];a+=q[0]*s[1]-q[1]*s[0]});const y=h(cx,cz),P=a>0?p:p.slice().reverse(),w=ind?[.8,.8,.78]:PAR[r()*PAR.length|0],S=r()*90|0,top=y+f*3;P.forEach((q,i)=>{const s=P[(i+1)%P.length],l=Math.hypot(s[0]-q[0],s[1]-q[1]);if(l<1)return;qv(B,q[0],q[1],s[0],s[1],y-4,top,(s[1]-q[1])/l,-(s[0]-q[0])/l,0,-1.33,Math.max(1,Math.round(l/3.2)),f,ind?19:i%2?1:5,S,w)});plano(B,P,top,1,0,S,ind?[.65,.65,.65]:[.62,.30,.20])}
  const o=new T.Mesh(B.geo(),MF);o.matrixAutoUpdate=false;scene.add(o);
  const G=new Builder({color:3});for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=D.x[i],z=D.x[j],d=x>X0-30&&x<X1+30&&z>Z0-30&&z<Z1+30;const y=D.h[j*n+i]-(d?25:.6);const g=(a,b)=>D.h[clamp(b,0,n-1)*n+clamp(a,0,n-1)],dx=(g(i+1,j)-g(i-1,j))/Math.max(60,D.x[Math.min(n-1,i+1)]-D.x[Math.max(0,i-1)]),dz=(g(i,j+1)-g(i,j-1))/Math.max(60,D.x[Math.min(n-1,j+1)]-D.x[Math.max(0,j-1)]),l=Math.hypot(dx,1,dz);const v=r()*.05,mt=clamp((D.h[j*n+i]-90)/250,0,1);G.v(x,y,z,-dx/l,1/l,-dz/l,.20-.08*mt+v,.22-.05*mt+v,.10-.02*mt+v*.6)}
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;G.t(a,a+n,a+1);G.t(a+1,a+n,a+n+1)}
  const g=new T.Mesh(G.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:1}));g.matrixAutoUpdate=false;scene.add(g)}
