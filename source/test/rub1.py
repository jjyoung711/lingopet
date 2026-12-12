"""Rub to pet (stage 50): affection goes up by the number of rubs, not time. One rub = one stroke on the body (out and back = 2). 5 rubs → +1; taps, holding still, tiny jitter and the empty corner give nothing; progress is kept per pet."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
from toyutil import G, CLOCK, room, rub
U = 'http://127.0.0.1:8766/'
async def st(pg):
    S = await state(pg); return round(S['dog']['aff'], 2), round(S['dog'].get('rub', 0))
CIRCLE = """([turns, r]) => { const dog = document.querySelector('.rm-dog'), s = document.querySelector('.rm-dog .pet-spr').getBoundingClientRect(), cx = s.left + s.width * 0.5, cy = s.top + s.height * 0.55;
  const ev = (t, x, y, b) => dog.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true, button: 0, buttons: b }));
  ev('pointerdown', cx + r, cy, 1); const n = turns * 24; for (let k = 1; k <= n; k++) { window.__adv += 40; const a = k / 24 * 2 * Math.PI; ev('pointermove', cx + r * Math.cos(a), cy + r * Math.sin(a), 1); }
  ev('pointerup', cx + r, cy, 0); }"""
async def fresh(pg, aff=40):
    S = await state(pg); S['dog']['rub'] = 0; S['dog']['aff'] = aff; await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg)
    await pg.evaluate("() => { window.__skipExitSave = false; window.__strokes = 0; }"); await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for W, H in [(390, 844), (1280, 800)]:
            mob = W < 600
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=mob, is_mobile=mob)
            await ctx.add_init_script(INIT); await ctx.add_init_script(CLOCK)
            pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
            await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
            await adopt(pg, 'dog', 0, 'Yuni'); await room(pg); await fresh(pg)
            tag = f'[{W}px] '
            # 1. taps, holding still, tiny jitter → nothing
            for _ in range(6): await pg.click('.rm-dog', force=True); await pg.wait_for_timeout(120)
            await rub(pg, 6000, 500, still=True); await rub(pg, 3000, 100, amp=3)
            ok(await st(pg) == (40, 0), tag + '1. 6 taps, holding still 6 s, and tiny 3 px jitter → no rub counted, affection 40', await st(pg))
            # 2. 4 rubs → not yet; the 5th → +1
            await rub(pg, 800, 200); s4 = await st(pg); a4 = (await pg.evaluate(G))[3]
            await rub(pg, 200, 200); s5 = await st(pg); pop = await pg.evaluate("() => [...document.querySelectorAll('.pt.txt.love b')].map(x => x.textContent).join('|')")
            ok(s4 == (40, 4000) and a4 == 40 and s5 == (41, 0) and '+1 Affection' in pop, tag + '2. 4 rubs → still 40 (4 of 5); 1 more rub → 41, "+1 Affection" shown', (s4, s5, pop[:80]))
            # 3. fast or slow, the count is the same: 10 fast + 10 slow → +4
            await rub(pg, 200, 20); await rub(pg, 2500, 250); s6 = await st(pg)
            ok(s6 == (45, 0), tag + '3. 10 very fast rubs + 10 slow rubs → +4 (41 → 45)', s6)
            # 4. circular rubbing counts each half turn
            await pg.evaluate("() => { window.__strokes = 0; }"); await pg.evaluate(CIRCLE, [2, 22]); n = await pg.evaluate("() => window.__strokes")
            ok(4 <= n <= 5, tag + '4. rubbing in circles: 2 turns → 4–5 rubs', n)
            # 5. the empty corner (transparent) → nothing
            c0 = await st(pg); await rub(pg, 2000, 200, where='corner'); c1 = await st(pg)
            ok(c0 == c1, tag + '5. rubbing the empty corner next to the pet → nothing', (c0, c1))
            # 6. progress kept across reload
            await fresh(pg, 50); await rub(pg, 600, 200); r1 = await st(pg)
            await pg.reload(); await pg.wait_for_timeout(2600); await room(pg); r2 = await st(pg); await rub(pg, 400, 200); r3 = await st(pg)
            ok(r1 == (50, 3000) and r2 == r1 and r3 == (51, 0), tag + '6. 3 rubs, reload → still 3 of 5; 2 more → +1 (50 → 51)', (r1, r2, r3))
            ok(not errs, tag + 'no page errors', errs[:2])
            await ctx.close()
        await b.close()
asyncio.run(main())
