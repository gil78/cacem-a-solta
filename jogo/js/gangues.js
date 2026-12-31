// Grupos de rua inventados, gente das lojas e agentes da esquadra.
// Nomes, cores e membros são ficção: não representam nenhum grupo, origem ou pessoa real.
import{clamp,wrap}from'./util.js';import{alturaEm,classe}from'./chao.js';import{paredes}from'./fisica.js';import*as Vi from'./vida.js';import*as R from'./rede.js';
const livre=(x,z,y,r)=>{if(classe(x,z)==1)return false;let ok=true;paredes(x,z,r,y,()=>ok=false);if(ok)Vi.pertoPK(x,z,r+1.9,()=>ok=false);return ok&&!Vi.carros.some(c=>Math.hypot(c.x-x,c.z-z)<r+1.7)};
// passeio com espaço para o grupo, perto do ponto marcado
function canto(p){let b=null,D=95;for(const e of R.locais(p.bx,p.bz)){if(e.c=='service'||e.sw<1||e.L<16)continue;for(let s=7;s<e.L-7;s+=3)for(const l of[1,-1])for(const o of[1.1,2]){const q=R.em(e,1,s,l*(e.hw+e.sw*.5*o+.3)),d=Math.hypot(q[0]-p.bx,q[2]-p.bz)+(o>1.5?3:0);if(d<D&&livre(q[0],q[2],q[1],1.5)){D=d;b={...p,bx:q[0],bz:q[2],y:q[1],yaw:q[3]}}}}return b||p}
export const BANDOS=[
 {n:'Turma da Queijada',cor:[.78,.46,.02],mota:[.62,.36,.02],t:['Esta rua cheira a canela por nossa causa. Circula.','Tens fome ou tens lata?','Aqui só passa quem sabe a receita.']},
 {n:'Os Sem Travões',cor:[.60,.06,.26],mota:[.33,.018,.018],t:['Bonitos sapatos. Correm muito?','Nós não paramos. E tu, porque é que paraste?','Dá meia volta enquanto tens pernas.']},
 {n:'Malta do Azulejo',cor:[.03,.17,.58],mota:[.02,.10,.32],t:['Estás a pisar o nosso desenho.','Cada azulejo tem dono. Este passeio também.','Olha, uma peça que não encaixa.']}];
const SITIOS=[[0,['Rua Mira Sintra',-10,-948]],[0,['Avenida Cidade de Londres',-260,-620]],[1,['Rua António Nunes Sequeira',250,-320]],[1,['Rua Ribeira das Jardas',-850,-812]],[2,['Alameda Cidade de Bona',-300,-855]],[2,['Avenida Infante Dom Henrique',930,-590]]];
const PEC=['fita','bone','gorro','bone',null,'fita'];let S=null,L=null,avisoT=0;
export const alvos=[];
function nasce(s,X){const b=BANDOS[s.b],p=s.p=s.c?s.p:canto(s.p);s.c=1;s.v=[];const n=4+s.i%2;for(let i=0;i<n;i++){const a=i/n*6.283+s.i,x=p.bx+Math.sin(a)*1.15,z=p.bz+Math.cos(a)*1.15;let mau=0;paredes(x,z,.35,p.y,()=>mau=1);const q=Vi.pessoa({pad:[3,2,3,1,0][i],ac:b.cor,cam:[[.03,.03,.035],[.70,.69,.65],[.16,.17,.18],[.05,.06,.09],b.cor][i],cal:[[.05,.075,.14],[.03,.03,.035],[.16,.16,.17]][(i+s.i)%3]});q.acs=(q.acs||[]).filter(k=>!['mochila','saia','lenco','turbante','bone','gorro','afro','coque'].includes(k)||k=='afro'&&i%2);const c=PEC[(i+s.i)%6];if(c)q.acs.push(c);if(c&&c!='fita')q.acs=q.acs.filter(k=>k!='afro');
    q.x=mau?p.bx:x;q.z=mau?p.bz:z;q.y=alturaEm(q.x,q.z,p.y+.5);q.yaw=a+Math.PI;q.fixo=1;q.bando=s;q.hp=3;q.maos=i%2?5:0;q.hx=q.x;q.hz=q.z;q.t=1+Math.random();Vi.gente.push(q);s.v.push(q)}
  s.m=[];const f=Math.sin(p.yaw),k=Math.cos(p.yaw);for(const u of[2.9,-2.9,4.2,-4.2,5.5,-5.5]){if(s.m.length>1)break;const x=p.bx+f*u,z=p.bz+k*u;let mau=classe(x,z)==1;paredes(x,z,.8,p.y,()=>mau=1);Vi.pertoPK(x,z,2.6,()=>mau=1);if(mau||Vi.carros.some(c=>Math.hypot(c.x-x,c.z-z)<(c.bando?1.1:2.6)))continue;const c=Vi.novoCarro(s.m.length?'scooter':'mota',x,z,p.yaw+1.3,b.mota,{y:alturaEm(x,z,p.y+.5)});c.fica=1;c.bando=s;s.m.push(c)}}
