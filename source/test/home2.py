"""Empty starter homes + bought furniture: the completion checks."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
K = 'korean-study-guest-v1'
async def mod(pg, body):
    await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [K, body])
async def st(pg): return await pg.evaluate("(k) => JSON.parse(localStorage.getItem(k))", K)
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''))
async def room(pg):
    await pg.reload(); await pg.wait_for_timeout(900); await pg.click('#btnMe'); await pg.wait_for_timeout(1300)
async def shop(pg, tab):
    await pg.click('.pr-nav [data-k="shop"], .my-tabs button[data-k="shop"]'); await pg.wait_for_timeout(600); await pg.click(f'.sh-tabs button[data-k="{tab}"]'); await pg.wait_for_timeout(400)
async def placed_in_room(pg): return await pg.eval_on_selector_all('.pr-stage .f-item[data-id]', 'els => els.map(e => e.dataset.id + "@" + e.dataset.slot).sort()')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 393, 'height': 760}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Kongi')
        S = await st(pg)
        ok(S['home']['dog']['items'] == {} and await placed_in_room(pg) == [], '1. new home starts with no bought furniture', S['home'])
        await mod(pg, "S.tutorialDone = true; S.dog.food = 40; S.dog.at = Date.now()")
        await room(pg)
        bg_dog = await pg.get_attribute('.pr-stage', 'data-room')
        # 8. essential care works with no furniture
        await pg.click('.pr-bar [data-k="food"]', force=True); await pg.wait_for_timeout(3600)
        g = await pg.inner_text('.pr-g.food em'); ok(g == '75%', '8. feeding works with only the free basic bowls (40 → 75)', g)
        # 3. buy once, coins once, shows in the room
        await mod(pg, "S.coins.balance = 200"); await room(pg)
        await shop(pg, 'furniture')
        btn = pg.locator('.sh-tier[data-f="dog.bed.1"] .buy')
        await btn.click(); await btn.click(force=True) if await btn.count() else None
        await pg.wait_for_timeout(600)
        S = await st(pg); led = [e for e in S['ledger'] if e['w'] == 'Bought Basic Bed']
        ok(S['coins']['balance'] == 185 and len(led) == 1, '3. Basic Bed: 200 → 185, one ledger line', (S['coins']['balance'], len(led)))
        state = await pg.locator('.sh-tier[data-f="dog.bed.1"] .st-in').count(); ok(state == 1, '   shop shows ✓ (in the room)', state)
        await pg.click('.sh-tier[data-f="dog.house.1"] .buy'); await pg.wait_for_timeout(500)
        await pg.click('.sh-tier[data-f="dog.toybox.1"] .buy'); await pg.wait_for_timeout(500)
        await pg.click('.sh-tier[data-f="dog.bowls.1"] .buy'); await pg.wait_for_timeout(500)
        await pg.click('.sh-tier[data-f="dog.rug.1"] .buy'); await pg.wait_for_timeout(500); await shop(pg, 'decor'); await pg.click('.sh-item:has-text("Wall Frame") .buy'); await pg.wait_for_timeout(500)
        S = await st(pg); ok(S['coins']['balance'] == 200 - 15 - 20 - 10 - 10 - 10 - 15, '   six items bought, each charged once', S['coins']['balance'])
        await pg.click('.my-tabs button[data-k="room"]'); await pg.wait_for_timeout(1500)
        inroom = await placed_in_room(pg); ok(len(inroom) == 6, '   all six appear in the room', inroom)
        await pg.screenshot(path='shots/h5_dog_full.png')
        # not enough coins
        await mod(pg, "S.coins.balance = 5"); await pg.reload(); await pg.wait_for_timeout(900); await pg.click('#btnMe'); await pg.wait_for_timeout(800)
        await shop(pg, 'furniture'); await pg.wait_for_timeout(200)
        # all dog furniture is owned now → use the ball (toy, 24) for the coin check
        await pg.click('.sh-item:has-text("Ball") .buy'); await pg.wait_for_timeout(400)
        S = await st(pg); ok(S['coins']['balance'] == 5 and 'Not enough coins.' in await pg.inner_text('.shop-msg'), 'not enough coins: warning, nothing charged', (S['coins']['balance'], await pg.inner_text('.shop-msg')))
        # 4. store and place again; swap in an occupied spot
        await pg.click('.sh-tabs button[data-k="mine"]'); await pg.wait_for_timeout(400)
        rows = await pg.eval_on_selector_all('.mi-row', 'els => els.map(e => e.innerText.replace(/\\n/g, " | "))'); print('   My Items:', rows)
        rc0 = (await st(pg))['dog']['roomClean']; dust0 = json.dumps((await st(pg))['dog']['dust'])
        await pg.click('.mi-row:has-text("Basic Bed") .stb'); await pg.wait_for_timeout(400)
        S = await st(pg); ok(S['home']['dog']['items']['dog.bed.1']['slot'] is None and S['coins']['balance'] == 5, '4. Store: bed goes to storage, no refund', S['home']['dog']['items']['dog.bed.1'])
        house = S['home']['dog']['items']['dog.house.1']['slot']
        await pg.click('.mi-row:has-text("Basic Bed") .pl'); await pg.wait_for_timeout(400)
        opts = await pg.eval_on_selector_all('.slot-opt', 'els => els.map(e => e.innerText.replace(/\\n/g, " — "))'); print('   spots for the bed:', opts)
        await pg.click(f'.slot-opt[data-s="{house}"]'); await pg.wait_for_timeout(500)
        S = await st(pg); ok(S['home']['dog']['items']['dog.bed.1']['slot'] == house and S['home']['dog']['items']['dog.house.1']['slot'] is None, f'   Place bed on {house}: the dog house goes to My Items', await pg.inner_text('.shop-msg'))
        ok(S['dog']['roomClean'] == rc0 and json.dumps(S['dog']['dust']) == dust0, '   placing/storing does not reset dust or room cleanliness', S['dog']['roomClean'])
        # frame only on walls
        await pg.click('.mi-row:has-text("Wall Frame") .mv'); await pg.wait_for_timeout(300)
        fr = await pg.eval_on_selector_all('.slot-opt', 'els => els.map(e => e.dataset.s)'); ok(sorted(fr) == ['wallL', 'wallR'], '   the frame can only go on a wall', fr)
        await pg.click('.sheet .x'); await pg.wait_for_timeout(200)
        # 5. reload keeps the layout
        before = await placed_in_room(pg) if False else None
        S1 = await st(pg)
        await room(pg); after = await placed_in_room(pg)
        exp = sorted(f"{k}@{v['slot']}" for k, v in S1['home']['dog']['items'].items() if v['slot'])
        ok(after == exp and len((await st(pg))['home']['dog']['items']) == 6, '5. after reload the room shows the same layout (nothing added or emptied)', after)
        # 6. change to a cat: cat home + cat shop; dog home kept
        await mod(pg, "S.dog.breed = 'korshort'"); await room(pg)
        bg_cat = await pg.get_attribute('.pr-stage', 'data-room')
        ok(await placed_in_room(pg) == [] and bg_cat != bg_dog, '6. cat: its own empty home and background', (await pg.get_attribute('.pr-stage', 'data-room'), bg_cat, bg_dog))
        await shop(pg, 'furniture'); cats = await pg.eval_on_selector_all('.sh-tier', 'els => els.map(e => e.dataset.f)'); ok(len(cats) == 24 and all(c.startswith('cat.') for c in cats) and 'cat.tower.4' in cats, '2. cat shop shows cat furniture only (6 kinds × 4 tiers)', cats[:6])
        await shop(pg, 'care'); care = await pg.eval_on_selector_all('.sh-item b', 'els => els.map(e => e.textContent)'); ok('Cat Food' in care and 'Cat Grooming Foam' in care, '   cat care items named for cats', care)
        await pg.click('.sh-tabs button[data-k="mine"]'); await pg.wait_for_timeout(300); print('   ', await pg.inner_text('.mi-other'))
        await mod(pg, "S.dog.breed = 'pom'"); await room(pg)
        ok(len(await placed_in_room(pg)) == len(exp), '   back to a dog (another breed): the dog home is still there', await placed_in_room(pg))
        for spn, br, names in [('hamster', 'djungarian', ['Galaxy Wheel', 'Hamster Shampoo']), ('rabbit', 'lop', ['Basic Hay Feeder', 'Bunny Dry Shampoo'])]:
            await mod(pg, f"S.dog.breed = '{br}'"); await room(pg)
            await pg.screenshot(path=f'shots/h6_{spn}_empty.png')
            await shop(pg, 'furniture'); a = await pg.eval_on_selector_all('.sh-tier', 'els => els.map(e => e.title.split(" · ")[0])')
            await shop(pg, 'care'); c = await pg.eval_on_selector_all('.sh-item b', 'els => els.map(e => e.textContent)')
            ok(names[0] in a and names[1] in c, f'2. {spn} shop: own furniture and care names', (a, c))
        S = await st(pg); ok(set(S['home'].keys()) == {'dog', 'cat', 'hamster', 'rabbit'} and len(S['home']['dog']['items']) == 6, '   every kind keeps its own home', {k: len(v['items']) for k, v in S['home'].items()})
        # 7. furniture does not get in the way: pet, buttons, vacuum
        await mod(pg, "S.dog.breed = 'golden'; S.dog.roomClean = 60; S.dog.at = Date.now()"); await room(pg)
        hit = await pg.evaluate("() => { const d = document.querySelector('.rm-dog').getBoundingClientRect(); const e = document.elementFromPoint(d.left + d.width / 2, d.top + d.height * 0.6); return e && e.closest('.rm-dog') ? 'pet' : (e ? e.className : 'none'); }")
        fpe = await pg.evaluate("() => [...document.querySelectorAll('.f-item')].every(e => getComputedStyle(e).pointerEvents === 'none')")
        ok(hit == 'pet' and fpe, '7. touching the pet reaches the pet; furniture never takes touches', (hit, fpe))
        dz = await pg.evaluate("() => [...document.querySelectorAll('.pr-dust')].map(e => parseFloat(e.style.top))")
        ok(dz and min(dz) >= 82, '   dust only on the front floor (below the furniture line)', sorted(dz))
        await pg.click('.pr-bar [data-k="clean"]', force=True); await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(11000)       # one tap: the vacuum and duster finish by themselves
        ok((await st(pg))['dog']['roomClean'] > 60, '   vacuum still works with furniture', (await st(pg))['dog']['roomClean'])
        await pg.screenshot(path='shots/h7_dog_after_clean.png')
        # old 'Pet Bed' purchase moves into the home once, no new charge
        await mod(pg, "S.owned.bed = true; delete S.homeMig; delete S.home.rabbit; S.dog.breed = 'lop'")
        bal = (await st(pg))['coins']['balance']; await room(pg)
        S = await st(pg); ok('rab.bed.1' in S['home']['rabbit']['items'] and S['coins']['balance'] == bal, 'old Pet Bed purchase → Basic Bed in the rabbit home, no charge', S['home']['rabbit'])
        print('errors', errs[:3]); await b.close()
if __name__ == "__main__": asyncio.run(main())
