"""197단계: 아기 그림 — 입양 카드 · 이름 짓기 · 방(표정·동작) · 70 XP에 청년기"""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import INIT
SHOT = '/home/claude/hub/test/shots/'
SP, NTH = (sys.argv[1], int(sys.argv[2])) if len(sys.argv) > 2 else ('dog', 1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('response', lambda r: r.status >= 400 and bad.append(r.url.split('8766/')[-1]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500)
        if await pg.locator('.hub-shop, .hub-pet').count(): await pg.click('.hub-shop, .hub-pet')
        await pg.wait_for_timeout(1200); await pg.click('.j-next'); await pg.wait_for_timeout(300)
        await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(600)
        await pg.click(f'.j-sp[data-sp="{SP}"]'); await pg.wait_for_timeout(900)
        await pg.screenshot(path=SHOT + f'bb_cards_{SP}.png')
        print('cards baby:', await pg.locator('.j-breed svg.baby').count(), '/', await pg.locator('.j-breed').count())
        await pg.click(f'.j-breed >> nth={NTH}'); await pg.wait_for_timeout(300); await pg.click('.j-next'); await pg.wait_for_timeout(700)
        print('name hero baby:', await pg.locator('.j-hero svg.baby').count())
        await pg.screenshot(path=SHOT + f'bb_name_{SP}.png')
        await pg.fill('.j-field input', 'Bebe'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(1500)
        for _ in range(3):
            if await pg.locator('.j-next:visible, .cta:visible').count() and not await pg.locator('.rm-dog').count():
                await pg.locator('.j-next:visible, .cta:visible').first.click(); await pg.wait_for_timeout(1200)
        await pg.wait_for_timeout(1500)
        info = await pg.evaluate("""() => { const d = document.querySelector('.rm-dog'), s = document.querySelector('.pet-spr.big'); return d && { baby: d.classList.contains('baby'), sprBg: getComputedStyle(s).backgroundImage.split('/').slice(-2).join('/'), dog: d.getBoundingClientRect().toJSON(), spr: s.getBoundingClientRect().toJSON(), xp: window.__baby && __baby.stage() }; }""")
        print('room', info)
        await pg.screenshot(path=SHOT + f'bb_room_{SP}.png')
        r = await pg.evaluate("() => window.__clip && window.__clip('wave')"); await pg.wait_for_timeout(700)
        await pg.screenshot(path=SHOT + f'bb_wave_{SP}.png'); print('wave started', r)
        await pg.wait_for_timeout(1200)
        await pg.click('.pr-bar [data-k="food"]', force=True)
        for k in range(4):
            await pg.wait_for_timeout([700, 900, 900, 1200][k]); await pg.screenshot(path=SHOT + f'bb_eat{k}_{SP}.png')
        print('feed', await pg.evaluate("() => [window.__feed && window.__feed.phase, window.__feed && window.__feed.dish, (document.querySelector('.pr-msg') || {}).textContent]"))
        await pg.wait_for_timeout(3000)
        chip = await pg.evaluate("() => { const c = document.querySelector('#btnMe, .me-chip, .me-pet'); return c && c.innerHTML.includes('baby/'); }")
        print('header chip baby:', chip)
        # 70 XP → 청년기
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); window.__skipExitSave = true; }""")
        await pg.reload(); await pg.wait_for_timeout(2500)
        print('after 70 XP baby?', await pg.evaluate("() => { const d = document.querySelector('.rm-dog'); return d && d.classList.contains('baby'); }"))
        await pg.screenshot(path=SHOT + f'bb_adult_{SP}.png')
        print('404', bad); print('errors', errs); await b.close()
asyncio.run(main())
