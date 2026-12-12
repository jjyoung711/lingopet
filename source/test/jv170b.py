"""170: Japanese Vocabulary — answers (forms vs readings, small っ, long ー, romaji/digits), 十 by set, separate records by id, real Kana/Picture games, weekday Word Connect board, all 135 images."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
U = 'http://127.0.0.1:8766/index.html'
FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
SCR = "() => document.getElementById('app').dataset.screen"
CASES = [('ja.places.school', '学校', True), ('ja.places.school', 'がっこう', True), ('ja.places.school', 'ガッコウ', True), ('ja.places.school', 'がこう', False), ('ja.places.school', 'gakkou', False),
         ('ja.places.supermarket', 'スーパー', True), ('ja.places.supermarket', 'すうぱあ', False), ('ja.places.supermarket', 'ｽｰﾊﾟｰ', True), ('ja.places.cafe', 'カフェ', True),
         ('ja.numbers-sino.4', 'し', True), ('ja.numbers-sino.4', 'よん', True), ('ja.numbers-sino.4', '四', True), ('ja.numbers-sino.4', '4', False), ('ja.numbers-sino.7', 'なな', True), ('ja.numbers-sino.9', 'く', True), ('ja.numbers-sino.0', 'ゼロ', True),
         ('ja.numbers-native.10', 'とお', True), ('ja.numbers-native.10', 'じゅう', False), ('ja.numbers-sino.10', 'じゅう', True), ('ja.numbers-sino.10', 'とお', False),
         ('ja.numbers-sino.2', 'に', True), ('ja.numbers-native.2', 'に', False), ('ja.counter-ko.2', 'ふたつ', False), ('ja.counter-nin.2', 'ふたり', True), ('ja.counter-nin.2', 'ににん', False),
         ('ja.counter-ko.10', 'じゅっこ', True), ('ja.counter-ko.10', 'じっこ', True), ('ja.counter-ko.10', '10個', True), ('ja.counter-ko.10', '10', False), ('ja.counter-ko.6', 'ろくこ', False),
         ('ja.counter-nin.4', 'よにん', True), ('ja.counter-nin.4', 'よんにん', False), ('ja.counter-nin.14', 'じゅうよにん', True), ('ja.counter-nin.11', 'じゅういちにん', True), ('ja.counter-nin.1', 'いちにん', False),
         ('ja.counter-ko.1', 'いっこ', True), ('ja.counter-ko.1', 'いちこ', False)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + ";window.__voiceLog = [];")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
        await pg.goto(U); await pg.wait_for_timeout(2400); await adopt(pg, 'dog', 1, 'Max'); await pg.wait_for_timeout(600)
        # 1. answers
        res = await pg.evaluate("(cs) => { const J = window.__jv; J.ensure(); return cs.map(([id, v, e]) => { const x = J.D.words.find((w) => w.id === id); const w = J.topic(x.deck).words.find((o) => o.key === id); return [id, v, e, J.typedOk(w, v)]; }); }", CASES)
        bad = [r for r in res if r[2] != r[3]]
        ok(not bad, f'1. typed answers: {len(res)} cases (forms vs readings, small っ, ー, half-width, romaji/digits refused, 二·二つ·二個·二人, 十)', bad)
        # 2. 十 sound by set
        t = await pg.evaluate("() => { const J = window.__jv; J.use(J.topic('numbers-sino')); const a = J.tts('十'); J.use(J.topic('numbers-native')); const b = J.tts('十'); J.use(J.topic('counter-nin')); return [a, b, J.tts('四人'), J.tts('十四人')]; }")
        ok(t == ['じゅう', 'とお', 'よにん', 'じゅうよにん'], '2. 十 = じゅう (Sino) / とお (Native); 四人 よにん, 十四人 じゅうよにん', t)
        # 3. pictures
        imgs = await pg.evaluate("() => window.__jv.D.words.flatMap((w) => w.img)")
        codes = await pg.evaluate("async (xs) => { const out = []; for (const x of xs) { const r = await fetch(x); out.push(r.status); } return out; }", imgs)
        ok(len(imgs) == 135 and all(c == 200 for c in codes) and len(await pg.evaluate("() => window.__jv.D.words")) == 127, '3. 127 ids and 135 pictures all load', (len(imgs), [x for x, c in zip(imgs, codes) if c != 200][:3]))
        wd = await pg.evaluate("() => window.__jv.D.words.filter((w) => w.deck === 'weekdays').map((w) => [w.written, w.img.length])")
        ok([x[0] for x in wd] == ['月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日', '日曜日'] and [x[1] for x in wd] == [3, 2, 2, 2, 2, 2, 2], '   weekdays Monday→Sunday, Monday 3 pictures, others 2', wd)
        # 4. Kana Game, real play: Places (学校 etc.)
        async def deck(cat_i, sub_i=None):
            await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
            if await pg.locator('.ja-lc.ja').count(): await pg.click('.ja-lc.ja'); await pg.wait_for_timeout(700)
            await pg.click('.ja-voc'); await pg.wait_for_timeout(700); await pg.locator('.toc-card').nth(cat_i).click(); await pg.wait_for_timeout(700)
            if sub_i is not None: await pg.locator('.toc-card').nth(sub_i).click(); await pg.wait_for_timeout(700)
        await deck(3)
        b0 = await bal(pg)
        await pg.click('.gcard[data-game="merge"]'); await pg.wait_for_timeout(1500)
        plays = []
        for q in range(3):
            st = await pg.evaluate("() => ({ blocks: [...document.querySelectorAll('.mg-block')].map((b) => [b.dataset.s, b.querySelector('.glyph').textContent]), tiles: [...document.querySelectorAll('.jamo')].map((t) => t.querySelector('.g').textContent) })")
            plays.append(st)
            # drag the needed tiles block by block
            for k, (s, shown) in enumerate(st['blocks']):
                need = await pg.evaluate("(s) => { const J = window.__jv, p = J.partsOf(s); return p.add; }", s)
                for ch in need:
                    tl = await pg.evaluate("(ch) => { const t = [...document.querySelectorAll('.jamo')].find((x) => x.querySelector('.g').textContent === ch && !x.classList.contains('used') && x.style.visibility !== 'hidden'); if (!t) return null; const r = t.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }", ch)
                    bk = await pg.evaluate("(k) => { const r = document.querySelectorAll('.mg-block')[k].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }", k)
                    if not tl: continue
                    await pg.mouse.move(*tl); await pg.mouse.down(); await pg.mouse.move(*bk, steps=5); await pg.mouse.up(); await pg.wait_for_timeout(450)
            await pg.wait_for_timeout(900)
            done = await pg.evaluate("() => [...document.querySelectorAll('.mg-block')].map((b) => b.querySelector('.glyph').textContent).join('')")
            plays[-1]['done'] = done
            await pg.wait_for_timeout(4200)
        print('   kana game:', [(''.join(x[0] for x in pl['blocks']), [x[1] for x in pl['blocks']], pl['tiles'], pl['done']) for pl in plays])
        ok(all(pl['done'] == ''.join(x[0] for x in pl['blocks']) for pl in plays), '4. Kana Game: blocks built from kana tiles (か+゛ → が, き+ょ → きょ, plain kana as one tile)')
        b1 = await bal(pg); ok(b1 > b0, '   right answers paid coins as in Korean', (b0, b1))
        await pg.screenshot(path='/home/claude/hub/test/shots/jv_kana_play.png')
        # 5. records by id
        srs = await pg.evaluate("() => Object.keys(JSON.parse(localStorage.getItem('korean-study-guest-v1')).srs ? JSON.parse(localStorage.getItem('korean-study-guest-v1')).srs.words || {} : {})")
        ok(srs and all(k.startswith('ja:ja.places.') for k in srs), '5. records saved by fixed id (ja:ja.places.…)', srs[:4])
        # 6. weekday Word Connect: 8 pairs incl. one weekday twice; clear the board
        await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        if await pg.evaluate(SCR) != 'jv-modes': await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        await deck(5)
        await pg.click('.gcard[data-game="connect"]'); await pg.wait_for_timeout(3600)
        cards = await pg.evaluate("() => [...document.querySelectorAll('.wc-card')].map((c) => c.dataset.w)")
        from collections import Counter
        cnt = Counter(cards)
        ok(len(cards) == 16 and len(cnt) == 7 and sorted(cnt.values()) == [2, 2, 2, 2, 2, 2, 4], '6. weekdays Word Connect: 16 cards = 7 weekdays + one weekday twice', dict(cnt))
        b2 = await bal(pg)
        for w in cnt:
            idx = [i for i, c in enumerate(cards) if c == w]
            for a, z in zip(idx[0::2], idx[1::2]):
                for i in (a, z):
                    await pg.locator('.wc-card').nth(i).click(); await pg.wait_for_timeout(260)
                await pg.wait_for_timeout(700)
        await pg.wait_for_timeout(2500)
        fin = await pg.evaluate("() => (document.querySelector('.fin') || {}).innerText || document.querySelector('.wc-left, .wc').innerText.slice(0, 120)")
        b3 = await bal(pg)
        print('   connect end:', fin.replace('\n', ' | ')[:160], '| coins', b2, '→', b3)
        ok(b3 >= b2 + 8, '   board cleared: 8 pairs, +1 per pair', (b2, b3))
        await pg.screenshot(path='/home/claude/hub/test/shots/jv_connect_done.png')
        ok(not errs, 'no errors', errs[:3])
        print('FAILS:', FAILS); await b.close()
asyncio.run(main())
