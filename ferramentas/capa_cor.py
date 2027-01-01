# Composição da capa: fundo desfocado, névoa com luzes azuis e vermelhas, figuras em contraluz, grão.
# python capa_cor.py base.png saida.jpg   (usa também base_1.png, sem figuras, e base_2.png, só figuras)
import sys,json,numpy as np
from PIL import Image,ImageFilter
L=lambda n:Image.open(n).convert('RGB');A=lambda i:np.asarray(i).astype(float)/255;n=sys.argv[1]
fg=L(n);bg=L(n.replace('.png','_1.png'));ch=A(L(n.replace('.png','_2.png')));W,H=fg.size
def bl(a,r):
    a=np.clip(a,0,1);I=lambda q:np.asarray(Image.fromarray((q*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
    return I(a)
m=1-np.clip((ch[...,1]-np.maximum(ch[...,0],ch[...,2]))*1.6,0,1);m=bl(m,.7);M=m[...,None]
y,x=np.mgrid[0:H,0:W];x=x/W;y=y/H;asp=W/H;g=lambda cx,cy,r:np.exp(-(((x-cx)*asp)**2+(y-cy)**2)/(2*r*r))[...,None]
AZ,VM,OR=np.array([.10,.25,1.0]),np.array([1.0,.07,.06]),np.array([1.0,.62,.30])
GX=float(sys.argv[3]) if len(sys.argv)>3 else .66
b=A(bg);b=bl(b,W/900);br=np.clip((b-.6)/.4,0,1);b=b*.62+bl(br,W/260)*.5+bl(br,W/50)*.7
b+=g(GX-.24,.55,.30)*AZ*.42+g(GX+.24,.55,.30)*VM*.42+g(GX,.60,.20)*OR*.30
b*=1-.72*np.clip((.42-x)/.30,0,1)[...,None]
# faróis
for fx,fy,d in json.load(open(n.replace('.png','.json'))):
    k=9/d;b+=g(fx,fy,.011*k)*np.array([1.5,1.45,1.3])+g(fx,fy,.045*k)*np.array([1,.86,.66])*.75+g(fx,fy,.16*k)*np.array([1,.75,.5])*.20
    b+=(np.exp(-np.abs(y-fy)/(.0035*k))*np.exp(-np.abs(x-fx)/(.07*k)))[...,None]*np.array([.9,.85,.8])*.5
f=A(fg);f=np.clip(f,0,1)**.80*1.12
# contraluz nas margens das figuras
d=W/260;rim=lambda dx,dy:np.clip(m-np.roll(np.roll(bl(m,d*.7),int(dx*d),1),int(dy*d),0),0,1)[...,None]
def rim2(dx,dy):
    r=rim(dx,dy);k=int(3*d);r[:,:k]=0;r[:,-k:]=0;return r
f+=rim2(1,.5)*AZ*1.15+rim2(-1,.5)*VM*1.15+rim2(0,1.2)*OR*.45
a=b*(1-M)+f*M
a+=bl(np.clip(a-.55,0,1),W/40)*.5
a+=(g(GX,.95,.28)*.05)*OR
l=(a@[.3,.59,.11])[...,None];a=l+(a-l)*1.08;a=np.clip(a,0,1);a=a*a*(3-2*a)*.5+a*.5
v=1-.55*np.clip(np.hypot((x-GX+.05)*1.05,(y-.5)*.95)*1.3-.3,0,1);v*=1-.5*np.clip((y-.82)/.18,0,1);a*=v[...,None]
a+=np.random.default_rng(3).normal(0,.014,(H,W,1))
Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(sys.argv[2],quality=84,optimize=True,progressive=True)
