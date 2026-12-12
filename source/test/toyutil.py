"""Shared helpers for the pet-room tests: open the room, the toy inventory, drag a toy out, virtual-time rubbing."""
import time
G = "() => [...document.querySelectorAll('.pr-gauges .pr-g')].map(e => parseInt(e.innerText))"
# performance.now() can be pushed forward by tests (window.__adv) so that 25 s of rubbing does not take 25 s
CLOCK = "(() => { const pn = performance.now.bind(performance); window.__adv = 0; performance.now = () => pn() + window.__adv; })();"
async def room(pg):
    if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room':
        await pg.click('#btnPet'); await pg.wait_for_timeout(1800)
    if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok'); await pg.wait_for_timeout(300)
async def inv_open(pg):
    if not await pg.locator('.pr-inv.open').count():
        await pg.click('.pr-bar [data-k="toys"]', force=True); await pg.wait_for_timeout(420)
async def stage(pg):
    return await pg.evaluate("() => { const s = document.querySelector('.pr-stage').getBoundingClientRect(), b = document.querySelector('.pr-bar').getBoundingClientRect(), d = document.querySelector('.rm-dog').getBoundingClientRect(); return { l: s.left, t: s.top, w: s.width, h: s.height, bar: b.top, feet: d.bottom, dx: d.left + d.width / 2 }; }")
async def drag_toy(pg, tid, fx=0.72, dy=-30, release=True):
    """press the toy picture in the inventory, pull it up into the room, let go at (fx × room width, feet + dy)"""
    await inv_open(pg)
    r = await pg.evaluate(f"() => {{ const it = document.querySelector('.iv-it[data-id=\"{tid}\"]'); it.scrollIntoView({{ inline: 'center', block: 'nearest' }}); const a = it.querySelector('.art').getBoundingClientRect(); return [a.left + a.width / 2, a.top + a.height / 2]; }}")
    s = await stage(pg); tx = s['l'] + s['w'] * fx; ty = min(s['bar'] - 30, s['feet'] + dy)
    await pg.mouse.move(r[0], r[1]); await pg.mouse.down()
    for k in range(1, 9): await pg.mouse.move(r[0] + (tx - r[0]) * k / 8, r[1] + (ty - r[1]) * k / 8); await pg.wait_for_timeout(25)
    if release: await pg.mouse.up()
    return tx, ty
async def play(pg, tid, fx=0.72, limit=16, shot=None, shot_at=(2.2, 3.6)):
    """drag the toy out and wait for the play to finish → (seconds, record, max pieces, popup text)"""
    await pg.evaluate("() => { window.__toyDone = null; window.__toyStart = null; }")
    await drag_toy(pg, tid, fx); t0 = time.time(); pieces = 0; pops = ''; shots = 0
    s = await stage(pg); k = 0
    while time.time() - t0 < limit:
        if tid == 'cat.laser':          # the dot is steered by the finger: sweep it left and right on the floor
            k += 1; ph = (k % 40) / 40.0; u = 0.2 + 0.6 * (ph * 2 if ph < 0.5 else 2 - ph * 2)
            await pg.mouse.move(s['l'] + s['w'] * u, s['feet'] + 4); await pg.wait_for_timeout(45)
        else: await pg.wait_for_timeout(110)
        pieces = max(pieces, await pg.locator('.ptoy').count())
        if shot and shots < len(shot_at) and time.time() - t0 > shot_at[shots]: await pg.screenshot(path=f'shots/{shot}_{shots}.png'); shots += 1
        if await pg.evaluate("() => window.__toyDone"): break
    sec = time.time() - t0; done = await pg.evaluate("() => window.__toyDone")
    for _ in range(6):
        t = await pg.evaluate("() => [...document.querySelectorAll('.pt.txt.love b')].map(e => e.textContent).join('|')")
        if t: pops = t; break
        await pg.wait_for_timeout(60)
    await pg.wait_for_timeout(1000)
    return sec, done, pieces, pops
# rubbing with synthetic pointer events; time is advanced with window.__adv
RUBJS = """([ms, step, opt]) => { const dog = document.querySelector('.rm-dog'), spr = document.querySelector('.rm-dog .pet-spr').getBoundingClientRect(), box = dog.getBoundingClientRect();
  const id = opt.id || 7, type = opt.type || 'touch';
  const P = opt.pt ? opt.pt : opt.where === 'corner' ? [box.left + 3, box.top + 3] : [spr.left + spr.width * 0.5, spr.top + spr.height * (opt.v || 0.55)];
  const ev = (t, x, y, b) => dog.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: type, clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true, button: 0, buttons: b, pressure: b ? 0.5 : 0 }));
  if (!opt.keep) ev('pointerdown', P[0], P[1], 1);
  let k = 0;
  for (let t = 0; t < ms; t += step) { window.__adv += step; k++; if (!opt.still) ev('pointermove', P[0] + (k % 2 ? (opt.amp || 12) : -(opt.amp || 12)), P[1] + (k % 3) * 2, 1);
    if (opt.also) dog.dispatchEvent(new PointerEvent('pointermove', { pointerId: opt.also, pointerType: type, clientX: P[0] + (k % 2 ? -9 : 9), clientY: P[1] + 14, bubbles: true, buttons: 1, pressure: 0.5 })); }
  if (!opt.hold) ev('pointerup', P[0], P[1], 0);
  return [P[0], P[1]]; }"""
async def rub(pg, ms, step=200, **opt):
    return await pg.evaluate(RUBJS, [ms, step, opt])

# where the app thinks the body is (hover map), as a grid over the pet's box; '#' = body
MAPJS = """() => { const dog = document.querySelector('.rm-dog'), box = dog.getBoundingClientRect(), palm = document.querySelector('.pr-palm'), W = 30, H = 16, rows = [];
  for (let j = 0; j < H; j++) { let s = ''; for (let i = 0; i < W; i++) { dog.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', clientX: box.left + (i + 0.5) / W * box.width, clientY: box.top + (j + 0.5) / H * box.height, bubbles: true, buttons: 0 })); s += palm.classList.contains('on') ? '#' : '.'; } rows.push(s); }
  dog.dispatchEvent(new PointerEvent('pointerleave', { pointerId: 1, pointerType: 'mouse' }));
  return { rows, l: box.left, t: box.top, w: box.width, h: box.height }; }"""
def pick(m, ch, rx=4, ry=1):
    """a grid cell of kind ch whose neighbourhood (±rx, ±ry) is all ch → screen point"""
    R = m['rows']; H = len(R); W = len(R[0]); best = None
    for j in range(ry, H - ry):
        for i in range(rx, W - rx):
            if all(R[j + b][i + a] == ch for a in range(-rx, rx + 1) for b in range(-ry, ry + 1)):
                d = abs(j - H / 2) + abs(i - W / 2) * 0.3
                if best is None or d < best[0]: best = (d, i, j)
    if not best: return None
    return [m['l'] + (best[1] + 0.5) / W * m['w'], m['t'] + (best[2] + 0.5) / H * m['h']]
