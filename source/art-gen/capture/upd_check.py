"""stage 7d (Dot 0a6084e): real update of a session that has main CACHED to the final candidate, same origin, same Edge profile.
Two exported trees are served from one port; the served root is switched between phase A (main) and phase B (candidate).
Synthetic old save: coins, gauges, bought + worn outfit, owned + worn accessory, purchase records, toy stock.
Usage: python upd_check.py <edge.exe> <save.json> <main_dir> <cand_dir> <out_dir>"""
import asyncio, base64, hashlib, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
import aiohttp
EDGE, SAVE, MAIN, CAND, OUT = sys.argv[1:6]; os.makedirs(OUT, exist_ok=True)
PORT, DBG, KEY = 8791, 9343, 'korean-study-guest-v1'
ROOT = [MAIN]
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json'}
    def translate_path(self, p): self.directory = ROOT[0]; return super().translate_path(p)
    def log_message(self, *a): pass
    def send_head(self):      # no mtime 304s: after the root switch an older-dated candidate file would be answered "not modified" (Netlify uses content ETags)
        del self.headers['If-Modified-Since']; return super().send_head()
    def end_headers(self):      # Netlify's default for files not in _headers (always revalidate); without it Edge caches heuristically by Last-Modified
        self.send_header('Cache-Control', 'public, max-age=0, must-revalidate'); super().end_headers()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), lambda *a, **k: H(*a, directory=ROOT[0], **k)); threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{PORT}/'

save = json.load(open(SAVE, encoding='utf-8')); g = json.loads(save[KEY])
g['coins']['balance'] = 777; g['dog']['food'] = 42; g['dog']['water'] = 37
g['outfits'] = {'basic': 1}; g['dog']['outfit'] = 'basic'
g.setdefault('acc', {})['own'] = {'ball': 1, 'hat-tophat': 1}; g['acc'].setdefault('wear', {})[g['dog']['id']] = {'head': 'hat-tophat', 'neck': None}
g['inv']['ball'] = 2; g['owned']['collar'] = 1
g['purchases'] = [{'t': int(time.time() * 1000) - 86400000, 'id': 'basic', 'price': 60}, {'t': int(time.time() * 1000) - 86000000, 'id': 'ball', 'price': 24}]
if os.environ.get('LP_FRESH'):      # stage 7e (Dot 0c9acae): fresh timestamps + distinctive nonzero gauges/XP, so a reset or wrong decay would show
    now = int(time.time() * 1000); d = g['dog']; d.update(at=now, food=63, water=71, petClean=58, roomClean=66, aff=46); d['xp'].update(v=123, at=now, seg=now, nx=now + 86400000); g['savedAt'] = now
save[KEY] = json.dumps(g, ensure_ascii=False)
DISMISS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dismiss.js'), encoding='utf-8').read()
STATE = """(async()=>{const S=JSON.parse(localStorage.getItem('%s')||'{}');const r=await navigator.serviceWorker.getRegistration();
 const ck=await caches.keys();return {appVer:window.__APP_VER||null,ctrl:!!navigator.serviceWorker.controller,sw:r&&r.active?r.active.state:null,
 caches:ck,coins:S.coins&&S.coins.balance,food:S.dog&&+(+S.dog.food).toFixed(2),water:S.dog&&+(+S.dog.water).toFixed(2),petClean:S.dog&&+(+S.dog.petClean).toFixed(2),roomClean:S.dog&&+(+S.dog.roomClean).toFixed(2),aff:S.dog&&+(+S.dog.aff).toFixed(2),xp:S.dog&&S.dog.xp&&S.dog.xp.v,dogAt:S.dog&&S.dog.at,now:Date.now(),outfits:S.outfits,outfit:S.dog&&(S.dog.outfit||null),
 outfitHidden:S.dog&&(S.dog.outfitHidden||null),accOwn:S.acc&&S.acc.own,accWear:S.acc&&S.acc.wear,ball:S.inv&&S.inv.ball,purchases:(S.purchases||[]).map(x=>x.id),
 wearShop:!!document.querySelector('[data-outfit-snapshot]:not([data-outfit-snapshot=""])'),
 wearButtons:[...document.querySelectorAll('button,[role=button]')].filter(b=>b.offsetParent&&/옷|Outfit|Wardrobe|입히기|Wear/.test((b.getAttribute('aria-label')||'')+b.textContent)).map(b=>(b.getAttribute('aria-label')||b.textContent).trim().slice(0,30))}})()""" % KEY

