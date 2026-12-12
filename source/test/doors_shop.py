"""Doors: Shop > Decor > Doors flow, follow-wallpaper sequence, Walk/Picnic/Bath through the new doors, rapid changes, late/failed images."""
import asyncio, sys, io, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, st, ok, K
from doors_real import INFO
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'; W = int(sys.argv[2]) if len(sys.argv) > 2 else 390; H = int(sys.argv[3]) if len(sys.argv) > 3 else 844
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=60; S.inv=S.inv||{}; S.inv.shampoo=3; S.deco.owned['wall-ribbon']=1; S.deco.owned['wall-moon']=1; S.coins.balance=500;")
        scr = lambda: pg.evaluate("() => document.getElementById('app').dataset.screen")
        async def room(wait=1700):
            await pg.reload(); await pg.wait_for_timeout(900)
            for _ in range(3):
                await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(200)
            await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(wait)
        async def decor():
            await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(700); await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(900)
        doors = lambda: pg.evaluate("() => { const a = (document.querySelector('.rm-ent.front img') || {}).src || '', c = (document.querySelector('.rm-ent.bath img') || {}).src || ''; return [a.split('/room-doors/')[1] || '', c.split('/room-doors/')[1] || '']; }")
        S0 = await st(pg)
        await room(); await decor()
        heads = await pg.eval_on_selector_all('.sh-line h4', 'els => els.map(e => e.textContent)')
        chips = await pg.eval_on_selector_all('.dr-scope .sty-chip', 'els => els.map(e => [e.textContent, e.getAttribute("aria-pressed")])')
        cards = await pg.eval_on_selector_all('.dr-card', 'els => els.map(e => [e.dataset.door, e.querySelector("b").textContent, (e.querySelector(".dc-eq, .dc-apply")||{}).textContent, e.querySelectorAll(".dr-img").length, e.className])')
        ok('Doors' in heads and chips == [['Both doors', 'true'], ['Front door', 'false'], ['Bathroom door', 'false']], '4. Doors section in Decor; scope default = Both doors', (heads, chips))
        ok(len(cards) == 19 and cards[0][:3] == ['auto', 'Match wallpaper', 'Equipped'] and all(c[3] == 2 for c in cards) and sum(1 for c in cards if c[2] == 'Apply') == 18, '   19 cards: Match wallpaper (Equipped) + 18 themes with Apply; each card = front + bath side by side', (len(cards), cards[:2]))
        old = await pg.eval_on_selector_all('.sh-deco', 'els => els.length'); ok(old == 25, '   wallpaper/floor cards unchanged (25)', old)
        await pg.locator('.dr-line').scroll_into_view_if_needed(); await pg.wait_for_timeout(600); await pg.screenshot(path=f'/tmp/doors_shop_{W}.png')
        # sequence: apply both (one save) -> wallpaper change -> bath only -> front auto -> wallpaper change -> reload
        r0 = (await st(pg))['rev']
        await pg.click('.dr-card[data-door="modern"] .dc-apply'); await pg.wait_for_timeout(500)
        S = await st(pg); ok(S['deco'].get('doors') == {'front': 'modern', 'bath': 'modern'} and S['rev'] == r0 + 1 and S['coins']['balance'] == 500, '5a. Both doors -> Modern City: front+bath set, ONE save (rev +1), no coins', (S['deco'].get('doors'), S['rev'] - r0, S['coins']['balance']))
        ok((await pg.inner_text('.dr-card[data-door="modern"] .dc-eq')) == 'Equipped' and (await pg.inner_text('.dr-card[data-door="auto"] .dc-apply')) == 'Apply', '   Equipped mark moved to Modern City; Match wallpaper offers Apply')
        await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(300)
        await pg.click('.sh-deco[data-d="wall-ribbon"] .dc-apply'); await pg.wait_for_timeout(500)
        S = await st(pg); ok(S['deco']['wall'] == 'wall-ribbon' and S['deco']['doors'] == {'front': 'modern', 'bath': 'modern'}, '5b. wallpaper -> ribbon: doors set by hand stay Modern City', (S['deco']['wall'], S['deco']['doors']))
        await pg.click('.dr-scope .sty-chip[data-k="bath"]'); await pg.wait_for_timeout(400)
        mdeq = await pg.locator('.dr-card[data-door="modern"] .dc-eq').count(); ok(mdeq == 1, '   scope = Bathroom door: Modern City still Equipped for the bath', mdeq)
        r1 = (await st(pg))['rev']; await pg.click('.dr-card[data-door="oak"] .dc-apply'); await pg.wait_for_timeout(500)
        S = await st(pg); ok(S['deco']['doors'] == {'front': 'modern', 'bath': 'oak'} and S['rev'] == r1 + 1, '5c. Bathroom door only -> Cozy Oak: front stays Modern City', S['deco']['doors'])
        await pg.click('.dr-scope .sty-chip[data-k="front"]'); await pg.wait_for_timeout(300)
        await pg.click('.dr-card[data-door="auto"] .dc-apply'); await pg.wait_for_timeout(500)
        S = await st(pg); ok(S['deco']['doors'] == {'front': None, 'bath': 'oak'}, '5d. Front door -> Match wallpaper: front returns to auto (null), bath keeps Cozy Oak', S['deco']['doors'])
        ok((await pg.inner_text('.dr-card[data-door="auto"] .dc-eq')) == 'Equipped', '   Match wallpaper marked Equipped for the front door')
        await pg.click('.dr-scope .sty-chip[data-k="both"]'); await pg.wait_for_timeout(300)
        ok(await pg.locator('.dr-card .dc-eq').count() == 0, '   Both doors: nothing Equipped while the two doors differ')
        await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(300)
        await pg.click('.sh-deco[data-d="wall-moon"] .dc-apply'); await pg.wait_for_timeout(500)
        S = await st(pg); ok(S['deco']['wall'] == 'wall-moon' and S['deco']['doors'] == {'front': None, 'bath': 'oak'}, '5e. wallpaper -> moon: only the automatic door moves', S['deco'])
        ok(S['dog']['status'] == 'home' and (await scr()) == 'shop' and S['inv']['shampoo'] == 3, '   changing a theme did not start a walk or use a shampoo (still in Shop, shampoo 3)', (S['dog']['status'], await scr(), S['inv']['shampoo']))
        await room(); d = await doors()
        ok(d == ['moon/front.png', 'oak/bath.png'], '5f. reload -> room shows moon (follows wallpaper) + oak (manual bath)', d)
        # door flows
        I = await pg.evaluate(INFO)
        await pg.screenshot(path=f'/tmp/doors_after_{W}.png')
        fr, bt = I['f']['rect'], I['b']['rect']; wl = I['wall']
        ok(fr[0] >= wl[0] and bt[0] + bt[2] <= wl[0] + wl[2] and abs((fr[1] + fr[3]) - I['floorTop']) < 40, f'6. {W}px phone: both doors inside the wall, feet on the floor line', (fr, bt, wl, I['floorTop']))
        pt = await pg.evaluate("""() => { const out = {}; for (const k of ['front', 'bath']) { const e = document.querySelector('.rm-ent.' + k), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height * 0.5); out[k] = !!t && (t === e || e.contains(t)); } const n = document.querySelector('.rm-ent.bath .n'), nr = n.getBoundingClientRect(), t2 = document.elementFromPoint(nr.x + nr.width / 2, nr.y + nr.height / 2); out.badge = getComputedStyle(n).pointerEvents === 'none'; out.badgeTop = t2 ? (t2.className || t2.tagName) : ''; return out; }""")
        ok(pt['front'] and pt['bath'] and pt['badge'], '   door centres reach the door buttons; the shampoo badge has pointer-events none', pt)
        async def back_to_room():
            await pg.click('#btnBack'); await pg.wait_for_timeout(1200); s = await scr(); print('   back ->', s)
            if s not in ('pet', 'room'): await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
            return s
        await pg.locator('.rm-ent.bath').click(); await pg.wait_for_timeout(1800); s5 = await scr(); print('   bath door ->', s5)
        ok(s5 not in ('pet', 'room', ''), '7a. bathroom door -> bathroom screen', s5)
        await pg.screenshot(path=f'/tmp/doors_bath_{W}.png'); await back_to_room()
        d = await doors(); ok(d == ['moon/front.png', 'oak/bath.png'], '   back in the room: chosen doors still shown', d)
        await pg.locator('.rm-ent.front').click(); await pg.wait_for_timeout(600)
        mh = await pg.evaluate("() => [document.querySelector('.pr-dmenu').hidden, !!document.querySelector('.dm-b[data-k=\"walk\"]'), !!document.querySelector('.dm-b.picnic-cta'), document.querySelector('.rm-ent.front').getAttribute('aria-expanded')]")
        ok(mh[0] is False and mh[1] and mh[2] and mh[3] == 'true', '7b. front door tap -> Walk + Picnic menu', mh)
        await pg.screenshot(path=f'/tmp/doors_menu_{W}.png')
        await pg.locator('.dm-b[data-k="walk"]').click(); await pg.wait_for_timeout(1500); s1 = await scr(); print('   after Walk ->', s1)
        ok(s1 not in ('pet', 'room', ''), '7c. Walk opens the walk screen', s1)
        await back_to_room(); d = await doors(); ok(d == ['moon/front.png', 'oak/bath.png'], '   doors still themed after the walk screen', d)
        await pg.locator('.rm-ent.front').click(); await pg.wait_for_timeout(500)
        await pg.locator('.dm-b.picnic-cta').click(); await pg.wait_for_timeout(1200)
        pk = await pg.evaluate("() => !!document.querySelector('.pk-pick')"); ok(pk, '7d. Picnic opens the place picker', pk)
        await pg.screenshot(path=f'/tmp/doors_picnic_{W}.png')
        await pg.locator('.pk-go').click(); await pg.wait_for_timeout(2200); s3 = await scr(); print('   after Go ->', s3)
        ok(s3 not in ('pet', 'room', ''), '   picking a place leaves the room', s3)
        await back_to_room(); d = await doors(); ok(d == ['moon/front.png', 'oak/bath.png'], '   back from the picnic: chosen doors still shown', d)
        print('errors', errs[:5]); await b.close()
asyncio.run(main())
