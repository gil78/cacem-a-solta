# Pisos, portas, números de polícia e lojas por fachada, só a partir de fontes:
#  - moradas do INE (via OpenAddresses, CC-BY-4.0): andar mais alto com morada e número de cada porta
#  - lojas do OpenStreetMap (tools/osm_lojas.txt) e do Overture Maps (só quando a morada do registo bate certo com uma morada do INE a menos de 60 m)
import json,re,math,unicodedata,collections as C,numpy as np,shapely
from shapely.geometry import *
from ctx import *
E=json.load(open('data/edificios_base.json'));G=json.load(open('pub/data/grafo.json'))
B=[Polygon(b['p']).buffer(0) for b in E];T=shapely.STRtree(B)
FORA=set('RUA R AV AVENIDA PC PCT PRACETA PRACA TV TRAVESSA LG LARGO AL ALAMEDA ESTR ESTRADA IMP IMPASSE CAM CAMINHO BC BECO DE DA DO DOS DAS D DOM DONA DR DOUTOR PROF PROFESSOR GEN GENERAL CAP CAPITAO S SAO SANTO SANTA STA STO MARQUES MQ ENG E A O'.split())
def nn(s):
    s=unicodedata.normalize('NFD',s.upper());s=''.join(c for c in s if not unicodedata.combining(c));w=re.findall(r'[A-Z0-9]+',s);k=[v for v in w if v not in FORA];return frozenset(k or w)
seg=C.defaultdict(list);todas=[]
for e in G['edges']:
    g=LineString([(p[0],p[2]) for p in e['p']]);todas.append(g)
    if e['n']>=0: seg[nn(G['names'][e['n']])].append(g)
seg={k:shapely.unary_union(v) for k,v in seg.items()};TS=shapely.STRtree(todas)
# moradas
pts=C.defaultdict(list)
for l in open('data/address.json'):
    a=json.loads(l);g=shapely.from_wkt(a['geometry']);x,z=P(g.x,g.y);pts[(round(x,1),round(z,1),a['street'],(a['number'] or '').strip())].append((a['unit'] or '').strip())
def pisos(us):
    m=0;res=False;f=[]
    for u in us:
        if re.search(r'C ?V|SC',u): continue
        if re.match(r'(RC|R/C)',u): res=True;continue
        q=re.match(r'(\d+)(.*)$',u)
        if q and int(q[1])<=16: f.append((int(q[1]),bool(q[2].strip())))
    fortes=[a for a,b in f if b]
    if fortes: m=max(fortes)
    elif f and (res or len({a for a,b in f})>1): m=max(a for a,b in f)
    else: return (1 if res else 0)
    return m+1
def dono(x,z,d=9):
    p=Point(x,z);c=[(B[i].distance(p),i) for i in T.query(p.buffer(d)) if E[i]['t'] not in('anexo','cob') or B[i].area>45]
    c=[q for q in c if q[0]<d];return min(c)[1] if c else None
def arestas(i):
    p=E[i]['p'];o=[]
    for k in range(len(p)):
        a,b=p[k],p[(k+1)%len(p)];l=math.hypot(b[0]-a[0],b[1]-a[1])
        if l<1.6: continue
        nx,nz=(b[1]-a[1])/l,-(b[0]-a[0])/l;m=Point((a[0]+b[0])/2+nx*1.3,(a[1]+b[1])/2+nz*1.3)
        if any(j!=i and B[j].contains(m) for j in T.query(m)): continue
        o.append((k,a,b,l,nx,nz))
    return o
def fachada(i,x,z,rua=None):
    """aresta exterior mais virada para a rua da morada, perto do ponto"""
    best=None;q=Point(x,z);s=seg.get(rua) if rua else None
    if s is not None and s.distance(q)>45: s=None
    for k,a,b,l,nx,nz in arestas(i):
        t=max(0,min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l/l));f=Point(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);d=f.distance(q)
        c=d+max(0,3-l)*2
        if s is not None:
            n=shapely.ops.nearest_points(f,s)[1];r=math.hypot(n.x-f.x,n.y-f.y) or 1;c+=r*.6-9*((n.x-f.x)*nx+(n.y-f.y)*nz)/r
        else:
            j=TS.nearest(f);n=shapely.ops.nearest_points(f,todas[j])[1];r=math.hypot(n.x-f.x,n.y-f.y) or 1;c+=min(r,30)*.35-5*((n.x-f.x)*nx+(n.y-f.y)*nz)/r
        if best is None or c<best[0]: best=(c,k,t*l,l)
    return best
