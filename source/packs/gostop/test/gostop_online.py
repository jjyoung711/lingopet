"""고스톱 친구 대전 대기실 — 브라우저 두 개(계정 a·b)로 앱 전체를 돌리는 시험 (윷놀이와 같은 대기실 · 수락 → 방장 ▶ → 시작).
서버 = packs/gostop/test/mock_gostop.mjs (진짜 서버 코드 + 가짜 Postgres) 를 8773에, 사이트는 8766에 띄워 둘 것."""
import asyncio, sys, json, os, urllib.request, urllib.parse, time
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT

SITE = 'http://127.0.0.1:8766/index.html'; MOCK = 'http://127.0.0.1:8773'
SHOTS = '/home/claude/hub/packs/gostop/test/shots/'; os.makedirs(SHOTS, exist_ok=True)
ID = {'a': 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'b': 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'}
res = []
def check(name, ok, info=''):
    res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + name + (('  ' + str(info)) if info != '' else ''), flush=True)
def mock(path):
    return json.loads(urllib.request.urlopen(MOCK + path).read())
def session(k):
    return json.dumps({'access_token': 'tok-' + k, 'refresh_token': 'r', 'expires_in': 3600, 'expires_at': 4102444800, 'token_type': 'bearer', 'user': {'id': ID[k], 'aud': 'authenticated', 'email': k + '@x.t'}})

class User:
    def __init__(self, k): self.k = k; self.errs = []
    async def start(self, b, nth, name):
        k = self.k
        self.ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await self.ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        await self.ctx.add_init_script("try { localStorage.setItem('lp-auth', %s); } catch (e) {}" % json.dumps(session(k)))
        async def sb(route):
            r = route.request
            if r.method == 'OPTIONS':
                return await route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST,OPTIONS'})
            if '/functions/v1/gostop' in r.url or '/rest/v1/rpc/gostop_state' in r.url:
                path = '/functions/v1/gostop' if '/functions/v1/gostop' in r.url else '/rest/v1/rpc/gostop_state'
                try:
                    resp = await route.fetch(url=MOCK + path, method='POST', headers={h: v for h, v in r.headers.items() if h in ('authorization', 'content-type')}, post_data=r.post_data)
                except Exception:
                    return await route.abort()
                return await route.fulfill(status=resp.status, body=await resp.body(), headers={'content-type': 'application/json', 'access-control-allow-origin': '*'})
            await route.fulfill(status=404, body='{}', headers={'access-control-allow-origin': '*', 'content-type': 'application/json'})
        await self.ctx.route('**/*.supabase.co/**', sb)
        self.pg = await self.ctx.new_page()
        self.pg.on('pageerror', lambda e: self.errs.append('PAGEERR ' + str(e)[:200]))
        self.pg.on('console', lambda m: self.errs.append(m.text[:200]) if m.type == 'error' and 'Failed to load resource' not in m.text and 'supabase' not in m.text.lower() else None)
        await self.pg.goto(SITE); await self.pg.wait_for_timeout(1500); await self.pg.mouse.click(5, 300)
        try: await adopt(self.pg, 'dog', nth, name)
        except Exception as e: print('adopt note', str(e)[:80])
        await self.login()
        self.pet = await self.pg.evaluate("() => window.__pet.S.dog && (window.__pet.S.dog.breed || window.__pet.S.dog.id)")
        self.name = {'a': '아라', 'b': '바다'}[k]      # 두 계정 이름을 다르게 (화면에서 구별되게) — 서버 보드 닉네임과 앱 프로필을 같이 맞춤
        urllib.request.urlopen(MOCK + '/__nick?u=%s&n=%s&pet=%s' % (k, urllib.parse.quote(self.name), self.pet)).read()
        await self.patch_name()
    async def patch_name(self):      # 두 계정 이름이 같으면 구별이 안 되므로 시험에서만 프로필 이름을 바꿔 둠 (새로고침하면 다시 적용)
        await self.pg.evaluate("([n]) => { const g = window.LingoPetGoStop.getProfile; window.LingoPetGoStop.getProfile = () => Object.assign(g(), { name: n }); }", [self.name])
    async def login(self):
        await self.pg.evaluate("([u, t]) => { window.__cloud.fake({ id: u, email: 'x@x.t' }, t); window.__pet.S.tutorialDone = true; }", [ID[self.k], 'tok-' + self.k])
        await self.pg.wait_for_timeout(600)
        for _ in range(4):
            if await self.pg.locator('.tour-skip').count(): await self.pg.click('.tour-skip', force=True); await self.pg.wait_for_timeout(400)
            if await self.pg.locator('.pz-ok').count(): await self.pg.click('.pz-ok', force=True); await self.pg.wait_for_timeout(600)
    async def to_games(self):
        await self.pg.click('.study-main'); await self.pg.wait_for_timeout(800)
        await self.pg.click('.ja-lc.ko'); await self.pg.wait_for_timeout(700); await self.pg.click('.yut-menu'); await self.pg.wait_for_timeout(800)
    async def open_omok(self):
        await self.pg.click('.gostop-card'); await self.pg.wait_for_timeout(1800)
    def fr(self): return [f for f in self.pg.frames if 'gostop/game' in f.url][0]

