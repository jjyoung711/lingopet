"""Measure how long the pet vanishes when the first clip plays (painted pixels, not DOM state).
Usage: python clipgap.py <edge.exe> <save.json> <base_url> <clip> [wait_s]"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp, numpy as np
from PIL import Image
EDGE, SAVE, BASE, CLIP = sys.argv[1:5]; WAIT = float(sys.argv[5]) if len(sys.argv) > 5 else 6
assert BASE.startswith('http://127.0.0.1:')
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
SEED_JS = '''(() => { let s = 20261220; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();'''
DISMISS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dismiss.js'), encoding='utf-8').read()

async def main():
    global cl
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9395; frames = []; cl = None
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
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
                        elif d.get('method') == 'Page.screencastFrame':
                            p = d['params']; frames.append((p['metadata']['timestamp'], p['data']))
                            await ws.send_json({'id': 0, 'method': 'Page.screencastFrameAck', 'params': {'sessionId': p['sessionId']}})
                pt = asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); return (r or {}).get('result', {}).get('value')
                await send('Page.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                await send('Page.addScriptToEvaluateOnNewDocument', source=SEED_JS)
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                s = json.loads(save['korean-study-guest-v1']); s['dog']['food'] = 30 if CLIP == 'meal' else 90
                items = dict(save); items['korean-study-guest-v1'] = json.dumps(s, ensure_ascii=False)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in items.items()) + '1')
                await send('Page.navigate', url=BASE); await asyncio.sleep(WAIT)
                for k in range(12):
                    r = await js(DISMISS) or {}
                    if not r.get('covered') and not r.get('clicked') and k > 3: break
                    await asyncio.sleep(1)
                await send('Page.startScreencast', format='jpeg', quality=85, everyNthFrame=1)
                await asyncio.sleep(0.6); tc = time.time()
                ok = await js("[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.getAttribute('aria-label')==='밥 주기').click(),'meal'" if CLIP == 'meal' else f"window.__clip&&__clip('{CLIP}')")
                await asyncio.sleep(14 if CLIP == 'meal' else 2.5); cl = await js('JSON.stringify((window.__clipLog||[]).map(c=>[c.name,(performance.timeOrigin+c.t)/1000]))'); await send('Page.stopScreencast'); await asyncio.sleep(0.3); pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    rows = []
    for t, d in sorted(frames):
        a = np.asarray(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB')).astype(int)[300:]
        rows.append((t - tc, int(((a.min(2) > 228) & (a.max(2) - a.min(2) < 16)).sum())))
    base = np.median([v for t, v in rows if t < 0]) if any(t < 0 for t, _ in rows) else max(v for _, v in rows)
    gone = [t for t, v in rows if v < base * 0.35 and t >= 0]
    runs = []
    for t in gone:
        if runs and t - runs[-1][1] < 0.06: runs[-1][1] = t
        else: runs.append([t, t])
    print('clips', [(n, round(t - tc, 2)) for n, t in json.loads(cl or '[]')])
    print('runs', [(round(a, 2), round(b - a + 1 / 60, 3)) for a, b in runs])
    print(BASE, CLIP, 'played', ok, 'frames', len(rows), 'gone_s', round((max(gone) - min(gone) + 1 / 60), 3) if gone else 0, 'first_gone', round(min(gone), 3) if gone else None)

asyncio.run(main())
