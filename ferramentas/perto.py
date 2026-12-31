import json,sys,os
sys.path.insert(0,'tools')
from ctx import KX,KY,LON0,LAT0
from shapely.geometry import shape,box
from shapely.ops import transform
B=box(*map(float,sys.argv[1:5]))
def it(f):
    t=open('data/'+f).read()
    try:
        d=json.loads(t);return d if isinstance(d,list) else d.get('features',[])
    except Exception:return [json.loads(l) for l in t.splitlines() if l.strip()]
from shapely import wkt
for f in('infrastructure.json','place.json','segment.json','land_use.json','land.json','building.json','water.json'):
    L=it(f)
    for x in L:
        g=x.get('geometry')
        try:g=shape(g) if isinstance(g,dict) else wkt.loads(g)
        except Exception:
            try:
                from shapely import wkb;g=wkb.loads(g,hex=True)
            except Exception:print(f,list(x)[:9],str(g)[:80]);break
        q=transform(lambda a,b,z=None:((a-LON0)*KX,-(b-LAT0)*KY),g)
        if not q.intersects(B):continue
        p=x.get('properties',x);c=q.centroid
        nm=(p.get('names') or {});nm=nm.get('primary') if isinstance(nm,dict) else nm
        print(f[:6],q.geom_type,round(c.x),round(c.y),round(q.area or q.length),nm,p.get('class'),p.get('subtype'),p.get('subclass') or p.get('basic_category'),p.get('num_floors'),str(p.get('source_tags') or '')[:200])
