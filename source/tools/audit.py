"""배포 전 전체 점검 — 앱의 화면을 자동으로 돌아다니며 문제를 목록으로 뽑음.
  실행:  python3 tools/audit.py lang ko  [out_dir]     한국어 화면 전체 (홈 → 공부 → 언어 → 카드 …) 를 BFS 로 돎
         python3 tools/audit.py lang en  [out_dir]     영어 화면 전체
         python3 tools/audit.py pets ko  [out_dir]     모든 품종을 입양해 펫 방(밥·물·청소·장난감 …) 화면을 점검
  준비:  사이트 폴더를 127.0.0.1:8766 으로 서비스 (cd site_out/korean-tamagotchi && python3 -m http.server 8766 --bind 127.0.0.1)
  결과:  out_dir/findings.jsonl (한 줄 = 문제 하나) · out_dir/screens.jsonl (본 화면 목록) · out_dir/shots/*.jpg (화면 사진)
  찾는 것: 콘솔·페이지 오류 / 깨진 그림·소리 파일(404) / 가로로 화면 밖으로 나간 것 / 글자 잘림 / 번역 빠짐(한국어 화면의 영어 · 영어 화면의 한글) /
          같은 글자가 한 화면에 두 번(제목과 카드 이름 등) / 너무 작은 누르는 곳 (한 변 30px 미만)
"""
import asyncio, json, os, re, sys, time
from playwright.async_api import async_playwright

U = 'http://127.0.0.1:8766/index.html'
MODE = sys.argv[1] if len(sys.argv) > 1 else 'lang'
LANG = sys.argv[2] if len(sys.argv) > 2 else 'ko'
OUT = sys.argv[3] if len(sys.argv) > 3 else f'/tmp/audit/{MODE}_{LANG}'
os.makedirs(OUT + '/shots', exist_ok=True)
INIT = ("Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true }); try { sessionStorage.setItem('ig-seen', '1'); } catch (e) {} window.__langNoAsk = 1;"
        "try { localStorage.setItem('lp-tour2','1'); localStorage.setItem('lp-tour','1'); localStorage.setItem('lp-lang','%s'); } catch (e) {}" % LANG)
