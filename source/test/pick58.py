"""58장 확인: 펫 고르기 카드(카피바라·판다 아기) 기본 → 탭 웃음 → 기본 → 이름 짓기 / 청년 레서판다 모자·목걸이"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room
SHOT = '/home/claude/hub/test/shots/p58_'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1200); await pg.mouse.click(5, 300)
        if await pg.locator('.hub-shop, .hub-pet').count(): await pg.click('.hub-shop, .hub-pet')
        await pg.wait_for_timeout(1500); await pg.click('.j-next'); await pg.wait_for_timeout(300)
        await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(700)
        await pg.click('.j-sp[data-sp="other"]'); await pg.wait_for_timeout(900)
        cards = pg.locator('.j-breed'); pos = "el => { const f = el.querySelector('[style*=background-position], .pet-fig'); return f ? (f.style.backgroundPosition || [...el.querySelectorAll('*')].map(x => x.style && x.style.backgroundPosition).filter(Boolean)[0]) : ''; }"
        for n, nm in ((2, 'capybara'), (3, 'panda')):
            c = cards.nth(n); await c.scroll_into_view_if_needed()
            await c.screenshot(path=SHOT + f'{nm}_0.png'); p0 = await c.evaluate(pos)
            await c.click(); await pg.wait_for_timeout(250); await c.screenshot(path=SHOT + f'{nm}_1.png'); p1 = await c.evaluate(pos)
            await pg.wait_for_timeout(1500); await c.screenshot(path=SHOT + f'{nm}_2.png'); p2 = await c.evaluate(pos)
            print(nm, 'card frames', p0, '→', p1, '→', p2, 'src', await c.evaluate("el => [...el.querySelectorAll('*')].map(x => getComputedStyle(x).backgroundImage).filter(s => s && s !== 'none')[0] || ''"))
        await pg.click('.j-next'); await pg.wait_for_timeout(900)
        await pg.locator('.j-hero').screenshot(path=SHOT + 'panda_name.png')
        print('naming hero', await pg.evaluate("() => [...document.querySelectorAll('.j-hero *')].map(x => getComputedStyle(x).backgroundImage).filter(s => s && s !== 'none')[0] || ''"))
        await b.close()
        # 청년 레서판다 + 모자·목걸이
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'other', 4, 'Rua')
        for head, neck, tag in (('hat-beret', 'neck-bandana', 'a'), ('hat-cap', 'neck-bow', 'b')):
            await mod(pg, f"S.tutorialDone = true; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 90; const now = Date.now(); S.dog.xp = {{ v: 80, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }}; S.acc.own['{head}'] = 1; S.acc.own['{neck}'] = 1; S.acc.wear[S.dog.id] = {{ head: '{head}', neck: '{neck}' }};")
            await room(pg); await pg.wait_for_timeout(1500)
            d = await pg.locator('.rm-dog').bounding_box()
            await pg.screenshot(path=SHOT + f'rpy_{tag}.png', clip={'x': max(0, d['x'] - 60), 'y': max(0, d['y'] - 80), 'width': min(390, d['width'] + 120), 'height': d['height'] + 100})
            print('young red panda', tag, 'stage', await pg.evaluate("() => __baby.stage()"), 'acc shown', await pg.evaluate("() => [...document.querySelectorAll('.pet-acc *, .bb-acc *, .rm-dog [class*=acc] *')].filter(e => e.getBoundingClientRect().width > 2).length"))
        print('errors', errs); await b.close()
asyncio.run(main())
