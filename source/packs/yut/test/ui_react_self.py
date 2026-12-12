import asyncio, json
from playwright.async_api import async_playwright
H = """<!doctype html><html><body style="margin:0"><iframe id="a" src="/yut/game/index.html?host=1" style="width:390px;height:800px;border:0"></iframe>
<script>
window.__sent = [];
window.LingoPetYut = { channel: async (name, opts) => { const h = {}; const ch = { on(t, f, cb) { window.__cb = cb; return ch; }, subscribe() { return ch; }, send(m) { window.__sent.push(m); return Promise.resolve('ok'); } }; return ch; }, dropChannel() {}, authenticated: () => true, apiBase: '' };
</script></body></html>"""
STATE = """async () => {
  const R = await import('/yut/game/rules.mjs');
  const ids = ['A', 'B'], st = R.createGame(ids.map((id, i) => ({ id, name: id, pet: 'maltese' })), TURN); st.revision = SERIAL;
  window.__yut.feed({ connected: true, self: { id: 'A', name: 'A', pet: 'maltese' }, friends: [], invites: [], room: { id: 'R1', hostId: 'A', status: 'playing', members: ids.map(i => ({ id: i, name: i, pet: 'maltese', online: true })), pending: [], state: st, lastThrow: null, reward: null }, serial: SERIAL, mode: 'host' });
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 820})
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route('**/harness_t.html', lambda r: r.fulfill(status=200, content_type='text/html', body=H))
        await pg.goto('http://127.0.0.1:8766/harness_t.html'); await pg.wait_for_timeout(1500)
        f = [x for x in pg.frames if 'yut/game' in x.url][0]
        await f.evaluate(STATE.replace('TURN', '0').replace('SERIAL', '1')); await pg.wait_for_timeout(1500)
        btns = await f.evaluate("() => [...document.querySelectorAll('#react button')].map(b => b.textContent)")
        print('버튼', btns, 'hidden', await f.evaluate("() => document.querySelector('#react').hidden"))
        box = await f.evaluate("() => { const r = document.querySelector('#react').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }")
        print('react box', box)
        # 5번 연타 (pointerdown) — 0.06초 간격
        import time
        t0 = time.time()
        for i in range(5):
            await f.dispatch_event('#react button[data-k="dd"]', 'pointerdown'); await pg.wait_for_timeout(60)
        n = await f.evaluate("() => document.querySelectorAll('.bub').length"); sent = await pg.evaluate("() => window.__sent.length")
        print('5연타 → 내 화면 말풍선', n, '보낸 수', sent, '걸린 시간 %.2f' % (time.time() - t0))
        await f.dispatch_event('#react button[data-k="jb"]', 'pointerdown'); await pg.wait_for_timeout(100)
        print('6번째', await f.evaluate("() => document.querySelectorAll('.bub').length"), await pg.evaluate("() => window.__sent.length"), 'spent', await f.evaluate("() => document.querySelector('#react').classList.contains('spent')"))
        await pg.screenshot(path='/tmp/rt/yut_react2.png')
        # 차례 바뀌면 다시 5번
        await f.evaluate(STATE.replace('TURN', '1').replace('SERIAL', '2')); await pg.wait_for_timeout(800)
        print('차례 바뀜 → spent', await f.evaluate("() => document.querySelector('#react').classList.contains('spent')"))
        await f.dispatch_event('#react button[data-k="bl"]', 'pointerdown'); await pg.wait_for_timeout(100)
        print('새 차례 첫 연타 보낸 수', await pg.evaluate("() => window.__sent.length"))
        # 상대가 보낸 것
        await pg.evaluate("() => window.__cb({ payload: { k: 'dd', from: 'B' } })"); await pg.wait_for_timeout(200)
        print('상대 말풍선', await f.evaluate("() => [...document.querySelectorAll('.bub')].map(b => b.textContent + (b.style.getPropertyValue('--c')))"))
        await pg.wait_for_timeout(2300)
        print('사라짐', await f.evaluate("() => document.querySelectorAll('.bub').length"), errs[:2])
        await b.close()
asyncio.run(main())
