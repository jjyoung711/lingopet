"""Stage 24: Pet Shop — one theme chosen → its items side by side in one grid (name on each card), not one item per row.
   python3 shop24.py [W H]"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
GEO = """(sel) => { const cs = [...document.querySelectorAll(sel)], r = cs.map(c => c.getBoundingClientRect());
  const rows = [...new Set(r.map(b => Math.round(b.top)))];
  return { n: cs.length, rows: rows.length, perRow: rows.map(t => r.filter(b => Math.round(b.top) === t).length), names: cs.map(c => (c.querySelector('.sh-nm') || {}).textContent || ''),
    heads: document.querySelectorAll('.sh-line h4').length, inside: r.every(b => b.left >= 0 && b.right <= innerWidth + 1), art: cs.map(c => { const a = c.querySelector('.tier-art, .dc-prev'); return a ? Math.round(a.getBoundingClientRect().height) : 0; }) }; }"""
async def main():
    nums = [int(a) for a in sys.argv[1:] if a.isdigit()]; W, H = (nums + [390, 844])[:2]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(600)
        await pg.click('#btnPet'); await pg.wait_for_timeout(1500); await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(900)
        await pg.click('.sh-tabs [data-k="furniture"]'); await pg.wait_for_timeout(500)
        a = await pg.evaluate(GEO, '.sh-tier')
        ok(a['heads'] >= 3, f'{W}px All: still one row per kind of furniture ({a["heads"]} kinds)', a['heads'])
        cols = 4 if W >= 700 else 3
        for st in ('gothic', 'modern', 'baroque'):
            await pg.click(f'.sty-chip[data-k="{st}"]'); await pg.wait_for_timeout(500)
            g = await pg.evaluate(GEO, '.sh-one .sh-tier')
            ok(g['n'] >= 3 and g['heads'] == 0 and g['perRow'][0] == min(cols, g['n']) and all(g['names']) and g['inside'] and min(g['art']) >= 80 and len(set(g['art'])) == 1,
               f'{W}px Furniture · {st}: {g["n"]} items side by side ({g["perRow"]} per row), each card says what it is ({", ".join(g["names"])}), bigger pictures ({g["art"][0]} px)', g)
        await pg.click('.sh-tabs [data-k="decor"]'); await pg.wait_for_timeout(500)
        d = await pg.evaluate(GEO, '.sh-one .sh-deco')
        ok(d['n'] >= 1 and d['heads'] == 0 and all(d['names']) and d['inside'], f'{W}px Decor · baroque: wallpaper and floor in one row ({d["names"]})', d)
        await pg.click('.sty-chip[data-k="all"]'); await pg.wait_for_timeout(500)
        e = await pg.evaluate(GEO, '.sh-deco')
        ok(e['heads'] >= 2, f'{W}px Decor · All: the sections are back', e['heads'])
        ok(not errs, f'{W}px    no page errors', errs[:2]); await b.close()
asyncio.run(main())
