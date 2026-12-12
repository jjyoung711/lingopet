"""Say It on the Beat (stage 23): speed 1× / 2× chosen on the start screen.
   D  phone: 1× is the default; 2× chosen → the whole game runs twice as fast (music grid, practice 8 counts, cards, Go!),
      a learner who says every word on its beat is scored right at 2×, coins +1 per round, the choice is kept for Play Again
   E  desktop: 2× without scoring, Pause → Resume keeps 2× ('Get ready' 4 counts at 0.5 s), the choice cannot change after Start
   python3 bt8.py [D E]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import ok
from bt7 import page, RUN
from beatutil import wait_phase

GRID = "() => { const r = __beat.G.run; return __beatLog.filter(x => x[0] === 'kick').map(x => x[1] / 1000 - r.aoff - r.t0); }"

async def part_d(b, W=390, H=844):
    ctx, pg, errs = await page(b, W, H)
    st = await pg.evaluate("() => ({ vis: !!document.querySelector('.bt-spd') && getComputedStyle(document.querySelector('.bt-spd')).display !== 'none', on: [...document.querySelectorAll('.bt-spd button')].map(b => b.textContent + ':' + b.getAttribute('aria-checked')), B: __beat.G.B })")
    ok(st['vis'] and st['on'] == ['1×:true', '1.5×:false', '2×:false'] and abs(st['B'] - 1) < 1e-9, f'{W}px D1. the start screen shows 1× / 1.5× / 2×; 1× is chosen at first (one beat a second)', st)
    box = await pg.evaluate("() => { const r = document.querySelector('.bt-spd').getBoundingClientRect(), s = document.querySelector('.bt-start').getBoundingClientRect(); return [r.left, r.right, r.bottom, s.top, innerWidth, [...document.querySelectorAll('.bt-spd button')].map(b => b.getBoundingClientRect().height)]; }")
    ok(box[0] >= 0 and box[1] <= box[4] and box[2] <= box[3] and min(box[5]) >= 40, f'{W}px D1b. the choice fits the screen, sits above Start, buttons are big enough to tap', box)
    await pg.click('.bt-spd [data-s="2"]'); await pg.wait_for_timeout(200)
    st = await pg.evaluate("() => ({ on: [...document.querySelectorAll('.bt-spd button')].map(b => b.getAttribute('aria-checked')), B: __beat.G.B, kv: __beat.spd() })")
    ok(st['on'] == ['false', 'false', 'true'] and abs(st['B'] - 0.5) < 1e-9 and st['kv'] == '2', f'{W}px D2. 2× chosen: half a second a beat, kept for next time', st)
    c0bal = await bal(pg)
    await pg.click('.bt-start'); await wait_phase(pg, 'play', 9000)
    R = await pg.evaluate(RUN); chip = await pg.evaluate("() => document.querySelector('.bt-mode').textContent")
    await pg.wait_for_function("() => __beat.G && __beat.G.beat >= __beat.G.run.c0 + 20", timeout=60000)
    ks = await pg.evaluate(GRID); B = R['B']
    gaps = [ks[i + 1] - ks[i] for i in range(min(40, len(ks) - 1))]
    ok(abs(B - 0.5) < 1e-9 and gaps and max(abs(g - 0.5) for g in gaps) < 0.0025 and '2×' in chip and R['kinds'].startswith('t' * 12 + 'r' * 8 + 'c' * 8),
       f'{W}px D3. at 2× the music runs at 120 beats a minute (kick every {round(sum(gaps) / len(gaps), 4)} s, no gap), same parts; the top shows "2×"', (chip, R['kinds'][:30], gaps[:4]))
    fr = await pg.evaluate("() => __fr"); prac = [f for f in fr if f['seg'] == 'rest']
    pk = sorted({f['beat'] for f in prac}); go = [f for f in fr if f['go']]
    span = (max(f['t'] for f in prac) - min(f['t'] for f in prac)) if prac else 0
    ok(len(pk) == 8 and 3.4 < span < 4.05 and go and go[0]['beat'] == R['c0'] and go[0]['card'] == 0, f'{W}px D4. practice is still 8 counts (now {round(span, 2)} s) with "Go!" on the first card', (pk, go[:1]))
    await wait_phase(pg, 'done', 120000)
    await pg.wait_for_function("() => !document.querySelector('.bt-wait')", timeout=20000)
    j = await pg.evaluate("() => { const j = __beat.judge(); return j.res.map(x => x.st); }")
    from collections import Counter
    cnt = Counter(j); got = await pg.evaluate("() => __beat.G.got")
    ok(len(j) == 64 and cnt['ok'] >= 62, f'{W}px D5. a learner who says each word on its beat at 2×: {cnt["ok"]}/64 right', dict(cnt))
    ok(got == 8 and await bal(pg) >= c0bal + 8, f'{W}px D6. 8 rounds → +8 coins at 2×', (got, c0bal, await bal(pg)))
    await pg.click('.fin [data-a="again"]'); await pg.wait_for_timeout(1500)
    st = await pg.evaluate("() => ({ on: [...document.querySelectorAll('.bt-spd button')].map(b => b.getAttribute('aria-checked')), B: __beat.G.B })")
    ok(st['on'] == ['false', 'false', 'true'] and abs(st['B'] - 0.5) < 1e-9, f'{W}px D7. Play Again: 2× is still chosen', st)
    await pg.click('.bt-spd [data-s="1"]'); await pg.wait_for_timeout(200)
    st = await pg.evaluate("() => ({ B: __beat.G.B, kv: __beat.spd() })")
    ok(abs(st['B'] - 1) < 1e-9 and st['kv'] == '1', f'{W}px D8. back to 1×: one beat a second again', st)
    await pg.click('.bt-spd [data-s="1.5"]'); await pg.wait_for_timeout(200)
    st = await pg.evaluate("() => ({ B: __beat.G.B, kv: __beat.spd(), on: [...document.querySelectorAll('.bt-spd button')].map(b => b.getAttribute('aria-checked')) })")
    ok(abs(st['B'] - 2 / 3) < 1e-9 and st['kv'] == '1.5' and st['on'] == ['false', 'true', 'false'], f'{W}px D9. 1.5×: {st["B"]:.3f} s a beat (90 beats a minute), kept for next time', st)
    ok(not errs, f'{W}px    no page errors', errs[:2]); await ctx.close()

async def part_e(b, W=1280, H=860):
    ctx, pg, errs = await page(b, W, H, dict_on=False)
    await pg.click('.bt-spd [data-s="2"]'); await pg.wait_for_timeout(200)
    await pg.click('.bt-prac'); await wait_phase(pg, 'play', 9000)
    await pg.evaluate("() => document.querySelector('.bt-spd [data-s=\"1\"]').click()"); await pg.wait_for_timeout(100)
    B1 = await pg.evaluate("() => __beat.G.B")
    ok(abs(B1 - 0.5) < 1e-9, f'{W}px E1. after Start the speed does not change (2× stays)', B1)
    await pg.wait_for_function("() => __beat.G && __beat.G.beat >= __beat.G.run.c0 + 3", timeout=60000)
    await pg.evaluate("() => __beat.pause('user')"); await pg.wait_for_timeout(600)
    await pg.evaluate("() => { __fr.length = 0; __beatLog.length = 0; }")
    await pg.click('.bt-ov [data-a="resume"]'); await wait_phase(pg, 'play', 9000)
    R = await pg.evaluate(RUN)
    await pg.wait_for_function("() => __beat.G && __beat.G.beat >= __beat.G.run.c0 + 6", timeout=30000)
    fr = await pg.evaluate("() => __fr"); lead = [f for f in fr if f['seg'] == 'lead' and f['beat'] >= 0]
    ks = await pg.evaluate(GRID); gaps = [ks[i + 1] - ks[i] for i in range(min(10, len(ks) - 1))]
    lb = sorted({f['beat'] for f in lead}); span = (max(f['t'] for f in lead) - min(f['t'] for f in lead)) if lead else 0
    go = [f for f in fr if f['go']]
    ok(R['kinds'].startswith('l' * 4 + 'c') and len(lb) == 4 and 1.4 < span < 2.05 and gaps and max(abs(g - 0.5) for g in gaps) < 0.0025 and go and go[0]['card'] == 0,
       f'{W}px E2. Pause → Resume at 2×: "Get ready" 4 counts in {round(span, 2)} s, music still 0.5 s a beat, "Go!" with the first card', (R['kinds'][:8], lb, gaps[:3]))
    ok(not errs, f'{W}px    no page errors', errs[:2]); await ctx.close()

async def main():
    parts = [a for a in sys.argv[1:] if a in 'DE'] or ['D', 'E']
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        if 'D' in parts: await part_d(b)
        if 'E' in parts: await part_e(b)
        await b.close()
asyncio.run(main())
