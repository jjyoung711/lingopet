import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
async def dismiss(pg):
    for _ in range(4):
        if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
        if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}))}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(pg)
        await pg.wait_for_timeout(500)
        # ---- HUD order
        r = await pg.evaluate("""() => { const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] }; return { rank: q('.pr-rank'), map: q('.pr-map'), streak: q('.streak-cta'), coin: q('#btnMe'), farm: q('.pr-farm'), W: innerWidth } }""")
        print(r)
        ok(r['map'] is not None, 'map button exists')
        if r['map'] and r['rank'] and r['streak']:
            ok(r['streak'][0] + r['streak'][2] <= r['coin'][0] and abs((r['streak'][1] + r['streak'][3] / 2) - (r['coin'][1] + r['coin'][3] / 2)) <= 4, 'streak flame: top row, just left of coin', (r['streak'], r['coin']))
            ok(r['map'][0] + r['map'][2] <= r['streak'][0] and abs((r['map'][1] + r['map'][3] / 2) - (r['streak'][1] + r['streak'][3] / 2)) <= 6, 'map: top row, just left of streak flame', (r['map'], r['streak']))
            ok(r['rank'][1] < r['farm'][1], 'order leaderboard → farm', (r['rank'][1], r['farm'][1]))
            ok(r['rank'][1] + r['rank'][3] <= r['farm'][1] + 2, 'no overlap rank/farm', (r['rank'], r['farm']))
        await pg.screenshot(path='shots/vil_room.png')
        st = await pg.evaluate("() => JSON.stringify(window.__pet.S.village || null)"); print('village before', st)
        await pg.evaluate("() => { window.__pet.S.coins.balance = 49 }")
        await pg.click('.pr-map'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='shots/vil_map0.png')
        v = json.loads(await pg.evaluate("() => JSON.stringify(window.__pet.S.village)")); print('village after open', v)
        ok(v and len(v['houses']) == 1 and v['houses'][0].get('first'), 'first house created once')
        h0 = v['houses'][0]; print('h0', h0)
        pins = await pg.evaluate("() => [...document.querySelectorAll('.vm-pin')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.id, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] })"); print('pins', pins)
        isl = await pg.evaluate("() => { const r = document.querySelector('.vm-island').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }"); print('island', isl)
        ok(len(pins) == 1, 'one pin on map')
        # reload stability
        await pg.reload(); await pg.wait_for_timeout(2000); await dismiss(pg)
        await pg.click('.pr-map'); await pg.wait_for_timeout(2000)
        v2 = json.loads(await pg.evaluate("() => JSON.stringify(window.__pet.S.village)"))
        ok(v2['houses'][0]['x'] == h0['x'] and v2['houses'][0]['y'] == h0['y'] and len(v2['houses']) == 1, 'first house same spot after reload', (v2['houses'][0]['x'], v2['houses'][0]['y']))
        # ---- purchase: 49 coins
        bal0 = await pg.evaluate("() => window.__pet.S.coins.balance"); print('bal', bal0)
        await pg.click('.vm-buy'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/vil_place0.png')
        bal1 = await pg.evaluate("() => window.__pet.S.coins.balance")
        ok(bal1 == bal0, 'pressing buy does not touch wallet', (bal0, bal1))
        await pg.click('.vp-n'); await pg.wait_for_timeout(700)
        g = await pg.evaluate("() => window.__vm.ghost"); print('ghost', g)
        ok(g and g['ok'], 'next plot gives a valid ghost')
        await pg.screenshot(path='shots/vil_place1.png')
        await pg.evaluate("() => { window.__pet.S.coins.balance = 49 }")
        await pg.click('.vp-ok'); await pg.wait_for_timeout(1200)
        n = await pg.evaluate("() => window.__pet.S.village.houses.length"); b2 = await pg.evaluate("() => window.__pet.S.coins.balance")
        ok(n == 1 and b2 == 49, '49 coins: no house, balance unchanged', (n, b2))
        print('errs', errs[:6])
        await b.close()
asyncio.run(main())
