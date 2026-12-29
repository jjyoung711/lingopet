"""Voice on a stalled connection and on a stopped sound device (12.77.59 review). One word waits at most 6 s for its sound, a stalled file does not block
the words after it, tapping again while waiting plays the word once, the voice bundle is fetched again after a long outage, and a sound device whose clock
stands still (iPhone after a lock or a call: 'running' but silent) is not counted as heard. On an iPhone the first touch after coming back to the app
makes a new sound device, and the music goes on.  usage: voice_wait.py PORT"""
import asyncio, os, sys
from playwright.async_api import async_playwright
import matrix as mx
PORT = sys.argv[1]; U = f'http://127.0.0.1:{PORT}/'; HANG = 9999; K = 'korean-study-guest-v1'
# a device voice that only keeps a log (the test browser has none)
SYNTH = """(()=>{const log=window.__synth=[];let c=null;const s={speaking:false,pending:false,paused:false,getVoices:()=>[{lang:'ko-KR',name:'Yuna',localService:true}],resume(){},pause(){},addEventListener(){},cancel(){if(c){clearTimeout(c.a);clearTimeout(c.b);c=null}s.speaking=false},
speak(u){if(!u.text.trim())return;s.speaking=true;const m=c={};c.a=setTimeout(()=>{log.push(u.text);u.onstart&&u.onstart({})},120);c.b=setTimeout(()=>{if(c===m)c=null;s.speaking=false;u.onend&&u.onend({})},720)}};Object.defineProperty(window,'speechSynthesis',{value:s});window.SpeechSynthesisUtterance=function(t){this.text=t}})();"""
# __freeze(): the sound devices made so far say 'running' but their clock no longer moves; a new one works
FROZEN = """(()=>{const A=AudioContext.prototype,st=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'state'),all=[],C=AudioContext,r=A.resume,z=new Set();Object.defineProperty(BaseAudioContext.prototype,'state',{configurable:true,get(){return z.has(this)?'running':st.get.call(this)}});A.resume=function(){return z.has(this)?Promise.resolve():r.call(this)};
window.AudioContext=class extends C{constructor(...a){super(...a);all.push(this)}};window.__made=()=>all.length;let hid=false;Object.defineProperty(document,'hidden',{configurable:true,get:()=>hid});window.__hide=(x)=>{hid=x;document.dispatchEvent(new Event('visibilitychange'))};window.__freeze=async()=>{for(const c of all)if(c.state!=='closed'){await A.suspend.call(c);z.add(c)}}})();"""
SAY = "async([w,k])=>{const L=window.__voiceLog=[],t=performance.now(),r=await __audio.say({text:w,lang:'ko',key:k}),s=L.find(x=>x.ev==='start');return [r,s?s.src:null,s?Math.round(s.t-t):null]}"
CLICK = "t=>{const go=r=>{for(const e of r.querySelectorAll('button,a,[role=button]')){const b=e.getBoundingClientRect();if(b.width<7)continue;if(((e.getAttribute('aria-label')||'')+' '+e.textContent).includes(t)){e.click();return true}}for(const h of r.querySelectorAll('*'))if(h.shadowRoot&&go(h.shadowRoot))return true;return false};return go(document)}"
async def page(b, rec=0, idx=0, mp3=0, fail_rec=0, settle=1300, profile=False, ua=None):
    c = await b.new_context(service_workers='block', viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, **({'user_agent': ua} if ua else {})); await c.add_init_script(SYNTH + FROZEN + (mx.INIT + "try{localStorage.setItem('lp-lang','en')}catch(e){}" if profile else '')); g = await c.new_page(); g.n = 0; slow = {'on': not profile}
    async def route(r):
        u = r.request.url
        if not u.startswith((U, 'data:', 'blob:')): return await r.abort()
        if slow['on']:
            if 'voice/rec.json' in u:
                g.n += 1
                if g.n <= fail_rec: return await r.abort()
                await asyncio.sleep(rec)
            elif 'tts/ko/index.txt' in u: await asyncio.sleep(idx)
            elif '/tts/ko/' in u: await asyncio.sleep(mp3)
        try: await r.continue_()
        except Exception: pass
    await c.route('**/*', route); await g.goto(U + 'index.html', wait_until='load'); await g.wait_for_timeout(settle); await g.mouse.click(5, 300)
    if profile:
        await mx.adopt(g); await g.evaluate(mx.SETUP, [K, 'maltese', 'dog', 'young', 'none', 'baseline']); await g.evaluate('window.__skipExitSave=true'); slow['on'] = True; await g.goto(U + 'index.html', wait_until='load'); await g.wait_for_timeout(settle)
    return g
