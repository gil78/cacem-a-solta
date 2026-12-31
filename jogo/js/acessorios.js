// Cabelos, chapéus, lenços, óculos e outras peças que tornam cada pessoa diferente. Tudo desenho próprio.
// código da peça (aX.x): 1 camisola 2 calças 3 escuro 4 cabelo 5 cor de destaque 6 vidro preto 7 dourado
import*as T from'three';
const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,P=new T.Vector3,S=new T.Vector3,Nm=new T.Matrix3;
class G_{constructor(){this.p=[];this.n=[];this.x=[]}
  g(g,k,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,f){const q=g.index?g.toNonIndexed():g;M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S.set(sx,sy,sz));Nm.getNormalMatrix(M);const a=q.attributes.position,b=q.attributes.normal,v=[0,1,2].map(()=>new T.Vector3),w=new T.Vector3;for(let i=0;i<a.count;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(a,i+j).applyMatrix4(M);if(f&&!f((v[0].x+v[1].x+v[2].x)/3,(v[0].y+v[1].y+v[2].y)/3,(v[0].z+v[1].z+v[2].z)/3))continue;for(let j=0;j<3;j++){this.p.push(v[j].x,v[j].y,v[j].z);w.fromBufferAttribute(b,i+j).applyMatrix3(Nm).normalize();this.n.push(w.x,w.y,w.z);this.x.push(k,v[j].x>0?1:0,0,0)}}return this}
  fio(pts,r,k,seg=5,pt){for(let i=1;i<pts.length;i++){const a=new T.Vector3(...pts[i-1]),b=new T.Vector3(...pts[i]),d=b.clone().sub(a),l=d.length(),g=new T.CylinderGeometry(r,r,l*1.08,seg,1).toNonIndexed();g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));this.g(g,pt&&i==pts.length-1?pt:k,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)}return this}
  geo(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('aX',new T.Float32BufferAttribute(this.x,4));g.setAttribute('aW',new T.BufferAttribute(new Float32Array(this.p.length/3*2),2));return g}}
