"""Home welcome scene: four original animals greet once per session, then idle; taps react; nothing in the saved state changes."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state
U = 'http://127.0.0.1:8766/'
INFO = """() => { const h = document.querySelector('.hub-hero'); if (!h) return null; const r = h.getBoundingClientRect(), c = document.querySelector('.hub-card.hangul').getBoundingClientRect();
  return { cls: h.className, pets: [...h.querySelectorAll('.hp-pet')].map(p => { const q = p.getBoundingClientRect(); return { id: p.dataset.id, sp: p.dataset.sp, main: p.classList.contains('main'), expr: p.dataset.expr || 'normal', inside: q.left >= r.left - 1 && q.right <= r.right + 1 && q.top >= r.top - 1 && q.bottom <= r.bottom + 1, w: Math.round(q.width) }; }),
    hero: [Math.round(r.top), Math.round(r.bottom)], card: [Math.round(c.top), Math.round(c.bottom)], vh: innerHeight, hi: h.querySelector('.hub-hi').textContent, greet: window.__heroGreet || 0, ver: (document.querySelector('.hub-ver') || {}).textContent }; }"""
MOVE = """() => { const tf = (s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).transform : ''; };
  return { dogHead: tf('.hp-pet[data-sp=dog] .hp-head'), dogTail: tf('.hp-pet[data-sp=dog] .hp-tail'), catHead: tf('.hp-pet[data-sp=cat] .hp-head'), rabEar: tf('.hp-pet[data-sp=rabbit] .hp-ear'), rabHop: tf('.hp-pet[data-sp=rabbit] .hp-hop'), hamMuz: tf('.hp-pet[data-sp=hamster] .hp-muz'), hamPaw: tf('.hp-pet[data-sp=hamster] .hp-paw') }; }"""
async def ctx_new(p, vw=390, vh=844, **kw):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2, has_touch=True, is_mobile=True, **kw)
    await ctx.add_init_script(INIT)
    return b, ctx
async def main():
    async with async_playwright() as p:
        b, ctx = await ctx_new(p)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(400)
        early = await pg.evaluate(INFO)                      # while the splash is still up: the animals are already there (static)
        sp0 = await pg.evaluate("() => { const s = document.querySelector('.kd-splash'); if (!s) return null; const r = s.querySelector('.kd-pets').getBoundingClientRect(); return [s.querySelectorAll('.kd-pets .pet-mini').length, r.left >= 0 && r.right <= innerWidth, getComputedStyle(s.querySelector('.kd-pets')).backgroundColor, s.querySelector('.kd-t').textContent]; }")
        ok(sp0 and sp0[0] == 4 and sp0[1] and sp0[2] == 'rgba(0, 0, 0, 0)' and 'Tamagotchi' in sp0[3], '0. opening screen (app name): the four animals stand in a row under "My Korean Tamagotchi", plain white, no frame', sp0)
        await pg.wait_for_function("() => window.__heroGreet", timeout=8000)
        seen = {}; exprs = set()
        for k in range(22):
            m = await pg.evaluate(MOVE)
            for key, v in m.items(): seen.setdefault(key, set()).add(v)
            i = await pg.evaluate(INFO); exprs.update((q['sp'], q['expr']) for q in i['pets'])
            await pg.wait_for_timeout(120)
        i0 = await pg.evaluate(INFO)
        ok(early and len(early['pets']) == 4 and all(q['inside'] for q in early['pets']), '1. the four animals are on the Home screen from the first moment (also behind the splash), none cut off', early and [(q['id'], q['inside']) for q in early['pets']])
        sps = sorted(q['sp'] for q in i0['pets'])
        plain = await pg.evaluate("() => { const c = getComputedStyle(document.querySelector('.hub-hero')); return [c.backgroundImage, c.backgroundColor, c.boxShadow, c.borderTopWidth, c.overflow, document.querySelectorAll('.hub-hero .hp-wall, .hub-hero .hp-floor').length]; }")
        ok(plain == ['none', 'rgba(0, 0, 0, 0)', 'none', '0px', 'visible', 0], '   the animals stand in a row straight on the page: no frame, no room background, nothing clipped', plain)
        ok(sps == ['cat', 'dog', 'hamster', 'rabbit'] and i0['pets'][0]['main'] and i0['pets'][0]['sp'] == 'dog' and i0['hi'] == 'Welcome!', '2. no pet yet: one dog, cat, rabbit and hamster from the original characters, short welcome text', [(q['id'], q['sp']) for q in i0['pets']])
        moved = {k: len(v) for k, v in seen.items()}
        ok(all(moved[k] >= 3 for k in ('dogHead', 'dogTail', 'catHead', 'rabEar', 'rabHop', 'hamMuz', 'hamPaw')), '3. first greeting: separate parts really move — dog head + tail, cat head, rabbit ears + hop, hamster muzzle + paws (different transform values sampled)', moved)
        ok(all((sp, 'happy') in exprs for sp in ('dog', 'cat', 'rabbit', 'hamster')), '   every animal switches to its smiling face during the greeting', sorted(exprs))
        ok(i0['hero'][0] >= 0 and i0['card'][1] <= i0['vh'] and i0['card'][0] > i0['hero'][1], '4. phone 390×844: welcome scene and the first study card (Hangul) are both on the first screen', (i0['hero'], i0['card'], i0['vh']))
        S0 = await state(pg) or {}
        # usable at once: go to Hangul during / right after the greeting and come back
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(900)
        scr = await pg.evaluate("() => document.querySelector('#app').dataset.screen")
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        i1 = await pg.evaluate(INFO)
        ok(scr != 'hub' and 'idle' in i1['cls'] and 'greet' not in i1['cls'] and i1['greet'] == i0['greet'] and [q['id'] for q in i1['pets']] == [q['id'] for q in i0['pets']], '5. study starts right away (no entry button); back on Home in the same session: same animals, calm idle scene, the greeting is not replayed', (scr, i1['cls']))
        # idle keeps moving a little; blink
        await pg.wait_for_timeout(600); tails = set(); ex2 = set()
        for k in range(60):
            tails.add(await pg.evaluate("() => getComputedStyle(document.querySelector('.hp-pet .hp-hop')).transform")); ex2.update(q['expr'] for q in (await pg.evaluate(INFO))['pets']); await pg.wait_for_timeout(100)
        ok(len(tails) >= 3 and 'happy' in ex2 and 'normal' in ex2, '6. idle: small breathing movement and blinks (eyes-closed frame for a moment)', (len(tails), sorted(ex2)))
        # tap reaction, no state change
        await pg.evaluate("() => { window.__heroTap = 0; }")
        await pg.click('.hp-pet[data-sp=rabbit]'); await pg.wait_for_timeout(200)
        t1 = await pg.evaluate("() => { const p = document.querySelector('.hp-pet[data-sp=rabbit]'); return [p.classList.contains('tap'), p.dataset.expr, window.__heroTap, getComputedStyle(p.querySelector('.hp-hop')).transform !== 'none']; }")
        await pg.wait_for_timeout(1100)
        t2 = await pg.evaluate("() => { const p = document.querySelector('.hp-pet[data-sp=rabbit]'); return [p.classList.contains('tap'), document.querySelector('#app').dataset.screen]; }")
        for sp in ('dog', 'cat', 'hamster'): await pg.click(f'.hp-pet[data-sp={sp}]'); await pg.wait_for_timeout(150)
        S1 = await state(pg) or {}
        same = json.dumps({k: S0.get(k) for k in ('coins', 'dog', 'owned', 'inv', 'games')}, sort_keys=True) == json.dumps({k: S1.get(k) for k in ('coins', 'dog', 'owned', 'inv', 'games')}, sort_keys=True)
        ok(t1 == [True, 'happy', 1, True] and t2 == [False, 'hub'] and same, '7. tapping an animal: short hello (smile, small hop) and back; stays on Home; coins, progress, pet and inventory are untouched', (t1, t2, same))
        # background → paused
        await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(150)
        p1 = await pg.evaluate("() => [document.querySelector('.hub-hero').classList.contains('paused'), getComputedStyle(document.querySelector('.hp-pet .hp-hop')).animationPlayState]")
        await pg.evaluate("() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(150)
        p2 = await pg.evaluate("() => [document.querySelector('.hub-hero').classList.contains('paused'), getComputedStyle(document.querySelector('.hp-pet .hp-hop')).animationPlayState]")
        ok(p1 == [True, 'paused'] and p2 == [False, 'running'], '8. app in the background → animations paused; back → they continue', (p1, p2))
        # owned pet = the one in the middle
        await adopt(pg, 'cat', 1, 'Nabi'); S = await state(pg); breed = S['dog']['breed']; rub0 = S['dog'].get('rub', 0); aff0 = S['dog']['aff']
        await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(1200)
        i2 = await pg.evaluate(INFO)
        ok(i2['pets'][0]['id'] == breed and i2['pets'][0]['main'] and sorted(q['sp'] for q in i2['pets']) == ['cat', 'dog', 'hamster', 'rabbit'] and 'Mina' in i2['hi'], f'9. after adopting ({breed}): that pet is the big one in the middle, friends of the other three species next to it', [(q['id'], q['sp'], q['w']) for q in i2['pets']])
        await pg.click('.hp-pet.main'); await pg.wait_for_timeout(1200); S2 = await state(pg)
        ok(S2['dog'].get('rub', 0) == rub0 and abs(S2['dog']['aff'] - aff0) < 0.2 and S2['coins'] == S['coins'], '   tapping the own pet on Home changes no gauge, no rubbing time, no coins', (S2['dog'].get('rub', 0), round(S2['dog']['aff'], 2)))
        # new session (new tab): greeting again, own pet in the middle from the start
        pg2 = await ctx.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg2.goto(U + 'index.html'); await pg2.wait_for_timeout(350)
        e2 = await pg2.evaluate(INFO)
        await pg2.wait_for_function("() => window.__heroGreet", timeout=8000); await pg2.wait_for_timeout(300)
        g2 = await pg2.evaluate(INFO)
        ok(e2 and e2['pets'][0]['id'] == breed and 'greet' in g2['cls'] and [q['id'] for q in g2['pets']][0] == breed, '10. next visit (new session): the own pet is in the middle from the very first frame and the greeting plays once more', (e2 and e2['pets'][0]['id'], g2['cls']))
        ok(not errs, '    no page errors', errs[:3]); await b.close()
        # small phone + desktop
        b, ctx = await ctx_new(p, 320, 568); pg = await ctx.new_page(); await pg.goto(U + 'index.html'); await pg.wait_for_function("() => window.__heroGreet", timeout=8000); await pg.wait_for_timeout(700)
        i = await pg.evaluate(INFO); await pg.screenshot(path='shots/hero_320.png')
        ok(all(q['inside'] for q in i['pets']) and i['card'][1] <= i['vh'], '11. small phone 320×568: no animal is cut off (also during the hop) and the first study card is still on the first screen', (i['hero'], i['card'], i['vh'], [q['inside'] for q in i['pets']]))
        # scrolled away → paused
        await pg.wait_for_timeout(3200); await pg.evaluate("() => { const v = document.querySelector('.view.scroll, .scroll'); (v || document.scrollingElement).scrollTop = 9999; window.scrollTo(0, 9999); }"); await pg.wait_for_timeout(500)
        off = await pg.evaluate("() => { const h = document.querySelector('.hub-hero'), r = h.getBoundingClientRect(); return [r.bottom < 60, h.classList.contains('paused')]; }")
        if off[0]: ok(off[1], '12. scrolled out of view → paused', off)
        else: print('   (12. the Home page is too short to scroll the scene out of view on this size – not tested)', off)
        await b.close()
        b, ctx = await ctx_new(p, 390, 844, reduced_motion='reduce'); pg = await ctx.new_page(); await pg.goto(U + 'index.html'); await pg.wait_for_timeout(3200)
        r = await pg.evaluate("() => { const h = document.querySelector('.hub-hero'); return [h.className, [...h.querySelectorAll('.hp-pet')].map(p => p.dataset.expr), h.getAnimations({ subtree: true }).length, window.__heroGreet || 0]; }")
        await pg.screenshot(path='shots/hero_still.png')
        ok('still' in r[0] and r[1] == ['happy'] * 4 and r[2] == 0 and r[3] == 0, '13. "reduce motion": a still, smiling welcome scene, no animation at all', r)
        await b.close()
asyncio.run(main())
