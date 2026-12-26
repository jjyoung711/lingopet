"""사파리 계열 엔진(WebKitGTK)에서 도우미 쪽으로 여덟 화면을 열어 같은 질문(tprobe)으로 크기를 잰다. usage: wk_t.py URL OUTDIR breed:stage ...   (Xvfb :99 필요)"""
import sys,os,time,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from tprobe import CHK,PROBE,SETTLE
from selenium import webdriver
URL,OUT=sys.argv[1:3];PETS=sys.argv[3:];os.makedirs(OUT,exist_ok=True);os.environ['DISPLAY']=':99'
o=webdriver.WebKitGTKOptions();o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';o.add_argument('--automation')
d=webdriver.WebKitGTK(options=o,service=webdriver.WebKitGTKService('/usr/bin/WebKitWebDriver'));d.set_window_size(390,844);js=d.execute_script;res={};bad=0
fr=lambda q:js(f"const W=document.getElementById('f').contentWindow;return ({q})(W)")
try:
    d.get(URL);time.sleep(4);print('ua',js("return navigator.userAgent")[-70:],js("return [innerWidth,innerHeight,devicePixelRatio]"),flush=True)
    js("const W=document.getElementById('f').contentWindow;W.__errs=[];W.addEventListener('error',e=>W.__errs.push(String(e.message).slice(0,120)))")
    for pet in PETS:
        br,st=pet.split(':');js("const s=document.getElementById('br');s.value=arguments[0];window.__stage=arguments[1];if((document.getElementById('st').textContent==='청년기')!==(arguments[1]==='young'))document.getElementById('st').click();else s.dispatchEvent(new Event('change'))",br,st)
        time.sleep(5);js("const W=document.getElementById('f').contentWindow;W.__errs=W.__errs||[];W.addEventListener('error',e=>W.__errs.push(String(e.message).slice(0,120)))")
        d.set_script_timeout(40);ok=d.execute_async_script("const cb=arguments[0];window.__t.room().then(cb,()=>cb(false))");row={'room':ok,'who':fr("W=>{const w=W.__cheer.who();return w&&[w.id,W.__baby.stage()]}")}
        for k in CHK:
            js("window.__t.GO[arguments[0]]().catch(e=>console.warn(e))",k);good=False;t0=time.time()
            while time.time()-t0<16:
                time.sleep(.2)
                try:
                    if fr(CHK[k]): good=True;break
                except Exception: pass
            if good: time.sleep(SETTLE[k]);
            row[k]=fr(PROBE[k]) if good else False;bad+=not good;time.sleep(1.5 if k!='fly' else 3.2);d.save_screenshot(f'{OUT}/{br}-{st}-{k}.png')
        row['errs']=fr("W=>(W.__errs||[]).slice(0,5)");res[pet]=row;json.dump(res,open(f'{OUT}/probe.json','w'),ensure_ascii=False);print(pet,json.dumps(row,ensure_ascii=False)[:900],flush=True)
finally:
    try: d.quit()
    except Exception: pass
print('FAIL' if bad else 'ALL OK',bad)
