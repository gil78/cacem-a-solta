import json,math,sys,time,base64,collections as C
import numpy as np, shapely
from shapely import wkt
from shapely.geometry import *
from shapely.ops import unary_union, substring
from scipy.ndimage import gaussian_filter, map_coordinates
from ctx import *
rng=np.random.default_rng(7); T0=time.time()
def log(*a): print(round(time.time()-T0,1),*a,flush=True)
L=lambda n:[json.loads(l) for l in open(f'data/{n}.json')]
nm=lambda x:(x.get('names') or {}).get('primary')
def M(g): return shapely.transform(g,lambda a:np.c_[(a[:,0]-LON0)*KX,-(a[:,1]-LAT0)*KY])
def geo(x): return M(wkt.loads(x['geometry']))
CS=5.0; X0,Z0=-1260.0,-1055.0; NX,NZ=504,404; X1,Z1=X0+NX*CS,Z0+NZ*CS
W=box(X0,Z0,X1,Z1)
# ---------- relevo
dem=np.load('data/dem.npy'); TX,TY,Z=json.load(open('data/dem.json')); n=2**Z
dem=gaussian_filter(dem,1.6)
def dem_at(x,z):
    lon=x/KX+LON0; lat=np.radians(-z/KY+LAT0)
    a=((lon+180)/360*n-TX)*256-.5; b=((1-np.log(np.tan(lat)+1/np.cos(lat))/math.pi)/2*n-TY)*256-.5
    return map_coordinates(dem,[np.atleast_1d(b),np.atleast_1d(a)],order=1,mode='nearest')
gx,gz=np.meshgrid(X0+np.arange(NX+1)*CS,Z0+np.arange(NZ+1)*CS)   # [iz,ix]
G0=dem_at(gx.ravel(),gz.ravel()).reshape(gx.shape)
BASE=float(np.floor(G0.min()-8)); G0=gaussian_filter(G0,4)-BASE
def samp(G,x,z):
    x=np.atleast_1d(x);z=np.atleast_1d(z)
    return map_coordinates(G,[np.clip((np.asarray(z,float)-Z0)/CS,0,NZ),np.clip((np.asarray(x,float)-X0)/CS,0,NX)],order=1)
log('dem',G0.min(),G0.max(),'base',BASE)
# ---------- vias
CLS=['motorway','trunk','primary','secondary','tertiary','unclassified','residential','living_street','service','link']
HW=dict(motorway=6.4,trunk=6.4,primary=4.2,secondary=3.7,tertiary=3.5,unclassified=3.1,residential=3.0,living_street=2.7,service=2.3,link=3.0)
SP=dict(motorway=100,trunk=90,primary=50,secondary=50,tertiary=50,unclassified=45,residential=38,living_street=20,service=18,link=50)
segs=L('segment'); blds=[(x,geo(x)) for x in L('building')]
bg=[g if g.is_valid else g.buffer(0) for _,g in blds]; btree=shapely.STRtree(bg)
def iv(rules,key,val):
    o=[]
    for r in rules or []:
        if val(r): o.append(tuple(r['between'] or (0,1)))
    return o
E=[];foot=[];rail=[]
for s in segs:
    g=geo(s)
    if not g.intersects(W): continue
    if s['subtype']=='rail':
        br=iv(s.get('rail_flags'),0,lambda r:'bridge' in r['values']); rail.append((g,br,nm(s))); continue
    c=s['class']
    if c in('footway','path','steps','cycleway','pedestrian','track','bridleway','unknown'):
        lv=iv(s.get('level_rules'),0,lambda r:r['value']!=0)
        foot.append((g,c,s.get('subclass'),lv)); continue
    if c not in HW: continue
    if s.get('subclass')=='link': c='link'
    ow=any(r['access_type']=='denied' and (r.get('when')or{}).get('heading')=='backward' and not (r['when'].get('mode') or r['when'].get('using')) for r in s.get('access_restrictions') or [])
    ow=ow or c in('motorway','trunk')
    br=iv(s.get('level_rules'),0,lambda r:r['value']>0); tn=iv(s.get('road_flags'),0,lambda r:'tunnel' in r['values'])
    sub=s.get('subclass') or ''
    cn=sorted([(k['at'],k['connector_id']) for k in s['connectors']])
    for (a,ca),(b,cb) in zip(cn,cn[1:]):
        if b-a<1e-7: continue
        p=substring(g,a,b,normalized=True)
        if p.length<.5 or not p.intersects(W): continue
        def rel(ivs): return [(max(0,(u-a)/(b-a)),min(1,(v-a)/(b-a))) for u,v in ivs if v>a+1e-6 and u<b-1e-6]
        E.append(dict(a=ca,b=cb,g=p,c=c,ow=ow,n=nm(s),br=rel(br),tn=rel(tn),sub=sub))
