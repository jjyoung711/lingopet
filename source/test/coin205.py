"""205단계 확인: 첫 시도 +2 · 한 번 틀린 뒤 +1 · 두 번 틀린 뒤 0 · 틀려도 깎지 않음 · 짝 맞추기(flat) +1"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT, bal
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}); await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await adopt(pg, 'dog', 0, 'Max')
        b0 = await bal(pg); out = []
        for name, js in [('first try', "a.right()"), ('1 wrong then right', "a.wrong(); a.right()"), ('2 wrong then right', "a.wrong(); a.wrong(); a.right()"), ('slow then right', "a.slow(); a.right()"), ('wrong only', "a.wrong(); a.wrong(); a.wrong()")]:
            x = await bal(pg); await pg.evaluate("() => { const a = __attemptTest({ cid: 't' + Math.random() }); " + js + "; a.close(); }"); await pg.wait_for_timeout(200)
            out.append((name, await bal(pg) - x))
        x = await bal(pg); await pg.evaluate("() => { const a = __attemptTest({ cid: 'f' + Math.random(), flat: true }); a.right(); a.close(); }"); await pg.wait_for_timeout(200); out.append(('flat pair', await bal(pg) - x))
        print(out, 'msg', await pg.evaluate("() => { const m = document.querySelector('.coin-msg'); return m ? m.className + ' | ' + m.textContent : null; }"))
        print('errors', errs); await b.close()
asyncio.run(main())
