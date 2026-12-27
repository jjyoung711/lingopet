# online_play.py SITE_PORT_A SITE_PORT_B MOCK_PORT OUT : two phones play one online LingoCard match to the end; prints how often a pick-1-of-2 box was shown
import asyncio, json, sys, time, urllib.request
from playwright.async_api import async_playwright
SA, SB, MP, OUT = sys.argv[1:5]
STEP = """()=>{const l=window.__lc,v=l&&l.view;if(!v)return 'none';if(v.phase==='over')return 'over';const p=document.querySelector('#pick2');const vis=p&&!p.hidden&&p.querySelectorAll('.card').length;
 if(vis){if(!l.busy)p.querySelector('.card').click();return 'PICK'}
 if(l.busy)return 'busy';
 if(v.phase==='mull'){if(v.mull&&v.mull[v.me])return 'wait';const b=[...document.querySelectorAll('#acts button')].find(x=>!x.disabled&&x.offsetWidth);if(b)b.click();return 'mull'}
 if(v.cur!==v.me)return 'wait';const m=l.R.simpleMove({hands:{[v.me]:v.hand.map(c=>c.id)},cards:Object.fromEntries(v.hand.concat(v.shelf).map(c=>[c.id,c])),shelf:v.shelf.map(c=>c.id),goals:null,turn:v.turn,n:v.n,first:v.first,known:{}},v.me,Math.random,3);if(!m)return 'nomove';
 const sel=document.querySelector('#shelf .card.sel');const want=v.shelf.findIndex(c=>c.id===m.shelf);const el=document.querySelectorAll('#shelf .card')[want];if(!el)return 'noel';if(sel!==el)el.click();
 if(m.kind==='tidy'){const h=v.hand.findIndex(c=>c.id===m.hand[0]);document.querySelectorAll('#hand .card')[h]?.click()}
 const b=document.querySelector('.act.'+m.kind+':not([disabled])');if(b){b.click();return m.kind}return 'nobtn'}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); U = []; er = []
        for k, site in (('a', SA), ('b', SB)):
            c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); pg = await c.new_page()
            pg.on('pageerror', lambda e, k=k: er.append(k + ' ' + str(e)[:140])); await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('http://127.0.0.1', 'data:', 'blob:')) else r.abort())
            await pg.goto(f'http://127.0.0.1:{site}/version.txt')
            await pg.evaluate("""([k,mp])=>{document.body.innerHTML='';document.body.style.margin=0;window.LingoPetLingoCard={apiBase:`http://127.0.0.1:${mp}/functions/v1`,getToken:async()=>'tok-'+k,authenticated:()=>true,getProfile:async()=>({name:k,pet:k==='a'?'maltese':'ragdoll'}),soundOn:()=>false,getCards:()=>[],reward:()=>0,close(){}};
              const f=document.createElement('iframe');f.style.cssText='border:0;width:100vw;height:100vh';f.src='/lingocard/game/index.html?host=1&online=1';document.body.append(f)}""", [k, MP]); U.append(pg)
        await asyncio.sleep(3); n = {'a': {}, 'b': {}}; t0 = time.time(); last = None; shot = 0; got = []
        while time.time() - t0 < 420:
            ov = 0
            for k, pg in zip('ab', U):
                f = next((x for x in pg.frames if 'lingocard/game' in x.url), None)
                try: v = await f.evaluate(STEP)
                except Exception as e: v = 'ERR ' + str(e)[:60]
                n[k][v] = n[k].get(v, 0) + 1; ov += v == 'over'
                if v in ('take', 'meld') and shot < 2: shot += 1; await pg.wait_for_timeout(900); await pg.screenshot(path=f'{OUT}-{k}{shot}.png')
            if ov == 2: break
            await asyncio.sleep(.2)
        s = json.load(urllib.request.urlopen(f'http://127.0.0.1:{MP}/__log')); L = s['log']
        print('steps', n); print('server', s['status'], 'turn', s['state']['turn'], 'draw commands', sum(x[0] == 'draw' for x in L), 'turns that stopped to pick', sum(x[2] == 'draw' for x in L if x[1] != 'ERR'), 'errors', [x for x in L if x[1] == 'ERR'][:4], 'page errors', er[:3], f'{time.time()-t0:.0f}s')
        await U[0].wait_for_timeout(2500); await U[0].screenshot(path=OUT + '-end.png'); await b.close()
asyncio.run(main())
