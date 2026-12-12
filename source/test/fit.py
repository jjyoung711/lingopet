import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from expr import SET, K
M = """() => { const v = document.querySelector('.view'), vr = v.getBoundingClientRect(), q = (s) => { const e = document.querySelector(s); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return Math.round(r.bottom - vr.bottom); };
  return { overflow: v.scrollHeight - v.clientHeight, stageW: Math.round(document.querySelector('.pr-stage').getBoundingClientRect().width), barBottom: q('.pr-bar'), panelBottom: q('.pr-panel'), btnsBottom: q('.pr-panel .b3') }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for W, H in [(393, 685), (360, 600), (393, 760), (412, 640)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2.75, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
            await adopt(pg, 'dog', 3, 'Kongi')
            await pg.evaluate(SET, [K, {'dog': {'food': 94, 'water': 100, 'petClean': 60, 'roomClean': 70, 'aff': 94}, 'inv': {'shampoo': 2}}]); await pg.reload(); await pg.wait_for_timeout(900); await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
            n = await pg.evaluate(M)
            await pg.click('.pr-bar [data-k="clean"]', force=True); await pg.wait_for_timeout(900); c = await pg.evaluate(M)
            await pg.screenshot(path=f'shots/fit_clean_{W}x{H}.png')
            await pg.click('.pr-panel .done'); await pg.wait_for_timeout(600)
            await pg.click('.pr-bar [data-k="shampoo"]', force=True); await pg.wait_for_timeout(900); bp = await pg.evaluate(M)
            await pg.click('.pr-panel .go'); await pg.wait_for_timeout(900); bs = await pg.evaluate(M)
            await pg.screenshot(path=f'shots/fit_bath_{W}x{H}.png')
            print(f'{W}x{H}: normal {n} | clean {c} | bath pick {bp["btnsBottom"]} scrub {bs["btnsBottom"]} | errors {errs[:2]}')
            await ctx.close()
        await b.close()
asyncio.run(main())
