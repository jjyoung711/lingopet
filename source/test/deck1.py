"""Vocabulary games: one round = words + ~30 %, random order and repeats each time; no 'Practice k of 3' under the word;
   Word Rain: a misspelled word costs 1 coin (once per word)."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
import re as _re
def nocoins(t):
    """drop the coins rows of the end screen (stage 20) from a ' | '-joined text"""
    return _re.sub(r' \| Coins (collected|lost) \| [+\u2212]?\d+', '', t)
async def unit(pg, game):
    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
    await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
    await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500)
    await pg.click(f'.gcard:has-text("{game}")'); await pg.wait_for_timeout(1300)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600)
        await adopt(pg, 'dog', 1, 'Max')
        # ── Syllable Game: a whole round ──
        await unit(pg, 'Picture Game')
        R = await pg.evaluate('() => window.__round'); n = R['words']
        txt = await pg.inner_text('#subbar .progress .pnum'); cur = await pg.evaluate("() => { const e = document.querySelector('.sr-cur'); return e ? [e.hidden, e.getBoundingClientRect().width, e.textContent] : null; }")
        await pg.screenshot(path='shots/dk_syl.png')
        ok(R['total'] == n + max(1, round(n * 0.3)) and txt.replace('\n', '') == f"1/{R['total']}", f"1. Syllable Game: {n} words → {R['total']} questions, bar shows 1/{R['total']}", (R['total'], txt))
        ok((cur is None or (cur[0] and cur[1] == 0 and cur[2] == '')) and 'Practice' not in await pg.inner_text('#subbar'), '   no "Practice k of 3" / dots under the word', cur)
        c = {}; [c.__setitem__(x, c.get(x, 0) + 1) for x in R['deck']]
        ok(len(c) == n and max(c.values()) <= 3 and all(R['deck'][i] != R['deck'][i - 1] for i in range(1, len(R['deck']))), '   every word at least once, at most 3 times, never twice in a row', sorted(c.values(), reverse=True))
        b0 = await bal(pg); seen = []; wrongAt = 2
        TL = "() => [...document.querySelectorAll('.sd-tile')].map(t => { const r = t.getBoundingClientRect(); return { id: +t.dataset.id, ch: t.dataset.ch, slot: t.classList.contains('in-slot'), x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
        SLT = "() => [...document.querySelectorAll('.sy-slot')].map(s => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
        async def put(ch, k):
            t = [x for x in await pg.evaluate(TL) if x['ch'] == ch and not x['slot']][0]; sl = await pg.evaluate(SLT)
            await pg.mouse.move(t['x'], t['y']); await pg.mouse.down(); await pg.mouse.move(sl[k]['x'], sl[k]['y'], steps=4); await pg.mouse.up(); await pg.wait_for_timeout(380)
        for k in range(R['total']):
            ko = R['deck'][k].split(':', 1)[1]; seen.append(ko)
            num = (await pg.inner_text('#subbar .progress .pnum')).replace('\n', '')
            if num != f"{k + 1}/{R['total']}": ok(False, f'   question number {k + 1}', num)
            chars = [ch for ch in ko if ch.strip()]
            if k == wrongAt:      # one wrong syllable in the last box first, then the right one
                bad = [t['ch'] for t in await pg.evaluate(TL) if t['ch'] not in ko][0]
                for i, ch in enumerate(chars[:-1]): await put(ch, i)
                await put(bad, len(chars) - 1); await pg.wait_for_timeout(1300)
                await put(chars[-1], len(chars) - 1)
            else:
                for i, ch in enumerate(chars): await put(ch, i)
            await pg.wait_for_timeout(4300)
        done = await pg.locator('.fin').count(); fin = ' | '.join(x.strip() for x in (await pg.inner_text('.fin')).split('\n') if x.strip()) if done else ''
        await pg.screenshot(path='shots/dk_fin.png')
        ok(done == 1 and nocoins(fin).startswith(f"Done! | 1 wrong out of {R['total']} | Play Again | Other Games | Review your mistakes | Tap to listen | {R['deck'][wrongAt].split(':', 1)[1]}") and '3 times' not in fin and 'questions' not in fin, f"   the round ends after {R['total']} questions (the missed word does not come back)", fin[:110])
        b1 = await bal(pg)
        ok(b1 - b0 == R['total'] - 1, '   coins: +1 for each finished word, −1 once for the word with a miss', (b0, b1))
        S = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1'))")
        wid = R['deck'][wrongAt]; W = S['srs']['words']
        ok(W[wid]['wrong'] == 1 and all(W[i]['stage'] == 1 for i in set(R['deck'])) and not S['srs'].get('sessions'), '   word records saved (missed word: wrong 1; review dates set); no half-finished round is stored', W[wid])
        ok(S['streak']['n'] >= 1 and S['games']['syllable']['done'] == 1, "   finishing the round counts for today's streak", (S['streak']['n'], S['games']['syllable']))
        # ── every entry: a new order and new repeats ──
        orders = []; counts = []
        for k in range(4):
            await pg.click('.fin [data-a="again"]') if k == 0 else await unit(pg, 'Picture Game')
            await pg.wait_for_timeout(900)
            r = await pg.evaluate('() => window.__round'); orders.append(','.join(r['deck'])); cc = {}; [cc.__setitem__(x, cc.get(x, 0) + 1) for x in r['deck']]; counts.append(','.join(sorted(x.split(':')[1] for x in cc if cc[x] > 1)))
        ok(len(set(orders)) == 4, '2. four entries → four different orders', '')
        ok(len(set(counts)) >= 2, '   the words that repeat change between rounds', counts)
        # ── Jamo Game ──
        await unit(pg, 'Jamo Game')
        r = await pg.evaluate('() => window.__round'); txt = (await pg.inner_text('#subbar .progress .pnum')).replace('\n', '')
        await pg.screenshot(path='shots/dk_jamo.png')
        ok(r['game'] == 'merge' and txt == f"1/{r['total']}" and r['total'] == r['words'] + max(1, round(r['words'] * 0.3)) and 'Practice' not in await pg.inner_text('#subbar'), f"3. Jamo Game: {r['words']} words → {r['total']} questions, no practice dots", txt)
        # ── unit screen: no "3 times" text, no dots on the word cards ──
        await pg.click('#btnBack'); await pg.wait_for_timeout(500)
        page = await pg.inner_text('.view'); dots = await pg.locator('.unit-words .pr-dots').count()
        ok('3 times' not in page and 'right answers' not in page and dots == 0, '4. unit screen: no "comes 3 times" note, no 3 dots on the word cards', '')
        # ── Word Rain ──
        await pg.click('.gcard:has-text("Word Rain")'); await pg.wait_for_timeout(900)
        await pg.click('.rn-over.start button'); await pg.wait_for_timeout(900)
        r = await pg.evaluate('() => window.__round'); rp = (await pg.inner_text('.sr-rain .pnum')).replace('\n', '')
        first = await pg.inner_text('.rn-word .ko'); d0 = await pg.locator('.rn-dots').count()
        ok(r['game'] == 'rain' and rp == f"0/{r['total']}" and d0 == 0, f"5. Word Rain: {r['words']} words → {r['total']} falling words, no dots under the cards", rp)
        b0 = await bal(pg)
        bad = first[:-1] + ('가' if first[-1] != '가' else '나')
        await pg.fill('.rn-input input', bad); await pg.press('.rn-input input', 'Enter'); await pg.wait_for_timeout(500)
        b1 = await bal(pg); msg = await pg.inner_text('.coin-msg')
        await pg.screenshot(path='shots/dk_rain_wrong.png')
        ok(b1 == b0 - 1 and 'Incorrect' in msg and '1 coin' in msg, f'   misspelling "{bad}" for "{first}" → −1 coin, "Incorrect. −1 coin"', (b0, b1, msg))
        await pg.fill('.rn-input input', bad); await pg.press('.rn-input input', 'Enter'); await pg.wait_for_timeout(400)
        b2 = await bal(pg)
        ok(b2 == b1, '   the same word misspelled again → no second −1 (one decision per word)', (b1, b2))
        await pg.fill('.rn-input input', first); await pg.press('.rn-input input', 'Enter'); await pg.wait_for_timeout(600)
        b3 = await bal(pg); rp = (await pg.inner_text('.sr-rain .pnum')).replace('\n', '')
        ok(b3 == b2 + 1 and rp == f"1/{r['total']}", '   typed right afterwards → the word is cleared, +1 for the right answer', (b2, b3, rp))
        await pg.wait_for_timeout(4200)
        nxt = [t for t in await pg.locator('.rn-word:not(.hit) .ko').all_inner_texts()][:1]
        if nxt:
            await pg.fill('.rn-input input', nxt[0]); await pg.press('.rn-input input', 'Enter'); await pg.wait_for_timeout(1800)
            led = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).ledger.slice(0, 3).map(e => e.d + ' ' + e.w)"); print('      ledger', led, await pg.locator('.rn-word').all_inner_texts())
            ok(await bal(pg) == b3 + 1, f'   another word typed right first time ("{nxt[0]}") → +1 coin', (b3, await bal(pg)))
        # restart → a new deck
        await pg.click('#tools button >> nth=1'); await pg.wait_for_timeout(700)
        r2 = await pg.evaluate('() => window.__round'); rp = (await pg.inner_text('.sr-rain .pnum')).replace('\n', '')
        ok(r2['deck'] != r['deck'] and rp == f"0/{r2['total']}", '   Restart → a new set in a new order, counter back to 0', rp)
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
