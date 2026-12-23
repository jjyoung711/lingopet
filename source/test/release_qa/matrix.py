"""LingoPet real browser regression runner. Synthetic local guest only.
Usage: python matrix.py WORKER WORKERS PORT baseline|obstacle|random|turn OUTPUT [breed@stage@kind,...]
Run a static server for the repository root on 127.0.0.1. Set QA_DEVICE=width,height,DPR.
Optional LP_TEST_CHROMIUM points to an installed Chromium; otherwise Playwright uses its normal browser.
No credentials or external requests are used. Safe refusals intentionally preserve stock and are recorded separately.
"""
import asyncio,json,sys,time,io,os,traceback
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image
SP={'pom':'dog','golden':'dog','shihtzu':'dog','maltese':'dog','greyhound':'dog','yorkie':'dog','jrt':'dog','chihuahua':'dog','white_poodle':'dog','giraffe':'dog','sloth':'dog','capybara':'dog','panda':'dog','red_panda':'dog','korshort':'cat','ragdoll':'cat','siamese':'cat','british':'cat','hamster':'hamster','djungarian':'hamster','lop':'rabbit','minirex':'rabbit'}
INIT="Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});sessionStorage.setItem('ig-seen','1');localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-tour','1');window.__langNoAsk=1;"
SETUP="""([k,br,sp,stage,kind,scenario])=>{const S=JSON.parse(localStorage.getItem(k)),now=Date.now();Object.assign(S.dog,{breed:br,born:now,at:now,petClean:90,food:kind==='food'?30:75,water:kind==='water'?30:75,aff:70,status:'home',xp:{v:stage==='young'?80:5,seg:now,nx:now+864e5,at:now,src:'born',told:1}});delete S.dog.spot;S.inv={...S.inv,food:9,water:9,ball:5};S.coins.balance=137;S.tutorialDone=true;delete S.dog.outfit;S.home=S.home||{};const items={};if(sp==='hamster'){items['ham.bottle.1']={sp,slot:'bottle',at:now};items['ham.bowl.1']={sp,slot:'dish',at:now}}else{items[(sp==='rabbit'?'rab':sp)+'.bowls.free']={sp,slot:'dish',at:now}};if(scenario==='obstacle'&&sp!=='hamster'){const pre=sp==='rabbit'?'rab':sp;S.dog.spot={home:[.2,.85]};items[pre+'.bowls.free'].pos=[.78,.85];const house=sp==='dog'?'dog.house.2':sp==='cat'?'cat.tower.2':'rab.house.1';const bed=sp==='dog'?'dog.bed.1':sp==='cat'?'cat.bed.1':'rab.bed.1';items[house]={sp,slot:'backR',at:now,pos:[.45,.85]};items[bed]={sp,slot:'midB',at:now,pos:[.60,.85]};}if(scenario==='turn'){const px=.78,bx=.22;S.dog.spot={home:[px,.85]};if(sp==='hamster'){items['ham.bowl.1'].pos=[bx,.85];items['ham.bottle.1'].pos=[bx,.65]}else{items[(sp==='rabbit'?'rab':sp)+'.bowls.free'].pos=[bx,.85]}}if((scenario==='blocked'||scenario==='obstacle')&&sp==='hamster'){S.dog.spot={home:[.2,.85]};items['ham.bowl.1'].pos=[.78,.85];items['ham.bottle.1'].pos=[.83,.65];items['ham.house.1']={sp,slot:'backC',at:now,pos:[.45,.85]};items['ham.wheel.1']={sp,slot:'midB',at:now,pos:[.60,.85]};}if(scenario.startsWith('random-')){let seed=+scenario.slice(7)||1;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const side=rnd()<.5?1:-1, xx=v=>side>0?v:1-v;const sy=.80+rnd()*.09,bx=xx(.72+rnd()*.10),py=.81+rnd()*.07;S.dog.spot={home:[xx(.16+rnd()*.09),sy]};const pre=sp==='rabbit'?'rab':sp;const house=sp==='hamster'?'ham.house.1':sp==='dog'?'dog.house.2':sp==='cat'?'cat.tower.2':'rab.house.1';const bed=sp==='hamster'?'ham.wheel.1':sp==='dog'?'dog.bed.1':sp==='cat'?'cat.bed.1':'rab.bed.1';items[house]={sp,slot:'backR',at:now,pos:[xx(.35+rnd()*.10),.74+rnd()*.14]};items[bed]={sp,slot:'midB',at:now,pos:[xx(.53+rnd()*.10),.75+rnd()*.15]};if(sp==='hamster'){items['ham.bowl.1'].pos=[bx,py];items['ham.bottle.1'].pos=[xx(.78+rnd()*.06),.60+rnd()*.12];}else items[pre+'.bowls.free'].pos=[bx,py];}S.home[sp]={created:now,items};if(sp==='hamster')S.home[sp].hamsterCareSetup=1;S.rev++;window.__skipExitSave=true;localStorage.setItem(k,JSON.stringify(S));}"""
PROBE="""()=>{let d=document.querySelector('.rm-dog'),s=d?.querySelector('.pet-spr'),f=window.__feed||{};if(!d)return null;let a=d.getBoundingClientRect(),b=document.querySelector('.pr-stage').getBoundingClientRect();let present=e=>{if(!e||e.hidden||!e.isConnected)return false;let c=getComputedStyle(e);return c.visibility!=='hidden'&&c.display!=='none'&&+c.opacity>.1&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0};let layers=[...d.querySelectorAll('.lp-feed-actor,.lp-gpt-turn-actor,.pet-clip,.pet-play')].filter(e=>!e.classList.contains('lp-feed-jaw')&&!e.classList.contains('lp-feed-headov')&&present(e));let native=d.querySelector('.lp-gpt-feed'),images=native&&present(native)?[...native.querySelectorAll('img')].filter(present).length:0; if(native&&images===0)layers=layers.filter(e=>e!==native);let info=window.LPGPTArtTurn?.info?.();let footX=a.x-b.x+a.width/2,footY=a.bottom-b.top;let collisions=[...document.querySelectorAll('.pr-stage .f-item[data-id]')].filter(e=>{const r=e.getBoundingClientRect(),k=e.dataset.k,base=(+e.dataset.y||0)*b.height;return ['floor','back'].includes(k)&&!e.classList.contains('lift')&&!/bowl|bottle|dish/.test(e.dataset.id)&&footX>r.left-b.left+r.width*.12&&footX<r.right-b.left-r.width*.12&&footY>=base-Math.max(12,r.height*.25)&&footY<=base+6}).map(e=>e.dataset.id);return {collisions,busy:!!document.querySelector('.pr-bar.busy'),phase:f.phase||'',frame:f.frame??null,gap:f.contact??null,occlusion:f.plan?.occlusion??null,planGap:f.plan?.gap??null,bodyOverlap:f.plan?.bodyOverlap??null,routeBlocked:!!f.routeBlocked,route:f.furnitureRoute||null,src:present(s),layers:layers.map(x=>x.className),nativeImages:images,visible:present(s)||layers.length>0,actor:[a.x-b.x+a.width/2,a.bottom-b.top,a.width,a.height],fx:document.querySelectorAll('.lp-feed-actor,.lp-gpt-turn-actor,.lp-feed-jaw,.lp-feed-headov,.hamster-care-animation').length,turn:info?.active||null,turnLog:info?.log?.slice(-12)||[],msg:document.querySelector('.pr-msg')?.innerText||''};}"""
async def adopt(pg):
 if await pg.locator('.hub-shop,.hub-pet').count():await pg.locator('.hub-shop,.hub-pet').first.click()
 await pg.wait_for_timeout(1000);await pg.click('.j-next',timeout=10000)
 await pg.fill('.j-field input','Beta Tester');await pg.press('.j-field input','Enter');await pg.wait_for_timeout(500)
 await pg.click('.j-sp[data-sp="dog"]');await pg.wait_for_timeout(200);await pg.locator('.j-breed').nth(1).click();await pg.click('.j-next');await pg.wait_for_timeout(300)
 await pg.fill('.j-field input','Beta Pet');await pg.press('.j-field input','Enter');await pg.wait_for_timeout(500);await pg.click('.j-next');await pg.wait_for_timeout(1300)
