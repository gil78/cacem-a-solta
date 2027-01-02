// Estação de Agualva-Cacém: átrio por baixo da linha, com entradas dos dois lados, e duas plataformas entre quatro vias.
// Do mapa: eixo das vias, contornos, ruas. De fontes públicas: edifício subterrâneo, passagem inferior, plataformas de 220 m com 90 cm de altura.
// Inventado: a disposição interior, os materiais e o mobiliário.
import*as T from'three';import{U,Builder,clamp}from'./util.js';import{H,classe,ganchos}from'./chao.js';
// quadro local: s ao longo da linha, o atravessado (o cresce para Agualva)
const C=[34.94,117.8233],u=[-.3172684564,-.9483357668],v=[.9483357668,-.3172684564];
export const P=(s,o)=>[C[0]+u[0]*s+v[0]*o,C[1]+u[1]*s+v[1]*o],S=(x,z)=>[(x-C[0])*u[0]+(z-C[1])*u[1],(x-C[0])*v[0]+(z-C[1])*v[1]];
const F=21.4,TE=26,S0=-12,S1=16,O0=-2.8,O1=26; // piso, teto e limites do átrio
const E1={o0:4.4,o1:7,s0:1,s1:14,a:7.4},E2={o0:18.75,o1:21.35,s0:1,s1:14,a:7.4}; // escadas para as plataformas; a = início da abertura
const EA={s0:-10.2,s1:-3.8,o0:20.3,o1:39.5,pat:[24.4,25.9]},APR=-7.2,DEG=7; // escada de Agualva e degraus da Rua Elias Garcia
let perfil=null,vias=[],YA=31.7;
const interp=(L,s)=>{let a=0,b=L.length-1;if(s<=L[0][0])return L[0];if(s>=L[b][0])return L[b];while(b-a>1){const c=a+b>>1;L[c][0]<=s?a=c:b=c}const t=(s-L[a][0])/(L[b][0]-L[a][0]);return L[a].map((q,i)=>q+(L[b][i]-q)*t)};
export const carril=s=>interp(perfil,s)[2];
// nivela as quatro vias junto à estação (o relevo de satélite punha a do lado do Cacém dois metros abaixo das outras)
export function nivelar(O){const L=O.rail.map(r=>r.p.map(q=>[...S(q[0],q[2]),q[1]]));const ref=[];
  for(let s=-300;s<=220;s+=4){let D=1e9,y=0;const px=P(s,15.3);L.forEach(l=>{for(const q of l)if(Math.abs(q[0]-s)<12&&q[1]>9){const d=Math.abs(q[0]-s)*.3+Math.abs(q[1]-15.3);if(d<D){D=d;y=q[2]}}});if(D<30)ref.push([s,0,y])}
  for(let k=0;k<4;k++){const c=ref.map(q=>q[2]);ref.forEach((q,i)=>{q[2]=(c[Math.max(0,i-1)]+c[i]+c[Math.min(c.length-1,i+1)])/3})}perfil=ref;
  const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  O.rail.forEach((r,i)=>r.p.forEach((q,j)=>{const[s,o]=L[i][j];if(o<-8||o>32||s<ref[0][0]||s>ref[ref.length-1][0])return;const w=s>0?1-sm((s-105)/50):1-sm((-s-110)/130);if(w>0)q[1]+=(carril(s)-q[1])*w}));
  // eixo de cada via na zona das plataformas
  vias=[0,11.4,15.3,24.8].map(c=>{const A=[[0,c]],passa=(s,e)=>{let b=null,D=2;L.forEach(l=>{for(let k=1;k<l.length;k++){const p=l[k-1],q=l[k];if((p[0]-s)*(q[0]-s)>0)continue;const t=(s-p[0])/((q[0]-p[0])||1),o=p[1]+(q[1]-p[1])*t,d=Math.abs(o-e);if(d<D){D=d;b=o}}});return b??e};
    A[0][1]=passa(0,c);for(let s=5;s<=130;s+=5)A.push([s,passa(s,A[A.length-1][1])]);for(let s=-5;s>=-235;s-=5)A.unshift([s,passa(s,A[0][1])]);return A});
  YA=H(...P(-7,40.6))+.02;for(const b of O.bus)if(abre(b[0],b[1])){const q=P(-15,34.4);b[0]=q[0];b[1]=q[1]}ganchos.push(piso)}
