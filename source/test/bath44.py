"""Enter the real bathroom screen for 22 breeds x 2 stages and save a crop of the pet canvas."""
import asyncio, sys, json, os, io
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from PIL import Image
PORT = sys.argv[1]; OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
BREEDS = 'pom golden shihtzu maltese greyhound yorkie jrt chihuahua white_poodle korshort ragdoll siamese british hamster djungarian lop minirex giraffe sloth capybara panda red_panda'.split()
SP = {'hamster':'hamster','djungarian':'hamster','lop':'rabbit','minirex':'rabbit','korshort':'cat','ragdoll':'cat','siamese':'cat','british':'cat'}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(900); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
        res = []
        for br in BREEDS:
            for stage in ('baby', 'young'):
                xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
                body = f"const now = Date.now(); S.dog.breed = '{br}'; S.dog.born = now; S.dog.at = now; S.dog.petClean = 60; S.dog.food = 90; S.dog.water = 90; S.dog.aff = 60; S.dog.status = 'home'; S.dog.xp = {xp}; S.inv = S.inv || {{}}; S.inv.shampoo = 3; S.tutorialDone = true; delete S.dog.outfit;"
                await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, body])
                errs.clear(); await pg.reload(); await pg.wait_for_timeout(900)
                await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1700)
                try:
                    await pg.locator('.rm-ent.bath').click(force=True); await pg.wait_for_timeout(2300)
                    scr = await pg.evaluate("() => document.getElementById('app').dataset.screen")
                    png = await pg.screenshot(); im = Image.open(io.BytesIO(png)).convert('RGB'); im.save(f'{OUT}/{br}_{stage}.png')
                    res.append({'breed': br, 'stage': stage, 'screen': scr, 'errs': errs[:2]})
                except Exception as e: res.append({'breed': br, 'stage': stage, 'err': str(e)[:120]})
                print(br, stage, res[-1].get('screen'), flush=True)
        json.dump(res, open(f'{OUT}/results.json', 'w'), ensure_ascii=False); await b.close()
asyncio.run(main())
