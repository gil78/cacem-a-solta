import pickle,json,math,base64,gzip,collections as C,numpy as np,shapely
from shapely.geometry import *
from shapely.ops import unary_union,substring
from scipy.spatial import cKDTree
from PIL import Image,ImageDraw,ImageFilter
from ctx import *
D=pickle.load(open('data/w.pkl','rb')); E=D['E'];bg=D['bg'];blds=D['blds'];inf=D['inf'];lu=D['lu'];ld=D['ld']
L=lambda n:[json.loads(l) for l in open(f'data/{n}.json')]
nm=lambda x:(x.get('names') or {}).get('primary')
rng=np.random.default_rng(11)
CS=5.0;X0,Z0=-1260.,-1055.;NX,NZ=504,404;X1,Z1=X0+NX*CS,Z0+NZ*CS;W=box(X0,Z0,X1,Z1)
r1=lambda v:round(float(v),1); r2=lambda v:round(float(v),2)
Aa=np.array(D['A'],dtype=object);At=shapely.STRtree(Aa); Sa=np.array(D['S'],dtype=object);St=shapely.STRtree(Sa)
def inA(p,d=0): return len(At.query(Point(p),predicate='dwithin',distance=d))>0
# ---- grafo
nid={};nodes=[]
def node(c,p):
    if c not in nid: nid[c]=len(nodes);nodes.append([r1(p[0]),r1(p[1])])
    return nid[c]
names=[];ni={}
def name(n):
    if not n: return -1
    if n not in ni: ni[n]=len(names);names.append(n)
    return ni[n]
edges=[]
for e in E:
    p=e['p'];y=e['yy']; k=len(p)
    keep=[0]
    for i in range(1,k-1):
        a=p[keep[-1]];b=p[i];c=p[i+1]
        if abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/max(.1,math.hypot(*(c-a)))>.05 or math.hypot(*(b-a))>7 or e['ob'][i]!=e['ob'][i-1]: keep.append(i)
    keep.append(k-1)
    edges.append(dict(a=node(e['a'],p[0]),b=node(e['b'],p[-1]),p=[[r2(p[i][0]),r2(y[i]),r2(p[i][1])] for i in keep],hw=r2(e['hw']),l=r2(e['lane']),pk=e['pk'],sw=r1(e['sw']),c=e['c'],o=int(e['ow']),n=name(e['n']),
      r=int('roundabout' in e['sub']),br=[i for i,k_ in enumerate(keep) if e['ob'][k_]]))
# ---- edificios
lm={'Mercado Amarelo / Loja do Cidadão':'mercado','Igreja de Santa Maria':'smaria','Capela de Nossa Senhora da Consolação':'capela','Lounge Vip Café':'quiosque','Igreja do Sagrado Coração de Maria':'igreja',"Category:Associação Humanitária de Bombeiros Voluntários de Agualva-Cacém":'bombeiros','Terminal Rodoviário de Agualva-Cacém':'terminal','Mercado de Agualva':'mercado2','Igreja Evangélica Baptista do Cacém':'baptista','Edificio Cacém':'edcacem','Shopping Cacém':'shopping','Lavadouro Municipal':'lavadouro'}
idx=[i for i,g in enumerate(bg) if g.area>4]
cen=np.array([[g.centroid.x,g.centroid.y] for g in bg])
fl=np.array([float(b[0].get('num_floors') or 0) for b in blds]); ap=np.array([b[0].get('class')=='apartments' for b in blds])
k=cKDTree(cen[ap&(fl>0)]); kf=fl[ap&(fl>0)]
t=shapely.STRtree(bg); tun=D['tun']
grp=np.arange(len(bg))
def find(a):
    while grp[a]!=a: grp[a]=grp[grp[a]];a=grp[a]
    return a
q=t.query(bg,predicate='dwithin',distance=.4)
for a,b in q.T:
    if a<b and min(bg[a].area,bg[b].area)>90 and .5<bg[a].area/bg[b].area<2: grp[find(a)]=find(b)
