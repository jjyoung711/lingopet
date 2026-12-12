import asyncio, sys
sys.path.insert(0, '/home/claude/hub/test')
from playwright.async_api import async_playwright
from coins import adopt, INIT
R = []
def ok(c, label, info=''): print(('PASS ' if c else 'FAIL ') + label + ('  ' + str(info) if info != '' else ''), flush=True); R.append(bool(c))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 412, 'height': 892}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('hub-sfx', JSON.stringify({on:false,vol:0}));localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1')}catch(e){}")
        await ctx.add_init_script("""window.__fk = { friends: [], board: [] };
          const q = (rows) => { const o = { in: (c, ids) => q(rows.filter((r) => ids.includes(r[c]))), eq: () => o, order: () => o, limit: () => o, then: (res, rej) => Promise.resolve({ data: rows, error: null }).then(res, rej) }; return o; };
          window.supabase = { createClient: () => ({ from: (t) => ({ select: () => q(t === 'friends' ? window.__fk.friends : t === 'board' ? window.__fk.board : []) }), rpc: async () => ({ data: [], error: null }), auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({}) }, channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel() {} }) };""")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 3, 'Bo')
        for _ in range(4):
            if await pg.locator('.tour-skip').count(): await pg.click('.tour-skip', force=True); await pg.wait_for_timeout(400)
            if await pg.locator('.pz-ok').count(): await pg.click('.pz-ok', force=True); await pg.wait_for_timeout(600)
        async def room_dot(friends, board):
            await pg.evaluate("([f, b]) => { window.__SITE = true; window.__fk.friends = f; window.__fk.board = b; window.__cloud.fake({ id: 'me' }, ''); }", [friends, board])
            await pg.click('.pr-map'); await pg.wait_for_timeout(1000)
            await pg.evaluate("() => { document.querySelector('#backBtn, .top .back, [aria-label=Back]').click(); }"); await pg.wait_for_timeout(1800)
            return await pg.evaluate("() => { const b = document.querySelector('.pr-rank'); return b ? b.classList.contains('dot') : null }")
        # 1) 신청이 없음
        d = await room_dot([], []); ok(d is False, '신청 없음 → 점 없음', d)
        # 2) 프로필 없는 사람의 신청만 있음 (목록에 안 보임) → 점 없음
        d = await room_dot([{'a': 'ghost', 'b': 'me', 'status': 'pending'}], []); ok(d is False, '목록에 안 보이는 사람의 신청 → 점 없음', d)
        # 3) 보이는 사람의 신청 → 점
        d = await room_dot([{'a': 'u1', 'b': 'me', 'status': 'pending'}], [{'user_id': 'u1'}]); ok(d is True, '목록에 보이는 사람의 신청 → 점', d)
        # 4) 내가 보낸 신청은 점 없음
        d = await room_dot([{'a': 'me', 'b': 'u1', 'status': 'pending'}], [{'user_id': 'u1'}]); ok(d is False, '내가 보낸 신청 → 점 없음', d)
        ok(not errs, '오류 없음', errs[:2])
        print('RESULT', sum(R), '/', len(R)); await b.close()
asyncio.run(main())
