"""그림 선명도 감사: 폰(390x844, dpr3)에서 그림 원본 픽셀 대비 화면(기기 픽셀) 확대 배율 — 1.0↑ 이면 늘려 그려져 뿌옇다. python3 art_audit.py SP NTH [adult]"""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt, INIT
from home2 import mod
SP = sys.argv[1] if len(sys.argv) > 1 else 'dog'; NTH = int(sys.argv[2]) if len(sys.argv) > 2 else 3; ADULT = len(sys.argv) > 3 and sys.argv[3] == 'adult'
HOOK = """
window.__au = {};
(() => {
  const note = (src, r, kind) => { if (!src || !isFinite(r) || r <= 0) return; const k = kind + ' ' + src.replace(/^.*\\/(assets|walk|baby|clips|art|img|room)/, '$1').slice(0, 90); const o = window.__au[k] || (window.__au[k] = { max: 0, n: 0 }); o.max = Math.max(o.max, r); o.n++; };
  const dpr = () => window.devicePixelRatio || 1;
  const oD = CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
    try {
      let sw, dw; if (a.length >= 8) { sw = a[2]; dw = a[6]; } else if (a.length >= 4) { sw = img.naturalWidth || img.width; dw = a[2]; } else { sw = img.naturalWidth || img.width; dw = sw; }
      const m = this.getTransform(); const sc = Math.hypot(m.a, m.b);
      const src = img.currentSrc || img.src || (img.tagName === 'CANVAS' ? 'canvas#' + (img.className || img.width) : '');
      note(src, Math.abs(dw) * sc / Math.abs(sw), 'cv');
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
        await pg.reload(); await pg.wait_for_timeout(1800)
        async def scan(label, ms=1200):
            for _ in range(4):
                await pg.wait_for_timeout(ms // 4)
                try: await pg.evaluate('() => window.__scan && window.__scan()')
                except Exception as e: pass
        await pg.wait_for_timeout(1200); await scan('room')
        ks = await pg.eval_on_selector_all('.pr-bar [data-k]', 'els => els.map(e => e.dataset.k)'); print('bar', ks)
        for k in ks:
            if k in ('shop', 'more', 'walk'): continue
            try:
                await pg.click(f'.pr-bar [data-k="{k}"]', force=True, timeout=2000); await scan(k, 2400)
            except Exception as e: print('skip', k, str(e)[:60])
            await pg.wait_for_timeout(2500)
        # 산책
        try:
            await pg.click('.rm-ent.front', timeout=2000); await pg.wait_for_timeout(1300); await pg.click('.pr-dmenu .dm-b[data-k="walk"]'); await pg.wait_for_timeout(900)
            if await pg.locator('.lsh-b').count(): await pg.click('.lsh-b'); await pg.wait_for_timeout(600)
            await pg.click('.walk-go'); await scan('walk', 4000)
        except Exception as e: print('walk skip', str(e)[:80])
        au = await pg.evaluate('() => window.__au'); rows = sorted(au.items(), key=lambda kv: -kv[1]['max'])
        for k, v in rows[:45]: print(f"{v['max']:.2f}x  n={v['n']:<4} {k}")
        print('errors', errs); await b.close()
asyncio.run(main())