gf={}
schools=unary_union([g for s,c,g,_ in lu if s=='education' and 'Pol' in g.geom_type]); indz=unary_union([g for s,c,g,_ in lu if c in('industrial','commercial','retail') and 'Pol' in g.geom_type])
nbr=np.bincount(q[0],minlength=len(bg))-1
B_=[];est=0;cnt=C.Counter();far=[]
rp=D['Rl']; rl=unary_union([x[0] for x in rp])
for i in idx:
    x=blds[i][0];g=bg[i]
    if g.geom_type!='Polygon': g=max(g.geoms,key=lambda q:q.area)
    c=x.get('class');a=g.area;n=nm(x)
    p=g.representative_point(); inside=W.contains(p)
    mr=g.minimum_rotated_rectangle; co=np.array(mr.exterior.coords) if mr.geom_type=='Polygon' else np.zeros((5,2)); s1,s2=np.hypot(*(co[1]-co[0])),np.hypot(*(co[2]-co[1])); mn,mx=min(s1,s2),max(s1,s2)
    f=fl[i]; ty=None
    if c in('church','chapel'): ty='igreja'
    elif c in('school','university') or (a>120 and schools.contains(p)): ty='escola'
    elif c in('industrial','warehouse','retail','commercial','supermarket') or (a>250 and indz.contains(p)) or a>1500: ty='ind'
    elif c in('roof','carport','shelter'): ty='cob'
    elif c in('shed','garage','garages','service') or a<32: ty='anexo'
    elif c in('house','detached'): ty='casa'
    elif ap[i] or f>=4: ty='pred'
    else:
        if a<150 : ty='casa'
        elif mx/mn>5 : ty='ind' if a>500 else 'casa'
        elif a<560: ty='pred'
        else: ty='pred' if a<900 and mn<19 else 'ind'
    if f==0:
        h=x.get('height')
        if h: f=max(1,round(h/3))
        elif ty=='pred':
            est+=inside; r=find(i)
            if r not in gf:
                d,j=k.query(cen[i],k=5,distance_upper_bound=170); j=j[np.isfinite(d)]
                m=np.median(kf[j]) if len(j) else 4
                if not ap[i]: m=min(m,5)-(1 if a<230 else 0)
                gf[r]=int(np.clip(round(m+rng.normal(0,.7)),2,11))
            f=gf[r]
        else:
            est+=inside; f=dict(casa=1+int(rng.random()<.62),ind=2,escola=2,igreja=3,cob=1,anexo=1)[ty]
    cnt[ty]+=inside
    key=lm.get(n,'')
    g=g.simplify(.15 if inside else .8)
    if g.geom_type!='Polygon' or g.is_empty: continue
    g=shapely.geometry.polygon.orient(g,1)
    pts=[[r2(u),r2(v)] for u,v in list(g.exterior.coords)[:-1]]
    if not inside:
        if a>70: far.append([int(f*3+(1 if ty!='ind' else 2)),[[round(u),round(v)] for u,v in pts][:12]])
        continue
    rec=dict(p=pts,f=int(f),t=ty,s=int(find(i))%9973)
    if g.interiors: rec['h']=[[[r2(u),r2(v)] for u,v in list(r.coords)[:-1]] for r in g.interiors if Polygon(r).area>8]
    if n: rec['n']=n.replace('Category:','')
    if key: rec['k']=key
    if nbr[i]>0: rec['j']=1
    if ty!='cob' and g.intersects(tun):
        low=g.difference(tun.buffer(.4))
        lo=[[[r2(u),r2(v)] for u,v in list(shapely.geometry.polygon.orient(q_,1).exterior.coords)[:-1]] for q_ in getattr(low,'geoms',[low]) if q_.geom_type=='Polygon' and q_.area>3]
        rec['lo']=lo
    if rl.distance(g)<4 and not key: 
        if a<60 or ty in('cob',): continue
    B_.append(rec)
