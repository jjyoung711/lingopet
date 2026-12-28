"""Conjugation Practice: 있어요/없어요 pairs only with Classroom words. Picking Countries or Jobs moves the ending to one that fits, and picking the ending moves the words.
usage: conj_pairs.py PORT"""
import asyncio, os, sys
from playwright.async_api import async_playwright
import matrix as mx
PORT = sys.argv[1]; K = 'korean-study-guest-v1'
PICK = "([s,i])=>{const b=document.querySelector(`.cj-list[data-side=\"${s}\"] .cj-opt[data-id=\"${i}\"]`);b.click();const on=(x)=>{const e=document.querySelector(`.cj-list[data-side=\"${x}\"] .cj-opt.on`);return e&&e.dataset.id};return [on('g'),on('e'),document.querySelector('.cj-pick .rv-go').disabled,[...document.querySelectorAll('.cj-list[data-side=\"e\"] .cj-opt.fit')].map(e=>e.dataset.id)]}"
CLICK = "t=>{for(const e of document.querySelectorAll('button')){if(e.offsetWidth&&e.textContent.includes(t)){e.click();return true}}return false}"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM')); c = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT + "try{localStorage.setItem('lp-lang','en')}catch(e){}"); g = await c.new_page(); bad = 0; U = f'http://127.0.0.1:{PORT}/index.html'
        await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
        await g.goto(U, wait_until='domcontentloaded'); await g.wait_for_timeout(1500); await g.mouse.click(5, 300); await mx.adopt(g); await g.evaluate(mx.SETUP, [K, 'maltese', 'dog', 'young', 'none', 'baseline']); await g.evaluate('window.__skipExitSave=true'); await g.goto(U, wait_until='domcontentloaded'); await g.wait_for_timeout(1500)
        for t in ('Work for', 'Korean', 'Conjugation', 'SNU', '1A'):
            assert await g.evaluate(CLICK, t), t
            await g.wait_for_timeout(900)
        await g.evaluate(PICK, ['g', 'classroom'])
        for side, i, want in (('e', 'exist', ('classroom', 'exist')), ('g', 'countries', ('countries', 'copula')), ('e', 'exist', ('classroom', 'exist')), ('g', 'jobs', ('jobs', 'not-be')), ('e', 'copula', ('jobs', 'copula')), ('g', 'classroom', ('classroom', 'copula')), ('e', 'exist', ('classroom', 'exist')), ('g', 'basic-verbs', ('basic-verbs', 'present-polite'))):
            r = await g.evaluate(PICK, [side, i]); ok = tuple(r[:2]) == want and not r[2] and (('exist' in r[3]) == (r[0] == 'classroom')); bad += not ok; print('ok  ' if ok else 'FAIL', side, i, '->', r)
        await b.close(); print('FAILED' if bad else 'conj_pairs: 0 failed'); sys.exit(bad)
asyncio.run(main())
