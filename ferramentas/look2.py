import json,collections as C
L=lambda n:[json.loads(l) for l in open(f'data/{n}.json')]
nm=lambda x:(x.get('names') or {}).get('primary')
import shapely
def c(x): p=shapely.from_wkt(x['geometry']).centroid; return round(p.x,4),round(p.y,4)
want=['Cacém','Mercado','Lavadouro','Terminal','Bombeiros','Igreja','Capela','Domingos','Largo','Escola Secund','Shopping','Anta','Casa da Mar']
for n in ['building','land_use','infrastructure']:
  for x in L(n):
    if nm(x) and any(w in nm(x) for w in want): print(n[:5],nm(x),c(x),x.get('class'),x.get('num_floors'))
# street names near centre
S=C.Counter()
for x in L('segment'):
  a,b=c(x)
  if -9.31<a<-9.285 and 38.758<b<38.776 and nm(x): S[nm(x)]+=1
print(len(S),S.most_common(120))
print([ (nm(x),c(x),x['class']) for x in L('segment') if x['subtype']=='rail'])
print(C.Counter(round(x.get('num_floors') or 0) for x in L('building') if -9.31<c(x)[0]<-9.285 and 38.758<c(x)[1]<38.776))
