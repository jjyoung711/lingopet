"""그림 속 작은 별(옛 1·2성 그림)이 덮는 조각(.pt = 같은 그림을 옆으로 민 것) 밑에 다 들어가는지 픽셀로 확인. 큰 별은 숨기고 조각을 검게 그려서 봄. 2성은 1성에서 잰 별을 폭의 11.4% 옮겨서 봄.
새 2성 그림은 그림마다 별 자리가 달라 눈으로 확인. usage: ui_stars_cover.py BASE [mode=card|result|chip|eye] [crop.png]"""
import asyncio, io, sys
from PIL import Image
from playwright.async_api import async_playwright
BASE = sys.argv[1]; MODE = sys.argv[2] if len(sys.argv) > 2 else 'card'; CROP = sys.argv[3] if len(sys.argv) > 3 else None; SC = 4
PRE = "const C = await import('./cards.mjs?lc=7'), R = await import('./rules.mjs?lc=7'); document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;padding:20px;background:#fff'; const st0 = document.getElementById('mode') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'mode' })); st0.textContent = '';"
JS = "async (a) => { " + PRE + """ const host = document.createElement('div'); host.id = 'host'; host.style.cssText = 'display:inline-block';
  const el = C.cardEl({ id: 'x', s: a.s, r: a.r, m: R.FREE[a.s][a.i], b: a.b, st: 'adult' });
  if (a.mode === 'result') { host.id = 'sheet'; host.className = 'result'; host.style.cssText = 'position:static;display:block;width:340px;padding:0;margin:0;transform:none;animation:none;box-shadow:none;--result-thumb:' + a.w + 'px'; const g = document.createElement('div'); g.className = 'mypairs'; const d = document.createElement('div'); d.className = 'mypair'; const two = document.createElement('span'); two.className = 'two'; d.append(two); g.append(d); host.append(g); two.append(el); }
  else { el.style.setProperty('--cw', a.w + 'px'); host.append(el); }
  document.body.append(host); await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); el.style.boxShadow = 'none'; el.style.transition = 'none'; el.style.animation = 'none'; const r = el.getBoundingClientRect();
  return { box: [r.left, r.top, r.width, r.height], stars: [...el.querySelectorAll('.st img')].map((e) => { const q = e.getBoundingClientRect(); return [(q.left - r.left) / r.width, (q.top - r.top) / r.width, q.width / r.width]; }) }; }"""
CHIP = "async (a) => { " + PRE + """ const c = { id: 'x', s: a.s, r: a.r, m: R.FREE[a.s][a.i], b: a.b, st: 'adult' }, stars = ('<img src="' + C.STAR + '" alt="">').repeat(a.r), art = `<img src="${C.ART(c)}" alt="" draggable="false">`, pt = a.r < 3 ? `<img class="pt" src="${C.ART(c)}" alt="">` : '', kc = `<i class="kc sc-${a.s}">${art}${pt}<b>${stars}</b></i>`, nx = `<span class="nxc sc-${a.s}">${art}${pt}<i class="si"></i><b>${stars}</b></span>`;
  const H = { seat2: `<div class="seats" style="--n: 2"><div class="seat"><span class="kn">${kc}</span></div></div>`, seat4: `<div class="seats" style="--n: 4"><div class="seat"><span class="kn">${kc}</span></div></div>`, tut: kc, tq: `<div class="tq-l">${kc}</div>`, next: `<div class="pile">${nx}</div>`, big: `<div class="tut"><div class="pile tbigpile"><span class="nx">${nx}</span></div></div>` };
  const host = document.createElement('div'); host.style.cssText = 'display:inline-block;animation:none'; host.innerHTML = H[a.kind]; document.body.append(host);
  await Promise.all([...document.images].map((im) => im.decode().catch(() => {}))); const k = host.querySelector('.kc,.nxc'); k.style.boxShadow = 'none'; k.style.animation = 'none'; const r = k.getBoundingClientRect();
  const rc = (e) => { const q = e.getBoundingClientRect(); return [q.left - r.left, q.top - r.top, q.right - r.left, q.bottom - r.top]; }, vis = (q) => [q[0] + (q[2] - q[0]) * .125, q[1] + (q[3] - q[1]) * .135, q[0] + (q[2] - q[0]) * .875, q[1] + (q[3] - q[1]) * .844];      /* 별 그림 안에서 실제로 보이는 별 */
  return { box: [r.left, r.top, r.width, r.height], stars: [...k.querySelectorAll('b img')].map(rc).map(vis), si: k.querySelector('.si') ? rc(k.querySelector('.si')) : null }; }"""
