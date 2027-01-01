// Lugares refeitos à mão sobre o mapa: Praceta da Fraternidade Universal, Avenida e Jardim dos Bons Amigos
// Contornos, estacionamentos, relvado, paragens e posição das estátuas: OpenStreetMap. O resto é desenho próprio.
import * as T from 'three';import{tex,Builder,rnd,U}from'./util.js';import{H,CL,X0,Z0,X1,Z1,classe,cil,dupla,oposta}from'./chao.js';import{parede}from'./predios.js';import{poste}from'./fisica.js';import{figura}from'./gente.js';
const AV='Avenida dos Bons Amigos';
const fr=(ox,oz,x1,z1,lado)=>{const l=Math.hypot(x1-ox,z1-oz),tx=(x1-ox)/l,tz=(z1-oz)/l,nx=-tz*lado,nz=tx*lado;const f=(s,o)=>[ox+tx*s+nx*o,oz+tz*s+nz*o];f.yt=Math.atan2(tx,tz);f.yn=Math.atan2(nx,nz);f.ry=-Math.atan2(tz,tx);f.r=(s0,s1,o0,o1)=>[f(s0,o0),f(s1,o0),f(s1,o1),f(s0,o1)];return f};
// referenciais locais (s ao longo, o para dentro)
const A=fr(286.8,-202.1,339.7,-232.3,1),Oe=fr(287,-201,309,-157,-1),S=fr(321.6,-172,349.6,-187.9,-1),Su=fr(304,-150,343.6,-172.2,1),Le=fr(333.8,-212.6,345.6,-192.3,1),C=fr(310.1,-192.7,327.3,-202.6,1),Ru=fr(340,-232.3,364.3,-191.7,1),J=fr(144.7,-109.8,240.8,-162,1);
const RELVA=[[327.7,-213.9],[338.1,-219.7],[353.8,-191.6],[343.4,-185.8],[341.2,-189.9],[345.6,-192.3],[333.8,-212.6],[329.7,-210.3]];
const PARQUE=[[144.7,-109.8],[157.5,-87.8],[161.2,-90.8],[162.4,-88.7],[253.8,-140.3],[250.8,-142.1],[247.6,-142.3],[240.6,-154.2],[244.2,-156.7],[240.8,-162]];
const LIMPA=[[290.6,-198],[341,-226.2],[350.6,-231],[364,-207],[361,-197],[346,-168],[308,-145.5],[303,-150],[311.5,-159]];
const dentro=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>z)!=(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
const area=p=>p.reduce((a,q,i)=>{const r=p[(i+1)%p.length];return a+q[0]*r[1]-q[1]*r[0]},0)/2;
function encolhe(p,d){const s=Math.sign(area(p)),n=p.length;return p.map((q,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n];const u=[q[0]-a[0],q[1]-a[1]],v=[b[0]-q[0],b[1]-q[1]],l=Math.hypot(...u),m=Math.hypot(...v);const n1=[-u[1]/l*s,u[0]/l*s],n2=[-v[1]/m*s,v[0]/m*s];const k=d/Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1]);return[q[0]+(n1[0]+n2[0])*k,q[1]+(n1[1]+n2[1])*k]})}
const capsula=(x,z,dx,dz,l,w)=>{const p=[];for(const sg of[1,-1])for(let k=0;k<=6;k++){const a=-Math.PI/2+k/6*Math.PI,c=Math.cos(a)*w*sg,s=Math.sin(a)*w*sg,u=sg*(l/2-w)+c;p.push([x+dx*u-dz*s,z+dz*u+dx*s])}return p};
const canteiros=[J.r(4,36,2,8.6),J.r(52,79,2,8.6),J.r(89,104,2,8),J.r(4,29,14.5,22),J.r(62,86,14.5,22.5)],PISO=J.r(33,57,13.5,22.5);
export const PINF=J.r(33.4,57,13.4,22.9);PINF.J=J;
let refs=[];
export function preparar(O,g){
  const lim=(x,z)=>dentro(x,z,LIMPA);
  // ninguém estaciona do lado do separador nas ruas de duas vias no mesmo sentido; na Avenida dos Bons Amigos as faixas ficam livres
  const iA=g.names.indexOf(AV),vias=g.edges.filter(e=>e.n==iA||dupla(e));
  O.pcars=O.pcars.filter(c=>{let D=1e9,lado=0,m=null;for(const e of vias)for(let i=1;i<e.p.length;i++){const a=e.p[i-1],b=e.p[i],ux=b[0]-a[0],uz=b[2]-a[2],l=ux*ux+uz*uz;if(l<.1||Math.abs(a[0]-c[0])>90||Math.abs(a[2]-c[1])>90)continue;const t=Math.max(0,Math.min(1,((c[0]-a[0])*ux+(c[1]-a[2])*uz)/l)),dx=c[0]-a[0]-ux*t,dz=c[1]-a[2]-uz*t,d=Math.hypot(dx,dz);if(d<D){D=d;m=e;lado=dz*ux-dx*uz}}return!(m&&D<m.hw+.3&&(m.n==iA||lado<0))});
  for(const e of vias)if(dupla(e)&&e.pk==2){e.pk=1;e.dv=-1.05}
  O.pcars=O.pcars.filter(c=>!lim(c[0],c[1]));O.trees=O.trees.filter(t=>!lim(t[0],t[1])&&!(dentro(t[0],t[1],PARQUE)&&dentro(t[0],t[1],PISO)));O.lamps=O.lamps.filter(l=>!lim(l[0],l[1]));
  const r=rnd(1974),tinta=O.tinta=[];
  // baias: referencial, início, nº, fundo em o0..o1, largura
  const baias=(f,s0,n,o0,o1,w=2.45,taxa=.8)=>{for(let i=0;i<=n;i++)tinta.push([[f(s0+i*w,o0),f(s0+i*w,o1)],.1]);for(let i=0;i<n;i++)if(r()<taxa){const p=f(s0+(i+.5)*w,(o0+o1)/2+(r()-.5)*.3);O.pcars.push([p[0],p[1],f.yn+(r()<.6?0:Math.PI)+(r()-.5)*.05])}};
  baias(S,1.2,9,1.7,6.6);                                   // fila sul do parque
  baias(Le,1.6,8,.2,5);                                     // fila nascente
  baias(C,.1,8,.1,5.2);baias(C,.1,8,5.5,10.6);tinta.push([[C(.1,5.35),C(19.7,5.35)],.1]);  // placa central
  for(let i=0;i<=4;i++)tinta.push([[A(9+i*5.7,9.6),A(9+i*5.7,11.7)],.1]);for(let i=0;i<4;i++)if(r()<.85){const p=A(11.85+i*5.7,10.75);O.pcars.push([p[0],p[1],A.yt])}
  baias(S,-.2,13,-4.9,-.1);                                 // rua sul, lado do parque
  baias(Su,6,15,.3,5.3);                                    // rua sul, lado dos prédios
  baias(Ru,12.6,8,2.4,7.1);baias(Ru,9.4,10,-7.3,-2.5);      // rua nascente
  const arv=(f,L,t=8)=>{for(const[s,o,k]of L){const p=f(s,o);O.trees.push([p[0],p[1],k??t,.85+r()*.35])}};
  arv(Oe,[[13,4.7],[20,4.7],[27,4.7],[34,4.7],[40.5,4.7]]);arv(A,[[13,7.7],[24,7.7],[36,7.7],[46,8.2,0]]);arv(S,[[4,.85],[11,.85],[18,.85]]);arv(C,[[-1.6,2.6],[-1.6,8],[20.7,5.3]]);
  arv(Ru,[[14.5,10.5,0],[21.5,10,0],[28.5,10.3,0],[35.5,11,0],[41.5,13,0],[11,14,8]]);
  const lamp=(f,s,o,a,alto)=>{const p=f(s,o);O.lamps.push([p[0],p[1],a,alto])};
  lamp(Oe,16.5,4.7,Oe.yn,1);lamp(Oe,37,4.7,Oe.yn,1);lamp(S,7.5,.85,S.yn,1);lamp(S,22.5,.85,S.yn,1);lamp(A,18.5,8.3,A.yn+Math.PI,1);lamp(A,41,8.3,A.yn+Math.PI,1);lamp(C,-1.6,5.3,C.yt,1);for(const s of[18,25,32,38])lamp(Ru,s,8.3,0,0);
  for(const s of[43,61,86])lamp(J,s,11.5,0,0);for(const s of[8,20,31])lamp(J,s,11.5,0,0);
  const banco=(f,s,o,a)=>{const p=f(s,o);O.bench.push([p[0],p[1],a])};
  for(const s of[17,24.5,31])banco(Ru,s,8.1,Ru.yn+Math.PI);for(const s of[8,16,24,56,64,72])banco(J,s,9.7,J.yn);for(const s of[8,18,26,66,76])banco(J,s,13.4,J.yn+Math.PI);for(const s of[37,45,53])banco(J,s,12.4,J.yn);
  O.recy=O.recy.filter(p=>!lim(p[0],p[1]))}
