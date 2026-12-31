import json,sys,numpy as np
sys.path.insert(0,'tools')
from ctx import KX,KY,LON0,LAT0
from shapely import wkt
from PIL import Image,ImageDraw
import warnings;warnings.filterwarnings('ignore')
x0,z0,x1,z1,S=map(float,sys.argv[1:6]);W,Hh=int((x1-x0)*S),int((z1-z0)*S)
im=Image.new('RGB',(W,Hh),(235,235,235));d=ImageDraw.Draw(im)
Q=lambda p:((p[0]-x0)*S,(p[1]-z0)*S)
def G(f):
    for l in open(f'data/{f}.json'):
        if l.strip():
            x=json.loads(l);g=wkt.loads(x['geometry'])
            import shapely
            g=shapely.transform(g,lambda a:np.c_[(a[:,0]-LON0)*KX,-(a[:,1]-LAT0)*KY])
            b=g.bounds
            if b[0]<x1 and b[2]>x0 and b[1]<z1 and b[3]>z0 and (b[2]-b[0])<900:yield x,g
g=json.load(open('pub/data/grafo.json'))
for e in g['edges']:
    if any(x0-20<p[0]<x1+20 and z0-20<p[2]<z1+20 for p in e['p']):
        P=[Q((p[0],p[2])) for p in e['p']]
        d.line(P,fill=(120,120,125),width=int(2*e['hw']*S),joint='curve')
        d.line(P,fill=(255,255,0),width=2)
        m=P[len(P)//2] if len(P)>2 else ((P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2);d.text(m,f"{e['c'][:4]} hw{e['hw']} p{e['pk']} o{e['o']}",fill=(200,0,0))
        d.ellipse([P[-1][0]-4,P[-1][1]-4,P[-1][0]+4,P[-1][1]+4],outline=(0,0,255))
for f,c in(('land_use',(60,170,60)),('infrastructure',(0,90,220)),('building',(150,90,60))):
    for x,q in G(f):
        if q.geom_type=='Polygon':
            if x.get('class')in('residential',):continue
            co=[Q(p) for p in q.exterior.coords];d.line(co,fill=c,width=2)
            if f!='building':
                print(x.get('class'),round(q.area),[[round(a,1),round(b,1)] for a,b in q.simplify(.2).exterior.coords[:-1]])
        elif q.geom_type=='Point' and f=='infrastructure':
            a=Q((q.x,q.y));d.text(a,x.get('class','')[:9],fill=c);d.ellipse([a[0]-3,a[1]-3,a[0]+3,a[1]+3],fill=c)
for x,q in G('segment'):
    if x.get('class')in('footway','steps','service','pedestrian','path') and q.geom_type=='LineString':d.line([Q(p) for p in q.coords],fill=(255,0,255),width=1);x.get('class')=='service' and print('serv',[[round(a,1),round(b,1)] for a,b in q.coords])
o=json.load(open('pub/data/objetos.json'));print({k:len(v) for k,v in o.items()})
for k in o:
    if k in('trees','arv','lamps','zeb','bench','sig','bus','pc','parks','park'):
        for t in o[k]:
            if isinstance(t[0],(int,float)) and x0<t[0]<x1 and z0<t[1]<z1:a=Q(t);d.text(a,k[:2],fill=(0,100,0))
for X in range(int(x0//10*10),int(x1),10):d.line([Q((X,z0)),Q((X,z1))],fill=(210,210,210));d.text(Q((X,z0)),str(X),fill=0)
for Z in range(int(z0//10*10),int(z1),10):d.line([Q((x0,Z)),Q((x1,Z))],fill=(210,210,210));d.text(Q((x0,Z)),str(Z),fill=0)
im.save('/tmp/planta.png')
