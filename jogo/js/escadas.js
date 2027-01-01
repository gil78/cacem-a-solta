// Escadas de rua: sítio e comprimento do OpenStreetMap; número de degraus calculado pelo relevo, muretes e corrimão aproximados.
import*as T from'three';import{Builder,clamp}from'./util.js';import{H,novoPiso,classe}from'./chao.js';import{junta}from'./lugares.js';import{parede}from'./predios.js';
const CX=new T.BoxGeometry(1,1,1),CI=new T.CylinderGeometry(1,1,1,8),PD=[.56,.54,.50],FE=[.10,.16,.13];
export const LAN=[];
export function erguer(scene,O){const G=new Map,bl=(x,z)=>{const k=Math.floor(x/250)+100*Math.floor(z/250);G.has(k)||G.set(k,new Builder({color:3}));return G.get(k)};
  for(let L of O.steps||[]){let t=0,S=[0];for(let i=1;i<L.length;i++){t+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);S.push(t)}if(t<1)continue;const em=s=>{s=clamp(s,0,t);let i=1;while(i<S.length-1&&S[i]<s)i++;const l=S[i]-S[i-1]||1,u=(s-S[i-1])/l,a=L[i-1],b=L[i];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,(b[0]-a[0])/l,(b[1]-a[1])/l]};
    const h0=H(...em(0)),h1=H(...em(t)),sg=h1>=h0?1:-1,dh=Math.abs(h1-h0);if(dh<.25)continue;const hw=1.25,B=bl(...em(t/2));
    // perfil crescente no sentido da subida
    const N=Math.ceil(t/.1),Y=[];let m=-1e9;for(let i=0;i<=N;i++){const s=sg>0?i/N*t:t-i/N*t,p=em(s);let y=-1e9;for(const u of[-hw,0,hw])y=Math.max(y,H(p[0]-p[3]*u,p[1]+p[2]*u));m=Math.max(m,y);Y.push([s,m])}
    const a0=Y[0][1],D=Y[N][1]-a0,nd=Math.max(1,Math.round(D/.165)),e=D/nd,lan={L,t,n:nd,dh:D};LAN.push(lan);let i0=0;const deg=[];for(let k=1;k<=nd;k++){let i=i0;while(i<N&&Y[i][1]<a0+(k-1)*e+.02)i++;deg.push([Y[i][0],a0+k*e+.015]);i0=i}
    // degraus com cobertor mínimo de 26 cm: se o relevo for mais íngreme, a escada começa mais abaixo
    for(let k=nd-2;k>=0;k--){const lim=deg[k+1][0]-sg*.27;if(sg>0?deg[k][0]>lim:deg[k][0]<lim)deg[k][0]=lim}
    for(let k=0;k<nd;k++){const s=deg[k][0],f=k<nd-1?deg[k+1][0]:s+sg*.5,y=deg[k][1],c=Math.abs(f-s);let q=s;const np=Math.max(1,Math.ceil(c/1.2));for(let j=0;j<np;j++){const sm=s+(f-s)*(j+.5)/np,p=em(sm),ex=(sm<0?sm:sm>t?sm-t:0),x=p[0]+p[2]*ex,z=p[1]+p[3]*ex,ry=Math.atan2(p[2],p[3]),d=c/np+.03;junta(B,CX,x,y-.35,z,0,ry,0,hw*2,.7,d,PD.map(v=>v*(k%2?.96:1.03)));if(j==0){junta(B,CX,x-p[2]*sg*(d/2-.02),y+.004,z-p[3]*sg*(d/2-.02),0,ry,0,hw*2,.012,.05,[.74,.72,.66])}
        const nx=p[2],nz=p[3];novoPiso([x+nx*d/2,z+nz*d/2],-nz,nx,nx,nz,hw,d-.05,y);for(const u of[-1,1])junta(B,CX,x-p[3]*u*(hw+.09),y-.25,z+p[2]*u*(hw+.09),0,ry,0,.18,.86,d,[.66,.64,.59])}}
    if(D>.8){const pts=[];for(let k=0;k<nd;k+=Math.max(1,Math.round(1.4/(t/nd))))pts.push(deg[k]);if(pts[pts.length-1]!==deg[nd-1])pts.push(deg[nd-1]);for(const u of[-1,1]){let a=null;for(const[s,y]of pts){const p=em(s),x=p[0]-p[3]*u*(hw+.09),z=p[1]+p[2]*u*(hw+.09);junta(B,CI,x,y+.5,z,0,0,0,.022,.95,.022,FE);if(a){parede(a[0],a[2],x,z,Math.min(y,a[1])-.6,Math.max(y,a[1])+1.3,2);const dx=x-a[0],dy=y-a[1],dz=z-a[2],l=Math.hypot(dx,dz);junta(B,CI,(x+a[0])/2,(y+a[1])/2+.96,(z+a[2])/2,Math.PI/2-Math.atan2(dy,l),Math.atan2(dx,dz),0,.028,Math.hypot(l,dy)+.04,.028,FE)}a=[x,y,z]}}}}
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});for(const b of G.values()){const o=new T.Mesh(b.geo(),m);o.castShadow=o.receiveShadow=true;scene.add(o)}}