// ilha elevada com lancil
let GC,GR,GB,GK;
function ilha(p,{topo='calc',h=.14,rebordo=true,cor}={}){
  p=area(p)<0?p.slice().reverse():p.slice();
  const x0=Math.min(...p.map(q=>q[0])),x1=Math.max(...p.map(q=>q[0])),z0=Math.min(...p.map(q=>q[1])),z1=Math.max(...p.map(q=>q[1])),W=X1-X0;
  if(topo=='calc')for(let z=Math.floor(z0);z<z1;z++)for(let x=Math.floor(x0);x<x1;x++)if(dentro(x+.5,z+.5,p))CL[(z-Z0|0)*W+(x-X0|0)]=2;
  if(rebordo)for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/1.4)),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;let q=null;for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=H(x,z);
      const c=[GK.v(x,y-.15,z,nx,0,nz),GK.v(x,y+h+.006,z,nx,0,nz),GK.v(x,y+h+.006,z,0,1,0),GK.v(x-nx*.14,y+h+.006,z-nz*.14,0,1,0)];if(q){GK.t(q[0],q[1],c[0]);GK.t(c[0],q[1],c[1]);GK.t(q[2],q[3],c[2]);GK.t(c[2],q[3],c[3])}q=c}}
  const G=topo=='relva'?GR:topo=='liso'?GB:GC,v=p.map(q=>new T.Vector2(...q)),k=topo=='relva'?3.1:2;const V=q=>G.v(q[0],H(q[0],q[1])+h,q[1],0,1,0,q[0]/k,q[1]/k,...(topo=='liso'?cor:[]));
  const div=(a,b,c,n)=>{const d=(u,w)=>Math.hypot(u[0]-w[0],u[1]-w[1]),ab=d(a,b),bc=d(b,c),ca=d(c,a),m=Math.max(ab,bc,ca);if(m<1.7||n>14){const s=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),i=V(a),j=V(b),l=V(c);s<0?G.t(i,j,l):G.t(i,l,j);return}const M=(u,w)=>[(u[0]+w[0])/2,(u[1]+w[1])/2];if(m==ab){const q=M(a,b);div(a,q,c,n+1);div(q,b,c,n+1)}else if(m==bc){const q=M(b,c);div(a,b,q,n+1);div(a,q,c,n+1)}else{const q=M(c,a);div(a,b,q,n+1);div(q,b,c,n+1)}};
  for(const t of T.ShapeUtils.triangulateShape(v,[]))div(p[t[0]],p[t[1]],p[t[2]],0)}
