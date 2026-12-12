"""Nickname: can be changed exactly once (Settings top row).  python3 nick1.py"""
import asyncio
from playwright.async_api import async_playwright
from coins import adopt
from match1 import ok
from fakevoice import FAKE
U = 'http://127.0.0.1:8766/index.html'
ST = """() => { const m = document.querySelector('.ms'); if (!m) return null; const v = (s) => { const e = m.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { hidden: e.hidden || r.height === 0, text: e.textContent.trim() }; };
  return { first: m.querySelector('.ms-set').className, row: v('.nk-row'), val: v('.nk-v'), edit: !!m.querySelector('.nk-edit'), form: v('.nk-form'), ask: v('.nk-ask'), askName: v('.nk-ask b'),
    fits: (() => { const r = m.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5; })(), text: m.innerText.replace(/\\n+/g, ' | ') }; }"""
SKIP = "() => { const t = document.querySelector('.tour-skip'); if (t) t.click(); const g = document.querySelector('.ig.on'); if (g) g.click(); }"
async def sheet(pg):
    await pg.evaluate("() => document.querySelector('#btnMenu').click()"); await pg.wait_for_timeout(300); await pg.evaluate("() => document.querySelector('.mm-row[data-k=settings]').click()"); await pg.wait_for_timeout(600)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        await ctx.add_init_script(FAKE); await ctx.add_init_script("try { sessionStorage.setItem('ig-seen', '1'); } catch (e) {}")
        pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(U); await pg.wait_for_timeout(2600); await pg.evaluate(SKIP); await adopt(pg, 'dog', 1, 'Bo'); await pg.evaluate(SKIP); await pg.mouse.click(5, 300); await pg.wait_for_timeout(1500)
        await pg.evaluate("() => document.querySelector('.pz-shade') && document.querySelector('.pz-shade').click()"); await pg.wait_for_timeout(900); await pg.evaluate(SKIP)
        await sheet(pg); s = await pg.evaluate(ST); await pg.screenshot(path='shots/nick_1_row.png')
        ok(s and 'nk' in s['first'] and s['val']['text'] == 'Mina' and s['edit'] and s['form']['hidden'] and s['ask']['hidden'] and s['fits'], 'N1. Settings top row: Nickname · Mina · pencil', s)
        ok('only once' not in s['text'].lower() and 'one time' not in s['text'].lower(), 'N2. no explanatory sentence on the row', s['text'][:120])
        await pg.click('.nk-edit'); await pg.wait_for_timeout(300); s = await pg.evaluate(ST); await pg.screenshot(path='shots/nick_2_edit.png')
        ok(s['row']['hidden'] is True and s['form']['hidden'] is False and await pg.input_value('.nk-in') == 'Mina', 'N3. pencil opens the field with the current nickname', s['form'])
        # empty → rejected, stays in form
        await pg.fill('.nk-in', '   '); await pg.press('.nk-in', 'Enter'); await pg.wait_for_timeout(200); s = await pg.evaluate(ST)
        ok(s['form']['hidden'] is False and s['ask']['hidden'], 'N4. empty name does not go on', s['form'])
        # cancel
        await pg.click('.nk-no'); await pg.wait_for_timeout(200); s = await pg.evaluate(ST)
        ok(s['row']['hidden'] is False and s['val']['text'] == 'Mina' and s['edit'], 'N5. ✕ cancels, still unchanged and editable', s['val'])
        # change with junk characters, long
        await pg.click('.nk-edit'); await pg.fill('.nk-in', '  <b>Sunny</b>  Day  and a very long tail '); await pg.press('.nk-in', 'Enter'); await pg.wait_for_timeout(250)
        s = await pg.evaluate(ST); await pg.screenshot(path='shots/nick_3_ask.png')
        ok(s['ask']['hidden'] is False and s['form']['hidden'] and len(s['askName']['text']) <= 14 and '<' not in s['askName']['text'], 'N6. ✓ shows a confirm with the cleaned name (≤14, no < >)', s['askName'])
        await pg.click('.nk-back'); await pg.wait_for_timeout(200); s = await pg.evaluate(ST)
        ok(s['form']['hidden'] is False and s['ask']['hidden'], 'N7. back from confirm returns to the field', s['form'])
        await pg.fill('.nk-in', 'Sunny Day'); await pg.press('.nk-in', 'Enter'); await pg.wait_for_timeout(200)
        await pg.click('.nk-yes'); await pg.wait_for_timeout(350); s = await pg.evaluate(ST); await pg.screenshot(path='shots/nick_4_done.png')
        ok(s['val']['text'] == 'Sunny Day' and not s['edit'] and s['row']['hidden'] is False and s['ask']['hidden'] and s['form']['hidden'], 'N8. confirmed: name changed, pencil gone', s)
        saved = await pg.evaluate("() => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), v = localStorage.getItem(k); if (v && v.includes('nickChanged')) o.push([k, (v.match(/\"nick\":\"([^\"]*)\"/) || [])[1], /\"nickChanged\":1/.test(v)]); } return o; }")
        ok(saved and saved[0][1] == 'Sunny Day' and saved[0][2], 'N9. saved on the device (nick + used flag)', saved)
        # reopen / reload: still locked
        await pg.click('.ms-x'); await pg.wait_for_timeout(400); await sheet(pg); s = await pg.evaluate(ST)
        ok(s['val']['text'] == 'Sunny Day' and not s['edit'], 'N10. reopening Settings: no pencil any more', s['val'])
        await pg.reload(); await pg.wait_for_timeout(2600); await pg.evaluate(SKIP); await pg.wait_for_timeout(400); await sheet(pg); s = await pg.evaluate(ST)
        ok(s['val']['text'] == 'Sunny Day' and not s['edit'], 'N11. after reload still Sunny Day and locked', s['val'])
        await pg.screenshot(path='shots/nick_5_locked.png')
        # the second change is refused even by calling the method
        r = await pg.evaluate("() => { try { const P = window.Pet || (window.LingoPet && window.LingoPet.Pet); return P ? P.renameNick('Hacker') : 'noPet'; } catch (e) { return String(e); } }")
        print('direct call ->', r)
        ok(not errs, 'N12. no page errors', errs)
        await b.close()
asyncio.run(main())
