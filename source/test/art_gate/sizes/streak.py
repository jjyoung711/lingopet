"""스트릭 알림(하루 첫 인사)과 한글 우박(대기실·게임)에서 내 펫 응원 그림의 몸 크기·발 위치를 재고 찍는다. 같은 화면에서 scale/translate를 떼어 '고치기 전'도 찍음.
usage: POSES=poses.json streak.py PORT OUTDIR pet ...   (poses.json = posesize.py가 만든 파일)"""
import os as _os;_H=_os.path.dirname(_os.path.abspath(__file__));_S=_os.path.join(_H,'..','screens');_G=_os.path.join(_H,'..','')
import asyncio,sys,json;sys.path.insert(0,_S);from base import *
PORT,OUT=sys.argv[1:3];PETS=sys.argv[3:];PS=json.load(open(os.environ['POSES']));os.makedirs(OUT,exist_ok=True)
M="""(sel)=>{const e=document.querySelector(sel);if(!e)return null;const r=e.getBoundingClientRect(),sh=document.querySelector('.dh-shadow'),s=sh&&sh.getBoundingClientRect();return{h:+r.height.toFixed(1),w:+r.width.toFixed(1),bottom:+r.bottom.toFixed(1),top:+r.top.toFixed(1),left:+r.left.toFixed(1),scale:e.style.scale||'',tr:e.style.translate||'',box:[e.offsetWidth,e.offsetHeight],shadow:s?[+s.top.toFixed(1),+s.bottom.toFixed(1)]:null}}"""
OFF="(sel)=>{const e=document.querySelector(sel);if(e){e.dataset.s=e.style.scale;e.dataset.t=e.style.translate;e.style.scale='';e.style.translate=''}}"
async def shot(pg,path,r,pad=70):
    x0=max(0,r['left']-pad);y0=max(0,r['top']-pad);x1=min(390,r['left']+r['w']+pad);y1=min(844,r['bottom']+pad)
    Image.open(io.BytesIO(await pg.screenshot(clip=dict(x=x0,y=y0,width=x1-x0,height=y1-y0)))).convert('RGB').save(path,quality=88)
async def run(b,pet):
    errs=[];reqs=set();log={};c,pg=await open_pet(b,pet,PORT,errs,reqs);ev=pg.evaluate;N=pet.replace('@','-');ps=PS[pet]
    for _ in range(3): await ev(DIS);await pg.wait_for_timeout(150)
    def body(m,pose):
        iw,ih,bw,bh,gap=ps['poses'][pose];k=m['h']/ih;return {'body':round(bh*k,1),'feet_above_box_bottom':round(gap*k,1),'feet_y':round(m['bottom']-gap*k,1)}
    try:   # 스트릭 알림
        await ev("()=>{window.__skHelloApi.show()}");await pg.wait_for_timeout(2300);await ev("()=>document.getAnimations().forEach(a=>{try{if(a.effect&&a.effect.target&&a.effect.target.closest('.dh-hop,.dh-pet,.dh-petw,.dh-shadow'))a.pause()}catch(e){}})")
        m=await ev(M,'.dh-hop > *');pose=(await ev("()=>window.__skHello.pet")).split(':')[1];log['streak']={**m,**body(m,pose),'pose':pose,'shadow_gap':round(m['shadow'][0]-body(m,pose)['feet_y'],1) if m['shadow'] else None}
        st=await ev(M,'.dh-stage');await pg.screenshot(path=f'{OUT}/{N}-streak-after.png',clip=dict(x=0,y=max(0,st['top']-90),width=390,height=min(844-max(0,st['top']-90),st['h']+200)))
        await ev(OFF,'.dh-hop > *');m0=await ev(M,'.dh-hop > *');log['streak0']={**m0,**body(m0,pose)};await pg.screenshot(path=f'{OUT}/{N}-streak-before.png',clip=dict(x=0,y=max(0,st['top']-90),width=390,height=min(844-max(0,st['top']-90),st['h']+200)))
        await ev("()=>{const e=document.querySelector('.skh.dh');if(e)e.remove()}")
    except Exception: log['streak']='FAIL '+traceback.format_exc()[-260:]
    try:   # 우박 게임 (로봇 연습)
        await ev("()=>window.__hailGame.start({bot:true})");await pg.wait_for_timeout(2600)
        m=await ev(M,'.hl-pet.me .hl-hop > *')
        if m:
            pose=await ev("()=>window.__hailGame.G&&window.__hailGame.G.pose");log['hail']={**m,**body(m,pose),'pose':pose};await shot(pg,f'{OUT}/{N}-hail-after.jpg',m,60);await ev(OFF,'.hl-pet.me .hl-hop > *');m0=await ev(M,'.hl-pet.me .hl-hop > *');log['hail0']={**m0,**body(m0,pose)};await shot(pg,f'{OUT}/{N}-hail-before.jpg',m,60)
        else: log['hail']='no pet element'
        await ev("()=>{try{window.__hailGame.stop()}catch(e){}}");await pg.wait_for_timeout(500)
    except Exception: log['hail']='FAIL '+traceback.format_exc()[-260:]
    log['errs']=errs[:3];await c.close();return log
async def main():
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--disable-dev-shm-usage'])
        for pet in PETS:
            try: res[pet]=await run(b,pet);print(pet,json.dumps(res[pet],ensure_ascii=False)[:700],flush=True)
            except Exception: print(pet,'CRASH',traceback.format_exc()[-240:],flush=True)
            json.dump(res,open(f'{OUT}/streak.json','w'),ensure_ascii=False)
        await b.close()
asyncio.run(main())
