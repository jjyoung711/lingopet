"""Stage 25: Swipe word cards never stop at the end — after the last word, swiping on shows 'Study again' with a sparkle and the first word again.
   python3 swloop.py [W H]"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
ST = "() => ({ ...__swState(), pos: document.querySelector('.sw-pos').textContent, again: document.querySelector('.sw-again').classList.contains('on'), n: window.__swAgain || 0, sfx: (window.__sfx || []).filter(x => x.indexOf('twinkle') >= 0).length, ty: getComputedStyle(document.querySelector('.sw-track')).transform })"
async def main():
    nums = [int(a) for a in sys.argv[1:] if a.isdigit()]; W, H = (nums + [390, 844])[:2]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(FAKE); await ctx.add_init_script("window.__sfx = [];")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
        await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500)
        await pg.click('.sw-mode'); await pg.wait_for_timeout(800); await pg.click('.sw-go'); await pg.wait_for_timeout(500)
        n = await pg.evaluate("() => document.querySelectorAll('.sw-card:not(.sw-clone)').length")
        for _ in range(n - 1):
            await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(520)
        s1 = await pg.evaluate(ST)
        ok(s1['active'] == n - 1 and s1['pos'] == f'{n} / {n}' and not s1['again'], f'{W}px 1. the last word ({n} / {n})', s1)
        await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(700)
        s2 = await pg.evaluate(ST)
        ok(s2['active'] == 0 and s2['idx'] == 0 and s2['pos'] == f'1 / {n}' and s2['again'] and s2['n'] == 1 and s2['sfx'] >= 1, f'{W}px 2. one more swipe: "Study again" with a sparkle, back on the first word (1 / {n})', s2)
        await pg.wait_for_timeout(1600); s3 = await pg.evaluate(ST)
        await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(600); s4 = await pg.evaluate(ST)
        ok(not s3['again'] and s4['active'] == 1 and s4['pos'] == f'2 / {n}', f'{W}px 3. the message goes away; swiping goes on to the second word', (s3['again'], s4))
        # a real finger swipe up from the last card also wraps
        for _ in range(n - 2):
            await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(520)
        box = await pg.evaluate("() => { const r = document.querySelector('.sw').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.7, r.height]; }")
        await pg.mouse.move(box[0], box[1]); await pg.mouse.down()
        for k in range(1, 9): await pg.mouse.move(box[0], box[1] - box[2] * 0.06 * k); await pg.wait_for_timeout(16)
        await pg.mouse.up(); await pg.wait_for_timeout(900); s5 = await pg.evaluate(ST)
        ok(s5['active'] == 0 and s5['n'] == 2, f'{W}px 4. dragging up on the last card also goes round to the first word', s5)
        await pg.keyboard.press('ArrowUp'); await pg.wait_for_timeout(500); s6 = await pg.evaluate(ST)
        ok(s6['active'] == 0, f'{W}px 5. on the first word, swiping back stays on it', s6)
        ok(not errs, f'{W}px    no page errors', errs[:2]); await b.close()
asyncio.run(main())
