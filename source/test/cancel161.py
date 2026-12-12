"""161: ✕ during a bath (every species) and during room cleaning. Cancel = nothing used, nothing changed:
shampoo count, pet hygiene, room cleanliness, dust and poop/pee all back exactly as before. Finishing normally still works."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from furn1 import state, put
U = 'http://127.0.0.1:8766/index.html'
FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
async def room(pg):
    if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1600)
    if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok'); await pg.wait_for_timeout(300)
async def load(pg, pet, rm, mess=0):
    S = await state(pg); d = S['dog']; d['petClean'] = pet; d['roomClean'] = rm; d['food'] = d['water'] = d['aff'] = 90
    now = await pg.evaluate("() => Date.now()"); d['at'] = now; d['dust'] = []; d['roomLog'] = []; S['inv']['shampoo'] = 5
    d['mess'] = [{'s': 50 + i, 'k': 'poo' if i % 2 == 0 else 'pee', 't': now - 60000} for i in range(mess)]; d['messSeq'] = 60; d['messNext'] = now + 3 * 3600 * 1000
    await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.wait_for_timeout(600)
    await pg.evaluate("() => { window.__skipExitSave = false; }")
def same(a, b): return a['sh'] == b['sh'] and abs(a['pet'] - b['pet']) <= 0.5 and abs(a['room'] - b['room']) <= 0.5 and a['dust'] == b['dust'] and a['mess'] == b['mess']
async def snap(pg):
    S = await state(pg); d = S['dog']
    return {'sh': S['inv']['shampoo'], 'pet': round(d['petClean'], 1), 'room': round(d['roomClean'], 1), 'dust': sorted(x[0] for x in d.get('dust', [])), 'mess': sorted(m['s'] for m in d.get('mess', []))}
async def ui(pg):
    return await pg.evaluate("""() => ({ panel: !document.querySelector('.pr-panel').hidden, bar: !document.querySelector('.pr-bar').hidden && !document.querySelector('.pr-bar').classList.contains('busy'),
      x: (() => { const x = document.querySelector('.pr-panel .b3-x'); if (!x || document.querySelector('.pr-panel').hidden) return null; const r = x.getBoundingClientRect(), p = document.querySelector('.pr-panel').getBoundingClientRect(); return { right: Math.round(p.right - r.right), w: Math.round(r.width), h: Math.round(r.height), dis: x.disabled }; })(),
      dustEls: document.querySelectorAll('.pr-dustl > *').length, messEls: document.querySelectorAll('.pr-messl > *').length, note: (document.querySelector('.rm-msg, .pr-msg') || {}).innerText || '' })""")
async def dogbath(pg, stop_at_finish):
    await pg.click('.pr-bar [data-k="shampoo"]', force=True); await pg.wait_for_timeout(500)
    await pg.evaluate("() => document.querySelector('.b3-step[data-s=\"scrub\"]').click()"); await pg.wait_for_timeout(600)
    box = await pg.evaluate("() => { const b = document.querySelector('.rm-dog').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
    cx, cy = box[0] + box[2] / 2, box[1] + box[3] / 2
    DONE = "(k) => document.querySelector('.b3-step[data-s=\"' + k + '\"]').classList.contains('done')"
    await pg.mouse.move(cx - 40, cy); await pg.mouse.down()
    for i in range(200):
        await pg.mouse.move(cx + (40 if i % 2 else -40), cy + (i % 5 - 2) * 12, steps=4)
        if i % 10 == 9 and await pg.evaluate(DONE, 'scrub'): break
    await pg.mouse.up(); await pg.wait_for_timeout(300)
    await pg.evaluate("() => document.querySelector('.b3-step[data-s=\"rinse\"]').click()"); await pg.wait_for_timeout(600)
    await pg.mouse.move(cx - box[2] * 0.4, box[1] + 30); await pg.mouse.down()
    for i in range(60):
        await pg.mouse.move(cx + (box[2] * 0.45 if i % 2 == 0 else -box[2] * 0.45), box[1] + 30, steps=6); await pg.wait_for_timeout(120)
        if await pg.evaluate(DONE, 'rinse'): break
    await pg.mouse.up(); await pg.wait_for_timeout(700)
    await pg.evaluate("() => document.querySelector('.b3-step[data-s=\"dry\"]').click()"); await pg.wait_for_timeout(600)
    await pg.mouse.move(cx - box[2] * 0.7, cy); await pg.mouse.down()
    for i in range(80):
        await pg.mouse.move(cx - box[2] * 0.7 + (i % 3) * 6, cy + (i % 4) * 5); await pg.wait_for_timeout(100)
        if not await pg.locator('.b3-tool:not([hidden])').count(): break
    await pg.mouse.up()
    if stop_at_finish:      # Dry just hit 100 %: the sparkles are playing, nothing saved yet → ✕
        await pg.wait_for_timeout(250); u = await ui(pg); u['steps'] = await pg.evaluate("() => document.querySelectorAll('.b3-step.done').length"); await pg.click('.pr-panel .b3-x'); return u
    await pg.wait_for_timeout(2400); return None
async def vacuum(pg, frac):
    """drag the vacuum over a share of the floor dust/poop, like a finger would"""
    pts = await pg.evaluate("() => [...document.querySelectorAll('.pr-dustl > *, .pr-messl > *')].filter(e => !e.dataset.gone).map(e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })")
    pts = sorted(pts)[:max(1, int(len(pts) * frac))]
    if not pts: return 0
    await pg.mouse.move(pts[0][0], pts[0][1] + 8); await pg.mouse.down()
    for x, y in pts:
        await pg.mouse.move(x, y + 8, steps=5); await pg.wait_for_timeout(90)
    await pg.mouse.up(); return len(pts)
async def duster(pg):
    for _ in range(8):
        ws = await pg.evaluate("() => [...document.querySelectorAll('.pr-wdust')].filter(w => !w.dataset.gone).map(w => { const r = w.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })")
        if not ws: return True
        x, y = ws[0]; lift = 34
        await pg.mouse.move(x - 30, y + lift); await pg.mouse.down()
        for i in range(16): await pg.mouse.move(x + (30 if i % 2 == 0 else -30), y + lift, steps=4)
        await pg.mouse.up(); await pg.wait_for_timeout(200)
    return False
async def nonwater(b, sp, nth, W):
    ctx = await b.new_context(viewport={'width': W, 'height': 844 if W > 330 else 640}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(U); await pg.wait_for_timeout(2200); await adopt(pg, sp, nth); await room(pg); await load(pg, 40, 60)
    s0 = await snap(pg)
    # a. tap the bath button by mistake → ✕ right away
    await pg.click('.pr-bar [data-k="shampoo"]'); await pg.wait_for_timeout(500)
    u = await ui(pg); txt = await pg.evaluate("() => [...document.querySelectorAll('.pr-panel button:not(.b3-x)')].map(b => b.innerText.trim()).concat(document.querySelectorAll('.pr-panel .ghost.cancel').length ? ['Cancel'] : [])")
    await pg.click('.pr-panel .b3-x'); await pg.wait_for_timeout(500); u2 = await ui(pg); s1 = await snap(pg)
    ok(u['x'] and u['x']['right'] < 20 and u['x']['w'] >= 56 and 'Cancel' not in txt and same(s1, s0) and not u2['panel'] and u2['bar'] and 'still have 5' in u2['note'],
       f'{sp} {W}: ✕ at the right end of the first panel; ✕ → nothing used, toolbar back', (u['x'], txt, s1 == s0, u2['note']))
    # b. brushed to 100 %, pressed "Wipe off", then ✕ while it is wiping
    await pg.click('.pr-bar [data-k="shampoo"]'); await pg.wait_for_timeout(400); await pg.click('.pr-panel .go'); await pg.wait_for_timeout(500)
    u = await ui(pg); txt = await pg.evaluate("() => [...document.querySelectorAll('.pr-panel button:not(.b3-x)')].map(b => b.innerText.trim()).concat(document.querySelectorAll('.pr-panel .ghost.cancel').length ? ['Cancel'] : [])")
    for _ in range(6): await pg.click('.pr-panel .scr'); await pg.wait_for_timeout(80)
    await pg.click('.pr-panel .rinse'); await pg.wait_for_timeout(350)
    um = await ui(pg); await pg.click('.pr-panel .b3-x'); await pg.wait_for_timeout(3000)
    u2 = await ui(pg); s2 = await snap(pg)
    ok(u['x'] and 'Cancel' not in txt and um['x'] and not um['x']['dis'] and same(s2, s0) and not u2['panel'] and u2['bar'],
       f'   {sp}: ✕ still works while it is finishing ("{txt[1] if len(txt) > 1 else ""}"): no {sp} shampoo used, hygiene unchanged even 3 s later', (s0, s2, um['x']))
    # c. normal finish still uses one and raises hygiene
    await pg.click('.pr-bar [data-k="shampoo"]'); await pg.wait_for_timeout(400); await pg.click('.pr-panel .go'); await pg.wait_for_timeout(500)
    for _ in range(6): await pg.click('.pr-panel .scr'); await pg.wait_for_timeout(80)
    await pg.click('.pr-panel .rinse'); await pg.wait_for_timeout(3600)
    s3 = await snap(pg)
    ok(s3['sh'] == s0['sh'] - 1 and s3['pet'] > s0['pet'] + 30, f'   {sp}: finishing normally uses 1 and raises hygiene', (s0['sh'], s3['sh'], s0['pet'], s3['pet']))
    if W == 390: await pg.screenshot(path=f'/home/claude/hub/test/shots/c161_{sp}.png')
    ok(not errs, f'   {sp}: no errors', errs); await ctx.close()
async def main():
    W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': 844 if W > 330 else 640}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U); await pg.wait_for_timeout(2200); await adopt(pg, 'dog', 1, 'Max'); await room(pg)
        # ── dog bath ──
        await load(pg, 40, 60); s0 = await snap(pg)
        await pg.click('.pr-bar [data-k="shampoo"]'); await pg.wait_for_timeout(500); u = await ui(pg)
        await pg.screenshot(path=f'/home/claude/hub/test/shots/c161_dog_{W}.png')
        await pg.click('.pr-panel .b3-x'); await pg.wait_for_timeout(500); u2 = await ui(pg)
        ok(u['x'] and u['x']['right'] < 20 and same(s0, await snap(pg)) and u2['bar'] and 'still have 5' in u2['note'], f'1. dog {W}: ✕ → bath canceled, shampoo still 5, hygiene unchanged', (u['x'], u2['note']))
        ux = await dogbath(pg, True); await pg.wait_for_timeout(2500); s1 = await snap(pg); u2 = await ui(pg)
        ok(ux and ux['x'] and not ux['x']['dis'] and ux['steps'] == 3 and same(s1, s0) and u2['bar'] and not u2['panel'], '   dog: ✕ during the sparkle after Dry (before saving) → still nothing used', (ux, s0, s1))
        await dogbath(pg, False); s2 = await snap(pg)
        ok(s2['sh'] == 4 and s2['pet'] > s0['pet'] + 30, '   dog: a full bath still uses 1 and raises hygiene', (s2['sh'], s2['pet']))
        # ── room cleaning: half the dust + one poop, then ✕ ──
        await load(pg, 90, 55, mess=2); await pg.wait_for_timeout(400)
        s0 = await snap(pg); u0 = await ui(pg); n0 = await pg.inner_text('.pr-bar [data-k="clean"] .n')
        await pg.click('.pr-bar [data-k="clean"]'); await pg.wait_for_timeout(1300)
        uc = await ui(pg); chips = await pg.evaluate("() => [...document.querySelectorAll('.cl-steps .b3-step')].map(c => c.innerText.trim() + ':' + c.className)")
        n = await vacuum(pg, 0.6); await pg.wait_for_timeout(500)
        mid = await snap(pg); prog = await pg.evaluate("() => document.querySelector('.cl-steps .b3-step[data-s=\"vac\"] .pg i').style.width")
        await pg.screenshot(path=f'/home/claude/hub/test/shots/c161_clean_{W}.png')
        await pg.click('.pr-panel .b3-x'); await pg.wait_for_timeout(900)
        s1 = await snap(pg); u1 = await ui(pg); n1 = await pg.inner_text('.pr-bar [data-k="clean"] .n')
        print('   start', s0['room'], len(s0['dust']), 'dust', len(s0['mess']), 'mess | after vacuuming', n, ':', mid['room'], len(mid['dust']), len(mid['mess']), '| progress', prog)
        ok(uc['x'] and uc['x']['right'] < 20 and len(chips) == 2 and 'Vacuum' in chips[0] and 'Dust' in chips[1], f'2. cleaning {W}: panel = Vacuum · Dust · ✕ (✕ at the same place as the bath ✕)', (uc['x'], chips))
        ok(mid['room'] > s0['room'] and len(mid['dust']) < len(s0['dust']), '   vacuuming raised the room while cleaning', (s0['room'], mid['room']))
        ok(same(s1, s0) and u1['dustEls'] == u0['dustEls'] and u1['messEls'] == u0['messEls'] and n1 == n0 and u1['bar'] and not u1['panel'],
           '   ✕ → the room is back exactly as before: same dust (same ones), poop/pee, room %, number on the Clean button', (s0, s1, (u0['dustEls'], u1['dustEls']), (u0['messEls'], u1['messEls']), (n0, n1)))
        ok('back the way it was' in u1['note'], '   message says so', u1['note'])
        await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); s1r = await snap(pg)
        ok(same(s1r, s0), '   still the same after reload', s1r)
        # ── Back button while cleaning = ✕ ──
        await pg.click('.pr-bar [data-k="clean"]'); await pg.wait_for_timeout(1300); await vacuum(pg, 0.4); await pg.wait_for_timeout(500)
        await pg.evaluate("() => document.getElementById('btnBack').click()"); await pg.wait_for_timeout(900); s4 = await snap(pg); scr = await pg.evaluate("() => document.querySelector('#app').dataset.screen")
        ok(same(s4, s0) and scr == 'room', '   Back while cleaning = ✕ (room back as before, still in the room)', (scr, s4 == s0))
        # ── full cycle still gives 100 ──
        await pg.click('.pr-bar [data-k="clean"]'); await pg.wait_for_timeout(1300)
        for _ in range(4):
            await vacuum(pg, 1.0); await pg.wait_for_timeout(500)
            if not await pg.evaluate("() => [...document.querySelectorAll('.pr-dustl > *, .pr-messl > *')].filter(e => !e.dataset.gone).length"): break
        await pg.wait_for_timeout(1400); done = await duster(pg); await pg.wait_for_timeout(250); ux = await ui(pg); await pg.wait_for_timeout(1500)
        s5 = await snap(pg); u5 = await ui(pg)
        ok(done and s5['room'] == 100 and not s5['dust'] and not s5['mess'] and u5['bar'] and (ux['x'] is None or ux['x']['dis']), '3. a full clean still makes the room 100 % (✕ is off once the walls are done)', (done, s5, ux['x']))
        ok(not errs, 'no errors', errs)
        await ctx.close()
        for sp, nth in (('cat', 0), ('hamster', 0), ('rabbit', 0)): await nonwater(b, sp, nth, W)
        print('FAILS:', FAILS)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
