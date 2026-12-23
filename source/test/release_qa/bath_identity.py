"""Local synthetic guest bath regression. No real accounts or remote services.
Usage: python bath_identity.py PORT OUTPUT [width,height,DPR] [breed:stage ...]
Use room UI to complete actual soap/rinse/dry; measure the whole-body draw source,
crop and size for every animation frame, then verify automatic home return.
"""
import asyncio,os,sys,json,time
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
BASE='http://127.0.0.1:'+sys.argv[1]
OUT=Path(sys.argv[2]);OUT.mkdir(exist_ok=True,parents=True)
INIT="Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});sessionStorage.setItem('ig-seen','1');localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1');window.__langNoAsk=1;"
async def adopt(pg):
 if await pg.locator('.hub-shop,.hub-pet').count():await pg.locator('.hub-shop,.hub-pet').first.click()
 await pg.wait_for_timeout(1000);await pg.click('.j-next',timeout=12000)
 await pg.fill('.j-field input','QA Test');await pg.press('.j-field input','Enter');await pg.wait_for_timeout(500)
 await pg.click('.j-sp[data-sp="dog"]');await pg.wait_for_timeout(250);await pg.locator('.j-breed').nth(1).click();await pg.click('.j-next');await pg.wait_for_timeout(300)
 await pg.fill('.j-field input','QA Pet');await pg.press('.j-field input','Enter');await pg.wait_for_timeout(500);await pg.click('.j-next');await pg.wait_for_timeout(1000)
async def routing(route):
 if route.request.url.startswith(BASE+'/') or route.request.url.startswith('data:'):
  await route.continue_()
 else:
  await route.abort()
async def fixture(pg,k,br,age):
 await pg.evaluate("""([k,br,age])=>{const S=JSON.parse(localStorage.getItem(k)),now=Date.now();Object.assign(S.dog,{breed:br,born:now,at:now,petClean:25,roomClean:95,food:85,water:85,aff:70,status:'home',xp:{v:age==='young'?80:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}});S.inv.shampoo=3;S.tutorialDone=true;delete S.dog.outfit;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S));}""",[k,br,age])
 await pg.reload(wait_until='domcontentloaded');await pg.wait_for_timeout(1100)
 if not await pg.locator('.rm-ent.bath').count():await pg.evaluate("()=>document.getElementById('btnMe').click()")
 await pg.locator('.rm-ent.bath').wait_for(timeout=15000)
 await pg.wait_for_timeout(650)
async def snapshot(pg):
 return await pg.evaluate("""()=>{const g=window.__bath?.g,s=g?.scene;return {phase:g?.flow?.phase,frame:s?.frameShown,src:s?.config?.images?.pet?.src,home:s?.config?.home,scale:s?.imW,bounds:s?.bounds(),artRatio:s?.artRatio,foam:s?.foam?.length||0,drops:s?.wetDrops?.length||0,stock:window.__pet?.S?.inv?.shampoo,clean:window.__petView()?.clean,petClean:window.__pet?.S?.dog?.petClean,screen:document.querySelector('#app')?.dataset?.screen,breed:window.__pet?.S?.dog?.breed}}""")
