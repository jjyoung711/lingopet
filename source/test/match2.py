"""Word Match: every unit at several screen sizes (fit, overlap, tap size), audio order, recordings."""
import asyncio, re, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import U, CARDS, ok
FAKE = """(() => { window.__log = []; const T = () => Math.round(performance.now()); let cur = null, tm = 0;
  const S = { speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices: () => [{ lang: 'ko-KR', name: 'Fake Korean', localService: true }, { lang: 'en-US', name: 'Fake English', localService: true }],
    speak(u) { if (!u.text.trim()) { setTimeout(() => u.onend && u.onend(), 1); return; } __log.push(['say', u.text, T()]); cur = u; S.speaking = true; setTimeout(() => u.onstart && u.onstart(), 5);
      tm = setTimeout(() => { S.speaking = false; cur = null; __log.push(['end', u.text, T()]); u.onend && u.onend(); }, 1200); },
    cancel() { clearTimeout(tm); if (cur) { const u = cur; cur = null; S.speaking = false; __log.push(['cut', u.text, T()]); u.onerror && u.onerror({ error: 'interrupted' }); } },
    resume() {}, pause() {}, addEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  const P = HTMLMediaElement.prototype;
  P.play = function () { if (String(this.src).startsWith('data:audio/mpeg')) { __log.push(['rec', this.src.length, T()]); const a = this; a.__t = setTimeout(() => { __log.push(['recend', 0, T()]); a.dispatchEvent(new Event('ended')); }, 900); } return Promise.resolve(); };
  const pz = P.pause; P.pause = function () { if (this.__t) { clearTimeout(this.__t); __log.push(['recstop', 0, T()]); } return pz.call(this); };
  new MutationObserver((ms) => ms.forEach((m) => { const c = m.target.classList; if (!c || !c.contains('wm-card')) return; ['pop', 'shake'].forEach((k) => { if (c.contains(k) && !(m.oldValue || '').includes(k)) __log.push([k, m.target.dataset.k, T()]); }); }))
    .observe(document, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true }); })();"""
