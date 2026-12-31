import numpy as np, math
from PIL import Image,ImageDraw,ImageFilter,ImageFont
from scipy.ndimage import gaussian_filter,zoom
rng=np.random.default_rng(5); Z=512; SS=2; N=Z*SS
def noise(n,sig,seed=None):
    r=np.random.default_rng(seed) if seed is not None else rng
    a=gaussian_filter(r.standard_normal((n,n)),sig,mode='wrap');return (a-a.mean())/a.std()
def fbm(n,seed,base=64,oct=5):
    o=np.zeros((n,n));a=1
    for k in range(oct): o+=a*noise(n,base/2**k,seed+k);a*=.55
    return o/o.std()
class T:
    def __init__(s,col=(255,255,255),mask=255,rough=225):
        s.a=Image.new('RGB',(N,N),col);s.h=Image.new('L',(N,N),128);s.r=Image.new('L',(N,N),rough);s.m=Image.new('L',(N,N),mask);s.g=Image.new('L',(N,N),0)
        s.D=[ImageDraw.Draw(i) for i in(s.a,s.h,s.r,s.m,s.g)]
    def rect(s,x0,y0,x1,y1,col,h=128,r=225,m=0,g=0):   # metros: módulo 3.2x3.0, y de baixo
        b=[x0/3.2*N,(1-y1/3)*N,x1/3.2*N-1,(1-y0/3)*N-1]
        if b[2]<=b[0] or b[3]<=b[1]: return
        for d,v in zip(s.D,(col,h,r,m,g)): d.rectangle(b,fill=v)
ALU=(214,216,216);DK=(38,44,50)
def glass(t,x0,y0,x1,y1,cur=0,seed=0):
    r=np.random.default_rng(seed); t.rect(x0,y0,x1,y1,(46,54,60),100,18,0,255)
    if cur:
        n=int((x1-x0)/.07);c=[(222,216,204),(205,196,178),(226,224,220),(186,170,150)][cur%4]
        w=(x1-x0)*(.5 if cur>4 else 1)
        for i in range(n):
            a=x0+i*w/n;k=.72+.28*abs(math.sin(i*1.7+seed)); t.rect(a,y0,a+w/n+.005,y1,tuple(int(v*k*.8) for v in c),100,60,0,200)
def shutter(t,x0,y0,x1,y1,col=(206,204,198)):
    y=y0;i=0
    while y<y1-.01:
        t.rect(x0,y,x1,min(y1,y+.045),col,112,150,0);t.rect(x0,y,x1,min(y1,y+.010),tuple(int(v*.66) for v in col),100,170,0);y+=.045
def frame(t,x0,y0,x1,y1,w=.05,col=ALU,mull=1,h=118):
    for b in((x0,y0,x1,y0+w),(x0,y1-w,x1,y1),(x0,y0,x0+w,y1),(x1-w,y0,x1,y1)): t.rect(*b,col,h,90)
    for i in range(1,mull+1): x=x0+(x1-x0)*i/(mull+1);t.rect(x-w/2,y0,x+w/2,y1,col,h,90)
def window(t,x0,y0,x1,y1,sh=.3,cur=0,seed=0,mull=1,sill=True,surround=None,fc=ALU):
    if surround: t.rect(x0-.12,y0-.12,x1+.12,y1+.12,surround,142,200)
    t.rect(x0-.02,y0-.02,x1+.02,y1+.02,(90,88,84),96,220)
    glass(t,x0,y0,x1,y1,cur,seed); frame(t,x0,y0,x1,y1,.05,fc,mull,108)
    if sh>0: shutter(t,x0,y1-(y1-y0)*sh,x1,y1)
    if sill: t.rect(x0-.08,y0-.09,x1+.08,y0-.01,(212,206,194),158,180)
def shopw(t,seed,door=1):
    r=np.random.default_rng(seed); t.rect(0,0,3.2,3,(150,146,140),128,200); t.rect(.08,.28,3.12,2.35,(30,34,38),100,14,0,255)
    for i in range(16):
        x=r.uniform(.2,2.8);c=tuple(int(v) for v in r.integers(60,230,3));t.rect(x,.35+r.choice([0,.5,1.0]),x+r.uniform(.1,.35),.6+r.choice([0,.5,1.0])+r.uniform(0,.2),tuple(int(v*.6) for v in c),100,20,0,230)
    frame(t,.08,.28,3.12,2.35,.06,(70,72,74),0);
    if door: t.rect(1.9,.05,2.95,2.3,(28,32,36),98,14,0,255);frame(t,1.9,.05,2.95,2.3,.07,(70,72,74),0);t.rect(2.05,.95,2.09,1.35,(200,200,200),140,60)
    t.rect(0,2.4,3.2,2.98,(236,236,232),150,130,255)
