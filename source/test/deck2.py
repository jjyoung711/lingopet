"""Hangul games use the same round rule (items + ~30 %, random order and repeats).
   Total Review Word Rain: a finite round; a misspelled word costs 1 coin. Leaving a question does not cost a coin later."""
import asyncio, re
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
import re as _re
def nocoins(t):
    """drop the coins rows of the end screen (stage 20) from a ' | '-joined text"""
    return _re.sub(r' \| Coins (collected|lost) \| [+\u2212]?\d+', '', t)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600)
        await adopt(pg, 'dog', 1, 'Max')
        hg = pg.locator('.hg-host')
        async def home(): await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400); await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
        async def q(sel): return await hg.evaluate("(h, s) => { const e = h.shadowRoot.querySelector(s); return e ? e.textContent.trim() : null; }", sel)
        async def click(sel): await hg.evaluate("(h, s) => h.shadowRoot.querySelector(s).click()", sel)
        async def unit(i): await hg.evaluate("(h, i) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[i].click()", i); await pg.wait_for_timeout(500)
        await home(); await unit(0)
        # Letter Game: 10 vowels → 13 questions; play it to the end and record the letters asked
        await click('.gcard[data-act="letter"]'); await pg.wait_for_timeout(700)
        t = await q('.p-txt'); ok(t == 'Question 1 of 13', '1. Hangul Letter Game (10 vowels): 13 questions', t)
        await pg.click('#btnBack'); await pg.wait_for_timeout(400)
        await click('.gcard[data-act="build"]'); await pg.wait_for_timeout(900)
        t = await q('.p-txt'); ok(t and t.endswith('of 9'), '   Jamo Game (7 words): 9 questions', t)
        # leave in the middle of a timed question: no "too slow −1" later
        b0 = await bal(pg)
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(22500)
        ok(await bal(pg) == b0, '2. leaving a Hangul game in the middle of a question: no coin is taken later', (b0, await bal(pg)))
        # Total Review
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(900)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.card.rv-card').click()"); await pg.wait_for_timeout(600)
        await click('[data-game="syl"]'); await pg.wait_for_timeout(1300)
        t = await pg.inner_text('#subbar .pnum'); ok(t.replace('\n', '') == '1/16', '3. Total Review Syllable Game (12 of 60 words): 16 questions (shared drag game)', t)
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        await click('[data-game="build"]'); await pg.wait_for_timeout(900)
        t = await q('.p-txt'); ok(t and t.endswith('of 16'), '   Total Review Jamo Game: 16 questions', t)
        await pg.click('#btnBack'); await pg.wait_for_timeout(400)
        await click('[data-game="rain"]'); await pg.wait_for_timeout(800)
        await click('.rn-over.start button'); await pg.wait_for_timeout(1000)
        sc = await hg.evaluate("(h) => h.shadowRoot.querySelector('.rv-score').textContent")
        first = await hg.evaluate("(h) => h.shadowRoot.querySelector('.rn-word .ko').textContent")
        ok('0/16' in sc, '4. Total Review Word Rain: a round of 16 falling words', sc)
        b0 = await bal(pg); bad = first[:-1] + ('가' if first[-1] != '가' else '나')
        async def typ(w): await hg.evaluate("(h, w) => { const i = h.shadowRoot.querySelector('.rn-input input'); i.value = w; h.shadowRoot.querySelector('.rn-input').requestSubmit(); }", w); await pg.wait_for_timeout(700)
        await typ(bad); b1 = await bal(pg); msg = await pg.inner_text('.coin-msg')
        await pg.screenshot(path='shots/dk_hgrain.png')
        ok(b1 == b0 - 1 and 'Incorrect' in msg, f'   misspelling "{bad}" for "{first}" → −1 coin', (b0, b1, msg))
        await typ(bad); ok(await bal(pg) == b1, '   again → no second −1')
        await typ(first); sc = await hg.evaluate("(h) => h.shadowRoot.querySelector('.rv-score').textContent")
        ok(await bal(pg) == b1 + 1 and '1/16' in sc, '   typed right afterwards → cleared, counter 1/16, +1 for the right answer', sc)
        # finish the round quickly: type every falling word as it appears
        for k in range(60):
            ws = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('.rn-word:not(.hit):not(.landed) .ko')].map(e => e.textContent)")
            for w in ws: await typ(w)
            if await q('.res-score'): break
            await pg.wait_for_timeout(1500)
        res = (await q('.res-score') or '').replace('\n', ' ')
        whole = ' | '.join(x.strip() for x in (await hg.evaluate("(h) => h.shadowRoot.querySelector('.res').innerText")).split('\n') if x.strip())
        ok(res.strip() == '1 wrong out of 16' and nocoins(whole).startswith('Done! | 1 wrong out of 16 | Play Again') and 'Great work' not in whole and 'You finished' not in whole, '   the round ends with the result screen: "Done!" + "1 wrong out of 16" (the misspelled word) + buttons', whole)
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
