"""rollout round-01: native DPR3 crops, ORIGINAL (unchanged repo, :8766) vs NEW (test copy, :8765), every species x stage,
same synthetic test save (in memory only), same moment after load, hat + bandana worn. Writes pair JPGs + crops.json.
Usage: python crop_ro.py <edge.exe> <save.json> <out_dir>   (never overwrites)"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
from PIL import Image, ImageDraw
EDGE, SAVE, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
BASES = {'original': 'http://127.0.0.1:8766/', 'new': 'http://127.0.0.1:8765/'}
SPECIES = 'british capybara chihuahua djungarian giraffe golden greyhound hamster jrt korshort lop maltese minirex panda pom ragdoll red_panda shihtzu siamese sloth white_poodle yorkie'.split()
base = json.load(open(SAVE, encoding='utf-8'))
base = json.loads(json.dumps(base).replace('2026-12-20', time.strftime('%Y-%m-%d')))
HERE = os.path.dirname(os.path.abspath(__file__))
DISMISS = open(os.path.join(HERE, 'dismiss.js'), encoding='utf-8').read()

def save_for(sp, baby):
    s = dict(base); g = json.loads(s['korean-study-guest-v1'])
    g['dog']['breed'] = sp; g['dog']['food'] = 80; g['dog']['water'] = 80
    if baby: g['dog']['xp'] = {'v': 0}
    g.setdefault('acc', {})['own'] = {'hat-tophat': 1, 'neck-bandana': 1}; g['acc'].setdefault('wear', {})[g['dog']['id']] = {'head': 'hat-tophat', 'neck': 'neck-bandana'}
    for _sp, _pre in (('cat', 'cat'), ('hamster', 'ham'), ('rabbit', 'rab')):
        g.setdefault('home', {})[_sp] = {'created': 0, 'items': {(_pre + k[3:] if k.startswith('dog.') else k): dict(v, sp=_sp) for k, v in g['home']['dog']['items'].items()}}
    s['korean-study-guest-v1'] = json.dumps(g, ensure_ascii=False); return s

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9473
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
    out = []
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
                        if d.get('id') in wait: wait.pop(d['id']).set_result(d.get('result', {}))
                pt = asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); return (r or {}).get('result', {}).get('value')
                await send('Page.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                for sp in SPECIES:
                    for baby in (False, True):
                        tag = f"{sp}_{'b' if baby else 'y'}"; pair = {}
                        for kind, url in BASES.items():
                            sv = save_for(sp, baby)
                            await send('Page.navigate', url=url + 'version.txt'); await asyncio.sleep(0.8)
                            await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in sv.items()) + '1')
                            await send('Page.navigate', url=url); await asyncio.sleep(5)
                            for k in range(10):
                                r = await js(DISMISS) or {}
                                if not r.get('covered') and not r.get('clicked') and k > 2: break
                                await asyncio.sleep(0.8)
                            await asyncio.sleep(1.5)
                            box = await js("(()=>{const d=document.querySelector('.rm-dog');if(!d)return null;const r=d.getBoundingClientRect();return [r.left,r.top,r.width,r.height,__pet.S.dog.breed,(document.querySelector('.rm-dog .pa-l')||{}).className||'',getComputedStyle(document.querySelector('.rm-dog .pet-spr')||document.body).backgroundImage.slice(-60)]})()")
                            if not box: pair[kind] = None; continue
                            x, y, w, h = box[:4]; m = 12
                            r = await send('Page.captureScreenshot', format='png', clip={'x': max(0, x - m), 'y': max(0, y - m - 20), 'width': w + 2 * m, 'height': h + 2 * m + 20, 'scale': 1})
                            im = Image.open(io.BytesIO(base64.b64decode(r['data']))).convert('RGB')
                            pair[kind] = (im, box)
                        rec = {'pet': tag, 'original': pair.get('original') and pair['original'][1], 'new': pair.get('new') and pair['new'][1]}
                        if pair.get('original') and pair.get('new'):
                            a, b = pair['original'][0], pair['new'][0]; H = max(a.height, b.height)
                            W = Image.new('RGB', (a.width + b.width + 12, H + 40), 'white'); W.paste(a, (0, 40)); W.paste(b, (a.width + 12, 40))
                            d = ImageDraw.Draw(W); d.text((6, 8), f'{tag}  ORIGINAL (:8766)', fill=(0, 0, 0)); d.text((a.width + 18, 8), 'NEW (test copy)', fill=(0, 0, 0))
                            p = os.path.join(OUT, f'dpr3_{tag}.jpg'); assert not os.path.exists(p), 'never overwrite'
                            W.save(p, quality=82); rec['file'] = os.path.basename(p); rec['px'] = [a.size, b.size]
                        out.append(rec); print(tag, rec.get('px'), flush=True)
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    p = os.path.join(OUT, 'crops.json'); assert not os.path.exists(p)
    json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

asyncio.run(main())
