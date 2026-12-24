"""링고카드: 글자가 단어 중간에서 줄이 넘어가는 곳을 전부 찾기 (시작·AI 인원·판·고르기·결과·공용 덱·튜토리얼 20쪽).
usage: wraps.py BASE OUTDIR [W,H=360,780] [lang=en] [n=4]   → 찾은 곳 목록, 마지막 줄 RESULT"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
BASE, OUT = sys.argv[1], sys.argv[2]; W, H = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '360,780').split(',')]; LANG = sys.argv[4] if len(sys.argv) > 4 else 'en'; N = int(sys.argv[5]) if len(sys.argv) > 5 else 4
os.makedirs(OUT, exist_ok=True); tag = f'{W}x{H}-{LANG}'; found = {}; where_n = {}
DET = """() => { const out = [], seen = new Set(); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const el = n.parentElement; if (!el || el.closest('.sr-only,script,style')) continue; if (el.checkVisibility && !el.checkVisibility({ checkVisibilityCSS: true })) continue;
    const t = n.textContent, re = /\\S+/g; let m;
    while ((m = re.exec(t))) { if (m[0].length < 2) continue; const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
      const tops = new Set([...rg.getClientRects()].filter(x => x.width > 0.5).map(x => Math.round(x.top / 4)));
      if (tops.size > 1) { const box = el.closest('[class]') || el, key = box.className + '|' + m[0]; if (!seen.has(key)) { seen.add(key); out.push({ word: m[0], box: String(box.className).slice(0, 36), text: t.trim().slice(0, 44) }); } } } }
  return out; }"""
STEP = """()=>{const l=window.__lc,v=l&&l.view;if(!v)return 'none';if(v.phase==='over')return 'over';if(document.querySelector('.intro'))return 'intro';if(l.busy)return 'busy';const c=s=>document.querySelector(s);
 if(v.phase==='mull'){c('#act-mull').click();return 'mull'}
 if(v.phase==='draw'){const p=document.querySelectorAll('#pick2 .card');if(v.draw&&v.draw.seat===v.me&&p.length===2){if(!window.__seenPick){window.__seenPick=1;return 'pickshown'}p[0].click();return 'draw'}return 'wait'}
 if(v.cur!==v.me)return 'wait';const mv=l.hint&&l.hint();if(!mv)return 'nohint';const k=c('#shelf .card.sel');if(k)k.click();document.querySelectorAll('#hand .card.sel').forEach(e=>e.click());
 if(mv.kind==='tidy')c(`#hand .card[data-id="${mv.hand[0]}"]`).click();c(`#shelf .card[data-id="${mv.shelf}"]`).click();const b=c('#act-'+mv.kind);if(b&&!b.disabled){if(!window.__seenAct){window.__seenAct=1;return 'actshown'}b.click();window.__seenAct=0;return mv.kind}return 'disabled'}"""
async def det(pg, where, shot=False):
    r = await pg.evaluate(DET); where_n[where] = where_n.get(where, 0) + 1
    for x in r: found.setdefault((x['box'], x['word']), (where, x['text']))
    if shot or r: await pg.screenshot(path=f'{OUT}/{tag}-{where}.jpg', type='jpeg', quality=82)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block', reduced_motion='reduce')
        await ctx.add_init_script(f"try{{localStorage.setItem('lp-lang','{LANG}');localStorage.setItem('lingopet.lingocard.tut','1')}}catch(e){{}}")
        pg = await ctx.new_page(); await pg.goto(BASE + '/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(1200)
        await det(pg, 'start', True)
        await pg.click('#go-ai'); await pg.wait_for_timeout(500); await det(pg, 'ai-sheet', True)
        await pg.click(f'#ai-{N}'); await pg.click('#ai-start'); turns = 0; last = ''
        for i in range(900):
            s = await pg.evaluate(STEP)
            if s == 'over': break
            if s in ('mull', 'pickshown', 'actshown') or (s != last and s in ('wait',) and turns % 7 == 0): await det(pg, 'game-' + s)
            if s in ('take', 'meld', 'tidy'): turns += 1
            last = s; await pg.wait_for_timeout(130 if s in ('busy', 'wait', 'intro') else 60)
        await pg.wait_for_timeout(1500); await det(pg, 'result', True)
        over = await pg.evaluate("() => __lc.view && __lc.view.phase"); print('game end:', over, 'my turns', turns)
        # 공용 덱 남은 카드 표 · 튜토리얼
        await pg.goto(BASE + '/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(900)
        await pg.click('#tut-open'); await pg.wait_for_timeout(1000)
        for k in range(22):
            await pg.wait_for_timeout(650); await det(pg, f'tut-p{k + 1:02d}')
            m = await pg.evaluate("() => { const t = document.querySelector('#tut'); const pg = t && t.querySelector('.tut-pages'); if (!pg) return null; const n = pg.children.length; const lab = (t.querySelector('.tut-step, .tut-no, .tut-dots') || {}).textContent || ''; return { n, lab }; }")
            nx = await pg.evaluate("() => { const b = document.querySelector('#tut .tut-bot .action'); if (!b) return 'none'; const t = b.textContent.trim(); b.click(); return t; }")
            if k >= 19: break
        await b.close()
    items = sorted(found.items(), key=lambda kv: kv[1][0])
    for (box, word), (where, text) in items: print(f'  BREAK [{where}] .{box}  word="{word}"  in "{text}"')
    print('checked:', ' '.join(f'{k}×{v}' for k, v in where_n.items()))
    print(f'RESULT {tag}: {len(items)} mid-word breaks')
asyncio.run(main())
