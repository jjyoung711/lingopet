import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 2759;")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        await pg.click('.pr-nav [data-k="shop"]', force=True); await pg.wait_for_timeout(1200); await pg.click('.sh-tabs button[data-k="wear"]', force=True); await pg.wait_for_timeout(1000)
        print('subtabs', await pg.evaluate("() => [...document.querySelectorAll('.wr-sub button, .sh-sub button, [data-k]')].map(e => e.dataset.k + ':' + e.textContent.trim()).filter(s => /outfit|acc/i.test(s)).slice(0,6)"))
        await pg.get_by_text('Outfits', exact=True).first.click(force=True); await pg.wait_for_timeout(1200)
        await pg.wait_for_timeout(800); pics = pg.locator('.wr-try'); print('pics', await pics.count())
        await pg.screenshot(path='/tmp/wear_out0.png')
        await pics.nth(3).click(force=True); await pg.wait_for_timeout(2500)
        print(await pg.evaluate("""() => [...document.querySelectorAll('.wardrobe-preview, .wardrobe-preview *')].map(e => { const r = e.getBoundingClientRect(); const g = (n) => (e.getAttribute && e.getAttribute(n)) || ''; return [String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).slice(0, 24), e.localName, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), g('viewBox'), g('width') + 'x' + g('height'), g('x') + ',' + g('y'), g('href').slice(0, 36)].join(' | '); })"""))
        await pg.add_style_tag(content='.wardrobe-preview .pet-fig{width:340px!important;height:340px!important}.wardrobe-preview{height:auto!important}')
        await pg.wait_for_timeout(600)
        el = pg.locator('.wardrobe-preview'); await el.screenshot(path='/tmp/wear_big.png')
        await pg.screenshot(path='/tmp/wear_outfit.png'); print('errors', [e for e in errs if 'favicon' not in e][:3]); await b.close()
asyncio.run(main())
