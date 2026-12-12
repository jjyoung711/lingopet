import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT, URL
OUT = '/home/claude/hub/test/shots/'

async def xp(pg):
    return await pg.evaluate("() => { const b = document.querySelector('.pr-xp.v .xn'); return b ? parseInt(b.textContent) : null; }")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page(); errs = []
        pg.set_default_timeout(6000)
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg)
        await pg.wait_for_timeout(1200)
        x0 = await xp(pg); print('xp start', x0)
        sets = await pg.evaluate("() => { const q = __quest.state(); return q.sets; }")
        for L, ids in sets.items(): print(L, len(ids), ids)
        print('badge', await pg.inner_text('.quest-cta .qs-badge'))
        await pg.click('.quest-cta'); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT + 'q1_picker.png')
        await pg.click('.qs-lang[data-l="ja"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT + 'q2_ja.png')
        await pg.click('.qs-bk'); await pg.wait_for_timeout(500)
        await pg.click('.qs-lang[data-l="zh"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT + 'q3_zh.png')
        await pg.click('.qs-bk'); await pg.wait_for_timeout(500)
        await pg.click('.qs-lang[data-l="ko"]'); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT + 'q4_ko.png')
        await pg.click('.qs-x'); await pg.wait_for_timeout(500)
        # 일본어 퀘스트를 신호로 하나씩 채우기 (hiragana 카드 = 1개, 쓰기 3개)
        await pg.evaluate("""() => { const ev = (d) => window.dispatchEvent(new CustomEvent('study-ev', { detail: d }));
          ev({ k: 'right', game: 'ja-cards', evt: 'ja:ja-cards:swc:ja-hira:あ:x1' });
          for (let i = 0; i < 3; i++) ev({ k: 'right', game: 'ja-write', evt: 'ja:ja-write:ja-write:あ:s:' + i });
          for (let i = 0; i < 5; i++) ev({ k: 'right', game: 'merge', evt: 'snu:merge:jv-countries:にほん:s:' + i });
          for (let i = 0; i < 5; i++) ev({ k: 'right', game: 'zh-tones', evt: 'zh:zh-tones:zh-tones:pinyin:ma1:s:' + i });
          ev({ k: 'right', game: 'zh-sounds', evt: 'zh:zh-sounds:zht:tones:abc:s:1' }); }""")
        await pg.wait_for_timeout(800)
        st = await pg.evaluate("() => { const q = __quest.state(); return { ok: q.ok, p: q.p, xp: q.xp, last: q.last }; }")
        print('after signals', st)
        print('done per lang', await pg.evaluate("() => ['ko','ja','zh'].map((L) => L + ':' + (10 - __quest.left(L)))"))
        x1 = await xp(pg); print('xp after quests', x0, '->', x1)
        print('badge (last lang ko)', await pg.inner_text('.quest-cta .qs-badge'))
        # 오늘 첫 한 판 → 불꽃 + 10 XP, 두 번째 판은 XP 없음
        await pg.evaluate("() => __gameDoneTest('test')"); await pg.wait_for_timeout(500)
        toast = await pg.inner_text('.sk-toast') if await pg.locator('.sk-toast').count() else ''
        await pg.screenshot(path=OUT + 'q5_streak_xp.png')
        x2 = await xp(pg); print('xp after first study', x1, '->', x2, '| toast:', toast.replace('\n', ' '))
        await pg.wait_for_timeout(3200)
        await pg.evaluate("() => __gameDoneTest('test')"); await pg.wait_for_timeout(500)
        x3 = await xp(pg); print('xp after second game same day', x2, '->', x3)
        await pg.click('.quest-cta'); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT + 'q6_picker_progress.png')
        # Go 단추가 각 언어에서 화면을 여는지
        for L in ['ja', 'zh', 'ko']:
            if not await pg.locator('.qs-sheet').count():
                await pg.click('.quest-cta'); await pg.wait_for_timeout(500)
            if await pg.locator('.qs-lang').count() == 0:
                await pg.click('.qs-bk'); await pg.wait_for_timeout(400)
            await pg.click(f'.qs-lang[data-l="{L}"]'); await pg.wait_for_timeout(500)
            gos = await pg.eval_on_selector_all('.qs-go', 'els => els.map((e) => e.dataset.go)')
            for i, g in enumerate(gos):
                await pg.evaluate("(g) => __quest.go(g)", g); await pg.wait_for_timeout(700)
                vid = await pg.evaluate("() => { const v = document.querySelector('#view, .view, main'); return (document.querySelector('[data-screen]') || {}).dataset ? document.title + ' | ' + (document.querySelector('.h-title, .title, header h1') || {}).textContent : ''; }")
                print('  go', L, g, '->', (vid or '')[:80])
            await pg.evaluate("() => { const s = document.querySelector('.qs-sheet'); if (s) s.remove(); }")
            await pg.goto(URL); await pg.wait_for_timeout(2500)
            if not await pg.locator('.quest-cta').count(): print('  no quest button after reload')
        print('errors', errs[:8])
        await b.close()
asyncio.run(main())
