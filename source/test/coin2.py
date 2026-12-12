"""Coins: every success pays +1 (also after a miss), a miss costs 1 once per question, Word Connect pays per pair.
   Listening choices: no repeated text, no two from one sound group. Menu: Home · My Pet · Statistics only."""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
from match1 import ok
U = 'http://127.0.0.1:8766/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600)
        # ── menu ──
        await pg.click('#btnMenu'); await pg.wait_for_timeout(200)
        m = await pg.evaluate("() => [...document.querySelectorAll('.mm-row')].map(b => [b.textContent.trim(), b.getAttribute('aria-current'), !!b.querySelector('svg')])")
        await pg.screenshot(path='shots/c2_menu.png')
        ok([x[0] for x in m] == ['Home', 'My Pet', 'Statistics', 'Settings'] and m[0][1] == 'page' and all(x[2] for x in m), '1. menu: Home · My Pet · Statistics · Settings, each with an icon, Home marked as current', m)
        await pg.click('.mm-row[data-k="pet"]'); await pg.wait_for_timeout(700)
        ok(await pg.evaluate("() => document.querySelector('#app').dataset.screen") == 'join', '   My Pet (no pet yet) → adopt a pet')
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        await adopt(pg, 'dog', 1, 'Max')
        await pg.click('#btnMenu'); await pg.wait_for_timeout(150); cur = await pg.evaluate("() => (document.querySelector('.mm-row[aria-current]') || {}).textContent"); await pg.click('.mm-row[data-k="stats"]'); await pg.wait_for_timeout(600)
        st = await pg.evaluate("() => [document.querySelector('#app').dataset.screen, !!document.querySelector('.st-streak .sk-days'), !!document.querySelector('.st-grid .st-cell')]")
        ok(cur.strip() == 'My Pet' and st == ['stats', True, True], '   in the pet room the menu marks My Pet; Statistics shows the calendar and the 7-day streak', (cur, st))
        await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="home"]'); await pg.wait_for_timeout(400)
        ctl = await pg.evaluate("() => { const s = document.querySelector('.hub-snd'), g = document.querySelector('.hub-set'); return [!!s, g.getAttribute('aria-label')]; }")
        await pg.click('.hub-set'); await pg.wait_for_timeout(400)
        SL = "(v) => { const i = document.querySelector('.ms input[data-k=\"sfxVol\"]'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }"
        await pg.evaluate(SL, 0); off = await pg.evaluate("() => [__audio.cfg.sfxOn, __audio.cfg.bgmOn]")
        await pg.evaluate(SL, 80); on = await pg.evaluate("() => [__audio.cfg.sfxOn, __audio.cfg.bgmOn]")
        sheet = await pg.evaluate("() => !!document.querySelector('.ms') && document.querySelector('.ms h3').textContent === 'Settings'"); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
        ok(ctl == [False, 'Settings'] and off == [False, True] and on == [True, True] and sheet, '   Home has one Settings button (no separate music/sound button); in Settings, Sound Effects at 0 leaves the music on', (ctl, off, on, sheet))
        await pg.goto(U); await pg.wait_for_timeout(1500)
        # ── listening choices (the shared question maker) ──
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
        r = await pg.evaluate("""() => { const A = window.__hg, T = A.T, bad = [], G = [['애', '에'], ['얘', '예'], ['왜', '웨', '외']]; let n = 0, nul = 0, three = 0; const seenYe = { both: 0 };
          for (const u of A.UNITS) for (const it of T.soundItems(u)) for (let k = 0; k < 150; k++) { n++; const set = T.choicesFor(u, it); if (!set) { nul++; continue; }
            const tx = set.map(c => String(c.s).normalize('NFC').trim()), ans = String(u.kind === 'final' ? it.s : T.soundOf(it.l)).normalize('NFC').trim();
            if (set.length !== 4) three++;
            if (new Set(tx).size !== tx.length || new Set(tx.map(T.soundKey)).size !== tx.length || tx.filter(t => t === ans).length !== 1 || !T.choiceSetOk(set, ans) || G.some(g => g.filter(x => tx.includes(x)).length > 1)) bad.push([u.id, ans, tx]); }
          return { n, nul, three, bad: bad.slice(0, 4), nbad: bad.length, units: A.UNITS.map(u => u.id + ':' + T.soundItems(u).length) }; }""")
        ok(r['nbad'] == 0 and r['nul'] == 0 and r['three'] == 0, f"2. listening choices: {r['n']} generated sets over every Hangul unit — 4 different texts, one answer, never two of 애/에, 얘/예, 왜/웨/외", r)
        hg = pg.locator('.hg-host')
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[3].click()"); await pg.wait_for_timeout(500)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('.gcard[data-act=\"letter\"]').click()"); await pg.wait_for_timeout(900)
        # ── coins: Hangul Letter Game (compound vowels): wrong then right on one question; then first-try right ──
        async def answer_of(): return await pg.evaluate("() => null")
        b0 = await bal(pg)
        ch = await hg.evaluate("(h) => [...h.shadowRoot.querySelectorAll('.choices .choice')].map(e => e.dataset.s)")
        # find the right one by trying: click choices one by one until .right appears
        log = []
        for i in range(4):
            await hg.evaluate("(h, i) => { const c = [...h.shadowRoot.querySelectorAll('.choices .choice')][i]; if (c && !c.disabled) c.click(); }", i); await pg.wait_for_timeout(350)
            log.append(await bal(pg))
            if await hg.evaluate("(h) => !!h.shadowRoot.querySelector('.choice.right')"): break
        wrongs = len(log) - 1
        exp = b0 + 1 - (1 if wrongs else 0)
        ok(log[-1] == exp and len(set(ch)) == 4, f'3. Hangul Letter Game: {wrongs} wrong then right on the same question → −1 once, then +1 for the right answer', (b0, log))
        await pg.wait_for_timeout(1500)
        # ── vocab Word Connect: every pair pays ──
        await pg.goto(U); await pg.wait_for_timeout(1400)
        await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(300); await pg.click('.hub-card.book'); await pg.wait_for_timeout(300)
        await pg.click('.toc-card >> nth=0'); await pg.wait_for_timeout(500); await pg.click('.gcard:has-text("Word Connect")'); await pg.wait_for_timeout(3300)
        b0 = await bal(pg)
        words = await pg.evaluate("() => [...document.querySelectorAll('.wc-card')].map(c => c.dataset.w)")
        uniq = list(dict.fromkeys(words))
        # deliberate miss on a word whose partner was already seen: open A1, open B1 (miss, nothing known) → no penalty; then A1 again + B2?...
        async def tapw(w, nth): await pg.evaluate("([w, n]) => { const c = [...document.querySelectorAll('.wc-card:not(.gone):not(.hit)')].filter(c => c.dataset.w === w)[n]; if (c) c.click(); }", [w, nth])
        await tapw(uniq[0], 0); await pg.wait_for_timeout(250); await tapw(uniq[1], 0); await pg.wait_for_timeout(1500)
        b1 = await bal(pg)
        await tapw(uniq[0], 1); await pg.wait_for_timeout(250); await tapw(uniq[1], 0); await pg.wait_for_timeout(1500)     # partner of uniq[0] (card 0) was seen → −1
        b2 = await bal(pg)
        await tapw(uniq[0], 1); await pg.wait_for_timeout(250); await tapw(uniq[1], 1); await pg.wait_for_timeout(1500)     # same word again → no second −1
        b3 = await bal(pg)
        ok(b1 == b0 and b2 == b0 - 1 and b3 == b2, '4. Word Connect: a first look costs nothing; picking wrong after seeing the partner −1, once per word', (b0, b1, b2, b3))
        pairs = 0
        for w in uniq:
            await tapw(w, 0); await pg.wait_for_timeout(250); await tapw(w, 1); await pg.wait_for_timeout(1100); pairs += 1
        await pg.wait_for_timeout(1500)
        b4 = await bal(pg)
        ok(b4 == b3 + pairs and pairs == 8, f'   all {pairs} pairs matched → +{pairs} (also the word that was missed before)', (b3, b4))
        # ── Hangul unit with 7 words: 16 cards = repeated pairs; every pair pays ──
        await pg.goto(U); await pg.wait_for_timeout(1400); await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1000)
        await hg.evaluate("(h) => h.shadowRoot.querySelectorAll('.card.unit:not(.u-intro):not(.rv-card)')[0].click()"); await pg.wait_for_timeout(500)
        await hg.evaluate("(h) => h.shadowRoot.querySelector('[data-act=\"connect\"], [data-game=\"connect\"]').click()"); await pg.wait_for_timeout(3400)
        b0 = await bal(pg); words = await pg.evaluate("() => [...document.querySelectorAll('.wc-card')].map(c => c.dataset.w)"); n = 0
        for w in list(dict.fromkeys(words)):
            while await pg.evaluate("(w) => [...document.querySelectorAll('.wc-card:not(.gone):not(.hit)')].filter(c => c.dataset.w === w).length", w) >= 2:
                await tapw(w, 0); await pg.wait_for_timeout(250); await tapw(w, 1); await pg.wait_for_timeout(1100); n += 1
        await pg.wait_for_timeout(1200); b1 = await bal(pg)
        ok(n == 8 and len(set(words)) == 7 and b1 == b0 + 8, '5. Hangul Word Connect (7 words → one word twice): all 8 pairs pay, the repeated pair too', (len(set(words)), n, b0, b1))
        # ── reload: the same balance everywhere ──
        await pg.goto(U); await pg.wait_for_timeout(1500); top = await bal(pg)
        saved = await pg.evaluate("() => JSON.parse(localStorage.getItem('korean-study-guest-v1')).coins.balance")
        await pg.click('#btnPet'); await pg.wait_for_timeout(1500); await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(600)
        ok(top == b1 == saved == await bal(pg), '6. after reload: header, saved record and shop show the same balance', (top, saved))
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
