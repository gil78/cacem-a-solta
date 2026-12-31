// Motas e scooters: desenho próprio, sem marcas. Materiais (aM) iguais aos dos carros:
// 0 tinta 1 preto 2 cromado 3 farol 4 farolim 7 borracha 8 jante 9 metal 10 banco 11 vidro 12 pisca
import*as T from'three';
const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,P=new T.Vector3,S=new T.Vector3,N=new T.Matrix3;
class Peca{constructor(){this.p=[];this.n=[];this.m=[]}
  g(g,mi,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const q=g.index?g.toNonIndexed():g;M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(sx,sy,sz));N.getNormalMatrix(M);const a=q.attributes.position,b=q.attributes.normal,v=new T.Vector3;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(M);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(N).normalize();this.n.push(v.x,v.y,v.z);this.m.push(mi)}return this}
  // tubo entre dois pontos
  tubo(a,b,r,mi,k=7,r2=r){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();const g=new T.CylinderGeometry(r2,r,l,k,1).toNonIndexed(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.applyQuaternion(q);return this.g(g,mi,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)}
  junta(o,z){for(let i=0;i<o.p.length;i+=3)this.p.push(o.p[i],o.p[i+1]+z[0],o.p[i+2]+z[1]);this.n.push(...o.n);this.m.push(...o.m);return this}
  geo(vidro){const n=this.p.length/3,k=vidro?vidro.p.length/3:0,g=new T.BufferGeometry,p=vidro?this.p.concat(vidro.p):this.p,nn=vidro?this.n.concat(vidro.n):this.n,m=vidro?this.m.concat(vidro.m):this.m;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('aM',new T.BufferAttribute(new Uint8Array(m),1));g.setIndex(new T.BufferAttribute(new Uint16Array(n+k).map((_,i)=>i),1));g.userData.o=n;return g}}
const esf=(q,a=16)=>new T.SphereGeometry(1,Math.round(a*q),Math.round(a*q*.65)),cx=new T.BoxGeometry(1,1,1),cil=(q,k=16)=>new T.CylinderGeometry(1,1,1,Math.max(6,Math.round(k*q)));
// bloco com topo mais estreito
const cunha=(a,b,c)=>{const g=new T.BoxGeometry(1,1,1,1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*a);p.setZ(i,p.getZ(i)*b+c)}g.computeVertexNormals();return g};
function roda(R,l,raios,q){const o=new Peca;o.g(new T.TorusGeometry(R-l,l,Math.round(8*q)+2,Math.round(26*q)+4),7,0,0,0,0,Math.PI/2,0,1,1,1);o.g(new T.TorusGeometry(R-l*1.75,l*.32,5,Math.round(26*q)+4),8,0,0,0,0,Math.PI/2);o.g(cil(q),8,0,0,0,0,0,Math.PI/2,l*.8,.13,l*.8);
  for(let i=0;i<raios;i++){const a=i/raios*Math.PI*2;o.g(cx,8,0,Math.cos(a)*(R-l*1.7)/2,Math.sin(a)*(R-l*1.7)/2,a,0,0,.028,R-l*1.7,.045)}
  for(const s of[-1,1])o.g(cil(q,22),9,s*.062,0,0,0,0,Math.PI/2,R*.46,.006,R*.46);return o}
function mota(q){const o=new Peca,v=new Peca;
  o.g(esf(q,20),0,0,.865,.17,-.14,0,0,.155,.125,.285);o.g(cunha(.72,.8,-.03),0,0,.80,.02,0,0,0,.24,.13,.30);            // depósito
  o.g(cil(q),2,0,.985,.2,-.14,0,0,.034,.02,.034);
  o.g(cunha(.82,.94,0),10,0,.835,-.27,.05,0,0,.27,.075,.42);o.g(cunha(.8,.9,0),10,0,.875,-.60,.10,0,0,.21,.075,.28);    // assentos
  o.g(cunha(.6,.7,-.06),0,0,.80,-.60,.16,0,0,.22,.11,.46);o.g(cx,4,0,.85,-.845,.2,0,0,.13,.05,.03);                        // traseira
  o.g(cunha(.9,.8,0),1,0,.40,.04,0,0,0,.33,.26,.42);for(let i=0;i<5;i++)o.g(cx,9,0,.56+i*.032,.14,.35,0,0,.27,.014,.23);o.g(cx,1,0,.63,.14,.35,0,0,.22,.17,.18); // motor e aletas
  for(const s of[-1,1])o.g(cil(q),9,s*.17,.40,-.02,0,0,Math.PI/2,.105,.035,.105);
  for(const s of[-1,1]){o.tubo([s*.09,.31,.71],[s*.09,.95,.43],.026,2);o.tubo([s*.09,.31,.71],[s*.09,.58,.59],.036,1);o.tubo([s*.12,.72,.32],[s*.13,.42,-.26],.022,0);o.tubo([s*.10,.40,-.2],[s*.095,.31,-.70],.028,9);o.tubo([s*.10,.44,-.45],[s*.10,.76,-.42],.026,2)}
  o.tubo([-.13,.92,.44],[.13,.92,.44],.022,1);o.tubo([-.36,1.02,.36],[-.12,.99,.43],.016,1);o.tubo([.12,.99,.43],[.36,1.02,.36],.016,1);for(const s of[-1,1]){o.tubo([s*.26,1.01,.385],[s*.385,1.022,.352],.021,7);o.tubo([s*.24,1.01,.39],[s*.31,1.17,.40],.008,1);o.g(esf(q,10),1,s*.33,1.18,.40,0,0,0,.062,.04,.018);o.g(cx,14,s*.33,1.18,.383,0,0,0,.09,.05,.004);o.g(esf(q,8),12,s*.17,.86,.50,0,0,0,.028,.026,.03);o.g(esf(q,8),12,s*.13,.80,-.82,0,0,0,.024,.022,.028);o.tubo([s*.12,.37,.02],[s*.23,.37,.02],.014,1)}
  o.g(cil(q,20),1,0,.86,.55,Math.PI/2,0,0,.105,.14,.105);o.g(esf(q,18),3,0,.86,.61,0,0,0,.092,.092,.045);o.g(cil(q),1,0,1.03,.47,.9,0,0,.055,.05,.055); // farol e painel
  o.g(new T.TorusGeometry(.345,.05,4,Math.round(12*q)+3,1.9),0,0,.31,.70,0,-Math.PI/2,0,1,1,.6);o.g(cx,1,0,.60,-.80,-.5,0,0,.13,.30,.02);
  o.tubo([-.10,.50,.26],[-.13,.27,.18],.024,2);o.tubo([-.13,.27,.18],[-.15,.27,-.28],.026,2);o.tubo([-.15,.27,-.28],[-.19,.42,-.76],.045,2,9,.052);o.tubo([.09,.32,-.05],[.21,.03,-.12],.012,1);o.g(cx,1,0,.60,.33,.1,0,0,.24,.20,.04);
  v.g(cunha(.75,1,0),11,0,1.06,.555,-.6,0,0,.26,.16,.012);return[o,v]}
