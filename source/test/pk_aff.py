import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, st, ok
PORT = sys.argv[1] if len(sys.argv) > 1 else '8766'; DEST = sys.argv[2] if len(sys.argv) > 2 else 'yard'
OWN = {'yard': ['yard.basic.swing', 'yard.basic.trampoline', 'yard.basic.slide', 'yard.basic.statue'], 'beach': ['beach.black.chair', 'beach.black.mat', 'beach.black.parasol'], 'camp': ['camp.black.chair', 'camp.black.tent']}[DEST]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT + " try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone=true; S.dog.at=Date.now(); S.dog.petClean=90; S.dog.food=90; S.dog.water=90; S.dog.aff=40; S.picnic=S.picnic||{v:1,own:{},scene:{},visit:null,log:[]}; " + "".join(f"S.picnic.own['{i}']=Date.now(); (S.picnic.scene['{DEST}'] = S.picnic.scene['{DEST}'] || {{items:{{}}}}).items['{i}'] = {{x:{0.2+0.2*k}, y:0.8}};" for k, i in enumerate(OWN)))
        await pg.reload(); await pg.wait_for_timeout(1000)
        for _ in range(3):
            await pg.evaluate("() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); }"); await pg.wait_for_timeout(200)
        await pg.evaluate("() => document.getElementById('btnMe').click()"); await pg.wait_for_timeout(1500)
        await pg.click('.rm-ent.front'); await pg.wait_for_timeout(600); await pg.click('.pr-dmenu .dm-b[data-k="picnic"]'); await pg.wait_for_timeout(700)
        idx = {'yard': 0, 'beach': 1, 'camp': 2}[DEST]
        await pg.click(f'.pk-dots button[data-k="{idx}"]'); await pg.wait_for_timeout(500); await pg.click('.pk-go'); await pg.wait_for_timeout(3500)
        items = await pg.eval_on_selector_all('.pk-it[data-id]', 'els => els.map(e => e.dataset.id)'); print('scene items', items)
        async def aff():
            S = await st(pg); return round(S['dog']['aff'], 1), S['dog'].get('pkAff')
        print('start', await aff())
        taps = [i for i in items if any(k in i for k in ('swing', 'trampoline', 'slide', 'chair', 'mat', 'tent', 'parasol', 'statue'))]
        for n, iid in enumerate(taps * 2):
            await pg.locator(f'.pk-it[data-id="{iid}"]').first.click(force=True); await pg.wait_for_timeout(7500)
            print(n, iid, await aff())
        await pg.screenshot(path=f'/tmp/pk_{DEST}.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())
