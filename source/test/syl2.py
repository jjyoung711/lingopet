"""Hangul uses the same drag-and-drop Syllable Game (unit game and Total Review); progress, coins and return path are connected."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
T = "() => [...document.querySelectorAll('.sd-tile')].map(t => { const r = t.getBoundingClientRect(); return { id: +t.dataset.id, ch: t.dataset.ch, slot: t.classList.contains('in-slot'), x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
SL = "() => [...document.querySelectorAll('.sy-slot')].map(s => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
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
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400); await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
        hg = pg.locator('.hg-host')
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[0].click()"); await pg.wait_for_timeout(600)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"word\"]').click()"); await pg.wait_for_timeout(1500)
        R = await pg.evaluate("() => window.__round"); head = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, document.querySelector('#titleText').textContent, !!document.querySelector('.sd-say'), document.querySelector('#subbar .pnum').textContent, !!document.querySelector('.sd .art svg, .sd .art img, .sd .art .emo')]")
        await pg.screenshot(path='shots/sy2_hg.png')
        ok(head[0] == 'hg-syllable' and head[1] == 'Picture Game' and head[2] and head[3] == '1/9' and head[4] and R['words'] == 7, '1. Hangul unit → Syllable Game opens the shared drag game: picture, listen button, 7 words → 9 questions', head)
        b0 = await bal(pg)
        for k in range(R['total']):
            w = R['deck'][k].split(':')[-1]; used = []
            sl = await pg.evaluate(SL)
            for i, ch in enumerate([c for c in w if '가' <= c <= '힣']):
                t = [x for x in await pg.evaluate(T) if x['ch'] == ch and not x['slot'] and x['id'] not in used][0]; used.append(t['id'])
                await pg.mouse.move(t['x'], t['y']); await pg.mouse.down(); await pg.mouse.move(sl[i]['x'], sl[i]['y'], steps=4); await pg.mouse.up(); await pg.wait_for_timeout(380)
            await pg.wait_for_timeout(4300)
        fin = ' | '.join(x.strip() for x in (await pg.inner_text('.sd-fin')).split('\n') if x.strip()) if await pg.locator('.sd-fin').count() else ''
        b1 = await bal(pg)
        sub = await pg.evaluate("() => document.querySelector('#subbar').innerText.trim()")
        ok(nocoins(fin) == 'Done! | 0 wrong out of 9 | Play Again | Choose an Activity' and ' | Coins collected | ' in fin and sub == '' and b1 == b0 + 9, '2. played to the end by dragging: "Done!" + "0 wrong out of 9" + the two buttons only, no progress bar on top, +9 coins', (fin, sub, b0, b1))
        await pg.click('.sd-fin [data-a="other"]'); await pg.wait_for_timeout(900)
        st = await hg.evaluate("(h) => [h.shadowRoot.querySelector('.gcard[data-act=\"word\"]').dataset.s, h.shadowRoot.querySelector('.g-h') ? 1 : 0]")
        S = await pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('korean-study-guest-v1')); return [s.streak.n, (s.games['hg-word'] || {}).done, (s.games['hg-word'] || {}).right]; }")
        ok(st == ['2', 1] and S[0] >= 1 and S[1] == 1 and S[2] == 9, '3. back on the unit page: the Syllable Game card is marked completed; streak and records saved', (st, S))
        # Total Review
        await pg.click('#btnBack'); await pg.wait_for_timeout(400)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.card.rv-card').click()"); await pg.wait_for_timeout(600)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-game=\"syl\"]').click()"); await pg.wait_for_timeout(1500)
        R2 = await pg.evaluate("() => window.__round"); num = await pg.evaluate("() => document.querySelector('#subbar .pnum').textContent")
        ok(R2['total'] == 16 and len(set(R2['deck'])) == 12 and num == '1/16', '4. Total Review Syllable Game: 12 of the 60 words → 16 questions, same drag game', (R2['total'], num))
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        back = await hg.evaluate("(h) => !!h.shadowRoot.querySelector('.gcard[data-game=\"syl\"]')")
        ok(back and await pg.evaluate("() => document.querySelector('#app').dataset.screen") == 'hangul', '   Back → the Total Review page again')
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
