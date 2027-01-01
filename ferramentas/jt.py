# jt.py passos.json : [["js", codigo] | ["foto", nome] | ["espera", ms]]
import sys,json,time,os
from playwright.sync_api import sync_playwright
W,Hh=int(sys.argv[2]) if len(sys.argv)>2 else 1280,int(sys.argv[3]) if len(sys.argv)>3 else 720
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=W,height=Hh));pg.on('console',lambda m:m.type in('error','warning','log') and print('C:',m.text[:400]));pg.on('pageerror',lambda e:print('E:',str(e)[:900],(e.stack or '')[:500]))
    pg.on('response',lambda r:r.status>399 and print('HTTP',r.status,r.url));t=time.time();pg.goto('http://localhost:8123/index.html?teste&q='+os.environ.get('Q','baixa'))
    for s in json.load(open(sys.argv[1])):
        if s[0]=='pronto':
            pg.wait_for_function('window.pronto||document.querySelector("#estado").textContent.startsWith("N")',timeout=90000);print('pronto',round(time.time()-t,1),pg.inner_text('#estado'))
        elif s[0]=='js':
            try:print('>',json.dumps(pg.evaluate(s[1]),ensure_ascii=False)[:1500])
            except Exception as e:print('ERRO',str(e)[:700])
        elif s[0]=='foto':pg.screenshot(path='/tmp/%s.png'%s[1],timeout=60000)
        elif s[0]=='espera':pg.wait_for_timeout(s[1])
    b.close()
