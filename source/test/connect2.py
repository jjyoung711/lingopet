"""Word Connect: every unit and round at several screen sizes; wide screens; voice/sfx order and no queued sounds."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok, U
from connect1 import FAKE, BOARD, CORE
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        bad = []
        for (W, H) in [(320, 568), (360, 640), (390, 844), (430, 932), (1280, 800)]:
            ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=1, has_touch=W < 800, is_mobile=W < 800)
            await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300); await adopt(pg, 'cat', 0, 'Mimi')
            out = []
            for ui, uid in enumerate(U):
                await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(350)
                await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250)
                await pg.click(f'.toc-card >> nth={ui}'); await pg.wait_for_timeout(350); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(1500)
                B = await pg.evaluate(BOARD)
                if (W, uid) in ((390, '3-1'), (320, '1-2')): await pg.screenshot(path=f'shots/cp_{W}_{uid}.png')
                g = await pg.evaluate("""() => { const b = document.querySelector('.wc-board').getBoundingClientRect(); const cs = [...document.querySelectorAll('.wc-card')].map(e => { const r = e.getBoundingClientRect(), t = e.querySelector('.wc-txt'), tl = e.querySelector('.wc-tile'), pc = e.querySelector('.wc-pic'); return { r: [r.left, r.top, r.right, r.bottom], ow: t.scrollWidth - t.clientWidth, oh: tl.scrollHeight - tl.clientHeight, fs: parseFloat(t.style.fontSize), txt: t.textContent, ph: pc ? pc.offsetHeight : -1 }; });
                  const btn = document.querySelector('.wc-btns').getBoundingClientRect(); return { b: [b.left, b.top, b.right, b.bottom], cs, btn: btn.bottom, vh: innerHeight, vw: innerWidth }; }""")
                cs = g['cs']; bd = g['b']
                gap = min(min(c['r'][0] - bd[0], bd[2] - c['r'][2], c['r'][1] - bd[1], bd[3] - c['r'][3]) for c in cs)
                ov = any(a['r'][0] < c['r'][2] - .5 and c['r'][0] < a['r'][2] - .5 and a['r'][1] < c['r'][3] - .5 and c['r'][1] < a['r'][3] - .5 for i, a in enumerate(cs) for c in cs[i + 1:])
                clip = [(c['txt'], c['ow'], c['oh']) for c in cs if c['ow'] > 1 or c['oh'] > 1]
                mw = min(c['r'][2] - c['r'][0] for c in cs); mh = min(c['r'][3] - c['r'][1] for c in cs)
                n = len(cs); words = len(set(w for w in B['cells'] if w))
                out.append(f"{uid}:{B['R']}x{B['C']}/{n}c {mw:.0f}x{mh:.0f} f{min(c['fs'] for c in cs):.0f} pic{min(c['ph'] for c in cs)}{'' if g['btn'] <= g['vh'] + 1 else ' scroll'}")
                if ov or clip or gap < 10 or mw < 44 or mh < 44 or bd[0] < 0 or bd[2] > g['vw'] or n != 2 * words: bad.append((W, uid, ov, clip, gap, mw, mh))
                if (W, uid) in ((320, '4-1'), (1280, '3-1'), (430, '3-1')): await pg.screenshot(path=f'shots/c_{W}_{uid}.png')
            print(W, 'x', H, ' '.join(out), errs[:2]); await ctx.close()
        ok(not bad, 'every unit, 6 screen sizes: channel inside the screen, no overlap, no clipped words, cards ≥ 44px, all cards in pairs', bad[:4])
        # voice/sfx: quick taps never pile up sounds; a cut voice drops its pending sound
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await pg.evaluate('(src) => { window.CC = new Function(src + "; return ConnectCore;")(); }', CORE); await adopt(pg, 'dog', 0, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(350)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(250); await pg.click('.hub-card.book'); await pg.wait_for_timeout(250)
        await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(350); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(3600)
        el = lambda i: pg.locator(f'.wc-card[data-cell="{i}"]')
        # count Sound.pyong calls via AudioContext oscillators is hard; count 'pop' + whether voice was cut
        B = await pg.evaluate(BOARD); f1 = await pg.evaluate('(B) => CC.findAny(B.R, B.C, B.cells)', B)
        await pg.evaluate('__log.length = 0')
        await el(f1['a']).click(); await pg.wait_for_timeout(60); await el(f1['b']).click(); await pg.wait_for_timeout(60)
        B2 = await pg.evaluate(BOARD); f2 = await pg.evaluate('(B) => CC.findAny(B.R, B.C, B.cells)', B2)
        await el(f2['a']).click(); await pg.wait_for_timeout(60); await el(f2['b']).click(); await pg.wait_for_timeout(1600)
        L = await pg.evaluate('__log'); says = [x for x in L if x[0] in ('say', 'rec')]; pops = [x for x in L if x[0] == 'pop']
        print('   log', [x[:2] for x in L])
        overlap = any(L[i][0] in ('say', 'rec') and any(y[0] in ('say', 'rec') for y in L[:i] if not any(z[0] in ('end', 'cut', 'recend', 'recstop') and z[2] >= y[2] for z in L[:i])) for i in range(len(L)))
        ok(len(says) == 4 and len(pops) == 4 and not overlap, '13. two quick connections: 4 words said one at a time (each new one cuts the last), 4 pops, nothing piles up')
        combo = await pg.inner_text('.wc-combo')
        ok(combo.startswith('Combo ×2'), '   quick second connection shows a combo above the board', combo)
        await b.close()
asyncio.run(main())
