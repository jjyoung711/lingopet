"""집에 들어가 있을 때 방석 연타: 펫이 방석 위에서 자야 함 (집 지붕·바닥으로 어긋나면 FAIL)"""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
SP = sys.argv[1] if len(sys.argv) > 1 else 'dog'; NTH = int(sys.argv[2]) if len(sys.argv) > 2 else 0; OUT = sys.argv[3] if len(sys.argv) > 3 else '/tmp/bh'
TAPS = int(sys.argv[4]) if len(sys.argv) > 4 else 6; DELAY = int(sys.argv[5]) if len(sys.argv) > 5 else 0
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1');window.__noSkHello=1}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 3000; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 90; S.dog.xp = Object.assign(S.dog.xp || {}, { v: 91 });")
        await pg.reload(); await pg.wait_for_timeout(1500); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
        # dismiss any photocard reveal
        if await pg.locator('.pc-zoom').count(): await pg.evaluate("() => { const z = document.querySelector('.pc-zoom'); z && z.click(); }"); await pg.wait_for_timeout(500)
        h = await pg.evaluate("() => window.__furnTry && window.__furnTry('house')"); await pg.wait_for_timeout(700)
        bd = await pg.evaluate("() => window.__furnTry && window.__furnTry('bed')"); await pg.wait_for_timeout(900)
        print('house', h and h.get('id'), 'bed', bd and bd.get('id'))
        if not h or not bd: print('no house/bed for species'); await b.close(); return
        await pg.evaluate("() => window.__goHouse(false)")
        for i in range(40):
            await pg.wait_for_timeout(250)
            if await pg.evaluate("() => !!window.__inHouse"): break
        print('inHouse', await pg.evaluate("() => window.__inHouse"))
        bedId = bd['id']
        sel = f'.f-item[data-id="{bedId}"]'
        rects = lambda: pg.evaluate("""(id) => { const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom) }; };
            return { bed: q('.f-item[data-id="' + id + '"]'), dog: q('.rm-dog .pet-body, .rm-dog'), st: window.__furnState && window.__furnState() }; }""", bedId)
        if DELAY: await pg.wait_for_timeout(DELAY)
        for i in range(TAPS):
            bb = (await rects())['bed']; await pg.touchscreen.tap(bb['x'], bb['y']); await pg.wait_for_timeout(120 + 90 * (i % 3))
        await pg.wait_for_timeout(1500); await pg.screenshot(path=f'{OUT}_a.png'); r1 = await rects(); print('after taps', json.dumps(r1))
        await pg.wait_for_timeout(13000)      # past the house timer (11 s)
        await pg.screenshot(path=f'{OUT}_b.png'); r2 = await rects(); print('after 13s', json.dumps(r2))
        st = r2['st'] or {}; dog = r2['dog']; bed = r2['bed']
        near = dog and bed and abs(dog['x'] - bed['x']) < bed['w'] * 0.6 and bed['top'] - 80 < dog['y'] < bed['bottom'] + 40
        print('onBed', await pg.evaluate("() => window.__onBed"), 'nap', await pg.evaluate("() => window.__nap"), 'inHouse', await pg.evaluate("() => window.__inHouse"), 'houseGo', await pg.evaluate("() => window.__houseGo"))
        print('PASS dog on bed' if near else 'FAIL dog not on bed'); print('errors', errs[:4]); await b.close()
asyncio.run(main())
