# Gera a imagem de capa a partir do próprio jogo (precisa do servidor em 8123): python capa.py saida.png largura altura
import json,sys,time
from playwright.sync_api import sync_playwright
out,W,H=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
JS=r"""async()=>{const T=await import('three'),ch=await import('./js/chao.js'),j=jogo,V=j.Vi,R=j.R,P=j.P;window.parado=1;document.querySelector('#comecar').click();document.querySelector('#bmiss')&&document.querySelector('#bmiss').click();document.querySelectorAll('body > *').forEach(e=>{if(e.id!='jogo')e.style.visibility='hidden'});
const m=R.perto(366,-264,e=>e.ok&&e.c!='service',60),q=R.em(m.e,1,m.s,0),yw=q[3]+Math.PI*INV,s=Math.sin(yw),k=Math.cos(yw),ox=q[0]-k*LADO,oz=q[2]+s*LADO,w=(r,f)=>[ox-k*r+s*f,oz+s*r+k*f],alt=(x,z)=>ch.alturaEm(x,z,ch.H(x,z)+1); // r à direita, f para a frente
j.hora=HORA;j.W.chuva=CH;const c0=w(0,-3);j.poe(...c0);j.cy=yw;for(let i=0;i<4;i++)j.passo(.03);V.gente.length=0;V.carros.length=0;j.w.amb.hora(HORA,new T.Vector3(ox,q[1],oz),true);
const pr=[.022,.022,.026],esc=[.05,.05,.06],G=[
 {r:.1,f:3.9,a:.06,o:{g:'h',pele:5,idade:'novo',barba:0,cam:pr,ac:pr,pad:0,cal:esc,careca:1,acs:['escuros'],esc:1.08,gord:.5},m:5,cor:1},
 {r:.80,f:4.45,a:-.22,o:{g:'m',pele:2,idade:'novo',cam:[.26,.012,.02],ac:pr,pad:0,cal:pr,careca:3,acs:['longo','argolas'],esc:1.0,gord:0},m:5},
 {r:-.66,f:4.45,a:.28,o:{g:'h',pele:1,idade:'novo',barba:1,cam:[.20,.19,.18],ac:pr,pad:0,cal:esc,careca:2,acs:['bone'],esc:1.03,gord:0},m:5},
 {r:1.48,f:5.1,a:-.42,o:{g:'h',pele:6,idade:'novo',barba:0,cam:[.03,.045,.10],ac:[.7,.7,.66],pad:0,cal:pr,careca:3,acs:['rastas'],esc:1.05,gord:.1},m:5},
 {r:-1.38,f:5.1,a:.42,o:{g:'h',pele:3,idade:'velho',barba:0,cam:[.10,.10,.11],ac:pr,pad:0,cal:pr,careca:2,acs:['gorro','escuros'],esc:1.0,gord:1.3},m:0}];
for(const g of G){const p=V.pessoa({...g.o}),a=w(g.r,g.f);Object.assign(p,{x:a[0],z:a[1],y:alt(...a),yaw:yw+Math.PI+g.a,fixo:1,maos:g.m,fase:g.r*3,amp:0,acs:g.o.acs});V.mat(p);V.gente.push(p);if(g.cor){const M=new T.MeshStandardMaterial({color:0xffc23a,metalness:1,roughness:.22,emissive:0x5a3600});for(const[R,y,z,i]of[[.112,1.435,.03,2.18],[.14,1.44,.03,2.30]]){const c=new T.Mesh(new T.TorusGeometry(R,.0065,8,60,Math.PI),M);c.rotation.set(i,0,0);c.userData.ouro=1;const G_=new T.Group;c.position.set(0,y,z-.02);G_.add(c);G_.applyMatrix4(p.M);j.scene.add(G_)}}}
const car=(t,r,f,a,c,l)=>{const p=w(r,f),x=V.novoCarro(t,p[0],p[1],yw+a,c,{});x.y=alt(...p);x.luz=l;x.cv=0;x.ia=0;x.mat&&x.mat();return x};
car('berlina',-2.0,10.6,Math.PI+.5,[.012,.012,.014],1);car('coupe',3.1,10.2,Math.PI-.55,[.22,.01,.015],1);car('suv',.5,15.5,Math.PI,[.015,.016,.02],1);car('mota',-2.5,6.3,Math.PI+.7,[.02,.02,.022],1);
j.W.farois=2;j.desenha(.001);const c=j.cam,A=w(CX,CF),B=w(TX,9);const gy=alt(...w(0,5));c.position.set(A[0],gy+CY,A[1]);c.lookAt(B[0],gy+TY,B[1]);c.fov=FOV;c.updateProjectionMatrix();c.updateMatrixWorld();
const luz=(r,f,h,cor,i,d)=>{const a=w(r,f),l=new T.PointLight(cor,i,d,1.8);l.position.set(a[0],gy+h,a[1]);j.scene.add(l)};
luz(-3.2,8.3,2.6,0x2a55ff,AZ,16);luz(3.9,8.2,2.6,0xff1a22,VM,16);luz(0,9.2,3.2,0xffb066,34,18);luz(-1.6,1.2,3.4,0xffc89a,FR,14);luz(-4.5,20,3,0x2a55ff,50,30);luz(5,20,3,0xff1a22,50,30);
j.w.M&&0;j.ren.toneMappingExposure=EXP;j.ren.render(j.scene,c);window.fig=m=>{const S=j.scene,pes=o=>o.geometry&&o.geometry.attributes.iA,L=[];S.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isSprite)return;if(m==1?pes(o)||o.userData.ouro:!(pes(o)||o.userData.ouro)){L.push([o,o.visible]);o.visible=false}});const b=S.background,f=S.fog;if(m==2){S.background=new T.Color(0x00ff00);S.fog=null}j.ren.render(S,c);S.background=b;S.fog=f;for(const[o,v]of L)o.visible=v};const F=[];for(const x of V.carros)for(const u of x.p.moto?[0]:[-.62,.62]){const v=new T.Vector3(u*(x.p.moto?1:1),x.p.moto?.85:.66,x.d.xf-.1).applyMatrix4(x.M).project(c);F.push([v.x/2+.5,.5-v.y/2,c.position.distanceTo(new T.Vector3(x.x,x.y,x.z))])}return F}"""
D=dict(INV=1,LADO=.5,HORA=21.3,CH='true',CX=.05,CF=.35,CY=1.18,TX=-1.75,TY=1.85,FOV=36,AZ=26,VM=36,FR=9,EXP=1.05)
for a in sys.argv[4:]:k,v=a.split('=');D[k]=v
import re
for k,v in D.items():JS=re.sub(r'(?<![\w.])'+k+r'(?!\w)',str(v),JS)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=W,height=H));pg.on('pageerror',lambda e:print('E:',str(e)[:600]));pg.goto('http://localhost:8123/index.html?teste&q=alta');pg.wait_for_function('window.pronto',timeout=90000);F=pg.evaluate(JS);json.dump(F,open(out.replace('.png','.json'),'w'));print(F);pg.screenshot(path=out,timeout=90000)
    for m in(1,2):pg.evaluate('fig(%d)'%m);pg.screenshot(path=out.replace('.png','_%d.png'%m),timeout=90000)
    b.close()
