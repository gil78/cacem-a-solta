import json,collections as C,shapely
from ctx import *
L=lambda n:[json.loads(l) for l in open(f'data/{n}.json')]
nm=lambda x:(x.get('names') or {}).get('primary')
bb=shapely.box(*B)
print(C.Counter(round(x.get('num_floors') or 0) for x in L('building') if x.get('class')=='apartments' and shapely.from_wkt(x['geometry']).intersects(bb)))
for x in L('segment'):
  g=shapely.from_wkt(x['geometry'])
  if not g.intersects(bb): continue
  f=str(x.get('road_flags') or '')+str(x.get('rail_flags') or ''); lv=x.get('level_rules')
  if ('bridge' in f or 'tunnel' in f or lv) and (x['subtype']=='rail' or x['class'] in('motorway','trunk','primary','secondary','tertiary','residential','unclassified','service')):
    c=g.centroid; print(x['class'],x.get('subclass'),nm(x),[round(v) for v in P(c.x,c.y)],'len%d'%(g.length*1e5),f.replace('is_','')[:150],[(l['value'],l['between']) for l in lv or []])
ln=[x for x in L('segment') if x.get('speed_limits')][:2]; print(ln)
print(C.Counter(str((x.get('access_restrictions') or [{}])[0])[:160] for x in L('segment')).most_common(6))
