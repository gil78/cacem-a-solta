import * as T from 'three';import{Sky}from'../lib/jsm/objects/Sky.js';import{U,clamp,stat,lerp}from'./util.js';import{carregarChao}from'./chao.js';import{materiais,construir,longe}from'./predios.js';import{plantar,mobiliario}from'./verde.js';import*as Lg from'./lugares.js';import*as Pq from'./parques.js';import*as Es from'./escadas.js';import{carregar as carros}from'./carros.js';
export const J=n=>fetch('data/'+n+'.json').then(r=>{if(!r.ok)throw Error('Falhou '+n);return r.json()});
export async function criarMundo(ren,scene,prog){
  const pausa=()=>new Promise(r=>setTimeout(r,0));
  prog(.05,'A descarregar o mapa de Agualva-Cacém');const[Te,Gr,Ed,Ob,Lo,Ca,Pa]=await Promise.all(['terreno','grafo','edificios','objetos','longe','carros','parques'].map(J));
  prog(.3,'A levantar o relevo e a calçada');await pausa();Lg.preparar(Ob,Gr);Pq.preparar(Ob,Pa);await carregarChao(scene,Te,Gr,Ob);Lg.chao(scene,Ob,Gr);
  prog(.5,'A rebocar as fachadas');await pausa();await materiais();const C=construir(scene,Ed,Ob,Gr);await pausa();longe(scene,Lo);
  prog(.72,'A plantar plátanos e pinheiros');await pausa();Lg.erguer(scene,Ob,Gr);Pq.erguer(scene);Es.erguer(scene,Ob);const V=plantar(scene,ren,Ob.trees),M=mobiliario(scene,Ob);
  prog(.85,'A estacionar os carros');await pausa();const K=await carros(scene,Ca);
  await new Promise(r=>{const f=()=>stat.n>=stat.t&&r();stat.cb=f;f();setTimeout(r,20000)});V.impostores();
  // luz
  const sky=new Sky;sky.scale.setScalar(20000);const su=sky.material.uniforms;su.turbidity.value=2.6;su.rayleigh.value=1.15;su.mieCoefficient.value=.004;su.mieDirectionalG.value=.8;sky.frustumCulled=false;scene.add(sky);
  const sol=new T.DirectionalLight(0xffffff,3);sol.castShadow=true;sol.shadow.mapSize.set(4096,4096);sol.shadow.bias=-.00025;sol.shadow.normalBias=.06;scene.add(sol,sol.target);const hemi=new T.HemisphereLight(0xbcd2ea,0x6a6458,.35);scene.add(hemi);
  const env=new T.Scene,sk2=new Sky;sk2.scale.setScalar(9000);env.add(sk2);const gnd=new T.Mesh(new T.CircleGeometry(4000,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x4c4a44}));gnd.position.y=-8;env.add(gnd);const pm=new T.PMREMGenerator(ren);let rt=null,ult=-99;
  scene.fog=new T.FogExp2(0xbfd0df,.00030);const sd=new T.Vector3,cc=new T.Color,c1=new T.Color,c2=new T.Color;
  const estrelas=(()=>{const p=[];for(let i=0;i<1400;i++){const a=Math.random()*6.283,y=Math.random()*.95+.05,r=Math.sqrt(1-y*y);p.push(Math.cos(a)*r*9000,y*9000,Math.sin(a)*r*9000)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false});const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);return o})();
  const amb={sol,hemi,sky,noite:0,sombra:85,hora(h,foco,forcar){ // h 0..24
      const a=(h-6.4)/12.6*Math.PI,el=Math.sin(a)*1.05;sd.set(Math.cos(a)*.92,Math.max(-.4,el)*.92,.52).normalize(); // nasce a leste, passa a sul
      const e=sd.y,dia=clamp((e+.06)/.22,0,1),n=1-clamp((e+.10)/.24,0,1);amb.noite=n;U.noite.value=n;amb.dir=sd;
      su.sunPosition.value.copy(sd);su.cloudCoverage.value=amb.chuva?.75:.42;su.cloudDensity.value=.5;su.time.value=h*600;
      const q=clamp(e*2.6,0,1);c1.set(0xff9a55);c2.set(0xffeccf);cc.lerpColors(c1,c2,q);
      if(n<.9){sol.color.copy(cc);sol.intensity=lerp(.0,4.6,dia)*(amb.chuva?.35:1);sol.position.copy(sd)}else{sol.color.set(0x8fa6d8);sol.intensity=.6;sd.set(-.4,.75,.5).normalize();sol.position.copy(sd)}
      if(foco){const S=amb.sombra,c=sol.shadow.camera;if(c.right!==S){c.left=c.bottom=-S;c.right=c.top=S;c.near=1;c.far=700;c.updateProjectionMatrix()}const tx=2*S/sol.shadow.mapSize.x;
        const d=sol.position.clone().normalize();const r=new T.Vector3(0,1,0).cross(d).normalize(),u=d.clone().cross(r);const x=Math.round(foco.dot(r)/tx)*tx,y=Math.round(foco.dot(u)/tx)*tx,z=foco.dot(d);const p=r.multiplyScalar(x).add(u.multiplyScalar(y)).addScaledVector(d,z);sol.target.position.copy(p);sol.position.copy(p).addScaledVector(d,320)}
      hemi.intensity=lerp(1.5,.30,dia);hemi.color.set(n>.5?0x4a5f92:0xe6e2da);hemi.groundColor.set(n>.5?0x4a3a28:0x6a6458);
      c1.set(0x10182a);c2.set(amb.chuva?0x9aa5ae:e<.22?0xd9b79a:0xb9cee0);scene.fog.color.lerpColors(c1,c2,dia*(e<.05?.6:1));scene.fog.density=amb.chuva?.0011:.00028;
      sky.visible=n<.97;scene.background=n>=.97?scene.fog.color:null;estrelas.material.opacity=clamp((n-.6)*2.2,0,.9)*(amb.chuva?.1:1);if(foco)estrelas.position.set(foco.x,0,foco.z),sky.position.set(foco.x,0,foco.z);
      ren.toneMappingExposure=lerp(1.6,.52,dia);M.noite(n);
      if(forcar||Math.abs(h-ult)>.34){ult=h;for(const k of['turbidity','rayleigh','mieCoefficient','mieDirectionalG','cloudCoverage','cloudDensity'])sk2.material.uniforms[k].value=su[k].value;sk2.material.uniforms.sunPosition.value.copy(n>.9?new T.Vector3(0,-.3,1):su.sunPosition.value);sk2.material.uniforms.showSunDisc&&(sk2.material.uniforms.showSunDisc.value=false);gnd.material.color.setRGB(.30*dia+.015,.285*dia+.014,.26*dia+.016);const o=rt;rt=pm.fromScene(env,0,1,12000);scene.environment=rt.texture;o&&o.dispose();scene.environmentIntensity=lerp(1.0,.40,dia)}
  }};
  return{Gr,Ed,Ob,amb,V,K,C,M}}
