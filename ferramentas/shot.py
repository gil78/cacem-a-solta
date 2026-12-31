import sys,asyncio
from playwright.sync_api import sync_playwright
# uso: shot.py saida url [js espera título ok]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1600,height=900)); pg.on('console',lambda m:print('C:',m.text[:600])); pg.on('pageerror',lambda e:print('E:',str(e)[:900]))
    for o,u in zip(sys.argv[1::2],sys.argv[2::2]):
        pg.goto('http://localhost:8123/'+u)
        try: pg.wait_for_function("document.title=='ok'",timeout=45000)
        except Exception as e: print('timeout')
        pg.screenshot(path=o)
    b.close()
