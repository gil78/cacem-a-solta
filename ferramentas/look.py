import json,collections as C
L=lambda n:[json.loads(l) for l in open(f'data/{n}.json')]
b=L('building'); print(b[0]); print('height',sum(x.get('height') is not None for x in b),'floors',sum(x.get('num_floors') is not None for x in b),C.Counter(x.get('class') for x in b).most_common(20))
print(C.Counter(s['dataset'] for x in b for s in x['sources'][:1]))
nm=lambda x:(x.get('names') or {}).get('primary')
print([(nm(x),x.get('class'),x.get('height'),x.get('num_floors')) for x in b if nm(x)])
s=L('segment'); print({k:v for k,v in s[0].items()}); print(C.Counter((x['subtype'],x.get('class')) for x in s))
for n in ['land_use','land','water','infrastructure']:
    x=L(n); print(n,C.Counter((y['subtype'],y['class']) for y in x).most_common(45))
print([nm(x) for x in L('land_use') if nm(x)])
