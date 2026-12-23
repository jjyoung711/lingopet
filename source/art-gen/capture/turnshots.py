"""Capture the REAL turn in the game at DPR 3. The first natural turn is waited for (its arguments are kept),
then the same turn is replayed both ways with window.__lpSlow = 10, and the pet is screenshotted every ~60 ms.
Also logs, per rAF during normal-speed turns, how many full pet images are painted (must be 1).
Usage: python turnshots.py <edge.exe> <save.json> <base_url> <out_dir>"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
from PIL import Image
EDGE, SAVE, BASE, OUT = sys.argv[1:5]
assert BASE.startswith('http://127.0.0.1:')
os.makedirs(OUT, exist_ok=True)
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
if os.environ.get('LP_OUTFIT'):          # round-04: wear one outfit theme (save edited in memory only)
    _g = json.loads(save['korean-study-guest-v1']); _g.setdefault('outfits', {})[os.environ['LP_OUTFIT']] = 1
    _g['dog']['outfit'] = os.environ['LP_OUTFIT']; _g['dog'].pop('outfitHidden', None); save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
if os.environ.get('LP_BREED'):          # stage 8: any pet (save edited in memory only)
    _g = json.loads(save['korean-study-guest-v1']); _g['dog']['breed'] = os.environ['LP_BREED']
    for _sp, _pre in (('cat', 'cat'), ('hamster', 'ham'), ('rabbit', 'rab')):      # same rooms for every species, as test8
        _g.setdefault('home', {})[_sp] = {'created': 0, 'items': {(_pre + k[3:] if k.startswith('dog.') else k): dict(v, sp=_sp) for k, v in _g['home']['dog']['items'].items()}}
    save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
if os.environ.get('LP_BABY'):          # stage 10: baby stage (xp 0), as drink_ro
    _g = json.loads(save['korean-study-guest-v1']); _g['dog']['xp'] = {'v': 0}; save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
if os.environ.get('LP_NOBOX'):          # stage 10 (Dot): unobstructed feet: drop the auto jewel box from every room (in memory only)
    _g = json.loads(save['korean-study-guest-v1'])
    for _h in _g.get('home', {}).values(): _h['items'] = {k: v for k, v in _h.get('items', {}).items() if '.jewelbox.' not in k}
    save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
HERE = os.path.dirname(os.path.abspath(__file__))
DISMISS = open(os.path.join(HERE, 'dismiss.js'), encoding='utf-8').read()
SEED_JS = """(() => { let s = """ + os.environ.get('LP_SEED', '20261220') + """; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();"""
HOOK = r"""(()=>{window.__T=null;window.__TL=[];const t0=performance.now();const o=LPTrial.turn;
 LPTrial.turn=(...a)=>{const [p,E,d,old,st]=a;const r=o(...a);if(r)__T={p,E,d,old,st,n:(__T?__T.n:0)+1};__TL.push(['turn',Math.round(performance.now()-t0),st||'']);return r};
 const op=e=>{let v=1;for(let x=e;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||x.hidden)return 0;v*=+c.opacity}return v};
 const k=()=>{const d=document.querySelector('.rm-dog');if(d){let n=0;const s=d.querySelector('.pet-spr.big');if(s&&op(s)>.97)n++;
   const c=d.querySelector('.pet-clip');if(c&&op(c)>.97)n++;d.querySelectorAll('.lp-feed-actor').forEach(a=>{if(op(a)>.97)n++});
   const a=d.querySelector('.lp-feed-actor');__TL.push([Math.round(performance.now()-t0),n,a?a.dataset.frame||'?':'-'])}
 requestAnimationFrame(k)};k();return 1})()"""

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9402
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
                pt = asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); return (r or {}).get('result', {}).get('value')
                await send('Page.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                await send('Page.addScriptToEvaluateOnNewDocument', source=SEED_JS)
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in save.items()) + '1')
                await send('Page.navigate', url=BASE); await asyncio.sleep(6)
                for k in range(14):
                    r = await js(DISMISS) or {}
                    if not r.get('covered') and not r.get('clicked') and k > 3: break
                    await asyncio.sleep(1)
                await js(HOOK)
                t_end = time.time() + 60          # round-03: the 2nd natural turn happens on open floor (feet visible)
                while time.time() < t_end and not await js('!!(window.__T&&__T.n>=1)'): await asyncio.sleep(0.5)
                await asyncio.sleep(0.45)
                # round-03: if no natural turn came, build the same element set pet.js passes (open floor, pet standing)
                await js("if(!window.__T){const q=s=>document.querySelector(s);__T={p:'" + os.environ.get('LP_BREED', 'maltese') + "',E:{dog:q('.rm-dog'),flip:q('.rm-flip'),spr:q('.pet-spr')},n:0}};1")
                print('dbg', await js('JSON.stringify({T:!!window.__T,n:window.__T&&__T.n,L:(window.__TL||[]).filter(x=>x[0]==="turn"),lp:typeof LPTrial})'))
                natural = await js('__TL.slice()')
                shots = []
                for rep, flip in enumerate((True, True)):
                    ev = await js("({stage_args:(__TL||[]).filter(x=>x[0]==='turn').map(x=>x[2]),replay_stage:window.__T&&window.__T.st||'',sprite:getComputedStyle(document.querySelector('.pet-spr')).backgroundImage.replace(/^.*\\//,'').slice(0,60),turn_sheets:performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/trial\\/turn\\//.test(n)).map(n=>n.replace(/^.*turn\\//,''))})")      # read while the page is still open
                    await js("window.__lpSlow=10;(()=>{const t=__T;const d=-(+getComputedStyle(t.E.dog).getPropertyValue('--face')||1);LPTrial.turn(t.p,t.E,d,-d,t.st)})();1")
                    t0 = time.time()
                    while time.time() - t0 < 3.0:
                        b = await js("(()=>{const b=document.querySelector('.rm-dog').getBoundingClientRect();const a=document.querySelector('.rm-dog .lp-feed-actor');return [b.x,b.y,b.width,b.height,a?a.dataset.frame||'?':'-']})()")
                        shot = await send('Page.captureScreenshot', format='png', clip={'x': b[0] - 30, 'y': b[1] - 40, 'width': b[2] + 60, 'height': b[3] + 50, 'scale': 1})
                        p = os.path.join(OUT, f'turn{rep}_{len(shots):02d}.png')
                        Image.open(io.BytesIO(base64.b64decode(shot['data']))).save(p); shots.append([rep, round(time.time() - t0, 2), b[4], os.path.basename(p)])
                        await asyncio.sleep(0.06)
                    await js('window.__lpSlow=1;1'); await asyncio.sleep(0.8)
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    turns = [x[1] for x in natural if x[0] == 'turn']
    rows = [x for x in natural if x[0] != 'turn']
    win = [x for x in rows if any(t - 50 <= x[0] <= t + 400 for t in turns)]
    res = {'evidence': ev, 'natural_turns_ms': turns, 'raf_frames_in_turns': len(win), 'frames_with_0_images': sum(1 for x in win if x[1] == 0),
           'frames_with_2plus_images': sum(1 for x in win if x[1] > 1), 'poses_seen': sorted({x[2] for x in win}), 'slow_shots': shots}
    json.dump(res, open(os.path.join(OUT, 'turn_layers.json'), 'w'), indent=1)
    print(json.dumps({k: v for k, v in res.items() if k != 'slow_shots'}), len(shots), 'shots')

asyncio.run(main())
