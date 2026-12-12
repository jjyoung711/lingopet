"""162: first open of the day → 7-Day Streak card pops up, the days done so far light up one by one (fire),
my pet appears with pom-poms + 파이팅!, then it all goes away by itself. Once a day; not on the adoption day; tap closes it."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt
from furn1 import state, put
U = 'http://127.0.0.1:8766/index.html'
FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
DAY = "(d) => { const x = new Date(Date.now() - d * 864e5); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }"
async def setday(pg, n, last_ago, seen_ago):
    S = await state(pg); last = await pg.evaluate(DAY, last_ago); seen = await pg.evaluate(DAY, seen_ago)
    S['streak'] = {'n': n, 'last': last if n else '', 'days': [last] if n else [], 'rewards': []}
    S.setdefault('hangul', {}).setdefault('kv', {})['sk:hello'] = seen
    await put(pg, S); await pg.evaluate("() => sessionStorage.setItem('kd-splash', '1')")
async def watch(pg, ms=9000):
    """sample the overlay every 100 ms: lit count, cheer shown, pet picture, gone"""
    out = []; t = 0
    while t < ms:
        s = await pg.evaluate("""() => { const e = document.querySelector('.skh'); if (!e) return null; const p = e.querySelector('.skh-pet > *'), c = e.querySelector('.skh-cheer'), r = e.querySelector('.skh-card').getBoundingClientRect();
          return { lit: e.querySelectorAll('li.lit').length, done: e.querySelectorAll('li.done').length, cheer: e.classList.contains('cheer'), op: +getComputedStyle(c).opacity, pet: p ? [Math.round(p.getBoundingClientRect().width), Math.round(p.getBoundingClientRect().height), getComputedStyle(p).backgroundImage.slice(0, 40)] : null,
            go: e.querySelector('.skh-go').textContent, card: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], vw: innerWidth, vh: innerHeight, sub: e.querySelector('.skh-sub').textContent, out: e.classList.contains('out') }; }""")
        out.append((t, s));
        if t > 1000 and s is None: break
        await pg.wait_for_timeout(100); t += 100
    return out
async def run(b, W, H, n, shots=True, tag=''):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=True, is_mobile=W < 700)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(U); await pg.wait_for_timeout(2200); await adopt(pg, 'dog', 1, 'Max'); await pg.wait_for_timeout(800)
    a0 = await pg.locator('.skh').count()
    await setday(pg, n, 1, 1); await pg.reload()
    seq = []; t = 0; shot = {}
    for _ in range(110):
        s = await pg.evaluate("() => { const e = document.querySelector('.skh'); return e ? [e.querySelectorAll('li.lit').length, e.classList.contains('cheer'), e.classList.contains('out')] : null; }")
        seq.append((t, s))
        if shots and s and s[0] == min(2, n) and 'a' not in shot: shot['a'] = 1; await pg.screenshot(path=f'/home/claude/hub/test/shots/skh_{tag}{W}x{H}_a.png')
        if shots and s and s[1] and 'b' not in shot: await pg.wait_for_timeout(700); shot['b'] = 1; await pg.screenshot(path=f'/home/claude/hub/test/shots/skh_{tag}{W}x{H}_b.png')
        if t > 3000 and s is None: break
        await pg.wait_for_timeout(100); t += 100 if 'b' not in shot or shot['b'] != 1 else 100
    lit_t = []
    for k in range(1, n + 1):
        f = [x[0] for x in seq if x[1] and x[1][0] >= k]; lit_t.append(f[0] if f else None)
    ch = [x[0] for x in seq if x[1] and x[1][1]]; gone = [x[0] for x in seq if x[0] > 1000 and x[1] is None]
    first = [x[0] for x in seq if x[1]]
    info = await pg.evaluate("() => window.__skHello")
    sfx = await pg.evaluate("() => (window.__sfx || []).filter(x => x === 'flame').length")
    print(f'   {W}x{H} n={n}: shown at {first[:1]} lit at {lit_t} cheer at {ch[:1]} gone at {gone[:1]} pet {info and info.get("pet")} flame sounds {sfx}')
    ok(a0 == 0, f'{W}x{H}: not on the adoption day', a0)
    ok(first and all(x is not None for x in lit_t) and lit_t == sorted(lit_t) and len(set(lit_t)) == n and ch and gone and (not n or ch[0] > lit_t[-1]) and gone[0] > ch[0] + 1200,
       f'   n={n}: card pops → {n} day(s) light up one after another → 파이팅! → gone by itself', (first[:1], lit_t, ch[:1], gone[:1]))
    ok(info and info['pet'].startswith('golden:pom'), '   my pet (golden) holding pom-poms', info and info['pet'])
    await pg.reload(); await pg.wait_for_timeout(3500); again = await pg.locator('.skh').count()
    ok(again == 0, '   same day again → no card', again)
    # tap closes early
    await setday(pg, n, 1, 1); await pg.reload(); await pg.wait_for_selector('.skh', timeout=6000); await pg.wait_for_timeout(600)
    await pg.mouse.click(W // 2, H // 2); await pg.wait_for_timeout(450)
    ok(await pg.locator('.skh').count() == 0, '   a tap closes it at once')
    ok(not errs, '   no errors', errs)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        sizes = [(390, 844, 3), (320, 640, 6), (390, 844, 0)] if len(sys.argv) < 2 else [tuple(int(x) for x in a.split('x')) for a in sys.argv[1:]]
        for W, H, n in sizes: await run(b, W, H, n, tag=f'n{n}_')
        # yesterday missed → streak back to 0, still shows (Start Day 1)
        print('FAILS:', FAILS)
        await b.close()
asyncio.run(main())
