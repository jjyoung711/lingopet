import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
KEY = 'korean-study-guest-v1'
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
async def dismiss(pg):
    for _ in range(4):
        if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
        if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
async def newctx(b, w=412, h=892):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}))}catch(e){}")
    return ctx
async def boot(ctx, errs):
    pg = await ctx.new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
    await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
    return pg
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        errs = []
        # ================= L: legacy save (no village field) =================
        ctx = await newctx(b); pg = await boot(ctx, errs)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(pg)
        E = lambda e: pg.evaluate("() => " + e)
        await E("(__pet.S.coins.balance = 5000)")
        for id_ in ['dog.bed.modern', 'dog.lamp.modern', 'dog.toybox.modern']:
            await E(f"(__pet.buyFurn('{id_}', 'op-{id_}'))")
        await E("__pet.setWall && __pet.setWall('wall-default')")
        home0 = await E("JSON.stringify(__pet.S.home)"); deco0 = await E("JSON.stringify(__pet.S.deco)"); dog0 = await E("JSON.stringify(__pet.S.dog)")
        await pg.evaluate("() => { const o = JSON.parse(localStorage.getItem('korean-study-guest-v1')); delete o.village; localStorage.setItem('korean-study-guest-v1', JSON.stringify(o)); }")
        # make sure memory copy does not overwrite: reload from storage
        await pg.reload(); await pg.wait_for_timeout(2200); await dismiss(pg)
        ok(await E("__pet.S.village === undefined"), 'legacy save has no village field')
        await pg.click('.pr-map'); await pg.wait_for_timeout(2000)
        v = json.loads(await E("JSON.stringify(__pet.S.village)"))
        ok(len(v['houses']) == 1 and v['houses'][0].get('first') and v['res'] == 'h0', 'one-time conversion: first house + residence', v['houses'][0]['id'])
        ok(await E("JSON.stringify(__pet.S.home)") == home0 and await E("JSON.stringify(__pet.S.deco)") == deco0, 'legacy furniture / wall / floor / doors untouched', len(home0))
        dog1 = await E("JSON.stringify(__pet.S.dog)")
        ok(json.loads(dog1)['id'] == json.loads(dog0)['id'] and json.loads(dog1)['name'] == 'Bo', 'same pet linked to the first house')
        ex = await E("(() => { const V = __vil.Village, S = __pet.S; const e = V.exterior(S, V.houseOf(S, 'h0')); return V.label(e) })()")
        print('legacy exterior', ex); ok('모던' in ex, 'exterior computed from existing placed furniture (modern)', ex)
        await pg.reload(); await pg.wait_for_timeout(2000)
        v2 = json.loads(await E("JSON.stringify(__pet.S.village)"))
        ok(v2['houses'][0]['x'] == v['houses'][0]['x'] and len(v2['houses']) == 1, 'conversion done once (no second first house)')
        await ctx.close()
        # ================= T: two tabs buy at the same time =================
        ctx = await newctx(b); a = await boot(ctx, errs)
        try: await adopt(a, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(a)
        await a.evaluate("() => { __pet.S.coins.balance = 50 }")
        await a.click('.pr-map'); await a.wait_for_timeout(1800)      # creates first house, saves
        await a.evaluate("() => { __pet.S.coins.balance = 50; __pet.S.rev++; }")
        await a.evaluate("() => __pet.buyFurn && 0")
        bb = await boot(ctx, errs); await dismiss(bb)
        # tab A buys house at a free plot by UI, tab B too — fire together
        async def open_buy(pg_):
            await pg_.click('.pr-map'); await pg_.wait_for_timeout(1500)
        await bb.wait_for_timeout(500)
        # make the shared storage say 50 coins: write through tab A's commit path
        await a.evaluate("() => { __pet.S.coins.balance = 50; __pet.placeFurn && 0; }")
        sv = await a.evaluate("(k) => JSON.parse(localStorage.getItem(k)).coins.balance", KEY); print('storage coins before', sv)
        await open_buy(bb)
        await a.click('.vm-buy'); await a.click('.vp-n'); await a.wait_for_timeout(300)
        await bb.click('.vm-buy'); await bb.click('.vp-p'); await bb.wait_for_timeout(300)
        okA = a.evaluate("() => document.querySelector('.vp-ok').click()")
        okB = bb.evaluate("() => document.querySelector('.vp-ok').click()")
        await asyncio.gather(okA, okB); await a.wait_for_timeout(3000)
        st = await a.evaluate("(k) => { const o = JSON.parse(localStorage.getItem(k)); return { houses: o.village.houses.length, coins: o.coins.balance, spent: o.coins.spent } }", KEY)
        print('storage after two tabs', st)
        ok(st['houses'] == 2 and st['coins'] >= 0, 'two tabs, one 50-coin balance: exactly one new house, balance never negative', st)
        await ctx.close()
        # ================= P: account without a pet =================
        ctx = await newctx(b); pg = await boot(ctx, errs)
        try: await adopt(pg, 'dog', 3, 'Bo')
        except Exception as e: print('adopt note', str(e)[:80])
        await dismiss(pg)
        await pg.evaluate("() => { __pet.S.dog = null; __pet.S.coins.balance = 400; __pet.buyFurn('dog.bed.modern', 'op-save-pl'); }")
        await pg.reload(); await pg.wait_for_timeout(2500); await dismiss(pg)
        print('pet-less landing text:', (await pg.evaluate("() => document.body.innerText.slice(0, 80)")).replace('\n', ' | '))
        has = await pg.locator('.join-map').count()
        ok(has == 1, 'pet-less account: map button on the adoption screen')
        if has:
            await pg.click('.join-map'); await pg.wait_for_timeout(2000)
            await pg.screenshot(path='shots/vil_petless_map.png')
            ok(await pg.locator('.vm-pin').count() == 1, 'pet-less: own first house on the map')
            await pg.click('.vc-go'); await pg.wait_for_timeout(2500)
            await pg.screenshot(path='shots/vil_petless_room.png')
            ok(await pg.locator('.pr-empty').count() == 1 and await pg.locator('.rm-dog').is_hidden(), 'pet-less: house room opens (no pet drawn, no Join redirect)')
            await pg.click('.pr-nav button[data-k="shop"]'); await pg.wait_for_timeout(1800)
            ok(await pg.locator('.shop, .sh-grid, [class*="shop"]').count() > 0, 'pet-less: shop opens')
            await E("(__pet.buyFurn('dog.bed.modern', 'op-pl-1'))")
            sv = await pg.evaluate("(k) => { const o = JSON.parse(localStorage.getItem(k)); return { dog: o.dog === undefined ? 'absent' : o.dog, bed: !!(o.home && o.home.dog && o.home.dog.items['dog.bed.modern']), coins: o.coins.balance } }", KEY); print('saved', sv)
            ok(sv['dog'] in (None, 'absent') and sv['bed'], 'furniture saved, temporary pet NOT saved', sv)
            await pg.reload(); await pg.wait_for_timeout(2500)
            ok(await E("__pet.S.dog === null || __pet.S.dog === undefined"), 'after reload: still pet-less (no stub left behind)')
        await ctx.close()
        # ================= M: small screens =================
        for (w, h_) in [(360, 640), (768, 1024), (375, 667), (320, 568)]:
            land = w > h_
            ctx = await newctx(b, 412 if land else w, 892 if land else h_); pg = await boot(ctx, errs)
            try: await adopt(pg, 'dog', 3, 'Bo')
            except Exception as e: print('adopt note', str(e)[:60])
            await dismiss(pg)
            if land: await pg.set_viewport_size({'width': w, 'height': h_})
            await pg.wait_for_timeout(700)
            r = await pg.evaluate("""() => { const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] }; return { rank: q('.pr-rank'), map: q('.pr-map'), streak: q('.streak-cta'), W: innerWidth, H: innerHeight } }""")
            m, rk, sk = r['map'], r['rank'], r['streak']
            good = bool(m and rk and sk) and rk[3] <= m[1] + 2 and m[3] <= sk[1] + 2 and m[0] == rk[0] and m[2] <= r['W'] and m[3] <= r['H']
            ok(good, f'{w}x{h_}: leaderboard → map → streak, no overlap, inside screen', r)
            await pg.screenshot(path=f'shots/vil_hud_{w}x{h_}.png')
            await pg.click('.pr-map'); await pg.wait_for_timeout(1800)
            isl = await pg.evaluate("() => { const r = document.querySelector('.vm-island').getBoundingClientRect(); const v = document.querySelector('.vm-view').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(v.width), Math.round(v.height), innerWidth] }")
            ok(isl[0] == isl[1] and isl[0] <= isl[4] and isl[2] == isl[0], f'{w}x{h_}: island fully shown, not cropped', isl)
            await ctx.close()
        print('errs', errs[:8])
        await b.close()
asyncio.run(main())