async def enter(pg):
 await pg.reload(wait_until='domcontentloaded');await pg.wait_for_timeout(1250)
 if not await pg.locator('.pr-stage .rm-dog').count():await pg.evaluate("()=>document.getElementById('btnMe').click()")
 await pg.locator('.pr-stage .rm-dog').wait_for(timeout=10000)
 await pg.wait_for_timeout(750)
async def save_crop(pg,path):
 try:
  # capture actual viewport with enough room around pet and fixture; crop only QA artifact
  q=await pg.evaluate("""()=>{const d=document.querySelector('.rm-dog').getBoundingClientRect();return [d.x+d.width/2,d.bottom,d.width,d.height,innerWidth,innerHeight]}""")
  x,y,w,h,vw,vh=q;buf=await pg.screenshot(timeout=8000,animations='allow')
  im=Image.open(io.BytesIO(buf)).convert('RGB');sx=im.width/vw;sy=im.height/vh
  clip=(max(0,int((x-125)*sx)),max(0,int((y-h-45)*sy)),min(im.width,int((x+125)*sx)),min(im.height,int((y+60)*sy)))
  if clip[2]>clip[0] and clip[3]>clip[1]:
   im=im.crop(clip);im.thumbnail((500,420));im.save(path,quality=90)
 except Exception: pass
