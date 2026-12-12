"""End-screen coin animation (stage 20).  parts:
   A  8 coins (Say It on the Beat, finished)      B  wallet holds during a game, real balance when leaving
   C  0 coins / coins lost only (Hangul result)    D  many coins: Word Connect (two rounds) and 37 coins (Hangul result)
   E  leaving in the middle of the animation       F  Sound Effects 0, Master 0, Korean voice playing   G  small phones
   python3 coin1.py [A B …]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
from beatutil import DICT, open_vocab, wait_phase
from wc5 import pair, CS
U = 'http://127.0.0.1:8766/index.html'
SAMPLE = """(() => { window.__coinLog = []; window.__cs = []; let last = '';
  const f = () => { const b = document.querySelector('#btnMe b'), host = document.querySelector('.hg-host'), sr = host && host.shadowRoot;
    const n = document.querySelector('.fin-coins .got .fc-n') || (sr && sr.querySelector('.fin-coins .got .fc-n'));
    const k = [b ? b.textContent : '', n ? n.textContent : '', document.querySelectorAll('.fc-fly').length, document.querySelectorAll('.fc-spk').length].join('|');
    if (k !== last) { last = k; window.__cs.push([Math.round(performance.now()), ...k.split('|')]); } requestAnimationFrame(f); }; requestAnimationFrame(f); })();"""
REAL = "() => JSON.parse(localStorage['korean-study-guest-v1']).coins.balance"
CHIP = "() => +document.querySelector('#btnMe b').textContent"
LOGS = "() => ({ cs: __cs.slice(), log: __coinLog.slice(), busy: __coinFx.busy, fly: document.querySelectorAll('.fc-fly, .fc-spk').length })"
async def page(b, init='', W=390, H=844, sp='dog'):
    ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(FAKE); await ctx.add_init_script(DICT); await ctx.add_init_script("window.__dict.cfg.enabled = false; window.__beatBpm = 600;" + init); await ctx.add_init_script(SAMPLE)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
    await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, sp, 1, 'Bo')
    return ctx, pg, errs
async def beat_done(pg, topic=2):
    await open_vocab(pg, topic); await pg.click('.bt-prac'); await wait_phase(pg, 'done', 60000)
def seq(cs, t0, col):
    out = []
    for r in cs:
        if r[0] >= t0 and (not out or out[-1] != r[col]): out.append(r[col])
    return out
async def wait_idle(pg, ms=4000):
    for _ in range(ms // 50):
        if not await pg.evaluate("() => __coinFx.busy"): return True
        await pg.wait_for_timeout(50)
    return False

async def part_a(b):
    ctx, pg, errs = await page(b)
    b0 = await pg.evaluate(REAL)
    t0 = await pg.evaluate("() => performance.now()")
    await beat_done(pg); t_done = await pg.evaluate("() => performance.now()")
    await pg.wait_for_timeout(80)
    lay = await pg.evaluate("""() => { const r = (e) => { const x = e.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top), Math.round(x.right), Math.round(x.bottom)]; };
      const row = document.querySelector('.fin-coins .got'), chip = document.querySelector('#btnMe'); return { row: r(row), chip: r(chip), vh: innerHeight, vw: innerWidth, txt: row.innerText.replace(/\\n/g, ' '), n: document.querySelectorAll('.fin-coins').length,
        order: [...document.querySelector('.fin').children].map(e => e.className || e.tagName).slice(0, 4) }; }""")
    await wait_idle(pg); await pg.wait_for_timeout(200)
    L = await pg.evaluate(LOGS); cs = [r for r in L['cs'] if r[0] >= t_done - 50]
    chip = [int(x) for x in seq(cs, 0, 1)]; got = seq(cs, 0, 2); real = await pg.evaluate(REAL)
    flies = max(int(r[3]) for r in cs); dings = [x for x in L['log'] if x[0] == 'ding']; fin = [x for x in L['log'] if x[0] == 'finale']
    ok(real == b0 + 8, f'A1. finishing the beat game pays 8 coins once (balance {b0} → {real})', (b0, real))
    ok(lay['n'] == 1 and 'Coins collected' in lay['txt'] and lay['row'][3] <= lay['vh'] and lay['chip'][1] >= 0 and lay['chip'][3] <= lay['vh'] and lay['chip'][2] <= lay['vw'], f"A2. the Done screen shows one 'Coins collected' row near the top {lay['order']} and the wallet at the top is on screen (row y {lay['row'][1]}, wallet y {lay['chip'][1]})", lay)
    ok(chip == [b0 + 8], f'A3. (stage 23) the wallet already rose during the game; on the end screen it stays at the saved {b0 + 8} while the coins of this run fly in again: {chip}', chip)
    ok(got == ['0'] + ['+%d' % i for i in range(1, 9)], f"A4. 'Coins collected' goes 0 → +1 → … → +8: {got}", got)
    ok(flies >= 2 and len(dings) == 8 and len(fin) == 1 and dings[0][1] == 1 and all(d[2] < f[2] for d in dings for f in fin), f'A5. 8 coins fly (up to {flies} in the air at once); a "ding" as each one lands (8) and one closing jingle after the last', (len(dings), len(fin)))
    first_fly = next(r[0] for r in cs if int(r[3]) > 0); span = fin[0][2] - first_fly
    ok(900 <= span <= 1500, f'A6. from the first coin to the closing jingle: {span} ms (asked for about 1–1.5 s)', span)
    gaps = [b2[2] - a2[2] for a2, b2 in zip(dings, dings[1:])]
    ok(min(gaps) >= 50, f'A7. the dings are spaced {min(gaps)}–{max(gaps)} ms apart (each ding is 0.18 s) — no pile-up', gaps)
    ok(not L['busy'] and L['fly'] == 0 and await pg.evaluate(CHIP) == real, '    afterwards: no coin or sparkle left on screen, the wallet shows the saved balance', L['fly'])
    await pg.wait_for_timeout(1500); await pg.reload(); await pg.wait_for_timeout(2600)
    r2 = await pg.evaluate(REAL); c2 = await pg.evaluate(CHIP)
    ok(r2 == real and c2 == real and not errs, f'A8. after a reload the balance is still {r2} (nothing paid twice, nothing lost)', (r2, c2, errs[:1]))
    await ctx.close()

async def part_b(b):
    ctx, pg, errs = await page(b)
    b0 = await pg.evaluate(REAL)
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300); await pg.click('.toc-card >> nth=1'); await pg.wait_for_timeout(500)
    await pg.click('.gcard[data-game="connect"]'); await pg.wait_for_timeout(1500)
    for _ in range(12):
        if await pg.evaluate(REAL) >= b0 + 3: break
        await pair(pg)
    await pg.wait_for_timeout(300)
    real = await pg.evaluate(REAL); chip = await pg.evaluate(CHIP)
    ok(real == b0 + 3 and chip == real, f'B1. (stage 23) during a game each coin shows in the wallet at once: {b0} → {chip}', (b0, real, chip))
    await pg.click('#btnBack'); await pg.wait_for_timeout(500)
    chip2 = await pg.evaluate(CHIP); fin = await pg.evaluate("() => document.querySelectorAll('.fin-coins').length")
    ok(chip2 == real and fin == 0 and not errs, f'B2. leaving the game before the end: the wallet shows the real balance ({chip2}); no end-screen animation', (chip2, real))
    await ctx.close()

async def part_c(b):
    ctx, pg, errs = await page(b)
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
    b0 = await pg.evaluate(REAL); await pg.evaluate("() => { __coinLog.length = 0; __hg.testResult(); }"); await pg.wait_for_timeout(1800)
    hg = pg.locator('.hg-host')
    r = await hg.evaluate("(h) => { const f = h.shadowRoot.querySelector('.fin-coins'); return f ? { rows: [...f.querySelectorAll('.fc-row')].map(e => e.innerText.replace(/\\n/g, ' ')), pos: Math.round(f.getBoundingClientRect().top) } : null; }")
    L = await pg.evaluate(LOGS)
    ok(r and r['rows'] == ['Coins collected 0'] and not L['log'] and max(int(x[3]) for x in L['cs']) == 0 and await pg.evaluate(CHIP) == b0, "C1. a result with 0 coins: 'Coins collected 0' only — no flying coins, no coin sounds", (r, L['log']))
    await pg.click('#btnBack'); await pg.wait_for_timeout(600)
    await pg.evaluate("() => { __coinLog.length = 0; const a = __attemptTest({ game: 'hg-letter', cid: 'lost1' }); a.wrong(); const b2 = __attemptTest({ game: 'hg-letter', cid: 'lost2' }); b2.wrong(); }")
    b1 = await pg.evaluate(REAL); await pg.evaluate("() => __hg.testResult()"); await pg.wait_for_timeout(1500)
    r = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('.fin-coins .fc-row')].map(e => e.innerText.replace(/\\n/g, ' '))")
    L = await pg.evaluate(LOGS)
    ok(r == ['Coins collected 0', 'Coins lost −2'] and b1 == b0 - 2 and await pg.evaluate(CHIP) == b1 and not [x for x in L['log'] if x[0] == 'ding'] and not errs, "C2. only coins lost: 'Coins lost −2' is shown on its own line; no coin animation; the wallet shows the real balance", (r, b0, b1))
    await ctx.close()

async def part_d(b):
    ctx, pg, errs = await page(b)
    b0 = await pg.evaluate(REAL)
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300); await pg.click('.toc-card >> nth=1'); await pg.wait_for_timeout(500)
    await pg.click('.gcard[data-game="connect"]'); await pg.wait_for_timeout(1500)
    for rnd in range(3):
        while await pair(pg, 300): pass
        await pg.wait_for_timeout(900)
        nx = pg.locator('.wc-done [data-a="next"]')
        if await nx.count(): await nx.click(); await pg.wait_for_timeout(1500)
        else: break
    await pg.evaluate("() => { __cs.length = 0; }")
    await wait_idle(pg, 5000); await pg.wait_for_timeout(300)
    L = await pg.evaluate(LOGS); real = await pg.evaluate(REAL); gain = real - b0
    tot = await pg.evaluate("() => { const n = document.querySelector('.wc-done .fin-coins .got .fc-n'); return n ? [n.textContent, n.dataset.total] : null; }")
    dings = [x for x in L['log'] if x[0] == 'ding']
    ok(tot and tot[0] == '+%d' % gain and int(tot[1]) == gain and gain >= 11 and len(dings) == 10 and await pg.evaluate(CHIP) == real, f"D1. Word Connect, two rounds: {gain} coins → 10 coins fly (each worth a few), the row ends at exactly {tot and tot[0]} and the wallet at the saved {real}", (tot, gain, len(dings)))
    # 37 coins on the Hangul result
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
    b1 = await pg.evaluate(REAL)
    await pg.evaluate("() => { __coinLog.length = 0; __cs.length = 0; for (let i = 0; i < 37; i++) __attemptTest({ game: 'hg-letter', cid: 'many' + i }).right(); }")
    mid = await pg.evaluate(CHIP)
    await pg.evaluate("() => __hg.testResult()"); await pg.wait_for_timeout(200); await wait_idle(pg, 5000); await pg.wait_for_timeout(300)
    L = await pg.evaluate(LOGS); real = await pg.evaluate(REAL); hg = pg.locator('.hg-host')
    row = await hg.evaluate("(h) => h.shadowRoot.querySelector('.fin-coins .got .fc-n').textContent")
    chip = [int(x) for x in seq(L['cs'], 0, 1)]; dings = [x for x in L['log'] if x[0] == 'ding']
    ok(real == b1 + 37 and mid == real and row == '+37' and len(dings) == 10 and chip == [real], f'D2. 37 coins: the wallet showed them as they came ({b1} → {mid}); on the result 10 coins fly, the wallet stays at the saved balance; the row ends at +37', (chip, row, len(dings)))
    ok(not errs, '    no page errors', errs[:2])
    await ctx.close()

async def part_e(b):
    ctx, pg, errs = await page(b)
    b0 = await pg.evaluate(REAL)
    await beat_done(pg); await pg.wait_for_timeout(650)
    mid = await pg.evaluate("() => ({ busy: __coinFx.busy, fly: document.querySelectorAll('.fc-fly').length, chip: +document.querySelector('#btnMe b').textContent, dings: __coinLog.filter(x => x[0] === 'ding').length })")
    await pg.click('#view .fin [data-a="other"]'); await pg.wait_for_timeout(120)
    a = await pg.evaluate("() => ({ busy: __coinFx.busy, fly: document.querySelectorAll('.fc-fly, .fc-spk').length, chip: +document.querySelector('#btnMe b').textContent, dings: __coinLog.length })")
    await pg.wait_for_timeout(1500); d2 = await pg.evaluate("() => __coinLog.length"); real = await pg.evaluate(REAL)
    ok(mid['busy'] and mid['fly'] >= 1 and mid['chip'] == b0 + 8 and not a['busy'] and a['fly'] == 0 and a['chip'] == real == b0 + 8 and d2 == a['dings'], f"E1. 'Other Games' in the middle of the animation ({mid['dings']} of 8 coins in): coins, sparkles, timers and sounds stop at once; the wallet shows the full saved balance {real}", (mid, a, d2))
    # Play Again during the animation
    await beat_done(pg); await pg.wait_for_timeout(500)
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(150)
    a = await pg.evaluate("() => ({ busy: __coinFx.busy, fly: document.querySelectorAll('.fc-fly, .fc-spk').length, chip: +document.querySelector('#btnMe b').textContent })")
    real = await pg.evaluate(REAL)
    ok(not a['busy'] and a['fly'] == 0 and a['chip'] == real == b0 + 16 and not errs, f"E2. 'Play Again' during the animation works at once and the wallet is exact ({real})", (a, real))
    await ctx.close()

async def part_f(b):
    ctx, pg, errs = await page(b)
    await pg.evaluate("() => { __audio.set({ sfxVol: 0 }); }")
    await beat_done(pg); await wait_idle(pg); L = await pg.evaluate(LOGS)
    flies = max(int(r[3]) for r in L['cs'])
    ok(len(L['log']) == 9 and all(x[1] == 0 for x in L['log']) and flies >= 1, 'F1. Sound Effects 0: the coins still fly, but no coin sound is played', L['log'][:2])
    await pg.evaluate("() => { __audio.set({ sfxVol: 0.8, master: 0 }); __coinLog.length = 0; }")
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(400); await pg.click('.bt-prac'); await wait_phase(pg, 'done', 60000); await wait_idle(pg); L = await pg.evaluate(LOGS)
    ok(len(L['log']) == 9 and all(x[1] == 0 for x in L['log']), 'F2. Master Volume 0: no coin sound either', L['log'][:2])
    await pg.evaluate("() => { __audio.set({ master: 1 }); __coinLog.length = 0; window.__ttsMs = 2500; }")
    await pg.click('#view .fin [data-a="again"]'); await pg.wait_for_timeout(400); await pg.click('.bt-prac'); await wait_phase(pg, 'done', 60000)
    await pg.evaluate("() => __audio.say({ text: '가방', lang: 'ko', key: 'x' })")
    await wait_idle(pg); L = await pg.evaluate(LOGS)
    vs = [x[1] for x in L['log'] if x[0] == 'ding']
    ok(vs and all(v == 0.35 for v in vs) and not errs, f'F3. a Korean word being spoken at the same time: the coin sounds play at 35 % so the word stays clear ({vs[:3]}…)', vs)
    await ctx.close()

async def part_g(b):
    for W, H in [(320, 568), (360, 740)]:
        ctx, pg, errs = await page(b, '', W, H)
        await beat_done(pg, 4); await pg.wait_for_timeout(100)
        lay = await pg.evaluate("""() => { const r = (e) => e.getBoundingClientRect(); const row = r(document.querySelector('.fin-coins .got')), chip = r(document.querySelector('#btnMe .coin')), btn = r(document.querySelector('.fin [data-a="again"]'));
          return { row: [Math.round(row.top), Math.round(row.bottom)], chip: [Math.round(chip.left), Math.round(chip.top), Math.round(chip.right)], btn: Math.round(btn.bottom), vh: innerHeight, vw: innerWidth, wide: document.documentElement.scrollWidth <= innerWidth }; }""")
        await pg.wait_for_timeout(500); await pg.screenshot(path=f'shots/coin1_{W}.png')
        await wait_idle(pg)
        ok(lay['row'][1] <= lay['vh'] and lay['chip'][1] >= 0 and lay['chip'][2] <= lay['vw'] and lay['wide'] and not errs, f"G1. {W}x{H}: the coin row (y {lay['row'][0]}) and the wallet coin at the top (x {lay['chip'][0]}) are both on screen while the coins fly; Play Again ends at y {lay['btn']}", lay)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
        await pg.evaluate("() => { for (let i = 0; i < 6; i++) __attemptTest({ game: 'hg-letter', cid: 'g' + i }).right(); __hg.testResult(); }"); await pg.wait_for_timeout(700)
        hl = await pg.locator('.hg-host').evaluate("(h) => { const f = h.shadowRoot.querySelector('.fin-coins'); const r = f.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), getComputedStyle(f.querySelector('.fc-row')).backgroundColor]; }")
        await pg.screenshot(path=f'shots/coin1_hg_{W}.png'); await wait_idle(pg)
        ok(hl[1] <= H and hl[2] == 'rgb(255, 248, 225)', f'    Hangul result on {W}x{H}: the coin row is on screen and styled the same (y {hl[0]})', hl)
        await ctx.close()

async def main():
    want = [a.upper() for a in sys.argv[1:]] or list('ABCDEFG')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k, f in (('A', part_a), ('B', part_b), ('C', part_c), ('D', part_d), ('E', part_e), ('F', part_f), ('G', part_g)):
            if k in want: await f(b)
        await b.close()
if __name__ == '__main__': asyncio.run(main())
