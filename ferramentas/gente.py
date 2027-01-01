import numpy as np,json
from skimage.measure import marching_cubes
from cars import gz
def sm(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def cap(P,a,b,r1,r2,sq=(1,1,1)):
    a=np.array(a,float);b=np.array(b,float);s=np.array(sq,float);p=(P-a)/s;d=(b-a)/s;t=np.clip((p@d)/(d@d),0,1);return (np.linalg.norm(p-t[...,None]*d,axis=-1)-(r1+(r2-r1)*t))*s.min()
def ell(P,c,r): r=np.array(r,float);q=(P-np.array(c))/r;l=np.linalg.norm(q,axis=-1);return (l-1)*r.min()
# materiais: 0 pele 1 camisola 2 calças 3 sapatos 4 cabelo 5 olhos 6 lábios
def corpo(f,v=.021):
    sh=.172 if f else .195;wa=.121 if f else .135;hp=.129 if f else .125
    G=np.stack(np.meshgrid(np.arange(-.46,.46,v),np.arange(-.02,1.60,v),np.arange(-.2,.28,v),indexing='ij'),-1)
    def parts(P):
        o={}
        t=cap(P,(0,1.02,0),(0,1.33,-.01),wa,sh*.80,(1,1,.68)); t=sm(t,cap(P,(-sh*.78,1.405,-.01),(sh*.78,1.405,-.01),.068,.068),.07)
        if f: t=sm(t,np.minimum(ell(P,(-.066,1.275,.064),(.066,.072,.048)),ell(P,(.066,1.275,.064),(.066,.072,.048))),.04)
        o[1]=t; h=cap(P,(-.055,.95,0),(.055,.95,0),hp,hp,(1,1,.85)); 
        leg=9.;fe=9.;arm=9.;hand=9.
        for s in(-1,1):
            leg=np.minimum(leg,sm(cap(P,(s*.085,.92,0),(s*.095,.50,.01),.088,.062),cap(P,(s*.095,.50,.01),(s*.10,.09,-.012),.063,.048),.03))
            fe=np.minimum(fe,sm(cap(P,(s*.10,.05,-.03),(s*.108,.036,.14),.05,.042,(1,.8,1)),cap(P,(s*.10,.05,-.02),(s*.10,.10,-.015),.05,.05),.03))
            a=sm(cap(P,(s*(sh+.0),1.405,-.01),(s*(sh+.055),1.13,-.015),.054,.043),cap(P,(s*(sh+.055),1.13,-.015),(s*(sh+.07),.90,.025),.041,.029),.02);arm=np.minimum(arm,a)
            q=sm(cap(P,(s*(sh+.071),.885,.03),(s*(sh+.068),.80,.045),.036,.028,(.62,1,1.1)),cap(P,(s*(sh+.062),.86,.05),(s*(sh+.045),.81,.075),.014,.011),.012);hand=np.minimum(hand,q)
        o[2]=sm(h,leg,.05);o[3]=fe;o[9]=arm;o[0]=np.minimum(hand,cap(P,(0,1.40,-.012),(0,1.54,.005),.055,.05)); return o
    o=parts(G); D=o[1];D=sm(D,o[2],.03);D=sm(D,o[9],.03);D=np.minimum(D,o[3]-.0);D=sm(D,o[0],.012)
    V,I,_,_=marching_cubes(D,0,spacing=(v,)*3);V+=[-.46,-.02,-.2]
    e=.004;F=lambda P:(lambda o:sm(np.minimum(sm(sm(o[1],o[2],.03),o[9],.03),o[3]),o[0],.012))(parts(P))
    for _ in range(3):
        g=np.stack([(F(V+np.eye(3)[k]*e)-F(V-np.eye(3)[k]*e))/(2*e) for k in range(3)],-1);g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9;V-=g*F(V)[:,None]*.8
    o=parts(V);m=np.full(len(V),1); d=np.stack([o[1],o[2],o[3],o[0]],-1);best=d.argmin(1);m=np.array([1,2,3,0])[best]; ar=o[9]<np.minimum(d.min(1),.004);m[ar]=np.where(V[ar][:,1]>(1.22 if f else 1.2),1,0);m[(V[:,1]<.105)&(m==2)]=3
    m[(m==1)&(V[:,1]<.99)&~ar]=2; m[(m==2)&(V[:,1]>1.0)&~ar]=1
    nk=(V[:,1]>1.455)&(np.abs(V[:,0])<.075);m[nk]=0
    s=np.sign(V[:,0]);x=np.abs(V[:,0]);y=V[:,1]
    isarm=ar|((m==0)&(y<1.3)&(x>sh)); isleg=(y<1.0)&~isarm
    tp=np.where(isarm,2,np.where(isleg,1,0));w1=np.where(isarm,1,np.where(isleg,np.clip((.99-y)/.16,0,1),0));w2=np.where(isarm,np.clip((1.18-y)/.10,0,1),np.where(isleg,np.clip((.56-y)/.12,0,1),0))
    near=(~isarm)&(x>sh*.86)&(y>1.28);tp=np.where(near,2,tp);w1=np.where(near,np.clip((x-sh*.80)/.05,0,1)*.7,w1)
    return V,g,I,m,s,tp,w1,w2
def cabeca(f,v=.0088):
    G=np.stack(np.meshgrid(np.arange(-.14,.14,v),np.arange(1.38 if f else 1.46,1.84,v),np.arange(-.17,.17,v),indexing='ij'),-1);y0=1.38 if f else 1.46
    def skin(P):
        d=ell(P,(0,1.665,-.005),(.076,.105,.093));d=sm(d,ell(P,(0,1.60,.022),(.053,.056,.062)),.04);d=sm(d,cap(P,(0,1.665,.088),(0,1.632,.104),.008,.014),.014);d=sm(d,np.minimum(ell(P,(-.076,1.655,-.005),(.012,.03,.02)),ell(P,(.076,1.655,-.005),(.012,.03,.02))),.008);d=sm(d,cap(P,(-.03,1.685,.079),(.03,1.685,.079),.011,.011),.014);d=np.maximum(d,-np.minimum(ell(P,(-.031,1.664,.096),(.017,.011,.02)),ell(P,(.031,1.664,.096),(.017,.011,.02))));d=sm(d,np.minimum(ell(P,(-.043,1.636,.052),(.020,.018,.024)),ell(P,(.043,1.636,.052),(.020,.018,.024))),.022) # maçãs do rosto
        d=sm(d,ell(P,(0,1.563,.062),(.022,.017,.020)),.016) # queixo
        d=sm(d,np.minimum(ell(P,(-.0125,1.634,.095),(.0085,.0075,.0100)),ell(P,(.0125,1.634,.095),(.0085,.0075,.0100))),.006) # asas do nariz
        d=sm(d,cap(P,(-.014,1.6125,.0855),(.014,1.6125,.0855),.0058,.0058),.005);d=sm(d,cap(P,(-.012,1.6005,.0850),(.012,1.6005,.0850),.0066,.0066),.005) # lábios
        d=sm(d,np.minimum(cap(P,(-.044,1.676,.078),(-.018,1.6765,.088),.0045,.0045),cap(P,(.044,1.676,.078),(.018,1.6765,.088),.0045,.0045)),.004) # pálpebras
        return d
    def hair(P):
        d=ell(P,(0,1.690,-.016),(.086,.100,.100));cut=(P[...,2]-.055)*.9+(1.700-P[...,1])*1.25;d=np.maximum(d,cut*.7 if not f else np.maximum(P[...,2]-.062,(1.71-P[...,1])*.6+(P[...,2]-.03)*.9)*.8)
        if f: d=sm(d,cap(P,(0,1.66,-.075),(0,1.44,-.09),.07,.055,(1,1,.55)),.03)
        return d
    eye=lambda P:np.minimum(ell(P,(-.031,1.664,.075),(.0145,)*3),ell(P,(.031,1.664,.075),(.0145,)*3))
    F=lambda P:np.minimum(np.minimum(skin(P),hair(P)),eye(P))
    V,I,_,_=marching_cubes(F(G),0,spacing=(v,)*3);V+=[-.14,y0,-.17];e=.002
    for _ in range(3): g=np.stack([(F(V+np.eye(3)[k]*e)-F(V-np.eye(3)[k]*e))/(2*e) for k in range(3)],-1);g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9;V-=(g*F(V)[:,None]*.8).clip(-.006,.006)
    d=np.stack([skin(V),hair(V),eye(V)],-1);m=np.array([0,4,0])[d.argmin(1)]
    n=len(V);return V,g,I,m,np.sign(V[:,0]),np.zeros(n),np.zeros(n),np.zeros(n)
out={}
for nome,f,vc,vk in(('h',0,.021,.0088),('m',1,.021,.0088),('hl',0,.046,.020),('ml',1,.046,.020),('hx',0,.066,.036),('mx',1,.066,.036)): # *l = versão leve para longe
    A=corpo(f,vc);B=cabeca(f,vk);n=len(A[0]);c=[np.concatenate([a,b+(n if k==2 else 0)]) for k,(a,b) in enumerate(zip(A,B))];V,N,I,m,s,tp,w1,w2=c
    t=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]);b=(t*N[I].mean(1)).sum(1)<0;I[b]=I[b][:,::-1]
    out[nome]=dict(p=gz(np.round(V*5000).astype(np.int16)),n=gz(np.round(N*127).clip(-127,127).astype(np.int8)),i=gz(I.astype(np.uint16)),a=gz(np.c_[m,np.where(s<0,0,255),tp,np.round(w1*255),np.round(w2*255),m*0,m*0,m*0].astype(np.uint8)),sh=.172 if f else .195);print(nome,len(V),len(I))
json.dump(out,open('pub/data/gente.json','w'),separators=(',',':'))
