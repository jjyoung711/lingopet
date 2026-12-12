"""링고카드 친구 대전 — 브라우저 네 개(계정 a·b·c·d)로 앱 전체를 돌리는 시험: 앱의 초대 알림으로 받고 · 같은 판을 보고 · 각자 차례를 진행.
서버 = mock_lingocard.mjs (진짜 서버 코드 + 가짜 Postgres)를 8774에, 사이트는 8766에."""
import asyncio, sys, json, os, urllib.request, urllib.parse, time
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
SITE = 'http://127.0.0.1:8766/index.html'; MOCK = 'http://127.0.0.1:8774'
ID = {'a': 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'b': 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'c': 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'd': 'dddddddd-dddd-4ddd-8ddd-dddddddddddd'}
NAMES = {'a': '아라', 'b': '바다', 'c': '초코', 'd': '두부'}
res = []
def check(name, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + name + (('  ' + str(info)[:300]) if info != '' else ''), flush=True)
def mock(path): return json.loads(urllib.request.urlopen(MOCK + path).read())
def session(k): return json.dumps({'access_token': 'tok-' + k, 'refresh_token': 'r', 'expires_in': 3600, 'expires_at': 4102444800, 'token_type': 'bearer', 'user': {'id': ID[k], 'aud': 'authenticated', 'email': k + '@x.t'}})
async def until(fn, ok=lambda v: v, timeout=8000, step=200):
    t0 = time.time(); v = None
    while (time.time() - t0) * 1000 < timeout:
        try: v = await fn()
        except Exception: v = None
        if ok(v): return v
        await asyncio.sleep(step / 1000)
    return v
class User:
    def __init__(self, k): self.k = k; self.errs = []
    async def start(self, b, nth):
        k = self.k
        self.ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await self.ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); localStorage.setItem('lingopet.lingocard.tut','1'); } catch (e) {}")
        await self.ctx.add_init_script("try { localStorage.setItem('lp-auth', %s); } catch (e) {}" % json.dumps(session(k)))
        async def sb(route):
            r = route.request
            if r.method == 'OPTIONS': return await route.fulfill(status=204, headers={'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST,OPTIONS'})
            for path in ('/functions/v1/lingocard', '/rest/v1/rpc/lingocard_state'):
                if path in r.url:
                    try: resp = await route.fetch(url=MOCK + path, method='POST', headers={h: v for h, v in r.headers.items() if h in ('authorization', 'content-type')}, post_data=r.post_data)
                    except Exception: return await route.abort()
                    return await route.fulfill(status=resp.status, body=await resp.body(), headers={'content-type': 'application/json', 'access-control-allow-origin': '*'})
            await route.fulfill(status=404, body='{}', headers={'access-control-allow-origin': '*', 'content-type': 'application/json'})
        await self.ctx.route('**/*.supabase.co/**', sb)
        self.pg = await self.ctx.new_page()
        self.pg.on('pageerror', lambda e: self.errs.append('PAGEERR ' + str(e)[:200]))
        await self.pg.goto(SITE); await self.pg.wait_for_timeout(1500); await self.pg.mouse.click(5, 300)
        try: await adopt(self.pg, 'dog', nth, 'P' + k)
        except Exception as e: print('adopt note', str(e)[:80])
        await self.pg.evaluate("([u, t]) => { window.__cloud.fake({ id: u, email: 'x@x.t' }, t); window.__pet.S.tutorialDone = true; }", [ID[k], 'tok-' + k]); await self.pg.wait_for_timeout(600)
        for _ in range(4):
            if await self.pg.locator('.tour-skip').count(): await self.pg.click('.tour-skip', force=True); await self.pg.wait_for_timeout(300)
            if await self.pg.locator('.pz-shade').count(): await self.pg.evaluate("() => document.querySelector('.pz-shade').click()"); await self.pg.wait_for_timeout(500)
        self.pet = await self.pg.evaluate("() => window.__pet.S.dog && window.__pet.S.dog.breed")
        urllib.request.urlopen(MOCK + '/__nick?u=%s&n=%s&pet=%s' % (k, urllib.parse.quote(NAMES[k]), self.pet)).read()
        await self.pg.evaluate("([n]) => { const g = window.LingoPetLingoCard.getProfile; window.LingoPetLingoCard.getProfile = () => Object.assign(g(), { name: n }); }", [NAMES[k]])
    async def to_games(self):
        await self.pg.evaluate("() => { const a = document.querySelector('.al-ask'); if (a) a.remove(); }")
        await self.pg.click('.study-main'); await self.pg.wait_for_timeout(700)
        await self.pg.click('.ja-lc.ko'); await self.pg.wait_for_timeout(600); await self.pg.click('.yut-menu'); await self.pg.wait_for_timeout(700)
    def fr(self):
        f = [f for f in self.pg.frames if 'lingocard/game' in f.url]; return f[0] if f else None
    async def play(self):
        f = self.fr()
        await f.evaluate("() => { const b = document.querySelector('#shelf .card.sel'); if (b) b.click(); document.querySelectorAll('#hand .card.sel').forEach(e => e.click()); }")
        m = await f.evaluate("() => { const v = window.__lc.view; const t = v.shelf.find(c => v.hand.some(h => h.s === c.s)); return { meld: t ? t.id : '', first: v.shelf[0].id, nh: v.hand.length, h0: v.hand[0] ? v.hand[0].id : '' }; }")
        kind = 'meld' if m['meld'] else 'take' if m['nh'] < 6 else 'tidy'
        if kind == 'tidy': await f.click(f'#hand .card[data-id="{m["h0"]}"]', force=True, timeout=2000)
        await f.click(f'#shelf .card[data-id="{m["meld"] or m["first"]}"]', force=True, timeout=2000); await self.pg.wait_for_timeout(150)
        await f.click('#act-' + kind, timeout=2000)
        return kind
    async def view(self): return await self.fr().evaluate("() => { const v = window.__lc.view; return v && { gid: v.gid, cur: v.cur, me: v.me, n: v.n, turn: v.turn, phase: v.phase, shelf: v.shelf.map(c => c.id), hand: v.hand.map(c => c.id), scores: v.seats.map(s => s.score), names: v.seats.map(s => s.name), busy: window.__lc.busy, goal: v.goal, next: v.next && { id: v.next.id }, hasGoals: 'goals' in v }; }")
