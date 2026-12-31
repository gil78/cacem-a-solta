# Carros originais gerados por superfícies paramétricas (sem marcas)
import numpy as np,shapely,json,gzip,base64,math
from shapely.geometry import *
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles as cdt
from scipy.interpolate import PchipInterpolator as Pch
PAINT,BLACK,CHROME,HEAD,TAIL,SEAM,PLATE,RUBBER,RIM,DISC,INTER,GLASS,TURN,GRILLE,MIRR=range(15)
class Car:
    def __init__(s,**k):
        s.__dict__.update(dict(W=.89,y0=.20,Rf=.50,Rr=.42,nf=2.7,nr=3.0,r=.07,crown=.035,wr=.32,wx=.76,flare=.022,doors=2,tumble=.13,gRf=.42,gRr=.34,gr=.09,rcrown=.03,lx=.0,bump=.05,crease=.012,spokes=5,rails=0,spoiler=0));s.__dict__.update(k)
        s.H=Pch(*zip(*s.top));
    def fr(s,y): # recuo do nariz com a altura (0 no ponto mais saliente)
        t=(y-s.yn)/(.42 if y.ndim is None else 1); return np.where(y<s.yn,(s.yn-y)**2*.55,(y-s.yn)**2*s.slf)
    def rr(s,y): return np.where(y<s.yt,(s.yt-y)**2*.6,(y-s.yt)**2*s.slr)
    def xq(s,q): # x do contorno (sem recuo)
        x1=s.xf-s.Rf;x2=s.xr+s.Rr
        return np.where(q<1,x1+s.Rf*np.cos(np.clip(q,0,1)*np.pi/2)**(2/s.nf),np.where(q<=2,x1+(x2-x1)*(q-1),x2-s.Rr*np.sin(np.clip(q-2,0,1)*np.pi/2)**(2/s.nr)))
    def q_of_x(s,x): return 1+(x-(s.xf-s.Rf))/((s.xr+s.Rr)-(s.xf-s.Rf))
    def w_of(s,x,y): return (y-s.y0)/(s.H(x)-s.r-s.y0)
    def side(s,y,x):
        u=np.clip((y-s.y0)/(.95-s.y0),0,1.3); b=1-.055*(1-np.clip(u/.45,0,1))**2-.05*np.clip(u-.55,0,1)**1.5
        cr=s.crease*np.clip((s.wf-.42-x)/.5,0,1)*np.exp(-((y-(s.yc+.03*x))/.022)**2)
        f=0
        for c in(s.wf,s.wb): d=np.hypot(x-c,(y-s.wr)*1.0); f=f+s.flare*np.exp(-((d-s.wr-.07)/.10)**2)
        return s.W*b+cr+f
    def body(s,q,w):
        x0=s.xq(q);Hx=s.H(x0); a=np.clip(w-1,0,1)*np.pi/2; y=np.where(w<=1,s.y0+(Hx-s.r-s.y0)*w,Hx-s.r+s.r*np.sin(a)); ins=s.r*(1-np.cos(a))
        cz=np.where(q<1,np.sin(np.clip(q,0,1)*np.pi/2)**(2/s.nf),np.where(q<=2,1,np.cos(np.clip(q-2,0,1)*np.pi/2)**(2/s.nr)))
        kf=np.where(q<1,np.clip((x0-(s.xf-s.Rf))/s.Rf,0,1),0);kr=np.where(q>2,np.clip(((s.xr+s.Rr)-x0)/s.Rr,0,1),0)
        x=x0-kf*(s.fr(y)+ins)+kr*(s.rr(y)+ins)
        z=(s.side(y,x0)-ins)*cz; t=np.clip(3-w,0,1); z=np.where(w>2,z*t,z); y=np.where(w>2,y+s.crown*(1-t**2.2)*np.clip(cz*3,0,1),y)
        return np.stack([x,y,z],-1)
    def green(s,q,w):
        # contornos: base (cintura) -> tejadilho
        t=np.clip(w,0,1); f=lambda a,b:a+(b-a)*t
        xa=f(s.a0,s.a1)+.05*np.sin(np.pi*t); xb=f(s.c0,s.c1)-s.rb*np.sin(np.pi*t); W=f(s.gw0,s.gw1)+.022*np.sin(np.pi*t); Rf,Rr=f(s.gRf,s.gRf*.8),f(s.gRr,s.gRr*.8)
        a=np.clip(w-1,0,1)*np.pi/2; ins=s.gr*(1-np.cos(a))*1.0; x1=xa-Rf;x2=xb+Rr
        cq=np.clip(q,0,1);cr=np.clip(q-2,0,1)
        x=np.where(q<1,x1+(Rf-ins)*np.cos(cq*np.pi/2)**(2/2.6),np.where(q<=2,x1+(x2-x1)*(q-1),x2-(Rr-ins)*np.sin(cr*np.pi/2)**(2/2.8)))
        cz=np.where(q<1,np.sin(cq*np.pi/2)**(2/2.6),np.where(q<=2,1,np.cos(cr*np.pi/2)**(2/2.8)))
        z=(W-ins)*cz; k=np.clip((x-s.c1)/(s.a1-s.c1),0,1); yr=s.roof(k)
        yb=s.H(x)-.035; y=np.where(w<=1,yb+(yr-s.gr*.55-yb)*t,yr-s.gr*.55+s.gr*.55*np.sin(a)); tt=np.clip(3-w,0,1); z=np.where(w>2,z*tt,z); y=np.where(w>2,y+s.rcrown*(1-tt**2)*np.clip(cz*3,0,1),y)
        return np.stack([x,y,z],-1)