export const PL=[{s0:-117,s1:103,a:0,b:1,e:E1},{s0:-95,s1:125,a:2,b:3,e:E2}]; // 220 m cada
const bordo=(p,s)=>[interp(vias[p.a],s)[1]+1.62,interp(vias[p.b],s)[1]-1.62],alto=s=>carril(s)+.9;
const N1=42,degrau=(e,s)=>{const t=(s-e.s0)/(e.s1-e.s0);return t<0?F:F+(alto(e.s1)-F)*Math.min(1,Math.ceil(t*N1)/N1)};
const NA=58,LA=EA.o1-EA.o0-(EA.pat[1]-EA.pat[0]),agualva=o=>{let t=o-EA.o0;if(t<0)return F;const a=EA.pat[0]-EA.o0,b=EA.pat[1]-EA.o0;t=t<a?t:t<b?a:t-b+a;return F+(YA-F)*Math.min(1,Math.ceil(t/LA*NA-1e-6)/NA)};
const plataforma=(s,o)=>{for(const p of PL)if(s>=p.s0&&s<=p.s1){const[a,b]=bordo(p,s);if(o>=a&&o<=b)return alto(s)}return null};
const furo=(s,o)=>[E1,E2].some(e=>o>e.o0&&o<e.o1&&s>e.a&&s<=e.s1);
const leito=(s,o)=>{const y=carril(s);return vias.some(w=>Math.abs(interp(w,s)[1]-o)<2.1)?y-.2:y-.6};
// piso de baixo (átrio, escadas) e piso de cima (vias, plataformas) num ponto; null = não existe
export function niveis(x,z){const[s,o]=S(x,z);if(s<-230||s>128||o<-10||o>42)return null;let b=null,c=null,te=TE;
  if(s>S0&&s<S1&&o>O0&&o<O1){b=F;for(const e of[E1,E2])if(o>e.o0&&o<e.o1&&s>e.s0&&s<=e.s1){b=degrau(e,s);te=carril(s)+.4}if(s>EA.s0&&s<EA.s1&&o>EA.o0){b=agualva(o);te=27.2}c=furo(s,o)?null:plataforma(s,o)??leito(s,o)}
  else if(s>EA.s0&&s<EA.s1&&o>=O1&&o<41){b=agualva(o);te=27.2;c=o<27.4?leito(s,o):null}
  else if(s>-10&&s<12&&o<=O0&&o>APR-DEG*.32){b=o>APR?F:F-Math.ceil((APR-o)/.32)*.17;if(b<H(x,z))b=o>APR?F:null}
  else{c=plataforma(s,o);if(c==null&&o>interp(vias[0],s)[1]-2.7&&o<27.3&&classe(x,z)!=1){const y=leito(s,o);if(y>H(x,z)-.1)c=y}}
  return b==null&&c==null?null:{b,c,te,s,o}}
