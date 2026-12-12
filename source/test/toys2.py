"""Every animal (13) and a small phone (320 px): ball +10, chew toy +25, both premium toys +50 — all dragged out of the inventory."""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from match1 import ok
from furn1 import state, put
from toyutil import G, room, play
U = 'http://127.0.0.1:8766/'
TOYS = {'dog': ['dog.duck', 'dog.rope'], 'cat': ['cat.laser', 'cat.fly'], 'hamster': ['ham.maze', 'ham.seed'], 'rabbit': ['rab.carrot', 'rab.ball']}
N = {'dog': 5, 'cat': 4, 'hamster': 2, 'rabbit': 2}
OUT = "() => { const s = document.querySelector('.pr-stage').getBoundingClientRect(); let worst = 0; document.querySelectorAll('.ptoy > svg, .ptoy > i, .ptoy.pt-wire').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > s.width * 0.95) return; worst = Math.max(worst, s.left - r.left, r.right - s.right); }); return worst; }"
async def one(p, sp, nth, vw, vh, shot):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
    await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2600)
    await adopt(pg, sp, nth, 'Yuni')
    S = await state(pg); breed = S['dog']['breed']
    for t in ['ball', 'bone'] + TOYS[sp]: S['owned'][t] = True
    S['dog']['aff'] = 0
    await put(pg, S); await pg.reload(); await pg.wait_for_timeout(2600); await room(pg)
    res = []; fx = [0.72, 0.3, 0.68, 0.4]
    for k, tid in enumerate(['ball', 'bone'] + TOYS[sp]):
        sec, d, pieces, pops = await play(pg, tid, fx[k], shot=(f'toy2_{shot}_{k}' if shot else None), shot_at=(2.6,))
        res.append((tid, round(sec, 1), d and round(d['gain']), pieces))
    g = await pg.evaluate(G)
    good = [r[2] for r in res] == [10, 25, 50, 15] and all(3.0 <= r[1] <= 7.5 and r[3] >= 1 for r in res) and g[3] == 100 and not errs
    ok(good, f'{vw}px {sp}/{breed}: ball +10, chew toy +25, premium +50, +15 (→ 100); each 3–7.5 s', (res, g, errs[:2]))
    await b.close()
async def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'small'
    async with async_playwright() as p:
        if mode == 'small':
            for sp in TOYS: await one(p, sp, N[sp] - 1, 320, 568, sp)
        else:
            for nth in range(N[mode]): await one(p, mode, nth, 390, 844, None)
asyncio.run(main())
