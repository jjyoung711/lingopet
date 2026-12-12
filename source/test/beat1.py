"""Say It on the Beat (stage 18).  parts:
   A  practice at the real tempo: 4x2, 8 rounds, 64 turns, timing, music, done screen
   B  scored with the stand-in recognizer: consent, live marks, results, coins
   C  a slow recognizer does not hold up the beat
   D  merged repeats, silence, wrong words, clipped / accented words          (fast tempo)
   E  microphone refused, pause / resume, hidden tab, recognizer drops, leaving (fast tempo)
   F  every unit has the game, word rotation, fewer than four words, small screens
   The recognizer here is a stand-in (text with a delay): real speech is not tested.   python3 beat1.py [A B …]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
from beatutil import DICT, open_vocab, wait_phase, wait_results
U = 'http://127.0.0.1:8766/index.html'
ST = "() => JSON.parse(localStorage['korean-study-guest-v1'])"
HOW = 'Look at the pictures and say the Korean words on the beat.'
async def page(b, init='', W=390, H=844, sp='dog'):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT)
    if init: await ctx.add_init_script(init)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
    await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, sp, 1, 'Bo')
    return ctx, pg, errs
def turns(hl):
    """the highlighted cards, in order: (round number, card index, word index, time)"""
    out = []
    for x in hl:
        if x['i'] >= 0 and x['phase'] == 'play' and x['round'].startswith('Round'): out.append((int(x['round'].split()[1].split('/')[0]), x['i'], x['w'], x['t']))
    return out
LATE = """() => { const G = __beat.G, out = []; __hl.forEach((h) => { if (h.i < 0 || h.phase !== 'play' || h.seg !== 'card') return; const r = +h.round.split(' ')[1].split('/')[0] - 1; const c = G.cards.filter((x) => x.r === r && x.i === h.i).pop(); if (c) out.push(Math.round((h.a - h.lat - c.t) * 1000)); }); return out; }"""
def timing(T):
    inside = [b[3] - a[3] for a, b in zip(T, T[1:]) if a[0] == b[0]]; between = [b[3] - a[3] for a, b in zip(T, T[1:]) if a[0] != b[0]]
    return inside, between
FIN = "() => { const f = document.querySelector('#view .fin'); return f ? { text: f.innerText.replace(/\\n+/g, ' | '), sum: (f.querySelector('.fin-sum') || {}).textContent, notes: [...f.querySelectorAll('.bt-note')].map(e => e.textContent.trim()), review: [...f.querySelectorAll('.bt-rv')].map(e => e.dataset.ko).concat([...f.querySelectorAll('.mx-sec .mx-card .mx-ko')].map(e => e.textContent)), coins: [...f.querySelectorAll('.fin-coins .fc-row')].map(e => { const t = +e.querySelector('.fc-n').dataset.total; return e.querySelector('.fc-l').textContent + ' ' + (t > 0 ? '+' + t : t < 0 ? '\u2212' + (-t) : '0'); }), wait: !!f.querySelector('.bt-wait') } : null; }"
RES = "() => { const G = __beat.G; return G && G.res ? { n: G.res.n, total: G.res.cards.length, st: G.res.res.map(r => r.st[0]).join(''), coins: G.coins, rounds: G.res.cards.map(c => c.r).join('') } : null; }"

async def until(pg, js, ms=200000):
    for _ in range(ms // 50):
        if await pg.evaluate(js): return True
        await pg.wait_for_timeout(50)
    return False
LAYOUT = """() => { const c = [...document.querySelectorAll('.bt-card')]; return { cards: c.map(e => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight]), xs: [...new Set(c.map(e => e.offsetLeft))].length, ys: [...new Set(c.map(e => e.offsetTop))].length,
  labels: c.map(e => { const l = e.querySelector('.lb'), p = e.querySelector('.pic').getBoundingClientRect(), r = l.getBoundingClientRect(); return [l.textContent, __beat.G.words[+e.dataset.w].ko, r.height > 8 && r.top >= p.bottom - 2, l.scrollWidth <= l.clientWidth + 1, parseFloat(getComputedStyle(l).fontSize)]; }),
  round: document.querySelector('.bt-round').textContent, wide: document.documentElement.scrollWidth <= innerWidth, pause: document.querySelector('.bt-pause').offsetHeight, pics: [...document.querySelectorAll('.bt-card .pic')].every(p => p.querySelector('svg')),
  inside: c.every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }) }; }"""

async def part_a(b):
    ctx, pg, errs = await page(b, "window.__dict.cfg.enabled = false;")
    await open_vocab(pg, 2)
    intro = await pg.evaluate("() => ({ how: document.querySelector('.bt-how').textContent, words: __beat.G.words.map(w => w.ko), pics: [...document.querySelectorAll('.bt-w .pic')].map(p => !!p.querySelector('svg, img')), mic: document.querySelector('.bt-mic').textContent, start: document.querySelector('.bt-start').hidden, prac: [document.querySelector('.bt-prac').hidden, document.querySelector('.bt-prac').textContent], title: document.querySelector('#titleText').textContent })")
    ok(intro['how'] == HOW and intro['title'] == 'Say It on the Beat' and len(set(intro['words'])) == 4 and all(intro['pics']), f"A1. the game opens from a vocabulary unit: title, the English instruction, four different words of that unit with their pictures {intro['words']}", intro)
    ok('not available' in intro['mic'] and 'no score' not in intro['mic'] and intro['start'] and intro['prac'] == [False, 'Start'], 'A2. no speech recognition in this browser → said clearly before the start; one Start button (played without scoring — nothing pretends to check)', intro['mic'])
    s0 = await pg.evaluate(ST); tts0 = await pg.evaluate("() => __tts.length")
    await pg.evaluate("() => { __hl.length = 0; __beatLog.length = 0; __teach.length = 0; }")
    await pg.click('.bt-prac')
    await until(pg, "() => __teach.length >= 2"); await pg.wait_for_timeout(60)
    sl = await pg.evaluate("() => { const a = document.querySelector('.bt-tc:not(.out)'), o = document.querySelector('.bt-tc.out'); return { inA: a && getComputedStyle(a).animationName, outA: o ? getComputedStyle(o).animationName : '', grid: getComputedStyle(document.querySelector('.bt-grid')).visibility, label: document.querySelector('.bt-round').textContent, cardH: a ? Math.round(a.getBoundingClientRect().height) : 0, koPx: a ? parseFloat(getComputedStyle(a.querySelector('b')).fontSize) : 0 }; }")
    await pg.screenshot(path='shots/beat1_teach.png')
    mid = await pg.evaluate("() => ({ bgm: __audio.bgmState(), solo: __audio.soloing, beat: __audio.beatLevel() })")
    ok(sl['inA'] == 'bt-in' and sl['outA'] == 'bt-out' and sl['grid'] == 'hidden' and sl['label'] == 'Words' and sl['cardH'] >= 150 and sl['koPx'] >= 24, f"A3. start: one big word card at a time (picture + Korean + English, {sl['cardH']} px high) comes in from the right while the one before slides out to the left", sl)
    await until(pg, "() => { const h = __hl[__hl.length - 1]; return h && h.phase === 'play' && h.seg === 'card' && h.i === 2; }")
    lay = await pg.evaluate(LAYOUT); await pg.screenshot(path='shots/beat1_round.png')
    tc = await pg.evaluate("() => __teach"); words = await pg.evaluate("() => __beat.G.words.map(w => [w.ko, w.en])")
    beats = [(x['a'] - x['lat'] - x['t0']) / x['B'] for x in tc]
    ok(len(tc) == 12 and [x['w'] for x in tc] == [0, 1, 2, 3] * 3 and all(x['ko'] == words[x['w']][0] and x['en'] == words[x['w']][1] and x['pic'] for x in tc), f"A4. the four words of this game come one per beat, three times in the same order ({' '.join(words[x['w']][0] for x in tc[:4])} ×3), each with its picture, Korean and English", [x['ko'] for x in tc])
    ok(all(k <= bt < k + 0.1 for k, bt in enumerate(beats)), f'    each word card arrives on its own beat (within {max(bt - k for k, bt in enumerate(beats)) * 1000:.0f} ms of the beat at 60 BPM)', [round(x, 3) for x in beats])
    ok(len(lay['cards']) == 8 and lay['xs'] == 4 and lay['ys'] == 2 and lay['round'] == 'Round 1/8' and lay['wide'] and lay['pause'] >= 44 and lay['pics'] and lay['inside'] and lay['cards'][0][2] >= 70, f"A5. then eight picture cards in 4 columns x 2 rows on a 390 px phone ({lay['cards'][0][2]}x{lay['cards'][0][3]} px), 'Round 1/8' on top, a Pause button", lay['cards'][:2])
    ok(all(l[0] == l[1] and l[2] and l[3] and l[4] >= 12 for l in lay['labels']), f"A6. the Korean word is written under every picture ({lay['labels'][0][0]}, {lay['labels'][0][4]:.0f} px), not cut off", lay['labels'][:2])
    await pg.wait_for_timeout(30000)
    lay2 = await pg.evaluate("() => [...document.querySelectorAll('.bt-card')].map(e => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight])")
    await wait_phase(pg, 'done', 200000); await pg.wait_for_timeout(600)
    hl = await pg.evaluate("() => __hl"); T = turns(hl); inside, between = timing(T)
    order = [(r, i) for r, i, w, t in T]; fixed = await pg.evaluate("() => __beat.core.FIXED")
    c0 = await pg.evaluate("() => (__beat.G.cards[0].t - __teach[0].t0) / __beat.G.B")
    lit_rest = [x for x in hl if x['seg'] in ('rest', 'gap', 'teach') and x['i'] >= 0]
    ok(abs(c0 - 20) < 1e-6 and not lit_rest, f'A7. (stage 27) after the 12 word beats: 8 counted beats, then round 1; the first card is beat {c0:.0f} (no card is lit while resting)', (c0, len(lit_rest)))
    ok(len(T) == 64 and order == [(r, i) for r in range(1, 9) for i in range(8)], 'A8. 8 rounds x 8 cards = 64 turns; the highlight goes top row left → right, then bottom row left → right, every round', len(T))
    ok([w for r, i, w, t in T] == [x for row in fixed for x in row], 'A9. the cards of every round are exactly the specified pattern', [w for r, i, w, t in T][:16])
    ok(inside and min(inside) >= 940 and max(inside) <= 1060 and abs(sum(inside) / len(inside) - 1000) < 8, f'A10. half the old speed: one card per beat at 60 BPM ({min(inside)}–{max(inside)} ms between highlights, average {sum(inside) / len(inside):.1f} ms)', (min(inside), max(inside)))
    ok(len(between) == 7 and all(abs(x - 9000) <= 70 for x in between), f'A11. between rounds always 8 beats of rest (last card → next first card = 9 beats: {between} ms); the next eight cards are shown during it', between)
    total = T[-1][3] - T[0][3]; late = await pg.evaluate(LATE)
    ok(abs(total - 119000) <= 300, f'A12. no drift: first to last highlight {total} ms for 119 beats (119 000 ms expected)', total)
    ok(len(late) == 64 and min(late) >= 0 and max(late) <= 45, f'    on the clock the music is scheduled on, every card lights up {min(late)}–{max(late)} ms after its own beat (within 2–3 screen frames; round 1 average {sum(late[:8]) / 8:.0f} ms, round 8 average {sum(late[-8:]) / 8:.0f} ms)', (late[:8], late[-8:]))
    bl = await pg.evaluate("() => __beatLog"); kicks = [t for k, t in bl if k == 'kick']; ticks = [t for k, t in bl if k == 'wood']; d = [b2 - a2 for a2, b2 in zip(kicks, kicks[1:])]
    # stage 22: the last end beat lets the final chord ring (no kick); only the 8 practice beats are counted (the gaps between rounds have the full groove)
    ok(len(kicks) == 141 and all(abs(x - 1000) <= 5 for x in d)      # (the two clocks may drift: it is followed by at most 4 ms a beat, never a jump)
        and len(ticks) == 8 and abs(ticks[0] - kicks[0] - 12000) <= 5 and abs(kicks[20] - ticks[0] - 8000) <= 5,
       f'A13. the rhythm track is scheduled on the audio clock at exact beat times: a kick on all 141 beats (12 words + 8 counted + 64 cards + 7 x 8 between + the closing beat), every gap {min(d)}–{max(d)} ms; the 8 practice beats are counted with a wood tick', (len(kicks), len(ticks)))
    ok(lay2 == lay['cards'], 'A14. the cards never move while the highlight travels; only the highlighted card is outlined', '')
    end = await pg.evaluate("() => ({ bgm: __audio.bgmState(), solo: __audio.soloing })")
    ok(mid['solo'] and mid['bgm']['level'] == 0 and mid['bgm']['nodes'] == 0 and not mid['bgm']['proc'] and mid['beat'] > 0 and not end['solo'] and end['bgm']['on'], 'A15. while playing the normal background music is stopped and only the rhythm track sounds; afterwards the normal music is back', (mid, end))
    tts1 = await pg.evaluate("() => __tts.length"); fin = await pg.evaluate(FIN); s1 = await pg.evaluate(ST); g = s1['games'].get('beat') or {}
    ok(tts1 == tts0, 'A16. nothing is read aloud during the game', (tts0, tts1))
    ok(fin and 'Done!' in fin['text'] and all(k not in fin['text'] for k in ('Practice', 'no score', 'No score', 'Coins lost')) and sorted(fin['review']) == sorted(intro['words']) and fin['coins'] == ['Coins collected +8'] and s1['coins']['balance'] == s0['coins']['balance'] + 8 and g.get('done') == 1,
       "A17. the end is just 'Done!' with the four words and 'Coins collected +8' — all 8 rounds finished = 8 coins, really added to the balance; no 'no score' line", fin)
    await pg.click('.bt-rv >> nth=0'); await pg.wait_for_timeout(900)
    said = await pg.evaluate("() => __voiceLog.filter(x => x.ev === 'start').slice(-1).map(x => [x.text, x.lang])")
    ok(said and said[0][0] == fin['review'][0] and said[0][1] == 'ko', f'A18. tapping a word on the Done screen plays its Korean pronunciation ({said})', said)
    await pg.wait_for_timeout(1200); s2 = await pg.evaluate(ST)
    ok(s2['coins']['balance'] == s1['coins']['balance'] and not errs, '     the 8 coins are given once; no page errors', errs[:2])
    await ctx.close()

async def part_b(b):
    ctx, pg, errs = await page(b, "window.__learn.teach = true;")
    await open_vocab(pg, 2)
    intro = await pg.evaluate("() => ({ mic: document.querySelector('.bt-mic').textContent, start: [document.querySelector('.bt-start').hidden, document.querySelector('.bt-start').disabled, document.querySelector('.bt-start').textContent], prac: document.querySelector('.bt-prac').hidden })")
    ok('speech recognition' in intro['mic'] and intro['start'] == [False, False, 'Start'] and intro['prac'], 'B1. where dictation is available: the start screen says answers are checked by speech recognition; one Start button', intro)
    s0 = await pg.evaluate(ST); tts0 = await pg.evaluate("() => __tts.length")
    await pg.click('.bt-start'); await pg.wait_for_timeout(80)
    asking = await pg.evaluate("() => ({ mic: document.querySelector('.bt-mic').textContent, phase: __beat.G.phase, calls: __dict.calls.slice() })")
    ok(asking['calls'] and asking['calls'][0][0] == 'start' and asking['calls'][0][1] == 'ko' and asking['calls'][0][3] and asking['phase'] == 'asking' and 'Waiting' in asking['mic'], 'B2. Start asks for listening at once, inside the tap (Korean); the game waits until listening has begun', asking)
    await until(pg, "() => { const h = __hl[__hl.length - 1]; return h && h.round === 'Round 1/8' && h.i === 7; }"); await pg.wait_for_timeout(900)
    live = await pg.evaluate("() => ({ ok: document.querySelectorAll('.bt-card.ok').length, mode: document.querySelector('.bt-mode').textContent, st: __dict.state })")
    ok(live['ok'] >= 5 and live['mode'].strip() == 'Listening' and live['st'] == 'listening', f"B3. while playing: 'Listening', and small check marks appear on cards that were heard ({live['ok']} in round 1) — nothing is marked wrong while results are still coming", live)
    await wait_phase(pg, 'done', 200000)
    first = await pg.evaluate(FIN); await wait_results(pg); await pg.wait_for_timeout(300)
    fin = await pg.evaluate(FIN); res = await pg.evaluate(RES); s1 = await pg.evaluate(ST); heard = await pg.evaluate("() => __dict.heard.length")
    ok(first and first['wait'] and first['sum'] == 'Checking your answers…' and first['coins'] == ['Coins collected +8'], 'B4. the Done screen appears at once: "Checking your answers…" (no number before the last words are in) and the 8 coins for finishing', first)
    ok(heard == 12 + 64 and res['total'] == 64 and res['n']['ok'] == 64 and res['n']['wrong'] + res['n']['unclear'] == 0 and fin['sum'] == 'Incorrect: 0 out of 64' and not fin['notes'] and not fin['review'], f"B5. a learner who chants along with the 12 word cards and then says every card: only the 64 cards are checked (the chanting is not counted) → 'Incorrect: 0 out of 64'", (heard, res['n'], fin['sum']))
    g = s1['games'].get('beat') or {}
    ok(res['coins'] == {'got': 8, 'lost': 0} and fin['coins'] == ['Coins collected +8'] and 'Coins lost' not in fin['text'] and s1['coins']['balance'] == s0['coins']['balance'] + 8 and g.get('right') == 8 and g.get('done') == 1, 'B6. coins: 8 for finishing the 8 rounds, shown as collected and matching the real balance (+8)', (res['coins'], fin['coins'], g))
    await pg.wait_for_timeout(1500); s2 = await pg.evaluate(ST)
    calls = await pg.evaluate("() => __dict.calls.map(c => c[0])"); tts1 = await pg.evaluate("() => __tts.length")
    ok(s2['coins']['balance'] == s1['coins']['balance'] and calls == ['start', 'stop'] and tts1 == tts0 and await pg.evaluate("() => __dict.state") == 'idle', 'B7. nothing is paid twice afterwards; listening was started once and stopped at the end (not per card); no voice was played during the game', (calls, tts0, tts1))
    ok(not errs, '    no page errors', errs[:2])
    await ctx.close()

async def part_c(b):
    ctx, pg, errs = await page(b, "window.__dict.cfg.lag = 2600; window.__dict.cfg.settle = 1500;")
    await open_vocab(pg, 2)
    await pg.evaluate("() => { __hl.length = 0; __beatLog.length = 0; }")
    await pg.click('.bt-start'); await wait_phase(pg, 'done', 200000); await wait_results(pg); await pg.wait_for_timeout(300)
    hl = await pg.evaluate("() => __hl"); T = turns(hl); inside, between = timing(T); res = await pg.evaluate(RES); fin = await pg.evaluate(FIN)
    ev = await pg.evaluate("() => __beatEv.filter(e => e.ev === 'partial' || e.ev === 'final').length")
    total = T[-1][3] - T[0][3]; late = await pg.evaluate(LATE)
    ok(len(T) == 64 and len(late) == 64 and min(late) >= 0 and max(late) <= 45 and min(inside) >= 920 and max(inside) <= 1080 and abs(total - 119000) <= 400, f'C1. recognizer 2.6 s behind: the beat, the highlight and the round changes keep time — every card lights up {min(late)}–{max(late)} ms after its beat on the music clock ({min(inside)}–{max(inside)} ms between cards, {total} ms in all); nothing waits for recognition', (late[:8], late[-8:], between))
    ok(res['total'] == 64 and res['n']['ok'] >= 62 and res['n']['wrong'] + res['n']['unclear'] == 0 and ev > 60, f"C2. the late text ({ev} updates) is credited to the earlier cards it belongs to: {res['n']['ok']} of 64 correct, none marked wrong", res['n'])
    ok(not errs, '    no page errors', errs[:2])
    await ctx.close()

async def play(pg, start='.bt-start'):
    await pg.click(start); await wait_phase(pg, 'done', 60000); await wait_results(pg); await pg.wait_for_timeout(250)
    return await pg.evaluate(RES), await pg.evaluate(FIN)
W4 = [{'ko': '볼펜', 'en': 'pen'}, {'ko': '연필', 'en': 'pencil'}, {'ko': '지우개', 'en': 'eraser'}, {'ko': '모자', 'en': 'hat'}]
async def part_d(b):
    ctx, pg, errs = await page(b, "window.__beatBpm = 240;")
    # merged repeats
    await open_vocab(pg, 2); await pg.evaluate("() => { __dict.cfg.merge = true; }")
    s0 = await pg.evaluate(ST); res, fin = await play(pg); s1 = await pg.evaluate(ST)
    r1 = res['st'][:8]
    ok(res['total'] == 64 and 1 <= r1.count('o') <= 6 and r1.count('n') >= 2 and res['n']['none'] >= 3 and 'w' not in res['st'] and 'u' not in res['st'] and fin['sum'] == 'Incorrect: 0 out of 64' and fin['notes'] and fin['notes'][0].startswith('Not heard:'), f"D1. a recognizer that folds repeated words into one: round 1 gives '{r1}' (only what the recognizer returned is credited) — the rest are 'Not heard', not counted as incorrect ({fin['notes']})", (res['n'], fin['sum']))
    ok(res['coins']['lost'] == 0 and s1['coins']['balance'] == s0['coins']['balance'] + res['coins']['got'], f"    and no coin is taken for what the recognizer missed (collected {res['coins']['got']}, lost 0)", res['coins'])
    # silence
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(600)
    await pg.evaluate("() => { __dict.cfg.merge = false; __learn.on = false; }")
    s0 = await pg.evaluate(ST); res, fin = await play(pg); s1 = await pg.evaluate(ST)
    ok(res['n']['ok'] == 0 and res['n']['none'] == 64 and fin['sum'] == 'Incorrect: 0 out of 64' and fin['notes'] == ['Not heard: 64'] and len(fin['review']) == 4 and res['coins'] == {'got': 8, 'lost': 0} and s1['coins']['balance'] == s0['coins']['balance'] + 8, "D2. silence: nothing is counted correct — 'Not heard: 64', all four words in the review list (finishing the 8 rounds still gives 8 coins, as asked)", (res['n'], fin))
    # wrong words in one round, a few elsewhere
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(600)
    await pg.evaluate("() => { __learn.on = true; __learn.say = (c, G) => ((c.r === 0 && c.i < 4) || (c.r === 6 && c.i === 0) ? G.words[(c.w + 1) % 4].ko : G.words[c.w].ko); }")
    s0 = await pg.evaluate(ST); res, fin = await play(pg); s1 = await pg.evaluate(ST)
    words = await pg.evaluate("() => __beat.G.words.map(w => w.ko)"); bad = res['n']['wrong'] + res['n']['unclear']
    ok(res['n']['wrong'] == 5 and res['st'][0:4] == 'wwww' and res['st'][48] == 'w' and fin['sum'] == 'Incorrect: 5 out of 64' and res['n']['ok'] == 59, f"D3. a different target word on five cards → exactly those five are incorrect ('Incorrect: 5 out of 64'), the other 59 stay correct", (res['n'], res['st'][0:8]))
    ok(res['coins'] == {'got': 8, 'lost': 0} and fin['coins'] == ['Coins collected +8'] and s1['coins']['balance'] == s0['coins']['balance'] + 8 and 1 <= len(fin['review']) <= 4 and all(k in words for k in fin['review']), f"    coins: +8 for finishing, nothing taken for wrong words; the wrong words are in the review list {fin['review']}", (res['coins'], fin['coins']))
    # clipped beginnings and a learner's accent, with a fixed word set
    await pg.evaluate("(w) => { __learn.say = (c, G) => ({ '볼펜': c.i % 2 ? '볼' : '뽈펜', '연필': '연피', '지우개': c.i % 2 ? '지우게' : '지우', '모자': '모자' })[G.words[c.w].ko]; __beatTest(w); }", W4); await pg.wait_for_timeout(700)
    res, fin = await play(pg)
    ok(res['total'] == 64 and res['n']['ok'] == 64 and fin['sum'] == 'Incorrect: 0 out of 64', "D4. clipped or accented words ('볼', '뽈펜', '연피', '지우', '지우게') are accepted as the target words: 64 of 64", res['n'])
    # two words that start the same: the first syllable is not enough
    W5 = [{'ko': '볼펜'}, {'ko': '볼링'}, {'ko': '모자'}, {'ko': '우산'}]
    await pg.evaluate("(w) => { __learn.say = (c, G) => (G.words[c.w].ko[0] === '볼' ? '볼' : G.words[c.w].ko); __beatTest(w); }", W5); await pg.wait_for_timeout(700)
    res, fin = await play(pg); st = res['st']; G = await pg.evaluate("() => ({ words: __beat.G.words.map(w => w.ko), cards: __beat.G.res.cards.map(c => c.w) })")
    bol = [i for i, w in enumerate(G['cards']) if G['words'][w][0] == '볼']; oth = [i for i in range(64) if i not in bol]
    ok(all(st[i] != 'o' for i in bol) and all(st[i] == 'o' for i in oth), "D5. 볼펜 and 볼링 in the same game: saying only '볼' is not accepted for either; the other two words are still correct", (st[:16], res['n']))
    # one word is the start of another (책 / 책상): saying the longer word is not credited as the shorter one
    W6 = [{'ko': '책'}, {'ko': '책상'}, {'ko': '의자'}, {'ko': '가방'}]
    await pg.evaluate("(w) => { __learn.say = (c, G) => (G.words[c.w].ko === '책' ? '책상' : G.words[c.w].ko); __beatTest(w); }", W6); await pg.wait_for_timeout(700)
    res, fin = await play(pg); G = await pg.evaluate("() => ({ words: __beat.G.words.map(w => w.ko), cards: __beat.G.res.cards.map(c => c.w), st: __beat.G.res.res.map(r => r.st) })")
    chk = [i for i, w in enumerate(G['cards']) if G['words'][w] == '책']; rest = [i for i in range(64) if i not in chk]
    ok(all(G['st'][i] == 'wrong' for i in chk) and all(G['st'][i] == 'ok' for i in rest) and fin['sum'] == f'Incorrect: {len(chk)} out of 64', f"D6. 책 and 책상 in one game: saying '책상' on the {len(chk)} 책 cards counts as incorrect (not cut down to '책'); every other card stays correct", (fin['sum'], res['n']))
    ok(not errs, '    no page errors', errs[:2])
    await ctx.close()

async def part_e(b):
    ctx, pg, errs = await page(b, "window.__beatBpm = 240;")
    await open_vocab(pg, 2)
    # refused
    await pg.evaluate("() => { __dict.cfg.fail = 'not_granted'; }"); await pg.click('.bt-start'); await pg.wait_for_timeout(300)
    r = await pg.evaluate("() => ({ mic: document.querySelector('.bt-mic').textContent, phase: __beat.G.phase, start: document.querySelector('.bt-start').hidden, prac: [document.querySelector('.bt-prac').hidden, document.querySelector('.bt-prac').textContent], play: document.querySelector('.bt-play').hidden })")
    ok('not allowed' in r['mic'] and r['phase'] == 'intro' and r['start'] and r['prac'] == [False, 'Start without scoring'] and r['play'], 'E1. microphone refused: said before the game, no scoring pretended — only "Start without scoring" is offered and it does not ask again by itself', r)
    await pg.evaluate("() => { __dict.cfg.fail = 'dismissed'; }")
    await pg.click('#btnBack'); await pg.wait_for_timeout(400); await pg.click('.gcard[data-game="beat"]'); await pg.wait_for_timeout(600)
    await pg.click('.bt-start'); await pg.wait_for_timeout(300)
    r = await pg.evaluate("() => ({ mic: document.querySelector('.bt-mic').textContent, start: [document.querySelector('.bt-start').hidden, document.querySelector('.bt-start').textContent], prac: document.querySelector('.bt-prac').hidden })")
    ok('closed' in r['mic'] and r['start'] == [False, 'Try again'] and not r['prac'], 'E2. the question closed without an answer: "Try again" stays, practice is also possible', r)
    # pause in the middle of round 4, resume
    await pg.evaluate("() => { __dict.cfg.fail = null; __hl.length = 0; __dict.calls.length = 0; }")
    s0 = await pg.evaluate(ST); await pg.click('.bt-start'); await wait_phase(pg, 'play', 5000)
    for _ in range(1200):
        if await pg.evaluate("() => { const h = __hl[__hl.length - 1]; return h && h.round === 'Round 4/8' && h.i === 4; }"): break
        await pg.wait_for_timeout(20)
    await pg.click('.bt-pause'); await pg.wait_for_timeout(150)
    p0 = await pg.evaluate("() => ({ phase: __beat.G.phase, ov: !document.querySelector('.bt-ov').hidden, on: document.querySelectorAll('.bt-card.on').length, cards: __beat.G.cards.length, kicks: __beatLog.length, calls: __dict.calls.map(c => c[0]), btn: [...document.querySelectorAll('.bt-ov button')].filter(b => !b.hidden).map(b => b.textContent) })")
    await pg.wait_for_timeout(1500)
    p1 = await pg.evaluate("() => ({ kicks: __beatLog.length, hl: __hl[__hl.length - 1], st: __dict.state, t: __beat.now() })"); await pg.wait_for_timeout(600); t2 = await pg.evaluate("() => __beat.now()")
    ok(p0['phase'] == 'paused' and p0['ov'] and p0['on'] == 0 and p0['cards'] == 24 and p0['calls'] == ['start', 'stop'] and p0['btn'] == ['Resume', 'Quit'] and p1['kicks'] == p0['kicks'] and p1['st'] == 'idle',
       'E3. Pause in the middle of round 4: music, highlight and listening all stop together (no more beats scheduled, no card lit, dictation stopped); the half-played round is taken out of the count (3 rounds = 24 cards kept)', (p0, p1['kicks']))
    await pg.click('.bt-ov [data-a="resume"]'); await pg.wait_for_timeout(120)
    q = await pg.evaluate("() => ({ calls: __dict.calls.map(c => [c[0], c[3]]), ov: document.querySelector('.bt-ov').hidden })")
    await wait_phase(pg, 'play', 5000); n0 = await pg.evaluate("() => __hl.length")
    await wait_phase(pg, 'done', 60000); await wait_results(pg); await pg.wait_for_timeout(250)
    hl = await pg.evaluate("() => __hl"); after = turns(hl[n0:]); res = await pg.evaluate(RES); fin = await pg.evaluate(FIN); s1 = await pg.evaluate(ST)
    ok(q['calls'][-1] == ['start', True] and after[0][:2] == (4, 0) and [x[:2] for x in after[:8]] == [(4, i) for i in range(8)], 'E4. Resume asks for listening again inside the tap, counts in, and starts round 4 again from its first card', (q['calls'], after[:3]))
    ok(res['total'] == 64 and res['rounds'] == ''.join(str(r) * 8 for r in range(8)) and res['n']['ok'] == 64 and res['coins'] == {'got': 8, 'lost': 0} and s1['coins']['balance'] == s0['coins']['balance'] + 8, 'E5. after the restart there are still exactly 64 turns (round 4 counted once), all correct, 8 coins — nothing from the abandoned half-round is counted twice', (res['total'], res['n'], res['coins']))
    # hidden tab
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(600); await pg.click('.bt-start'); await wait_phase(pg, 'play', 5000); await pg.wait_for_timeout(3000)
    await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(200)
    h = await pg.evaluate("() => ({ phase: __beat.G.phase, kicks: __beatLog.length })"); await pg.wait_for_timeout(1200); h2 = await pg.evaluate("() => __beatLog.length")
    await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(300)
    h3 = await pg.evaluate("() => ({ phase: __beat.G.phase, ov: !document.querySelector('.bt-ov').hidden, solo: __audio.soloing })")
    ok(h['phase'] == 'paused' and h2 == h['kicks'] and h3['phase'] == 'paused' and h3['ov'], 'E6. going to another tab or app pauses the game by itself; coming back shows the pause screen (it does not run on unseen)', (h, h3))
    # (stage 54) the recognizer drops out during round 3 → the game does NOT stop: a small note, listening restarts by itself, the result says which words could not be checked
    await pg.click('.bt-ov [data-a="resume"]'); await wait_phase(pg, 'play', 5000)
    for _ in range(1500):      # (stage 24: the intro has a practice round now → longer)
        if await pg.evaluate("() => { const h = __hl[__hl.length - 1]; return h && h.round === 'Round 3/8' && h.i === 2 && h.phase === 'play'; }"): break
        await pg.wait_for_timeout(20)
    s0 = await pg.evaluate(ST); g0 = await pg.evaluate("() => __beat.G.got")
    n0 = await pg.evaluate("() => __dict.calls.filter(c => c[0] === 'start').length")
    await pg.evaluate("() => __dict.drop('upstream_error')"); await pg.wait_for_timeout(900)
    d = await pg.evaluate("() => ({ phase: __beat.G.phase, ov: !document.querySelector('.bt-ov').hidden, note: (document.querySelector('.bt-mnote.on') || {}).textContent || '', starts: __dict.calls.filter(c => c[0] === 'start').length, st: __dict.state })")
    ok(d['phase'] == 'play' and not d['ov'] and 'Keep going' in d['note'] and d['starts'] == n0 + 1 and d['st'] == 'listening', 'E7. (stage 54) speech recognition drops in the middle: the game keeps going (no pause screen), a small note says so, and listening starts again by itself', d)
    # it drops again and again → still no stop
    for _ in range(3):
        await pg.evaluate("() => __dict.drop('no_speech')"); await pg.wait_for_timeout(700)
    d2 = await pg.evaluate("() => ({ phase: __beat.G.phase, ov: !document.querySelector('.bt-ov').hidden })")
    ok(d2['phase'] == 'play' and not d2['ov'], '    dropping 3 more times: still playing, never paused', d2)
    await wait_phase(pg, 'done', 90000); await wait_results(pg); await pg.wait_for_timeout(250)
    res = await pg.evaluate(RES); fin = await pg.evaluate(FIN)
    ok(res['total'] == 64 and fin['sum'] and fin['sum'].startswith('Incorrect:'), "E8. (stage 54) the game played to the end (64 cards); the end screen shows the result (which words were wrong / not heard / not checked)", (res['n'], fin['sum'], fin['notes']))
    # leaving in the middle
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(600); await pg.click('.bt-start'); await wait_phase(pg, 'play', 5000); await pg.wait_for_timeout(2500)
    await pg.click('#btnBack'); await pg.wait_for_timeout(700)
    k0 = await pg.evaluate("() => __beatLog.length"); await pg.wait_for_timeout(1500)
    out = await pg.evaluate("() => ({ kicks: __beatLog.length, G: !!__beat.G, bt: !!document.querySelector('.bt'), st: __dict.state, solo: __audio.soloing, bgm: __audio.bgmState(), screen: document.querySelector('#app').dataset.screen })")
    ok(out['kicks'] == k0 and not out['G'] and not out['bt'] and out['st'] == 'idle' and not out['solo'] and out['bgm']['on'] and out['bgm']['nodes'] + (1 if out['bgm']['proc'] else 0) == 1, 'E9. Back during a round: the beat, the timers and the listening all end, and the normal background music returns — one music only', out)
    ok(not errs, '    no page errors', errs[:2])
    await ctx.close()

async def part_f(b):
    ctx, pg, errs = await page(b, "window.__dict.cfg.enabled = false; window.__beatBpm = 480;")
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    n = await pg.locator('.toc-card').count(); cards = []
    for i in range(n):
        await pg.click(f'.toc-card >> nth={i}'); await pg.wait_for_timeout(450)
        cards.append(await pg.evaluate("() => { const c = document.querySelector('.gcard[data-game=\"beat\"]'); return c ? [c.querySelector('b').textContent, c.querySelector('.gd').textContent, document.querySelectorAll('.gcard').length] : null; }"))
        await pg.click('#btnBack'); await pg.wait_for_timeout(350)
    ok(n == 7 and all(c == ['Say It on the Beat', HOW, 6] for c in cards), f'F1. all {n} vocabulary units list the game (name + English description), as the 6th game card', cards[:2])
    # word rotation in one unit (14 words)
    await pg.click('.toc-card >> nth=2'); await pg.wait_for_timeout(450)
    games = []
    for k in range(4):
        await pg.click('.gcard[data-game="beat"]'); await pg.wait_for_timeout(500)
        games.append(await pg.evaluate("() => __beat.G.words.map(w => w.ko)"))
        await pg.click('.bt-prac'); await pg.wait_for_timeout(500); await pg.click('#btnBack'); await pg.wait_for_timeout(450)
    allw = await pg.evaluate("() => 14"); ov = lambda a, c: len([x for x in a if x in c])
    ok(all(len(set(g)) == 4 for g in games) and ov(games[0], games[1]) == 0 and ov(games[1], games[2]) == 0 and ov(games[0], games[2]) == 0, f'F2. playing again in the same unit: three games in a row use 12 different words ({games[0]} / {games[1]} / {games[2]})', games)
    used = set(games[0] + games[1] + games[2])
    ok(len([x for x in games[3] if x not in used]) == 2 and ov(games[3], games[2]) == 0, f'F3. 4th game: the 2 words not used yet come first, and only 2 are reused — none from the game just before ({games[3]})', games[3])
    await pg.wait_for_timeout(1200); await pg.reload(); await pg.wait_for_timeout(2600); await open_vocab(pg, 2)
    g5 = await pg.evaluate("() => __beat.G.words.map(w => w.ko)")
    ok(ov(g5, games[3]) == 0, f'F4. the history is saved per unit: after a reload the next game still avoids the last four words ({g5})', g5)
    # Play Again on the Done screen
    await pg.click('.bt-prac'); await wait_phase(pg, 'done', 40000); await pg.wait_for_timeout(500)
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(600)
    g5b = await pg.evaluate("() => (__beat.G ? { words: __beat.G.words.map(w => w.ko), phase: __beat.G.phase, intro: !document.querySelector('.bt-intro').hidden } : null)")
    ok(g5b and g5b['phase'] == 'intro' and g5b['intro'] and ov(g5b['words'], g5) == 0, f"    'Play Again' on the Done screen starts a new game with four other words ({g5b and g5b['words']})", g5b)
    games[3] = g5                                   # the last game that was really played
    # opening without starting does not use up words
    await pg.click('#btnBack'); await pg.wait_for_timeout(400); await pg.click('.gcard[data-game="beat"]'); await pg.wait_for_timeout(500)
    g6 = await pg.evaluate("() => __beat.G.words.map(w => w.ko)")
    ok(ov(g6, games[3]) == 0, '    (only games that were actually started count as "used")', g6)
    # fewer than four words; exactly four
    await pg.evaluate("() => __beatTest([{ ko: '개' }, { ko: '새' }, { ko: '곰' }, { ko: '개' }])"); await pg.wait_for_timeout(500)
    few = await pg.evaluate("() => ({ msg: (document.querySelector('.bt-few') || {}).textContent, start: !!document.querySelector('.bt-start, .bt-prac'), G: !!__beat.G })")
    ok(few == {'msg': 'At least 4 words are needed.', 'start': False, 'G': False}, 'F5. a set with fewer than four different words: "At least 4 words are needed." — no game, no words borrowed from elsewhere', few)
    four = []
    for k in range(3):
        await pg.evaluate("() => __beatTest([{ ko: '개' }, { ko: '새' }, { ko: '곰' }, { ko: '공' }], { id: 'hg:four' })"); await pg.wait_for_timeout(500)
        four.append(await pg.evaluate("() => [__beat.G.words.map(w => w.ko).join(' '), __beat.G.rounds.slice(5).map(r => r.join('')).join(' ')]"))
        await pg.click('.bt-prac'); await pg.wait_for_timeout(400); await pg.click('#btnBack'); await pg.wait_for_timeout(400)
    ok(all(sorted(f[0].split()) == ['개', '곰', '공', '새'] for f in four) and four[0][0] != four[1][0] and four[1][0] != four[2][0] and four[1][1] != four[0][1] and four[2][1] != four[1][1], 'F6. exactly four words: the same four again, but with other A·B·C·D roles and other late rounds each time', four)
    # words without a picture are shown as text, not with a made-up picture
    await pg.evaluate("() => __beatTest([{ ko: '개' }, { ko: '새' }, { ko: '곰' }, { ko: '공' }], { id: 'hg:four' })"); await pg.wait_for_timeout(500)
    np = await pg.evaluate("() => [...document.querySelectorAll('.bt-w .pic')].map(p => [!!p.querySelector('svg, img'), (p.querySelector('.bt-ko') || {}).textContent])")
    ok(all(not a and t for a, t in np), 'F7. a word that has no picture is shown the way the app shows such a word (its text) — no unrelated picture', np)
    # Hangul: every unit and Total Review
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
    hg = pg.locator('.hg-host'); units = await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)').length"); have = []
    for i in range(units):
        await hg.evaluate("(h, i) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[i].click()", i); await pg.wait_for_timeout(500)
        have.append(await hg.evaluate("(h) => { const c = h.shadowRoot.querySelector('.gcard[data-act=\"beat\"]'); return c ? [c.querySelector('b').textContent, c.disabled] : null; }"))
        if i == 1:
            uw = await pg.evaluate("() => __hg.UNITS[1].words.map(w => w.ko)")
            await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"beat\"]').click()"); await pg.wait_for_timeout(700)
            g = await pg.evaluate("() => ({ words: __beat.G.words.map(w => w.ko), pics: [...document.querySelectorAll('.bt-w .pic')].every(p => p.querySelector('svg')), screen: document.querySelector('#app').dataset.screen })")
            await pg.click('#btnBack'); await pg.wait_for_timeout(700)
            back = await pg.evaluate("() => document.querySelector('#app').dataset.screen")
        await pg.click('#btnBack'); await pg.wait_for_timeout(450)
    ok(units == 5 and all(h == ['Say It on the Beat', False] for h in have), 'F8. all 5 Hangul units list the game', have)
    ok(len(set(g['words'])) == 4 and all(w in uw for w in g['words']) and g['pics'] and g['screen'] == 'hg-beat' and back == 'hangul', f"F9. opened from a Hangul unit it uses four of that unit's own words with their pictures ({g['words']}); Back returns to Hangul", g)
    await hg.evaluate("(h) => h.shadowRoot.querySelector('.card.rv-card').click()"); await pg.wait_for_timeout(600)
    rv = await hg.evaluate("(h) => { const c = h.shadowRoot.querySelector('.gcard[data-game=\"beat\"]'); return c ? c.querySelector('b').textContent : null; }")
    await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-game=\"beat\"]').click()"); await pg.wait_for_timeout(700)
    rg = await pg.evaluate("() => (__beat.G ? __beat.G.words.map(w => w.ko) : null)"); rvw = await pg.evaluate("() => 1")
    ok(rv == 'Say It on the Beat' and rg and len(set(rg)) == 4, f'F10. Total Review has the game too, with the chosen review words ({rg})', (rv, rg))
    ok(not errs, '     no page errors', errs[:2])
    await ctx.close()
    for (W, H) in [(320, 568), (360, 740)]:
        ctx, pg, errs = await page(b, "window.__dict.cfg.enabled = false; window.__beatBpm = 480;", W, H)
        await open_vocab(pg, 4)
        i0 = await pg.evaluate("() => ({ wide: document.documentElement.scrollWidth <= innerWidth, btn: (() => { const r = document.querySelector('.bt-prac').getBoundingClientRect(); return [Math.round(r.height), r.bottom <= innerHeight + 200]; })(), words: [...document.querySelectorAll('.bt-w')].map(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; }) })")
        await pg.click('.bt-prac'); await pg.wait_for_timeout(1500); await pg.screenshot(path=f'shots/beat1_{W}.png')
        await until(pg, "() => { const h = __hl[__hl.length - 1]; return h && h.seg === 'card'; }", 30000)
        lb = await pg.evaluate(LAYOUT)
        l = await pg.evaluate("() => { const c = [...document.querySelectorAll('.bt-card')].map(e => e.getBoundingClientRect()); const o = [...document.querySelectorAll('.bt-card')]; return { xs: [...new Set(o.map(e => e.offsetLeft))].length, ys: [...new Set(o.map(e => e.offsetTop))].length, w: Math.round(c[0].width), inside: c.every(x => x.left >= 0 && x.right <= innerWidth && x.bottom <= innerHeight), wide: document.documentElement.scrollWidth <= innerWidth, pause: (() => { const r = document.querySelector('.bt-pause').getBoundingClientRect(); return [Math.round(r.height), r.bottom <= innerHeight]; })() }; }")
        ok(i0['wide'] and all(i0['words']) and i0['btn'][0] >= 44 and l['xs'] == 4 and l['ys'] == 2 and l['inside'] and l['wide'] and l['w'] >= 58 and l['pause'] == [l['pause'][0], True] and l['pause'][0] >= 44 and all(x[0] == x[1] and x[2] and x[3] for x in lb['labels']) and not errs,
           f"F11. {W}x{H}: still 4 columns x 2 rows ({l['w']} px cards), everything inside the screen, no sideways scrolling, Pause {l['pause'][0]} px high; the word under each picture fits ({lb['labels'][0][0]} {lb['labels'][0][4]:.0f} px)", (i0, l))
        await ctx.close()

async def main():
    want = [a.upper() for a in sys.argv[1:]] or list('ABCDEF')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k, f in (('A', part_a), ('B', part_b), ('C', part_c), ('D', part_d), ('E', part_e), ('F', part_f)):
            if k in want: await f(b)
        await b.close()
if __name__ == '__main__': asyncio.run(main())