log('arestas',len(E),'pedonais',len(foot),'carris',len(rail))
UP=Point(-6,-47)  # passagem inferior sob a linha (Av. dos Bons Amigos / Rua do Arco)
# folga ate aos edificios -> largura
for e in E:
    pts=[e['g'].interpolate(t,normalized=True) for t in np.linspace(.1,.9,7)]
    d=sorted(min((bg[i].distance(p) for i in btree.query(p.buffer(14))),default=14) for p in pts)[1]
    hw=HW[e['c']]
    if e['ow'] and e['c'] in('residential','unclassified','tertiary','living_street'): hw=2.4
    if e['c']=='secondary' and e['ow']: hw=3.6
    e['lane']=hw
    big=e['c'] in('motorway','trunk','link')
    e['pk']=0
    if not big and e['c']!='service' and not e['br'] and 'roundabout' not in e['sub']:
        e['pk']=2 if d>=hw+3.4 else 1 if d>=hw+2.35 else 0
    hw2=hw+(2.1 if e['pk']==2 else 1.05 if e['pk']==1 else 0)
    if e['c']=='service': hw2=min(hw2,max(1.6,d-.2))
    e['hw']=max(1.7,min(hw2,max(2.2,d-.7)))
    e['sw']=0 if e['c'] in('motorway','trunk','link','service') else max(.9,min(2.6,d-e['hw']+.3))
# ---------- altura das pontes e cortes
trunk=unary_union([e['g'] for e in E if e['c'] in('motorway','trunk')])
G=G0.copy()
r=np.hypot(gx-UP.x,gz-UP.y); G-=3.2*np.exp(-(r/42)**2)
# ribeira
riv=[geo(x) for x in L('water') if x['class'] in('river','stream') and 'LINE' in x['geometry']]
riv=[(g,) for g in riv if g.intersects(W)]
rivu=unary_union([g[0] for g in riv]).intersection(W)
pts=shapely.points(gx,gz)
shapely.prepare(rivu); dr=shapely.distance(rivu,pts)
G-=2.6*np.clip(1.35-dr/5.5,0,1)**1.0
bridges=[]
for e in E:
    if e['br']: bridges.append(e)
# rebaixar IC19 sob viadutos
xs=[]
for e in bridges:
    for u,v in e['br']:
        s=substring(e['g'],u,v,normalized=True); q=s.intersection(trunk)
        if not q.is_empty: xs.append((q.centroid.x,q.centroid.y))
cl=[]
for p in xs:
    if all(math.hypot(p[0]-a,p[1]-b)>60 for a,b in cl): cl.append(p)
log('viadutos IC19',cl)
cutf=np.zeros_like(G)
for a,b in cl: cutf=np.maximum(cutf,5.2*np.exp(-(np.hypot(gx-a,gz-b)/75)**2))
# ---------- linha ferrea: perfil
def dens(g,st): 
    k=max(1,int(math.ceil(g.length/st))); return np.array([g.interpolate(i/k,normalized=True).coords[0] for i in range(k+1)])
Rl=[]
for g,br,nme in rail:
    gi=g.intersection(W.buffer(60))
    for q in getattr(gi,'geoms',[gi]):
        if q.is_empty or q.geom_type!='LineString' or q.length<15: continue
        p=dens(q,5); y=samp(G0,p[:,0],p[:,1])+.9
        d=np.hypot(p[:,0]-UP.x,p[:,1]-UP.y); y=np.maximum(y,(samp(G,UP.x,UP.y)+6.0)*1-np.maximum(0,d-14)*.02)
        k=np.ones(25)/25; yy=np.convolve(np.pad(y,12,mode='edge'),k,'valid'); 
        Rl.append((q,p,yy,nme))
