"""round-04: the REAL shower in the bathroom (jump in, splash, hop out, scrub, rinse, dry) at DPR 3. The pointer is moved over the pet from inside the page (same scene.down/move/up the canvas handlers call). Screens are saved for every new (phase, frame), and the drawn pet size gives art pixels per device pixel.
Usage: python bathshots.py <edge.exe> <save.json> <base_url> <out_dir>
Old header kept below:
Capture the REAL feeding in the game (no forced poses): on every feeding-frame event the page pauses
the feeding timer is not touched; we screenshot right after the event at DPR 3, and also log, per rAF,
every pet layer that is painted (sprite, clip, feed actors, ghosts) with its opacity.
Usage: python feedshots.py <edge.exe> <save.json> <base_url> <out_dir> <food|water>"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
from PIL import Image
EDGE, SAVE, BASE, OUT = sys.argv[1:5]; KIND = "bath"
assert BASE.startswith('http://127.0.0.1:')
os.makedirs(OUT, exist_ok=True)
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
if os.environ.get('LP_BREED'):          # rollout: any breed (LP_BREED) and the baby stage (LP_BABY=1), save edited in memory only
    _g = json.loads(save['korean-study-guest-v1']); _g['dog']['breed'] = os.environ['LP_BREED']
    if os.environ.get('LP_BABY'): _g['dog']['xp'] = {'v': 0}
    for _sp, _pre in (('cat', 'cat'), ('hamster', 'ham'), ('rabbit', 'rab')):
        _g.setdefault('home', {})[_sp] = {'created': 0, 'items': {(_pre + k[3:] if k.startswith('dog.') else k): dict(v, sp=_sp) for k, v in _g['home']['dog']['items'].items()}}
    save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
if os.environ.get('LP_OUTFIT'):          # round-04: wear one outfit theme (save edited in memory only)
    _g = json.loads(save['korean-study-guest-v1']); _g.setdefault('outfits', {})[os.environ['LP_OUTFIT']] = 1
    _g['dog']['outfit'] = os.environ['LP_OUTFIT']; _g['dog'].pop('outfitHidden', None); save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
_g = json.loads(save['korean-study-guest-v1']); _g.setdefault('inv', {})['shampoo'] = 3; save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)      # one shampoo for the test run (in memory only)
HERE = os.path.dirname(os.path.abspath(__file__))
DISMISS = open(os.path.join(HERE, 'dismiss.js'), encoding='utf-8').read()
SEED_JS = """(() => { let s = 20261220; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();"""
# layer log: which pet images are painted each animation frame (visible + opacity > .02)
LOG = r"""(()=>{window.__L=[];window.__F=[];const t0=performance.now();
 addEventListener('lingopet:feeding-frame',e=>(window.__D=e.detail)&&__F.push([Math.round(performance.now()-t0),e.detail.frame,Math.round(e.detail.gap*10)/10,e.detail.touch.map(Math.round),e.detail.contact.map(Math.round),e.detail.bounds&&[e.detail.bounds.left,e.detail.bounds.top,e.detail.bounds.right,e.detail.bounds.bottom].map(Math.round)]));
 const op=e=>{let o=1;for(let x=e;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden'||x.hidden)return 0;o*=+c.opacity}return o};
 const k=()=>{const d=document.querySelector('.rm-dog');if(d){const L=[];
   const s=d.querySelector('.pet-spr.big');if(s&&op(s)>.02)L.push('spr');
   const c=d.querySelector('.pet-clip');if(c&&op(c)>.02)L.push('clip');
   d.querySelectorAll('.lp-feed-actor').forEach((a,i)=>{const o=op(a);if(o>.02)L.push('act'+(a.dataset.frame||'b')+':'+o.toFixed(2))});
   document.querySelectorAll('.lp-ghost').forEach(g=>{if(op(g)>.02)L.push('ghost')});
   __L.push([Math.round(performance.now()-t0),L.join(' ')])}
 requestAnimationFrame(k)};k();return 1})()"""

MARK = r"""(()=>{const d=window.__D,st=document.querySelector('.pr-stage');if(!d||!st)return 0;
 const add=(x,y,w,h,c,r)=>{const e=document.createElement('i');e.className='lp-mark';e.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border:1px solid ${c};border-radius:${r};z-index:99999;pointer-events:none;box-sizing:border-box`;st.appendChild(e)};
 const b=d.bounds;if(b)add(b.left,b.top,b.right-b.left,b.bottom-b.top,'#0a0','0');
 add(d.contact[0]-3,d.contact[1]-3,6,6,'#00f','50%');add(d.touch[0]-2,d.touch[1]-2,4,4,'#f00','50%');return 1})()"""

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9403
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
                print(ascii(await js("[...document.querySelectorAll(\"button\")].filter(x=>x.offsetParent).map(x=>(x.getAttribute(\"aria-label\")||x.textContent.trim()).slice(0,14)+(x.querySelector(\"img\")?\"[img:\"+x.querySelector(\"img\").className+\"]\":\"\")).join(\"|\")")))
                print(ascii(await js("typeof Shell+\",\"+typeof Bathroom+\",\"+(document.querySelector(\".top\")||{}).textContent")))
                print(ascii(await js("(()=>{try{[...document.querySelectorAll(\"button\")].find(x=>x.offsetParent&&x.getAttribute(\"aria-label\")===\"\uc695\uc2e4\").click();return \"ok\"}catch(e){return String(e)}})()"))); await asyncio.sleep(4)
                print(ascii(await js("String(!!window.__bath)+\",\"+(document.querySelector(\".bth\")||{}).className")))
                ok = await js("!!(window.__bath&&__bath.g&&__bath.g.scene&&__bath.g.scene.ready)")
                await js("document.querySelector(\".bth-go\").click();1"); await asyncio.sleep(0.5)
                print(ascii(await js("__bath.g.flow.phase+\"|\"+document.querySelector(\".bth-msg\").textContent+\"|\"+document.querySelector(\".bth-n\").textContent+\"|\"+JSON.stringify(__pet.S.inv)+\"|\"+__pet.S.dog.clean")))
                # in-page scrubber: while a manual phase runs, hold the pointer on the pet and sweep left-right
                await js("""(()=>{const g=__bath.g;let held=false;window.__BX=[];const t0=performance.now();
                  (function s(){const G=__bath.g;if(!G||!G.flow)return;const ph=G.flow.phase,S=G.scene,b=S.bounds&&S.bounds();
                   const f=G.flow.pose?G.flow.pose():{};window.__BX.push([performance.now()-t0|0,ph,f.frame,b&&[b.cx,b.cy,b.w,b.h].map(Math.round),+(G.flow.progress||0).toFixed(2)]);
                   if(['soap','rinse','dry'].includes(ph)&&b){const p={x:b.cx+b.w*.3*Math.sin(performance.now()*.006),y:b.cy-(ph==='rinse'?b.h*.25:0)};
                     if(!held||!S.pointer){held=S.down(p)}else S.move(p)}else if(held){S.up();held=false}
                   setTimeout(s,30)})();return 1})()""")
                seen = set(); t_end = time.time() + 70; shots = []
                while time.time() < t_end:
                    x = await js("(()=>{const G=__bath.g;const f=G.flow.pose?G.flow.pose():{};return [G.flow.phase,f.frame,+(G.flow.progress||0).toFixed(1)]})()")
                    if not x: break
                    key = (x[0], str(x[1]), x[2] if x[0] in ('soap', 'rinse', 'dry') else 0)
                    if key not in seen:
                        seen.add(key)
                        st = await js("(()=>{const b=document.querySelector('.bth-stage').getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()")
                        shot = await send('Page.captureScreenshot', format='png', clip={'x': st[0], 'y': st[1], 'width': st[2], 'height': st[3], 'scale': 1})
                        fn = f'bath_{len(shots):02d}_{x[0]}_{x[1]}_{x[2]}.png'
                        Image.open(io.BytesIO(base64.b64decode(shot['data']))).save(os.path.join(OUT, fn)); shots.append(fn)
                    if x[0] == 'done': break
                    await asyncio.sleep(0.05)
                BX = await js('window.__BX'); cfg = await js("(()=>{const c=__bath.g.scene.config;return c&&{cell:(c.variant&&c.variant.cell)||null,img:c.variant&&c.variant.image,scale:c.scale||null}})()")
                dpr = await js('devicePixelRatio')
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    phases = []
    for x in BX or []:
        if not phases or phases[-1][0] != x[1]: phases.append([x[1], x[0]])
    widths = {}
    for x in BX or []:
        if x[3]: widths.setdefault(x[1], []).append(x[3][2])
    res = {'scene_ready': ok, 'phases_ms': phases, 'shots': shots, 'config': cfg, 'dpr': dpr,
           'pet_css_width_by_phase': {k: [min(v), max(v)] for k, v in widths.items()}}
    json.dump(res, open(os.path.join(OUT, 'bath_run.json'), 'w'), indent=1)
    print(json.dumps({k: res[k] for k in ('scene_ready', 'phases_ms', 'config', 'pet_css_width_by_phase')}))

asyncio.run(main())