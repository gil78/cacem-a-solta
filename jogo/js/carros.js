import * as T from 'three';import{gunzip,rnd,U,clamp}from'./util.js';import{MOTAS,modelos}from'./motas.js';
//          tinta     preto     cromado   farol     farolim   junta     matríc.   borracha  jante     disco     interior  vidro     pisca     grelha    espelho
const COR=[[1,1,1],[.022,.022,.024],[.78,.79,.8],[.80,.84,.88],[.42,.012,.012],[.004,.004,.004],[.9,.9,.9],[.018,.018,.019],[.52,.53,.55],[.30,.30,.31],[.045,.045,.05],[.012,.016,.018],[.62,.25,.04],[.010,.010,.012],[.7,.75,.8]];
const RM=[[.42,.35],[.62,0],[.12,1],[.06,.55],[.10,.1],[.9,0],[.4,0],[.86,0],[.30,.9],[.35,.95],[.85,0],[.03,.0],[.15,.1],[.45,.2],[.02,1]];
export const PALETA=[[.74,.75,.76],[.74,.75,.76],[.80,.80,.79],[.80,.80,.79],[.30,.31,.33],[.12,.125,.135],[.018,.018,.02],[.018,.018,.02],[.02,.045,.13],[.05,.12,.27],[.33,.018,.018],[.45,.40,.32],[.05,.12,.08],[.55,.09,.03],[.16,.17,.10]];
function mat(vidro,simples){
  const m=simples?new T.MeshStandardMaterial():new T.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.04});
  if(vidro&&!simples){m.transparent=true;m.opacity=.62;m.clearcoat=0;m.depthWrite=false}
  m.envMapIntensity=1.15;if(!vidro&&!simples)m.side=T.DoubleSide;
  m.onBeforeCompile=s=>{s.uniforms.uN=U.noite;s.uniforms.uC={value:COR.map(c=>new T.Vector3(...c))};s.uniforms.uR={value:RM.map(c=>new T.Vector2(...c))};
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float aM;attribute vec4 iC;varying float vM;varying vec4 vC;varying vec3 vL;`).replace('#include <begin_vertex>',`#include <begin_vertex>
vM=aM;vC=iC;vL=position;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uC[15];uniform vec2 uR[15];uniform float uN;varying float vM;varying vec4 vC;varying vec3 vL;float pint;int mi;float luz;`)
    .replace('#include <color_fragment>',`mi=int(vM+.5);pint=mi==0?1.:0.;vec3 cb=uC[mi];
if(mi==0){cb=vC.rgb;}
if(mi==13){float g=step(.45,fract(vL.y*34.));cb*=.5+2.5*g;}
if(mi==3){float g=length(fract(vL.xy*vec2(9.,11.))-.5);cb=mix(vec3(.05),cb,smoothstep(.5,.2,g)*.85+.15);}
diffuseColor.rgb=cb;float suj=smoothstep(.75,.15,vL.y)*.16;if(mi==0)diffuseColor.rgb=mix(cb,vec3(.23,.21,.18),suj*.8);luz=floor(vC.a+.001);`)
    .replace('#include <roughnessmap_fragment>',`float roughnessFactor=uR[mi].x+suj*pint;`).replace('#include <metalnessmap_fragment>',`float metalnessFactor=uR[mi].y;`)
    .replace('#include <emissivemap_fragment>',`float far=mod(luz,2.);float trav=mod(floor(luz/2.),2.);float pis=mod(floor(luz/4.),2.);
if(mi==3)totalEmissiveRadiance+=vec3(1.,.96,.86)*far*6.;if(mi==4)totalEmissiveRadiance+=vec3(1.,.03,.02)*(far*.7+trav*4.5);if(mi==12)totalEmissiveRadiance+=vec3(1.,.42,.03)*pis*4.;`)
    .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat*=pint+(mi==3||mi==4||mi==12?1.:0.);
#endif`)};
  m.customProgramCacheKey=()=>'car'+vidro+simples;return m}