class Mesh:
    def __init__(s): s.P=[];s.N=[];s.M=[];s.I=[];s.n=0
    def add(s,P,N,m,I):
        P=np.asarray(P,float).reshape(-1,3);N=np.asarray(N,float).reshape(-1,3);s.P.append(P);s.N.append(N);s.M.append(np.full(len(P),m) if np.isscalar(m) else m);s.I.append(np.asarray(I).reshape(-1,3)+s.n);s.n+=len(P)
    def mirror(s):
        P,N,M,I=np.concatenate(s.P),np.concatenate(s.N),np.concatenate(s.M),np.concatenate(s.I);n=len(P);k=np.array([1,1,-1]); s.P=[P,P*k];s.N=[N,N*k];s.M=[M,M];s.I=[I,I[:,::-1]+n];s.n=2*n
    def surf(s,f,regs,gq,gw,mirror=True):
        cells=shapely.box(*[a.ravel() for a in(np.meshgrid(gq[:-1],gw[:-1],indexing='ij')+np.meshgrid(gq[1:],gw[1:],indexing='ij'))]); tr=shapely.STRtree(cells)
        e=1e-3
        for m,g in regs:
            if g.is_empty: continue
            ps=np.array([p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>1e-7]);
            if not len(ps): continue
            a,b=tr.query(ps,predicate='intersects'); X=shapely.get_parts(shapely.intersection(ps[a],cells[b])); X=X[shapely.area(X)>1e-8]
            T=shapely.get_parts(cdt(X));c=shapely.get_coordinates(T).reshape(-1,4,2)[:,:3]; u=c[:,1]-c[:,0];v=c[:,2]-c[:,0];ar=u[:,0]*v[:,1]-u[:,1]*v[:,0];c=c[np.abs(ar)>1e-9];ar=ar[np.abs(ar)>1e-9];c[ar<0]=c[ar<0][:,::-1]
            uq,inv=np.unique(np.round(c.reshape(-1,2),5),axis=0,return_inverse=True); q,w=uq[:,0],uq[:,1]
            P=f(q,w); dq=f(np.clip(q+e,0,3),w)-f(np.clip(q-e,0,3),w);dw=f(q,np.clip(w+e,0,2.995))-f(q,np.clip(w-e,0,2.99)); N=np.cross(dw,dq); l=np.linalg.norm(N,axis=1,keepdims=True); N=np.where(l>1e-12,N/np.maximum(l,1e-12),[0,1,0])
            N[(q<.004)|(q>2.996),2]=0
            o=P-np.array([P[:,0].mean()*0,0.5,0]); fl=(N*np.stack([np.where(q<1,1,np.where(q>2,-1,0)),np.where(w>1.5,1,0)*2,np.ones(len(q))],-1)).sum(1).mean()<0
            if fl:N=-N
            I=inv.reshape(-1,3); t=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); 
            keep=np.linalg.norm(t,axis=1)>1e-9;I=I[keep];t=t[keep]; bad=(t*N[I].mean(1)).sum(1)<0; I[bad]=I[bad][:,::-1]
            N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); s.add(P,N,m,I)
def rbox(M,c,d,m,r=.03,seg=2,rot=0,taper=1.0):
    # caixa arredondada (superelipsoide)
    n=8 if seg>1 else 4;u=np.linspace(-np.pi,np.pi,4*n+1);v=np.linspace(-np.pi/2,np.pi/2,2*n+1);U,V=np.meshgrid(u,v);p=.28
    g=lambda a:np.sign(a)*np.abs(a)**p
    x,y,z=g(np.cos(V))*g(np.cos(U)),g(np.sin(V)),g(np.cos(V))*g(np.sin(U)); k=1+(taper-1)*(y+1)/2; P=np.stack([x*d[0]/2*k,y*d[1]/2,z*d[2]/2*k],-1).reshape(-1,3)
    N=np.stack([np.sign(x)*np.abs(x)**6/d[0],np.sign(y)*np.abs(y)**6/d[1],np.sign(z)*np.abs(z)**6/d[2]],-1).reshape(-1,3);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    if rot: ca,sa=math.cos(rot),math.sin(rot);R=np.array([[ca,-sa,0],[sa,ca,0],[0,0,1]]);P=P@R.T;N=N@R.T
    w=len(u);I=[]
    for j in range(len(v)-1):
        for i in range(w-1): a=j*w+i;I+=[[a,a+w,a+1],[a+1,a+w,a+w+1]]
    I=np.array(I);t=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);b=(t*N[I].mean(1)).sum(1)<0;I[b]=I[b][:,::-1]
    M.add(P+np.array(c),N,m,I)