import shapely.ops
end=C.defaultdict(list);nf=C.Counter();por=0;alt=C.defaultdict(list)
for (x,z,r,n),us in pts.items():
    i=dono(x,z)
    if i is None: nf['sem edifício']+=1;continue
    alt[i].append((pisos(us),len(us)));cv=max([2 if re.search(r'S ?C ?V|SC',u) else 1 if re.search(r'C ?V',u) else 0 for u in us]);E[i]['cv']=max(cv,E[i].get('cv',0));end[(nn(r),n.lstrip('0'))].append((x,z))
    if E[i]['t'] in('igreja','cob') or not n or n=='0': continue
    f=fachada(i,x,z,nn(r))
    if f: E[i].setdefault('nr',[]).append([f[1],round(f[2],1),n[:5]]);por+=1
dif=C.Counter()
for i,L in alt.items():
    f=max(a for a,b in L);b=E[i]
    if not f: continue
    if b['t']=='casa' and (f>3 or sum(b_ for a,b_ in L)>=5 and f>2): b['t']='pred'
    if b['t'] not in('pred','casa'): continue
    dif[max(-6,min(6,f-b['f']))]+=1;b['f']=f;b['fi']=1
for b in E:
    if b.get('cv')==0: del b['cv']
for b in E: # duas moradas na mesma porta não se sobrepõem
    if 'nr' not in b: continue
    L=sorted(b['nr']);o=[]
    for q in L:
        if o and o[-1][0]==q[0] and q[1]-o[-1][1]<2.4:
            if q[2]==o[-1][2]: continue
            q[1]=round(o[-1][1]+2.6,1);p=b['p'];a,c=p[q[0]],p[(q[0]+1)%len(p)]
            if q[1]>math.hypot(c[0]-a[0],c[1]-a[1])-.5: continue
        o.append(q)
    b['nr']=o
# prédios geminados sem morada: altura do vizinho do mesmo conjunto que a tenha
gs=C.defaultdict(list)
for b in E:
    if b.get('fi') and b['t']=='pred': gs[b['s']].append(b['f'])
viz=0
for b in E:
    if b['t']=='pred' and not b.get('fi') and gs.get(b['s']): b['f']=int(np.median(gs[b['s']]));viz+=1
# lojas
LO=[]
for l in open('tools/osm_lojas.txt'):
    if l[0]=='#' or ':' not in l: continue
    t,r=l.strip().split(': ')
    for q in r.split(', '): a,b=q.split();LO.append((*P(-9-int(a)/1e6,38+int(b)/1e6),t,'osm'))
