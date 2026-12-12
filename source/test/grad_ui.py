"""171: graduation UI with the real app (GRAD=1 build): XP bar → Graduate → ticket (short / buy) → flight → room photo + Korea → classroom → next pet → resume after reload."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
U = 'http://127.0.0.1:8766/index.html'; KEY = 'korean-study-guest-v1'; DAY = 86400000
FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
SHOT = '/home/claude/hub/test/shots/'
async def setS(pg, js):
    await pg.evaluate("(js) => { const S = JSON.parse(localStorage.getItem('%s')); (new Function('S', 'now', 'DAY', js))(S, Date.now(), %d); S.rev += 5; localStorage.setItem('%s', JSON.stringify(S)); window.__skipExitSave = true; }" % (KEY, DAY, KEY), js)
    await pg.reload(); await pg.wait_for_timeout(3200)
async def S(pg): return await pg.evaluate("() => JSON.parse(localStorage.getItem('%s'))" % KEY)
async def main():
    W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': 844 if W > 330 else 640}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2000); await adopt(pg, 'dog', 0, 'Mochi'); await pg.wait_for_timeout(800)
        x = await pg.evaluate("() => { const b = document.querySelector('.pr-xp'); return b && [b.hidden, b.innerText.replace(/\\n/g,' '), b.getAttribute('aria-valuenow'), b.getBoundingClientRect().toJSON()]; }")
        ok(x and not x[0] and '0/140' in x[1] and 'Baby' in x[1], f'{W}: new pet: XP bar "Baby 0/140 XP" under the gauges', x)
        # 6 days alive → 60
        await setS(pg, "const D = S.dog; D.born = now - 6 * DAY - 3600000; D.xp = { v: 0, seg: D.born, nx: D.born + DAY, at: D.born, src: 'born' }; D.at = now;")
        x = await pg.evaluate("() => document.querySelector('.pr-xp').innerText.replace(/\\n/g,' ')"); ok('60/140' in x and 'Baby' in x, '   6 days → 60/140 Baby', x)
        await pg.screenshot(path=SHOT + f'g_room60_{W}.png')
        # 7 days → young adult message once
        await setS(pg, "const D = S.dog; D.born = now - 7 * DAY - 3600000; D.xp = { v: 60, seg: D.born, nx: D.born + 7 * DAY, at: now - DAY, src: 'born' }; D.at = now;")
        x = await pg.evaluate("() => [document.querySelector('.pr-xp').innerText.replace(/\\n/g,' '), document.querySelector('.pr-xq').textContent, JSON.parse(localStorage.getItem('korean-study-guest-v1')).dog.xp.told === 1]")
        ok('70/140' in x[0] and 'Young adult' in x[0] and '70 XP to graduation' in x[1] and x[2], '   7 days → 70 Young adult, "70 XP to graduation", grown-up message', x)
        await pg.wait_for_timeout(3300); await pg.reload(); await pg.wait_for_timeout(3000)
        ok(not await pg.locator('.gd-toast').count(), '   grown-up message only once (not after reload)')
        # 14 days → Graduate button
        await setS(pg, "const D = S.dog; D.born = now - 14 * DAY - 3600000; D.xp = { v: 70, seg: D.born, nx: D.born + 8 * DAY, at: now, src: 'born', told: 1 }; D.at = now; S.coins.balance = 150;")
        cap = await pg.evaluate("() => { const c = document.querySelector('.grad-cta'); return c && [c.hidden, c.getAttribute('aria-label'), c.getBoundingClientRect().toJSON()]; }")
        ok(cap and not cap[0], '   14 days → 140: Graduate button in the right column', cap)
        await pg.screenshot(path=SHOT + f'g_room140_{W}.png')
        await pg.click('.grad-cta'); await pg.wait_for_timeout(900)
        t = await pg.evaluate("() => [document.querySelector('.gt-need').textContent, document.querySelector('.gt-price').innerText, '', document.querySelector('.gt-buy').getAttribute('aria-disabled')]")
        ok('You need 50 more coins.' in t[0] and t[3] == 'true', '   150 coins: "You need 50 more coins.", buy disabled', t)
        await pg.screenshot(path=SHOT + 'g_dbg.png'); print('hit', await pg.evaluate("() => { const r = document.querySelector('.gt-buy').getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [r.toJSON(), e && e.className, innerHeight]; }"))
        await pg.evaluate("() => document.querySelector('.gt-buy').click()"); await pg.wait_for_timeout(400); ok((await S(pg))['coins']['balance'] == 150, '   tapping buy while short charges nothing')
        await pg.click('.gt-sw button[data-c="pink"]'); await pg.wait_for_timeout(300)
        await pg.locator('.gt-card').screenshot(path=SHOT + f'g_ticket_short_{W}.png')
        await pg.click('.gt-later'); await pg.wait_for_timeout(400)
        await setS(pg, "S.coins.balance = 200;")
        await pg.click('.grad-cta'); await pg.wait_for_timeout(800)
        t = await pg.evaluate("() => [document.querySelector('.gt-price').innerText, '', document.querySelector('.gt-need').hidden]")
        ok(t[2] and t[0].strip().endswith('200'), '   200 coins: price shows 200, no warning', t)
        await pg.click('.gt-sw button[data-c="whitePink"]'); await pg.wait_for_timeout(200)
        await pg.locator('.gt-card').screenshot(path=SHOT + f'g_ticket_{W}.png')
        await pg.evaluate("() => { const b = document.querySelector('.gt-buy'); b.click(); b.click(); b.click(); }")      # triple tap
        await pg.wait_for_timeout(1200)
        s = await S(pg); g = s.get('grad', {})
        ok(s['coins']['balance'] == 0 and len(g.get('list', [])) == 1 and s['dog']['status'] == 'departing' and g['list'][0]['color'] == 'whitePink', '   triple-tap buy: −200 once, one ticket, departing, white/pink jacket', [s['coins']['balance'], len(g.get('list', [])), s['dog']['status']])
        ok(await pg.locator('.gf').count() == 1, '   flight started')
        for k, ms in enumerate([700, 1500, 1200, 2200, 2200, 2300, 1500]):
            await pg.wait_for_timeout(ms); await pg.screenshot(path=SHOT + f'g_fly{k}_{W}.png')
        await pg.wait_for_timeout(2500)
        s = await S(pg); g = s['grad']
        ok(await pg.locator('.gf').count() == 0 and s['dog']['status'] == 'grad' and g['list'][0]['done'] > 0 and g.get('cur') is None, '   landed: back in the room, graduation complete')
        info = await pg.evaluate("() => ({ card: document.querySelector('.rm-card') && document.querySelector('.rm-card').innerText.replace(/\\n/g,' | '), wall: !!document.querySelector('.pr-grads:not([hidden])'), korea: !!document.querySelector('.korea-cta:not([hidden])'), cap: !!document.querySelector('.grad-cta:not([hidden])') })")
        ok(info['wall'] and info['korea'] and not info['cap'] and 'studying in Seoul' in (info['card'] or ''), '   room: wall photo, Korea button (no cap), "studying in Seoul" card', info)
        await pg.screenshot(path=SHOT + f'g_room_after_{W}.png')
        # classroom
        await pg.click('.korea-cta'); await pg.wait_for_timeout(1800)
        c = await pg.evaluate("() => window.__campus"); ok(c and c['seats'] == 1 and 'Class 1 · 1/20' in await pg.inner_text('.gc-cls'), '   Korea → Class 1 · 1/20 with one student', c)
        await pg.wait_for_timeout(2500); await pg.screenshot(path=SHOT + f'g_campus_{W}.png')
        n0 = await pg.evaluate("() => window.__petBark || 0"); await pg.click('.gc-seat'); await pg.wait_for_timeout(250)
        await pg.screenshot(path=SHOT + f'g_detail_{W}.png')
        t = await pg.evaluate("() => [(window.__petBark || 0), (document.querySelector('.me-bark') || {}).textContent, !!document.querySelector('.gd-ov'), document.querySelector('.gc-seat').classList.contains('gc-hop')]")
        ok(t[0] == n0 + 1 and t[1] == '멍멍!' and not t[2] and t[3], '   tap a student: bark + "멍멍!" bubble + hop, no window', t)
        await pg.wait_for_timeout(1200)
        await pg.click('#btnBack'); await pg.wait_for_timeout(1500)
        # next pet
        await pg.click('.gd-new'); await pg.wait_for_timeout(1200)
        await pg.click('.j-sp[data-sp="cat"]'); await pg.wait_for_timeout(300); await pg.click('.j-breed >> nth=0'); await pg.wait_for_timeout(300); await pg.click('.j-next'); await pg.wait_for_timeout(400)
        await pg.fill('.j-field input', 'Nabi'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(900); await pg.click('.j-next'); await pg.wait_for_timeout(2600)
        s = await S(pg)
        info = await pg.evaluate("() => ({ xp: document.querySelector('.pr-xp') && document.querySelector('.pr-xp').innerText.replace(/\\n/g,' '), wall: !!document.querySelector('.pr-grads:not([hidden])'), korea: !!document.querySelector('.korea-cta:not([hidden])') })")
        ok(s['dog']['name'] == 'Nabi' and s['dog']['status'] == 'home' and '0/140' in (info['xp'] or '') and info['wall'] and info['korea'] and len(s['grad']['list']) == 1, '   next pet Nabi: 0 XP, photo and Korea button stay', info)
        await pg.screenshot(path=SHOT + f'g_room_next_{W}.png')
        # Nabi reaches 140 too: cap above Korea; buy, then reload mid-flight → resume card → skip
        await setS(pg, "const D = S.dog; D.born = now - 15 * DAY; D.xp = { v: 140, seg: D.born, nx: D.born + 15 * DAY, at: now, src: 'born', told: 1 }; D.at = now; S.coins.balance = 230;")
        pos = await pg.evaluate("() => ['grad-cta', 'korea-cta'].map(c => { const e = document.querySelector('.' + c); return e && !e.hidden ? Math.round(e.getBoundingClientRect().top) : null; })")
        ok(pos[0] is not None and pos[1] is not None and pos[0] < pos[1], '   both buttons: Graduate directly above Korea', pos)
        await pg.screenshot(path=SHOT + f'g_room_both_{W}.png')
        await pg.click('.grad-cta'); await pg.wait_for_timeout(700); await pg.click('.gt-buy'); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => { window.__skipExitSave = true; }"); await pg.reload(); await pg.wait_for_timeout(3200)
        s = await S(pg); card = await pg.evaluate("() => document.querySelector('.rm-card') && document.querySelector('.rm-card').innerText.replace(/\\n/g,' | ')")
        ok(s['dog']['status'] == 'departing' and s['coins']['balance'] == 30 and 'on the way to Seoul' in (card or ''), '   reload mid-flight: "on the way to Seoul" card, charged once (30 left)', card)
        await pg.click('.gd-skipf'); await pg.wait_for_timeout(1500)
        s = await S(pg); seats = sorted(g['seat'] for g in s['grad']['list'])
        ok(s['dog']['status'] == 'grad' and s['coins']['balance'] == 30 and len(s['grad']['list']) == 2 and seats == [0, 1], '   skip → graduated, 2 graduates in seats 1 and 2, no extra charge', seats)
        await pg.click('.korea-cta'); await pg.wait_for_timeout(1500)
        ok((await pg.evaluate("() => window.__campus.seats")) == 2, '   classroom shows 2 students')
        await pg.screenshot(path=SHOT + f'g_campus2_{W}.png')
        print('errors', errs[:3])
        ok(not errs, f'{W}: no page errors')
        await b.close()
    print('FAILS:', FAILS)
asyncio.run(main())
