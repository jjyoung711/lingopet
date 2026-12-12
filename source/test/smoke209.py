"""209단계: 앱 전체 한 바퀴 — 화면마다 열어 보고 오류(페이지 오류·콘솔 오류)를 모음"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room, shop
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); pg.set_default_timeout(4000); errs = []; step = ['start']
        pg.on('pageerror', lambda e: errs.append((step[0], 'PAGE', str(e)[:200])))
        pg.on('console', lambda m: errs.append((step[0], 'CONSOLE', m.text[:200])) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'cat', 0, 'Nabi')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 300; S.inv.food = 5; S.inv.water = 5; S.inv.shampoo = 5;")
        scr = lambda: pg.evaluate("() => document.getElementById('app').dataset.screen")
        async def go(name, fn, wait=900):
            step[0] = name
            try: await fn(); await pg.wait_for_timeout(wait); print(f'{name:28s} → {await scr()}')
            except Exception as e: print(f'{name:28s} !! {str(e)[:120]}')
        async def back(n=1):
            for _ in range(n):
                if await pg.locator('#btnBack:visible').count(): await pg.click('#btnBack'); await pg.wait_for_timeout(500)
        await go('room', lambda: room(pg))
        await go('feed', lambda: pg.click('.pr-bar [data-k="food"]', force=True), 3500)
        await go('quests', lambda: pg.click('.quest-cta'), 600); await pg.click('.qs-x'); await pg.wait_for_timeout(300)
        await go('album', lambda: pg.click('.album-cta')); await back()
        await go('shop care', lambda: shop(pg, 'care')); await go('shop furn', lambda: pg.click('.sh-tabs button[data-k="furniture"]')); await go('shop wear', lambda: pg.click('.sh-tabs button[data-k="wear"]'))
        await go('study hub', lambda: pg.evaluate("() => document.getElementById('btnWork').click()"))
        await go('korean', lambda: pg.click('.ja-lc.ko'))
        await go('basic', lambda: pg.click('.hub-card.basic')); await back()
        await go('hangul', lambda: pg.click('.hub-card.hangul'), 1500); await back()
        await go('vocab', lambda: pg.click('.hub-card.vocab')); await go('book', lambda: pg.click('.hub-card.book >> nth=0')); await go('level 1A', lambda: pg.click('.lv-card >> nth=0')); await go('unit 1-1', lambda: pg.click('.toc-card >> nth=0'))
        for g in ['Jamo', 'Picture', 'Check the Meaning', 'Word Rain', 'Word Connect', 'Say the Word', 'Say It on the Beat']:
            await go('game ' + g, lambda g=g: pg.click(f'.gcard:has-text("{g}")'), 2200); await back()
            if await scr() != 'modes': await pg.wait_for_timeout(400)
        await back(4)
        await go('conj', lambda: pg.click('.hub-card.conj')); await back()
        await go('streak', lambda: pg.click('.hub-streak')); await back()
        await go('lang pick', lambda: back(1))
        await go('japanese', lambda: pg.click('.ja-lc.ja')); await go('ja letters', lambda: pg.click('.ja-let')); await go('ja cards', lambda: pg.click('.ja-rw >> nth=0'), 2000); await back(3)
        await go('chinese', lambda: pg.click('.ja-lc.zh'), 1200); await go('pinyin', lambda: pg.locator('button', has_text='Pinyin').first.click(), 1500)
        for i in range(6): await go(f'pinyin {i+1}', lambda i=i: pg.locator('.py-stage').nth(i).click(), 1300); await back()
        await go('stats', lambda: pg.goto('http://127.0.0.1:8766/index.html'), 1500)
        print('\nERRORS', len(errs)); [print(' ', e) for e in errs[:30]]
        await b.close()
asyncio.run(main())