Lr=[]
def add(f):
    t=T();f(t);Lr.append(t);return len(Lr)-1
W_=lambda **k:(lambda t:window(t,.75,.95,2.45,2.3,**k))
add(lambda t:None)                                  #0
add(W_(sh=.35,cur=1,seed=1))                        #1
add(W_(sh=.12,cur=2,seed=2))                        #2
add(W_(sh=1,seed=3))                                #3
add(lambda t:[window(t,a,.95,a+.85,2.3,sh=s,cur=c,seed=c,mull=0) for a,s,c in((.45,.5,1),(1.9,.15,3))]) #4
def marq(t,cur,seed,col=ALU):
    t.rect(0,.98,3.2,2.72,(100,100,100),110,200)
    for i in range(4):
        x=.02+i*.79; glass(t,x,1.0,x+.79,2.7,cur if (i+seed)%3 else 0,seed+i); frame(t,x,1.0,x+.79,2.7,.05,col,0,132)
        t.rect(x,2.2,x+.79,2.25,col,132,90)
    t.rect(0,2.72,3.2,3,(255,255,255),134,220,255)
add(lambda t:marq(t,1,1))                           #5
add(lambda t:(marq(t,3,4),[shutter(t,.02+.79*k,1.7,.79+.79*k,2.68,(228,226,218)) for k in(0,2)])) #6
def balc(t,sh,seed):
    t.rect(.0,0,3.2,2.75,(196,192,184),92,220,170); window(t,.55,.05,2.65,2.3,sh=sh,cur=2,seed=seed,sill=False)
add(lambda t:balc(t,.45,7))                         #7
add(lambda t:balc(t,.05,8))                         #8
add(lambda t:window(t,1.25,1.4,1.95,2.2,sh=.25,cur=2,seed=9,mull=0)) #9
def past(t):
    for i in range(32):
        for j in range(30):
            k=rng.uniform(.86,1.0);t.rect(i*.1,j*.1,i*.1+.094,j*.1+.094,tuple(int(255*k) for _ in range(3)),134,120,255)
    window(t,.75,.95,2.45,2.3,sh=.4,cur=4,seed=10)
add(past)                                           #10
def stair(t):
    for i in range(5):
        for j in range(14): t.rect(1.05+i*.22,.1+j*.2,1.05+i*.22+.2,.1+j*.2+.18,(150,176,180),130,40,0,170)
add(stair)                                          #11
add(lambda t:shopw(t,21));add(lambda t:shopw(t,33,0)) #12 13
def ent(t):
    t.rect(0,0,3.2,2.55,(172,160,146),134,90); t.rect(.6,0,2.6,2.4,(44,46,48),96,30,0,200); frame(t,.6,.02,2.6,2.4,.08,(120,92,64),1,112); t.rect(.18,1.2,.42,1.7,(190,190,192),140,70)
add(ent)                                            #14
def gar(t):
    t.rect(.2,0,3.0,2.4,(170,172,170),104,140)
    for i in range(12): t.rect(.2,i*.2,3.0,i*.2+.02,(120,122,120),92,160)
add(gar)                                            #15
def stone(t):
    for j in range(6):
        for i in range(5):
            k=rng.uniform(.8,1.02);o=.32*(j%2);t.rect(i*.8-o,j*.5,i*.8-o+.785,j*.5+.485,(int(176*k),int(166*k),int(150*k)),136,190)
    window(t,.8,1.1,2.4,2.3,sh=.6,seed=16);
    for i in range(11): t.rect(.82+i*.155,1.1,.84+i*.155,2.3,(60,60,60),165,120)
add(stone)                                          #16
add(lambda t:window(t,1.0,.85,2.2,2.2,sh=.3,cur=2,seed=17,surround=(206,198,182),fc=(240,240,238))) #17
def door(t):
    t.rect(.95,0,2.25,2.35,(206,198,182),144,200);t.rect(1.1,0,2.1,2.2,(96,40,34),104,120)
    for a in(1.18,1.64):
        for b in(.15,1.2): t.rect(a,b,a+.38,b+.8,(80,32,28),94,120)