export function chao(scene,O,g){
  GC=new Builder({uv:2});GR=new Builder({uv:2});GB=new Builder({uv:2,color:3});GK=new Builder;
  ilha(Oe.r(9,43,3.7,5.6));ilha(A.r(8,46.5,8.0,9.45));ilha(S.r(-1.4,24.5,.05,1.45));ilha(C.r(-2.7,-.15,-.1,10.8));ilha(C.r(19.85,21.2,-.1,10.8));
  ilha(RELVA);ilha(encolhe(RELVA,1.15),{topo:'relva',h:.17});
  // jardim dos Bons Amigos
  ilha(PARQUE);for(const c of canteiros)ilha(c,{topo:'relva',h:.2});ilha(PISO,{topo:'liso',h:.165,cor:[.10,.10,.105]});for(const[s,o,rr,c]of[[39,17,2.2,[.55,.12,.06]],[50,18.5,2.6,[.06,.25,.42]]]){const q=[];for(let k=0;k<18;k++){const a=k/18*6.283;q.push(J(s+Math.cos(a)*rr,o+Math.sin(a)*rr))}ilha(q,{topo:'liso',h:.18,rebordo:false,cor:c})}
  {const q=[];for(let k=0;k<22;k++){const a=k/22*6.283;q.push([497+Math.cos(a)*2.9,-304+Math.sin(a)*2.9])}ilha(q);ilha(encolhe(q,.7),{topo:'liso',h:.22,cor:[.30,.13,.09]})}
  // refúgios nas passadeiras da avenida
  const ni=g.names.indexOf(AV),E=g.edges.filter(e=>e.n==ni&&dupla(e));refs=[];
  const nos=E.flatMap(e=>[e.p[0],e.p[e.p.length-1]]);
  for(const[x,z,a]of O.zeb){let m=null,D=3;for(const e of E)for(let i=1;i<e.p.length;i++){const p=e.p[i-1],q=e.p[i],ux=q[0]-p[0],uz=q[2]-p[2],l=Math.hypot(ux,uz);if(l<.3)continue;const t=Math.max(0,Math.min(1,((x-p[0])*ux+(z-p[2])*uz)/l/l)),d=Math.hypot(x-p[0]-ux*t,z-p[2]-uz*t);if(d<D){D=d;m=[e,ux/l,uz/l]}}
    if(!m)continue;const[e,dx,dz]=m;refs.push({x,z,dx,dz,hw:e.hw});const o=oposta(g,e,x,z,dx,dz);if(!o||o<7.6)continue;const w=Math.min(.95,(o-6.9)/2);
    for(const sg of[1,-1]){const c=sg*5.6,X=x+dz*o/2+dx*c,Z=z-dx*o/2+dz*c;if(refs.some(r=>r.ilha&&r.ilha.some(q=>Math.hypot(q[0]-X,q[1]-Z)<6)))continue;let livre=true;for(const q of g.edges)if(q.n!=ni&&q.c!='service')for(const p of[q.p[0],q.p[q.p.length-1]])if(Math.hypot(p[0]-X,p[2]-Z)<7.5)livre=false;if(!livre)continue;ilha(capsula(X,Z,dx,dz,6.2,w));const R=refs[refs.length-1];(R.ilha=R.ilha||[]).push([X,Z,dx*sg,dz*sg])}}
  const mk=(G,m)=>{if(!G.p.length)return;const o=new T.Mesh(G.geo(),m);o.receiveShadow=true;scene.add(o)};
  mk(GC,new T.MeshStandardMaterial({map:tex('calcada.jpg',true),normalMap:tex('calcada_n.jpg'),color:0xd8d3c8,roughness:.85}));mk(GR,new T.MeshStandardMaterial({map:tex('relva.jpg',true),normalMap:tex('relva_n.jpg'),color:0xdfe6cf,roughness:.95}));mk(GB,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));mk(GK,new T.MeshStandardMaterial({color:0xc4beb1,roughness:.85,side:T.DoubleSide}))}
