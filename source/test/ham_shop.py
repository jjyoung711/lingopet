import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
        await adopt(pg, 'hamster', 0, 'Bebe'); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => document.querySelector('.pr-nav [data-k=shop]').click()"); await pg.wait_for_timeout(1200)
        tabs = await pg.evaluate("() => [...document.querySelectorAll('.shop-tabs button, .sh-tabs button, [role=tab]')].map(b => b.textContent.trim()+'|'+(b.dataset.k||b.dataset.t||''))")
        print('tabs', tabs[:8])
        await pg.evaluate("() => { const t = [...document.querySelectorAll('button')].find(b => /furniture/i.test(b.textContent)); if (t) t.click(); }"); await pg.wait_for_timeout(1200)
        cards = await pg.evaluate("() => [...document.querySelectorAll('.shop-body [data-f]')].map(c => c.dataset.f + ' ' + (c.querySelector('img')||{}).src).filter(x => /bowl|bottle/.test(x)).map(x => x.replace(/http:\\/\\/[^\\/]+\\//,''))")
        print(len(cards)); [print(c) for c in cards[:30]]
        await pg.evaluate("() => { const c = document.querySelector('.shop-body [data-f=\"ham.bowls.free\"]'); if (c) c.scrollIntoView({block:'center'}); }"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/ham_shop.png')
        await b.close()
asyncio.run(main())