async def say(g, w, k, cap=25):
    try: return await asyncio.wait_for(g.evaluate(SAY, [w, k]), cap)
    except asyncio.TimeoutError: return ['stuck', None, None]
async def main():
    bad = 0
    def check(name, r, ok): nonlocal bad; bad += not ok; print('ok  ' if ok else 'FAIL', name, r, flush=True)
    soon = lambda r: r[0] is True and r[2] is not None and r[2] < 6000
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'))
        g = await page(b, settle=3000); r = await say(g, '딸기', 'a'); check('normal connection, recording', r, r[0] is True and r[1] == 'clip' and r[2] < 300)
        r = await say(g, '공원에 가요', 'b'); check('normal connection, sentence', r, r[0] is True and r[1] == 'clip' and r[2] < 1500)
        g = await page(b, idx=HANG, rec=HANG); r = await say(g, '공원에 가요', 'a'); check('list and bundle stalled', r, soon(r))
        g = await page(b, idx=HANG, rec=2); r = await say(g, '갔', 'a'); check('list stalled, recording arrives', r, soon(r) and r[1] == 'clip' and r[2] < 4000)
        g = await page(b, mp3=HANG, settle=3000); a = asyncio.create_task(say(g, '공원에 가요', 'a')); await asyncio.sleep(.5)
        q = await g.evaluate("()=>Promise.race([__audio.say({text:'딸기',lang:'ko',key:'z'}),new Promise(r=>setTimeout(()=>r('stuck'),12000))])"); await a; check('a stalled file does not block the next word', q, q is True)
        for name, key in (('no name', 'undefined'), ('same name', "'cj:x'")):
            g = await page(b, idx=4); n = await g.evaluate("async()=>{const L=window.__voiceLog=[],a=[];for(let i=0;i<4;i++){a.push(__audio.say({text:'공원에 가요',lang:'ko',key:" + key + "}));await new Promise(r=>setTimeout(r,600))}await Promise.all(a);return L.filter(x=>x.ev==='start').length}"); check(f'4 taps while waiting ({name})', n, n == 1)
        g = await page(b, idx=6, rec=6, profile=True)      # the real screen: Hangul > Basic Vowels > Learn Sounds
        for t in ('Work for', 'Korean', 'Hangul', 'Basic Vowels', 'Learn Sounds'):
            assert await g.evaluate(CLICK, t), t
            await g.wait_for_timeout(400)
        await g.evaluate("window.__voiceLog=[]")
        for _ in range(4): await g.evaluate(CLICK, 'Listen: 아'); await g.wait_for_timeout(400)
        await g.wait_for_timeout(9000); n = await g.evaluate("window.__voiceLog.filter(x=>x.ev==='start').length"); check('Learn Sounds, one card tapped 4 times', n, n == 1)
        g = await page(b, settle=3000); await say(g, '딸기', 'a'); await g.evaluate('__freeze()'); r = await say(g, '사과', 'x'); s = await g.evaluate('__synth'); check('stopped sound device: heard from the device voice', [r[0], s], s == ['사과'])
        await g.mouse.click(5, 300); r = await say(g, '학교', 'y'); s = await g.evaluate('__synth'); check('the next touch makes a new sound device', [r, s], r[0] is True and r[1] == 'clip' and len(s) == 1)
        for name, ua in (('iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'), ('Android', None)):
            g = await page(b, settle=3000, ua=ua); await say(g, '딸기', 'a'); n = await g.evaluate('__made()'); r = []
            for i in range(8):
                await g.evaluate('__hide(true)'); await g.wait_for_timeout(400); await g.evaluate('__hide(false)'); await g.wait_for_timeout(300 if i % 2 else 2300); await g.mouse.click(5, 300); r.append((await say(g, '학교', f'b{i}'))[:2])
            await g.wait_for_timeout(1500); m = await g.evaluate('__made()') - n; bgm = await g.evaluate('__audio.bgmState()'); ok = all(x == [True, 'clip'] for x in r) and m == (8 if ua else 0) and bgm['playing'] == bgm['want']
            check(f'{name}: away and back 8 times', [sum(x == [True, 'clip'] for x in r), 'new devices', m, 'music', bgm['playing']], ok)
        g = await page(b, fail_rec=6, settle=19000); await g.wait_for_timeout(33000); r = await g.evaluate('!!window.__recReady'); check('voice bundle comes back after a long outage', r, r)
        await b.close(); print('FAILED' if bad else 'voice_wait: 0 failed'); sys.exit(bad)
asyncio.run(main())
