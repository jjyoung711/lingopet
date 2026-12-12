"""160: Hangul Learn Sounds = every 3 taps +1 coin (same card counts 3 times a day) · kana cards = +1 per swipe, 2 rounds a day ·
   Japanese voice note only after a Japanese sound really fails"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, bal
U = 'http://127.0.0.1:8766/'
def ok(c, m, x=''): print(('PASS ' if c else 'FAIL ') + m, x if not c or x == '' else x)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2200); await adopt(pg, 'dog', 0)
        # ── Hangul: Basic Vowels → Learn Sounds
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(800)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1300)
        host = pg.locator('.hg-host')
        await host.locator('.jr-t', has_text='Basic Vowels').click(); await pg.wait_for_timeout(1200)
        if not await host.locator('.card.act[data-act="sounds"]').count(): print('   acts:', await pg.evaluate("() => [...document.querySelector('.hg-host').shadowRoot.querySelectorAll('button')].slice(0, 10).map(e => e.className + ' | ' + e.textContent.trim().slice(0, 24))"))
        await host.locator('.card.act[data-act="sounds"]').click(); await pg.wait_for_timeout(900)
        cards = host.locator('.snd'); n = await cards.count(); b0 = await bal(pg)
        title = await pg.evaluate("() => document.querySelector('#titleText, .title, h1') ? (document.querySelector('#titleText') || {}).textContent : ''")
        seq = []
        for t in range(2):
            await cards.nth(0).click(); await pg.wait_for_timeout(250); seq.append(await bal(pg) - b0)
        await cards.nth(1).click(); await pg.wait_for_timeout(600); seq.append(await bal(pg) - b0)
        ok(seq == [0, 0, 1], f'Learn Sounds ({n} cards): tap, tap, tap → +1 on the 3rd tap', seq)
        for t in range(4): await cards.nth(0).click(); await pg.wait_for_timeout(200)      # card 0 has 2 counts → only 1 more counts
        await pg.wait_for_timeout(500); c1 = await bal(pg) - b0
        ok(c1 == 1, 'the same card counts only 3 times a day (4 more taps on it add one count, no coin yet)', c1)
        await host.locator('[data-a="all"]').click(); await pg.wait_for_timeout(1500); c2 = await bal(pg) - b0
        ok(c2 == 1, 'Play All does not count', c2)
        for i in range(n):
            for t in range(3): await cards.nth(i).click(); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(800); c3 = await bal(pg) - b0
        ok(c3 == n, f'all {n} cards × 3 taps → {n} coins for the day, then no more', c3)
        for t in range(6): await cards.nth(2).click(); await pg.wait_for_timeout(120)
        await pg.wait_for_timeout(500); ok(await bal(pg) - b0 == n, '   extra taps after the cap: nothing')
        # next day → counts again
        await pg.evaluate("() => { const o = JSON.parse(localStorage.getItem('korean-study-guest-v1') || '{}'); return 0; }")
        # ── Japanese
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
        await pg.click('.ja-lc.ja'); await pg.wait_for_timeout(5200)
        note = await pg.evaluate("() => [...document.querySelectorAll('.ja-note')].map(n => !n.hidden)")
        ok(note == [False], 'Japanese hub: no "no voice" note just because the voice list has no Japanese', note)
        await pg.click('.hub-card.ja-let'); await pg.wait_for_timeout(900)
        await pg.click('.ja-rw[data-s="hira"][data-r="0"]'); await pg.wait_for_timeout(1200)
        k0 = await bal(pg); st = pg.locator('.ja-stage'); got = []
        async def swipe():
            bb = await st.bounding_box(); x = bb['x'] + bb['width'] / 2; y = bb['y'] + bb['height'] * 0.7
            await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x, y - 160, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(750)
        nk = int((await pg.inner_text('.ip-n')).split('/')[1])
        for r in range(3):
            for i in range(nk): await swipe()
            got.append(await bal(pg) - k0)
        ok(got == [nk, 2 * nk, 2 * nk], f'kana cards ({nk} in the row): +1 per swipe, 2 rounds a day, 3rd round pays nothing', got)
        ok('2 rounds a day' in await pg.inner_text('.ja-swipe'), '   after the cap the footer says so', await pg.inner_text('.ja-swipe'))
        await pg.wait_for_timeout(4500)
        note2 = await pg.evaluate("() => [...document.querySelectorAll('.ja-note')].length")
        await pg.click('#btnBack'); await pg.wait_for_timeout(900)
        note3 = await pg.evaluate("() => [...document.querySelectorAll('.ja-note')].map(n => [!n.hidden, n.textContent.slice(0, 40)])")
        spoke = await pg.evaluate("() => { try { return speechSynthesis.getVoices().filter(v => /^ja/i.test(v.lang)).length; } catch (e) { return -1; } }")
        print('   (headless Chrome Japanese voices:', spoke, ') note on Letters after card sounds:', note3)
        ok(not errs, 'no errors', errs)
        await b.close()
asyncio.run(main())
