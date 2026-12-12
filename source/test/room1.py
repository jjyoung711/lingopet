"""Full-screen pet room: layout shots at several sizes."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from furn1 import state, put, LINES, PRE, SLOT
async def main():
    sp = sys.argv[1] if len(sys.argv) > 1 else 'dog'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (W, H) in [(390, 844), (360, 640), (768, 1024)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=True, is_mobile=W < 700)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(2600); await pg.mouse.click(5, 300)
            await adopt(pg, sp, 3 if sp == 'dog' else 0, 'Yuni')
            if await pg.locator('.pr-tut .ok').count(): await pg.click('.pr-tut .ok')
            S = await state(pg); S['dog']['food'] = 62; S['dog']['aff'] = 28
            S['home'][sp]['items'] = {f'{PRE[sp]}.{ln}.2': {'sp': sp, 'slot': SLOT[sp][i], 'at': 1} for i, ln in enumerate(LINES[sp])}
            await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await pg.click('#btnMe'); await pg.wait_for_timeout(2600)
            await pg.screenshot(path=f'shots/rf_{sp}_{W}.png')
            g = await pg.evaluate("""() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
              return { room: r('.pr-room'), hud: r('.pr-gauges'), nav: r('.pr-nav'), dog: r('.rm-dog'), bar: r('.pr-bar'), stage: r('.pr-stage'), wall: r('.pr-wall'), vh: innerHeight, sh: document.scrollingElement.scrollHeight, g: [...document.querySelectorAll('.pr-g em')].map(e => e.textContent) }; }""")
            print(W, H, g, errs[:2])
            await ctx.close()
        await b.close()
asyncio.run(main())