function some(s){for(const q of s.v||[]){const i=Vi.gente.indexOf(q);if(i>=0)Vi.gente.splice(i,1)}for(const c of s.m||[])if(c.fica){if(c.usado)c.fica=0;else Vi.tira(c)}s.v=null;s.m=null;s.zanga=0;s.per=0}
export function zanga(s,X){if(!s||!s.v||s.zanga)return;s.zanga=1;X.aviso(BANDOS[s.b].n+': vêm atrás de ti',2600);for(const q of s.v)if(q.pose!=2){q.fixo=0;q.luta=1;q.maos=0}}
export function acalma(){for(const s of S||[])if(s.v){some(s);s.pausa=20}}
function luta(q,s,dt,X){const P=X.P,dx=P.x-q.x,dz=P.z-q.z,d=Math.hypot(dx,dz),al=Math.atan2(dx,dz);q.t-=dt;let v=0;
  if(q.volta){const ex=q.hx-q.x,ez=q.hz-q.z,e=Math.hypot(ex,ez);if(e<.4){q.volta=0;q.luta=0;q.fixo=1;return}q.yaw+=wrap(Math.atan2(ex,ez)-q.yaw)*clamp(dt*7,0,1);v=1.6}
  else{q.yaw+=wrap(al-q.yaw)*clamp(dt*9,0,1);v=d>1.15?3.7:0;if(q.soco>0){const a=q.soco;q.soco-=dt;q.maos=2+clamp(1-q.soco/.4,0,.99);if(a>.2&&q.soco<=.2&&d<1.5&&!P.carro&&P.pose!=2){P.vida-=7;P.vx+=Math.sin(al)*2.2;P.vz+=Math.cos(al)*2.2;X.som.bate(.4,210,.12);X.abana(.14)}}else{q.maos=d<4?2:0;if(d<1.35&&q.t<0&&!P.carro&&P.pose!=2){q.soco=.4;q.t=1.1+Math.random()*.9}}}
  for(const o of s.v)if(o!==q&&o.pose!=2){const ax=q.x-o.x,az=q.z-o.z,e=Math.hypot(ax,az);if(e<.75&&e>.01){q.x+=ax/e*(.75-e)*.3;q.z+=az/e*(.75-e)*.3}}
  q.v+=(v-q.v)*clamp(dt*8,0,1);q.x+=Math.sin(q.yaw)*q.v*dt+(q.vx||0)*dt;q.z+=Math.cos(q.yaw)*q.v*dt+(q.vz||0)*dt;q.vx=(q.vx||0)*(1-5*dt);q.vz=(q.vz||0)*(1-5*dt);paredes(q.x,q.z,.32,q.y,(a,c,e)=>{q.x+=a*e;q.z+=c*e});q.y+=(alturaEm(q.x,q.z,q.y+.6)-q.y)*clamp(dt*14,0,1);q.fase+=q.v*dt*(q.v>3?2.55:4.1);q.amp=clamp(q.v/1.4,0,1)*(q.v>3?1:.62);Vi.mat(q)}
// soco do jogador
export function soco(X){const P=X.P,f=Math.sin(P.yaw),k=Math.cos(P.yaw);let m=null,D=1.75;for(const q of Vi.gente){if(q.pose==2||q.intoc)continue;const dx=q.x-P.x,dz=q.z-P.z,d=Math.hypot(dx,dz);if(d<D&&(dx*f+dz*k)/d>.25&&Math.abs(q.y-P.y)<1.2){D=d;m=q}}
  if(!m)return;X.som.bate(.45,190,.13);m.vx=f*3.2;m.vz=k*3.2;if(m.bando){m.hp--;const s=m.bando;zanga(s,X);if(m.hp<=0){m.pose=2;m.cai=14;m.luta=0;m.fixo=0;m.maos=0;m.ko=1;if(s.v.every(q=>q.ko)){s.pausa=300;X.ganha(BANDOS[s.b].n)}}}
  else if(m.fixo){if(!m.np_)return;m.fixo=0;m.foge=6;m.fy=P.yaw;X.crime(.5)}else{m.foge=7;m.fy=P.yaw;m.medo=0;X.crime(.45)}}
