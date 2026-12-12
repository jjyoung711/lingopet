"""피크닉 새 기능 확인: 친구 캠핑장 불꽃 · 의자 가림 · 텐트 잠 · 꽃게 말풍선 · 기러기 똥 · 돌조각 · 새집 새 · 감자 아이콘 숫자. 사이트 8766 필요."""
import asyncio, sys, re
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
res = []
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)) if info != '' else ''), flush=True)
FR = """(seed)=>{let h=2166136261;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return((h^(h>>>16))>>>0)/4294967296}"""
BAL = "() => window.__pet.S.coins.balance"
async def go(pg, dest):
    await pg.evaluate("() => { try { window.__pet.picnicEnd(window.__pet.picnicNow().id); } catch (e) {} }"); await pg.wait_for_timeout(400)
    return await pg.evaluate(f"() => JSON.stringify(window.__picnic.go('{dest}'))")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 5000; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90;")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        P = "window.__pet"
        for id in ('camp.red.chair', 'camp.red.tent', 'yard.basic.statue', 'yard.basic.birdhouse'):
            r = await pg.evaluate(f"() => {{ const a = {P}.picnicBuy('{id}', 'op-{id}'); const b = {P}.picnicPlace('{id}'); return JSON.stringify([a && a.ok, b]); }}")
            print('buy/place', id, r)
        # ── 캠핑장: 의자 뒤에 숨어 있던 펫이 보이는 자리로 · 텐트 낮잠
        it = await pg.evaluate(f"() => JSON.stringify({P}.S.picnic.scene.camp.items)"); print('camp items', it)
        import json; items = json.loads(it); cx, cy = items['camp.red.chair']['x'], items['camp.red.chair']['y']
        await pg.evaluate(f"() => {P}.spot('camp', [{cx}, {max(0.3, cy - 0.04)}])")
        print('go camp', await go(pg, 'camp')); await pg.wait_for_timeout(1500)
        ov = await pg.evaluate("""() => { const pe = document.querySelector('.pk-pet'), ce = document.querySelector('.pk-it[data-id="camp.red.chair"]'); const a = pe.getBoundingClientRect(), c = ce.getBoundingClientRect(); const ox = Math.max(0, Math.min(a.right, c.right) - Math.max(a.left, c.left)), oy = Math.max(0, Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top)); return { cover: ox * oy / (a.width * a.height), pz: +pe.style.zIndex, cz: +ce.style.zIndex }; }""")
        check('의자 뒤에 있어도 가려지지 않는 자리로', not (ov['cz'] > ov['pz'] and ov['cover'] > 0.35), ov)
        await pg.screenshot(path='/tmp/fv/camp_chair.png')
        await pg.locator('.pk-hit[data-id="camp.red.tent"]').click(force=True); await pg.wait_for_timeout(5500)
        sl = await pg.evaluate("() => ({ slp: !!document.querySelector('.pk-slp'), cls: document.querySelector('.pk-pet').classList.contains('pk-asleep'), zz: !document.querySelector('.pk-zz').hidden })")
        check('텐트에 들어가면 자는 그림', sl['slp'] and sl['cls'], sl)
        await pg.screenshot(path='/tmp/fv/camp_sleep.png')
        await pg.locator('.pk-hit[data-id="camp.red.chair"]').click(force=True); await pg.wait_for_timeout(1500)
        check('깨면 자는 그림이 사라짐', await pg.evaluate("() => !document.querySelector('.pk-slp') && !document.querySelector('.pk-pet').classList.contains('pk-asleep')"))
        # ── 바닷가: 꽃게 말풍선 · 기러기 똥
        vid = await pg.evaluate("([FR]) => { const f = eval(FR); for (let i = 0; i < 400; i++) { const id = 'vtb' + i; if (f('picnic:discovery:v1:' + id + ':bottle') >= 0.10) return id; } }", [FR])
        print('go beach', await go(pg, 'beach'))
        await pg.evaluate("([vid]) => { const v = window.__pet.S.picnic.visit; v.id = vid; v.from = window.__pet.now() - 10000; }", [vid])
        got = None
        for i in range(60):
            if await pg.evaluate("() => !!document.querySelector('[data-picnic-event=\"crab\"]')"): got = i; break
            await pg.wait_for_timeout(500)
        check('꽃게가 나옴', got is not None, got)
        if got is not None:
            await pg.wait_for_timeout(600)
            bb = await pg.evaluate("() => { const e = document.querySelector('[data-picnic-event=\"crab\"] .pk-cbb'); return e ? e.textContent.trim() : null; }")
            check('꽃게 머리 위 말풍선 "10"', bb == '10', bb)
            await pg.screenshot(path='/tmp/fv/crab_bubble.png')
            b0 = await pg.evaluate(BAL); await pg.click('[data-picnic-event="crab"]', force=True, timeout=3000); await pg.wait_for_timeout(900)
            b1 = await pg.evaluate(BAL)
            check('꽃게 누르면 +10코인', b1 - b0 == 10, (b0, b1))
            check('안내 문구 없음', await pg.locator('.lp-picnic-note').count() == 0)
        got = None
        for i in range(120):
            if await pg.evaluate("() => !!document.querySelector('.pk-geese')"): got = i; break
            await pg.wait_for_timeout(500)
        check('기러기 무리가 지나감', got is not None, got)
        if got is not None:
            await pg.wait_for_timeout(1200); await pg.screenshot(path='/tmp/fv/goose_fly.png')
            ok = False
            for i in range(20):
                if await pg.evaluate("() => { const e = document.querySelector('[data-picnic-event=\"goose\"]'); return !!e && getComputedStyle(e).display !== 'none'; }"): ok = True; break
                await pg.wait_for_timeout(250)
            check('똥이 떨어짐', ok)
            await pg.wait_for_timeout(2200); await pg.screenshot(path='/tmp/fv/goose_poop.png')
            b0 = await pg.evaluate(BAL); await pg.click('[data-picnic-event="goose"]', force=True, timeout=3000); await pg.wait_for_timeout(900)
            check('똥 주우면 +10코인', await pg.evaluate(BAL) - b0 == 10, (b0, await pg.evaluate(BAL)))
            check('안내 문구 없음(똥)', await pg.locator('.lp-picnic-note').count() == 0)
        # ── 마당: 돌조각 · 새집 새
        print('go yard', await go(pg, 'yard')); await pg.wait_for_timeout(1500)
        l0 = await pg.evaluate("() => document.querySelector('.pk-it[data-id=\"yard.basic.statue\"]').getBoundingClientRect().left")
        await pg.locator('.pk-hit[data-id="yard.basic.statue"]').click(force=True); await pg.wait_for_timeout(170)
        l1 = await pg.evaluate("() => document.querySelector('.pk-it[data-id=\"yard.basic.statue\"]').getBoundingClientRect().left")
        await pg.wait_for_timeout(600)
        l2 = await pg.evaluate("() => document.querySelector('.pk-it[data-id=\"yard.basic.statue\"]').getBoundingClientRect().left")
        check('조각상 톡: 옆으로 안 움직임', abs(l1 - l0) < 3 and abs(l2 - l0) < 1, (l0, l1, l2))
        await pg.locator('.pk-hit[data-id="yard.basic.birdhouse"]').click(force=True)
        got = None
        for i in range(60):
            if await pg.evaluate("() => { const e = document.querySelector('.pk-cbb.sep'); return !!e && e.style.visibility === 'visible'; }"): got = i; break
            await pg.wait_for_timeout(300)
        check('참새 머리 위 20코인 말풍선', got is not None, got)
        if got is not None:
            txt = await pg.evaluate("() => document.querySelector('.pk-cbb.sep').textContent.trim()"); check('말풍선 숫자 20', txt == '20', txt)
            await pg.screenshot(path='/tmp/fv/bird_bubble.png')
            b0 = await pg.evaluate(BAL); await pg.evaluate("() => document.querySelector('.pk-cbb.sep').click()"); await pg.wait_for_timeout(900)
            check('참새 누르면 +20코인', await pg.evaluate(BAL) - b0 == 20, (b0, await pg.evaluate(BAL)))
        # ── 친구 캠핑장: 불꽃
        await pg.evaluate("() => { try { window.__pet.picnicEnd(window.__pet.picnicNow().id); } catch (e) {} }"); await pg.wait_for_timeout(300)
        await pg.evaluate("() => window.__picnic.friend({ camp: { 'camp.default.campfire': [0.5, 0.72] } }, 'camp')"); await pg.wait_for_timeout(1500)
        check('친구 캠핑장에 불꽃 캔버스', await pg.locator('canvas[data-picnic-fx="fire"]').count() == 1)
        await pg.screenshot(path='/tmp/fv/friend_camp_fire.png')
        # ── 방: 감자 아이콘 숫자
        await pg.evaluate("() => { try { document.querySelector('#btnBack').click(); } catch (e) {} }"); await pg.wait_for_timeout(1500)
        check('오류 없음', not errs, errs[:3])
        print('RESULT', sum(res), '/', len(res)); await b.close()
asyncio.run(main())
