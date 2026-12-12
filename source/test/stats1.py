"""App name, pet starts at 50 %, pet face in the header on every screen, Statistics calendar (time + coins per day)."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from furn1 import state, put
U = 'http://127.0.0.1:8766/'
HEAD = "() => { const vis = (e) => !!e && e.getBoundingClientRect().width > 0; const R = (s) => { const e = document.querySelector(s); if (!vis(e)) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }; const tools = [...document.querySelectorAll('#tools > *')].filter(vis).map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; }); const t = document.querySelector('#titleText'); return { screen: document.querySelector('#app').dataset.screen, back: R('#btnBack'), title: R('#titleText'), titleVis: getComputedStyle(t).visibility, titleCut: t.scrollWidth > t.clientWidth + 1, tools, pet: R('#btnPet'), coin: R('#btnMe'), menu: R('#btnMenu'), w: innerWidth, bar: R('.titlebar') }; }"
def fits(hd):
    seq = [x for x in [hd['back']] + [hd['title']] + hd['tools'] + [hd['pet'], hd['coin'], hd['menu']] if x]
    return all(seq[i][1] <= seq[i + 1][0] + 1 for i in range(len(seq) - 1)) and seq[0][0] >= 0 and seq[-1][1] <= hd['w']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (W, H) in [(390, 844), (360, 760), (320, 568)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(350)
            sp = await pg.evaluate("() => { const e = document.querySelector('.kd-splash'); return e ? [e.innerText.replace(/\\n/g, ' / '), e.getAttribute('aria-label'), e.querySelector('.kd-t').scrollWidth <= innerWidth] : null; }")
            if W == 390: await pg.screenshot(path='shots/s1_splash.png')
            await pg.wait_for_timeout(2400)
            hd = await pg.evaluate(HEAD); ttl = await pg.evaluate("() => [document.title, document.querySelector('#titleText').textContent]")
            ok(sp and sp[1] == 'My Korean Tamagotchi' and 'Tamagotchi' in sp[0] and sp[2] and ttl[0] == 'My Korean Tamagotchi' and fits(hd), f'{W}×{H} 1. app name "My Korean Tamagotchi": start screen, tab title, home header (fits, not cut off)', (sp, hd['title']))
            await adopt(pg, 'dog', 1, 'Yuni')
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
            g = await pg.evaluate("() => [...document.querySelectorAll('.pr-gauges .pr-g')].map(e => e.innerText.trim())")
            if W == 390: await pg.screenshot(path='shots/s1_room50.png')
            hd = await pg.evaluate(HEAD)
            ok(len(g) == 4 and all(x in ('50%', '49%') for x in g), '   2. a new pet starts at 50 % on every gauge', g)
            ok(hd['pet'] is None, '   3. in the pet room the face icon is not shown (you are already there)', hd['pet'])
            # header on every other screen
            seen = []
            async def check(label):
                hd = await pg.evaluate(HEAD); seen.append((label, hd['screen'], bool(hd['pet']), fits(hd), hd['title'], hd['titleVis']))
                return hd
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400); await check('home')
            await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await check('books')
            await pg.click('.hub-card.book'); await pg.wait_for_timeout(300); await check('units')
            await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500); await check('unit')
            await pg.click('.gcard:has-text("Jamo Game")'); await pg.wait_for_timeout(900); await check('jamo'); await pg.click('#btnBack'); await pg.wait_for_timeout(400)
            await pg.click('.gcard:has-text("Picture Game")'); await pg.wait_for_timeout(900); await check('syllable'); await pg.click('#btnBack'); await pg.wait_for_timeout(400)
            await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(900); await check('connect'); await pg.click('#btnBack'); await pg.wait_for_timeout(400)
            await pg.click('.gcard:has-text("Word Rain")'); await pg.wait_for_timeout(900); hd = await check('rain')
            if W != 320: await pg.screenshot(path=f'shots/s1_rain_{W}.png')
            # tap the face in the middle of a game → pet room; Back → the game again
            await pg.click('#btnPet'); await pg.wait_for_timeout(1500)
            r1 = await pg.evaluate("() => document.querySelector('#app').dataset.screen")
            await pg.click('#btnBack'); await pg.wait_for_timeout(700)
            r2 = await pg.evaluate("() => document.querySelector('#app').dataset.screen")
            ok(r1 == 'room' and r2 == 'rain', '      tap the face during a game → pet room; Back → the game', (r1, r2))
            await pg.click('#btnPet'); await pg.wait_for_timeout(1400); await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(600); await check('shop')
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400); await pg.click('.hub-streak'); await pg.wait_for_timeout(500); await check('streak')
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(300); await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(900); await check('hangul')
            bad = [s for s in seen if not (s[2] and s[3])]
            ok(not bad and len(seen) == 11, f'      the face icon is in the header on every screen ({len(seen)} checked) and everything fits side by side', bad or [s[0] for s in seen])
            menu = None
            await pg.click('#btnMenu'); await pg.wait_for_timeout(200)
            menu = await pg.evaluate("() => [...document.querySelectorAll('.mm-row')].map(b => b.textContent.trim())")
            if W == 390: await pg.screenshot(path='shots/s1_menu.png')
            ok(menu == ['My Pet', 'Study', 'Statistics', 'Settings'], '   4. (stage 26) menu: My Pet · Study · Statistics · Settings', menu)
            # ── Statistics with a few recorded days ──
            await pg.keyboard.press('Escape')
            await pg.goto(U + 'blank.html'); S = await state(pg)
            today = await pg.evaluate("() => { const d = new Date(); const f = (x) => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); const first = new Date(d.getFullYear(), d.getMonth(), 1), prev = new Date(d.getFullYear(), d.getMonth() - 1, 14); return { key: f(d), day: d.getDate(), first: f(first), firstWd: first.getDay(), n: new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), prev: f(prev), title: d.toLocaleString('en-US', { month: 'long' }) + ' ' + d.getFullYear(), ptitle: prev.toLocaleString('en-US', { month: 'long' }) + ' ' + prev.getFullYear() }; }")
            t0 = S['days'].get(today['key'], {})
            S['days'][today['first']] = {'ms': 600000, 'done': 3, 'right': 12, 'wrong': 2, 'slow': 0, 'use': 65 * 60000, 'earn': 12, 'lost': 2}
            S['days'][today['prev']] = {'ms': 300000, 'done': 1, 'right': 7, 'wrong': 0, 'slow': 0}     # an old record: no use / earn fields
            await put(pg, S); await pg.goto(U + 'index.html'); await pg.wait_for_timeout(1500)
            await pg.mouse.click(W // 2, H - 30); await pg.wait_for_timeout(2500)          # use the app for a few seconds
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="stats"]'); await pg.wait_for_timeout(700)
            st = await pg.evaluate("""() => { const q = (s) => document.querySelector(s); const cells = [...document.querySelectorAll('.st-cell')]; const g = q('.st-grid').getBoundingClientRect(); return { screen: q('#app').dataset.screen, title: q('#titleText').textContent, month: q('.st-month').textContent, n: cells.length, pads: document.querySelectorAll('.st-pad').length,
                first: cells[0].innerText.replace(/\\n/g, ' '), today: (q('.st-cell.today') || {}).innerText, todaySel: !!q('.st-cell.today.sel'), sum: q('.st-sum').innerText.replace(/\\n+/g, ' '), day: q('.st-day') ? q('.st-day').innerText : null,
                next: q('.st-next').disabled, prev: q('.st-prev').disabled, inside: cells.every(c => { const r = c.getBoundingClientRect(); return r.left >= g.left - 0.5 && r.right <= g.right + 0.5 && c.scrollWidth <= c.clientWidth + 1; }), wide: document.documentElement.scrollWidth <= innerWidth, cols: new Set(cells.slice(0, 7).map(c => Math.round(c.getBoundingClientRect().top))).size } }""")
            await pg.screenshot(path=f'shots/s1_stats_{W}.png', full_page=False)
            ok(st['screen'] == 'stats' and st['title'] == 'Statistics' and st['month'] == today['title'] and st['n'] == today['n'] and st['pads'] == today['firstWd'], f"   5. Statistics: calendar for {today['title']} ({today['n']} days, starts in the right weekday column)", (st['month'], st['n'], st['pads']))
            ok(st['first'].startswith('1 1h 5m 12') or (today['day'] == 1), '      a recorded day shows the time in the app and the coins earned (1h 5m, 12)', st['first'])
            ok(st['todaySel'] and st['today'] and 'm' in st['today'] and st['day'] is None, '      (stage 31) today is marked and selected, the time just spent is already counted; no day summary card under the calendar', (st['today'], st['day'][:90]))
            ok(st['next'] and not st['prev'] and st['inside'] and st['wide'], '      no future month; nothing is cut off or wider than the screen', (st['next'], st['prev'], st['inside'], st['wide']))
            await pg.click('.st-prev'); await pg.wait_for_timeout(300)
            pm = await pg.evaluate("() => [document.querySelector('.st-month').textContent, document.querySelector('.st-prev').disabled, document.querySelector('.st-next').disabled, [...document.querySelectorAll('.st-cell.on')].map(c => c.innerText.replace(/\\n/g, ' '))]")
            ok(pm[0] == today['ptitle'] and pm[1] and not pm[2] and pm[3] == ['14 5m 7'], '      previous month: an older record still shows (study time 5m, 7 coins); no earlier month to go to', pm)
            await pg.click('#btnBack'); await pg.wait_for_timeout(400)
            ok(await pg.evaluate("() => document.querySelector('#app').dataset.screen") == 'hub', '      Back → where you came from (home)')
            await pg.goto(U + 'blank.html'); S = await state(pg)
            ok(S['days'][today['key']].get('use', 0) >= 2000, '      the time in the app is saved for today', S['days'][today['key']])
            ok(not errs, '   no errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
