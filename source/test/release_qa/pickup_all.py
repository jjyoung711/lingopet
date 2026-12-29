"""Hold a pet at home: it is lifted at the size it has while sitting (92-108 %), can be carried to both sides and put down again.
usage: pickup_all.py PORT OUT pet@age ...   (saves OUT/pet-age-*.png)"""
import asyncio, os, sys
from playwright.async_api import async_playwright
import matrix as mx
PORT, OUT = sys.argv[1:3]; K = 'korean-study-guest-v1'; U = f'http://127.0.0.1:{PORT}/index.html'
# 손을 빼고 펫만 그려 넓이를 잼: 들기 캔버스의 body 그리기만 엿들음
SPY = "(()=>{const d=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(a.length===8&&im&&/pet-pickup\\/pets/.test(im.src||''))(window.__held=window.__held||{})[a.slice(0,4)]={w:a[6],h:a[7],sw:a[2],sh:a[3],r:[a[0],a[1]],src:im.src};return d.apply(this,[im,...a])}})();"
AREA = """async()=>{const out=[];for(const h of Object.values(window.__held||{})){const im=new Image();im.src=h.src;await im.decode();const c=document.createElement('canvas');c.width=h.sw;c.height=h.sh;const g=c.getContext('2d');g.drawImage(im,h.r[0],h.r[1],h.sw,h.sh,0,0,h.sw,h.sh);const d=g.getImageData(0,0,h.sw,h.sh).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;out.push(n*(h.w/h.sw)*(h.h/h.sh))}return out}"""
SIT = """async()=>{const sp=[...document.querySelectorAll('.pet-spr')].find(e=>e.offsetWidth>40),r=sp.getBoundingClientRect(),q=getComputedStyle(sp),bs=q.backgroundSize.split(' ').map(parseFloat),bp=q.backgroundPosition.split(' ').map(parseFloat),cols=Math.max(1,Math.round(bs[0]/100)),rows=Math.max(1,Math.round((bs[1]||bs[0])/100)),c={src:/url\\(["']?(.*?)["']?\\)\\s*$/.exec(q.backgroundImage)[1],cols,rows,col:Math.round(bp[0]/100*(cols-1)),row:Math.round((bp[1]||0)/100*(rows-1))},im=new Image();im.src=c.src;await im.decode();const w=im.naturalWidth/c.cols,h=im.naturalHeight/c.rows,k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d');g.drawImage(im,c.col*w,c.row*h,w,h,0,0,256,256);const d=g.getImageData(0,0,256,256).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;return [n*r.width*r.height/65536,r.left+r.width/2,r.top+r.height*.62]}"""
async def main():
    bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'))
        for pa in sys.argv[3:]:
            pet, age = pa.split('@'); c = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True, service_workers='block'); await c.add_init_script(mx.INIT + SPY + "try{localStorage.setItem('lp-alarm-ask','9')}catch(e){}"); g = await c.new_page(); errs = []; g.on('pageerror', lambda e: errs.append(str(e)[:120]))
            await c.route('**/*', lambda r: r.continue_() if r.request.url.startswith((f'http://127.0.0.1:{PORT}/', 'data:', 'blob:')) else r.abort())
            await g.goto(U, wait_until='domcontentloaded'); await g.wait_for_timeout(1500); await g.mouse.click(5, 300); await mx.adopt(g); await g.evaluate(mx.SETUP, [K, pet, mx.SP[pet], age, 'none', 'baseline']); await g.evaluate('window.__skipExitSave=true'); await g.goto(U, wait_until='domcontentloaded'); await g.wait_for_timeout(3500)
            s0 = await g.evaluate(SIT); await g.mouse.click(s0[1], s0[2]); await g.wait_for_timeout(6500)      # a napping pet cannot be lifted: wake it first
            sit = await g.evaluate(SIT); await g.screenshot(path=f'{OUT}/{pet}-{age}-0sit.png'); x, y = sit[1], sit[2]
            await g.mouse.move(x, y); await g.mouse.down(); await g.wait_for_timeout(1300); await g.screenshot(path=f'{OUT}/{pet}-{age}-1held.png')
            side = 60 if x < 195 else -60      # let go on the roomier side: the floor ends before the screen does
            await g.mouse.move(x - side, y + 5, steps=8); await g.wait_for_timeout(500); await g.screenshot(path=f'{OUT}/{pet}-{age}-2away.png'); await g.mouse.move(x + side, y + 5, steps=8); await g.wait_for_timeout(500); await g.screenshot(path=f'{OUT}/{pet}-{age}-3over.png')
            await g.mouse.up(); await g.wait_for_timeout(1300); a1 = await g.evaluate(AREA); after = await g.evaluate(SIT); await g.screenshot(path=f'{OUT}/{pet}-{age}-4down.png')
            k = [(a / sit[0]) ** .5 for a in a1]; ok = len(k) >= 5 and min(k) >= .92 and max(k) <= 1.08 and not errs and abs(after[1] - x) > 15; bad += not ok
            print('ok  ' if ok else 'FAIL', pa, f'{len(k)} poses at {min(k, default=0):.0%}-{max(k, default=0):.0%} of sitting size, moved {after[1] - x:.0f} px', errs[:1], flush=True); await c.close()
        await b.close(); print(f'pickup_all: {bad} failed'); sys.exit(bad)
asyncio.run(main())
