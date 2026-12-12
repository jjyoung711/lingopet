"""Global voice queue: one runner, input order, no overlap, duplicate rules, reset on navigation, failures skipped, ducking, background."""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
TTS = "() => __tts.map(r => [r.text, r.lang, r.t0, r.t1, r.overlap, r.vol, !!r.cut])"
def seq_ok(rows): return all(rows[i][2] >= rows[i - 1][3] - 2 for i in range(1, len(rows))) and not any(r[4] for r in rows)
async def clear(pg): await pg.evaluate("() => { __tts.length = 0; __voiceLog.length = 0; }")
async def idle(pg, ms=6000):
    for _ in range(ms // 100):
        if not (await pg.evaluate("() => __audio.voiceState()"))['running']: return
        await pg.wait_for_timeout(100)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 0, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(900); await clear(pg)
        # 1. same request ×10 quickly
        await pg.evaluate("() => { for (let i = 0; i < 10; i++) setTimeout(() => __audio.say({ text: '사과', lang: 'ko', key: 'card:7' }), i * 20); }"); await pg.wait_for_timeout(300); await idle(pg)
        r = await pg.evaluate(TTS); ok(len(r) == 1 and r[0][0] == '사과', '1. the same card 10 times within 200 ms → spoken once', r)
        await clear(pg)
        await pg.evaluate("() => { __audio.say({ text: '사과', lang: 'ko', key: 'card:7' }); setTimeout(() => __audio.say({ text: '사과', lang: 'ko', key: 'card:7' }), 300); }"); await pg.wait_for_timeout(400); await idle(pg)
        r = await pg.evaluate(TTS); ok(len(r) == 2 and seq_ok(r), '   pressed again after the 250 ms window (while it is still playing) → heard once more, one after the other', r)
        await clear(pg)
        await pg.evaluate("() => { window.__ttsMs = 900; __audio.say({ text: '가', lang: 'ko', key: 'a' }); __audio.say({ text: '나', lang: 'ko', key: 'b' }); for (let i = 0; i < 6; i++) setTimeout(() => __audio.say({ text: '다', lang: 'ko', key: 'c' }), 270 * i); }"); await pg.wait_for_timeout(1500)
        w = (await pg.evaluate("() => __audio.voiceState()"))['waiting']; await idle(pg, 9000); await pg.evaluate("() => { window.__ttsMs = 320; }")
        r = await pg.evaluate(TTS); ok([x[0] for x in r] == ['가', '나', '다'] and w <= 1 and seq_ok(r), '   a request pressed 6 more times while it is still waiting its turn (270 ms apart) → kept once, the queue does not grow', ([x[0] for x in r], w))
        # 2. five different requests → input order, one at a time
        await clear(pg)
        await pg.evaluate("() => ['하나', '둘', '셋', '넷', '다섯'].forEach((t, i) => setTimeout(() => __audio.say({ text: t, lang: 'ko', key: 'c' + i }), i * 30))"); await pg.wait_for_timeout(300); await idle(pg)
        r = await pg.evaluate(TTS); ok([x[0] for x in r] == ['하나', '둘', '셋', '넷', '다섯'] and seq_ok(r), '2. five different cards in 120 ms → 하나 → 둘 → 셋 → 넷 → 다섯, each starts after the one before ends', [(x[0], x[2], x[3]) for x in r])
        # 3. same word on different cards / tiles is kept
        await clear(pg)
        await pg.evaluate("() => { __audio.say({ text: '나', lang: 'ko', key: 'tile:1' }); __audio.say({ text: '나', lang: 'ko', key: 'tile:2' }); __audio.say({ text: '말', lang: 'ko', key: 'card:3' }); __audio.say({ text: '말', lang: 'ko', key: 'card:9' }); }"); await idle(pg)
        r = await pg.evaluate(TTS); ok([x[0] for x in r] == ['나', '나', '말', '말'] and seq_ok(r), '3. the same syllable / word from two different tiles or cards → both are spoken', [x[0] for x in r])
        # 4. recording + device voice + English in one queue; order kept though a recording has to be decoded first
        await clear(pg)
        await pg.evaluate("() => { __audio.say({ text: 'library', lang: 'en', key: 'q1:en' }); __wv('개', 'q1:rec'); __audio.say({ text: '도서관', lang: 'ko', key: 'q1:w' }); __audio.say({ text: 'dog', lang: 'en', key: 'q2:en' }); }"); await pg.wait_for_timeout(400); await idle(pg, 9000)
        L = [(e['text'], e['src']) for e in await pg.evaluate("() => __voiceLog.filter(e => e.ev === 'start')")]; r = await pg.evaluate(TTS)
        E = await pg.evaluate("() => __voiceLog.filter(e => e.ev === 'start' || e.ev === 'end').map(e => [e.ev, e.text, e.t])")
        nolap = all(E[i][0] != E[i - 1][0] for i in range(1, len(E)))
        ok(L == [('library', 'tts'), ('개', 'clip'), ('도서관', 'tts'), ('dog', 'tts')] and nolap, '4. English → recorded word → Korean → English share one queue: order kept, start/end strictly alternate (never two at once)', (L, E[:4]))
        ok([x[1] for x in r] == ['en-US', 'ko-KR', 'en-US'], '   English is read with the English voice (en-US), Korean with the Korean voice (ko-KR)', [(x[0], x[1]) for x in r])
        # 5. a failing request is skipped
        await clear(pg)
        await pg.evaluate("() => { window.__ttsFail = (t) => t === '고장'; __audio.say({ text: '하나', lang: 'ko', key: 'f1' }); window.__p = __audio.say({ text: '고장', lang: 'ko', key: 'f2' }).then(v => { window.__pv = v; }); __audio.say({ text: '둘', lang: 'ko', key: 'f3' }); }"); await pg.wait_for_timeout(300); await idle(pg)
        r = await pg.evaluate(TTS); pv = await pg.evaluate("() => window.__pv")
        ok([x[0] for x in r] == ['하나', '둘'] and pv is False, '5. a request whose voice fails ends with "false" and the next one still plays', ([x[0] for x in r], pv))
        # 6. volume
        await clear(pg); await pg.evaluate("() => __audio.set({ voiceVol: 0.4 })"); await pg.evaluate("() => __audio.say({ text: '물', lang: 'ko', key: 'v1' })"); await idle(pg)
        r = await pg.evaluate(TTS); ok(len(r) == 1 and abs(r[0][5] - 0.4) < 0.001, '6. Voice Volume 40 % → the utterance is spoken at 0.4', r)
        await pg.evaluate("() => __audio.set({ voiceVol: 1 })")
        # 7. ducking: low while the queue runs, steady between items, back afterwards
        await pg.wait_for_timeout(700); await clear(pg); lv0 = (await pg.evaluate("() => __audio.bgmState()"))['level']
        await pg.evaluate("() => { window.__lv = []; const t = setInterval(() => __lv.push(__audio.bgmState().level), 40); setTimeout(() => clearInterval(t), 3200); ['하나', '둘', '셋'].forEach((t, i) => __audio.say({ text: t, lang: 'ko', key: 'd' + i })); }")
        await pg.wait_for_timeout(3400); lv = await pg.evaluate("() => __lv"); r = await pg.evaluate(TTS)
        t_end = r[-1][3] - r[0][2]; during = lv[1:int(t_end / 40) - 1]; after = lv[-5:]
        ok(abs(lv0 - 0.8) < 0.01 and during and all(abs(x - 0.24) < 0.005 for x in during) and all(abs(x - 0.8) < 0.01 for x in after), f'7. while three words play the music level stays at 30 % (0.24) without bouncing between words, then returns to 0.8', (lv0, sorted(set(during)), after[-1]))
        await pg.evaluate("() => __audio.set({ bgmVol: 0.5 })"); await pg.evaluate("() => { __audio.say({ text: '하나', lang: 'ko', key: 'e1' }); }"); await pg.wait_for_timeout(150); lvd = (await pg.evaluate("() => __audio.bgmState()"))['level']; await idle(pg); await pg.wait_for_timeout(500); lva = (await pg.evaluate("() => __audio.bgmState()"))['level']
        ok(abs(lvd - 0.15) < 0.005 and abs(lva - 0.5) < 0.01, '   with Music Volume 50 %: 0.15 while speaking → 0.5 afterwards (the newest setting is used)', (lvd, lva)); await pg.evaluate("() => __audio.set({ bgmVol: 0.8 })")
        # 8. leaving the screen clears the queue
        await clear(pg); await pg.evaluate("() => { window.__ttsMs = 700; ['하나', '둘', '셋', '넷'].forEach((t, i) => __audio.say({ text: t, lang: 'ko', key: 'n' + i }).then(v => { (window.__res = window.__res || []).push(v); })); }"); await pg.wait_for_timeout(250)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate(TTS); st = await pg.evaluate("() => __audio.voiceState()"); res = await pg.evaluate("() => window.__res")
        ok([x[0] for x in r] == ['하나'] and r[0][6] and st['waiting'] == 0 and not st['running'] and res == ['cut'] * 4, '8. going to another screen: the word being spoken stops, the three waiting ones never play (all end as "cut")', ([x[0] for x in r], st, res))
        await pg.evaluate("() => { window.__ttsMs = 320; }")
        # 9. Word Connect: two cards almost together → one after the other; the wrong-pair shake does not wait
        await pg.click('.hub-card.book'); await pg.wait_for_timeout(300); await pg.click('.toc-card >> nth=4'); await pg.wait_for_timeout(500); await pg.click('.gcard[data-game="connect"]'); await pg.wait_for_timeout(1500); await pg.wait_for_function("() => document.querySelector('.wc') && !document.querySelector('.wc.peeking') && !document.querySelector('.wc.shuffling')"); await pg.wait_for_timeout(600); await clear(pg)
        cs = await pg.evaluate("() => [...document.querySelectorAll('.wc-card')].map(e => [+e.dataset.cell, e.dataset.w])"); a = cs[0]; bb = next(c for c in cs if c[1] != a[1])
        await pg.evaluate(f"""() => {{ window.__sh = 0; const t0 = performance.now(); new MutationObserver(() => {{ if (!window.__sh && document.querySelector('.wc-card.shake')) window.__sh = performance.now() - t0; }}).observe(document.querySelector('.wc-board'), {{ subtree: true, attributes: true, attributeFilter: ['class'] }});
          document.querySelector('.wc-card[data-cell="{a[0]}"]').click(); document.querySelector('.wc-card[data-cell="{bb[0]}"]').click(); }}""")
        await pg.wait_for_timeout(300); mid = await pg.evaluate("() => [window.__sh, __audio.voiceState().running]"); await idle(pg)
        E = await pg.evaluate("() => __voiceLog.filter(e => e.ev === 'start' || e.ev === 'end').map(e => [e.ev, e.text, e.t])")      # (a word may be a recording or the device voice)
        ok([e[1] for e in E] == [a[1], a[1], bb[1], bb[1]] and [e[0] for e in E] == ['start', 'end', 'start', 'end'], '9. Word Connect, two cards chosen at the same moment → both words are spoken, one after the other', E)
        ok(mid[0] and mid[0] < 100 and mid[1], f'   the wrong-pair shake started {mid[0]:.0f} ms after the taps while the first word was still being spoken (effects do not wait for the voice)', mid)
        # same card tapped 10 times (select / unselect) → not ten pronunciations
        await pg.wait_for_timeout(700); await clear(pg)
        await pg.evaluate(f"() => {{ const c = document.querySelector('.wc-card[data-cell=\"{a[0]}\"]'); for (let i = 0; i < 10; i++) setTimeout(() => c.click(), i * 25); }}"); await pg.wait_for_timeout(500); await idle(pg)
        E = await pg.evaluate("() => __voiceLog.filter(e => e.ev === 'start').map(e => e.text)"); ok(E == [a[1]], '   one card tapped 10 times in 250 ms → its word once', E)
        await pg.evaluate(f"() => document.querySelector('.wc-card.sel') && document.querySelector('.wc-card.sel').click()")
        # 10. background
        await clear(pg)
        await pg.evaluate("() => { ['하나', '둘', '셋'].forEach((t, i) => __audio.say({ text: t, lang: 'ko', key: 'b' + i })); }"); await pg.wait_for_timeout(120)
        await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(200)
        hid = await pg.evaluate("async () => [await __audio.say({ text: '넷', lang: 'ko', key: 'b9' }), __audio.voiceState().waiting, __audio.voiceState().running]")
        await pg.wait_for_timeout(800)
        await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(1200)
        r = await pg.evaluate(TTS)
        ok(hid == [False, 0, False] and [x[0] for x in r] == ['하나'], '10. app goes to the background: the queue is emptied, new requests are refused, nothing old plays after coming back', (hid, [x[0] for x in r]))
        await clear(pg); await pg.evaluate("() => __audio.say({ text: '다시', lang: 'ko', key: 'bk' })"); await idle(pg); r = await pg.evaluate(TTS)
        ok([x[0] for x in r] == ['다시'], '    after coming back new requests play normally', r)
        ok(not errs, '    no page errors', errs[:3])
        await b.close()
asyncio.run(main())
