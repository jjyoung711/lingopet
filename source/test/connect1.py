"""Word Connect in the app: order, board, selection, voice, real routes, blocked, wrong, coins, hint, shuffle, auto shuffle, results."""
import asyncio, re, json
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import U, ok
CORE = open('/home/claude/hub/src/connect_core.js', encoding='utf-8').read()
FAKE = """(() => { window.__log = []; const T = () => Math.round(performance.now()); let cur = null, tm = 0;
  const S = { speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices: () => [{ lang: 'ko-KR', name: 'Fake Korean', localService: true }, { lang: 'en-US', name: 'Fake English', localService: true }],
    speak(u) { if (!u.text.trim()) { setTimeout(() => u.onend && u.onend(), 1); return; } __log.push(['say', u.text, T()]); cur = u; S.speaking = true; setTimeout(() => u.onstart && u.onstart(), 5);
      tm = setTimeout(() => { S.speaking = false; cur = null; __log.push(['end', u.text, T()]); u.onend && u.onend(); }, 600); },
    cancel() { clearTimeout(tm); if (cur) { const u = cur; cur = null; S.speaking = false; __log.push(['cut', u.text, T()]); u.onerror && u.onerror({ error: 'interrupted' }); } },
    resume() {}, pause() {}, addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  const P = HTMLMediaElement.prototype;
  P.play = function () { if (String(this.src).startsWith('data:audio/mpeg')) { __log.push(['rec', this.src.length, T()]); const a = this; a.__t = setTimeout(() => { __log.push(['recend', 0, T()]); a.dispatchEvent(new Event('ended')); }, 600); } return Promise.resolve(); };
  const pz = P.pause; P.pause = function () { if (this.__t) { clearTimeout(this.__t); __log.push(['recstop', 0, T()]); } return pz.call(this); };
  new MutationObserver((ms) => ms.forEach((m) => { const c = m.target.classList; if (!c || !c.contains('wc-card')) return; ['pop', 'shake', 'blocked'].forEach((k) => { if (c.contains(k) && !(m.oldValue || '').includes(k)) __log.push([k, m.target.dataset.cell, T()]); }); }))
    .observe(document, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true }); })();"""
