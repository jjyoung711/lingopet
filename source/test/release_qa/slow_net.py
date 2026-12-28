"""Korean words are heard even right after the app opens on a slow or broken connection: the voice bundle and the voice list are waited for,
a failed download is tried again, and stopping the voice while it waits works at once. (No device voice in the test browser: a word that falls through is silent.)
usage: slow_net.py PORT"""
import asyncio, os, sys, time
from playwright.async_api import async_playwright
PORT = sys.argv[1]; U = f'http://127.0.0.1:{PORT}/'
SAY = "async(w)=>{window.__voiceLog=[];const t=performance.now(),r=await __wv(w,'t'+Math.random()),s=window.__voiceLog.find(x=>x.ev==='start');return [r,s?s.src:null,Math.round(performance.now()-t)]}"
async def page(b, rec=0, idx=0, fail_rec=0, fail_idx=0, fail_mp3=0):
    c = await b.new_context(service_workers='block'); g = await c.new_page(); n = {'rec': 0, 'idx': 0, 'mp3': 0}
    async def route(r):
        u = r.request.url
        if not u.startswith((U, 'data:', 'blob:')): return await r.abort()
        for k, m, wait, bad in (('rec', 'voice/rec.json', rec, fail_rec), ('idx', 'tts/ko/index.txt', idx, fail_idx), ('mp3', '.mp3', 0, fail_mp3)):
            if m in u and (k != 'mp3' or 'tts/ko' in u):
                n[k] += 1
                if n[k] <= bad: return await r.abort()
                await asyncio.sleep(wait)
        try: await r.continue_()
        except Exception: pass
    await c.route('**/*', route); await g.goto(U + 'index.html', wait_until='load'); await g.wait_for_timeout(1200); await g.mouse.click(5, 300); await g.wait_for_timeout(200); return g
async def main():
    bad = 0
    def check(name, r, ok): nonlocal bad; bad += not ok; print('ok  ' if ok else 'FAIL', name, r, flush=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'))
        g = await page(b, rec=5); r = await g.evaluate(SAY, '딸기'); check('bundle 5 s late, recorded word', r, r[0] is True and r[1] == 'clip')
        g = await page(b, idx=4); r = await g.evaluate(SAY, '공원에 가요'); check('list 4 s late, sentence', r, r[0] is True and r[1] == 'clip')
        g = await page(b, fail_rec=2); r = await g.evaluate(SAY, '딸기'); check('bundle fails twice', r, r[0] is True)
        g = await page(b, fail_idx=1); r = await g.evaluate(SAY, '공원에 가요'); r = await g.evaluate(SAY, '공원에 가요'); check('list fails once, second tap', r, r[0] is True)
        g = await page(b, fail_mp3=1); r = await g.evaluate(SAY, '공원에 가요'); r = await g.evaluate(SAY, '공원에 가요'); check('sound file fails once, second tap', r, r[0] is True)
        g = await page(b, rec=7, idx=7)
        r = await g.evaluate("async()=>{const A=(t)=>__wv(t,'q'+Math.random());const t0=performance.now();const p=A('딸기');await new Promise(r=>setTimeout(r,600));window.__audio.voiceReset();const r=await p;return [r,null,Math.round(performance.now()-t0)]}")
        check('stopped while waiting', r, r[0] == 'cut' and r[2] < 1200)
        g = await page(b); r = await g.evaluate(SAY, '딸기'); check('normal connection', r, r[0] is True and r[2] < 3500)
        await b.close(); print('FAILED' if bad else 'slow_net: 0 failed'); sys.exit(bad)
asyncio.run(main())