def lathe(M,prof,m,n=40,ang=(0,2*np.pi),cz=0,flat=False):   # perfil (r,z) eixo z
    pr=np.array(prof,float);t=np.linspace(*ang,n+1)
    for a,b in zip(pr[:-1],pr[1:]):
        d=b-a;nr,nz=d[1],-d[0];l=math.hypot(nr,nz) or 1;nr/=l;nz/=l
        P=[];N=[]
        for r_,z_ in(a,b): P.append(np.c_[r_*np.cos(t),r_*np.sin(t),np.full(n+1,z_)]);N.append(np.c_[nr*np.cos(t),nr*np.sin(t),np.full(n+1,nz)])
        i=np.arange(n);I=np.r_[np.c_[i,i+n+1,i+1],np.c_[i+1,i+n+1,i+n+2]]; P=np.concatenate(P);N=np.concatenate(N);T=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);b_=(T*N[I].mean(1)).sum(1)<0;I[b_]=I[b_][:,::-1];M.add(P,N,m,I)
def wheel(R,w,rim,spokes,n):
    M=Mesh();h=w/2 # exterior em +z
    lathe(M,[(rim,h-.012),(rim+.02,h),(R-.035,h+.004),(R-.012,h-.012),(R,h-.035),(R,-h+.035),(R-.02,-h),(rim,-h)],RUBBER,n)
    lathe(M,[(rim,h-.012),(rim-.012,h-.004),(rim-.028,h-.02),(rim-.036,h-.09),(rim-.04,-h)],RIM,n)
    lathe(M,[(.155,h-.105),(.05,h-.105)],DISC,max(12,n//2)); lathe(M,[(rim-.04,h-.13),(0.0,h-.13)],BLACK,max(12,n//2))
    lathe(M,[(.062,h-.10),(.062,h-.035),(.05,h-.028),(0.0,h-.026)],RIM,max(12,n//2))
    for k in range(spokes):
        for off in((-.13,.13) if n>20 else (0,)):
            a=2*np.pi*k/spokes; wd=.020 if n>20 else .04; r0,r1=.05,rim-.02; A0=a+off*.35;A1=a+off
            p0=np.array([math.cos(A0)*r0,math.sin(A0)*r0]);p1=np.array([math.cos(A1)*r1,math.sin(A1)*r1]);d=p1-p0;d/=np.linalg.norm(d);nn=np.array([-d[1],d[0]])
            z0,z1=h-.032,h-.022; P=[];q=[(p0-nn*wd*1.3,z0),(p0+nn*wd*1.3,z0),(p1+nn*wd,z1),(p1-nn*wd,z1)]
            for (xy,z) in q:P.append([*xy,z])
            M.add(P,[[0,0,1]]*4,RIM,[[0,2,1],[0,3,2]] if np.cross(np.array(P[2])-P[0],np.array(P[1])-P[0])[2]>0 else [[0,1,2],[0,2,3]])
            for (i,j,sg) in((1,2,1),(3,0,-1)):
                a_,b_=np.array(P[i]),np.array(P[j]);l=np.array([0,0,-.05]);nv=[*(nn*sg),0];V=np.array([a_,b_,b_+l,a_+l]);I=np.array([[0,1,2],[0,2,3]]);t=np.cross(V[1]-V[0],V[2]-V[0]);M.add(V,[nv]*4,RIM,I if t@np.array(nv)>0 else I[:,::-1])
    return M
def R4(a,b,c,d,r=.03): # retângulo arredondado em (q,w) com raio relativo
    g=Polygon([(a,b),(c,b),(c,d),(a,d)]);return g.buffer(-r).buffer(r,quad_segs=4) if r>0 else g
def quad(*p,r=.02): g=Polygon(p);return g.buffer(-r).buffer(r,quad_segs=4)
def build(c,hi):
    M=Mesh(); gq=np.r_[np.linspace(0,1,13 if hi else 5)[:-1],np.linspace(1,2,34 if hi else 8)[:-1],np.linspace(2,3,13 if hi else 5)]; gw=np.r_[np.linspace(0,1,15 if hi else 4)[:-1],np.linspace(1,2,5 if hi else 2)[:-1],np.linspace(2,3,6 if hi else 2)]
    dom=box(0,0,3,3); XY=lambda pts:[(float(c.q_of_x(x)),float(c.w_of(x,y))) for x,y in pts]
    ns=20 if hi else 9
    ar=[]
    for cx in(c.wf,c.wb):
        ra=c.wr+.055; ar.append(Polygon(XY([(cx+ra*math.cos(t),c.wr+ra*math.sin(t)) for t in np.linspace(-.6,np.pi+.6,ns)])))
        t=np.linspace(-.35,np.pi+.35,ns); A=np.array([[cx+ra*math.cos(a),c.wr+ra*math.sin(a)] for a in t]); A=A[A[:,1]>c.y0-.02]; zz=c.side(A[:,1],A[:,0]);n=len(A)
        # aba e cava da roda
        nv=np.c_[-(A[:,0]-cx),-(A[:,1]-c.wr),np.zeros(n)]/ra;P=np.r_[np.c_[A,zz+.0005],np.c_[A,zz*0+.30]]; i=np.arange(n-1);I=np.r_[np.c_[i,i+n,i+1],np.c_[i+1,i+n,i+n+1]];T=np.cross(P[I[0][1]]-P[I[0][0]],P[I[0][2]]-P[I[0][0]]);I=I if T@nv[0]>0 else I[:,::-1];M.add(P,np.r_[nv,nv],BLACK,I)
        P=np.r_[np.c_[A,np.full(n,.31)],[[cx,c.wr,.31]]];M.add(P,[[0,0,1]]*(n+1),BLACK,[[k,k+1,n] for k in range(n-1)] if True else [])
    arch=unary_union(ar)
    ghq=[float(c.q_of_x(c.a0-.10)),float(c.q_of_x(c.c0+.10))]; hole=box(max(.98,ghq[0]),2.12,min(2.05,ghq[1]),3.01)
    F=c.feat(c,XY); used=[arch,hole]; regs=[]
    for m,g in F:
        if m==SEAM and not hi: continue
        g=g.intersection(dom).difference(unary_union(used)); regs.append((m,g)); used.append(g)
    regs.append((PAINT,dom.difference(unary_union(used)))); M.surf(c.body,regs,gq,gw)
    # vidros
    gq2=np.r_[np.linspace(0,1,11 if hi else 5)[:-1],np.linspace(1,2,16 if hi else 6)[:-1],np.linspace(2,3,11 if hi else 5)]; gw2=np.r_[np.linspace(0,1,9 if hi else 3)[:-1],np.linspace(1,2,5 if hi else 2)[:-1],np.linspace(2,3,6 if hi else 3)]
    G=c.glass; gl=unary_union([g for g in G]); rim_=gl.buffer(.028 if hi else .02).difference(gl).intersection(dom); regs=[(GLASS,gl),(BLACK,rim_),(PAINT,dom.difference(gl).difference(rim_))]
    if getattr(c,'pano',0): p=box(.9,2.25,2.0,3);regs=[(GLASS,gl),(BLACK,unary_union([rim_,p])),(PAINT,dom.difference(gl).difference(rim_).difference(p))]
    M.surf(c.green,regs,gq2,gw2)
    # fundo / interior
    x1,x2=c.a0-.05,c.c0+.1; hb=float(c.H((x1+x2)/2)); W=c.W-.13
    def q4(P,n_,m): P=np.array(P,float);I=np.array([[0,1,2],[0,2,3]]);t=np.cross(P[1]-P[0],P[2]-P[0]);M.add(P,[n_]*4,m,I if t@np.array(n_)>0 else I[:,::-1])
    fl=c.y0+.10; q4([[x1,fl,0],[x2,fl,0],[x2,fl,W],[x1,fl,W]],[0,1,0],INTER);q4([[x1,fl,W],[x2,fl,W],[x2,hb-.01,W+.06],[x1,hb-.01,W+.06]],[0,0,-1],INTER);q4([[x1,fl,0],[x1,fl,W],[x1,hb+.0,W],[x1,hb+.0,0]],[-1,0,0],INTER);q4([[x2,fl,0],[x2,fl,W],[x2,hb,W],[x2,hb,0]],[1,0,0],INTER)
    q4([[c.xf-.2,c.y0+.02,0],[c.xr+.2,c.y0+.02,0],[c.xr+.2,c.y0+.02,c.W-.12],[c.xf-.2,c.y0+.02,c.W-.12]],[0,-1,0],BLACK)
    if hi:
        rbox(M,[c.a0-.33,hb-.12,.36],[.5,.26,.78],INTER)
        for sx in c.seats: rbox(M,[sx,fl+.22,.36],[.52,.22,.48],INTER);rbox(M,[sx-.24,fl+.55,.36],[.15,.62,.46],INTER,rot=.22);rbox(M,[sx-.36,fl+.93,.36],[.09,.18,.26],INTER,rot=.15)
    # retrovisores, puxadores, matrícula, escape
    mx=c.a0-.30; zz=float(c.side(np.array(c.H(mx)-.05),np.array(mx)))
    rbox(M,[mx,float(c.H(mx))+.055,zz+.055],[.12,.125,.19],PAINT if c.mir else BLACK,seg=2 if hi else 1); 
    if hi:
        rbox(M,[mx+.0,float(c.H(mx))-.01,zz-.02],[.07,.04,.12],BLACK,seg=1); q4([[mx-.063,float(c.H(mx))+.01,zz-.02],[mx-.063,float(c.H(mx))+.02,zz+.165],[mx-.063,float(c.H(mx))+.10,zz+.13],[mx-.063,float(c.H(mx))+.10,zz-.02]],[-1,0,0],MIRR)
        for hx in c.handles: hy=c.yc+.055; rbox(M,[hx,hy,float(c.side(np.array(hy),np.array(hx)))+.012],[.17,.028,.035],PAINT if c.mir else BLACK,seg=1)
        rbox(M,[c.xr+.10,c.y0+.05,c.W*.55],[.18,.055,.08],CHROME,seg=1)
        q4([[c.wx_,0,0]]*4,[0,1,0],BLACK) if False else None
        if c.rails: rbox(M,[(c.a1+c.c1)/2,float(c.roof(.5))+.045,c.gw1-.13],[(c.a1-c.c1)*.86,.035,.035],CHROME)
    M.mirror()
    pf=float(c.body(np.array([0.]),np.array([c.plf]))[0,0])+.012; pr=float(c.body(np.array([3.]),np.array([c.plr]))[0,0])-.012; yf=float(c.body(np.array([0.]),np.array([c.plf]))[0,1]);yr=float(c.body(np.array([3.]),np.array([c.plr]))[0,1])
    # matrículas: material PLATE; uv derivado no shader por cantos -> guardado à parte
    c.pl=[pf,yf,pr,yr]
    if hi:
        rbox(M,[pf-.012,yf,0],[.02,.125,.54],BLACK,seg=1);rbox(M,[pr+.012,yr,0],[.02,.125,.54],BLACK,seg=1)
        t=np.linspace(0,2*np.pi,25);sw=np.array([c.a0-.62,hb+.02,.36]);P=[];I=[]
        for i,a in enumerate(t):
            for b in range(6):
                b_=b*np.pi/3;rr=.175+.016*math.cos(b_);v=np.array([.016*math.sin(b_),rr*math.sin(a),rr*math.cos(a)]);ca,sa=math.cos(.42),math.sin(.42);P.append(sw+np.array([v[0]*ca-v[1]*sa,v[0]*sa+v[1]*ca,v[2]]))
        P=np.array(P);n=len(P)
        for i in range(24):
            for b in range(6): a0=i*6+b;b0=i*6+(b+1)%6;I+=[[a0,b0,a0+6],[b0,b0+6,a0+6]]
        M.add(P,(P-sw)/.2,INTER,I)
    return M
RR=lambda *a:Pch(*zip(*a))
from shapely.affinity import scale as _sc
def seamline(XY,pts,w=.0032):   # espessura em metros, anisotrópica no domínio (q,w)
    return _sc(LineString([(q*3.6,v*.5) for q,v in XY(pts)]).buffer(w,cap_style=2),1/3.6,1/.5,origin=(0,0))
def feat_std(c,XY):
    q=c.q_of_x; o=[]; L_=c.look; H=c.H
    # faróis / grelhas (domínio q,w)
    o+=[(m,g) for m,g in L_]
    # portas
    yb=c.y0+.10
    for d in c.doorlines:
        o.append((SEAM,seamline(XY,d,.0035)))
    o.append((BLACK,box(1.0,0,2.0,.085)))
    x0=c.a0-.08; qh=float(q(x0)); o.append((SEAM,unary_union([LineString([(.0,2.0 if c.hoodw is None else c.hoodw),(.8,2.0 if c.hoodw is None else c.hoodw),(1.0,1.92),(max(1.02,qh),1.92)]).buffer(.006,cap_style=2)])))
    fx=c.wb+.10; o.append((SEAM,Point(*XY([(fx,c.yc+.08)])[0]).buffer(.035).boundary.buffer(.0035)))
    return o
def look(kind):
    if kind=='hatch': return [(HEAD,quad((.52,.70),(.93,.74),(1.02,.96),(.47,.92))),(TURN,quad((.60,.655),(.90,.685),(.92,.715),(.585,.68),r=.006)),(GRILLE,R4(-.1,.79,.50,.87)),(CHROME,box(0,.872,.52,.886)),(GRILLE,R4(-.1,.18,.42,.42,.02)),(BLACK,quad((.55,.2),(.80,.2),(.84,.40),(.56,.40))),(CHROME,quad((.60,.30),(.74,.30),(.75,.36),(.61,.36),r=.01)),(TAIL,quad((1.93,.78),(2.52,.74),(2.50,1.0),(1.90,1.02))),(BLACK,R4(2.35,.10,3.1,.26,.01)),(SEAM,LineString([(2.44,.50),(3,.50)]).buffer(.006)),(SEAM,LineString([(2.44,.50),(2.40,.74)]).buffer(.006)),(SEAM,LineString([(0,.62),(.6,.62),(1.0,.70)]).buffer(.005))]
    if kind=='suv': return [(HEAD,quad((.53,.72),(.94,.76),(1.01,.92),(.51,.92))),(TURN,quad((.62,.60),(.86,.60),(.84,.66),(.64,.66),r=.008)),(GRILLE,R4(-.1,.62,.48,.90)),(CHROME,box(0,.905,.50,.93)),(CHROME,box(0,.75,.44,.765)),(BLACK,R4(-.1,.06,.95,.33,.02)),(CHROME,R4(-.1,.08,.55,.16,.01)),(TAIL,quad((1.92,.74),(2.50,.74),(2.44,.98),(1.88,.98))),(TAIL,box(2.50,.84,3,.875)),(BLACK,R4(2.15,.05,3.1,.33,.02)),(CHROME,R4(2.4,.1,3.1,.17,.01)),(SEAM,LineString([(2.5,.48),(3,.48)]).buffer(.006)),(BLACK,box(1.0,.084,2.0,.17))]
    if kind=='sedan': return [(HEAD,quad((.51,.70),(.94,.76),(1.04,.965),(.49,.91))),(GRILLE,R4(-.1,.52,.44,.88)),(CHROME,R4(-.1,.50,.47,.90).difference(R4(-.2,.52,.445,.88))),(BLACK,quad((.56,.18),(.86,.2),(.86,.42),(.60,.46))),(GRILLE,R4(-.1,.14,.48,.34,.02)),(TAIL,quad((1.93,.72),(2.62,.74),(2.62,.92),(1.88,.96))),(CHROME,box(2.62,.90,3,.915)),(BLACK,R4(2.4,.08,3.1,.24,.01)),(SEAM,LineString([(2.62,.55),(3,.55)]).buffer(.006)),(SEAM,LineString([(2.62,.55),(2.62,1.8)]).buffer(.006))]
    if kind=='van': return [(HEAD,quad((.62,.62),(1.02,.66),(1.08,.92),(.60,.84))),(GRILLE,R4(-.1,.66,.52,.80)),(BLACK,R4(-.1,.02,.97,.42,.02)),(TAIL,quad((1.96,.45),(2.22,.45),(2.22,.98),(1.96,.98))),(BLACK,R4(2.0,.02,3.1,.24,.02)),(SEAM,LineString([(2.985,.25),(2.985,3)]).buffer(.006)),(BLACK,box(1,.38,2,.45))]
    if kind=='coupe': return [(HEAD,quad((.55,.72),(.93,.80),(1.03,.97),(.60,.90))),(GRILLE,R4(-.1,.22,.50,.60)),(BLACK,quad((.58,.18),(.92,.2),(.94,.55),(.66,.58))),(TAIL,quad((1.96,.80),(3.1,.80),(3.1,.90),(1.90,.94),r=.01)),(BLACK,R4(2.25,.03,3.1,.36,.02)),(SEAM,LineString([(2.55,.62),(3,.62)]).buffer(.006)),(BLACK,quad((1.63,.52),(1.70,.52),(1.72,.72),(1.66,.72),r=.01))]
    if kind=='bus': return [(HEAD,quad((.55,.40),(.86,.40),(.86,.62),(.55,.62))),(BLACK,R4(-.1,.02,1.0,.16,.02)),(TAIL,quad((2.25,.45),(2.42,.45),(2.42,.95),(2.25,.95))),(GRILLE,R4(2.5,.2,3.1,.7,.02)),(SEAM,LineString([(0,.8),(1,.8)]).buffer(.005))]
def dl(*xs,yt=None):
    return xs
def mk(name,kind,**k):
    c=Car(feat=feat_std,look=look(kind),hoodw=None,plf=.46,plr=.62,mir=1,rb=.06,**k); return c
def doors(c,xs):  # linhas verticais em xs, contorno inferior
    yb=c.y0+.11; o=[]
    for x,bx in xs: o.append([(x+bx,yb),(x+bx*.3,yb+.18),(x,yb+.36),(x,float(c.H(x))-c.r-.003)])
    a,b=xs[0],xs[-1]; o.append([(a[0]+a[1],yb),(b[0]+b[1],yb)]); return o
T={}
def reg(n,c,dx,wins): c.doorlines=doors(c,dx); c.glass=wins; T[n]=c
WS=quad((-.05,.06),(.80,.06),(.74,.93),(-.05,.93),r=.03); 
def side(*b,lo=.10,hi=.88):  # janelas laterais entre posições q
    return [quad((u0,lo),(u1,lo),(v1,hi),(v0,hi),r=.02) for u0,u1,v0,v1 in b]
RW=quad((2.24,.12),(3.05,.12),(3.05,.88),(2.30,.88),r=.03)
# citadino 5p
c=mk('hatch','hatch',xf=2.02,xr=-2.02,wf=1.22,wb=-1.32,top=[(-2.05,.93),(-1.6,.99),(-.8,.965),(.2,.935),(.95,.925),(1.45,.86),(1.85,.76),(2.05,.70)],yn=.50,slf=.55,yt=.62,slr=.10,yc=.70,a0=1.12,a1=.10,c0=-1.93,c1=-1.58,gw0=.80,gw1=.60,roof=RR((0,1.40),(.45,1.485),(1,1.44)),seats=[.12,-.82],handles=[-.12,-1.02]);reg('hatch',c,[(.98,.02),(.02,0),(-.95,.25)],[WS,RW]+side((1.06,1.50,1.10,1.50),(1.525,1.93,1.525,1.90)))
# carrinha familiar
c=mk('carrinha','sedan',xf=2.30,xr=-2.32,W=.91,wf=1.42,wb=-1.32,top=[(-2.35,.96),(-1.6,1.0),(-.6,.97),(.4,.945),(1.05,.935),(1.6,.87),(2.05,.78),(2.35,.70)],yn=.50,slf=.5,yt=.62,slr=.12,yc=.72,a0=1.30,a1=.32,c0=-2.24,c1=-1.95,gw0=.82,gw1=.61,roof=RR((0,1.40),(.5,1.475),(1,1.43)),seats=[.30,-.62],handles=[.06,-.88],rails=1);reg('carrinha',c,[(1.16,.02),(.20,0),(-.80,.22)],[WS,RW]+side((1.05,1.36,1.08,1.36),(1.38,1.68,1.38,1.67),(1.705,1.96,1.695,1.94)))
# berlina
c=mk('berlina','sedan',xf=2.34,xr=-2.34,W=.92,wf=1.46,wb=-1.36,top=[(-2.36,.93),(-2.1,1.0),(-1.5,1.005),(-.6,.975),(.4,.945),(1.05,.93),(1.6,.87),(2.1,.77),(2.36,.69)],yn=.50,slf=.5,yt=.60,slr=.25,yc=.72,a0=1.30,a1=.30,c0=-1.86,c1=-.98,gw0=.82,gw1=.60,roof=RR((0,1.38),(.5,1.455),(1,1.41)),seats=[.28,-.62],handles=[.04,-.90],spokes=7);reg('berlina',c,[(1.16,.02),(.18,0),(-.82,.24)],[WS,RW]+side((1.05,1.46,1.10,1.46),(1.485,1.92,1.485,1.82)))
# suv
c=mk('suv','suv',xf=2.20,xr=-2.20,W=.93,y0=.27,wr=.355,wf=1.36,wb=-1.30,top=[(-2.22,1.08),(-1.5,1.12),(-.6,1.09),(.4,1.06),(1.0,1.05),(1.5,1.01),(1.95,.93),(2.22,.84)],yn=.62,slf=.30,yt=.72,slr=.10,yc=.82,a0=1.20,a1=.28,c0=-2.08,c1=-1.68,gw0=.84,gw1=.66,roof=RR((0,1.56),(.5,1.655),(1,1.61)),seats=[.20,-.72],handles=[-.02,-.96],rails=1);reg('suv',c,[(1.06,.02),(.12,0),(-.84,.24)],[WS,RW]+side((1.05,1.43,1.09,1.43),(1.455,1.76,1.455,1.74),(1.785,1.93,1.775,1.91)))
# furgão
c=mk('furgao','van',xf=2.45,xr=-2.50,W=.97,y0=.24,wr=.33,wf=1.62,wb=-1.52,Rf=.42,Rr=.12,nr=6,top=[(-2.52,1.08),(0,1.08),(1.4,1.06),(1.95,1.0),(2.3,.92),(2.47,.86)],yn=.56,slf=.25,yt=.8,slr=.0,yc=.80,a0=2.02,a1=1.12,c0=-2.49,c1=-2.46,gRr=.10,gw0=.93,gw1=.82,roof=RR((0,1.92),(.6,1.95),(1,1.88)),seats=[.95],handles=[.72],crease=.004,mir=0) if False else None
class _: pass
k=dict(xf=2.45,xr=-2.50,W=.97,y0=.24,wr=.33,wf=1.62,wb=-1.52,Rf=.42,Rr=.12,nr=6,top=[(-2.52,1.08),(0,1.08),(1.4,1.06),(1.95,1.0),(2.3,.92),(2.47,.86)],yn=.56,slf=.25,yt=.8,slr=.0,yc=.80,a0=2.02,a1=1.12,c0=-2.49,c1=-2.46,gRr=.10,gw0=.93,gw1=.82,roof=RR((0,1.92),(.6,1.95),(1,1.88)),seats=[.95],handles=[.72],crease=.004)
c=mk('furgao','van',**k);c.mir=0;c.rb=0;c.spokes=6;reg('furgao',c,[(1.80,.0),(.62,0),(-.62,0)],[WS]+side((1.04,1.32,1.12,1.32),hi=.70))
# coupé desportivo
c=mk('coupe','coupe',xf=2.22,xr=-2.18,W=.95,y0=.15,wr=.335,wf=1.34,wb=-1.24,Rf=.62,Rr=.40,nf=2.4,top=[(-2.2,.88),(-1.8,.93),(-1.2,.93),(-.3,.86),(.5,.83),(1.0,.82),(1.5,.765),(1.95,.63),(2.24,.52)],yn=.38,slf=.9,yt=.62,slr=.25,yc=.60,a0=1.08,a1=.14,c0=-1.78,c1=-.92,gw0=.83,gw1=.58,roof=RR((0,1.215),(.55,1.265),(1,1.215)),seats=[-.18],handles=[-.52],flare=.045,spokes=10,crease=.018,spoiler=1);reg('coupe',c,[(.86,.05),(-.52,-.02)],[WS,RW]+side((1.09,1.62,1.16,1.60),(1.65,1.90,1.63,1.76)))
# autocarro 11 m
k=dict(xf=5.5,xr=-5.5,W=1.26,y0=.30,wr=.48,wf=2.95,wb=-2.85,Rf=.35,Rr=.22,nf=4,nr=5,top=[(-5.52,1.12),(5.52,1.12)],yn=.8,slf=0,yt=.8,slr=0,yc=.7,a0=5.44,a1=5.30,c0=-5.46,c1=-5.42,gRf=.30,gRr=.2,gr=.12,gw0=1.235,gw1=1.16,roof=RR((0,2.98),(.5,3.0),(1,2.98)),seats=[4.2,2.6,1.6,.6,-.4,-1.4,-2.4,-3.4,-4.4],handles=[],crease=0,flare=.01)
c=mk('autocarro','bus',**k);c.mir=0;c.rb=0;c.plf=.3;c.plr=.3;c.spokes=8
n=7;reg('autocarro',c,[(4.9,0),(3.8,0)],[quad((-.05,.02),(.9,.02),(.9,.86),(-.05,.86)),quad((2.3,.35),(3.05,.35),(3.05,.8),(2.3,.8))]+side(*[(1.02+i*.14,1.15+i*.14,1.02+i*.14,1.15+i*.14) for i in range(n)],lo=.05,hi=.74))
def gz(a): return base64.b64encode(gzip.compress(np.ascontiguousarray(a).tobytes(),9)).decode()
def pack(M,cl=True):
    P=np.concatenate(M.P);N=np.concatenate(M.N);m=np.concatenate(M.M).astype(np.uint8);I=np.concatenate(M.I)
    # y cima, frente +z, esquerda +x
    P=np.c_[P[:,2],P[:,1],P[:,0]];N=np.c_[N[:,2],N[:,1],N[:,0]];I=I[:,::-1]
    key=np.c_[np.round(P*2500),np.round(N*60),m].astype(np.int32);_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);P,N,m=P[ix],N[ix],m[ix];I=inv.reshape(-1)[I]; I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
    g=(m[I[:,0]]==GLASS);I=np.r_[I[~g],I[g]]; assert len(P)<65536
    return dict(p=gz(np.round(P*5000).astype(np.int16)),n=gz(np.round(N*127).clip(-127,127).astype(np.int8)),m=gz(m),i=gz(I.astype(np.uint16)),o=int((~g).sum()*3),v=len(P),t=len(I))
if __name__=='__main__':
    out={}
    for n,c in T.items():
        hi=pack(build(c,True));lo=pack(build(c,False)); R=c.wr;w={'furgao':.21,'autocarro':.28,'coupe':.27}.get(n,.21)
        out[n]=dict(hi=hi,lo=lo,wh=pack(wheel(R,w,R*.70,c.spokes,40)),wl=pack(wheel(R,w,R*.70,5,9)),R=R,wf=c.wf,wb=c.wb,tw=c.W-w/2-.005,xf=c.xf,xr=c.xr,W=c.W,h=float(c.roof(.5)),pl=c.pl,H=float(c.H(1.2)),hood=float(c.H(c.xf-.4)))
        print(n,hi['v'],hi['t'],lo['t'],out[n]['wh']['t'],out[n]['wl']['t'])
    json.dump(out,open('pub/data/carros.json','w'),separators=(',',':'))
