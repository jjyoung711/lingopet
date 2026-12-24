"""링고카드 v7 튜토리얼을 실제 화면으로 한 쪽씩: 끝 모습 캡처 · 넘침 · 영어 번역 남은 글 · 오류 · 직접 해 보기(2장 중 1장) 진행.
usage: tut7.py PORT OUTDIR [W,H=390,844] [lang=ko] [motion=reduce|full]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
port, OUT = sys.argv[1], sys.argv[2]
W, H = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '390,844').split(',')]; LANG = sys.argv[4] if len(sys.argv) > 4 else 'ko'; MOTION = sys.argv[5] if len(sys.argv) > 5 else 'reduce'
os.makedirs(OUT, exist_ok=True); tag = f'{W}x{H}-{LANG}'; res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:700]) if info != '' and not ok else ''), flush=True)
M = """() => { const pgs = [...document.querySelectorAll('#tut .tut-pages > *')], top = document.querySelector('#tut .tut-top').getBoundingClientRect(), bb = document.querySelector('#tut .tut-bot').getBoundingClientRect(), bot = { top: bb.height ? bb.top : innerHeight };
  const i = pgs.findIndex(p => { const r = p.getBoundingClientRect(); return r.top > -5 && r.top < innerHeight / 2; }); const p = pgs[i]; if (!p) return null;
  const st = p.querySelector('.tut-stage'), cap = p.querySelector('.tut-cap'), out = [];
  for (const e of p.querySelectorAll('.tut-stage .card, .tut-stage .seat, .tut-stage .slot, .tut-cap, .tut-extra button, .tut-stage .pick2.on:not(.gone), .tut-stage .tact')) { const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility === 'hidden') continue; if (r.left < -1 || r.right > innerWidth + 1 || r.top < top.bottom - 2 || r.bottom > bot.top + 2) out.push(e.className.slice(0, 30) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round).join(',')); }
  const imgs = [...p.querySelectorAll('img')].filter(x => x.complete && !x.naturalWidth).map(x => x.src.slice(-60));
  return { i, n: pgs.length, practice: !!p.querySelector('.tgoal'), title: (p.querySelector('h2, .tut-h, header') || {}).textContent || '', cap: cap ? cap.textContent.trim() : '', zoom: st.style.zoom, out, imgs, cards: p.querySelectorAll('.tut-stage .card').length, left: (window.Lang && Lang.leftovers) ? Lang.leftovers(document.querySelector('#tut')) : [] }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=W < 700, service_workers='block', reduced_motion='reduce' if MOTION == 'reduce' else 'no-preference')
        await ctx.add_init_script(f"try{{localStorage.setItem('lp-lang','{LANG}')}}catch(e){{}}")
        pg = await ctx.new_page(); errs = []; miss = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('response', lambda r: miss.append(r.url[-70:]) if r.status >= 400 else None)
        pg.on('console', lambda m: errs.append('CON ' + m.text[:200]) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{port}/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(900)
        await pg.click('#tut-open'); await pg.wait_for_timeout(1200)
        seen = []; bad = []; left = {}; practice = -1
        for k in range(30):
            await pg.wait_for_timeout(700 if MOTION == 'reduce' else 1500)
            m = await pg.evaluate(M)
            if not m: bad.append(('no page', k)); break
            seen.append(m['i'])
            if m['out']: bad.append((m['i'], m['out'][:4]))
            if m['imgs']: bad.append((m['i'], 'img', m['imgs'][:3]))
            if m['left']: left[m['i']] = m['left'][:8]
            if m['practice']: practice = m['i']
            await pg.screenshot(path=f'{OUT}/{tag}-p{m["i"] + 1:02d}.jpg', type='jpeg', quality=80)
            print(f'  p{m["i"] + 1:02d} cards={m["cards"]} zoom={m["zoom"]} cap={m["cap"][:46]}', flush=True)
            if m['i'] >= m['n'] - 1: break
            await pg.evaluate("() => document.querySelector('#tut .tut-bot .action').click()")
        check(f'쪽 수 20 · 차례대로 ({len(seen)})', seen == list(range(20)), seen)
        check('넘치는 카드·글·버튼 없음', not bad, bad)
        check('깨진 그림 없음 · 오류 없음', not errs and not miss, {'errs': errs[:3], 'miss': miss[:4]})
        if LANG == 'en': check('영어 화면에 한국어가 남지 않음', not left, left)
        # 직접 해 보기: 가져오기 → 2장 중 1장 → (친구) → 붙이기 = 6점
        for _ in range(25):
            m = await pg.evaluate(M)
            if m['i'] == practice: break
            await pg.evaluate("() => document.querySelector('#tut .tut-bot .secondary').click()"); await pg.wait_for_timeout(450 if MOTION == 'reduce' else 1200)
        P = "#tut .tut-pages > :nth-child(%d) " % (practice + 1)
        check('직접 해 보기: 진열대 5장', await pg.locator(P + '.tstage .trow').first.locator('.card').count() == 5)
        await pg.locator(P + '.tstage .trow').first.locator('.card').nth(0).click(); await pg.wait_for_timeout(200)
        await pg.locator(P + '.tacts .act.take').click(); await pg.wait_for_timeout(400)
        n2 = await pg.locator(P + '.pick2 .card').count(); msg = await pg.locator(P + '.tmsg').inner_text()
        check('가져온 뒤 내 덱의 2장이 나옴', n2 == 2, {'n': n2, 'msg': msg})
        await pg.screenshot(path=f'{OUT}/{tag}-practice-pick.jpg', type='jpeg', quality=80)
        m = await pg.evaluate(M); check('고르기 화면: 넘침 없음' + (' · 영어' if LANG == 'en' else ''), not m['out'] and (LANG != 'en' or not m['left']), {'out': m['out'][:4], 'left': m['left'][:6]})
        await pg.locator(P + '.pick2 .card').nth(0).click(force=True); await pg.wait_for_timeout(1300)      # force: 움직임을 켜면 고를 카드가 까딱거려서 Playwright 가 '멈출 때까지' 기다리다 시간 초과가 남 (사람은 그냥 누름)
        hand = await pg.locator(P + '.tstage .trow').nth(1).locator('.card').count()
        check('고른 뒤 손패 5장 · 친구 차례 뒤 다시 내 차례', hand == 5 and await pg.locator(P + '.pick2').count() == 0, {'hand': hand})
        blue = P + '.tstage .trow >> nth=0'
        ids = await pg.evaluate("(sel) => [...document.querySelectorAll(sel + '.tstage .trow')[0].querySelectorAll('.card')].map(e => e.className)", P)
        k = next((i for i, c in enumerate(ids) if 'sc-bath' in c), -1)
        await pg.locator(P + '.tstage .trow').first.locator('.card').nth(k).click(); await pg.wait_for_timeout(200)
        await pg.locator(P + '.tacts .act.meld').click(); await pg.wait_for_timeout(900)
        msg = await pg.locator(P + '.tmsg').inner_text(); good = await pg.locator(P + '.tmsg.good').count()
        check('두 턴에 6점 성공 문구', good == 1, msg)
        await pg.screenshot(path=f'{OUT}/{tag}-practice-done.jpg', type='jpeg', quality=80)
        # 다시 해보기 · 이전 · 키보드 · 처음부터 · 닫기(건너뛰기) · 다시 열기 · 게임하기
        cur = "() => { const pgs = [...document.querySelectorAll('#tut .tut-pages > *')]; return pgs.findIndex(p => { const r = p.getBoundingClientRect(); return r.top > -5 && r.top < innerHeight / 2; }); }"
        prog = "() => document.querySelector('#tut .tut-prog').textContent.replace(/\\s/g, '')"
        await pg.locator(P + '.tagain').click(); await pg.wait_for_timeout(400)
        check('다시 해보기: 처음 상태로 (0점 · 손패 3장 · 고르기 없음)', await pg.locator(P + '.tstage .trow').nth(1).locator('.card').count() == 3 and await pg.locator(P + '.pick2').count() == 0 and await pg.locator(P + '.tmsg.good').count() == 0)
        await pg.evaluate("() => document.querySelector('#tut .tut-bot .secondary').click()"); await pg.wait_for_timeout(700); c1 = await pg.evaluate(cur)
        await pg.locator('#tut .tut-pages').press('ArrowDown'); await pg.wait_for_timeout(700); c2 = await pg.evaluate(cur)
        await pg.locator('#tut .tut-pages').press('ArrowUp'); await pg.wait_for_timeout(700); c3 = await pg.evaluate(cur)
        check('이전 단추 · 키보드 위/아래로 한 쪽씩', c1 == practice - 1 and c2 == practice and c3 == practice - 1, [c1, c2, c3])
        for _ in range(4): await pg.evaluate("() => document.querySelector('#tut .tut-bot .action').click()"); await pg.wait_for_timeout(500)
        await pg.click('#tut-restart')
        try: await pg.wait_for_function("() => document.querySelector('#tut .tut-prog').textContent.replace(/\\s/g, '').startsWith('1/')", timeout=5000)      # 움직임을 켜면 마지막 쪽에서 1쪽까지 부드럽게 올라가는 데 1.3초쯤 걸림 (0.9초에 재면 아직 3쪽)
        except Exception: pass
        await pg.wait_for_timeout(600)
        check('처음부터: 1쪽으로', await pg.evaluate(cur) == 0 and (await pg.evaluate(prog)).startswith('1/20'), await pg.evaluate(prog))
        for _ in range(4): await pg.evaluate("() => document.querySelector('#tut .tut-bot .action').click()"); await pg.wait_for_timeout(450)
        await pg.evaluate("() => document.querySelectorAll('#tut .tut-top .tut-ic')[1].click()"); await pg.wait_for_timeout(500)
        check('닫기(건너뛰기): 시작 화면으로 · 튜토리얼 화면은 비워짐', await pg.evaluate("() => document.querySelector('#tut').hidden && !document.querySelector('#tut').children.length") and await pg.locator('#go-ai').is_visible())
        await pg.click('#tut-open'); await pg.wait_for_timeout(1000)
        check('다시 열면 1쪽부터 · 20쪽', await pg.evaluate(cur) == 0 and await pg.evaluate("() => document.querySelectorAll('#tut .tut-pages > *').length") == 20, await pg.evaluate(prog))
        for _ in range(19): await pg.evaluate("() => document.querySelector('#tut .tut-bot .action').click()"); await pg.wait_for_timeout(380 if MOTION == 'reduce' else 1100)
        await pg.click('#tut-done'); await pg.wait_for_function("() => window.__lc && __lc.view && !document.querySelector('.intro')", timeout=30000); await pg.wait_for_timeout(400)
        v = await pg.evaluate("() => ({ phase: __lc.view.phase, n: __lc.view.n, shelf: __lc.view.shelf.length, hand: __lc.view.hand.length, tut: document.querySelector('#tut').hidden })")
        check('게임하기: 바로 AI 대전(2인) — 시작 교체 단계 · 진열대 5장', v['phase'] == 'mull' and v['n'] == 2 and v['shelf'] == 5 and v['hand'] == 3 and v['tut'], v)
        await pg.screenshot(path=f'{OUT}/{tag}-after-tutorial-game.jpg', type='jpeg', quality=80)
        check('끝난 뒤 오류 없음', not errs and not miss, {'errs': errs[:3], 'miss': miss[:4]})
        print('RESULT', sum(res), '/', len(res), tag, MOTION); await b.close()
asyncio.run(main())
