"""폰 미리보기용 도우미 쪽(t.html)을 만든다: 위쪽 줄에서 동물·시기를 고르고 화면 이름을 누르면, 틀 안의 앱(수정 없음)에서 그 화면이 열린다.
앱이 틀 안에 있으면 스스로 서버 연결·진단 전송을 끄므로(window.__inClaude) 공개 서버에 아무것도 보내지 않는다. usage: mk.py OUT"""
import os as _os;_H=_os.path.dirname(_os.path.abspath(__file__));_S=_os.path.join(_H,'..','screens');_G=_os.path.join(_H,'..','')
import sys,json;sys.path.insert(0,_os.path.join(_H,'..','..','release_qa'));import matrix as mx
K='korean-study-guest-v1';LS=json.load(open(_os.path.join(_H,'ls.json')));BASE=json.loads(LS[K])
NAME={'british':'브리티시 숏헤어','capybara':'카피바라','chihuahua':'치와와','djungarian':'정글리안','giraffe':'기린','golden':'골든 리트리버','greyhound':'그레이하운드','hamster':'골든 햄스터','jrt':'잭 러셀','korshort':'코리안 숏헤어','lop':'롭이어','maltese':'말티즈','minirex':'미니렉스','panda':'판다','pom':'포메라니안','ragdoll':'랙돌','red_panda':'레서판다','shihtzu':'시츄','siamese':'샴','sloth':'나무늘보','white_poodle':'흰 푸들','yorkie':'요크셔'}
assert set(NAME)==set(mx.SP)
FIRST=['capybara','panda','red_panda','white_poodle'];ORDER=FIRST+[b for b in sorted(mx.SP) if b not in FIRST]
H='''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>LingoPet 테스트판</title>
<style>
html,body{margin:0;height:100%;background:#2a221b;font:600 14px/1 system-ui,sans-serif;overscroll-behavior:none}
body{display:flex;flex-direction:column}
#bar{flex:none;display:flex;gap:6px;padding:6px max(6px,env(safe-area-inset-right)) 6px max(6px,env(safe-area-inset-left));padding-top:max(6px,env(safe-area-inset-top));overflow-x:auto;scrollbar-width:none}
#bar::-webkit-scrollbar{display:none}
#bar>*{flex:none;border:0;border-radius:999px;padding:9px 13px;background:#fff7ea;color:#4a3524;font:inherit;transition:transform .12s}
#bar>button:active{transform:scale(.9)}
#bar>.on{background:#ffcf5c}
iframe{flex:1;min-height:0;width:100%;border:0;background:#fff}
</style></head><body>
<div id="bar"><select id="br" aria-label="동물">__OPTS__</select><button id="st" type="button">청년기</button>__BTNS__</div>
<iframe id="f" title="LingoPet"></iframe>
<script>
const K='__K__',BASE=__BASE__,SP=__SP__,BR=__BR__,NAME=__NAME__,SETUP=__SETUP__;
const f=document.getElementById('f'),sel=document.getElementById('br'),stB=document.getElementById('st'),W=()=>f.contentWindow,D=()=>f.contentDocument;
let stage='young';
function load(){
  try{W().__skipExitSave=true}catch(e){}                                   // 틀 안의 앱이 나가면서 예전 상태를 다시 쓰지 않게
  const br=sel.value,now=Date.now();
  localStorage.setItem('lp-tour','1');localStorage.setItem('lp-tour2','1');localStorage.setItem('lp-diag','0');if(!localStorage.getItem('lp-lang'))localStorage.setItem('lp-lang','ko');try{sessionStorage.setItem('ig-seen','1')}catch(e){}
  localStorage.setItem(K,JSON.stringify(BASE));SETUP([K,br,SP[br],stage,'none','baseline']);
  const S=JSON.parse(localStorage.getItem(K)),L=[br,...BR.filter(b=>b!==br)];S.dog.name=NAME[br];      // 교실·비행: 22품종 졸업생, 고른 동물이 첫 자리
  S.grad={v:1,list:L.map((b,i)=>({gid:'t'+i,breed:b,name:NAME[b],seat:i,done:true,t:now-864e5*(30-i),at:now-864e5*(30-i)})),tix:{},cur:null};S.rev++;localStorage.setItem(K,JSON.stringify(S));
  f.src='index.html';
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function find(s,ms=7000){const t=Date.now();for(;;){const e=D()&&D().querySelector(s);if(e&&e.getClientRects().length)return e;if(Date.now()-t>ms)return null;await wait(120)}}
function tap(e){const r=e.getBoundingClientRect(),o={bubbles:true,cancelable:true,composed:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:1,pointerType:'touch',isPrimary:true,view:W()};
  e.dispatchEvent(new (W().PointerEvent)('pointerdown',o));e.dispatchEvent(new (W().PointerEvent)('pointerup',o));e.dispatchEvent(new (W().MouseEvent)('click',o))}
async function chain(...ss){for(const s of ss){const e=await find(s);if(!e)return false;tap(e);await wait(450)}return true}
async function room(){
  const inRoom=()=>{try{return !!D().querySelector('.pr-stage .rm-dog')&&D().getElementById('app').dataset.screen==='room'}catch(e){return false}};
  for(let pass=0;pass<2;pass++){
    for(let i=0;i<3;i++){
      const fly=W().__gradFly;if(fly&&fly.finish)try{fly.finish()}catch(e){}
      for(const x of D().querySelectorAll('.skh.dh'))x.remove();try{W().__hailGame.stop()}catch(e){}
      for(const e of D().querySelectorAll('.pm,.al-ask,[role=dialog],.sk-pop,.cl-two')){if(!e.getClientRects().length||W().getComputedStyle(e).visibility==='hidden')continue;const x=e.querySelector('.pm-x,.no,.x,[aria-label=Close],button');if(x)x.click()}      // 떠 있는 창(알림 묻기 등) 닫기
      if(inRoom())return true;const b=D().getElementById('btnMe');if(b)b.click();await wait(700);if(inRoom())return true}
    W().location.reload();await wait(600);await find('#btnMe',9000);await wait(900)      // 공부 화면처럼 방 단추가 안 듣는 곳에서는 앱을 다시 열어 방으로
  }
  return inRoom()}
const GO={
  cheer:async()=>{await room();const C=W().__cheer;C.screen();for(let i=0;i<5;i++)C.hit({app:'snu',game:'quiz'})},
  farm:async()=>{await room();await chain('.pr-hud .pr-farm')},
  class:async()=>{await room();W().__grad.openKorea(0)},
  fly:async()=>{await room();W().__grad.fly('t0')},
  streak:async()=>{await room();W().__skHelloApi.show()},
  hail:async()=>{await room();W().__hailGame.start({bot:true})},
  train:async()=>{await room();await chain('.study-cta.study-main','.tile-card.ja-lc.ko','.hub-card.hangul')},
  dj:async()=>{await room();if(!await chain('.study-cta.study-main','.tile-card.ja-lc.ko','.hub-card.vocab','.hub-card.book','.lw-it','.toc-card','.gcard[data-game="beat"]'))return;
    for(let i=0;i<16;i++){const bx=D().querySelector('.dj-box');if(bx&&bx.getClientRects().length&&bx.getBoundingClientRect().height>0)return;      // 마이크 상태에 따라 '시작' 또는 '점수 없이 시작'이 나옴 — 보이는 쪽을 누름
      const vis=s=>[...D().querySelectorAll(s)].find(e=>e.getClientRects().length&&!e.disabled),b=vis('.bt-prac')||vis('.bt-start');if(b)tap(b);await wait(600)}},
};
sel.onchange=load;stB.onclick=()=>{stage=stage==='young'?'baby':'young';stB.textContent=stage==='young'?'청년기':'유아기';load()};
for(const b of document.querySelectorAll('#bar [data-go]'))b.onclick=()=>{GO[b.dataset.go]().catch(e=>console.warn('go',e))};
window.__t={GO,load,room};load();
</script></body></html>
'''
BT=[('cheer','응원'),('dj','DJ'),('farm','농장'),('class','교실'),('fly','비행'),('train','기차'),('streak','스트릭'),('hail','우박')]
out=(H.replace('__OPTS__',''.join(f'<option value="{b}">{NAME[b]}</option>' for b in ORDER)).replace('__BTNS__',''.join(f'<button type="button" data-go="{k}">{n}</button>' for k,n in BT))
 .replace('__K__',K).replace('__BASE__',json.dumps(BASE,ensure_ascii=False)).replace('__SP__',json.dumps(mx.SP)).replace('__BR__',json.dumps(sorted(mx.SP))).replace('__NAME__',json.dumps(NAME,ensure_ascii=False)).replace('__SETUP__',mx.SETUP))
assert '__' not in out.replace('__skipExitSave','').replace('__cheer','').replace('__grad','').replace('__gradFly','').replace('__skHelloApi','').replace('__hailGame','').replace('__t=','').replace('Fly',''),[x for x in out.split('__')[1::2]][:5]
open(sys.argv[1],'w',encoding='utf-8').write(out);print(len(out))
