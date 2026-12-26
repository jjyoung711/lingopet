"""LingoCard tutorial (v8) in the real game window, Korean and English.
  tour  (default): every page plays to its end; captions stay within two lines, the title on one, nothing sticks out or scrolls, the picture is centred, text that wraps is centred, a crown sits on its album slot, the arrow covers no words or pictures,
                   and no Korean is left on the English pages.  BEATS=1 also saves a picture at every caption.
  --drills       : the three try-it pages are played by tapping what the red box points at (Take · Attach · 6 points in two turns),
                   then the wrong way (attach too early) and Try again, then the last page starts a game.
usage: lingocard_tut.py PORT OUTDIR [--drills] [ko|en ...]      env SIZES=390x844,360x640  PAGES=1,9  BEATS=1"""
import asyncio, sys, os, json
from playwright.async_api import async_playwright
DRILLS = '--drills' in sys.argv; sys.argv = [x for x in sys.argv if x != '--drills']
PORT = sys.argv[1]; OUT = sys.argv[2]; LANGS = sys.argv[3:] or ['ko', 'en']; os.makedirs(OUT, exist_ok=True)
SIZES = [tuple(map(int, x.split('x'))) for x in os.environ.get('SIZES', '390x844').split(',')]; WAIT = int(os.environ.get('WAIT', '0')); BEATS = os.environ.get('BEATS'); PAGES = [int(x) - 1 for x in os.environ.get('PAGES', '').split(',') if x]
import re
HANGUL = re.compile('[가-힣]')
CHECK = """()=>{const pg=[...document.querySelectorAll('.tut-page')].find(p=>{const r=p.getBoundingClientRect(),h=p.parentNode.getBoundingClientRect();return Math.abs(r.top-h.top)<4});if(!pg)return null;
  const pr=pg.getBoundingClientRect(),out={i:+pg.dataset.i,title:pg.querySelector('.tut-h').textContent,cap:pg.querySelector('.tut-cap').textContent.trim(),bad:[]};
  const cap=pg.querySelector('.tut-cap'),cs=getComputedStyle(cap),lh=parseFloat(cs.lineHeight)||24,lines=Math.round((cap.getBoundingClientRect().height-parseFloat(cs.paddingBottom))/lh);out.lines=lines;
  if(lines>2)out.bad.push('caption '+lines+' lines');
  const h=pg.querySelector('.tut-h'),hr=document.createRange();hr.selectNodeContents(h);out.tlines=new Set([...hr.getClientRects()].filter(r=>r.width).map(r=>Math.round(r.top/8))).size;if(out.tlines>1)out.bad.push('title on '+out.tlines+' lines: '+h.textContent);      // was: height > line-height × 1.6, which never fired because the line-height reads 'normal'
  if(pg.scrollHeight>pg.clientHeight+2)out.bad.push('page scrolls '+(pg.scrollHeight-pg.clientHeight));
  for(const e of pg.querySelectorAll('.tut-stage *, .tut-cap, .tut-h, .tut-extra *')){const r=e.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(e).visibility==='hidden'||e.closest('.card,.kc,.nxc,.tmark'))continue;if(r.left<pr.left-1||r.right>pr.right+1){out.bad.push('outside '+(e.className||e.tagName)+' '+Math.round(r.left)+'-'+Math.round(r.right));break}}
  for(const c of pg.querySelectorAll('.slot .crown')){if(getComputedStyle(c).transform!=='none')continue;const p=c.querySelector('path'),g=p?c.closest('.slot').getBoundingClientRect().top-p.getBoundingClientRect().bottom:0;if(g>1.5)out.bad.push('crown floats '+g.toFixed(1)+' above its album slot')}
  for(const e of pg.querySelectorAll('.tut-stage *, .tut-extra *')){const tn=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());if(!tn.length||e.closest('.card,.kc,.nxc'))continue;const cs=getComputedStyle(e);if(cs.textAlign==='center'||cs.visibility==='hidden')continue;
    const tops=[];for(const n of tn){const rg=document.createRange();rg.selectNodeContents(n);for(const r of rg.getClientRects())if(r.width&&!tops.some(t=>Math.abs(t-r.top)<r.height/2))tops.push(r.top)}if(tops.length>1)out.bad.push('wrapped text is not centred: '+e.textContent.trim().slice(0,28))}
  const ar=pg.querySelector(':scope > .tarrow:not([hidden])');out.arrow=!!ar;out.spot=!!pg.querySelector(':scope > .tspot');if(ar){const ax=pr.left+parseFloat(ar.style.left),ay=pr.top-pg.scrollTop+parseFloat(ar.style.top),a={l:ax-5,r:ax+5,t:ay+2,b:ay+13},hit=(r,sh)=>r.width>0&&r.height>0&&r.left<a.r&&r.right>a.l&&r.top+r.height*sh<a.b&&r.bottom-r.height*sh>a.t;let over='';
    const dimmed=(e)=>{for(;e&&e!==pg;e=e.parentElement){const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity<.3)return true}return false};      // a card that has flown away stays in the page, unseen
    const tw=document.createTreeWalker(pg,NodeFilter.SHOW_TEXT);let n;while(!over&&(n=tw.nextNode())){if(!n.textContent.trim()||dimmed(n.parentElement))continue;
      const rg=document.createRange();rg.selectNodeContents(n);for(const r of rg.getClientRects())if(hit(r,.18)){over='the words "'+n.textContent.trim().slice(0,22)+'"';break}}
    if(!over)for(const e of pg.querySelectorAll('.tut-stage .card, .tut-stage img, .tut-stage .kc, .tut-stage .crown'))if(hit(e.getBoundingClientRect(),0)&&!dimmed(e)){over='a picture ('+(e.className||e.tagName)+')';break}
    out.over=over}
  const st=pg.querySelector('.tut-stage').getBoundingClientRect();out.off=Math.round((st.left+st.right)/2-(pr.left+pr.right)/2);if(Math.abs(out.off)>3)out.bad.push('stage off centre '+out.off);
  const tx=[...pg.querySelectorAll('.tut-stage *, .tut-cap, .tut-h, .tut-extra *')].flatMap(e=>[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()));out.texts=[...new Set(tx)];
  out.tags=[...new Set([...pg.querySelectorAll('[data-tag]')].map(e=>e.dataset.tag))];return out}"""
