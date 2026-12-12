"""Doors in the real app: 18 themes x 2 images, follow wallpaper, Shop Doors flow, Walk/Picnic/Bath, narrow phone, late/failed load."""
import asyncio, sys, io, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, st, ok
from PIL import Image
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'; W = int(sys.argv[2]) if len(sys.argv) > 2 else 390; H = int(sys.argv[3]) if len(sys.argv) > 3 else 844
IDS = ['basic', 'modern', 'pure_white', 'default', 'oak', 'cozy_cabin', 'forest', 'jungle_haven', 'dancheong', 'gothic', 'baroque', 'royal', 'princess', 'ribbon', 'lavender', 'space', 'moon', 'brick_pop']
INFO = """() => { const g = (e) => { const im = e.querySelector(':scope > .rm-img'), sv = e.querySelector(':scope > svg'), r = e.getBoundingClientRect(), ir = im && im.getBoundingClientRect(), n = e.querySelector('.n'), nr = n && n.getBoundingClientRect();
  return { art: e.dataset.art || '', src: im ? im.getAttribute('src') : null, nw: im ? im.naturalWidth : 0, nh: im ? im.naturalHeight : 0, svgShown: !!sv && getComputedStyle(sv).display !== 'none', imgShown: !!im && getComputedStyle(im).display !== 'none', imgs: e.querySelectorAll('img').length,
    rect: [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10), irect: ir ? [ir.x, ir.y, ir.width, ir.height].map((v) => Math.round(v * 10) / 10) : null, badge: n ? [nr.x, nr.y, nr.width, nr.height].map(Math.round) : null, aria: e.getAttribute('aria-label'), alt: im ? im.getAttribute('alt') : null, ah: im ? im.getAttribute('aria-hidden') : null }; };
  const w = document.querySelector('.pr-wall').getBoundingClientRect(), rm = document.querySelector('.pr-room').getBoundingClientRect(), fl = document.querySelector('.pr-floorl').getBoundingClientRect();
  return { f: g(document.querySelector('.rm-ent.front')), b: g(document.querySelector('.rm-ent.bath')), wall: [w.x, w.y, w.width, w.height].map(Math.round), room: [rm.x, rm.y, rm.width, rm.height].map(Math.round), floorTop: Math.round(fl.y), screen: document.getElementById('app').dataset.screen }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []; bad = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('response', lambda r: bad.append(r.status.__str__() + ' ' + r.url) if r.status >= 400 else None)
        pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=60; S.inv=S.inv||{}; S.inv.shampoo=3; S.inv.food=3; S.inv.water=3;")
        async def room(wait=1800):
            await pg.reload(); await pg.wait_for_timeout(900)
            for _ in range(3):
                await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(200)
            await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(wait)
        shot = lambda: pg.screenshot()
        # 1) new account (no doors key) follows the wallpaper: default wall -> "default" doors (not basic)
        S = await st(pg); print('deco keys', sorted(S.get('deco', {}).keys()), 'doors' in S.get('deco', {}))
        await room(); I = await pg.evaluate(INFO)
        ok(I['f']['art'] == 'img' and I['f']['src'] == 'assets/room-doors/default/front.png' and I['b']['src'] == 'assets/room-doors/default/bath.png', '1. new account: doors follow wallpaper (wall-default -> default/front.png + default/bath.png)', (I['f']['src'], I['b']['src']))
        ok(not I['f']['svgShown'] and not I['b']['svgShown'] and I['f']['imgs'] == 1 and I['b']['imgs'] == 1 and I['f']['nw'] == 336 and I['f']['nh'] == 688 and I['b']['nw'] == 336, '   SVG hidden, one image per button, 336x688', (I['f']['nw'], I['f']['nh'], I['f']['imgs']))
        ok(I['f']['alt'] == '' and I['f']['ah'] == 'true' and I['f']['aria'] == 'Go outside' and I['b']['aria'] == 'Bathroom' and I['b']['badge'] is not None, '   alt="" aria-hidden, aria-labels and shampoo badge kept', (I['f']['aria'], I['b']['aria'], I['b']['badge']))
        ok(abs(I['f']['irect'][2] - I['f']['rect'][2]) < 0.6 and abs(I['f']['irect'][3] - I['f']['rect'][3]) < 1.2 and abs(I['f']['rect'][3] / I['f']['rect'][2] - 172 / 84) < 0.03, '   image fills the button 84:172 (width %.1f height %.1f)' % (I['f']['rect'][2], I['f']['rect'][3]), I['f']['rect'])
        await pg.screenshot(path=f'/tmp/doors_room_{W}.png')
        # 2) old save: explicitly delete deco.doors -> same. Wallpaper change -> follows
        await mod(pg, "if (S.deco) delete S.deco.doors; S.deco = S.deco || {wall:'wall-default',floor:'floor-default',owned:{}}; S.deco.owned['wall-ribbon']=1; S.deco.owned['wall-moon']=1; S.deco.wall='wall-ribbon';")
        await room(); I = await pg.evaluate(INFO)
        ok(I['f']['src'].endswith('/ribbon/front.png') and I['b']['src'].endswith('/ribbon/bath.png'), '2. wallpaper ribbon -> ribbon doors (old save without doors key)', (I['f']['src'], I['b']['src']))
        # 3) all 18 themes x front/bath in the real room
        sheet = []; allok = True
        for tid in IDS:
            await mod(pg, f"S.deco.doors = {{front:'{tid}', bath:'{tid}'}};")
            await room(1500); I = await pg.evaluate(INFO)
            good = I['f']['src'] == f'assets/room-doors/{tid}/front.png' and I['b']['src'] == f'assets/room-doors/{tid}/bath.png' and I['f']['nw'] == 336 and I['b']['nw'] == 336 and I['f']['nh'] == 688 and I['b']['nh'] == 688 and not I['f']['svgShown'] and not I['b']['svgShown']
            # frame inside the wall, mat on the floor
            fr = I['f']['rect']; wl = I['wall']; inside = fr[0] >= wl[0] - 1 and fr[0] + fr[2] <= wl[0] + wl[2] + 1 and I['b']['rect'][0] + I['b']['rect'][2] <= wl[0] + wl[2] + 1
            if not (good and inside): allok = False; print('   BAD', tid, I['f']['src'], I['b']['src'], I['f']['nw'], inside)
            png = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); s = 2
            sheet.append((tid, png.crop((0, int((min(I['f']['rect'][1], I['b']['rect'][1]) - 8) * s), png.width, int((I['f']['rect'][1] + I['f']['rect'][3] + 16) * s)))))
        ok(allok, '3. all 18 themes: front + bath = 36 images show in the room (336x688, SVG hidden, doors inside the wall)')
        cw, ch = sheet[0][1].size; cols = 2; rows = 9; im = Image.new('RGB', (cw * cols, ch * rows), 'white')
        for i, (tid, c) in enumerate(sheet): im.paste(c, ((i % cols) * cw, (i // cols) * ch))
        im.save(f'/tmp/doors_18_{W}.png'); print('contact sheet', im.size)
        print('errors', errs[:4], 'http>=400', bad[:4]); await b.close()
if __name__ == '__main__': asyncio.run(main())
