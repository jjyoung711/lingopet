"""Stage 25: game names (Picture Game · Check the Meaning) everywhere + Check the Meaning in the Hangul Total Review.
   python3 hgmeaning.py [W H]"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
CARDS = "(root) => [...root.querySelectorAll('.gcard')].map(c => [c.dataset.game || c.dataset.act, (c.querySelector('b') || {}).textContent, (c.querySelector('.gd') || {}).textContent])"
async def main():
    nums = [int(a) for a in sys.argv[1:] if a.isdigit()]; W, H = (nums + [390, 844])[:2]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        # vocabulary unit
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
        await pg.click('.toc-card >> nth=1'); await pg.wait_for_timeout(500)
        v = await pg.evaluate(f"() => ({CARDS})(document)")
        d = {g: (n, t) for g, n, t in v}
        ok(d.get('syllable') == ('Picture Game', 'Match the word with the picture.') and d.get('build') == ('Check the Meaning', 'Match the word with the meaning.'),
           f'{W}px 1. vocabulary unit: "Picture Game — Match the word with the picture." and "Check the Meaning — Match the word with the meaning."', v)
        await pg.click('.gcard[data-game="syllable"]'); await pg.wait_for_timeout(900); t1 = await pg.evaluate("() => document.querySelector('#titleText').textContent")
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await pg.click('.gcard[data-game="build"]'); await pg.wait_for_timeout(900); t2 = await pg.evaluate("() => document.querySelector('#titleText').textContent")
        ok('Picture Game' in t1 and 'Check the Meaning' in t2, f'{W}px 2. the game screens use the new names in the title ({t1} / {t2})', (t1, t2))
        # Hangul unit and Total Review
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200); hg = pg.locator('.hg-host')
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[1].click()"); await pg.wait_for_timeout(600)
        u = await hg.evaluate(f"(h) => ({CARDS})(h.shadowRoot)")
        ok(any(x[0] == 'word' and x[1] == 'Picture Game' and x[2] == 'Match the word with the picture.' for x in u), f'{W}px 3. Hangul unit: the syllable game is "Picture Game — Match the word with the picture."', u)
        await pg.click('#btnBack'); await pg.wait_for_timeout(800)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.rv-card').click()"); await pg.wait_for_timeout(800)
        r = await hg.evaluate(f"(h) => ({CARDS})(h.shadowRoot)")
        names = [x[1] for x in r]
        ok('Picture Game' in names and 'Check the Meaning' in names and names.index('Check the Meaning') == names.index('Picture Game') + 1, f'{W}px 4. Total Review: Check the Meaning is there, next to Picture Game ({names})', r)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-game=\"meaning\"]').click()"); await pg.wait_for_timeout(1500)
        g = await pg.evaluate("() => ({ title: document.querySelector('#titleText').textContent, en: (document.querySelector('.bw-en') || {}).textContent, ko: window.__sdNow, tiles: [...document.querySelectorAll('.sd-tile')].map(t => t.dataset.ch), how: !!document.querySelector('.sd-how'), pic: !!document.querySelector('.sd .art:not([hidden])') })")
        syl = [c for c in (g['ko'] or '') if '가' <= c <= '힣']; ex = list(g['tiles']); [ex.remove(c) for c in syl if c in ex]
        ok('Check the Meaning' in g['title'] and g['en'] and not g['pic'] and not g['how'] and len(ex) == 2 and all(c not in syl for c in ex), f'{W}px 5. it opens the meaning game: English "{g["en"]}" on top (no picture), the syllables of "{g["ko"]}" + 2 others', g)
        for k, c in enumerate(syl):
            await pg.evaluate("(c) => [...document.querySelectorAll('.sd-tile')].find(t => t.dataset.ch === c && !t.classList.contains('in-slot')).focus()", c)
            await pg.keyboard.press('Enter'); await pg.wait_for_timeout(120)
            await pg.evaluate("(k) => document.querySelectorAll('.sy-slot')[k].focus()", k); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(450)
        await pg.wait_for_timeout(2500)
        nxt = await pg.evaluate("() => window.__sdNow")
        ok(nxt and nxt != g['ko'], f'{W}px 6. the word is done and the next question comes ({g["ko"]} → {nxt})', nxt)
        ok(not errs, f'{W}px    no page errors', errs[:2]); await b.close()
asyncio.run(main())
