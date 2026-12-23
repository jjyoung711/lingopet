"""100 independent local synthetic guest sessions. These are automated virtual-user sessions, not human volunteers."""
from pathlib import Path
import json,asyncio,sys,random,traceback,os
from playwright.async_api import async_playwright
from matrix import INIT,SP,one
PORT=int(sys.argv[1]);OUT=Path(sys.argv[2]);OUT.mkdir(exist_ok=True,parents=True);wid=int(sys.argv[3]);workers=int(sys.argv[4])
DEV=[(320,568,2),(360,800,3),(390,844,3),(768,1024,2),(1024,768,2),(1440,900,1)]
LANG=['Korean','Japanese','Chinese','English','Exam']
SAVED="""()=>{const s=window.__pet.S;return {breed:s.dog.breed,name:s.dog.name,nick:s.profile.nick,status:s.dog.status,coins:s.coins.balance,inventory:{...s.inv},screen:document.querySelector('#app').dataset.screen,album:s.album?.cards?.length??0,busy:!!document.querySelector('.pr-bar.busy'),fx:document.querySelectorAll('.lp-feed-actor,.lp-gpt-turn-actor,.lp-feed-jaw,.hamster-care-animation').length}}"""
async def adopt_unique(pg,num):
 if await pg.locator('.hub-shop,.hub-pet').count():await pg.locator('.hub-shop,.hub-pet').first.click()
 await pg.wait_for_timeout(600);await pg.click('.j-next',timeout=10000)
 await pg.fill('.j-field input',f'QAGuest{num:03d}');await pg.press('.j-field input','Enter');await pg.wait_for_timeout(350)
 await pg.click('.j-sp[data-sp="dog"]');await pg.wait_for_timeout(150);await pg.locator('.j-breed').nth(1).click();await pg.click('.j-next');await pg.wait_for_timeout(220)
 await pg.fill('.j-field input',f'Pet{num:03d}');await pg.press('.j-field input','Enter');await pg.wait_for_timeout(350);await pg.click('.j-next');await pg.wait_for_timeout(1000)
async def go_room(pg):
 if await pg.locator('#app').get_attribute('data-screen')!='room':
  if await pg.locator('#btnPet').is_visible():await pg.locator('#btnPet').click(force=True)
  else:await pg.reload(wait_until='domcontentloaded')
 await pg.locator('.pr-stage .rm-dog').wait_for(timeout=10000);await pg.wait_for_timeout(350)