print('edificios',len(B_),'longe',len(far),'estimados',est,cnt)
# ---- lojas
SH=dict(cafe='Café',coffee_shop='Café',bakery='Pastelaria',restaurant='Restaurante',portuguese_restaurant='Restaurante',pharmacy='Farmácia',bank_credit_union='Banco',banks='Banco',hair_salon='Cabeleireiro',beauty_salon='Estética',barber='Barbearia',supermarket='Supermercado',grocery_store='Mercearia',butcher_shop='Talho',flowers_and_gifts_shop='Florista',florist='Florista',dentist='Dentista',optometrist='Óptica',eyewear_and_optician='Óptica',bar='Bar',pizza_restaurant='Pizzaria',clothing_store='Roupa',shoe_store='Sapataria',real_estate_agent='Imobiliária',real_estate='Imobiliária',driving_school='Escola de Condução',gym='Ginásio',pet_store='Animais',veterinarian='Veterinário',mobile_phone_store='Telemóveis',jewelry_store='Ourivesaria',automotive_repair='Oficina',hardware_store='Drogaria',laundromat='Lavandaria',stationery_store='Papelaria',bookstore='Livraria',insurance_agency='Seguros',fast_food_restaurant='Comes e Bebes',burger_restaurant='Hambúrgueres',furniture_store='Móveis',accountant='Contabilidade',lawyer='Advogados',tobacco_shop='Tabacaria',sushi_restaurant='Sushi',chinese_restaurant='Restaurante',ice_cream_shop='Gelataria')
shops=[];pc=C.Counter()
for x in L('place'):
    q=M=shapely.from_wkt(x['geometry']); p=P(q.x,q.y)
    if not(X0<p[0]<X1 and Z0<p[1]<Z1): continue
    cat=((x.get('categories') or x.get('taxonomy') or {}).get('primary')) or x.get('basic_category') or ''; pc[cat]+=1
    if cat in SH: shops.append([r1(p[0]),r1(p[1]),SH[cat]])
print('lojas',len(shops),pc.most_common(12))
# ---- pontos
pt=lambda c:[[r1(g.centroid.x),r1(g.centroid.y)] for s,k_,g,_ in inf if k_==c and W.contains(g.centroid)]
cross=pt('crossing'); O=dict(cross=cross,bus=[p for p in pt('bus_stop')],bench=pt('bench'),recy=pt('recycling'),sig=pt('traffic_signals'),hyd=pt('fire_hydrant'),lamp=pt('street_lamp'),tower=pt('power_tower'))
O['walls']=[[[r1(a),r1(b)] for a,b in g.simplify(.3).coords] for s,c,g,_ in inf if c in('wall','retaining_wall') and g.geom_type=='LineString' and g.intersects(W)]
O['fences']=[[[r1(a),r1(b)] for a,b in g.simplify(.3).coords] for s,c,g,_ in inf if c=='fence' and g.geom_type=='LineString' and g.intersects(W)]
O['steps']=[[[r2(a),r2(b)] for a,b in g.simplify(.2).coords] for g in D['steps'] if g.within(W)]
O['rail']=[dict(p=[[r2(a),r2(h),r2(b)] for (a,b),h in zip(p,y)],n=n) for q,p,y,n in D['Rl']]
O['plat']=[[[r1(a),r1(b)] for a,b in g.exterior.coords[:-1]] for s,c,g,_ in inf if c=='platform' and g.geom_type=='Polygon' and g.intersects(W)]
rv=D['riv']; from shapely.ops import linemerge
rv=linemerge(rv) if rv.geom_type!='LineString' else rv
O['riv']=[[[r1(a),r1(b)] for a,b in [g.interpolate(d).coords[0] for d in np.arange(0,g.length,4)]] for g in getattr(rv,'geoms',[rv]) if g.length>20]
O['ponds']=[[[r1(a),r1(b)] for a,b in g.simplify(.4).exterior.coords[:-1]] for g in [shapely.transform(shapely.from_wkt(x['geometry']),lambda a:np.c_[(a[:,0]-LON0)*KX,-(a[:,1]-LAT0)*KY]) for x in L('water') if x['class'] in('water','pond','swimming_pool')] if g.geom_type=='Polygon' and W.contains(g)]
# ---- árvores
Fz=np.array(D['F'],dtype=object);Ft=shapely.STRtree(Fz); rivb=D['riv'].buffer(3.5)
def free(p,d=1.0):
    q=Point(p); return W.contains(q) and not len(t.query(q,predicate='dwithin',distance=1.8)) and not len(At.query(q,predicate='dwithin',distance=d)) and q.distance(rl)>7 and not rivb.contains(q)
trees=[]  # x,z,tipo,escala : 0 plátano 1 pinheiro manso 2 eucalipto 3 oliveira/arbusto 4 choupo 5 cipreste 6 palmeira 7 mato
for s,c,g,_ in ld:
    if s=='tree' and g.geom_type=='Point' and W.contains(g): trees.append([g.x,g.y,0,1])
    if c=='tree_row' and g.geom_type=='LineString':
        for d in np.arange(0,g.length,8): p=g.interpolate(d); trees.append([p.x,p.y,4,1])
