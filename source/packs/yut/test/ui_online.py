"""윷놀이 온라인 연출·반응 검사: 두 화면(iframe) · 네 명 룰렛 · 킬킬/아놔/대박 말풍선"""
import asyncio, json
from playwright.async_api import async_playwright
URL = 'http://127.0.0.1:8771/harness.html'
OUT = '/home/claude/hub/packs/yut/test/shots/'
ok_n = bad_n = 0
def check(name, cond, extra=''):
    global ok_n, bad_n
    if cond: ok_n += 1
    else: bad_n += 1
    print(('OK  ' if cond else 'FAIL'), name, extra)
STATE = """async ({ ids, names, pets, first, self, room }) => {
  const R = await import('/game/rules.mjs');
  const st = R.createGame(ids.map((id, i) => ({ id, name: names[i], pet: pets[i] })), first);
  const snap = { connected: true, self: { id: self, name: names[ids.indexOf(self)], pet: 'maltese' }, friends: [], invites: [], room: { id: room, hostId: ids[0], status: 'playing', members: ids.map((id, i) => ({ id, name: names[i], pet: pets[i] })), pending: [], state: st, lastThrow: null } };
  window.__yut.feed(snap); return st.turn; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 880, 'height': 900}, device_scale_factor=1)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(1200)
        A = pg.frame_locator('#a'); B = pg.frame_locator('#b')
        fa = [f for f in pg.frames if f.name == 'a' or 'game/index.html' in f.url][0]; fb = [f for f in pg.frames if 'game/index.html' in f.url][1]
        ids = ['u1', 'u2', 'u3', 'u4']; names = ['콩이', '초코', '하나', '두리']; pets = ['maltese', 'giraffe', 'hamster', 'sloth']
        first = 2
        args = lambda me: {'ids': ids, 'names': names, 'pets': pets, 'first': first, 'self': me, 'room': 'room-1'}
        await fa.evaluate(STATE, args('u1')); await fb.evaluate(STATE, args('u2'))
        await fa.wait_for_selector('.intro'); await fb.wait_for_selector('.intro')
        cards = await fa.evaluate("() => [...document.querySelectorAll('.rp')].map(c => c.querySelector('span').textContent)")
        check('네 명 프로필이 나란히 (이름 포함)', cards == names, cards)
        check('반응 단추는 연출이 끝난 판에서도 보임(방이 있으면)', not await fa.evaluate("() => document.querySelector('#react').hidden"))
        await pg.wait_for_timeout(1000); await pg.screenshot(path=OUT + 'y_online_intro.png')
        await fa.wait_for_function("() => document.querySelector('.rp.win')", timeout=12000)
        await fa.wait_for_function("() => [...document.querySelectorAll('.rp .ord.on')].length === 4", timeout=8000)
        ords = await fa.evaluate("() => [...document.querySelectorAll('.rp')].map(c => c.querySelector('.ord').textContent)")
        exp = [''] * 4
        for k in range(4): exp[(first + k) % 4] = str(k + 1)
        check('네 명 번호: 첫 사람 1, 이어서 2·3·4', ords == exp, (ords, exp))
        win = await fa.evaluate("() => [...document.querySelectorAll('.rp')].findIndex(c => c.classList.contains('win'))")
        check('띵! = state.turn', win == first, win)
        await fa.wait_for_function("() => !document.querySelector('.intro')", timeout=8000); await fb.wait_for_function("() => !document.querySelector('.intro')", timeout=8000)
        await pg.wait_for_timeout(400)
        # 반응
        await fb.evaluate("() => { window.__rs = []; }")
        await fa.click('#react button[data-k="kk"]')
        await fb.wait_for_selector('.bub', timeout=3000)
        txt = await fb.evaluate("() => [...document.querySelectorAll('.bub b')].map(b => b.textContent)")
        check('A가 킬킬 → B 화면에 말풍선', txt == ['킬킬'], txt)
        own = await fa.evaluate("() => document.querySelectorAll('.bub').length")
        check('보낸 사람 화면에도 내 말풍선이 뜸', own == 1, own)
        col = await fb.evaluate("() => getComputedStyle(document.querySelector('.bub')).getPropertyValue('--c')")
        check('말풍선 색 = 보낸 사람 자리 색(u1=첫 색)', col.strip().lower() == '#e0785c', col)
        r = await fb.evaluate("() => { const q = document.querySelector('.bub').getBoundingClientRect(); return [Math.round(innerWidth - q.right), Math.round(innerHeight - q.bottom)]; }")
        check('오른쪽 아래에 뜸', r[0] <= 14 and r[1] <= 30, r)
        await pg.screenshot(path=OUT + 'y_react_b.png')
        await pg.wait_for_timeout(1000)
        await fa.click('#react button[data-k="db"]')      # 쿨타임(0.9초) 지난 뒤
        await pg.wait_for_timeout(300)
        txt = await fb.evaluate("() => [...document.querySelectorAll('.bub b')].map(b => b.textContent)")
        check('연달아 보내면 쌓임 (킬킬, 대박)', txt == ['킬킬', '대박'], txt)
        await fa.click('#react button[data-k="an"]'); await pg.wait_for_timeout(200)      # 너무 빨리 → 무시
        n = await fb.evaluate("() => document.querySelectorAll('.bub').length"); check('0.9초 안에 또 누르면 보내지 않음', n == 2, n)
        await pg.wait_for_timeout(2600)
        n = await fb.evaluate("() => document.querySelectorAll('.bub').length"); check('조금 뒤 사라짐', n == 0, n)
        # 쌍방향
        await fb.click('#react button[data-k="an"]'); await fa.wait_for_selector('.bub', timeout=3000)
        txt = await fa.evaluate("() => [...document.querySelectorAll('.bub b')].map(b => b.textContent)"); check('B가 아놔 → A 화면에', txt == ['아놔'], txt)
        # 다른 방의 방송·모르는 말·방에 없는 사람은 무시
        await pg.evaluate("() => { const bc = new BroadcastChannel('yut-react:room-1'); bc.postMessage({ event: 'r', payload: { k: 'hack', from: 'u2' } }); bc.postMessage({ event: 'r', payload: { k: 'kk', from: 'stranger' } }); bc.postMessage({ event: 'r', payload: { k: 'kk', from: '<img src=x onerror=alert(1)>' } }); }")
        await pg.wait_for_timeout(500)
        n = await fa.evaluate("() => document.querySelectorAll('.bub').length"); check('모르는 말/방 밖 사람의 방송은 무시', n == 1, n)   # 위의 아놔 하나만 남음
        # 소리를 끄면 말풍선만
        await pg.wait_for_timeout(2500)
        # 방을 나가면(상태에서 방 없음) 채널 닫힘 · 단추 숨김
        await fa.evaluate("() => window.__yut.feed({ connected: true, self: { id: 'u1' }, friends: [], invites: [], room: null })")
        await pg.wait_for_timeout(300)
        hid = await fa.evaluate("() => document.querySelector('#react').hidden"); dropped = await pg.evaluate("() => window.__dropped || 0")
        check('방이 없으면 반응 단추 숨김 · 채널 닫음', hid and dropped >= 1, (hid, dropped))
        check('오류 없음', not errs, errs[:3])
        print('RESULT', ok_n, '/', ok_n + bad_n); await b.close()
asyncio.run(main())
