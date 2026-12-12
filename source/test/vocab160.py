"""160: SNU Korean+ 4-2~8-2 (123 words) + 6 replaced pictures.
TOC order/counts, every Learn Words card picture, replaced pictures (and 거기/저기 not swapped), old units unchanged,
audio, a real Picture Game (wrong + right), every game opens, reload keeps records, Hangul 짜다, Basic 실례합니다."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from coins import adopt, bal, INIT
U = 'http://127.0.0.1:8766/index.html'
OLD = 'http://127.0.0.1:8768/index.html'
FAILS = []
def ok(c, m, x=''):
    print(('PASS ' if c else 'FAIL ') + m, '' if c and x == '' else x)
    if not c: FAILS.append(m)
EXP = [('1-1', None), ('1-2', None), ('2-1', None), ('2-2', None), ('3-1', None), ('3-2', None), ('4-1', 13), ('4-2', 14), ('5-1', 19), ('5-2', 7), ('6-1', 18), ('6-2', 22), ('7-1', 14), ('7-2', 10), ('8-1', 10), ('8-2', 9)]
REPL = {'여기': 'b37-2', '저기': 'b37-3', '거기': 'b37-4', '아르바이트하다': 'b37-6'}
T = "() => [...document.querySelectorAll('.sd-tile')].map(t => { const r = t.getBoundingClientRect(); return { id: +t.dataset.id, ch: t.dataset.ch, slot: t.classList.contains('in-slot'), x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
SL = "() => [...document.querySelectorAll('.sy-slot')].map(s => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })"
CARDS = """() => [...new Map([...document.querySelectorAll('.sw-card')].map((c) => [c.getAttribute('aria-label'), c])).values()].map(c => {
  const m = /^(\\d+) of (\\d+): (.*), (.*)$/.exec(c.getAttribute('aria-label') || ''), f = c.querySelector('.sw-art'), im = f && f.querySelector('image'), inner = f && f.querySelector('svg svg'), r = f && f.getBoundingClientRect();
  return { n: m && +m[1], of: m && +m[2], key: c.getAttribute('aria-label'), ko: m && m[3], en: m && m[4], href: im ? im.getAttribute('href') : '', vb: inner ? inner.getAttribute('viewBox') : '', fw: r ? Math.round(r.width) : 0, fh: r ? Math.round(r.height) : 0 }; })"""
TP = "() => window.__wordArt.topics().map(t => ({ id: t.id, title: t.title || t.name, words: t.words.map(w => ({ ko: w.ko, en: w.en, art: w.art })) }))"
async def main():
    W = int(sys.argv[1]) if len(sys.argv) > 1 else 390
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        # old build: the first 7 units as they were
        ctx = await b.new_context(viewport={'width': W, 'height': 844 if W > 330 else 640}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT + ";window.__voiceLog = [];")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300]))
        async def toc():
            await pg.evaluate("() => document.getElementById('btnWork').click()"); await pg.wait_for_timeout(700)
            if await pg.locator('.ja-lc.ko').count() and await pg.locator('.ja-lc.ko').is_visible(): await pg.click('.ja-lc.ko'); await pg.wait_for_timeout(700)
            await pg.click('.hub-card.vocab'); await pg.wait_for_timeout(500); await pg.click('.hub-card.book'); await pg.wait_for_timeout(700); await pg.click('.lv-card'); await pg.wait_for_timeout(800)
        async def unit(i):
            await pg.locator('.toc-card').nth(i).click(); await pg.wait_for_timeout(800)
        async def back(): await pg.click('#btnBack'); await pg.wait_for_timeout(600)
        async def learn7():
            out = []
            for i in range(7):
                await unit(i); await pg.click('.sw-mode'); await pg.wait_for_timeout(900); out.append(await pg.evaluate(CARDS)); await back(); await back()
            return out
        # old build (v11.91): units 1-1 … 4-1 as they were
        await pg.goto(OLD); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Max'); await toc(); old7 = await learn7()
        await pg.evaluate("() => localStorage.clear()")
        await pg.goto(U); await pg.wait_for_timeout(2600); await adopt(pg, 'dog', 1, 'Max')
        await toc(); new7 = await learn7()
        labs = await pg.evaluate("() => [...document.querySelectorAll('.toc-card')].map(c => c.getAttribute('aria-label'))")
        got = [l.split(' ')[1].rstrip(',') for l in labs]
        ok(got == [e[0] for e in EXP], '1. units in order 1-1 … 4-1, then 4-2 … 8-2', got)
        print('   titles:', [l.split(', ', 1)[1] for l in labs[7:]])
        await pg.screenshot(path=f'/home/claude/hub/test/shots/v160_toc_{W}.png', full_page=True)
        new = await pg.evaluate(TP)
        ok([[(c['ko'], c['en']) for c in u] for u in old7] == [[(c['ko'], c['en']) for c in u] for u in new7], '   1-1…4-1: same words, spelling, meanings and order as before', [len(u) for u in new7])
        changed = [(EXP[i][0], c['ko'], o['vb'], c['vb']) for i, (u, ou) in enumerate(zip(new7, old7)) for c, o in zip(u, ou) if (c['href'], c['vb']) != (o['href'], o['vb'])]
        ok(sorted(c[1] for c in changed) == sorted(['여기', '거기', '저기', '아르바이트하다']), '   only 여기·거기·저기·아르바이트하다 changed picture in 1-1…4-1', changed)
        # 2. Learn Words cards of every new unit
        bad = []; seen = {}; ids = []
        R = await pg.evaluate("() => window.__wordArt.rect")
        for i in range(7, 16):
            await unit(i); await pg.click('.sw-mode'); await pg.wait_for_timeout(1200)
            cards = await pg.evaluate(CARDS); seen[EXP[i][0]] = cards
            arts = {w['ko'] + '|' + w['en']: w['art'] for w in new[i]['words']}
            for c in cards:
                a = arts.get(c['ko'] + '|' + c['en'], ''); rid = a[3:] if a.startswith('wa:') else ''; ids.append(rid)
                r = R.get(rid); vb = ' '.join(str(v) for v in r[2:]) if r else '?'
                if not c['href'].startswith('wordart/b') or c['vb'] != vb or c['fw'] < 100: bad.append((EXP[i][0], c['ko'], c['href'], c['vb'], vb, c['fw']))
            if i == 13: await pg.screenshot(path=f'/home/claude/hub/test/shots/v160_7-2_{W}.png')
            await back(); await back()
        cnt = [len(seen[e[0]]) for e in EXP[7:]]
        ok(cnt == [e[1] for e in EXP[7:]] and sum(cnt) == 123, '   words per new unit 14·19·7·18·22·14·10·10·9 = 123', cnt)
        ok(not bad, '2. all 123 Learn Words cards show their own cropped picture', bad[:5])
        ok(len(set(ids)) == 123 and '' not in ids, '   123 different pictures (no word shares or lacks one)', (len(set(ids)), ids.count('')))
        sp = {k: [c['ko'] for c in v] for k, v in seen.items()}
        need = [('6-2', '유월'), ('6-2', '시월'), ('6-1', '지난주'), ('6-1', '이번 주'), ('6-1', '다음 주'), ('6-2', '사진을 찍다'), ('7-2', '테니스 치다'), ('7-2', '골프 치다'), ('5-2', '한자어 숫자'), ('6-2', '월'), ('6-2', '일')]
        ok(all(w in sp[u] for u, w in need), '   spelling/spacing as listed', [(u, w) for u, w in need if w not in sp[u]])
        src = json.load(open('/home/claude/hub/build/wordart_snu_src/vocabulary.json'))
        want = {l['unit']: [w['korean'] for w in sorted(l['items'], key=lambda x: x['order'])] for l in src['lessons']}
        ok(all(sp[u] == want[u] for u in want), '   every new unit: words in the file order, exact spelling', [u for u in want if sp[u] != want[u]])
        # 3. replaced pictures, as rendered
        rp = {}
        for i in (5, 6):
            await unit(i); await pg.click('.sw-mode'); await pg.wait_for_timeout(1200)
            for c in await pg.evaluate(CARDS):
                if c['ko'] in REPL: rp[c['ko']] = (c['href'], c['vb'])
            if i == 5: await pg.screenshot(path=f'/home/claude/hub/test/shots/v160_3-2_{W}.png')
            await back(); await back()
        exp = {k: ('wordart/b37.webp', ' '.join(str(v) for v in R[v][2:])) for k, v in REPL.items()}
        ok(rp == exp, '3. 여기·저기·거기 (3-2) and 아르바이트하다 (4-1) show the new pictures', rp)
        ok(R['b37-4'][3] > R['b37-2'][3] and R['b37-3'][2] > R['b37-2'][2] and rp['거기'][1].split()[1] != rp['저기'][1].split()[1], '   거기 = sheet cell 4 (there by you), 저기 = cell 3 (far away): not swapped', (rp['거기'][1], rp['저기'][1]))
        # 4. audio on a new card
        await unit(13); await pg.click('.sw-mode'); await pg.wait_for_timeout(900)
        await pg.evaluate("() => { window.__voiceLog.length = 0; }")
        await pg.click('.sw-go'); await pg.wait_for_timeout(2600)
        vl = await pg.evaluate("() => window.__voiceLog.map(e => e.ev + ':' + e.text + ':' + (e.src || ''))")
        first = seen['7-2'][0]['ko']
        ok(any((':' + first + ':') in x for x in vl), f'4. Learn Words plays the Korean word ({first})', vl[:6])
        await back()
        # 5. Picture Game of 7-2: one wrong move, then right
        b0 = await bal(pg)
        await pg.click('.gcard[data-game="syllable"]'); await pg.wait_for_timeout(1600)
        RD = await pg.evaluate("() => window.__round"); print('   round:', RD and (RD['game'], RD['total']))
        wrong_done = False; lens = []
        for k in range(RD['total'] + 4):
            if await pg.locator('.fin').count() and await pg.locator('.fin').is_visible(): break
            w = await pg.evaluate("() => window.__sdNow"); used = []; sl = await pg.evaluate(SL); syls = [c for c in w if '가' <= c <= '힣']; lens.append((w, len(sl), len(syls)))
            async def put1(ch, i):
                cand = [t for t in await pg.evaluate(T) if t['ch'] == ch and not t['slot'] and t['id'] not in used]
                if not cand: return False
                t = cand[0]; used.append(t['id']); sl2 = await pg.evaluate(SL)
                await pg.mouse.move(t['x'], t['y']); await pg.mouse.down(); await pg.mouse.move(sl2[i]['x'], sl2[i]['y'], steps=4); await pg.mouse.up(); await pg.wait_for_timeout(380); return True
            if not wrong_done:      # one wrong syllable in the last box first (as a student might), then the right one
                for i, ch in enumerate(syls[:-1]): await put1(ch, i)
                bad = [t for t in await pg.evaluate(T) if t['ch'] not in syls and not t['slot']]
                if bad:
                    t = bad[0]; sl2 = await pg.evaluate(SL); await pg.mouse.move(t['x'], t['y']); await pg.mouse.down(); await pg.mouse.move(sl2[len(syls) - 1]['x'], sl2[len(syls) - 1]['y'], steps=4); await pg.mouse.up(); await pg.wait_for_timeout(1300)
                    wrong_done = True
                await put1(syls[-1], len(syls) - 1)
            else:
                for i, ch in enumerate(syls): await put1(ch, i)
            for _ in range(40):
                await pg.wait_for_timeout(200)
                if (await pg.locator('.fin').count() and await pg.locator('.fin').is_visible()) or await pg.evaluate("() => window.__sdNow") != w: break
            await pg.wait_for_timeout(500)
        print('   played:', len(lens), [l[0] for l in lens], await pg.evaluate("() => [document.querySelector('#app').dataset.screen, !!document.querySelector('.fin'), (document.querySelector('.fin') || {}).className, window.__sdNow]"))
        await pg.screenshot(path=f'/home/claude/hub/test/shots/v160_game_end_{W}.png')
        ok(all(a == c for _, a, c in lens), '5. Picture Game: one slot per syllable for every word (nothing dropped)', [l for l in lens if l[1] != l[2]])
        fin = ' | '.join(x.strip() for x in (await pg.inner_text('.fin')).split('\n') if x.strip()) if await pg.locator('.fin').count() else ''
        b1 = await bal(pg); print('   end:', fin, '| coins', b0, '→', b1)
        ok(fin.startswith('Done!') and '1 wrong' in fin and 'Review your mistakes' in fin, '   played to the end; the wrong move counted and shows in Review your mistakes', fin[:160])
        ok(b1 != b0, '   coins changed by the usual game rule', (b0, b1))
        S = await pg.evaluate("() => JSON.stringify(JSON.parse(localStorage.getItem('korean-study-guest-v1'))).match(/7-2:[^\\\\\"]+/g) || []")
        # 6. every game of a new unit opens
        await toc(); await unit(15)
        games = await pg.evaluate("() => [...document.querySelectorAll('.gcard')].map(g => g.dataset.game + '/' + (g.dataset.kind || ''))")
        opened = []
        for gi, g in enumerate(games):
            e0 = len(errs); await pg.locator('.gcard').nth(gi).click(); await pg.wait_for_timeout(1500)
            scr = await pg.evaluate("() => document.querySelector('#app').dataset.screen"); opened.append((g, scr, len(errs) == e0))
            await back()
            if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'modes': await toc(); await unit(15)
        ok(all(o[2] and o[1] != 'modes' for o in opened), f'6. all {len(games)} games of 8-2 open without errors', opened)
        # 7. reload → 7-2 records kept, 4-1 still 13 words
        await pg.reload(); await pg.wait_for_timeout(2800)
        S2 = await pg.evaluate("() => JSON.stringify(JSON.parse(localStorage.getItem('korean-study-guest-v1'))).match(/7-2:[^\\\\\"]+/g) || []")
        ok(len(S) > 0 and set(S) <= set(S2), '7. 7-2 study records saved and kept after reload', (len(S), len(S2), S[:3]))
        await toc(); await unit(6); await pg.click('.sw-mode'); await pg.wait_for_timeout(900)
        n41 = len(await pg.evaluate(CARDS)); ok(n41 == 13, '   4-1 still opens with its 13 words', n41)
        # 8. data checks: Hangul 짜다, Basic 실례합니다, recordings
        hz = await pg.evaluate("() => WordArt.idOf({ ko: '짜다', en: 'salty' })"); ok(hz == 'b37-1', '8. Hangul 짜다 (salty) uses the new salty picture', hz)
        be = await pg.evaluate("() => window.__wordArt.basic().filter(e => /be07r/.test(e.img)).map(e => e.ko + ' ' + e.img + ' ' + e.wh)")
        ok(be and len(be) >= 1, '   실례합니다 card uses basic/be07r.webp', be)
        norec = await pg.evaluate("() => window.__wordArt.topics().slice(7).flatMap(t => t.words.filter(w => !window.__wordArt.rec(w.ko)).map(w => t.id + ' ' + w.ko))")
        print('   new words without a teacher recording (phone voice):', len(norec), 'of 123')
        json.dump(norec, open('/home/claude/hub/test/shots/v160_norec.json', 'w'), ensure_ascii=False)
        ok(not errs, 'no errors', errs)
        print('FAILS:', FAILS)
        await b.close()
asyncio.run(main())
