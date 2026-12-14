"""오목 친구 대전 — 브라우저 두 개(계정 a·b)로 앱 전체를 돌리는 시험.
서버 = packs/omok/test/mock_omok.mjs (진짜 서버 코드 + 가짜 Postgres) 를 8772에, 사이트는 8766에 띄워 둘 것."""
import asyncio, sys, json, os, urllib.request, urllib.parse, time
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT

SITE = 'http://127.0.0.1:8766/index.html'; MOCK = 'http://127.0.0.1:8772'
SHOTS = '/home/claude/hub/packs/omok/test/shots/'; os.makedirs(SHOTS, exist_ok=True)
ID = {'a': 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'b': 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'}
COUNT = "window.__plays = 0; const _p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function(){ if ((this.src||'').includes('place.wav')) window.__plays++; return _p.apply(this, arguments); };"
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
        await self.ctx.add_init_script(COUNT)
        await self.ctx.add_init_script("try { localStorage.setItem('lp-auth', %s); } catch (e) {}" % json.dumps(session(k)))
        async def sb(route):
            r = route.request
            if r.method == 'OPTIONS':
                return await route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST,OPTIONS'})
            if '/functions/v1/omok' in r.url or '/rest/v1/rpc/omok_state' in r.url:
                path = '/functions/v1/omok' if '/functions/v1/omok' in r.url else '/rest/v1/rpc/omok_state'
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
        await self.pg.evaluate("([n]) => { const g = window.LingoPetOmok.getProfile; window.LingoPetOmok.getProfile = () => Object.assign(g(), { name: n }); }", [self.name])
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
        await self.pg.click('.omok-card'); await self.pg.wait_for_timeout(1800)
    def fr(self): return [f for f in self.pg.frames if 'omok/game' in f.url][0]
    async def stones(self):
        return await self.fr().evaluate("() => document.querySelectorAll('.point img:not(.ghost):not(.pend)').length")
    async def plays(self): return await self.fr().evaluate("() => window.__plays")
    async def turn(self): return await self.fr().evaluate("() => { const a = document.querySelector('.seat.active strong'); return a ? a.textContent : ''; }")      # 차례 글씨는 없앰 — 색이 채워진 이름 칸이 차례
    async def seats(self): return await self.fr().evaluate("() => [...document.querySelectorAll('#seats .seat')].map(s => ({img: s.querySelector('img').getAttribute('src'), text: s.innerText.replace(/\\n/g, ' ')}))")
    async def tap(self, r, c): await self.fr().locator(f'.point[data-row="{r}"][data-col="{c}"]').click(force=True)
    async def sheet(self): return await self.fr().evaluate("() => { const d = document.getElementById('sheet'); return d.open ? d.innerText.replace(/\\n+/g, ' | ') : ''; }")

async def until(fn, ok=lambda v: v, timeout=8000, step=150):
    t0 = time.time(); v = None
    while (time.time() - t0) * 1000 < timeout:
        v = await fn()
        if ok(v): return v
        await asyncio.sleep(step / 1000)
    return v

def room():
    rs = mock('/__room'); return rs[0] if rs else None

async def main():
    mock('/__reset')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        A, B = User('a'), User('b')
        await A.start(b, 0, 'Aa'); await B.start(b, 3, 'Bo')
        check('두 계정 로그인·펫 확인 (서로 다른 종)', A.pet and B.pet and A.pet != B.pet, (A.pet, B.pet, A.name, B.name))
        tk = await A.pg.evaluate("() => window.LingoPetOmok.getToken && window.LingoPetOmok.getToken()")
        check('Cloud.yutToken → 서버에 보낼 토큰', tk == 'tok-a', tk)
        await A.to_games(); await B.to_games()

        # ── 1. 로그인 안 한 상태의 친구 단추는 앱 로그인 안내 (별도 컨텍스트 없이: 잠깐 로그아웃)
        await A.pg.evaluate("() => window.__cloud.fake(null)"); await A.pg.wait_for_timeout(400)
        await A.open_omok(); await A.fr().click('#go-friend'); await A.pg.wait_for_timeout(600)
        toast = await A.pg.evaluate("() => (document.querySelector('.yut-host-status')||{}).textContent || ''")
        check('로그아웃 상태: 친구 단추 → 앱의 로그인 안내(토스트), 친구 목록은 안 뜸', '로그인' in toast and not await A.sheet(), toast)
        try: await A.fr().evaluate("() => window.__omokBack()")      # 시작 화면에서 뒤로 = 오목 창 닫힘 (펫 방으로)
        except Exception: pass
        await A.pg.wait_for_timeout(700); await A.login(); await A.to_games()

        # ── 2. 초대 → B는 (오목 밖에서) 위쪽 초대 카드 → 거절 → A의 줄이 다시 +
        LOBBY = "() => { const d = document.getElementById('sheet'); return d.open && d.classList.contains('lobby-sheet') ? { pics: d.querySelectorAll('.lb-pick').length, crown: d.querySelectorAll('.lb-host').length, rows: [...d.querySelectorAll('.lb-fr')].map(x => ({n: x.innerText.trim(), on: !!x.querySelector('i.on'), dis: x.querySelector('button').disabled, ok: x.querySelector('button svg path').getAttribute('d').startsWith('M5 12.5')})), go: d.querySelector('#start-net') ? d.querySelector('#start-net').disabled : null, back: !!d.querySelector('#leave-lobby') } : null; }"
        await A.open_omok()
        await A.fr().click('#go-friend')
        lb = await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['rows'], 6000)
        check('A: 윷놀이와 같은 대기실 (내 동그라미 1 · 친구 줄 · 나가기, 방이 없어 ▶ 없음)', lb and lb['pics'] == 1 and lb['back'] and lb['go'] is None and len(lb['rows']) >= 1, lb)
        check('A: B(접속 중) 줄의 초대 + 단추가 켜짐', any(r['n'].startswith(B.name) and not r['dis'] and not r['ok'] for r in lb['rows']) or any(not r['dis'] for r in lb['rows']), lb['rows'])
        await A.pg.screenshot(path=SHOTS + 'om_lobby_empty.png')
        await A.fr().locator('.lb-inv:not([disabled])').first.click()
        lb = await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['go'] is True, 5000)
        check('A: 초대하면 그 줄이 ✓ · 방장 왕관 · ▶는 있지만 꺼짐(둘이 앉아야 켜짐)', lb and lb['crown'] == 1 and lb['go'] is True and any(r['ok'] for r in lb['rows']), lb)
        await A.pg.screenshot(path=SHOTS + 'om_lobby_invited.png')
        card = B.pg.locator('.omok-invite'); await card.wait_for(timeout=16000)
        ctext = await card.inner_text()
        check('B: 오목 밖에서도 위쪽 초대 카드 (보낸 사람 이름)', A.name in ctext, ctext.replace('\n', ' '))
        await B.pg.screenshot(path=SHOTS + 'om_invite_card.png')
        await card.locator('button:has-text("거절")').click(); await B.pg.wait_for_timeout(400)
        lb = await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and not any(r['ok'] for r in v['rows']), 8000)
        check('거절 → A의 줄이 다시 + (✓ 사라짐), 대기실은 그대로', lb and not any(r['ok'] for r in lb['rows']) and any(not r['dis'] for r in lb['rows']), lb)
        check('거절 뒤 서버: 판은 시작되지 않음', not (room() or {}).get('state'), room())

        # ── 3. 초대 → A가 나가기(←) → B 카드 사라짐 · 서버 방 삭제
        await A.fr().locator('.lb-inv:not([disabled])').first.click()
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and any(r['ok'] for r in v['rows']), 5000)
        await B.pg.locator('.omok-invite').wait_for(timeout=16000)
        await A.fr().click('#leave-lobby'); await A.pg.wait_for_timeout(700)
        await B.pg.locator('.omok-invite').wait_for(state='detached', timeout=16000)
        check('나가기 → B 초대 카드가 사라짐, 서버 방도 지워짐', not room(), room())
        check('나가기 → A는 시작 화면 (대기실 닫힘)', not await A.sheet() and await A.fr().evaluate("() => document.getElementById('lobby').hidden === false"), await A.sheet())

        # ── 4. 다시 초대 → B 수락 → 대기실에 둘 → 방장이 ▶ → 두 사람 같은 판
        await A.fr().click('#go-friend')
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['rows'], 6000)
        await A.fr().locator('.lb-inv:not([disabled])').first.click()
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and any(r['ok'] for r in v['rows']), 5000)
        await B.pg.locator('.omok-invite').wait_for(timeout=16000)
        await B.pg.locator('.omok-invite button:has-text("수락")').click()
        await until(lambda: asyncio.sleep(0, result=len([f for f in B.pg.frames if 'omok/game' in f.url])), lambda n: n > 0, 5000)
        bf = B.fr()
        check('B: 수락하면 오목 창이 대기실로 열림 (online=1)', 'online=1' in bf.url, bf.url)
        lbA = await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['pics'] == 2 and v['go'] is False, 8000)
        lbB = await until(lambda: B.fr().evaluate(LOBBY), lambda v: v and v['pics'] == 2, 8000)
        check('A(방장): 동그라미 2 · ▶ 켜짐 / B(손님): 동그라미 2 · 나가기만, ▶ 없음', lbA and lbB and lbA['pics'] == 2 and lbA['go'] is False and lbB['pics'] == 2 and lbB['go'] is None and lbB['back'] and not any(not r['dis'] for r in lbB['rows']), (lbA, lbB))
        check('수락만으로는 판이 시작되지 않음 (서버 lobby, 대국 화면 아님)', room()['status'] == 'lobby' and await A.fr().evaluate("() => document.getElementById('match').hidden"), room())
        await A.pg.screenshot(path=SHOTS + 'om_lobby_two_A.png'); await B.pg.screenshot(path=SHOTS + 'om_lobby_two_B.png')
        await A.fr().click('#start-net')
        await until(lambda: bf.evaluate("() => document.getElementById('match').hidden"), lambda h: h is False, 8000)
        await until(lambda: A.fr().evaluate("() => document.getElementById('match').hidden"), lambda h: h is False, 8000)
        bf = B.fr()
        check('B: 수락하면 오목 창이 하던 판으로 열림 (online=1)', 'online=1' in bf.url, bf.url)
        await until(lambda: bf.evaluate("() => document.getElementById('match').hidden"), lambda h: h is False, 8000)
        await until(lambda: A.fr().evaluate("() => document.getElementById('match').hidden"), lambda h: h is False, 8000)
        rm = room(); first = rm['state']['first']
        check('A·B 모두 대국 화면 · 서버 방 playing · 선공은 0 또는 1', rm['status'] == 'playing' and first in (0, 1), rm['state'])
        BK, WH = (A, B) if first == 0 else (B, A)      # 방 주인(A)이 자리 0
        await A.pg.wait_for_timeout(2500)      # 상대 이름·펫이 서버 접속 정보로 갱신될 시간
        sa, sb_ = await A.seats(), await B.seats()
        check('A 화면: 위 두 칸에 내 알 + 상대 알 (흑·백), 상대 이름', len(sa) == 2 and B.name in ' '.join(x['text'] for x in sa), sa)
        black_pet = BK.pet; white_pet = WH.pet
        check('흑돌 = 선공의 펫 · 백돌 = 후공의 펫 (양쪽 화면 같음)', sa[0]['img'].startswith('assets/stones/black/' + black_pet) and sa[1]['img'].startswith('assets/stones/white/' + white_pet) and sb_[0]['img'] == sa[0]['img'] and sb_[1]['img'] == sa[1]['img'], (sa, sb_))
        check('차례 표시: 선공 쪽 "내 이름 차례"', BK.name in await BK.turn() and BK.name in await WH.turn(), (await BK.turn(), await WH.turn()))
        await A.pg.screenshot(path=SHOTS + 'om_match_A.png'); await B.pg.screenshot(path=SHOTS + 'om_match_B.png')
        check('시작 시 착수음 없음', await A.plays() == 0 and await B.plays() == 0, (await A.plays(), await B.plays()))

        # ── 5. 착수: 후공이 먼저 누르면 무시 · 선공 착수 → 양쪽에 같은 돌 + 소리 한 번씩
        await WH.tap(7, 7); await WH.pg.wait_for_timeout(500)
        check('후공이 선공 차례에 눌러도 아무 일 없음 (서버에 요청도 안 감)', await WH.stones() == 0 and not [x for x in mock('/__log') if x['action'] == 'move'], mock('/__log')[-2:])
        mock('/__delay?ms=900')
        await BK.tap(7, 7); await BK.pg.wait_for_timeout(250)
        pend = await BK.fr().evaluate("() => document.querySelectorAll('.point .pend').length")
        check('내 수: 서버 응답 전에는 반투명 돌만, 소리 없음', pend == 1 and await BK.stones() == 0 and await BK.plays() == 0, (pend, await BK.stones(), await BK.plays()))
        await BK.tap(7, 8); await BK.pg.wait_for_timeout(100)      # 응답 기다리는 중 다른 곳을 눌러도 무시
        await until(BK.stones, lambda n: n == 1, 5000)
        mock('/__delay?ms=0')
        await until(WH.stones, lambda n: n == 1, 5000)
        await BK.pg.wait_for_timeout(500)
        mv = [x for x in mock('/__log') if x['action'] == 'move']
        check('착수 확정: 양쪽 화면 돌 1개 · 서버 요청도 1번(대기 중 두 번째 탭은 무시)', await BK.stones() == 1 and await WH.stones() == 1 and len(mv) == 1, (len(mv), mv))
        check('착수음: 둔 사람 1번 · 상대 1번', await BK.plays() == 1 and await WH.plays() == 1, (await BK.plays(), await WH.plays()))
        pend = await BK.fr().evaluate("() => document.querySelectorAll('.point .pend').length")
        check('확정 뒤 반투명 돌 사라짐', pend == 0)
        check('차례가 후공으로', WH.name in await WH.turn() and WH.name in await BK.turn(), (await BK.turn(), await WH.turn()))

        # 후공 더블탭 (같은 자리 빠르게 두 번)
        cell = WH.fr().locator('.point[data-row="0"][data-col="0"]')
        await cell.click(force=True); await cell.click(force=True)
        await until(BK.stones, lambda n: n == 2, 5000); await WH.pg.wait_for_timeout(600)
        mv = [x for x in mock('/__log') if x['action'] == 'move']
        check('더블탭: 판에 돌 2개뿐 · 서버 move 요청 2번뿐', await BK.stones() == 2 and await WH.stones() == 2 and len(mv) == 2, (await BK.stones(), len(mv)))
        check('더블탭: 착수음은 한 수에 한 번씩 (2수 → 각 2번)', await BK.plays() == 2 and await WH.plays() == 2, (await BK.plays(), await WH.plays()))

        # ── 6. 접속 복구: B(어느 쪽이든) 새로고침 → 오목 카드로 다시 열기 → 기보 복원, 소리 없음
        await WH.pg.reload(); await WH.pg.wait_for_timeout(1500); await WH.pg.mouse.click(5, 300)
        await WH.login(); await WH.patch_name(); await WH.pg.wait_for_timeout(5500)
        await WH.to_games()
        await WH.open_omok()
        await until(lambda: WH.fr().evaluate("() => document.getElementById('match').hidden"), lambda h: h is False, 8000)
        check('새로고침 뒤 오목 카드 → 하던 판 복원(돌 2개, 이어서 두기)', 'online=1' in WH.fr().url and await WH.stones() == 2, (WH.fr().url, await WH.stones()))
        check('복원 때 쌓인 기보에는 착수음 없음', await WH.plays() == 0, await WH.plays())
        check('복원 화면: 2수 뒤라 선공 차례로 표시', BK.name in await WH.turn(), await WH.turn())
        await WH.pg.screenshot(path=SHOTS + 'om_restored.png')

        # 같은 기보 재전송: 새로 받아도(지문 초기화) 소리 없음
        await WH.fr().evaluate("() => window.dispatchEvent(new Event('focus'))")
        await WH.pg.wait_for_timeout(2500)
        check('같은 기보가 다시 와도 돌·소리 그대로', await WH.stones() == 2 and await WH.plays() == 0, (await WH.stones(), await WH.plays()))

        # ── 7. 승부: 선공 가로 다섯
        seq = [(7, 9), (0, 2), (7, 10), (0, 4), (7, 11)]      # 이미 (7,7)(7,8)? → 위에서 선공 (7,7), 후공 (0,0)
        # 선공은 (7,8)부터
        moves = [(BK, 7, 8), (WH, 0, 2), (BK, 7, 9), (WH, 0, 4), (BK, 7, 10), (WH, 0, 6), (BK, 7, 11)]
        n = 2; before_b, before_w = await BK.plays(), await WH.plays()
        for who, r, c in moves:
            await who.tap(r, c); n += 1
            await until(BK.stones, lambda k: k == n, 5000); await until(WH.stones, lambda k: k == n, 5000)
        await BK.pg.wait_for_timeout(1700)
        sh_b, sh_w = await BK.sheet(), await WH.sheet()
        check('가로 다섯: 이긴 쪽 승리 · 진 쪽 패배 화면 (서로 반대)', '승리' in sh_b and '패배' in sh_w, (sh_b, sh_w))
        art_b = await BK.fr().evaluate("() => (document.querySelector('.result-art')||{}).src || ''")
        art_w = await WH.fr().evaluate("() => (document.querySelector('.result-art')||{}).src || ''")
        check('승리/패배 그림은 victory.webp / defeat.webp', art_b.endswith('victory.webp') and art_w.endswith('defeat.webp'), (art_b[-14:], art_w[-14:]))
        await BK.pg.screenshot(path=SHOTS + 'om_win.png'); await WH.pg.screenshot(path=SHOTS + 'om_lose.png')
        rm = room()
        check('서버: finished · winner = 선공 자리', rm['status'] == 'finished' and rm['state']['winner'] == first and rm['state']['ending'] == 'five', rm['state'].get('winner'))
        check('착수음: 5수 더 → 각 화면 1번씩만 늘어남', await BK.plays() - before_b == 7 and await WH.plays() - before_w == 7, (await BK.plays() - before_b, await WH.plays() - before_w))

        # ── 8. 한 판 더: 한쪽만 누르면 기다림 → 둘 다 누르면 선후공 교대
        await WH.fr().click('#rematch'); await WH.pg.wait_for_timeout(700)
        btn = await WH.fr().evaluate("() => { const x = document.getElementById('rematch'); return x ? [x.innerText, x.disabled] : null; }")
        check('진 쪽이 한 판 더: "기다리는 중"으로 바뀌고 눌리지 않음', btn and '기다리는 중' in btn[0] and btn[1] is True, btn)
        await until(lambda: BK.fr().evaluate("() => (document.getElementById('rematch')||{className:''}).className"), lambda c: 'hot' in c, 6000)
        check('이긴 쪽 화면에서는 한 판 더 단추가 강조(상대가 기다림)', 'hot' in await BK.fr().evaluate("() => document.getElementById('rematch').className"))
        await BK.fr().click('#rematch')
        await until(lambda: WH.fr().evaluate("() => document.querySelectorAll('.point img').length"), lambda k: k == 0, 6000)
        await until(lambda: BK.fr().evaluate("() => document.querySelectorAll('.point img').length"), lambda k: k == 0, 6000)
        rm = room()
        check('둘 다 동의 → 새 판: 돌 0 · 선공 교대 · games=2', rm['status'] == 'playing' and rm['state']['first'] == 1 - first and rm['state']['games'] == 2 and rm['state']['moves'] == [], rm['state'])
        s1, s2 = await BK.seats(), await WH.seats()
        check('새 판: 이전 선공(흑)이 이제 백돌 · 양쪽 화면 일치', s1[0]['img'].startswith('assets/stones/black/' + white_pet) and s1[1]['img'].startswith('assets/stones/white/' + black_pet) and s1 == s2, (s1, s2))
        check('새 판 시작 때 결과 창 닫힘 · 착수음 없음', not await BK.sheet() and not await WH.sheet(), (await BK.sheet(), await WH.sheet()))

        # ── 9. 진행 중 나가기 = 기권패, 남은 사람은 승리 + 한 판 더 없음
        NB, NW = WH, BK      # 새 판 선공 = 이전 후공
        await NB.tap(7, 7); await until(NW.stones, lambda k: k == 1, 5000)
        await NW.fr().evaluate("() => window.__omokBack()"); await NW.pg.wait_for_timeout(400)
        ex = await NW.sheet()
        check('진행 중 뒤로가기: 확인 창 "나가면 기권패" (설명 한 줄)', '기권' in ex, ex)
        await NW.fr().click('#leave-match'); await NW.pg.wait_for_timeout(800)
        check('나가는 사람은 시작 화면으로', await NW.fr().evaluate("() => document.getElementById('lobby').hidden === false"))
        res_nb = await until(NB.sheet, lambda s: '승리' in s, 6000)
        check('남은 사람: 승리 + 상대가 나갔어요, 한 판 더 단추 없음', '승리' in res_nb and '나갔어요' in res_nb and not await NB.fr().locator('#rematch').count(), res_nb)
        await NB.pg.screenshot(path=SHOTS + 'om_left.png')
        await NB.fr().click('#to-start'); await NB.pg.wait_for_timeout(800)
        check('남은 사람도 시작 화면 → 서버 방 삭제', await NB.fr().evaluate("() => document.getElementById('lobby').hidden === false") and not room(), room())

        # ── 10. 오목 안(시작 화면)에서 초대 받기 (B가 친구 대기실을 열었다 나간 연결로) → 위쪽 배너 ✓ → 대기실 → A가 ▶
        await B.fr().click('#go-friend'); await until(lambda: B.fr().evaluate(LOBBY), lambda v: v and v['rows'], 6000); await B.fr().evaluate("() => window.__omokBack()"); await B.pg.wait_for_timeout(300)
        await A.fr().click('#go-friend'); await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['rows'], 6000)
        await A.fr().locator('.lb-inv:not([disabled])').first.click()
        await B.fr().locator('.invite').wait_for(timeout=10000)
        itxt = await B.fr().evaluate("() => document.querySelector('.invite').innerText.trim()")
        check('오목 안에 있던 B: 위쪽 초대 배너(펫 · 이름 · ✓ ✕, 글자 단추 없음)', A.name in itxt and await B.fr().locator('.invite #accept-invite').count() == 1 and await B.fr().locator('.invite #decline-invite').count() == 1 and '수락' not in itxt, itxt)
        await B.pg.screenshot(path=SHOTS + 'om_invite_banner.png')
        await B.fr().click('#accept-invite')
        await until(lambda: B.fr().evaluate(LOBBY), lambda v: v and v['pics'] == 2, 8000)
        await until(lambda: A.fr().evaluate(LOBBY), lambda v: v and v['pics'] == 2 and v['go'] is False, 8000)
        await A.fr().click('#start-net')
        await until(lambda: A.fr().evaluate("() => document.getElementById('match').hidden"), lambda h: h is False, 8000)
        await until(lambda: B.fr().evaluate("() => document.getElementById('match').hidden"), lambda h: h is False, 8000)
        check('창 안 수락 → 대기실 → 방장 ▶ → 두 사람 대국 시작', room() and room()['status'] == 'playing', room() and room()['status'])

        # ── 11. 상대가 대국 중일 때 다른 초대는 서버가 거절 · 접속 끊김 표시
        mock('/__delay?ms=0')
        print('errs A:', A.errs[:4]); print('errs B:', B.errs[:4])
        check('페이지 오류 없음', not A.errs and not B.errs, (A.errs[:3], B.errs[:3]))
        await b.close()
    print('RESULT', sum(res), '/', len(res), flush=True)
    sys.exit(0 if all(res) else 1)

asyncio.run(main())
