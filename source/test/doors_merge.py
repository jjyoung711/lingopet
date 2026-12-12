"""Shop Decor > Doors: no duplicate card when wallpaper theme == tab theme; furniture buy pop stays in its cell."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, st, ok
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=60; S.deco.owned['wall-dancheong']=1; S.deco.wall='wall-dancheong'; S.coins.balance=20000; S.coins.earned=20000;")
        async def decor():
            await pg.reload(); await pg.wait_for_timeout(900)
            for _ in range(3):
                await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(200)
            await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
            await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(700); await pg.click('.sh-tabs button[data-k="decor"]'); await pg.wait_for_timeout(900)
            await pg.evaluate("() => { const c = [...document.querySelectorAll('.sty-bar .sty-chip')].find(x => /Hanok/.test(x.textContent) && !x.closest('.dr-scope')); if (c) c.click(); }"); await pg.wait_for_timeout(700)
        cards = lambda: pg.eval_on_selector_all('.dr-card', 'els => els.map(e => [e.dataset.door, e.querySelector("b").textContent, (e.querySelector(".dc-eq, .dc-apply")||{}).textContent])')
        # 1. follow mode (no pick), wallpaper = Hanok, tab = Hanok
        await decor(); c = await cards(); ok(c == [['dancheong', 'Hanok Palace', 'Equipped']], '1. follow mode + Hanok tab: ONE card, Equipped', c)
        # 2. pinned to hanok -> same single card
        await mod(pg, "S.deco.doors={front:'dancheong',bath:'dancheong'};"); await decor(); c = await cards(); ok(c == [['dancheong', 'Hanok Palace', 'Equipped']], '2. pinned Hanok: still ONE card, Equipped', c)
        # 3. pinned to oak -> single card with Apply; tap -> follow mode, Equipped
        await mod(pg, "S.deco.doors={front:'oak',bath:'oak'};"); await decor(); c = await cards(); ok(c == [['dancheong', 'Hanok Palace', 'Apply']], '3. pinned Oak: ONE Hanok card with Apply', c)
        await pg.click('.dr-card[data-door="dancheong"] .dc-apply'); await pg.wait_for_timeout(500)
        S = await st(pg); d = (S.get('deco') or {}).get('doors') if isinstance(S, dict) else None
        c = await cards(); ok(c == [['dancheong', 'Hanok Palace', 'Equipped']], '   tap Apply -> Equipped', c); print('   doors state', d)
        # 4. wallpaper = default, Hanok tab: Match card + Hanok card (different art)
        await mod(pg, "S.deco.wall='wall-default'; S.deco.doors=null;"); await decor(); c = await cards(); ok(len(c) == 2 and c[0][0] == 'auto' and c[1][0] == 'dancheong', '4. other wallpaper: Match wallpaper + Hanok (2 cards, distinct art)', c)
        # 5. furniture buy pop: card stays inside its own cell
        await pg.click('.sh-tabs button[data-k="furn"], .sh-tabs button[data-k="furniture"]'); await pg.wait_for_timeout(800)
        await pg.evaluate("() => { const c = [...document.querySelectorAll('.sty-bar .sty-chip')].find(x => /Hanok/.test(x.textContent)); if (c) c.click(); }"); await pg.wait_for_timeout(700)
        n = await pg.locator('.sh-tier .buy:not(.short)').count(); print('   buyable cards', n)
        if n:
            card = pg.locator('.sh-tier:has(.buy:not(.short))').first; box0 = await card.bounding_box()
            await card.locator('.buy').click(); mx = 0
            for _ in range(10):
                await pg.wait_for_timeout(60)
                bb = await pg.evaluate("() => { const e = document.querySelector('.sh-tier.pop'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }")
                if bb: mx = max(mx, abs(bb[0] + bb[2]/2 - box0['x'] - box0['width']/2) + abs(bb[1] + bb[3]/2 - box0['y'] - box0['height']/2))
            ok(mx < 20, '5. bought card stays centered in its cell during the pop (max center drift px)', round(mx, 1))
        print('errors', errs); await b.close()
asyncio.run(main())
