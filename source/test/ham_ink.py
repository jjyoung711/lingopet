import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
from PIL import Image, ImageChops
import io
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
SETUP = """
S.dog.breed = '%(br)s'; const now = Date.now(); S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 80; S.dog.water = 80; S.dog.aff = 50; S.dog.status = 'home'; S.dog.xp = %(xp)s; S.tutorialDone = true;
"""
async def meas(b, port, br, stage):
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page()
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
    await adopt(pg, 'hamster', 0, 'Bebe')
    xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
    key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
    await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP % {'br': br, 'xp': xp}])
    await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2600)
    await pg.add_style_tag(content='.pr-msg,.pr-say,.pr-bubble{display:none!important}')
    box = await pg.evaluate("() => { const r = document.querySelector('.rm-dog').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }")
    clip = {'x': max(0, box[0] - 40), 'y': box[1] - 40, 'width': box[2] + 80, 'height': box[3] + 80}
    a = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')
    await pg.evaluate("() => { document.querySelector('.rm-dog').style.visibility = 'hidden'; }"); await pg.wait_for_timeout(120)
    c = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB')
    d = ImageChops.difference(a, c).convert('L').point(lambda v: 255 if v > 40 else 0); bb = d.getbbox()
    await ctx.close()
    return {'port': port, 'br': br, 'stage': stage, 'box': [round(v) for v in box], 'ink_wh': [round((bb[2]-bb[0])/2), round((bb[3]-bb[1])/2)] if bb else None, 'ink_frac_h': round((bb[3]-bb[1])/2/box[3], 3) if bb else None}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for port in (8766, 8767):
            for br in ('hamster', 'djungarian'):
                for st in ('young', 'baby'):
                    try: print(json.dumps(await meas(b, port, br, st)))
                    except Exception as e: print(port, br, st, 'ERR', str(e)[:100])
        await b.close()
asyncio.run(main())
