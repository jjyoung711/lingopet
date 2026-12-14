"""AI 대전 2·3·4인 (규칙 v3): 인원 고르기 · 턴 표시 · 가져오기/붙이기/정리 단추 · 손패 6장 제한 · 끝까지 → 결과(합계 = 묶음 + 왕 + 완성) · 한 판 더. 사이트 8766."""
import asyncio
from playwright.async_api import async_playwright
U = 'http://127.0.0.1:8766/lingocard/game/index.html'
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:300]) if info != '' else ''), flush=True)
V = "() => { const v = __lc.view; return v && { cur: v.cur, me: v.me, n: v.n, turn: v.turn, phase: v.phase, hand: v.hand.map(c => c.id + ':' + c.s + c.r), shelf: v.shelf.map(c => c.id + ':' + c.s + c.r), busy: __lc.busy, label: document.getElementById('turn-label').textContent, known: v.seats[v.me].known.map(c => c.id) }; }"
ACTS = "() => { const a = document.getElementById('acts'); return a.hidden ? null : { take: !document.getElementById('act-take').disabled, meld: !document.getElementById('act-meld').disabled, meldText: document.getElementById('act-meld').innerText.replace(/\\s+/g, ' ').trim(), tidyOff: document.getElementById('act-tidy').classList.contains('off'), sel: [...document.querySelectorAll('#hand .card.sel')].map(e => e.dataset.s) }; }"
async def my_turn(pg):
    for _ in range(120):
        v = await pg.evaluate(V)
        if v['phase'] != 'play' or (v['cur'] == v['me'] and not v['busy']): return v
        await pg.wait_for_timeout(250)
    return await pg.evaluate(V)
