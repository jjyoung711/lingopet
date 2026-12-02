'use strict';
window.makePinyinCourse = function makePinyinCourse({Shell, Sound, AudioHub, Pet, WordArt, ART, Life, h, shuffle, speakIcon, goIcon, picker, listening, speaking, tapCoin, basic, vocab, reading}) {
  const tones = ['1', '2', '3', '4'];
  const vowels = [['a','a'], ['o','o'], ['e','e'], ['i','yi'], ['u','wu'], ['ü','yu']];
  const finals = [['ai','ai'], ['ei','ei'], ['ao','ao'], ['ou','ou']];
  const built = [
    ['z','ai',4,'在'], ['c','ai',4,'菜'], ['s','ai',1,'塞'], ['m','ai',3,'买'],
    ['z','ou',3,'走'], ['k','ou',3,'口'], ['d','ou',1,'都'], ['h','ao',3,'好'],
    ['b','ao',1,'包'], ['p','ao',3,'跑'], ['b','ei',1,'杯'], ['b','ei',3,'北'], ['l','ei',4,'累']
  ];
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
  // LingoPet 216: Four tones, then the vowels in three parts (1 = simple, 2 = the longer finals, 3 = ai·ei·ao·ou), then words.
  // Each vowel part has the initials ruler on top: pick a consonant and the whole page joins it (d → da, de, di …).
  const stage = [
    {id:'tones', name:'Four tones', sample:'mā  má  mǎ  mà'},
    {id:'vowels', name:'Vowels 1', sample:'a  o  e  i  u  ü', ruler:true},
    {id:'finals', name:'Vowels 2', sample:'an  ·  ang  ·  ia  ·  uo  ·  üe', ruler:true},
    {id:'syllables', name:'Vowels 3', sample:'ai  ·  ei  ·  ao  ·  ou', ruler:true},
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
    const packs = [...new Set(keys.filter(key => !bank[key]).map(key => SOUND_PACK[key[0]]).filter(Boolean))];
    if (packs.length) await Promise.all(packs.map(pk => loadPart('pinyin/sounds-' + pk + '.json')));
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
  // LingoPet 227: Vocabulary asks for recordings ahead of time and uses them only when they are already here (no waiting at play time).
  function warm(keys) {
    load().then(() => {
      if (keys.every(key => bank[key])) return;
      return loadPart('pinyin/guided-audio.json').then(() => {
        const packs = [...new Set(keys.filter(key => !bank[key]).map(key => SOUND_PACK[key[0]]).filter(Boolean))];
        return Promise.all(packs.map(pk => loadPart('pinyin/sounds-' + pk + '.json')));
      });
    });
  }
  const clipNow = key => bank[key] || null;
  const hub = {
    id:'zh-hub', mount(view) {
      Shell.title('Chinese'); Shell.back(() => Shell.go(picker)); Sound.song('calm'); view.classList.add('scroll');
      const page = h('section','hub ja-hub',`<button class="tile-card hub-card ja-let" type="button"><span class="hb-big" lang="zh-CN">拼音</span><span class="tx"><b>Pinyin</b></span><span class="go">${goIcon}</span></button>
        ${basic ? `<button class="tile-card hub-card ja-be zh-be" type="button"><span class="hb-big" lang="zh-CN">表达</span><span class="tx"><b>Basic Expressions</b></span><span class="go">${goIcon}</span></button>` : ''}
        ${vocab ? `<button class="tile-card hub-card vocab zh-voc" type="button"><span class="hb-big" lang="zh-Hans">单词</span><span class="tx"><b>Vocabulary</b></span><span class="go">${goIcon}</span></button>` : ''}
        ${reading ? `<button class="tile-card hub-card rd zh-rd" type="button"><span class="hb-big" lang="zh-Hans">阅读</span><span class="tx"><b>Reading</b></span><span class="go">${goIcon}</span></button>` : ''}`);
      page.querySelector('.ja-let').onclick = () => { Sound.tap(); Shell.go(menu); };
      if (basic) page.querySelector('.zh-be').onclick = () => { Sound.tap(); Shell.go(basic); };      // LingoPet 226: Basic Expressions after Pinyin
      if (vocab) page.querySelector('.zh-voc').onclick = () => { Sound.tap(); Shell.go(vocab); };
      if (reading) page.querySelector('.zh-rd').onclick = () => { Sound.tap(); Shell.go(reading); };      // LingoPet 256: HSK Reading      // LingoPet 227: HSK 1–6 Vocabulary
      this.off = typeof hubFoot === 'function' ? hubFoot(page, true) : null;      // LingoPet 229: same footer as Korean and Japanese (7-Day Streak · version)
      view.appendChild(page);
    },
    unmount() { if (this.off) this.off(); this.off = null; }
  };
  /* LingoPet 215·216: the initials ruler (drag: tick, tick, tick). It sits on top of Vowels 1·2·3. */
  const INI = ['', 'b','p','m','f','d','t','n','l','g','k','h','j','q','x','zh','ch','sh','r','z','c','s'];
  const ALONE = {i:'yi',ia:'ya',ie:'ye',iao:'yao',iou:'you',iu:'you',ian:'yan',in:'yin',iang:'yang',ing:'ying',iong:'yong',
    u:'wu',ua:'wa',uo:'wo',uai:'wai',uei:'wei',ui:'wei',uan:'wan',uen:'wen',un:'wen',uang:'wang',ueng:'weng',ü:'yu',üe:'yue',üan:'yuan',ün:'yun'};
  const SHORT = {iou:'iu', uei:'ui', uen:'un'};
  function spell(ini, fin) {      // fin as written in the tables (iu = iou, ui = uei, un = uen)
    if (!ini) return ALONE[fin] || fin;
    if (ini === 'j' || ini === 'q' || ini === 'x') {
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
  let rulerIni = 0;      // the chosen initial stays when moving between Vowels 1·2·3
  // LingoPet 228: the ruler only lists initials that make at least one sound with this table's vowels (none = no button)
  const rulerHTML = (list) => `<div class="pyc-top"><div class="pyc-rwrap"><div class="pyc-ruler" tabindex="0" role="listbox" aria-label="Initial consonant">${list.map((i) => { const x = INI[i]; return `<button type="button" role="option" class="pyc-ini${i === rulerIni ? ' on' : ''}" data-i="${i}" aria-selected="${i === rulerIni}" aria-label="${x ? x : 'No initial'}" tabindex="-1">${x || '·'}</button>`; }).join('')}</div><i class="pyc-needle" aria-hidden="true"></i></div></div>`;
  function iniFor(rows) {
    const idx = spellingIndex; if (!idx) return INI.map((_, i) => i);
    return INI.map((_, i) => i).filter(i => !i || rows.some(([fin]) => { const syl = spell(INI[i], fin); return syl && idx[syl] && tones.some(n => idx[syl][n]); }));
  }
  function wireRuler(page, life, onChange, list) {
    const R = page.querySelector('.pyc-ruler'), items = [...R.querySelectorAll('.pyc-ini')];
    const W = () => items[0].offsetWidth || 56;      // layout width (the chosen letter is scaled up, which must not change the step)
    const last = list.length - 1, posOf = (i) => Math.max(0, list.indexOf(i));
    let lastTick = 0, preT = 0, ready = false;
    function set(p) {
      const i = list[p]; if (i == null || i === rulerIni) return;
      rulerIni = i; items.forEach((b, k) => { b.classList.toggle('on', k === p); b.setAttribute('aria-selected', String(k === p)); });
      onChange(); clearTimeout(preT);
      const pk = packOf(INI[i]); if (pk) preT = setTimeout(() => { if (life.alive) loadPart(pk); }, 350);      // the sound pack for this initial, ready before the first tap
    }
    R.addEventListener('scroll', () => {
      if (!ready) return;
      const p = Math.max(0, Math.min(last, Math.round(R.scrollLeft / W())));
      if (list[p] === rulerIni) return;
      const t = performance.now();
      if (t - lastTick > 28) { lastTick = t; try { Sound.ratchet ? Sound.ratchet() : Sound.tap(); } catch (e) { /* ignore */ } try { if (navigator.vibrate) navigator.vibrate(4); } catch (e) { /* ignore */ } }
      set(p);
    }, {passive:true});
    const goTo = p => R.scrollTo({left: Math.max(0, Math.min(last, p)) * W(), behavior: 'smooth'});
    // LingoPet 228: drag with a finger or the mouse (inside the Claude preview the page may not pass sideways swipes to the ruler)
    let drag = null, moved = false;
    R.addEventListener('pointerdown', e => { if (e.button) return; drag = {id: e.pointerId, x: e.clientX, left: R.scrollLeft, t: performance.now(), vx: 0, lx: e.clientX, lt: performance.now()}; moved = false; });
    R.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) { moved = true; R.classList.add('drag'); try { R.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
      const t = performance.now(); if (t > drag.lt) { drag.vx = (e.clientX - drag.lx) / (t - drag.lt); drag.lx = e.clientX; drag.lt = t; }
      R.scrollLeft = drag.left - dx; e.preventDefault();
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const was = moved, vx = drag.vx; drag = null; R.classList.remove('drag');
      if (was) goTo(Math.round((R.scrollLeft - vx * 160) / W()));
    };
    R.addEventListener('pointerup', end); R.addEventListener('pointercancel', end); R.addEventListener('lostpointercapture', e => { if (e.target === R) end(e); });      // LingoPet 247: the letter button under the finger gives up its touch capture when the ruler takes it — that is not the end of the drag
    R.addEventListener('click', e => { if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; } const b = e.target.closest('.pyc-ini'); if (b) goTo(posOf(+b.dataset.i)); }, true);
    R.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goTo(posOf(rulerIni) + (e.key === 'ArrowRight' ? 1 : -1)); } });
    requestAnimationFrame(() => { R.scrollLeft = posOf(rulerIni) * W(); requestAnimationFrame(() => { ready = true; }); });      // back where it was, without ticking
  }
  const menu = {
    id:'zh-pinyin', mount(view) {
      Shell.title('Pinyin'); Shell.back(() => Shell.go(hub)); Sound.song('calm'); view.classList.add('scroll');
      const n = stage.filter(s => done(s.id)).length, current = stage.findIndex(s => !done(s.id));
      const page = h('section','ja-let-list py-menu',`<section class="ja-sc">
        <div class="ip-top"><h2 class="h-title" lang="zh-CN">拼音</h2><span class="ip-bar"><i style="width:${Math.round(n / stage.length * 100)}%"></i></span><span class="ip-n">${n}/${stage.length}</span></div>
        <div class="ja-toc">${stage.map((s,i) => `<button class="ja-rw py-stage${done(s.id) ? ' done' : ''}" type="button" data-i="${i}" ${i === current ? 'aria-current="step"' : ''}>
           <strong class="py-num">${i+1}</strong><span class="py-name"><b>${s.name}</b><small lang="zh-Latn">${s.sample}</small></span>
           ${done(s.id) ? '<i class="ja-ok" aria-label="Completed">✓</i>' : '<span class="py-go" aria-hidden="true">' + goIcon + '</span>'}</button>`).join('')}</div>
        </section><details class="py-credits"><summary>Audio credits</summary><p>Syllables · Chen Wang, Hugo Lopez, Nicolas Vion (2013), <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Words · Yue Tan, Shtooka Project, <a href="https://creativecommons.org/licenses/by-sa/3.0/us/">CC BY-SA 3.0 US</a>. <a href="https://github.com/hugolpz/audio-cmn">Original recordings</a>. Syllable list from Unicode 17.0 Unihan, kMandarin and kTGH. <a href="pinyin/unicode-LICENSE.txt">Unicode data license</a>.</p></details>`);
      page.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        Sound.tap(); const i = +b.dataset.i;
        if (stage[i].id === 'words') openWords(); else Shell.go(reference, i);
      });
      load(); view.appendChild(page);
    }
  };
  const sound = (key, label, extra='') => `<button type="button" class="py-cell" data-sound="${key}" aria-label="Play ${mark(key)}">${extra}<b lang="zh-Latn">${label || mark(key)}</b></button>`;
  const rowPlay = (keys, name) => `<button type="button" class="py-row-play" data-seq="${keys.join(',')}" aria-label="Play ${name}">${speakIcon}</button>`;
  function matrix(rows) {
    const ini = INI[rulerIni], idx = spellingIndex;
    const head = `<table class="py-matrix${ini ? ' ini' : ''}" aria-label="Vowels by tone"><thead><tr><th scope="col"><span class="py-sr">Vowel</span></th>${tones.map(n => `<th scope="col"><span>${n}</span>${curve(+n)}</th>`).join('')}</tr></thead><tbody>`;
    if (!ini) return head + rows.map(([base,standalone]) => `<tr><th scope="row"><button type="button" class="py-row-play py-base" data-seq="${tones.map(n=>standalone+n).join(',')}" aria-label="Play all four tones of ${base}"><b>${base}</b>${speakIcon}</button></th>${tones.map(n=>`<td>${sound(standalone+n)}</td>`).join('')}</tr>`).join('') + '</tbody></table>';
    // LingoPet 216: with an initial chosen, every row joins it; a sound that Mandarin does not have stays empty
    // LingoPet 221: the vowel column stays on the far left, so you always see which vowel the initial joined
    const lab = (key) => `<em>${ini}</em>${mark(key).slice(ini.length)}`;
    const headI = `<table class="py-matrix ini" aria-label="Vowels by tone"><colgroup><col class="py-vc"><col><col><col><col><col></colgroup><thead><tr><th scope="col"><span class="py-sr">Vowel</span></th><th scope="col"><span class="py-sr">Syllable</span></th>${tones.map(n => `<th scope="col"><span>${n}</span>${curve(+n)}</th>`).join('')}</tr></thead><tbody>`;
    return headI + rows.map(([fin]) => {
      const syl = spell(ini, fin), have = syl && idx && idx[syl] ? tones.filter(n => idx[syl][n]) : [];
      const solo = spell('', fin), soloT = solo && idx && idx[solo] ? tones.find(n => idx[solo][n]) : null;      // LingoPet 228: tap the vowel to hear it on its own
      const v = `<th scope="row" class="py-v" lang="zh-Latn">${soloT ? `<button type="button" class="py-vbtn" data-sound="${solo + soloT}" aria-label="Play ${fin}">${fin}</button>` : fin}</th>`;
      if (!have.length) return `<tr class="py-none">${v}<td><span class="py-base off" aria-hidden="true">–</span></td>${tones.map(() => '<td><span class="py-cell off" aria-hidden="true">–</span></td>').join('')}</tr>`;
      return `<tr>${v}<td><button type="button" class="py-row-play py-base" data-seq="${have.map(n=>syl+n).join(',')}" aria-label="Play ${syl}"><b><em>${ini}</em>${syl.slice(ini.length)}</b>${speakIcon}</button></td>${tones.map(n => `<td>${have.includes(n) ? sound(syl+n, lab(syl+n)) : '<span class="py-cell off" aria-hidden="true">–</span>'}</td>`).join('')}</tr>`;
    }).join('') + '</tbody></table>';
  }
  function finalsBody() {
    const G = FIN[finTab];
    return `<div class="py-tabs" role="tablist" aria-label="Final groups">${FIN.map((g, k) => `<button type="button" role="tab" class="py-tab${k === finTab ? ' on' : ''}${Pet.kv.get(finKey(g.id)) ? ' done' : ''}" data-tab="${k}" aria-selected="${k === finTab}">${g.name}</button>`).join('')}</div>
      ${matrix(G.rows)}`;      // LingoPet 223: no explanation line
  }
  function referenceBody(i) {
    const id = stage[i].id;
    if (id === 'tones') return `<div class="py-tone-grid">${tones.map(n => sound('ma'+n, null, `${curve(+n)}<small>${n}</small>`)).join('')}</div>${rowPlay(tones.map(n=>'ma'+n),'all four tones')}`;
    if (id === 'vowels') return matrix(vowels);
    if (id === 'finals') return finalsBody();
    return matrix(finals);      // LingoPet 224: no example line on top
  }
  let refLife, ruler = () => {};
  const rowsOf = (i) => { const id = stage[i].id; return id === 'vowels' ? vowels : id === 'finals' ? FIN[finTab].rows : finals; };
  const reference = {
    id:'zh-pinyin-sounds', mount(view, i) {
      const s=stage[i]; if (!s) return Shell.go(menu);
      if (s.id==='words') return openWords();
      refLife = Life(); const life = refLife;
      view.dataset.pinyinGame = 'zh-sounds';
      Shell.title(s.name); Shell.back(() => Shell.go(menu)); Sound.song('calm'); view.classList.add('scroll');
      const page = h('section','ja-ls py-ref',`<div class="ip-top"><span class="ip-ch">Pinyin</span><span class="ip-bar"><i style="width:${Math.round((i+1) / stage.length * 100)}%"></i></span><span class="ip-n">${i+1}/${stage.length}</span></div>
        ${s.ruler ? '<div class="pyc-slot"></div>' : ''}<div class="py-reference">${referenceBody(i)}</div><div class="btns py-start"><button type="button" class="cta">Practice</button></div>
        <p class="py-note" role="status"></p>`);
      const note = page.querySelector('.py-note'), usual = note.textContent;
      const ref = page.querySelector('.py-reference');
      ref.setAttribute('aria-label','Tap a sound');
      ref.addEventListener('click', async e => {
        const tab = e.target.closest('[data-tab]');
        if (tab) { Sound.tap(); stop(); finTab = +tab.dataset.tab; if (s.ruler) ruler(); ref.innerHTML = referenceBody(i); return; }
        const button = e.target.closest('button'); if (!button) return;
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
      if (s.ruler) {      // LingoPet 216: pick an initial on the ruler → the whole page joins it
        const draw = () => { if (!life.alive) return; stop(); ref.innerHTML = referenceBody(i); };
        const redraw = () => { if (INI[rulerIni] && !spellingIndex) loadIndex().then(draw); else draw(); };
        ruler = () => {      // LingoPet 228: rebuilt for each table (Vowels 2 tabs), so only initials that work with these vowels show
          const list = iniFor(rowsOf(i)); if (!list.includes(rulerIni)) rulerIni = 0;
          const slot = page.querySelector('.pyc-slot'); slot.innerHTML = rulerHTML(list); wireRuler(slot, life, redraw, list);
        };
        ruler();
        loadIndex().then(() => { if (!life.alive) return; ruler(); draw(); });
      }
    },
    unmount() { if (refLife) refLife.end(); stop(); }
  };
  function take(pool, n) { return shuffle(pool.slice()).slice(0,n); }
  function questions(i, fin) {
    const id = stage[i].id;
    const q = (key, answer, options, prompt='', detail=mark(key)) => ({key, answer, options:shuffle(options.slice()), prompt, detail});
    if (id === 'tones') {
      // First separate opposite contours, then the two easy-to-confuse contours, then mix all four.
      const group = ns => shuffle(ns.slice()).map(n => q('ma'+n,mark('ma'+n),ns.map(t=>mark('ma'+t))));
      return [...group(['1','4']), ...group(['2','3']), ...group(tones), ...group(take(tones,2)).map(x => ({...x, options:shuffle(tones.map(t=>mark('ma'+t)))}))];
    }
    if (id === 'vowels') {
      const choices = vowels.map(row=>row[0]);
      const ask = ([base,key], n) => q(key+n,base,[base,...take(choices.filter(x=>x!==base),3)],'',base+' · '+mark(key+n));
      // Include every vowel, gradually vary tone without changing the vowel being tested.
      const first = shuffle(vowels.slice()).map(row=>ask(row,1));
      return first.concat(take(vowels,4).map((row,j)=>ask(row,[2,3,4,2][j])));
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
  return {hub, menu, reference, charts:menu, play, stop, warm, clipNow};
};
