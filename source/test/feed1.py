"""Feeding / watering animation from the pet's own action sheet, and the new vacuum + duster pictures."""
import asyncio, sys, time
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
from toyutil import G, room
U = 'http://127.0.0.1:8766/'
async def feed(pg, kind, shot=None):
    await pg.evaluate("() => { window.__feed = null; }")
    await pg.click(f'.pr-bar [data-k="{kind}"]', force=True); t0 = time.time(); ph = []; seen = {'layer': 0, 'hidden': False, 'parts': 0, 'rip': 0, 'pour': 0, 'mid': None}; shots = 0
    while time.time() - t0 < 14:
        s = await pg.evaluate("""() => { const f = window.__feed; return { p: f && f.phase, fr: f && f.frames, ok: f && f.ok, layer: document.querySelectorAll('.pr-actl').length, hid: getComputedStyle(document.querySelector('.rm-dog')).visibility, parts: document.querySelectorAll('.pt.actp').length, rip: document.querySelectorAll('.pr-actp.rip').length, pieces: document.querySelectorAll('.pr-actp').length,
          g: [...document.querySelectorAll('.pr-gauges .pr-g')].map(e => parseInt(e.innerText)), bg: (document.querySelector('.pr-actp .act, .pr-actl .act') || { style: {} }).style.backgroundImage }; }""")
        if s['p'] and (not ph or ph[-1] != s['p']): ph.append(s['p'])
        seen['layer'] = max(seen['layer'], s['layer']); seen['hidden'] = seen['hidden'] or s['hid'] == 'hidden'; seen['parts'] = max(seen['parts'], s['parts']); seen['rip'] = max(seen['rip'], s['rip']); seen['bg'] = s['bg'] or seen.get('bg')
        if s['p'] == 'eat' and seen['mid'] is None: seen['mid'] = s['g']
        if shot and shots < 4 and time.time() - t0 > [0.45, 1.5, 3.1, 4.3][shots]: await pg.screenshot(path=f'shots/feed_{shot}_{shots}.png'); shots += 1
        if s['p'] == 'done' and s['pieces'] == 0 and time.time() - t0 > 1: seen['fr'] = s['fr']; seen['ok'] = s['ok']; break
        seen['fr'] = s['fr']
        await pg.wait_for_timeout(60)
    sec = time.time() - t0; await pg.wait_for_timeout(500)
    end = await pg.evaluate("() => [getComputedStyle(document.querySelector('.rm-dog')).visibility, document.querySelectorAll('.pr-actp, .pr-actl').length, document.querySelector('.pr-bar').classList.contains('busy')]")
    return sec, ph, seen, end, await pg.evaluate(G)
