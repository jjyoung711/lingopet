import asyncio, sys, json, os, urllib.request
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
OUT = '/home/claude/hub/packs/farm/test/shots/'; os.makedirs(OUT, exist_ok=True)
URL = 'http://127.0.0.1:8766/index.html'; MOCK = 'http://127.0.0.1:8770'
UID = 'u-test-1'
def mock(path, body=None):
    req = urllib.request.Request(MOCK + path, data=json.dumps(body or {}).encode(), method='POST', headers={'content-type': 'application/json'})
    return json.loads(urllib.request.urlopen(req).read())
def acct(uid=UID): return json.loads(urllib.request.urlopen(MOCK + '/__acct?uid=' + uid).read())
res = []
def check(name, ok, info=''):
    res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + name + (('  ' + str(info)) if info != '' else ''), flush=True)
def summary(): print('RESULT', sum(res), '/', len(res), flush=True)
async def setup(p, W=412, H=892, breed_nth=0, sp='dog', login=True, coins=100, reset=True, pages=1):
    if reset: mock('/__reset')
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
    pg.on('console', lambda m: errs.append('CONSOLE ' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text and 'supabase' not in m.text.lower() else None)
    await pg.goto(URL); await pg.wait_for_timeout(1200); await pg.mouse.click(5, 300)
    await adopt(pg, sp, breed_nth, 'Kong'); await pg.wait_for_timeout(800)
    if login:
        await pg.evaluate("([u, c]) => { window.__cloud.fake({ id: u, email: 't@x.t' }, u); const S = window.__pet.S; S.coins.balance = c; S.tutorialDone = true; }", [UID, coins])
        mock('/__wallet', {'uid': UID, 'balance': coins})
    await pg.wait_for_timeout(500)
    for _ in range(3):
        if await pg.locator('.pc-zoom.on button:has-text("Add to Album")').count():
            await pg.locator('.pc-zoom.on button:has-text("Add to Album")').first.click(); await pg.wait_for_timeout(900)
    return b, ctx, pg, errs
async def to_farm(pg):
    if await pg.locator('.fm-modes').count(): return
    await pg.locator('.pr-farm').click(); await pg.wait_for_timeout(1200)
async def cell_srcs(pg, i):
    return await pg.evaluate("(i) => { const b = document.querySelectorAll('.fm-plot')[i]; return [b.querySelector('.soil').getAttribute('src').split('/').pop(), b.querySelector('.crop').hidden ? '' : b.querySelector('.crop').getAttribute('src').split('/').pop()]; }", i)
async def pick_mode(pg, m): await pg.locator(f'.fm-mode[data-m="{m}"]').click(); await pg.wait_for_timeout(150)
async def tap_cell(pg, i, wait=150): await pg.locator('.fm-plot').nth(i).click(); await pg.wait_for_timeout(wait)

async def open_shop(pg):
    # 오른쪽 위 둥근 샵 단추(.fm-shop) 또는, 다 쓴(0) 도구를 누르면 Farm 상점으로 들어감
    if await pg.locator('.fm-goods').count(): return
    if await pg.locator('.fm-shop').count():
        await pg.locator('.fm-shop').click(); await pg.wait_for_timeout(900); return
    m = await pg.evaluate("() => { const b = [...document.querySelectorAll('.fm-mode')].find(e => e.dataset.m !== 'potato' && e.querySelector('.n').textContent === '0'); return b ? b.dataset.m : null; }")
    if m:
        await pg.locator(f'.fm-mode[data-m="{m}"]').click(); await pg.wait_for_timeout(900); return
    # 도구가 남아 있으면: 방으로 나가 하단 Shop → Farm 탭
    await pg.click('#btnBack'); await pg.wait_for_timeout(900)
    await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(700)
    await pg.click('.sh-tabs button[data-k="farm"]'); await pg.wait_for_timeout(700)
