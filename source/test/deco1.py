"""Wallpapers & floors: shop cards, preview, buy once, apply for free, My Items, room layers, saved."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import ok
from furn1 import state, put
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        bad = []; pg.on('response', lambda r: bad.append(r.url) if r.status >= 400 else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        if await pg.locator('.pr-tut .ok').count(): await pg.click('.pr-tut .ok')
        S = await state(pg); S['home']['dog']['items'] = {'dog.house.3': {'sp': 'dog', 'slot': 'backL', 'at': 1}, 'dog.bed.3': {'sp': 'dog', 'slot': 'backR', 'at': 2}, 'dog.rug.3': {'sp': 'dog', 'slot': 'rug', 'at': 3}}
        await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2400); await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(600); await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(700)
        cards = await pg.eval_on_selector_all('.sh-deco', 'els => els.map(e => [e.dataset.d, e.querySelector("b").textContent, (e.querySelector(".dc-buy, .dc-apply, .dc-eq") || {}).textContent])')
        heads = await pg.eval_on_selector_all('.sh-line h4', 'els => els.map(e => e.textContent)')
        ok(heads[:2] == ['Wallpapers', 'Floors'] and len(cards) == 25 and sum(1 for c in cards if c[2] == 'Buy · 200') == 23 and [c[2] for c in cards if 'default' in c[0]] == ['Equipped', 'Equipped'], '1. Decor has Wallpapers and Floors: 14 wallpapers + 9 floors at "Buy · 200", the old wall and floor free and Equipped', [c[1] for c in cards[:11]])
        await pg.screenshot(path='shots/dc1_shop.png', full_page=True)
        b0 = await bal(pg)
        await pg.click('[data-d="wall-ribbon"] .dc-buy'); await pg.wait_for_timeout(400)
        ok(await bal(pg) == b0 and (await pg.inner_text('.shop-msg')) == f'Need {200 - b0} more coins.', '2. not enough coins: blocked, says how many more', await pg.inner_text('.shop-msg'))
        S = await state(pg); S['coins']['balance'] = 450; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2400); await pg.click('#btnMe'); await pg.wait_for_timeout(1200)
        await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(500); await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(600)
        await pg.click('[data-d="wall-ribbon"] .dc-prev'); await pg.wait_for_timeout(500)
        pv = await pg.evaluate("() => { const r = document.querySelector('.dc-room'); return [r.dataset.wall, r.dataset.floor, document.querySelector('.dc-go').textContent, !!r.querySelector('.p svg')]; }")
        ok(pv == ['ribbon', 'default', 'Buy · 200', True] and await bal(pg) == 450, '3. preview shows the wallpaper in the room with the current floor and the pet; no coins taken', pv)
        await pg.screenshot(path='shots/dc2_preview.png')
        await pg.click('.dc-go'); await pg.wait_for_timeout(500)
        S = await state(pg)
        ok(await bal(pg) == 250 and S['deco']['wall'] == 'wall-ribbon' and (await pg.inner_text('[data-d="wall-ribbon"] .dc-eq')) == 'Equipped' and (await pg.inner_text('[data-d="wall-default"] .dc-apply')) == 'Apply', '4. buy: −200 once, owned for good, applied (Equipped); old wallpaper now says Apply', (await bal(pg), S['deco']))
        fb = pg.locator('[data-d="floor-moon"] .dc-buy'); await fb.dblclick(); await pg.wait_for_timeout(500)
        S = await state(pg); led = [e for e in S['ledger'] if e['w'] == 'Bought Moon Station Floor']
        ok(await bal(pg) == 50 and len(led) == 1 and S['deco']['floor'] == 'floor-moon', '   double tap on Buy charges once', (await bal(pg), len(led)))
        await pg.click('[data-d="wall-default"] .dc-apply'); await pg.wait_for_timeout(300); await pg.click('[data-d="wall-ribbon"] .dc-apply'); await pg.wait_for_timeout(300)
        ok(await bal(pg) == 50 and (await state(pg))['deco']['wall'] == 'wall-ribbon', '5. owned items switch back and forth for free')
        await pg.click('.sh-tabs button[data-k="mine"]'); await pg.wait_for_timeout(400)
        mine = await pg.eval_on_selector_all('.mi-row[data-d]', 'els => els.map(e => [e.querySelector("b").textContent, e.querySelector(".mi-b").textContent.trim()])')
        ok(['Ribbon Palace Wallpaper', 'Equipped'] in mine and ['Moon Station Floor', 'Equipped'] in mine and ['Old Room Wallpaper', 'Apply'] in mine, '6. My Items lists the wallpapers and floors', mine)
        await pg.click('.my-tabs button[data-k="room"]'); await pg.wait_for_timeout(2600)
        rm = await pg.evaluate("() => { const r = document.querySelector('.pr-room'), w = getComputedStyle(document.querySelector('.pr-wall')), f = getComputedStyle(document.querySelector('.pr-floorl')), wb = document.querySelector('.pr-wall').getBoundingClientRect(), fb = document.querySelector('.pr-floorl').getBoundingClientRect(); return [r.dataset.wall, r.dataset.floor, /wall-princess-(dog|cat|rabbit|hamster)/.test(w.backgroundImage), /floor-moon/.test(f.backgroundImage), w.backgroundSize, Math.round(wb.bottom) === Math.round(fb.top), Math.round(wb.top), Math.round(fb.bottom), document.querySelectorAll('.pr-furn .f-item, .pr-rug .f-item').length]; }")
        ok(rm[:4] == ['ribbon', 'moon', True, True] and rm[4] == 'auto 100%' and rm[5] and rm[6] == 0 and rm[7] == 844 and rm[8] == 4, '7. room: wallpaper fills the wall, floor fills the floor (sheet wallpaper at full wall height, no stretch, no gap), themes mixed, furniture kept', rm)
        await pg.screenshot(path='shots/dc3_room_mix.png')
        await pg.reload(); await pg.wait_for_timeout(2400); await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
        ok(await pg.evaluate("() => document.querySelector('.pr-room').dataset.wall + '/' + document.querySelector('.pr-room').dataset.floor") == 'ribbon/moon', '   after reload the same wallpaper and floor are still on')
        for th in ['oak', 'lavender', 'forest', 'moon', 'ribbon']:
            S = await state(pg); S['deco']['owned'].update({f'wall-{th}': 1, f'floor-{th}': 1}); S['deco']['wall'] = f'wall-{th}'; S['deco']['floor'] = f'floor-{th}'
            await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2300); await pg.click('#btnMe'); await pg.wait_for_timeout(2400)
            await pg.screenshot(path=f'shots/dt_{th}.png')
        ok(not errs and not [u for u in bad if 'deco/' in u], '8. no errors, all pictures load', (errs[:2], bad[:2]))
        await b.close()
asyncio.run(main())
