import asyncio, sys, json, time, io, os
from playwright.async_api import async_playwright
from coins import adopt, INIT as INIT0
from toyutil import drag_toy
from PIL import Image
INIT = INIT0 + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}"
PORT = int(sys.argv[1]); OUT = sys.argv[2]; BREEDS = sys.argv[3].split(',')
STAGES = (sys.argv[4].split(',') if len(sys.argv) > 4 else ['baby', 'young'])
ACTS = (sys.argv[5].split(',') if len(sys.argv) > 5 else ['water', 'food', 'ball'])
os.makedirs(OUT, exist_ok=True)
SP = {'pom':'dog','golden':'dog','shihtzu':'dog','maltese':'dog','greyhound':'dog','yorkie':'dog','jrt':'dog','chihuahua':'dog','white_poodle':'dog','giraffe':'dog','sloth':'dog','capybara':'dog','panda':'dog','red_panda':'dog','korshort':'cat','ragdoll':'cat','siamese':'cat','british':'cat','hamster':'hamster','djungarian':'hamster','lop':'rabbit','minirex':'rabbit'}
SETUP = """
const now = Date.now(); const br = '%(br)s', sp = '%(sp)s';
S.dog.breed = br; S.dog.born = now; S.dog.at = now; S.dog.petClean = 90; S.dog.food = 30; S.dog.water = 30; S.dog.aff = 50; S.dog.status = 'home';
S.dog.xp = %(xp)s; S.inv = S.inv || {}; S.inv.food = 9; S.inv.water = 9; S.inv.ball = 5; S.tutorialDone = true; S.dog.outfit = 'basic'; S.outfits = {basic:1};
S.home = S.home || {}; const items = {};
if (sp === 'hamster') { items['ham.bottle.1'] = { sp, slot: 'bottle', at: now, pos: [0.3, 0.75] }; items['ham.bowl.1'] = { sp, slot: 'dish', at: now, pos: [0.65, 0.8] }; }
else { const pre = sp === 'rabbit' ? 'rab' : sp; items[pre + '.bowls.free'] = { sp, slot: 'dish', at: now }; }
S.home[sp] = { created: now, items }; if (sp === 'hamster') S.home[sp].hamsterCareSetup = 1;
"""
PROBE = """() => { const d = document.querySelector('.rm-dog'); if (!d) return null; const r = d.getBoundingClientRect(), spr = d.querySelector('.pet-spr:not(.big)') || d.querySelector('.pet-spr'), clip = d.querySelector('.pet-clip'), play = d.querySelector('.pet-play');
 const vis = (e) => !!e && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none' && !e.hidden;
 const F = window.__feed || {}; return { r: [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10), spr: vis(spr), clip: vis(clip), play: vis(play), phase: F.phase || '', dish: document.querySelectorAll('.pr-stage .f-dish').length, layers: document.querySelectorAll('.pr-stage .pet-feed, .pr-stage .feed-layer').length, fx: document.querySelectorAll('.rm-fx > *').length, toy: document.querySelectorAll('.ptoy').length, sprs: d.querySelectorAll('.pet-spr').length, pp: window.__playPose || '', fr: F.frames || '' }; }"""
async def shot(pg):
    r = await pg.evaluate("() => { const d = document.querySelector('.rm-dog').getBoundingClientRect(); return [d.x, d.y, d.width, d.height]; }")
    cx = r[0] + r[2] / 2; clip = {'x': max(0, cx - 110), 'y': max(0, r[1] - 40), 'width': 220, 'height': r[3] + 80}
    if clip['x'] + 220 > 390: clip['x'] = 170
    b = await pg.screenshot(clip=clip); return Image.open(io.BytesIO(b)).convert('RGB')
