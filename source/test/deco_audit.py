import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
from art_audit import HOOK
PAIRS = [('wall-oak','floor-oak'),('wall-forest','floor-forest'),('wall-lavender','floor-lavender'),('wall-moon','floor-moon'),('wall-ribbon','floor-ribbon'),('wall-gothic','floor-default'),('wall-pure_white','floor-pure_white'),('wall-cozy_cabin','floor-cozy_cabin'),('wall-jungle_haven','floor-jungle_haven'),('wall-brick_pop','floor-brick_pop')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}"); await ctx.add_init_script(HOOK)
        pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        for w, f in PAIRS:
            await mod(pg, f"S.tutorialDone = true; S.deco = {{ wall: '{w}', floor: '{f}', owned: {{ '{w}': 1, '{f}': 1 }} }};")
            await pg.reload(); await pg.wait_for_timeout(2200)
            for _ in range(3):
                await pg.evaluate('() => window.__scan && window.__scan()'); await pg.wait_for_timeout(400)
            au = await pg.evaluate('() => window.__au'); print(w, f, {k.split(' ',1)[1][-40:]: round(v['max'],2) for k, v in au.items() if 'deco' in k})
        await b.close()
asyncio.run(main())