async def one(p, sp, nth, shot):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs = []; bad = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); pg.on('response', lambda r: bad.append(r.url[-40:]) if r.status >= 400 else None)
    acts = []; pg.on('response', lambda r: acts.append((r.url.split('/')[-1], r.status)) if '/acts/' in r.url else None)
    await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
    await adopt(pg, sp, nth, 'Yuni'); await room(pg)
    S = await state(pg); breed = S['dog']['breed']; own = await pg.evaluate(f"() => !!ACT_META_HAS('{breed}')") if False else None
    g0 = await pg.evaluate(G)
    sec, ph, seen, end, g1 = await feed(pg, 'food', shot and shot + 'f')
    is_own = seen['layer'] > 0
    ok(ph == ['fly', 'pour', 'full', 'eat', 'done'] and seen['parts'] >= 2 and seen['mid'] and seen['mid'][0] == g0[0] and g1[0] == 100 and end == ['visible', 0, False] and seen.get('ok') and 4.0 <= sec <= 8.5,
       f'{breed} food: bowl flies in → food is poured → pet eats (crumbs fly) → only then Food {g0[0]} → 100; {sec:.1f} s; everything cleared afterwards', (ph, seen['parts'], seen['mid'], g1, end, round(sec, 1)))
    if is_own: ok(seen['hidden'] and seen['fr'] and seen['fr'].startswith('01') and seen['fr'].count('2') >= 3 and seen['fr'].endswith('3') and (seen.get('bg') or '').find(f'acts/{breed}.webp') >= 0, f'   {breed}: its own eating frames are shown in place of the pet (sit → head down ↔ munch ×4 → happy)', (seen['fr'], seen.get('bg')))
    else: ok(not seen['hidden'] and 'acts/' in (seen.get('bg') or ''), f'   {breed} has no sheet of its own: borrowed bowl + pouring pictures, the pet itself bends down', seen.get('bg'))
    sec2, ph2, seen2, end2, g2 = await feed(pg, 'water', shot and shot + 'w')
    ok(ph2 == ['fly', 'pour', 'full', 'eat', 'done'] and seen2['parts'] >= 2 and seen2['rip'] >= 1 and seen2['mid'] and seen2['mid'][1] == g0[1] and g2[1] == 100 and end2 == ['visible', 0, False] and 4.0 <= sec2 <= 8.5,
       f'{breed} water: bowl flies in → water is poured (ripple, drops) → pet drinks (drops fly) → Water {g0[1]} → 100; {sec2:.1f} s', (ph2, seen2['parts'], seen2['rip'], g2, round(sec2, 1)))
    # leave in the middle → not counted
    S = await state(pg); S['dog']['food'] = 40; S['inv']['food'] = max(2, S['inv'].get('food', 0)); await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.evaluate("() => { window.__skipExitSave = false; }")
    inv0 = (await state(pg))['inv']['food']
    await pg.click('.pr-bar [data-k="food"]', force=True); await pg.wait_for_timeout(1500)
    await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(6000)
    S2 = await state(pg); await room(pg); g3 = await pg.evaluate(G)
    left = await pg.evaluate("() => [getComputedStyle(document.querySelector('.rm-dog')).visibility, document.querySelectorAll('.pr-actp, .pr-actl').length, document.querySelector('.pr-bar').classList.contains('busy')]")
    ok(g3[0] == 40 and S2['inv']['food'] == inv0 and left == ['visible', 0, False], f'{breed}: leaving in the middle of feeding → nothing used, nothing gained, room is normal when coming back', (g3, S2['inv']['food'], inv0, left))
    # cleaning tools
    await pg.click('.pr-bar [data-k="clean"]', force=True); await pg.wait_for_timeout(900)
    start = pg.locator('.pr-panel button').first
    vac = None; dus = None
    for k in range(120):
        if await pg.locator('.pr-panel .cta:visible').count() and k % 10 == 0:
            try: await pg.locator('.pr-panel .cta:visible').first.click(timeout=300)
            except Exception: pass
        v = await pg.evaluate("() => { const v = document.querySelector('.pr-vac'), a = v && v.querySelector('.act'), d = document.querySelector('.pr-duster .act'); const r = a && a.getBoundingClientRect(); return { vac: a && !v.hidden ? [a.style.backgroundImage, Math.round(r.width), Math.round(r.height), !!v.querySelector('svg')] : null, dus: d ? [d.style.backgroundImage, Math.round(d.getBoundingClientRect().width)] : null }; }")
        if v['vac'] and not vac: vac = v['vac']; await pg.screenshot(path=f'shots/feed_{shot or breed}_vac.png')
        if v['dus'] and not dus: dus = v['dus']; await pg.screenshot(path=f'shots/feed_{shot or breed}_dus.png')
        if vac and dus: break
        await pg.wait_for_timeout(150)
    ok(vac and 'acts/' in vac[0] and vac[1] > 60 and not vac[3], f'{breed}: the vacuum cleaner is the new picture from the sheet', vac)
    ok(dus and 'acts/' in dus[0] and dus[1] > 40, f'{breed}: the feather duster is the new picture from the sheet', dus)
    ok(not errs and all(st in (200, 304) for _, st in acts) and len(acts) >= 1, f'{breed}: picture sheet loaded ({sorted(set(acts))}), no page errors', (errs[:2], acts[:3]))
    await b.close()
async def main():
    args = sys.argv[1:] or ['dog:2:gold']
    async with async_playwright() as p:
        for a in args:
            sp, nth, shot = (a.split(':') + [None])[:3]; await one(p, sp, int(nth), shot)
if __name__ == '__main__': asyncio.run(main())
