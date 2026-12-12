import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from connect1 import FAKE, BOARD, CORE
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE.replace('}, 600); }', '}, 2500); }')); pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await pg.evaluate('(src) => { window.CC = new Function(src + "; return ConnectCore;")(); }', CORE); await adopt(pg, 'dog', 1, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(350)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250)
        await pg.click('.toc-card >> nth=1'); await pg.wait_for_timeout(450); await pg.screenshot(path='shots/c0_modes.png')
        el = lambda i: pg.locator(f'.wc-card[data-cell="{i}"]')
        for _ in range(15):
            await pg.click('.mode:has-text("Word Connect")') if await pg.locator('.mode:has-text("Word Connect")').count() else await pg.click('#tools button')
            await pg.wait_for_timeout(1200)
            B = await pg.evaluate(BOARD)
            f = await pg.evaluate("(B) => { const m = {}; B.cells.forEach((w, i) => { if (w) (m[w] = m[w] || []).push(i); }); for (const w in m) { const p = CC.path(B.R, B.C, B.cells, m[w][0], m[w][1]); if (p && p.length === 4 && p.some(([r, c]) => r < 0 || c < 0 || r >= B.R || c >= B.C)) return { a: m[w][0], b: m[w][1] }; } return null; }", B)
            if f: break
        await el(f['a']).click(); await pg.wait_for_timeout(200); await el(f['b']).click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/c4_line.png')
        await b.close()
asyncio.run(main())
