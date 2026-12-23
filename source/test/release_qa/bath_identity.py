"""Local synthetic guest full bath identity regression, actual touch events.
Run: python bath_identity.py PORT OUTPUT WORKER WORKERS WIDTH,HEIGHT,DPR [breed:stage ...]
Tests normal home image/cell against every bathroom canvas frame, requires one pet draw
per frame and one canvas with no room-body overlay, full care with one item, and automatic
return. No real accounts or network calls. Use 2–4 workers, work through the whole matrix
before release. Service worker upgrade needs a separate test.
"""
import asyncio,os,sys,json,time,re
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
BASE='http://127.0.0.1:'+sys.argv[1]; ROOT=Path(__file__).parent
OUT=Path(sys.argv[2]);OUT.mkdir(exist_ok=True,parents=True)
HOME=json.load(open(ROOT/'bath_home_map.json'))
INIT="Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});sessionStorage.setItem('ig-seen','1');localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1');window.__langNoAsk=1;"
async def adopt(pg):
 if await pg.locator('.hub-shop,.hub-pet').count():await pg.locator('.hub-shop,.hub-pet').first.click()
 await pg.wait_for_timeout(1000);await pg.click('.j-next',timeout=15000)
 await pg.fill('.j-field input','QA Test');await pg.press('.j-field input','Enter');await pg.wait_for_timeout(400)
 await pg.click('.j-sp[data-sp="dog"]');await pg.wait_for_timeout(200);await pg.locator('.j-breed').nth(1).click();await pg.click('.j-next');await pg.wait_for_timeout(250)
 await pg.fill('.j-field input','QA Pet');await pg.press('.j-field input','Enter');await pg.wait_for_timeout(400);await pg.click('.j-next');await pg.wait_for_timeout(1000)
async def routing(route):
 if route.request.url.startswith(BASE+'/') or route.request.url.startswith('data:'):
  await route.continue_()
 else:await route.abort()
async def fixture(pg,k,br,age):
 await pg.evaluate("""([k,br,age])=>{const S=JSON.parse(localStorage.getItem(k)),now=Date.now();Object.assign(S.dog,{breed:br,born:now,at:now,petClean:78,roomClean:95,food:90,water:90,aff:75,status:'home',xp:{v:age==='young'?80:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}});S.inv.shampoo=3;S.tutorialDone=true;delete S.dog.outfit;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S));}""",[k,br,age])
 await pg.reload(wait_until='domcontentloaded');await pg.wait_for_timeout(1000)
 if not await pg.locator('.rm-ent.bath').count():await pg.evaluate("()=>document.getElementById('btnMe').click()")
 await pg.locator('.rm-ent.bath').wait_for(timeout=20000)
 await pg.evaluate("()=>window.__petNap?.(false)")
 await pg.wait_for_timeout(700)
HOME_PROBE="""()=>{const d=document.querySelector('.rm-dog'),e=d?.querySelector('.pet-body>.pet-spr')||d?.querySelector('.pet-spr');if(!e)return null;const cs=getComputedStyle(e),r=e.getBoundingClientRect(),m=/url\(["']?(.*?)["']?\)/.exec(cs.backgroundImage),bs=cs.backgroundSize.split(' ').map(parseFloat),bp=cs.backgroundPosition.split(' ').map(parseFloat);const cols=Math.max(1,Math.round((bs[0]||100)/100)),rows=Math.max(1,Math.round((bs[1]||bs[0]||100)/100)),col=Math.round((bp[0]||0)/100*(cols-1)),row=Math.round((bp[1]||0)/100*(rows-1));return {src:m?.[1],cols,rows,index:row*cols+col,expr:d.dataset.expr,spriteExpr:e.dataset.expr,visible:cs.visibility,hd:e.hasAttribute('data-room-hd'),w:r.width,h:r.height,bg:cs.backgroundSize,pos:cs.backgroundPosition}}"""
async def snapshot(pg):
 return await pg.evaluate("""()=>{const g=window.__bath?.g,s=g?.scene;return {phase:g?.flow?.phase,frame:s?.frameShown,src:s?.config?.images?.pet?.src,home:s?.config?.home,scale:s?.imW,bounds:s?.bounds(),artRatio:s?.artRatio,foam:s?.foam?.length||0,stock:window.__pet?.S?.inv?.shampoo,clean:window.__petView()?.clean,petClean:window.__pet?.S?.dog?.petClean,screen:document.querySelector('#app')?.dataset?.screen,breed:window.__pet?.S?.dog?.breed,canvasCount:document.querySelectorAll('.bth-cv').length,roomBodies:document.querySelectorAll('.rm-dog').length,version:window.__APP_VER,sceneVersion:window.LingoPetBathroomSceneVersion}}""")