EYE = "async (ws) => { " + PRE + """ document.body.style.width = 'max-content'; const bad = [];
  for (const w of ws) { const row = document.createElement('div'); row.className = 'hand'; row.style.cssText = 'display:flex;gap:8px;align-items:flex-end;margin:0 0 8px;justify-content:flex-start;min-height:0';
    for (const [s, i, r] of [['bath', 0, 1], ['bath', 1, 2], ['bath', 4, 2], ['bath', 5, 3], ['snack', 5, 3]]) { const el = C.cardEl({ id: s + i + w, s, r, m: R.FREE[s][i], b: 'maltese', st: 'adult' }); el.style.setProperty('--cw', w + 'px'); const e = document.createElement('i'); e.className = 'pub'; e.innerHTML = C.IC.eye; el.append(e); row.append(el); }
    document.body.append(row); }
  await Promise.all([...document.images].map((im) => im.decode().catch(() => {})));
  for (const c of document.querySelectorAll('.card')) { const b = c.querySelector('.pub').getBoundingClientRect(), cr = c.getBoundingClientRect();
    for (const im of c.querySelectorAll('.st img')) { const q = im.getBoundingClientRect(), a = { right: q.left + q.width * .875, bottom: q.top + q.height * .844 }; if (!(a.right <= b.left + .01 || a.bottom <= b.top + .01)) { bad.push(['overlap', Math.round(cr.width), c.dataset.r, [a.right - cr.left, b.left - cr.left].map((v) => +v.toFixed(1))]); break; } }
    if (b.bottom > cr.bottom || b.right > cr.right) bad.push(['eye outside', Math.round(cr.width)]); }
  return { bad, n: document.querySelectorAll('.card').length }; }"""
async def shot(pg, box, css):
    await pg.evaluate("(c) => { document.getElementById('mode').textContent = c; }", css)
    b = await pg.screenshot(clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]}, type='png'); return Image.open(io.BytesIO(b)).convert('RGB')
def foot_of(plain, cw, x0, y0):      # 1성 그림의 민무늬 바탕과 다른 픽셀 = 그림 속 별
    px = plain.load(); k = plain.size[0] / cw; bg = px[int(cw * .40 * k), int(cw * .12 * k)]
    return k, [(x, y) for y in range(int(cw * y0 * k), int(cw * .20 * k)) for x in range(int(cw * x0 * k), int(cw * .19 * k)) if sum(abs(px[x, y][i] - bg[i]) for i in range(3)) > 36]
def shows(fp, plain, mask, r):      # 그림 속 별 픽셀 가운데 큰 별(검은 실루엣)에 덮이지 않은 것 · 덮임 = 밝기가 원래의 40% 아래
    pp, mp = plain.load(), mask.load(); pitch = round(fp['cw'] * .114 * fp['k']); W = mask.size[0]
    return [(x + dx, y) for (x, y) in fp['foot'] for dx in ((0,) if r == 1 else (0, pitch)) if x + dx < W and sum(mp[x + dx, y]) > .4 * max(sum(pp[x + dx, y]), 150)]