# mesma cota para vias paralelas: media por proximidade
allp=np.concatenate([p for _,p,_,_ in Rl]); ally=np.concatenate([y for _,_,y,_ in Rl])
from scipy.spatial import cKDTree
t=cKDTree(allp); Rl=[(q,p,np.array([ally[i].max() if len(i) else 0 for i in t.query_ball_point(p,16)]),n_) for q,p,y,n_ in Rl]
Rl=[(q,p,np.convolve(np.pad(y,6,mode='edge'),np.ones(13)/13,'valid'),n_) for q,p,y,n_ in Rl]
allp=np.concatenate([p for _,p,_,_ in Rl]); ally=np.concatenate([y for _,_,y,_ in Rl]); t=cKDTree(allp)
d,i=t.query(np.c_[gx.ravel(),gz.ravel()],distance_upper_bound=40); ok=np.isfinite(d)
ry=np.zeros(d.shape);ry[ok]=ally[i[ok]]-.55
w=np.zeros(d.shape); w[ok]=np.clip(1-(d[ok]-5)/13,0,1); w=w*w*(3-2*w)
du=np.hypot(gx.ravel()-UP.x,gz.ravel()-UP.y); w*=np.clip((du-20)/8,0,1)
rs=np.clip((1.35-dr.ravel()/6),0,1); w*=1-np.clip(rs,0,1)
G=(G.ravel()*(1-w)+ry*w).reshape(G.shape)
# ---------- conformar terreno às estradas
P=[];Y=[];HWs=[]
Gs=G0-3.2*np.exp(-(r/42)**2)
Gt=Gs-cutf
def onbr(e,t): return any(u-1e-6<=t<=v+1e-6 for u,v in e['br'])
nodeY={}
for e in E:
    p=dens(e['g'],4); k=len(p)-1; tt=np.arange(k+1)/k
    F=Gt if e['c'] in('motorway','trunk') else Gs
    if e['c']=='link': F=(Gt+Gs)/2 if False else Gs
    y=samp(F,p[:,0],p[:,1]); e['p']=p;e['y']=y;e['t']=tt
    for c,yy in((e['a'],y[0]),(e['b'],y[-1])): nodeY.setdefault(c,[]).append((yy,e['c'] in('motorway','trunk')))
nodeY={k:(min if any(b for _,b in v) else np.mean)([a for a,b in v if b or not any(b for _,b in v)]) for k,v in nodeY.items()}
for e in E:  # continuidade nos nós
    y,tt=e['y'],e['t']; Le=e['g'].length
    da=nodeY[e['a']]-y[0]; db=nodeY[e['b']]-y[-1]; f=max(1,Le/60)
    y+=da*np.clip(1-tt*f if f>1 else 1-tt,0,1)+db*np.clip(1-(1-tt)*f if f>1 else tt,0,1)
# pontes: grupos conectados por nós a meio do tabuleiro -> interpolar cotas entre encontros
import itertools
brE=[e for e in E if e['br']]
adj=C.defaultdict(list)
full=lambda e:e['br'][0][0]<=1e-3 and e['br'][-1][1]>=1-1e-3
for e in brE:
    if e['br'][0][0]<=1e-3: adj[e['a']].append(e)
    if e['br'][-1][1]>=1-1e-3: adj[e['b']].append(e)
# relaxação: tabuleiros lineares entre extremos fixos
for it in range(60):
    for e in brE:
        for u,v in e['br']:
            m=(e['t']>u+1e-6)&(e['t']<v-1e-6); lo=np.interp(u,e['t'],e['y']); hi=np.interp(v,e['t'],e['y'])
            if u<=1e-3: lo=nodeY[e['a']]
            if v>=1-1e-3: hi=nodeY[e['b']]
            m=(e['t']>=u-1e-6)&(e['t']<=v+1e-6)
            e['y'][m]=lo+(hi-lo)*np.clip((e['t'][m]-u)/(v-u),0,1)
    for c,es in adj.items():
        if len(es)>=2:
            vals=[]
            for e in es: y=e['y']; j=(1 if c==e['a'] else -2); vals.append(y[j])
            nodeY[c]=.5*nodeY[c]+.5*np.mean(vals)
        for e in E:
            if False: pass
deck=[]
for e in E:
    e['y'][0]=nodeY[e['a']]; e['y'][-1]=nodeY[e['b']]
    b=np.array([onbr(e,x) for x in e['t']]); e['ob']=b
    P.append(e['p'][~b]);Y.append(e['y'][~b]);HWs.append(np.full((~b).sum(),e['hw']+min(e['sw'],1.6)))