def strip(frames, path, n=12):
    if not frames: return
    if len(frames) > n:
        idx = [round(i * (len(frames) - 1) / (n - 1)) for i in range(n)]; frames = [frames[i] for i in idx]
    w, h = frames[0].size; cols = 6; rows = (len(frames) + cols - 1) // cols
    sh = Image.new('RGB', (w * cols, h * rows), (255, 255, 255))
    for i, f in enumerate(frames): sh.paste(f, ((i % cols) * w, (i // cols) * h))
    sh.save(path, quality=84)
async def stat(pg):
    return await pg.evaluate("() => { const S = JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')))); return { food: S.dog.food, water: S.dog.water, aff: S.dog.aff, inv: { food: S.inv.food, water: S.inv.water, ball: S.inv.ball }, outfit: S.dog.outfit || null }; }")
async def care(pg, kind, tag):
    rec = {'kind': kind}; rec['before'] = await stat(pg); frames = []; probes = []
    if await pg.locator('.pr-bar .it[data-k="%s"]' % kind).count() == 0: rec['err'] = 'no button'; return rec
    await pg.wait_for_function("() => !document.querySelector('.pr-bar').classList.contains('busy')", timeout=8000)
    frames.append(await shot(pg))
    await pg.evaluate("() => { window.__feed = {}; }")
    await pg.locator('.pr-bar .it[data-k="%s"]' % kind).click(force=True); t0 = time.time(); n = 0
    while time.time() - t0 < 16:
        await pg.wait_for_timeout(120); p = await pg.evaluate(PROBE); probes.append(p); n += 1
        if p and p['phase'] not in ('',): 
            if n % 2 == 0 and len(frames) < 30: frames.append(await shot(pg))
        if p and p['phase'] == 'done' and await pg.evaluate("() => !document.querySelector('.pr-bar').classList.contains('busy')"): break
    await pg.wait_for_timeout(300)
    fin = None; ts = time.time()
    while time.time() - ts < 10:
        await pg.wait_for_timeout(300); fin = await pg.evaluate(PROBE)
        if fin and fin['spr'] and not fin['clip']: break
    rec_settle = round(time.time() - ts, 1)
    frames.append(await shot(pg))
    rec['after'] = await stat(pg); rec['final'] = fin; rec['settle'] = rec_settle; rec['sec'] = round(time.time() - t0, 1)
    rec['phases'] = sorted({p['phase'] for p in probes if p}); rec['clipSeen'] = any(p and p['clip'] for p in probes); rec['sprHiddenSeen'] = any(p and not p['spr'] for p in probes)
    rec['maxFx'] = max(p['fx'] for p in probes if p) if probes else 0; rec['frames'] = (probes[-1]['fr'] if probes else '')[:60]
    strip(frames, f'{OUT}/{tag}_{kind}.webp'); return rec
async def ball(pg, tag):
    rec = {'kind': 'ball'}; rec['before'] = await stat(pg); frames = [await shot(pg)]; probes = []
    await pg.evaluate("() => { window.__toyDone = null; window.__toyStart = null; window.__playPose = ''; }")
    await drag_toy(pg, 'ball', 0.7); t0 = time.time(); n = 0
    while time.time() - t0 < 30:
        await pg.wait_for_timeout(160); p = await pg.evaluate(PROBE); probes.append(p); n += 1
        if n % 3 == 0 and len(frames) < 36: frames.append(await shot(pg))
        if await pg.evaluate("() => !!window.__toyDone && !document.querySelector('.pr-bar').classList.contains('busy')") and time.time() - t0 > 2: break
    done = await pg.evaluate("() => window.__toyDone"); await pg.wait_for_timeout(300)
    fin = None; ts = time.time()
    while time.time() - ts < 10:
        await pg.wait_for_timeout(300); fin = await pg.evaluate(PROBE)
        if fin and fin['spr'] and not fin['clip']: break
    rec_settle = round(time.time() - ts, 1)
    frames.append(await shot(pg))
    rec['settle'] = rec_settle
    rec['done'] = bool(done); rec['ok'] = bool(done and done.get('ok')); rec['sec'] = round(time.time() - t0, 1); rec['final'] = fin; rec['after'] = await stat(pg)
    rec['pp'] = fin['pp'] if fin else ''; rec['playSeen'] = any(p and p['play'] for p in probes); rec['clipSeen'] = any(p and p['clip'] for p in probes)
    strip(frames, f'{OUT}/{tag}_ball.webp', 18); return rec
async def combo(pg, errs, br, stage):
    xp = "{v:80,seg:now,nx:now+864e5,at:now,src:'born',told:1}" if stage == 'young' else "{v:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}"
    key = await pg.evaluate("() => Object.keys(localStorage).find(k => (localStorage.getItem(k)||'').includes('\"dog\"')) || ''")
    await pg.evaluate("([k, body]) => { const S = JSON.parse(localStorage.getItem(k)); (new Function('S', body))(S); S.rev++; window.__skipExitSave = true; localStorage.setItem(k, JSON.stringify(S)); }", [key, SETUP % {'br': br, 'sp': SP[br], 'xp': xp}])
    errs.clear(); await pg.reload(); await pg.wait_for_timeout(900)
    await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(2400)
    await pg.add_style_tag(content='.pr-msg,.bubble,.pr-hud{display:none!important}')
    tag = f'{br}_{stage}'; rec = {'breed': br, 'stage': stage, 'port': PORT, 'acts': {}}
    rec['idle'] = await pg.evaluate(PROBE)
    for a in ACTS:
        try:
            if a == 'ball': rec['acts'][a] = await ball(pg, tag)
            else: rec['acts'][a] = await care(pg, a, tag)
        except Exception as e: rec['acts'][a] = {'err': str(e)[:160]}
        await pg.wait_for_timeout(500)
        if await pg.evaluate("() => document.getElementById('app').dataset.screen") != 'room':
            await pg.click('#btnPet'); await pg.wait_for_timeout(1500)
    rec['errs'] = errs[:4]; return rec
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append('C:' + m.text[:160]) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(700); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        for br in BREEDS:
            for st in STAGES:
                try: rec = await combo(pg, errs, br, st)
                except Exception as e: rec = {'breed': br, 'stage': st, 'port': PORT, 'err': str(e)[:200]}
                open(f'{OUT}/results.jsonl', 'a').write(json.dumps(rec) + '\n'); print(br, st, 'done', flush=True)
        await b.close()
asyncio.run(main())
