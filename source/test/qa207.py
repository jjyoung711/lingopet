"""207·208단계 확인: 세로 XP 막대 · 퀘스트 단추·창·완료(+1 XP) · 앨범 단추·화면·카드 크게 보기·7일째 카드"""
import asyncio, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod, room
SHOT = '/home/claude/hub/test/shots/q207_'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append((str(e) + ' @ ' + (e.stack or ''))[:400]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1000); await pg.mouse.click(5, 300)
        await adopt(pg, 'dog', 1, 'Bebe')
        await mod(pg, "S.tutorialDone = true; S.dog.at = Date.now(); S.dog.petClean = 90; S.dog.food = 70; S.dog.water = 60; S.dog.aff = 80; const now = Date.now(); S.dog.xp = { v: 40, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 };")
        await room(pg); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=SHOT + 'room.png')
        print('quests', await pg.evaluate("() => __quest.list().map(q => q.id + ' | ' + q.t + ' | ' + q.n)"))
        await pg.click('.quest-cta'); await pg.wait_for_timeout(600); await pg.screenshot(path=SHOT + 'panel.png')
        await pg.click('.qs-x'); await pg.wait_for_timeout(400)
        # 퀘스트 하나 끝내기: 목록의 첫 퀘스트에 맞는 신호를 보냄
        info = await pg.evaluate("""() => { const q = __quest.list()[0]; const d = __quest.defOf(q.id); const ev = { hg: { k: 'right', game: 'hg-write' } };
            const tries = [{ k: 'lesson', u: 'intro', a: 'x' }, { k: 'lesson', u: 'type', a: 'x' }, { k: 'lesson', u: 'vowels', a: 'sounds' }, { k: 'right', game: 'hg-write' }, { k: 'right', game: 'hg-sounds' }, { k: 'right', game: 'hg-letter' }, { k: 'done', game: 'hg-word' }, { k: 'right', game: 'hg-swipe' },
              { k: 'right', game: 'be-swipe' }, { k: 'right', game: 'be-match' }, { k: 'right', game: 'be-say' }, { k: 'right', game: 'conj' }, { k: 'done', game: 'conj' }, { k: 'right', game: 'merge', evt: 'snu:merge:1-1:x:s:1:r' }];
            const m = /^u:([^:]+):(.+)$/.exec(q.id); if (m) { const g = m[2] === 'any' ? 'syllable' : m[2]; tries.unshift({ k: ['connect', 'beat'].includes(g) ? 'done' : 'right', game: g, evt: `${g}:${m[1]}:x:r`, why: '' }); }
            const e = tries.find(t => { try { return d.m(t); } catch (er) { return false; } }); return { q: q.id, n: q.n, e }; }""")
        print('first quest', info)
        x0 = await pg.evaluate("() => Pet.xp().v") if False else None
        for k in range(info['n']): await pg.evaluate("(e) => Pet.studyEv(e)", info['e']) if False else await pg.evaluate("(e) => window.dispatchEvent(new CustomEvent('study-ev', { detail: e }))", info['e'])
        await pg.wait_for_timeout(700); await pg.screenshot(path=SHOT + 'toast.png')
        print('after', await pg.evaluate("() => ({ left: __quest.left(), xp: document.querySelector('.pr-xp .xn').textContent, badge: document.querySelector('.qs-badge').textContent })"))
        # 앨범: 카드 5장 + 반짝이 테스트용 13장째
        await mod(pg, "for (let i = 0; i < 5; i++) __album.add(S, Date.now() - i * 864e5 * 7);")
        await room(pg); await pg.wait_for_timeout(1200)
        await pg.click('.album-cta'); await pg.wait_for_timeout(1500); await pg.screenshot(path=SHOT + 'album.png', full_page=True)
        await pg.click('.al-slot.full >> nth=1'); await pg.wait_for_timeout(700); await pg.screenshot(path=SHOT + 'zoom.png')
        await pg.click('.pz-ok'); await pg.wait_for_timeout(400)
        await pg.evaluate("() => __album.reveal(__album.data().cards[2])"); await pg.wait_for_timeout(1400); await pg.screenshot(path=SHOT + 'reveal.png')
        print('errors', errs); await b.close()
asyncio.run(main())
