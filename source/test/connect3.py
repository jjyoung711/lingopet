"""Word Connect (memory version): 10 words a page, pictures, 2-second preview then face down, flips, real routes, coins, pages, shuffle."""
import asyncio, re
from playwright.async_api import async_playwright
from coins import adopt, bal
from match1 import U, ok
from connect1 import FAKE, BOARD, CORE
UP = "() => [...document.querySelectorAll('.wc-card:not(.gone)')].filter(e => e.classList.contains('up')).length"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await pg.evaluate('(src) => { window.CC = new Function(src + "; return ConnectCore;")(); }', CORE)
        await adopt(pg, 'dog', 0, 'Coco')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
        await pg.click('.toc-card >> nth=4'); await pg.wait_for_timeout(500)
        await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(1300)
        el = lambda i: pg.locator(f'.wc-card[data-cell="{i}"]')
        B = await pg.evaluate(BOARD); words = [w for w in B['cells'] if w]; cnt = {w: words.count(w) for w in words}
        pics = await pg.evaluate("() => [...document.querySelectorAll('.wc-card')].every(e => e.querySelector('.wc-pic svg') && e.querySelector('.wc-pic').offsetHeight > 20)")
        ok(len(cnt) == 10 and len(words) == 20 and all(n == 2 for n in cnt.values()) and (B['R'], B['C']) == (5, 4), '1. one page = 10 words (20 cards, 4×5), each word twice', (len(cnt), len(words), B['R'], B['C']))
        ok(pics, '   every card has the word\'s picture with the Korean word')
        ok(await pg.inner_text('.wc-round') == 'Round 1 of 3', '   23 words → 3 pages (10 + 10 + 3 new and 7 review)', await pg.inner_text('.wc-round'))
        up1 = await pg.evaluate(UP); msg = await pg.inner_text('.wc-msg')
        await pg.evaluate('__log.length = 0'); await el(next(i for i, w in enumerate(B['cells']) if w)).click(); await pg.wait_for_timeout(100)
        said_early = [x for x in await pg.evaluate('__log') if x[0] == 'say']
        ok(up1 == 20 and msg == 'Remember the cards!' and not said_early, '2. at the start all 20 are face up ("Remember the cards!"); tapping does nothing yet', (up1, msg))
        await pg.screenshot(path='shots/cm1_peek.png')
        await pg.wait_for_timeout(2300)
        up2 = await pg.evaluate(UP); t_ = await pg.inner_text('.wc-time')
        ok(up2 == 0, '   about 2 seconds later every card is turned face down', up2)
        await pg.screenshot(path='shots/cm2_down.png')
        cellsOf = lambda w: [i for i, x in enumerate(B['cells']) if x == w]
        ws = list(cnt)
        A, X, Y = ws[0], ws[1], ws[2]
        # open / close
        await pg.evaluate('__log.length = 0'); a1, a2 = cellsOf(A)
        await el(a1).click(); await pg.wait_for_timeout(450)
        up = await el(a1).evaluate("e => e.classList.contains('up') && e.classList.contains('sel')")
        await el(a1).click(); await pg.wait_for_timeout(450)
        down = await el(a1).evaluate("e => !e.classList.contains('up')")
        L = await pg.evaluate('__log')
        ok(up and down and [x[1] for x in L if x[0] == 'say'] == [A], '3. tap flips the card up and says it once; tap again flips it back', [x[:2] for x in L])
        # blind wrong: A2's partner A1 was seen, so use X first (its partner unseen)
        bal0 = await bal(pg); x1, x2 = cellsOf(X); y1, y2 = cellsOf(Y)
        await pg.evaluate('__log.length = 0')
        await el(x1).click(); await pg.wait_for_timeout(150); await el(y1).click(); await pg.wait_for_timeout(200)
        mid = await pg.evaluate(UP); await pg.wait_for_timeout(250); await el(a2).click(); await pg.wait_for_timeout(100)
        third = await el(a2).evaluate("e => e.classList.contains('up')")
        await pg.wait_for_timeout(1900)
        L = await pg.evaluate('__log'); t_end = next(x[2] for x in L if x[0] == 'end'); t_sh = next(x[2] for x in L if x[0] == 'shake')
        ok(mid == 2 and not third and t_sh >= t_end and await pg.evaluate(UP) == 0, '4. different words: both stay up while the 2nd word is said, then shake and flip back; a 3rd card can\'t open meanwhile', (mid, third, t_end, t_sh))
        ok(await bal(pg) == bal0, '   first look at a card (partner never seen) → no coin lost', (bal0, await bal(pg)))
        # informed wrong: A1 was seen before; open A2 then a wrong card → −1
        await el(a2).click(); await pg.wait_for_timeout(150); await el(y2).click(); await pg.wait_for_timeout(1900)
        ok(await bal(pg) == bal0 - 1, '   partner already seen but a different card picked → −1 coin', (bal0, await bal(pg)))
        # same word anywhere (even fully boxed in by other cards) → pops, no line
        B2 = await pg.evaluate(BOARD)
        boxed = await pg.evaluate("([B, skip]) => { const m = {}; B.cells.forEach((w, i) => { if (w && w !== skip) (m[w] = m[w] || []).push(i); }); for (const w in m) if (!CC.path(B.R, B.C, B.cells, m[w][0], m[w][1])) return m[w]; return null; }", [B2, A])
        ins = await pg.inner_text('.wc-ins')
        ok('Lines can turn' not in ins and 'Tap two cards with the same word.' in ins, '5. instructions no longer mention lines', ins.replace('\n', ' | '))
        if boxed:
            bal1 = await bal(pg); left = int(await pg.inner_text('.wc-left b'))
            await el(boxed[0]).click(); await pg.wait_for_timeout(150); await el(boxed[1]).click(); await pg.wait_for_timeout(1500)
            gone = await pg.evaluate("(c) => c.every(i => document.querySelector(`.wc-card[data-cell=\"${i}\"]`).classList.contains('gone'))", boxed)
            ok(gone and int(await pg.inner_text('.wc-left b')) == left - 1 and await bal(pg) == bal1 + 1 and 'blocked' not in (await pg.inner_text('.wc-msg')).lower(), '   a pair boxed in by other cards (old rule: "Path blocked!") now pops right away, +1 coin', (boxed, bal1, await bal(pg)))
            B2 = await pg.evaluate(BOARD)
        else: print('   (no boxed-in pair on this board)')
        # right pair along a real route (not word A, which already lost its coin)
        f = await pg.evaluate("([B, skip]) => { const m = {}; B.cells.forEach((w, i) => { if (w && w !== skip) (m[w] = m[w] || []).push(i); }); for (const w in m) return { a: m[w][0], b: m[w][1] }; return null; }", [B2, A])
        bal2 = await bal(pg); left0 = int(await pg.inner_text('.wc-left b'))
        await pg.evaluate('__log.length = 0')
        await el(f['a']).click(); await pg.wait_for_timeout(150); await el(f['b']).click(); await el(f['b']).click(force=True); await pg.wait_for_timeout(120)
        ln = await pg.locator('.wc-lines, .hitln').count()
        ok(ln == 0 and int(await pg.inner_text('.wc-left b')) == left0 - 1, '6. right pair: no connecting line, Pairs left −1 at once', ln)
        await pg.wait_for_timeout(1300)
        L = await pg.evaluate('__log'); t_end = next((x[2] for x in L if x[0] in ('end', 'recend')), 0); t_pop = next((x[2] for x in L if x[0] == 'pop'), 0)
        ok(t_pop >= t_end > 0 and await bal(pg) == bal2 + 1, '   word said first, then pop; +1 coin once', (t_end, t_pop, bal2, await bal(pg)))
        await pg.screenshot(path='shots/cm3_line.png') if False else None
        # hint while face down
        await pg.click('.wc-hint'); await pg.wait_for_timeout(200)
        hs = await pg.evaluate("() => [...document.querySelectorAll('.wc-card.hint')].map(e => [+e.dataset.cell, e.dataset.w, e.classList.contains('up')])")
        ok(len(hs) == 2 and hs[0][1] == hs[1][1] and not hs[0][2], '7. Hint marks one pair (still face down)', hs)
        await pg.screenshot(path='shots/cm3_hint.png')
        await pg.wait_for_timeout(1900)
        # shuffle → new places, then shown again for 2 s
        B3 = await pg.evaluate(BOARD); bal3 = await bal(pg)
        await pg.click('.wc-shuf'); await pg.wait_for_timeout(1100)
        upS = await pg.evaluate(UP); B4 = await pg.evaluate(BOARD)
        await pg.wait_for_timeout(2400)
        ok(sorted(w for w in B4['cells'] if w) == sorted(w for w in B3['cells'] if w) and B4['cells'] != B3['cells'] and upS == len([w for w in B4['cells'] if w]) and await pg.evaluate(UP) == 0 and await bal(pg) == bal3, '8. Shuffle: same cards in new places, shown again for 2 s, then face down; no coin change', upS)
        # finish page 1
        async def clear():
            for _ in range(40):
                Bx = await pg.evaluate(BOARD)
                if not any(Bx['cells']): return
                f = await pg.evaluate("(B) => { const m = {}; B.cells.forEach((w, i) => { if (w) (m[w] = m[w] || []).push(i); }); for (const w in m) if (m[w].length === 2) return { a: m[w][0], b: m[w][1] }; return null; }", Bx)
                if not f: await pg.wait_for_timeout(500); continue
                await el(f['a']).click(); await pg.wait_for_timeout(80); await el(f['b']).click(); await pg.wait_for_timeout(250)
        await clear(); await pg.wait_for_timeout(2300)
        done = (await pg.inner_text('.wc-done')).replace('\n', ' | ') if await pg.locator('.wc-done').count() else ''
        print('   page 1:', done[:200])
        ok('Round 1 done!' in done and re.search(r'10 \| Connections', done) and re.search(r'2 \| Wrong picks', done) and '13 more words' in done, '9. page results: time, 10 connections, 2 wrong picks, coins; 13 more words')
        await pg.click('.wc-done [data-a="next"]'); await pg.wait_for_timeout(1300)
        r2 = {w for w in (await pg.evaluate(BOARD))['cells'] if w}
        ok(len(r2) == 10 and not (r2 & set(cnt)), '   page 2: 10 new words', len(r2))
        await pg.wait_for_timeout(2400); await clear(); await pg.wait_for_timeout(2300)
        done2 = (await pg.inner_text('.wc-done')).replace('\n', ' | ')
        ok('3 more words' in done2, '   page 2 results: 3 more words to practice', done2[-80:])
        await pg.click('.wc-done [data-a="next"]'); await pg.wait_for_timeout(1300)
        r3 = {w for w in (await pg.evaluate(BOARD))['cells'] if w}; new3 = r3 - set(cnt) - r2
        ok(len(r3) == 10 and len(new3) == 3, '10. page 3: the last 3 new words + 7 review words = 10', (len(r3), len(new3)))
        bal4 = await bal(pg); await pg.wait_for_timeout(2400); await clear(); await pg.wait_for_timeout(2300)
        ok(await bal(pg) - bal4 == 3, '    review words give no second coin (only the 3 new words pay)', (bal4, await bal(pg)))
        done3 = (await pg.inner_text('.wc-done')).replace('\n', ' | ')
        ok('All words connected!' in done3 and 'Play Again' in done3, '    last page: All words connected! + Play Again', done3[:80])
        await pg.screenshot(path='shots/cm4_done.png')
        await pg.click('#tools button'); await pg.wait_for_timeout(3400)
        Bh = await pg.evaluate(BOARD); await pg.wait_for_timeout(2600)
        i = next(i for i, w in enumerate(Bh['cells']) if w); await el(i).click(); await pg.wait_for_timeout(100); await pg.evaluate('__log.length = 0')
        await pg.click('#btnBack'); await pg.wait_for_timeout(300)
        ok(any(x[0] in ('cut', 'recstop') for x in await pg.evaluate('__log')), '12. leaving the game stops the voice')
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
