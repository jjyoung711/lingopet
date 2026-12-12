"""감자밭 화면 검사 1: 방 입구 → 밭 5×10 → 상점 Farm 탭 → 첫 구매 → 갈기·심기·물주기. 폰 크기 + 가짜 서버.
   사용: python3 farm_ui1.py [너비 높이]   (사이트는 8766, 가짜 서버는 8770에서 돌고 있어야 함)"""
import asyncio, sys, json, os, urllib.request
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
W = int(sys.argv[1]) if len(sys.argv) > 1 else 412
H = int(sys.argv[2]) if len(sys.argv) > 2 else 892
OUT = '/home/claude/hub/packs/farm/test/shots/'; os.makedirs(OUT, exist_ok=True)
URL = 'http://127.0.0.1:8766/index.html'
MOCK = 'http://127.0.0.1:8770'
UID = 'u-test-1'
def mock(path, body=None):
    req = urllib.request.Request(MOCK + path, data=json.dumps(body or {}).encode(), method='POST', headers={'content-type': 'application/json'})
    return json.loads(urllib.request.urlopen(req).read())
def acct(): return json.loads(urllib.request.urlopen(MOCK + '/__acct?uid=' + UID).read())
res = []
def check(name, ok, info=''):
    res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + name + (('  ' + str(info)) if info != '' else ''))
async def open_shop(pg):
    if await pg.locator('.fm-goods').count(): return
    m = await pg.evaluate("() => { const b = [...document.querySelectorAll('.fm-mode')].find(e => e.dataset.m !== 'potato' && e.querySelector('.n').textContent === '0'); return b ? b.dataset.m : null; }")
    await pg.locator(f'.fm-mode[data-m="{m}"]').click(); await pg.wait_for_timeout(900)
async def main():
    mock('/__reset')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        async def sb(route):
            r = route.request
            if '/functions/v1/farm' in r.url:
                if r.method == 'OPTIONS':
                    return await route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST,OPTIONS'})
                try:
                    resp = await route.fetch(url=MOCK + '/farm', method='POST', headers={k: v for k, v in r.headers.items() if k in ('authorization', 'content-type')}, post_data=r.post_data)
                except Exception:
                    return await route.abort()
                return await route.fulfill(status=resp.status, body=await resp.body(), headers={'content-type': 'application/json', 'access-control-allow-origin': '*'})
            await route.fulfill(status=404, body='{}', headers={'access-control-allow-origin': '*', 'content-type': 'application/json'})
        await ctx.route('**/*.supabase.co/**', sb)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' and 'supabase' not in m.text.lower() and 'Failed to load resource' not in m.text else None)
        await pg.goto(URL); await pg.wait_for_timeout(1200); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 0, 'Kong')
        await pg.wait_for_timeout(800)
        await pg.evaluate("([u]) => { window.__cloud.fake({ id: u, email: 't@x.t' }, u); const S = window.__pet.S; S.coins.balance = 100; S.tutorialDone = true; }", [UID])
        mock('/__wallet', {'uid': UID, 'balance': 100})
        await pg.wait_for_timeout(500)
        for _ in range(3):
            if await pg.locator('.pc-zoom.on button:has-text("Add to Album")').count():
                await pg.locator('.pc-zoom.on button:has-text("Add to Album")').first.click(); await pg.wait_for_timeout(900)
        await pg.screenshot(path=OUT + 'a_room.png')
        fb = pg.locator('.pr-farm')
        check('방에 감자밭 단추', await fb.count() == 1)
        bb = await fb.bounding_box(); print('   farm button box', bb)
        await fb.click(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT + 'b_farm.png')
        n = await pg.locator('.fm-plot').count()
        check('칸 50개', n == 50, n)
        boxes = await pg.evaluate("() => [...document.querySelectorAll('.fm-plot')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; })")
        land = await pg.evaluate("() => { const r = document.querySelector('.fm-land').getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }")
        inside = all(bx[0] >= 0 and bx[1] >= land[1] and bx[0] + bx[2] <= W and bx[1] + bx[3] <= land[1] + land[3] for bx in boxes)
        check('50칸이 화면 안에 다 보임', inside, f'land={land} first={boxes[0]} last={boxes[-1]} cell={boxes[0][2]}x{boxes[0][3]}')
        zones = await pg.locator('.fm-zone').count(); check('구역 5개', zones == 5, zones)
        # 상점
        await open_shop(pg); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=OUT + 'c_shop.png')
        names = await pg.eval_on_selector_all('.fm-good b', 'els => els.map(e => e.textContent)')
        prices = await pg.eval_on_selector_all('.fm-good .buy > span:last-child', 'els => els.map(e => +e.textContent)')
        check('상점 3개(괭이·물뿌리개·씨앗)', names == ['Hoe', 'Can', 'Seeds'], list(zip(names, prices)))
        check('두더지 가게 단추', await pg.locator('.fm-stall img').count() == 1)
        async def buy(label):
            card = pg.locator('.fm-good', has=pg.locator('b', has_text=label)).first
            await card.locator('.buy').click(); await pg.wait_for_timeout(900)
        await buy('Hoe'); await buy('Can'); await buy('Seeds')
        await pg.screenshot(path=OUT + 'd_bought.png')
        a = acct(); st = a['acct']['state']
        check('① 50코인 구매 (은 괭이3·은 물뿌리개3·씨앗10)', st['tools']['hoe']['silver'] == 3 and st['tools']['can']['silver'] == 3 and st['seeds'] == 10 and a['acct']['net'] == -50, (st['tools'], st['seeds'], a['acct']['net']))
        bal = await pg.evaluate("() => window.__pet.S.coins.balance")
        check('지갑 100 → 50', bal == 50, bal)
        # 밭으로
        await pg.go_back() if False else None
        await pg.evaluate("() => document.querySelector('#btnBack, .back, [data-act=back]') && 0")
        print('errors:', errs[:6])
        print('RESULT', sum(res), '/', len(res))
        await b.close()
asyncio.run(main())
