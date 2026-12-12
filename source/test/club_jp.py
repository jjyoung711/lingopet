import asyncio, sys, json, time
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, st, ok
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.picnic=S.picnic||{v:1,own:{},scene:{},visit:null,log:[]}; S.picnic.own['club.basic.machine']=Date.now(); (S.picnic.scene.club = S.picnic.scene.club || {items:{}}).items['club.basic.machine'] = {x:0.5, y:0.8}; S.coins.balance=100; S.coins.earned=100;")
        await pg.reload(); await pg.wait_for_timeout(1000)
        for _ in range(3):
            await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(200)
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
        await pg.click('.rm-ent.front'); await pg.wait_for_timeout(600); await pg.click('.pr-dmenu .dm-b[data-k="picnic"]'); await pg.wait_for_timeout(700)
        n = await pg.locator('.pk-dots button').count(); print('dests', n)
        await pg.click(f'.pk-dots button[data-k="{n-1}"]'); await pg.wait_for_timeout(500); await pg.click('.pk-go'); await pg.wait_for_timeout(5000)
        hit = pg.locator('.club-hit[data-id="club.basic.machine"]'); print('machine hit buttons', await hit.count())
        await pg.evaluate("() => { Math.random = () => 0.1; }")
        bal = lambda: pg.evaluate("(k) => JSON.parse(localStorage.getItem(k)).coins.balance", 'korean-study-guest-v1')
        b0 = await bal(); await hit.first.click(force=True); t0 = time.time(); series = []
        while time.time() - t0 < 6.5:
            await pg.wait_for_timeout(250); series.append((round(time.time() - t0, 2), await bal()))
        first = next((t for t, v in series if v > b0), None)
        print('balance before', b0, 'first increase at', first, 's; final', series[-1])
        ok(first is not None and first >= 3.7, 'coins arrive only after the machine animation (>= 3.7s)', first)
        print('errors', errs); await b.close()
asyncio.run(main())
