// Física de veículos e colisões
import*as T from'three';import{clamp,lerp,wrap}from'./util.js';import{H,alturaEm,classe}from'./chao.js';import{colis,ck,dseg}from'./predios.js';import{TIPOS}from'./carros.js';
export const G0=9.81;let D=null;export const dims=d=>D=d;
export const postes=new Map;export function poste(x,z,r){const k=ck(x,z);postes.has(k)||postes.set(k,[]);postes.get(k).push([x,z,r])}
// a passagem de (rx,rz) para (x,z) atravessa o muro s?
const cruza=(rx,rz,x,z,s)=>{const dx=x-rx,dz=z-rz,ex=s[2]-s[0],ez=s[3]-s[1],D=dx*ez-dz*ex;if(Math.abs(D)<1e-9)return false;const u=((s[0]-rx)*ez-(s[1]-rz)*ex)/D,w=((s[0]-rx)*dz-(s[1]-rz)*dx)/D;return u>=0&&u<=1&&w>=0&&w<=1};
let VEI=false; // algumas barreiras (parques, portas de lojas) só travam veículos
export function paredes(x,z,r,y,cb,rx,rz){const L=colis.get(ck(x,z));if(L)for(const s of L){if(s[6]===1&&!VEI)continue;if(y>s[5]-.4||y+1.4<s[4])continue;const dx=s[2]-s[0],dz=s[3]-s[1],l=dx*dx+dz*dz,t=l?clamp(((x-s[0])*dx+(z-s[1])*dz)/l,0,1):0,ex=x-s[0]-dx*t,ez=z-s[1]-dz*t,d=Math.hypot(ex,ez);if(rx!==undefined&&d<4&&cruza(rx,rz,x,z,s)){const q=Math.sqrt(l)||1,nx=dz/q,nz=-dx/q,g=(rx-s[0])*nx+(rz-s[1])*nz>0?1:-1;cb(nx*g,nz*g,r+d,s);continue}if(d<r){if(d<1e-4)continue;
cb(ex/d,ez/d,r-d,s)}}
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const P=postes.get(ck(x+a*16,z+b*16));if(P)for(const p of P){const ex=x-p[0],ez=z-p[1],R=r+p[2],d=Math.hypot(ex,ez);if(d<R&&d>1e-4)cb(ex/d,ez/d,R-d,p)}}}
let _id=1;
export class Carro{constructor(t,x,z,yaw,cor,o={}){Object.assign(this,{t,x,z,yaw,cor,id:_id++,vx:0,vz:0,w:0,vy:0,st:0,ro:0,gas:0,trav:0,mao:0,dir:0,vida:100,pitch:0,roll:0,py:0,pr:0,sus:[0,0,0,0],luz:0,M:new T.Matrix4,dorme:0,rpm:0,mud:1,desl:0,gx:0,gz:0,ax:0,ay:0},o);const d=D[t];this.d=d;this.p=TIPOS[t];this.a=d.wf;this.b=-d.wb;this.y=o.y??alturaEm(x,z,H(x,z)+(o.yr||0));this.L=d.xf-d.xr;this.r=d.W;const n=Math.max(3,Math.round(this.L/2));this.circ=Array.from({length:n},(_,i)=>lerp(d.xr+this.r*.9,d.xf-this.r*.9,i/(n-1)));this.mat()}
  get f(){return[Math.sin(this.yaw),Math.cos(this.yaw)]}get v(){return this.vx*Math.sin(this.yaw)+this.vz*Math.cos(this.yaw)}get vel(){return Math.hypot(this.vx,this.vz)}
  passo(dt){const n=dt>.02?3:2,h=dt/n;VEI=true;for(let i=0;i<n;i++)this.sub(h);VEI=false;this.vis(dt);this.mat()}
  sub(h){const s=Math.sin(this.yaw),c=Math.cos(this.yaw);let vf=this.vx*s+this.vz*c,vl=this.vx*c-this.vz*s;const P=this.p,sp=Math.abs(vf);
    const fa=this.facil,mt=P.moto,wb=this.a+this.b;const dm=fa?Math.min(.60,Math.atan(wb*(mt?9.4:8.8)/Math.max(vf*vf,1))+(this.mao?.12:.035)):lerp(.62,.10,clamp(sp/42,0,1)**.6);this.st+=clamp(this.dir*dm-this.st,-3.2*h,3.2*h)*1;
    const ar=this.ar;const cl=ar?0:classe(this.x,this.z);let mu=(cl==0||cl==3&&0?.72:1.06)*(this.molhado?.8:1)*(P.m>5000?.8:1)*(fa||mt?1.28:1);const N=mu*G0/2;
    let af=0;if(!ar){ // tração
      const g=this.gas;if(g>0)af=vf<-.5?9*g:P.f*g*clamp(1.12-(sp/P.vm)**1.6,0,1)*(sp<3?1:clamp(18/sp,.36,1)*1);else if(g<0)af=vf>.6?-(fa?11.5:9.5)*-g:-5.2*-g*clamp(1-sp/11,0,1);
      if(this.trav)af-=Math.sign(vf)*Math.min(9.5*this.trav,sp/h);af-=vf*.035+Math.sign(vf)*Math.min(.16,sp/h)+vf*sp*.0011;if(cl==0)af-=vf*.10;if(!g&&!this.trav)af-=vf*.10}
    const eps=Math.max(sp,1.8),alf=Math.atan2(vl+this.w*this.a,eps)-this.st*(vf<-.3?-1:1)*clamp(sp/1.2,0,1),alr=Math.atan2(vl-this.w*this.b,eps);let Fr=N,Ff=N;if(this.mao){Fr*=fa?.58:.42;if(!ar)af-=Math.sign(vf)*Math.min(5,sp/h)}
    const tan=clamp(Math.abs(af)/(mu*G0),0,.92);Fr*=Math.sqrt(1-tan*tan*(af>0?.55:.35));const yf=ar?0:-Ff*Math.tanh(alf*8.5),yr=ar?0:-Fr*Math.tanh(alr*10.5);
    this.desl=ar?0:clamp((Math.abs(alr)-.12)*3.2,0,1)*clamp(sp/5,0,1)+(this.mao&&sp>4?.5:0)+(this.trav>.85&&sp>9?.25:0);
    if(sp<2.2&&!ar){const k=1-sp/2.2;const wt=vf*Math.tan(this.st)/(this.a+this.b);this.w=lerp(this.w,wt,clamp(h*18*k,0,1));vl*=1-clamp(h*14*k,0,1)}
    vf+=(af+vl*this.w)*h;vl+=(yf+yr-vf*this.w)*h;this.w+=((this.a*yf-this.b*yr)/(.105*this.L*this.L))*h;this.w*=1-.5*h;if((fa||mt)&&!ar&&sp>1.2){const wt=vf*Math.tan(this.st)/wb,k=this.mao?1.2:mt?9:5.5;this.w+=(wt-this.w)*Math.min(1,k*h);if(!this.mao)vl*=1-Math.min(1,(mt?6:2.6)*h)}
    this.ax=af;this.ay=yf+yr;
    if(!ar){vf-=G0*this.gz*h;vl-=G0*this.gx*h*(sp<.6||fa||mt?0:.6);if(sp<.25&&!this.gas)vf*=.7}
    this.vx=vf*s+vl*c;this.vz=vf*c-vl*s;this.x+=this.vx*h;this.z+=this.vz*h;this.yaw+=this.w*h;
    // chão
    const d=this.d,W=d.tw,q=(fx,fz)=>alturaEm(this.x+c*fx+s*fz,this.z-s*fx+c*fz,this.y+.5);const h0=q(W,d.wf),h1=q(-W,d.wf),h2=q(W,d.wb),h3=q(-W,d.wb),hm=(h0+h1+h2+h3)/4;const pi=Math.atan2((h2+h3-h0-h1)/2,this.a+this.b),ro=Math.atan2((h0+h2-h1-h3)/2,2*W);
    this.gz=Math.sin(-pi);this.gx=Math.sin(ro);this.vy-=G0*h;let ny=this.y+this.vy*h;if(ny<=hm+.02){if(this.ar&&this.vy<-4)this.baque=Math.max(this.baque||0,-this.vy);this.vy=clamp(-vf*Math.sin(pi),-14,9);const de=hm-this.y;ny=de>0?this.y+Math.max(de*Math.min(1,h*38),de-.22):hm;this.ar=false}else if(ny>hm+.18)this.ar=true;this.y=ny;const k=this.ar?.6*h:clamp(h*16,0,1);this.pitch+=(pi-this.pitch)*k;this.roll+=(ro-this.roll)*k;
    this.ro+=(this.mao&&sp>1?vf*.1:vf)*h/d.R;
    // paredes
    const lx=this.lx??this.x,lz=this.lz??this.z;if(Math.abs(lx-this.x)+Math.abs(lz-this.z)<4)paredes(this.x,this.z,.3,this.y,(nx,nz,pen)=>{if(pen<=.3)return;this.x=lx;this.z=lz;const n=this.vx*nx+this.vz*nz;if(n<0){this.vx-=1.2*nx*n;this.vz-=1.2*nz*n}},lx,lz);
    const X_=this.x,Z_=this.z;
    for(const o of this.circ){const cx=this.x+Math.sin(this.yaw)*o,cz=this.z+Math.cos(this.yaw)*o;paredes(cx,cz,this.r,this.y,(nx,nz,pen)=>{this.x+=nx*pen;this.z+=nz*pen;const rx=cx-this.x,rz=cz-this.z,vxp=this.vx+this.w*rz,vzp=this.vz-this.w*rx,vn=vxp*nx+vzp*nz;if(vn<0){const rn=rz*nx-rx*nz,I=.105*this.L*this.L,j=-(1.22*vn)/(1+rn*rn/I);this.vx+=nx*j;this.vz+=nz*j;this.w+=rn*j/I*(fa?.4:1);if(fa)this.w=clamp(this.w,-1.8,1.8);const tx=-nz,tz=nx,v0=vxp*tx+vzp*tz,at=fa?.12:.4,vt=clamp(v0*.12,vn*at,-vn*at);this.vx-=tx*vt;this.vz-=tz*vt;if(-vn>2.2)this.bateu=Math.max(this.bateu||0,-vn)}},X_,Z_)}
    this.lx=this.x;this.lz=this.z;
    const X0=-1250,X1=1250,Z0=-1045,Z1=955;if(this.x<X0||this.x>X1||this.z<Z0||this.z>Z1){this.x=clamp(this.x,X0,X1);this.z=clamp(this.z,Z0,Z1);this.vx*=.5;this.vz*=.5;this.limite=1}}
  vis(dt){const tp=clamp(-(this.ax||0)*.0052,-.05,.06),mt=this.p.moto,lat=(this.v||0)*(this.w||0)/G0;this.incl=(this.incl||0)+((mt?clamp(-Math.atan(lat)*1.05,-.8,.8)+(!this.facil&&!this.tr&&!this.ia&&this.vel<.3?.16:0):0)-(this.incl||0))*clamp(dt*8,0,1);const tr=mt?0:clamp((this.ay||0)*.0058,-.07,.07);this.pv=(this.pv||0)+((tp-this.py)*150-(this.pv||0)*13)*dt;this.py+=this.pv*dt;this.rv=(this.rv||0)+((tr-this.pr)*150-(this.rv||0)*13)*dt;this.pr+=this.rv*dt;
    const vf=Math.abs(this.v),mu=[0,9,17,27,39,60];let m=1;while(m<5&&vf>mu[m])m++;if(m!==this.mud){this.mud=m}const al=clamp((vf-mu[m-1]*.72)/(mu[m]-mu[m-1]*.72),0,1);this.rpm+=(Math.max(.12+al*.88,this.ar||this.mao?Math.abs(this.gas)*.9:0)-this.rpm)*clamp(dt*7,0,1)}
  mat(){E.set(this.pitch+this.py,this.yaw,(this.p.moto?0:this.roll)+this.pr+(this.incl||0),'YXZ');Q.setFromEuler(E);this.M.compose(V.set(this.x,this.y,this.z),Q,UM);const w=this.d.tw;for(let k=0;k<4;k++)this.sus[k]=clamp((k<2?1:-1)*this.py*1.35-(k%2?-1:1)*this.pr*w,-.09,.09)}
}
const E=new T.Euler,Q=new T.Quaternion,V=new T.Vector3,UM=new T.Vector3(1,1,1);
export function choque(a,b,cb){ // a,b: x,z,yaw,vx,vz,w,circ,r,p.m ; b pode ser fixo
  const R=(a.L+b.L)/2+1;if(Math.abs(a.x-b.x)>R||Math.abs(a.z-b.z)>R||Math.abs(a.y-b.y)>2)return false;let hit=0;const sa=Math.sin(a.yaw),ca=Math.cos(a.yaw),sb=Math.sin(b.yaw),cb_=Math.cos(b.yaw);let bx=0,bz=0,bp=0,px=0,pz=0;
  for(const o of a.circ)for(const q of b.circ){const ax=a.x+sa*o,az=a.z+ca*o,cx=b.x+sb*q,cz=b.z+cb_*q;let ex=ax-cx,ez=az-cz;const d=Math.hypot(ex,ez),r=(a.r+b.r)*.97;if(d<r&&d>1e-4&&r-d>bp){bp=r-d;bx=ex/d;bz=ez/d;px=(ax+cx)/2;pz=(az+cz)/2}}
  if(!bp)return false;const ma=a.p.m,mb=b.p.m,ia=1/ma,ib=1/mb;const ra=[px-a.x,pz-a.z],rb=[px-b.x,pz-b.z];const va=[a.vx+a.w*ra[1],a.vz-a.w*ra[0]],vb=[b.vx+b.w*rb[1],b.vz-b.w*rb[0]];const vn=(va[0]-vb[0])*bx+(va[1]-vb[1])*bz;
  const t=ib/(ia+ib);a.x+=bx*bp*(1-t);a.z+=bz*bp*(1-t);b.x-=bx*bp*t;b.z-=bz*bp*t;if(vn<0){const na=ra[1]*bx-ra[0]*bz,nb=rb[1]*bx-rb[0]*bz,Ia=.105*a.L*a.L*ma,Ib=.105*b.L*b.L*mb,j=-(1.25*vn)/(ia+ib+na*na/Ia+nb*nb/Ib);a.vx+=bx*j*ia;a.vz+=bz*j*ia;a.w+=na*j/Ia;b.vx-=bx*j*ib;b.vz-=bz*j*ib;b.w-=nb*j/Ib;hit=-vn}
  cb&&cb(hit);return hit+.001}
