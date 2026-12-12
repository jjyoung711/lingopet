import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
FR = """(seed)=>{let h=2166136261;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return((h^(h>>>16))>>>0)/4294967296}"""
BAL = "() => window.__pet.S.coins.balance"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 900; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 90; S.dog.water = 90;")
        await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); }""")
        await pg.reload(); await pg.wait_for_timeout(1800)
        for dest, kinds in (('beach', ['bottle', 'crab']), ('camp', ['star'])):
            vid = await pg.evaluate("([FR, d]) => { const f = eval(FR); for (let i = 0; i < 400; i++) { const id = 'vt' + d + i; if (f('picnic:discovery:v1:' + id + ':bottle') < 0.10) return id; } }", [FR, dest])
            await pg.evaluate("() => { try { window.__pet.picnicEnd(window.__pet.picnicNow().id); } catch (e) {} }"); await pg.wait_for_timeout(500)
            r = await pg.evaluate(f"() => JSON.stringify(window.__picnic.go('{dest}'))"); print(dest, 'go', r)
            # 이 방문의 id를 병이 나오는 값으로, 시작 시각을 10초 전으로 (꽃게·별똥별이 곧 지나가게)
            await pg.evaluate("([vid]) => { const v = window.__pet.S.picnic.visit; v.id = vid; v.from = window.__pet.now() - 10000; }", [vid])
            await pg.wait_for_timeout(3000)
            print('visit', await pg.evaluate("() => JSON.stringify(window.__pet.picnicNow())"))
            await pg.screenshot(path=f'/tmp/nat_{dest}0.png')
            for k in kinds:
                got = None
                for i in range(40):
                    n = await pg.evaluate("(k) => !!document.querySelector('[data-picnic-event=\"' + k + '\"]')", k)
                    if n: got = i; break
                    await pg.wait_for_timeout(500)
                print(dest, k, 'appeared after', None if got is None else got * 0.5, 's')
                if got is None: continue
                await pg.wait_for_timeout(700); await pg.screenshot(path=f'/tmp/nat_{dest}_{k}.png')
                bal0 = await pg.evaluate(BAL)
                for rep in range(2):   # 두 번 눌러도 한 번만
                    try: await pg.click(f'[data-picnic-event="{k}"]', timeout=3000, force=True)
                    except Exception as e: print('click fail', str(e)[:100])
                    await pg.wait_for_timeout(300)
                await pg.wait_for_timeout(600)
                print(dest, k, 'balance', bal0, '->', await pg.evaluate(BAL), 'note:', await pg.evaluate("() => (document.querySelector('.lp-picnic-note')||{}).innerText"))
                await pg.screenshot(path=f'/tmp/nat_{dest}_{k}_after.png')
            print('errs', errs[:3])
            await pg.evaluate("() => document.querySelector('#btnBack') && document.querySelector('#btnBack').click()"); await pg.wait_for_timeout(1200)
        await b.close()
asyncio.run(main())
