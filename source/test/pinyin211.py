import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT, URL, bal
OUT = '/home/claude/hub/test/shots/'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []; net = []
        pg.set_default_timeout(6000)
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' and 'TUNNEL' not in m.text and 'INVALID_URL' not in m.text else None)
        pg.on('request', lambda r: net.append(r.url.split('/')[-1]) if '/pinyin/' in r.url else None)
        await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg); await pg.wait_for_timeout(800)
        c0 = await bal(pg)
        await pg.evaluate("() => __quest.go('zh')"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUT + 'p0_menu.png')
        print('menu:', (await pg.inner_text('.pyg-menu')).replace('\n', ' | ')[:200])
        await pg.click('[data-act="start"]'); await pg.wait_for_timeout(700)
        st = lambda: pg.inner_text('.pyg-status')
        nxt = '.pyg-next'
        print('step1 title:', await pg.inner_text('.pyg-card h2'), '| next disabled:', await pg.is_disabled(nxt))
        await pg.screenshot(path=OUT + 'p1_compare.png')
        for i in (0, 1):
            await pg.click(f'[data-model="{i}"]'); await pg.wait_for_timeout(2200)
        print('after both heard: next disabled:', await pg.is_disabled(nxt), '| status:', repr(await st()))
        await pg.click(nxt); await pg.wait_for_timeout(600)
        # step 2: listen then choose — try the first answer
        print('step2 title:', await pg.inner_text('.pyg-card h2'), '| answers disabled before listening:', await pg.is_disabled('[data-answer] >> nth=0'))
        await pg.click('[data-play]'); await pg.wait_for_timeout(2000)
        await pg.click('[data-answer] >> nth=0'); await pg.wait_for_timeout(400)
        wrong = await pg.locator('.is-wrong').count()
        print('first pick wrong?', bool(wrong), '| status:', repr((await st())[:80]))
        if wrong:
            await pg.wait_for_timeout(2500)      # replay of the same sound
            await pg.screenshot(path=OUT + 'p2_wrong.png')
            print('after replay, right answer enabled:', not await pg.is_disabled('[data-answer]:not(.is-wrong)'))
            await pg.click('[data-answer]:not(.is-wrong)'); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT + 'p2_right.png')
        print('right shown:', await pg.locator('.is-right').count(), '| feedback:', repr(await st()), '| coins', c0, '->', await bal(pg))
        await pg.click(nxt); await pg.wait_for_timeout(600)
        # step 3 word — go back halfway, then continue
        print('step3 title:', await pg.inner_text('.pyg-card h2'))
        await pg.screenshot(path=OUT + 'p3_word.png')
        await pg.click('#btnBack'); await pg.wait_for_timeout(700)
        print('menu after back:', (await pg.inner_text('.pyg-today')).replace('\n', ' | '))
        await pg.click('[data-act="start"]'); await pg.wait_for_timeout(700)
        print('resumed at:', await pg.inner_text('.pyg-position'), '|', await pg.inner_text('.pyg-card h2'))
        await pg.click('[data-play]'); await pg.wait_for_timeout(2500)
        print('word heard, next enabled:', not await pg.is_disabled(nxt), '| status:', repr(await st()))
        await pg.click(nxt); await pg.wait_for_timeout(600)
        print('step4 title:', await pg.inner_text('.pyg-card h2'))
        await pg.click('[data-play]'); await pg.wait_for_timeout(2000)
        await pg.click('[data-answer] >> nth=0'); await pg.wait_for_timeout(400)
        if await pg.locator('.is-wrong').count():
            await pg.wait_for_timeout(2500); await pg.click('[data-answer]:not(.is-wrong)'); await pg.wait_for_timeout(500)
        print('transfer feedback:', repr(await st()))
        await pg.screenshot(path=OUT + 'p4_transfer.png')
        x_before = await pg.evaluate("() => { const b = document.querySelector('.pr-xp.v .xn'); return b ? b.textContent : '' }")
        await pg.click(nxt); await pg.wait_for_timeout(900)
        toast = await pg.inner_text('.sk-toast') if await pg.locator('.sk-toast').count() else ''
        print('finished:', (await pg.inner_text('.pyg-complete')).replace('\n', ' | ')[:160], '| toast:', toast.replace('\n', ' '))
        await pg.click('.pyg-read summary'); await pg.wait_for_timeout(300)
        rec = pg.locator('[data-record]')
        print('record button visible:', await rec.is_visible())
        if await rec.is_visible():
            await rec.click(); await pg.wait_for_timeout(1200)
            print('mic denied note:', repr(await pg.inner_text('.pyg-read-box [role=status]')))
        await pg.click('[data-model]'); await pg.wait_for_timeout(1800)
        print('model note:', repr(await pg.inner_text('.pyg-read-box [role=status]')))
        await pg.screenshot(path=OUT + 'p5_done.png')
        await pg.click('.pyg-complete .cta'); await pg.wait_for_timeout(700)
        print('menu now:', (await pg.inner_text('.pyg-today')).replace('\n', ' | ') if await pg.locator('.pyg-today').count() else '-')
        print('quest zh-lesson:', await pg.evaluate("() => { const q = __quest.state(); return [q.sets.zh.includes('zh-lesson'), q.ok['zh-lesson'] || 0]; }"))
        # sound lookup
        await pg.click('[data-act="library"]'); await pg.wait_for_timeout(800)
        await pg.click('.pyg-lookup summary'); await pg.wait_for_timeout(200)
        for q in ('ma', 'ma3', 'lv4', 'lu:4', 'shuang'):
            await pg.fill('.pyg-lookup input', q); await pg.wait_for_timeout(900)
            res = await pg.eval_on_selector_all('.pyg-lookup-list button', 'els => els.map((e) => e.textContent)')
            print('lookup', q, '->', res, '|', await pg.inner_text('.pyg-lookup [role=status]'))
        await pg.fill('.pyg-lookup input', 'lv4'); await pg.wait_for_timeout(800)
        n0 = len(net); await pg.click('.pyg-lookup-list button >> nth=0'); await pg.wait_for_timeout(3000)
        print('tap lv4 -> fetched', net[n0:], '| status:', repr(await pg.inner_text('.pyg-lookup [role=status]')))
        await pg.screenshot(path=OUT + 'p6_lookup.png')
        print('pinyin files fetched:', sorted(set(net)))
        # next day: review
        await ctx.add_init_script("(() => { const D = Date, off = 86400000 + 3600000; const now = D.now; Date.now = () => now() + off; })()")
        await pg.goto(URL); await pg.wait_for_timeout(2500)
        await pg.evaluate("() => __quest.go('zh')"); await pg.wait_for_timeout(900)
        print('next day menu:', (await pg.inner_text('.pyg-menu')).replace('\n', ' | ')[:220])
        await pg.screenshot(path=OUT + 'p7_review.png')
        if await pg.locator('[data-act="review"]').count():
            await pg.click('[data-act="review"]'); await pg.wait_for_timeout(700)
            print('review screen:', await pg.inner_text('.pyg-position'), '|', await pg.inner_text('.pyg-card h2'))
            await pg.screenshot(path=OUT + 'p8_review_q.png')
        print('errors', errs[:8])
        await b.close()
asyncio.run(main())
