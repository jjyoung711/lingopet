"""stage 12 final gate (Dot ba6fcae): real update of a session that has main CACHED to the exact candidate, same origin + profile,
with a fresh nonzero old save (LP_FRESH values of upd_check.py), then a feed / drink / turn smoke for young Maltese and young British
on the updated (SW-controlled) page. Logs every HTTP response >= 400 and every failed load (Network domain) during phase B.
Usage: python upd_check2.py <edge.exe> <save.json> <main_dir> <cand_dir> <out_dir>"""
import asyncio, base64, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
import aiohttp
EDGE, SAVE, MAIN, CAND, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True)
PORT, DBG, KEY = 8792, 9344, 'korean-study-guest-v1'
VER = open(os.path.join(CAND, 'version.txt'), encoding='utf-8').read().strip()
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
STATE = """(async()=>{const S=JSON.parse(localStorage.getItem('%s')||'{}');const r=await navigator.serviceWorker.getRegistration();const ck=await caches.keys();
 const n=v=>+(+v).toFixed(2);return {appVer:window.__APP_VER||null,ctrl:!!navigator.serviceWorker.controller,sw:r&&r.active?r.active.state:null,caches:ck,
 coins:S.coins&&S.coins.balance,breed:S.dog&&S.dog.breed,food:n(S.dog.food),water:n(S.dog.water),petClean:n(S.dog.petClean),roomClean:n(S.dog.roomClean),aff:n(S.dog.aff),
 xp:S.dog.xp&&S.dog.xp.v,outfits:S.outfits,outfit:S.dog.outfit||null,outfitHidden:S.dog.outfitHidden||null,accOwn:S.acc&&S.acc.own,accWear:S.acc&&S.acc.wear,
 ball:S.inv&&S.inv.ball,purchases:(S.purchases||[]).map(x=>x.id),
 wearButtons:[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&/옷|Outfit|Wardrobe|입히기|Wear/.test((b.getAttribute('aria-label')||'')+b.textContent)).map(b=>(b.getAttribute('aria-label')||b.textContent).trim().slice(0,30))}})()""" % KEY
TAP = """(re=>{const b=[...document.querySelectorAll('button,[role=button]')].find(x=>x.offsetParent&&new RegExp(re).test(x.getAttribute('aria-label')||''));if(b)b.click();return b?b.getAttribute('aria-label'):null})(%s)"""
HOOK = """(()=>{if(window.LPTrial&&!LPTrial.__h){const o=LPTrial.turn;LPTrial.turn=(...a)=>{const r=o(...a);(window.__TT||=[]).push([a[0],a[4]||'',!!r]);return r};LPTrial.__h=1}return !!window.LPTrial})()"""

async def main():
    prof = tempfile.mkdtemp(prefix='edge-upd2-'); res = {'version': VER}
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={DBG}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
    try:
        async with aiohttp.ClientSession() as http_:
            for _ in range(80):
                try:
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
                            if rr['status'] >= 400: bad.append([phase[0], rr['status'], rr['url'][len(BASE):] if rr['url'].startswith(BASE) else rr['url']])
                            if '/trial/' in rr['url'] or 'room-feed' in rr['url']: res.setdefault('trial_assets_' + phase[0], set()).add(rr['url'][len(BASE):] + ' ' + str(rr['status']))
                        elif m == 'Network.loadingFailed' and not dd['params'].get('canceled'):
                            bad.append([phase[0], 'failed', dd['params'].get('errorText'), reqs.get(dd['params']['requestId'], '?')[len(BASE):]])
                asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); return (r or {}).get('result', {}).get('value')
                async def shot(name):
                    r = await send('Page.captureScreenshot', format='jpeg', quality=80); open(os.path.join(OUT, name), 'wb').write(base64.b64decode(r['data']))
                await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                # phase A: main with the old save; main's SW installs and controls
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                for k, v in save.items(): await js('localStorage.setItem(%s,%s)' % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))))
                await send('Page.navigate', url=BASE); await asyncio.sleep(6); await send('Page.reload'); await asyncio.sleep(8); await js(DISMISS)
                res['A_main'] = await js(STATE); await shot('A_main.jpg')
                # phase B: the server now serves the candidate; the user reloads
                ROOT[0] = CAND; phase[0] = 'B'; t0 = time.time(); tries = []
                for _ in range(6):
                    await send('Page.reload'); await asyncio.sleep(8); st = await js(STATE); tries.append([round(time.time() - t0, 1), st and st['appVer'], st and st['ctrl'], st and st['caches']])
                    if st and st['appVer'] == VER and st['ctrl'] and any(VER in c for c in st['caches']): break
                res['B_tries'] = tries; await js(DISMISS); res['B_cand'] = await js(STATE); await shot('B_cand.jpg')
                res['B_wear_api'] = await js("""(()=>{const P=window.__pet||{};const out={};for(const f of ['outfitBuy','buyOutfit','outfitWear','wearOutfit','accBuy','accWear']){if(typeof P[f]==='function'){try{out[f]=JSON.stringify(P[f]('basic')).slice(0,80)}catch(e){out[f]='ERR '+e.message.slice(0,60)}}}return out})()""")
                before = (await js(STATE))['ball']
                await js(TAP % json.dumps('^장난감')); await asyncio.sleep(1.2)
                res['B_toy_click'] = await js("""(()=>{const c=[...document.querySelectorAll('[data-id="ball"],button')].filter(x=>x.offsetParent&&(x.dataset.id==='ball'||/^(공|Ball)\\b/.test((x.getAttribute('aria-label')||x.textContent).trim())));if(c[0]){c[0].click();return (c[0].getAttribute('aria-label')||c[0].textContent).trim().slice(0,30)}return null})()""")
                await asyncio.sleep(6); res['B_ball_before_after'] = [before, (await js(STATE))['ball']]
                # smoke: young maltese and young british on the updated page: drink, eat, wait for natural turns
                for br in ('maltese', 'british'):
                    phase[0] = 'B_' + br
                    res['switch_' + br] = await js("""(()=>{const S=window.__pet&&window.__pet.S;if(!S)return null;S.dog.breed='%s';S.dog.food=20;S.dog.water=20;if(S.home&&S.home.dog&&!S.home.cat){S.home.cat={created:0,items:Object.fromEntries(Object.entries(S.home.dog.items).map(([k,v])=>[k.replace(/^dog\./,'cat.'),Object.assign({},v,{sp:'cat'})]))}}return S.dog.breed+' cat-home:'+!!(S.home&&S.home.cat)})()""" % br)      # in memory: the app saves its own state on unload
                    await send('Page.reload'); await asyncio.sleep(7); await js(DISMISS); await js(HOOK)
                    w = await js(TAP % json.dumps('^물$')); await asyncio.sleep(9)
                    f = await js(TAP % json.dumps('^밥 주기$')); await asyncio.sleep(9); await js(DISMISS); await asyncio.sleep(14)
                    res['smoke_' + br] = {'tapped': [w, f], 'state': await js(STATE), 'turns': await js('window.__TT||[]'),
                                          'gauges': await js("[...document.querySelectorAll('.pr-g')].map(x=>x.getAttribute('aria-label'))")}
                    await shot(f'smoke_{br}.jpg')
                res['errors'] = errs; res['bad_requests'] = bad
    finally:
        proc.kill(); srv.shutdown(); time.sleep(1); shutil.rmtree(prof, ignore_errors=True)
    for k in list(res):
        if isinstance(res[k], set): res[k] = sorted(res[k])
    json.dump(res, open(os.path.join(OUT, 'upd_check2.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
asyncio.run(main())