const esf=(a=20,b=14)=>new T.SphereGeometry(1,a,b),cx=new T.BoxGeometry(1,1,1),tor=(r,a=6,b=24,arc=6.2832)=>new T.TorusGeometry(1,r,a,b,arc);
// deixa a cara à vista
const cara=(x,y,z)=>!(z>.03&&Math.abs(x)<.066&&y<1.725);
const casca=(o,k,sx,sy,sz,dy=0,f=cara)=>o.g(esf(24,18),k,0,1.683+dy,-.014,sx,sy,sz,0,0,0,(x,y,z)=>f(x,y,z)&&y>1.59);
function rug(g,a,s){const p=g.attributes.position,v=new T.Vector3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+a*(Math.sin(v.x*s+1)*Math.sin(v.y*s*1.3+2)*Math.sin(v.z*s*.9));p.setXYZ(i,v.x*k,v.y*k,v.z*k)}g.computeVertexNormals();return g}
export function acessorios(){const o={},n=k=>o[k]=new G_;
  n('afro').g(rug(esf(30,22),.09,11),4,0,1.737,-.036,.128,.118,.118);
  {const a=n('caracois');for(let i=0;i<74;i++){const t=i/74,y=1-t*1.25,r=Math.sqrt(Math.max(0,1-y*y)),f=i*2.39996,x=Math.cos(f)*r,z=Math.sin(f)*r;if(z>.35&&y<.42)continue;const s=.020+((i*37)%11)*.0011;a.g(esf(7,5),4,x*.083,1.692+y*.098,-.014+z*.096,s)}}
  {const a=n('longo');casca(a,4,.0885,.106,.104,.004,(x,y,z)=>z<.052||y>1.735);a.g(esf(18,14),4,0,1.56,-.072,.096,.19,.045);for(const s of[-1,1])a.g(esf(10,12),4,s*.082,1.575,-.018,.024,.145,.045)}
  n('coque').g(esf(14,10),4,0,1.775,-.075,.046,.042,.046);
  {const a=n('trancas');casca(a,4,.087,.104,.102,.002,(x,y,z)=>z<.05||y>1.735);for(let i=0;i<19;i++){const t=(i/18-.5)*4.3,x=Math.sin(t)*.086,z=-Math.cos(t)*.096-.014,l=.21+((i*7)%5)*.012,e=1.12;a.fio([[x*.9,1.735,z*.9],[x*1.02,1.68,z*1.02],[x*e,1.60,z*e-.004],[x*(e+.04),1.60-l*.55,z*1.08-.006],[x*(e+.02),1.60-l,z*1.04]],.0088,4,5,i%3?0:5)}}
  {const a=n('rastas');casca(a,4,.087,.104,.102,.002,(x,y,z)=>z<.05||y>1.735);for(let i=0;i<13;i++){const t=(i/12-.5)*4,x=Math.sin(t)*.09,z=-Math.cos(t)*.098-.014;a.fio([[x*.85,1.755,z*.8],[x*1.05,1.69,z*1.05],[x*1.2,1.60,z*1.1],[x*1.18,1.50+((i*5)%4)*.012,z*1.06]],.0135,4,6)}}
  {const a=n('bone');a.g(esf(22,12),5,0,1.705,-.012,.094,.092,.106,0,0,0,(x,y)=>y>1.712);a.g(new T.CylinderGeometry(1,1,1,20,1,false,-Math.PI/2,Math.PI),5,0,1.716,.062,.074,.007,.088,.12);a.g(esf(6,4),5,0,1.797,-.012,.009)}
  {const a=n('gorro');a.g(rug(esf(22,14),.03,14),5,0,1.712,-.015,.093,.104,.106,0,0,0,(x,y)=>y>1.718);a.g(tor(.13,7,26),5,0,1.722,-.013,.088,.099,.20,Math.PI/2)}
  {const a=n('lenco');a.g(esf(30,24),5,0,1.672,-.014,.0935,.121,.110,0,0,0,(x,y,z)=>!(z>.03&&(x/.066)**2+((y-1.648)/.092)**2<1));a.g(new T.CylinderGeometry(.60,1,1,24,3,true),5,0,1.495,-.012,.155,.18,.118);a.g(tor(.22,6,20,3.6),5,0,1.545,.012,.075,.075,.09,Math.PI/2+.25,0,-.25)}
  {const a=n('turbante');for(let i=0;i<4;i++)a.g(tor(.24,7,26),5,0,1.735+i*.021,-.018,.084-i*.007,.094-i*.008,.095,Math.PI/2+(i%2?.14:-.12),(i%2?.10:-.10));a.g(esf(16,10),5,0,1.765,-.018,.078,.062,.088);a.g(rug(esf(12,8),.12,7),5,.02,1.815,.02,.040,.032,.038)}
  {const a=n('capacete');a.g(esf(28,20),5,0,1.688,-.012,.118,.128,.134,0,0,0,(x,y,z)=>!(z>.045&&y<1.725&&y>1.628&&Math.abs(x)<.090));a.g(esf(26,18),6,0,1.686,-.006,.113,.122,.131,0,0,0,(x,y,z)=>z>.03&&y<1.735&&y>1.622);a.g(new T.CylinderGeometry(1,.93,1,24,1,true),5,0,1.575,-.012,.103,.05,.112)}
  {const a=n('oculos');for(const s of[-1,1]){a.g(tor(.10,5,18),3,s*.031,1.664,.104,.0185,.0150,.02);a.g(cx,3,s*.066,1.668,.052,.003,.004,.10,0,s*.13)}a.g(cx,3,0,1.667,.107,.022,.003,.003)}
  {const a=n('escuros');for(const s of[-1,1]){a.g(esf(14,8),6,s*.031,1.663,.099,.0215,.0165,.010);a.g(cx,3,s*.066,1.669,.052,.003,.005,.10,0,s*.13)}a.g(cx,3,0,1.669,.107,.024,.004,.004)}
  {const a=n('argolas');for(const s of[-1,1])a.g(tor(.10,5,14),7,s*.082,1.622,-.004,.013,.013,.013,0,Math.PI/2)}
  {const a=n('mochila');a.g(new T.BoxGeometry(1,1,1,3,4,2),5,0,1.22,-.185,.27,.37,.13,.06);a.g(cx,3,0,1.15,-.262,.20,.16,.03,.06);for(const s of[-1,1])a.g(tor(.10,5,16,3.4),3,s*.10,1.27,-.015,.14,.16,.17,0,Math.PI/2,-.1)}
  {const a=n('saia');const c=new T.CylinderGeometry(.62,1,1,28,6,true),p=c.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),t=Math.atan2(z,x),k=1+.05*Math.sin(t*9)*(.5-p.getY(i));p.setX(i,x*k);p.setZ(i,z*k)}c.computeVertexNormals();a.g(c,2,0,.70,0,.245,.58,.225)}
  {const a=n('quepe');a.g(new T.CylinderGeometry(1.12,1,1,22),5,0,1.762,-.012,.090,.05,.102);a.g(new T.CylinderGeometry(1,1,1,22),6,0,1.737,-.012,.0905,.018,.103);a.g(new T.CylinderGeometry(1,1,1,18,1,false,-Math.PI/2,Math.PI),6,0,1.725,.066,.068,.006,.05,.28);a.g(esf(6,5),7,0,1.765,.100,.012,.014,.006)}
  {const a=n('fita');a.g(tor(.17,6,26),5,0,1.722,-.012,.083,.096,.10,Math.PI/2);a.g(cx,5,.015,1.69,-.118,.022,.09,.006,.2,0,.15);a.g(cx,5,-.015,1.68,-.118,.022,.10,.006,.2,0,-.12)}
  const r={};for(const k in o)r[k]=o[k].geo();return r}
