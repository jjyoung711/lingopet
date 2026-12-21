"""Capture the REAL feeding in the game (no forced poses): on every feeding-frame event the page pauses
the feeding timer is not touched; we screenshot right after the event at DPR 3, and also log, per rAF,
every pet layer that is painted (sprite, clip, feed actors, ghosts) with its opacity.
Usage: python feedshots.py <edge.exe> <save.json> <base_url> <out_dir> <food|water>"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
from PIL import Image
EDGE, SAVE, BASE, OUT, KIND = sys.argv[1:6]
assert BASE.startswith('http://127.0.0.1:')
os.makedirs(OUT, exist_ok=True)
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
if os.environ.get('LP_OUTFIT'):          # round-04: wear one outfit theme (save edited in memory only)
    _g = json.loads(save['korean-study-guest-v1']); _g.setdefault('outfits', {})[os.environ['LP_OUTFIT']] = 1
    _g['dog']['outfit'] = os.environ['LP_OUTFIT']; _g['dog'].pop('outfitHidden', None); save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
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
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9401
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
                await js(LOG)
                # round-04: expression timeline (data-expr on the room pet) and the done time, to check the face under the bubble
                await js("window.__EX=[];(function s(){const d=document.querySelector('.rm-dog');if(d&&!d.__id)d.__id=(window.__nid=(window.__nid||0)+1);const sp=d&&d.querySelector('.pet-spr');window.__EX.push([performance.now()|0,d&&d.dataset.expr||'',(window.__feed||{}).phase||'',d&&d.__id,sp&&sp.style.backgroundPosition,!!document.querySelector('.lp-feed-actor')]);setTimeout(s,50)})();1")
                btn = '밥 주기' if KIND == 'food' else '물'
                await js(f"[...document.querySelectorAll('button')].find(x=>x.offsetParent&&(x.getAttribute('aria-label')==='{btn}'||x.textContent.trim()==='{btn}')).click();1")
                seen = set(); shots = 0; t_end = time.time() + 16
                while time.time() < t_end:
                    f = await js('window.__feed&&window.__feed.phase!=="done"&&window.__feed.frame')
                    if isinstance(f, int) and f not in seen and f != 0:
                        b = await js("(()=>{const b=document.querySelector('.rm-dog').getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()")
                        shot = await send('Page.captureScreenshot', format='png', clip={'x': b[0] - 30, 'y': b[1] - 30, 'width': b[2] + 60, 'height': b[3] + 40, 'scale': 1})
                        Image.open(io.BytesIO(base64.b64decode(shot['data']))).save(os.path.join(OUT, f'live_{KIND}_frame{f}.png'))
                        if f in (4, 5, 6):          # round-03: overlay = bowl bounds (green), game contact (blue), drawn tongue tip / touch (red)
                            await js(MARK)
                            shot = await send('Page.captureScreenshot', format='png', clip={'x': b[0] - 30, 'y': b[1] - 30, 'width': b[2] + 60, 'height': b[3] + 40, 'scale': 1})
                            Image.open(io.BytesIO(base64.b64decode(shot['data']))).save(os.path.join(OUT, f'overlay_{KIND}_frame{f}.png'))
                            await js("document.querySelectorAll('.lp-mark').forEach(x=>x.remove());1")
                        seen.add(f); shots += 1
                    await asyncio.sleep(0.02)
                L = await js('window.__L'); F = await js('window.__F'); EX = await js('window.__EX')
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    # report: frames where more than one full pet image is painted at full strength
    def full(s): return [x for x in s.split() if x in ('spr', 'clip') or (x.startswith('act') and float(x.split(':')[1]) > .97)]
    fs = F[0][0] if F else 0; fe = F[-1][0] + 300 if F else 0
    during = [x for x in L if fs - 100 <= x[0] <= fe]
    multi = [x for x in during if len(full(x[1])) > 1]
    combos = {}
    for _, s in during: combos[s] = combos.get(s, 0) + 1
    # round-03 (Dot): also the whole run incl. >=2 s after the meal; a fading ghost face counts as a face layer
    def faces(s): return [x for x in s.split() if x in ('spr', 'clip', 'ghost') or (x.startswith('act') and float(x.split(':')[1]) > .02)]
    after = [x for x in L if fe <= x[0] <= fe + 2500]
    res_all = {'raf_frames_whole_run': len(L), 'whole_run_frames_2plus_faces': len([x for x in L if len(faces(x[1])) > 1]),
               'after_meal_2_5s_frames': len(after), 'after_meal_frames_2plus_faces': len([x for x in after if len(faces(x[1])) > 1]),
               'whole_run_examples': [x for x in L if len(faces(x[1])) > 1][:8]}
    dn = next((x[0] for x in EX if x[2] == 'done'), None)
    res_all['expr_after_done_2400ms'] = sorted({x[1] for x in EX if dn is not None and dn <= x[0] <= dn + 2400})
    res_all['frames_no_pet'] = [x[0] for x in L if not x[1].strip()]      # round-04: rAF frames with no pet layer painted at all
    res_all['expr_timeline'] = [x for x in EX if dn is not None and dn - 1500 <= x[0] <= dn + 5000]
    res_all['expr_after_2400ms'] = sorted({x[1] for x in EX if dn is not None and dn + 2600 <= x[0] <= dn + 5000})
    res = {**res_all, 'kind': KIND, 'feeding_events': F, 'raf_frames_during_feeding': len(during), 'frames_with_2plus_full_layers': len(multi),
           'examples': multi[:8], 'layer_combos': sorted(combos.items(), key=lambda kv: -kv[1])[:12], 'shots': sorted(seen)}
    json.dump(res, open(os.path.join(OUT, f'live_{KIND}_layers.json'), 'w'), indent=1)
    print(json.dumps({k: res[k] for k in ('expr_after_done_2400ms', 'expr_after_2400ms', 'raf_frames_whole_run', 'whole_run_frames_2plus_faces', 'after_meal_frames_2plus_faces', 'whole_run_examples', 'raf_frames_during_feeding', 'frames_with_2plus_full_layers', 'examples', 'layer_combos', 'shots')}))

asyncio.run(main())