async def one(pg,k,br,stage,kind,scenario,out,errs):
 rec={'breed':br,'stage':stage,'kind':kind,'scenario':scenario};tag=f'{br}-{stage}-{kind}-{scenario}'
 await pg.evaluate(SETUP,[k,br,SP[br],stage,kind,scenario]);errs.clear();await enter(pg)
 before=await pg.evaluate("()=>({view:window.__petView(),coins:window.__pet.S.coins.balance,inv:{...window.__pet.S.inv},breed:window.__pet.S.dog.breed})")
 if before['view'][kind]>40 or before['breed']!=br:
  await pg.wait_for_timeout(1200);await pg.evaluate(SETUP,[k,br,SP[br],stage,kind,scenario]);await enter(pg)
  before=await pg.evaluate("()=>({view:window.__petView(),coins:window.__pet.S.coins.balance,inv:{...window.__pet.S.inv},breed:window.__pet.S.dog.breed})")
 if before['view'][kind]>40 or before['breed']!=br:raise RuntimeError(f'test setup mismatch {before}')
 await save_crop(pg,out/(tag+'-idle.webp'))
 await pg.evaluate("""()=>{window.__feed={};window.__lpSlow=1;window.__qaFrameLog=[];window.__qaExactFrames=[];window.addEventListener('lingopet:feeding-frame',ev=>window.__qaExactFrames.push({...ev.detail,at:performance.now()}));let api=window.LingoPetFeedingFrames,old=api.mount;api.mount=(spr,art)=>{const actor=old(spr,art),show=actor.show;actor.show=(index)=>{const f=show(index);requestAnimationFrame(()=>{const e=window.__feed||{},a=actor.layer,imgs=a?.querySelectorAll('img');window.__qaFrameLog.push({index,name:f.name||'',native:!!f.native,asset:f.native?.src||'',hold:!!art.hold,gap:e.contact??null,phase:e.phase,activeImgs:imgs?[...imgs].filter(x=>getComputedStyle(x).visibility==='visible'&&getComputedStyle(a).opacity>.1).length:0,spriteVisible:getComputedStyle(spr).visibility!=='hidden',time:performance.now()});});return f};return actor;};}""")
 await pg.evaluate("""()=>{window.__qaTurns=[];let last='';const loop=()=>{const pet=document.querySelector('.rm-dog'),s=pet?.querySelector('.pet-spr'),a=pet?.querySelector('.lp-gpt-turn-actor'),active=a?.querySelector('img[style*="visibility: visible"]');if(pet&&a){const r=pet.getBoundingClientRect(),q=active?.getBoundingClientRect();let key=a.dataset.pose+':'+(q?.width||0)+':'+(s&&getComputedStyle(s).visibility);if(key!==last){window.__qaTurns.push({pose:a.dataset.pose,visible:!!q&&q.width>0&&getComputedStyle(active).visibility==='visible',source:s&&getComputedStyle(s).visibility,pet:[r.width,r.height,r.bottom],img:q?[q.width,q.height,q.bottom]:null,at:performance.now()});last=key;}}else last='';window.__qaTurnRaf=requestAnimationFrame(loop);};loop();}""")
 await pg.locator('.pr-bar .it[data-k="'+kind+'"]').click(force=True,timeout=6000)
 start=time.monotonic();probes=[];snap=False;lastphase=''
 while time.monotonic()-start<28:
  await pg.wait_for_timeout(120);q=await pg.evaluate(PROBE)
  if not q:break
  probes.append(q)
  if not snap and q['phase'] in ('eat','drink') and (q['frame'] in (4,5,6) or (br in ('hamster','djungarian') and kind=='food' and q['frame']==1 and time.monotonic()-start>4)):
   await save_crop(pg,out/(tag+'-active.webp'));snap=True
  if q['phase']=='done' and not q['busy']:break
  if q['routeBlocked'] and time.monotonic()-start>2:break
  # app could give warning and not start interaction
  if q['msg'] and ('Move the' in q['msg'] or 'could not' in q['msg']) and time.monotonic()-start>3:break
 await pg.wait_for_timeout(500);fin=await pg.evaluate(PROBE);after=await pg.evaluate("()=>({view:window.__petView(),coins:window.__pet.S.coins.balance,inv:{...window.__pet.S.inv},breed:window.__pet.S.dog.breed})")
 if not snap:await save_crop(pg,out/(tag+'-failed.webp'))
 active=[q for q in probes if q['phase'] in ('eat','drink','approach')]
 num_missing=sum(not q['visible'] for q in active); double=sum(q['nativeImages']>1 or (q['src'] and any('lp-feed-actor' in l or 'lp-gpt-turn-actor' in l for l in q['layers'])) for q in active)
 # A transient prepaint or tiny crossfade is flagged for review, not a claim of missing animation.
 events=await pg.evaluate('()=>window.__qaFrameLog||[]');exact=await pg.evaluate('()=>window.__qaExactFrames||[]');peak=[q['gap'] for q in exact if q['frame']==q['peak'] and isinstance(q['gap'],(int,float))]
 # Frame-specific event is dispatched synchronously from renderer, unlike RAF samples which may read the next frame.
 rec['nativeRendered']=any(q.get('native') for q in events);(out/(tag+'-exact.json')).write_text(json.dumps(exact,separators=(',',':')))
 got=after['view'].get(kind,0)
 rec.update(before=before,after=after,phase=fin and fin['phase'],elapsed=round(time.monotonic()-start,2),missing=num_missing,double=double,contactGap=max(peak) if peak else None,planGap=next((q['planGap'] for q in reversed(probes) if q['planGap'] is not None),None),route=next((q['route'] for q in reversed(probes) if q['route']),None),routeBlocked=any(q['routeBlocked'] for q in probes),msg=(fin or {}).get('msg'),final=fin,errors=errs[:8],frames=sorted({q['frame'] for q in active if q['frame'] is not None}),functional=got>=98 and bool(fin) and fin['phase']=='done' and not fin.get('busy') and after['coins']==before['coins'] and after['inv'].get(kind)==before['inv'].get(kind)-1 and after['inv'].get('water' if kind=='food' else 'food')==before['inv'].get('water' if kind=='food' else 'food') and not errs,visualFlags=[])
 rec['occlusion']=max([q.get('occlusion') or 0 for q in probes] or [0]);
 if not rec.get('msg'):rec['msg']=next((q['msg'] for q in reversed(probes) if q.get('msg')), '')
 rec['collisionHits']=[{'phase':q['phase'],'actor':q['actor'],'ids':q['collisions']} for q in probes if q.get('collisions')];rec['samples']=len(probes);rec['turnLog']=(fin or {}).get('turnLog',[]);rec['turnFrames']=await pg.evaluate('()=>{cancelAnimationFrame(window.__qaTurnRaf);return window.__qaTurns||[]}')
 if (rec.get('routeBlocked') or 'Move the bowl' in rec.get('msg','') or 'Move the furniture' in rec.get('msg','')) and after['view'][kind]<40 and after['coins']==before['coins'] and after['inv'].get(kind)==before['inv'].get(kind) and not errs:
  rec['safeRefusal']=True
 if num_missing:rec['visualFlags'].append('pet visibility flagged')
 if double:rec['visualFlags'].append('overlaid pet flagged')
 if rec['contactGap'] is not None and rec['contactGap']>7:rec['visualFlags'].append('mouth contact gap')
 if fin and fin['fx']:rec['visualFlags'].append('residual layer')
 (out/(tag+'-frames.json')).write_text(json.dumps(events,separators=(',',':')))
 (out/(tag+'-trace.json')).write_text(json.dumps(probes,separators=(',',':')))
 return rec