IGNORE_CONSOLE = re.compile(r'accounts\.google|supabase\.co|android\.clients|ERR_(FAILED|CONNECTION|NAME|TUNNEL|PROXY|INTERNET)|Failed to load resource: net::|speechSynthesis|navigator\.vibrate|play\(\) request|AudioContext|autoplay', re.I)
ALLOW_LATIN = re.compile(r'^(XP|OK|LingoPet|LingoCard|Hangul|TOEIC|JLPT|Google|HSK|TOPIK|AM|PM|N[1-5]|[A-Z]{1,5}\d*|\d+[a-zA-Z%]*|[A-Za-z]{1,2})$')
CHECK_JS = r"""(lang) => {
  const vw = innerWidth, out = { over: [], clip: [], small: [], dup: [], text: [], img: [] };
  const app = document.getElementById('app'); if (!app) return out;
  const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  const scroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 1) return true; } return false; };
  const label = (e) => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ((e.textContent || '').trim() ? ' "' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24) + '"' : ''));
  if (document.documentElement.scrollWidth > vw + 1) out.over.push('page scrollWidth ' + document.documentElement.scrollWidth + ' > ' + vw);
  const all = [...app.querySelectorAll('*')].filter(vis);
  for (const e of all) {
    const r = e.getBoundingClientRect();
    if ((r.right > vw + 2 || r.left < -2) && r.width < vw * 1.5 && !scroller(e) && !e.closest('svg') && !/(pr-stage|pr-bg|stage|scene|bg|map)/.test(e.className && e.className.baseVal === undefined ? String(e.className) : '')) out.over.push(label(e) + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']');
    if (!e.children.length && (e.textContent || '').trim().length > 1) {
      const cs = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 2 && (cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis')) out.clip.push(label(e) + ' sw' + e.scrollWidth + '>cw' + e.clientWidth);
      else if (e.scrollHeight > e.clientHeight + 3 && cs.overflowY !== 'visible' && e.clientHeight > 0) out.clip.push(label(e) + ' sh' + e.scrollHeight + '>ch' + e.clientHeight);
    }
    if ((e.tagName === 'BUTTON' || e.getAttribute('role') === 'button' || e.tagName === 'A') && Math.min(r.width, r.height) < 30 && !e.closest('svg')) out.small.push(label(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    if (e.tagName === 'IMG' && e.complete && e.naturalWidth === 0 && e.src) out.img.push((e.currentSrc || e.src).split('/').slice(-2).join('/'));
  }
  /* 안쪽에 같은 종류가 또 있으면 바깥은 세지 않음 (한 카드를 두 번 세지 않게) */ const HS = 'h1,h2,h3,.h-title,.tx b,button b,.tile-card .tx,.hb-big+.tx'; const heads = {}; for (const e of all.filter((x) => x.matches(HS) && !x.querySelector(HS))) { const t = (e.textContent || '').trim().replace(/\s+/g, ' '); if (t.length >= 2 && !/^[\d\s\/%.:+-]+$/.test(t)) heads[t] = (heads[t] || 0) + 1; }
  for (const k in heads) if (heads[k] > 1) out.dup.push(k + ' ×' + heads[k]);
  const w = document.createTreeWalker(app, NodeFilter.SHOW_TEXT), seen = new Set();
  for (let n; (n = w.nextNode());) {
    const t = n.nodeValue.trim().replace(/\s+/g, ' '); if (t.length < 2) continue; const p = n.parentElement; if (!p || !vis(p) || p.closest('script,style,svg,[lang],[data-learn],.learn,.word,.sw-card,.jt-pic')) continue;
    if (lang === 'ko') { const m = t.match(/[A-Za-z][A-Za-z'’-]{2,}/g); if (m && m.some((x) => !/^(XP|OK|LingoPet|LingoCard|Hangul|TOEIC|JLPT|Google|HSK|TOPIK)$/.test(x)) && !seen.has(t)) { seen.add(t); out.text.push(t.slice(0, 60)); } }
    else if (/[가-힣]/.test(t) && !seen.has(t) && p.closest('button,h1,h2,h3,.h-title,.tx,label,.cta,.pr-bar,.hub-ver')) { seen.add(t); out.text.push(t.slice(0, 60)); }
  }
  for (const k of Object.keys(out)) out[k] = [...new Set(out[k])].slice(0, 8);
  return out;
}"""

async def adopt(pg, sp='dog', nth=1, name='Yuni'):
    if await pg.locator('.hub-shop, .hub-pet').count(): await pg.click('.hub-shop, .hub-pet')
    await pg.wait_for_timeout(1500)
    await pg.click('.j-next'); await pg.wait_for_timeout(300)
    await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(600)
    await pg.click(f'.j-sp[data-sp="{sp}"]'); await pg.wait_for_timeout(400)
    await pg.click(f'.j-breed >> nth={nth}'); await pg.wait_for_timeout(300)
    await pg.click('.j-next'); await pg.wait_for_timeout(400)
    await pg.fill('.j-field input', name); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(800)
    await pg.click('.j-next'); await pg.wait_for_timeout(2500)

