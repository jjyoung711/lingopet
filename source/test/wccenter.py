"""Stage 24: Hangul Word Cards — the word line is centred in the card, no 'Card 1 of N' on screen, the whole screen is centred vertically.
   python3 wccenter.py [W H]"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
GEO = """(h) => { const s = h.shadowRoot, r = (e) => e.getBoundingClientRect(), card = r(s.querySelector('.wc-card')), syl = r(s.querySelector('.wc-syls')), en = r(s.querySelector('.wc-en')), spk = r(s.querySelector('.wc-spk'));
  const v = r(s.querySelector('.wc').parentElement), top = r(s.querySelector('.wc .instr')).top, bot = r(s.querySelector('.wc-nav')).bottom, p = r(s.querySelector('.wc-nav .p-txt'));
  const lineMid = (Math.min(syl.left, en.left) + Math.max(syl.right, en.right)) / 2;
  return { off: Math.round(lineMid - (card.left + card.width / 2)), spkRight: Math.round(card.right - spk.right), counter: p.width > 2 && p.height > 2, txt: s.querySelector('.wc').innerText.includes('Card '),
    above: Math.round(top - v.top), below: Math.round(v.bottom - bot), fits: bot <= innerHeight + 1 }; }"""
async def main():
    nums = [int(a) for a in sys.argv[1:] if a.isdigit()]; W, H = (nums + [390, 844])[:2]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=W < 800, is_mobile=W < 800)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Bo')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200); hg = pg.locator('.hg-host')
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[1].click()"); await pg.wait_for_timeout(600)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('[data-act=\"cards\"]').click()"); await pg.wait_for_timeout(1200)
        for k in range(3):
            g = await hg.evaluate(GEO)
            ok(abs(g['off']) <= 6 and not g['counter'] and g['fits'] and abs(g['above'] - g['below']) <= 40,
               f'{W}px card {k + 1}: the word line is centred in the card ({g["off"]} px off), no "Card x of N" on screen (kept only for screen readers), the screen is centred (space above {g["above"]} / below {g["below"]} px)', g)
            await hg.evaluate("(h) => h.shadowRoot.querySelector('[data-a=\"next\"]').click()"); await pg.wait_for_timeout(700)
        ok(not errs, f'{W}px    no page errors', errs[:2]); await b.close()
asyncio.run(main())
