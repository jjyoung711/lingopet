"""내가 붙인 직후: 점수(+N)가 먼저 보이고, 고르기 창이 뜬 뒤에는 고르는 두 장 위에 아무것도 없음 (점수 글자가 고르기 창을 가리지 않음).
usage: ui_pop_pick.py PORT OUTDIR"""
import asyncio, json, os, sys
port, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, service_workers='block', has_touch=True, is_mobile=True)
        await ctx.add_init_script("try{localStorage.setItem('lp-lang','ko');localStorage.setItem('lingopet.lingocard.tut','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{port}/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(800)
        await pg.click('#go-ai'); await pg.wait_for_timeout(300); await pg.click('#ai-2'); await pg.click('#ai-start')
        await pg.wait_for_function("() => !document.querySelector('.intro')", timeout=30000); await pg.wait_for_timeout(400); await pg.click('#act-mull')
        seen = []
        for _ in range(900):
            v = await pg.evaluate("() => { const v = __lc.view; return v && { phase: v.phase, me: v.me, cur: v.cur, busy: __lc.busy, turn: v.turn } }")
            if not v or v['phase'] == 'over' or len(seen) >= 3: break
            if v['phase'] == 'draw' and v['cur'] == v['me'] and not v['busy']:
                await pg.locator('#pick2 .card').first.click(force=True); await pg.wait_for_timeout(200); continue
            if v['phase'] == 'play' and v['cur'] == v['me'] and not v['busy']:
                mv = await pg.evaluate("() => __lc.hint ? __lc.hint() : null")
                if mv:
                    await pg.evaluate("() => { const b = document.querySelector('#shelf .card.sel'); if (b) b.click(); document.querySelectorAll('#hand .card.sel').forEach(e => e.click()); }")
                    if mv['kind'] == 'tidy': await pg.click(f'#hand .card[data-id="{mv["hand"][0]}"]', force=True)
                    await pg.click(f'#shelf .card[data-id="{mv["shelf"]}"]', force=True); await pg.wait_for_timeout(60); await pg.click('#act-' + mv['kind'])
                    if mv['kind'] == 'meld':      # 붙인 뒤 40ms마다: 점수 글자와 고르기 창이 언제 보이는지 · 창이 뜬 뒤 창 가운데의 맨 위 요소가 창 안의 것인지
                        t = []; 
                        for k in range(60):
                            s = await pg.evaluate("() => { const p = document.querySelector('#fx .pts'), b = document.querySelector('#pick2'); const open = b && !b.hidden && b.querySelector('.card'); let top = null; if (open) { const cs = [...b.querySelectorAll('.card')].map(c => { const r = c.getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!(el && b.contains(el)); }); top = cs.every(Boolean); } let over = false; if (p && open) { const a = p.getBoundingClientRect(), c = b.getBoundingClientRect(); over = !(a.right < c.left || a.left > c.right || a.bottom < c.top || a.top > c.bottom) && +getComputedStyle(p).opacity > 0.05; } return { pts: !!p, open: !!open, top, over, z: b ? getComputedStyle(b).zIndex : '' }; }")
                            t.append(s)
                            if s['open'] and not seen and not getattr(main, 'shot', 0): main.shot = 1; await pg.screenshot(path=f'{OUT}/pick-box-just-opened.jpg', type='jpeg', quality=82)      # 창이 막 뜬 순간 (점수 글자가 아직 사라지는 중)
                            await pg.wait_for_timeout(40)
                        first_pts = next((i for i, s in enumerate(t) if s['pts']), None); first_open = next((i for i, s in enumerate(t) if s['open']), None)
                        seen.append({'pts_at_ms': None if first_pts is None else first_pts * 40, 'box_at_ms': None if first_open is None else first_open * 40, 'cards_on_top_always': all(s['top'] for s in t if s['open']), 'z': t[-1]['z'], 'overlap_frames_while_open': sum(1 for s in t if s['open'] and s['over'])})
                        if len(seen) == 1: await pg.screenshot(path=f'{OUT}/pick-box-after-score-pop.jpg', type='jpeg', quality=82)
            await pg.wait_for_timeout(100)
        for s in seen: print('   ', json.dumps(s))
        ok = lambda n, c, i='': print(('OK   ' if c else 'FAIL ') + n + (('  ' + str(i)) if i != '' and not c else ''), flush=True) or bool(c)
        r = [ok(f'붙인 뒤 고르기까지 {len(seen)}번 잼', len(seen) >= 3, len(seen)),
             ok('점수(+N)가 먼저 보이고 고르기 창은 그 뒤에 뜸', all(s['pts_at_ms'] is not None and s['box_at_ms'] is not None and s['pts_at_ms'] < s['box_at_ms'] for s in seen), seen),
             ok('고르기 창이 떠 있는 동안 두 장의 한가운데 맨 위는 늘 그 카드 (점수 글자가 가리지 않음)', all(s['cards_on_top_always'] for s in seen), seen),
             ok('화면 오류 없음', not errs, errs[:2])]
        print('RESULT', sum(r), '/', len(r)); await b.close()
asyncio.run(main())
