'use strict';
window.makePinyinCourse = function makePinyinCourse({Shell, Sound, AudioHub, Pet, WordArt, ART, Life, h, shuffle, speakIcon, goIcon, picker, listening, speaking, tapCoin}) {
  const tones = ['1', '2', '3', '4'];
  const vowels = [['a','a'], ['o','o'], ['e','e'], ['i','yi'], ['u','wu'], ['ü','yu']];
  const finals = [['ai','ai'], ['ei','ei'], ['ao','ao'], ['ou','ou']];
  const initialGroups = [['ba1','pa1','ma1','fa1'], ['da1','ta1','na1','la1'], ['ge1','ke1','he1'],
    ['ji1','qi1','xi1'], ['zhi4','chi4','shi4','ri4'], ['zi1','ci1','si1']];
  const built = [
    ['z','ai',4,'在'], ['c','ai',4,'菜'], ['s','ai',1,'塞'], ['m','ai',3,'买'],
    ['z','ou',3,'走'], ['k','ou',3,'口'], ['d','ou',1,'都'], ['h','ao',3,'好'],
    ['b','ao',1,'包'], ['p','ao',3,'跑'], ['b','ei',1,'杯'], ['b','ei',3,'北'], ['l','ei',4,'累']
  ];
  // LingoPet 204: four more syllables for every initial (tap a card to see them) and the finals not covered before, in four small groups
  const EX = {
    ba1:['bai2','ben3','bing4','bu4'], pa1:['pao3','peng2','pian4','pu3'], ma1:['mai3','men2','ming2','mao4'], fa1:['fan4','fei1','feng1','fu4'],
    da1:['dou1','dian4','dong1','dui4'], ta1:['tai4','tou2','tian1','tong2'], na1:['nan2','neng2','nü3','niu2'], la1:['lai2','lao3','lü4','liang3'],
    ge1:['gao1','gou3','gua1','gong1'], ke1:['kai1','kan4','kuai4','kong1'], he1:['hao3','hen3','hua1','huang2'],
    ji1:['jia1','jiu3','jue2','jun1'], qi1:['qing3','qian2','qu4','quan2'], xi1:['xie4','xiao3','xue2','xiong2'],
    zhi4:['zhao3','zhen1','zhong1','zhuo1'], chi4:['cha2','chang2','chu1','chun1'], shi4:['shang4','shei2','shou3','shui3'], ri4:['re4','ren2','rou4','ruan3'],
    zi1:['zai4','zou3','zuo4','zong3'], ci1:['cai4','cong2','cuo4','ceng2'], si1:['san1','song4','suo3','sui4']
  };
  const FIN = [
    {id:'nasal', name:'an · ang', note:'-n ends with the tongue behind the teeth. -ng ends far back, like “song”. ong never stands alone, so it is shown as hōng.',
      rows:[['an','an'],['en','en'],['ang','ang'],['eng','eng'],['ong','hong']]},
    {id:'i', name:'ia · ie · in', note:'With no initial, i is written y: ia → ya, in → yin, iu → you.',
      rows:[['ia','ya'],['ie','ye'],['iao','yao'],['iu','you'],['ian','yan'],['in','yin'],['iang','yang'],['ing','ying'],['iong','yong']]},
    {id:'u', name:'ua · uo · ui', note:'With no initial, u is written w: ua → wa, ui → wei, un → wen.',
      rows:[['ua','wa'],['uo','wo'],['uai','wai'],['ui','wei'],['uan','wan'],['un','wen'],['uang','wang'],['ueng','weng']]},
    {id:'ü', name:'üe · ün · er', note:'Alone, ü is written yu: yuè, yún. After j, q, x the dots drop: jué, quán, xùn.',
      rows:[['üe','yue'],['üan','yuan'],['ün','yun'],['er','er']]}
  ];
  const PAIR = {an:'ang',ang:'an',en:'eng',eng:'en',ong:'eng',in:'ing',ing:'in',ian:'iang',iang:'ian',iong:'ing',uan:'uang',uang:'uan',un:'uan',ün:'in',üe:'ie',üan:'ian',ie:'üe',iu:'iao',uo:'ou',ui:'uai',ueng:'uang',er:'e'};
  const finKey = id => 'zh:pinyin:fin:' + id;
  let finTab = 0;
  const stage = [
    {id:'tones', name:'Four tones', sample:'mā  má  mǎ  mà'},
    {id:'vowels', name:'Vowels', sample:'a  o  e  i  u  ü'},
    {id:'initials', name:'Initials', sample:'bā  pā  mā  fā'},
    {id:'finals', name:'More finals', sample:'an  ·  ang  ·  ia  ·  uo  ·  üe'},
    {id:'syllables', name:'Build syllables', sample:'z + ai → zài'},
    {id:'words', name:'Try with words', sample:'píngguǒ  ·  yǔsǎn'}
  ];
  // The Korean lookup keys select illustrations from the same registry as the vocabulary games.
  const vocabulary = [
    ['苹果','píngguǒ','사과','apple','蘋果'], ['香蕉','xiāngjiāo','바나나','banana'],
    ['西瓜','xīguā','수박','watermelon'], ['火车','huǒchē','기차','train','火車'],
    ['咖啡','kāfēi','커피','coffee'], ['老师','lǎoshī','선생님','teacher','老師'],
    ['医生','yīshēng','의사','doctor','醫生'], ['铅笔','qiānbǐ','연필','pencil','鉛筆'],
    ['雨伞','yǔsǎn','우산','umbrella','雨傘','yúsǎn'],
    ['椅子','yǐzi','의자','chair'], ['兔子','tùzi','토끼','rabbit'],
    ['帽子','màozi','모자','hat'], ['鼻子','bízi','코','nose'],
    // LingoPet 215: 30 more words (native recordings from the same audio-cmn source, pictures from the vocabulary art)
    ['爸爸','bàba','아빠','dad'], ['牛奶','niúnǎi','우유','milk'], ['面包','miànbāo','빵','bread'], ['水果','shuǐguǒ','과일','fruit'],
    ['狗','gǒu','개','dog'], ['鸟','niǎo','새','bird','鳥'], ['水','shuǐ','물','water'], ['书','shū','책','book','書'],
    ['电脑','diànnǎo','컴퓨터','computer','電腦'], ['电视','diànshì','텔레비전','TV','電視'], ['桌子','zhuōzi','책상','desk'], ['衣服','yīfu','옷','clothes'],
    ['耳朵','ěrduo','귀','ear'], ['窗户','chuānghu','창문','window','窗戶'], ['月亮','yuèliang','달','moon'], ['花','huā','꽃','flower'],
    ['学生','xuésheng','학생','student','學生'], ['手表','shǒubiǎo','시계','watch','手錶'], ['葡萄','pútao','포도','grapes'], ['西红柿','xīhóngshì','토마토','tomato','西紅柿'],
    ['床','chuáng','침대','bed'], ['猪','zhū','돼지','pig','豬'], ['手','shǒu','손','hand'], ['树','shù','나무','tree','樹'],
    ['熊','xióng','곰','bear'], ['狮子','shīzi','사자','lion','獅子'], ['书包','shūbāo','가방','school bag','書包'], ['裤子','kùzi','바지','pants','褲子'],
    ['蝴蝶','húdié','나비','butterfly'], ['照相机','zhàoxiàngjī','카메라','camera','照相機']
  ];
  const WORDS_ROUND = 30, wordsOffKey = 'zh:pinyin:words:off';
  const curves = ['M3 7H33','M3 21L33 5','M3 14L15 24Q18 26 21 21L33 6','M3 5L33 23'];
  const toneNames = ['High','Rising','Dipping','Falling'];
  const toneMarks = ['\u0304','\u0301','\u030c','\u0300'];
  const doneKey = id => 'zh:pinyin:done:' + id;
  const done = id => !!Pet.kv.get(doneKey(id));
  function markDone(s) {
    Pet.kv.set(doneKey(s.id), '1');
    Pet.gameDone('zh-pinyin:' + s.id + ':' + Date.now().toString(36), 'zh-' + s.id);
  }
  function mark(key) {
    const m = /^([a-zü]+)([1-4])$/.exec(key);
    if (!m) return key;
    const letters = m[1];
    // The nucleus takes the mark. For iu/ui it is the last vowel.
    const nucleus = letters.indexOf('a') >= 0 ? letters.indexOf('a') : letters.indexOf('e') >= 0 ? letters.indexOf('e') :
      letters.includes('ou') ? letters.indexOf('o') : Math.max(...Array.from('iouü', v => letters.lastIndexOf(v)));
    return (letters.slice(0, nucleus + 1) + toneMarks[+m[2] - 1] + letters.slice(nucleus + 1)).normalize('NFC');
  }
  const curve = n => `<svg class="py-contour" aria-hidden="true" viewBox="0 0 36 30"><path d="${curves[n-1]}"/></svg>`;
  const bank = Object.create(null), parts = new Map();
  // LingoPet 211: the lookup recordings ship in six packs (fewer files for the app host), grouped by first letter.
  const SOUND_PACK = {b:'bpmf',p:'bpmf',m:'bpmf',f:'bpmf',d:'dtnl',t:'dtnl',n:'dtnl',l:'dtnl',g:'gkh',k:'gkh',h:'gkh',j:'jqx',q:'jqx',x:'jqx',z:'zc',c:'zc',s:'sr',r:'sr'};
  let sequence = 0;
  function loadPart(path) {
    if (!parts.has(path)) parts.set(path, fetch(path).then(r => {
      if (!r.ok) throw new Error('Audio unavailable');
      return r.json();
    }).then(data => { Object.assign(bank, data); return true; }).catch(() => { parts.delete(path); return false; }));
    return parts.get(path);
  }
  const load = () => Promise.all(['pinyin/recordings.json','pinyin/more.json'].map(loadPart));
  function stop() { sequence++; AudioHub.voiceReset(); }
  async function play(keys, onCell, lookup=false) {
    stop(); const ticket = sequence;
    if (Sound.unlock) Sound.unlock();
    if (!keys.every(key => bank[key])) await load();
    if (ticket !== sequence) return 'cut';
    if (!keys.every(key => bank[key])) await loadPart('pinyin/guided-audio.json');
    if (ticket !== sequence) return 'cut';
    if (lookup && keys.length===1 && !bank[keys[0]]) await loadPart('pinyin/sounds-'+(SOUND_PACK[keys[0][0]]||keys[0][0])+'.json');
    const clips = bank;
    if (ticket !== sequence) return 'cut';
    if (!clips) return false;
    for (const key of keys) {
      if (ticket !== sequence) return 'cut';
      if (!clips[key]) return false;
      if (onCell) onCell(key);
      const ok = await AudioHub.say({lang:'zh', text:key, rec:clips[key], recordedOnly:true, key:'py:' + ticket + ':' + key});
      if (ok !== true || ticket !== sequence) return ticket !== sequence ? 'cut' : ok;
    }
    return true;
  }
  const hub = {
    id:'zh-hub', mount(view) {
      Shell.title('Chinese'); Shell.back(() => Shell.go(picker)); Sound.song('calm'); view.classList.add('scroll');
      const page = h('section','hub ja-hub',`<h2 class="h-title">Chinese <span lang="zh-CN">中文</span></h2>
        <button class="tile-card hub-card ja-let" type="button"><span class="hb-big" lang="zh-CN">拼音</span><span class="tx"><b>Pinyin</b></span><span class="go">${goIcon}</span></button>`);
      page.querySelector('button').onclick = () => { Sound.tap(); Shell.go(menu); };
      view.appendChild(page);
    }
  };
  /* LingoPet 215: the Pinyin home is a chart. A ruler of initials on top (drag it: tick, tick, tick);
     every final below joins the chosen initial (d → dā, dē, dī …). No initial = the finals on their own. */
  const INI = ['', 'b','p','m','f','d','t','n','l','g','k','h','j','q','x','zh','ch','sh','r','z','c','s'];
  const CH_FIN = [['a','o','e','i','u','ü'], ['ai','ei','ao','ou','er'], ['an','en','ang','eng','ong'],
    ['ia','ie','iao','iou','ian','in','iang','ing','iong'], ['ua','uo','uai','uei','uan','uen','uang','ueng'], ['üe','üan','ün']];
  const ALONE = {i:'yi',ia:'ya',ie:'ye',iao:'yao',iou:'you',ian:'yan',in:'yin',iang:'yang',ing:'ying',iong:'yong',
    u:'wu',ua:'wa',uo:'wo',uai:'wai',uei:'wei',uan:'wan',uen:'wen',uang:'wang',ueng:'weng',ü:'yu',üe:'yue',üan:'yuan',ün:'yun'};
  const SHORT = {iou:'iu', uei:'ui', uen:'un'};
  const FIN_LABEL = f => SHORT[f] || f;
  function spell(ini, fin) {
    if (!ini) return ALONE[fin] || fin;
    if ('jqx'.includes(ini) && ini.length === 1) {
      if (fin[0] === 'u') return null;                         // j, q, x never take u; their "u" is ü
      if (fin[0] === 'ü') return ini + 'u' + fin.slice(1);     // ü drops its dots: ju, jue, juan, jun
    }
    return ini + (SHORT[fin] || fin);
  }
  let spellingIndex = null, indexWait = null;
  function loadIndex() {
    if (spellingIndex) return Promise.resolve(spellingIndex);
    if (!indexWait) indexWait = fetch('pinyin/syllables.json').then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => (spellingIndex = data)).catch(() => null).finally(() => { indexWait = null; });
    return indexWait;
  }
  const packOf = ini => ini ? 'pinyin/sounds-' + (SOUND_PACK[ini[0]] || ini[0]) + '.json' : '';
  let menuLife;
  const menu = {
    id:'zh-pinyin', mount(view) {
      menuLife = Life(); const life = menuLife;
      view.dataset.pinyinGame = 'zh-sounds';
      Shell.title('Pinyin'); Shell.back(() => Shell.go(hub)); Sound.song('calm'); view.classList.add('scroll');
      const n = stage.filter(s => done(s.id)).length, current = stage.findIndex(s => !done(s.id));
      let ini = 0, tone = '1';
      const page = h('section','ja-let-list py-menu py-home',`<div class="pyc">
          <div class="pyc-top">
            <div class="pyc-rwrap"><div class="pyc-ruler" tabindex="0" role="listbox" aria-label="Initial consonant">${INI.map((x,i) => `<button type="button" role="option" class="pyc-ini${i ? '' : ' on'}" data-i="${i}" aria-selected="${!i}" aria-label="${x ? x : 'No initial'}" tabindex="-1">${x || '·'}</button>`).join('')}</div><i class="pyc-needle" aria-hidden="true"></i></div>
            <div class="pyc-tones" role="radiogroup" aria-label="Tone">${tones.map(t => `<button type="button" role="radio" class="pyc-t${t === tone ? ' on' : ''}" data-t="${t}" aria-checked="${t === tone}" aria-label="Tone ${t}">${curve(+t)}<b lang="zh-Latn">${mark('a' + t)}</b></button>`).join('')}</div>
          </div>
          <div class="pyc-grid"></div>
        </div>
        <section class="ja-sc py-prac"><div class="ip-top"><h2 class="h-title">Practice</h2><span class="ip-bar"><i style="width:${Math.round(n / stage.length * 100)}%"></i></span><span class="ip-n">${n}/${stage.length}</span></div>
        <div class="ja-toc">${stage.map((s,i) => `<button class="ja-rw py-stage${done(s.id) ? ' done' : ''}" type="button" data-i="${i}" ${i === current ? 'aria-current="step"' : ''}>
           <strong class="py-num">${i+1}</strong><span class="py-name"><b>${s.name}</b><small lang="zh-Latn">${s.sample}</small></span>
           ${done(s.id) ? '<i class="ja-ok" aria-label="Completed">✓</i>' : '<span class="py-go" aria-hidden="true">' + goIcon + '</span>'}</button>`).join('')}</div>
        </section><details class="py-credits"><summary>Audio credits</summary><p>Syllables · Chen Wang, Hugo Lopez, Nicolas Vion (2013), <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Words · Yue Tan, Shtooka Project, <a href="https://creativecommons.org/licenses/by-sa/3.0/us/">CC BY-SA 3.0 US</a>. <a href="https://github.com/hugolpz/audio-cmn">Original recordings</a>. Example characters from Unicode 17.0 Unihan, kMandarin and kTGH. <a href="pinyin/unicode-LICENSE.txt">Unicode data license</a>.</p></details>`);
      const R = page.querySelector('.pyc-ruler'), grid = page.querySelector('.pyc-grid'), items = [...R.querySelectorAll('.pyc-ini')];
      function paint() {
        const on = INI[ini], idx = spellingIndex;
        grid.innerHTML = CH_FIN.map(row => `<div class="pyc-row">${row.map(fin => {
          const base = spell(on, fin), hit = base && idx ? idx[base] : null, han = hit && hit[tone];
          if (!idx) return `<span class="pyc-c wait"><b lang="zh-Latn">${base ? mark(base + tone) : FIN_LABEL(fin)}</b></span>`;
          if (!hit) return `<span class="pyc-c off" aria-hidden="true"><b lang="zh-Latn">${FIN_LABEL(fin)}</b></span>`;
          if (!han) return `<span class="pyc-c dim" aria-hidden="true"><b lang="zh-Latn">${mark(base + tone)}</b></span>`;
          return `<button type="button" class="pyc-c" data-k="${base + tone}" aria-label="Play ${mark(base + tone)}"><b lang="zh-Latn">${on ? `<em>${on}</em>${mark(base + tone).slice(on.length)}` : mark(base + tone)}</b><small lang="zh-CN">${han}</small></button>`;
        }).join('')}</div>`).join('');
      }
      let preT = 0;
      function setIni(i, quiet) {
        if (i === ini && quiet !== 'force') return;
        ini = i; items.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
        paint(); clearTimeout(preT);
        const pk = packOf(INI[i]); if (pk) preT = setTimeout(() => { if (life.alive) loadPart(pk); }, 350);      // the sound pack for this initial, ready before the first tap
      }
      const W = () => items[0].offsetWidth || 56;      // layout width (the chosen letter is scaled up, which must not change the step)
      let lastTick = 0;
      R.addEventListener('scroll', () => {
        const i = Math.max(0, Math.min(INI.length - 1, Math.round(R.scrollLeft / W())));
        if (i === ini) return;
        const t = performance.now();
        if (t - lastTick > 28) { lastTick = t; try { Sound.ratchet ? Sound.ratchet() : Sound.tap(); } catch (e) { /* ignore */ } try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) { /* ignore */ } }
        setIni(i);
      }, {passive:true});
      const goTo = i => R.scrollTo({left: Math.max(0, Math.min(INI.length - 1, i)) * W(), behavior: 'smooth'});
      R.addEventListener('click', e => { const b = e.target.closest('.pyc-ini'); if (b) goTo(+b.dataset.i); });
      R.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goTo(ini + (e.key === 'ArrowRight' ? 1 : -1)); } });
      page.querySelector('.pyc-tones').addEventListener('click', e => {
        const b = e.target.closest('[data-t]'); if (!b || b.dataset.t === tone) return;
        Sound.tap(); tone = b.dataset.t;
        page.querySelectorAll('.pyc-t').forEach(x => { const on = x.dataset.t === tone; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
        paint();
      });
      grid.addEventListener('click', async e => {
        const cell = e.target.closest('button.pyc-c'); if (!cell) return;
        const key = cell.dataset.k;
        // LingoPet 215: a tap counts right away (no need to wait for the end of the sound): every 3 taps = +1 coin, each sound 3 times a day
        if (tapCoin('chart', key, 'Chinese · Pinyin chart', true) === 'paid') { const c = document.createElement('i'); c.className = 'pyc-coin'; c.textContent = '+1'; cell.appendChild(c); setTimeout(() => c.remove(), 900); }
        grid.querySelectorAll('.py-active').forEach(x => x.classList.remove('py-active')); cell.classList.add('py-active');
        const r = await play([key], null, true);
        if (!life.alive || r === 'cut') return;
        cell.classList.remove('py-active');
        if (r === false) { cell.classList.add('err'); setTimeout(() => cell.classList.remove('err'), 1200); }
      });
      page.querySelectorAll('.py-stage[data-i]').forEach(b => b.onclick = () => {
        Sound.tap(); const i = +b.dataset.i;
        if (stage[i].id === 'words') openWords(); else Shell.go(reference, i);
      });
      paint(); view.appendChild(page); load();
      loadIndex().then(() => { if (life.alive) paint(); });
    }, unmount(){ if (menuLife) menuLife.end(); stop(); }
  };
  const sound = (key, label, extra='') => `<button type="button" class="py-cell" data-sound="${key}" aria-label="Play ${mark(key)}">${extra}<b lang="zh-Latn">${label || mark(key)}</b></button>`;
  const initial = key => /^(zh|ch|sh|[bpmfdtnlgkhjqxzcsr])/.exec(key)[0];
  const initialCard = (key, more) => { const onset=initial(key); return sound(key, '<em>'+onset+'</em>'+mark(key).slice(onset.length)).replace('<button ', more ? '<button ' : '<button data-ini="1" '); };
  const rowPlay = (keys, name) => `<button type="button" class="py-row-play" data-seq="${keys.join(',')}" aria-label="Play ${name}">${speakIcon}</button>`;
  function matrix(rows) {
    return `<table class="py-matrix" aria-label="Vowels by tone"><thead><tr><th scope="col"><span class="py-sr">Vowel</span></th>${tones.map(n => `<th scope="col"><span>${n}</span>${curve(+n)}</th>`).join('')}</tr></thead><tbody>` +
      rows.map(([base,standalone]) => `<tr><th scope="row"><button type="button" class="py-row-play py-base" data-seq="${tones.map(n=>standalone+n).join(',')}" aria-label="Play all four tones of ${base}"><b>${base}</b>${speakIcon}</button></th>${tones.map(n=>`<td>${sound(standalone+n)}</td>`).join('')}</tr>`).join('') + '</tbody></table>';
  }
  function finalsBody() {
    const G = FIN[finTab];
    return `<div class="py-tabs" role="tablist" aria-label="Final groups">${FIN.map((g, k) => `<button type="button" role="tab" class="py-tab${k === finTab ? ' on' : ''}${Pet.kv.get(finKey(g.id)) ? ' done' : ''}" data-tab="${k}" aria-selected="${k === finTab}">${g.name}</button>`).join('')}</div>
      <p class="py-hint">${G.note}</p>${matrix(G.rows)}`;
  }
  function referenceBody(i) {
    const id = stage[i].id;
    if (id === 'finals') return finalsBody();
    if (i === 0) return `<div class="py-tone-grid">${tones.map(n => sound('ma'+n, null, `${curve(+n)}<small>${n}</small>`)).join('')}</div>${rowPlay(tones.map(n=>'ma'+n),'all four tones')}`;
    if (i === 1) return matrix(vowels);
    if (i === 2) return `<p class="py-hint">Tap a sound to hear more syllables with it.</p><div class="py-families">${initialGroups.map(group=>`<div class="py-family">${rowPlay(group,'this group')}${group.map(k => initialCard(k)).join('')}</div><div class="py-more" hidden></div>`).join('')}</div>`;
    return `<div class="py-example"><span lang="zh-Latn">z + ai + 4</span><span aria-hidden="true">→</span>${sound('zai4','zài · 在')}</div>${matrix(finals)}`;
  }
  let refLife;
  const reference = {
    id:'zh-pinyin-sounds', mount(view, i) {
      const s=stage[i]; if (!s) return Shell.go(menu);
      if (s.id==='words') return openWords();
      refLife = Life(); const life = refLife;
      view.dataset.pinyinGame = 'zh-sounds';
      Shell.title(s.name); Shell.back(() => Shell.go(menu)); Sound.song('calm'); view.classList.add('scroll');
      const page = h('section','ja-ls py-ref',`<div class="ip-top"><span class="ip-ch">Pinyin</span><span class="ip-bar"><i style="width:${Math.round((i+1) / stage.length * 100)}%"></i></span><span class="ip-n">${i+1}/${stage.length}</span></div>
        <div class="py-reference">${referenceBody(i)}</div><div class="btns py-start"><button type="button" class="cta">Practice</button></div>
        <p class="py-note" role="status"></p>`);
      const note = page.querySelector('.py-note'), usual = note.textContent;
      const ref = page.querySelector('.py-reference');
      ref.setAttribute('aria-label','Tap a sound');
      ref.addEventListener('click', async e => {
        const tab = e.target.closest('[data-tab]');
        if (tab) { Sound.tap(); stop(); finTab = +tab.dataset.tab; ref.innerHTML = referenceBody(i); return; }
        const button = e.target.closest('button'); if (!button) return;
        if (button.dataset.ini) {      // LingoPet 204: show four more syllables that start with this initial
          const more = button.closest('.py-family').nextElementSibling, onset = initial(button.dataset.sound);
          ref.querySelectorAll('.py-more').forEach(m => { if (m !== more) m.hidden = true; });
          more.innerHTML = `<span class="py-more-h" lang="zh-Latn">${onset}</span>` + EX[button.dataset.sound].map(k => initialCard(k, true)).join(''); more.hidden = false;
        }
        const single = button.dataset.sound, keys = single ? [single] : button.dataset.seq.split(',');
        const clear = () => ref.querySelectorAll('.py-active').forEach(el => el.classList.remove('py-active'));
        clear(); note.textContent = usual;
        // LingoPet 215: a tap counts right away (no need to hear it to the end): every 3 taps = +1 coin, each button 3 times a day
        if (tapCoin(s.id, single || button.dataset.seq, 'Chinese · ' + s.name, true) === 'paid') note.textContent = '+1 coin';
        const result = await play(keys, k => { clear(); const cell = ref.querySelector(`[data-sound="${k}"]`); if (cell) cell.classList.add('py-active'); });
        if (!life.alive || result === 'cut') return;
        clear();
        if (result === false) note.textContent = 'Audio unavailable. Tap to retry.';
      });
      page.querySelector('.cta').onclick = () => { Sound.tap(); Shell.go(listening, {practice:round(i)}); };
      view.appendChild(page); load();
    },
    unmount() { if (refLife) refLife.end(); stop(); }
  };
  function take(pool, n) { return shuffle(pool.slice()).slice(0,n); }
  function questions(i, fin) {
    const id = stage[i].id;
    const q = (key, answer, options, prompt='', detail=mark(key)) => ({key, answer, options:shuffle(options.slice()), prompt, detail});
    if (i === 0) {
      // First separate opposite contours, then the two easy-to-confuse contours, then mix all four.
      const group = ns => shuffle(ns.slice()).map(n => q('ma'+n,mark('ma'+n),ns.map(t=>mark('ma'+t))));
      return [...group(['1','4']), ...group(['2','3']), ...group(tones), ...group(take(tones,2)).map(x => ({...x, options:shuffle(tones.map(t=>mark('ma'+t)))}))];
    }
    if (i === 1) {
      const choices = vowels.map(row=>row[0]);
      const ask = ([base,key], n) => q(key+n,base,[base,...take(choices.filter(x=>x!==base),3)],'',base+' · '+mark(key+n));
      // Include every vowel, gradually vary tone without changing the vowel being tested.
      const first = shuffle(vowels.slice()).map(row=>ask(row,1));
      return first.concat(take(vowels,4).map((row,j)=>ask(row,[2,3,4,2][j])));
    }
    if (id === 'initials') {
      // LingoPet 204: questions come from all 105 example syllables, one from each family plus four more; choices are the look-alike initials
      const fams = initialGroups.map(g => g.flatMap(k => [k, ...EX[k]])), all = fams.flat();
      const onsets = [...new Set(initialGroups.flat().map(initial))];
      const reps = fams.map(f => take(f,1)[0]);
      const chosen = shuffle([...reps, ...take(all.filter(k => !reps.includes(k)), 4)]);
      return chosen.map(k => {
        const ini = initial(k), fi = fams.findIndex(f => f.includes(k));
        const similar = initialGroups[fi].map(initial).filter(x => x !== ini);
        const others = [...shuffle(similar), ...take(onsets.filter(x => x !== ini && !similar.includes(x)), 3)].slice(0,3);
        return q(k, ini, [ini, ...others], '', ini + ' · ' + mark(k));
      });
    }
    if (id === 'finals') {
      // every final in the group once, then random ones up to 10; the look-alike final is always a choice
      const G = fin || FIN[0], bases = G.rows.map(r => r[0]);
      const pick = shuffle(G.rows.slice());
      while (pick.length < 10) pick.push(take(G.rows,1)[0]);
      return pick.map(([base, st]) => {
        const key = st + take(tones,1)[0], opts = [base];
        if (PAIR[base]) opts.push(PAIR[base]);
        take(bases.filter(b => !opts.includes(b)), 4 - opts.length).forEach(b => opts.push(b));
        return q(key, base, opts, '', base + ' · ' + mark(key));
      });
    }
    const example = built[0], examples = [example,...take(built.slice(1),9)];
    return examples.map(([on,fin,t,hanzi],n) => {
      const key = on+fin+t, detail = mark(key)+' · '+hanzi;
      if (n % 3 === 2) return q(key,String(t),tones,`${on} + ${fin} + ?`,detail);
      return q(key,fin,finals.map(row=>row[0]),`${on} + ? + ${t}`,detail);
    });
  }
  function round(i) {
    const s = stage[i], fin = s.id === 'finals' ? FIN[finTab] : null;
    return {title:fin ? fin.name : s.name, label:'Pinyin '+(i+1), game:'zh-'+s.id, questions:()=>questions(i, fin),
      play:key=>play([key]), stop, toMenu:()=>Shell.go(menu), back:()=>Shell.go(reference,i),
      finish:()=>{
        if (!fin) return markDone(s);
        Pet.kv.set(finKey(fin.id), '1');      // a group is done after one practice round; the step is done when all four are
        if (FIN.every(g => Pet.kv.get(finKey(g.id)))) markDone(s); else Pet.gameDone('zh-pinyin:fin-' + fin.id + ':' + Date.now().toString(36), 'zh-finals');
      }};
  }
  function openWords() {
    const lookup = vocabulary.map(([, ,ko,en]) => ({ko,en}));
    WordArt.apply([lookup], ART, 'il');
    const all = vocabulary.map(([zh,pinyin,,en,traditional,spoken],i)=>({ko:zh, zh, pinyin, en, alts:traditional ? [traditional] : [], spoken, art:lookup[i].art}));
    // LingoPet 215: rounds of 30 words, moving on through the list (the next round starts where this one ended)
    const off = (+(Pet.kv.get(wordsOffKey) || 0)) % all.length, words = all.slice(off).concat(all.slice(0, off)).slice(0, Math.min(WORDS_ROUND, all.length));
    WordArt.preload(words);
    Shell.go(speaking, {id:'zh:pinyin:words', app:'zh', game:'zh-words', lang:'zh', title:stage[stage.length - 1].name, why:'Chinese · Try with words',
      words, keepOrder:true, penalty:false, noScoreCoin:true, play:w=>play([w.zh]), stop, alternative:()=>openWordListening(all), exit:()=>Shell.go(menu),
      onTry:w=>tapCoin('words', w.zh, 'Chinese · Try with words', 'word'),      // LingoPet 215: +1 coin each time you try a word (3 a day per word)
      onFinish:({graded,total})=>{ Pet.kv.set(wordsOffKey, String((off + words.length) % all.length)); if (graded === total) markDone(stage.find(s => s.id === 'words')); }});
  }
  function openWordListening(words) {
    const byWord = new Map(words.map(w=>[w.zh,w]));
    const menuBack = ()=>Shell.go(menu);
    Shell.go(listening, {practice:{
      title:'Listen & choose', label:'Pinyin ' + stage.length, game:'zh-word-listen',
      questions:()=>take(words,10).map(w=>({
        key:w.zh, answer:w.zh, prompt:'', detail:w.zh+' · '+w.pinyin,
        options:shuffle([w,...take(words.filter(other=>other!==w),3)]).map(other=>other.zh)
      })),
      renderOption:zh=>{ const w=byWord.get(zh); return ART[w.art] + '<span lang="zh-Latn">'+w.pinyin+'</span>'; },
      play:key=>play([key]), stop, back:menuBack, toMenu:menuBack,
      finish:()=>Pet.gameDone('zh-word-listen:'+Date.now().toString(36),'zh-word-listen')
    }});
  }
  return {hub, menu, reference, charts:menu};
};
