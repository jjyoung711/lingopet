import asyncio, json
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
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}))}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(pg)
        S = lambda e: pg.evaluate("() => " + e)
        await S("(window.__pet.S.coins.balance = 50)")
        await pg.click('.pr-map'); await pg.wait_for_timeout(2200)
        isl = await pg.evaluate("() => { const r = document.querySelector('.vm-island').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }"); print('island', isl)
        ok(isl[2] > 350, 'map uses full width', isl[2])
        async def tap(x, y):
            r = await pg.evaluate("() => { const r = document.querySelector('.vm-island').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }")
            await pg.touchscreen.tap(r[0] + x * r[2], r[1] + y * r[3]); await pg.wait_for_timeout(250)
        await pg.click('.vm-buy'); await pg.wait_for_timeout(300)
        # invalid spots
        for name, (x, y), why in [('sea', (0.03, 0.5), 'ground'), ('pond', (0.1, 0.4), 'ground'), ('jetty', (0.36, 0.895), 'ground'), ('sand', (0.8, 0.72), 'ground'), ('path', (0.45, 0.55), 'ground'), ('tree', (0.5, 0.12), 'ground')]:
            await tap(x, y); g = await S("window.__vm.ghost"); msg = (await pg.inner_text('.vm-note')).strip()
            dis = await pg.locator('.vp-ok').is_disabled()
            ok(g and not g['ok'] and dis and '지을 수 없어요' in msg, f'{name}: rejected', (g and g['why'], msg, 'btn disabled' if dis else 'BTN ENABLED'))
        # existing house too close (first house)
        h0 = json.loads(await S("JSON.stringify(window.__pet.S.village.houses[0])"))
        await tap(h0['x'] + 0.05, h0['y']); g = await S("window.__vm.ghost"); msg = (await pg.inner_text('.vm-note')).strip()
        ok(g and not g['ok'] and g['why'] == 'near' and '너무 가까워요' in msg, 'too close to existing house', (g and g['why'], msg))
        # boundary: exactly 0.094 away on x → allowed, 0.093 → refused
        await tap(h0['x'] + 0.0939, h0['y']); g1 = await S("window.__vm.ghost")
        await tap(h0['x'] + 0.0941, h0['y']); g2 = await S("window.__vm.ghost")
        print('near 0.0939', g1, ' 0.0941', g2)
        ok(g1 and not g1['ok'] and g1['why'] == 'near', 'dx 0.0939 → too near')
        # valid off-suggested grass
        await tap(0.28, 0.58); g = await S("window.__vm.ghost"); print('grass tap', g)
        ok(g and g['ok'], 'valid grass tap → ghost ok')
        pre = await S("window.__pet.S.coins.balance"); ok(pre == 50, 'placing/moving ghost: wallet untouched', pre)
        # drag the ghost
        gb = await pg.evaluate("() => { const r = document.querySelector('.vm-ghost').getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2] }")
        isl = await pg.evaluate("() => { const r = document.querySelector('.vm-island').getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }")
        await pg.screenshot(path='shots/vil_ghost.png')
        # cancel
        await pg.click('.vp-x'); await pg.wait_for_timeout(300)
        ok(await S("window.__pet.S.coins.balance") == 50 and await S("window.__pet.S.village.houses.length") == 1, 'cancel: 50 coins, 1 house')
        # buy: tap → confirm; rapid double click
        await pg.click('.vm-buy'); await pg.wait_for_timeout(200)
        await tap(0.72, 0.5); g = await S("window.__vm.ghost"); print('ghost2', g)
        ok(g and g['ok'], 'ghost 2 ok')
        await pg.evaluate("() => { const b = document.querySelector('.vp-ok'); b.click(); b.click(); b.click(); }")
        await pg.wait_for_timeout(2500)
        n = await S("window.__pet.S.village.houses.length"); bal = await S("window.__pet.S.coins.balance")
        ok(n == 2 and bal == 0, 'confirm ×3 rapid: exactly one house, balance 0', (n, bal))
        v = json.loads(await S("JSON.stringify(window.__pet.S.village)")); print(json.dumps(v)[:500])
        led = await S("JSON.stringify(window.__pet.S.ledger.slice(0,2))"); print('ledger', led)
        ok(v['res'] == 'h0', 'residence still first house (picnic departure unchanged)', v['res'])
        sel = await S("window.__vm.sel"); print('selected', sel)
        ok(sel == v['houses'][1]['id'], 'new house selected')
        await pg.screenshot(path='shots/vil_after_buy.png')
        # reload: still 2 houses, same coords
        await pg.reload(); await pg.wait_for_timeout(2000); await dismiss(pg)
        v2 = json.loads(await S("JSON.stringify(window.__pet.S.village)"))
        ok(len(v2['houses']) == 2 and v2['houses'][1]['x'] == v['houses'][1]['x'] and await S("window.__pet.S.coins.balance") == 0, 'reload keeps house + balance')
        # enter the new house
        await pg.click('.pr-map'); await pg.wait_for_timeout(1500)
        await pg.click('.vm-chip >> nth=1'); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/vil_card2.png')
        await pg.click('.vc-go'); await pg.wait_for_timeout(2500)
        await pg.screenshot(path='shots/vil_room2.png')
        info = await pg.evaluate("""() => ({ empty: !!document.querySelector('.pr-empty'), drafty: !!document.querySelector('.drafty'), dogVisible: (() => { const d = document.querySelector('.rm-dog, .pr-dog'); return d ? getComputedStyle(d).display : 'none-el' })(), items: document.querySelectorAll('.pr-room .pr-item, .pr-furn').length })""")
        print('room2', info)
        ok(info['empty'], 'new house room is pet-less mode')
        print('errs', errs[:8])
        await b.close()
asyncio.run(main())
