"""Expression sheet checks: one cell only, expression chosen from current gauges, happy after petting, care rechecks, room vs body dirt."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
URL = 'http://127.0.0.1:8766/index.html'; OUT = '/home/claude/hub/test/shots/'
K = 'korean-study-guest-v1'
MAN = json.load(open('/home/claude/hub/src/pet_manifest.json'))
MEAS = json.load(open('/home/claude/expr/measure.json'))
for _b, _m in MAN['pets'].items(): _m['feetOf'] = {e: MEAS[_m['src']][e]['feet'] for e in MEAS[_m['src']]}
SET = """([k, v]) => { const S = JSON.parse(localStorage.getItem(k)); const d = S.dog; const now = Date.now();
  Object.assign(d, v.dog || {}); d.at = now; d.graceUntil = 0; d.last = v.last || {}; d.affLog = []; d.roomLog = []; if (v.dust !== undefined) d.dust = v.dust;
  if (v.inv) Object.assign(S.inv, v.inv); if (v.owned) Object.assign(S.owned, v.owned); S.tutorialDone = true; S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }"""
SHIFT = """([k, h]) => { const S = JSON.parse(localStorage.getItem(k)); const d = S.dog, ms = h * 3600000;
  d.at -= ms; d.born -= ms; for (const x of Object.keys(d.last || {})) d.last[x] -= ms; d.affLog = (d.affLog||[]).map(([t,g]) => [t - ms, g]); d.roomLog = (d.roomLog||[]).map(([t,g]) => [t - ms, g]);
  S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }"""
INFO = """(MAN) => { const st = document.querySelector('.pr-stage'), dog = document.querySelector('.rm-dog'), spr = document.querySelector('.rm-dog .pet-spr');
  if (!st) return null; const sb = st.getBoundingClientRect();
  const out = { expr: dog && !dog.hidden ? dog.dataset.expr : null, hidden: !dog || dog.hidden || getComputedStyle(dog).display === 'none', sprites: st.querySelectorAll('.pet-spr').length,
    chip: (document.querySelector('#btnMe .pet-head') || {}).dataset?.expr || null, card: (document.querySelector('.rm-card:not([hidden])') || {}).innerText || '' };
  if (spr && !out.hidden) { const cs = getComputedStyle(spr), r = spr.getBoundingClientRect(), id = spr.dataset.sheet, m = MAN.pets[id], e = out.expr, [dx, dy] = m.off[e];
    out.bgSize = cs.backgroundSize; out.bgPos = cs.backgroundPosition; out.full = cs.backgroundImage.includes('pets/');
    const flip = getComputedStyle(document.querySelector('.rm-flip')).transform.startsWith('matrix(-1');
    const cell = r.width / 512;   // cell px → screen px
    out.feetY = Math.round((r.top + m.feetOf[e] * cell - sb.top) * 10) / 10;   // this cell's own feet row, after its shift
    const L = flip ? r.right - (m.ext[2] - dx) * cell : r.left + (m.ext[0] - dx) * cell, R = flip ? r.right - (m.ext[0] - dx) * cell : r.left + (m.ext[2] - dx) * cell;
    out.inStage = { left: Math.round(Math.min(L, R) - sb.left), right: Math.round(sb.right - Math.max(L, R)), top: Math.round(r.top + (m.ext[1]) * cell - sb.top), stageW: Math.round(sb.width) };
  }
  const g = (k) => { const e = document.querySelector('.pr-g.' + k + ' em'); return e ? parseFloat(e.textContent) : null; };
  out.vals = { food: g('food'), water: g('water'), clean: g('clean'), aff: g('aff') };
  const pop = document.querySelector('.pr-pop');
  if (pop) { const was = pop.hidden; document.querySelector('.pr-g.clean').click(); const em = [...pop.querySelectorAll('.pr-pc')].map((e) => +e.getAttribute('aria-label').split(' ').pop()); if (em.length) { out.vals.petClean = em[0]; out.vals.roomClean = em[1]; } pop.hidden = was; }
  return out; }"""

async def room(pg, wait=1600):
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.click('#btnMe'); await pg.wait_for_timeout(wait)
    return await pg.evaluate(INFO, MAN)

async def setv(pg, **v):
    await pg.evaluate(SET, [K, v])

def ok(cond, label, info=''):
    print(('PASS ' if cond else 'FAIL ') + label + (('  ' + str(info)) if info else ''))
    return cond

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Coco')
        full = {'food': 90, 'water': 90, 'petClean': 90, 'roomClean': 90, 'aff': 90}
        D = lambda **k: {**full, **k}

        await setv(pg, dog=D()); i = await room(pg)
        ok(i['expr'] == 'normal', 'all gauges ≥ 60 → normal', i['vals'])
        ok(i['sprites'] == 1 and i['bgSize'] == '300% 200%', 'one cell only (1 sprite, background-size 300% 200%)', (i['sprites'], i['bgSize'], i['bgPos']))
        await pg.wait_for_timeout(1500); i = await pg.evaluate(INFO, MAN); ok(i['full'], 'full-size sheet loaded from pets/ file')

        await setv(pg, dog=D(food=40)); i = await room(pg)
        ok(i['expr'] == 'hungry' and i['bgPos'] == '0% 100%', 'only Food low → hungry (0% 100%)', (i['expr'], i['bgPos'], i['vals']))
        await pg.screenshot(path=OUT + 'e1_hungry.png')
        await setv(pg, dog=D(food=40, water=30)); i = await room(pg)
        ok(i['expr'] == 'thirsty' and i['bgPos'] == '50% 100%', 'Water lowest → thirsty (50% 100%)', (i['expr'], i['vals']))
        await setv(pg, dog=D(food=45, water=45)); i = await room(pg); ok(i['expr'] == 'thirsty', 'tie Water=Food → thirsty (Water first)', i['vals'])
        await setv(pg, dog=D(food=45, petClean=45)); i = await room(pg); ok(i['expr'] == 'hungry', 'tie Food=Pet clean → hungry', i['vals'])
        await setv(pg, dog=D(petClean=45, aff=45)); i = await room(pg); ok(i['expr'] == 'dirty', 'tie Pet clean=Affection → dirty', i['vals'])
        await setv(pg, dog=D(aff=35)); i = await room(pg); ok(i['expr'] == 'lonely' and i['bgPos'] == '100% 100%', 'Affection low → lonely (100% 100%)', i['vals'])
        await setv(pg, dog=D(petClean=30)); i = await room(pg)
        ok(i['expr'] == 'dirty' and i['bgPos'] == '100% 0%', 'body dirty → dirty cell with stains (100% 0%)', i['vals'])
        await pg.screenshot(path=OUT + 'e2_dirty.png')
        await setv(pg, dog=D(roomClean=20, petClean=95)); i = await room(pg)
        dust = await pg.locator('.pr-dust').count()
        ok(i['expr'] == 'normal' and dust > 0, 'only the room dirty → dust on floor, pet stays normal', (i['expr'], 'dust', dust, i['vals']))
        await pg.screenshot(path=OUT + 'e3_room_only.png')
        # cleaning the room does not clean the body
        await setv(pg, dog=D(roomClean=50, petClean=40)); i = await room(pg)
        await pg.click('.pr-bar [data-k="clean"]', force=True); await pg.wait_for_timeout(400)
        await pg.wait_for_timeout(11000); i = await pg.evaluate(INFO, MAN)       # one tap: the vacuum and duster finish by themselves
        ok(i['vals']['petClean'] == 40 and i['vals']['roomClean'] > 50 and i['expr'] == 'dirty', 'vacuum: room up, body stays 40 → still dirty', i['vals'])

        # petting: hungry → pet → happy ~2 s → back to hungry; food unchanged
        await setv(pg, dog=D(food=40)); i = await room(pg)
        await pg.click('.pr-bar [data-k="pet"]', force=True)
        seen = []
        for t in range(16):
            await pg.wait_for_timeout(250); j = await pg.evaluate(INFO, MAN); seen.append(j['expr'])
        ok('happy' in seen and seen[-1] == 'hungry', 'Pet button → happy, then back to hungry', seen)
        hap = seen.count('happy') * 250; ok(1500 <= hap <= 2750, 'happy shown about 2 s', f'{hap} ms')
        ok(j['vals']['food'] == 40, 'happy did not change Food', j['vals'])
        # rubbing with the finger (1 s) does the same
        await pg.wait_for_timeout(500)
        bb = await pg.locator('.rm-dog').bounding_box(); cx, cy = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
        await pg.mouse.move(cx - 30, cy); await pg.mouse.down(); mid = None
        for k in range(30):
            await pg.mouse.move(cx - 30 + (k % 6) * 12, cy + (k % 2) * 4); await pg.wait_for_timeout(45)
            if k == 8: mid = (await pg.evaluate(INFO, MAN))['expr']
        await pg.mouse.up(); j = await pg.evaluate(INFO, MAN)
        ok(mid == 'hungry' and j['expr'] == 'happy', 'rubbing: no happy before 1 s, happy once petting completes', (mid, j['expr']))
        await pg.wait_for_timeout(2600); j = await pg.evaluate(INFO, MAN); ok(j['expr'] == 'hungry', 'after rubbing → back to hungry')

        # care rechecks other shortages: hungry (40) + water 50 → feed → thirsty → water → normal
        await setv(pg, dog=D(food=40, water=50), inv={'food': 2, 'water': 2, 'shampoo': 2}); i = await room(pg)
        ok(i['expr'] == 'hungry', 'start: Food 40, Water 50 → hungry', i['vals'])
        await pg.click('.pr-bar [data-k="food"]', force=True); mid = []
        for t in range(10): await pg.wait_for_timeout(250); mid.append((await pg.evaluate(INFO, MAN))['expr'])
        await pg.wait_for_timeout(1500); i = await pg.evaluate(INFO, MAN)
        ok(mid[0] == 'hungry' and i['expr'] == 'thirsty', 'feed: stays hungry while eating, then thirsty (water still low)', (mid[:4], i['expr'], i['vals']))
        await pg.screenshot(path=OUT + 'e4_after_feed.png')
        await pg.click('.pr-bar [data-k="water"]', force=True); await pg.wait_for_timeout(4200); i = await pg.evaluate(INFO, MAN)
        ok(i['expr'] == 'normal', 'water → normal (nothing low)', i['vals'])
        # failed care keeps the face
        await setv(pg, dog=D(food=40), inv={'food': 0}); i = await room(pg)
        await pg.click('.pr-bar [data-k="food"]', force=True); await pg.wait_for_timeout(1200); i = await pg.evaluate(INFO, MAN)
        ok(i['expr'] == 'hungry', 'no food left → button fails, still hungry', ((await pg.inner_text('.pr-msg'))[:40], i['vals']))
        # bath: body only; the room dust stays
        await setv(pg, dog=D(petClean=30, roomClean=40), inv={'shampoo': 1}); i = await room(pg)
        d0 = await pg.locator('.pr-dust').count()
        await pg.click('.pr-bar [data-k="shampoo"]', force=True); await pg.wait_for_timeout(500)
        bx = await pg.evaluate("() => { const b = document.querySelector('.rm-dog').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }"); cx, cy = bx[0] + bx[2] / 2, bx[1] + bx[3] / 2
        await pg.click('.b3-step[data-s="scrub"]', force=True); await pg.wait_for_timeout(500); await pg.mouse.move(cx - 40, cy); await pg.mouse.down()
        for k in range(26): await pg.mouse.move(cx + (40 if k % 2 else -40), cy + (k % 5 - 2) * 12, steps=4)
        await pg.mouse.up(); await pg.screenshot(path=OUT + 'e5_bath_foam.png')
        await pg.click('.b3-step[data-s="rinse"]', force=True); await pg.wait_for_timeout(500); await pg.mouse.move(cx - bx[2] * 0.4, bx[1] + 30); await pg.mouse.down()
        for k in range(14): await pg.mouse.move(cx + (bx[2] * 0.45 if k % 2 == 0 else -bx[2] * 0.45), bx[1] + 30, steps=6); await pg.wait_for_timeout(120)
        await pg.mouse.up(); await pg.click('.b3-step[data-s="dry"]', force=True); await pg.wait_for_timeout(500); await pg.mouse.move(cx - bx[2] * 0.7, cy); await pg.mouse.down()
        for k in range(42): await pg.mouse.move(cx - bx[2] * 0.7 + (k % 3) * 6, cy + (k % 4) * 5); await pg.wait_for_timeout(100)
        await pg.mouse.up(); await pg.wait_for_timeout(2600); i = await pg.evaluate(INFO, MAN)
        d1 = await pg.locator('.pr-dust').count()
        ok(i['vals']['petClean'] == 65 and i['vals']['roomClean'] == 40 and d1 == d0 and i['expr'] == 'normal', 'bath: body 30→65, room dust unchanged, dirty → normal', (i['vals'], d0, d1, i['expr']))

        # reconnect: real elapsed time picks the face (all 90 → 10 h later all 50 → tie → thirsty)
        await setv(pg, dog=D()); await pg.evaluate(SHIFT, [K, 10]); i = await room(pg)
        ok(i['expr'] == 'thirsty' and i['vals']['food'] == 50 and i['chip'] is None, 'reload after 10 h → gauges 50 → thirsty (no pet face in the header any more)', (i['vals'], i['chip']))
        # death first: food runs out → no pet, no happy
        await setv(pg, dog=D(food=3)); await pg.evaluate(SHIFT, [K, 1]); i = await room(pg)
        ok(i['hidden'] and 'resting' in i['card'], 'food reached 0 → memorial card, pet hidden', i['card'][:40])
        await pg.evaluate("() => { const b = document.querySelector('.pr-bar [data-k=pet]'); b && b.click(); }"); await pg.wait_for_timeout(500)
        i = await pg.evaluate(INFO, MAN); ok(i['hidden'], 'pet stays hidden after tapping Pet', i['expr'])
        print('errors:', errs[:5])
        await b.close()
if __name__ == "__main__": asyncio.run(main())
