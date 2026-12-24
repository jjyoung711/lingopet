"""링고카드 v7: 앱 안(손님 · 로그인 없음)에서 튜토리얼 → AI 대전 끝까지 → 보상 한 번 · 수집 기록 그대로.
usage: ui_host_ai7.py [OUTDIR] [lang=ko]   (8790 서버 + /tmp/two/lib.py 필요)"""
import asyncio, json, os, sys, time
sys.path.insert(0, '/tmp/two')
from lib import *
_run = asyncio.run; asyncio.run = lambda c: c.close()
import t4
asyncio.run = _run
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/lc20/shots'; LANG = sys.argv[2] if len(sys.argv) > 2 else 'ko'; os.makedirs(OUT, exist_ok=True); g = 'lingocard'
STEP = """()=>{const l=window.__lc,v=l&&l.view;if(!v)return 'none';if(v.phase==='over')return 'over';if(document.querySelector('.intro'))return 'intro';if(l.busy)return 'busy';const c=s=>document.querySelector(s);
 window.__own=window.__own||{};v.hand.concat(v.seats[v.me].album.flatMap(a=>a.cards)).forEach(x=>{if(x.own)window.__own[x.own]=x.m+'/'+x.b+'/'+x.st});
 if(v.phase==='mull'){c('#act-mull').click();return 'mull'}
 if(v.phase==='draw'){const p=document.querySelectorAll('#pick2 .card');if(v.draw&&v.draw.seat===v.me&&p.length===2){p[0].click();return 'draw'}return 'wait'}
 if(v.cur!==v.me)return 'wait';const mv=l.hint&&l.hint();if(!mv)return 'nohint';const k=c('#shelf .card.sel');if(k)k.click();document.querySelectorAll('#hand .card.sel').forEach(e=>e.click());
 if(mv.kind==='tidy')c(`#hand .card[data-id="${mv.hand[0]}"]`).click();c(`#shelf .card[data-id="${mv.shelf}"]`).click();const b=c('#act-'+mv.kind);if(b&&!b.disabled){b.click();return mv.kind}return 'disabled'}"""
ALBUM = [{'n': 11, 'm': 'bowl', 'rarity': 2, 'series': 'LP01', 'grant': 'test:11', 'breed': 'pom', 'st': 'adult', 'k': 'pom', 'name': 'A', 't': 1}, {'n': 12, 'm': 'starship', 'rarity': 3, 'series': 'LP01', 'grant': 'test:12', 'breed': 'golden', 'st': 'adult', 'k': 'golden', 'name': 'B', 't': 2},
         {'n': 13, 'm': 'hello', 'rarity': 1, 'series': 'LP01', 'grant': 'test:13', 'breed': 'lop', 'st': 'baby', 'k': 'lop', 'name': 'C', 't': 3}, {'n': 14, 'm': 'swing', 'rarity': 2, 'series': 'LP01', 'grant': 'test:14', 'breed': 'ragdoll', 'st': 'baby', 'k': 'ragdoll', 'name': 'D', 't': 4}]
