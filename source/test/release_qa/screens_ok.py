"""Study and picnic screens: the title in the header is never cut or broken inside a word (it used to read "Basic Expressi…", "TOE/IC"), the progress
bar of the letter / listening / picture quizzes is drawn, no how-to sentences on the toy sheet and in the Hangul lessons, nothing left in Korean on the English
house card, the ring on a conjugation card does not cover its words, and the seven yard toys do not hide each other when they are all put out.
usage: screens_ok.py PORT"""
import asyncio, sys, os
from playwright.async_api import async_playwright
import matrix as mx
PORT = sys.argv[1]; K = 'korean-study-guest-v1'; S = 'Work for'
PATHS = [[S, 'Korean', 'Basic Expr'], [S, 'Korean', 'Basic Expr', 'Learn Expr'], [S, 'Korean', 'Basic Expr', 'Picture Match'], [S, 'Japanese', 'Japanese Letters', 'Listen &'], [S, 'Japanese', 'Japanese Letters', 'あ行'],
         [S, 'Chinese', 'Pinyin', 'Four tones'], [S, 'Exam', 'TOEIC'], [S, 'Exam', 'TOEIC', 'Incomplete'], [S, 'Exam', 'TOEIC', 'Reading Comp'], [S, 'Exam', '노무사', '노동법(1)'], [S, 'English', 'By Genre', 'Entertainment'],
         [S, 'Korean', 'Vocabulary', 'SNU', '1A', '1-1', 'Word Rain'], [S, 'Korean', 'Conjugation', 'SNU', '1A'], [S, 'Korean', 'Hangul', 'Basic Vowels', 'Letter Game'], [S, 'Korean', 'Hangul', 'Basic Vowels', 'Learn Sounds'], ['Map', 'Get a house', 'Get a house'], ['Toys']]