add(door)                                           #18
def corr(t):
    for i in range(32): t.rect(i*.1,0,i*.1+.05,3,(226,226,226),150,130,255);t.rect(i*.1+.05,0,i*.1+.1,3,(206,206,206),118,130,255)
add(corr)                                           #19
add(lambda t:(corr(t),glass(t,.1,1.3,3.1,2.5,0,3),frame(t,.1,1.3,3.1,2.5,.06,ALU,3))) #20
add(lambda t:(glass(t,.05,1.0,3.15,2.5,2,22),frame(t,.05,1.0,3.15,2.5,.07,(236,236,236),3),t.rect(.05,1.95,3.15,2.0,(236,236,236),120,90))) #21
add(lambda t:(glass(t,0,.6,3.2,2.9,0,5),frame(t,0,.6,3.2,2.9,.04,(60,62,64),1),t.rect(0,0,3.2,.6,(58,66,72),120,30))) #22
def brick(t):
    for j in range(20):
        for i in range(9): k=rng.uniform(.82,1.05);o=.18*(j%2);t.rect(i*.36-o,j*.15,i*.36-o+.345,j*.15+.138,tuple(int(255*min(1,k)) for _ in range(3)),138,200,255)
add(brick)                                          #23
def roll(t):
    t.rect(0,0,3.2,3,(150,146,140),128,200);t.rect(0,2.4,3.2,2.98,(236,236,232),150,130,255)
    for i in range(24): t.rect(.1,.05+i*.095,3.1,.05+i*.095+.085,(168,170,172),118+(i%2)*6,120)
    r=np.random.default_rng(9); d=t.D[0]
    for _ in range(5):
        c=tuple(int(v) for v in r.choice([[214,60,70],[40,120,190],[240,190,50],[40,160,120],[30,30,34]])); p=[(r.uniform(.1,.9)*N,r.uniform(.35,.9)*N)]
        for k in range(7): p.append((min(.95*N,max(.05*N,p[-1][0]+r.uniform(-.18,.18)*N)),min(.93*N,max(.3*N,p[-1][1]+r.uniform(-.16,.16)*N))))
        d.line(p,fill=c,width=22,joint='curve')
add(roll)                                           #24
alb=[];mrn=[]
grime=fbm(N,50,90); fine=noise(N,1.1,60)
for i,t in enumerate(Lr):
    a=np.array(t.a).astype(float); m=np.array(t.m).astype(float)/255; g=np.array(t.g)/255.
    k=1+(grime*.022+fine*.022)*(1-g); 
    yy=np.linspace(0,1,N)[:,None]; hh=np.array(t.h).astype(float)
    ao=np.clip((gaussian_filter(hh,14)-hh)/60,0,.55); k=k*(1-ao*.9)
    a=np.clip(a*k[...,None],0,255); hh=hh+fine*2.2*(1-g)+grime*.6*(1-g)
    hs=gaussian_filter(hh,1.2); gx=np.roll(hs,-1,1)-np.roll(hs,1,1);gy=np.roll(hs,-1,0)-np.roll(hs,1,0)
    nx=np.clip(127.5-gx*3.2,0,255);ny=np.clip(127.5+gy*3.2,0,255)
    d=lambda q:np.array(Image.fromarray(np.clip(q,0,255).astype(np.uint8)).resize((Z,Z),Image.LANCZOS))
    alb.append(np.dstack([d(a),d(m*255)])); mrn.append(np.dstack([d(nx),d(ny),d(np.array(t.r).astype(float)+fine*5*(1-g)),d(g*255)]))