def scatter(g,dens,types,lim=1.0):
    g=g.intersection(W)
    if g.is_empty: return
    a,b,c_,d=g.bounds; n=int((c_-a)*(d-b)*dens); shapely.prepare(g)
    for x_,z_ in np.c_[rng.uniform(a,c_,n),rng.uniform(b,d,n)]:
        if g.contains(Point(x_,z_)) and free((x_,z_),lim): trees.append([x_,z_,int(rng.choice(types)),rng.uniform(.75,1.25)])
for s,c,g,_ in ld:
    if 'Pol' not in g.geom_type or not g.intersects(W): continue
    g=g.buffer(0)
    if s=='forest': scatter(g,.016,[1,1,2,2,0,3])
    if s=='shrub': scatter(g,.012,[7,7,7,7,3,1])
    if c=='grassland': scatter(g,.0022,[7,7,3,1])
for s,c,g,_ in lu:
    if 'Pol' not in g.geom_type or not g.intersects(W): continue
    g=g.buffer(0)
    if s=='park' : scatter(g,.0055,[0,0,3,4,1,5])
    elif c in('grass','garden'): scatter(g,.0045,[0,0,3,3,4,6,7])
    elif c=='cemetery': scatter(g,.006,[5])
    elif s=='education': scatter(g,.0025,[0,1,3])
for g in O['riv']:
    for (a,b) in g[::2]:
        for sd in(-1,1):
            if rng.random()<.55:
                q=(a+sd*rng.uniform(5,9),b+rng.uniform(-3,3))
                if free(q): trees.append([*q,int(rng.choice([4,4,0,7])),rng.uniform(.8,1.2)])
# árvores e candeeiros nos passeios
lamps=[];pcars=[]
used=cKDTree([[0,0]])
nodesA=np.array(nodes);nk=cKDTree(nodesA); deg=np.zeros(len(nodes))
for e in edges: deg[e['a']]+=1;deg[e['b']]+=1
ck=cKDTree(cross)
def ok_park(p): return ck.query(p)[0]>5
TW={'Avenida dos Bons Amigos','Rua Dona Maria II','Avenida Cidade de Londres','Avenida dos Missionários','Alameda Cidade de Bona','Avenida de Santa Maria','Largo da República','Avenida Cidade de Lisboa','Rua Ribeira das Jardas','Avenida Doutor Miguel Freire da Cruz','Rua Elias Garcia','Largo da Estação'}
bigk=nk
for e,ed in zip(E,edges):
    g=e['g']; Ln=g.length
    if e['c'] in('service',) or 'roundabout' in e['sub'] : pass
    isbr=lambda s:any(u*Ln-3<s<v*Ln+3 for u,v in e['br'])
    istn=lambda s:any(u*Ln-2<s<v*Ln+2 for u,v in e['tn'])
    def at(s,off):
        a=g.interpolate(max(0,s-.5)).coords[0];b=g.interpolate(min(Ln,s+.5)).coords[0]; dx,dz=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dz) or 1;dx/=l;dz/=l
        c_=g.interpolate(s).coords[0]; return (c_[0]-dz*off,c_[1]+dx*off),(dx,dz)   # +off = direita
    s=6 if deg[ed['a']]>2 else 2.5; sd=1
    while s<Ln-(6 if deg[ed['b']]>2 else 2) and e['c']!='service':
        big=e['c'] in('trunk','motorway','link'); st=32 if big else 25
        if not isbr(s) and not istn(s):
            q,(dx,dz)=at(s,sd*(e['hw']+(.9 if big else .45)))
            if not inA(q,.15) and not len(t.query(Point(q),predicate='dwithin',distance=.3)):
                if not lamps or min((q[0]-l[0])**2+(q[1]-l[1])**2 for l in lamps[-300:])>16**2: lamps.append([r1(q[0]),r1(q[1]),r2(math.atan2(-sd*-dz,-sd*dx)),1 if big or e['c'] in('primary','secondary','tertiary') else 0])
        sd=-sd;s+=st
    if e['sw']>=1.7 and e['c']!='service' and (e['n'] in TW or rng.random()<.28):
        for sd in(1,-1):
            for s in np.arange(9,Ln-8,9.5):
                if isbr(s) or istn(s): continue
                q,_=at(s,sd*(e['hw']+.75))
                if not inA(q,.35) and not len(t.query(Point(q),predicate='dwithin',distance=1.7)): trees.append([*q,8 if e['n']!='Avenida dos Bons Amigos' else 0,rng.uniform(.85,1.1)])
    if e['pk']:
        for sd in((1,-1) if e['pk']==2 else (1,)):
            s=6.5
            while s<Ln-6.5:
                if rng.random()<.72 and not isbr(s) and not istn(s):
                    off=e['hw']-1.02; q,(dx,dz)=at(s,sd*off)
                    if ok_park(q) and nk.query(q)[0]>7.5: pcars.append([r1(q[0]),r1(q[1]),r2(math.atan2(dx*sd,dz*sd) if (not e['ow']) else math.atan2(dx,dz))])
                s+=rng.uniform(5.3,6.1)
