import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
SETUP = """
S.dog.breed = '%(br)s'; const now = Date.now(); S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.tutorialDone = true;
S.home = { hamster: { created: now, items: %(items)s, hamsterCareSetup: %(setup)s } };
"""
ST = "() => { const k = Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')); const S = JSON.parse(localStorage.getItem(k)); const h = S.home && S.home.hamster; return {food: Math.round(S.dog.food), water: Math.round(S.dog.water), invF: S.inv.food, invW: S.inv.water, items: h ? Object.fromEntries(Object.entries(h.items).map(([i, r]) => [i, r.slot])) : null, setup: h && h.hamsterCareSetup}; }"
async def boot(b, br, stage, items, setup):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200]))
    await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
    await adopt(pg, 'hamster', 0, 'Bebe')
    xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
    key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
    await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP % {'br': br, 'xp': xp, 'items': json.dumps(items), 'setup': setup}])
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
    return ctx, pg
async def wait_done(pg, n=100):
    for i in range(n):
        await pg.wait_for_timeout(150)
        f = await pg.evaluate("() => window.__feed ? window.__feed.phase : null")
        if f == 'done': break
    await pg.wait_for_timeout(1800)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        now = 1
        # (a) rapid triple press -> one use only
        ctx, pg = await boot(b, 'hamster', 'young', {'ham.bottle.1': {'sp': 'hamster', 'slot': 'bottle', 'at': 1}, 'ham.bowl.1': {'sp': 'hamster', 'slot': 'dish', 'at': 1}}, 1)
        s0 = await pg.evaluate(ST)
        for i in range(3):
            await pg.locator('.pr-bar .it[data-k="water"]').click(force=True, no_wait_after=True); await pg.wait_for_timeout(120)
        await wait_done(pg); s1 = await pg.evaluate(ST)
        print('A rapid water x3:', s0['water'], s0['invW'], '->', s1['water'], s1['invW'], '| food unchanged', s0['food'], s1['food'], s0['invF'], s1['invF'])
        for i in range(3):
            await pg.locator('.pr-bar .it[data-k="food"]').click(force=True, no_wait_after=True); await pg.wait_for_timeout(120)
        await wait_done(pg); s2 = await pg.evaluate(ST)
        print('A rapid food x3:', s1['food'], s1['invF'], '->', s2['food'], s2['invF'], '| water unchanged', s1['water'], s2['water'], s1['invW'], s2['invW'], pg.errs[:2])
        await ctx.close()
        # (b) leave during pour then come back
        ctx, pg = await boot(b, 'hamster', 'young', {'ham.bottle.1': {'sp': 'hamster', 'slot': 'bottle', 'at': 1}, 'ham.bowl.1': {'sp': 'hamster', 'slot': 'dish', 'at': 1}}, 1)
        s0 = await pg.evaluate(ST)
        await pg.locator('.pr-bar .it[data-k="water"]').click(force=True); await pg.wait_for_timeout(700)
        ph = await pg.evaluate("() => window.__feed && window.__feed.phase")
        await pg.evaluate("() => { const b = document.getElementById('btnBack'); if (b) b.click(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
        s1 = await pg.evaluate(ST); print('B left during', ph, ': water', s0['water'], '->', s1['water'], 'inv', s0['invW'], '->', s1['invW'])
        await pg.locator('.pr-bar .it[data-k="water"]').click(force=True); await wait_done(pg); s2 = await pg.evaluate(ST)
        print('B again after re-enter: water', s1['water'], '->', s2['water'], 'inv', s1['invW'], '->', s2['invW'], pg.errs[:2])
        await ctx.close()
        # (c) no bowl placed: water works, food says need a bowl (flag already set)
        ctx, pg = await boot(b, 'djungarian', 'baby', {'ham.bottle.2': {'sp': 'hamster', 'slot': 'bottle', 'at': 1}}, 1)
        s0 = await pg.evaluate(ST)
        await pg.locator('.pr-bar .it[data-k="water"]').click(force=True); await wait_done(pg); s1 = await pg.evaluate(ST)
        print('C no bowl water:', s0['water'], '->', s1['water'], s1['items'])
        await pg.locator('.pr-bar .it[data-k="food"]').click(force=True); await pg.wait_for_timeout(1200)
        msg = await pg.evaluate("() => (document.querySelector('.pr-msg')||{}).textContent"); s2 = await pg.evaluate(ST)
        print('C no bowl food: msg=', msg, '| food', s1['food'], '->', s2['food'], 'inv', s1['invF'], s2['invF'])
        await ctx.close()
        # (d) bottle owned but stored; bowl stored; old user with nothing (flag unset) -> starter free items
        ctx, pg = await boot(b, 'hamster', 'young', {'ham.bottle.3': {'sp': 'hamster', 'slot': None, 'at': 1}, 'ham.bowl.2': {'sp': 'hamster', 'slot': None, 'at': 1}}, 1)
        s0 = await pg.evaluate(ST)
        await pg.locator('.pr-bar .it[data-k="water"]').click(force=True); await wait_done(pg); s1 = await pg.evaluate(ST)
        print('D stored bottle used+placed:', s0['water'], '->', s1['water'], s1['items'])
        await pg.locator('.pr-bar .it[data-k="food"]').click(force=True); await wait_done(pg); s2 = await pg.evaluate(ST)
        print('D stored bowl used+placed:', s1['food'], '->', s2['food'], s2['items'], pg.errs[:2])
        await ctx.close()
        ctx, pg = await boot(b, 'hamster', 'young', {}, 0)
        s0 = await pg.evaluate(ST); print('E empty home flag0 ->', s0['items'], 'setup', s0['setup'])
        await ctx.close()
        await b.close()
asyncio.run(main())
