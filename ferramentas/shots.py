import sys,json
from playwright.sync_api import sync_playwright
S=json.loads(sys.argv[1])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport=dict(width=1600,height=900)); pg.on('console',lambda m:'GPU stall' in m.text or print('C:',m.text[:1500])); pg.on('pageerror',lambda e:print('E:',str(e)[:900],(e.stack or '')[:600]))
    pg.goto('http://localhost:8123/_mundo.html')
    try: pg.wait_for_function("document.title=='ok'",timeout=100000)
    except Exception as e: print('timeout');sys.exit()
    for n,a in S: pg.evaluate('a=>foto(...a)',a); pg.locator('canvas').first.screenshot(path=f'/tmp/{n}.png',timeout=60000)
    b.close()
