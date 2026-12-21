"""Record the same maltese scenario on two local builds (before / after) at phone size and DPR 3
with the already-installed Edge (DevTools protocol), then write mp4s and still crops.

Usage: python record.py <edge.exe> <out_dir> <save.json> <name>=<base_url> [<name>=<base_url> ...]
Runs only against 127.0.0.1 servers. Uses a throw-away Edge profile per run.
"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, time, shutil
import aiohttp
from PIL import Image

EDGE, OUT, SAVE = sys.argv[1:4]
RUNS = [a.split('=', 1) for a in sys.argv[4:]]
W, H, DPR = 375, 812, 3
KIND = os.environ.get('LP_KIND', 'food'); BTN_LABEL = '밥 주기' if KIND == 'food' else '물'
CROP = (0, 380, 375, 700)          # CSS px: the room floor where the pet lives
os.makedirs(OUT, exist_ok=True)
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))   # same day as the test: no new-day popups

SEED_JS = """(() => { let s = 20261220; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();"""

class Tab:
    def __init__(self, ws): self.ws, self.n, self.wait, self.events = ws, 0, {}, []
    async def send(self, method, **params):
        self.n += 1; i = self.n; fut = asyncio.get_event_loop().create_future(); self.wait[i] = fut
        await self.ws.send_json({'id': i, 'method': method, 'params': params})
        return await fut
    async def pump(self, on_event):
        async for msg in self.ws:
            d = json.loads(msg.data)
            if 'id' in d and d['id'] in self.wait:
                f = self.wait.pop(d['id'])
                f.set_exception(RuntimeError(str(d['error']))) if 'error' in d else f.set_result(d.get('result', {}))
            elif 'method' in d:
                await on_event(self, d)
    async def js(self, expr):
        r = await self.send('Runtime.evaluate', expression=expr, awaitPromise=True, returnByValue=True)
        return r.get('result', {}).get('value')
    async def tap(self, x, y):
        for t in ('mousePressed', 'mouseReleased'):
            await self.send('Input.dispatchMouseEvent', type=t, x=x, y=y, button='left', clickCount=1)

async def run(name, base):
    prof = tempfile.mkdtemp(prefix='edge-lp-')
    port = 9333 + len(name)
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}',
                             '--no-first-run', '--mute-audio', '--autoplay-policy=no-user-gesture-required', 'about:blank'])
    frames = []
    try:
        async with aiohttp.ClientSession() as http:
            for _ in range(60):
                try:
                    async with http.get(f'http://127.0.0.1:{port}/json/list') as r:
                        pages = [p for p in await r.json() if p['type'] == 'page']
                        if pages: break
                except Exception: pass
                await asyncio.sleep(0.25)
            async with http.ws_connect(pages[0]['webSocketDebuggerUrl'], max_msg_size=0) as ws:
                tab = Tab(ws)
                async def on_event(t, d):
                    if d['method'] == 'Page.screencastFrame':
                        p = d['params']; frames.append((p['metadata']['timestamp'], p['data']))
                        await t.ws.send_json({'id': 0, 'method': 'Page.screencastFrameAck', 'params': {'sessionId': p['sessionId']}})
                pump = asyncio.create_task(tab.pump(on_event))
                await tab.send('Page.enable'); await tab.send('Runtime.enable')
                await tab.send('Emulation.setDeviceMetricsOverride', width=W, height=H, deviceScaleFactor=DPR, mobile=True)
                await tab.send('Emulation.setTouchEmulationEnabled', enabled=False)
                await tab.send('Page.addScriptToEvaluateOnNewDocument', source=SEED_JS)
                await tab.send('Page.navigate', url=base + 'version.txt'); await asyncio.sleep(1.2)
                await tab.js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in save.items()) + '1')
                await tab.send('Page.navigate', url=base); await asyncio.sleep(6)
                DISMISS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dismiss.js'), encoding='utf-8').read()
                quiet = 0
                for k in range(16):
                    r = await tab.js(DISMISS) or {}
                    if k >= 2 and r.get('covered'): await tab.tap(313, 783)      # tutorial skip that ignores .click()
                    quiet = quiet + 1 if (not r.get('covered') and not r.get('clicked')) else 0
                    if quiet >= 3: break
                    await asyncio.sleep(1)
                if (await tab.js(DISMISS) or {}).get('covered'): raise RuntimeError('start-up layer still covers the room')
                info = await tab.js("({clip: getComputedStyle(document.querySelector('.pet-clip')).backgroundImage, trial: !!window.LPTrial, nap: !!document.querySelector('.rm-dog.nap')})")
                print(name, info, flush=True)
                dbg = await tab.send('Page.captureScreenshot', format='png')
                open(os.path.join(OUT, f'{name}_debug_full.png'), 'wb').write(base64.b64decode(dbg['data']))
                if os.environ.get('LP_DEBUG_ONLY'): pump.cancel(); return []
                await tab.send('Page.startScreencast', format='jpeg', quality=92, maxWidth=W * DPR, maxHeight=H * DPR, everyNthFrame=1)
                await tab.js("""(()=>{window.__turns=[];let f=null;const d=document.querySelector('.rm-dog');const k=()=>{const v=getComputedStyle(d).getPropertyValue('--face').trim();if(v!==f){__turns.push(Date.now());f=v}requestAnimationFrame(k)};k();return 1})()""")
                t0 = time.time()
                async def at(sec):
                    d = t0 + sec - time.time()
                    if d > 0: await asyncio.sleep(d)
                B = "(t)=>[...document.querySelectorAll('button')].find(x=>x.offsetParent&&(x.getAttribute('aria-label')===t||x.textContent.trim()===t))"
                await at(1.0); await tab.js(f"({B})('{BTN_LABEL}').click();1")                   # eat / drink (hungry face -> normal)
                await at(13.0); await tab.tap(40, 700)                                       # walk left (turn)
                await at(16.5); await tab.tap(340, 700)                                      # walk right (turn back)
                await at(20.5); await tab.js("window.__clip&&__clip('blink')")              # blink
                await at(22.0)
                r = await tab.js("(()=>{const b=document.querySelector('.pet-spr.big').getBoundingClientRect();return [b.x+b.width*.55,b.y+b.height*.45]})()")
                await tab.tap(*r)                                                             # tap -> happy -> back
                await at(26.5)
                await tab.send('Page.stopScreencast'); await asyncio.sleep(0.5)
                tt = await tab.js('window.__turns') or []
                print(name, 'turn_at_s', [round(x / 1000 - t0, 2) for x in tt[1:]], flush=True)
                cl = json.loads(await tab.js('JSON.stringify((window.__clipLog||[]).map(c=>[c.name,(performance.timeOrigin+c.t)/1000]))') or '[]')
                print(name, 'clips_at_s', [(n, round(t - t0, 2)) for n, t in cl], flush=True)
                # feeding poses one by one at device resolution (DPR 3), same mount the game uses
                n = await tab.js(f"LingoPetFeedingFrames.prepare('maltese','young','{KIND}').then(a=>{{window.__fa=a;return a.frames.length}})")
                for fi in range(n or 0):
                    await tab.js(f"(()=>{{window.__fm&&__fm.remove();const s=document.querySelector('.pet-spr.big');window.__fm=LingoPetFeedingFrames.mount(s,__fa);__fm.show({fi});return 1}})()")
                    await asyncio.sleep(0.25)
                    b = await tab.js("(()=>{const b=document.querySelector('.pet-spr.big').getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()")
                    shot = await tab.send('Page.captureScreenshot', format='png', clip={'x': b[0] - 14, 'y': b[1] - 14, 'width': b[2] + 28, 'height': b[3] + 22, 'scale': 1})
                    Image.open(io.BytesIO(base64.b64decode(shot['data']))).save(os.path.join(OUT, f'{name}_{KIND}_pose{fi}.png'))
                await tab.js('window.__fm&&__fm.remove();1')
                # stills: hold clip frames and the idle cell, crop around the pet at device resolution
                stills = {}
                for label, f in (('idle', None), ('smile_f11', 11), ('tilt_f17', 17), ('lie_f46', 46), ('blinkhalf_f9', 9)):
                    await tab.js("""((f)=>{const s=document.querySelector('.pet-spr.big'),c=document.querySelector('.pet-clip');
                      if(f===null){c.hidden=true;s.style.visibility='';return 1}
                      c.style.backgroundPosition=`${(f%6)/5*100}% ${Math.floor(f/6)/7*100}%`;c.hidden=false;s.style.visibility='hidden';return 1})(__F__)""".replace('__F__', 'null' if f is None else str(f)))
                    await asyncio.sleep(0.4)
                    b = await tab.js("(()=>{const b=document.querySelector('.pet-spr.big').getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()")
                    shot = await tab.send('Page.captureScreenshot', format='png', clip={'x': b[0] - 6, 'y': b[1] - 6, 'width': b[2] + 12, 'height': b[3] + 12, 'scale': 1})
                    Image.open(io.BytesIO(base64.b64decode(shot['data']))).save(os.path.join(OUT, f'{name}_still_{label}.png'))
                pump.cancel()
    finally:
        proc.terminate()
        try: proc.wait(10)
        except Exception: proc.kill()
        shutil.rmtree(prof, ignore_errors=True)
    return frames

def encode(name, frames, fps=30):
    import av
    if not frames: print('no frames', name); return None
    frames.sort(key=lambda f: f[0]); t0 = frames[0][0]; dur = frames[-1][0] - t0
    raw0 = Image.open(io.BytesIO(base64.b64decode(frames[len(frames) // 2][1])))
    raw0.save(os.path.join(OUT, f'{name}_rawframe.jpg')); k = raw0.size[0] / W
    print(name, 'raw frame size', raw0.size, raw0.convert('L').getextrema(), flush=True)
    box = tuple(int(v * k) for v in CROP)
    imgs = [(t - t0, Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB').crop(box)) for t, d in frames]
    path = os.path.join(OUT, f'{name}.mp4')
    out = av.open(path, 'w'); st = out.add_stream('libx264' if 'libx264' in av.codecs_available else 'mpeg4', rate=fps)
    st.width, st.height = imgs[0][1].size[0] // 2 * 2, imgs[0][1].size[1] // 2 * 2; st.pix_fmt = 'yuv420p'
    try: st.options = {'crf': '18'}
    except Exception: pass
    j = 0; seq = []
    for n in range(int(dur * fps) + 1):
        t = n / fps
        while j + 1 < len(imgs) and imgs[j + 1][0] <= t: j += 1
        seq.append(imgs[j][1])
        for p in st.encode(av.VideoFrame.from_image(imgs[j][1].crop((0, 0, st.width, st.height)))): out.mux(p)
    for p in st.encode(): out.mux(p)
    out.close()
    print('wrote', path, len(frames), 'raw frames', round(dur, 1), 's', flush=True)
    return seq

async def main():
    seqs = {}
    for name, base in RUNS:
        assert base.startswith('http://127.0.0.1:'), base
        seqs[name] = encode(name, await run(name, base))
    if len(seqs) == 2 and all(seqs.values()):
        import av
        (a, sa), (b, sb) = seqs.items(); n = min(len(sa), len(sb))
        w, h = sa[0].size; half = (w // 2 * 2, h // 2 * 2)          # real size, no downscale
        path = os.path.join(OUT, f'{a}_vs_{b}.mp4'); out = av.open(path, 'w')
        st = out.add_stream('libx264' if 'libx264' in av.codecs_available else 'mpeg4', rate=30); st.width, st.height = half[0] * 2, half[1]; st.pix_fmt = 'yuv420p'
        for i in range(n):
            im = Image.new('RGB', (half[0] * 2, half[1])); im.paste(sa[i].resize(half, Image.LANCZOS), (0, 0)); im.paste(sb[i].resize(half, Image.LANCZOS), (half[0], 0))
            for p in st.encode(av.VideoFrame.from_image(im)): out.mux(p)
        for p in st.encode(): out.mux(p)
        out.close(); print('wrote', path)

asyncio.run(main())