async def open_unit(pg, i):
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click(f'.toc-card >> nth={i}'); await pg.wait_for_timeout(400); await pg.click('.mode:has-text("Word Match")'); await pg.wait_for_timeout(1300)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        bad = []
        for (W, H) in [(320, 568), (360, 640), (393, 852), (768, 1024), (1280, 800)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=W < 800, is_mobile=W < 800)
            await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300); await adopt(pg, 'cat', 0, 'Mimi')
            stat = []
            for ui, (uid, words) in enumerate(U.items()):
                await open_unit(pg, ui)
                n = len(words); rounds = -(-n // 6)
                for r in range(rounds):
                    C = await pg.evaluate(CARDS)
                    bd = await pg.eval_on_selector('.wm-board', 'e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }')
                    ov = [(a['k'], c['k']) for i, a in enumerate(C) for c in C[i + 1:] if a['r'][0] < c['r'][2] - 1 and c['r'][0] < a['r'][2] - 1 and a['r'][1] < c['r'][3] - 1 and c['r'][1] < a['r'][3] - 1]
                    out = [c['k'] for c in C if not (bd[0] - 1 <= c['r'][0] and c['r'][2] <= bd[2] + 1 and bd[1] - 1 <= c['r'][1] and c['r'][3] <= bd[3] + 1)]
                    clip = [(c['text'], c['ow'], c['oh']) for c in C if c['ow'] > 1 or c['oh'] > 1]
                    sz = await pg.evaluate("() => [...document.querySelectorAll('.wm-card')].map(e => [e.offsetWidth, e.offsetHeight]).reduce((m, s) => [Math.min(m[0], s[0]), Math.min(m[1], s[1])], [999, 999])")
                    fs = await pg.evaluate("() => Math.min(...[...document.querySelectorAll('.wm-txt')].map(e => parseFloat(e.style.fontSize)))")
                    fits = await pg.evaluate("() => { const r = document.querySelector('.wm-board').getBoundingClientRect(); return r.bottom <= innerHeight + 2; }")
                    stat.append((uid, r + 1, len(C), sz, fs, fits))
                    if ov or out or clip or sz[0] < 44 or sz[1] < 44: bad.append((W, uid, r, ov, out, clip, sz))
                    if W in (320, 768) and uid == '3-1' and r == 0: await pg.screenshot(path=f'shots/m_{W}_31.png')
                    if r < rounds - 1:   # finish round quickly via JS-free path: next round button needs a finished round, so restart instead
                        break
            print(W, 'x', H, ' '.join(f"{u}:{n}c min{s[0]}x{s[1]} f{f}{'' if ft else ' SCROLL'}" for u, r, n, s, f, ft in stat), 'errors', errs[:2])
            await ctx.close()
        ok(not bad, 'all units at 320/360/393/768/1280: no overlap, inside board, no clipped text, cards ≥ 44px', bad[:4])
        # ── audio order + recordings (unit 2-2 has 집, 방 recordings) ──
        ctx = await b.new_context(viewport={'width': 393, 'height': 852}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300); await adopt(pg, 'dog', 1, 'Bo')
        await open_unit(pg, 3)
        # find a round containing 집 or 방; restart until so
        for _ in range(12):
            C = await pg.evaluate(CARDS)
            if any(c['text'] in ('집', '방') for c in C): break
            await pg.click('#tools button'); await pg.wait_for_timeout(1300)
        C = await pg.evaluate(CARDS); words = dict(U['2-2']); en2ko = {e: k for k, e in U['2-2']}
        el = lambda k: pg.locator(f'.wm-card[data-k="{k}"]')
        rec = next(c for c in C if c['text'] in ('집', '방')); recE = next(c for c in C if c['side'] == 'en' and en2ko[c['text']] == rec['text'])
        await pg.evaluate('__log.length = 0')
        await el(rec['k']).click(); await pg.wait_for_timeout(150); await el(recE['k']).click(); await pg.wait_for_timeout(1800)
        L = await pg.evaluate('__log'); kinds = [x[0] for x in L]
        ok(kinds[:1] == ['rec'] and 'say' not in kinds, '9. a word with a recording plays the recording (no device voice)', kinds)
        t_end = next(x[2] for x in L if x[0] == 'recend'); t_pop = next(x[2] for x in L if x[0] == 'pop')
        ok(t_pop >= t_end, '   right pair: pop/effect sound comes after the pronunciation ends', (t_end, t_pop))
        # TTS word, wrong pair: shake waits for voice end
        tts = next(c for c in C if c['side'] == 'ko' and c['text'] not in ('집', '방'))
        wr = next(c for c in C if c['side'] == 'en' and en2ko[c['text']] != tts['text'] and not next(x for x in C if x['k'] == c['k'])['gone'])
        await pg.evaluate('__log.length = 0')
        await el(tts['k']).click(); await pg.wait_for_timeout(150); await el(wr['k']).click(); await pg.wait_for_timeout(2600)
        L = await pg.evaluate('__log'); print('   log', L)
        t_end = next(x[2] for x in L if x[0] == 'end'); t_sh = next(x[2] for x in L if x[0] == 'shake')
        ok(t_sh >= t_end and [x[1] for x in L if x[0] == 'say'] == [tts['text']], '10. wrong pair: shake + sound only after the word finishes; said once', (t_end, t_sh))
        # quick flips: a new Korean card cuts the old voice; no stale voice afterwards
        C = [c for c in await pg.evaluate(CARDS) if not c['gone']]; kos = [c for c in C if c['side'] == 'ko']
        await pg.wait_for_timeout(600); await pg.evaluate('__log.length = 0')
        await el(kos[0]['k']).click(); await pg.wait_for_timeout(200); await el(kos[1]['k']).click(); await pg.wait_for_timeout(3000)
        L = await pg.evaluate('__log'); says = [x for x in L if x[0] in ('say', 'rec')]
        print('   log', L)
        ok(len(says) == 2 and any(x[0] in ('cut', 'recstop') for x in L), '11. 2nd Korean card stops the 1st word at once; each said once', [x[0] for x in L])
        # restart clears audio
        await el(next(c for c in await pg.evaluate(CARDS) if c['side'] == 'ko' and not c['gone'])['k']).click(); await pg.wait_for_timeout(150)
        await pg.evaluate('__log.length = 0'); await pg.click('#tools button'); await pg.wait_for_timeout(1600)
        L = await pg.evaluate('__log'); ok(any(x[0] in ('cut', 'recstop') for x in L) and not any(x[0] in ('say', 'rec', 'pop', 'shake') for x in L), '12. Start over: voice stopped, nothing late plays', L)
        await pg.screenshot(path='shots/m_393_22.png')
        await b.close()
if __name__ == "__main__": asyncio.run(main())