async def main():
    mock('/__reset')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        U = {k: User(k) for k in 'abcd'}
        for i, k in enumerate('abcd'): await U[k].start(b, i)
        check('네 계정 로그인 · 펫', all(U[k].pet for k in 'abcd'), [U[k].pet for k in 'abcd'])
        for k in 'abcd': await U[k].to_games()
        tile = await U['a'].pg.evaluate("() => { const t = document.querySelector('.lingocard-card'); return t && t.innerText.trim(); }")
        check('Play Games 목록에 링고카드', tile == '링고카드', tile)
        A = U['a']; await A.pg.click('.lingocard-card'); await A.pg.wait_for_timeout(1500)
        start = await A.fr().evaluate("() => ({ title: document.querySelector('.lc-title').textContent.replace(/\\s+/g, ' ').trim(), fr: document.getElementById('go-friend').getAttribute('aria-label'), ai: document.getElementById('go-ai').getAttribute('aria-label'), tut: document.getElementById('tut-open').textContent })")
        check('시작 화면: 링고카드 한 판? · 친구 추가 · AI · 튜토리얼', start == {'title': '링고카드 한 판?', 'fr': '친구 추가', 'ai': 'AI', 'tut': '튜토리얼'}, start)
        await A.fr().click('#go-friend')
        rows = await until(lambda: A.fr().evaluate("() => document.querySelectorAll('#sheet .lb-fr').length"), lambda v: v and v >= 3, 8000)
        check('친구 추가 → 기존 대기실 (친구 줄)', rows and rows >= 3, rows)
        for k in 'bcd':
            await until(lambda: A.fr().evaluate("(id) => { const b = document.querySelector(`#sheet .lb-inv[data-id=\"${id}\"]`); return b && !b.disabled; }", ID[k]), timeout=6000)
            await A.fr().click(f'#sheet .lb-inv[data-id="{ID[k]}"]'); await A.pg.wait_for_timeout(500)
        w = mock('/__invites'); check('3명 초대 (서버에 대기 초대 3개)', len(w) == 3, len(w))
        await A.pg.screenshot(path='shots/on_lobby_invited.png')
        # b·c·d: 게임 밖(Play Games 목록)에서 앱의 초대 카드로 받음
        for k in 'bcd':
            u = U[k]
            card = await until(lambda: u.pg.evaluate("() => { const c = document.querySelector('.lingocard-invite'); return c && c.innerText; }"), timeout=15000)
            check(f'{k}: 앱 위쪽에 링고카드 초대 카드', card and '링고카드 초대' in card and NAMES['a'] in card, card)
            await u.pg.click('.lingocard-invite button:first-of-type'); await u.pg.wait_for_timeout(1800)
        mem = await until(lambda: A.fr().evaluate("() => document.querySelectorAll('#sheet .lb-pick:not(.empty)').length"), lambda v: v == 4, 10000)
        check('A 대기실: 네 명이 앉음', mem == 4, mem)
        go = await until(lambda: A.fr().evaluate("() => { const g = document.getElementById('start-net'); return g && !g.disabled; }"), timeout=5000)
        check('방장 ▶ 켜짐', go)
        for k in 'bcd':
            gl = await until(lambda: U[k].fr() and U[k].fr().evaluate("() => { const d = document.getElementById('sheet'); return d.open && d.classList.contains('lobby-sheet') ? d.querySelectorAll('.lb-pick:not(.empty)').length : 0; }"), lambda v: v == 4, 8000)
            check(f'{k}: 같은 대기실 (4명, ▶ 없음)', gl == 4 and not await U[k].fr().evaluate("() => !!document.getElementById('start-net')"), gl)
        await A.fr().click('#start-net')
        vs = {}
        for k in 'abcd': vs[k] = await until(lambda: U[k].view(), lambda v: v and v['phase'] == 'play', 10000)
        check('네 화면 모두 같은 판 (gid·진열대 4장·인원 4)', all(vs[k] and vs[k]['gid'] == vs['a']['gid'] and vs[k]['shelf'] == vs['a']['shelf'] and vs[k]['n'] == 4 for k in 'abcd'), {k: vs[k] and vs[k]['shelf'] for k in 'abcd'})
        check('각자 다른 자리 · 내 손패 3장 (남의 손패는 안 보임)', sorted(vs[k]['me'] for k in 'abcd') == [0, 1, 2, 3] and all(len(vs[k]['hand']) == 3 for k in 'abcd') and len(set(sum((vs[k]['hand'] for k in 'abcd'), []))) == 12)
        sv = mock('/__room')[0]['state']
        check('v5: 네 사람이 서로 다른 비밀 목표 · 서버 목표와 같음 · 덱 맨 위 사진(next) 모두 같음 = 서버 덱 맨 위 · 내 화면에는 남의 목표 없음',
              len({vs[k]['goal'] for k in 'abcd'}) == 4 and all(vs[k]['goal'] == sv['goals'][vs[k]['me']] for k in 'abcd') and len({(vs[k]['next'] or {}).get('id') for k in 'abcd'}) == 1 and vs['a']['next']['id'] == sv['pool'][0] and not any(vs[k]['hasGoals'] for k in 'abcd'),
              {k: (vs[k]['goal'], (vs[k]['next'] or {}).get('id')) for k in 'abcd'})
        await A.pg.screenshot(path='shots/on_board_a.png')
        # 각자 한 번씩 차례 진행 (화면을 눌러서)
        played = []
        for step in range(4):
            v = await U['a'].view(); cur = v['cur']
            k = [x for x in 'abcd' if (await U[x].view())['me'] == cur][0]; u = U[k]
            await until(lambda: u.view(), lambda x: x and x['cur'] == x['me'] and not x['busy'], 8000)
            played.append((k, await u.play()))
            t = step + 1
            ok = await until(lambda: asyncio.gather(*[U[x].view() for x in 'abcd']), lambda vv: vv and all(x and x['turn'] == t for x in vv), 12000)
            check(f'턴 {t}: {k} {played[-1][1]} → 네 화면 모두 턴 {t} · 같은 점수', ok and all(x['scores'] == ok[0]['scores'] and x['shelf'] == ok[0]['shelf'] for x in ok), ok and [x['scores'] for x in ok])
        check('네 사람이 각자 한 번씩', sorted(x[0] for x in played) == list('abcd'), played)
        await U['c'].pg.screenshot(path='shots/on_board_c.png')
        # 끝까지 (48턴) → 결과
        for _ in range(180):
            vv = [await U[x].view() for x in 'abcd']
            if all(x['phase'] == 'over' for x in vv): break
            for k in 'abcd':
                v = await U[k].view()
                if v['phase'] == 'play' and v['cur'] == v['me'] and not v['busy']:
                    try: await U[k].play()
                    except Exception as e: print('tap note', str(e)[:80])
            await asyncio.sleep(0.6)
        rw = mock('/__room')[0]
        check('48턴(각자 12턴) 정상 종료 · 공용 덱 12 · 128장 · 규칙 v5', rw['status'] == 'finished' and rw['state']['turn'] == 48 and len(rw['state']['pool']) == 12 and len(rw['state']['cards']) == 128 and rw['state']['v'] == 5, (rw['status'], rw['state']['turn'], len(rw['state']['pool'])))
        for k in 'abcd':
            rk = await until(lambda: U[k].fr().evaluate("() => { const d = document.getElementById('sheet'); return d.open && d.classList.contains('result') ? [...d.querySelectorAll('.rank li')].map(l => l.querySelector('.v').textContent) : null; }"), timeout=10000)
            check(f'{k}: 결과 (참가자 4명 점수 = 서버 합계)', rk and sorted(int(x) for x in rk) == sorted(rw['state']['result']['scores']), rk)
        await U['b'].pg.screenshot(path='shots/on_result_b.png')
        for k in 'abcd': check(f'{k}: 오류 없음', not U[k].errs, U[k].errs[:2])
        print('RESULT', sum(res), '/', len(res)); await b.close()
if __name__ == "__main__": asyncio.run(main())
