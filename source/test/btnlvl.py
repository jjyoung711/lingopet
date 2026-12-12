"""Pet screens: in every row of cards, the action buttons (buy / get / apply / wear, or the Owned/Equipped tag) sit at the same height."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from coins import adopt
U = 'http://127.0.0.1:8766/'
MEASURE = r"""(sel) => {
  const cards = [...document.querySelectorAll(sel)].filter(c => c.offsetParent && c.getBoundingClientRect().height > 20);
  const act = (c) => { const L = [...c.querySelectorAll('button, .dc-eq, .sh-own, .price-tag, .owned-tag')].filter(e => e.offsetParent && !e.matches('.dc-prev, .wr-pic, .sh-ic, [class*=prev]') && e.getBoundingClientRect().height > 12); return L[L.length - 1]; };
  const rows = {};
  cards.forEach(c => { const r = c.getBoundingClientRect(), a = act(c); if (!a) return; const k = Math.round(r.top + scrollY); const b = a.getBoundingClientRect();
    (rows[k] = rows[k] || []).push({ cls: c.className.split(' ').slice(0, 3).join('.'), t: Math.round(b.top - r.top), bt: Math.round(r.bottom - b.bottom), txt: (a.textContent || '').trim().slice(0, 10), h: Math.round(r.height) }); });
  return Object.values(rows).filter(r => r.length > 1).map(r => ({ spread: Math.max(...r.map(x => x.t)) - Math.min(...r.map(x => x.t)), gap: Math.max(...r.map(x => x.bt)), r }));
}"""
SEL = '.tile-card, .sh-tier, .sh-deco, .lsh-buy'
async def report(pg, tag, shot):
    rows = await pg.evaluate(MEASURE, SEL); bad = [r for r in rows if r['spread'] > 1]
    print(f'{tag:<22} rows {len(rows):>3}  misaligned {len(bad):>2}  bottom gaps {sorted({x["bt"] for r in rows for x in r["r"]})}')
    for r in bad[:4]: print('     ', r['spread'], [(x['cls'], x['t'], x['txt']) for x in r['r']][:4])
    if shot: await pg.screenshot(path=f'/home/claude/hub/test/shots/bl_{tag}.png', full_page=True)
    if '--rowshot' in sys.argv and bad:
        k = 0
        for c in await pg.query_selector_all(SEL):
            t = await c.evaluate("c => c.querySelector('.wr-wear, .dc-eq, .st') ? 1 : 0")
            if t and k < 1:
                par = await c.evaluate_handle("c => c.parentElement"); await par.scroll_into_view_if_needed(); await par.screenshot(path=f'/home/claude/hub/test/shots/row_{tag}.png'); k += 1
    return len(bad)
async def main():
    shot = '--shot' in sys.argv
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for (sp, nth, rich) in [('dog', 0, 0), ('hamster', 0, 0), ('dog', 3, 1), ('rabbit', 0, 1)]:
            for (W, H) in ([(390, 844), (320, 568)] if not rich else [(320, 568)]):
                ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True, is_mobile=True)
                pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                await pg.goto(U + 'index.html'); await pg.wait_for_timeout(2200); await adopt(pg, sp, nth)
                if await pg.evaluate("() => document.querySelector('#app').dataset.screen") != 'room': await pg.click('#btnMe'); await pg.wait_for_timeout(1500)
                tot = 0
                if rich:      # owned things: Owned / Wear / Place / Apply / Equipped next to buy buttons in one row
                    await pg.click('#btnMenu'); await pg.click('.mm-row[data-k="settings"]'); await pg.wait_for_timeout(700)
                    await pg.fill('.ms-ci', 'yunilove'); await pg.click('.ms-cb'); await pg.wait_for_timeout(600)
                    got = [await pg.inner_text('.ms-cm')]; await pg.keyboard.press('Escape'); await pg.wait_for_timeout(600)
                    if await pg.locator('.ms-close, .sheet .x').count(): await pg.click('.ms-close, .sheet .x', force=True); await pg.wait_for_timeout(500)
                    await pg.click('.pr-nav [data-k="shop"]', force=True); await pg.wait_for_timeout(700)
                    for tab, sel, n in [('furniture', '.sh-tier .buy:not(.short)', 3), ('wear', '.wr-card .buy:not(.short)', 3), ('toys', '.sh-item .buy:not(.short)', 1)]:
                        await pg.click(f'.sh-tabs button[data-k="{tab}"]'); await pg.wait_for_timeout(500)
                        for _ in range(n):
                            if await pg.locator(sel).count(): await pg.locator(sel).first.click(); await pg.wait_for_timeout(700)
                    got.append(await pg.inner_text('#btnMe') if await pg.locator('#btnMe').count() else '')
                    await pg.click('.my-tabs button[data-k="room"]'); await pg.wait_for_timeout(1500)
                    if sp == 'dog':
                        await pg.click('.walk-cta', force=True); await pg.wait_for_timeout(900)
                        if await pg.locator('.lsh-b:not(.short)').count(): await pg.click('.lsh-b'); await pg.wait_for_timeout(600)
                        await pg.click('#btnBack'); await pg.wait_for_timeout(1200)
                    print('   rich setup', got)
                if sp == 'dog':
                    await pg.click('.walk-cta', force=True); await pg.wait_for_timeout(900); tot += await report(pg, f'{sp}{W}_walk', shot)
                    await pg.click('#btnBack'); await pg.wait_for_timeout(1200)
                await pg.click('.pr-nav [data-k="shop"]'); await pg.wait_for_timeout(700)
                for k in ['care', 'furniture', 'toys', 'decor', 'wear', 'mine']:
                    if (W, k) == (320, 'mine') and rich: await pg.screenshot(path=f'/home/claude/hub/test/shots/bl_{sp}{W}_mine_rich.png')
                    await pg.click(f'.sh-tabs button[data-k="{k}"]'); await pg.wait_for_timeout(600); tot += await report(pg, f'{sp}{W}_{k}', shot)
                if rich:
                    await pg.click('.sh-tabs button[data-k="mine"]'); await pg.wait_for_timeout(600)
                    rows = await pg.evaluate("""() => [...document.querySelectorAll('.mi-row')].filter(r => r.offsetParent).map(r => { const R = r.getBoundingClientRect(), b = r.querySelector('.mi-b'), B = b.getBoundingClientRect(); return [Math.round(B.right - R.right), Math.round((B.top + B.bottom) / 2 - (R.top + R.bottom) / 2), Math.round(B.height)]; })""")
                    print('   my items rows (right inset, v-center offset, h):', rows[:8])
                    await pg.locator('.shop-body').screenshot(path=f'/home/claude/hub/test/shots/mine_{sp}.png')
                    await pg.click('.my-tabs button[data-k="room"]'); await pg.wait_for_timeout(1500)
                    if await pg.locator('.pr-tut .ok').count() and await pg.locator('.pr-tut').is_visible(): await pg.click('.pr-tut .ok'); await pg.wait_for_timeout(300)
                    await pg.click('.pr-bar [data-k="toys"]', force=True); await pg.wait_for_timeout(700)
                    await pg.screenshot(path=f'/home/claude/hub/test/shots/inv_{sp}.png')
                print('   total misaligned rows', tot, '| errors', errs[:2]); await ctx.close()
        await b.close()
asyncio.run(main())
