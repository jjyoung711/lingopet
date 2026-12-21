"""round-05: playable MP4 of the REAL game at 375x812 DPR 3 (CDP screencast), with a small log bar on top and a JSON log.
Scenarios (real taps / drags only, no nap or house test hooks):
  room  - bed and house placed, then tap bed -> walk -> nap -> tap -> wake, tap house -> walk -> in/peek -> tap -> out
  feed  - food button, then water button, then the three toys dragged from the toy panel
  bath  - the whole shower with the pointer held on the pet (soap, rinse, dryer, towel finish)
Usage: python rec5.py <edge.exe> <save.json> <base_url> <out_dir> <room|feed|bath> [run_no]"""
import asyncio, base64, io, json, os, subprocess, sys, tempfile, shutil, time
import aiohttp, av
from PIL import Image
EDGE, SAVE, BASE, OUT, SCN = sys.argv[1:6]; RUN = sys.argv[6] if len(sys.argv) > 6 else '1'
assert BASE.startswith('http://127.0.0.1:')
os.makedirs(OUT, exist_ok=True)
save = json.load(open(SAVE, encoding='utf-8'))
save = json.loads(json.dumps(save).replace('2026-12-20', time.strftime('%Y-%m-%d')))
_g = json.loads(save['korean-study-guest-v1'])
if os.environ.get('LP_OUTFIT'):
    _g.setdefault('outfits', {})[os.environ['LP_OUTFIT']] = 1; _g['dog']['outfit'] = os.environ['LP_OUTFIT']; _g['dog'].pop('outfitHidden', None)
if os.environ.get('LP_ACC'):      # round-05: wear accessories (head,neck ids), in memory only
    _a = os.environ['LP_ACC'].split(','); _g.setdefault('acc', {}).setdefault('own', {}).update({x: 1 for x in _a}); _g['acc'].setdefault('wear', {})[_g['dog']['id']] = {'head': _a[0] or None, 'neck': (_a[1] if len(_a) > 1 else None) or None}
_g['owned'] = {'ball': 1, 'bone': 1, 'dog.rope': 1}; _g.setdefault('inv', {})['shampoo'] = 3      # test run only (in memory)
if os.environ.get('LP_BABY'): _g['dog']['xp'] = {'v': 0}      # round-05: baby stage test (in memory only)
save['korean-study-guest-v1'] = json.dumps(_g, ensure_ascii=False)
HERE = os.path.dirname(os.path.abspath(__file__))
DISMISS = open(os.path.join(HERE, 'dismiss.js'), encoding='utf-8').read()
# log bar + 50 ms log: time, face, bubble, feeding phase, toy, nap/house state, pet box, turn actor, plain-flip counter
HUD = r"""(()=>{setInterval(()=>{},1000);const h=document.createElement('div');h.id='lp-hud';h.style.cssText='position:fixed;left:0;top:0;right:0;z-index:2147483647;font:10px/1.25 monospace;color:#fff;background:rgba(0,0,0,.6);padding:2px 4px;pointer-events:none;white-space:pre';
 document.body.appendChild(h);window.__LG=[];const t0=performance.now();
 (function s(){const d=document.querySelector('.rm-dog'),b=document.querySelector('.bubble'),G=window.__bath&&__bath.g,t=performance.now()-t0|0;
  let row;if(G&&G.flow&&document.querySelector('.bth')){const f=G.flow.pose?G.flow.pose():{},S=G.scene,bb=S.bounds&&S.bounds();
    row={t,bath:G.flow.phase,frame:S.frameShown||f.frame,stage:S.config&&S.config.stage,sheet:S.config&&S.config.images&&S.config.images.pet&&S.config.images.pet.src.split('/').pop(),imW:Math.round(S.imW||0),art:+(S.artRatio||0).toFixed(2),p:+(G.flow.progress||0).toFixed(2),foam:(S.foam||[]).length,drops:(S.wet||[]).length,w:bb&&Math.round(bb.w),ptr:!!S.pointer};
    h.textContent=`${(t/1000).toFixed(2)}s  ${row.bath}  ${row.frame}  ${Math.round(row.p*100)}%  foam ${row.foam}  drops ${row.drops}`;}
  else{const r=d&&d.getBoundingClientRect(),fs=window.__furnState&&__furnState();
    row={t,expr:d&&d.dataset.expr||'',bub:b&&b.classList.contains('show')?b.textContent:'',feed:(window.__feed||{}).phase||'',toy:d&&d.dataset.playingToy||'',
      nap:!!window.__nap,use:fs&&fs.useId||'',house:fs&&(fs.inHouse||fs.houseGo)||false,peek:fs&&fs.peek||false,box:r&&[r.x,r.y,r.width,r.height].map(Math.round),
      actor:!!(d&&d.querySelector('.lp-feed-actor')),sv:(d&&d.querySelector('.pet-spr')||{style:{}}).style.visibility||'',acts:d?[...d.querySelectorAll('.lp-feed-actor')].map(a=>(a.hidden?'h':'v')+(a.style.opacity||'1')+':'+(a.dataset.frame||'')).join(','):'',rm:d&&d.dataset.roomMotion||'',tp:d&&d.dataset.turnPose||'',clip:!!(d&&d.querySelector('.pet-clip:not([hidden])')),acc:(()=>{const l=d&&d.querySelector('.pa-l');if(!l)return null;const c=getComputedStyle(l);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05?[...l.querySelectorAll('img')].filter(i=>i.offsetWidth&&getComputedStyle(i).visibility!=='hidden').length:0})(),flip:window.__lpTurnFlip||0};
    h.textContent=`${(t/1000).toFixed(2)}s  face:${row.expr||'-'}  ${row.bub?'"'+row.bub+'"':''}  ${row.feed}${row.toy?' toy':''}${row.nap?' nap':''}${row.house?' house':''}${row.peek?' peek':''}`;}
  __LG.push(row);setTimeout(s,50)})();return 1})()"""

