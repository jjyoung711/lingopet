"""Stage 23: block games — no English instruction under the boxes, the boxes and the blocks sit together in the middle (short drags),
   Build the Word has 2 extra syllables besides the answer.
   games: vocab Jamo Game (merge), vocab Syllable Game, vocab Build the Word, Hangul Syllable Game, Hangul Jamo Game
   python3 near1.py [W H]"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'

GEO = """(sel) => { const q = (s) => [...document.querySelectorAll(s)], r = (e) => e.getBoundingClientRect();
  const host = document.querySelector('.hg-host'), sr = host && host.shadowRoot, qq = (s) => (sr && sel.hg ? [...sr.querySelectorAll(s)] : q(s));
  const slots = qq(sel.slot).map(r).filter(b => b.width), tiles = qq(sel.tile).filter(e => !e.classList.contains('used') && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none').map(r).filter(b => b.width);
  const view = document.querySelector('#view').getBoundingClientRect();
  const txt = (sr && sel.hg ? sr.querySelector('.game') : document.querySelector('#view')).innerText;
  const sb = Math.max(...slots.map(b => b.bottom)), sc = slots.reduce((a, b) => a + b.top + b.height / 2, 0) / slots.length;
  const far = Math.max(...tiles.map(b => b.top + b.height / 2)) - sb;
  return { n: tiles.length, slots: slots.length, far: Math.round(far), slotMid: Math.round((sc - view.top) / view.height * 100), vh: innerHeight,
    inside: tiles.every(b => b.bottom <= innerHeight + 1 && b.top >= view.top - 1 && b.left >= -1 && b.right <= innerWidth + 1),
    english: /Drag|Look at|type the Korean|into the boxes|build the word/i.test(txt) }; }"""

async def home(pg):
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)

async def vocab(pg, game, topic=3):
    await home(pg); await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click(f'.toc-card >> nth={topic}'); await pg.wait_for_timeout(500)
    await pg.click(f'.gcard[data-game="{game}"]'); await pg.wait_for_timeout(1600)

async def hangul(pg, act, unit=1):
    await home(pg); await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
    hg = pg.locator('.hg-host')
    await hg.evaluate(f"(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[{unit}].click()"); await pg.wait_for_timeout(600)
    await hg.evaluate(f"(h) => h.shadowRoot.querySelector('.gcard[data-act=\"{act}\"]').click()"); await pg.wait_for_timeout(1600)

async def main():
    nums = [int(a) for a in sys.argv[1:] if a.isdigit()]; W, H = (nums + [390, 844])[:2]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(FAKE)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        limit = 330 if H >= 700 else 300
        games = [('vocab Jamo Game', lambda: vocab(pg, 'merge'), {'slot': '.mg-block', 'tile': '.mg-field .jamo'}),
                 ('vocab Syllable Game', lambda: vocab(pg, 'syllable'), {'slot': '.sy-slot', 'tile': '.sd-tile'}),
                 ('vocab Build the Word', lambda: vocab(pg, 'build'), {'slot': '.sy-slot', 'tile': '.sd-tile'}),
                 ('Hangul Syllable Game', lambda: hangul(pg, 'word'), {'slot': '.sy-slot', 'tile': '.sd-tile'}),
                 ('Hangul Jamo Game', lambda: hangul(pg, 'build'), {'slot': '.bw-slot', 'tile': '.bw-tile', 'hg': True})]
        for name, go, sel in games:
            await go(); g = await pg.evaluate(GEO, sel)
            ok(not g['english'] and g['slots'] >= 1 and g['n'] >= 2 and g['inside'] and g['far'] <= limit,
               f'{W}px {name}: no English instruction; the blocks start right under the boxes (farthest block {g["far"]} px below them), all on screen', g)
        # Build the Word: the answer + 2 other syllables; boxes near the middle; a wrong syllable goes back, the leftovers fade at the end
        await vocab(pg, 'build'); g = await pg.evaluate(GEO, {'slot': '.sy-slot', 'tile': '.sd-tile'})
        st = await pg.evaluate("() => { const ko = window.__sdNow, syl = [...ko].filter(c => /[가-힣]/.test(c)), ch = [...document.querySelectorAll('.sd-tile')].map(t => t.dataset.ch); const ex = ch.slice(); syl.forEach(c => { const i = ex.indexOf(c); if (i >= 0) ex.splice(i, 1); }); return { ko, syl, ch, extra: ex }; }")
        ok(len(st['extra']) == 2 and all(c not in st['syl'] for c in st['extra']) and 25 <= g['slotMid'] <= 60,
           f'{W}px Build the Word: "{st["ko"]}" + 2 other syllables {st["extra"]}; the boxes sit at {g["slotMid"]}% of the screen height', st)
        # keyboard path (same drop as dragging): a wrong syllable into box 1, then the right ones
        async def put(ch, k):
            await pg.evaluate("(c) => [...document.querySelectorAll('.sd-tile')].find(t => t.dataset.ch === c && !t.classList.contains('in-slot')).focus()", ch)
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(120)
            await pg.evaluate("(k) => document.querySelectorAll('.sy-slot')[k].focus()", k); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(450)
        await put(st['extra'][0], 0)
        w1 = await pg.evaluate("() => ({ inSlot: document.querySelectorAll('.sd-tile.in-slot').length, coins: +document.querySelector('#btnMe b').textContent })")
        for k, c in enumerate(st['syl']): await put(c, k)
        await pg.wait_for_timeout(300)
        w2 = await pg.evaluate("() => ({ right: document.querySelectorAll('.sd-tile.in-slot').length, spare: [...document.querySelectorAll('.sd-tile.spare')].map(t => t.dataset.ch) })")
        ok(w1['inSlot'] == 0 and w2['right'] == len(st['syl']) and sorted(w2['spare']) == sorted(st['extra']),
           f'{W}px Build the Word: a wrong syllable goes back out of the box; with the right ones the word is done and the 2 extra syllables fade', (w1, w2))
        ok(not errs, f'{W}px    no page errors', errs[:2])
        await b.close()
asyncio.run(main())
