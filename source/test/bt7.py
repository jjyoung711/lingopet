"""Say It on the Beat (stage 22): practice 8 beats, Go!, music grid, coins during the game.
   A  first game: 'Practice!' + 'Feel the beat. Start after 8 counts.' + 1-2-3-4 / 1-2-3-4 with the current beat, 'Ready?' on the 8th,
      'Go!' on the first card in the same frame as the first card lights up and on the first round beat of the music; nothing said in practice counts
   B  the music: a kick on every beat with no gap from practice into round 1, every sound on the 1/16 grid of the beats, first beat of a bar stronger,
      fills only at the end of a section, the speaking part is sparser; coins +1 at the end of each round during the game
   C  Play Again: the same practice again; Pause → Resume: 'Get ready' 1-2-3-4, 'Ready?', 'Go!' with the round's first card
   python3 bt7.py [A B C] [W H]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import ok
from fakevoice import FAKE
from beatutil import DICT, wait_phase
U = 'http://127.0.0.1:8766/index.html'
W4 = [{'ko': '볼펜', 'en': 'pen'}, {'ko': '연필', 'en': 'pencil'}, {'ko': '지우개', 'en': 'eraser'}, {'ko': '모자', 'en': 'hat'}]
SAMPLER = """(() => { window.__fr = []; const f = () => { const G = window.__beat && __beat.G, pr = document.querySelector('.bt-pr');
  if (G && G.run && pr) { const on = document.querySelector('.bt-card.on'), go = document.querySelector('.bt-go');
    window.__fr.push({ t: performance.now() / 1000, beat: G.beat, seg: document.querySelector('.bt').dataset.seg, pr: !pr.hidden, title: pr.querySelector('.pr-t').textContent, sub: pr.querySelector('.pr-s').textContent,
      nums: [...pr.querySelectorAll('.pr-n i')].map(i => i.textContent).join(''), groups: pr.querySelectorAll('.pr-n .g').length, cur: [...pr.querySelectorAll('.pr-n i')].findIndex(i => i.classList.contains('on')),
      go: go.classList.contains('on'), card: on ? +on.dataset.i : -1, round: document.querySelector('.bt-round').textContent, dots: getComputedStyle(document.querySelector('.bt-dots')).visibility }); }
  requestAnimationFrame(f); }; requestAnimationFrame(f); })();"""
async def page(b, W, H, bpm=60, dict_on=True):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
    await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script(SAMPLER); await ctx.add_init_script(f"window.__beatBpm = {bpm};")
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
    await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
    if not dict_on: await pg.evaluate("() => { __dict.cfg.enabled = false; }")      # no speech recognition here → the game starts without scoring
    await pg.evaluate(f"() => __beatTest({json.dumps(W4, ensure_ascii=False)})"); await pg.wait_for_timeout(1200)
    return ctx, pg, errs
RUN = "() => { const G = __beat.G, r = G && G.run; return r ? { t0: r.t0, lat: r.lat, aoff: r.aoff, B: G.B, c0: r.c0, kinds: r.beats.map(b => b.kind[0]).join(''), n: r.n } : null; }"
async def part_a(b, W, H):
    ctx, pg, errs = await page(b, W, H)
    # a learner who speaks during practice: says the first card's word on practice beats 5–8, then nothing on card 1
    await pg.evaluate("""() => { window.__learn.say = (c, G) => (c.r === 0 && c.i === 0 ? null : G.words[c.w].ko);
      const iv = setInterval(() => { const G = __beat.G, r = G && G.run; if (!r || G.phase !== 'play') return; if (G.beat >= r.c0 - 4 && G.beat < r.c0 && !window['__p' + G.beat]) { window['__p' + G.beat] = 1; __dict.hear(G.words[G.rounds[0][0]].ko); } }, 20); }""")
    await pg.click('.bt-start'); await wait_phase(pg, 'play', 9000)
    R = await pg.evaluate(RUN)
    await pg.wait_for_function("() => __beat.G && __beat.G.shown >= 1", timeout=60000)
    fr = await pg.evaluate("() => __fr"); bl = await pg.evaluate("() => __beatLog.slice()")
    c0 = R['c0']; prac = [f for f in fr if f['seg'] == 'rest']; ks = sorted({f['beat'] for f in prac})
    titles = {k: {f['title'] for f in prac if f['beat'] == k} for k in ks}
    ok(R['kinds'].startswith('t' * 12 + 'r' * 8 + 'c' * 8) and len(ks) == 8 and all(f['pr'] for f in prac) and {f['sub'] for f in prac} == {'Feel the beat. Start after 8 counts.'} and {f['nums'] for f in prac} == {'12345678'} and {f['groups'] for f in prac} == {1},
       f'{W}px A1. after the word intro: 8 counted beats with "Practice!", "Feel the beat. Start after 8 counts." and 1 2 3 4 5 6 7 8 (stage 24: one row)', (R['kinds'][:30], ks, {f['sub'] for f in prac}))
    curs = [(f['beat'] - ks[0], f['cur']) for f in prac]
    ok(all(c == k for k, c in curs) and all(titles[k] == {'Practice!'} for k in ks[:7]) and titles[ks[7]] == {'Ready?'} and all(f['dots'] == 'hidden' and f['card'] == -1 and f['round'] == 'Practice' for f in prac),
       f'{W}px A2. the highlighted number is always the current practice beat; "Ready?" on the 8th; no card lit, top says "Practice"', ({k: titles[k] for k in ks}, curs[:3]))
    # stage 27: no practice round — the count is followed straight by round 1 (the gaps between rounds are the practice)
    ok(not any(f['seg'] == 'pcard' for f in fr) and R['kinds'][20] == 'c', f'{W}px A2b. (stage 27) no extra practice round: round 1 comes right after the 8 counted beats', R['kinds'][:24])
    go = [f for f in fr if f['go']]
    first_go = go[0] if go else None; first_card = next((f for f in fr if f['card'] == 0 and f['seg'] == 'card'), None)
    beat_c0 = R['t0'] + c0 * R['B'] + R['lat']                          # when the first round beat is heard (page clock)
    crash = [x[1] / 1000 - R['aoff'] for x in bl if x[0] == 'crash']; cr = min((c for c in crash if abs(c - (R['t0'] + c0 * R['B'])) < 0.05), default=None)
    ok(first_go and first_card and abs(first_go['t'] - first_card['t']) < 0.002 and first_go['beat'] == c0 and not first_go['pr'] and abs(first_go['t'] - beat_c0) < 0.04 and cr is not None,
       f'{W}px A3. "Go!" appears in the same frame as the first card lights up ({first_go and round((first_go["t"] - beat_c0) * 1000)} ms from the heard first beat; the crash of round 1 is on that beat), practice box gone', (first_go, first_card and first_card['t'], beat_c0, cr))
    await pg.evaluate("() => { __learn.on = false; }")
    await pg.evaluate("() => __beat.pause('user')"); await pg.wait_for_timeout(300); await pg.click('.bt-ov [data-a="quit"]'); await pg.wait_for_timeout(500)
    # judge the cards of round 1 that were played: card 1 got nothing (what was said in practice is not its answer)
    ok(not errs, f'{W}px    no page errors', errs[:2]); await ctx.close()
    # scoring at the real tempo: the first card's word said on practice beats 5–8 and once more half a beat before card 1 (it arrives after card 1's beat); nothing on card 1
    ctx, pg, errs = await page(b, W, H)
    await pg.evaluate("""() => { window.__learn.say = (c, G) => (c.r === 0 && c.i === 0 ? null : G.words[c.w].ko);
      setInterval(() => { const G = __beat.G, r = G && G.run; if (!r || G.phase !== 'play') return; const w = G.words[G.rounds[0][0]].ko, t = performance.now() / 1000;
        if (G.beat >= r.c0 - 4 && G.beat < r.c0 && !window['__p' + G.beat]) { window['__p' + G.beat] = 1; __dict.hear(w); }
        if (!window.__ph && t >= r.t0 + (r.c0 - 0.5) * G.B) { window.__ph = 1; __dict.hear(w); } }, 10); }""")
    await pg.click('.bt-start'); await wait_phase(pg, 'play', 9000)
    await pg.wait_for_function("() => __beat.G && __beat.G.run && __beat.G.beat >= __beat.G.run.c0 + 8 + 3", timeout=60000); await pg.wait_for_timeout(600)
    mk = await pg.evaluate("() => { const j = __beat.judge(); return j.cards.map((c, k) => [c.r, c.i, j.res[k].st]).filter(x => x[0] === 0).map(x => x[2] === 'ok'); }")
    said = await pg.evaluate("() => __dict.heard.length")
    ok(not mk[0] and sum(mk[1:]) >= 6, f'{W}px A4. 5 times the first word during practice (the last one half a beat before the first card) → not counted: card 1 has no check mark, the others of round 1 do ({mk})', (mk, said))
    ok(not errs, f'{W}px    no page errors', errs[:2]); await ctx.close()
async def part_b(b, W, H):
    ctx, pg, errs = await page(b, W, H, 60, False)
    b0 = await bal(pg)
    await pg.click('.bt-prac'); await wait_phase(pg, 'play', 9000)
    R = await pg.evaluate(RUN)
    await pg.wait_for_function("() => __beat.G && __beat.G.beat >= __beat.G.run.c0 + 8 + 2", timeout=60000)
    b1 = await bal(pg); chip = await pg.evaluate("() => +document.querySelector('#btnMe').innerText.replace(/[^0-9]/g, '')")
    await pg.wait_for_function("() => __beat.G && __beat.G.beat >= __beat.G.run.c0 + 24 + 2", timeout=60000)      # round 2 = 8 cards after the 8-beat gap
    b2 = await bal(pg)
    bl = await pg.evaluate("() => __beatLog.slice()"); R2 = await pg.evaluate(RUN)
    await pg.evaluate("() => __beat.pause('user')"); await pg.wait_for_timeout(200)
    ok(b1 == b0 + 1 and chip == b1 and b2 == b0 + 2, f'{W}px B1. coins come during the game: round 1 done → {b0} → {b1} (the wallet shows it at once: {chip}), round 2 → {b2}', (b0, b1, chip, b2))
    B = R['B']; base = R['t0'] + R['aoff']
    ev = [(k, x / 1000 - base) for k, x in bl]
    nb = R['c0'] + 24
    # (stage 24: the two clocks may drift by a few ms a minute; it is followed slowly, so judge each sound against the kick of its own beat)
    K = sorted(t for k, t in ev if k == 'kick')
    kt = [t for t in K if t < nb * B - 0.05]; dk = [y - x for x, y in zip(kt, kt[1:])]
    kicks = list(range(len(kt))) if kt and abs(kt[0]) < 0.01 and all(abs(d - B) < 0.005 for d in dk) else []
    import bisect
    def off(t): i = max(0, bisect.bisect_right(K, t + 0.001) - 1); return t - K[i]
    grid = max(abs(off(t) / (B / 8) - round(off(t) / (B / 8))) * (B / 8) for k, t in ev if K and t >= K[0] - 0.001)
    ok(kicks == list(range(nb)), f'{W}px B2. a kick on every one of the first {nb} beats — word intro → practice → round 1 → gap → round 2 without a missing or extra beat', [i for i in range(nb) if i not in kicks][:5])
    ok(grid < 0.003, f'{W}px B3. every sound sits on the 1/32 grid of the beat (largest error {grid * 1000:.1f} ms) — no drift', grid)
    kinds = R['kinds']
    bi = lambda t: bisect.bisect_right(K, t + 0.002) - 1      # beat of a sound = the last kick at or before it
    per = lambda seg: [k for k, t in ev if 0 <= bi(t) < nb and kinds[min(len(kinds) - 1, bi(t))] == seg]      # (the log keeps whole ms: +0.01 beat so a sound on a beat start is not taken for the beat before)
    from collections import Counter
    cc, cg = Counter(per('c')), Counter(per('g'))
    nc, ng = kinds[:nb].count('c'), kinds[:nb].count('g')
    ok(cc['stab'] / nc < cg['stab'] / ng and cc['bass'] / nc < cg['bass'] / ng and cc['shaker'] == 0 and (cc['snare'] + cc['tom']) == 0,
       f'{W}px B4. the speaking beats are sparser (per beat: chords {cc["stab"] / nc:.2f} vs {cg["stab"] / ng:.2f} between rounds, bass {cc["bass"] / nc:.2f} vs {cg["bass"] / ng:.2f}, no fills while speaking)', (dict(cc), dict(cg)))
    fills = sorted({bi(t) for k, t in ev if k == 'tom'})
    ok(fills and all(kinds[i] in 'tgrl' and (i + 1 >= len(kinds) or kinds[i + 1] != kinds[i]) for i in fills), f'{W}px B5. fills only on the last beat of a section (beats {fills})', fills)
    ok(not errs, f'{W}px    no page errors', errs[:2]); await ctx.close()
async def part_c(b, W, H):
    ctx, pg, errs = await page(b, W, H, 240, False)
    await pg.click('.bt-prac'); await wait_phase(pg, 'done', 120000); await pg.wait_for_timeout(1500)
    await pg.evaluate("() => { __fr.length = 0; }")
    await pg.click('.fin [data-a="again"]'); await pg.wait_for_timeout(1500); await pg.click('.bt-prac'); await wait_phase(pg, 'play', 9000)
    await pg.wait_for_function("() => __beat.G && __beat.G.shown >= 1 && __beat.G.beat > __beat.G.run.c0 + 2", timeout=60000)
    fr = await pg.evaluate("() => __fr")
    prac = [f for f in fr if f['seg'] == 'rest']; go = [f for f in fr if f['go']]
    ok(len({f['beat'] for f in prac}) == 8 and go and go[0]['card'] == 0, f'{W}px C1. Play Again: the same 8 practice beats and "Go!" on the first card', (len({f["beat"] for f in prac}), go[:1]))
    # pause in round 2 → resume: 4 counts, then Go! with the first card of round 2
    await pg.wait_for_function("() => __beat.G && __beat.G.shown >= 1 && __beat.G.run && __beat.G.beat >= __beat.G.run.c0 + 8 + 3", timeout=60000)
    await pg.evaluate("() => { __beat.pause('user'); __fr.length = 0; }"); await pg.wait_for_timeout(300)
    await pg.click('.bt-ov [data-a="resume"]'); await wait_phase(pg, 'play', 6000)
    await pg.wait_for_function("() => __beat.G && __beat.G.run && __beat.G.beat >= __beat.G.run.c0 + 1", timeout=30000)
    fr = await pg.evaluate("() => __fr"); R = await pg.evaluate(RUN)
    lead = [f for f in fr if f['seg'] == 'lead' and f['beat'] >= 0]; ks = sorted({f['beat'] for f in lead}); go = [f for f in fr if f['go']]
    ok(R['kinds'].startswith('llllcccccccc') and len(ks) == 4 and {f['nums'] for f in lead} == {'1234'} and {f['title'] for f in lead if f['beat'] == ks[-1]} == {'Ready?'} and {f['title'] for f in lead if f['beat'] < ks[-1]} == {'Get ready'} and go and go[0]['card'] == 0 and go[0]['round'].startswith('Round 2'),
       f'{W}px C2. Resume: "Get ready" 1 2 3 4, "Ready?" on the 4th, then "Go!" with the first card of round 2 (no second practice)', (R['kinds'][:14], ks, go[:1]))
    ok(not errs, f'{W}px    no page errors', errs[:2]); await ctx.close()
async def main():
    args = [a for a in sys.argv[1:] if not a.isdigit()]; nums = [int(a) for a in sys.argv[1:] if a.isdigit()]
    W, H = (nums[0], nums[1]) if len(nums) == 2 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k, f in (('A', part_a), ('B', part_b), ('C', part_c)):
            if not args or k in args: await f(b, W, H)
        await b.close()
if __name__ == '__main__': asyncio.run(main())