P=np.concatenate(P);Y=np.concatenate(Y);HWs=np.concatenate(HWs)
t=cKDTree(P); d,i=t.query(np.c_[gx.ravel(),gz.ravel()],k=6,distance_upper_bound=26)
ok=np.isfinite(d); ii=np.where(ok,i,0)
edge=np.where(ok,np.maximum(0,d-HWs[ii]),99); wt=np.where(ok,1/(edge+.35)**2/(d+1),0)
hh=(wt*Y[ii]).sum(1)/np.maximum(wt.sum(1),1e-12); ed=edge.min(1)
w=np.clip(1-(ed-3)/11,0,1); w=w*w*(3-2*w)
G=(G.ravel()*(1-w)+hh*w).reshape(G.shape)
log('terreno',G.min(),G.max())
def tri_h(x,z):
    fx=np.clip((x-X0)/CS,0,NX-1e-6);fz=np.clip((z-Z0)/CS,0,NZ-1e-6);ix=fx.astype(int);iz=fz.astype(int);u=fx-ix;v=fz-iz
    a=G[iz,ix];b=G[iz,ix+1];c=G[iz+1,ix];dd=G[iz+1,ix+1]
    return np.where(u+v<=1,a+(b-a)*u+(c-a)*v,dd+(c-dd)*(1-u)+(b-dd)*(1-v))
for e in E:
    b=e['ob']; y=tri_h(e['p'][:,0],e['p'][:,1]); e['yy']=np.where(b,np.maximum(e['y'],y+.0),y)
# ---------- polígonos de superfície
A=[]; S=[]; decks=[]
for e in E:
    g=e['g']
    parts=[g]
    if e['br']:
        cuts=[];last=0
        for u,v in sorted(e['br']):
            if u>last+1e-6: cuts.append(substring(g,last,u,normalized=True))
            last=v
        if last<1-1e-6: cuts.append(substring(g,last,1,normalized=True))
        parts=cuts
    for q in parts:
        if q.length<.05: continue
        A.append(q.buffer(e['hw'],quad_segs=5))
        if e['sw']>0: S.append(q.buffer(e['hw']+e['sw'],quad_segs=5))
lu=[(x['subtype'],x['class'],geo(x),nm(x)) for x in L('land_use')]; ld=[(x['subtype'],x['class'],geo(x),nm(x)) for x in L('land')]
inf=[(x['subtype'],x['class'],geo(x),nm(x)) for x in L('infrastructure')]
poly=lambda g:g.geom_type in('Polygon','MultiPolygon')
park=[g.buffer(0) for s,c,g,_ in inf if c in('parking','parking_space') and poly(g) and g.intersects(W)]
bu=unary_union([g for (x,g0),g in zip(blds,bg) if g.intersects(W)])
BUF=lambda g,d:g.buffer(d,join_style=2)
plaz=[g.buffer(0) for s,c,g,_ in lu if s=='pedestrian' and poly(g) and g.intersects(W)]
FW=dict(footway=1.1,path=.8,steps=1.3,cycleway=1.2,pedestrian=2.6,track=1.4,bridleway=1,unknown=1)
F=[];steps=[]
for g,c,sub,lv in foot:
    if lv or sub in('crosswalk','traffic_island'): continue
    if sub=='sidewalk': S=S.union(g.buffer(1.1)) if False else S; F.append(g.buffer(1.0,cap_style=2)); continue
    F.append(g.buffer(FW[c],cap_style=2))
    if c=='steps': steps.append(g)

Tn=[substring(e['g'],u,v,normalized=True).buffer(e['hw']) for e in E for u,v in e['tn']]
tun=unary_union(Tn)
LA,LP,LS,LF,LB,LT=[np.array(v,dtype=object) for v in(A,park,S,plaz+F,[g for g in bg if g.intersects(W)],Tn)]
TR=[shapely.STRtree(v) for v in(LA,LP,LS,LF,LB,LT)]
riv5=rivu.buffer(3.2)
def clean(g,b,a=.05):
    g=shapely.intersection(g.simplify(.06),b); return [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>a]
def tile(ab):
    b=box(ab[0],ab[1],ab[0]+60,ab[1]+60).intersection(W); m=box(ab[0]-9,ab[1]-9,ab[0]+69,ab[1]+69)
    q=[unary_union([shapely.clip_by_rect(g,*m.bounds) for g in v[t.query(m)]]) for v,t in zip((LA,LP,LS,LF,LB,LT),TR)]
    a,p,s_,f,bl,tn=q; r=riv5.intersection(m)
    a=a.union(p.difference(bl.buffer(.6,join_style=2))).buffer(1.2,quad_segs=3).buffer(-1.2,quad_segs=3).difference(bl.buffer(.25,join_style=2).difference(tn))
    rx=r.difference(a.buffer(.1))
    s_=s_.buffer(.6).buffer(-.6).difference(a).difference(bl).difference(rx)
    f=f.difference(unary_union([a,s_,bl,rx]))
    A_=clean(a,b); ua=unary_union(A_); S_=clean(s_.difference(ua),b); us=unary_union(S_); return A_,S_,clean(f.difference(ua).difference(us),b)
