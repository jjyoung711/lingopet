"""The coin bubble a pet holds up at the visit hours (the first 30 minutes of 0, 9, 12, 18 and 21 o'clock) stays up and can be tapped:
the pet's own speech (greeting, tips, being petted) does not take its place.  One tap gives the coins once and the pet talks again.
Outside those hours there is no coin bubble and the pet talks as before.   usage: visit_gift.py PORT [--shots DIR]"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a[a.index('--shots') + 1] if '--shots' in a else None; K = 'korean-study-guest-v1'
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
CLOCK = "(()=>{const R=Date,d=new R();d.setHours(%d,%d,0,0);const off=d.getTime()-R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}};window.Date=D})();"
STATE = """()=>{const t=document.querySelector('.tg-bub'),b=document.querySelector('.rm-dog .bubble');if(!t||!b)return null;const cs=getComputedStyle(t),r=t.getBoundingClientRect();
  return {open:!!window.__pet.visitOpen(),hidden:t.hidden,seen:!t.hidden&&+cs.opacity>.9&&cs.pointerEvents!=='none',talk:b.classList.contains('show'),text:b.textContent,xy:[r.left+r.width/2,r.top+r.height/2],coins:window.__pet.S.coins.balance}}"""
PETXY = "()=>{const r=document.querySelector('.rm-dog .pet-body').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height*.6]}"
QUIET = "()=>{document.querySelectorAll('.al-ask button,.pm .pm-x').forEach(b=>b.click());window.__petNap&&window.__petNap(false)}"
async def watch(pg, secs, pet_every=0):      # look every 150 ms; pet the animal now and then so that it talks
    rows = []
    for k in range(int(secs / .15)):
        if pet_every and k and k % pet_every == 0: x, y = await pg.evaluate(PETXY); await pg.touchscreen.tap(x, y)
        await pg.wait_for_timeout(150); s = await pg.evaluate(STATE)
        if s: rows.append(s)
    return rows
async def main():
    bad = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for tab, nth in [('dog', 1), ('hamster', 0), ('cat', 0)]:
            for hh, mm in [(9, 5), (15, 5)]:
                tag = f'{tab} {hh}:{mm:02d}'
                c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(CLOCK % (hh, mm) + mx.INIT)
                await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
                pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
                await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
                if await pg.locator('.hub-shop,.hub-pet').count(): await pg.locator('.hub-shop,.hub-pet').first.click()
                await pg.wait_for_timeout(1000); await pg.click('.j-next', timeout=10000)
                await pg.fill('.j-field input', 'Tester'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(500)
                await pg.click(f'.j-sp[data-sp="{tab}"]'); await pg.wait_for_timeout(200); await pg.locator('.j-breed').nth(nth).click(); await pg.click('.j-next'); await pg.wait_for_timeout(300)
                await pg.fill('.j-field input', 'Coin'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(500); await pg.click('.j-next'); await pg.wait_for_timeout(1500)
                await mx.enter(pg); await pg.evaluate(QUIET)
                rows = await watch(pg, 12, pet_every=14)      # greeting · tip · petting every 2 s
                talk = sum(1 for s in rows if s['talk']); lines = sorted({s['text'] for s in rows if s['talk']})
                if hh == 15:      # an ordinary hour: no coin bubble, and the pet does talk (so the test above means something)
                    if any(s['open'] or not s['hidden'] for s in rows): bad.append(f'{tag}: a coin bubble outside the visit hours')
                    if not talk: bad.append(f'{tag}: the pet never talked in 12 s (greeting, tip, petting)')
                    print(tag, 'no coin bubble · talked in', talk, 'of', len(rows), 'looks', lines[:3], flush=True)
                else:
                    up = [s for s in rows if s['open'] and not s['hidden']]; lost = [s for s in up if not s['seen']]
                    if len(up) < len(rows) * .8: bad.append(f'{tag}: the coin bubble was up in only {len(up)} of {len(rows)} looks')
                    if lost: bad.append(f'{tag}: the coin bubble gave way to the speech bubble in {len(lost)} of {len(up)} looks ({sorted({s["text"] for s in lost})[:3]})')
                    if SHOTS: await pg.screenshot(path=f'{SHOTS}/{tab}-coin-bubble.png')
                    s0 = await pg.evaluate(STATE)
                    if s0 and not s0['hidden']:
                        await pg.touchscreen.tap(*s0['xy']); await pg.wait_for_timeout(400); s1 = await pg.evaluate(STATE)
                        got = json.loads(await pg.evaluate("k=>localStorage.getItem(k)", K)).get('visit', {}).get('got', [])
                        if s1['coins'] - s0['coins'] != 30 or not s1['hidden'] or s1['open']: bad.append(f'{tag}: one tap on the coin bubble gave {s1["coins"] - s0["coins"]} coins, still open {s1["open"]}')
                        after = await watch(pg, 5, pet_every=10)
                        if not any(s['talk'] for s in after): bad.append(f'{tag}: the pet did not talk again after the coins were taken')
                        if any(not s['hidden'] for s in after) or after[-1]['coins'] != s1['coins']: bad.append(f'{tag}: the coin bubble came back or paid twice')
                        print(tag, 'coin bubble up', len(up), 'of', len(rows), '· lost to speech', len(lost), '· tap +', s1['coins'] - s0['coins'], '· saved', got[:1], '· then said', sorted({s['text'] for s in after if s['talk']})[:2], flush=True)
                    else: bad.append(f'{tag}: no coin bubble to tap'); print(tag, 'coin bubble up', len(up), 'of', len(rows), 'lost', len(lost), flush=True)
                if errs: bad.append(f'{tag}: page error {errs[0]}')
                await c.close()
        await b.close()
    print('FAILED %d' % len(bad) if bad else 'ok 0'); [print('  ', x) for x in bad]
asyncio.run(main())