no=len(LO)
OV=dict(beauty_salon='Estética',nail_salon='Unhas',grocery_store='Mercearia',coffee_shop='Café',cafe='Café',hair_salon='Cabeleireiro',bakery='Padaria',barber='Barbearia',automotive_repair='Oficina',real_estate_agent='Imobiliária',portuguese_restaurant='Restaurante',restaurant='Restaurante',barbecue_restaurant='Churrascaria',laundromat='Lavandaria',laundry_service='Lavandaria',pharmacy='Farmácia',clothing_store='Roupa',womens_clothing_store='Roupa',bar='Bar',dental_clinic='Dentista',furniture_store='Móveis',butcher_shop='Talho',electronics_store='Eletrónica',pet_store='Animais',driving_school='Escola de condução',flowers_and_gifts_store='Florista',eyewear_store='Óptica',pizza_restaurant='Pizzaria',jewelry_store='Ourivesaria',veterinarian='Veterinário',accountant='Contabilidade',insurance_agency='Seguros',tattoo_and_piercing='Tatuagens',chinese_restaurant='Restaurante chinês',sushi_restaurant='Sushi',computer_store='Informática',it_service_and_computer_repair='Informática',travel_service='Viagens',travel_agent='Viagens',physical_therapy='Fisioterapia',burger_restaurant='Hambúrgueres',auto_parts_store='Peças auto',convenience_store='Minimercado',key_and_locksmith='Chaves',sewing_and_alterations='Costura',shoe_store='Sapataria',tobacco_shop='Tabacaria',fishmonger='Peixaria',mobile_phone_store='Telemóveis',produce_store='Frutaria',office_supply_store='Papelaria',bike_store='Bicicletas',italian_restaurant='Restaurante italiano',gym='Ginásio',discount_store='Bazar',bank='Banco',bank_or_credit_union='Banco',printing_service='Gráfica')
rj=C.Counter()
for l in open('data/place.json'):
    x=json.loads(l);t=OV.get((x.get('taxonomy') or {}).get('primary'))
    if not t: continue
    g=shapely.from_wkt(x['geometry']);p=P(g.x,g.y)
    if not(-1255<p[0]<1255 and -1050<p[1]<960): continue
    if x['confidence']<.7 or x.get('operating_status') in('permanently_closed','closed'): rj['confiança']+=1;continue
    fr=((x.get('addresses') or [{}])[0].get('freeform') or '');m=re.match(r'\s*([^\d,]+?)[\s,]*(?:n[.ºo°]*\s*)?(\d+)',fr)
    if not m: rj['sem morada']+=1;continue
    c=[q for q in end.get((nn(m[1]),m[2].lstrip('0')),[]) if math.dist(q,p)<60]
    if not c: rj['morada não bate certo']+=1;continue
    c=min(c,key=lambda q:math.dist(q,p))
    if any(math.dist(q[:2],p)<35 and q[2]==t for q in LO): rj['repetida']+=1;continue
    LO.append((*c,t,'ov'))
oc=set();n=C.Counter();LJ=C.Counter()
for x,z,t,src in LO:
    if not(-1255<x<1255 and -1050<z<960): continue
    i=dono(x,z,12)
    if i is None or E[i]['t'] in('igreja','escola') or E[i].get('k') in('mercado','quiosque','smaria','capela','bombeiros'): n['sem fachada']+=1;continue
    f=fachada(i,x,z)
    if not f: n['sem fachada']+=1;continue
    _,k,s,l=f;nb=max(1,round(l/3.2));bw=l/nb;q=min(nb-1,int(s/bw))
    ord_=sorted(range(nb),key=lambda j:abs(j-q));portas={min(nb-1,int(d[1]/bw)) for d in E[i].get('nr',[]) if d[0]==k}
    v=next((j for j in ord_ if (i,k,j) not in oc and j not in portas and abs(j-q)<4),None)
    if v is None: n['sem lugar']+=1;continue
    oc.add((i,k,v));E[i].setdefault('lj',[]).append([k,v,t]);n[src]+=1;LJ[t]+=1
json.dump(E,open('pub/data/edificios.json','w'),separators=(',',':'),ensure_ascii=False)
pr=[b for b in E if b['t']=='pred'];print('prédios',len(pr),'com pisos do INE',sum('fi' in b for b in pr),'pelo vizinho',viz,'pisos',sorted(C.Counter(b['f'] for b in pr).items()))
print('casas com pisos do INE',sum('fi' in b for b in E if b['t']=='casa'),'de',sum(b['t']=='casa' for b in E));print('diferença face ao anterior',sorted(dif.items()));print('portas',por,dict(nf));print('lojas OSM',no,dict(n),'rejeitadas Overture',dict(rj));print(LJ.most_common(60))
for b in E:
    c=np.mean(b['p'],0)
    if 235<c[0]<425 and -275<c[1]<-95: print([round(v) for v in c],b['t'],b['f'],'INE' if b.get('fi') else '-',[q[2] for q in b.get('nr',[])],[q[2] for q in b.get('lj',[])],round(Polygon(b['p']).area))
