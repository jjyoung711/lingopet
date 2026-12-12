import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        import sys
        await adopt(pg, sys.argv[1], int(sys.argv[2]), 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 900; S.dog.outfit = 'baroque';")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); window.__skipExitSave = true; }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        await pg.click('.pr-nav [data-k="shop"]', force=True); await pg.wait_for_timeout(1200); await pg.click('.sh-tabs button[data-k="wear"]', force=True); await pg.wait_for_timeout(1500)
        print(await pg.evaluate("""() => [...document.querySelectorAll('.pet-spr')].filter(e => e.getBoundingClientRect().width > 5).map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return [e.className, e.dataset.sheet, Math.round(r.width), Math.round(r.height), cs.backgroundImage.slice(0, 40), (e.parentElement.className || '').toString().slice(0, 30), (e.closest('[class]').className||'').toString().slice(0,40)]; })"""))
        await pg.wait_for_timeout(2500); await pg.add_style_tag(content='.wr-pet{height:300px!important;margin-top:10px!important}'); await pg.wait_for_timeout(800); await pg.screenshot(path='/tmp/wear_norm_' + sys.argv[1] + sys.argv[2] + '.png'); await b.close()
asyncio.run(main())
