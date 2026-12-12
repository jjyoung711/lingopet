import asyncio, sys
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
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 900; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90;")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); window.__skipExitSave = true; }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        await pg.evaluate("() => window.__picnic.go('yard')"); 
        for t in (800, 2500, 5000):
            await pg.wait_for_timeout(t if t==800 else 1700)
            print(t, await pg.evaluate("""() => [...document.querySelectorAll('.pet-spr')].map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return [e.className, Math.round(r.width), Math.round(r.height), cs.backgroundImage.slice(0, 50), cs.backgroundSize]; })"""))
        await pg.screenshot(path='/tmp/yard_ad.png'); await b.close()
asyncio.run(main())
