"""Sand bath check: python3 sandbath.py SP NTH XP TIER POSX,POSY [OUT]"""
import asyncio, sys, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
SP, NTH, XP, TIER = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
POS = sys.argv[5] if len(sys.argv) > 5 else ''
OUT = sys.argv[6] if len(sys.argv) > 6 else f'/tmp/sb_{SP}{NTH}_{XP}_{TIER}'
K = 'korean-study-guest-v1'
OBS = "() => { window.__sbSeen = []; const t = setInterval(() => { const c = document.querySelector('canvas[data-sand-bath]'); if (c) { const f = c.dataset.frame, k = c.dataset.sandBath; const s = window.__sbSeen; if (!s.length || s[s.length-1][1] !== f) s.push([k, f]); } }, 40); window.__sbT = t; }"
def flat(o, pre=''):
    r = {}
    if isinstance(o, dict):
        for k, v in o.items(): r.update(flat(v, pre + '.' + str(k)))
    elif isinstance(o, list):
        for i, v in enumerate(o): r.update(flat(v, pre + '[' + str(i) + ']'))
    else: r[pre] = o
    return r
async def snap(pg):
    S = await pg.evaluate("(k) => JSON.parse(localStorage.getItem(k))", K)
    return {k: v for k, v in flat({'dog': S.get('dog'), 'coins': S.get('coins'), 'inv': S.get('inv'), 'xp': (S.get('dog') or {}).get('xp')}).items()}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('CON ' + m.text[:200]) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bo')
        xp = f"S.dog.xp = Object.assign(S.dog.xp || {{}}, {{ v: {XP} }});" if XP else ''
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now(); S.dog.petClean = 80; S.dog.food = 80; S.dog.water = 80; S.dog.aff = 60; S.inv = S.inv || {}; S.inv.food = 5; S.inv.sand = 3; " + xp)
        await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
        r = await pg.evaluate(f"() => window.__furnTry && window.__furnTry('sandbath', {TIER})"); print('placed', r)
        if POS and r:
            xs, ys = POS.split(',')
            await pg.evaluate("([k, id, x, y]) => { const S = JSON.parse(localStorage.getItem(k)); S.home['%s'].items[id].pos = [x, y]; S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }" % SP, [K, r['id'], float(xs), float(ys)])
            await pg.reload(); await pg.wait_for_timeout(1200); await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1800)
        await pg.wait_for_timeout(1500)
        sel = '.f-item[data-line="sandbath"]'
        await pg.evaluate(OBS)
        bb = await pg.locator(sel).first.bounding_box(); cx, cy = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
        # 1) double / triple tap -> one playback
        await pg.touchscreen.tap(cx, cy); await pg.wait_for_timeout(250); await pg.touchscreen.tap(cx, cy); await pg.wait_for_timeout(250); await pg.touchscreen.tap(cx, cy)
        await pg.wait_for_timeout(5500)
        seen = await pg.evaluate("() => window.__sbSeen"); print('triple tap frames', len(seen), '(13 = one playback)')
        # 2) keyboard Enter
        await pg.evaluate(OBS)
        await pg.evaluate(f"() => document.querySelector('{sel}').focus()"); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(5500)
        print('Enter frames', len(await pg.evaluate("() => window.__sbSeen")))
        await pg.evaluate(OBS)
        await pg.evaluate(f"() => document.querySelector('{sel}').focus()"); await pg.keyboard.press(' '); await pg.wait_for_timeout(5500)
        print('Space frames', len(await pg.evaluate("() => window.__sbSeen")))
        # 3) leave room mid-play
        await pg.evaluate(OBS)
        bb = await pg.locator(sel).first.bounding_box(); await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(1700)
        print('canvas mid-play', await pg.evaluate("() => !!document.querySelector('canvas[data-sand-bath]')"))
        print('btns', await pg.evaluate("() => [...document.querySelectorAll('button[id], [id^=btn]')].map(e => e.id).slice(0, 20)"))
        await pg.evaluate("() => { const e = document.getElementById('btnHome') || document.getElementById('btnBack') || document.getElementById('btnHub'); if (e) e.click(); else history.back(); }"); await pg.wait_for_timeout(1200)
        print('canvas after leaving', await pg.evaluate("() => !!document.querySelector('canvas[data-sand-bath]')"), 'screen has room', await pg.evaluate("() => !!document.querySelector('.pr-stage')"))
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
        print('pet visibility after return', await pg.evaluate("() => { const d = document.querySelector('.pr-stage .dog, .pr-stage [class*=dog]'); return d ? getComputedStyle(d).visibility : 'nodog' }"))
        await pg.evaluate(OBS)
        bb = await pg.locator(sel).first.bounding_box(); await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(5500)
        print('replay after leave frames', len(await pg.evaluate("() => window.__sbSeen")))
        print('errors', [e for e in errs if 'favicon' not in e][:5]); await b.close()
asyncio.run(main())
