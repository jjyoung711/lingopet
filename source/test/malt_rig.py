import asyncio, sys, io, json
from playwright.async_api import async_playwright
from coins import adopt, INIT as I0
from PIL import Image
INIT = I0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'; TAG = sys.argv[2] if len(sys.argv) > 2 else 'after'
SETUP = """const now = Date.now(); S.dog.breed = 'maltese'; S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 50; S.dog.status = 'home'; S.dog.xp = {v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.tutorialDone = true; delete S.dog.outfit; S.home = S.home || {}; S.home.dog = { created: now, items: { 'dog.bowls.free': { sp: 'dog', slot: 'dish', at: now } } };"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
        await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP])
        await pg.reload(); await pg.wait_for_timeout(900)
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(3000)
        await pg.add_style_tag(content='.pr-msg,.bubble,.pr-hud{display:none!important}')
        await pg.evaluate("() => { window.__feed = {}; }")
        r0 = await pg.evaluate("() => { const d = document.querySelector('.rm-dog').getBoundingClientRect(); return [d.x, d.y, d.width, d.height]; }")
        frames = []; 
        async def shot():
            r = await pg.evaluate("() => { const d = document.querySelector('.rm-dog').getBoundingClientRect(); return [d.x, d.y, d.width, d.height]; }")
            clip = {'x': max(0, min(390 - 240, r[0] + r[2] / 2 - 120)), 'y': r[1] - 20, 'width': 240, 'height': r[3] + 50}
            return Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')
        frames.append(await shot())
        await pg.locator('.pr-bar .it[data-k="water"]').click(force=True)
        seen = []
        for i in range(90):
            await pg.wait_for_timeout(110)
            st = await pg.evaluate("() => ({ ph: (window.__feed||{}).phase, rig: !!document.querySelector('.pet-rig'), fr: (window.__feed||{}).frames||'' })")
            seen.append(st['ph'])
            if st['ph'] in ('eat',) or st['rig']: frames.append(await shot())
            if st['ph'] == 'done': break
        await pg.wait_for_timeout(1400); frames.append(await shot())
        info = await pg.evaluate("() => ({ feed: window.__feed, rig: !!document.querySelector('.pet-rig') })")
        print('feed', info, 'errs', errs[:3], 'frames', len(frames))
        sel = frames if len(frames) <= 14 else [frames[round(i * (len(frames) - 1) / 13)] for i in range(14)]
        w, h = sel[0].size; cols = 7; rows = (len(sel) + cols - 1) // cols
        sh = Image.new('RGB', (w * cols, h * rows), 'white')
        for i, f in enumerate(sel): sh.paste(f, ((i % cols) * w, (i // cols) * h))
        sh.save(f'/tmp/malt_{TAG}.png'); print(sh.size)
        await b.close()
asyncio.run(main())