# estacionamentos
hb=box(-1e4,-1e4,1e4,1e4); roads=shapely.STRtree([e['g'] for e in E])
for s,c,g,_ in inf:
    if c=='parking' and 'Pol' in g.geom_type and g.within(W) and 60<g.area<9000:
        g=g.buffer(0); mr=g.minimum_rotated_rectangle
        if mr.geom_type!='Polygon': continue
        co=np.array(mr.exterior.coords);u=co[1]-co[0];v=co[2]-co[1]
        if np.hypot(*u)<np.hypot(*v): co=np.roll(co[:-1],-1,0);co=np.r_[co,co[:1]];u=co[1]-co[0];v=co[2]-co[1]
        lu_,lv=np.hypot(*u),np.hypot(*v);u=u/lu_;v=v/lv
        rows=[lv/2] if lv<8 else [2.6,lv-2.6] if lv<22 else [2.6+k_*16.4+d_ for k_ in range(int(lv//16.4)+1) for d_ in(0,11.4)]
        par=lv<3.6
        for rr in rows:
            for a in np.arange(3 if par else 1.6,lu_-1.5,5.6 if par else 2.55):
                if rng.random()>.66: continue
                q=co[0]+u*a+v*rr
                if rr<lv and g.contains(Point(q).buffer(.9)) and not len(roads.query(Point(q),predicate='dwithin',distance=3.4)) and not len(t.query(Point(q),predicate='dwithin',distance=1.6)):
                    d_=u if par else v*(1 if rng.random()<.8 else -1); pcars.append([r1(q[0]),r1(q[1]),r2(math.atan2(d_[0],d_[1]))])
kk=cKDTree([p[:2] for p in pcars]); drop=set()
for a,b in kk.query_pairs(2.2):
    if a not in drop: drop.add(b)
pcars=[p for i,p in enumerate(pcars) if i not in drop]
trees=[[r1(a),r1(b),c,r2(d)] for a,b,c,d in trees]
print('arvores',len(trees),'candeeiros',len(lamps),'carros estacionados',len(pcars))
O.update(trees=trees,lamps=lamps,pcars=pcars,shops=shops)
# passadeiras orientadas
zeb=[];tk=shapely.STRtree([e['g'] for e in E])
for p in cross:
    q=Point(p); i=tk.nearest(q); e=E[i]
    if e['g'].distance(q)<2.5 and e['c'] not in('service','trunk','motorway'):
        s=e['g'].project(q);a=e['g'].interpolate(max(0,s-1)).coords[0];b=e['g'].interpolate(min(e['g'].length,s+1)).coords[0]
        zeb.append([p[0],p[1],r2(math.atan2(b[0]-a[0],b[1]-a[1])),r1(e['hw'])])
O['zeb']=zeb
O['pitch']=[[[r1(a),r1(b)] for a,b in g.minimum_rotated_rectangle.exterior.coords[:-1]] for s,c,g,_ in lu if c=='pitch' and 'Pol' in g.geom_type and g.within(W) and g.area>200]
# ---- splat: R relva G terra/mato B pavimento A(sep) campo
SC=2048/ (X1-X0); w,h=2048,int((Z1-Z0)*SC)+1
def ras(gs,v=255,base=None):
    im=base or Image.new('L',(w,h),0);d=ImageDraw.Draw(im)
    for g in gs:
        for p in getattr(g,'geoms',[g]):
            if p.geom_type=='Polygon' and p.intersects(W): d.polygon([((a-X0)*SC,(b-Z0)*SC) for a,b in p.exterior.coords],fill=v)
    return im
pg=lambda f,src:[g for s,c,g,_ in src if f(s,c) and 'Pol' in g.geom_type]
grass=ras(pg(lambda s,c:s in('park',) or c in('grass','garden','meadow','golf'),lu)+pg(lambda s,c:c in('grass',),ld))
wild=ras(pg(lambda s,c:s in('forest','shrub') or c=='grassland',ld)+pg(lambda s,c:s=='agriculture' or c in('allotments','greenfield','brownfield'),lu))
near=np.zeros((h,w),bool)
urb=ras([g.buffer(9) for g in bg if g.intersects(W)]+[a.buffer(3) for a in D['A']])
pitch=ras([g for s,c,g,_ in lu if c in('pitch','track')])
gr,wi,ur,pi=[np.array(i.filter(ImageFilter.GaussianBlur(.8))).astype(int) for i in(grass,wild,urb,pitch)]
pave=np.clip(ur-gr-wi,0,255); wi=np.maximum(wi,np.clip(255-ur-gr,0,255))
Image.fromarray(np.dstack([gr,wi,pave]).astype(np.uint8)).save('pub/tex/splat.png'); Image.fromarray(pi.astype(np.uint8)).save('pub/tex/pitch.png')
# ---- terreno distante
import urllib.request,io,os
Zf=11;n=2**Zf
def T(lon,lat): r=math.radians(lat); return (lon+180)/360*n,(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n
gN=97;R=14000;fx=np.linspace(-1,1,gN);fx=np.sign(fx)*np.abs(fx)**1.7*R
cache={}
def til(i,j):
    if (i,j) not in cache: im=np.array(Image.open(io.BytesIO(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Zf}/{i}/{j}.png').read())).convert('RGB')).astype(float);cache[i,j]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
    return cache[i,j]
fh=[]
for z in fx:
    for x in fx:
        a,b=T(x/KX+LON0,-z/KY+LAT0);fh.append(int(round(max(-5,til(int(a),int(b))[int(b%1*256),int(a%1*256)])-D['BASE'])))
pk=lambda n,o:json.dump(o,open(f'pub/data/{n}.json','w'),separators=(',',':'),ensure_ascii=False)
pk('grafo',dict(nodes=nodes,names=names,edges=edges)); pk('edificios',B_); pk('longe',dict(b=far,x=[round(v) for v in fx],h=fh)); pk('objetos',O)
S=json.load(open('data/surf.json')); out={}
def gz(a): return base64.b64encode(gzip.compress(a.tobytes(),9)).decode()
for k_,v in S.items():
    raw=base64.b64decode(v)
    if k_=='full': out[k_]=gz(np.frombuffer(raw,np.uint8)); continue
    if k_=='h': a=np.frombuffer(raw,np.uint16).reshape(NZ+1,NX+1).astype(np.int32);a=np.diff(a,axis=1,prepend=0).astype(np.int16)
    elif k_.endswith('v'): a=np.frombuffer(raw,np.uint16).reshape(-1,2).astype(np.int32);a=np.diff(a,axis=0,prepend=0).astype(np.int16).T
    else: 
        a=np.frombuffer(raw,np.uint32).astype(np.int64);a=np.diff(a,prepend=0).astype(np.int32)
    b=np.frombuffer(np.ascontiguousarray(a).tobytes(),np.uint8).reshape(-1,a.itemsize).T
    out[k_]=gz(np.ascontiguousarray(b))
pk('terreno',out)
# mapa 2D
E_=[(e,ed) for e,ed in zip(E,edges)]
im=Image.new('RGB',(2520,2020),(226,222,210));d=ImageDraw.Draw(im); TT=lambda c:[(a-X0,b-Z0) for a,b in c]
def pl(gs,col):
    for g in gs:
        for p in getattr(g,'geoms',[g]):
            if p.geom_type=='Polygon' and p.intersects(W): d.polygon(TT(p.exterior.coords),fill=col)
pl(pg(lambda s,c:s in('forest','shrub') or c=='grassland',ld),(196,208,160)); pl(pg(lambda s,c:s in('park',) or c in('grass','garden'),lu),(168,200,132)); pl(D['A'],(250,249,245)); pl([g for g in bg if g.intersects(W)],(196,182,166))
for g in O['riv']: d.line(TT(g),fill=(92,150,178),width=5)
for e in E:
    if e['c'] in('trunk','motorway'): d.line(TT(e['p']),fill=(226,150,70),width=13)
    elif e['c'] in('primary','secondary'): d.line(TT(e['p']),fill=(247,214,120),width=8)
for q,p,y,n in D['Rl']: d.line(TT(p),fill=(80,80,86),width=3)
im.save('pub/tex/mapa.png',optimize=True); im.resize((1260,1010),3).save('/tmp/mapa.png')
