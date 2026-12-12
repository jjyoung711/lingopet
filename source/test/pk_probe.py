import asyncio, sys, json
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
        r = await pg.evaluate("() => { const I = PicnicCore.ITEM; const o = {}; Object.keys(I).forEach(k => { const v = I[k]; if (v.dest === 'yard' && !v.prop) (o[v.fam] = o[v.fam] || []).push(k); }); return o; }")
        print(json.dumps(r)[:600])
        r2 = await pg.evaluate("() => { const I = PicnicCore.ITEM; return Object.keys(I).filter(k => I[k].dest !== 'yard' && !I[k].prop).slice(0, 12).map(k => [k, I[k].dest, I[k].fam]); }")
        print(r2)
        await b.close()
asyncio.run(main())
