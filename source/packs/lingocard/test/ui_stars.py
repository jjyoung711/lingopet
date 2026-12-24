"""링고카드 별(등급) 표시: 실제 게임·튜토리얼 화면의 모든 카드에서 별 수가 등급과 같고, 배경(딱지)이 없고, 별이 카드 안에 있고, 테두리 안쪽에 서로 닿지 않게 놓이고, 보이는 별이 카드 폭의 15.5% 이상(예전 7.9%)인지.
usage: [SEED=7] ui_stars.py BASE OUTDIR [W,H=360,800] [lang=ko] [n=3]"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
BASE, OUT = sys.argv[1], sys.argv[2]; W, H = [int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '360,800').split(',')]; LANG = sys.argv[4] if len(sys.argv) > 4 else 'ko'; N = int(sys.argv[5]) if len(sys.argv) > 5 else 3
os.makedirs(OUT, exist_ok=True); tag = f'{W}x{H}-{LANG}'; res = []; seen = {'cards': 0, 'chips': 0, 'tiers': set(), 'minstar': 99, 'where': {}}
def check(n, ok, info=''): res.append(bool(ok)); print(('OK   ' if ok else 'FAIL ') + n + (('  ' + str(info)[:300]) if info != '' and not ok else ''), flush=True)
DET = """() => { const bad = [], cards = [], chips = []; let pubs = 0; const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && (!e.checkVisibility || e.checkVisibility({ checkVisibilityCSS: true })) && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  const clear = (e) => { const c = getComputedStyle(e); return /rgba\\(0, 0, 0, 0\\)|transparent/.test(c.backgroundColor) && c.backgroundImage === 'none'; };
  const star = (im) => { const q = im.getBoundingClientRect(); return { l: q.left + q.width * .125, t: q.top + q.height * .135, r: q.left + q.width * .875, b: q.top + q.height * .844, w: q.width }; };      /* 별 그림 안에서 실제로 보이는 별 (둘레는 투명) */
  const sheet = document.querySelector('#sheet'), sheetOpen = sheet && vis(sheet) && getComputedStyle(sheet).visibility !== 'hidden' && +getComputedStyle(sheet).opacity > .5;
  for (const c of document.querySelectorAll('.card')) { if (!vis(c) || !c.dataset.r || c.classList.contains('back')) continue; if (sheetOpen && !sheet.contains(c)) continue; /* 결과 창이 떠 있으면 그 뒤의 카드는 보지 않음 */
    const r = +c.dataset.r, cr = c.getBoundingClientRect(), st = c.querySelector('.st'), k = cr.width / (c.offsetWidth || cr.width), cw = cr.width, res = !!c.closest('.mypair');
    if (!st || getComputedStyle(st).display === 'none') { bad.push(['no stars', c.className.slice(0, 40), Math.round(cw)]); continue; }
    const imgs = [...st.querySelectorAll('img')], S = imgs.map(star); let behind = false;
    if (imgs.length !== r) bad.push(['star count', r, imgs.length]);
    if (!clear(st) || imgs.some((im) => !clear(im))) bad.push(['stars have a backing', getComputedStyle(st).backgroundColor]);
    if (S.some((s) => s.l < cr.left - .6 || s.t < cr.top - .6 || s.r > cr.right + .6 || s.b > cr.bottom + .6)) bad.push(['star outside the card', Math.round(cw), S.map((s) => [+(s.l - cr.left).toFixed(1), +(cr.right - s.r).toFixed(1)])[0]]);
    if (S.length && (S[0].r - S[0].l) < cw * .155) bad.push(['star too small', +((S[0].r - S[0].l) / cw).toFixed(3)]);
    for (let q = 1; q < S.length; q++) if (S[q].l < S[q - 1].r - .1 && S[q].t < S[q - 1].b - .1) { bad.push(['stars touch', r, Math.round(cw)]); break; }
    if (S.length && (S[0].l - cr.left < cw * .05 || S[0].t - cr.top < cw * .05)) bad.push(['star over the frame', +((S[0].l - cr.left) / cw).toFixed(3), +((S[0].t - cr.top) / cw).toFixed(3)]);
    if (r < 3 && !c.querySelector('.art.pt')) bad.push(['painted stars not covered', r]);
    for (const im of imgs) { const s = star(im), x = (s.l + s.r) / 2, y = (s.t + s.b) / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue; const top = document.elementsFromPoint(x, y).find((e) => getComputedStyle(e).pointerEvents !== 'none'); if (!top || top === c || c.contains(top)) continue; const oc = top.closest('.card'), sib = c.parentElement && c.parentElement.contains(top); /* 다른 카드나 같은 줄의 요소가 덮으면 문제 · 그 밖(덮개 뒤의 카드)은 건너뜀 */
      if ((oc && oc !== c) || (sib && !c.contains(top))) { bad.push(['star hidden under', (top.className || top.tagName || '').toString().slice(0, 40), r, Math.round(cw)]); break; } behind = true; break; }
    if (behind) continue;
    const pub = c.querySelector('.pub'); if (pub) { const b = pub.getBoundingClientRect(); pubs++; if (S.some((s) => !(s.r <= b.left + .01 || s.b <= b.top + .01 || s.l >= b.right))) bad.push(['eye overlaps stars', r, Math.round(cw)]); }
    cards.push([r, +(cw / k).toFixed(1), +((S[0].r - S[0].l) / k).toFixed(1), c.classList.contains('x1') ? 'new' : 'old', +k.toFixed(2), res ? 'result' : c.closest('#hand') ? 'hand' : c.closest('#shelf') ? 'shelf' : c.closest('#pick2,.pick2') ? 'pick' : c.closest('#tut,.tut') ? 'tut' : c.closest('.mull,#mull') ? 'mull' : 'other']); }
  for (const c of document.querySelectorAll('.kc,.nxc')) { if (!vis(c)) continue; const b = c.querySelector('b'); if (!b) { bad.push(['chip no stars', c.className]); continue; } const imgs = [...b.querySelectorAll('img')], n = imgs.length, cr = c.getBoundingClientRect(), S = imgs.map(star);
    if (n < 1 || n > 3) bad.push(['chip stars', n]); if (!clear(b) || imgs.some((im) => !clear(im))) bad.push(['chip stars have a backing', getComputedStyle(b).backgroundColor]);
    if (S.some((s) => s.l < cr.left - .6 || s.t < cr.top - .6 || s.r > cr.right + .6)) bad.push(['chip star outside', Math.round(cr.width)]);
    if (n && (S[0].r - S[0].l) < cr.width * .22) bad.push(['chip star too small', +((S[0].r - S[0].l) / cr.width).toFixed(3)]);
    for (let q = 1; q < S.length; q++) if (S[q].l < S[q - 1].r - .1) { bad.push(['chip stars touch', Math.round(cr.width)]); break; }
    const si = c.querySelector('.si'); if (si && n) { const s = si.getBoundingClientRect(); if (S.some((q) => !(s.top >= q.b - .01 || s.left >= q.r - .01))) bad.push(['colour dot under the chip stars', Math.round(cr.width)]); }
    chips.push([n, Math.round(cr.width), n ? +(S[0].r - S[0].l).toFixed(1) : 0]); }
  return { bad, cards, chips, pubs }; }"""
STEP = """()=>{const l=window.__lc,v=l&&l.view;if(!v)return 'none';if(v.phase==='over')return 'over';if(document.querySelector('.intro'))return 'intro';if(l.busy)return 'busy';const c=s=>document.querySelector(s);
 if(v.phase==='mull'){if(!window.__seenMull){window.__seenMull=1;return 'mullshown'}c('#act-mull').click();return 'mull'}
 if(v.phase==='draw'){const p=document.querySelectorAll('#pick2 .card');if(v.draw&&v.draw.seat===v.me&&p.length===2){if(window.__seenPick!==v.turn){window.__seenPick=v.turn;return 'pickshown'}p[0].click();return 'draw'}return 'wait'}
 if(v.cur!==v.me)return 'wait';const mv=l.hint&&l.hint();if(!mv)return 'nohint';const k=c('#shelf .card.sel');if(k)k.click();document.querySelectorAll('#hand .card.sel').forEach(e=>e.click());
 if(mv.kind==='tidy')c(`#hand .card[data-id="${mv.hand[0]}"]`).click();c(`#shelf .card[data-id="${mv.shelf}"]`).click();const b=c('#act-'+mv.kind);if(b&&!b.disabled){if(window.__seenAct!==v.turn){window.__seenAct=v.turn;return 'actshown'}b.click();return mv.kind}return 'disabled'}"""
allbad = []
async def det(pg, where, shot=False):
    r = await pg.evaluate(DET); seen['cards'] += len(r['cards']); seen['chips'] += len(r['chips']); seen['where'][where] = seen['where'].get(where, 0) + 1
    for c in r['cards']:
        seen['tiers'].add((c[0], c[3])); z = seen.setdefault('zones', {}).setdefault(c[5], [999, 0, 999, 0]); z[0] = min(z[0], c[1]); z[1] = max(z[1], c[1]); z[2] = min(z[2], c[2]); z[3] = max(z[3], c[2])
    for c in r['chips']: z = seen.setdefault('zones', {}).setdefault('chip', [999, 0, 999, 0]); z[0] = min(z[0], c[1]); z[1] = max(z[1], c[1]); z[2] = min(z[2], c[2]); z[3] = max(z[3], c[2])
    seen['pubs'] = seen.get('pubs', 0) + r['pubs']
    for b in r['bad']: allbad.append([where] + b)
    if shot or r['bad']: await pg.screenshot(path=f'{OUT}/{tag}-{where}.jpg', type='jpeg', quality=88)
    return r
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or '/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=3 if W < 700 else 2, has_touch=True, is_mobile=W < 700, service_workers='block', reduced_motion='reduce')
        await ctx.add_init_script(f"try{{localStorage.setItem('lp-lang','{LANG}');localStorage.setItem('lingopet.lingocard.tut','1')}}catch(e){{}}")
        if os.getenv('SEED'): await ctx.add_init_script("(() => { let s = %d >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })()" % int(os.getenv('SEED')))      # 같은 패로 전후 비교용
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(BASE + '/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(1200)
        await pg.click('#go-ai'); await pg.wait_for_timeout(500); await pg.click(f'#ai-{N}'); await pg.click('#ai-start'); turns = 0; shots = set()
        for i in range(1200):
            s = await pg.evaluate(STEP)
            if s == 'over': break
            if s in ('mullshown', 'pickshown', 'actshown'):
                key = {'mullshown': 'mulligan', 'pickshown': 'pick', 'actshown': 'turn'}[s] + ('' if s == 'mullshown' else str(turns))
                first = s not in shots or (s == 'actshown' and turns in (6, 14)) or (s == 'pickshown' and turns == 7); shots.add(s)
                await det(pg, key if first else s, first)
            if s in ('take', 'meld', 'tidy'): turns += 1
            await pg.wait_for_timeout(130 if s in ('busy', 'wait', 'intro') else 60)
        await pg.wait_for_timeout(1600); await det(pg, 'result', True)
        check(f'AI {N}인 대전을 끝까지 ({turns}턴)', turns == 20, turns)
        href = await pg.evaluate("()=>document.querySelector('link[rel=stylesheet][href*=\"style.css\"]').getAttribute('href')"); check('스타일 주소에 화면 수정 표식(ui=)이 붙어 있음 (예전에 받아 둔 스타일을 다시 쓰지 않게)', 'ui=' in href, href)
        await pg.goto(BASE + '/lingocard/game/play-lp01.html'); await pg.wait_for_timeout(900); await pg.click('#tut-open'); await pg.wait_for_timeout(1000)
        for k in range(20):
            await pg.wait_for_timeout(700); await det(pg, f'tut-p{k + 1:02d}', k in (0, 2, 4, 6, 9, 13, 16, 18))
            await pg.evaluate("() => { const b = document.querySelector('#tut .tut-bot .action'); if (b) b.click(); }")
        await b.close()
    check(f"별 표시 문제 없음: 수 = 등급 · 배경 없음 · 카드 안 · 테두리 안 · 서로 안 닿음 · 폭의 15.5% 이상 · 가려지지 않음 (카드 {seen['cards']}번 · 작은 카드 {seen['chips']}번 확인)", not allbad, allbad[:6])
    check(f"1·2·3성, 옛 그림·새 그림 모두 나옴", {(1, 'old'), (2, 'old'), (2, 'new'), (3, 'old')} <= seen['tiers'], sorted(seen['tiers']))

    check('화면 오류 없음', not errs, errs[:2])
    json.dump({'bad': allbad, 'where': seen['where'], 'zones': seen.get('zones', {})}, open(f'{OUT}/{tag}-{N}p.json', 'w'), ensure_ascii=False)
    print(f"eye marks checked: {seen.get('pubs', 0)}")
    print('sizes (card width min–max px → visible star min–max px): ' + ' · '.join(f"{k} {v[0]:g}–{v[1]:g} → {v[2]:g}–{v[3]:g}" for k, v in sorted(seen.get('zones', {}).items())))
    print(f'RESULT {tag} {sum(res)} / {len(res)}')
asyncio.run(main())
