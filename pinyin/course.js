'use strict';
window.makePinyinCourse = function makePinyinCourse({Shell, Sound, AudioHub, Pet, WordArt, ART, Life, h, shuffle, speakIcon, goIcon, picker, listening, speaking, tapCoin, gradeGuided}) {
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
    ['帽子','màozi','모자','hat'], ['鼻子','bízi','코','nose']
  ];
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
  let spellingIndex = null;
  function mountLookup(page, life) {
    const box=page.querySelector('.pyg-lookup'), input=box.querySelector('input'), list=box.querySelector('.pyg-lookup-list'), status=box.querySelector('[role=status]');
    let loadWait=null, serial=0;
    function parse(text) {
      let tone='', base='';
      for(const c of text.toLowerCase().trim().replace(/u:/g,'ü').replace(/v/g,'ü').normalize('NFD')) {
        const i=toneMarks.indexOf(c); if(i>=0)tone=String(i+1);else base+=c;
      }
      base=base.normalize('NFC');
      const m=/^([a-zü]+)([1-4]?)$/.exec(base);
      return m && (!tone||!m[2]||tone===m[2]) ? [m[1],tone||m[2]] : null;
    }
    async function render(){
      const token=++serial;stop();list.replaceChildren();status.textContent='';
      if(!box.open || !input.value.trim())return;
      if(!spellingIndex){
        if(!loadWait)loadWait=fetch('pinyin/syllables.json').then(r=>{if(!r.ok)throw new Error();return r.json();}).then(data=>{spellingIndex=data;}).finally(()=>{loadWait=null;});
        try{await loadWait;}catch(_){if(life.alive&&token===serial)status.textContent='Sound index unavailable. Try again.';return;}
      }
      if(!life.alive||token!==serial)return;
      const query=parse(input.value);if(!query){status.textContent='Enter a pinyin syllable, such as ma or lǜ.';return;}
      const [base,tone]=query, exact=spellingIndex[base];
      if(exact){
        for(const [t,han] of Object.entries(exact)){
          if(tone&&tone!==t)continue;
          const button=document.createElement('button');button.type='button';button.className='pyg-play';button.dataset.lookupSound=base+t;
          button.textContent=mark(base+t)+' · '+han;button.setAttribute('aria-label','Play '+mark(base+t)+' · '+han);
          button.onclick=async()=>{
            const ticket=++serial;status.textContent='';
            const ok=await play([base+t],null,true);
            if(life.alive&&ticket===serial && ok===false)status.textContent='Recording unavailable. Tap to retry.';
          };list.appendChild(button);
        }
      }else if(!tone){
        Object.keys(spellingIndex).filter(b=>b.startsWith(base)).slice(0,6).forEach(b=>{
          const button=document.createElement('button');button.type='button';button.className='pyg-play';button.textContent=b;button.onclick=()=>{input.value=b;render();};list.appendChild(button);
        });
      }
      if(!list.childElementCount)status.textContent='No match in this sound index.';
    }
    input.addEventListener('input',render);input.addEventListener('search',render);box.addEventListener('toggle',render);
  }

  let chartLife;
  const charts = {
    id:'zh-pinyin-library', mount(view) {
      chartLife=Life();
      Shell.title('Sound charts & word practice'); Shell.back(() => Shell.go(menu)); Sound.song('calm'); view.classList.add('scroll');
      const n = stage.filter(s => done(s.id)).length, current = stage.findIndex(s => !done(s.id));
      const page = h('section','ja-let-list py-menu',`<section class="ja-sc">
        <div class="ip-top"><h2 class="h-title" lang="zh-CN">拼音</h2><span class="ip-bar"><i style="width:${Math.round(n / stage.length * 100)}%"></i></span><span class="ip-n">${n}/${stage.length}</span></div>
        <details class="pyg-lookup"><summary>Find a syllable</summary><label>Search pinyin<input type="search" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="ma, mā, ma3, lü…" /></label><div class="pyg-lookup-list"></div><p role="status" aria-live="polite"></p></details><div class="ja-toc">${stage.map((s,i) => `<button class="ja-rw py-stage${done(s.id) ? ' done' : ''}" type="button" data-i="${i}" ${i === current ? 'aria-current="step"' : ''}>
           <strong class="py-num">${i+1}</strong><span class="py-name"><b>${s.name}</b><small lang="zh-Latn">${s.sample}</small></span>
           ${done(s.id) ? '<i class="ja-ok" aria-label="Completed">✓</i>' : '<span class="py-go" aria-hidden="true">' + goIcon + '</span>'}</button>`).join('')}</div>
        </section><details class="py-credits"><summary>Audio credits</summary><p>Syllables · Chen Wang, Hugo Lopez, Nicolas Vion (2013), <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Words · Yue Tan, Shtooka Project, <a href="https://creativecommons.org/licenses/by-sa/3.0/us/">CC BY-SA 3.0 US</a>. <a href="https://github.com/hugolpz/audio-cmn">Original recordings</a>. Sound index derived from Unicode 17.0 Unihan, kMandarin and kTGH. <a href="pinyin/unicode-LICENSE.txt">Unicode data license</a>.</p></details>`);
      page.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        Sound.tap(); const i = +b.dataset.i;
        if (stage[i].id === 'words') openWords(); else Shell.go(reference, i);
      });
      mountLookup(page,chartLife);load(); view.appendChild(page);
    }, unmount(){if(chartLife)chartLife.end();stop();}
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
      const s=stage[i]; if (!s) return Shell.go(charts);
      if (s.id==='words') return openWords();
      refLife = Life(); const life = refLife;
      view.dataset.pinyinGame = 'zh-sounds';
      Shell.title(s.name); Shell.back(() => Shell.go(charts)); Sound.song('calm'); view.classList.add('scroll');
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
        const result = await play(keys, k => { clear(); const cell = ref.querySelector(`[data-sound="${k}"]`); if (cell) cell.classList.add('py-active'); });
        if (!life.alive || result === 'cut') return;
        clear();
        if (result === true && single) { if (tapCoin(s.id, single, 'Chinese · ' + s.name, true) === 'paid') note.textContent = '+1 coin'; }      // LingoPet 204: single sounds count like Hangul Learn Sounds (every 3 = +1 coin, each sound 3 times a day)
        if (result === true && !single) { const r = tapCoin(s.id, button.dataset.seq, 'Chinese · ' + s.name); if (r === 'paid') note.textContent = '+1 coin'; else if (r === 'cap') note.textContent = 'Today\'s 3 coins are done. Come back tomorrow!'; }      // LingoPet 183: a whole row listened to the end = +1 coin (3 a day)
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
      play:key=>play([key]), stop, toMenu:()=>Shell.go(charts), back:()=>Shell.go(reference,i),
      finish:()=>{
        if (!fin) return markDone(s);
        Pet.kv.set(finKey(fin.id), '1');      // a group is done after one practice round; the step is done when all four are
        if (FIN.every(g => Pet.kv.get(finKey(g.id)))) markDone(s); else Pet.gameDone('zh-pinyin:fin-' + fin.id + ':' + Date.now().toString(36), 'zh-finals');
      }};
  }
  function openWords() {
    const lookup = vocabulary.map(([, ,ko,en]) => ({ko,en}));
    WordArt.apply([lookup], ART, 'il');
    const words = vocabulary.map(([zh,pinyin,,en,traditional,spoken],i)=>({ko:zh, zh, pinyin, en, alts:traditional ? [traditional] : [], spoken, art:lookup[i].art}));
    WordArt.preload(words);
    Shell.go(speaking, {id:'zh:pinyin:words', app:'zh', game:'zh-words', lang:'zh', title:stage[stage.length - 1].name, why:'Chinese · Try with words',
      words, keepOrder:true, penalty:true, play:w=>play([w.zh]), stop, alternative:()=>openWordListening(words), exit:()=>Shell.go(charts),
      onFinish:({graded,total})=>{ if (graded === total) markDone(stage.find(s => s.id === 'words')); }});
  }
  function openWordListening(words) {
    const byWord = new Map(words.map(w=>[w.zh,w]));
    const menuBack = ()=>Shell.go(charts);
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
  const menu = window.makePinyinGuide({Shell, Sound, Pet, WordArt, ART, h, mark, speakIcon, stop,
    play:key=>play([key]), grade:gradeGuided, toLibrary:()=>Shell.go(charts), toHub:()=>Shell.go(hub)});
  return {hub, menu, reference, charts};
};
