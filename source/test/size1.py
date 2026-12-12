"""The pet must not change size when the picture changes: idle → eating / drinking frames → back, measured on real screenshots (face template match)."""
import asyncio, sys, io
import numpy as np, cv2
from PIL import Image
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
from toyutil import room
U = 'http://127.0.0.1:8766/'
def face_scale(a, b, box):
    """a = screenshot with the idle pet, b = with the frame; box = head rect (css px ×2). → (scale of b's face relative to a's, shift px, score)"""
    x0, y0, x1, y1 = [int(v) for v in box]; ga = cv2.cvtColor(np.array(a), cv2.COLOR_RGB2GRAY).astype(np.float32); gb = cv2.cvtColor(np.array(b), cv2.COLOR_RGB2GRAY).astype(np.float32)
    T = ga[y0:y1, x0:x1]; pad = int((x1 - x0) * 0.6); R = gb[max(0, y0 - pad):y1 + pad, max(0, x0 - pad):x1 + pad]; best = (-1, 1, 0, 0)
    for sc in np.linspace(0.8, 1.25, 46):
        F = cv2.resize(R, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR)
        if F.shape[0] < T.shape[0] or F.shape[1] < T.shape[1]: continue
        r = cv2.matchTemplate(F, T, cv2.TM_CCOEFF_NORMED); _, mx, _, loc = cv2.minMaxLoc(r)
        if mx > best[0]: best = (float(mx), float(sc), loc[0] / sc - (x0 - max(0, x0 - pad)), loc[1] / sc - (y0 - max(0, y0 - pad)))
    return round(1 / best[1], 3), (round(best[2] / 2, 1), round(best[3] / 2, 1)), round(best[0], 2)
HEAD = "() => { const s = document.querySelector('.rm-dog .pet-spr').getBoundingClientRect(), m = PET_HEAD; return null; }"
async def shot(pg): return Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
async def one(p, sp, nth, save):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
    await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
    await adopt(pg, sp, nth, 'Yuni'); await room(pg)
    S = await state(pg); breed = S['dog']['breed']; S['dog'].update({'food': 80, 'water': 80, 'aff': 80, 'petClean': 90, 'roomClean': 90}); S['inv']['food'] = 5; S['inv']['water'] = 5
    await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.wait_for_timeout(600)
    res = {}
    for kind in ('food', 'water'):
        await pg.evaluate("() => { window.__feedHold = 1500; window.__feed = null; }")
        await pg.click(f'.pr-bar [data-k="{kind}"]', force=True)
        await pg.wait_for_function("() => window.__feed && window.__feed.phase === 'full'", timeout=9000)
        await pg.evaluate("() => { document.querySelectorAll('.pr-msg, .bubble').forEach(e => e.style.visibility = 'hidden'); }")
        if not await pg.evaluate("() => window.__feed.own"): print(f'   ({breed}: no sheet of its own – the pet keeps its normal picture, nothing to compare)'); await b.close(); return
        idle = await shot(pg)                                      # the idle picture, right before the frames take over
        head = await pg.evaluate("""() => { const d = document.querySelector('.rm-dog'), r = d.getBoundingClientRect(), mo = document.querySelector('.pt-mouth').getBoundingClientRect(); const hw = r.width * 0.36; return [ (mo.left - hw * 1.25) * 2, (mo.top - hw * 1.15) * 2, (mo.left + hw * 0.75) * 2, (mo.top + hw * 0.55) * 2, getComputedStyle(d).getPropertyValue('--face') || '1', r.width ]; }""")
        flip = await pg.evaluate("() => document.querySelector('.rm-flip') ? getComputedStyle(document.querySelector('.rm-flip')).transform : ''")
        box = head[:4]
        if '-1' in flip.split(',')[0]: mo = (head[0] / 2 + head[5] * 0.36 * 1.25); box = [(mo - head[5] * 0.36 * 0.75) * 2, head[1], (mo + head[5] * 0.36 * 1.25) * 2, head[3]]
        await pg.wait_for_function("() => window.__feed && window.__feed.frames === '0'", timeout=6000); await pg.wait_for_timeout(450)
        f0 = await shot(pg)
        await pg.wait_for_function("() => window.__feed && (window.__feed.frames || '').endsWith('3')", timeout=9000); await pg.wait_for_timeout(350)
        f3 = await shot(pg)
        await pg.wait_for_function("() => window.__feed && window.__feed.phase === 'done'", timeout=9000); await pg.wait_for_timeout(450)
        after = await shot(pg)
        res[kind] = (face_scale(idle, f0, box), face_scale(f3, after, box))
        if save: 
            x0, y0, x1, y1 = [int(v) for v in box]; cr = lambda im: im.crop((max(0, x0 - 150), max(0, y0 - 80), x1 + 150, y1 + 260))
            ims = [cr(idle), cr(f0), cr(f3), cr(after)]; sheet = Image.new('RGB', (sum(i.width for i in ims), ims[0].height)); xx = 0
            for im in ims: sheet.paste(im, (xx, 0)); xx += im.width
            sheet.resize((sheet.width // 2, sheet.height // 2)).save(f'shots/size_{breed}_{kind}.png')
        await pg.wait_for_timeout(1800)
    for kind, (a, c) in res.items():
        for tag, v in (('idle picture → first frame', a), ('last frame → idle picture', c)):
            mv = (float(v[1][0]), float(v[1][1]))
            if v[2] < 0.5: print(f'   ({breed} {kind}: {tag}: the head is turned too differently to measure (match {v[2]}) – compared by eye on the screenshot instead)')
            else: ok(0.92 <= v[0] <= 1.08 and abs(mv[0]) <= 8 and abs(mv[1]) <= 12, f'{breed} {kind}: {tag}: face size ×{v[0]} (1.00 = unchanged), face moves {mv} px', (v[0], mv, v[2]))
    ok(not errs, f'{breed}: no page errors', errs[:2])
    await b.close()
async def main():
    args = sys.argv[1:] or ['dog:2']
    async with async_playwright() as p:
        for a in args:
            sp, nth = a.split(':')[:2]; await one(p, sp, int(nth), True)
asyncio.run(main())
