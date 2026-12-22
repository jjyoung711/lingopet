"""round-04: furniture + play at DPR 3 with an outfit on (LP_OUTFIT): bed (nap), house (enter/peek/leave), a bed moved in front of the pet (depth),
toys (ball, bone, rope). Per scenario: a screenshot of the room and the art-pixel ratio of every painted pet layer.
Usage: python furnshots.py <edge.exe> <save.json> <base_url> <out_dir>
--- probe notes from resprobe.py ---
Which maltese images are really on screen, and how sharp: for every painted pet layer (sprite, clip, feed/turn actor)
record its sheet, natural size and CSS background size -> device pixels of art per device pixel on screen at DPR 3
(>= 1.0: the art has at least as many pixels as the phone shows; < 1.0: the browser upscales = soft).
Usage: python resprobe.py <edge.exe> <save.json> <base_url> <out.json>"""
import asyncio, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
EDGE, SAVE, BASE, OUT = sys.argv[1:5]; os.makedirs(OUT, exist_ok=True)
from PIL import Image
import base64, io
assert BASE.startswith('http://127.0.0.1:')
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
if os.environ.get('LP_BREED'):          # rollout: any breed (LP_BREED) and the baby stage (LP_BABY=1), save edited in memory only
    _g = json.loads(save['korean-study-guest-v1']); _g['dog']['breed'] = os.environ['LP_BREED']
    if os.environ.get('LP_BABY'): _g['dog']['xp'] = {'v': 0}
    for _k in ('food', 'water', 'petClean', 'roomClean', 'aff'): _g['dog'][_k] = 100      # the game skips the nap below 50% care (napStart), so gauges full
    _g['dog']['at'] = int(time.time() * 1000)
    for _sp, _pre in (('cat', 'cat'), ('hamster', 'ham'), ('rabbit', 'rab')):
        _g.setdefault('home', {})[_sp] = {'created': 0, 'items': {(_pre + k[3:] if k.startswith('dog.') else k): dict(v, sp=_sp) for k, v in _g['home']['dog']['items'].items()}}
    save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
if os.environ.get('LP_OUTFIT'):
    _g = json.loads(save['korean-study-guest-v1']); _g.setdefault('outfits', {})[os.environ['LP_OUTFIT']] = 1
    _g['dog']['outfit'] = os.environ['LP_OUTFIT']; _g['dog'].pop('outfitHidden', None); save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
