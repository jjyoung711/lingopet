"""206단계 확인: 아기 액세서리 (방 표정·동작, 옷장 입어 보기) → 어른이 되어도 그대로"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room, shop
SHOT = '/home/claude/hub/test/shots/b206_'
SP, NTH, HEAD, NECK = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append((str(e) + ' @ ' + (e.stack or ''))[:600]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bebe')
        base = f"S.tutorialDone = true; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 90; S.acc.own['{HEAD}'] = 1; S.acc.own['{NECK}'] = 1; S.acc.wear[S.dog.id] = {{ head: '{HEAD}', neck: '{NECK}' }}; S.coins.balance = 50;"
        async def shots(tag):
            await room(pg); await pg.wait_for_timeout(1400)
            d = await pg.locator('.rm-dog').bounding_box(); clip = {'x': max(0, d['x'] - 50), 'y': max(0, d['y'] - 70), 'width': min(390, d['width'] + 100), 'height': d['height'] + 90}
            info = await pg.evaluate("() => ({ baby: !!document.querySelector('.rm-dog.baby'), key: document.querySelector('.rm-dog .pa-l') ? document.querySelector('.rm-dog .pa-l').getAttribute('style').slice(0, 60) : '', items: [...document.querySelectorAll('.rm-dog .pa-it')].map(e => e.dataset.id) })")
            print(tag, info)
            await pg.screenshot(path=SHOT + f'{SP}{NTH}_{tag}_normal.png', clip=clip)
            for ex in ('happy', 'lonely', 'tired'):
                await pg.evaluate(f"() => {{ const s = document.querySelector('.rm-dog .pet-spr'); if (window.__setExpr) __setExpr('{ex}'); }}")
            for n in ('wave', 'tilt', 'blink'):
                await pg.evaluate(f"() => window.__clip && __clip('{n}')"); await pg.wait_for_timeout(330)
                await pg.screenshot(path=SHOT + f'{SP}{NTH}_{tag}_{n}.png', clip=clip); await pg.wait_for_timeout(1500)
        await mod(pg, base); await shots('baby')
        # 옷장
        await shop(pg, 'wear'); await pg.wait_for_timeout(900)
        f = pg.locator('.wr-fig'); 
        if await f.count(): await f.first.screenshot(path=SHOT + f'{SP}{NTH}_wardrobe.png')
        print('wardrobe baby', await pg.evaluate("() => !!document.querySelector('.wr-pet .pet-spr.baby')"), await pg.evaluate("() => [...document.querySelectorAll('.wr-pet .pa-it')].map(e => e.dataset.id)"))
        await mod(pg, base + " const now = Date.now(); S.dog.xp = { v: 80, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 };")
        await shots('adult')
        print('errors', errs); await b.close()
asyncio.run(main())
