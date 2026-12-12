"""Rubbing on every species: body = the visible picture (alpha map), 10 s → +1, the empty corner does not count; care actions do not overlap."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
import io
from PIL import Image
from toyutil import G, CLOCK, room, rub, MAPJS, pick
U = 'http://127.0.0.1:8766/'
async def main():
    async with async_playwright() as p:
        for sp, nth in (('dog', 4), ('cat', 1), ('hamster', 0), ('rabbit', 0), ('rabbit', 1)):
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT); await ctx.add_init_script(CLOCK)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
            await adopt(pg, sp, nth, 'Yuni'); await room(pg)
            S = await state(pg); breed = S['dog']['breed']; S['dog']['aff'] = 30; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg)
            await pg.evaluate("() => { window.__skipExitSave = false; }"); await pg.wait_for_timeout(500)
            mask = await pg.evaluate("() => window.__rubMask")
            m = await pg.evaluate(MAPJS); body = pick(m, '#', 3, 1); empty, amp = None, 4
            for rx, ry, a in ((2, 1, 4), (1, 1, 2.5), (1, 0, 2.5)):
                empty = pick(m, '.', rx, ry); amp = a
                if empty: break
            # independent check with the real pixels: hide the pet and compare the screenshot at the two points
            clip = {'x': m['l'], 'y': m['t'], 'width': m['w'], 'height': m['h']}
            A = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')
            await pg.evaluate("() => { document.querySelector('.rm-dog').style.visibility = 'hidden'; }")
            B = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')
            await pg.evaluate("() => { document.querySelector('.rm-dog').style.visibility = ''; }")
            px = lambda im, q: im.getpixel((int((q[0] - m['l']) * im.width / m['w']), int((q[1] - m['t']) * im.height / m['h'])))
            diff = lambda q: sum(abs(a - c) for a, c in zip(px(A, q), px(B, q)))
            d_empty = diff(empty) if empty else -1; d_body = diff(body) if body else -1
            await rub(pg, 8000, pt=empty, amp=amp); S1 = await state(pg)
            await rub(pg, 5100, pt=body, amp=6); S2 = await state(pg); g = await pg.evaluate(G)
            # during feeding: no rubbing time
            await pg.click('.pr-bar [data-k="food"]', force=True); await pg.wait_for_timeout(700)
            await rub(pg, 5000, pt=body, amp=6); S3 = await state(pg)
            ok(mask == 1 and empty and body and d_empty < 12 and d_body > 40, f'{sp}/{breed}: body area comes from the picture: a spot the app treats as empty really is background (pixel unchanged when the pet is hidden), a body spot really is the pet', (mask, d_empty, d_body))
            ok(S1['dog'].get('rub', 0) == 0 and abs(S2['dog']['aff'] - S1['dog']['aff'] - 1) < 0.1 and g[3] == 31 and abs(S3['dog'].get('rub', 0) - S2['dog'].get('rub', 0)) < 5 and not errs,
               f'   rubbing the transparent part inside the pet\'s box 8 s → 0; the body 5 s → +1 (30 → 31) (stage 31); rubbing while it eats → not counted', (S1['dog'].get('rub', 0), round(S2['dog']['aff'], 2), g, round(S3['dog'].get('rub', 0)), errs[:2]))
            await b.close()
asyncio.run(main())
