"""The title on the first screen of the five games (LingoCard, Omok, Yut, Go-Stop, Hangul Hail), English and Korean, three phone widths:
only the game's name (no "One round?" / "한 판?" under it), drawn like the 승리/패배 pictures (coral then orange, a shine in every letter, no outline; made by Lang.title in lang.js), every letter really comes from the title font (LPFat), centred, inside the screen.
usage: game_titles.py PORT [--shots DIR]"""
import asyncio, sys, os
from playwright.async_api import async_playwright
import matrix as mx
a = sys.argv[1:]; PORT = a.pop(0); SHOTS = a[a.index('--shots') + 1] if '--shots' in a else None
if SHOTS: os.makedirs(SHOTS, exist_ok=True)
G = {'lingocard': 'lingocard/game/play-lp01.html?host=1', 'omok': 'omok/game/index.html', 'yut': 'yut/game/index.html', 'gostop': 'gostop/game/index.html'}
NAME = {'en': {'lingocard': 'LingoCard', 'omok': 'Omok', 'yut': 'Yut', 'gostop': 'Go-Stop', 'hail': 'Hangul Hail'}, 'ko': {'lingocard': '링고카드', 'omok': '오목', 'yut': '윷놀이', 'gostop': '고스톱', 'hail': '한글 우박'}}
M = """async()=>{await document.fonts.ready;const t=document.querySelector('.ask-title');if(!t)return null;const s=t.firstElementChild,q=[...s.children].map(i=>i.getBoundingClientRect()),r={left:Math.min(...q.map(x=>x.left)),right:Math.max(...q.map(x=>x.right)),bottom:Math.max(...q.map(x=>x.bottom))},row=(document.querySelector('.ask-row')||t).getBoundingClientRect(),c=document.createElement('canvas').getContext('2d');
  const w=(ch,f)=>{c.font='70px '+f;return c.measureText(ch).width},no=[...new Set(s.textContent)].filter(ch=>ch.trim()&&(w(ch,'LPFat,monospace')!==w(ch,'LPFat,serif')||w(ch,'LPFat,monospace')===w(ch,'monospace')));
  return {text:s.textContent.replace(/\u00a0/g,' '),label:t.getAttribute('aria-label'),spans:t.children.length,shine:[...s.children].every(i=>!i.textContent.trim()||i.classList.contains('s')),colours:new Set([...s.children].map(i=>getComputedStyle(i).color)).size,stroke:[...s.children].some(i=>parseFloat(getComputedStyle(i).webkitTextStrokeWidth)>0),lines:new Set(q.map(x=>Math.round((x.top+x.bottom)/2/40))).size,font:getComputedStyle(s).fontFamily.split(',')[0].replace(/"/g,''),no,l:Math.round(r.left),r:Math.round(r.right),vw:innerWidth,gap:Math.round(row.top-r.bottom),sw:document.documentElement.scrollWidth}}"""
async def main():
    bad = []; n = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'), args=['--disable-dev-shm-usage'])
        async def look(pg, lang, g, vw):
            nonlocal n
            r = await pg.evaluate(M); tag = f'{lang} {g} {vw}'; n += 1
            if not r: bad.append(f'{tag}: no title'); return
            if r['text'] != NAME[lang][g] or r['label'] != NAME[lang][g] or r['spans'] != 1 or r['lines'] > 2: bad.append(f"{tag}: title reads {r['text']!r} (label {r['label']!r})")
            if r['font'] != 'LPFat' or r['no']: bad.append(f"{tag}: letters not from the title font: {r['font']} {r['no']}")
            if not r['shine'] or r['colours'] != 2 or r['stroke']: bad.append(f"{tag}: every letter needs its shine, two colours and no outline: {r['shine']} {r['colours']} {r['stroke']}")
            if r['r'] - r['l'] < 60 or r['l'] < 6 or r['r'] > r['vw'] - 6 or r['sw'] > r['vw']: bad.append(f"{tag}: title {r['l']}..{r['r']} of {r['vw']}")
            if abs((r['l'] + r['r']) / 2 - r['vw'] / 2) > 4: bad.append(f"{tag}: not centred {r['l']}..{r['r']}")
            print(tag, r['text'], f"{r['l']}..{r['r']}", 'gap to buttons', r['gap'], flush=True)
            if SHOTS: await pg.screenshot(path=f'{SHOTS}/{lang}-{vw}-{g}.png')
        for lang in ['en', 'ko']:
            for vw, vh in [(412, 800), (360, 640), (320, 568)]:
                async def ctx(init=''):
                    c = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block')
                    await c.add_init_script(init + ";try{localStorage.setItem('lp-lang','%s')}catch(e){}" % lang)
                    await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort()); return c
                for g, u in G.items():
                    c = await ctx(); pg = await c.new_page(); await pg.goto(f'http://127.0.0.1:{PORT}/{u}', wait_until='domcontentloaded'); await pg.wait_for_timeout(1800); await look(pg, lang, g, vw); await c.close()
                if vw != 320:      # Hangul Hail lives in the app itself: study home → Korean → Play games → Hangul Hail
                    c = await ctx(mx.INIT); pg = await c.new_page(); await pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
                    try:
                        await mx.adopt(pg); await mx.enter(pg); await pg.evaluate("()=>{document.querySelectorAll('.al-ask,.pm').forEach(e=>e.remove())}")
                        await pg.click('.study-main', timeout=8000); await pg.wait_for_timeout(700)
                        await pg.click('.ja-lc.ko', timeout=8000); await pg.wait_for_timeout(700); await pg.click('.yut-menu', timeout=8000); await pg.wait_for_timeout(800)
                        if SHOTS: await pg.screenshot(path=f'{SHOTS}/{lang}-{vw}-list.png')
                        await pg.click('.hail-card', timeout=8000); await pg.wait_for_timeout(1600); await look(pg, lang, 'hail', vw)
                    except Exception as e: bad.append(f'{lang} hail {vw}: could not open ({str(e)[:90]})'); SHOTS and await pg.screenshot(path=f'{SHOTS}/{lang}-{vw}-hail-fail.png')
                    await c.close()
        await b.close()
    print('FAILED %d' % len(bad) if bad else f'ok 0 · {n} screens'); [print('  ', x) for x in bad]; sys.exit(bool(bad))
asyncio.run(main())
