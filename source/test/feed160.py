"""New care frames (eat2/drink2 from the 18 body sheets): feeding and drinking still run, pet reaches the bowl, gauges go up once."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
U = 'http://127.0.0.1:8766/'
async def run(b, sp, nth, bowl):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2200); await adopt(pg, sp, nth)
    if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
    r = await pg.evaluate(f"() => window.__furnTry('{bowl}')"); await pg.wait_for_timeout(700)
    out = [sp, nth, r and r['id']]
    for k in ['food', 'water']:
        n0 = await pg.inner_text(f'.pr-bar .it[data-k="{k}"] .n')
        await pg.click(f'.pr-bar .it[data-k="{k}"]'); await pg.wait_for_timeout(400)
        if await pg.locator('.sh-tabs').count():      # empty → shop: buy one and come back
            await pg.locator('.sh-item .buy').first.click(); await pg.wait_for_timeout(500)
            await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
            n0 = await pg.inner_text(f'.pr-bar .it[data-k="{k}"] .n'); await pg.click(f'.pr-bar .it[data-k="{k}"]'); await pg.wait_for_timeout(300)
        await pg.click(f'.pr-bar .it[data-k="{k}"]', force=True); await pg.click(f'.pr-bar .it[data-k="{k}"]', force=True)      # mashing
        seen = set()
        for i in range(30):
            f = await pg.evaluate("() => { const c = document.querySelector('.rm-dog .pet-clip'); return c && !c.hidden ? c.style.backgroundPosition : ''; }")
            if f: seen.add(f)
            if i == 9: await pg.screenshot(path=f'/home/claude/hub/test/shots/feed_{sp}{nth}_{k}.png')
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(1500)
        n1 = await pg.inner_text(f'.pr-bar .it[data-k="{k}"] .n')
        out.append(f'{k}: frames {len(seen)} inv {n0}->{n1}')
    print(out, errs[:2]); await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sp, nth, bowl in [('dog', 3, 'bowls'), ('rabbit', 0, 'bowls'), ('hamster', 0, 'bowl'), ('other', 0, 'bowls')]:
            await run(b, sp, nth, bowl)
        await b.close()
asyncio.run(main())