async def main():
    reset()
    async with async_playwright() as p:
        b = await browser(p); A = User('a'); A.ctx = None
        await A.start(b, 'hamster', login=False)
        await A.pg.evaluate("l=>localStorage.setItem('lp-lang',l)", LANG)      # 정하지 않으면 앱 기본값(영어)
        await A.home(); await A.pg.wait_for_timeout(1500)      # 오늘의 포토카드가 먼저 들어오게 한 번 열었다가
        await A.pg.evaluate("([k,al])=>{const S=JSON.parse(localStorage.getItem(k));S.album=S.album||{};S.album.cards=(S.album.cards||[]).concat(al);S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", [K, ALBUM])
        await A.pg.goto(URL, wait_until='domcontentloaded'); await A.pg.wait_for_timeout(1500); await A.pg.mouse.click(5, 300); await A.pg.wait_for_timeout(800); await A.clean()      # 나갈 때 저장을 건너뛴 채로 다시 열어야 넣은 카드가 남음
        save = lambda: A.ev("k=>{const S=JSON.parse(localStorage.getItem(k));return {coins:S.coins.balance,album:JSON.stringify(S.album&&S.album.cards)}}", K)
        s0 = await save(); pet = await A.ev("()=>({coins:window.__pet.S.coins.balance,n:(window.__pet.S.album.cards||[]).length})")
        album0 = await A.ev("()=>JSON.stringify(window.__pet.S.album.cards)")
        check('손님 저장: 소장 카드(시험용 4장 + 오늘의 카드)로 시작', pet['n'] >= 4 and all(('"n":%d,' % k) in album0 for k in (11, 12, 13, 14)), pet)
        await A.tap('.study-main', force=True); await A.pg.wait_for_timeout(800); await A.tap('.ja-lc.ko'); await A.pg.wait_for_timeout(700); await A.tap('.yut-menu'); await A.pg.wait_for_timeout(800); await A.tap('.lingocard-card')
        await until(lambda: t4.fev(A, g, "()=>!!document.querySelector('#go-ai')"), 15000); f = t4.fr(A, g)
        check('앱 안에서 게임 창이 열림 (host=1)', f is not None and 'host=1' in f.url and 'play-lp01.html' in f.url, f and f.url[-60:])
        # 튜토리얼 (앱 안)
        await f.click('#tut-open'); await A.pg.wait_for_timeout(1200)
        tinfo = await f.evaluate("()=>({n:document.querySelectorAll('#tut .tut-pages > *').length,prog:document.querySelector('#tut .tut-prog').textContent.replace(/\\s/g,''),title:document.querySelector('#tut .tut-pages > * h2, #tut .tut-pages > * .tut-h')?.textContent||''})")
        check('앱 안 튜토리얼: 20쪽', tinfo['n'] == 20 and tinfo['prog'].startswith('1/20'), tinfo)
        await f.evaluate("()=>{for(let i=0;i<2;i++)document.querySelector('#tut .tut-bot .action').click()}"); await A.pg.wait_for_timeout(1500)
        await A.pg.screenshot(path=f'{OUT}/host-{LANG}-1tutorial.jpg', type='jpeg', quality=80)
        await f.evaluate("()=>document.querySelectorAll('#tut .tut-top .tut-ic')[1].click()"); await A.pg.wait_for_timeout(500)
        # AI 대전
        await f.click('#go-ai'); await A.pg.wait_for_timeout(350); await f.click('#ai-2'); await f.click('#ai-start')
        await until(lambda: t4.fev(A, g, "()=>!document.querySelector('.intro')&&!!window.__lc.view"), 30000)
        v = await f.evaluate("()=>({phase:__lc.view.phase,shelf:__lc.view.shelf.length,hand:__lc.view.hand.length,deck:__lc.view.seats.map(s=>s.deck)})")
        check('AI 대전 시작: 교체 단계 · 진열대 5 · 손패 3 · 덱 21', v['phase'] == 'mull' and v['shelf'] == 5 and v['hand'] == 3 and v['deck'] == [21, 21], v)
        await A.pg.screenshot(path=f'{OUT}/host-{LANG}-2mull.jpg', type='jpeg', quality=80)
        t0 = time.time(); log = {}
        while time.time() - t0 < 300:
            try: r = await f.evaluate(STEP)
            except Exception as e: r = 'ERR ' + str(e)[:60]
            log[r] = log.get(r, 0) + 1
            if r == 'over': break
            await asyncio.sleep(.15)
        print('    ', log)
        fin = await f.evaluate("()=>{const v=__lc.view;return {phase:v.phase,turn:v.turn,scores:v.result&&v.result.scores,win:v.result&&v.result.winners.includes(v.me),own:window.__own||{},gid:v.gid,me:v.me}}")
        check(f'끝까지 ({time.time()-t0:.0f}초): 40턴 · 결과', fin['phase'] == 'over' and fin['turn'] == 40 and fin['scores'], fin)
        check('소장 카드가 내 덱의 같은 컬러·별 칸에 들어감 (판에서 실제로 나옴 · 새 2성 칸에는 안 들어감)', len(fin['own']) >= 1 and not any(m.split('/')[0] in ('honey-toast-picnic','golden-autumn-leaf','snow-globe-wish','aquarium-bubbles','lavender-tea','amethyst-stargazing','forest-mushroom','greenhouse-seedling') for m in fin['own'].values()), fin['own'])
        await f.wait_for_selector('dialog[open]', timeout=8000); await A.pg.wait_for_timeout(1500); await A.pg.screenshot(path=f'{OUT}/host-{LANG}-3result.jpg', type='jpeg', quality=80)
        s1 = await A.ev("()=>({coins:window.__pet.S.coins.balance,album:JSON.stringify(window.__pet.S.album.cards),day:window.__pet.kv&&window.__pet.kv.get?window.__pet.kv.get('lingocard:day:'+new Date().toISOString().slice(0,10)):null})")
        want = 50 if fin['win'] else 10; shown = await f.evaluate("()=>{const c=document.querySelector('dialog[open] .res-coin');return c?c.textContent.trim():''}")
        check(f'보상 한 번: {"이겨서 +50" if fin["win"] else "져서 +10"} · 결과 창에도 같은 숫자', s1['coins'] - pet['coins'] == want and shown.replace(' ', '') == '+' + str(want), {'delta': s1['coins'] - pet['coins'], 'shown': shown})
        dup = await f.evaluate("([id,a])=>{try{return window.parent.LingoPetLingoCard.reward(id,a)}catch(e){return 'ERR '+e.message}}", ['lc' + fin['gid'] + ':' + str(fin['me']), want])
        await A.pg.wait_for_timeout(800); s2 = await A.ev("()=>({coins:window.__pet.S.coins.balance})")
        check('같은 판 보상을 또 요청해도 0 (중복 방지)', dup == 0 and s2['coins'] == s1['coins'], {'dup': dup, 'coins': [s1['coins'], s2['coins']]})
        check(f'수집 기록 그대로 (앨범 카드 {pet["n"]}장 · 내용 같음)', s1['album'] == album0, s1['album'][:160])
        await f.evaluate("()=>document.querySelector('#to-start').click()"); await A.pg.wait_for_timeout(700); s3 = await A.ev("()=>window.__pet.S.coins.balance")
        check('시작 화면으로 돌아가도 보상이 또 들어오지 않음', s3 == s1['coins'], [s1['coins'], s3])
        lang_ok = await f.evaluate("()=>window.Lang?Lang.get():''"); check(f'게임 창 언어 = {LANG}', lang_ok == LANG, lang_ok)
        errs = [e for e in A.errs if e.startswith('PAGE')]; check('화면 오류 없음', not errs, errs[:3])
        print('RESULT', sum(1 for _, k in res if k), '/', len(res), LANG); await b.close()
asyncio.run(main())
