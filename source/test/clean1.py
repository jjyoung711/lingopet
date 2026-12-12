"""Cleanliness = (room cleanliness + pet hygiene) ÷ 2. Room cleaning raises only the room, a bath only the pet; 100 % needs both. Old saves are switched once."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
from toyutil import room
U = 'http://127.0.0.1:8766/'
CL = "() => { const e = document.querySelector('.pr-g.clean'); return [parseInt(e.querySelector('em').textContent), Math.round(parseFloat(e.querySelector('i').style.width)), document.querySelectorAll('.pr-gauges .pr-g').length, document.querySelectorAll('.pr-gauges .pr-g.clean').length]; }"
async def load(pg, pet, rm, old=False):
    S = await state(pg); d = S['dog']; d['petClean'] = pet; d['roomClean'] = rm; d['food'] = d['water'] = d['aff'] = 100
    d['at'] = await pg.evaluate("() => Date.now()"); d['dust'] = []; S['inv']['shampoo'] = 5
    if old: d.pop('cv', None)
    else: d['cv'] = 2
    await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.wait_for_timeout(500)
    await pg.evaluate("() => { window.__skipExitSave = false; }")
async def bath(pg):
    await pg.click('.pr-bar [data-k="shampoo"]', force=True); await pg.wait_for_timeout(500)
    await pg.click('.b3-step[data-s="scrub"]', force=True); await pg.wait_for_timeout(600)
    box = await pg.evaluate("() => { const b = document.querySelector('.rm-dog').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    cx, cy = box[0] + box[2] / 2, box[1] + box[3] / 2
    await pg.mouse.move(cx - 40, cy); await pg.mouse.down()
    for i in range(30): await pg.mouse.move(cx + (40 if i % 2 else -40), cy + (i % 5 - 2) * 12, steps=4)
    await pg.mouse.up(); await pg.wait_for_timeout(300)
    await pg.click('.b3-step[data-s="rinse"]', force=True); await pg.wait_for_timeout(600)
    await pg.mouse.move(cx - box[2] * 0.4, box[1] + 30); await pg.mouse.down()
    for i in range(16): await pg.mouse.move(cx + (box[2] * 0.45 if i % 2 == 0 else -box[2] * 0.45), box[1] + 30, steps=6); await pg.wait_for_timeout(120)
    await pg.mouse.up(); await pg.wait_for_timeout(700)
    await pg.click('.b3-step[data-s="dry"]', force=True); await pg.wait_for_timeout(600)
    await pg.mouse.move(cx - box[2] * 0.7, cy); await pg.mouse.down()
    for i in range(60):
        await pg.mouse.move(cx - box[2] * 0.7 + (i % 3) * 6, cy + (i % 4) * 5); await pg.wait_for_timeout(100)
        if not await pg.locator('.b3-tool:not([hidden])').count(): break
    await pg.mouse.up(); await pg.wait_for_timeout(2200)
async def clean_room(pg):
    await pg.click('.pr-bar [data-k="clean"]', force=True)
    for _ in range(80):
        await pg.wait_for_timeout(700)
        if await pg.evaluate("() => !document.querySelector('.pr-bar').classList.contains('busy') && document.querySelector('.pr-panel').hidden && !document.querySelectorAll('.pr-dustl > *').length"): break
    await pg.wait_for_timeout(1200)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Yuni'); await room(pg)
        if await pg.locator('.pr-sleep').is_visible():            # the test needs the pet awake
            await pg.click('.pr-clock'); await pg.wait_for_timeout(300); n = 0
            while await pg.locator('.pr-sleep').is_visible() and n < 24: await pg.click('.ck-b[data-d="1"]'); await pg.wait_for_timeout(120); n += 1
            await pg.mouse.click(120, 500); await pg.wait_for_timeout(300)
        # ── the table: (room, pet) → total shown ──
        rows = []
        for rm, pet in [(0, 0), (100, 0), (0, 100), (100, 60), (100, 100)]:
            await load(pg, pet, rm); c = await pg.evaluate(CL); rows.append((rm, pet, c[0], c[1]))
            if (rm, pet) == (100, 0): await pg.screenshot(path='shots/clean_100_0.png')
        ok([r[2] for r in rows] == [0, 50, 50, 80, 100] and [r[3] for r in rows] == [0, 50, 50, 80, 100], '1. gauge for room/pet 0/0 → 0 %, 100/0 → 50 %, 0/100 → 50 %, 100/60 → 80 %, 100/100 → 100 % (number and bar)', rows)
        ok(c[2] == 4 and c[3] == 1, '   still one Cleanliness gauge on the main screen (4 gauges in all)', c)
        await load(pg, 99, 100); c99 = await pg.evaluate(CL)
        ok(c99[0] == 99, '   100/99 → 99 % (not rounded up to 100)', c99)
        # ── bath only ──
        await load(pg, 40, 40); g0 = await pg.evaluate(CL); dust0 = await pg.locator('.pr-dustl > *').count()
        await bath(pg); g1 = await pg.evaluate(CL); S = await state(pg); d = S['dog']; dust1 = await pg.locator('.pr-dustl > *').count()
        await pg.screenshot(path='shots/clean_bath.png')
        ok(g0[0] == 40 and g1[0] in (69, 70) and d['petClean'] > 99 and 39 <= d['roomClean'] <= 40.01 and S['inv']['shampoo'] == 4 and dust1 == dust0 and dust0 > 0,
           '2. 40/40 → bath finished: pet hygiene 100, room still 40 (dust stays) → total 70 %, not 100 %', (g0[0], g1[0], round(d['petClean'], 1), round(d['roomClean'], 1), dust0, dust1))
        # ── then the room ──
        await clean_room(pg); g2 = await pg.evaluate(CL); S = await state(pg); d = S['dog']
        ok(g2[0] == 100 and d['roomClean'] > 99.5 and d['petClean'] > 99.5 and await pg.locator('.pr-dustl > *').count() == 0, '3. then the room is cleaned (vacuum → duster): room 100 too → total 100 %', (g2[0], round(d['petClean'], 1), round(d['roomClean'], 1)))
        # ── room only ──
        await load(pg, 40, 40); await clean_room(pg); g3 = await pg.evaluate(CL); S = await state(pg); d = S['dog']
        await pg.screenshot(path='shots/clean_room.png')
        ok(g3[0] in (69, 70) and d['roomClean'] > 99 and 39 <= d['petClean'] <= 40.01, '4. 40/40 → room cleaning finished: room 100, pet hygiene still 40 → total 70 %, not 100 %', (g3[0], round(d['petClean'], 1), round(d['roomClean'], 1)))
        await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.wait_for_timeout(500); g3b = await pg.evaluate(CL); S = await state(pg)
        ok(g3b[0] in (69, 70) and S['dog']['roomClean'] > 98.5 and 38.5 <= S['dog']['petClean'] <= 40.01, '   after a reload both values are kept (70 %)', (g3b[0], round(S['dog']['petClean'], 1), round(S['dog']['roomClean'], 1)))
        # ── old save (one cleanliness) → both parts, once ──
        await load(pg, 60, 60, old=True); g4 = await pg.evaluate(CL); S = await state(pg); d = S['dog']
        ok(g4[0] in (59, 60) and abs(d['petClean'] - 60) < 0.6 and abs(d['roomClean'] - 60) < 0.6 and d.get('cv') == 2, '5. old save with cleanliness 60 → room 60 and pet 60, the gauge still shows 60 %', (g4[0], round(d['petClean'], 1), round(d['roomClean'], 1), d.get('cv')))
        S['dog']['petClean'] = 100; S['dog']['at'] = await pg.evaluate("() => Date.now()"); await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.wait_for_timeout(500)
        g5 = await pg.evaluate(CL); S = await state(pg)
        ok(g5[0] in (79, 80) and S['dog']['petClean'] > 99, '   the switch is not repeated on the next load: pet 100 / room 60 stays 80 % (not pulled back to 60)', (g5[0], round(S['dog']['petClean'], 1), round(S['dog']['roomClean'], 1)))
        ok(not errs, '   no page errors', errs[:3])
        await b.close()
if __name__ == '__main__': asyncio.run(main())
