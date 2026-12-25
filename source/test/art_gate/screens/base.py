"""Shared setup for the screens record.py does not visit (farm, cheer, graduation, journey train, DJ): same recorder script, same viewport.
usage of each: LP_TEST_CHROMIUM=/path/to/chrome python3 farm.py PORT OUTDIR breed@stage ...  (grad.py takes no pets)"""
import asyncio,io,sys,json,os,time,traceback
HERE=os.path.dirname(os.path.abspath(__file__));G=os.path.join(HERE,'..','');ROOT=os.path.normpath(os.path.join(HERE,'..','..','..','..'));sys.path.insert(0,os.path.join(HERE,'..','..','release_qa'));CHROME=os.environ.get('LP_TEST_CHROMIUM')
from playwright.async_api import async_playwright
from PIL import Image
import matrix as mx
K='korean-study-guest-v1';REC=open(G+'rec.js').read()
async def open_pet(b,pet,PORT,errs,reqs):
    br,st=pet.split('@')
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block');await c.add_init_script(mx.INIT);await c.add_init_script(REC)
    await c.route('**/*',lambda r:r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/','data:','blob:')) else r.abort())
    pg=await c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)[:160]));pg.set_default_timeout(9000)
    pg.on('request',lambda r:reqs.add(r.url.split('/',3)[3].split('?')[0]) if r.resource_type=='image' and r.url.startswith('http') else None)
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(1500);await pg.mouse.click(5,300);await mx.adopt(pg)
    await pg.evaluate(mx.SETUP,[K,br,mx.SP[br],st,'none','baseline']);await pg.evaluate("k=>{const S=JSON.parse(localStorage.getItem(k));S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S))}",K);await mx.enter(pg)
    return c,pg
DIS="()=>{for(const e of document.querySelectorAll('.pm,.al-ask,[role=dialog],.sk-pop,.cl-two')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;const x=e.querySelector('.pm-x,.no,.x,[aria-label=Close],button');if(x)x.click()}}"
GRAB="()=>{const m=window.__rec?.m||{};if(window.__rec)window.__rec.m={};return m}"