async def run_session(b,num):
 rng=random.Random(20261223+num);w,h,dpr=DEV[(num-1)%len(DEV)]
 # All 44 stage combinations covered twice, additional 12 high-priority hamsters and dogs.
 combos=[(br,age) for br in SP for age in ['baby','young']]
 if num<=88:br,stage=combos[(num-1)%44]
 else:br,stage=[('hamster','baby'),('hamster','young'),('djungarian','baby'),('djungarian','young'),('maltese','young'),('panda','young')][(num-89)%6]
 kind='food' if ((num-1)//44)%2==0 else 'water'
 ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=w<900,is_mobile=w<900,service_workers='block',reduced_motion='reduce' if num%13==0 else 'no-preference')
 await ctx.add_init_script(INIT);pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));result={'profile':num,'device':[w,h,dpr],'breed':br,'stage':stage,'kind':kind,'actualGuest':True,'checks':{}}
 try:
  # Entire service is local. No account; fresh storage/cookies/cache per synthetic tester.
  await ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(f'http://127.0.0.1:{PORT}/') or r.request.url.startswith('data:') else r.abort())
  await pg.goto(f'http://127.0.0.1:{PORT}/index.html',wait_until='domcontentloaded');await pg.wait_for_timeout(650);await pg.mouse.click(5,h*.38);await adopt_unique(pg,num)
  key=await pg.evaluate("()=>Object.keys(localStorage).find(k=>(localStorage.getItem(k)||'').includes('\"dog\"'))")
  before=await pg.evaluate(SAVED);result['checks']['onboarding']=before['nick']==f'QAGuest{num:03d}' and before['name']==f'Pet{num:03d}' and before['status']=='home'
  # Same browser real care interaction, with synthetic age/breed to cover all combinations.
  sessiondir=OUT/f'guest-{num:03d}';sessiondir.mkdir(exist_ok=True)
  r=await one(pg,key,br,stage,kind,'baseline',sessiondir,errs);result['checks']['care']=r.get('functional',False) and not r.get('visualFlags') or r.get('functional',False) and all(f=='mouth contact gap' for f in r.get('visualFlags',[]))
  result['care']=r
  await go_room(pg)
  # Follow a second independent actual UI journey after care.
  task=num%4
  a=await pg.evaluate(SAVED)
  if task==0:
   await pg.locator('.pr-nav [data-k="shop"]').click(force=True);await pg.wait_for_timeout(650)
   item='food' if num%8==0 else 'water';buy=pg.locator(f'.sh-care[data-item="{item}"] .buy')
   price=int((await buy.inner_text()).strip());await buy.click(force=True);await pg.wait_for_timeout(650);z=await pg.evaluate(SAVED)
   result['checks']['shop']=z['coins']==a['coins']-price and z['inventory'][item]==a['inventory'][item]+1
   await go_room(pg)
  elif task==1:
   await pg.locator('.study-main.in-room').click(force=True);await pg.wait_for_timeout(450)
   label=LANG[num%len(LANG)];await pg.locator(f'button:has-text("{label}")').first.click(force=True);await pg.wait_for_timeout(450)
   z=await pg.evaluate(SAVED);result['checks']['study-nav']=z['screen'] not in ('room','lang') and z['coins']==a['coins']
   await go_room(pg)
  elif task==2:
   await pg.locator('.album-cta').click(force=True);await pg.wait_for_timeout(500);z=await pg.evaluate(SAVED)
   result['checks']['album']=z['album']==a['album'] and z['coins']==a['coins']
   await go_room(pg)
  else:
   # Open and close toy inventory without spending the user's stock.
   await pg.locator('.pr-bar [data-k="toys"]').click(force=True);await pg.locator('.pr-inv.open').wait_for(timeout=5000);await pg.locator('.iv-grip').click(force=True);await pg.wait_for_timeout(650);z=await pg.evaluate(SAVED)
   result['checks']['inventory']=z['coins']==a['coins'] and z['inventory']==a['inventory']
  pre=await pg.evaluate(SAVED);await pg.reload(wait_until='domcontentloaded');await pg.wait_for_timeout(850)
  post=await pg.evaluate(SAVED);result['checks']['reload']=all(pre[f]==post[f] for f in ['breed','name','nick','status','coins','inventory','album']) and post['fx']==0
  result['checks']['js-errors']=not errs;result['after']=post;result['pass']=all(result['checks'].values())
 except Exception as e:
  result['exception']=str(e)[:500];result['pass']=False
  try:result['observed']=await pg.evaluate("()=>({screen:document.querySelector('#app')?.dataset.screen,body:document.body.innerText.slice(0,600)})")
  except:pass
  try:await pg.screenshot(path=OUT/f'guest-{num:03d}-exception.png')
  except:pass
 result['errors']=errs[:8]
 await ctx.close();return result
async def main():
 async with async_playwright() as p:
  limit=int(os.environ.get('QA_LIMIT','100'))
  for start in range(wid+1,limit+1,workers*10):
   ids=list(range(start,min(limit+1,start+workers*10),workers))
   b=await p.chromium.launch(executable_path=os.getenv('LP_TEST_CHROMIUM') or None,args=['--disable-dev-shm-usage'])
   for num in ids:
    result=await run_session(b,num)
    with (OUT/f'worker-{wid}.jsonl').open('a') as f:f.write(json.dumps(result)+'\n')
    print(num,result['breed'],result['stage'],result['device'],result['pass'],result.get('checks'),result.get('exception',''),flush=True)
   await b.close()
asyncio.run(main())