async def until(fn, ok=lambda v: v, timeout=8000, step=150):
    t0 = time.time(); v = None
    while (time.time() - t0) * 1000 < timeout:
        try: v = await fn()
        except Exception: v = None      # 창이 바뀌는 사이(iframe 교체)
        if ok(v): return v
        await asyncio.sleep(step / 1000)
    return v

def room():
    rs = mock('/__room'); return rs[0] if rs else None

LOBBY = "() => { const d = document.querySelector('.lobby-sheet'); return d ? { pics: d.querySelectorAll('.lb-pick').length, crown: d.querySelectorAll('.lb-host').length, rows: [...d.querySelectorAll('.lb-fr')].map(x => ({n: x.innerText.trim(), on: !!x.querySelector('i.on'), dis: x.querySelector('button').disabled, ok: x.querySelector('button svg path').getAttribute('d').startsWith('M5 12.5')})), go: d.querySelector('[data-a=start]') ? d.querySelector('[data-a=start]').disabled : null, back: !!d.querySelector('[data-a=back]') } : null; }"
INGAME = "() => !!(window.__gs && window.__gs.S && window.__gs.S.hands) && !document.querySelector('.lobby-sheet')"

async def main():
    mock('/__reset')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        A, B = User('a'), User('b')
        await A.start(b, 0, 'Aa'); await B.start(b, 3, 'Bo')
        check('두 계정 로그인·펫 확인', A.pet and B.pet and A.pet != B.pet, (A.pet, B.pet))
        await A.to_games(); await B.to_games()

        # ── 1. 시작 화면(친구·AI) → 친구 단추 → 윷놀이와 같은 대기실
        await A.open_omok()
        await A.fr().locator('#ask-friend').wait_for(timeout=8000)
        check('시작 화면: 친구·AI 단추', await A.fr().locator('#ask-ai').count() == 1)
        await A.fr().locator('#ask-friend').click()
        await until(lambda: asyncio.sleep(0, result=[f.url for f in A.pg.frames if 'gostop/game' in f.url]), lambda u: u and 'online=1' in u[0], 6000)
        lb = await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['rows'], 8000)
        check('A: 윷놀이와 같은 대기실 (내 동그라미 1 · 친구 줄 · 나가기, 방이 없어 ▶ 없음)', lb and lb['pics'] == 1 and lb['back'] and lb['go'] is None and len(lb['rows']) >= 1, lb)
        check('A: B(접속 중) 줄의 초대 + 단추가 켜짐', lb and any(not r['dis'] and not r['ok'] for r in lb['rows']), lb and lb['rows'])
        await A.pg.screenshot(path=SHOTS + 'gs_lobby_empty.png')

        # ── 2. 초대 → B 위쪽 초대 카드 → 거절 → A의 줄이 다시 +
        await A.fr().locator('.lb-inv:not([disabled])').first.click()
        lb = await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['go'] is True, 5000)
        check('A: 초대하면 그 줄이 ✓ · 방장 왕관 · ▶는 있지만 꺼짐', lb and lb['crown'] == 1 and lb['go'] is True and any(r['ok'] for r in lb['rows']), lb)
        await A.pg.screenshot(path=SHOTS + 'gs_lobby_invited.png')
        card = B.pg.locator('.yut-host-invite:not(.omok-invite)'); await card.wait_for(timeout=16000)
        check('B: 고스톱 밖에서도 위쪽 초대 카드', A.name in await card.inner_text(), await card.inner_text())
        await card.locator('button:has-text("거절")').click(); await B.pg.wait_for_timeout(400)
        lb = await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and not any(r['ok'] for r in v['rows']), 8000)
        check('거절 → A의 줄이 다시 + (✓ 사라짐), 대기실은 그대로', lb and not any(r['ok'] for r in lb['rows']) and any(not r['dis'] for r in lb['rows']), lb)
        check('거절 뒤 서버: 판은 시작되지 않음', not (room() or {}).get('state'), room())

        # ── 3. 초대 → A 나가기(←) → B 카드 사라짐 · 서버 방 삭제 · A는 시작 화면(친구·AI)으로
        await A.fr().locator('.lb-inv:not([disabled])').first.click()
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and any(r['ok'] for r in v['rows']), 5000)
        await B.pg.locator('.yut-host-invite:not(.omok-invite)').wait_for(timeout=16000)
        await A.fr().locator('[data-a=back]').click()
        await B.pg.locator('.yut-host-invite:not(.omok-invite)').wait_for(state='detached', timeout=16000)
        check('나가기 → B 초대 카드가 사라짐, 서버 방도 지워짐', not room(), room())
        await A.fr().locator('#ask-friend').wait_for(timeout=8000)
        check('나가기 → A는 시작 화면(친구·AI)으로 돌아옴', await A.fr().locator('#ask-ai').count() == 1 and 'online=1' not in A.fr().url, A.fr().url)

        # ── 4. 다시 초대 → B 수락 → 대기실에 둘 → 방장 ▶ → 같은 판
        await A.fr().locator('#ask-friend').click()
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['rows'], 8000)
        await A.fr().locator('.lb-inv:not([disabled])').first.click()
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and any(r['ok'] for r in v['rows']), 5000)
        await B.pg.locator('.yut-host-invite:not(.omok-invite)').wait_for(timeout=16000)
        await B.pg.locator('.yut-host-invite:not(.omok-invite) button:has-text("수락")').click()
        await until(lambda: asyncio.sleep(0, result=len([f for f in B.pg.frames if 'gostop/game' in f.url])), lambda n: n > 0, 5000)
        check('B: 수락하면 고스톱 창이 대기실로 열림 (online=1)', 'online=1' in B.fr().url, B.fr().url)
        lbA = await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['pics'] == 2 and v['go'] is False, 8000)
        lbB = await until(lambda: B.fr().evaluate(LOBBY), lambda v: v and v['pics'] == 2, 8000)
        check('A(방장): 동그라미 2 · ▶ 켜짐 / B(손님): 동그라미 2 · 나가기만, ▶ 없음', lbA and lbB and lbA['go'] is False and lbB['go'] is None and lbB['back'] and not any(not r['dis'] for r in lbB['rows']), (lbA, lbB))
        await B.pg.wait_for_timeout(1500)
        check('수락만으로는 판이 시작되지 않음 (서버 lobby)', room()['status'] == 'lobby' and not room()['state'], room())
        await A.pg.screenshot(path=SHOTS + 'gs_lobby_two_A.png'); await B.pg.screenshot(path=SHOTS + 'gs_lobby_two_B.png')
        await A.fr().locator('[data-a=start]').click()
        await until(lambda: A.fr().evaluate(INGAME), lambda v: v is True, 10000)
        await until(lambda: B.fr().evaluate(INGAME), lambda v: v is True, 10000)
        rm = room()
        check('방장 ▶ → 두 사람 판이 시작됨 · 서버 playing', rm['status'] == 'playing' and rm['state'] and len(rm['members']) == 2, rm['status'])
        sa = await A.fr().evaluate("() => ({hand: window.__gs.S.hands[0].length, opp: window.__gs.S.hands[1].length, lobby: !!document.querySelector('.lobby-sheet')})")
        check('A 화면: 내 패 10장 · 상대 10장 · 대기실 닫힘', sa['hand'] == 10 and sa['opp'] == 10 and not sa['lobby'], sa)
        await A.pg.screenshot(path=SHOTS + 'gs_play_A.png')

        # ── 5. 판 중 나가기 → 남은 사람은 '나갔어요'
        await B.fr().evaluate("() => window.__gsBack()"); await B.pg.wait_for_timeout(400)
        await B.fr().locator('.quit-go').click()
        await until(lambda: asyncio.sleep(0, result=room()), lambda r: r and r['status'] == 'finished', 8000)
        await A.pg.wait_for_timeout(2500)
        endtxt = await A.fr().evaluate("() => (document.querySelector('.end')||{innerText:''}).innerText")
        dbg = await A.fr().evaluate("() => ({phase: window.__gs.S && window.__gs.S.phase, room: window.__gs.room && window.__gs.room.status, sheets: [...document.querySelectorAll('.sheet')].map(x => x.className + ':' + x.innerText.slice(0, 40))})")
        check('B가 나가면 A 화면에 "나갔어요"', '나갔어요' in endtxt, (endtxt, dbg, room() and (room()['status'], room()['members'], (room()['state'] or {}).get('phase'))))
        await A.fr().evaluate("() => window.__gsBack && 0")
        await A.fr().locator('[data-a=exit]').click(); await A.pg.wait_for_timeout(800)
        check('A도 나가면 서버 방 정리', not room() or room()['status'] != 'playing', room() and room()['status'])

        # ── 6. 고스톱 안(대기실)에 있는 B가 A의 초대를 위쪽 배너 ✓ 로 받음 → 대기실 → A가 ▶
        await B.to_games() if await B.pg.locator('.gostop-card').count() == 0 else None
        await B.open_omok()
        await B.fr().locator('#ask-friend').click()
        await until(lambda: B.fr().evaluate(LOBBY), lambda v: v and v['rows'], 8000)
        await A.to_games() if await A.pg.locator('.gostop-card').count() == 0 else None
        await A.open_omok()
        await A.fr().locator('#ask-friend').click()
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['rows'], 8000)
        await A.fr().locator('.lb-inv:not([disabled])').first.click()
        await B.fr().locator('.invite').wait_for(timeout=10000)
        itxt = await B.fr().evaluate("() => document.querySelector('.invite').innerText.trim()")
        check('고스톱 안의 B: 위쪽 초대 배너(펫 · 이름 · ✓ ✕, 글자 단추 없음)', A.name in itxt and await B.fr().locator('.invite [data-yes]').count() == 1 and await B.fr().locator('.invite [data-no]').count() == 1 and '수락' not in itxt, itxt)
        await B.pg.screenshot(path=SHOTS + 'gs_invite_banner.png')
        await B.fr().locator('.invite [data-yes]').click()
        await until(lambda: B.fr().evaluate(LOBBY), lambda v: v and v['pics'] == 2, 8000)
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['pics'] == 2 and v['go'] is False, 8000)
        await A.fr().locator('[data-a=start]').click()
        await until(lambda: A.fr().evaluate(INGAME), lambda v: v is True, 10000)
        await until(lambda: B.fr().evaluate(INGAME), lambda v: v is True, 10000)
        check('창 안 수락 → 대기실 → 방장 ▶ → 두 사람 판 시작', room() and room()['status'] == 'playing', room() and room()['status'])
        print('errs A:', A.errs[:4]); print('errs B:', B.errs[:4])
        check('페이지 오류 없음', not A.errs and not B.errs, (A.errs[:3], B.errs[:3]))
        await b.close()
    print('RESULT', sum(res), '/', len(res), flush=True)
    sys.exit(0 if all(res) else 1)

asyncio.run(main())