async def main():
 worker=int(sys.argv[1]);workers=int(sys.argv[2]);port=int(sys.argv[3]);scenario=sys.argv[4] if len(sys.argv)>4 else 'baseline'
 out=Path(sys.argv[5] if len(sys.argv)>5 else './results');out.mkdir(parents=True,exist_ok=True)
 combos=[(br,stage,kind) for br in SP for stage in ('baby','young') for kind in ('food','water')]
 if scenario=='turn':combos=[(br,stage,'food') for br in SP for stage in ('baby','young')]
 if scenario=='obstacle':combos=[(br,stage,kind) for br in SP for stage in ('baby','young') for kind in ('food','water')]
 if scenario=='blocked':combos=[(br,st,k) for br in ('hamster','djungarian') for st in ('baby','young') for k in ('food','water')]
 if len(sys.argv)>6:
  wanted=set(sys.argv[6].split(','));combos=[c for c in combos if f'{c[0]}@{c[1]}@{c[2]}' in wanted]
 if scenario=='random':combos=(combos+combos[:12])
 assigned=list(enumerate(combos,1))[worker::workers]
 print('ASSIGNED',worker,len(assigned),flush=True)
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None,args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required'])
  width,height,dpr=[(390,844,3),(393,852,2),(390,844,2),(768,1024,2)][worker%4];width,height,dpr=map(int,os.environ.get('QA_DEVICE',f'{width},{height},{dpr}').split(','));ctx=await b.new_context(viewport={'width':width,'height':height},device_scale_factor=dpr,has_touch=width<900,is_mobile=width<900,service_workers='block')
  await ctx.add_init_script(INIT);await ctx.route('**/*',lambda req:req.continue_() if req.request.url.startswith(f'http://127.0.0.1:{port}/') or req.request.url.startswith('data:') else req.abort());pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(1000);await pg.mouse.click(5,300);await adopt(pg)
  k=await pg.evaluate("()=>Object.keys(localStorage).find(k=>(localStorage.getItem(k)||'').includes('\"dog\"'))")
  for num,(br,stage,kind) in assigned:
   thisScenario=f'random-{202612230+num}' if scenario=='random' else scenario
   try:rec=await one(pg,k,br,stage,kind,thisScenario,out,errs)
   except Exception as e:rec={'breed':br,'stage':stage,'kind':kind,'scenario':scenario,'functional':False,'exception':str(e)[:400],'errors':errs[:8]}
   rec['pass']=(rec.get('functional',False) or rec.get('safeRefusal',False)) and not rec.get('errors') and not rec.get('collisionHits') and not any(f in rec.get('visualFlags',[]) for f in ('pet visibility flagged','overlaid pet flagged','residual layer'))
   with open(out/f'worker-{worker}.jsonl','a') as f:f.write(json.dumps(rec)+'\n')
   print(rec['breed'],rec['stage'],rec['kind'],'SAFE_REFUSAL' if rec.get('safeRefusal') and rec['pass'] else 'PASS' if rec['pass'] else 'REVIEW',rec.get('visualFlags'),rec.get('msg') or rec.get('exception',''),flush=True)
  await b.close()
if __name__=='__main__':asyncio.run(main())
