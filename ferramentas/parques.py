# Parques infantis, jardins e campos registados no OpenStreetMap (via Overture land_use) -> pub/data/parques.json
import json
from shapely import wkt
from ctx import P
o=[]
T={'playground':'infantil','park':'jardim','pitch':'campo'}
for l in open('data/land_use.json'):
    q=json.loads(l);c=q.get('class')
    if c not in T:continue
    g=wkt.loads(q['geometry'])
    if g.geom_type=='MultiPolygon':g=max(g.geoms,key=lambda a:a.area)
    if g.geom_type!='Polygon':continue
    p=[[round(v,1) for v in P(*a[:2])] for a in g.exterior.coords[:-1]]
    x=sum(a[0] for a in p)/len(p);z=sum(a[1] for a in p)/len(p)
    if abs(x)>1235 or not -1035<z<945:continue
    n=q.get('names') or {};o.append(dict(t=T[c],n=n.get('primary') if isinstance(n,dict) else None,s=dict(map(tuple,q.get('source_tags') or [])).get('sport'),p=p))
json.dump(o,open('pub/data/parques.json','w'),ensure_ascii=False,separators=(',',':'));print(len(o),sum(q['t']=='infantil' for q in o))
