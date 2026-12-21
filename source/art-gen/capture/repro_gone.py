"""Reproduce the end-of-meal disappearance: log every animation frame which pet layers are visible.
Usage: python repro_gone.py <edge.exe> <save.json> <base_url> <food|water>"""
import asyncio, json, subprocess, sys, tempfile, shutil, time, os
import aiohttp
EDGE, SAVE, BASE, KIND = sys.argv[1:5]
assert BASE.startswith('http://127.0.0.1:')
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
SEED_JS = '''(() => { let s = 20261220; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();'''
DISMISS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dismiss.js'), encoding='utf-8').read()
LOG = r"""(()=>{window.__g=[];const t0=performance.now();let fr=-1;addEventListener('lingopet:feeding-frame',e=>{fr=e.detail.frame;__g.push(['F',Math.round(performance.now()-t0),fr])});
 const op=e=>{let o=1;for(let x=e;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden')return 0;o*=+c.opacity}return Math.round(o*100)/100};
 const k=()=>{const d=document.querySelector('.rm-dog');if(d){const s=d.querySelector('.pet-spr.big'),c=d.querySelector('.pet-clip'),A=[...d.querySelectorAll('.lp-feed-actor')];
   const parts={spr:s?(s.isConnected?op(s):0):-1,clip:c&&!c.hidden?op(c):0,act:A.map(a=>a.hidden?0:op(a)),ghost:document.querySelectorAll('.lp-ghost').length,cls:d.className.replace(/\s+/g,' ')};
   const any=parts.spr>0.05||parts.clip>0.05||parts.act.some(v=>v>0.05);__g.push(['S',Math.round(performance.now()-t0),any?1:0,JSON.stringify(parts)])}
 requestAnimationFrame(k)};k();return 1})()"""

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9391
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
                n = [0]
                async def send(method, **params):
                    n[0] += 1; i = n[0]; await ws.send_json({'id': i, 'method': method, 'params': params})
                    async for msg in ws:
                        d = json.loads(msg.data)
                        if d.get('id') == i: return d.get('result', {})
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); return r.get('result', {}).get('value')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                await send('Page.addScriptToEvaluateOnNewDocument', source=SEED_JS)
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                s = json.loads(save['korean-study-guest-v1'])
                items = dict(save); items['korean-study-guest-v1'] = json.dumps(s, ensure_ascii=False)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in items.items()) + '1')
                await send('Page.navigate', url=BASE); await asyncio.sleep(6)
                for k in range(12):
                    r = await js(DISMISS) or {}
                    if not r.get('covered') and not r.get('clicked') and k > 3: break
                    await asyncio.sleep(1)
                await js(LOG)
                btn = '밥 주기' if KIND == 'food' else '물'
                await js(f"[...document.querySelectorAll('button')].find(x=>x.offsetParent&&(x.getAttribute('aria-label')==='{btn}'||x.textContent.trim()==='{btn}')).click();1")
                await asyncio.sleep(14)
                g = await js('window.__g'); print('clipLog', await js('JSON.stringify((window.__clipLog||[]).map(c=>c.name))'))
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    F = [x for x in g if x[0] == 'F']; S = [x for x in g if x[0] == 'S']
    print('frames', [(x[1], x[2]) for x in F])
    gone, cur = [], None
    for x in S:
        if not x[2]:
            if cur is None: cur = [x[1], x[1], x[3]]
            cur[1] = x[1]
        elif cur: gone.append(cur); cur = None
    if cur: gone.append(cur)
    for a, b, st in gone: print('GONE', a, '-', b, 'ms', st)
    # also print state just before and after each gone run
    for a, b, _ in gone:
        prev = [x for x in S if x[1] < a][-2:]; nxt = [x for x in S if x[1] > b][:2]
        for x in prev + nxt: print('   ', x[1], x[3])

asyncio.run(main())
