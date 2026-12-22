"""rollout round-02 drinking pilot: native DPR3 closeups DURING drinking, ORIGINAL (:8766) vs REVISED (:8765),
same synthetic save (in memory), same display size (375x812 CSS, DPR 3), hat + bandana worn.
Taps Water, then grabs the pet + water spot every 120 ms for 7 s (Page.captureScreenshot clip, scale 1 = device pixels).
Also listens to the feeding-frame events, so each closeup carries the pose index it shows.
Usage: python drink_ro.py <edge.exe> <save.json> <out_dir> <breed> [stage y|b]   (never overwrites)"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
from PIL import Image
EDGE, SAVE, OUT, BREED = sys.argv[1:5]; BABY = len(sys.argv) > 5 and sys.argv[5] == 'b'
FOOD = bool(os.environ.get('LP_FOOD'))      # LP_FOOD=1: the same run for eating (tap 밥 주기, food gauge low)
BTN, GAUGE = ('밥 주기', '먹이 ') if FOOD else ('물', '물 ')
OUT = os.path.join(OUT, f"{BREED}_{'b' if BABY else 'y'}"); assert not os.path.exists(OUT), 'never overwrite'; os.makedirs(OUT)
BASES = {'original': 'http://127.0.0.1:8766/', 'revised': 'http://127.0.0.1:8765/'}
base = json.load(open(SAVE, encoding='utf-8')); base = json.loads(json.dumps(base).replace('2026-12-20', time.strftime('%Y-%m-%d')))
DISMISS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dismiss.js'), encoding='utf-8').read()

def save_for():
    s = dict(base); g = json.loads(s['korean-study-guest-v1'])
    g['dog']['breed'] = BREED; g['dog']['food'] = 20 if FOOD else 95; g['dog']['water'] = 95 if FOOD else 20
    if BABY: g['dog']['xp'] = {'v': 0}
    if os.environ.get('LP_FULL'):      # other gauges full and fresh, so the post-drink face stays normal/happy and the idle blink can run
        for k in (('water',) if FOOD else ('food',)) + ('petClean', 'roomClean', 'aff'): g['dog'][k] = 100
        g['dog']['at'] = int(time.time() * 1000)
    if not os.environ.get('LP_NOACC'):      # LP_NOACC=1: bare pet (Dot: closeups without the scarf)
        NK = os.environ.get('LP_NECK', 'neck-velvet')      # 12/21 owner: bandanas removed -> a bow tie by default (LP_NECK=neck-bandana: old-save check)
        g.setdefault('acc', {})['own'] = {'hat-tophat': 1, 'neck-bandana': 1, NK: 1}; g['acc'].setdefault('wear', {})[g['dog']['id']] = {'head': 'hat-tophat', 'neck': NK}
    for _sp, _pre in (('cat', 'cat'), ('hamster', 'ham'), ('rabbit', 'rab')):
        g.setdefault('home', {})[_sp] = {'created': 0, 'items': {(_pre + k[3:] if k.startswith('dog.') else k): dict(v, sp=_sp) for k, v in g['home']['dog']['items'].items()}}
    s['korean-study-guest-v1'] = json.dumps(g, ensure_ascii=False); return s

HOOK = "window.__FFL=[];window.__FX={ring:0,bubble:0,drop:0,err:[]};addEventListener('error',e=>__FX.err.push(e.message));addEventListener('unhandledrejection',e=>__FX.err.push(String(e.reason)));addEventListener('lingopet:feeding-frame',e=>__FFL.push([performance.now(),e.detail.frame,e.detail.touch,e.detail.contact,e.detail.bounds,e.detail.tongueTip]));new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(n0=>[n0,...(n0.querySelectorAll?n0.querySelectorAll('span'):[])].forEach(n=>{const c=n.style&&n.style.cssText||'';if(n.querySelector&&n.querySelector('.pr-drop'))__FX.drop++;if(/170, 215, 240/.test(c))__FX.bubble++;else if(/border-radius: 50%/.test(c)&&/solid/.test(c))__FX.ring++})))).observe(document.body,{childList:true,subtree:true});1"
BOX = """(()=>{const d=document.querySelector('.rm-dog'),r=d.getBoundingClientRect();const w=[...document.querySelectorAll('.rm-room [data-id*="bowl"], .rm-room [data-id*="water"], .rm-room [data-id*="bottle"]')].map(e=>e.getBoundingClientRect()).filter(b=>b.width);
 let x0=r.left,y0=r.top,x1=r.right,y1=r.bottom;for(const b of w){if(Math.abs(b.left-r.left)<260){x0=Math.min(x0,b.left);y0=Math.min(y0,b.top);x1=Math.max(x1,b.right);y1=Math.max(y1,b.bottom)}}
 return [x0,y0,x1,y1,performance.now(),(__FFL.at(-1)||[0,-1])[1]]})()"""

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9475
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
    log = {'breed': BREED, 'stage': 'baby' if BABY else 'young', 'viewport': [375, 812, 3], 'shots': {}}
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
                n = [0]; wait = {}; cast = []
                async def send(method, **params):
                    n[0] += 1; i = n[0]; fut = asyncio.get_event_loop().create_future(); wait[i] = fut
                    await ws.send_json({'id': i, 'method': method, 'params': params}); return await fut
                async def pump():
                    async for msg in ws:
                        d = json.loads(msg.data)
                        if d.get('id') in wait: wait.pop(d['id']).set_result(d.get('result', {}))
                        elif d.get('method') == 'Page.screencastFrame': cast.append((d['params']['metadata']['timestamp'], d['params']['data'])); asyncio.ensure_future(ws.send_json({'id': 0, 'method': 'Page.screencastFrameAck', 'params': {'sessionId': d['params']['sessionId']}}))
                pt = asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); r = r or {}
                    return ('EXC ' + str(r['exceptionDetails'].get('exception', {}).get('description'))[:300]) if r.get('exceptionDetails') else r.get('result', {}).get('value')
                await send('Page.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                for kind, url in BASES.items():
                    sv = save_for()
                    await send('Page.navigate', url=url + 'version.txt'); await asyncio.sleep(0.8)
                    await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in sv.items()) + '1')
                    await send('Page.navigate', url=url); await asyncio.sleep(5)
                    for k in range(12):
                        r = await js(DISMISS) or {}
                        if not r.get('covered') and not r.get('clicked') and k > 2: break
                        await asyncio.sleep(0.8)
                    await asyncio.sleep(1.5); await js(HOOK); SL = float(os.environ.get('LP_FEEDSLOW', '1')); await js(f'window.__lpSlow={SL};1')      # trial page only (pose stills); the original ignores it
                    if os.environ.get('LP_JS'): print('LP_JS', await js(open(os.environ['LP_JS'], encoding='utf-8-sig').read()))      # extra probe script (debugging)
                    if os.environ.get('LP_STATE'):      # every animation frame: what each layer of the pet shows (render state, not the capture)
                        await js("window.__ST=[];(function f(){const d=document.querySelector('.rm-dog');if(d)__ST.push([performance.now()|0,[...d.querySelectorAll('*')].filter(e=>e.offsetWidth&&getComputedStyle(e).backgroundImage!=='none').map(e=>{const c=getComputedStyle(e);return (e.className.baseVal??e.className).toString().slice(0,24)+(e.hidden?' H':'')+(c.visibility!=='visible'?' V':'')+(+c.opacity<1?' o'+(+c.opacity).toFixed(2):'')+' '+c.backgroundImage.slice(-34,-2)+' '+c.backgroundPosition}).join(' | '),(__FFL.at(-1)||[0,-1])[1],d.dataset.expr]);if(__ST.length<900)requestAnimationFrame(f)})();1")
                    await js("[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.getAttribute('aria-label')===" + json.dumps(BTN) + ").click();1")
                    if os.environ.get('LP_CAST'):      # continuous phone-size video frames (CSS px), Page.screencast, for ~8 s after the tap
                        cast.clear(); fr = []; await send('Page.startScreencast', format='jpeg', quality=88, maxWidth=375, maxHeight=812, everyNthFrame=1); t0 = time.time(); clip = None
                        while time.time() - t0 < float(os.environ.get('LP_CASTSEC', 9)):
                            b = await js(BOX)
                            if b: fr.append([time.time(), b[5], b[0], b[1], b[2], b[3]]); clip = clip or ([max(0, b[0] - 60), max(0, b[1] - 60), b[2] - b[0] + 120, b[3] - b[1] + 90] if b[5] is not None and b[5] >= 0 else None)
                            await asyncio.sleep(0.05)
                        await send('Page.stopScreencast'); cd = os.path.join(OUT, 'cast_' + kind); os.makedirs(cd)
                        for k2, (ts, data) in enumerate(cast): open(os.path.join(cd, f'{k2:04d}.jpg'), 'wb').write(base64.b64decode(data))
                        log['shots'][kind] = {'clip_css': clip, 'cast': [round(c[0], 4) for c in cast], 'frames_seen': fr, 'water_after': await js("document.querySelector('[aria-label^=\"" + GAUGE + "\"]')?.getAttribute('aria-label')"), 'errors': await js('window.__errs||[]'), 'state': await js('window.__ST||[]'), 'ffl': await js('window.__FFL'), 'fx_err': await js('window.__FX.err'), 'probe': await js('window.__PROBE||null'), 'spot': await js('window.__feed&&window.__feed.plan&&window.__feed.plan.contact')}
                        continue
                    shots = []; t0 = time.time(); clip = None
                    while time.time() - t0 < 14 * SL and (not shots or time.time() - t0 < shots[0][1] + 6 * SL):
                        b = await js(BOX)
                        if b and clip is None and b[5] is not None and b[5] >= 0: clip = [max(0, b[0] - 60), max(0, b[1] - 60), b[2] - b[0] + 120, b[3] - b[1] + 90]      # fixed once the first drinking pose shows (pet at the water)
                        if clip:
                            r = await send('Page.captureScreenshot', format='png', clip={'x': clip[0], 'y': clip[1], 'width': clip[2], 'height': clip[3], 'scale': 1})
                            name = f'{kind}_{len(shots):02d}.png'; Image.open(io.BytesIO(base64.b64decode(r['data']))).save(os.path.join(OUT, name))
                            shots.append([name, round(time.time() - t0, 2), b[5]])
                        await asyncio.sleep(0.12)
                    log['shots'][kind] = {'clip_css': clip, 'shots': shots, 'water_after': await js("document.querySelector('[aria-label^=\"" + GAUGE + "\"]')?.getAttribute('aria-label')"),
                                          'errors': await js('window.__errs||[]'), 'effects': await js('window.__FX'), 'feed_src': await js("[...document.querySelectorAll('.lp-feed-actor')].map(e=>e.style.backgroundImage.slice(-50))")}
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    json.dump(log, open(os.path.join(OUT, 'drink.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(BREED, {k: len(v['shots']) for k, v in log['shots'].items()})

asyncio.run(main())
