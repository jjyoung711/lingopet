"""Sweep dish/bottle positions: python3 feed_sweep.py SP NTH"""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
SP = sys.argv[1]; NTH = int(sys.argv[2]); K = 'korean-study-guest-v1'
POSS = [(0.14, 0.84), (0.25, 0.88), (0.5, 0.9), (0.6, 0.8)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8767/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 20; S.dog.water = 20; S.dog.aff = 60; S.inv = S.inv || {}; S.inv.food = 50; S.inv.water = 50;")
        await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
        bowl = 'bowl' if SP == 'hamster' else 'bowls'
        for ln in ['house', 'wheel', 'bottle', 'tunnel', 'bed', 'sandbath']:
            rr = await pg.evaluate(f"() => window.__furnTry && window.__furnTry('{ln}')"); print('placed', ln, rr); await pg.wait_for_timeout(500)
        r = await pg.evaluate(f"() => window.__furnTry && window.__furnTry('{bowl}')"); bid = r and r.get('id'); await pg.wait_for_timeout(900)
        for (x, y) in POSS:
            await pg.evaluate("([k, id, sp, x, y]) => { const S = JSON.parse(localStorage.getItem(k)); S.home[sp].items[id].pos = [x, y]; S.dog.food = 20; S.dog.water = 20; S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [K, bid, SP, x, y])
            await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
            out = {}
            for kind in ('food', 'water'):
                btn = pg.locator(f'.it[data-k="{kind}"]')
                await pg.evaluate("() => { window.__feed = null; }")
                await btn.first.click(); seen = []
                for i in range(110):
                    await pg.wait_for_timeout(120)
                    f = await pg.evaluate("() => window.__feed ? window.__feed.phase : null")
                    if f and (not seen or seen[-1] != f): seen.append(f)
                    if f in ('done',): break
                toast = await pg.evaluate("() => { const t = [...document.querySelectorAll('*')].filter(e => e.children.length === 0 && !['SCRIPT','STYLE'].includes(e.tagName) && (e.textContent||'').length < 200 && /could not finish|Move the bowl|still loading|artwork could not/.test(e.textContent || '')).map(e => e.textContent.trim()); return t[0] || null; }")
                out[kind] = ('OK' if 'done' in seen else 'FAIL ' + str(seen)) + (' toast=' + toast if toast else '')
                await pg.wait_for_timeout(2500)
            print((x, y), out)
        print('errors', [e for e in errs if 'favicon' not in e][:5]); await b.close()
asyncio.run(main())
