"""Graduate window, next-pet picker and room header, in the real app (English and Korean):
  · Graduate window: no jacket caption or colour name, no bottom buttons; Later and the 200-coin buy button sit under the ticket, Later on the left
  · after the flight: Next pet → tap a pet → the Choose button shows in the middle of the screen (not below the list) → name → room
  · room: a long pet name is shown whole next to the Korea / map / streak buttons; the vacuum button has no number
  · the new pet starts in an empty room and an empty picnic place: what was placed goes to storage (still owned); another animal's room is left alone
usage: grad_pick.py PORT [--shots DIR] [WIDTH ...]"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a.pop(a.index('--shots') + 1) if '--shots' in a else None
if SHOTS: a.remove('--shots'); os.makedirs(SHOTS, exist_ok=True)
WIDTHS = [int(x) for x in a] or [390, 360]; K = 'korean-study-guest-v1'; NAME = '링고링고링고링'
GRAD = """k=>{const S=JSON.parse(localStorage.getItem(k)),now=Date.now(),DAY=864e5,D=S.dog;D.born=now-14*DAY-36e5;D.xp={v:70,seg:D.born,nx:D.born+8*DAY,at:now,src:'born',told:1};D.at=now;S.coins.balance=3659;S.rev=(S.rev||0)+5;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}"""
FURNISH = """()=>{const P=window.__pet,S=P.S;S.coins.balance+=5000;const rows=window.__shopDump().furn,out={};      // furnish the dog room (the next pet, a giraffe, uses it) and the hamster's own room, and put two things in the yard
  for(const sp of ['dog','hamster'])for(const line of ['house','bed','lamp','rug','toybox']){const r=rows.find(x=>x[1]===sp&&x[2]===line);if(!r)continue;const b=P.buyFurn(r[0],'t:'+r[0]);if(!b||b.ok===false)continue;const f=S.home[sp].items[r[0]];if(f&&!f.slot){for(const sl of ['back','back2','back3','floorL','floorR','floorL2','floorR2','midA','midB','midC','midD','rug'])if(P.placeFurn(r[0],sl).ok)break}}
  const pk=S.picnic||(S.picnic={v:1,own:{},scene:{},visit:null,log:[]});pk.own['yard.baroque.pool']=Date.now();pk.own['yard.baroque.slide']=Date.now();pk.scene.yard={items:{'yard.baroque.pool':{x:.3,y:.7},'yard.baroque.slide':{x:.7,y:.7}},init:1};P.save('test');
  for(const sp of ['dog','hamster'])out[sp]=Object.keys(S.home[sp].items).filter(i=>S.home[sp].items[i].slot);return out}"""
TICKET = """()=>{const c=document.querySelector('.gt-card');if(!c)return null;const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
  const tk=c.querySelector('.gt-tk'),ic=tk.querySelector('.gd-ic,svg,img'),later=c.querySelector('.gt-later'),buy=c.querySelector('.gt-buy');
  return {card:r(c),ticket:r(ic),later:later&&r(later),buy:buy&&r(buy),buyIn:!!(buy&&tk.contains(buy)),laterIn:!!(later&&tk.contains(later)),buyText:buy&&buy.innerText.trim(),laterText:later&&later.innerText.trim(),
    old:['.gt-btns','.gt-cn','.gt-price','.gt-jk>b'].filter(s=>c.querySelector(s)),text:c.innerText.replace(/\\s+/g,' ').trim(),scroll:c.scrollHeight>c.clientHeight+1}}"""
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for lang in ('en', 'ko'):
            for vw in WIDTHS:
                tag = f'{lang} {vw}'; vh = 844 if vw > 360 else 740
                c = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
                await c.add_init_script(mx.INIT + "try{localStorage.setItem('lp-lang','%s')}catch(e){}" % lang)
                await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
                pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
                shot = (lambda n: pg.screenshot(path=f'{SHOTS}/{lang}-{vw}-{n}.png')) if SHOTS else (lambda n: asyncio.sleep(0))
                await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg)
                await pg.evaluate(mx.SETUP, [K, 'hamster', 'hamster', 'young', 'water', 'baseline']); await pg.evaluate(GRAD, K); await mx.enter(pg); await pg.wait_for_timeout(600)
                await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(400)
                before = await pg.evaluate(FURNISH); await pg.wait_for_timeout(300)
                if len(before['dog']) < 4 or len(before['hamster']) < 4: bad.append(f'{tag}: could not furnish the rooms for the test {before}')
                # ── Graduate window
                await pg.evaluate("()=>document.querySelector('.grad-cta').click()"); await pg.wait_for_timeout(900); t = await pg.evaluate(TICKET)
                if not t: bad.append(f'{tag}: the Graduate window did not open'); await c.close(); continue
                await shot('1-graduate')
                if t['old']: bad.append(f'{tag}: old parts still there {t["old"]}')
                for w in ('Class jacket', 'free', 'Navy', 'Buy ticket', '학급 점퍼', '무료', '네이비'):
                    if w in t['text']: bad.append(f'{tag}: the window still says "{w}": {t["text"][:80]}')
                if not (t['buyIn'] and t['laterIn']): bad.append(f'{tag}: Later / buy are not under the ticket')
                else:
                    if not (t['later'][2] <= t['buy'][0] and abs(t['later'][1] - t['buy'][1]) <= 3): bad.append(f'{tag}: Later {t["later"]} is not on the left of the buy button {t["buy"]}')
                    if t['buy'][1] < t['ticket'][3] - 2: bad.append(f'{tag}: the buy button {t["buy"]} is not below the ticket {t["ticket"]}')
                    for k in ('later', 'buy'):
                        if t[k][0] < t['card'][0] + 4 or t[k][2] > t['card'][2] - 4: bad.append(f'{tag}: {k} {t[k]} sticks out of the window {t["card"]}')
                        if t[k][3] - t[k][1] < 38: bad.append(f'{tag}: {k} is only {t[k][3] - t[k][1]}px tall')
                    if t['buyText'] != '200': bad.append(f'{tag}: the buy button says "{t["buyText"]}"')
                if t['scroll']: bad.append(f'{tag}: the Graduate window scrolls')
                await pg.click('.gt-sw button[data-c="pink"]'); await pg.wait_for_timeout(200); await pg.click('.gt-later'); await pg.wait_for_timeout(500)
                if await pg.locator('.gt-card').count(): bad.append(f'{tag}: Later did not close the window')
                s0 = json.loads(await pg.evaluate("k=>localStorage.getItem(k)", K))['coins']['balance']
                await pg.evaluate("()=>document.querySelector('.grad-cta').click()"); await pg.wait_for_timeout(800); await pg.click('.gt-buy'); await pg.wait_for_timeout(1200)
                s = json.loads(await pg.evaluate("k=>localStorage.getItem(k)", K))
                if s['coins']['balance'] != s0 - 200 or len(s.get('grad', {}).get('list', [])) != 1: bad.append(f'{tag}: after buying: coins {s["coins"]["balance"]}, tickets {len(s.get("grad", {}).get("list", []))}')
                for k in range(60):      # the flight
                    await pg.wait_for_timeout(500)
                    if not await pg.locator('.gf').count() and await pg.locator('.gd-new').count(): break
                await pg.wait_for_timeout(800)
                # ── next pet: tap a pet → the Choose button is in the middle of the screen
                await pg.evaluate("()=>document.querySelector('.gd-new').click()"); await pg.wait_for_timeout(1200)
                for k in range(8):      # the graduation photo card opens over the picker: close it
                    if not await pg.locator('.pc-zoom.on').count(): break
                    await pg.mouse.click(12, 12); await pg.wait_for_timeout(700)
                await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(500)
                await pg.click('.j-sp[data-sp="other"]'); await pg.wait_for_timeout(400); await shot('2-pick-before')
                await pg.locator('.j-breed').nth(0).click(); await pg.wait_for_timeout(700)
                j = await pg.evaluate("()=>{const b=document.querySelector('.j-next'),r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return {rect:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)],hit:!!(e&&(e===b||b.contains(e))),text:b.innerText.trim(),vw:innerWidth,vh:innerHeight}}")
                await shot('3-pick-chosen'); cy = (j['rect'][1] + j['rect'][3]) / 2; cx = (j['rect'][0] + j['rect'][2]) / 2
                if not j['hit']: bad.append(f'{tag}: the Choose button {j["rect"]} is not on the screen')
                elif abs(cy - j['vh'] / 2) > j['vh'] * .12 or abs(cx - j['vw'] / 2) > 3: bad.append(f'{tag}: the Choose button {j["rect"]} is not in the middle of the screen {j["vw"]}x{j["vh"]}')
                await pg.locator('.j-breed').nth(3).click(); await pg.wait_for_timeout(500)      # another pet: the button stays in the middle
                j2 = await pg.evaluate("()=>{const r=document.querySelector('.j-next').getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]}")
                if j2 != j['rect']: bad.append(f'{tag}: the Choose button moved {j["rect"]} -> {j2} after tapping another pet')
                await pg.locator('.j-breed').nth(0).click(); await pg.wait_for_timeout(300); await pg.click('.j-next'); await pg.wait_for_timeout(500)
                await pg.fill('.j-field input', NAME); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(900); await pg.click('.j-next'); await pg.wait_for_timeout(2600)
                await pg.evaluate("()=>document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click())"); await pg.wait_for_timeout(600)
                # ── room: whole name next to the Korea button, no number on the vacuum
                r = await pg.evaluate("""()=>{const t=document.getElementById('titleText'),lg=t.closest('.logo').getBoundingClientRect(),kr=document.querySelector('.pr-hud > .korea-cta');const n=k=>{const e=document.querySelector('.pr-bar [data-k="'+k+'"] .n');return e?[e.textContent,getComputedStyle(e).display]:null};
                  return {name:t.textContent,cut:t.scrollWidth>t.clientWidth+1||t.scrollHeight>t.clientHeight+1,chip:[Math.round(lg.left),Math.round(lg.right)],korea:kr&&!kr.hidden?Math.round(kr.getBoundingClientRect().left):null,clean:n('clean'),food:n('food'),dust:document.querySelectorAll('.pr-dustl > *, .pr-messl > *').length}}""")
                await shot('4-room'); s = json.loads(await pg.evaluate("k=>localStorage.getItem(k)", K))
                if r['name'] != NAME or r['cut']: bad.append(f'{tag}: the name shows as "{r["name"]}" cut={r["cut"]}')
                if r['korea'] is None: bad.append(f'{tag}: no Korea button in the room')
                elif r['chip'][1] > r['korea']: bad.append(f'{tag}: the name {r["chip"]} runs under the Korea button at {r["korea"]}')
                if not r['clean'] or r['clean'][0] != '' or r['clean'][1] != 'none': bad.append(f'{tag}: the vacuum button shows {r["clean"]}')
                if not r['food'] or not r['food'][0]: bad.append(f'{tag}: the food button lost its number {r["food"]}')
                # ── the new pet's room and picnic place are empty; everything is still owned; the hamster's room is untouched
                hd = s['home']['dog']['items']; hh = s['home']['hamster']['items']; placed = lambda h: sorted(i for i in h if h[i].get('slot'))
                shown = await pg.evaluate("()=>[...document.querySelectorAll('.pr-stage .f-item[data-id]')].map(e=>e.dataset.id)")
                if [i for i in placed(hd) if 'jewelbox.basic' not in i]: bad.append(f'{tag}: the new pet\'s room still has {placed(hd)}')
                if [i for i in shown if 'jewelbox.basic' not in i]: bad.append(f'{tag}: the room shows {shown}')
                if [i for i in before['dog'] if i not in hd]: bad.append(f'{tag}: furniture was lost, not stored: {[i for i in before["dog"] if i not in hd]}')
                if placed(hh) != sorted(before['hamster']): bad.append(f'{tag}: the hamster room changed: {placed(hh)} was {sorted(before["hamster"])}')
                pk = s.get('picnic') or {}; left = [i for d in (pk.get('scene') or {}).values() for i in (d.get('items') or {}) if i.startswith('yard.baroque')]
                if left or 'yard.baroque.pool' not in (pk.get('own') or {}): bad.append(f'{tag}: picnic place: still placed {left}, owned {list((pk.get("own") or {}))}')
                if errs: bad.append(f'{tag}: page error {errs[0]}')
                print(tag, 'graduate', {k: t[k] for k in ('later', 'buy', 'buyText', 'laterText')}, '| choose', j['rect'], j['text'], '| room', r['name'], 'chip', r['chip'], 'korea', r['korea'], 'vacuum', r['clean'], 'dust', r['dust'], '| dog room placed', placed(hd), 'stored', len(hd) - len(placed(hd)), '| hamster room placed', len(placed(hh)), '| yard', left, flush=True)
                await c.close()
        await b.close()
    print('FAILED %d' % len(bad) if bad else 'ok 0'); [print('  ', x) for x in bad]
asyncio.run(main())
