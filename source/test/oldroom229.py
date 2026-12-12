"""229: old room art — debris sprites by cleanliness, stable after reload, sill on the new window, shower nozzles."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
from toyutil import room
OUT = '/home/claude/hub/test/shots/'
U = 'http://127.0.0.1:8766/index.html'

async def load(pg, rm, dust=True):
    S = await state(pg); d = S['dog']; d['petClean'] = 90; d['roomClean'] = rm; d['food'] = d['water'] = d['aff'] = 100
    d['at'] = await pg.evaluate("() => Date.now()"); d['dust'] = []; d['cv'] = 2; S['inv']['shampoo'] = 5
    await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2400); await room(pg); await pg.wait_for_timeout(900)
    await pg.evaluate("() => { window.__skipExitSave = false; }")

async def dust_info(pg):
    return await pg.evaluate("""() => [...document.querySelectorAll('.pr-dustl .pr-dust')].map(e => { const i = e.querySelector('img'), r = i ? i.getBoundingClientRect() : null;
        return [+e.dataset.id, i ? i.getAttribute('src').split('/').pop() : null, r ? Math.round(r.width) : 0, i ? i.style.transform : '']; })""")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for W, H, tag in ((390, 844, 'p'), (360, 740, 's'), (600, 900, 'w')):
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(U); await pg.wait_for_timeout(1200); await pg.mouse.click(5, 300)
            await adopt(pg, 'dog' if tag != 's' else 'cat', 0, 'Bo'); await pg.wait_for_timeout(600)
            for rm in ((100, 79, 46, 20) if tag == 'p' else (46,)):
                await load(pg, rm); a = await dust_info(pg)
                S = await state(pg); saved = [x[3] if len(x) > 3 else None for x in S['dog']['dust']]
                ok(len(a) == len(saved) and all(saved) and all(x[1] for x in a), f'{tag} room {rm}: {len(a)} pieces, every piece has a saved picture', [x[1] for x in a])
                await pg.screenshot(path=OUT + f'229_room_{tag}_{rm}.png')
                if rm == 46 and tag == 'p':
                    await pg.reload(); await pg.wait_for_timeout(2400); await room(pg); await pg.wait_for_timeout(900)
                    b2 = await dust_info(pg); ok([x[:2] for x in a] == [x[:2] for x in b2] and [x[3] for x in a] == [x[3] for x in b2], 'reload: same pictures, same tilt', '')
                    pos0 = await pg.eval_on_selector_all('.pr-dustl .pr-dust', 'els => els.map(e => e.style.left + e.style.top)')
                    S = await state(pg); S['dog']['dust'].pop(0); S['dog']['roomClean'] += 5; S['dog']['at'] = await pg.evaluate("() => Date.now()"); await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2400); await room(pg); await pg.wait_for_timeout(900)
                    c2 = await dust_info(pg); ok(len(c2) == len(a) - 1 and [x[:2] for x in c2] == [x[:2] for x in a[1:]], 'cleaning one piece removes only that picture', (len(a), len(c2)))
            # sill + window
            hole = await pg.evaluate("() => { const h = document.querySelector('.pr-room.drafty .pr-hole'); return h ? h.getBoundingClientRect().toJSON() : null; }")
            win = await pg.evaluate("() => { const w = document.querySelector('.pr-win'); return w ? getComputedStyle(w).display : 'none'; }")
            ok(hole is not None and win == 'none', f'{tag} old wall: wind box placed, separate cat window hidden', (hole and [round(hole["x"]), round(hole["y"])], win))
            if tag == 's':
                S = await state(pg); S['home']['cat']['items']['cat.cushion'] = {'sp': 'cat', 'slot': 'window', 'at': 1}; S['dog']['dust'] = []; S['dog']['roomClean'] = 100
                await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2400); await room(pg); await pg.wait_for_timeout(900)
                r = await pg.evaluate("() => { const e = document.querySelector('.f-item.f-sill'); return e ? [e.style.left, e.style.top, e.getBoundingClientRect().toJSON()] : null; }")
                print('   sill item', r and r[:2], r and [round(r[2]['x']), round(r[2]['bottom'])])
                await pg.screenshot(path=OUT + f'229_cat_sill.png')
            if tag in ('p', 'w'):      # shower
                await load(pg, 100)
                await pg.click('.pr-bar [data-k="shampoo"]', force=True); await pg.wait_for_timeout(500)
                await pg.click('.b3-step[data-s="scrub"]', force=True); await pg.wait_for_timeout(600)
                bx = await pg.evaluate("() => { const b = document.querySelector('.rm-dog').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
                ccx, ccy = bx[0] + bx[2] / 2, bx[1] + bx[3] / 2
                for r in range(6):
                    await pg.mouse.move(ccx - 40, ccy); await pg.mouse.down()
                    for i in range(30): await pg.mouse.move(ccx + (40 if i % 2 else -40), ccy + (i % 5 - 2) * 12, steps=4)
                    await pg.mouse.up(); await pg.wait_for_timeout(400)
                    if not await pg.evaluate("() => document.querySelector('.b3-step[data-s=rinse]').disabled"): break
                await pg.click('.b3-step[data-s="rinse"]', force=True); await pg.wait_for_timeout(600)
                print('   dbg', await pg.evaluate("() => { const t = document.querySelector('.b3-tool'); return [t && t.className, t && t.hidden, [...document.querySelectorAll('.b3-step')].map(b => b.dataset.s + ':' + b.disabled + ':' + b.className)]; }"))
                n_img = await pg.locator('.b3-tool .b3-shower').count(); ic = await pg.locator('.b3-step[data-s="rinse"] .ic img').count()
                box = await pg.evaluate("() => { const b = document.querySelector('.rm-dog').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
                cx = box[0] + box[2] / 2
                await pg.mouse.move(cx - 60, box[1] + 40); await pg.mouse.down()
                for i in range(6): await pg.mouse.move(cx - 60 + i * 20, box[1] + 40, steps=3); await pg.wait_for_timeout(80)
                sp = await pg.evaluate("""() => { const t = document.querySelector('.b3-tool'), i = t.querySelector('.b3-shower').getBoundingClientRect(), w = t.querySelector('.b3-water').getBoundingClientRect();
                    return { w: Math.round(i.width), h: Math.round(i.height), sx: Math.round(i.left + .406 * i.width), sy: Math.round(i.top + .626 * i.height), wx: Math.round(w.left + w.width / 2), wy: Math.round(w.top), op: getComputedStyle(t.querySelector('.b3-water')).opacity }; }""")
                ok(n_img == 1 and ic == 1 and sp['w'] == sp['h'] and abs(sp['sx'] - sp['wx']) <= 3 and abs(sp['sy'] - sp['wy']) <= 3 and sp['op'] == '1', f'{tag} shower: one square head, water starts at the spray face while pressed', sp)
                await pg.screenshot(path=OUT + f'229_shower_{tag}.png')
                await pg.mouse.up(); await pg.wait_for_timeout(300)
                op = await pg.evaluate("() => getComputedStyle(document.querySelector('.b3-water')).opacity")
                ok(op == '0', f'{tag} shower: water stops on release', op)
            print(tag, 'errors:', errs[:3])
            await ctx.close()
        await b.close()
asyncio.run(main())