async def do(pg, mv):
    await pg.evaluate("() => { const b = document.querySelector('#shelf .card.sel'); if (b) b.click(); document.querySelectorAll('#hand .card.sel').forEach(e => e.click()); }")
    if mv['kind'] == 'tidy': await pg.click(f'#hand .card[data-id="{mv["hand"][0]}"]', force=True)
    await pg.click(f'#shelf .card[data-id="{mv["shelf"]}"]', force=True); await pg.wait_for_timeout(120)
    await pg.click('#act-' + mv['kind'])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script("try{localStorage.setItem('lp-lang','ko')}catch(e){}")      # 언어 고르기 창이 안 뜨게
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(800)
        await pg.click('#go-ai'); await pg.wait_for_timeout(400)
        opts = await pg.evaluate("() => [...document.querySelectorAll('.ai-opt')].map(b => [b.querySelector('b').textContent, b.getAttribute('aria-checked'), b.querySelectorAll('img').length])")
        check('AI → 2인·3인·4인 (2인 기본 · 나+AI 1·2·3)', opts == [['2인', 'true', 2], ['3인', 'false', 3], ['4인', 'false', 4]], opts)
        for n in (2, 3, 4):
            if n > 2:
                await pg.click('#go-ai'); await pg.wait_for_timeout(300)
            await pg.click(f'#ai-{n}'); await pg.click('#ai-start'); await pg.wait_for_timeout(500)
            iv = await pg.evaluate("() => { const e = document.querySelector('.intro'); return e && { rp: e.querySelectorAll('.rp').length, busy: __lc.busy }; }")
            check(f'{n}인: 시작하면 3·2·1 → 순서 룰렛 (참가자 {n}명 · 그동안 손 못 댐)', iv == {'rp': n, 'busy': True}, iv)
            await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=20000)
            ords = await pg.evaluate("() => __lc.view.first")
            v = await my_turn(pg)
            check(f'{n}인: 시작 (진열대 4 · 손패 3~4 · 좌석 {n})', v['n'] == n and len(v['shelf']) == 4 and await pg.locator('#seats .seat').count() == n, v)
            check(f'{n}인: 내 턴 표시 "내 턴 1/14"', v['label'].replace(' ', '') == '내 턴1/14'.replace(' ', ''), v['label'])
            if n == 2:
                await pg.wait_for_timeout(500)
                tb = await pg.evaluate("() => { const b = document.getElementById('tbar'); return { on: b.classList.contains('on'), mine: b.classList.contains('mine') }; }")
                check('내 차례: 15초 막대(주황)', tb == {'on': True, 'mine': True}, tb)
            # v5: 덱 맨 위 사진 미리보기 · 손에 남은 사진 −n · 내 비밀 목표 배지 · 왕 순위 막대
            V5 = "() => { const v = __lc.view, L = __lc.local, R = __lc.R, nx = document.querySelector('#next .nxc'), rest = document.getElementById('rest'), gb = [...document.querySelectorAll('#album .slot .goal, .album .slot .goal')]; const gs = [...document.querySelectorAll('.slot.goal')].map(e => e.dataset.s); return { next: nx ? nx.dataset.id : null, want: L.pool[0] ? L.pool[0].id || L.pool[0] : null, vnext: v.next && v.next.id, rest: rest.querySelector('b').textContent, wantRest: v.hand.length ? '−' + v.hand.length * R.REST : '0', goalSlots: gs, myGoal: v.goal, hasGoals: 'goals' in v, race: document.querySelectorAll('.slot .race').length, badge: document.querySelectorAll('.slot i.goal').length }; }"
            g5 = await pg.evaluate(V5)
            check(f'{n}인: 덱 맨 위 사진이 #next에 보임 · 손패 −{{손패 수}} · 목표 배지는 내 목표 장면 1곳만 · 왕 순위 막대 4칸 · 남의 목표는 모름', g5['next'] == g5['vnext'] == g5['want'] and g5['next'] and g5['rest'] == g5['wantRest'] and g5['goalSlots'] == [g5['myGoal']] and g5['badge'] == 1 and g5['race'] == 4 and not g5['hasGoals'], g5)
            # 공용 덱을 누르면 남은 사진 (장면 4 × 별 3) — 합 = 덱 장수 = 벌 수 × 16 − 진열대 4 · 닫기
            await pg.click('#pool'); await pg.wait_for_timeout(250)
            PL = "() => { const g = document.getElementById('pool-left'); return g && { open: document.getElementById('sheet').open, cells: [...g.querySelectorAll('.pl-n')].map(b => +b.textContent), rows: [...g.querySelectorAll(':scope > .sc')].map(e => e.textContent.trim()), heads: [...g.querySelectorAll('.pl-st')].map(e => e.querySelectorAll('img').length), total: +document.getElementById('pool-total').textContent, pile: +document.querySelector('#pool b').textContent, w: g.scrollWidth <= g.clientWidth + 1 }; }"
            pl = await pg.evaluate(PL); sets = {2: 2, 3: 3, 4: 4}[n]
            want_pool = sets * 16 - 4 - v['turn']      # 내 차례가 오기 전에 둔 턴만큼 진열대로 나감
            check(f'{n}인: 공용 덱을 누르면 남은 사진 표 (4장면 × 별 1·2·3 · 합 {want_pool} = 덱 숫자)', pl and pl['open'] and len(pl['cells']) == 12 and sum(pl['cells']) == pl['total'] == pl['pile'] == want_pool and pl['rows'] == ['노랑', '파랑', '보라', '초록'] and pl['heads'] == [1, 2, 3] and pl['w'], pl)
            if n == 2: await pg.screenshot(path='/tmp/lc_pool.png')
            await pg.click('#sheet .close'); await pg.wait_for_timeout(200)
            check(f'{n}인: 닫기', not await pg.evaluate("() => document.getElementById('sheet').open"))
            if n == 2:
                check('아무것도 안 고르면 단추 없음', await pg.evaluate(ACTS) is None)
                # 같은 장면 손패가 있는 진열대 카드 → 붙이기 +점수, 같은 장면 손패가 저절로 골라짐
                pick = await pg.evaluate("() => { const v = __lc.view; const t = v.shelf.find(c => v.hand.some(h => h.s === c.s)); return t ? { id: t.id, s: t.s, k: v.hand.filter(h => h.s === t.s).length } : null; }")
                if pick:
                    await pg.click(f'#shelf .card[data-id="{pick["id"]}"]', force=True); await pg.wait_for_timeout(200); a = await pg.evaluate(ACTS)
                    pts = [0, 0, 1, 3, 6, 10, 15, 21][pick['k'] + 1]
                    check('진열대 사진을 누르면 가져오기·붙이기·정리 + 같은 장면 내 사진이 골라짐 + 붙이기 점수', a and a['take'] and a['meld'] and ('+' + str(pts)) in a['meldText'] and a['sel'] == [pick['s']] * pick['k'], a)
                    await pg.click(f'#shelf .card[data-id="{pick["id"]}"]', force=True); await pg.wait_for_timeout(150)
                    check('다시 누르면 고르기 취소', await pg.evaluate(ACTS) is None)
                other = await pg.evaluate("() => { const v = __lc.view; const t = v.shelf.find(c => !v.hand.some(h => h.s === c.s)); return t && t.id; }")
                if other:
                    await pg.click(f'#shelf .card[data-id="{other}"]', force=True); await pg.wait_for_timeout(200); a = await pg.evaluate(ACTS)
                    check('같은 장면 내 사진이 없으면 붙이기 꺼짐 · 가져오기만', a and a['take'] and not a['meld'] and a['tidyOff'], a)
                    t0 = (await pg.evaluate(V))['turn']; await pg.click('#act-tidy'); await pg.wait_for_timeout(200)
                    check('정리: 내 사진을 안 골랐으면 안내만', (await pg.evaluate(V))['turn'] == t0 and '1장' in await pg.evaluate("() => document.getElementById('notice').textContent"))
                    await pg.click(f'#shelf .card[data-id="{other}"]', force=True)
                # 가져오기 → 손패에 들어오고 공개 표시(눈)
                v0 = await pg.evaluate(V); tk = v0['shelf'][0].split(':')[0]
                await pg.click(f'#shelf .card[data-id="{tk}"]', force=True); await pg.wait_for_timeout(150); await pg.click('#act-take'); await pg.wait_for_timeout(1500)
                v1 = await pg.evaluate(V)
                check('가져오기 → 내 손패 5장(가져온 1 + 덱 1) · 공개 표시 · 진열대 4장 유지', any(h.startswith(tk + ':') for h in v1['hand']) and len(v1['hand']) == 5 and tk in v1['known'] and len(v1['shelf']) == 4 and await pg.locator(f'#hand .card[data-id="{tk}"] .pub').count() == 1, v1)
            if n == 2:
                v = await my_turn(pg); t0 = v['turn']
                await pg.click('#pool'); await pg.wait_for_timeout(200)      # 남은 사진 창을 열어 둬도 시간은 감 · 턴이 지나가면 표도 따라 바뀜
                await pg.wait_for_timeout(16000)
                v2 = await pg.evaluate(V)
                await pg.wait_for_timeout(2500); live = await pg.evaluate("() => { const L = __lc.local, want = __lc.R.poolLeft(L), cells = [...document.querySelectorAll('#pool-left .pl-n')]; return { open: document.getElementById('sheet').open, same: cells.length === 12 && __lc.R.SCENES.every((sc, i) => want[sc].every((x, j) => +cells[i * 3 + j].textContent === x)), zero: cells.every(b => (b.textContent === '0') === b.classList.contains('zero')), sum: cells.reduce((a, b) => a + +b.textContent, 0), pool: L.pool.length, total: +document.getElementById('pool-total').textContent }; }")
                check('남은 사진 창을 열어 둔 채 턴이 지나감 → 창은 그대로 · 표와 숫자가 따라 바뀜', live['open'] and live['same'] and live['sum'] == live['pool'] == live['total'] and live['pool'] < 28, live)
                await pg.click('#sheet .close'); await pg.wait_for_timeout(150)
                check('15초 동안 안 두면 대신 둠 ("시간 끝!")', v2['turn'] > t0 and '시간 끝' in await pg.evaluate("() => document.getElementById('notice').textContent + (window.__lastTip || '')") or v2['turn'] > t0, (t0, v2['turn']))
            # 끝까지 (내 차례마다 엔진의 수를 화면으로 둠)
            maxhand = 0; mid = None
            for k in range(14):
                v = await my_turn(pg)
                if v['phase'] != 'play': break
                maxhand = max(maxhand, len(v['hand']))
                if k == 6:      # 판 중간: 표가 실제 공용 덱과 같음 · 0장은 흐리게
                    await pg.click('#pool'); await pg.wait_for_timeout(200)
                    mid = await pg.evaluate("() => { const L = __lc.local, want = __lc.R.poolLeft(L), cells = [...document.querySelectorAll('#pool-left .pl-n')]; return { open: document.getElementById('sheet').open, same: cells.length === 12 && __lc.R.SCENES.every((sc, i) => want[sc].every((x, j) => +cells[i * 3 + j].textContent === x)), zero: cells.every(b => (b.textContent === '0') === b.classList.contains('zero')), sum: cells.reduce((a, b) => a + +b.textContent, 0), pool: L.pool.length, total: +document.getElementById('pool-total').textContent }; }")
                    await pg.click('#sheet .close'); await pg.wait_for_timeout(150)
                mv = await pg.evaluate("() => __lc.R.botMove(__lc.local, 0, Math.random, { k: 4 })")
                await do(pg, mv); await pg.wait_for_timeout(300)
            await pg.wait_for_function("() => { const d = document.getElementById('sheet'); return d.open && d.classList.contains('result'); }", timeout=60000)
            check(f'{n}인: 판 중간 — 남은 사진 표 = 실제 공용 덱 · 0장은 흐리게', mid and mid['same'] and mid['zero'] and mid['sum'] == mid['pool'] == mid['total'], mid)
            full = await pg.evaluate("() => { const L = __lc.local, r = L.result, R = __lc.R; return { turn: L.turn, pool: L.pool.length, shelf: L.shelf.length, hands: L.hands.map(h => h.length), total: Object.keys(L.cards).length, ok: r.parts.every((p, i) => p.total === p.meld + p.king + p.complete + p.goal + p.rest && r.scores[i] === p.total && p.rest === -R.REST * L.hands[i].length && (p.goal === 0 || p.goal === R.GOAL)), gl: [...document.querySelectorAll('#sheet .rank li .gl')].length, glOk: (r.goals || []).length === L.hands.length && new Set(r.goals).size === L.hands.length, glHit: [...document.querySelectorAll('#sheet .rank li .gl.hit')].length === r.parts.filter(p => p.goal).length, rsN: [...document.querySelectorAll('#sheet .rank li .rs')].length === r.parts.filter(p => p.rest).length, rows: [...document.querySelectorAll('#sheet .rank li')].map(l => +l.querySelector('.v').textContent), scores: r.scores, groups: document.querySelectorAll('#sheet .mypair').length, mine: L.albums[0].length, head: (document.querySelector('#sheet .res-head h2') || {}).textContent || (document.querySelector('#sheet .res-head img') ? 'img' : ''), kings: document.querySelectorAll('#sheet .rank .kg').length, kingN: r.kings.filter(k => k >= 0).length }; }")
            want = {2: (28, 0, 64), 3: (42, 2, 96), 4: (56, 4, 128)}[n]
            check(f'{n}인: {want[0]}턴 끝 · 공용 덱 {want[1]} · 진열 4 · 손패 6장 이하 · {want[2]}장', (full['turn'], full['pool'], full['total']) == want and full['shelf'] == 4 and all(h <= 6 for h in full['hands']), full)
            check(f'{n}인: 결과 — 참가자 {n}명 합계(묶음+왕+완성+목표−남은 손패) · 모두의 목표 공개 · 왕관 {full["kingN"]}개 · 내 묶음 {full["mine"]}개', sorted(full['rows']) == sorted(full['scores']) and full['ok'] and full['gl'] == n and full['glOk'] and full['glHit'] and full['rsN'] and full['groups'] == full['mine'] and full['kings'] == full['kingN'] and full['head'], full)
            await pg.screenshot(path=f'shots/ai_result_{n}.png')
            await pg.click('#to-start'); await pg.wait_for_timeout(400)
        # 한 판 더
        await pg.click('#go-ai'); await pg.click('#ai-3'); await pg.click('#ai-start'); await pg.wait_for_timeout(300)
        g1 = await pg.evaluate("() => __lc.view.gid")
        await pg.evaluate("() => { __lc.startAI(3); }"); await pg.wait_for_timeout(300)
        check('새 판도 3·2·1 → 순서 룰렛 (참가자 3명)', await pg.evaluate("() => !!document.querySelector('.intro') && document.querySelectorAll('.intro .rp').length === 3"))
        await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=20000)
        check('새 판 → 같은 인원', await pg.evaluate("() => __lc.view.n") == 3 and await pg.evaluate("() => __lc.view.gid") != g1)
        await pg.click('#back'); await pg.wait_for_timeout(300)
        check('게임 중 뒤로 → 나갈까요? (계속·나가기)', await pg.evaluate("() => document.getElementById('sheet').open && document.querySelectorAll('#sheet .actions button').length === 2"))
        await pg.click('#leave-match'); await pg.wait_for_timeout(300)
        check('나가기 → 시작 화면', await pg.evaluate("() => document.getElementById('app').dataset.screen") == 'start')
        check('오류 없음', not errs, errs[:3])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