class Run:
    def __init__(s, pg):
        s.pg = pg; s.cons = []; s.bad = []; s.n = 0
        pg.on('console', lambda m: s.cons.append(m.text[:200]) if m.type == 'error' and not IGNORE_CONSOLE.search(m.text) else None)
        pg.on('pageerror', lambda e: s.cons.append('PAGEERROR ' + str(e)[:200]))
        pg.on('response', lambda r: s.bad.append(f'{r.status} {r.url.split("127.0.0.1:8766/")[-1][:90]}') if r.status >= 400 and '127.0.0.1:8766' in r.url else None)
        pg.on('requestfailed', lambda r: s.bad.append('FAILED ' + r.url.split('127.0.0.1:8766/')[-1][:90]) if '127.0.0.1:8766' in r.url else None)
    async def clean(s):
        await s.pg.evaluate("() => { document.querySelectorAll('.pc-zoom .pz-ok').forEach((b) => b.click()); document.querySelectorAll('.pc-zoom, .tour, .al-ask').forEach((b) => b.remove()); }")
    async def home(s):
        await s.pg.goto(U); await s.pg.wait_for_timeout(2200); await s.clean()
    async def check(s, key, ctx):
        pg = s.pg; await pg.wait_for_timeout(500); await s.clean()
        res = await pg.evaluate(CHECK_JS, LANG)
        s.n += 1; shot = f'shots/{s.n:03d}.jpg'
        try: await pg.screenshot(path=f'{OUT}/{shot}', type='jpeg', quality=55)
        except Exception: shot = ''
        title = await pg.evaluate("() => { const t = document.querySelector('.shell-title, #shellTitle, .shell-head b'); return t ? t.textContent.trim() : ''; }")
        scr = await pg.evaluate("() => document.getElementById('app') ? document.getElementById('app').dataset.screen || '' : ''")
        with open(OUT + '/screens.jsonl', 'a', encoding='utf-8') as f: f.write(json.dumps({'n': s.n, 'key': key, 'ctx': ctx, 'title': title, 'screen': scr, 'shot': shot}, ensure_ascii=False) + '\n')
        found = []
        for k, label in (('over', '화면 밖으로 나감'), ('clip', '글자 잘림'), ('small', '누르는 곳이 너무 작음'), ('dup', '같은 글자 두 번'), ('text', '번역 빠짐 의심'), ('img', '깨진 그림')):
            for v in res.get(k, []): found.append({'type': k, 'what': label, 'detail': v})
        for v in dict.fromkeys(s.cons): found.append({'type': 'console', 'what': '콘솔·페이지 오류', 'detail': v})
        for v in dict.fromkeys(s.bad): found.append({'type': 'http', 'what': '파일 못 받음', 'detail': v})
        s.cons.clear(); s.bad.clear()
        with open(OUT + '/findings.jsonl', 'a', encoding='utf-8') as f:
            for x in found: f.write(json.dumps(dict(x, n=s.n, key=key, ctx=ctx, title=title, lang=LANG), ensure_ascii=False) + '\n')
        return len(found)

CHILD = ".tile-card:not(.sw-mode-x), .hub-card, .hub-shop, .hub-pet"
async def children(pg):
    return await pg.evaluate("""(sel) => [...document.querySelectorAll('#app ' + sel)].filter((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 20 && r.height > 20 && cs.display !== 'none' && cs.visibility !== 'hidden'; }).map((e) => (e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 28))""", CHILD)

async def replay(r, path):
    await r.home()
    for step in path:
        sel, i = step
        if sel.startswith('#'):      # 맨 아래 막대 단추(#btnWork · #btnPet)는 자바스크립트로 누름 (방 화면에서는 가려져 있을 수 있음)
            if not await r.pg.evaluate("(s) => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }", sel): return False
        else:
            try: await r.pg.locator(f'#app {sel}').nth(i).click(timeout=4000, force=True)
            except Exception: return False
        await r.pg.wait_for_timeout(750); await r.clean()
    return True

