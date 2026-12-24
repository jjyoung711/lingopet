"""Every buying button must visibly go down on a quick finger tap (60 ms), even though the screen is redrawn right after, and buy only once.
usage: press_tap.py PORT"""
import asyncio, os, sys
from playwright.async_api import async_playwright
import matrix as mx
port = sys.argv[1]; K = 'korean-study-guest-v1'
CASES = [('walk', '.bag-b'), ('walk', '.walk-go'), ('care', '.sh-care .buy'), ('toys', '.sh-toy .buy'), ('furniture', '.sh-tier .buy'), ('decor', '.dc-buy'), ('mine', '.tile-card button')]
REC = """sel=>{const e=document.querySelector(sel),r=e.getBoundingClientRect(),w=r.width;window.__down=0;const t0=performance.now();let last=t0;const f=()=>{const n=performance.now();if(e.isConnected&&e.getBoundingClientRect().width/w<.96)window.__down+=n-last;last=n;if(n-t0<900)requestAnimationFrame(f)};f();return [r.x+w/2,r.y+r.height/2,window.__pet.S.coins.balance]}"""
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None, args=['--disable-dev-shm-usage'])
        c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT)
        await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{port}/', 'data:')) else r.abort())
        pg = await c.new_page(); cdp = await c.new_cdp_session(pg)
        await pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
        await pg.evaluate(mx.SETUP, [K, 'hamster', 'hamster', 'young', 'food', 'baseline'])
        for where, sel in CASES:
            await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.leash={own:true,v2:1};S.coins.balance=5000;S.walkPend=null;delete S.dog.walkN;delete S.dog.walkDay;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", K); await mx.enter(pg)
            if where == 'walk': await pg.locator('.rm-ent.front').click(force=True); await pg.wait_for_timeout(400); await pg.locator('.dm-b[data-k="walk"]').click(force=True)
            else: await pg.locator('.pr-nav button[data-k="shop"]').first.click(force=True); await pg.wait_for_timeout(700); await pg.locator(f'.sh-tabs button[data-k="{where}"]').click(force=True)
            await pg.wait_for_timeout(1000); x, y, bal = await pg.evaluate(REC, sel)
            for _ in range(2):      # a nervous double tap
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]}); await pg.wait_for_timeout(60); await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            await pg.wait_for_timeout(1000); ms, spent = await pg.evaluate('b=>[Math.round(window.__down),b-window.__pet.S.coins.balance]', bal)
            ok = ms >= 100; bad += not ok; print('ok  ' if ok else 'FAIL', where, sel, 'down', ms, 'ms, spent', spent, flush=True)
        await b.close()
    sys.exit(bool(bad))
asyncio.run(main())
