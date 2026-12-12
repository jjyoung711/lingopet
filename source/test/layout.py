import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from expr import SET, K
W, H = int(sys.argv[1]), int(sys.argv[2])
MEAS = """() => { const q = (s) => { const e = document.querySelector(s); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; };
  const v = document.querySelector('#view') || document.querySelector('.view');
  return { inner: innerHeight, header: q('header') || q('.topbar'), view: q('.view'), viewScroll: [v.scrollHeight, v.clientHeight], mytop: q('.my-top'), name: q('.pr-top'), gauges: q('.pr-gauges'), stage: q('.pr-stage'), msg: q('.pr-msg'), bar: q('.pr-bar'), panel: q('.pr-panel') }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2.75, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Kongi')
        await pg.evaluate(SET, [K, {'dog': {'food': 94, 'water': 100, 'petClean': 94, 'roomClean': 70, 'aff': 94}}]); await pg.reload(); await pg.wait_for_timeout(900); await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
        print('normal:', await pg.evaluate(MEAS))
        await pg.screenshot(path='shots/l0.png')
        await pg.click('.pr-bar [data-k="clean"]', force=True); await pg.wait_for_timeout(600)
        print('clean :', await pg.evaluate(MEAS)); await pg.screenshot(path='shots/l1.png')
        await b.close()
asyncio.run(main())