async def main():
    prof = tempfile.mkdtemp(prefix='edge-upd-'); res = {}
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
                n = [0]; wait = {}; errs = []
                async def send(m, **p):
                    n[0] += 1; i = n[0]; f = asyncio.get_event_loop().create_future(); wait[i] = f
                    await ws.send_json({'id': i, 'method': m, 'params': p}); return await f
                async def pump():
                    async for msg in ws:
                        d = json.loads(msg.data)
                        if d.get('id') in wait: wait.pop(d['id']).set_result(d.get('result', d.get('error')))
                        elif d.get('method') == 'Runtime.exceptionThrown': errs.append(str(d['params']['exceptionDetails'].get('exception', {}).get('description', ''))[:200])
                asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); return (r or {}).get('result', {}).get('value')
                async def shot(name):
                    r = await send('Page.captureScreenshot', format='jpeg', quality=80); open(os.path.join(OUT, name), 'wb').write(base64.b64decode(r['data']))
                await send('Page.enable'); await send('Runtime.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                # phase A: main, old save, let main's SW install and take control
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                for k, v in save.items(): await js('localStorage.setItem(%s,%s)' % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))))
                await send('Page.navigate', url=BASE); await asyncio.sleep(6); await send('Page.reload'); await asyncio.sleep(8); await js(DISMISS)
                res['A_main'] = await js(STATE); await shot('A_main.jpg')
                # phase B: the server now serves the candidate; the user just reopens / reloads the app
                ROOT[0] = MAIN if os.environ.get('LP_CONTROL') else CAND; t0 = time.time(); tries = []      # LP_CONTROL: same reloads but no update (normal decay baseline)
                for k in range(1 if os.environ.get('LP_CONTROL') else 6):
                    await send('Page.reload'); await asyncio.sleep(8); st = await js(STATE); tries.append([round(time.time() - t0, 1), st and st['appVer'], st and st['ctrl'], st and st['caches']])
                    if st and st['appVer'] == '12.77.18' and st['ctrl'] and any('12.77.18' in c for c in st['caches']): break
                res['B_tries'] = tries; await js(DISMISS); res['B_cand'] = await js(STATE); await shot('B_cand.jpg')
                # served through the SW: new panda art (bytes = candidate file), frames.json points at it, a removed experiment file is gone
                res['B_assets'] = await js("""(async()=>{const h=async u=>{const r=await fetch(u);const b=new Uint8Array(await r.arrayBuffer());const d=await crypto.subtle.digest('SHA-1',b);
                  return [r.status,b.length,[...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,'0')).join('')]};
                  const fj=await (await fetch('assets/room-feed/frames.json')).json();
                  return {water:await h('assets/trial/panda-y-water-down.webp'),food:await h('assets/trial/panda-y-food-down.webp'),src:[fj.actions['panda@young'].water.src,fj.actions['panda@young'].food.src],
                    keys:Object.keys(fj.actions['panda@young']),cacheA:(await (await caches.open('kt-assets')).keys()).map(q=>q.url).filter(u=>/frames\\.json/.test(u)),
                    swH:((await (await fetch('sw.js',{cache:'no-store'})).text()).match(/"assets\\/room-feed\\/frames\\.json":"(\\w+)"/)||[])[1],
                    net:(await (await fetch('assets/room-feed/frames.json?x='+Date.now(),{cache:'no-store'})).json()).actions['panda@young'].water.src,gone:(await fetch('assets/trial/panda-y-water-cand.webp')).status,swUrl:navigator.serviceWorker.controller&&navigator.serviceWorker.controller.scriptURL}})()""")
                res['B_expect'] = {k: [os.path.getsize(os.path.join(CAND, 'assets/trial/panda-y-%s-down.webp' % k)), hashlib.sha1(open(os.path.join(CAND, 'assets/trial/panda-y-%s-down.webp' % k), 'rb').read()).hexdigest()] for k in ('water', 'food')}
                # wearable outfit: no buy/equip from the API either
                res['B_wear_api'] = await js("""(()=>{const P=window.__pet||{};const out={};for(const f of ['outfitBuy','buyOutfit','outfitWear','wearOutfit','accBuy','accWear']){if(typeof P[f]==='function'){try{out[f]=JSON.stringify(P[f]('basic')).slice(0,80)}catch(e){out[f]='ERR '+e.message.slice(0,60)}}}return out})()""")
                # toy still works: open the toy menu and use one ball
                before = (await js(STATE))['ball']
                await js("""(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&(x.getAttribute('aria-label')==='장난감'||x.textContent.trim()==='장난감'));if(b)b.click();return !!b})()"""); await asyncio.sleep(1.2); await shot('B_toys.jpg')
                res['B_toy_click'] = await js("""(()=>{const c=[...document.querySelectorAll('[data-id="ball"],button')].filter(x=>x.offsetParent&&(x.dataset.id==='ball'||/^(공|Ball)\\b/.test((x.getAttribute('aria-label')||x.textContent).trim())));if(c[0]){c[0].click();return (c[0].getAttribute('aria-label')||c[0].textContent).trim().slice(0,30)}return null})()""")
                await asyncio.sleep(6); await shot('B_toy_play.jpg'); res['B_ball_before_after'] = [before, (await js(STATE))['ball']]
                res['errors'] = errs
    finally:
        proc.kill(); srv.shutdown(); time.sleep(1); shutil.rmtree(prof, ignore_errors=True)
    json.dump(res, open(os.path.join(OUT, 'upd_check.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
asyncio.run(main())