# atlas: rgb e alfa separados (evita pré-multiplicação no canvas)
def atlas(im,c): return Image.fromarray(np.concatenate(im,0)[...,:3] if c==3 else np.concatenate(im,0)[...,3])
def grid(L_,ch):
    G=5;R=math.ceil(len(L_)/G);o=np.zeros((R*Z,G*Z,3 if ch=='rgb' else 1),np.uint8)
    for i,l in enumerate(L_): o[i//G*Z:(i//G+1)*Z,i%G*Z:(i%G+1)*Z]=l[...,:3] if ch=='rgb' else l[...,3:]
    return Image.fromarray(o if ch=='rgb' else o[...,0])
grid(alb,'rgb').save('pub/tex/fac_a.jpg',quality=88);
al=np.array(grid(alb,'a'));gl=np.array(grid(mrn,'a')); Image.fromarray(np.dstack([al,gl,al*0])).save('pub/tex/fac_m.png',optimize=True)
grid(mrn,'rgb').save('pub/tex/fac_n.jpg',quality=92,subsampling=0)
print('camadas',len(Lr))
# ---------- chão
S=1024
def sv(name,a,h,st,q=86):
    gx=np.roll(h,-1,1)-np.roll(h,1,1);gy=np.roll(h,-1,0)-np.roll(h,1,0)
    n=np.dstack([-gx*st,gy*st,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(f'pub/tex/{name}.jpg',quality=q);Image.fromarray(((n*.5+.5)*255).astype(np.uint8)).save(f'pub/tex/{name}_n.jpg',quality=90)
f1=fbm(S,1,200);f2=noise(S,1.0,2);f3=noise(S,2.2,3)
# asfalto (8 m)
ag=(noise(S,.8,4)>1.1).astype(float); a=np.dstack([82+f1*4+f2*8+ag*24]*3)*np.array([1.02,1.0,.975])
cr=np.abs(fbm(S,31,120,4));crk=np.clip(1-cr/.018,0,1)*(fbm(S,41,160,3)>.55); a-=crk[...,None]*42
pt=(fbm(S,91,150,2)>1.75);a-=gaussian_filter(pt.astype(float),1.5)[...,None]*17
sv('asfalto',a,f2*.6+ag*1.1-crk*4,.32)
# calçada portuguesa (2 m, cubos de calcário ~9cm) com voronoi em grelha perturbada
def cubes(n,jit,seed,diag=False):
    r=np.random.default_rng(seed);px=(np.arange(n)[None,:]+.5+r.uniform(-jit,jit,(n,n)));py=(np.arange(n)[:,None]+.5+r.uniform(-jit,jit,(n,n)))
    yy,xx=np.mgrid[0:S,0:S]/S*n;d1=np.full((S,S),9.);d2=np.full((S,S),9.);idm=np.zeros((S,S),int);ci=np.floor(xx).astype(int);cj=np.floor(yy).astype(int)
    for dj in(-1,0,1):
        for di in(-1,0,1):
            i=(ci+di);j=(cj+dj);wx=px[j%n,i%n]+(i-i%n);wy=py[j%n,i%n]+(j-j%n);d=np.maximum(np.abs(xx-wx),np.abs(yy-wy))*.75+.25*np.hypot(xx-wx,yy-wy)
            m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));idm=np.where(m,(j%n)*n+i%n,idm);d1=np.where(m,d,d1)
    return d2-d1,idm
e,idm=cubes(22,.17,7); r=np.random.default_rng(3).uniform(-1,1,22*22)[idm]; top=np.clip(e/.16,0,1)**.6
a=np.array([203,197,184])*(1+r[...,None]*.075+f2[...,None]*.02+f1[...,None]*.02)*(0.50+.5*top[...,None]);sv('calcada',a,gaussian_filter(top,1)*5+r*.5,.8)
e,idm=cubes(16,.12,8);r=np.random.default_rng(4).uniform(-1,1,256)[idm];top=np.clip(e/.16,0,1)**.6
a=np.array([128,126,124])*(1+r[...,None]*.13+f2[...,None]*.05)*(.5+.5*top[...,None]);sv('cubos',a,gaussian_filter(top,1)*6+r,.8)
# relva / mato / terra / betão
bl=np.zeros((S,S));im=Image.new('RGB',(S,S),(62,74,32));d=ImageDraw.Draw(im);hi=Image.new('L',(S,S),40);dh=ImageDraw.Draw(hi);r=np.random.default_rng(6)
for i in range(26000):
    x,y=r.uniform(0,S,2);l=r.uniform(8,26);t=r.uniform(0,6.28);k=r.uniform(.55,1.25);c=(int((88+r.uniform(-14,34))*k),int((112+r.uniform(-8,14))*k),int(42*k))
    for ox in(-S,0,S):
        for oy in(-S,0,S):
            if -30<x+ox<S+30 and -30<y+oy<S+30: q=[(x+ox,y+oy),(x+ox+math.cos(t)*l,y+oy+math.sin(t)*l)];d.line(q,fill=c,width=2);dh.line(q,fill=int(60+k*110),width=2)
g=np.array(im).astype(float)*(1+f1[...,None]*.06);sv('relva',g,np.array(hi)/255*6,.35)
dry=np.array(im).astype(float).mean(2,keepdims=True)*np.array([1.62,1.42,.86]);mx=np.clip(.55+fbm(S,71,90)*.4,0,1)[...,None];sv('mato',dry*mx+g*(1-mx)*.95,np.array(hi)/255*6,.35)
a=np.array([168,162,152])*(1+f1[...,None]*.035+f2[...,None]*.035-(crk*.25)[...,None]);
gl=np.zeros((S,S));
for k in range(0,S,256): gl[k:k+4]=1;gl[:,k:k+4]=1
sv('betao',a*np.array([1.0,.975,.93]),f2*.8,.4)
# telha lusa (canudo): 2.4 m, 12 colunas x 8 filas
yy,xx=np.mgrid[0:S,0:S]/S; u=xx*12%1;v=yy*8%1; prof=np.abs(np.sin(u*np.pi))**.7; prof=np.where(u<.5,prof,prof*.96); id_=(np.floor(yy*8)*12+np.floor(xx*12)).astype(int);r=np.random.default_rng(8).uniform(-1,1,97)[id_%97]
sh=(.55+.45*prof)*(.62+.38*np.clip(v/.10,0,1)); a=np.dstack([188+r*20,104+r*17,72+r*13])*(1+f1[...,None]*.09+f2[...,None]*.03)*sh[...,None]; a=np.where((fbm(S,81,30)>1.5)[...,None],a*.78+np.array([20,22,14]),a)
sv('telha',a,prof*22-(1-np.clip(v/.10,0,1))*7,.35)
# balastro
e,idm=cubes(30,.34,9);r=np.random.default_rng(5).uniform(-1,1,900)[idm];top=np.clip(e/.3,0,1);sv('balastro',np.array([132,122,112])*(1+r[...,None]*.25)*(.35+.65*top[...,None]),gaussian_filter(top,1)*7+r*2,.7)
# ruído utilitário
Image.fromarray(np.dstack([np.clip(128+fbm(512,k,90,5)*44,0,255) for k in(200,300,400)]).astype(np.uint8)).save('pub/tex/ruido.jpg',quality=88)
# folhas (rgba)
def leaf(name,col,n,size,shape,seed):
    Q=512;im=Image.new('RGBA',(Q*2,Q*2),(*[int(c*.7) for c in col],0));d=ImageDraw.Draw(im);r=np.random.default_rng(seed);C=Q
    for i in range(7):
        t=r.uniform(0,6.28);d.line([(C,C),(C+math.cos(t)*Q*.75,C+math.sin(t)*Q*.75)],fill=(74,60,44,255),width=7)
    for i in range(n):
        rr=Q*.88*math.sqrt(r.uniform(0,1));t=r.uniform(0,6.28);x=C+rr*math.cos(t);y=C+rr*math.sin(t);k=r.uniform(.55,1.25)*(1.1-.3*i/n if False else 1);a=r.uniform(0,6.28);c=tuple(int(min(255,v*k+r.uniform(-6,6))) for v in col)+(255,)
        L_=size*r.uniform(.7,1.25);w=L_*shape
        p=[(x+math.cos(a)*L_*s-math.sin(a)*w*q,y+math.sin(a)*L_*s+math.cos(a)*w*q) for s,q in((-1,0),(-.45,.8),(.2,.75),(1,0),(.2,-.75),(-.45,-.8))];d.polygon(p,fill=c)
        d.line([p[0],p[3]],fill=tuple(int(v*.8) for v in c[:3])+(255,),width=2)
    im=im.resize((Q,Q),Image.LANCZOS);arr=np.array(im);m=arr[...,3]>30
    from scipy.ndimage import distance_transform_edt as E_
    _,ii=E_(~m,return_indices=True);arr[...,:3]=arr[...,:3][ii[0],ii[1]];Image.fromarray(arr).save(f'pub/tex/{name}.png',optimize=True)
leaf('f_platano',(104,138,54),620,34,.62,1);leaf('f_oliveira',(116,130,92),900,26,.24,2);leaf('f_pinheiro',(66,96,48),2300,34,.05,3);leaf('f_eucalipto',(104,124,88),800,36,.17,4);leaf('f_mato',(96,112,52),900,24,.4,5)
