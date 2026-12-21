"""Which maltese images are really on screen, and how sharp: for every painted pet layer (sprite, clip, feed/turn actor)
record its sheet, natural size and CSS background size -> device pixels of art per device pixel on screen at DPR 3
(>= 1.0: the art has at least as many pixels as the phone shows; < 1.0: the browser upscales = soft).
Usage: python resprobe.py <edge.exe> <save.json> <base_url> <out.json>"""
import asyncio, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
EDGE, SAVE, BASE, OUT = sys.argv[1:5]
assert BASE.startswith('http://127.0.0.1:')
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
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
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in save.items()) + '1')
                await send('Page.navigate', url=BASE); await asyncio.sleep(6)
                for k in range(14):
                    r = await js(DISMISS) or {}
                    if not r.get('covered') and not r.get('clicked') and k > 3: break
                    await asyncio.sleep(1)
                await js(PROBE)
                for btn in ('밥 주기', '물'):
                    await js(f"[...document.querySelectorAll('button')].find(x=>x.offsetParent&&(x.getAttribute('aria-label')==='{btn}'||x.textContent.trim()==='{btn}')).click();1")
                    await asyncio.sleep(14)
                await asyncio.sleep(10)
                R = await js('window.__R'); pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    json.dump(R, open(OUT, 'w'), indent=1)
    for k, v in sorted(R.items(), key=lambda kv: kv[1]['min']): print(f"{v['min']:.2f}-{v['max']:.2f}  frames {v['n']:5d}  natural {v['natural']}  css {v['cssW']}  {k}")

asyncio.run(main())
