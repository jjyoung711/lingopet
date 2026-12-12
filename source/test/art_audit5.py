"""그림 선명도 감사: 폰(390x844, dpr3)에서 그림 원본 픽셀 대비 화면(기기 픽셀) 확대 배율 — 1.0↑ 이면 늘려 그려져 뿌옇다. python3 art_audit.py SP NTH [adult]"""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
SP = sys.argv[1] if len(sys.argv) > 1 else 'dog'; NTH = int(sys.argv[2]) if len(sys.argv) > 2 else 3; ADULT = len(sys.argv) > 3 and sys.argv[3] == 'adult'
HOOK = """
window.__au = {}; window.__scene = '';
(() => {
  const note = (src, r, kind) => { if (!src || !isFinite(r) || r <= 0) return; const k = kind + ' ' + src.replace(/^.*\\/(assets|walk|baby|clips|art|img|room)/, '$1').slice(0, 90); const o = window.__au[k] || (window.__au[k] = { max: 0, n: 0, sc: {} }); o.max = Math.max(o.max, r); o.n++; o.sc[window.__scene] = Math.max(o.sc[window.__scene] || 0, r); };
  const dpr = () => window.devicePixelRatio || 1;
  const oD = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
    try {
      let sw, dw; if (a.length >= 8) { sw = a[2]; dw = a[6]; } else if (a.length >= 4) { sw = img.naturalWidth || img.width; dw = a[2]; } else { sw = img.naturalWidth || img.width; dw = sw; }
      const m = this.getTransform(); const sc = Math.hypot(m.a, m.b);
      const src = img.currentSrc || img.src || (img.tagName === 'CANVAS' ? 'canvas#' + (img.className || img.width) : '');
      note(src, Math.abs(dw) * sc / Math.abs(sw), 'cv'); if (a.length >= 8) { const dh = a[7], sh = a[3], ra = (Math.abs(dw) / Math.abs(sw)) / (Math.abs(dh) / Math.abs(sh)); if (Math.abs(ra - 1) > 0.04) note(src, ra, 'ASPECT-cv'); }
    } catch (e) {}
    return oD.call(this, img, ...a);
  };
  window.__scan = () => {
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      if (el.tagName === 'IMG' && el.naturalWidth) { const m = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform); note(el.currentSrc, r.width * dpr() / el.naturalWidth, 'img'); continue; }
      const bi = cs.backgroundImage; if (bi && bi.startsWith('url(')) {
        const u = bi.slice(5, -2); const im = window.__imgs[u] || (window.__imgs[u] = Object.assign(new Image(), { src: u }));
        if (!im.naturalWidth) continue; const bs = cs.backgroundSize.split(' '); let w = parseFloat(bs[0]);
        if (cs.backgroundSize.includes('%')) w = r.width * parseFloat(bs[0]) / 100; else if (!isFinite(w)) w = bs[0] === 'contain' || bs[0] === 'cover' ? Math.min(r.width, r.height) * im.naturalWidth / im.naturalHeight : im.naturalWidth;
        note(u, w * dpr() / im.naturalWidth, 'bg');
      }
    }
  };
  window.__imgs = {};
})();
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT); await ctx.add_init_script("try{localStorage.setItem('lp-tour2','1')}catch(e){}"); await ctx.add_init_script("window.__walkFriends=[];"); await ctx.add_init_script(HOOK)
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8766/index.html'); await pg.wait_for_timeout(1500); await pg.mouse.click(5, 300)
        await adopt(pg, SP, NTH, 'Bo')
        await mod(pg, "S.tutorialDone = true; S.coins.balance = 900; S.dog.at = Date.now(); S.dog.petClean = 50; S.dog.food = 40; S.dog.water = 40; S.dog.aff = 60;")
        if ADULT:
            await pg.evaluate("""() => { const k = 'korean-study-guest-v1', S = JSON.parse(localStorage.getItem(k)), now = Date.now(); S.dog.xp = { v: 70, seg: now, nx: now + 864e5, at: now, src: 'born', told: 1 }; localStorage.setItem(k, JSON.stringify(S)); window.__skipExitSave = true; }""")
        ALL = {}
        async def harvest():
            try: au = await pg.evaluate('() => window.__au')
            except Exception: return
            for k, v in au.items():
                o = ALL.setdefault(k, {'max': 0, 'n': 0, 'sc': {}}); o['max'] = max(o['max'], v['max']); o['n'] += v['n']
                for a, b in v['sc'].items(): o['sc'][a] = max(o['sc'].get(a, 0), b)
        async def fresh():
            await harvest(); await pg.reload(); await pg.wait_for_timeout(1800)
        async def scan(label, secs=3.0):
            await pg.evaluate("(l) => { window.__scene = l; }", label)
            for _ in range(int(secs / 0.4)):
                await pg.wait_for_timeout(400)
                try: await pg.evaluate('() => window.__scan && window.__scan()')
                except Exception as e: pass
        async def tryc(sel, **kw):
            try: await pg.click(sel, timeout=2500, **kw); return True
            except Exception as e: print('  (skip', sel, ')'); return False
        async def clickseq(name, sels, secs=3.2):
            await fresh()
            for sel in sels:
                if not await tryc(sel, force=True): break
                await pg.wait_for_timeout(1300)
            await scan(name, secs)
        await clickseq('quest', ['.quest-cta'])
        await clickseq('album', ['.album-cta'])
        await clickseq('rank', ['.pr-rank'])
        await clickseq('shop', ['.pr-nav [data-k="shop"]'])
        await clickseq('shop-furn', ['.pr-nav [data-k="shop"]', '.sh-tabs button[data-k="furniture"]'])
        await clickseq('shop-acc', ['.pr-nav [data-k="shop"]', '.sh-tabs button[data-k="acc"]'])
        await clickseq('study', ['.study-main'])
        print('study screen', await pg.evaluate("() => document.getElementById('app').dataset.screen"))
        tiles = await pg.eval_on_selector_all('.tile-card, .hub-tile, .toc-card', 'els => els.length'); print('tiles', tiles)
        if tiles:
            await tryc('.tile-card >> nth=0', force=True); await pg.wait_for_timeout(1500); await scan('study-1', 3.0)
            print('screen2', await pg.evaluate("() => document.getElementById('app').dataset.screen"))
            tiles = await pg.eval_on_selector_all('.tile-card, .toc-card', 'els => els.length'); print('tiles2', tiles)
            if tiles:
                await tryc('.tile-card >> nth=0', force=True); await pg.wait_for_timeout(1500); await scan('study-2', 3.0)
                print('screen3', await pg.evaluate("() => document.getElementById('app').dataset.screen"))
        await harvest(); au = ALL; rows = sorted(au.items(), key=lambda kv: -kv[1]['max'])
        json.dump(au, open(f'/tmp/audit5_{SP}_{NTH}_{"adult" if ADULT else "baby"}.json', 'w'))
        for k, v in rows[:40]: print(f"{v['max']:.2f}x  n={v['n']:<4} {k}  {{{', '.join(f'{a}:{b:.2f}' for a,b in v['sc'].items())}}}")
        print('errors', errs); await b.close()
asyncio.run(main())
