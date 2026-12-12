"""Build the Word: English meaning → drag the Korean syllables into the boxes; voices go through the one queue (English → each syllable → whole word)."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
TL = "() => [...document.querySelectorAll('.sd-tile')].map(t => { const r = t.getBoundingClientRect(); return { id: +t.dataset.id, ch: t.dataset.ch, slot: t.classList.contains('in-slot'), ok: t.classList.contains('ok'), x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })"
SL = "() => [...document.querySelectorAll('.sy-slot')].map(s => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; })"
TTS = "() => __tts.map(r => [r.text, r.lang, r.t0, r.t1, r.overlap])"
async def drag(pg, t, s, steps=4, wait=120):
    await pg.mouse.move(t['x'], t['y']); await pg.mouse.down(); await pg.mouse.move(s['x'], s['y'], steps=steps); await pg.mouse.up(); await pg.wait_for_timeout(wait)
async def free(pg, ch, used): return [x for x in await pg.evaluate(TL) if x['ch'] == ch and not x['slot'] and x['id'] not in used][0]
async def idle(pg, ms=9000):
    for _ in range(ms // 100):
        if not (await pg.evaluate("() => __audio.voiceState()"))['running']: return
        await pg.wait_for_timeout(100)
async def solve(pg, ko, fast=True):
    used = []; sl = await pg.evaluate(SL)
    for i, ch in enumerate([c for c in ko if '가' <= c <= '힣']):
        t = await free(pg, ch, used); used.append(t['id']); await drag(pg, t, sl[i], 3, 60 if fast else 500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 0, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(500)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300); await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(600)
        md = await pg.evaluate("""() => { const v = document.querySelector('#view'), g = [...document.querySelectorAll('.gcard')]; return { games: g.map(c => c.dataset.game), names: g.map(c => (c.querySelector('b') || c).textContent.trim()), words: !!document.querySelector('.unit-words, .fin-cards, .word-card'), txt: v.innerText,
          gap: Math.round(v.scrollHeight - g[g.length - 1].getBoundingClientRect().bottom - v.scrollTop + v.getBoundingClientRect().top), scroll: v.scrollHeight > v.clientHeight + 2 }; }""")
        await pg.screenshot(path='shots/bw1_modes.png')
        ok(md['games'] == ['merge', 'syllable', 'build', 'connect', 'rain', 'beat'] and 'Check the Meaning' in md['txt'], '1. Vocabulary unit: "Build the Word" is in the game list (the other games are still there)', md['games'])
        ok(not md['words'] and 'Words in This Unit' not in md['txt'] and 'Tap to listen' not in md['txt'] and md['gap'] < 60, '2. the "Words in This Unit" area is gone — no title, no word cards, no empty block left under the games', (md['words'], md['gap']))
        await pg.evaluate("() => { __tts.length = 0; __voiceLog.length = 0; }")
        await pg.click('.gcard[data-game="build"]'); await pg.wait_for_timeout(1500)
        R = await pg.evaluate("() => window.__round"); ko = R['deck'][0].split(':', 1)[1]; syl = [c for c in ko if '가' <= c <= '힣']
        g = await pg.evaluate("""() => { const how = document.querySelector('.sd-how'), en = document.querySelector('.bw-en'), sp = document.querySelector('.sd-say').getBoundingClientRect(), er = en.getBoundingClientRect();
          return { en: en.textContent, how: how ? how.textContent : null, lines: 0, speakerRight: sp.left >= er.right - 2 && sp.width <= 48, shown: document.querySelector('#view').innerText, slots: document.querySelectorAll('.sy-slot').length, pic: !!document.querySelector('.sd .art:not([hidden])'), bar: document.querySelector('#subbar .pnum').textContent.replace(/\\s/g, '') }; }""")
        tiles = await pg.evaluate(TL)
        ok(R['game'] == 'build' and g['en'] and g['how'] is None and g['speakerRight'] and not g['pic'] and g['bar'] == f"1/{R['total']}", f'3. question screen: English meaning "{g["en"]}" on top with a small speaker beside it; (stage 23) no English instruction under the boxes', g)
        extra = [t['ch'] for t in tiles]; [extra.remove(c) for c in syl if c in extra]
        ok(g['slots'] == len(syl) and len(tiles) == len(syl) + 2 and all(c not in syl for c in extra) and len({t['id'] for t in tiles}) == len(tiles) and ko not in g['shown'].replace('\n', '').replace(' ', '')[:0] + ''.join(l for l in g['shown'].split('\n') if len(l) > 1),
           f'   boxes = number of syllables ({len(syl)}), tiles = the syllables of the answer + 2 other syllables (stage 23; whole syllables, own id each); the Korean word itself is not shown', ([t['ch'] for t in tiles], g['slots']))
        ok(all(t['w'] >= 52 and t['h'] >= 52 for t in tiles), '   tiles are finger-sized (52 px or more)', [(round(t['w']), round(t['h'])) for t in tiles])
        await idle(pg); r = await pg.evaluate(TTS)
        ok(len(r) == 1 and r[0][0] == g['en'] and r[0][1] == 'en-US', '4. a new question: the English meaning is read once, with the English voice', r)
        # replay button
        await pg.click('.sd-say'); await pg.evaluate("() => { const b = document.querySelector('.sd-say'); b.click(); b.click(); }"); await pg.wait_for_timeout(200); await idle(pg); r = await pg.evaluate(TTS)
        ok(len(r) == 2 and r[1][0] == g['en'] and r[1][1] == 'en-US', '   the speaker button reads the English again (three quick presses = once)', [(x[0], x[1]) for x in r])
        # just touching / passing over a box does nothing
        await pg.evaluate("() => { __tts.length = 0; __voiceLog.length = 0; }"); sl = await pg.evaluate(SL); t0 = tiles[0]
        await pg.mouse.move(t0['x'], t0['y']); await pg.mouse.down(); await pg.mouse.move(sl[0]['x'], sl[0]['y'], steps=5); await pg.mouse.move(sl[-1]['x'], sl[-1]['y'], steps=5); await pg.mouse.move(t0['x'], t0['y'] - 4, steps=5); await pg.mouse.up(); await pg.wait_for_timeout(500)
        q = await pg.evaluate("() => [__voiceLog.filter(e => e.ev === 'q').length, [...document.querySelectorAll('.sd-tile.in-slot')].length]")
        ok(q == [0, 0], '5. picking a tile up and moving it across the boxes (then putting it back) places nothing and asks for no sound', q)
        # wrong box → quick shake, back home, no syllable sound
        first = await free(pg, syl[0], []); wrong_slot = next(i for i, c in enumerate(syl) if c != syl[0]) if len(set(syl)) > 1 else None
        if wrong_slot is not None:
            await pg.evaluate("""() => { window.__w = 0; const t0 = performance.now(); document.addEventListener('pointerup', () => { window.__up = performance.now(); }, true);
              new MutationObserver(() => { if (!window.__w && document.querySelector('.sd-tile.wrong')) window.__w = performance.now(); }).observe(document.querySelector('.sy-field'), { subtree: true, attributes: true, attributeFilter: ['class'] }); }""")
            await drag(pg, first, sl[wrong_slot], 4, 30); w = await pg.evaluate("() => [window.__w - window.__up, getComputedStyle(document.querySelector('.sd-tile.wrong')).animationDuration]"); await pg.wait_for_timeout(700)
            after = [x for x in await pg.evaluate(TL) if x['id'] == first['id']][0]; q = await pg.evaluate("() => __voiceLog.filter(e => e.ev === 'q').length")
            ok(0 <= w[0] < 100 and w[1] == '0.2s' and not after['slot'] and abs(after['x'] - first['x']) < 3 and abs(after['y'] - first['y']) < 3 and q == 0, f'6. dropped on the wrong box → shake starts {w[0]:.0f} ms after letting go (0.2 s), the tile goes back to its place, no syllable is spoken', (w, q))
        # right boxes, quickly one after another
        await pg.evaluate("() => { __tts.length = 0; __voiceLog.length = 0; }"); b0 = await bal(pg)
        await solve(pg, ko); await pg.wait_for_timeout(250)
        locked = await pg.evaluate(TL); mid = await pg.evaluate("() => [document.querySelector('#subbar .pnum').textContent.replace(/\\s/g, ''), __round.deck[0]]")
        for _ in range(80):
            await pg.wait_for_timeout(100)
            r = await pg.evaluate(TTS)
            if len(r) >= len(syl) + 1 and r[-1][3]: break
        want = [(c, 'ko-KR') for c in syl] + [(ko, 'ko-KR')]
        seq = all(r[i][2] >= r[i - 1][3] - 2 for i in range(1, len(r))) and not any(x[4] for x in r)
        ok([(x[0], x[1]) for x in r] == want and seq and sum(1 for t in locked if t['slot'] and t['ok']) == len(syl) and len(locked) == len(syl) + 2, f'7. all syllables dropped in quick succession → {" → ".join(syl)} → {ko}: each syllable once, then the whole word once, one after the other (Korean voice)', [(x[0], x[2], x[3]) for x in r])
        t_word_end = r[-1][3]
        await pg.wait_for_timeout(1400); R2 = await pg.evaluate("() => [document.querySelector('.bw-en').textContent, document.querySelector('#subbar .pnum').textContent.replace(/\\s/g, '')]"); await idle(pg); r2 = await pg.evaluate(TTS)
        ok(R2[1] == f"2/{R['total']}" and len(r2) == len(want) + 1 and r2[-1][1] == 'en-US' and r2[-1][2] >= t_word_end, '   the next question came only after the whole word had finished; its English is then read once', (R2, r2[-1]))
        ok(await bal(pg) == b0 + 1, '   one finished word = one question = +1 coin (not per syllable)', (b0, await bal(pg)))
        # leave in the middle: old voices are dropped
        await pg.evaluate("() => { window.__ttsMs = 900; __tts.length = 0; }"); ko2 = R['deck'][1].split(':', 1)[1]
        await solve(pg, ko2); await pg.wait_for_timeout(80); await pg.click('#btnBack'); await pg.wait_for_timeout(2600)
        r = await pg.evaluate(TTS); st = await pg.evaluate("() => [__audio.voiceState().waiting, __audio.voiceState().running, document.querySelector('#app').dataset.screen]")
        ok(len(r) <= 1 and st == [0, False, 'modes'], '8. leaving in the middle: the sound being played stops and the waiting syllables / word are never played', ([x[0] for x in r], st)); await pg.evaluate("() => { window.__ttsMs = 320; }")
        # repeated syllables + a long word (own word list)
        await pg.evaluate("() => { __tts.length = 0; __sylTest([{ ko: '바나나', en: 'banana' }, { ko: '텔레비전', en: 'television' }, { ko: '도서관', en: 'library' }], { app: 'snu', build: true, game: 'build', id: 't-bw', name: 'T' }); }"); await pg.wait_for_timeout(1500)
        done = []
        for k in range(4):
            Rk = await pg.evaluate("() => window.__round"); 
            if k >= Rk['total']: break
            kw = Rk['deck'][k].split(':', 1)[1]; await idle(pg); await pg.evaluate("() => { __tts.length = 0; }")
            tl = await pg.evaluate(TL); fits = all(t['x'] - t['w'] / 2 >= -1 and t['x'] + t['w'] / 2 <= 391 for t in tl); slw = await pg.evaluate(SL); row = slw[-1]['x'] + slw[-1]['w'] / 2 <= 391 and slw[0]['x'] - slw[0]['w'] / 2 >= -1
            if kw == '텔레비전': await pg.screenshot(path='shots/bw1_long.png')
            await solve(pg, kw)
            for _ in range(90):
                await pg.wait_for_timeout(100); r = await pg.evaluate(TTS)
                if len(r) >= len(kw) + 1 and r[-1][3]: break
            done.append((kw, [x[0] for x in r], fits and row, all(r[i][2] >= r[i - 1][3] - 2 for i in range(1, len(r)))))
            await pg.wait_for_timeout(1500)
        bn = next((d for d in done if d[0] == '바나나'), None); tv = next((d for d in done if d[0] == '텔레비전'), None)
        ok(bn and bn[1] == ['바', '나', '나', '바나나'] and bn[3], '9. 바나나: two separate 나 tiles; 바 → 나 → 나 → 바나나 (both 나 are spoken, the word once)', bn)
        ok(tv and tv[1] == ['텔', '레', '비', '전', '텔레비전'] and tv[2], '   a 4-syllable word: all boxes and tiles fit a 390 px screen, same voice order', tv)
        # finish the round → Done screen
        for k in range(len(done), 8):
            if await pg.locator('.fin').count(): break
            Rk = await pg.evaluate("() => window.__round")
            if k >= Rk['total']: break
            await idle(pg); await solve(pg, Rk['deck'][k].split(':', 1)[1]); await pg.wait_for_timeout(3600)
        await pg.wait_for_timeout(1500)
        fin = await pg.evaluate("() => { const f = document.querySelector('.fin'); return f ? [f.innerText.split('\\n').map(s => s.trim()).filter(Boolean), document.querySelector('#subbar').innerText.trim()] : null; }")
        tot = (await pg.evaluate("() => window.__round"))['total']
        await pg.screenshot(path='shots/bw1_done.png')
        ok(fin and fin[0][:2] == ['Done!', f'0 wrong out of {tot}'] and fin[0][-2:] == ['Play Again', 'Other Games'] and fin[0][2:-2] in (['Coins collected', f'+{tot}'], ['Coins collected', '0']) and fin[1] == '', f'10. end of the round: "Done!" + "0 wrong out of {tot}" (questions = words in the round, not syllables or drags) + buttons', fin)
        S = await pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('korean-study-guest-v1')); return [s.games.build, Object.keys(s.srs.words).filter(k => k.startsWith('t-bw')).length]; }")
        ok(S[0] and S[0]['done'] >= 1 and S[1] == 3, '   saved in the records as its own game (round done once, word records for review)', S)
        ok(not errs, '    no page errors', errs[:3])
        await b.close()
asyncio.run(main())