function scooter(q){const o=new Peca,v=new Peca;
  o.g(cunha(.62,.55,-.10),0,0,.60,.46,-.10,0,0,.36,.62,.16);o.g(esf(q,16),0,0,.55,.50,0,0,0,.155,.26,.10);                  // escudo
  o.g(cx,1,0,.29,.14,0,0,0,.30,.05,.42);o.g(cx,0,0,.25,.14,0,0,0,.33,.05,.46);                                             // estrado
  o.g(cunha(.72,.92,-.02),0,0,.50,-.34,0,0,0,.34,.42,.66);o.g(esf(q,18),0,0,.54,-.42,0,0,0,.19,.20,.44);                     // corpo
  o.g(cunha(.86,.95,0),10,0,.77,-.30,.03,0,0,.31,.09,.66);o.g(cx,4,0,.60,-.85,.1,0,0,.20,.06,.035);
  o.tubo([0,.56,.48],[0,.98,.36],.032,1);o.g(esf(q,16),0,0,.98,.37,0,0,0,.13,.09,.10);o.g(esf(q,14),3,0,.98,.445,0,0,0,.075,.058,.035);for(const s of[-1,1]){o.tubo([s*.10,1.0,.36],[s*.33,1.02,.29],.015,1);o.tubo([s*.23,1.012,.32],[s*.345,1.022,.285],.021,7);o.tubo([s*.2,1.01,.33],[s*.27,1.19,.34],.008,1);o.g(esf(q,10),1,s*.29,1.20,.34,0,0,0,.06,.042,.018);o.g(cx,14,s*.29,1.20,.323,0,0,0,.088,.055,.004);o.g(esf(q,8),12,s*.13,.66,.55,0,0,0,.03,.022,.02);o.g(esf(q,8),12,s*.14,.60,-.83,0,0,0,.026,.022,.02);o.tubo([s*.06,.23,.64],[s*.05,.46,.53],.022,2)}
  o.g(new T.TorusGeometry(.265,.055,4,Math.round(12*q)+3,1.7),0,0,.23,.64,0,-Math.PI/2,0,1,1,.6);o.g(cx,1,0,.42,-.82,-.4,0,0,.14,.24,.02);
  o.g(cil(q),1,-.15,.25,-.44,Math.PI/2,0,0,.05,.40,.06);o.g(cx,1,.12,.25,-.40,0,0,0,.09,.13,.44);o.tubo([.07,.24,-.05],[.19,.02,-.10],.012,1);
  o.g(cunha(.88,.86,0),1,0,.93,-.78,0,0,0,.34,.27,.32);o.g(cx,4,0,.90,-.945,0,0,0,.16,.03,.01);
  v.g(cunha(.8,1,0),11,0,1.17,.42,-.35,0,0,.34,.30,.012);return[o,v]}
export const MOTAS={mota:{R:.31,l:.062,f:mota,raios:5,d:{wf:.71,wb:-.70,tw:0,xf:1.02,xr:-1.02,W:.36,h:1.2,H:.98,hood:1.02,assento:-.05,zc:-.27,pl:[1.02,-9,-.872,.66]}},
  scooter:{R:.23,l:.052,f:scooter,raios:6,d:{wf:.64,wb:-.62,tw:0,xf:.88,xr:-.95,W:.34,h:1.2,H:.98,hood:1.02,assento:-.10,zc:-.33,pl:[.88,-9,-.90,.52]}}};
export function modelos(k){const m=MOTAS[k],[o,v]=m.f(1),[p]=m.f(.55),rh=roda(m.R,m.l,m.raios,1),rl=roda(m.R,m.l,m.raios,.5);const ll=new Peca().junta(p,[0,0]).junta(rl,[m.R,m.d.wf]).junta(rl,[m.R,m.d.wb]);return{R:m.R,...m.d,hi:o.geo(v),lo:p.geo(),ll:ll.geo(),wh:rh.geo(),wl:rl.geo()}}
