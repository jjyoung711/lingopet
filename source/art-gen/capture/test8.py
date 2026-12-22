"""Run the same maltese scenario N times on a local build (headless Edge, 375x812, DPR 3) and check:
errors, leftover layers, turn width (squash), pet size / feet-line jumps, double face during feeding crossfades,
and that food and water really went up.  Usage: python test8.py <edge.exe> <save.json> <base_url> <out_dir> [runs]"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, time, shutil
import aiohttp, numpy as np
from PIL import Image, ImageDraw, ImageFont

EDGE, SAVE, BASE, OUT = sys.argv[1:5]; RUNS = int(sys.argv[5]) if len(sys.argv) > 5 else 8
assert BASE.startswith('http://127.0.0.1:'); os.makedirs(OUT, exist_ok=True)
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
if os.environ.get('LP_OUTFIT'):          # round-04: wear one outfit theme (save edited in memory only)
    _g = json.loads(save['korean-study-guest-v1']); _g.setdefault('outfits', {})[os.environ['LP_OUTFIT']] = 1
    _g['dog']['outfit'] = os.environ['LP_OUTFIT']; _g['dog'].pop('outfitHidden', None); save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)   # same day as the test: no new-day popups
if os.environ.get('LP_ACC'):             # round-05: wear accessories (head,neck ids), in memory only
    _g = json.loads(save['korean-study-guest-v1']); _a = os.environ['LP_ACC'].split(','); _g.setdefault('acc', {}).setdefault('own', {}).update({x: 1 for x in _a})
    _g['acc'].setdefault('wear', {})[_g['dog']['id']] = {'head': _a[0] or None, 'neck': (_a[1] if len(_a) > 1 else None) or None}; save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
if os.environ.get('LP_OLD_OUTFIT'):      # round-05: a save that wore an outfit before — it must load hidden, with the bought outfit kept
    _g = json.loads(save['korean-study-guest-v1']); _g.setdefault('outfits', {})[os.environ['LP_OLD_OUTFIT']] = 1; _g['dog']['outfit'] = os.environ['LP_OLD_OUTFIT']; save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
if os.environ.get('LP_BREED') or os.environ.get('LP_BABY'):      # rollout: any pet / baby stage (in memory only)
    _g = json.loads(save['korean-study-guest-v1'])
    if os.environ.get('LP_BREED'): _g['dog']['breed'] = os.environ['LP_BREED']
    if os.environ.get('LP_BABY'): _g['dog']['xp'] = {'v': 0}
    for _sp, _pre in (('cat', 'cat'), ('hamster', 'ham'), ('rabbit', 'rab')):      # rollout: the test save only has a dog room; give each species the same room (in memory only)
        _g.setdefault('home', {})[_sp] = {'created': _g['home']['dog'].get('created', 0), 'items': {(_pre + k[3:] if k.startswith('dog.') else k): dict(v, sp=_sp) for k, v in _g['home']['dog']['items'].items()}}
    save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
W, H, DPR = 375, 812, 3

PROBE = r"""(() => { const L = window.__lp = { ev: [], samp: [], err: [] };
  addEventListener('error', e => L.err.push(String(e.message)));
  addEventListener('unhandledrejection', e => L.err.push('rej ' + String(e.reason)));
  addEventListener('lingopet:feeding-frame', e => L.ev.push(['f', Date.now(), e.detail.frame]));
  let face = null;
  const tick = () => { const d = document.querySelector('.rm-dog'), fl = d && d.querySelector('.rm-flip'), s = d && d.querySelector('.pet-spr.big');
    if (fl) { const f = getComputedStyle(d).getPropertyValue('--face').trim(); if (f !== face) { L.ev.push(['turn', Date.now(), f]); face = f; }
      const r = fl.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(fl).transform);
      const vis = [...d.querySelectorAll('.lp-feed-actor')].filter(x => !x.hidden).length;
      L.samp.push([Date.now(), Math.round(r.width * 10) / 10, Math.round(Math.abs(m.a) * 1000) / 1000, document.querySelectorAll('.lp-ghost').length, vis,
        s ? s.style.visibility || 'v' : '-', ...(s ? (b => [b.x, b.y, b.width, b.height].map(Math.round))(s.getBoundingClientRect()) : [])]); }
    requestAnimationFrame(tick); };
  requestAnimationFrame(tick); return 1; })()"""

DISMISS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dismiss.js'), encoding='utf-8').read()
CLOSE = """(()=>{const hit=[...document.querySelectorAll('div,section,dialog')].filter(e=>e.offsetParent&&/펫 알람/.test(e.innerText)&&e.querySelectorAll('button').length>=2&&e.querySelectorAll('button').length<=3);
  const box=hit.sort((a,b)=>a.innerText.length-b.innerText.length)[0];if(!box)return 0;box.querySelectorAll('button')[0].click();return 1})()"""
BTN = "(t)=>[...document.querySelectorAll('button')].find(x=>x.offsetParent&&(x.getAttribute('aria-label')===t||x.textContent.trim()===t))"
STAT = "(()=>({food:document.querySelector('[aria-label^=\"먹이\"]')?.getAttribute('aria-label'),water:document.querySelector('[aria-label^=\"물 \"]')?.getAttribute('aria-label'),outfit:__pet.S.dog.outfit||null,outfitHidden:__pet.S.dog.outfitHidden||null,outfitsOwned:Object.keys(__pet.S.outfits||{}),acc:__pet.accOf?__pet.accOf():null,accShown:(()=>{const l=document.querySelector('.rm-dog .pa-l');return l?l.className+' '+getComputedStyle(l).opacity:null})(),trial:typeof LPTrial,wearShop:!!document.querySelector('[data-outfit-snapshot]:not([data-outfit-snapshot=\"\"])')}))()"

async def one(run, port):
    prof = tempfile.mkdtemp(prefix='edge-lp-')
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
    frames, cons = [], []
    try:
        async with aiohttp.ClientSession() as http:
            for _ in range(80):
                try:
                    async with http.get(f'http://127.0.0.1:{port}/json/list') as r:
                        pages = [p for p in await r.json() if p['type'] == 'page']
                        if pages: break
                except Exception: pass
                await asyncio.sleep(0.25)
            async with http.ws_connect(pages[0]['webSocketDebuggerUrl'], max_msg_size=0) as ws:
                n = [0]; wait = {}
                async def send(method, **params):
                    n[0] += 1; i = n[0]; fut = asyncio.get_event_loop().create_future(); wait[i] = fut
                    await ws.send_json({'id': i, 'method': method, 'params': params}); return await fut
                async def pump():
                    async for msg in ws:
                        d = json.loads(msg.data)
                        if d.get('id') in wait: wait.pop(d['id']).set_result(d.get('result', d.get('error')))
                        elif d.get('method') == 'Page.screencastFrame':
                            p = d['params']; frames.append((p['metadata']['timestamp'], p['data']))
                            await ws.send_json({'id': 0, 'method': 'Page.screencastFrameAck', 'params': {'sessionId': p['sessionId']}})
                        elif d.get('method') == 'Runtime.exceptionThrown':
                            cons.append('EXC ' + d['params']['exceptionDetails'].get('text', '') + ' ' + str(d['params']['exceptionDetails'].get('exception', {}).get('description', ''))[:200])
                        elif d.get('method') == 'Runtime.consoleAPICalled' and d['params']['type'] == 'error':
                            cons.append('ERR ' + ' '.join(str(a.get('value', a.get('description', '')))[:120] for a in d['params']['args']))
                pt = asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True)
                    return (r or {}).get('result', {}).get('value')
                async def tap(x, y):
                    for t in ('mousePressed', 'mouseReleased'):
                        await send('Input.dispatchMouseEvent', type=t, x=x, y=y, button='left', clickCount=1)
                await send('Page.enable'); await send('Runtime.enable')
                await send('Emulation.setDeviceMetricsOverride', width=W, height=H, deviceScaleFactor=DPR, mobile=True)
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                s = json.loads(save['korean-study-guest-v1']); s['dog']['food'] = 30; s['dog']['water'] = 30
                items = dict(save); items['korean-study-guest-v1'] = json.dumps(s, ensure_ascii=False)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in items.items()) + '1')
                await send('Page.navigate', url=BASE); await asyncio.sleep(6)
                quiet = 0
                for k in range(16):
                    r = await js(DISMISS) or {}
                    if k >= 2 and r.get('covered'): await tap(313, 783)          # tutorial skip that ignores .click()
                    quiet = quiet + 1 if (not r.get('covered') and not r.get('clicked')) else 0
                    if quiet >= 3: break
                    await asyncio.sleep(1)
                if (await js(DISMISS) or {}).get('covered'): raise RuntimeError('start-up layer still covers the room')
                cons[:] = [c for c in cons if 'SyntaxError' in c]      # only count errors during the scenario (round-05: but keep script load errors)
                before = await js(STAT); await js(PROBE)
                await send('Page.startScreencast', format='jpeg', quality=90, everyNthFrame=1)
                t0 = time.time()
                async def at(sec):
                    d = t0 + sec - time.time()
                    if d > 0: await asyncio.sleep(d)
                await at(0.5); await js(f"({BTN})('밥 주기').click();1")
                await at(13.0); await js(f"({BTN})('물').click();1")
                await at(26.0); await tap(40, 700)
                await at(29.5); await tap(340, 700)
                await at(33.0); await tap(40, 700)
                await at(36.5); await js("window.__clip&&__clip('blink')")
                await at(38.0)
                r = await js("(()=>{const b=document.querySelector('.pet-spr.big').getBoundingClientRect();return [b.x+b.width*.55,b.y+b.height*.45]})()")
                await tap(*r)
                await at(42.0)
                await send('Page.stopScreencast'); await asyncio.sleep(0.4)
                after = await js(STAT)
                left = await js("({ghost:document.querySelectorAll('.lp-ghost').length,actors:document.querySelectorAll('.lp-feed-actor').length,clipOn:window.__clipState&&__clipState().on})")
                lp = await js("window.__lp")
                pt.cancel()
    finally:
        proc.terminate()
        try: proc.wait(10)
        except Exception: proc.kill()
        shutil.rmtree(prof, ignore_errors=True)
    return dict(run=run, before=before, after=after, left=left, lp=lp, cons=cons), frames

def pet_box(img, sb):
    """white-fur bbox inside the pet area (sprite box widened to the right for the bowl), lower 70% only (speech bubble sits above)"""
    x, y, w, h = sb; X0, X1 = max(0, x - 10), min(W, x + w + 45); Y0, Y1 = int(y + h * 0.30), min(H, y + h + 6)
    a = np.asarray(img.crop((X0, Y0, X1, Y1)).convert('RGB')).astype(int)
    m = (a.min(2) > 225) & (a.max(2) - a.min(2) < 18)
    # round-03: only the biggest white blob = the pet (bowl rims and crumbs no longer count as feet)
    from scipy import ndimage as ndi
    lab, n = ndi.label(m)
    if n: m = lab == (1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1)))))
    ys, xs = np.where(m)
    if len(xs) < 50: return None
    return [int(X0 + xs.min()), int(X0 + xs.max()), int(Y0 + ys.max()), int(m.sum())]

def analyse(res, frames, keep_faces):
    lp = res['lp'] or {'ev': [], 'samp': [], 'err': []}; ev = lp['ev']; samp = lp['samp']
    out = dict(run=res['run'], errors=res['cons'] + lp['err'], left=res['left'], stats=[res['before'], res['after']])
    fe = [e for e in ev if e[0] == 'f']; tu = [e for e in ev if e[0] == 'turn'][1:]
    out['feed_frames'] = ','.join(str(e[2]) for e in fe); out['turns'] = len(tu)
    t00 = samp[0][0] if samp else 0
    out['turn_times'] = [[round((e[1] - t00) / 1000, 2), e[2]] for e in tu]
    xs = [(round((s[0] - t00) / 1000, 1), s[6]) for s in samp if len(s) >= 10]
    out['pet_x_every_2s'] = [x for i, x in enumerate(xs) if i % 120 == 0]
    # squash: flip scale |a| and rect width around each turn
    sq = []
    for e in tu:
        win = [s for s in samp if e[1] - 400 <= s[0] <= e[1] + 400]
        if win: sq.append([min(s[2] for s in win), round(min(s[1] for s in win) / max(s[1] for s in win), 3)])
    out['turn_min_scale_and_width_ratio'] = sq
    out['ghosts_max'] = max((s[3] for s in samp), default=0); out['actors_max'] = max((s[4] for s in samp), default=0)
    # video: feet line / tail edge jumps (frames resampled per screencast frame)
    sb = next((s[6:10] for s in samp if len(s) >= 10), None)
    jumps, prev = [], None
    if sb:
        imgs = [(t, Image.open(io.BytesIO(base64.b64decode(d)))) for t, d in sorted(frames, key=lambda f: f[0])]
        # round-03: the sprite box of the nearest sample (the pet walks; a box fixed at t=0 cut the pet differently)
        S10 = [s for s in samp if len(s) >= 10]
        def sbox(t): s = min(S10, key=lambda s: abs((s[0] - t00) / 1000 - (t - imgs[0][0]))); return s[6:10]
        boxes = [(t, pet_box(im, sbox(t))) for t, im in imgs]
        for t, b in boxes:
            if b and prev and abs(b[2] - prev[2]) > 3: jumps.append([round(t - boxes[0][0], 2), 'feet', prev[2], b[2]])
            if b and prev and abs(b[2] - prev[2]) > 20 and os.environ.get('LP_JUMPDIR'):      # round-03: keep the frames around a big jump
                for tt, im in imgs:
                    if abs(tt - t) <= 0.12: im.save(os.path.join(os.environ['LP_JUMPDIR'], f'jump_{t - boxes[0][0]:.2f}_{tt - boxes[0][0]:.2f}.png'))
            prev = b or prev
        out['feet_line_jumps'] = jumps[:10]
        if os.environ.get('LP_WIN'):      # stage 7b (Dot 989a0ed): keep every frame in a time window (s from the first frame) + its measured feet line
            a, b = map(float, os.environ['LP_WIN'].split('-')); wd = os.environ['LP_WINDIR']; os.makedirs(wd, exist_ok=True)
            for (tt, im), (_, bx) in zip(imgs, boxes):
                if a <= tt - imgs[0][0] <= b: im.save(os.path.join(wd, f'win_{tt - imgs[0][0]:06.2f}_feet{bx[2] if bx else "none"}.png'))
        # round-04: frames where the pet is (almost) not on screen: white fur under 35% of the run's median
        med = float(np.median([b[3] for _, b in boxes if b])) if any(b for _, b in boxes) else 0
        out['frames_pet_missing'] = [round(t - boxes[0][0], 2) for t, b in boxes if not b or b[3] < .35 * med]
        if os.environ.get('LP_MISSDIR'):      # round-05: keep the frames the measure calls "missing", to look at them
            for t, b in boxes:
                if not b or b[3] < .35 * med:
                    dict(imgs)[t].save(os.path.join(os.environ['LP_MISSDIR'], f'miss_{t - boxes[0][0]:.2f}.png'))
        out['frames_total'] = len(boxes)
        # double face during feeding crossfade: video frame ~35 ms after each pose change, crop the head
        faces = []
        for e in fe:
            tc = e[1] / 1000 + 0.035
            near = min(imgs, key=lambda f: abs(f[0] - tc))
            ss = min((s for s in samp if len(s) >= 10), key=lambda s: abs(s[0] - e[1]))
            x, y, w, h = ss[6:10]; faces.append((e[2], near[1].crop((x, y - 4, x + w + 45, y + int(h * 0.75)))))
        out['_faces'] = faces if keep_faces else None
    return out

async def main():
    allr = []
    for k in range(RUNS):
        res, frames = await one(k + 1, 9360 + k)
        a = analyse(res, frames, keep_faces=(k == 0)); faces = a.pop('_faces', None)
        if faces:
            f = ImageFont.truetype('arial.ttf', 12); S = 3
            w, h = faces[0][1].size; C = 9; R = -(-len(faces) // C)
            sheet = Image.new('RGB', (w * S * C, (h * S + 16) * R), 'white'); d = ImageDraw.Draw(sheet)
            for i, (fr, im) in enumerate(faces):
                X, Y = (i % C) * w * S, (i // C) * (h * S + 16)
                sheet.paste(im.resize((w * S, h * S), Image.LANCZOS), (X, Y + 16)); d.text((X + 3, Y + 2), f'#{i} ->{fr} +35ms', fill='black', font=f)
            sheet.save(os.path.join(OUT, 'crossfade_faces_run1.png'))
        allr.append(a); print(json.dumps(a), flush=True)
    json.dump(allr, open(os.path.join(OUT, 'test8_results.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

asyncio.run(main())