SIL = '.card .st,.kc b,.nxc b{visibility:hidden!important}.pt{filter:brightness(0)!important}.card::after{display:none!important}.nxc .si{visibility:hidden!important}'
HID = '.pt{display:none!important}.card .st,.kc b,.nxc b,.nxc .si{visibility:hidden!important}.card::after{display:none!important}'
async def main():
    bad = []; n = 0; worst = None
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 500, 'height': 400}, device_scale_factor=SC)
        await pg.goto(BASE + '/lingocard/game/index.html'); await pg.wait_for_timeout(600)
        if MODE == 'eye':
            r = await pg.evaluate(EYE, [46, 50, 56, 60, 64, 69, 70, 76, 84, 100, 110]); await b.close()
            print(('OK   ' if not r['bad'] else 'FAIL ') + f"눈 표시와 별이 겹치지 않음 (카드 {r['n']}장 · 폭 46~110px × 1·2·3성)", r['bad'][:6] if r['bad'] else ''); return
        if MODE == 'chip':
            sizes = {}
            for kind in ('seat2', 'seat4', 'tut', 'tq', 'next', 'big'):
                for s, br in [('bath', 'maltese'), ('snack', 'hamster'), ('nap', 'korshort'), ('play', 'capybara')]:
                    fp = None
                    for r, i in ((1, 0), (2, 1), (2, 3), (3, 5)):      # 1성 · 옛 2성 · 새 2성 · 3성
                        g = await pg.evaluate(CHIP, {'kind': kind, 's': s, 'r': r, 'i': i, 'b': br}); box = g['box']; cw, chh = box[2], box[3]; n += 1; sizes[kind] = [round(cw), round(chh), round(g['stars'][0][2] - g['stars'][0][0], 1)]
                        if len(g['stars']) != r: bad.append([kind, s, r, 'star count', len(g['stars'])])
                        if any(q[0] < -.6 or q[1] < -.6 or q[2] > cw + .6 for q in g['stars']): bad.append([kind, s, r, 'star outside the chip', [round(v, 1) for v in g['stars'][-1]]])
                        if g['si'] and not (g['si'][1] >= max(q[3] for q in g['stars']) - .01 or g['si'][0] >= max(q[2] for q in g['stars']) - .01): bad.append([kind, s, r, 'colour dot under the stars', g['si']])
                        if i > 1: continue
                        plain = await shot(pg, box, HID)
                        if r == 1:
                            k, foot = foot_of(plain, cw, .07, .08)      # 7%·8%부터: 작은 카드의 둥근 모서리(바깥 흰 바탕)를 별로 세지 않게
                            if len(foot) < (cw * k * .03) ** 2: bad.append([kind, s, r, 'painted star not found', len(foot)]); fp = None; continue
                            fp = {'k': k, 'foot': foot, 'cw': cw}
                        if not fp: continue
                        mask = await shot(pg, box, SIL); out = shows(fp, plain, mask, r)
                        if out: bad.append([kind, s, r, 'painted star shows', len(out), 'of', len(fp['foot']) * r, 'px ·', round(len(out) / fp['k'] ** 2, 2), 'css px²']); worst = worst or (plain, mask, await shot(pg, box, ''))
            await b.close()
            if worst and CROP: o = Image.new('RGB', (worst[0].size[0] * 3 + 16, worst[0].size[1]), (255, 255, 255)); [o.paste(im, (j * (im.size[0] + 8), 0)) for j, im in enumerate(worst)]; o.save(CROP)
            print(('OK   ' if not bad else 'FAIL ') + f'작은 카드: 그림 속 별이 덮는 조각 밑에 다 가려짐 · 별이 잘리지 않음 · 색 표시와 겹치지 않음 ({n}가지 · 배율 {SC})', bad[:8] if bad else '', '· 크기(폭,높이,별)', sizes); return
        widths = [150, 104, 100, 92, 84, 76, 64, 60, 56, 49, 48, 46, 40, 34, 30, 28] if MODE == 'card' else [38, 34, 30, 26, 22]
        for w in widths:
            for s, br in [('bath', 'maltese'), ('snack', 'hamster'), ('nap', 'korshort'), ('play', 'capybara')]:
                fp = None
                for r, i in ((1, 0), (2, 1)):
                    try: g = await pg.evaluate(JS, {'w': w, 's': s, 'r': r, 'i': i, 'b': br, 'mode': MODE})
                    except Exception as e: bad.append([w, s, r, 'render', str(e)[:80]]); continue
                    box = g['box']; cw = box[2]; plain = await shot(pg, box, HID)
                    if r == 1:
                        k, foot = foot_of(plain, cw, .04, .05)
                        if len(foot) < (cw * k * .03) ** 2: bad.append([w, s, r, 'painted star not found', len(foot)]); continue
                        fp = {'k': k, 'foot': foot, 'cw': cw}
                    if not fp: continue
                    mask = await shot(pg, box, SIL); n += 1; out = shows(fp, plain, mask, r)
                    if out: bad.append([w, s, r, 'painted star shows', len(out), 'of', len(fp['foot']) * r, 'px ·', round(len(out) / fp['k'] ** 2, 2), 'css px²']); worst = worst or (plain, mask, await shot(pg, box, ''))
        await b.close()
    if worst and CROP: o = Image.new('RGB', (worst[0].size[0] * 3 + 16, worst[0].size[1]), (255, 255, 255)); [o.paste(im, (j * (im.size[0] + 8), 0)) for j, im in enumerate(worst)]; o.save(CROP)
    print(('OK   ' if not bad else 'FAIL ') + f'그림 속 별이 덮는 조각 밑에 다 가려짐 ({MODE} · {n}가지 · 배율 {SC})', bad[:8] if bad else '')
asyncio.run(main())
