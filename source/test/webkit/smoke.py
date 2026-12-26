"""WebKit(사파리 계열 엔진, GTK판)으로 테스트판 돌려 보기: 입양 → 방 → 밥 먹기 → 농장. usage: smoke.py PORT OUTDIR breed@stage ..."""
import sys,os,time,json,subprocess;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(HERE,'..','release_qa'));import matrix as mx
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.common.action_chains import ActionChains
PORT,OUT=sys.argv[1:3];PETS=sys.argv[3:];K='korean-study-guest-v1';os.makedirs(OUT,exist_ok=True);os.environ['DISPLAY']=':99'
def drv():
    o=webdriver.WebKitGTKOptions();o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';o.add_argument('--automation')
    d=webdriver.WebKitGTK(options=o,service=webdriver.WebKitGTKService('/usr/bin/WebKitWebDriver'));d.set_window_size(390,844);return d
def one(pet):
    br,st=pet.split('@');d=drv();log={'pet':pet};js=d.execute_script;q=lambda s:d.find_elements(By.CSS_SELECTOR,s);n=pet.replace('@','-')
    def click(s,i=0,t=10):
        t0=time.time()
        while time.time()-t0<t:
            e=q(s)
            if len(e)>i:
                try: e[i].click();return True
                except Exception: js("arguments[0].click()",e[i]);return True
            time.sleep(.2)
        raise RuntimeError('no '+s)
    try:
        d.get(f'http://127.0.0.1:{PORT}/index.html');time.sleep(2.5);log['ua']=js("return navigator.userAgent")[-60:];log['inner']=js("return [innerWidth,innerHeight,devicePixelRatio]")
        ActionChains(d).move_by_offset(5,300).click().perform();time.sleep(.3)
        if q('.hub-shop,.hub-pet'): click('.hub-shop,.hub-pet')
        time.sleep(1);click('.j-next');f=q('.j-field input')[0];f.send_keys('Beta Tester');f.send_keys(Keys.ENTER);time.sleep(.6)
        click('.j-sp[data-sp="dog"]');time.sleep(.3);click('.j-breed',1);click('.j-next');time.sleep(.4);f=q('.j-field input')[0];f.send_keys('Beta Pet');f.send_keys(Keys.ENTER);time.sleep(.6);click('.j-next');time.sleep(1.5)
        js("window.__skipExitSave=true;return ("+mx.SETUP+")(arguments[0])",[K,br,mx.SP[br],st,'food','baseline']);d.refresh();time.sleep(2)
        if not q('.pr-stage .rm-dog'): js("document.getElementById('btnMe').click()")
        t0=time.time()
        while not q('.pr-stage .rm-dog') and time.time()-t0<10: time.sleep(.3)
        time.sleep(1.2);js(mx_dis);time.sleep(.4);js(mx_dis);time.sleep(.4)
        log['room']=js("const d=document.querySelector('.rm-dog'),s=d&&d.querySelector('.pet-spr');const r=d&&d.getBoundingClientRect();return d?[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),s?getComputedStyle(s).backgroundImage.slice(-40):'']:null")
        d.save_screenshot(f'{OUT}/{n}-room.png')
        js("window.__feed=null;document.querySelector('.pr-bar [data-k=food]').click()");shot=False;t0=time.time();ok=False
        while time.time()-t0<28:
            time.sleep(.25);f=js("const f=window.__feed;return f?[f.phase,!!f.ok]:null")
            if f and f[0]=='eat' and not shot and time.time()-t0>1.5: d.save_screenshot(f'{OUT}/{n}-eat.png');shot=True
            if f and f[1]: ok=True;break
        log['feed']='ok' if ok else 'FAIL';log['eat-shot']=shot;time.sleep(1.5);js(mx_dis)
        try:
            click('.pr-hud .pr-farm',t=4);time.sleep(2.2);log['farm']=js("const a=document.querySelector('.fm-art');return a?getComputedStyle(a).backgroundImage.slice(-36):null");d.save_screenshot(f'{OUT}/{n}-farm.png')
        except Exception as e: log['farm']='FAIL '+str(e)[:60]
        log['css-scale']=js("return [CSS.supports('scale','1.3'),CSS.supports('width','calc(clamp(72px, 23%, 95px) * 1.36)')]");log['farm-pet-w']=js("const p=document.querySelector('.fm-pet');return p?Math.round(p.getBoundingClientRect().width):null")
        log['errs']=js("return window.__errs||[]")[:5]
    except Exception as e: log['CRASH']=str(e)[:200]
    finally:
        try: d.quit()
        except Exception: pass
    json.dump(log,open(f'{OUT}/{n}.json','w'),ensure_ascii=False);return log
mx_dis="for(const e of document.querySelectorAll('.pm,.al-ask,[role=dialog],.sk-pop,.cl-two')){const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')continue;const x=e.querySelector('.pm-x,.no,.x,[aria-label=Close],button');if(x)x.click()}"
for p in PETS: print(json.dumps(one(p),ensure_ascii=False)[:420],flush=True)
