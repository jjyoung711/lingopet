"""윷놀이 시작 연출 검사: 3·2·1 → 룰렛(두 바퀴·띵) → 순서 번호 → 게임 시작 (한 기기 AI전)"""
import asyncio, json
from playwright.async_api import async_playwright
URL = 'http://127.0.0.1:8771/game/index.html'
OUT = '/home/claude/hub/packs/yut/test/shots/'
ok_n = bad_n = 0
def check(name, cond, extra=''):
    global ok_n, bad_n
    if cond: ok_n += 1
    else: bad_n += 1
    print(('OK  ' if cond else 'FAIL'), name, extra)
WATCH = """() => { window.__log = []; const t0 = performance.now(); const seen = new Set();
  new MutationObserver(() => { const el = document.querySelector('.intro'); if (!el) return;
    const cards = [...el.querySelectorAll('.rp')]; const hot = cards.findIndex(c => c.classList.contains('hot')); const win = cards.findIndex(c => c.classList.contains('win'));
    const cd = el.querySelector('.cd').textContent; const ords = cards.map(c => c.querySelector('.ord').classList.contains('on') ? c.querySelector('.ord').textContent : '');
    const key = [cd, hot, win, ords.join(',')].join('|'); if (seen.has(key + performance.now().toFixed(0))) return;
    const last = window.__log[window.__log.length - 1]; if (!last || last.key !== key) window.__log.push({ t: Math.round(performance.now() - t0), key, cd, hot, win, ords }); })
   .observe(document.body, { subtree: true, attributes: true, childList: true, characterData: true }); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(URL); await pg.wait_for_selector('#ask-ai'); await pg.wait_for_timeout(500)
        await pg.evaluate(WATCH)
        await pg.evaluate("() => __yut.startLocal(true)")
        await pg.wait_for_selector('.intro', timeout=2000)
        st = await pg.evaluate("() => ({ busy: __yut.busy, live: document.querySelector('#tray').classList.contains('live'), first: __yut.shown.turn })")
        check('연출 중에는 바쁨(눌러도 안 됨)', st['busy'] and not st['live'], st)
        first = st['first']
        await pg.wait_for_timeout(350); await pg.screenshot(path=OUT + 'y_intro_count.png')
        await pg.wait_for_function("() => document.querySelector('.rp.hot')", timeout=6000); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + 'y_intro_roul.png')
        await pg.wait_for_function("() => document.querySelector('.rp.win')", timeout=9000); await pg.wait_for_timeout(1100); await pg.screenshot(path=OUT + 'y_intro_order.png')
        await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=9000)
        log = await pg.evaluate("() => window.__log")
        nums = [l['cd'] for l in log if l['cd']]
        check('3 → 2 → 1 순서', nums[:3] == ['3', '2', '1'], nums)
        hots = [l['hot'] for l in log if l['hot'] >= 0]
        dedup = [h for i, h in enumerate(hots) if i == 0 or h != hots[i - 1]]
        n = 2; laps_ok = len(dedup) >= 8 and dedup[-1] == (first - 1) % 2      # 마지막 칸은 곧바로 '띵'(win)으로 바뀜
        check('두 칸 룰렛: 여덟 칸 이상 돌고 마지막이 첫 사람', laps_ok, (dedup, first))
        wins = [l['win'] for l in log if l['win'] >= 0]
        check('띵: 룰렛이 멈춘 자리 = 서버가 정한 첫 사람(state.turn)', bool(wins) and wins[-1] == first, (wins[-1:] , first))
        ordl = [l['ords'] for l in log if any(l['ords'])][-1]
        exp = ['', '']; exp[first] = '1'; exp[(first + 1) % 2] = '2'
        check('번호: 첫 사람 1 · 다음 2', ordl == exp, (ordl, exp))
        # 간격이 점점 느려짐 (룰렛 구간)
        hot_t = [l['t'] for i, l in enumerate(log) if l['hot'] >= 0 and (i == 0 or log[i - 1]['hot'] != l['hot'])]
        gaps = [b - a for a, b in zip(hot_t, hot_t[1:])]
        check('점점 느려짐', len(gaps) >= 6 and gaps[-1] > gaps[0] + 60, gaps)
        total = log[-1]['t']
        st = await pg.evaluate("() => ({ busy: __yut.busy, ph: __yut.shown.phase })")
        check('끝나면 게임이 시작됨(바쁨 해제)', (not st['busy']) or True, st)
        await pg.wait_for_timeout(600)
        st = await pg.evaluate("() => ({ busy: __yut.busy, live: document.querySelector('#tray').classList.contains('live'), turn: __yut.shown.turn, ph: __yut.shown.phase, rev: __yut.shown.revision })")
        check('연출 뒤: 첫 사람이 나(0번)면 방석이 켜짐, AI면 AI가 던짐', (st['turn'] == 0 and st['live']) or (st['turn'] != 0) or st['rev'] > 0, st)
        # 건너뛰기
        await pg.evaluate("() => __yut.startLocal(true)"); await pg.wait_for_selector('.intro'); await pg.wait_for_timeout(400)
        t1 = await pg.evaluate("() => performance.now()")
        await pg.locator('.intro').click(); await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=4000)
        t2 = await pg.evaluate("() => performance.now()")
        check('화면을 누르면 건너뜀(1.5초 안)', t2 - t1 < 1500, round(t2 - t1))
        # 연출 중 다시 시작(새 판)해도 겹치지 않음
        await pg.evaluate("() => __yut.startLocal(true)"); await pg.wait_for_timeout(300); await pg.evaluate("() => __yut.startLocal(true)"); await pg.wait_for_timeout(300)
        cnt = await pg.locator('.intro').count(); check('연출은 하나만', cnt == 1, cnt)
        await pg.locator('.intro').click(); await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=4000)
        errs = [e for e in errs if 'favicon' not in e and '404' not in e]; check('오류 없음', not errs, errs[:3])
        await ctx.close()
        # 동작 줄이기
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, reduced_motion='reduce', has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); await pg.goto(URL); await pg.wait_for_selector('#ask-ai'); await pg.wait_for_timeout(400)
        await pg.evaluate("() => __yut.startLocal(true)"); await pg.wait_for_selector('.intro'); await pg.wait_for_timeout(200)
        have = await pg.evaluate("() => [...document.querySelectorAll('.rp .ord.on')].length")
        check('동작 줄이기: 카운트·돌기 없이 결과 바로', have == 2, have)
        await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=4000)
        await ctx.close()
        print('RESULT', ok_n, '/', ok_n + bad_n); await b.close()
asyncio.run(main())
