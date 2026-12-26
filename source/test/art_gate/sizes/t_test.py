"""도우미 쪽(t.html) 자체 확인: 진짜 폰처럼 빈 브라우저로 열어, 동물을 바꾸고 단추마다 그 화면이 실제로 열리는지 본다. usage: t_test.py URL OUTDIR breed:stage ..."""
import asyncio,sys,json,os
from playwright.async_api import async_playwright
URL,OUT=sys.argv[1:3];PETS=sys.argv[3:];os.makedirs(OUT,exist_ok=True)
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from tprobe import CHK,PROBE,SETTLE
async def main():
    bad=0;res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('LP_TEST_CHROMIUM'),args=['--disable-dev-shm-usage'])
        c=await b.new_context(viewport={'width':int(os.environ.get('VW',390)),'height':int(os.environ.get('VH',844))},device_scale_factor=int(os.environ.get('DPR',2)),has_touch=True,is_mobile=True,service_workers='block');host=URL.split('/')[2]
        await c.route('**/*',lambda r:r.continue_() if host in r.request.url or r.request.url.startswith(('data:','blob:')) else r.abort())
        pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]));await pg.goto(URL,wait_until='domcontentloaded')
        fr=lambda js:pg.evaluate(f"()=>{{const W=document.getElementById('f').contentWindow;return ({js})(W)}}")
        for pet in PETS:
            br,st=pet.split(':');await pg.select_option('#br',br)
            if (await pg.inner_text('#st'))!=('청년기' if st=='young' else '유아기'): await pg.tap('#st')
            await pg.wait_for_timeout(3500);ok=await pg.evaluate("()=>window.__t.room()");who=await fr("W=>{const w=W.__cheer.who();return w&&[w.id,W.__baby.stage()]}");row={'room':ok,'who':who}
            for k in CHK:
                await pg.tap(f'#bar [data-go="{k}"]');good=False
                for _ in range(110):
                    await pg.wait_for_timeout(200)
                    try:
                        if await fr(CHK[k]): good=True;break
                    except Exception: pass
                if good: await pg.wait_for_timeout(int(SETTLE[k]*1000));
                row[k]=(await fr(PROBE[k])) if good else False;bad+=not good;await pg.wait_for_timeout(1500 if k!='fly' else 3200);await pg.screenshot(path=f'{OUT}/{br}-{st}-{k}.png')
            res[pet]=row;json.dump(res,open(f'{OUT}/probe.json','w'),ensure_ascii=False);print(pet,json.dumps(row,ensure_ascii=False)[:900],errs[:2],flush=True);bad+=(who!=[br,'baby' if st=='baby' else 'adult'] and who!=[br,st])
        await b.close()
    print('FAIL' if bad else 'ALL OK',bad)
asyncio.run(main())