async def one(pg,k,br,age,idx):
 errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
 rec={'breed':br,'stage':age,'points':[]}
 await fixture(pg,k,br,age);before=await snapshot(pg)
 await pg.locator('.rm-ent.bath').click(force=True);await pg.wait_for_function("()=>window.__bath?.g?.scene?.ready",timeout=35000)
 await pg.evaluate("""()=>{window.__qaBathDraw=[];const g=window.__bath.g,ctx=g.scene.ctx,old=ctx.drawImage.bind(ctx);ctx.drawImage=function(img,...args){if(img===g.scene.config.images.pet&&args.length===8){window.__qaBathDraw.push({phase:g.flow.phase,src:img.src,tile:args.slice(0,4),size:args.slice(6),frame:g.scene.frameShown});}return old(img,...args);}}""")
 rec['points'].append(await snapshot(pg));await pg.screenshot(path=OUT/f'{br}-{age}-{idx}-idle.png')
 await pg.locator('.bth-go').click();await pg.wait_for_function("()=>window.__bath?.g?.flow?.phase==='play'",timeout=10000)
 await pg.wait_for_timeout(250);rec['points'].append(await snapshot(pg));await pg.screenshot(path=OUT/f'{br}-{age}-{idx}-splash1.png')
 await pg.wait_for_timeout(450);rec['points'].append(await snapshot(pg));await pg.screenshot(path=OUT/f'{br}-{age}-{idx}-splash2.png')
 for ph in ['soap','rinse','dry']:
  await pg.wait_for_function("(p)=>window.__bath?.g?.flow?.phase===p",arg=ph,timeout=16000)
  pt=await pg.evaluate("""()=>{const s=window.__bath.g.scene,r=s.canvas.getBoundingClientRect(),v=s.fit(),b=s.bounds();return {x:r.x+v.ox+b.cx*v.s,y:r.y+v.oy+b.cy*v.s}}""")
  await pg.mouse.move(pt['x']-4,pt['y']);await pg.mouse.down()
  for i in range(12):
   await pg.mouse.move(pt['x']+(4 if i%2==0 else -4),pt['y']+(2 if i%2==0 else -2))
   await pg.wait_for_timeout(310)
   if i==5:
    rec['points'].append(await snapshot(pg));await pg.screenshot(path=OUT/f'{br}-{age}-{idx}-{ph}.png')
   if await pg.evaluate("(p)=>window.__bath?.g?.flow?.phase!==p",ph):break
  await pg.mouse.up()
  if ph!='dry':
   await pg.wait_for_function("(p)=>window.__bath?.g?.flow?.phase!==p",arg=ph,timeout=12000)
 await pg.wait_for_function("()=>document.querySelector('#app')?.dataset.screen==='room'",timeout=14000)
 await pg.wait_for_timeout(500);after=await snapshot(pg);draw=await pg.evaluate("()=>window.__qaBathDraw")
 rec.update(before=before,after=after,drawCount=len(draw),phaseDraws=sorted(set(d['phase'] for d in draw)),sources=sorted(set(d['src'] for d in draw)),tiles=list({tuple(d['tile']) for d in draw}),sizes=list({tuple(d['size']) for d in draw}),errors=errs)
 isHam=br in ['hamster','djungarian'];identity=not isHam or (len(rec['sources'])==1 and rec['sources'][0].endswith(('/baby/' if age=='baby' else '/pets/')+br+'.webp') and len(rec['tiles'])==1 and len(rec['sizes'])==1 and all(d['frame']=='idle' for d in draw))
 rec['pass']=identity and after['screen']=='room' and after['stock']==before['stock']-1 and after['petClean']>=98 and after['breed']==br and not errs
 await pg.screenshot(path=OUT/f'{br}-{age}-{idx}-returned.png');(OUT/f'{br}-{age}-{idx}.json').write_text(json.dumps(rec,indent=2));print(br,age,idx,rec['pass'],'draw',len(draw),'src',rec['sources'],'tiles',rec['tiles'],'home',after['screen'],'stock',before['stock'],after['stock'],'clean',after['petClean'],'err',errs[:2],flush=True)
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None,args=['--disable-dev-shm-usage'])
  vw,vh,dpr=map(int,(sys.argv[3] if len(sys.argv)>3 else '390,844,3').split(','))
  ctx=await b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=dpr,has_touch=vw<900,is_mobile=vw<900,service_workers='block',ignore_https_errors=True)
  await ctx.add_init_script(INIT);await ctx.route('**/*',routing)
  pg=await ctx.new_page();await pg.goto(BASE+'/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(1100);await pg.mouse.click(5,300);await adopt(pg)
  k=await pg.evaluate("""()=>Object.keys(localStorage).find(k=>(localStorage.getItem(k)||'').includes('"dog"'))""")
  combos=[tuple(s.split(':')) for s in sys.argv[4:]] or [('hamster','baby'),('hamster','young'),('djungarian','baby'),('djungarian','young'),('maltese','young')]
  for br,age in combos:
   try:await one(pg,k,br,age,f'{vw}x{vh}dpr{dpr}')
   except Exception as e:
    print('FAIL',br,age,str(e)[:350],flush=True);await pg.screenshot(path=OUT/f'failed-{br}-{age}-{vw}.png');raise
  await b.close()
asyncio.run(main())
