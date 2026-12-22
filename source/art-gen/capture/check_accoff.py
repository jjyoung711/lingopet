"""12/22 owner decision (all accessories removed; copy of check_bandana.py): an older save that owns AND wears neck-bandana (+ hat-tophat) is loaded on the
revised trial (:8765). Checks: bandana not drawn on the pet, hat still drawn, bandana not in the shop/wardrobe list,
accBuy / accWear refuse it, the save still records ownership + the old wear entry. Also checks a retained neck item
(neck-velvet) can still be worn and drawn. Usage: check_bandana.py <edge.exe> <save.json> <out_dir> [breed]"""
import asyncio, base64, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
EDGE, SAVE, OUT = sys.argv[1:4]; BREED = sys.argv[4] if len(sys.argv) > 4 else 'maltese'
assert not os.path.exists(OUT), 'never overwrite'; os.makedirs(OUT)
base = json.load(open(SAVE, encoding='utf-8')); base = json.loads(json.dumps(base).replace('2026-12-20', time.strftime('%Y-%m-%d')))
DISMISS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dismiss.js'), encoding='utf-8').read()
s = dict(base); g = json.loads(s['korean-study-guest-v1']); g['dog']['breed'] = BREED
if os.environ.get('LP_BABY'): g['dog']['xp'] = {'v': 0}      # baby old save
g.setdefault('acc', {})['own'] = {'hat-tophat': 1, 'neck-bandana': 1, 'neck-velvet': 1, 'clip-daisy': 1}; g['acc'].setdefault('wear', {})[g['dog']['id']] = {'head': 'hat-tophat', 'neck': 'neck-velvet'}
g.setdefault('owned', {})['collar'] = 1; g.setdefault('wear', {})['collar'] = True
s['korean-study-guest-v1'] = json.dumps(g, ensure_ascii=False)
KEY = 'korean-study-guest-v1'
PROBE = """(()=>{const imgs=[...document.querySelectorAll('.rm-dog img, .rm-dog [style*="acc/"], .pa-l img, .pa-l [style*="acc/"]')].map(e=>(e.src||e.style.backgroundImage||'')).join(' ');
 const html=document.querySelector('.rm-dog')?.outerHTML||'';
 return {anyAccDrawn:/(hat-|neck-|clip-|band-|kr-|fruit-|toy-)[a-z]/.test(html), collarClass:document.querySelector('.rm-dog')?.classList.contains('collar'), petShown:!!document.querySelector('.rm-dog .pet-spr'), }})()"""
async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9477; res = {}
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
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); r = r or {}; return ('EXC: ' + json.dumps(r.get('exceptionDetails', {}).get('exception', {}).get('description', r['exceptionDetails'].get('text')))[:300]) if r.get('exceptionDetails') else r.get('result', {}).get('value')
                async def shot(name):
                    r = await send('Page.captureScreenshot', format='png'); open(os.path.join(OUT, name), 'wb').write(base64.b64decode(r['data']))
                await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=2, mobile=True)
                await send('Page.navigate', url='http://127.0.0.1:8765/version.txt'); await asyncio.sleep(0.8)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in s.items()) + '1')
                await send('Page.navigate', url='http://127.0.0.1:8765/'); await asyncio.sleep(5)
                for k in range(12):
                    r = await js(DISMISS) or {}
                    if not r.get('covered') and not r.get('clicked') and k > 2: break
                    await asyncio.sleep(0.8)
                await asyncio.sleep(1.5)
                res['old_save_loaded'] = await js(PROBE); await shot('1_old_save_home.png')
                CORE = "(async()=>{const src=await (await fetch('source/src/core.js')).text();const m=new Function(src+';return {PET_CONFIG,PetCore};')();const S=JSON.parse(localStorage.getItem('%s'));const C=m.PetCore,P=m.PET_CONFIG;" % KEY
                res['core'] = await js(CORE + "const shop=P.acc.filter(a=>!a.retired&&!a.hide&&!P.accOff).map(a=>a.id);const S2=JSON.parse(JSON.stringify(S));delete S2.acc.own['neck-bandana'];S2.coins=S2.coins||{balance:999,spent:0};S2.coins.balance=999;return {shopNeckList:shop, accOf:C.accOf(S), accOff:P.accOff, buyFedora:C.accBuy(S2,'hat-fedora',Date.now(),'t1'), buyToyAsAcc:C.accBuy(S2,'toy-rubber-duck',Date.now(),'t2',true), wearOwnedClip:C.accWear(JSON.parse(JSON.stringify(S)),'clip-daisy',true), takeOffHat:C.accWear(JSON.parse(JSON.stringify(S)),'hat-tophat',false), toysForSale:P.items.filter(i=>i.kind==='toy').length}})()")
                v = json.loads(json.dumps(s)); g2 = json.loads(v[KEY]); g2['acc']['wear'][g2['dog']['id']] = {'head': 'clip-daisy', 'neck': 'neck-check'}; v[KEY] = json.dumps(g2, ensure_ascii=False)
                await send('Page.navigate', url='http://127.0.0.1:8765/version.txt'); await asyncio.sleep(0.8)      # leave the app first (it saves its own state on unload)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(x)});' for k, x in v.items()) + '1')
                await send('Page.navigate', url='http://127.0.0.1:8765/'); await asyncio.sleep(5)
                for k in range(12):
                    r = await js(DISMISS) or {}
                    if not r.get('covered') and not r.get('clicked') and k > 2: break
                    await asyncio.sleep(0.8)
                await asyncio.sleep(1.5); res['second_save_clip_check'] = await js(PROBE); await shot('2_clip_check_save.png')
                res['save_records'] = await js("(()=>{const g=JSON.parse(localStorage.getItem('%s'));return {own:g.acc&&g.acc.own,wear:g.acc&&g.acc.wear,collar:[g.owned&&g.owned.collar,g.wear&&g.wear.collar]}})()" % KEY)
                res['toy_core'] = await js(CORE + "const S4=JSON.parse(JSON.stringify(S));S4.coins.balance=999;const b=C.buy(S4,'ball',Date.now(),'tb');const n=S4.inv&&S4.inv.ball;let u;try{u=C.toyUse(S4,'ball',Date.now(),[], 'tu')}catch(e){u='EXC '+e.message}return {buyBall:b,invBall:n,toyUse:u}})()")
                res['shop_btns'] = await js("[...document.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>x.getAttribute('aria-label')||'').filter(Boolean).slice(0,40)")
                res['shop_open'] = await js("(async()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/shop|상점|샵|store/i.test(x.getAttribute('aria-label')||''));if(!b)return 'no shop button';b.click();await new Promise(r=>setTimeout(r,1500));return [...document.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>(x.textContent||'').trim()).filter(t=>t&&t.length<14).slice(0,30)})()")
                await shot('3_shop.png')
                res['storage_tab'] = await js("(async()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/Storage|보관함/.test((x.getAttribute('aria-label')||x.textContent||'').trim()));if(!b)return 'no storage tab';b.click();await new Promise(r=>setTimeout(r,1000));return {cards:document.querySelectorAll('.shop-grid > *').length, accShown:/(hat-|neck-|clip-|band-)[a-z]/.test(document.body.innerHTML.slice(document.body.innerHTML.indexOf('shop-grid')))}})()")
                await shot('4_storage.png')
                res['errors'] = await js('window.__errs||[]')
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    json.dump(res, open(os.path.join(OUT, 'check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(json.dumps(res, ensure_ascii=False)[:1500])
asyncio.run(main())
