"""Pet Shop: Toys is its own tab next to Care / Furniture / Decor / My Items; top tabs = room + shop only (no streak); streak screen has no pet tabs."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
U = 'http://127.0.0.1:8766/'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (W, H, tag) in [(390, 844, 'm'), (320, 568, 's')]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
            await adopt(pg)
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
            await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(700)
            top = await pg.evaluate("() => [...document.querySelectorAll('.my-tabs button')].map(b => [b.dataset.k, b.getAttribute('aria-selected'), Math.round(b.getBoundingClientRect().width)])")
            ok([t[0] for t in top] == ['room', 'shop'] and top[1][1] == 'true' and abs(top[0][2] - top[1][2]) <= 1, f'{W}×{H} shop: top tabs = room + shop only (no streak), same width', top)
            tabs = await pg.evaluate("() => { const n = document.querySelector('.sh-tabs').getBoundingClientRect(); return [...document.querySelectorAll('.sh-tabs button')].map(b => { const r = b.getBoundingClientRect(); return [b.dataset.k, b.textContent, r.left >= n.left - 0.5 && r.right <= n.right + 0.5, b.scrollWidth <= b.clientWidth + 1, Math.round(r.top)]; }); }")
            ok([t[1] for t in tabs] == ['Care', 'Furniture', 'Toys', 'Decor', 'My Items'] and all(t[2] and t[3] for t in tabs) and len(set(t[4] for t in tabs)) == 1, '   shop tabs in one row: Care · Furniture · Toys · Decor · My Items, nothing cut off', tabs)
            await pg.click('.sh-tabs button[data-k="toys"]'); await pg.wait_for_timeout(500)
            toys = await pg.evaluate("() => ({ sel: document.querySelector('.sh-tabs button[aria-selected=\"true\"]').dataset.k, names: [...document.querySelectorAll('.shop-body .sh-item b')].map(e => e.textContent), heads: [...document.querySelectorAll('.shop-body h4')].map(e => e.textContent) })")
            await pg.screenshot(path=f'shots/st_{tag}_toys.png')
            ok(toys['sel'] == 'toys' and len(toys['names']) == 4 and toys['heads'] == [], '   Toys tab: Ball, chew toy and this animal\'s two premium toys, nothing else', toys)
            await pg.click('.sh-tabs button[data-k="furniture"]'); await pg.wait_for_timeout(700)
            fh = await pg.evaluate("() => [[...document.querySelectorAll('.shop-body h4')].map(e => e.textContent), document.querySelectorAll('.shop-body .sh-tiers > *').length]")
            ok('Toys' not in fh[0] and len(fh[0]) in (6, 7) and fh[1] in (48, 51), '   Furniture tab: this animal\'s kinds (old 4 tiers + the 8 newer styles for house · bed · bowls), no Toys section at the bottom', fh)
            await pg.click('.my-tabs button[data-k="room"]'); await pg.wait_for_timeout(1800)
            if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok'); await pg.wait_for_timeout(300)
            await pg.click('.pr-bar [data-k="toys"]', force=True); await pg.wait_for_timeout(500)
            await pg.click('.iv-shop'); await pg.wait_for_timeout(800)
            sel = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, (document.querySelector('.sh-tabs button[aria-selected=\"true\"]') || {dataset: {}}).dataset.k]")
            ok(sel == ['shop', 'toys'], '   no toys yet: the toy inventory in the room → "Pet Shop" button opens the Toys tab', sel)
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(1300); await pg.click('.hub-streak'); await pg.wait_for_timeout(600)
            sk = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, document.querySelectorAll('.my-tabs').length, (document.querySelector('.streak .h-title') || {}).textContent, document.querySelectorAll('.sk-days li').length]")
            await pg.screenshot(path=f'shots/st_{tag}_streak.png')
            ok(sk == ['progress', 0, '7-Day Streak', 7], '   7-Day Streak screen (from home): no pet tabs, just the streak', sk)
            await pg.click('#btnBack'); await pg.wait_for_timeout(500)
            ok(await pg.evaluate("() => document.querySelector('#app').dataset.screen") == 'hub', '   Back → home')
            ok(not errs, '   no errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