CUR = "()=>[...document.querySelectorAll('.tut-page')].find(p=>{const r=p.getBoundingClientRect(),h=p.parentNode.getBoundingClientRect();return Math.abs(r.top-h.top)<4})"
STATE = "()=>{const pg=(" + CUR + ")();if(!pg)return null;const m=pg.querySelector('.tmsg'),hi=pg.querySelector('.tut-stage .hi'),r=hi&&hi.getBoundingClientRect(),ag=pg.querySelector('.tagain'),pk=[...pg.querySelectorAll('.pick2 .card')].map(e=>{const b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]});return {msg:m?m.textContent:'',cls:m?m.className:'',hi:r?[r.left+r.width/2,r.top+r.height/2,hi.tagName+'.'+hi.className]:null,arrow:!!pg.querySelector(':scope > .tarrow:not([hidden])'),spot:!!pg.querySelector(':scope > .tspot'),face:hi&&hi.classList.contains('act')?getComputedStyle(hi).backgroundColor:'',again:!!(ag&&!ag.hidden),pick:pk,title:pg.querySelector('.tut-h').textContent}}"
async def goto(pg, i):
    await pg.evaluate("i=>{const ps=document.querySelectorAll('.tut-page');ps[i].parentNode.scrollTo({top:ps[i].offsetTop,behavior:'auto'})}", i); await pg.wait_for_timeout(900)
async def drills(pg, tag, bad):
    live = await pg.evaluate("()=>[...document.querySelectorAll('.tut-page')].map((p,i)=>p.querySelector('.tmsg')?i:-1).filter(i=>i>=0)"); log = []
    if len(live) != 3: bad.append(f'{tag}: {len(live)} try-it pages, expected 3'); return
    for n, i in enumerate(live):
        await goto(pg, i); seen = []
        for step in range(14):      # tap what the red box points at; pick the first of two when asked
            s = await pg.evaluate(STATE); seen.append(s['msg'])
            if 'good' in s['cls']: break
            if s['hi']:
                if not s['spot']: bad.append(f'{tag}: page {i + 1}: nothing shows where to tap')      # the arrow is extra: it is left out where it would cover a card or a word
                if s['face'] in ('rgba(0, 0, 0, 0)', 'transparent'): bad.append(f'{tag}: page {i + 1}: the button to tap has lost its colour (white words on pink)')
                await pg.touchscreen.tap(s['hi'][0], s['hi'][1])
            elif s['pick']: await pg.touchscreen.tap(*s['pick'][0])
            await pg.wait_for_timeout(900)
        s = await pg.evaluate(STATE)
        if 'good' not in s['cls']: bad.append(f'{tag}: page {i + 1} "{s["title"]}" did not finish by following the red box: {seen[-3:]}')
        if not s['again']: bad.append(f'{tag}: page {i + 1}: no Try again button at the end')
        if s['hi']: bad.append(f'{tag}: page {i + 1}: a red box is still pointing after the end')
        log.append((i + 1, len(seen) - 1, s['msg']))
    # the wrong way on the last try-it page: attach at once on the first turn → not 6 points → Try again starts over
    i = live[2]; await pg.evaluate("()=>(" + CUR + ")().querySelector('.tagain').click()"); await pg.wait_for_timeout(700); s0 = await pg.evaluate(STATE)
    await pg.touchscreen.tap(s0['hi'][0], s0['hi'][1]); await pg.wait_for_timeout(500)
    await pg.evaluate("()=>(" + CUR + ")().querySelector('.act.meld').click()"); await pg.wait_for_timeout(1200); s1 = await pg.evaluate(STATE)
    if 'good' in s1['cls'] or not s1['again'] or s1['msg'] == s0['msg']: bad.append(f'{tag}: attaching too early: {s1["msg"]} {s1["cls"]} again={s1["again"]}')
    await pg.evaluate("()=>(" + CUR + ")().querySelector('.tagain').click()"); await pg.wait_for_timeout(700); s2 = await pg.evaluate(STATE)
    if s2['msg'] != s0['msg'] or not s2['hi']: bad.append(f'{tag}: Try again did not start over: {s2["msg"]}')
    n = await pg.evaluate("()=>document.querySelectorAll('.tut-page').length"); await goto(pg, n - 1); await pg.wait_for_timeout(600)
    await pg.evaluate("()=>document.getElementById('tut-done').click()"); await pg.wait_for_timeout(2500)
    g = await pg.evaluate("()=>({tut:!document.getElementById('tut').hidden,seats:document.querySelectorAll('.seat').length,cards:document.querySelectorAll('.card').length})")
    if g['tut'] or g['seats'] < 2 or g['cards'] < 3: bad.append(f'{tag}: the last page did not start a game: {g}')
    print(tag, 'drills', log, '| too early:', s1['msg'], '| game', g, flush=True)
