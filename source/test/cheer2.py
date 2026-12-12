"""Cheer pass (stage 20): the pet you have now, its own sound when it comes in, one smooth right → left path without hopping.
   · every animal (dog / cat / both hamsters / rabbit, a breed without pose pictures too): picture of this pet only, sound at the entrance
     (dog bark recording, cat meow recording, hamster short squeak, rabbit a short cheer effect — no other animal's sound, no voice)
   · path: from outside right to outside left in about 1.3 s, never stops, no up/down, speed changes smoothly, slower in the middle
   · a pronunciation playing → the cheer waits and starts right after it (motion and sound together, no overlap)
   · once at 5 / 10 / 15, leaving the screen cancels it, clicks go through.   python3 cheer2.py [W H]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
from cheerutil import INIT2
U = 'http://127.0.0.1:8766/index.html'
PETS = [('dog', 0), ('cat', 1), ('hamster', 0), ('hamster', 1), ('rabbit', 0), ('dog', 3)]
async def page(b, sp, nth, W, H):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
    await ctx.add_init_script(FAKE); await ctx.add_init_script(INIT2)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
    await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, sp, nth, 'Bo')
    breed = await pg.evaluate("() => JSON.parse(localStorage['korean-study-guest-v1']).dog.breed")
    # a game screen to pass over (Word Connect of unit 1)
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(3500)
    return ctx, pg, errs, breed
async def hits(pg, k, game='x'):
    await pg.evaluate(f"() => {{ for (let i = 0; i < {k}; i++) __cheer.hit({{ app: 'snu', game: '{game}' }}); }}")
async def run(pg, ms=3200):
    await pg.wait_for_timeout(ms)
    return await pg.evaluate("() => ({ log: __cheerLog.slice(), chs: __chs.filter(x => x.on).slice(), sfx: __sfx.slice(), tts: __tts.map(t => ({ text: t.text, t0: t.t0, t1: t.t1 })) })")
def path(chs):
    xs = [c['l'] for c in chs]; ts = [c['t'] for c in chs]; tops = {c['top'] for c in chs}
    d = [xs[i] - xs[i + 1] for i in range(len(xs) - 1)]
    return xs, ts, tops, d
async def main():
    W, H = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 844)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for sp, nth in PETS:
            ctx, pg, errs, breed = await page(b, sp, nth, W, H)
            await pg.evaluate("() => { __cheerLog.length = 0; __chs.length = 0; __sfx.length = 0; __tts.length = 0; }")
            await hits(pg, 5); R = await run(pg)
            pas = [x for x in R['log'] if x['ev'] == 'pass']; snd = [x for x in R['log'] if x['ev'] == 'sound']
            srcs = {c['src'] for c in R['chs']}
            own = all((f'cheer/{breed}-' in s_) or (f'pets/{breed}.webp' in s_) for s_ in srcs if s_)
            ok(len(pas) == 1 and srcs and own, f'{W}px {breed}: one pass at 5 with this pet\'s own picture only', (len(pas), srcs))
            cheer_sfx = [x for x in R['sfx'] if x.startswith('cheer:')]
            want = {'dog': ('bark', 'yip'), 'cat': ('meow', 'mew'), 'hamster': ('peep',), 'rabbit': ('twinkle',)}[sp]
            ok(len(cheer_sfx) == 1 and any(w in cheer_sfx[0] for w in want) and snd and snd[0]['r'] in ('true', 'True') and not R['tts'],
               f'{W}px {breed}: its own sound at the entrance ({cheer_sfx[0] if cheer_sfx else None}), no spoken voice', (cheer_sfx, snd, R['tts'][:2]))
            xs, ts, tops, d = path(R['chs'])
            dur = ts[-1] - ts[0] if ts else 0
            ws = R['chs'][0]['W'] if R['chs'] else 0
            gw = R['chs'][0]['r'] - R['chs'][0]['l'] if R['chs'] else 0
            mid = [d[i] / max(1, ts[i + 1] - ts[i]) for i in range(len(d)) if abs(xs[i] + gw / 2 - ws / 2) < ws * 0.12]
            edge = [d[i] / max(1, ts[i + 1] - ts[i]) for i in range(len(d)) if xs[i] > ws * 0.85 or xs[i] + gw < ws * 0.15]
            jumps = [abs(d[i + 1] - d[i]) for i in range(len(d) - 1)]
            ok(xs and xs[0] >= ws - 12 and xs[-1] + gw <= max(12, ws * 0.15) and all(x > 0 for x in d) and len(tops) == 1 and 1150 <= dur <= 1500,
               f'{W}px {breed}: from outside right to outside left in {dur} ms, always moving left (never stops), no up/down', (xs[:3], xs[-3:], min(d) if d else None, tops, dur))
            ok(mid and edge and max(mid) < min(edge) and max(jumps) <= max(6, 0.25 * max(d)),
               f'{W}px {breed}: fast in, slower in the middle ({max(mid):.2f} px/ms) than at the edges ({min(edge):.2f}), speed changes smoothly (largest step change {max(jumps)} px)', (mid[:3], edge[:3], max(jumps) if jumps else None))
            pe = {c['pe'] for c in R['chs']}; under = sum(1 for c in R['chs'] if c['under'])
            ok(pe == {'none'} and under == 0, f'{W}px {breed}: the overlay lets taps through (pointer-events none)', (pe, under))
            if (sp, nth) == ('dog', 0):
                # 10 and 15 once each; 6–9 nothing
                await pg.evaluate("() => { __cheerLog.length = 0; }")
                await hits(pg, 3); await pg.wait_for_timeout(1500)
                await hits(pg, 2); await pg.wait_for_timeout(3000); await hits(pg, 5); await pg.wait_for_timeout(3000)
                L = await pg.evaluate("() => __cheerLog.filter(x => x.ev === 'pass').map(x => x.mark)")
                ok(L == [10, 15], f'{W}px    cheers at 10 and 15 once each (nothing in between)', L)
                # a pronunciation is playing → wait, then motion and sound together right after it
                await pg.evaluate("() => { __cheerLog.length = 0; __sfx.length = 0; __tts.length = 0; __chs.length = 0; }")
                await pg.evaluate("() => { __cheer.screen(); for (let i = 0; i < 5; i++) __cheer.hit({ app: 'snu', game: 'merge' }); }")
                await pg.evaluate("() => { __audio.say({ text: '한국어를 열심히 공부하고 있어요 정말 대단해요', lang: 'ko', key: 'long' }); }"); await pg.wait_for_timeout(120)
                await pg.evaluate("() => { __cheer.gate(); }")
                R2 = await run(pg, 6500)
                tt = [t for t in R2['tts'] if t['text'].startswith('한국어')]
                pas = [x for x in R2['log'] if x['ev'] == 'pass']; first_on = R2['chs'][0]['t'] if R2['chs'] else None
                ok(tt and tt[0]['t1'] and pas and pas[0]['t'] >= tt[0]['t1'] - 5 and first_on and first_on >= tt[0]['t1'] - 5 and pas[0]['t'] - tt[0]['t1'] < 300 and any(x['ev'] == 'wait-voice' for x in R2['log']),
                   f'{W}px    a pronunciation was playing: the pet waited and came in {pas and tt and pas[0]["t"] - tt[0]["t1"]} ms after it ended (not over it)', (tt, pas, first_on))
                # leaving in the middle: overlay and sound gone
                await pg.evaluate("() => { __cheer.screen(); __cheerLog.length = 0; for (let i = 0; i < 5; i++) __cheer.hit({ app: 'snu', game: 'x' }); }"); await pg.wait_for_timeout(700)
                await pg.click('#btnBack'); await pg.wait_for_timeout(400)
                g = await pg.evaluate("() => [!!document.getElementById('cheerLayer'), __cheerLog.map(x => x.ev)]")
                ok(not g[0] and 'cut' in g[1], f'{W}px    leaving the game in the middle of a cheer removes it at once (and its sound)', g)
            ok(not errs, f'{W}px {breed}: no page errors', errs[:2])
            await ctx.close()
        await b.close()
asyncio.run(main())
