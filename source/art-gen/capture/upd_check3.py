"""stage 14 (Dot 9db96e7): the single cached A->B update test, from upd_check2.py without the Maltese/British smoke.
Phase A waits until the OLD worker controls the page, is activated and its kt-<old ver>- cache exists (recorded as A_ready), then the
same origin + profile is switched to the candidate tree and normally reloaded (no storage clearing, no cache bypass).
Records the new controller/cache, old app cache removed, save values unchanged and every local HTTP miss.
Usage: python upd_check3.py <chrome-or-edge> <save.json> <old_dir> <cand_dir> <out_dir>"""
import asyncio, base64, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
import aiohttp
EDGE, SAVE, MAIN, CAND, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True)
PORT, DBG, KEY = 8793, 9345, 'korean-study-guest-v1'
VER = open(os.path.join(CAND, 'version.txt'), encoding='utf-8').read().strip(); OLD = open(os.path.join(MAIN, 'version.txt'), encoding='utf-8').read().strip()
ROOT = [MAIN]
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json'}
    def translate_path(self, p): self.directory = ROOT[0]; return super().translate_path(p)
    def log_message(self, *a): pass
    def send_head(self): del self.headers['If-Modified-Since']; return super().send_head()
    def end_headers(self): self.send_header('Cache-Control', 'public, max-age=0, must-revalidate'); super().end_headers()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), lambda *a, **k: H(*a, directory=ROOT[0], **k)); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{PORT}/'
save = json.load(open(SAVE, encoding='utf-8')); g = json.loads(save[KEY])
now = int(time.time() * 1000); d = g['dog']
g['coins']['balance'] = 777; g['outfits'] = {'basic': 1}; d['outfit'] = 'basic'
g.setdefault('acc', {})['own'] = {'ball': 1, 'hat-tophat': 1}; g['acc'].setdefault('wear', {})[d['id']] = {'head': 'hat-tophat', 'neck': None}
g['inv']['ball'] = 2; g['owned']['collar'] = 1
g['purchases'] = [{'t': now - 86400000, 'id': 'basic', 'price': 60}, {'t': now - 86000000, 'id': 'ball', 'price': 24}]
d.update(at=now, food=63, water=71, petClean=58, roomClean=66, aff=46); d['xp'].update(v=123, at=now, seg=now, nx=now + 86400000); g['savedAt'] = now
save[KEY] = json.dumps(g, ensure_ascii=False)
DISMISS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dismiss.js'), encoding='utf-8').read()
STATE = """(async()=>{const S=JSON.parse(localStorage.getItem('%s')||'{}');const r=await navigator.serviceWorker.getRegistration();const c=navigator.serviceWorker.controller;const ck=await caches.keys();
 const n=v=>+(+v).toFixed(2);return {appVer:window.__APP_VER||null,ctrl:!!navigator.serviceWorker.controller,sw:r&&r.active?r.active.state:null,ctrlURL:c?c.scriptURL.replace(location.origin,''):null,waiting:!!(r&&r.waiting),caches:ck,
 coins:S.coins&&S.coins.balance,breed:S.dog&&S.dog.breed,food:n(S.dog.food),water:n(S.dog.water),petClean:n(S.dog.petClean),roomClean:n(S.dog.roomClean),aff:n(S.dog.aff),
 xp:S.dog.xp&&S.dog.xp.v,outfits:S.outfits,outfit:S.dog.outfit||null,outfitHidden:S.dog.outfitHidden||null,accOwn:S.acc&&S.acc.own,accWear:S.acc&&S.acc.wear,
 ball:S.inv&&S.inv.ball,purchases:(S.purchases||[]).map(x=>x.id),
 wearButtons:[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&/옷|Outfit|Wardrobe|입히기|Wear/.test((b.getAttribute('aria-label')||'')+b.textContent)).map(b=>(b.getAttribute('aria-label')||b.textContent).trim().slice(0,30))}})()""" % KEY
