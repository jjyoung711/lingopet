import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 5000; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.picnic = S.picnic || { v: 1, own: {}, scene: {}, visit: null, log: [] }; S.picnic.own['beach.blue.parasol'] = 1; S.picnic.own['camp.green.tent'] = 1;")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        print(await pg.evaluate("() => JSON.stringify(window.__picnic.go('beach'))")); await pg.wait_for_timeout(2500)
        await pg.mouse.click(378, 80); await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/shop_beach0.png')
        print('chips', await pg.evaluate("() => [...document.querySelectorAll('.sty-chip')].map(c => c.textContent + (c.classList.contains('on') ? '*' : '')).join('|')"))
        print('cards', await pg.evaluate("() => document.querySelectorAll('.tile-card').length"), 'headers', await pg.evaluate("() => [...document.querySelectorAll('.sh-line h4')].map(h => h.textContent).join('|')"))
        await pg.evaluate("() => document.querySelector('.sty-chip[data-k=\"forest\"]').click()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/shop_beach_forest.png')
        print('forest cards', await pg.evaluate("() => [...document.querySelectorAll('.tile-card')].map(c => c.innerText.replace(/\\n/g,' ')).join(' / ')"))
        await pg.evaluate("() => document.querySelector('.sty-chip[data-k=\"red\"]').click()"); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/tmp/shop_beach_red.png')
        print('red cards', await pg.evaluate("() => [...document.querySelectorAll('.tile-card')].map(c => c.innerText.replace(/\\n/g,' ')).join(' / ')"))
        await pg.evaluate("() => document.querySelector('.sh-chip[data-k=camp], .pk-chip[data-k=camp], [data-place=camp]') && 0")
        print('errs', errs[:4])
        await b.close()
asyncio.run(main())