from multiprocessing import get_context
tl=[(a,b) for a in np.arange(X0,X1,60) for b in np.arange(Z0,Z1,60)]
with get_context('fork').Pool(4) as po: rs=po.map(tile,tl,chunksize=20)
A,S,F=[np.array([p for r in rs for p in r[k]],dtype=object) for k in range(3)]
log('areas',[shapely.area(v).sum() for v in(A,S,F)])
# ---------- recorte pela malha
tr=[];
ix,iz=np.meshgrid(np.arange(NX),np.arange(NZ)); ix=ix.ravel();iz=iz.ravel()
x=X0+ix*CS;z=Z0+iz*CS
t1=np.stack([np.c_[x,z],np.c_[x+CS,z],np.c_[x,z+CS]],1); t2=np.stack([np.c_[x+CS,z],np.c_[x+CS,z+CS],np.c_[x,z+CS]],1)
tris=shapely.polygons(np.concatenate([t1,t2])); N=len(tris)
rest=np.ones(N); full_cls=np.zeros(N,np.uint8); out={}
alls=[]
tree=shapely.STRtree(tris)
pieces={1:[],2:[],3:[]}
for k,Mm in((1,A),(2,S),(3,F)):
    Q=Mm; shapely.prepare(Q)
    qi,ti=tree.query(Q,predicate='intersects')
    cov=shapely.covers(Q[qi],tris[ti])
    full_cls[ti[cov]]=k
    qi,ti=qi[~cov],ti[~cov]
    I=shapely.intersection(Q[qi],tris[ti]); a=shapely.area(I); m=a>1e-3
    pieces[k]=(ti[m],I[m]); log('classe',k,len(Q),m.sum(),(full_cls==k).sum())
# base = resto do triângulo
al_t=np.concatenate([pieces[k][0] for k in pieces]); al_g=np.concatenate([pieces[k][1] for k in pieces])
o=np.argsort(al_t,kind='stable'); al_t=al_t[o];al_g=al_g[o]
u,st=np.unique(al_t,return_index=True); un=[]
for q,gs in zip(u,np.split(al_g,st[1:])): un.append(gs[0] if len(gs)==1 else unary_union(list(gs)))
un=np.array(un); R=shapely.difference(tris[u],un); full_cls[u]=9
m=shapely.area(R)>1e-3; pieces[0]=(u[m],R[m])
import shapely.geometry as sg
from shapely import constrained_delaunay_triangles as cdt
def triang(gs):
    V=[];
    T=cdt(gs)
    c=shapely.get_parts(shapely.get_parts(T)) if False else shapely.get_parts(T)
    co=shapely.get_coordinates(c).reshape(-1,4,2)[:,:3]
    p_=co[:,1]-co[:,0];q_=co[:,2]-co[:,0];a=p_[:,0]*q_[:,1]-p_[:,1]*q_[:,0]; co=co[np.abs(a)>4e-4]; a=a[np.abs(a)>4e-4]
    co[a>0]=co[a>0][:,::-1]   # orientação para cima (x,z)
    return co
Q=lambda co:np.round((co-[X0,Z0])*25).astype(np.uint16)  # 4 cm
blob={}
def b64(a): return base64.b64encode(a.tobytes()).decode()
for k,(ti,g) in pieces.items():
    # polígonos apenas
    g=np.array([p for q in g for p in (getattr(q,'geoms',[q])) if p.geom_type=='Polygon'])
    co=Q(triang(g)).reshape(-1,2); key=co[:,0].astype(np.uint32)*65536+co[:,1]
    # por blocos de 32 células para índices locais? índice global uint32->delta
    uq,inv=np.unique(key,return_inverse=True)
    V=np.c_[uq//65536,uq%65536].astype(np.uint16); blob[f's{k}v']=b64(V); blob[f's{k}i']=b64(inv.astype(np.uint32)); log('tri',k,len(co)//3,len(V))
blob['full']=b64(full_cls)
np.save('data/G.npy',G)
blob['h']=b64(np.round(G*100).astype(np.uint16))
json.dump(blob,open('data/surf.json','w'))
import pickle
pickle.dump(dict(E=E,A=A,S=S,F=F,Rl=Rl,riv=rivu,steps=steps,foot=foot,lu=lu,ld=ld,inf=inf,blds=blds,bg=bg,BASE=BASE,tun=tun,UP=(UP.x,UP.y)),open('data/w.pkl','wb'))
log('ok')