async def tap(pg,sel):
 e=pg.locator(sel);await e.wait_for(timeout=15000);r=await e.bounding_box();await pg.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
async def one(pg,k,br,age,worker,cdp):
 errs=[];listener=lambda e:errs.append(str(e));pg.on('pageerror',listener)
 rec={'breed':br,'stage':age,'points':[]}
 await fixture(pg,k,br,age)
 expected=HOME[br][age];expectedPath=expected.get('hd',expected['atlas'])
 # Read actual room sprite's current style, waiting for normal, fully decoded HD when applicable.
 probe="path=>{let e=document.querySelector('.rm-dog .pet-body>.pet-spr')||document.querySelector('.rm-dog .pet-spr');let d=document.querySelector('.rm-dog');return e&&d?.dataset.expr==='normal'&&getComputedStyle(e).backgroundImage.includes(path)&&getComputedStyle(e).visibility!=='hidden'}"
 try: await pg.wait_for_function(probe,arg=expectedPath,timeout=5000)
 except Exception:
  # A pet may be napping; wake it with the real touch target.
  try: await tap(pg,'.rm-dog')
  except Exception:pass
  try:await pg.wait_for_function(probe,arg=expectedPath,timeout=10000)
  except Exception as e:
   raise RuntimeError('home not ready: '+str(await pg.evaluate(HOME_PROBE))+' expected '+expectedPath) from e
 home=await pg.evaluate(HOME_PROBE);before=await snapshot(pg);rec['homeActual']=home
 await tap(pg,'.rm-ent.bath');await pg.wait_for_function("()=>window.__bath?.g?.scene?.ready",timeout=25000)
 await pg.evaluate("""()=>{window.__qaBathDraw=[];window.__qaBathFrames=[];const g=window.__bath.g,ctx=g.scene.ctx,old=ctx.drawImage.bind(ctx),clr=ctx.clearRect.bind(ctx);let frame=0;ctx.clearRect=function(...args){frame++;return clr(...args)};ctx.drawImage=function(img,...args){const src=img.src||'';if(img===g.scene.config.images.pet||(src&&/(?:\/baby\/|\/pets\/|\/room-idle-hd\/|\/art\/(?:capybara|panda|red_panda|white_poodle)-)/.test(src))){window.__qaBathDraw.push({f:frame,phase:g.flow.phase,src,tile:args.slice(0,4),size:args.slice(6),frame:g.scene.frameShown,naturalWidth:img.naturalWidth});}return old(img,...args);}}""")
 rec['points'].append(await snapshot(pg))
 if br in ['hamster','djungarian','maltese','giraffe','panda','white_poodle']:await pg.screenshot(path=OUT/f'{br}-{age}-{worker}-idle.png')
 await tap(pg,'.bth-go');await pg.wait_for_function("()=>window.__bath?.g?.flow?.phase==='play'",timeout=12000)
 # 3 distinct actual animation phases within the water play. Record visible source and body dimensions.
 for i in range(3):
  await pg.wait_for_timeout(250);rec['points'].append(await snapshot(pg))
  await pg.screenshot(path=OUT/f'{br}-{age}-{worker}-splash{i}.png')
 for ph in ['soap','rinse','dry']:
  await pg.wait_for_function("(p)=>window.__bath?.g?.flow?.phase===p",arg=ph,timeout=15000)
  pt=await pg.evaluate("""()=>{const s=window.__bath.g.scene,r=s.canvas.getBoundingClientRect(),v=s.fit(),b=s.bounds();return {x:r.x+v.ox+b.cx*v.s,y:r.y+v.oy+b.cy*v.s}}""")
  await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':pt['x']-3,'y':pt['y'],'id':1}]})
  for i in range(14):
   await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':pt['x']+(4 if i%2==0 else -4),'y':pt['y']+(2 if i%2==0 else -2),'id':1}]})
   await pg.wait_for_timeout(260)
   if i==5:rec['points'].append(await snapshot(pg))
   if await pg.evaluate("(p)=>window.__bath?.g?.flow?.phase!==p",ph):break
  await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  if ph!='dry':await pg.wait_for_function("(p)=>window.__bath?.g?.flow?.phase!==p",arg=ph,timeout=10000)
 await pg.wait_for_function("()=>document.querySelector('#app')?.dataset.screen==='room'",timeout=18000)
 await pg.wait_for_timeout(400);after=await snapshot(pg);draw=await pg.evaluate("()=>window.__qaBathDraw")
 frames={}; 
 for d in draw:frames[d['f']]=frames.get(d['f'],0)+1
 rec.update(before=before,after=after,drawCount=len(draw),phaseDraws=sorted(set(d['phase'] for d in draw)),sources=sorted(set(d['src'] for d in draw)),tiles=list({tuple(d['tile']) for d in draw}),sizes=list({tuple(d['size']) for d in draw}),duplicateFrames=sum(n!=1 for n in frames.values()),errors=errs)
 p=rec['points'][0];width=draw[0]['naturalWidth'];cell=width//home['cols'];want=(home['index']%home['cols']*cell,home['index']//home['cols']*cell,cell,cell)
 rec['sameHome']=len(rec['sources'])==1 and rec['sources'][0]==home['src'] and rec['tiles']==[want] and len(rec['sizes'])==1 and all(d['frame']=='idle' for d in draw)
 rec['pass']=rec['sameHome'] and rec['duplicateFrames']==0 and all(x['canvasCount']==1 and x['roomBodies']==0 and x['sceneVersion']=='12.77.24' for x in rec['points']) and after['screen']=='room' and after['stock']==before['stock']-1 and after['petClean']>=98 and after['breed']==br and not errs
 (OUT/f'{br}-{age}-{worker}.json').write_text(json.dumps(rec,indent=2));print(br,age,worker,rec['pass'],'draw',len(draw),'home',urlsplit(home['src']).path,'bath',rec['sources'],'tile',rec['tiles'],'dup',rec['duplicateFrames'],'clean',after['petClean'],'err',errs[:2],flush=True)
 pg.remove_listener('pageerror',listener)