// peças
const M4=new T.Matrix4,EU=new T.Euler,QQ=new T.Quaternion,VV=new T.Vector3,SS=new T.Vector3;
export function junta(B,g,x,y,z,rx,ry,rz,sx,sy,sz,c){const q=g.index?g.toNonIndexed():g;M4.compose(VV.set(x,y,z),QQ.setFromEuler(EU.set(rx,ry,rz,'YXZ')),SS.set(sx,sy,sz));const p=q.attributes.position,n=q.attributes.normal,nm=new T.Matrix3().getNormalMatrix(M4),v=new T.Vector3,w=new T.Vector3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M4);w.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();const k=typeof c=='function'?c(i/3|0):c;B.v(v.x,v.y,v.z,w.x,w.y,w.z,...k)}const o=B.p.length/3-p.count;for(let i=0;i<p.count;i+=3)B.t(o+i,o+i+1,o+i+2)}
const CX=new T.BoxGeometry(1,1,1),CI=new T.CylinderGeometry(1,1,1,20),TU=new T.CylinderGeometry(1,1,1,20,1,true),ES=new T.IcosahedronGeometry(1,2),EF=new T.IcosahedronGeometry(1,1);
const bx=(B,x,y,z,w,h,d,a,c,rx=0)=>junta(B,CX,x,y+h/2,z,rx,a,0,w,h,d,c);
export function erguer(scene,O,g){
  const B=new Builder({color:3}),V=new Builder({color:3}),dk=[.05,.055,.06],y=(x,z)=>H(x,z)+.14;
  // sebes dos canteiros do lado da avenida e do relvado
  const r=rnd(33),sebe=(a,b,h=.75)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.55),an=-Math.atan2(b[1]-a[1],b[0]-a[0]);for(let k=0;k<n;k++){const t=(k+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,g0=.75+r()*.5;junta(V,ES,x,y(x,z)+h*.45,z,r(),r()*6,0,.42,h*.62,.36,i=>{const f=g0*(.7+((i*7919+k*31)%13)/22);return[.045*f,.105*f,.028*f]})}};
  for(const c of canteiros.slice(0,3))sebe(encolhe(c,.5)[0],encolhe(c,.5)[1]);
  {const q=encolhe(RELVA,1.6);sebe(q[0],q[1],.6);sebe(q[6],q[5],.6)}
  // flores
  const flor=(f,s,o,rr,n)=>{for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*rr,p=f(s+Math.cos(a)*d,o+Math.sin(a)*d),c=[[.75,.06,.05],[.85,.55,.03],[.75,.72,.68],[.45,.08,.40]][r()*4|0];junta(V,EF,p[0],y(...p)+.12,p[1],0,r()*6,0,.16,.12,.16,[.04,.10,.03]);junta(V,EF,p[0],y(...p)+.24,p[1],0,r()*6,0,.075,.05,.075,c)}};
  flor(J,20,5,1.8,34);flor(J,65,5,1.8,34);flor(J,97,5,1.6,26);flor(Ru,25,9.8,1.2,26);flor(Ru,38.5,11.5,1.4,24);
  // guardas de peões junto às passadeiras da avenida
  for(const R of refs)for(const lado of[1])for(const sg of[1,-1])for(let k=0;k<4;k++){const u=sg*(3.4+k*1.9),o=R.hw+.42,x=R.x-R.dz*o*lado+R.dx*u,z=R.z+R.dx*o*lado+R.dz*u,e=.95;if([-e,0,e].some(t=>classe(x+R.dx*t,z+R.dz*t)!=2)||classe(x-R.dz*.9,z+R.dx*.9)!=2)continue;const an=-Math.atan2(R.dz,R.dx),Y=y(x,z)-.02;for(const t of[-.8,.8])bx(B,x+R.dx*t,Y-.1,z+R.dz*t,.05,1.05,.05,an,dk);bx(B,x,Y+.9,z,1.65,.05,.05,an,dk);bx(B,x,Y+.45,z,1.65,.04,.04,an,dk);parede(x-R.dx*.85,z-R.dz*.85,x+R.dx*.85,z+R.dz*.85,Y-1,Y+.95)}
  // sinais nos refúgios: passagem obrigatória
  const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const c=cv.getContext('2d');c.fillStyle='#e9e6dd';c.fillRect(0,0,1024,512);
  c.fillStyle='#1450a0';c.fillRect(0,0,256,256);c.fillRect(256,0,256,256);c.strokeStyle=c.fillStyle='#fff';c.lineWidth=30;c.beginPath();c.moveTo(75,65);c.lineTo(165,165);c.stroke();c.beginPath();c.moveTo(200,200);c.lineTo(110,182);c.lineTo(182,108);c.fill();c.font='bold 210px Inter,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('P',384,138);
  const placa=(y0,a,b)=>{c.fillStyle='#ece9e1';c.fillRect(0,y0,1024,128);c.strokeStyle='#1f2a36';c.lineWidth=5;c.strokeRect(10,y0+9,1004,110);c.fillStyle='#1f2a36';c.font='600 46px Inter,Arial,sans-serif';c.fillText(a,512,y0+47);c.font='600 40px Inter,Arial,sans-serif';c.fillText(b,512,y0+92)};placa(256,'PRACETA DA','FRATERNIDADE UNIVERSAL');placa(384,'AVENIDA DOS','BONS AMIGOS');
  const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const PL=new Builder({uv:2});
  const face=(x,yy,z,a,w,h,u,red)=>{const sx=Math.cos(a),sz=-Math.sin(a),nx=Math.sin(a),nz=Math.cos(a);if(red){const o=PL.v(x,yy,z,nx,0,nz,(u[0]+u[2])/2,(u[1]+u[3])/2);let p=0;for(let k=0;k<=24;k++){const t=k/24*6.2832,q=PL.v(x+sx*Math.cos(t)*w/2,yy+Math.sin(t)*w/2,z+sz*Math.cos(t)*w/2,nx,0,nz,(u[0]+u[2])/2+Math.cos(t)*(u[2]-u[0])/2,(u[1]+u[3])/2+Math.sin(t)*(u[3]-u[1])/2);if(k)PL.t(o,p,q);p=q}return}
    const i=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>PL.v(x+sx*p*w/2,yy+q*h/2,z+sz*p*w/2,nx,0,nz,p<0?u[0]:u[2],q<0?u[1]:u[3]));PL.t(i[0],i[1],i[2]);PL.t(i[0],i[2],i[3])};
  const cz=[.45,.47,.48];
  for(const R of refs)for(const[X,Z,dx,dz]of R.ilha||[]){const x=X+dx*2.4,z=Z+dz*2.4,Y=y(x,z),a=Math.atan2(dx,dz);cil(B,x,Y-.1,z,.035,2.15,7,.035,...cz);junta(B,CI,x,Y+1.75,z,Math.PI/2,a,0,.3,.025,.3,cz);face(x+dx*.045,Y+1.75,z+dz*.045,a,.58,.58,[0,.5,.25,1],1);poste(x,z,.06);for(const s of[-1,1])cil(B,X+dx*(2.75*s),Y,Z+dz*(2.75*s),.07,.55,8,.07,.85,.62,.03)}
  const topon=(p,a,q)=>{const[x,z]=p,Y=y(x,z),u=q?[0,0,1,.25]:[0,.25,1,.5];for(const s of[-.62,.62])cil(B,x+Math.cos(a)*s,Y-.2,z-Math.sin(a)*s,.035,2.3,7,.035,...cz);bx(B,x,Y+1.55,z,1.5,.42,.05,a,[.72,.70,.65]);face(x+Math.sin(a)*.032,Y+1.76,z+Math.cos(a)*.032,a,1.44,.38,u);face(x-Math.sin(a)*.032,Y+1.76,z-Math.cos(a)*.032,a+Math.PI,1.44,.38,u);poste(x,z,.5)};
  topon(A(9.2,8.7),A.yn+Math.PI,0);topon(Ru(12.2,9.2),A.yn+Math.PI,0);topon(S(-.7,.75),S.yn+Math.PI,0);topon(J(1.4,1),J.yn+Math.PI,1);topon(J(106,1.2),J.yn+Math.PI,1);
  const sP=(p,a)=>{const[x,z]=p,Y=y(x,z);cil(B,x,Y-.2,z,.035,2.75,7,.035,...cz);bx(B,x,Y+2,z,.52,.52,.03,a,cz);face(x+Math.sin(a)*.02,Y+2.26,z+Math.cos(a)*.02,a,.5,.5,[.25,.5,.5,1]);poste(x,z,.06)};sP(Oe(41.9,4.6),Oe.yt);sP(C(-2.1,10.2),C.yn);
  // parque infantil
  {const lar=[.85,.27,.02],ve=[.62,.03,.03],az=[.02,.14,.45],am=[.82,.55,.03],P=(s,o)=>J(s,o);let[x,z]=P(50,18.5),Y=y(x,z),a=J.ry;
    for(const[k,c2]of[[0,lar],[1,am],[2,lar]]){const q=P(47.6+k*1.6,20.6);junta(B,TU,q[0],Y+.75,q[1],0,a,Math.PI/2,.72,1.5,.72,c2);junta(V,new T.CylinderGeometry(1,1,1,20,1,true).scale(-1,1,1),q[0],Y+.75,q[1],0,a,Math.PI/2,.66,1.5,.66,c2.map(v=>v*.45));for(const s of[-.75,.75]){const e=P(47.6+k*1.6+s,20.6);junta(B,new T.TorusGeometry(.72,.06,6,20),e[0],Y+.75,e[1],0,a+Math.PI/2,0,1,1,1,ve)}}
    {const q=P(49.2,20.6);parede(...P(46.8,20.6),...P(51.6,20.6),Y-1,Y+1.4)}
    // torre com escorrega
    const tq=P(39,17);Y=y(...tq);for(const[u,v]of[[-.7,-.7],[.7,-.7],[.7,.7],[-.7,.7]]){const q=P(39+u,17+v);cil(B,q[0],Y,q[1],.06,2.9,8,.06,...az);poste(q[0],q[1],.08)}bx(B,tq[0],Y+1.25,tq[1],1.55,.08,1.55,a,am);for(const[u,v,w,d]of[[0,-.72,1.4,.05],[-.72,0,.05,1.4]]){const q=P(39+u,17+v);bx(B,q[0],Y+1.35,q[1],w,.6,d,a,ve)}junta(B,new T.ConeGeometry(1.35,.9,4,1),tq[0],Y+3.3,tq[1],0,a+Math.PI/4,0,1,1,1,lar);
    {const q=P(40.95,17),t=Math.atan2(1.15,2.4);junta(B,CX,q[0],Y+.72,q[1],0,a,-t,2.7,.05,.6,ve);for(const v of[-.3,.3]){const e=P(40.95,17+v);junta(B,CX,e[0],Y+.82,e[1],0,a,-t,2.7,.2,.04,am)}}for(let k=0;k<5;k++){const q=P(39,17.85+.0);bx(B,q[0],Y+.2+k*.24,q[1],.6,.05,.08,a,dk)}
    // baloiços
    const w0=P(44,15.2),w1=P(48.4,15.2);Y=y(...w0);for(const q of[w0,w1])for(const s of[-.28,.28])junta(B,CI,q[0]+Math.sin(J.yn)*s*2,Y+1.1,q[1]+Math.cos(J.yn)*s*2,-s,J.yn,0,.045,2.35,.045,az);{const m=P(46.2,15.2);junta(B,CI,m[0],Y+2.2,m[1],0,a,Math.PI/2,.045,4.5,.045,az)}for(const s of[45.2,47.2]){const q=P(s,15.2);bx(B,q[0],Y+.5,q[1],.45,.04,.2,a,dk);for(const d of[-.2,.2]){const e=P(s+d,15.2);bx(B,e[0],Y+.52,e[1],.015,1.68,.015,a,cz)}}for(const q of[w0,w1])poste(...q,.3);
    // molas
    for(const[s,o,k]of[[36,20,ve],[53.5,16,am]]){const q=P(s,o);Y=y(...q);cil(B,q[0],Y,q[1],.1,.4,8,.08,...dk);junta(B,ES,q[0],Y+.65,q[1],0,a,0,.5,.28,.2,k);const h=P(s+.42,o);junta(B,ES,h[0],Y+.98,h[1],0,a,0,.2,.2,.14,k);poste(...q,.25)}}
  // quiosque do jardim (posição aproximada)
  {const k=J(83,11.4),[x,z]=k,Y=y(x,z),v=[.03,.12,.08],a=J.yn;const w=[.80,.78,.72];junta(B,new T.CylinderGeometry(1,1,1,6),x,Y+.5,z,0,a,0,1.75,1,1.75,v);junta(B,new T.CylinderGeometry(1,1,1,6),x,Y+1.05,z,0,a,0,1.95,.08,1.95,w);junta(B,new T.CylinderGeometry(1,1,1,6),x,Y+1.75,z,0,a,0,1.35,1.4,1.35,[.10,.11,.12]);for(let i=0;i<6;i++){const t=a+i*Math.PI/3;cil(B,x+Math.sin(t)*1.65,Y+1,z+Math.cos(t)*1.65,.05,1.6,6,.05,...v)}junta(B,new T.CylinderGeometry(1,1,1,6),x,Y+2.65,z,0,a,0,2.25,.18,2.25,v);junta(B,new T.ConeGeometry(1,1,6),x,Y+3.25,z,0,a,0,2.35,1.05,2.35,[.32,.09,.05]);junta(B,ES,x,Y+3.85,z,0,0,0,.14,.2,.14,w);
    for(let i=0;i<6;i++){const t=i*Math.PI/3,u=t+Math.PI/3;parede(x+Math.sin(t)*1.9,z+Math.cos(t)*1.9,x+Math.sin(u)*1.9,z+Math.cos(u)*1.9,Y-1,Y+3)}
    for(const[s,o]of[[78.5,11.3],[79.8,9.9],[86.6,10],[88,12]]){const q=J(s,o),yy=y(...q);cil(B,q[0],yy,q[1],.035,.72,7,.035,...cz);junta(B,CI,q[0],yy+.73,q[1],0,0,0,.36,.03,.36,w);poste(q[0],q[1],.3);for(let i=0;i<3;i++){const t=i*2.1+s,X=q[0]+Math.sin(t)*.72,Zz=q[1]+Math.cos(t)*.72;bx(B,X,yy+.42,Zz,.4,.04,.4,t,[.03,.14,.09]);bx(B,X+Math.sin(t)*.19,yy+.44,Zz+Math.cos(t)*.19,.4,.42,.04,t,[.03,.14,.09]);for(const s2 of[-.17,.17])for(const s3 of[-.17,.17])bx(B,X+Math.cos(t)*s2+Math.sin(t)*s3,yy,Zz-Math.sin(t)*s2+Math.cos(t)*s3,.03,.42,.03,t,cz)}}}
  // bebedouro (mapeado)
  {const q=[224,-141.4],Y=y(...q);cil(B,q[0],Y,q[1],.16,.85,10,.13,.42,.40,.37);cil(B,q[0],Y+.85,q[1],.2,.09,12,.26,.55,.53,.49);poste(...q,.2)}
  // pedestais
  {const q=[185,-127],Y=y(...q),a=J.yn+Math.PI,gr=[.42,.42,.42],f=(u,v)=>[q[0]+Math.cos(a)*u+Math.sin(a)*v,q[1]-Math.sin(a)*u+Math.cos(a)*v];bx(B,q[0],Y-.1,q[1],4.4,.28,2.6,a,[.50,.49,.47]);let p=f(-.9,0);bx(B,p[0],Y+.15,p[1],1.3,.92,1.25,a,gr);p=f(-2,-.4);bx(B,p[0],Y+.15,p[1],.35,1.75,1.5,a,gr);{const c0=f(-2.1,-1.2),c1=f(2.1,-1.2),c2=f(2.1,1.2),c3=f(-2.1,1.2);for(const[m,n]of[[c0,c1],[c1,c2],[c2,c3],[c3,c0]])parede(...m,...n,Y-1,Y+1.8)}
poste(497,-304,1.4)}
  // urso de sucata: peça própria, no sítio onde o mapa regista uma obra de Bordalo II
  {const q=[321,-125.4],Y=H(...q)+1.15,a=Math.PI+.5,pal=[[.62,.22,.03],[.70,.33,.05],[.45,.13,.03],[.04,.04,.045],[.30,.30,.31],[.65,.05,.04],[.72,.50,.04],[.05,.18,.40],[.55,.52,.46]],R=rnd(8),co=()=>{const m=new Map;return i=>{if(!m.has(i))m.set(i,pal[R()*pal.length|0].map(v=>v*(.75+R()*.5)));return m.get(i)}},p=(u,h,v,sx,sy,sz)=>junta(B,EF,q[0]+Math.cos(a)*u+Math.sin(a)*v,Y+h,q[1]-Math.sin(a)*u+Math.cos(a)*v,0,a,0,sx,sy,sz,co());
    bx(B,q[0],Y-1.7,q[1],2.4,1.72,2.2,a,[.42,.41,.39]);p(0,.95,0,.85,1,.72);p(0,2.2,.12,.66,.6,.58);p(0,2.05,.66,.3,.24,.26);for(const s of[-1,1]){p(s*.5,2.68,.05,.22,.24,.14);p(s*.85,1.2,.42,.26,.55,.28);p(s*.62,.32,.75,.32,.3,.62);junta(B,ES,q[0]+Math.cos(a)*s*.24+Math.sin(a)*.62,Y+2.34,q[1]-Math.sin(a)*s*.24+Math.cos(a)*.62,0,0,0,.07,.07,.07,[.01,.01,.01])}junta(B,ES,q[0]+Math.sin(a)*.92,Y+2.12,q[1]+Math.cos(a)*.92,0,a,0,.12,.09,.08,[.01,.01,.01]);poste(...q,.95)}
  const m1=new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),m2=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true});for(const[b,m]of[[B,m1],[V,m2]]){const o=new T.Mesh(b.geo(),m);o.castShadow=o.receiveShadow=true;scene.add(o)}
  const o=new T.Mesh(PL.geo(),new T.MeshStandardMaterial({map:tx,roughness:.5}));scene.add(o)}