async def main():
    prof = tempfile.mkdtemp(prefix='upd3-'); res = {'old_version': OLD, 'version': VER, 'browser': EDGE}
    proc = subprocess.Popen([EDGE, '--headless=new', '--no-sandbox', f'--remote-debugging-port={DBG}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
    try:
        async with aiohttp.ClientSession() as http_:
            for _ in range(80):
                try:
                    async with http_.get(f'http://127.0.0.1:{DBG}/json/version') as r: res['browser_version'] = (await r.json())['Browser']
                    async with http_.get(f'http://127.0.0.1:{DBG}/json/list') as r:
                        pages = [p for p in await r.json() if p['type'] == 'page']
                        if pages: break
                except Exception: pass
                await asyncio.sleep(.25)
            async with http_.ws_connect(pages[0]['webSocketDebuggerUrl'], max_msg_size=0) as ws:
                n = [0]; wait = {}; errs = []; bad = []; phase = ['A']; reqs = {}
                async def send(m, **p):
                    n[0] += 1; i = n[0]; f = asyncio.get_event_loop().create_future(); wait[i] = f
                    await ws.send_json({'id': i, 'method': m, 'params': p}); return await f
                async def pump():
                    async for msg in ws:
                        dd = json.loads(msg.data); m = dd.get('method')
                        if dd.get('id') in wait: wait.pop(dd['id']).set_result(dd.get('result', dd.get('error')))
                        elif m == 'Runtime.exceptionThrown': errs.append([phase[0], str(dd['params']['exceptionDetails'].get('exception', {}).get('description', ''))[:200]])
                        elif m == 'Network.requestWillBeSent': reqs[dd['params']['requestId']] = dd['params']['request']['url']
                        elif m == 'Network.responseReceived':
                            rr = dd['params']['response']
                            if rr['status'] >= 400: bad.append([phase[0], rr['status'], rr['url']])
                        elif m == 'Network.loadingFailed' and not dd['params'].get('canceled'):
                            bad.append([phase[0], 'failed', dd['params'].get('errorText'), reqs.get(dd['params']['requestId'], '?')])
                asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); return (r or {}).get('result', {}).get('value')
                async def shot(name):
                    r = await send('Page.captureScreenshot', format='jpeg', quality=70); open(os.path.join(OUT, name), 'wb').write(base64.b64decode(r['data']))
                await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=1, mobile=True)
                # phase A: old tree with the fresh nonzero save; loop until the old SW controls, is activated and owns its kt-<old>- cache
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                for k, v in save.items(): await js('localStorage.setItem(%s,%s)' % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))))
                await send('Page.navigate', url=BASE); await asyncio.sleep(6); t0 = time.time(); tries = []
                for _ in range(10):
                    await send('Page.reload'); await asyncio.sleep(6); st = await js(STATE)
                    tries.append([round(time.time() - t0, 1), st and st['appVer'], st and st['ctrl'], st and st['sw'], st and st['caches']])
                    if st and st['ctrl'] and st['sw'] == 'activated' and any(c.startswith('kt-' + OLD + '-') for c in st['caches']): break
                res['A_tries'] = tries; await js(DISMISS); res['A_ready'] = await js(STATE); await shot('A_ready.jpg')
                old_keys = [c for c in res['A_ready']['caches'] if c.startswith('kt-' + OLD + '-')]
                res['A_gate'] = bool(res['A_ready']['ctrl'] and res['A_ready']['sw'] == 'activated' and old_keys)
                if not res['A_gate']: raise SystemExit('phase A gate not reached')
                # phase B: same origin/profile, server now serves the candidate; ordinary reloads only
                ROOT[0] = CAND; phase[0] = 'B'; t0 = time.time(); tries = []
                for _ in range(6):
                    await send('Page.reload'); await asyncio.sleep(8); st = await js(STATE); tries.append([round(time.time() - t0, 1), st and st['appVer'], st and st['ctrl'], st and st['sw'], st and st['caches']])
                    if st and st['appVer'] == VER and st['ctrl'] and st['sw'] == 'activated' and any(c.startswith('kt-' + VER + '-') for c in st['caches']) and not set(old_keys) & set(st['caches']): break
                res['B_tries'] = tries; await js(DISMISS); res['B_cand'] = B = await js(STATE); await shot('B_cand.jpg')
                A = res['A_ready']; F = ('coins', 'breed', 'food', 'water', 'petClean', 'roomClean', 'aff', 'xp', 'outfits', 'outfit', 'accOwn', 'ball', 'purchases')
                local_miss = [b for b in bad if b[-1].startswith(BASE) and b[0] == 'B']      # candidate misses; phase A (old tree) misses are listed separately
                res['verdict'] = {'A_old_ctrl_activated_cache': res['A_gate'], 'A_old_cache': old_keys,
                                  'B_new_ctrl': bool(B['ctrl'] and B['sw'] == 'activated' and B['appVer'] == VER),
                                  'B_new_cache': [c for c in B['caches'] if c.startswith('kt-' + VER + '-')],
                                  'old_cache_removed': not set(old_keys) & set(B['caches']),
                                  'save_identical': {f: A[f] == B[f] for f in F}, 'save_all_identical': all(A[f] == B[f] for f in F),
                                  'local_misses': len(local_miss), 'A_old_tree_local_misses': [b for b in bad if b[-1].startswith(BASE) and b[0] == 'A']}
                res['errors'] = errs; res['bad_requests'] = bad
    finally:
        proc.kill(); srv.shutdown(); time.sleep(1); shutil.rmtree(prof, ignore_errors=True)
        json.dump(res, open(os.path.join(OUT, 'upd_check3.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    v = res['verdict']; assert v['B_new_ctrl'] and v['B_new_cache'] and v['old_cache_removed'] and v['save_all_identical'] and v['local_misses'] == 0, v
    print(json.dumps(v, ensure_ascii=False, indent=1))
asyncio.run(main())
