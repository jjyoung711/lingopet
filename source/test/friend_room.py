"""Friend's room (Visit): two doors + graduation frame show; friend's door themes; no grads -> no frame; old snapshot -> follow wallpaper."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, st, ok
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'; W = int(sys.argv[2]) if len(sys.argv) > 2 else 390; H = int(sys.argv[3]) if len(sys.argv) > 3 else 844
INFO = """() => { const q = (s) => document.querySelector(s), r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 10) / 10); };
  const d = (e) => { if (!e) return null; const im = e.querySelector(':scope > .rm-img'); return { rect: r(e), art: e.dataset.art || '', src: im ? im.getAttribute('src') : null, pe: getComputedStyle(e).pointerEvents }; };
  const g = q('.vs-room .pr-grads'), st = q('.vs-room .pr-stage');
  return { front: d(q('.vs-room .rm-ent.front')), bath: d(q('.vs-room .rm-ent.bath')), grads: g ? { rect: r(g), hidden: g.hidden, html: g.innerHTML.length, name: (g.querySelector('.gp-nm') || {}).textContent, n: (g.querySelector('.gp-n') || {}).textContent, frame: (g.querySelector('.gfr') || {}).dataset ? (g.querySelector('.gfr') || {}).dataset.frame : null, vis: getComputedStyle(g).visibility, disp: getComputedStyle(g).display } : null,
    stage: r(st), tag: r(q('.vs-tag')), side: r(q('.vs-side')), dog: r(q('.vs-dog:not(.vs-mine)')), wall: q('.vs-room .pr-room').dataset.wall }; }"""
def row(f, wall='wall-default', doors=None, grads=None, gp=None):
    room = {'sp': 'dog', 'items': {}, 'coins': 120, 'wall': wall, 'floor': 'floor-default'}
    if doors is not None: room['doors'] = doors
    if gp: room['gp'] = gp
    return {'user_id': 'u-' + f, 'nick': f, 'xp': 90, 'pet': {'breed': 'maltese', 'name': 'Mimi', 'k': '', 'st': 'home'}, 'room': room, 'album': {'cards': [], 'grads': grads or []}, 'back': 'all'}
G1 = [{'breed': 'pomeranian', 'name': 'Coco', 'color': '', 't': 1700000000000, 'frame': ''}, {'breed': 'maltese', 'name': 'Nuri', 'color': '', 't': 1700000100000, 'frame': 'gothic'}]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None); pg.on('response', lambda r: errs.append('HTTP ' + str(r.status) + ' ' + r.url) if r.status >= 400 else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now();")
        await pg.reload(); await pg.wait_for_timeout(900)
        await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); }")
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
        async def visit(r, shot):
            await pg.evaluate("(r) => window.__rank.visit(r)", r); await pg.wait_for_timeout(2200)
            I = await pg.evaluate(INFO); await pg.screenshot(path=shot); return I
        # 1) friend with their own door themes + 2 graduates (frame gothic), old pos unknown
        I = await visit(row('A', 'wall-default', {'front': 'moon', 'bath': 'gothic'}, G1), f'/tmp/fr_A_{W}.png'); print(json.dumps(I)[:900])
        ok(I['front'] and I['bath'], '1. friend room has both doors')
        ok(I['front']['art'] == 'img' and I['front']['src'] == 'assets/room-doors/moon/front.png' and I['bath']['src'] == 'assets/room-doors/gothic/bath.png', '   door art follows the friend\'s chosen themes (moon front, gothic bath)', (I['front'], I['bath']))
        ok(I['front']['pe'] == 'none' and I['bath']['pe'] == 'none', '   doors are not tappable in a friend room')
        ok(I['grads'] and not I['grads']['hidden'] and I['grads']['html'] > 50 and I['grads']['name'] == 'Nuri' and I['grads']['n'] == '2' and I['grads']['frame'] == 'gothic', '   graduation frame shows the newest graduate (Nuri, gothic frame, count 2)', I['grads'])
        gr, st_ = I['grads']['rect'], I['stage']; ok(gr[0] >= st_[0] - 1 and gr[0] + gr[2] <= st_[0] + st_[2] + 1 and gr[1] >= st_[1] - 1, '   frame inside the stage', (gr, st_))
        def ov(a, b2): return max(0, min(a[0] + a[2], b2[0] + b2[2]) - max(a[0], b2[0])) * max(0, min(a[1] + a[3], b2[1] + b2[3]) - max(a[1], b2[1]))
        ok(ov(gr, I['tag']) == 0 and ov(gr, I['side']) == 0, '   frame does not cover the name tag or the right buttons', (gr, I['tag'], I['side']))
        # 2) tap frame -> classroom (Korea campus) opens
        await pg.evaluate("() => document.querySelector('.vs-room .pr-grads').click()"); await pg.wait_for_timeout(1500)
        cls = await pg.evaluate("() => !!document.querySelector('.gc-wrap, .campus, [class*=campus], .gd-camp') || document.body.innerText.length")
        print('after frame tap ->', str(cls)[:80]); await pg.screenshot(path=f'/tmp/fr_campus_{W}.png')
        # 3) old snapshot: no doors key, no gp, ribbon wall -> follows wall; frame auto-placed
        await pg.evaluate("() => window.__rank.visit({user_id:'x',nick:'x',xp:1})"); await pg.wait_for_timeout(300)
        I = await visit(row('B', 'wall-ribbon', None, G1[:1]), f'/tmp/fr_B_{W}.png')
        ok(I['front']['src'] == 'assets/room-doors/ribbon/front.png' and I['bath']['src'] == 'assets/room-doors/ribbon/bath.png', '2. old snapshot (no doors key): doors follow the friend wallpaper (ribbon)', (I['front'], I['bath'], I['wall']))
        ok(I['grads'] and not I['grads']['hidden'] and I['grads']['n'] is None and I['grads']['name'] == 'Coco', '   one graduate: no count badge, legacy frame', I['grads'])
        # 4) friend's own frame spot
        I = await visit(row('C', 'wall-default', None, G1, '0.62,0.1'), f'/tmp/fr_C_{W}.png'); st_ = I['stage']
        ok(I['grads'] and abs((I['grads']['rect'][0] - st_[0]) / st_[2] - 0.62) < 0.03, '3. friend\'s moved frame spot is used (x=0.62)', (I['grads'], st_))
        # 5) no graduates -> no frame, doors still there
        I = await visit(row('D', 'wall-default', None, []), f'/tmp/fr_D_{W}.png')
        ok(I['front'] and I['bath'] and (not I['grads'] or I['grads']['hidden']), '4. no graduates: frame hidden, doors still shown', I['grads'])
        # 6) my own room unchanged
        await pg.evaluate("() => document.querySelector('#btnBack, .top .back') && document.querySelector('#btnBack, .top .back').click()"); await pg.wait_for_timeout(800)
        print('errors', errs[:5]); await b.close()
asyncio.run(main())