YARD = [f'yard.basic.{i}' for i in ('pool', 'sandbox', 'statue', 'birdhouse', 'trampoline', 'slide', 'swing')]
CLICK = "t=>{const go=r=>{for(const e of r.querySelectorAll('button,a,[role=button]')){const b=e.getBoundingClientRect();if(b.width<7||getComputedStyle(e).visibility==='hidden')continue;if(((e.getAttribute('aria-label')||'')+' '+e.textContent).includes(t)){e.scrollIntoView({block:'center'});e.click();return true}}for(const h of r.querySelectorAll('*'))if(h.shadowRoot&&go(h.shadowRoot))return true;return false};return go(document)}"
LOOK = """()=>{const t=document.getElementById('titleText'),bad=[],on=t&&t.offsetParent&&getComputedStyle(t).visibility!=='hidden';
 if(on&&document.getElementById('app').dataset.screen!=='room'){const g=document.createRange();g.selectNodeContents(t);const r=t.getBoundingClientRect(),q=g.getBoundingClientRect();if(!r.width||t.scrollWidth>t.clientWidth||q.bottom>r.bottom+2)bad.push('title cut: '+t.textContent);
  const w=t.firstChild,s=t.textContent;for(const m of s.matchAll(/[A-Za-z가-힣]{2,}/g)){g.setStart(w,m.index);g.setEnd(w,m.index+m[0].length);if(g.getClientRects().length>1)bad.push('word broken in the title: '+m[0])}}
 for(const b of document.querySelectorAll('.ip-top .ip-bar')){const r=b.getBoundingClientRect();if(r.width<60||r.height<4)bad.push('no progress bar')}
 for(const c of document.querySelectorAll('.cj-opt')){const e=c.querySelector('.cj-end'),k=c.querySelector('.cj-ck');if(e&&k&&e.getBoundingClientRect().right>k.getBoundingClientRect().left+1){bad.push('ring over the words: '+e.textContent);break}}
 const seen=[],walk=r=>{for(const e of r.querySelectorAll('p,h2,span')){const b=e.getBoundingClientRect();if(b.width>20&&b.height>8&&!e.children.length)seen.push(e.textContent.trim())}for(const h of r.querySelectorAll('*'))if(h.shadowRoot)walk(h.shadowRoot)};walk(document);
 for(const s of seen)if(/^(Drag a toy|Tap a card|Listen\\. Tap|Watch the arrows|Choose Words)|^방문하기$/.test(s))bad.push('left on screen: '+s);return bad}"""
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for W in (390, 360):
            c = await b.new_context(viewport={'width': W, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT + "try{localStorage.setItem('lp-lang','en')}catch(e){}")
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160])); U = f'http://127.0.0.1:{PORT}/index.html'
            await pg.goto(U, wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300); await mx.adopt(pg); await pg.evaluate(mx.SETUP, [K, 'maltese', 'dog', 'young', 'none', 'baseline'])
            await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.coins.balance=123456;S.inv.ball=3;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}", K); base = await pg.evaluate("k=>localStorage.getItem(k)", K)
            for path in PATHS:
                await pg.evaluate("([k,s])=>{window.__skipExitSave=true;localStorage.setItem(k,s)}", [K, base]); await pg.goto(U, wait_until='domcontentloaded'); await pg.wait_for_timeout(1300); r = []
                for t in path:
                    if not await pg.evaluate(CLICK, t): r = ['could not press ' + t]; break
                    await pg.wait_for_timeout(1000)
                r += await pg.evaluate(LOOK) + errs; errs.clear(); bad += bool(r); print('FAIL' if r else 'ok  ', W, ' > '.join(path[1:] or path), r or '', flush=True)
            await pg.evaluate("([k,s])=>{window.__skipExitSave=true;localStorage.setItem(k,s)}", [K, base]); await pg.goto(U, wait_until='domcontentloaded'); await pg.wait_for_timeout(1500)
            await pg.evaluate("I=>{const p=window.__pet;for(const i of I){p.picnicBuy(i,'t'+i);p.picnicPlace(i)}window.__picnic.go('yard')}", YARD); await pg.wait_for_timeout(3000)
            R = await pg.evaluate("()=>[...document.querySelectorAll('.pk-hit[data-id]')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.id,r.left,r.top,r.right,r.bottom]})"); hid = []
            for a in R:
                for z in R:      # z stands in front of a
                    if z[4] > a[4]: q = max(0, min(a[3], z[3]) - max(a[1], z[1])) * max(0, min(a[4], z[4]) - max(a[2], z[2])) / ((a[3] - a[1]) * (a[4] - a[2])); hid += [f'{z[0]} hides {q:.0%} of {a[0]}'] if q > .3 else []
            ok = len(R) == 7 and not hid; bad += not ok; print('ok  ' if ok else 'FAIL', W, 'yard', len(R), hid, flush=True)
            await pg.evaluate("()=>document.querySelector('.pk-hit[data-id=\"yard.basic.sandbox\"]').click()"); await pg.wait_for_timeout(5500)      # the pet climbs out on the side the pool does not cover
            q = await pg.evaluate("()=>{const g=(s)=>document.querySelector(s).getBoundingClientRect(),p=g('.pk-pet'),o=g('.pk-hit[data-id=\"yard.basic.pool\"]'),s=g('.pk-hit[data-id=\"yard.basic.sandbox\"]'),x=Math.max(0,Math.min(p.right,o.right)-Math.max(p.left,o.left)),y=Math.max(0,Math.min(p.bottom,o.bottom)-Math.max(p.top,o.top));return [+(x*y/(p.width*p.height)).toFixed(2),p.left>=0&&p.right<=innerWidth,Math.abs(p.left+p.width/2-s.left-s.width/2)<s.width]}")
            ok = q[0] <= .3 and q[1] and q[2] and not errs; bad += not ok; print('ok  ' if ok else 'FAIL', W, 'out of the sandbox', q, errs, flush=True); await c.close()
        await b.close()
    print('failed', bad); sys.exit(bad > 0)
asyncio.run(main())