async def main():
    prof = tempfile.mkdtemp(prefix='edge-lp-'); port = 9410 + int(RUN) % 50
    proc = subprocess.Popen([EDGE, '--headless=new', f'--remote-debugging-port={port}', f'--user-data-dir={prof}', '--no-first-run', '--mute-audio', 'about:blank'])
    frames = []; log = {}; recording = [False]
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
                        elif d.get('method') == 'Page.screencastFrame':
                            p = d['params']
                            if recording[0]: frames.append((p['metadata']['timestamp'], p['data']))
                            n[0] += 1; await ws.send_json({'id': n[0], 'method': 'Page.screencastFrameAck', 'params': {'sessionId': p['sessionId']}})
                pt = asyncio.create_task(pump())
                async def js(e):
                    r = await send('Runtime.evaluate', expression=e, awaitPromise=True, returnByValue=True); return (r or {}).get('result', {}).get('value')
                async def click(x, y):
                    for typ in ('mousePressed', 'mouseReleased'):
                        await send('Input.dispatchMouseEvent', type=typ, x=x, y=y, button='left', buttons=1 if typ == 'mousePressed' else 0, clickCount=1); await asyncio.sleep(0.06)
                async def tap_furn(rx):
                    r = await js("(()=>{const e=[...document.querySelectorAll('.f-item[data-id]')].find(e=>" + rx + ".test(e.dataset.id));if(!e)return null;const q=e.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height*.35]})()")
                    if r: await click(*r)
                    return r
                await send('Page.enable')
                await send('Emulation.setDeviceMetricsOverride', width=375, height=812, deviceScaleFactor=3, mobile=True)
                await send('Page.navigate', url=BASE + 'version.txt'); await asyncio.sleep(1)
                await js('localStorage.clear();' + ''.join(f'localStorage.setItem({json.dumps(k)},{json.dumps(v)});' for k, v in save.items()) + '1')
                await send('Page.navigate', url=BASE); await asyncio.sleep(6)
                for k in range(14):
                    r = await js(DISMISS) or {}
                    if not r.get('covered') and not r.get('clicked') and k > 3: break
                    await asyncio.sleep(1)
                await js("window.__errs=[];addEventListener('error',e=>__errs.push(String(e.message)));1")
                if SCN == 'room':
                    log['placed'] = await js("JSON.stringify([__furnTry('bed'),__furnTry('house')])"); await asyncio.sleep(2)
                    log['furniture'] = await js("[...document.querySelectorAll('.f-item[data-id]')].map(e=>{const q=e.getBoundingClientRect();return [e.dataset.id,...[q.x,q.y,q.width,q.height].map(Math.round)]})")
                await js(HUD)
                await send('Page.startScreencast', format='jpeg', quality=82, maxWidth=1125, maxHeight=2436, everyNthFrame=1); recording[0] = True
                steps = []
                async def step(name, secs):
                    steps.append([name, await js('performance.now()|0')]); await asyncio.sleep(secs)
                if SCN == 'room':
                    await step('walk_around', 5)
                    log['tap_bed'] = await tap_furn('/bed/'); await step('bed_walk_nap', 8)
                    log['tap_bed_wake'] = await tap_furn('/bed/'); await step('wake_return', 4)
                    log['tap_house'] = await tap_furn('/house/'); await step('house_walk_in_peek', 8)
                    log['tap_house_out'] = await tap_furn('/house/'); await step('house_out', 5)
                elif SCN == 'turn':      # DPR 3 still of every turn pose (pet box, real pixels) while the pet walks
                    seen = 0; last = None; t_end = time.time() + 60; log['turn_shots'] = []; await js("window.__lpSlow="+os.environ.get('LP_SLOW','12')+";__furnTry('bed');__furnTry('house');const T=r=>{const e=[...document.querySelectorAll('.f-item[data-id]')].find(e=>r.test(e.dataset.id));e&&e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))};1")      # feed then water: the pet turns to the bowls; slow the turn 12x so each pose is shot in its own frame
                    nxt = time.time() + 1; k_tap = 0
                    while time.time() < t_end and seen < 15:
                        if time.time() > nxt:
                            await tap_furn('/house/' if k_tap % 2 == 0 else '/bed/'); k_tap += 1; nxt = time.time() + 9
                        r = await js("(()=>{const d=document.querySelector('.rm-dog'),a=d&&d.querySelector('.lp-feed-actor');if(!a||!d.dataset.turnPose)return null;const q=d.getBoundingClientRect(),l=d.querySelector('.pa-l');const ca=getComputedStyle(a),ar=a.getBoundingClientRect();return [ca.backgroundPosition,q.x,q.y,q.width,q.height,l&&l.style.transform,l&&getComputedStyle(l).opacity,ca.backgroundImage.slice(0,60),ca.opacity,ca.visibility,ca.display,Math.round(ar.width),Math.round(ar.height),d.querySelector('.pet-spr').style.visibility,a.children.length,a.className]})()")
                        if r and (r[0], r[5]) != last:
                            await asyncio.sleep(0.12); last = (r[0], r[5]); sh = await send('Page.captureScreenshot', format='png', clip={'x': r[1] - 20, 'y': r[2] - 30, 'width': r[3] + 40, 'height': r[4] + 40, 'scale': 1})
                            fn = f'turn_{seen:02d}.png'; Image.open(io.BytesIO(base64.b64decode(sh['data']))).save(os.path.join(OUT, fn)); log['turn_shots'].append([fn] + r[:1] + r[5:]); seen += 1
                        elif not r: last = None
                        await asyncio.sleep(0.01)
                elif SCN == 'feed':
                    for btn in ('\ubc25 \uc8fc\uae30', '\ubb3c'):
                        await js(f"[...document.querySelectorAll('button')].find(x=>x.offsetParent&&(x.getAttribute('aria-label')==='{btn}'||x.textContent.trim()==='{btn}')).click();1")
                        await step('feed_' + ('food' if btn != '\ubb3c' else 'water'), 1)
                        for _ in range(200):
                            if await js("!window.__feed||window.__feed.phase==='done'"): break
                            r = await js("(()=>{const d=document.querySelector('.rm-dog');if(!d||!d.querySelector('.lp-feed-actor'))return null;const q=d.getBoundingClientRect();return [q.x,q.y,q.width,q.height,window.__feed.phase,window.__feed.frame]})()")
                            if r and len(log.setdefault('feed_shots', [])) < 24:      # DPR 3 stills of the pet while the feeding frames play
                                sh = await send('Page.captureScreenshot', format='png', clip={'x': r[0] - 30, 'y': r[1] - 30, 'width': r[2] + 60, 'height': r[3] + 40, 'scale': 1})
                                fn = f'feed_{len(log["feed_shots"]):02d}.png'; Image.open(io.BytesIO(base64.b64decode(sh['data']))).save(os.path.join(OUT, fn)); log['feed_shots'].append([fn, r[4], r[5]])
                            await asyncio.sleep(0.1)
                        await step('after_' + ('food' if btn != '\ubb3c' else 'water'), 4.5)
                    TOY = "[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.getAttribute('aria-label')==='\uc7a5\ub09c\uac10')"
                    await js(f"window.__B0=new Set([...document.querySelectorAll('button')].filter(x=>x.offsetParent));{TOY}.click();1"); await asyncio.sleep(1.2)
                    await js("window.__TB=()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&!x.disabled&&!__B0.has(x)&&!/\ub2eb\uae30|\ud3ab \uc0f5|Close|Shop/.test(x.getAttribute('aria-label')||x.textContent));1")
                    for ti in range(3):
                        if ti: await js(f"{TOY}.click();1"); await asyncio.sleep(1.2)
                        r = await js(f"(()=>{{const b=__TB()[{ti}];if(!b)return null;const q=b.getBoundingClientRect(),s=document.querySelector('.pr-stage').getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2,s.x+s.width*.62,s.y+s.height*.8,(b.getAttribute('aria-label')||'').split(',')[0]]}})()")
                        if not r: continue
                        for typ, x, y in [('mousePressed', r[0], r[1])] + [('mouseMoved', r[0] + (r[2] - r[0]) * k / 12, r[1] + (r[3] - r[1]) * k / 12) for k in range(1, 13)] + [('mouseReleased', r[2], r[3])]:
                            await send('Input.dispatchMouseEvent', type=typ, x=x, y=y, button='left', buttons=1 if typ != 'mouseReleased' else 0, clickCount=1); await asyncio.sleep(0.03)
                        await step('toy_' + ascii(r[4]), 11)
                elif SCN == 'bath':
                    await js("[...document.querySelectorAll('button')].find(x=>x.offsetParent&&x.getAttribute('aria-label')==='\uc695\uc2e4').click();1"); await asyncio.sleep(4)
                    await js("document.querySelector('.bth-go').click();1"); await step('start', 0.3)
                    await js("""(()=>{let held=false;(function s(){const G=__bath.g;if(!G||!G.flow)return;const ph=G.flow.phase,S=G.scene,b=S.bounds&&S.bounds();
                       if(['soap','rinse','dry'].includes(ph)&&b){const p={x:b.cx+b.w*.3*Math.sin(performance.now()*.006),y:b.cy-(ph==='rinse'?b.h*.25:0)};
                         if(!held||!S.pointer){held=S.down(p)}else S.move(p)}else if(held){S.up();held=false}
                       setTimeout(s,30)})();return 1})()""")
                    t_end = time.time() + 75
                    seenk = set(); log['bath_shots'] = []
                    while time.time() < t_end:
                        r = await js("(()=>{const G=__bath.g,S=G.scene,b=S.bounds&&S.bounds(),v=S.fit(),c=S.canvas.getBoundingClientRect();if(!b)return null;return [G.flow.phase,S.frameShown||'',+(G.flow.progress||0).toFixed(1),c.left+(b.cx-b.w*.75)*v.s+v.ox,c.top+(b.cy-b.h*.8)*v.s+v.oy,b.w*1.5*v.s,b.h*1.5*v.s,+(S.artRatio||0).toFixed(2)]})()")
                        if r and (r[0], r[1], round(r[2] * 5) / 5 if r[0] in ('soap', 'rinse', 'dry') else 0) not in seenk and len(seenk) < 40:
                            seenk.add((r[0], r[1], round(r[2] * 5) / 5 if r[0] in ('soap', 'rinse', 'dry') else 0))
                            sh = await send('Page.captureScreenshot', format='png', clip={'x': r[3], 'y': r[4], 'width': r[5], 'height': r[6], 'scale': 1})
                            fn = f'bath_{len(log["bath_shots"]):02d}_{r[0]}_{r[1].replace("+", "_")}_{r[2]}.png'; Image.open(io.BytesIO(base64.b64decode(sh['data']))).save(os.path.join(OUT, fn)); log['bath_shots'].append([fn] + r[:3] + r[7:])
                        if r and r[0] == 'done' and await js('__bath.g.flow.time>2'): break
                        await asyncio.sleep(0.05)
                    await step('done', 3)
                    await js("(()=>{const L=[...document.querySelectorAll('button')].filter(x=>x.offsetParent);window.__BL=L.map(x=>x.getAttribute('aria-label')||x.textContent.trim().slice(0,12));const b=L.find(x=>/^(\ud648|Home|Back|\ub4a4\ub85c|\ubc29|Room|\ud3ab)$/.test(x.getAttribute('aria-label')||x.textContent.trim()));b&&b.click();return !!b})()"); await step('back_home', 4)
                    log['bath_buttons'] = await js('window.__BL'); log['acc_after_bath'] = await js("(()=>{const l=document.querySelector('.rm-dog .pa-l');return l&&[l.className,getComputedStyle(l).opacity]})()")
                recording[0] = False; await send('Page.stopScreencast')
                log['steps'] = steps; log['log'] = await js('window.__LG'); log['errors'] = await js('window.__errs')
                log['turn_plain_flips'] = await js('window.__lpTurnFlip||0'); log['turn_plain_flip_at'] = await js('window.__lpTurnFlipAt||[]')
                pt.cancel()
    finally:
        proc.terminate(); shutil.rmtree(prof, ignore_errors=True)
    # encode: constant 30 fps, each output frame = the latest screencast frame
    name = f'{SCN}_run{RUN}'
    mp4 = os.path.join(OUT, name + '.mp4')
    if frames:
        t0 = frames[0][0]; dur = frames[-1][0] - t0
        W = 450; im0 = Image.open(io.BytesIO(base64.b64decode(frames[0][1]))); H = int(W * im0.height / im0.width) // 2 * 2
        for crf in ('30', '34', '38'):
            box = av.open(mp4, 'w'); st = box.add_stream('h264', rate=30); st.width, st.height, st.pix_fmt = W, H, 'yuv420p'; st.options = {'crf': crf, 'preset': 'slow'}
            j = 0; cur = None
            for k in range(int(dur * 30) + 1):
                tt = t0 + k / 30
                while j < len(frames) and frames[j][0] <= tt: cur = frames[j][1]; j += 1
                img = Image.open(io.BytesIO(base64.b64decode(cur))).convert('RGB').resize((W, H), Image.LANCZOS)
                for pk in st.encode(av.VideoFrame.from_image(img)): box.mux(pk)
            for pk in st.encode(): box.mux(pk)
            box.close()
            if os.path.getsize(mp4) < 480_000: break
        log['video'] = {'file': name + '.mp4', 'seconds': round(dur, 2), 'source_frames': len(frames), 'bytes': os.path.getsize(mp4), 'crf': crf}
        Image.open(io.BytesIO(base64.b64decode(frames[len(frames) // 2][1]))).save(os.path.join(OUT, name + '_mid_dpr3.png'))
    json.dump(log, open(os.path.join(OUT, name + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(ascii({k: log.get(k) for k in ('video', 'errors', 'turn_plain_flips', 'tap_bed', 'tap_house', 'steps')}))

asyncio.run(main())