function piso(x,z,yr){const n=niveis(x,z);if(!n)return null;if(n.b!=null&&(n.c==null||yr<n.c-.9))return n.b;if(n.c!=null&&(n.b!=null||yr>n.c-1.3))return n.c;return null}
// câmara: dentro do átrio não sobe acima do teto nem desce abaixo do chão
export function limita(x,y,z,Py){const n=niveis(x,z);if(!n||n.b==null)return null;if(n.c!=null&&y>n.c-.3)return Math.max(y,n.c+.35);y=Math.max(y,n.b+.3);return n.c!=null?Math.min(y,n.te-.22):y}
// zonas onde os muros e o mobiliário antigos têm de abrir
export const abre=(x,z)=>{const[s,o]=S(x,z);return s>-10.4&&s<12.4&&o<-2&&o>-10||s>-11.6&&s<-.3&&o>26&&o<41.5};
export function murado(parede,ax,az,bx,bz,y0,y1){const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(l/.5)),q=t=>[ax+(bx-ax)*t,az+(bz-az)*t];let i0=null;for(let i=0;i<=n;i++){const f=i==n||abre(...q((i+.5)/n));if(!f&&i0==null)i0=i;if(f&&i0!=null){parede(...q(i0/n),...q(i/n),y0,y1);i0=null}}}
// ---------- construção
let abas=[];
export function erguer(scene,parede){const B=new Builder({color:3}),L=new Builder({color:3}),V=new Builder({color:3});const f=q=>typeof q=='function'?q:()=>q;
  const quad=(b,p,c,cen)=>{const a=p[0],e=[1,2].map(i=>[p[i][0]-a[0],p[i][1]-a[1],p[i][2]-a[2]]);let n=[e[0][1]*e[1][2]-e[0][2]*e[1][1],e[0][2]*e[1][0]-e[0][0]*e[1][2],e[0][0]*e[1][1]-e[0][1]*e[1][0]];const l=Math.hypot(...n);if(l<1e-9)return;n=n.map(q=>q/l);const m=[0,1,2].map(k=>(p[0][k]+p[1][k]+p[2][k]+p[3][k])/4-cen[k]);const r=n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0;if(r)n=n.map(q=>-q);const i=p.map(q=>b.v(...q,...n,...c));r?(b.t(i[0],i[2],i[1]),b.t(i[0],i[3],i[2])):(b.t(i[0],i[1],i[2]),b.t(i[0],i[2],i[3]))};
  // bloco entre s0..s1 e o0..o1; alturas podem variar com s
  const bl=(b,s0,s1,o0,o1,yb,yt,c)=>{const a=f(yb),d=f(yt),p=(s,o,y)=>{const q=P(s,o);return[q[0],y,q[1]]};const A=[p(s0,o0,a(s0,o0)),p(s1,o0,a(s1,o0)),p(s1,o1,a(s1,o1)),p(s0,o1,a(s0,o1))],D=[p(s0,o0,d(s0,o0)),p(s1,o0,d(s1,o0)),p(s1,o1,d(s1,o1)),p(s0,o1,d(s0,o1))],cen=[0,1,2].map(k=>[...A,...D].reduce((t,q)=>t+q[k],0)/8);quad(b,A,c,cen);quad(b,D,c,cen);for(let i=0;i<4;i++){const j=(i+1)%4;quad(b,[A[i],A[j],D[j],D[i]],c,cen)}};
  const par=(s0,o0,s1,o1,y0,y1)=>parede(...P(s0,o0),...P(s1,o1),y0,y1);
  const bet=[.50,.49,.47],cla=[.66,.64,.59],chao=[.27,.25,.22],esc=[.10,.11,.12],azul=[.03,.12,.34],ama=[.80,.55,.04],met=[.45,.47,.49],luz=[6,5.7,5.1],az=[.66,.72,.76];
  // plataformas em troços de 5 m, com a abertura das escadas
  for(const p of PL){const e=p.e,cor=[];const cortes=[e.a,e.s1];for(let s=p.s0;s<=p.s1+.01;s+=5)cortes.push(Math.min(s,p.s1));cortes.sort((a,b)=>a-b);
    for(let i=1;i<cortes.length;i++){const a=cortes[i-1],b=cortes[i];if(b-a<.05)continue;const m=(a+b)/2,[x,y]=bordo(p,m),dentro=m>S0&&m<S1,fundo=dentro?s=>alto(s)-.5:()=>Math.min(H(...P(m,x)),H(...P(m,y)),H(...P(m,(x+y)/2)),carril(m)-1)-.4;
      const faixas=m>e.a&&m<e.s1?[[x,e.o0],[e.o1,y]]:[[x,y]];for(const[q,r]of faixas)bl(B,a,b,q,r,fundo,alto,cla);
      for(const[q,sg]of[[x,1],[y,-1]]){const k=q+sg*.75;bl(B,a,b,Math.min(k,k+sg*.32),Math.max(k,k+sg*.32),alto,s=>alto(s)+.012,ama);bl(B,a,b,Math.min(q,q+sg*.3),Math.max(q,q+sg*.3),alto,s=>alto(s)+.008,[.55,.54,.52])}
      const yb=b>S0-.3&&a<S1+.3?TE+.4:carril(m)-6;par(a,x,b,x,yb,alto(m)-.25);par(a,y,b,y,yb,alto(m)-.25)}
    for(const s of[p.s0,p.s1]){const[x,y]=bordo(p,s);par(s,x,s,y,carril(s)-6,alto(s)-.25);bl(B,s-.05,s+.05,x+.1,y-.1,alto(s),alto(s)+1.1,met);par(s,x,s,y,alto(s)-.2,alto(s)+1.1)}
    // guarda da abertura
    const G=(s0,s1,o0,o1)=>{bl(V,s0,s1,o0,o1,s=>alto(s)+.08,s=>alto(s)+1,az);bl(B,s0-.02,s1+.02,o0-.02,o1+.02,s=>alto(s)+1,s=>alto(s)+1.06,met)};G(e.a-.06,e.s1,e.o0-.06,e.o0);G(e.a-.06,e.s1,e.o1,e.o1+.06);G(e.a-.06,e.a,e.o0,e.o1);
    par(e.a,e.o0,e.a,e.o1,alto(e.a)-.2,alto(e.a)+1.1);for(const o of[e.o0,e.o1])par(e.a,o,e.s1,o,alto(e.s1)-.4,alto(e.s1)+1.1);
    // pala, pilares, bancos e candeeiros
    const mo=s=>{const[x,y]=bordo(p,s);return(x+y)/2},lg=p.a?2.95:3.3;
    for(let s=Math.ceil(p.s0/6)*6+6;s<p.s1-8;s+=6){if(Math.abs(s+3)<41)continue;const o=mo(s+3);bl(B,s,s+6.02,o-lg,o+lg,q=>alto(q)+3.75,q=>alto(q)+3.95,cla);bl(L,s+1,s+5,o-.08,o+.08,q=>alto(q)+3.70,q=>alto(q)+3.74,luz);if(Math.round(s/6)%2==0){bl(B,s+2.85,s+3.15,o-.15,o+.15,alto,q=>alto(q)+3.75,esc);par(s+2.85,o,s+3.15,o,alto(s)-.2,alto(s)+3.7)}}
    for(let s=p.s0+14;s<p.s1-10;s+=16){if(s>e.s0-3&&s<e.s1+3)continue;const o=mo(s),h=alto(s);bl(B,s,s+2.2,o-.24,o+.24,h+.38,h+.46,[.30,.17,.07]);for(const k of[.25,1.85])bl(B,s+k,s+k+.1,o-.2,o+.2,h-.05,h+.38,esc);bl(B,s+2.7,s+3,o-.15,o+.15,h-.05,h+.85,[.10,.22,.16]);BAN.push([...P(s+1.1,o),h])}}
  // encontros: fecham o vão por baixo das vias junto à passagem rodoviária
  for(const k of[-109,104])for(let o=interp(vias[0],k)[1]-2.7;o<27;o+=2){const h=Math.min(H(...P(k,o)),H(...P(k,o+2))),y=carril(k)-.65;if(y-h>.5){bl(B,k-.15,k+.15,o,o+2.01,h-.8,y,bet);par(k,o,k,o+2,h-3,y)}}
  // laje por cima do átrio (com as duas aberturas) e leito elevado da via do lado do Cacém
  const tp=s=>carril(s)-.62;for(let a=S0-.3;a<S1+.3;a+=2){const b=Math.min(a+2,S1+.3);for(const[x,y]of[[O0,3.4],[3.4,E1.o0],[E1.o1,9],[9,17],[17,E2.o0],[E2.o1,23.6],[23.6,27.4]])bl(B,a,b,x,y,y<=9&&x>=3.4||x>=17&&y<=23.6?TE+.6:TE+.02,tp,bet);for(const e of[E1,E2])if(b<=e.a-.2)bl(B,a,b,e.o0,e.o1,s=>carril(s)+.38,s=>carril(s)+.42,bet)}
  for(let s=-232;s<128;s+=4){const q=interp(vias[0],s)[1],o=q;const m=s+2,x=P(m,o-2.6),y=carril(m);if(m>S0-1.5&&m<S1+1.5)continue;if(classe(...x)!=1&&y-.6-H(...x)>.5){par(s,o-2.7,s+4,o-2.7,H(...x)-3,y-.3);bl(B,s,s+4.02,o-2.75,o-2.45,H(...x)-.6,r=>carril(r)-.35,bet)}if(Math.abs(s)<100){bl(B,s,s+4.02,o-2.75,o-2.6,r=>carril(r)-.4,r=>carril(r)+.75,cla);par(s,o-2.7,s+4,o-2.7,y-1.2,y+.9)}}
  bl(B,S0-.3,S1+.3,O0-.05,O0+.1,s=>TE+.02,s=>carril(s)+.75,cla);par(S0,O0,S1,O0,26.6,carril(0)+.9);par(S0-4,O0,S0,O0,F-4,TE+1);par(S1,O0,S1+4,O0,F-4,TE+1);bl(B,S0-4,S0,O0-.05,O0+.1,F-1.5,s=>carril(s)+.75,cla);bl(B,S1,S1+4,O0-.05,O0+.1,F-1.5,s=>carril(s)+.75,cla);
  // paredes exteriores e interiores do átrio
  const W=(s0,s1,o0,o1,y1=TE+.1,c=cla)=>{bl(B,s0,s1,o0,o1,F-.6,y1,c)};
  W(S0-.3,S0,O0,O1);W(S1,S1+.3,O0,O1,26.3);for(const[a,b]of[[S0,S1]]){par(a,O0,a,O1,F-1,TE);par(b,O0,b,O1,F-1,TE)}
  for(const[a,b]of[[S0,EA.s0],[EA.s1,S1]]){W(a,b,O1,O1+.3);par(a,O1,b,O1,F-1,TE)}
  for(const[s,c]of[[S0-.32,1],[S1+.32,1]])for(let o=O0;o<9;o+=2)bl(B,s-.05,s+.05,o,o+2,Math.min(H(...P(s,o)),F)-.8,tp,bet);
  bl(B,S0,S1,O0-.1,O1,F-.5,F,chao);
  // teto: lajes com buracos sobre as escadas
  const tec=[[S0,S1,O0,E1.o0],[S0,E1.s0,E1.o0,E1.o1],[E1.s1,S1,E1.o0,E1.o1],[S0,S1,E1.o1,E2.o0],[EA.s1,E2.s0,E2.o0,E2.o1],[E2.s1,S1,E2.o0,E2.o1],[EA.s1,S1,E2.o1,O1],[S0,EA.s0,E2.o0,O1],[EA.s0,EA.s1,E2.o0,19.4]];for(const[a,b,x,y]of tec)bl(B,a,b,x,y,TE,TE+.12,[.78,.77,.75]);
  for(const e of[E1,E2])for(const o of[e.o0-.08,e.o1]){bl(B,e.s0,e.s1,o,o+.08,TE,s=>carril(s)+.38,cla)}for(const e of[E1,E2])bl(B,e.s0-.08,e.s0,e.o0,e.o1,TE,s=>carril(s)+.4,cla);
  bl(B,EA.s0,EA.s1,19.3,19.4,TE,27.2,cla);bl(B,EA.s0,EA.s1,19.4,27.4,27.2,27.28,[.78,.77,.75]);for(const s of[EA.s0-.08,EA.s1])bl(B,s,s+.08,19.4,O1,TE,27.25,cla);
  // escadas para as plataformas
  for(const e of[E1,E2]){const d=(e.s1-e.s0)/N1,y=alto(e.s1);for(let i=0;i<N1;i++){const h=F+(y-F)*(i+1)/N1;bl(B,e.s0+i*d,i==N1-1?e.s1:e.s0+(i+1)*d+.01,e.o0,e.o1,F-.1,h,[.46,.45,.43]);bl(B,e.s0+i*d,e.s0+i*d+.03,e.o0,e.o1,h,h+.004,ama)}
    const r=s=>F+(y-F)*(s-e.s0)/(e.s1-e.s0);for(const o of[e.o0-.08,e.o1]){bl(B,e.s0,e.s1,o,o+.08,F,s=>r(s)+.25,cla);bl(V,e.s0,e.s1,o+.02,o+.06,s=>r(s)+.25,s=>r(s)+.95,az);bl(B,e.s0,e.s1,o,o+.08,s=>r(s)+.95,s=>r(s)+1.01,met);for(let s=e.s0;s<e.s1;s+=1.3)par(s,o+.04,s+1.3,o+.04,F-1,r(s+.65)+1.05)}par(e.s1,e.o0,e.s1,e.o1,F-1,y-.3)}
  // escada de Agualva
  {const a=EA.pat[0]-EA.o0;for(let i=0;i<NA;i++){const t=q=>{const w=LA*q/NA;return EA.o0+(w<a-1e-6?w:w+EA.pat[1]-EA.pat[0])};const o=t(i),b=t(i+1),h=F+(YA-F)*(i+1)/NA;bl(B,EA.s0,EA.s1,o,o<EA.pat[0]&&b>EA.pat[1]?EA.pat[1]:b+.01,F-.1,h,[.46,.45,.43]);bl(B,EA.s0,EA.s1,o,o+.03,h,h+.004,ama)}
    const nP=F+(YA-F)*Math.ceil(a/LA*NA)/NA;bl(B,EA.s0,EA.s1,EA.pat[0],EA.pat[1],F,nP,[.46,.45,.43]);bl(B,EA.s0-.3,EA.s1+.3,EA.o1,41,YA-1.5,YA,chao);
    const al=o=>{let t=o-EA.o0;const b=EA.pat[1]-EA.o0;t=t<a?t:t<b?a:t-b+a;return F+(YA-F)*t/LA},tr=(b,s0,s1,L,y0,y1,c)=>{for(let i=1;i<L.length;i++)bl(b,s0,s1,L[i-1],L[i],y0,y1,c)},K0=[EA.o0,...EA.pat,O1],K1=[EA.o0,...EA.pat,EA.o1];
    for(const s of[EA.s0-.3,EA.s1]){const g=o=>Math.max(H(...P(s+.15,o)),F+4),cr=(_,o)=>Math.max(g(o),al(o))+1.05;tr(B,s,s+.3,K0,F-.1,(_,o)=>al(o)+.95,cla);bl(B,s,s+.3,O1,27.4,F-.1,27.3,cla);tr(B,s,s+.3,[27.4,29.4,31.4,33.4,35.4,37.4,EA.o1],F-.1,cr,cla);
      const q=s<-5?s+.36:s-.1;tr(B,q,q+.04,K1,(_,o)=>al(o)+.88,(_,o)=>al(o)+.93,met);
      for(let o=EA.o0;o<EA.o1;o+=1.2)par(s+.15,o,s+.15,Math.min(o+1.2,EA.o1),F-1,o<O1?agualva(o+.6)+1.05:Math.max(g(o+.6),agualva(o))+1.1);
    }
    bl(B,EA.s0-.3,EA.s1+.3,27.3,27.45,27.0,()=>carril(-7)+.5,cla);par(EA.s0,27.4,EA.s1,27.4,26.9,carril(-7)+1);
    // pórtico e letreiro
    for(const s of[EA.s0-.3,EA.s1])bl(B,s,s+.3,39.2,39.5,YA-1,YA+3.1,esc);bl(B,EA.s0-.3,EA.s1+.3,39.15,39.55,YA+2.5,YA+3.15,azul)}
  // entrada da Rua Elias Garcia
  bl(B,-10.2,12.2,APR,O0,F-2.2,F,chao);for(let i=0;i<DEG;i++)bl(B,-10.2,12.2,APR-(i+1)*.32,APR-i*.32+.01,F-3,F-(i+1)*.17,[.46,.45,.43]);
  for(const s of[-10.35,12.2]){bl(B,s,s+.15,APR-DEG*.32,O0,F-3,F+.95,cla);par(s+.07,APR-DEG*.32,s+.07,O0,F-4,F+1.1)}
  for(const[a,b]of[[S0,-10],[12,S1]]){bl(B,a,b,O0-.1,O0+.2,F-.6,TE+.1,cla);par(a,O0,b,O0,F-4,TE)}bl(B,-10,12,O0-.1,O0+.2,F+3.1,TE+.1,cla);
  for(let s=-10;s<12;s+=4.4){bl(B,s-.08,s+.08,O0-.05,O0+.15,F,F+3.1,esc);if(s>-10)par(s-.1,O0,s+.1,O0,F-1,F+3)}bl(B,11.9,12,O0-.05,O0+.15,F,F+3.1,esc);bl(B,-5,7,O0-.22,O0-.08,F+3.4,F+4.3,azul);
  // linha de canais: armários, vidro e portinholas
  const sg=-1.6,can=[8.4,9.9,11.4,12.9,14.4];for(const o of can){bl(B,sg-.75,sg+.75,o-.12,o+.12,F,F+1.02,met);bl(L,sg-.76,sg-.74,o-.05,o+.05,F+.78,F+.88,[.2,2.6,.5]);par(sg-.75,o,sg+.75,o,F-1,F+1.2)}
  for(const[a,b]of[[O0+.2,can[0]-.12],[can[4]+.12,O1]])for(let o=a;o<b-.05;o+=2.4){const e=Math.min(b,o+2.4);bl(V,sg-.03,sg+.03,o,e-.06,F+.1,F+2.2,az);bl(B,sg-.05,sg+.05,e-.08,e,F,F+2.25,met)}par(sg,O0,sg,can[0],F-1,F+2.3);par(sg,can[4],sg,O1,F-1,F+2.3);
  const mv=new T.MeshStandardMaterial({color:0x9fd0e0,roughness:.1,transparent:true,opacity:.45});abas=[];for(let i=0;i<4;i++)for(const k of[0,1]){const m=new T.Mesh(new T.BoxGeometry(.56,.75,.03).translate(.28,0,0),mv),o=k?can[i+1]-.13:can[i]+.13,q=P(sg,o);m.position.set(q[0],F+.68,q[1]);const a0=Math.atan2(-v[1]*(k?-1:1),v[0]*(k?-1:1));m.rotation.y=a0;abas.push({m,a0,k:k?1:-1,c:P(sg,(can[i]+can[i+1])/2),t:0});scene.add(m)}
  // colunas, luzes, máquinas, bilheteira, bancos
  for(const s of[4.5,15])for(const o of[1.6,12.4]){bl(B,s-.28,s+.28,o-.28,o+.28,F,TE,[.60,.59,.57]);for(const[a,b,c,d]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])par(s+a*.28,o+b*.28,s+c*.28,o+d*.28,F-1,TE)}
  for(let o=-1.5;o<25.5;o+=2.8)for(const s of[-9.5,-5.5,-.4,15])if(!(o>18.5&&s<-3))bl(L,s-.09,s+.09,o,o+2,TE-.05,TE-.01,luz);for(const o of[9.3,16.4])bl(L,1,13.5,o-.09,o+.09,TE-.05,TE-.01,luz);for(const e of[E1,E2])bl(L,e.s0+1,e.a-.5,(e.o0+e.o1)/2-.05,(e.o0+e.o1)/2+.05,s=>carril(s)+.34,s=>carril(s)+.37,luz);bl(L,-7.1,-6.9,20.4,27,27.14,27.19,luz);
  for(const o of[1.2,2.5,3.8]){bl(B,S0,S0+.62,o,o+.95,F,F+1.85,azul);bl(L,S0+.62,S0+.63,o+.18,o+.77,F+1.1,F+1.55,[.35,.9,1.5]);bl(B,S0+.62,S0+.66,o+.2,o+.75,F+.45,F+.62,esc)}par(S0+.62,1.2,S0+.62,4.75,F-1,F+2);
  bl(B,S0,S0+.3,7,14.5,F,F+1.05,azul);bl(V,S0+.24,S0+.28,7,14.5,F+1.05,F+2.5,az);bl(B,S0,S0+.35,6.9,14.6,F+2.5,F+3.1,azul);bl(L,S0+.02,S0+.06,7.2,14.3,F+1.1,F+2.45,[.9,.8,.6]);
  for(const o of[14,16.2]){bl(B,S1-.75,S1-.25,o-.9,o+.9,F+.38,F+.46,[.30,.17,.07]);for(const k of[-.7,.6])bl(B,S1-.7,S1-.3,o+k,o+k+.1,F,F+.38,esc);BAN.push([...P(S1-.5,o),F])}
  for(const[s,o]of[[-11.6,16],[2,14.5],[15.4,10]])bl(B,s-.18,s+.18,o-.18,o+.18,F,F+.85,[.10,.22,.16]);
  const faixa=(s0,s1,o,c)=>bl(B,s0,s1,o,o+.02,F+1.5,F+1.9,c);faixa(EA.s1,S1,O1-.03,azul);bl(B,S1-.03,S1,O0+.3,O1,F+1.5,F+1.9,azul); // friso azul
  // materiais: juntas de 60 cm desenhadas no shader e luz própria do átrio
  const mk=(o,lum)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,...o});m.onBeforeCompile=s=>{s.uniforms.uN=U.noite;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vNW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vNW=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vW;varying vec3 vNW;uniform float uN;float jt(float a){float f=fwidth(a),k=abs(fract(a)-.5)*2.;return 1.-.16*smoothstep(1.-.02-f*2.,1.-.01,k)*(1.-smoothstep(.15,.5,f));}`).replace('#include <emissivemap_fragment>',lum?'totalEmissiveRadiance+=vColor.rgb*mix(1.,.55,uN);':`{vec2 q=vec2(dot(vW.xz-vec2(${C}),vec2(${u})),dot(vW.xz-vec2(${C}),vec2(${v})));vec3 a=abs(vNW);float j=a.y>.7?jt(q.x/.6)*jt(q.y/.6):jt(vW.y/.6)*jt((abs(dot(vNW.xz,vec2(${u})))>.5?q.y:q.x)/1.2);
      float d=step(${S0}.05,q.x)*step(q.x,${S1}.05)*step(${O0}05,q.y)*step(q.y,27.5)*(1.-smoothstep(${TE}.,${TE+2.5},vW.y));diffuseColor.rgb*=mix(1.-(1.-j)*.45,j,d);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.08,1.,.86)*d*mix(.42,.17,uN)*(.72+.28*vNW.y*-1.+.28*step(.5,vNW.y)*1.3);}`)};m.customProgramCacheKey=()=>'gare'+lum+(o.opacity||'');return m};
  const ad=(b,m,som)=>{const o=new T.Mesh(b.geo(),m);o.castShadow=som;o.receiveShadow=true;scene.add(o)};ad(B,mk({},0),true);ad(L,mk({},1),false);ad(V,mk({transparent:true,opacity:.28,roughness:.08,side:T.DoubleSide,depthWrite:false},0),false);
  // letreiros
  const placa=(t,s,o,y,w,h,yaw,fundo='#0b2f6b')=>{const c=document.createElement('canvas');c.width=Math.round(w/h*96);c.height=96;const g=c.getContext('2d');g.fillStyle=fundo;g.fillRect(0,0,c.width,96);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let k=60;do g.font=`700 ${k}px Inter,Arial,sans-serif`;while(g.measureText(t).width>c.width*.92&&--k>12);g.fillText(t,c.width/2,51);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:x,emissive:0xffffff,emissiveMap:x,emissiveIntensity:.35,roughness:.5})),q=P(s,o);m.position.set(q[0],y,q[1]);m.rotation.y=yaw;scene.add(m)};
  const yo=Math.atan2(v[0],v[1]),ys=Math.atan2(u[0],u[1]),dup=(t,s,o,y,w,h,a)=>{const d=[Math.sin(a),Math.cos(a)],q=P(s,o),r=S(q[0]+d[0]*.03,q[1]+d[1]*.03),n=S(q[0]-d[0]*.03,q[1]-d[1]*.03);placa(t,r[0],r[1],y,w,h,a);placa(t,n[0],n[1],y,w,h,a+Math.PI)};
  placa('AGUALVA-CACÉM',1,O0-.24,F+3.85,11.6,.8,yo+Math.PI);placa('AGUALVA-CACÉM',-7,39.58,YA+2.82,6.4,.56,yo);placa('Cacém · Rua Elias Garcia',-7,39.12,YA+2.82,6.2,.5,yo+Math.PI);
  placa('BILHETES',S0+.38,10.75,F+2.8,3.2,.45,ys);dup('Plataforma A',1,5.7,TE-.45,2.5,.45,ys);dup('Plataforma B',1,20.05,TE-.45,2.5,.45,ys);dup('Agualva',-7,18.9,TE-.45,2.4,.45,yo);dup('Cacém · Rua Elias Garcia',-7,2.5,TE-.45,4.6,.45,yo);
  for(const p of PL)for(const s of[-60,-28,28,60]){const[x,y]=bordo(p,s),o=(x+y)/2,h=alto(s);bl2(s,o,h);dup('AGUALVA-CACÉM',s,o,h+2.55,3.4,.45,yo)}
  function bl2(){}
}
export const BAN=[];
// portinholas: abrem quando alguém se aproxima
export function passo(Q,dt){for(const a of abas){const d=Math.hypot(Q.x-a.c[0],Q.z-a.c[1]),k=d<1.5&&Math.abs(Q.y-F)<1.5?1:0;a.t+=clamp(k-a.t,-dt*3,dt*5);a.m.rotation.y=a.a0+a.k*a.t*1.5}}
// quem espera: [x,z,y] em pontos livres das plataformas e do átrio
export function lugarGente(){const k=Math.random();for(let i=0;i<20;i++){if(k<.75){const p=PL[Math.random()*2|0],s=-52+Math.random()*100,[x,y]=bordo(p,s),sd=Math.random()<.5,o=sd?x+1.3+Math.random()*.7:y-1.3-Math.random()*.7;if(s>p.e.a-1.5&&s<p.e.s1+1.5)continue;return[...P(s,o),alto(s),sd?Math.atan2(-v[0],-v[1]):Math.atan2(v[0],v[1])]}const s=-11+Math.random()*8,o=Math.random()*17;return[...P(s,o),F,Math.random()*6.28]}return null}
