"""Pet Shop: bathroom floor dedupe + theme chips (bath, yard)"""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
K = 'korean-study-guest-v1'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 3000;")
        await pg.reload(); await pg.wait_for_timeout(1200)
        async def open_shop(place):
            await pg.evaluate(f"() => window.__picnic.shop('{place}')" if place != 'bath' else "() => { window.__bathShop && window.__bathShop(); }")
            await pg.wait_for_timeout(1200)
        await pg.evaluate("() => window.__picnic.shop('yard')"); await pg.wait_for_timeout(1500)
        async def cnt(sel): return await pg.evaluate(f"() => document.querySelectorAll('{sel}').length")
        async def chips(): return await pg.evaluate("() => [...document.querySelectorAll('.sty-bar .sty-chip')].map(e => e.textContent + (e.getAttribute('aria-pressed') === 'true' ? '*' : ''))")
        async def place(k): 
            names = {'beach': 'Beach', 'camp': 'Camp', 'bath': 'Bathroom', 'yard': 'Yard', 'room': 'Room'}; await pg.evaluate("(n) => [...document.querySelectorAll('.pk-places button')].find(e => e.textContent.trim() === n).click()", names[k]); await pg.wait_for_timeout(900)
        print('yard chips', await chips())
        print('yard all: cards', await cnt('.pk-tier'), 'sections', await cnt('.sh-line'))
        await pg.evaluate("() => [...document.querySelectorAll('.sty-bar .sty-chip')].find(e => e.dataset.k === 'cozy_cabin').click()"); await pg.wait_for_timeout(900)
        print('yard cozy_cabin: cards', await cnt('.pk-tier'), 'labels', await pg.evaluate("() => [...document.querySelectorAll('.pk-tier .sh-nm')].map(e => e.textContent)"))
        await pg.screenshot(path='/tmp/th_yard.png')
        await pg.evaluate("() => [...document.querySelectorAll('.sty-bar .sty-chip')].find(e => e.dataset.k === 'basic').click()"); await pg.wait_for_timeout(900)
        print('yard basic: cards', await cnt('.pk-tier'))
        await place('beach'); print('beach: chips', await chips(), 'cards', await cnt('.pk-tier'))
        await place('camp'); print('camp: chips', await chips(), 'cards', await cnt('.pk-tier'))
        await place('bath'); print('bath chips', await chips())
        await pg.evaluate("() => [...document.querySelectorAll('.sty-bar .sty-chip')].find(e => e.dataset.k === 'all').click()"); await pg.wait_for_timeout(900)
        fl = await pg.evaluate("() => [...document.querySelectorAll('.bth-floor')].map(e => e.dataset.bth.split(':')[1])")
        print('bath all: floors', len(fl), fl, 'total cards', await cnt('.bth-tier'))
        await pg.screenshot(path='/tmp/th_bath_all.png')
        await pg.evaluate("() => [...document.querySelectorAll('.sty-bar .sty-chip')].find(e => e.dataset.k === 'cozy_cabin').click()"); await pg.wait_for_timeout(900)
        print('bath cozy_cabin: cards', await cnt('.bth-tier'), 'labels', await pg.evaluate("() => [...document.querySelectorAll('.bth-tier .sh-nm')].map(e => e.textContent)"))
        await pg.screenshot(path='/tmp/th_bath_cabin.png')
        await pg.evaluate("() => [...document.querySelectorAll('.sty-bar .sty-chip')].find(e => e.dataset.k === 'basic').click()"); await pg.wait_for_timeout(900)
        print('bath basic: floors', await pg.evaluate("() => [...document.querySelectorAll('.bth-floor')].map(e => e.dataset.bth.split(':')[1])"), 'total', await cnt('.bth-tier'))
        # ownership of the twin (oak) -> shows oak instead of cozy_cabin
        await pg.evaluate("() => [...document.querySelectorAll('.sty-bar .sty-chip')].find(e => e.dataset.k === 'all').click()"); await pg.wait_for_timeout(600)
        await mod(pg, "S.bath = S.bath || {own:{}, eq:{}}; S.bath.own['bathroom.oak.floor'] = Date.now(); S.bath.eq.floor = 'oak';")
        await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => window.__picnic.shop('bath')"); await pg.wait_for_timeout(1500)
        await place('bath')
        print('owner of oak floor sees', await pg.evaluate("() => [...document.querySelectorAll('.bth-floor')].map(e => e.dataset.bth.split(':')[1] + (e.classList.contains('owned') ? '(own)' : '') + (e.classList.contains('placed') ? '(eq)' : ''))"))
        await pg.evaluate("() => window.__picnic.shop('club')"); await pg.wait_for_timeout(1500)
        info = await pg.evaluate("() => ({chips: [...document.querySelectorAll('.sty-bar .sty-chip')].map(e => e.textContent).length, cards: document.querySelectorAll('.pk-tier').length, rows: [...document.querySelectorAll('.sh-line h4')].map(e => e.textContent), placeAttrs: document.querySelector('.pk-places button').dataset.k})")
        print('club', info)
        await pg.evaluate("() => [...document.querySelectorAll('.sty-bar .sty-chip')].find(e => e.dataset.k === 'cozy_cabin').click()"); await pg.wait_for_timeout(900)
        print('club cozy_cabin', await cnt('.pk-tier'), await pg.evaluate("() => [...document.querySelectorAll('.pk-tier .sh-nm')].map(e => e.textContent)"))
        await pg.screenshot(path='/tmp/th_club.png')
        print('errors', [e for e in errs if 'favicon' not in e][:5]); await b.close()
asyncio.run(main())
