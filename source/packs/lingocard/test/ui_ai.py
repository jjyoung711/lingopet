"""링고카드 v7 AI 대전을 실제 화면으로 끝까지: 시작 교체 → 턴(행동 + 2장 중 1장) × 20 → 결과. 화면 캡처와 오류 수집.
usage: ui_ai7.py PORT OUTDIR [n=2] [W,H=390,844] [lang=ko] [fast=1]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
port, OUT = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 2
W, H = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '390,844').split(',')]; LANG = sys.argv[5] if len(sys.argv) > 5 else 'ko'
os.makedirs(OUT, exist_ok=True); tag = f'{N}p-{W}x{H}-{LANG}'; res = []; LEFT = {}
async def left(pg, where):
    if LANG == 'en':
        x = await pg.evaluate("() => (window.Lang && Lang.leftovers) ? Lang.leftovers(document.body) : []")
        if x: LEFT.setdefault(where, x[:8])
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:260]) if info != '' and not ok else ''), flush=True)
V = "() => { const v = __lc.view; return v && { cur: v.cur, me: v.me, n: v.n, turn: v.turn, seq: v.seq, phase: v.phase, hand: v.hand.map(c => ({ id: c.id, s: c.s, r: c.r })), shelf: v.shelf.map(c => ({ id: c.id, s: c.s, r: c.r })), draw: v.draw && v.draw.opts ? v.draw.opts.map(c => c.id) : null, mull: v.mull, busy: __lc.busy, deck: v.seats[v.me].deck, label: document.getElementById('turn-label').textContent, over: !!v.result } }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=W < 700, service_workers='block')
        await ctx.add_init_script(f"try{{localStorage.setItem('lp-lang','{LANG}');localStorage.setItem('lingopet.lingocard.tut','1')}}catch(e){{}}")
        pg = await ctx.new_page(); errs = []; miss = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('response', lambda r: miss.append(r.url[-70:]) if r.status >= 400 else None)
        pg.on('console', lambda m: errs.append('CON ' + m.text[:200]) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        await pg.goto(f'http://127.0.0.1:{port}/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(900)
        await pg.click('#go-ai'); await pg.wait_for_timeout(350); await pg.click(f'#ai-{N}'); await pg.click('#ai-start')
        await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=30000); await pg.wait_for_timeout(500)
        v = await pg.evaluate(V)
        check('시작: 교체 단계 · 진열대 5장 · 손패 3장', v['phase'] == 'mull' and len(v['shelf']) == 5 and len(v['hand']) == 3 and await pg.locator('#shelf .card').count() == 5, v)
        check('교체 단추가 보임 ("그대로")', await pg.locator('#act-mull').is_visible() and await pg.locator('#act-take').is_hidden(), await pg.locator('#act-mull').inner_text() if await pg.locator('#act-mull').count() else '')
        await pg.screenshot(path=f'{OUT}/{tag}-1mull.jpg', type='jpeg', quality=82); await left(pg, 'mull')
        await pg.locator('#hand .card').nth(0).click(); await pg.locator('#hand .card').nth(2).click(); await pg.wait_for_timeout(250)
        check('바꿀 카드 2장 표시', await pg.locator('#hand .card.swap').count() == 2 and '2' in await pg.locator('#act-mull').inner_text(), await pg.locator('#act-mull').inner_text())
        await pg.screenshot(path=f'{OUT}/{tag}-2mull-picked.jpg', type='jpeg', quality=82); await left(pg, 'mull2')
        before = [c['id'] for c in v['hand']]; await pg.click('#act-mull'); await pg.wait_for_timeout(700); v = await pg.evaluate(V)
        check('교체 뒤: 손패 3장 · 새 카드 2장 · 턴 시작', len(v['hand']) == 3 and v['phase'] in ('play', 'draw') and before[1] in [c['id'] for c in v['hand']] and before[0] not in [c['id'] for c in v['hand']] and before[2] not in [c['id'] for c in v['hand']] and v['deck'] == 21, v)
        picks = turns = melds = shots = 0; shelf_min = 9; last_label = ''
        import time; until = time.time() + 480      # 4인은 내 턴 사이에 AI 세 턴이 지나가서 오래 걸림
        while time.time() < until:
            v = await pg.evaluate(V)
            if not v or v['over'] or v['phase'] == 'over': break
            if v['busy'] or v['cur'] != v['me']: await pg.wait_for_timeout(120); continue
            shelf_min = min(shelf_min, len(v['shelf']))
            if v['phase'] == 'draw' and v['draw']:
                if picks == 0:
                    box = await pg.locator('#pick2').bounding_box(); sh = await pg.locator('#shelf').bounding_box(); hd = await pg.locator('#hand').bounding_box()
                    check('고르기 상자: 두 장 · 화면 안 · 진열대를 가리지 않음', await pg.locator('#pick2 .card').count() == 2 and box and box['x'] >= 0 and box['x'] + box['width'] <= W + 0.5 and box['y'] >= sh['y'] + sh['height'] - 2, {'box': box, 'shelf': sh, 'hand': hd})
                    await pg.wait_for_timeout(350); await pg.screenshot(path=f'{OUT}/{tag}-3pick2.jpg', type='jpeg', quality=82); await left(pg, 'pick')      # 창이 다 뜬 다음에 찍음
                await pg.locator('#pick2 .card').nth(picks % 2).click(force=True); picks += 1; await pg.wait_for_timeout(200); continue
            if v['phase'] != 'play': await pg.wait_for_timeout(120); continue
            last_label = v['label']
            mv = await pg.evaluate("() => __lc.hint ? __lc.hint() : null")
            if not mv: await pg.wait_for_timeout(150); continue
            await pg.evaluate("() => { const b = document.querySelector('#shelf .card.sel'); if (b) b.click(); document.querySelectorAll('#hand .card.sel').forEach(e => e.click()); }")
            if mv['kind'] == 'tidy': await pg.click(f'#hand .card[data-id="{mv["hand"][0]}"]', force=True)
            await pg.click(f'#shelf .card[data-id="{mv["shelf"]}"]', force=True); await pg.wait_for_timeout(90)
            if turns == 3: await pg.screenshot(path=f'{OUT}/{tag}-4turn.jpg', type='jpeg', quality=82)
            if turns in (3, 9, 15): await left(pg, 'turn')
            await pg.click('#act-' + mv['kind']); turns += 1; melds += mv['kind'] == 'meld'; await pg.wait_for_timeout(150)
        v = await pg.evaluate(V)
        check(f'끝까지: 내 턴 {turns}번 (20) · 고르기 {picks}번 · 진열대 최소 {shelf_min}장', v and (v['over'] or v['phase'] == 'over') and turns == 20 and shelf_min == 5 and picks >= 10, {'turns': turns, 'picks': picks, 'v': v and {k: v[k] for k in ('turn', 'phase', 'deck')}})
        check('마지막 턴 표시 20/20', last_label.replace(' ', '').endswith('20/20'), last_label)
        await pg.wait_for_selector('dialog[open]', timeout=8000); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'{OUT}/{tag}-5result.jpg', type='jpeg', quality=82); await left(pg, 'result')
        r = await pg.evaluate("() => { const v = __lc.view, d = document.querySelector('dialog[open]'); const b = d.getBoundingClientRect(); return { scores: v.result.scores, deck: v.seats.map(s => s.deck), hand: v.seats.map(s => s.hand), fits: b.bottom <= innerHeight + 1 && d.scrollHeight <= d.clientHeight + 2 } }")
        check('결과 창이 화면 안에 다 들어옴 · 덱 남음', r['fits'] and all(d >= 1 for d in r['deck']), r)
        t0 = time.time(); pend = 1
        while pend and time.time() - t0 < 12:
            pend = await pg.evaluate("() => [...document.querySelectorAll('dialog[open] img')].filter(x => !(x.complete && x.naturalWidth)).length"); await pg.wait_for_timeout(200)
        btn = await pg.evaluate("() => { const d = document.querySelector('dialog[open]').getBoundingClientRect(); return [...document.querySelectorAll('dialog[open] .actions button')].every(b => { const r = b.getBoundingClientRect(); return r.bottom <= d.bottom + 0.5 && r.top >= d.top; }); }")
        check(f'결과 창: 그림이 모두 뜸({time.time() - t0:.1f}초) · 단추가 창 안에 있음', not pend and btn, {'pending': pend, 'buttons_inside': btn})
        await pg.screenshot(path=f'{OUT}/{tag}-5result.jpg', type='jpeg', quality=82)
        check('오류·못 받은 파일 없음', not errs and not miss, {'errs': errs[:3], 'miss': miss[:3]})
        if LANG == 'en': check('영어 화면에 한국어가 남지 않음', not LEFT, LEFT)
        print('RESULT', sum(res), '/', len(res), tag); await b.close()
asyncio.run(main())
