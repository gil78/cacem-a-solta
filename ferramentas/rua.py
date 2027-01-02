# Semáforos e paragens de autocarro registados no OpenStreetMap (via Overture infrastructure) -> pub/data/rua.json
import json,os,sys
sys.path.insert(0,os.path.dirname(__file__))
from shapely import wkt
from ctx import P
sig,cru,par=[],[],[]
for l in open('data/infrastructure.json'):
    q=json.loads(l);t=dict(map(tuple,q.get('source_tags') or []));c=q['class']
    if 'POINT' not in q['geometry']:continue
    x,z=(round(v,1) for v in P(*wkt.loads(q['geometry']).coords[0]))
    if abs(x)>1235 or not -1035<z<945:continue
    if c=='traffic_signals':sig.append([x,z,{'forward':1,'backward':-1}.get(t.get('traffic_signals:direction'),0),int(t.get('crossing')=='traffic_signals')])
    elif t.get('crossing')=='traffic_signals':cru.append([x,z])
    elif c=='bus_stop' and 'SEM SERVI' not in t.get('note',''):
        n=(q.get('names') or {}).get('primary') or ''
        par.append([x,z,n,{'yes':1,'no':0}.get(t.get('shelter'),2),{'yes':1,'no':0}.get(t.get('bench'),2),int(t.get('bin')=='yes'),t.get('route_ref','').replace(';',' '),int(t.get('level','0') or 0) if t.get('level','0').lstrip('-').isdigit() else 0])
json.dump(dict(sig=sig,cru=cru,par=par),open('pub/data/rua.json','w'),ensure_ascii=False,separators=(',',':'))
import collections
print(len(sig),len(cru),len(par),collections.Counter(p[3] for p in par),collections.Counter(p[7] for p in par),len({p[2] for p in par}),sum(not p[2] for p in par),sum(bool(p[6]) for p in par),max((p[2] for p in par),key=len));print([p for p in par if p[7]or not p[2]])
