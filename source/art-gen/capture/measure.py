"""Measure the room pet's on-screen size per breed and XP (headless Edge, 375x812 DPR 3).
Usage: python measure.py <edge.exe> <save.json> <base_url> <out.json>"""
import asyncio, json, subprocess, sys, tempfile, shutil
import aiohttp

EDGE, SAVE, BASE, OUT = sys.argv[1:5]
assert BASE.startswith('http://127.0.0.1:')
save = json.load(open(SAVE, encoding='utf-8'))
BREEDS = ['maltese', 'yorkie', 'jrt', 'greyhound', 'shihtzu', 'pom', 'golden', 'chihuahua', 'korshort', 'british', 'siamese',
          'ragdoll', 'minirex', 'lop', 'hamster', 'djungarian', 'giraffe', 'sloth', 'capybara', 'panda', 'redpanda']
XPS = [10, 60, 100]

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9351
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
    res = {}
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
                n = [0]
                async def send(method, **params):
                    n[0] += 1; i = n[0]
                    await ws.send_json({'id': i, 'method': method, 'params': params})
                    async for msg in ws:
                        d = json.loads(msg.data)
                        if d.get('id') == i: return d.get('result', {})
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True)
                    return r.get('result', {}).get('value')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                for b in BREEDS:
                    for xp in XPS:
                        await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(0.8)
                        s = json.loads(save['korean-study-guest-v1']); s['dog']['breed'] = b; s['dog']['xp']['v'] = xp
                        items = dict(save); items['korean-study-guest-v1'] = json.dumps(s, ensure_ascii=False)
                        await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in items.items()) + '1')
                        await send('Page.navigate', url=BASE); await asyncio.sleep(4.5)
                        v = await js("""(()=>{const s=document.querySelector('.rm-dog .pet-spr'),c=document.querySelector('.rm-dog .pet-clip'),d=document.querySelector('.rm-dog');
                          if(!s)return null;const r=s.getBoundingClientRect(),cr=c&&c.getBoundingClientRect();
                          return {cls:d.className,spr:[Math.round(r.width),Math.round(r.height)],sprBg:getComputedStyle(s).backgroundImage.slice(0,60),sprSize:getComputedStyle(s).backgroundSize,
                            clip:cr?[Math.round(cr.width),Math.round(cr.height)]:null,clipBg:c?getComputedStyle(c).backgroundImage.slice(-40):null,tag:s.tagName}})()""")
                        res[f'{b}@{xp}'] = v; print(b, xp, v, flush=True)
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
        json.dump(res, open(OUT, 'w'), indent=1)

asyncio.run(main())
