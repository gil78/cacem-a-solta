import urllib.request,math,io,numpy as np,json
from PIL import Image
from ctx import *
Z=14;n=2**Z
def t(lon,lat): r=math.radians(lat); return ((lon+180)/360*n,(1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n)
x0,y0=t(B[0]-.004,B[3]+.004);x1,y1=t(B[2]+.004,B[1]-.004)
X0,Y0,X1,Y1=int(x0),int(y0),int(x1),int(y1)
A=np.zeros(((Y1-Y0+1)*256,(X1-X0+1)*256))
for i in range(X0,X1+1):
  for j in range(Y0,Y1+1):
    im=np.array(Image.open(io.BytesIO(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{i}/{j}.png').read())).convert('RGB')).astype(float)
    A[(j-Y0)*256:(j-Y0+1)*256,(i-X0)*256:(i-X0+1)*256]=im[...,0]*256+im[...,1]+im[...,2]/256-32768
np.save('data/dem.npy',A); json.dump([X0,Y0,Z],open('data/dem.json','w'))
def h(lon,lat): a,b=t(lon,lat); return A[int((b-Y0)*256),int((a-X0)*256)]
for nm,p in dict(estacao=(-9.2985,38.7665),mercado=(-9.305,38.7692),agualva=(-9.2977,38.7726),anta=(-9.2868,38.7743),sul=(-9.30,38.76),SW=(-9.312,38.76)).items(): print(nm,h(*p))
print(P(B[0],B[3]),P(B[2],B[1]))
