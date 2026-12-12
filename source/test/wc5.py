"""Word Connect (4th request): one shuffle button (the round arrow), instant wrong feedback, one-line instruction, 2 hints per game, short result."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
from furn1 import state
U = 'http://127.0.0.1:8766/index.html'
CS = "() => [...document.querySelectorAll('.wc-card')].map(e => ({ cell: +e.dataset.cell, w: e.dataset.w, gone: e.classList.contains('gone'), up: e.classList.contains('up'), shake: e.classList.contains('shake'), hint: e.classList.contains('hint') }))"
HOOK = """() => { window.__ev = []; window.__clickAt = 0; const bd = document.querySelector('.wc-board');
  bd.addEventListener('click', () => { window.__clickAt = performance.now(); }, true);
  bd.addEventListener('animationstart', (e) => { const c = e.target.closest('.wc-card'); if (c && e.animationName === 'wc-shake') window.__ev.push(['shake', +c.dataset.cell, performance.now()]); }, true);
  const up = new Map(); const tick = () => { document.querySelectorAll('.wc-card').forEach((e) => { const u = e.classList.contains('up'), was = up.get(e); if (was === true && !u) window.__ev.push(['down', +e.dataset.cell, performance.now()]); up.set(e, u); }); requestAnimationFrame(tick); }; tick();
  let n = 0; new MutationObserver(() => { const on = document.querySelector('.wc').classList.contains('shuffling'); if (on && !window.__shOn) n++; window.__shOn = on; window.__shuffles = n; }).observe(document.querySelector('.wc'), { attributes: true, attributeFilter: ['class'] }); window.__shuffles = 0; }"""
async def open_game(pg, nth=0):
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click(f'.toc-card >> nth={nth}'); await pg.wait_for_timeout(500); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(3700)
    await pg.evaluate(HOOK)
async def tap(pg, cell): await pg.click(f'.wc-card[data-cell="{cell}"]', force=True)
async def pair(pg, wait=420):
    """match one pair correctly (both tiles of the first live word)"""
    live = [c for c in await pg.evaluate(CS) if not c['gone']]
    if not live: return None
    w = live[0]['w']; two = [c for c in live if c['w'] == w][:2]
    for c in two: await tap(pg, c['cell']); await pg.wait_for_timeout(80)
    await pg.wait_for_timeout(wait); return w
async def miss(pg, word=None, wait=700):
    """a real mistake: open one tile of `word`, close it (so its pair counts as seen), then open its twin together with a different word"""
    live = [c for c in await pg.evaluate(CS) if not c['gone']]
    w = word or live[0]['w']; two = [c for c in live if c['w'] == w][:2]; other = next(c for c in live if c['w'] != w)
    await tap(pg, two[0]['cell']); await pg.wait_for_timeout(120); await tap(pg, two[0]['cell']); await pg.wait_for_timeout(160)      # seen, closed again
    await tap(pg, two[1]['cell']); await pg.wait_for_timeout(120); await tap(pg, other['cell']); await pg.wait_for_timeout(wait)
    return w, two[1]['cell'], other['cell']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 0, 'Bo')
        await open_game(pg, 4)                                     # 3-1: 23 words → 3 rounds
        # ── layout ──
        lay = await pg.evaluate("""() => { const q = (s) => document.querySelector(s), ins = q('.wc-ins'), hb = q('.wc-hint').getBoundingClientRect(), bd = q('.wc-board').getBoundingClientRect(), b = q('.wc-ins b');
          return { ins: ins.innerText.trim(), lines: Math.round(b.getBoundingClientRect().height / parseFloat(getComputedStyle(b).lineHeight)), kids: ins.children.length, insH: Math.round(ins.getBoundingClientRect().height),
            btns: [...document.querySelectorAll('.wc-btns button')].map(e => e.innerText.trim()), shuf: document.querySelectorAll('.wc-shuf').length, all: document.querySelector('.wc').innerText,
            hintMid: Math.abs((hb.left + hb.right) / 2 - (bd.left + bd.right) / 2), tools: [...document.querySelectorAll('#tools button')].map(e => e.getAttribute('aria-label')), back: !!q('#btnBack') && q('#btnBack').getBoundingClientRect().left < 80 }; }""")
        await pg.screenshot(path='shots/wc5_game.png')
        ok(lay['ins'] == 'Match identical Korean words.' and lay['lines'] == 1 and lay['kids'] == 1 and 'Connect two identical' not in lay['all'] and 'Tap two cards' not in lay['all'],
           '1. instruction: only "Match identical Korean words." on one line at 390 px (no second sentence)', (lay['ins'], lay['lines'], lay['insH']))
        ok(lay['btns'] == ['Hint (2)'] and lay['shuf'] == 0 and 'Shuffle' not in lay['all'] and lay['hintMid'] < 2 and lay['tools'] == ['Shuffle the cards'] and lay['back'],
           '2. bottom: only "Hint (2)", centred under the board; no Shuffle button there; top: Back "<" on the left and the round arrow', (lay['btns'], lay['hintMid'], lay['tools']))
        # ── the round arrow reshuffles once; time, round, hints and pairs stay ──
        await pair(pg); await pg.wait_for_timeout(900)
        before = await pg.evaluate("() => ({ t: document.querySelector('.wc-time').textContent, rd: document.querySelector('.wc-round').textContent, left: document.querySelector('.wc-left').innerText, hint: document.querySelector('.wc-hint').innerText.trim() })")
        m0 = {c['cell']: c['w'] for c in await pg.evaluate(CS) if not c['gone']}; b0 = await bal(pg)
        await pg.click('#tools button'); await pg.wait_for_timeout(1500)
        peek = await pg.evaluate("() => document.querySelector('.wc').classList.contains('peeking')")
        m1 = {c['cell']: c['w'] for c in await pg.evaluate(CS) if not c['gone']}; n1 = await pg.evaluate("() => window.__shuffles")
        after = await pg.evaluate("() => ({ t: document.querySelector('.wc-time').textContent, rd: document.querySelector('.wc-round').textContent, left: document.querySelector('.wc-left').innerText, hint: document.querySelector('.wc-hint').innerText.trim() })")
        sec = lambda t: int(t.split(':')[0]) * 60 + int(t.split(':')[1])
        ok(n1 == 1 and m1 != m0 and sorted(m1.values()) == sorted(m0.values()) and set(m1) == set(m0), '3. the round arrow: one press = one reshuffle of the remaining cards (same cards, same squares, new places)', (n1, len(m0)))
        ok(sec(after['t']) >= sec(before['t']) and sec(after['t']) - sec(before['t']) <= 4 and after['rd'] == before['rd'] == 'Round 1 of 3' and after['left'] == before['left'] and after['hint'] == 'Hint (2)' and await bal(pg) == b0,
           '   the timer keeps running (not reset), round, pairs left, hints and coins unchanged', (before, after))
        await pg.wait_for_timeout(2400)
        await pg.evaluate("() => { const b = document.querySelector('#tools button'); b.click(); b.click(); b.click(); }"); await pg.wait_for_timeout(3900)
        n2 = await pg.evaluate("() => window.__shuffles")
        ok(n2 == 2, '   three quick presses → one more reshuffle only (no stacked shuffles)', n2)
        # ── wrong match: sound + shake at once, only the two cards, quick return ──
        await pg.evaluate("() => { window.__ev = []; window.__wcWrong = null; }")
        w, c1, c2 = await miss(pg, wait=0)
        t0 = await pg.evaluate("() => window.__clickAt")
        await pg.wait_for_timeout(60); mid = [c['cell'] for c in await pg.evaluate(CS) if c['shake']]
        # rapid taps on other cards while the two are shaking
        others = [c['cell'] for c in await pg.evaluate(CS) if not c['gone'] and c['cell'] not in (c1, c2)][:3]
        for o in others: await tap(pg, o); await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(700)
        ev = await pg.evaluate("() => window.__ev"); wr = await pg.evaluate("() => window.__wcWrong")
        sh = [e for e in ev if e[0] == 'shake']; dn = [e for e in ev if e[0] == 'down' and e[1] in (c1, c2)]
        dur = await pg.evaluate("() => { const c = document.querySelector('.wc-card'); c.classList.add('shake'); const d = getComputedStyle(c.querySelector('.wc-sh')).animationDuration; c.classList.remove('shake'); return d; }")
        lat = (wr['at'] - t0) if wr else None; lat2 = (max(e[2] for e in sh) - t0) if sh else None; back = (max(e[2] for e in dn) - t0) if dn else None
        ok(wr and wr['n'] == 1 and lat is not None and lat <= 100 and lat2 is not None and lat2 <= 100, f'4. wrong pair: warning sound call and shake start {lat:.0f} ms / {lat2:.0f} ms after the tap (limit 100 ms), not after the word is read', (wr, lat, lat2))
        ok(sorted(e[1] for e in sh) == sorted([c1, c2]) and sorted(mid) == sorted([c1, c2]) and dur == '0.18s', f'   only the two chosen cards shake (not the board), for {dur}', (sh, mid))
        ok(back is not None and back <= 600 and len(dn) == 2, f'   the two cards turn back {back:.0f} ms after the tap (was about 800 ms + the voice)', back)
        ok(len(sh) == 2 and wr['n'] == 1, '   quick taps on other cards during the shake: no second sound, no second shake', (len(sh), wr['n']))
        await pg.evaluate("() => { window.__ev = []; }"); live = [c for c in await pg.evaluate(CS) if not c['gone']]
        await tap(pg, live[0]['cell']); await pg.wait_for_timeout(150); up = [c['cell'] for c in await pg.evaluate(CS) if c['up'] and not c['gone']]
        ok(up == [live[0]['cell']], '   right after that the next tap works (input is not held)', up)
        await tap(pg, live[0]['cell']); await pg.wait_for_timeout(250)
        # ── hints: 2 for the whole game ──
        await pg.click('.wc-hint'); await pg.wait_for_timeout(120); await pg.evaluate("() => { const b = document.querySelector('.wc-hint'); b.click(); b.click(); }"); await pg.wait_for_timeout(200)
        h1 = await pg.evaluate("() => [document.querySelector('.wc-hint').innerText.trim(), document.querySelectorAll('.wc-card.hint').length, document.querySelector('.wc-hint').disabled]")
        ok(h1 == ['Hint (1)', 2, False], '5. Hint → one pair is shown and the button says "Hint (1)"; pressing it again while the pair is shown does not use another', h1)
        await pg.wait_for_timeout(2000)
        await pg.click('#tools button'); await pg.wait_for_timeout(3900)
        h1b = await pg.inner_text('.wc-hint')
        while any(not c['gone'] for c in await pg.evaluate(CS)): await pair(pg, 300)
        await pg.wait_for_timeout(1600)
        mid_done = (await pg.inner_text('.wc-done')).replace('\n', ' | ')
        await pg.click('.wc-done [data-a="next"]'); await pg.wait_for_timeout(3700)
        h2 = await pg.evaluate("() => [document.querySelector('.wc-hint').innerText.trim(), document.querySelector('.wc-round').textContent]")
        ok(h1b.strip() == 'Hint (1)' and h2 == ['Hint (1)', 'Round 2 of 3'], '   a reshuffle and the next round do not give hints back: still "Hint (1)" in round 2', (h1b, h2))
        await pg.click('.wc-hint'); await pg.wait_for_timeout(250)
        h3 = await pg.evaluate("() => { const b = document.querySelector('.wc-hint'); return [b.innerText.trim(), b.disabled, +getComputedStyle(b).opacity, document.querySelectorAll('.wc-card.hint').length]; }")
        await pg.screenshot(path='shots/wc5_hint0.png')
        await pg.wait_for_timeout(2000); await pg.evaluate("() => { const b = document.querySelector('.wc-hint'); b.click(); b.click(); }"); await pg.wait_for_timeout(300)
        h4 = await pg.evaluate("() => [document.querySelector('.wc-hint').innerText.trim(), document.querySelectorAll('.wc-card.hint').length]")
        ok(h3[0] == 'Hint (0)' and h3[1] is True and h3[2] <= 0.5 and h3[3] == 2 and h4 == ['Hint (0)', 0], '6. second hint → "Hint (0)", the button is dimmed and off; more presses do nothing (never below 0)', (h3, h4))
        # a mistake in round 2 on a word, twice (same word) + finish all rounds
        w2, _, _ = await miss(pg); await pg.wait_for_timeout(300)
        live = [c for c in await pg.evaluate(CS) if not c['gone']]
        if any(c['w'] == w2 for c in live): await miss(pg, w2); await pg.wait_for_timeout(300)
        while any(not c['gone'] for c in await pg.evaluate(CS)): await pair(pg, 300)
        await pg.wait_for_timeout(1600); await pg.click('.wc-done [data-a="next"]'); await pg.wait_for_timeout(3700)
        h5 = await pg.inner_text('.wc-hint')
        while any(not c['gone'] for c in await pg.evaluate(CS)): await pair(pg, 300)
        await pg.wait_for_timeout(1800)
        fin = await pg.evaluate("""() => { const d = document.querySelector('.wc-done'), vis = (s) => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().height > 0 && getComputedStyle(e).display !== 'none'; };
          const rv = d.querySelector('.mx-sec'); if (rv) rv.style.display = 'none'; const lines = d.innerText.split('\\n').map(s => s.trim()).filter(Boolean); if (rv) rv.style.display = '';
          return { lines, miss: [...d.querySelectorAll('.mx-sec .mx-card .mx-ko')].map(e => e.textContent), head: vis('.wc-head'), btns: vis('.wc-btns'), all: document.querySelector('#view').innerText, sub: document.querySelector('#subbar').innerText.trim() }; }""")
        await pg.screenshot(path='shots/wc5_done.png')
        ok(mid_done == 'Round 1 done! | Next Round | Other Games', '7. between rounds: only "Round 1 done!" and the buttons', mid_done)
        import re
        coin_rows = [x for x in fin['lines'] if x.startswith('Coins ') or re.fullmatch(r'[+−]?\d+', x)]      # the coins rows (stage 20)
        fin['lines'] = [x for x in fin['lines'] if x not in coin_rows]
        ok(fin['lines'] == ['Done!', '2 wrong out of 24', 'Play Again', 'Other Games'] and fin['miss'] == [w, w2] and h5.strip() == 'Hint (0)' and coin_rows[:1] == ['Coins collected'],
           '8. result after 3 rounds: "Done!", "2 wrong out of 24" (24 pairs; the word missed twice counts once), the buttons; the two missed words once each in "Review your mistakes" (stage 20)', (fin['lines'], h5))
        junk = [k for k in ('Connections', 'Wrong picks', 'Coins', 'Time', 'Board cleared', 'more words', 'Shuffle', '/') if k in ' '.join(fin['lines'])]
        ok(not junk and not fin['head'] and not fin['btns'] and fin['sub'] == '', '   no statistics grid, no word list of everything, no timer / round / pairs line and no Hint button on the result', (junk, fin['head'], fin['btns']))
        S = await state(pg)
        ok(S['games']['connect']['done'] == 3, '   the three finished rounds are still saved in the records', S['games']['connect'])
        # a new game gives the hints back
        await pg.click('.wc-done [data-a="again"]'); await pg.wait_for_timeout(3700)
        h6 = await pg.evaluate("() => [document.querySelector('.wc-hint').innerText.trim(), document.querySelector('.wc-hint').disabled, document.querySelector('.wc-round').textContent]")
        ok(h6 == ['Hint (2)', False, 'Round 1 of 3'], '9. Play Again (a new game) → "Hint (2)" again', h6)
        # 0 wrong
        for _ in range(3):
            while any(not c['gone'] for c in await pg.evaluate(CS)): await pair(pg, 300)
            await pg.wait_for_timeout(1700)
            if await pg.locator('.wc-done [data-a="next"]').count(): await pg.click('.wc-done [data-a="next"]'); await pg.wait_for_timeout(3700)
        z = await pg.evaluate("() => { const d = document.querySelector('.wc-done'); return [d.innerText.split('\\n').map(s => s.trim()).filter(Boolean), d.querySelectorAll('.fin-miss').length]; }")
        await pg.screenshot(path='shots/wc5_done0.png')
        ok(z[0][:2] == ['Done!', '0 wrong out of 24'] and z[0][-2:] == ['Play Again', 'Other Games'] and z[0][2:-2] in (['Coins collected', '+24'], ['Coins collected', '0']) and z[1] == 0, '10. no mistakes → "0 wrong out of 24" (no empty list), then the coins row', z)
        # Back
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        scr = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, !!document.querySelector('.gcard')]")
        ok(scr[1], '11. Back "<" leaves the game for the unit\'s game list', scr)
        ok(not errs, '    no page errors', errs[:3])
        await b.close()
if __name__ == '__main__': asyncio.run(main())
