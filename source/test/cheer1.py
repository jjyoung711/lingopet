"""Cheer overlay (stage 16): every 5th correct answer of a game the pet runs across the game area (right → left, about 1 s) with one short cheer.
   parts: A main run (5·10·15·20, a wrong answer, fast input, timer, voices)  B last question  C animal sound · leaving · sound off
          D breeds  E screen sizes  F Word Connect  G Hangul letter quiz.   python3 cheer1.py [A B …]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
from cheerutil import solve, idle, INIT2, wait_log, next_ko, syl, TL, SL, drag, passes, geom, tts_clean
U = 'http://127.0.0.1:8766/index.html'
W22 = [('바나나', 'banana'), ('나비', 'butterfly'), ('고구마', 'sweet potato'), ('도서관', 'library'), ('학교', 'school'), ('우유', 'milk'), ('사과', 'apple'), ('의자', 'chair'), ('가방', 'bag'), ('모자', 'hat'), ('시계', 'clock'),
       ('구두', 'shoes'), ('바지', 'pants'), ('치마', 'skirt'), ('기차', 'train'), ('버스', 'bus'), ('지하철', 'subway'), ('공항', 'airport'), ('병원', 'hospital'), ('은행', 'bank'), ('식당', 'restaurant'), ('커피', 'coffee')]
PHR = ['예에!', '파이팅!', '할 수 있어!']
LOG = "() => __cheerLog"
TTS = "() => __tts.map(r => ({ text: r.text, lang: r.lang, t0: r.t0, t1: r.t1, overlap: r.overlap, rate: r.rate, pitch: r.pitch, cut: !!r.cut }))"
ST = "() => JSON.parse(localStorage['korean-study-guest-v1'])"
async def page(b, sp, nth, W=390, H=844):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
    await ctx.add_init_script(FAKE); await ctx.add_init_script(INIT2)
    pg = await ctx.new_page(); errs = []; bad = []
    pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); pg.on('response', lambda r: bad.append(r.url[-44:]) if r.status >= 400 else None)
    await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, sp, nth, 'Bo')
    return ctx, pg, errs, bad, (await pg.evaluate(ST))['dog']['breed']
async def start(pg, words, hg=False, tag='t'):
    js = json.dumps([{'ko': k, 'en': e} for k, e in words], ensure_ascii=False)
    o = "{ id: '%s' }" % tag if hg else "{ app: 'snu', build: true, game: 'build', id: '%s', name: 'T' }" % tag
    await pg.evaluate("() => { __cheerLog.length = 0; __chs.length = 0; __tts.length = 0; __voiceLog.length = 0; __sfx.length = 0; window.__finAt = 0; }")
    await pg.evaluate(f"() => {{ __sylTest({js}, {o}); }}"); await pg.wait_for_timeout(1300)
    return {e: k for k, e in words}
async def hits(pg): return await pg.evaluate("() => __cheerLog.filter(x => x.ev === 'hit').length")
async def answer(pg, m, n=1):
    """answer n Build-the-Word questions correctly"""
    for _ in range(n):
        ko = await next_ko(pg, m)
        if ko is None: return False
        await idle(pg); await pg.wait_for_timeout(150); await solve(pg, ko)
    return True
async def settle(pg, count, ms=7000):
    """wait until `count` passes have started and ended"""
    await wait_log(pg, 'pass', count, ms)
    for _ in range(60):
        L = await pg.evaluate(LOG)
        if len([x for x in L if x['ev'] in ('end', 'cut')]) >= count: break
        await pg.wait_for_timeout(50)
    await pg.wait_for_timeout(120)

async def part_a(b):
    ctx, pg, errs, bad, breed = await page(b, 'dog', 1)
    m = await start(pg, W22[:17], tag='a')
    total = (await pg.evaluate("() => window.__round"))['total']
    await answer(pg, m, 4); await pg.wait_for_timeout(2500)
    L = await pg.evaluate(LOG); n_layer = await pg.evaluate("() => __chs.length")
    ok(breed == 'golden' and [x['ev'] for x in L] == ['hit'] * 4 and n_layer == 0, f'A1. answers 1–4 ({total} questions in this game): four correct answers counted, no cheer yet', [x['ev'] for x in L])
    # 5th
    await answer(pg, m, 1); await settle(pg, 1)
    L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); tts = await pg.evaluate(TTS); g = geom(P[0], chs) if P else {}
    ok(len(P) == 1 and P[0]['mark'] == 5 and g.get('ok'), f"A2. the 5th correct answer → one pass: enters outside the right edge (x={g.get('first_l')} of {g.get('W')}), crosses the centre, leaves on the left; {g.get('dur')} ms; never stops (slowest {g.get('slowest')}× / fastest {g.get('fastest')}× the average speed in the middle)", g)
    ok(g.get('src') == f"cheer/golden-{P[0]['pose']}.webp" and g.get('nat', 0) > 100 and g.get('kids') == {1} and len(g.get('srcs', [])) == 1 and g.get('say') == {P[0]['word']} and P[0]['pose'] in ('muscle', 'win', 'pom', 'jump') and P[0]['word'] in PHR + ['멍멍!'],
       f"    one pose picture of my pet ({g.get('src')}, the same picture for the whole pass — not a frame animation) and one bubble with one cheer “{P[0]['word']}”", (g.get('srcs'), g.get('say')))
    ok(g.get('pe') and g.get('clear') and g.get('bg') == {'rgba(0, 0, 0, 0)'} and g.get('fits'), '    the layer is transparent, covers exactly the game area, takes no clicks (what is under the pet is still the game)', (g.get('bg'), g.get('pe'), g.get('clear'), g.get('fits')))
    before = [r for r in tts if r['t1'] and r['t1'] <= P[0]['t'] + 20 and r['text'] not in PHR]
    ch = [r for r in tts if r['text'] == P[0]['word']]
    if P[0]['word'] in PHR:
        ok(len(ch) == 1 and abs(ch[0]['rate'] - 1.12) < 0.01 and abs(ch[0]['pitch'] - 1.45) < 0.01 and 0 <= ch[0]['t0'] - P[0]['t'] <= 120 and 0 <= P[0]['t'] - before[-1]['t1'] <= 300 and P[0]['sound']['r'] == 'true' and not ch[0]['cut'],
           f"A3. the cheer voice “{P[0]['word']}” is spoken once, starting with the pass and right after the answer's own voice ended ({P[0]['t'] - before[-1]['t1']} ms later), played to its end ({ch[0]['t1'] - ch[0]['t0']} ms)", (ch, before[-1]))
    else:
        sfx = [x for x in await pg.evaluate("() => __sfx") if x.startswith('cheer:')]
        ok(len(sfx) == 1 and not ch and 0 <= P[0]['t'] - before[-1]['t1'] <= 300, f"A3. the animal sound is played once ({sfx}), starting with the pass, right after the answer's own voice ended", sfx)
    first_pose = P[0]['pose']
    # 6th, then a wrong drop on the 7th, on to the 10th with fast extra input
    await answer(pg, m, 1)
    ko = await next_ko(pg, m); await idle(pg)
    tl = await pg.evaluate(TL); sl = await pg.evaluate(SL); wrong = [t for t in tl if t['ch'] != syl(ko)[0]][0]
    await drag(pg, wrong, sl[0], 3, 900)
    h0 = await hits(pg); await solve(pg, ko); await pg.wait_for_timeout(300); h1 = await hits(pg)
    ok(h0 == 6 and h1 == 7 and len(passes(await pg.evaluate(LOG))) == 1, 'A4. a wrong drop in the middle (question 7): nothing is lost — the count stays 6, the answer then makes it 7; no extra cheer', (h0, h1))
    await answer(pg, m, 2)
    ko = await next_ko(pg, m); await idle(pg); await pg.wait_for_timeout(150); await solve(pg, ko)
    sl = await pg.evaluate(SL); tl = await pg.evaluate(TL)
    for k in range(12):                                                  # hammering on the finished question
        t = tl[k % len(tl)]; await pg.mouse.click(t['x'], t['y']); await pg.mouse.click(sl[0]['x'], sl[0]['y'])
    await settle(pg, 2)
    L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); g = geom(P[1], chs) if len(P) > 1 else {}
    ok(len(P) == 2 and P[1]['mark'] == 10 and g.get('ok') and len([x for x in L if x['ev'] == 'hit']) == 10, 'A5. the 10th correct answer → the second pass; 24 fast extra clicks on the finished question add no answer and no second cheer', (len(P), g.get('ok'), len([x for x in L if x['ev'] == 'hit'])))
    ok(len(P) == 2 and P[1]['pose'] != first_pose, f"    a different pose than last time ({first_pose} → {P[1]['pose'] if len(P) > 1 else None})", [p['pose'] for p in P])
    # 15th: the question timer does not run while the pet passes
    await answer(pg, m, 5); await wait_log(pg, 'pass', 3, 7000)
    await pg.evaluate("() => { window.__tA = __attemptTest({ limitMs: 500 }); __tA.start(Promise.resolve(true)); window.__tA0 = performance.now(); }")
    await settle(pg, 3); L = await pg.evaluate(LOG); P = passes(L)
    await pg.wait_for_timeout(180); mid = await pg.evaluate("() => [__tA.decided, Math.round(performance.now() - __tA0)]")
    await pg.wait_for_timeout(650); late = await pg.evaluate("() => [__tA.decided, Math.round(performance.now() - __tA0)]"); await pg.evaluate("() => __tA.close()")
    ok(len(P) == 3 and P[2]['mark'] == 15 and mid[0] is None and mid[1] > 700 and late[0] == 'slow', f'A6. the 15th → third pass. A 0.5 s question timer started during the pass has not run out {mid[1]} ms later (it stood still while the pet passed) and runs out normally afterwards', (mid, late))
    # 20th, then to the end
    await answer(pg, m, 5); await settle(pg, 4)
    L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); gs = [geom(p, chs) for p in P]
    ok(len(P) == 4 and [p['mark'] for p in P] == [5, 10, 15, 20] and all(x.get('ok') for x in gs) and all(a['pose'] != b['pose'] for a, b in zip(P, P[1:])),
       f"A7. cheers at exactly 5 · 10 · 15 · 20, each a full pass ({[x.get('dur') for x in gs]} ms); poses {[p['pose'] for p in P]} — never the same twice in a row; words {[p['word'] for p in P]}", [p['mark'] for p in P])
    while await answer(pg, m, 1): pass
    await pg.wait_for_timeout(1500)
    L = await pg.evaluate(LOG); P = passes(L); tts = await pg.evaluate(TTS); H = len([x for x in L if x['ev'] == 'hit'])
    fin = await pg.evaluate("() => { const f = document.querySelector('#view .fin'); return [!!f, f ? f.querySelector('h2').textContent : '', !!document.getElementById('cheerLayer')]; }")
    ok(H == total and len(P) == 4 and fin == [True, 'Done!', False], f'A8. played to the end ({H} answers): no further cheer after the 20th, the normal Done screen, no layer left behind', (H, len(P), fin))
    said = [r for r in tts if r['text'] in PHR]; nxt = []
    for p in P:
        later = [r for r in tts if r['t0'] > p['t'] + 30 and r['text'] not in PHR]
        if later: nxt.append(later[0]['t0'] - p['end'])
    ok(tts_clean(tts) and not any(r['cut'] for r in said) and all(d >= -5 for d in nxt), f'A9. voices: {len(tts)} utterances in this game never overlap; no cheer was cut; the next learning voice always came after the pass had ended (gaps {nxt} ms)', [r for r in tts if r['overlap']][:3])
    ok(not errs and not bad, '    no page errors, every file loaded', (errs[:2], bad[:3]))
    await ctx.close()

async def part_b(b):
    ctx, pg, errs, bad, breed = await page(b, 'dog', 1)
    for hg in (False, True):
        m = await start(pg, W22[:4], hg=hg, tag='b' + str(int(hg)))
        R = await pg.evaluate("() => window.__round")
        if hg:
            for d in R['deck']:
                ko = d.split(':', 1)[1]
                for _ in range(110):
                    st = await pg.evaluate("() => [[...document.querySelectorAll('.sd-tile')].filter(x => !x.classList.contains('in-slot')).map(x => x.dataset.ch), document.querySelectorAll('.sy-slot').length, !!document.querySelector('.out')]")
                    if st[1] == len(syl(ko)) and all(c in st[0] for c in syl(ko)) and not st[2]: break
                    await pg.wait_for_timeout(80)
                await idle(pg); await pg.wait_for_timeout(200); await solve(pg, ko)
        else:
            while await answer(pg, m, 1): pass
        await settle(pg, 1)
        for _ in range(80):
            if await pg.evaluate("() => !!window.__finAt"): break
            await pg.wait_for_timeout(50)
        await pg.wait_for_timeout(300)
        L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); g = geom(P[0], chs) if P else {}
        fin = await pg.evaluate("() => { const f = document.querySelector('#view .fin'); return { at: window.__finAt, h: f ? f.querySelector('h2').textContent : '', btn: f ? f.querySelectorAll('button').length : 0, layer: !!document.getElementById('cheerLayer') }; }")
        name = 'Hangul word game' if hg else 'Build the Word'
        ok(R['total'] == 5 and len(P) == 1 and P[0]['mark'] == 5 and g.get('ok') and not P[0]['cut'] and fin['at'] and fin['at'] >= P[0]['end'] - 20 and fin['h'] == 'Done!' and fin['btn'] >= 2 and not fin['layer'],
           f"B{2 if hg else 1}. {name}, 5 questions: the last answer is the 5th → the full pass ({g.get('dur')} ms), and only then the Done screen ({fin['at'] - P[0]['end'] if P and fin['at'] else None} ms after the pet left)", (R['total'], len(P), g.get('ok'), fin))
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(1500)
    st = await pg.evaluate("() => [__cheer.state().n, document.querySelectorAll('.sd-tile').length > 0]")
    ok(st == [0, True] and not errs, '    Play Again starts a new game with the count back at 0; no page errors', (st, errs[:2]))
    await ctx.close()

async def part_c(b):
    ctx, pg, errs, bad, breed = await page(b, 'dog', 1)
    await pg.evaluate("() => { window.__cheerForce = { word: '멍멍!' }; }")
    m = await start(pg, W22[:7], tag='c1'); await answer(pg, m, 5); await settle(pg, 1)
    L = await pg.evaluate(LOG); P = passes(L); sfx = [x for x in await pg.evaluate("() => __sfx") if x.startswith('cheer:')]; tts = await pg.evaluate(TTS)
    vl = [x for x in await pg.evaluate("() => __voiceLog") if x.get('key') == 'cheer']
    dur = float(sfx[0].split(':')[2]) if sfx else 0
    ok(len(P) == 1 and P[0]['word'] == '멍멍!' and len(sfx) == 1 and 0.35 <= dur <= 1.02 and [x['ev'] for x in vl] == ['q', 'start', 'end'] and vl[1]['src'] == 'fx' and not [r for r in tts if r['text'] in PHR + ['멍멍!']] and P[0]['sound']['r'] == 'true',
       f'C1. bubble “멍멍!” → one recorded dog sound ({sfx[0] if sfx else None} s, a whole clip, not a cut-off one) through the same audio manager, no spoken cheer on top', (sfx, vl))
    # leaving in the middle of a pass
    await pg.evaluate("() => { window.__cheerForce = { word: '할 수 있어!' }; }")
    m = await start(pg, W22[:7], tag='c2'); await answer(pg, m, 5); await wait_log(pg, 'pass', 1, 7000); await pg.wait_for_timeout(180)
    t_click = await pg.evaluate("() => Math.round(performance.now())"); await pg.click('#btnBack'); await pg.wait_for_timeout(140)
    L = await pg.evaluate(LOG); P = passes(L); gone = await pg.evaluate("() => !document.getElementById('cheerLayer')"); await pg.wait_for_timeout(1500)
    tts = await pg.evaluate(TTS); st = await pg.evaluate("() => __cheer.state()")
    vl = [x for x in await pg.evaluate("() => __voiceLog") if x.get('key') == 'cheer']
    late = [r for r in tts if r['t0'] > t_click + 60 and r['text'] in PHR + ['멍멍!']]
    stop = [x for x in vl if x['ev'] in ('yield', 'cut') and x['t'] >= t_click - 5]
    ok(len(P) == 1 and P[0]['cut'] and P[0]['end'] - t_click < 120 and gone and (stop or not [x for x in vl if x['ev'] == 'start']) and (not stop or stop[0]['t'] - t_click < 150) and not late and st['n'] == 0 and not st['passing'] and not st['pending'],
       f"C2. Back pressed {t_click - P[0]['t']} ms into a pass: the pet and its sound are gone at once ({P[0]['end'] - t_click} ms), nothing is played later, the count is cleared", (P[0]['cut'], gone, vl, st))
    # sound effects off
    await pg.evaluate("() => { window.__cheerForce = null; __audio.set({ sfxOn: false }); }")
    m = await start(pg, W22[:7], tag='c3'); await answer(pg, m, 5); await settle(pg, 1)
    L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); g = geom(P[0], chs) if P else {}; tts = await pg.evaluate(TTS); sfx = [x for x in await pg.evaluate("() => __sfx") if x.startswith('cheer:')]
    ok(len(P) == 1 and g.get('ok') and P[0]['sound']['r'] == 'skip' and not sfx and not [r for r in tts if r['text'] in PHR + ['멍멍!']], 'C3. Sound Effects off: the pet still passes with its bubble, but no cheer sound of any kind', (P[0]['sound'] if P else None, sfx))
    await pg.evaluate("() => __audio.set({ sfxOn: true, voiceVol: 0 })")
    m = await start(pg, W22[:7], tag='c4'); await pg.evaluate("() => { window.__cheerForce = { word: '파이팅!' }; }"); await answer(pg, m, 5); await settle(pg, 1)
    P = passes(await pg.evaluate(LOG)); tts = await pg.evaluate(TTS); sfx = [x for x in await pg.evaluate("() => __sfx") if x.startswith('cheer:')]
    ok(len(P) == 1 and P[0]['word'] == '멍멍!' and P[0]['sound']['r'] == 'true' and sfx and not [r for r in tts if r['text'] in PHR], '    Voice Volume 0: no spoken cheer; the dog\'s bark is a sound effect (Sound Effects) and still comes with the pass (stage 20)', (P[0]['sound'] if P else None, sfx))
    ok(not errs and not bad, '    no page errors', (errs[:2], bad[:3]))
    await ctx.close()

async def part_d(b):
    plan = [('cat', 3, 'british', '야옹!'), ('hamster', 1, 'djungarian', '찍찍!'), ('rabbit', 1, 'minirex', '멍멍!'), ('dog', 0, 'pom', None), ('cat', 1, 'ragdoll', '야옹!'), ('rabbit', 0, 'lop', None)]
    for sp, nth, want, force in plan:
        ctx, pg, errs, bad, breed = await page(b, sp, nth)
        await pg.evaluate("(w) => { window.__cheerForce = w ? { word: w } : null; }", force)
        m = await start(pg, W22[:7], tag='d'); await answer(pg, m, 5); await settle(pg, 1)
        L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); g = geom(P[0], chs) if P else {}; sfx = [x for x in await pg.evaluate("() => __sfx") if x.startswith('cheer:')]; tts = await pg.evaluate(TTS)
        await pg.screenshot(path=f'shots/cheer1_{want}.png')
        sheet = want not in ('pom', 'maltese', 'ragdoll')
        pic = (g.get('src') == f"cheer/{want}-{P[0]['pose']}.webp" and g.get('nat', 0) > 100) if sheet else (f'pets/{want}.webp' in (g.get('src') or '') and P[0]['pose'] == 'happy')
        if sp == 'rabbit': snd = P[0]['word'] in PHR and sfx == ['cheer:twinkle:0.45'] and not [r for r in tts if r['text'] == P[0]['word']]; what = f"bubble “{P[0]['word']}” + a short cheer effect ({sfx}) — never an animal sound, no voice (stage 20)"
        elif force and sp in ('cat', 'hamster'):
            dur = float(sfx[0].split(':')[2]) if sfx else 0; snd = P[0]['word'] == force and len(sfx) == 1 and 0.35 <= dur <= 1.02 and sfx[0].split(':')[1] in (['meow', 'meow2', 'mew'] if sp == 'cat' else ['peep']); what = f'“{force}” = {sfx[0] if sfx else None} s'
        else: snd = P[0]['sound'] is not None and P[0]['sound']['r'] in ('true', 'skip'); what = f"“{P[0]['word']}”"
        ok(breed == want and len(P) == 1 and g.get('ok') and pic and snd and not errs and not bad,
           f"D. {want}: {'its own pose sheet' if sheet else 'no pose sheet → its existing happy picture'} ({g.get('pw')}×{g.get('ph')} px) passes fully; sound: {what}", (breed, g.get('ok'), g.get('src'), sfx, errs[:1], bad[:2]))
        await ctx.close()

async def part_e(b):
    for (W, H) in [(320, 568), (360, 740), (1280, 800)]:
        ctx, pg, errs, bad, breed = await page(b, 'dog', 4, W, H)
        await pg.evaluate("() => { window.__cheerForce = { pose: 'muscle' }; }")
        m = await start(pg, W22[:7], tag='e'); await answer(pg, m, 5); await settle(pg, 1)
        L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); g = geom(P[0], chs) if P else {}
        col = await pg.evaluate("() => { const a = document.getElementById('app').getBoundingClientRect(); return [Math.round(a.left), Math.round(a.width), document.documentElement.scrollWidth <= innerWidth]; }")
        S = [s for s in chs if s['on']]
        ok(breed == 'greyhound' and len(P) == 1 and g.get('ok') and g['W'] == col[1] and P[0]['x0'] >= col[1] and P[0]['x1'] <= -P[0]['gw'] and col[2] and g['gw'] < 0.62 * g['W'],
           f"E. {W}×{H}: game area {col[1]} px wide → the group ({g.get('gw')} px with ears and bubble, the big muscle pose) starts at x={P[0]['x0'] if P else None} (outside right) and ends at x={P[0]['x1'] if P else None} (outside left); page does not scroll sideways", (g, col))
        await ctx.close()

async def part_f(b):
    ctx, pg, errs, bad, breed = await page(b, 'cat', 0)
    await pg.evaluate("() => { __cheerLog.length = 0; __chs.length = 0; __tts.length = 0; window.__cheerForce = { word: '파이팅!' }; }")
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500); await pg.click('.gcard[data-game="connect"]'); await pg.wait_for_timeout(3900)
    CS = "() => [...document.querySelectorAll('.wc-card')].map(e => ({ cell: +e.dataset.cell, w: e.dataset.w, gone: e.classList.contains('gone') || e.classList.contains('hit'), up: e.classList.contains('up') }))"
    async def pair():
        live = [c for c in await pg.evaluate(CS) if not c['gone']]; w = live[0]['w']; two = [c for c in live if c['w'] == w][:2]
        for c in two: await pg.click(f'.wc-card[data-cell="{c["cell"]}"]', force=True); await pg.wait_for_timeout(260)
        return w
    n_pairs = len(await pg.evaluate(CS)) // 2
    for k in range(4): await pair(); await idle(pg); await pg.wait_for_timeout(700)
    L = await pg.evaluate(LOG)
    ok([x['ev'] for x in L] == ['hit'] * 4, f'F1. Word Connect ({n_pairs} pairs in this round): four pairs = four correct answers, no cheer yet', [x['ev'] for x in L])
    w5 = await pair(); await wait_log(pg, 'pass', 1, 7000)
    # tap another card while the pet is passing
    live = [c for c in await pg.evaluate(CS) if not c['gone']]
    tapped = None
    if live:
        await pg.wait_for_timeout(200); tapped = live[0]; await pg.click(f'.wc-card[data-cell="{tapped["cell"]}"]', force=False, timeout=3000); await pg.wait_for_timeout(120)
        during = await pg.evaluate("(c) => [!!document.getElementById('cheerLayer'), document.querySelector(`.wc-card[data-cell=\"${c}\"]`).className]", tapped['cell'])
    await settle(pg, 1); await pg.wait_for_timeout(900)
    L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); g = geom(P[0], chs) if P else {}; tts = await pg.evaluate(TTS)
    mv = [r for r in tts if r['text'] == w5 and r['t1'] and r['t1'] <= P[0]['t'] + 20]
    ok(len(P) == 1 and P[0]['mark'] == 5 and g.get('ok') and breed == 'korshort' and mv and 0 <= P[0]['t'] - mv[-1]['t1'] <= 400, f"F2. the 5th pair → the pass starts right after the matched word's own voice ({P[0]['t'] - mv[-1]['t1'] if mv else None} ms later)", (len(P), g.get('ok'), mv[-1:] if mv else tts[-3:]))
    if tapped:
        vl = [x for x in await pg.evaluate("() => __voiceLog") if x.get('key') == 'cheer']; card = [r for r in tts if r['text'] == tapped['w'] and r['t0'] > P[0]['t']]
        stop = [x['t'] for x in vl if x['ev'] in ('yield', 'end', 'cut', 'fail')]
        ok(during[0] and ('up' in during[1] or 'sel' in during[1]) and [x['ev'] for x in vl][:2] == ['q', 'start'] and card and tts_clean(tts) and stop and stop[0] <= card[0]['t0'] + 6 and card[0]['t0'] - (P[0]['t'] + 200) < 600,
           f"F3. a card tapped while the pet passes: the tap works (card turns), its word is spoken at once and the cat's meow steps aside or has ended ({card and stop and card[0]['t0'] - stop[0]} ms before the word); nothing overlaps", (during, vl, card[:1]))
    ok(not errs and not bad, '    no page errors', (errs[:2], bad[:3]))
    await ctx.close()

async def part_g(b):
    ctx, pg, errs, bad, breed = await page(b, 'hamster', 0)
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
    hg = pg.locator('.hg-host')
    await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[0].click()"); await pg.wait_for_timeout(500)
    await pg.evaluate("() => { __cheerLog.length = 0; __chs.length = 0; __tts.length = 0; window.__resAt = 0; const t = setInterval(() => { if (document.querySelector('#app').dataset.hg === 'result') { window.__resAt = Math.round(performance.now()); clearInterval(t); } }, 16); }")
    await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"letter\"]').click()"); await pg.wait_for_timeout(900)
    asked = 0; wrongs = 0; clicked_in_pass = None
    for q in range(40):
        if await pg.evaluate("() => !!window.__resAt"): break
        for _ in range(60):                                              # a fresh question (no choice marked right yet)
            st = await hg.evaluate("(h) => { const c = [...h.shadowRoot.querySelectorAll('.choices .choice')]; return [c.length, c.some(x => x.classList.contains('right')), c.filter(x => !x.disabled).length]; }")
            if (st[0] and not st[1] and st[2]) or await pg.evaluate("() => !!window.__resAt"): break
            await pg.wait_for_timeout(60)
        if await pg.evaluate("() => !!window.__resAt"): break
        passing = await pg.evaluate("() => __cheer.passing()")
        for i in range(4):
            await hg.evaluate("(h, i) => { const c = [...h.shadowRoot.querySelectorAll('.choices .choice')][i]; if (c && !c.disabled) c.click(); }", i); await pg.wait_for_timeout(90)
            if await hg.evaluate("(h) => !!h.shadowRoot.querySelector('.choice.right')"): break
            wrongs += 1
        if passing and clicked_in_pass is None: clicked_in_pass = await hg.evaluate("(h) => !!h.shadowRoot.querySelector('.choice.right, .choice.wrong')")
        asked += 1
    await pg.wait_for_timeout(1600)
    L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); gs = [geom(p, chs) for p in P]; H = len([x for x in L if x['ev'] == 'hit']); res = await pg.evaluate("() => window.__resAt")
    marks = [k for k in (5, 10, 15, 20) if k <= H]
    ok(H == asked and [p['mark'] for p in P] == marks and wrongs > 0 and breed == 'hamster' and res, f'G1. Hangul Letter Game (its own flow, {asked} questions, {wrongs} wrong clicks on the way): cheers exactly at {marks}', ([p['mark'] for p in P], H, asked))
    full = [x for x, p in zip(gs, P) if not p['cut']]
    ok(P and all(x.get('ok') for x in full) and len(full) == len(P), f"    every pass ran in full ({[x.get('dur') for x in gs]} ms) while the next question was already on screen{' — and a choice clicked during a pass was accepted' if clicked_in_pass else ''}", [(p['cut'], x.get('ok'), x.get('dur')) for p, x in zip(P, gs)])
    if marks and marks[-1] == H:
        ok(res >= P[-1]['end'] - 20, f"G2. the last answer was the {H}th → the pet passes first, then the result screen ({res - P[-1]['end']} ms after it left)", (res, P[-1]))
    else:
        ok(res and not await pg.evaluate("() => !!document.getElementById('cheerLayer')"), f'G2. the game has {H} questions (the last one is not a 5th): the result screen comes as usual, no layer left', res)
    tts = await pg.evaluate(TTS)
    ok(tts_clean(tts) and not errs and not bad, '    voices never overlap; no page errors', ([r for r in tts if r['overlap']][:2], errs[:2], bad[:2]))
    # the Hangul module's own "go to the result screen" while a cheer is passing (= its last answer was a 5th)
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(900)
    await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[0].click()"); await pg.wait_for_timeout(500)
    await pg.evaluate("() => { __cheerLog.length = 0; __chs.length = 0; window.__resAt = 0; const t = setInterval(() => { if (document.querySelector('#app').dataset.hg === 'result') { window.__resAt = Math.round(performance.now()); clearInterval(t); } }, 16); }")
    await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"letter\"]').click()"); await pg.wait_for_timeout(900)
    for q in range(5):
        for _ in range(60):
            st = await hg.evaluate("(h) => { const c = [...h.shadowRoot.querySelectorAll('.choices .choice')]; return [c.length, c.some(x => x.classList.contains('right')), c.filter(x => !x.disabled).length]; }")
            if st[0] and not st[1] and st[2]: break
            await pg.wait_for_timeout(60)
        for i in range(4):
            await hg.evaluate("(h, i) => { const c = [...h.shadowRoot.querySelectorAll('.choices .choice')][i]; if (c && !c.disabled) c.click(); }", i); await pg.wait_for_timeout(90)
            if await hg.evaluate("(h) => !!h.shadowRoot.querySelector('.choice.right')"): break
    t_go = await pg.evaluate("() => { __hg.testResult(); return Math.round(performance.now()); }")      # right after the 5th answer: "the game is over"
    held = await pg.evaluate("() => [document.querySelector('#app').dataset.hg, __cheer.state()]")
    await settle(pg, 1); await pg.wait_for_timeout(500)
    L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); g = geom(P[0], chs) if P else {}; res = await pg.evaluate("() => window.__resAt")
    ok(len(P) == 1 and g.get('ok') and not P[0]['cut'] and held[0] != 'result' and res and res >= P[0]['end'] - 20 and res - P[0]['end'] < 200 and P[0]['t'] - t_go < 120,
       f"G3. Hangul module, game over on the 5th answer: the result screen waits — the pet passes at once ({P[0]['t'] - t_go if P else None} ms), in full ({g.get('dur')} ms), then the result screen ({res - P[0]['end'] if P and res else None} ms after it left)", (held, res, P[0] if P else None))
    await pg.evaluate("() => { __cheerLog.length = 0; window.__resAt = 0; }")
    ok(not errs, '    no page errors', errs[:2])
    await ctx.close()

async def part_h(b):
    ctx, pg, errs, bad, breed = await page(b, 'dog', 2)
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500); await pg.click('.gcard[data-game="rain"]'); await pg.wait_for_timeout(900)
    await pg.evaluate("() => { __cheerLog.length = 0; __chs.length = 0; __tts.length = 0; }")
    await pg.click('.rn-over.start button'); await pg.wait_for_timeout(900)
    async def typ(w): await pg.fill('.rn-input input', w); await pg.press('.rn-input input', 'Enter'); await pg.wait_for_timeout(350)
    TOPS = "() => [...document.querySelectorAll('.rn-word:not(.hit):not(.landed)')].map(e => [e.querySelector('.ko').textContent, Math.round(e.getBoundingClientRect().top)])"
    for _ in range(260):
        if await hits(pg) >= 5: break
        ws = await pg.locator('.rn-word:not(.hit):not(.landed) .ko').all_inner_texts()
        if len(ws) >= 2: await typ(ws[0])                             # keep a couple of words falling
        else: await pg.wait_for_timeout(300)
    okp = await wait_log(pg, 'pass', 1, 6000)
    await pg.wait_for_timeout(120); a = dict(await pg.evaluate(TOPS)); ta = await pg.evaluate("() => Math.round(performance.now())")
    await pg.wait_for_timeout(600); b2 = dict(await pg.evaluate(TOPS)); tb = await pg.evaluate("() => Math.round(performance.now())"); still_passing = await pg.evaluate("() => __cheer.passing()")
    await settle(pg, 1); c0 = dict(await pg.evaluate(TOPS)); await pg.wait_for_timeout(700); c1 = dict(await pg.evaluate(TOPS))
    L = await pg.evaluate(LOG); P = passes(L); chs = await pg.evaluate("() => __chs"); g = geom(P[0], chs) if P else {}
    same = [k for k in a if k in b2]; moved_in = [abs(a[k] - b2[k]) for k in same]; after = [c1[k] - c0[k] for k in c0 if k in c1]
    ok(okp and len(P) == 1 and P[0]['mark'] == 5 and g.get('ok') and breed == 'shihtzu', f"H1. Word Rain: the 5th word → one full pass ({g.get('dur')} ms)", (len(P), g.get('ok'), [(x['ev'], x['t'], x.get('why')) for x in L][-6:]))
    ok(still_passing and same and max(moved_in) <= 1 and after and max(after) >= 5, f'H2. while the pet passes the falling words stand still ({len(same)} word(s) moved {max(moved_in) if moved_in else None} px in {tb - ta} ms) and fall on afterwards (+{max(after) if after else None} px in 0.7 s) — no time is lost', (a, b2, c0, c1))
    # typing still works during a pass: play on to the 10th and type while it passes
    for _ in range(260):
        if await hits(pg) >= 10: break
        ws = await pg.locator('.rn-word:not(.hit):not(.landed) .ko').all_inner_texts()
        if len(ws) >= 2: await typ(ws[0])
        else: await pg.wait_for_timeout(300)
    await wait_log(pg, 'pass', 2, 6000); h0 = await hits(pg)
    ws = await pg.locator('.rn-word:not(.hit):not(.landed) .ko').all_inner_texts()
    passing = await pg.evaluate("() => __cheer.passing()")
    if ws: await typ(ws[0])
    h1 = await hits(pg); await settle(pg, 2)
    ok(passing and bool(ws) and h1 == h0 + 1, 'H3. a word typed while the pet passes is accepted (the layer does not block the game)', (passing, ws[:1], h0, h1))
    tts = await pg.evaluate(TTS)
    ok(tts_clean(tts) and not errs and not bad, '    voices never overlap; no page errors', ([r for r in tts if r['overlap']][:2], errs[:2], bad[:2]))
    await ctx.close()

async def main():
    want = [a.upper() for a in sys.argv[1:]] or list('ABCDEFGH')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k, f in (('A', part_a), ('B', part_b), ('C', part_c), ('D', part_d), ('E', part_e), ('F', part_f), ('G', part_g), ('H', part_h)):
            if k in want: await f(b)
        await b.close()
if __name__ == "__main__": asyncio.run(main())
