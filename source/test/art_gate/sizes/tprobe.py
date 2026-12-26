"""도우미 쪽(t.html)으로 여는 여덟 화면의 '열렸는지'와 '펫이 화면에 몇 px로 나오는지'를 묻는 같은 질문 — 크롬과 사파리 계열 엔진이 같이 씀 (W = 틀 안의 앱 창)."""
R="const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.width*10)/10,Math.round(b.height*10)/10]};"
CHK={'cheer':"W=>!!W.__cheer.state().passing",'dj':"W=>{const e=W.document.querySelector('.dj-box');return !!(e&&e.getBoundingClientRect().height>0)}",'farm':"W=>!!W.document.querySelector('.fm-pet')",'class':"W=>W.document.querySelectorAll('.gc-pet').length>0",
 'fly':"W=>!!W.document.querySelector('.gf-walk')",'train':"W=>{const h=W.document.querySelector('.hg-host');return !!(h&&h.shadowRoot&&h.shadowRoot.querySelector('.jt-pet'))}",
 'streak':"W=>!!W.document.querySelector('.skh.dh .dh-hop > *')",'hail':"W=>!!W.document.querySelector('.hl-pet.me .hl-hop > *')"}
PROBE={
 'cheer':"W=>{"+R+"const e=[...W.document.querySelectorAll('#cheerLayer *')].find(x=>/url\\(/.test(W.getComputedStyle(x).backgroundImage)||x.tagName==='IMG');if(!e)return null;const s=W.getComputedStyle(e);return {size:r(e),bg:(s.backgroundImage.match(/[a-z_]+\\/[^\\/\"]+\\.webp/)||[''])[0],bgsize:s.backgroundSize}}",
 'dj':"W=>{"+R+"const e=W.document.querySelector('.dj-box');return {size:r(e),transform:e.style.transform}}",
 'farm':"W=>{"+R+"const e=W.document.querySelector('.fm-pet');return {size:r(e)}}",
 'class':"W=>{"+R+"const e=W.document.querySelector('.gc-pet');return {size:r(e),scale:W.getComputedStyle(e).scale,who:e.closest('.gc-seat').getAttribute('aria-label')}}",
 'fly':"W=>{"+R+"const e=W.document.querySelector('.gf-walk'),f=W.document.querySelector('.gf-face');return {size:r(e),walk:W.getComputedStyle(e).backgroundSize,face:W.getComputedStyle(f).backgroundSize}}",
 'train':"W=>{"+R+"const e=W.document.querySelector('.hg-host').shadowRoot.querySelector('.jt-pet');return {size:r(e)}}",
 'streak':"W=>{"+R+"const e=W.document.querySelector('.skh.dh .dh-hop > *'),s=W.document.querySelector('.dh-shadow').getBoundingClientRect(),b=e.getBoundingClientRect();return {size:r(e),scale:e.style.scale,translate:e.style.translate,bottom_minus_shadow:Math.round((b.bottom-s.top)*10)/10}}",
 'hail':"W=>{"+R+"const e=W.document.querySelector('.hl-pet.me .hl-hop > *');return {size:r(e),scale:e.style.scale}}",
}
SETTLE={'cheer':.45,'dj':1.0,'farm':1.5,'class':2.5,'fly':.7,'train':2.0,'streak':2.8,'hail':2.0}   # 열린 뒤 자리가 잡힐 때까지(초)
ERR="W=>(W.__errs||[]).slice(0,5)"
