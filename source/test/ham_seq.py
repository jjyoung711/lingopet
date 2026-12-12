import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
from PIL import Image
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
br, stage, kind = sys.argv[1], sys.argv[2], sys.argv[3]
SETUP = """
S.dog.breed = '%(br)s'; const now = Date.now(); S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.tutorialDone = true;
S.home = { hamster: { created: now, items: { 'ham.bottle.1': { sp: 'hamster', slot: 'bottle', at: now, pos: [0.3, 0.75] }, 'ham.bowl.1': { sp: 'hamster', slot: 'dish', at: now, pos: [0.65, 0.8] } }, hamsterCareSetup: 1 } };
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page()
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
        await adopt(pg, 'hamster', 0, 'Bebe')
        xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
        key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
        await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP % {'br': br, 'xp': xp}])
        await pg.reload(); await pg.wait_for_timeout(900)
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2200)
        idle = await pg.evaluate("() => { const r = document.querySelector('.rm-dog').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }")
        await pg.screenshot(path='shots/seq_idle.png', clip={'x': 0, 'y': 330, 'width': 390, 'height': 260})
        await pg.locator(f'.pr-bar .it[data-k="{kind}"]').click(force=True)
        n = 0; seen = []; marks = []
        for i in range(60):
            await pg.wait_for_timeout(110)
            f = await pg.evaluate("() => window.__feed ? window.__feed.phase : null")
            if f in ('approach', 'drink', 'eat'):
                await pg.screenshot(path=f'shots/seq_{n:02d}.png', clip={'x': 0, 'y': 330, 'width': 390, 'height': 260}); marks.append(f); n += 1
            if f == 'done' or n >= 14: break
        print('idle dog box', idle, 'frames', marks)
        ims = [Image.open('shots/seq_idle.png').convert('RGB')] + [Image.open(f'shots/seq_{i:02d}.png').convert('RGB') for i in range(n)]
        w, h = ims[0].size; cols = 5; rows = (len(ims) + cols - 1) // cols
        sh = Image.new('RGB', (w * cols, h * rows), (255, 255, 255))
        for i, im in enumerate(ims): sh.paste(im, ((i % cols) * w, (i // cols) * h))
        sh.thumbnail((2400, 1400)); sh.save(f'/tmp/seq_{br}_{stage}_{kind}.png'); print(sh.size)
        await b.close()
asyncio.run(main())