const M_={};
export const TIPOS={hatch:{m:1150,f:7.2,vm:48,n:'Pardal',g:.9},carrinha:{m:1450,f:7,vm:52,n:'Andorinha SW'},berlina:{m:1480,f:8.2,vm:58,n:'Açor'},suv:{m:1650,f:7.2,vm:50,n:'Lince'},furgao:{m:1900,f:5.6,vm:42,n:'Formiga'},coupe:{m:1350,f:12,vm:74,n:'Relâmpago'},autocarro:{m:11000,f:3.4,vm:25,n:'Autocarro'},mota:{m:250,f:9.5,vm:50,n:'Faísca',moto:1},scooter:{m:170,f:5.4,vm:27,n:'Abelhinha',moto:1}};
const HI=16,LO=130;
export async function carregar(scene,D){
  const G={};M_.t=mat(false,false);M_.v=mat(true,false);M_.s=mat(false,true);M_.w=mat(false,true);
  const mk=async d=>{const[p,n,m,i]=await Promise.all([d.p,d.n,d.m,d.i].map(gunzip));const P=new Int16Array(p.buffer),q=new Float32Array(P.length);for(let k=0;k<q.length;k++)q[k]=P[k]/5000;
    const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(n.buffer),3,true));g.setAttribute('aM',new T.BufferAttribute(m,1));const ix=new Uint16Array(i.buffer);g.setIndex(new T.BufferAttribute(ix,1));g.userData.o=d.o;return g};
  // o autocarro tem coordenadas até 5.5 m -> int16/5000 = 6.55 m, cabe
  const pool=(g,m,n,sh)=>{const a=new T.InstancedMesh(g,m,n);a.count=0;a.frustumCulled=false;a.castShadow=sh;a.receiveShadow=true;const at=new T.InstancedBufferAttribute(new Float32Array(n*4),4);at.setUsage(T.DynamicDrawUsage);a.instanceMatrix.setUsage(T.DynamicDrawUsage);a.geometry.setAttribute('iC',at);a.userData.iC=at;scene.add(a);return a};
  for(const k in D){const d=D[k],[h,l,wh,wl]=await Promise.all([mk(d.hi),mk(d.lo),mk(d.wh),mk(d.wl)]);
    h.addGroup(0,h.userData.o,0);h.addGroup(h.userData.o,h.index.count-h.userData.o,1);
    G[k]={...d,alt:d.h,h:pool(h,[M_.t,M_.v],HI,true),l:pool(l,M_.s,k=='autocarro'?30:LO,true),ll:pool(l.clone(),M_.s,k=='autocarro'?10:500,false),wh:pool(wh,M_.w,HI*4,true),wl:pool(wl,M_.w,(k=='autocarro'?30:LO)*4,false)}}
  for(const k in MOTAS){const d=modelos(k),h=d.hi;h.addGroup(0,h.userData.o,0);h.addGroup(h.userData.o,h.index.count-h.userData.o,1);G[k]={...d,moto:1,alt:d.h,h:pool(h,[M_.t,M_.v],HI,true),l:pool(d.lo,M_.s,50,true),ll:pool(d.ll,M_.s,120,false),wh:pool(d.wh,M_.w,HI*2,true),wl:pool(d.wl,M_.w,100,false)}}
  // matrículas originais (formato português AA 00 AA)
  const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;const x=cv.getContext('2d'),r=rnd(4),L='ABCDEFGHIJLMNOPQRSTUVXZ';
  for(let i=0;i<64;i++){const u=i%4*256,v=(i>>2)*64;x.fillStyle='#f4f4f0';x.fillRect(u,v,256,64);x.fillStyle='#1c3f9a';x.fillRect(u,v,26,64);x.fillStyle='#fff';x.font='bold 18px Arial';x.fillText('P',u+6,v+54);x.fillStyle='#111';x.font='bold 46px Arial Narrow, Arial';x.textAlign='center';const c=()=>L[r()*L.length|0],n=()=>r()*10|0;x.fillText(c()+c()+' '+n()+n()+' '+c()+c(),u+142,v+49,216);x.textAlign='left'}
  const pt=new T.CanvasTexture(cv);pt.colorSpace=T.SRGBColorSpace;pt.anisotropy=8;
  const pg=new T.PlaneGeometry(.52,.11),pm=new T.MeshStandardMaterial({map:pt,roughness:.35});pm.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float iP;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((uv.x+mod(iP,4.))/4.,1.-(1.-uv.y+floor(iP/4.))/16.);')};
  const pl=new T.InstancedMesh(pg,pm,400);pl.frustumCulled=false;pl.count=0;const ip=new T.InstancedBufferAttribute(new Float32Array(400),1);ip.setUsage(T.DynamicDrawUsage);pg.setAttribute('iP',ip);scene.add(pl);
  const m=new T.Matrix4,w=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,v=new T.Vector3,one=new T.Vector3(1,1,1),fl=new T.Vector3(-1,1,1),pq=new T.Quaternion;
  const all=Object.values(G);
  return{G,begin(){for(const g of all)g.h.count=g.l.count=g.ll.count=g.wh.count=g.wl.count=0;pl.count=0},
    // car: {t,M:Matrix4,cor:[r,g,b],id,luz(bitmask),st,ro} 
    put(c,niv){const g=G[c.t],rodas=niv>0;let b=niv>1&&g.h.count<HI?g.h:niv>0&&g.l.count<g.l.instanceMatrix.count?g.l:g.ll,h=b===g.h;if(b.count>=b.instanceMatrix.count)return;const i=b.count++;b.setMatrixAt(i,c.M);b.userData.iC.setXYZW(i,c.cor[0],c.cor[1],c.cor[2],(c.luz||0));
      if(rodas&&b!==g.ll){const wb=h?g.wh:g.wl;for(let k=0;k<4;k+=g.moto?2:1){const f=k<2,s=k%2?-1:1;e.set((c.ro||0)*(1),f?(c.st||0):0,0,'YXZ');q.setFromEuler(e);
        const y=g.R+(c.sus&&!g.moto?c.sus[k]:0);v.set(s*g.tw,y,f?g.wf:g.wb);if(s<0){pq.setFromAxisAngle(Y,Math.PI);e.set(-(c.ro||0),f?(c.st||0):0,0,'YXZ');q.setFromEuler(new T.Euler(0,f?(c.st||0):0,0)).multiply(pq).multiply(new T.Quaternion().setFromAxisAngle(X,-(c.ro||0)))}
        w.compose(v,q,one);w.premultiply(c.M);const j=wb.count++;wb.setMatrixAt(j,w);wb.userData.iC.setXYZW(j,.5,.5,.5,0)}}
      if(h&&pl.count<398){for(let k=g.moto?1:0;k<2;k++){const f=k==0;v.set(0,f?g.pl[1]:g.pl[3],f?g.pl[0]+.002:g.pl[2]-.002);q.setFromAxisAngle(Y,f?0:Math.PI);w.compose(v,q,one).premultiply(c.M);const j=pl.count++;pl.setMatrixAt(j,w);ip.setX(j,(c.id||0)%64)}}},
    end(){for(const g of all)for(const b of[g.h,g.l,g.ll,g.wh,g.wl]){b.visible=b.count>0;if(b.count){b.instanceMatrix.clearUpdateRanges();b.instanceMatrix.addUpdateRange(0,b.count*16);b.instanceMatrix.needsUpdate=true;b.userData.iC.clearUpdateRanges();b.userData.iC.addUpdateRange(0,b.count*4);b.userData.iC.needsUpdate=true}}pl.instanceMatrix.needsUpdate=true;ip.needsUpdate=true}}}
const Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