async def lang_sweep(p, cap=140):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT)
    pg = await ctx.new_page(); r = Run(pg)
    await pg.goto(U); await pg.wait_for_timeout(2400); await adopt(pg); await r.clean()
    t0 = time.time(); seen = set(); queue = [([], 'home')]
    while queue and r.n < cap and time.time() - t0 < 1700:
        path, name = queue.pop(0)
        if not await replay(r, path): continue
        key = ' > '.join(f'{s[0]}[{s[1]}]' for s in path) or 'home'
        n = await r.check(key, name); print(f'[{r.n}] {name or "home"}  ({n} findings)  depth={len(path)}', flush=True)
        if len(path) >= 4: continue
        entries = [('#btnWork', 0)] if not path else []
        if not path: kids = [('#btnWork', 0), ('#btnPet', 0)]
        else:
            names = await children(pg); kids = [(CHILD, i) for i in range(min(len(names), 8))]
        sub = []
        if path: sub = [(k, f'{name} > {names[i]}') for i, k in enumerate(kids)]
        else: sub = [(k, nm) for k, nm in zip(kids, ['공부' if LANG == 'ko' else 'Study', '펫 방' if LANG == 'ko' else 'Pet room'])]
        for k, nm in sub:
            sig = (len(path), nm)
            if sig in seen: continue
            seen.add(sig); queue.append((path + [k], nm))
    await b.close()

async def goroom(pg):      # 방 화면이 아니면 아래 막대의 펫 단추(#btnPet)를 자바스크립트로 누름
    if await pg.evaluate("() => (document.getElementById('app') || {dataset: {}}).dataset.screen") != 'room': await pg.evaluate("() => { const e = document.getElementById('btnPet'); if (e) e.click(); }")

async def breeds(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
    await ctx.add_init_script(INIT); pg = await ctx.new_page(); await pg.goto(U); await pg.wait_for_timeout(2400)
    if await pg.locator('.hub-shop, .hub-pet').count(): await pg.click('.hub-shop, .hub-pet')
    await pg.wait_for_timeout(1500); await pg.click('.j-next'); await pg.wait_for_timeout(300)
    await pg.fill('.j-field input', 'Mina'); await pg.press('.j-field input', 'Enter'); await pg.wait_for_timeout(600)
    out = []
    for sp in await pg.evaluate("() => [...document.querySelectorAll('.j-sp[data-sp]')].map((e) => e.dataset.sp)"):
        await pg.click(f'.j-sp[data-sp="{sp}"]'); await pg.wait_for_timeout(350)
        out.append((sp, await pg.locator('.j-breed').count()))
    await b.close(); return out

async def pets_sweep(p):
    todo = [(sp, i) for sp, n in await breeds(p) for i in range(n)]
    if os.environ.get('AUDIT_ONLY'): todo = [t for t in todo if f'{t[0]}:{t[1]}' in os.environ['AUDIT_ONLY'].split(',')]      # 예: AUDIT_ONLY=hamster:0,dog:1
    print('breeds', len(todo), flush=True)
    for sp, i in todo:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); pg = await ctx.new_page(); r = Run(pg)
        try:
            await pg.goto(U); await pg.wait_for_timeout(2400); await adopt(pg, sp, i, 'Yuni'); await r.clean()
            await r.home(); await goroom(pg); await pg.wait_for_timeout(1800); await r.clean()
            await pg.evaluate("() => document.querySelectorAll('.pr-tut .ok').forEach((b) => b.click())")
            keys = await pg.evaluate("() => [...document.querySelectorAll('.pr-bar [data-k]')].map((e) => e.dataset.k)")
            print(f'{sp}#{i} room ok · bar: {keys}', flush=True)
            n = await r.check(f'{sp}#{i} room', f'{sp}#{i}'); print('  room findings', n, flush=True)
            for k in keys:
                await r.home(); await goroom(pg); await pg.wait_for_timeout(1500); await r.clean()
                await pg.evaluate("() => document.querySelectorAll('.pr-tut .ok').forEach((b) => b.click())")
                try: await pg.click(f'.pr-bar [data-k="{k}"]', force=True, timeout=3000)
                except Exception: continue
                await pg.wait_for_timeout(1400)
                n = await r.check(f'{sp}#{i} {k}', f'{sp}#{i} {k}'); print(f'  {k}: {n} findings', flush=True)
        except Exception as e:
            print('ERR', sp, i, str(e)[:120], flush=True)
        await b.close()

async def main():
    async with async_playwright() as p:
        if MODE == 'lang': await lang_sweep(p)
        else: await pets_sweep(p)
asyncio.run(main())