_g = json.loads(save['korean-study-guest-v1']); _g['owned'] = {'ball': 1, 'bone': 1, 'dog.rope': 1}; save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)      # three toys for the test run (in memory only)
HERE = os.path.dirname(os.path.abspath(__file__))
DISMISS = open(os.path.join(HERE, 'dismiss.js'), encoding='utf-8').read()
PROBE = r"""(()=>{window.__R={};const nat={};
 const size=u=>{if(nat[u])return nat[u];const i=new Image();i.src=u;nat[u]=i;return i};
 const k=()=>{const d=document.querySelector('.rm-dog');if(d){d.querySelectorAll('*').forEach(e=>{const c=getComputedStyle(e);
   if(c.backgroundImage==='none'||c.visibility==='hidden'||c.display==='none'||+c.opacity<.05)return;const r=e.getBoundingClientRect();if(r.width<20)return;
   const u=(c.backgroundImage.match(/url\("?([^")]+)"?\)/)||[])[1];if(!u)return;const im=size(u);if(!im.naturalWidth)return;
   const bs=c.backgroundSize.split(' ');let bw=parseFloat(bs[0]);if(bs[0].endsWith('%'))bw=r.width*bw/100;
   const key=u.split('/').slice(-2).join('/')+' '+(e.className||e.tagName);
   const ppx=im.naturalWidth/bw/3;const o=__R[key]||(__R[key]={n:0,min:9,max:0,natural:[im.naturalWidth,im.naturalHeight],cssW:Math.round(r.width)});
   o.n++;o.min=Math.min(o.min,ppx);o.max=Math.max(o.max,ppx)})}
 requestAnimationFrame(k)};k();return 1})()"""

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9404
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
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in save.items()) + '1')
                await send('Page.navigate', url=BASE); await asyncio.sleep(6)
                for k in range(14):
                    r = await js(DISMISS) or {}
                    if not r.get('covered') and not r.get('clicked') and k > 3: break
                    await asyncio.sleep(1)
                await js(PROBE)
                out = {}
                async def shot(name):
                    st = await js("(()=>{const b=document.querySelector('.pr-stage').getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()")
                    st = st or [0, 0, 375, 812]
                    r = await send('Page.captureScreenshot', format='png', clip={'x': st[0], 'y': st[1], 'width': st[2], 'height': st[3], 'scale': 1})
                    Image.open(io.BytesIO(base64.b64decode(r['data']))).save(os.path.join(OUT, name + '.png'))
                async def scene(name, setup, wait, during=()):
                    await js('window.__R={};1')
                    e = await js('(()=>{try{return JSON.stringify(' + setup + ')}catch(e){return "ERR "+e}})()')
                    for k, w in enumerate(during or [wait]):
                        await asyncio.sleep(w); await shot(f'{name}_{k}')
                    st = await js('JSON.stringify(window.__furnState&&__furnState())')
                    out[name] = {'setup': e, 'state': st, 'layers': await js('window.__R')}
                await js("window.__furnTry('bed');window.__furnTry('house');1"); await asyncio.sleep(2)
                await scene('furniture_idle', '1', 2)
                if os.environ.get('LP_SAND'):      # stage 7: hamster sand bath (furniture line 'sandbath'), tapped like a player would
                    await js("window.__furnTry('sandbath');1"); await asyncio.sleep(2)
                    await scene('sand', "(()=>{const e=document.querySelector('[data-id*=\"sandbath\"]');if(!e)return 'none';const r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}));e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}));e.click();return e.dataset.id})()", 0, (0.8, 1.6, 2.4, 3.2, 4, 5, 6, 7.5, 9, 11, 13))
                    pt.cancel(); json.dump(out, open(os.path.join(OUT, 'sand.json'), 'w'), indent=1); return
                await scene('nap_bed', '__petNap(true)', 0, (1.5, 3, 5))
                await js('__petNap(false);1'); await asyncio.sleep(2)
                await scene('house', '__goHouse(false)', 0, (1, 2.5, 4.5))
                await scene('house_leave', '__leaveHouse()', 0, (0.6, 2))
                await scene('bed_in_front', "(()=>{const s=document.querySelector('.pr-stage').getBoundingClientRect(),d=document.querySelector('.rm-dog').getBoundingClientRect();return __furnMove('bed',(d.x+d.width/2-s.x)/s.width,0.97)})()", 0, (1.5, 3.5))
                await js("window.__B0=new Set([...document.querySelectorAll('button')].filter(x=>x.offsetParent));[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.getAttribute('aria-label')==='\uc7a5\ub09c\uac10').click();1"); await asyncio.sleep(1.2)
                await shot('toy_panel')
                await js("window.__TB=()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&!x.disabled&&!__B0.has(x));1")
                toys = await js("__TB().map(x=>x.getAttribute('aria-label')||x.textContent.trim().slice(0,20))")
                print('toys', ascii(toys))
                out['toy_buttons'] = {'setup': toys, 'state': None, 'layers': {}}
                for ti in range(min(3, len(toys or []))):
                    if ti:
                        await js("[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.getAttribute('aria-label')==='\uc7a5\ub09c\uac10').click();1"); await asyncio.sleep(1.2)
                    r = await js(f"(()=>{{const b=__TB().filter(x=>!/\ub2eb\uae30|\ud3ab \uc0f5|Close|Shop/.test(x.getAttribute('aria-label')||x.textContent))[{ti}];if(!b)return null;const q=b.getBoundingClientRect(),s=document.querySelector('.pr-stage').getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2,s.x+s.width*.62,s.y+s.height*.8,(b.getAttribute('aria-label')||'').split(',')[0]]}})()")
                    if not r: continue
                    for typ, x, y in [('mousePressed', r[0], r[1])] + [('mouseMoved', r[0] + (r[2] - r[0]) * k / 12, r[1] + (r[3] - r[1]) * k / 12) for k in range(1, 13)] + [('mouseReleased', r[2], r[3])]:
                        await send('Input.dispatchMouseEvent', type=typ, x=x, y=y, button='left', buttons=1 if typ != 'mouseReleased' else 0, clickCount=1); await asyncio.sleep(0.03)
                    await scene(f'play_{ti}', json.dumps(r[4]), 0, (0.8, 1.8, 3, 4.5, 6.5, 9))
                    await asyncio.sleep(4)
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    json.dump(out, open(os.path.join(OUT, 'furn_play.json'), 'w'), indent=1)
    for n, o in out.items():
        lay = o['layers'] or {}
        print(n, ascii(o['setup'])[:60], ' '.join(f"{v['min']:.2f}:{k.split(' ')[0]}" for k, v in sorted(lay.items(), key=lambda kv: kv[1]['min'])[:4]))

asyncio.run(main())