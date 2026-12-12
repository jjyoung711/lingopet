"""Old furniture becomes the same kind in the new set; decor tab keeps wall/window items; feeding walks to the new bowls (hamster water → bottle)."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import ok
from furn1 import state, put
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        if await pg.locator('.pr-tut .ok').count(): await pg.click('.pr-tut .ok')
        S = await state(pg); c0 = S['coins']['balance']
        S['home']['dog']['items'] = {'dog.house': {'sp': 'dog', 'slot': 'backL', 'at': 1}, 'dog.frame': {'sp': 'dog', 'slot': 'wallL', 'at': 2}, 'dog.dishset': {'sp': 'dog', 'slot': 'dish', 'at': 3}, 'dog.bed': {'sp': 'dog', 'slot': None, 'at': 4}}
        await put(pg, S); await pg.reload(); await pg.wait_for_timeout(1200); await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
        # feeding walks to the new bowl set
        dish = await pg.evaluate("() => { const d = document.querySelector('.f-dish'); return d ? [d.classList.contains('img'), d.getBoundingClientRect().left] : null; }")
        await pg.click('.it[data-k="food"]'); await pg.wait_for_timeout(2600)
        st = await pg.evaluate("() => { const d = document.querySelector('.f-dish').getBoundingClientRect(), p = document.querySelector('.rm-dog').getBoundingClientRect(); return [d.left, d.right, p.left, p.right]; }")
        ok(dish and dish[0] and st[2] < st[1] and st[3] > st[0], '2. feeding: the pet walks to the new bowl set', st)
        await pg.wait_for_timeout(1500)
        S = await state(pg); it = S['home']['dog']['items']
        ok(it.get('dog.house.2', {}).get('slot') == 'backL' and it.get('dog.bowls.1', {}).get('slot') == 'dish' and 'dog.bed.1' in it and it['dog.bed.1']['slot'] is None and it.get('dog.frame', {}).get('slot') == 'wallL' and not any(k in it for k in ('dog.house', 'dog.dishset', 'dog.bed')) and S['coins']['balance'] == c0 - 0,
           '1. old items → same kind in the new set (house → Classic, others → Basic), same spots, frame kept, coins unchanged', it)
        await pg.click('.pr-nav [data-k="shop"], .my-tabs button[data-k="shop"]'); await pg.wait_for_timeout(500); await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(500)
        dec = await pg.eval_on_selector_all('.shop-grid .sh-item b', 'els => els.map(e => e.textContent)')
        ok('Wall Frame' in dec and not any(x in dec for x in ['Small Rug', 'Fluffy Bed']), '3. Decor tab: old wall/window decor stays; replaced items are gone', dec)
        await pg.click('.sh-tabs button[data-k="mine"]'); await pg.wait_for_timeout(500)
        mine = await pg.eval_on_selector_all('.mi-row b', 'els => els.map(e => e.textContent)')
        ok('Classic Dog House' in mine and 'Basic Bed' in mine, '   My Items lists the new names', mine)
        await ctx.close()
        # hamster: water goes to the bottle
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await adopt(pg, 'hamster', 0, 'Bo')
        if await pg.locator('.pr-tut .ok').count(): await pg.click('.pr-tut .ok')
        S = await state(pg); S['home']['hamster']['items'] = {'ham.bottle.3': {'sp': 'hamster', 'slot': 'bottle', 'at': 1}, 'ham.bowl.2': {'sp': 'hamster', 'slot': 'dish', 'at': 2}}
        S['dog']['water'] = 40
        await put(pg, S); await pg.reload(); await pg.wait_for_timeout(1200); await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
        await pg.click('.it[data-k="water"]'); await pg.wait_for_timeout(2600)
        st = await pg.evaluate("() => { const d = document.querySelector('.f-bottle').getBoundingClientRect(), p = document.querySelector('.rm-dog').getBoundingClientRect(), s = document.querySelector('.pr-stage').getBoundingClientRect(); return [d.left - s.left, d.right - s.left, p.left - s.left, p.right - s.left]; }")
        ok(st[2] < st[1] and st[3] > st[0], '4. hamster water: walks to the water bottle', st)
        await pg.locator('.pr-stage').screenshot(path='shots/fr_ham_water.png')
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