async def main():
    bad = []; allrows = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        for lang in LANGS:
            for vw, vh in SIZES:
                c = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
                await c.add_init_script("try{localStorage.setItem('lp-lang','%s')}catch(e){}" % lang)
                await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
                pg = await c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                await pg.goto(f'http://127.0.0.1:{PORT}/lingocard/game/play-lp01.html?host=1', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500)
                await pg.evaluate("()=>document.getElementById('tut-open').click()"); await pg.wait_for_timeout(900)
                n = await pg.evaluate("()=>document.querySelectorAll('.tut-page').length"); rows = []
                if DRILLS:
                    await drills(pg, f'{lang} {vw}x{vh}', bad)
                    if errs: bad.append((-1, 'page error ' + errs[0], lang, vw, vh))
                    await c.close(); continue
                for i in (PAGES or range(n)):
                    await pg.evaluate("i=>{const ps=document.querySelectorAll('.tut-page');ps[i].parentNode.scrollTo({top:ps[i].offsetTop,behavior:'auto'})}", i); await pg.wait_for_timeout(700)
                    seen = {}; t0 = 0; over0 = ''; overn = 0; spots = arrows = 0      # watch the page until its caption stops changing (the auto-play has finished)
                    for k in range(120 if not WAIT else WAIT * 4):
                        r = await pg.evaluate(CHECK)
                        if not r: await pg.wait_for_timeout(250); continue
                        key = r['cap']
                        ov = r.get('over') or ''; spots += bool(r.get('spot')); arrows += bool(r.get('arrow'))
                        overn = overn + 1 if ov and ov == over0 else 0; over0 = ov
                        if overn >= 3: r['bad'].append('the arrow covers ' + ov)      # four looks in a row (about a second) = it stays there; the game moves the arrow once the cards have settled
                        if key not in seen:
                            seen[key] = r; t0 = k
                            if BEATS: await pg.wait_for_timeout(900); await pg.screenshot(path=f'{OUT}/{lang}-{vw}x{vh}-{i + 1:02d}-b{len(seen)}.png')
                        if lang == 'en':
                            for x in r['texts'] + r['tags'] + [r['title']]:
                                if HANGUL.search(x) and (i, 'not in English: ' + x) not in [(q[0], q[1]) for q in bad]: bad.append((i, 'not in English: ' + x, lang, vw, vh))
                        for x in r['bad']:
                            if (i, x) not in [(q[0], q[1]) for q in bad if q[2:] == (lang, vw, vh)]: bad.append((i, x, lang, vw, vh))
                        if k - t0 > (26 if not WAIT else 10 ** 6): break
                        await pg.wait_for_timeout(250)
                    r['caps'] = list(seen); r['spots'] = spots; r['arrows'] = arrows; rows.append(r)
                    await pg.screenshot(path=f'{OUT}/{lang}-{vw}x{vh}-{i + 1:02d}.png')
                if errs: bad.append((-1, 'page error ' + errs[0], lang, vw, vh))
                allrows[f'{lang}-{vw}x{vh}'] = rows; print(lang, f'{vw}x{vh}', 'pages', n, 'errors', len(errs), '· looks with a red box', sum(x['spots'] for x in rows), '· with its arrow', sum(x['arrows'] for x in rows), '· pages whose red box never had an arrow', [x['i'] + 1 for x in rows if x['spots'] and not x['arrows']], flush=True)
                await c.close()
        await b.close()
    json.dump(allrows, open(OUT + '/pages.json', 'w'), ensure_ascii=False, indent=1)
    print('FAILED %d' % len(bad) if bad else 'ok 0'); [print('  ', x) for x in bad[:60]]
asyncio.run(main())