const AVENTAL={Talho:[.75,.72,.68],Peixaria:[.10,.22,.36],Padaria:[.72,.66,.52],Pastelaria:[.72,.66,.52],'Café':[.05,.05,.055],Restaurante:[.30,.03,.04],'Farmácia':[.80,.82,.82],Cabeleireiro:[.03,.03,.035],Barbearia:[.05,.10,.20],Florista:[.08,.26,.12],Frutaria:[.10,.30,.10]};
export function preparar(X,lojas){S=SITIOS.map(([b,l],i)=>({b,i,p:X.lugar(l),pausa:0,per:0}));L=lojas.map(([x,z,yaw,n])=>({x:x+Math.cos(yaw)*1.0,z:z-Math.sin(yaw)*1.0,yaw,n}))}
export function passo(dt,X){if(!S)return;const P=X.P;avisoT-=dt;alvos.length=0;
  for(const s of S){const d=Math.hypot(s.p.bx-P.x,s.p.bz-P.z);if(s.pausa>0){s.pausa-=dt;if(s.v&&d>70)some(s);continue}
    if(!s.v){if(d<95&&!X.ocupado)nasce(s,X);continue}if(d>125||X.ocupado&&!s.zanga&&d>40){some(s);continue}
    alvos.push({x:s.p.bx,z:s.p.bz,c:BANDOS[s.b].cor});
    if(!s.zanga){if(s.v.some(q=>q.pose==2)||s.m.some(c=>c===P.carro))zanga(s,X);else if(!P.carro&&d<5.5&&!X.ocupado){s.per+=dt;for(const q of s.v)q.olha=1;if(s.per>.4&&avisoT<0){avisoT=6;const b=BANDOS[s.b];X.aviso(b.n+': «'+b.t[(s.n=(s.n||0)+1)%b.t.length]+'»',3800)}if(s.per>8)zanga(s,X)}else{s.per=Math.max(0,s.per-dt*.5);if(d>9)for(const q of s.v)q.olha=0}}
    else{const longe=d>38||P.carro&&P.carro.vel>7||P.pose==2&&P.vida<15;let n=0;for(const q of s.v){if(q.pose==2||q.ko)continue;if(q.foge>0&&!q.luta){q.foge=0;q.luta=1}if(q.luta){if(longe)q.volta=1,q.maos=0;luta(q,s,dt,X);n+=q.luta?1:0}}if(!n&&s.v.every(q=>q.pose!=2)){s.zanga=0;s.per=0}}}
  // lojas e esquadra
  let n=0;for(const l of L){const d=Math.hypot(l.x-P.x,l.z-P.z);if(l.v){if(d>62){for(const q of l.v){const i=Vi.gente.indexOf(q);if(i>=0)Vi.gente.splice(i,1)}l.v=null}else{n++;for(const q of l.v)q.olha=d<5}}else if(d<42&&n<7&&classe(l.x,l.z)!=1){const pol=l.n=='Polícia',banco=l.n=='Banco'||l.n=='Imobiliária';l.v=[];for(let i=0;i<(pol?2:1);i++){const q=pol?Vi.policia():Vi.pessoa(banco?{pad:3,ac:[.75,.75,.73],cam:[.03,.04,.07]}:{pad:4,ac:AVENTAL[l.n]||[.10,.16,.28]});if(!pol)q.acs=(q.acs||[]).filter(k=>k!='mochila');q.x=l.x+Math.cos(l.yaw)*i*1.1;q.z=l.z-Math.sin(l.yaw)*i*1.1;q.y=alturaEm(q.x,q.z,alturaEm(l.x,l.z,1e3)+.5);q.yaw=l.yaw+(i?-.5:.3);q.fixo=1;q.np_=1;Vi.gente.push(q);l.v.push(q)}n++}}}
