"""Before/after viewer: one breed + one stage at a time, frame-by-frame slider for water / food / ball."""
import base64, json, os, sys, glob
from PIL import Image
import numpy as np
A = sys.argv[1] if len(sys.argv) > 1 else '/tmp/a44'; OUT = sys.argv[2] if len(sys.argv) > 2 else '/home/claude/out/LingoPet_수정전후_미리보기.html'
CW, CH = 220, 174; COLS = 6
ZIP = open('/tmp/zip22_path.txt').read().strip()
KO = {}
for k, v in json.load(open(ZIP + '/play-routes.json'))['stages'].items(): KO[k.split('@')[0]] = v['breedKo']
def nframes(path):
    im = np.array(Image.open(path).convert('RGB')); h, w = im.shape[:2]; rows = h // CH; n = 0
    for r in range(rows):
        for c in range(COLS):
            cell = im[r * CH:(r + 1) * CH, c * CW:(c + 1) * CW]
            if cell.min() < 245: n = r * COLS + c + 1
    return n
def b64(path): return 'data:image/webp;base64,' + base64.b64encode(open(path, 'rb').read()).decode()
data = {}; badges = {}
for side in ('before', 'after'):
    for f in sorted(glob.glob(f'{A}/{side}/*.webp')):
        k = os.path.basename(f)[:-5]; data.setdefault(k, {})[side] = {'src': b64(f), 'n': nframes(f), 'rows': Image.open(f).size[1] // CH}
import io as _io
Z = {}
for f0 in sorted(glob.glob('/tmp/hdz/after/*_00_idle.webp')):
    tag = os.path.basename(f0)[:-len('_00_idle.webp')]; Z[tag] = {}
    for side in ('before', 'after'):
        fr = []
        for f in sorted(glob.glob(f'/tmp/hdz/{side}/{tag}_*.webp')):
            im = Image.open(f).convert('RGB').resize((330, 308), Image.LANCZOS); bio = _io.BytesIO(); im.save(bio, 'WEBP', quality=80)
            fr.append(['data:image/webp;base64,' + base64.b64encode(bio.getvalue()).decode(), os.path.basename(f)[:-5].split('_')[-1]])
        Z[tag][side] = fr
order = ['pom','golden','shihtzu','maltese','greyhound','yorkie','jrt','chihuahua','white_poodle','korshort','ragdoll','siamese','british','hamster','djungarian','lop','minirex','giraffe','sloth','capybara','panda','red_panda']
HDP = {'capybara', 'panda', 'red_panda', 'white_poodle'}
html = '''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>링고펫 수정 전·후</title><style>
:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;font:15px/1.4 system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;background:#f6f1e9;color:#3b2f22}
header{position:sticky;top:0;z-index:5;background:#f6f1e9;padding:10px 12px 8px;border-bottom:1px solid #e6dccb}
.row{display:flex;gap:8px;align-items:center;margin-bottom:8px}select{flex:1;font:inherit;padding:8px 10px;border-radius:10px;border:1px solid #d9cdb8;background:#fff}
.seg{display:flex;background:#eadfcb;border-radius:12px;padding:3px;gap:3px;flex:1}.seg button{flex:1;border:0;background:transparent;font:inherit;padding:8px 4px;border-radius:9px;color:#6b5a45}
.seg button.on{background:#fff;color:#3b2f22;box-shadow:0 1px 3px #0002}
main{padding:12px}.panes{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pane{background:#fff;border-radius:14px;overflow:hidden;border:1px solid #eadfcb}.pane h3{margin:0;padding:6px 10px;font-size:13px;color:#8a7658;font-weight:600;display:flex;justify-content:space-between}
.view{width:100%;aspect-ratio:220/174;background-repeat:no-repeat;background-color:#e3b585}
.ctl{display:flex;gap:10px;align-items:center;margin:12px 2px}.ctl input{flex:1}.ctl button{border:0;background:#3b2f22;color:#fff;border-radius:999px;width:42px;height:42px;font-size:16px}
.note{font-size:13px;color:#8a7658;margin:6px 2px}.badge{display:inline-block;background:#dff1d4;color:#2f6b1f;border-radius:999px;padding:2px 9px;font-size:12px;margin-right:6px}
</style></head><body>
<header><div class="row"><select id="breed"></select></div><div class="row"><div class="seg" id="stage"><button data-v="baby" class="on">유아기</button><button data-v="young">청년기</button></div></div>
<div class="row" style="margin:0 0 8px"><div class="seg" id="zoomseg" style="display:none"><button data-v="0" class="on">실제 크기</button><button data-v="1">3배 확대(대기→물→대기)</button></div></div><div class="row" style="margin:0"><div class="seg" id="act"><button data-v="water" class="on">물</button><button data-v="food">사료</button><button data-v="ball">공</button></div></div></header>
<main><div class="panes"><div class="pane"><h3><span>전</span><span id="nb"></span></h3><div class="view" id="vb"></div></div><div class="pane"><h3><span>후</span><span id="na"></span></h3><div class="view" id="va"></div></div></div>
<div class="ctl"><button id="play">▶</button><input type="range" id="t" min="0" max="1000" value="0"></div><div id="badges" class="note"></div></main>
<script>
const Z=__Z__,PH={idle:'대기',pour:'접근·붓기',eat:'마시기·먹기',idle2:'끝난 뒤 대기'};let ZOOM=0;const D=__D__,KO=__KO__,ORDER=__ORDER__,HD=__HD__;let st={b:ORDER[0],s:'baby',a:'water',t:0,timer:0};
const $=(i)=>document.getElementById(i),CW=__CW__,CH=__CH__,COLS=__COLS__;
ORDER.forEach(k=>{const o=document.createElement('option');o.value=k;o.textContent=KO[k]||k;$('breed').appendChild(o)});
function pane(el,rec,t){if(!rec){el.style.backgroundImage='none';el.textContent='';return}
 const n=Math.max(1,rec.n),i=Math.min(n-1,Math.round(t*(n-1))),c=i%COLS,r=Math.floor(i/COLS);
 el.style.backgroundImage='url('+rec.src+')';el.style.backgroundSize=(COLS*100)+'% '+(rec.rows*100)+'%';
 el.style.backgroundPosition=(COLS>1?c/(COLS-1)*100:0)+'% '+(rec.rows>1?r/(rec.rows-1)*100:0)+'%'}
function zpane(el,arr,t,lab){const i=Math.min(arr.length-1,Math.round(t*(arr.length-1)));el.style.backgroundImage='url('+arr[i][0]+')';el.style.backgroundSize='100% 100%';el.style.backgroundPosition='0 0';el.style.aspectRatio='330/308';lab.textContent=(PH[arr[i][1]]||arr[i][1])+' '+(i+1)+'/'+arr.length}
function draw(){const k=st.b+'_'+st.s+'_'+st.a,d=D[k]||{},zk=st.b+'_'+st.s,zz=Z[zk]&&st.a==='water';$('zoomseg').style.display=zz?'flex':'none';
 if(zz&&ZOOM){zpane($('vb'),Z[zk].before,st.t,$('nb'));zpane($('va'),Z[zk].after,st.t,$('na'));$('badges').innerHTML='<span class="badge">폰 화면 3배 캡처</span>';return}
 $('vb').style.aspectRatio='';$('va').style.aspectRatio='';pane($('vb'),d.before,st.t);pane($('va'),d.after,st.t);
 $('nb').textContent=d.before?d.before.n+'컷':'—';$('na').textContent=d.after?d.after.n+'컷':'—';
 $('badges').innerHTML=(HD.includes(st.b)&&st.a!=='ball'?'<span class="badge">선명한 512 원화</span>':'')}
$('breed').onchange=e=>{st.b=e.target.value;draw()};
document.querySelectorAll('#stage button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#stage button').forEach(x=>x.classList.toggle('on',x===b));st.s=b.dataset.v;draw()});
document.querySelectorAll('#act button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#act button').forEach(x=>x.classList.toggle('on',x===b));st.a=b.dataset.v;draw()});
document.querySelectorAll('#zoomseg button').forEach(b=>b.onclick=()=>{document.querySelectorAll('#zoomseg button').forEach(x=>x.classList.toggle('on',x===b));ZOOM=+b.dataset.v;draw()});
$('t').oninput=e=>{st.t=e.target.value/1000;draw()};
$('play').onclick=()=>{if(st.timer){clearInterval(st.timer);st.timer=0;$('play').textContent='▶';return}$('play').textContent='❚❚';if(st.t>=1)st.t=0;
 st.timer=setInterval(()=>{st.t=Math.min(1,st.t+0.025);$('t').value=st.t*1000;draw();if(st.t>=1){clearInterval(st.timer);st.timer=0;$('play').textContent='▶'}},120)};
draw();
</script></body></html>'''
for a, b in (('__D__', json.dumps(data, separators=(',', ':'))), ('__Z__', json.dumps(Z, separators=(',', ':'))), ('__KO__', json.dumps(KO, ensure_ascii=False)), ('__ORDER__', json.dumps(order)), ('__HD__', json.dumps(sorted(HDP))), ('__CW__', str(CW)), ('__CH__', str(CH)), ('__COLS__', str(COLS))): html = html.replace(a, b)
open(OUT, 'w', encoding='utf-8').write(html); print(OUT, os.path.getsize(OUT) // 1024, 'KB', len(data), 'strips')
