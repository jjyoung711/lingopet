"""round-05: synthetic legacy save (made-up test data, never a user's save): a body outfit already bought and worn,
head + neck accessories, coins. Checks on load and after 2 reloads: outfit not shown, outfit buy path refused
(no coin change, no new record), old outfit records kept, accessories shown, an accessory can still be bought and worn.
Usage: python legacy5.py <edge.exe> <save.json> <base_url> <out_dir>"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp
from PIL import Image
EDGE, SAVE, BASE, OUT = sys.argv[1:5]
assert BASE.startswith('http://127.0.0.1:')
os.makedirs(OUT, exist_ok=True)
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
g = json.loads(save['korean-study-guest-v1'])
g['outfits'] = {'royal': 1, 'princess': 1}; g['dog']['outfit'] = 'royal'; g['dog'].pop('outfitHidden', None)      # legacy: wearing a bought outfit
g.setdefault('acc', {})['own'] = {'hat-tophat': 1, 'neck-bandana': 1}; g['acc'].setdefault('wear', {})[g['dog']['id']] = {'head': 'hat-tophat', 'neck': 'neck-bandana'}
save['korean-study-guest-v1'] = json.dumps(g, ensure_ascii=False)
HERE = os.path.dirname(os.path.abspath(__file__))
DISMISS = open(os.path.join(HERE, 'dismiss.js'), encoding='utf-8').read()
STATE = r"""(()=>{const S=__pet.S,l=document.querySelector('.rm-dog .pa-l');return {outfit:S.dog.outfit||null,outfitHidden:S.dog.outfitHidden||null,
 outfitsOwned:S.outfits||{},coins:S.coins&&S.coins.balance,coinsJson:JSON.stringify(S.coins).length,acc:__pet.accOf(),accOwn:S.acc.own,
 accShown:l?(l.className+' '+getComputedStyle(l).opacity):null,outfitDrawn:!!document.querySelector('[data-outfit-snapshot]:not([data-outfit-snapshot=""])')}})()"""

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9471
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
    out = {'steps': []}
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
                async def shot(name):
                    r = await send('Page.captureScreenshot', format='png')
                    Image.open(io.BytesIO(base64.b64decode(r['data']))).convert('RGB').save(os.path.join(OUT, name + '.jpg'), quality=85)
                async def load(first):
                    await send('Page.navigate', url=BASE); await asyncio.sleep(6)
                    for k in range(14):
                        r = await js(DISMISS) or {}
                        if not r.get('covered') and not r.get('clicked') and k > 3: break
                        await asyncio.sleep(1)
                await send('Page.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in save.items()) + '1')
                await load(True)
                out['steps'].append(['load', await js(STATE)]); await shot('legacy_load')
                buy = await js("JSON.stringify(__pet.outfitBuy('princess',100,'Princess','test:legacy-outfit'))")
                out['steps'].append(['outfit_buy_call', buy, await js(STATE)])
                a = await js("JSON.stringify([__pet.accBuy('neck-velvet','test:legacy-acc'),__pet.accWear('neck-velvet',true)])")
                await asyncio.sleep(1.5); out['steps'].append(['acc_buy_wear', a, await js(STATE)])
                for k in (1, 2):
                    await asyncio.sleep(1.5); await load(False)
                    out['steps'].append([f'reload_{k}', await js(STATE)]); await shot(f'legacy_reload{k}')
                # the Wear tab of the shop: only accessories are sold
                r = await js("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/\ud3ab \uc0f5|Pet Shop|\uc0f5/.test(x.getAttribute('aria-label')||''));if(!b)return [...document.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>x.getAttribute('aria-label')||x.textContent.trim().slice(0,10));b.click();return 'ok'})()")
                await asyncio.sleep(1.5)
                t = await js("(()=>{const b=[...document.querySelectorAll('button,[role=tab]')].find(x=>x.offsetParent&&/^Wear$/.test(x.textContent.trim()));if(!b)return null;b.click();return 'ok'})()")
                await asyncio.sleep(1.5)
                out['shop'] = [r, t, await js("[...document.querySelectorAll('.wr-card,.sh-card,[data-theme]')].filter(x=>x.offsetParent).length"),
                               await js("!!document.querySelector('[data-outfit-theme],.wd-outfit,.wr-outfit')")]
                await shot('legacy_wear_tab')
                out['errors'] = await js('window.__errs||[]')
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    json.dump(out, open(os.path.join(OUT, 'legacy_save.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(ascii(json.dumps(out))[:3000])

asyncio.run(main())