async def main():
 worker,workers=map(int,sys.argv[3:5]);vw,vh,dpr=map(int,sys.argv[5].split(','))
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None,args=['--disable-dev-shm-usage'])
  ctx=await b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=dpr,has_touch=True,is_mobile=True,service_workers='block',ignore_https_errors=True)
  await ctx.add_init_script(INIT);await ctx.route('**/*',routing)
  pg=await ctx.new_page();cdp=await ctx.new_cdp_session(pg);await pg.goto(BASE+'/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(1000);await pg.touchscreen.tap(5,300);await adopt(pg)
  k=await pg.evaluate("""()=>Object.keys(localStorage).find(k=>(localStorage.getItem(k)||'').includes('"dog"'))""")
  combos=[tuple(s.split(':')) for s in sys.argv[6:]] or [(br,a) for br,ds in HOME.items() for a in ds]
  for br,age in combos[worker::workers]:
   try:await one(pg,k,br,age,f'{worker}-{vw}x{vh}',cdp)
   except Exception as e:
    print('FAIL',br,age,str(e)[:450],flush=True);await pg.screenshot(path=OUT/f'failed-{br}-{age}-{worker}.png');(OUT/f'{br}-{age}-{worker}-fail.json').write_text(json.dumps({'breed':br,'stage':age,'pass':False,'error':str(e)[:500]}))
  await b.close()
if __name__=='__main__':asyncio.run(main())
