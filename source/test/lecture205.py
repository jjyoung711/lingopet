"""205단계: 한글 입문·발음 강의 영어 설명이 중간에 끊기는지 — 가짜 음성으로 누가 cancel 하는지 기록"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
MOCK = open('/home/claude/hub/test/tts_mock.js').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT.replace("speechSynthesis", "__noSpeech") if 'speechSynthesis' in INIT else INIT); await ctx.add_init_script(MOCK)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1200); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(800)
        await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(800)
        await pg.click('.hub-card.hangul'); await pg.wait_for_timeout(1200)
        await pg.wait_for_timeout(800)
        R = "document.querySelector('.hg-host').shadowRoot"
        async def items():
            return await pg.evaluate("() => { const R = " + R + "; return [...R.querySelectorAll('button, [class*=card]')].map(e => e.className.slice(0,40) + ':' + e.textContent.trim().replace(/\\s+/g,' ').slice(0,40)).slice(0,30); }")
        async def tap(sel, n=0):
            await pg.evaluate("([s, n]) => { const R = " + R + "; R.querySelectorAll(s)[n].click(); }", [sel, n]); await pg.wait_for_timeout(1200)
        await tap('.jr-n', 0); print('intro', await items())
        await tap('.card.unit.chap', 0); print('chap', await items())
        for k in range(40):
            await pg.wait_for_timeout(1000)
            st = await pg.evaluate("() => { const R = " + R + "; const c = R.querySelector('.cap, .caption, [class*=cap]'); return c ? c.textContent.trim().slice(0, 50) : ''; }")
            if k % 5 == 0: print(k, 'cap', st)
            nxt = await pg.evaluate("() => { const R = " + R + "; const b = [...R.querySelectorAll('button')].find(x => /next|continue/i.test(x.getAttribute('aria-label') || x.textContent)); return b ? (b.disabled ? 'dis' : (b.getAttribute('aria-label') || b.textContent).trim().slice(0,20)) : ''; }")
            if k % 5 == 0: print('   next', nxt)
        print(json.dumps([x for x in await pg.evaluate("() => window.__tts")], ensure_ascii=False)[:3000])
        print('errors', errs); await b.close()
asyncio.run(main())
