# Carros do próprio jogo, recortados, para os painéis publicitários -> pub/tex/anuncios.png (precisa do servidor em 8123)
from playwright.sync_api import sync_playwright
from PIL import Image
import io
def tapa(im): # buracos das rodas: preenche a escuro tudo o que o exterior não alcança
    from PIL import ImageDraw
    m=im.split()[3].point(lambda v:255 if v>90 else 0);ImageDraw.floodfill(m,(0,0),128);f=Image.new('RGBA',im.size,(14,14,16,255));f.putalpha(m.point(lambda v:0 if v==128 else 255));return Image.alpha_composite(f,im) if 0 else Image.composite(Image.alpha_composite(f,im),im,m.point(lambda v:255 if v==0 else 0))
h=open('pub/_carros.html').read()
h=h.replace("antialias:true,","antialias:true,alpha:true,").replace("s.background=new T.Color(.45,.6,.8);","").replace("f.receiveShadow=true;s.add(f);","").replace("r.setSize(1600,900)","r.setSize(1600,800);r.setClearColor(0,0)")
i=h.index("['hatch'");j=h.index("C.end();");k=h.index("const c=new T.Persp");m=h.index("r.render(s,c)")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);O=Image.new('RGBA',(1024,1024))
    for n,(t,cor,a) in enumerate([('coupe','[.55,.015,.02]',.85),('carrinha','[.02,.16,.34]',-.8)]):
        q=h[:i]+"C.put({t:'%s',M:new T.Matrix4().makeRotationY(%s),cor:%s,id:3,luz:1,st:%s},true);"%(t,a,cor,.25 if a>0 else -.25)+h[j:k]+"const c=new T.PerspectiveCamera(22,2,.1,500);c.position.set(0,1.25,11.5);c.lookAt(0,.62,0);"+h[m:]
        open('pub/_an.html','w').write(q);g=b.new_page(viewport=dict(width=1600,height=800),device_scale_factor=1);g.on('pageerror',lambda e:print(e));g.goto('http://localhost:8123/_an.html');g.wait_for_function("document.title=='ok'",timeout=60000)
        g.add_style_tag(content='html,body{background:transparent!important}');im=Image.open(io.BytesIO(g.screenshot(omit_background=True)));im=tapa(im);im=im.crop(im.getbbox());O.paste(im.resize((1024,round(im.height*1024/im.width)),Image.LANCZOS),(0,512*n))
    b.close()
import os;os.remove('pub/_an.html');O.save('pub/tex/anuncios.png',optimize=True);print(O.getbbox(),os.path.getsize('pub/tex/anuncios.png'))