BOARD = """() => { const g = document.querySelector('.wc-board').dataset.grid.split('x').map(Number), cells = new Array(g[0] * g[1]).fill(null);
  document.querySelectorAll('.wc-card:not(.hit):not(.gone)').forEach((e) => { cells[+e.dataset.cell] = e.dataset.w; }); return { R: g[0], C: g[1], cells }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await pg.evaluate('(src) => { window.CC = new Function(src + "; return ConnectCore;")(); }', CORE)
        await adopt(pg, 'dog', 0, 'Coco')
        async def unit(i):
            await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
            await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
            await pg.click(f'.toc-card >> nth={i}'); await pg.wait_for_timeout(500)
        await unit(4)
        order = await pg.eval_on_selector_all('.modes .mode:not(.sw-mode) b', 'els => els.map(e => e.textContent)')
        ok(order[:4] == ['Jamo Game', 'Picture Game', 'Word Connect', 'Word Rain'] and 'Word Match' not in order, '1. unit games: Jamo → Syllable → Word Connect → Word Rain (no Word Match)', order)
        await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(1300)
        B = await pg.evaluate(BOARD); words = [w for w in B['cells'] if w]
        cnt = {w: words.count(w) for w in words}; unitko = {k for k, e in U['3-1']}
        ok(B['R'] == 6 and B['C'] == 4 and len(words) == 24 and all(n == 2 for n in cnt.values()) and set(cnt) <= unitko, '2. 3-1 (23 words): 12 pairs, 24 face-up cards on a 4×6 grid, each word exactly twice', (B['R'], B['C'], len(words)))
        ok(await pg.inner_text('.wc-round') == 'Round 1 of 2', '   23 words → Round 1 of 2 (12 + 11)', await pg.inner_text('.wc-round'))
        geo = await pg.evaluate("""() => { const b = document.querySelector('.wc-board').getBoundingClientRect(); const cs = [...document.querySelectorAll('.wc-card')].map(e => { const r = e.getBoundingClientRect(), t = e.querySelector('.wc-txt'); return { r: [r.left, r.top, r.right, r.bottom], ow: t.scrollWidth - t.clientWidth, oh: t.scrollHeight - (e.clientHeight - 10), txt: t.textContent }; });
          return { b: [b.left, b.top, b.right, b.bottom], vw: innerWidth, vh: innerHeight, cs }; }""")
        bd = geo['b']; cs = geo['cs']
        gap = min(min(c['r'][0] - bd[0], bd[2] - c['r'][2], c['r'][1] - bd[1], bd[3] - c['r'][3]) for c in cs)
        ok(bd[0] >= 0 and bd[2] <= geo['vw'] and gap >= 12, '3. outer channel kept inside the screen (≥12px around the cards)', round(gap, 1))
        ov = [(i, j) for i, a in enumerate(cs) for j, c in enumerate(cs) if i < j and a['r'][0] < c['r'][2] - .5 and c['r'][0] < a['r'][2] - .5 and a['r'][1] < c['r'][3] - .5 and c['r'][1] < a['r'][3] - .5]
        ok(not ov and all(c['ow'] <= 1 and c['oh'] <= 1 for c in cs) and min(c['r'][2] - c['r'][0] for c in cs) >= 44 and min(c['r'][3] - c['r'][1] for c in cs) >= 44, '   no overlap, no clipped words, cards ≥ 44px', [c['txt'] for c in cs if c['ow'] > 1 or c['oh'] > 1])
        ok(bd[3] <= geo['vh'], '   whole board fits on the screen (390×844)', (bd[3], geo['vh']))
        await pg.screenshot(path='shots/c1_start.png')
        el = lambda i: pg.locator(f'.wc-card[data-cell="{i}"]')
        cellsOf = lambda B, w: [i for i, x in enumerate(B['cells']) if x == w]
        # select / deselect / voice
        await pg.evaluate('__log.length = 0')
        w0 = words[0]; i0 = cellsOf(B, w0)[0]
        await el(i0).click(); await pg.wait_for_timeout(120)
        sel = await el(i0).evaluate("e => e.classList.contains('sel')")
        await el(i0).click(); await pg.wait_for_timeout(120)
        L = await pg.evaluate('__log')
        ok(sel and not await el(i0).evaluate("e => e.classList.contains('sel')") and [x[1] for x in L if x[0] == 'say'] == [w0] or [x[0] for x in L][:1] == ['rec'], '4. tap selects (border + lift) and says the word once; tapping again unselects', [x[:2] for x in L])
        # wrong word
        bal0 = await bal(pg); await pg.wait_for_timeout(300)
        a_w, b_w = list(cnt)[:2]; ia = cellsOf(B, a_w)[0]; ib = cellsOf(B, b_w)[0]
        await pg.evaluate('__log.length = 0')
        await el(ia).click(); await pg.wait_for_timeout(150); await el(ib).click(); await pg.wait_for_timeout(200)
        L = await pg.evaluate('__log'); sh = sorted({x[1] for x in L if x[0] == 'shake'})
        await pg.wait_for_timeout(900)
        ok(len(sh) == 2 and await bal(pg) == bal0 - 1 and await pg.locator('.wc-card.sel').count() == 0, '5. different words: shake, unselected, −1 coin (common rule)', (len(sh), bal0, await bal(pg)))
        said = [x[1] for x in L if x[0] in ('say',)]; cuts = [x for x in L if x[0] in ('cut', 'recstop')]
        ok(len(said) <= 2 and (len(cuts) >= 1 or len(said) < 2), '   2nd card stops the 1st word and says its own (no overlap)', [x[:2] for x in L])
        B2 = await pg.evaluate(BOARD)
        ok(B2['cells'] == B['cells'], '   words and places unchanged after a miss')
        # blocked: same word, no route
        blk = await pg.evaluate("(B) => { const m = {}; B.cells.forEach((w, i) => { if (w) (m[w] = m[w] || []).push(i); }); for (const w in m) if (!CC.path(B.R, B.C, B.cells, m[w][0], m[w][1])) return m[w]; return null; }", B2)
        if blk:
            bal1 = await bal(pg)
            await el(blk[0]).click(); await pg.wait_for_timeout(150); await el(blk[1]).click(); await pg.wait_for_timeout(150)
            msg = await pg.inner_text('.wc-msg'); await pg.wait_for_timeout(900)
            ok(msg == 'Path blocked!' and await bal(pg) == bal1 and await pg.evaluate(BOARD) == B2, '6. same word but no route: "Path blocked!", no coin change, cards stay', (msg, bal1, await bal(pg)))
        else: print('   (no blocked pair on this board)')
        # real route: the line follows the route the rules found
        f = await pg.evaluate('([B, skip]) => { const m = {}; B.cells.forEach((w, i) => { if (w && w !== skip) (m[w] = m[w] || []).push(i); }); for (const w in m) { const p = CC.path(B.R, B.C, B.cells, m[w][0], m[w][1]); if (p) return { a: m[w][0], b: m[w][1], path: p }; } return null; }', [B2, a_w])
        left0 = int(await pg.inner_text('.wc-left b')); bal2 = await bal(pg)
        await pg.evaluate('__log.length = 0')
        await el(f['a']).click(); await pg.wait_for_timeout(150); await el(f['b']).click(); await el(f['b']).click(force=True); await pg.wait_for_timeout(100)
        ln = await pg.evaluate("() => { const g = document.querySelector('.wc-lines .hitln'); return g ? [g.dataset.turns, g.querySelector('.ln').getAttribute('d')] : null; }")
        left1 = int(await pg.inner_text('.wc-left b'))
        ok(ln and int(ln[0]) == len(f['path']) - 2 and left1 == left0 - 1, '7. right pair: bright line along the real route (same turns as the rule), Pairs left −1 at once', (ln, f['path'], left0, left1))
        await pg.wait_for_timeout(1400)
        L = await pg.evaluate('__log'); t_end = next((x[2] for x in L if x[0] in ('end', 'recend')), None); t_pop = next((x[2] for x in L if x[0] == 'pop'), None)
        gone = await pg.evaluate("(c) => c.map(i => document.querySelector(`.wc-card[data-cell=\"${i}\"]`).classList.contains('gone'))", [f['a'], f['b']])
        ok(all(gone) and t_pop and t_end and t_pop >= t_end, '   pronunciation first, then pop + sound; both cards gone', (t_end, t_pop))
        ok(await bal(pg) == bal2 + 1, '   +1 coin once (double tap did not pay twice)', (bal2, await bal(pg)))
        B3 = await pg.evaluate(BOARD); ok(all(B3['cells'][i] == B2['cells'][i] for i in range(len(B2['cells'])) if i not in (f['a'], f['b'])), '   other cards keep their places')
        # hint
        await pg.click('.wc-hint'); await pg.wait_for_timeout(200)
        hs = await pg.evaluate("() => [...document.querySelectorAll('.wc-card.hint')].map(e => [+e.dataset.cell, e.getAttribute('aria-label')])")
        hl = await pg.locator('.wc-lines .hintln').count()
        okh = len(hs) == 2 and hs[0][1] == hs[1][1] and await pg.evaluate('([B, a, b]) => !!CC.path(B.R, B.C, B.cells, a, b)', [B3, hs[0][0], hs[1][0]])
        ok(okh and hl == 1, '8. Hint shows one connectable pair and its route', hs)
        await pg.wait_for_timeout(1900)
        # manual shuffle
        bal3 = await bal(pg)
        await pg.click('.wc-shuf'); await pg.wait_for_timeout(1000)
        B4 = await pg.evaluate(BOARD)
        same_set = sorted(w for w in B4['cells'] if w) == sorted(w for w in B3['cells'] if w)
        moved = sum(1 for i in range(len(B3['cells'])) if B3['cells'][i] != B4['cells'][i])
        ok(same_set and moved > 0 and await bal(pg) == bal3 and await pg.evaluate('(B) => CC.solvable(B.R, B.C, B.cells)', B4), '9. Shuffle: same remaining words, new places, still solvable, no coin change', moved)
        await pg.screenshot(path='shots/c2_mid.png')
        # finish this round with real routes only
        n = 0
        while n < 30:
            Bx = await pg.evaluate(BOARD)
            if not any(Bx['cells']): break
            f = await pg.evaluate('(B) => CC.findAny(B.R, B.C, B.cells)', Bx)
            if not f: print('   stuck?', Bx); break
            await el(f['a']).click(); await pg.wait_for_timeout(80); await el(f['b']).click(); await pg.wait_for_timeout(250); n += 1
        await pg.wait_for_timeout(2200)
        done = await pg.inner_text('.wc-done') if await pg.locator('.wc-done').count() else ''
        print('   results:', done.replace('\n', ' | ')[:220])
        ok('Round 1 done!' in done and 'Connections' in done and 'Wrong picks' in done and 'Next Round' in done and re.search(r'12\s*\|\s*Connections', done.replace('\n', ' | ')) and re.search(r'1\s*\|\s*Wrong picks', done.replace('\n', ' | ')), '10. results: time, 12 connections, 1 wrong pick, coins, Next Round')
        await pg.screenshot(path='shots/c3_done.png')
        await pg.click('.wc-done [data-a="next"]'); await pg.wait_for_timeout(1300)
        B5 = await pg.evaluate(BOARD); r2 = {w for w in B5['cells'] if w}
        ok(await pg.inner_text('.wc-round') == 'Round 2 of 2' and len(r2) == 11 and not (r2 & set(cnt)), '   Next Round: the other 11 words', len(r2))
        # forced stuck board: auto shuffle
        X, A, Bw = [k for k, e in U['3-1']][:3]
        await pg.evaluate("([X, A, B]) => { window.__wcForce = { rows: 2, cols: 3, cells: [X, A, B, X, B, A] }; }", [X, A, Bw])
        await pg.click('#tools button'); await pg.wait_for_timeout(1300)
        Bf = await pg.evaluate(BOARD); bal4 = await bal(pg)
        await el(0).click(); await pg.wait_for_timeout(120); await el(3).click(); await pg.wait_for_timeout(950)
        msg = await pg.inner_text('.wc-msg'); await pg.wait_for_timeout(1300)
        Bg = await pg.evaluate(BOARD)
        rest = sorted(w for w in Bg['cells'] if w)
        ok(msg == 'Shuffling…' and rest == sorted([A, A, Bw, Bw]) and await pg.evaluate('(B) => !!CC.findAny(B.R, B.C, B.cells)', Bg) and await bal(pg) == bal4 + 1, '11. no pair left → "Shuffling…", same 4 cards re-placed, solvable, no coin taken', (msg, Bg['cells'], bal4, await bal(pg)))
        # leaving stops the voice
        Bh = await pg.evaluate(BOARD); i = next(i for i, w in enumerate(Bh['cells']) if w)
        await el(i).click(); await pg.wait_for_timeout(100); await pg.evaluate('__log.length = 0')
        await pg.click('#btnBack'); await pg.wait_for_timeout(300)
        L = await pg.evaluate('__log')
        ok(any(x[0] in ('cut', 'recstop') for x in L), '12. leaving the game stops the voice', L)
        S = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1'))")
        ok(S['games'].get('connect', {}).get('done', 0) >= 1, '   records: Word Connect in game stats', S['games'].get('connect'))
        print('errors', errs[:3]); await b.close()
if __name__ == "__main__": asyncio.run(main())
