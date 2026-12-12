"""Say It on the Beat: reproduce / check the mid-game stops (stage 22).
   1 audio clock freezes while the context still says 'running' (output device switch, e.g. a headset when the mic opens)
   2 the sound engine makes a new audio context in the middle (revive after a stale clock) → old rhythm line
   3 dictation start never answers (at Start, and at Resume)
   python3 bt_stall.py [1 2 3]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
from beatutil import DICT, wait_phase
import os
U = 'http://127.0.0.1:8766/' + os.environ.get('PAGE', 'index.html')
W4 = [{'ko': '볼펜', 'en': 'pen'}, {'ko': '연필', 'en': 'pencil'}, {'ko': '지우개', 'en': 'eraser'}, {'ko': '모자', 'en': 'hat'}]
FREEZE = """(() => { const d = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime');
  Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { configurable: true, get() { const t = d.get.call(this); if (window.__freezeAt != null && this === window.__frozenCtx) return window.__freezeAt; return t; } });
  window.__freeze = (on) => { if (on) { window.__frozenCtx = window.__lastCtx; window.__freezeAt = d.get.call(window.__lastCtx); } else { window.__freezeAt = null; } };
  const AC = window.AudioContext; window.AudioContext = function (...a) { const c = new AC(...a); window.__lastCtx = c; window.__ctxs = (window.__ctxs || 0) + 1; return c; }; window.AudioContext.prototype = AC.prototype; })();"""
ST = "() => { const G = __beat.G, ov = document.querySelector('.bt-ov'), m = document.querySelector('.ov-m'); return G ? { phase: G.phase, beat: G.beat, round: G.shown, ov: !!ov && !ov.hidden, ovm: m ? m.textContent : '', fin: !!document.querySelector('#view .fin'), snd: (document.querySelector('.bt-snd') || {}).hidden === false } : null; }"
async def page(b):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script(FREEZE); await ctx.add_init_script("window.__beatBpm = 240;")
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
    await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
    await pg.evaluate(f"() => __beatTest({json.dumps(W4, ensure_ascii=False)})"); await pg.wait_for_timeout(1200)
    return ctx, pg, errs
async def watch(pg, sec):
    out = []
    for _ in range(int(sec * 4)):
        out.append(await pg.evaluate(ST)); await pg.wait_for_timeout(250)
    return out
async def one(b):
    ctx, pg, errs = await page(b)
    await pg.click('.bt-start'); await wait_phase(pg, 'play', 8000)
    await pg.wait_for_function("() => __beat.G && __beat.G.beat >= 30", timeout=40000)
    await pg.evaluate("() => __freeze(true)"); t0 = await pg.evaluate(ST)
    w = await watch(pg, 4)
    beats = [x['beat'] for x in w]
    moving = len(set(beats)) > 3
    print('   while frozen:', t0, '→', w[-1], 'distinct beats', len(set(beats)))
    ok(moving or w[-1]['ov'], '1 audio clock frozen (context still "running"): the game keeps its beat or stops with a message — never a silent freeze', (t0, w[-1]))
    await pg.evaluate("() => __freeze(false)")
    if w[-1]['ov']:
        await pg.click('.bt-ov [data-a="resume"]')
    for _ in range(240):
        s = await pg.evaluate(ST)
        if s is None or s['fin'] or s['phase'] == 'done': break
        await pg.wait_for_timeout(250)
    ok(s is None or s['fin'] or s['phase'] == 'done', '  …and the game reaches its end screen', s)
    ok(not errs, '  no page errors', errs[:2]); await ctx.close()
async def two(b):
    ctx, pg, errs = await page(b)
    await pg.click('.bt-start'); await wait_phase(pg, 'play', 8000)
    await pg.wait_for_function("() => __beat.G && __beat.G.beat >= 30", timeout=40000)
    n0 = await pg.evaluate("() => window.__ctxs")
    await pg.evaluate("() => __soundTest && __soundTest.newContext()")      # the engine closes its context and makes a new one (as after a stale clock + tap)
    w = await watch(pg, 4)
    print('   after a new audio context:', w[0], '→', w[-1], 'contexts', n0, '→', await pg.evaluate("() => window.__ctxs"))
    beats = [x['beat'] for x in w]
    ok(len(set(beats)) > 3 or w[-1]['ov'], '2 a new audio context in the middle: the game keeps going (or asks to resume) — no frozen screen', (w[0], w[-1]))
    for _ in range(240):
        s = await pg.evaluate(ST)
        if s is None or s['fin'] or s['phase'] == 'done': break
        if s['ov']: await pg.click('.bt-ov [data-a="resume"]')
        await pg.wait_for_timeout(250)
    ok(s is None or s['fin'] or s['phase'] == 'done', '  …and reaches the end screen', s)
    ok(not errs, '  no page errors', errs[:2]); await ctx.close()
async def three(b):
    ctx, pg, errs = await page(b)
    await pg.evaluate("() => { __dict.api.start = () => new Promise(() => {}); }")      # the microphone question is never answered
    await pg.click('.bt-start'); await pg.wait_for_timeout(13000)
    a = await pg.evaluate("() => [__beat.G.phase, document.querySelector('.bt-mic').textContent, !document.querySelector('.bt-prac').hidden && !document.querySelector('.bt-prac').disabled, !document.querySelector('.bt-start').disabled]")
    print('   start never answered:', a)
    ok(a[0] == 'intro' and (a[2] or a[3]), '3 Start: the microphone never answers → after a while the intro is usable again (Try again / Start without scoring), not stuck on "Waiting"', a)
    ok(not errs, '  no page errors', errs[:2]); await ctx.close()
async def main():
    want = sys.argv[1:] or ['1', '2', '3']
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        if '1' in want: await one(b)
        if '2' in want: await two(b)
        if '3' in want: await three(b)
        await b.close()
asyncio.run(main())
