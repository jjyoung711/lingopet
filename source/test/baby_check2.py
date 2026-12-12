"""197단계 확인 2: 아기 — 낮잠 · 목욕(젖기·거품·헹굼·말리기) · 모자+목 장식 · 햄스터 물"""
import asyncio, sys
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room, shop
SHOT = '/home/claude/hub/test/shots/'
SP, NTH, HEAD, NECK = (sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]) if len(sys.argv) > 4 else ('dog', 1, 'hat-beret', 'neck-bandana')
async def clipat(pg, name):
    return await pg.evaluate("() => { const c = document.querySelector('.pet-clip'); return c && !c.hidden ? c.style.backgroundPosition : 'spr:' + document.querySelector('.pet-spr.big').style.backgroundPosition; }")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bebe')
        await mod(pg, f"S.tutorialDone = true; S.coins.balance = 300; S.dog.at = Date.now(); S.dog.petClean = 60; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 90; S.inv.shampoo = 5; S.inv.food = 5; S.inv.water = 5; S.acc.own['{HEAD}'] = 1; S.acc.own['{NECK}'] = 1; S.acc.wear[S.dog.id] = {{ head: '{HEAD}', neck: '{NECK}' }};"); await room(pg)
        await pg.wait_for_timeout(1500)
        print('baby', await pg.evaluate("() => !!document.querySelector('.rm-dog.baby')"), 'acc', await pg.evaluate("() => [...document.querySelectorAll('.bb-acc *')].filter(e => e.getBoundingClientRect().width > 2).length"))
        dog = await pg.locator('.rm-dog').bounding_box(); clip = {'x': max(0, dog['x'] - 70), 'y': max(0, dog['y'] - 90), 'width': min(390, dog['width'] + 140), 'height': dog['height'] + 120}
        await pg.screenshot(path=SHOT + f'bc_acc_{SP}.png', clip=clip)
        # 낮잠
        await pg.evaluate("() => window.__petNap(true)"); await pg.wait_for_timeout(2500)
        print('nap', await clipat(pg, 'sleep'), await pg.evaluate("() => document.querySelector('.rm-dog').className"))
        dog = await pg.locator('.rm-dog').bounding_box(); clip = {'x': max(0, dog['x'] - 70), 'y': max(0, dog['y'] - 90), 'width': min(390, dog['width'] + 140), 'height': dog['height'] + 120}
        await pg.screenshot(path=SHOT + f'bc_nap_{SP}.png', clip=clip)
        await pg.evaluate("() => window.__petNap(false)"); await pg.wait_for_timeout(1500)
        # 목욕
        await pg.click('.pr-bar [data-k="shampoo"]', force=True); await pg.wait_for_timeout(900)
        print('bath wet', await clipat(pg, 'wet'))
        await pg.screenshot(path=SHOT + f'bc_bath0_{SP}.png')
        if await pg.locator('.b3-step[data-s="scrub"]').count():
            await pg.evaluate("() => document.querySelector('.b3-step[data-s=\"scrub\"]').click()"); await pg.wait_for_timeout(600)
            box = await pg.evaluate("() => { const b = document.querySelector('.rm-dog').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
            cx, cy = box[0] + box[2] / 2, box[1] + box[3] / 2
            await pg.mouse.move(cx - 30, cy); await pg.mouse.down()
            for i in range(40): await pg.mouse.move(cx + (30 if i % 2 else -30), cy + (i % 5 - 2) * 8, steps=3)
            print('bath scrub', await clipat(pg, 'scrub')); await pg.screenshot(path=SHOT + f'bc_bath1_{SP}.png')
            await pg.mouse.up(); await pg.wait_for_timeout(400)
        print('errors', errs); await b.close()
asyncio.run(main())
