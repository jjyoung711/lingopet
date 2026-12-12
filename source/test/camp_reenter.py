import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
FR = """(seed)=>{let h=2166136261;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return((h^(h>>>16))>>>0)/4294967296}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 900; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90;")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        vid = await pg.evaluate("([FR]) => { const f = eval(FR); for (let i = 0; i < 400; i++) { const id = 'vr' + i; if (f('picnic:discovery:v1:' + id + ':bottle') < 0.10) return id; } }", [FR])
        await pg.evaluate("() => JSON.stringify(window.__picnic.go('beach'))")
        await pg.evaluate("([vid]) => { const v = window.__pet.S.picnic.visit; v.id = vid; v.from = window.__pet.now() - 3000; }", [vid]); await pg.wait_for_timeout(2500)
        bal0 = await pg.evaluate("() => window.__pet.S.coins.balance")
        await pg.click('[data-picnic-event="bottle"]', force=True, timeout=4000); await pg.wait_for_timeout(700)
        bal1 = await pg.evaluate("() => window.__pet.S.coins.balance"); print('bottle', bal0, '->', bal1)
        # 뒤로 갔다가 같은 피크닉을 다시 보기
        await pg.evaluate("() => document.querySelector('#btnBack').click()"); await pg.wait_for_timeout(1200)
        print('visit still', await pg.evaluate("() => !!window.__pet.picnicNow()"))
        await pg.evaluate("() => { const v = window.__pet.picnicNow(); window.__picnic.Picker && 0; }")
        # 같은 방문 다시 보기 = Scene.mount (go는 새 방문을 만들려 하므로 busy → 다시 열기 버튼 경로)
        r = await pg.evaluate("() => JSON.stringify(window.__picnic.go('beach'))"); print('re-go', r[:120])
        await pg.wait_for_timeout(2500)
        print('bottle present after reenter', await pg.evaluate("() => !!document.querySelector('[data-picnic-event=\"bottle\"]')"), 'balance', await pg.evaluate("() => window.__pet.S.coins.balance"))
        # 모닥불 보관 → 불꽃·소리 정리 (camp)
        await pg.evaluate("() => { window.__pet.picnicEnd(window.__pet.picnicNow().id); }"); await pg.wait_for_timeout(500)
        await pg.evaluate("() => JSON.stringify(window.__picnic.go('camp'))"); await pg.wait_for_timeout(2500)
        fx = "() => [...document.querySelectorAll('[data-picnic-fx]')].map(n => n.dataset.picnicFx).join(',')"
        print('camp fx', await pg.evaluate(fx))
        print('store', await pg.evaluate("() => JSON.stringify(window.__pet.picnicStore('camp.default.campfire'))"))
        await pg.wait_for_timeout(1500); print('camp fx after store', await pg.evaluate(fx))
        print('errs', errs[:4])
        await b.close()
asyncio.run(main())