// bronzes: evocação simplificada das duas esculturas mapeadas
export function estatuas(scene){
  const br=new T.MeshStandardMaterial({color:0x4a4034,metalness:.75,roughness:.45}),pat=new T.MeshStandardMaterial({color:0x3f7a70,metalness:.45,roughness:.6});
  const poe=(k,a,x,y,z,yaw,e,m)=>{const o=new T.Mesh(figura(k,a),m);o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(e);o.castShadow=o.receiveShadow=true;scene.add(o)};
  {const q=[185,-127],a=J.yn+Math.PI,f=(u,v)=>[q[0]+Math.cos(a)*u+Math.sin(a)*v,q[1]-Math.sin(a)*u+Math.cos(a)*v],Y=H(...q)+.32;let p=f(-.62,.05);poe('h',{q:-1.42,k:1.3,q2:-1.3,k2:1.05,bq:-1.0,bk:-.25,bq2:-.15,bk2:-.5,cab:.25},p[0],Y+.1,p[1],a+Math.PI/2,1.18,br);p=f(1.25,.1);poe('m',{q:-.55,k:.75,q2:.15,k2:.1,bq:-1.25,bk:-.2,cab:-.25},p[0],Y-.03,p[1],a-Math.PI/2,.78,br)}
  for(const[k,a,u,v,yaw,e]of[['m',{q:0,k:.03,bq:-.9,bk:-1.9,cab:.45},-.8,-.5,.6,1.12],['h',{q:0,k:.03,bq:-.05,bk:-.2,cab:-.1},.8,.2,.2,.8],['m',{q:.05,k:.03,bq:-.1,bk:-.3,cab:.2},-.2,1,-.2,.66]]){const x=497+u,z=-304+v,Y=H(x,z)+.2;poe(k,a,x,Y,z,yaw,e,pat)}}
