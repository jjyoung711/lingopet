"""Djungarian hamster (stage 20): every screen and action of a Djungarian shows Djungarian pictures — never the golden hamster's.
   A scanner looks at every element (shadow roots too: src / href / inline + computed background) and every downloaded file.
   python3 dj1.py [W H]"""
import asyncio, json, sys, time
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
from toyutil import room, play, rub, CLOCK
from feed1 import feed
async def bath(pg):
    """sand bath (hamster): Start → Sprinkle until full → Shake off"""
    await pg.click('.pr-bar [data-k="shampoo"]', force=True); await pg.wait_for_timeout(500)
    await pg.click('.pr-panel .go', force=True); await pg.wait_for_timeout(500)
    for _ in range(40):
        if await pg.evaluate("() => { const r = document.querySelector('.pr-panel .rinse'); return r && !r.disabled; }"): break
        await pg.click('.pr-panel .scr', force=True); await pg.wait_for_timeout(160)
    await pg.screenshot(path='shots/dj_sand.png')
    await pg.click('.pr-panel .rinse', force=True); await pg.wait_for_timeout(2600)
U = 'http://127.0.0.1:8766/'
s_ = open('/home/claude/hub/build/app.js').read(); i_ = s_.index('const PET_SMALL = ')
SIG_HAM = s_[s_.index('"hamster": "', i_) + 12:][:16]; SIG_DJ = s_[s_.index('"djungarian": "', i_) + 15:][:16]
SCAN = """(() => { const SS = (() => { try { return JSON.parse(sessionStorage.__djScan || 'null'); } catch (e) { return null; } })() || { bad: [], seen: {}, ph: 'pre' };
  window.__hamBad = SS.bad; window.__djSeen = SS.seen; window.__hamPhase = SS.ph;
  const keep = () => { try { sessionStorage.__djScan = JSON.stringify({ bad: window.__hamBad, seen: window.__djSeen, ph: window.__hamPhase }); } catch (e) {} };
  const BAD = /(pets\\/hamster\\.webp|acts\\/hamster\\.webp|cheer\\/hamster-)/, GOOD = /(pets\\/djungarian\\.webp|acts\\/djungarian\\.webp|cheer\\/djungarian-[a-z]+)/;
  const SH = '%s', SD = '%s';
  const note = (s, where) => { if (!s) return; const b = s.match(BAD), g = s.match(GOOD);
    if (b || s.includes(SH)) { const k = window.__hamPhase + ' ' + where + ' ' + (b ? b[1] : 'PET_SMALL.hamster'); if (!window.__hamBad.includes(k)) window.__hamBad.push(k); }
    const ph = window.__djSeen[window.__hamPhase] || (window.__djSeen[window.__hamPhase] = []);
    const gk = g ? g[1] : s.includes(SD) ? 'small:djungarian' : null; if (gk && !ph.includes(gk)) { ph.push(gk); keep(); } if (b) keep(); };
  const scan = (root) => { for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) scan(el.shadowRoot);
      const r = el.getBoundingClientRect && el.getBoundingClientRect(); if (!r || (!r.width && !r.height && el.tagName !== 'image')) continue;
      const cls = (el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className) || el.tagName;
      const w = String(cls).split(' ')[0];
      note(el.getAttribute('src'), w); note(el.getAttribute('href') || el.getAttribute('xlink:href'), w); note(el.getAttribute('style'), w);
      const cs = getComputedStyle(el); if (cs.backgroundImage !== 'none') note(cs.backgroundImage, w); if (cs.content && cs.content.length > 6) note(cs.content, w); } };
  setInterval(() => { if (window.__hamPhase !== 'pre') try { scan(document); } catch (e) {} }, 140);
  new PerformanceObserver(l => l.getEntries().forEach(e => { if (window.__hamPhase !== 'pre') note(e.name, 'download'); })).observe({ type: 'resource', buffered: false });
})();""" % (SIG_HAM, SIG_DJ)
PHJS = "(n) => { window.__hamPhase = n; let o; try { o = JSON.parse(sessionStorage.__djScan); } catch (e) {} o = o || { bad: window.__hamBad || [], seen: window.__djSeen || {} }; o.ph = n; sessionStorage.__djScan = JSON.stringify(o); }"
async def setph(pg, n): await pg.evaluate(PHJS, n)
async def phase(pg, n, ms=1200): await setph(pg, n); await pg.wait_for_timeout(ms)
async def main():
    W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(INIT); await ctx.add_init_script(CLOCK); await ctx.add_init_script(SCAN)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
        # character select: the two hamster cards show their own pictures
        if await pg.locator('.hub-shop, .hub-pet').count(): await pg.click('.hub-shop, .hub-pet')
        await pg.wait_for_timeout(1500); await pg.click('.j-next'); await pg.wait_for_timeout(300)
        await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(600)
        await pg.click('.j-sp[data-sp="hamster"]'); await pg.wait_for_timeout(500)
        cards = await pg.evaluate("""([SH, SD]) => [...document.querySelectorAll('.j-breed')].map(c => { const h = c.innerHTML + ' ' + [...c.querySelectorAll('*')].map(e => getComputedStyle(e).backgroundImage).join(' ');
            return [c.innerText.split('\\n')[0], h.includes(SH) || /pets\\/hamster\\.webp/.test(h) ? 'golden' : h.includes(SD) || /pets\\/djungarian\\.webp/.test(h) ? 'djungarian' : '?']; })""", [SIG_HAM, SIG_DJ])
        await pg.screenshot(path='shots/dj_select.png')
        ok(len(cards) == 2 and cards[1][1] == 'djungarian' and cards[0][1] == 'golden', 'character select: Golden card = golden picture, Djungarian card = Djungarian picture', cards)
        await pg.click('.j-breed >> nth=1'); await pg.wait_for_timeout(300); await setph(pg, 'adopt')
        await pg.click('.j-next'); await pg.wait_for_timeout(400); await pg.fill('.j-field input', 'Dju'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(800)
        await pg.click('.j-next'); await pg.wait_for_timeout(2500)
        S = await state(pg); ok(S['dog']['breed'] == 'djungarian', 'adopted a Djungarian', S['dog']['breed'])
        # home greeting
        await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.click('.mm-row[data-k="home"]'); await phase(pg, 'home', 3500); await pg.screenshot(path='shots/dj_home.png')
        # room + all actions
        S = await state(pg); S['dog']['food'] = S['dog']['water'] = 40; S['dog']['aff'] = 0; S['dog']['petClean'] = 30; S['inv']['food'] = 5; S['inv']['water'] = 5; S['inv']['shampoo'] = 5
        for t in ['ball', 'bone', 'ham.maze', 'ham.seed']: S['owned'][t] = True
        S['dog']['at'] = await pg.evaluate("() => Date.now()"); await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600)
        await room(pg); await pg.evaluate("() => { window.__skipExitSave = false; }")
        if await pg.locator('.pr-sleep').is_visible():
            await pg.click('.pr-clock'); await pg.wait_for_timeout(300); n = 0
            while await pg.locator('.pr-sleep').is_visible() and n < 24: await pg.click('.ck-b[data-d="1"]'); await pg.wait_for_timeout(120); n += 1
            await pg.mouse.click(120, 500); await pg.wait_for_timeout(300)
        await phase(pg, 'room', 2500); await pg.screenshot(path='shots/dj_room.png')
        await phase(pg, 'eat', 0); await feed(pg, 'food', 'dj')
        await phase(pg, 'drink', 0); await feed(pg, 'water', 'dj')
        await phase(pg, 'bath', 0); await bath(pg); await pg.screenshot(path='shots/dj_bath.png')
        await phase(pg, 'pet', 0); await rub(pg, 11000); await pg.wait_for_timeout(1500)
        await phase(pg, 'toys', 0)
        for k, tid in enumerate(['ball', 'bone', 'ham.maze', 'ham.seed']): await play(pg, tid, [0.72, 0.3, 0.68, 0.4][k], shot=('dj_toy' if k == 2 else None), shot_at=(2.4,))
        await phase(pg, 'reload', 0); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); await pg.wait_for_timeout(1500)
        S = await state(pg); ok(S['dog']['breed'] == 'djungarian', 'after reload the pet is still the Djungarian', S['dog']['breed'])
        # cheer + game result (Build the Word, 5 right → one cheer)
        await pg.click('#btnMenu'); await pg.wait_for_timeout(300); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(800)
        await phase(pg, 'cheer', 0)
        r = await pg.evaluate("""async () => { const t = window.__cheerTest || (window.Cheer && Cheer.test); return !!t; }""")
        if await pg.evaluate("() => typeof window.__cheerShow === 'function'"):
            for k in range(3): await pg.evaluate("() => __cheerShow()"); await pg.wait_for_timeout(1800)
        await phase(pg, 'end', 400)
        bad = await pg.evaluate("() => window.__hamBad"); seen = await pg.evaluate("() => window.__djSeen")
        print('Djungarian pictures seen per phase:', json.dumps(seen))
        ok(not bad, 'no golden-hamster picture anywhere (select → home → room → eat → drink → bath → pet → toys → reload)', bad)
        need = {'home': 'pets/djungarian.webp', 'room': 'pets/djungarian.webp', 'eat': 'acts/djungarian.webp', 'drink': 'acts/djungarian.webp'}
        miss = [k for k, v in need.items() if not any(v in x for x in seen.get(k, []))]
        ok(not miss, 'own pictures really shown: home & room = pets/djungarian.webp, eating & drinking = acts/djungarian.webp', miss)
        ok(not errs, 'no page errors', errs[:3])
        await b.close()
asyncio.run(main())
