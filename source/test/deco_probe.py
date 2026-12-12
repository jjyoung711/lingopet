import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        for w in ('wall-gothic', 'wall-pure_white', 'wall-moon'):
            await mod(pg, f"S.tutorialDone = true; S.deco = {{ wall: '{w}', floor: 'floor-default', owned: {{ '{w}': 1 }} }};")
            await pg.reload(); await pg.wait_for_timeout(2400)
            print(w, await pg.evaluate("""() => { const out = []; for (const el of document.querySelectorAll('*')) { const cs = getComputedStyle(el), bi = cs.backgroundImage; if (bi && bi.includes('deco')) { const r = el.getBoundingClientRect(); out.push([el.className.toString().slice(0, 30), bi.slice(0, 70), cs.backgroundSize, Math.round(r.width), Math.round(r.height)]); } if (el.tagName === 'IMG' && el.currentSrc.includes('deco')) { const r = el.getBoundingClientRect(); out.push(['IMG', el.currentSrc.slice(-40), el.naturalWidth, Math.round(r.width), Math.round(r.height)]); } } return out; }"""))
        await b.close()
asyncio.run(main())
