"""옷 입은 펫: 방에서 가만히 있기 → 장난감 놀이까지 화면을 연속으로 찍어 옷이 빠지는 프레임이 없는지 확인.
python3 outfit_wear.py <breed> <baby|young> [theme] [toy]   (사이트 8766 필요)"""
import asyncio, sys, io, json
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from PIL import Image
from coins import adopt, INIT
from home2 import mod
from toyutil import drag_toy
BREED = sys.argv[1] if len(sys.argv) > 1 else 'maltese'; STAGE = sys.argv[2] if len(sys.argv) > 2 else 'young'
THEME = sys.argv[3] if len(sys.argv) > 3 else 'cozy_cabin'; TOY = sys.argv[4] if len(sys.argv) > 4 else 'dog.rope'
OUT = f'/tmp/wd/app/{BREED}_{STAGE}_{THEME}'
def red(im):      # 체크 조끼의 빨간 천 픽셀 수
    px = im.convert('RGB').resize((im.width // 2, im.height // 2)).getdata(); return sum(1 for r, g, b in px if r > 110 and g < 75 and b < 80 and r - g > 60)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Bo')
        xp = 70 if STAGE == 'young' else 3
        await mod(pg, f"S.tutorialDone = true; S.coins.balance = 500; const now = Date.now(); S.dog.breed = '{BREED}'; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 60; S.dog.water = 60; S.dog.aff = 40; S.dog.xp = {{ v: {xp}, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }}; S.outfits = {{ {THEME}: 1 }}; S.dog.outfit = '{THEME}'; S.inv = Object.assign(S.inv || {{}}, {{ 'dog.rope': 3, 'toy-rubber-duck': 3 }});")
        await pg.reload(); await pg.wait_for_timeout(2500)
        for sel in ('#btnPet', '#btnMe'):
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") == 'room': break
            if await pg.locator(sel).count(): await pg.click(sel, force=True); await pg.wait_for_timeout(2200)
        info = await pg.evaluate("() => ({ screen: document.querySelector('#app').dataset.screen, worn: window.__pet.S.dog.outfit, breed: window.__pet.S.dog.breed, layers: document.querySelectorAll('[data-outfit-layer]').length })")
        print('room', info)
        await pg.wait_for_timeout(1500)
        async def crop():
            r = await pg.evaluate("() => { const d = document.querySelector('.rm-dog').getBoundingClientRect(); return [d.left, d.top, d.width, d.height]; }")
            x, y, w, h = r; pad = 46; clip = {'x': max(0, x - pad), 'y': max(0, y - pad), 'width': min(390, w + 2 * pad), 'height': h + 2 * pad}
            return Image.open(io.BytesIO(await pg.screenshot(clip=clip)))
        shots = []; marks = []
        for _ in range(5): shots.append(await crop()); marks.append('idle'); await pg.wait_for_timeout(180)
        await pg.evaluate("() => { window.__toyDone = null; }")
        await drag_toy(pg, TOY, 0.7)
        for k in range(46):
            shots.append(await crop()); marks.append('play'); await pg.wait_for_timeout(140)
            if await pg.evaluate("() => window.__toyDone") and k > 6: break
        for _ in range(6): await pg.wait_for_timeout(200); shots.append(await crop()); marks.append('after')
        reds = [red(s) for s in shots]; print('garment px per shot', reds)
        naked = [i for i, v in enumerate(reds) if v < 40]; print('shots', len(shots), 'without garment', naked, [marks[i] for i in naked][:8])
        cell = 150; cols = 10; sel = shots[::max(1, len(shots) // 40)][:40]; sheet = Image.new('RGB', (cols * cell, ((len(sel) + cols - 1) // cols) * cell), (255, 255, 255))
        for n, s in enumerate(sel): t = s.convert('RGB'); t.thumbnail((cell, cell)); sheet.paste(t, ((n % cols) * cell, (n // cols) * cell))
        sheet.save(OUT + '.png'); print('saved', OUT + '.png', 'errors', errs[:3]); await b.close()
asyncio.run(main())
