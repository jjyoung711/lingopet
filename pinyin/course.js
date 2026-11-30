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
  const stage = [
    {id:'tones', name:'Four tones', sample:'mā  má  mǎ  mà'},
    {id:'vowels', name:'Vowels', sample:'a  o  e  i  u  ü'},
    {id:'initials', name:'Initials', sample:'bā  pā  mā  fā'},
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
  let bank = null, loading = null, sequence = 0;
  function load() {
    if (!loading) loading = fetch('pinyin/recordings.json').then(r => {
      if (!r.ok) throw new Error('Audio unavailable');
      return r.json();
    }).then(data => (bank = data)).catch(() => { loading = null; return null; });
    return loading;
  }
  function stop() { sequence++; AudioHub.voiceReset(); }
  async function play(keys, onCell) {
    stop(); const ticket = sequence;
    if (Sound.unlock) Sound.unlock();
    const clips = bank || await load();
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
  const menu = {
    id:'zh-pinyin', mount(view) {
      Shell.title('Pinyin'); Shell.back(() => Shell.go(hub)); Sound.song('calm'); view.classList.add('scroll');
      const n = stage.filter(s => done(s.id)).length, current = stage.findIndex(s => !done(s.id));
      const page = h('section','ja-let-list py-menu',`<section class="ja-sc">
        <div class="ip-top"><h2 class="h-title" lang="zh-CN">拼音</h2><span class="ip-bar"><i style="width:${n * 20}%"></i></span><span class="ip-n">${n}/5</span></div>
        <div class="ja-toc">${stage.map((s,i) => `<button class="ja-rw py-stage${done(s.id) ? ' done' : ''}" type="button" data-i="${i}" ${i === current ? 'aria-current="step"' : ''}>
           <strong class="py-num">${i+1}</strong><span class="py-name"><b>${s.name}</b><small lang="zh-Latn">${s.sample}</small></span>
           ${done(s.id) ? '<i class="ja-ok" aria-label="Completed">✓</i>' : '<span class="py-go" aria-hidden="true">' + goIcon + '</span>'}</button>`).join('')}</div>
        </section><details class="py-credits"><summary>Audio credits</summary><p>Syllables · Chen Wang, Hugo Lopez, Nicolas Vion (2013), <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. Words · Yue Tan, Shtooka Project, <a href="https://creativecommons.org/licenses/by-sa/3.0/us/">CC BY-SA 3.0 US</a>. <a href="https://github.com/hugolpz/audio-cmn">Original recordings</a>.</p></details>`);
      page.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        Sound.tap(); const i = +b.dataset.i;
        if (i === 4) openWords(); else Shell.go(reference, i);
      });
      load(); view.appendChild(page);
    }
  };
  const sound = (key, label, extra='') => `<button type="button" class="py-cell" data-sound="${key}" aria-label="Play ${mark(key)}">${extra}<b lang="zh-Latn">${label || mark(key)}</b></button>`;
  const initial = key => /^(zh|ch|sh|[bpmfdtnlgkhjqxzcsr])/.exec(key)[0];
  const initialCard = key => { const onset=initial(key); return sound(key, '<em>'+onset+'</em>'+mark(key).slice(onset.length)); };
  const rowPlay = (keys, name) => `<button type="button" class="py-row-play" data-seq="${keys.join(',')}" aria-label="Play ${name}">${speakIcon}</button>`;
  function matrix(rows) {
    return `<table class="py-matrix" aria-label="Vowels by tone"><thead><tr><th scope="col"><span class="py-sr">Vowel</span></th>${tones.map(n => `<th scope="col"><span>${n}</span>${curve(+n)}</th>`).join('')}</tr></thead><tbody>` +
      rows.map(([base,standalone]) => `<tr><th scope="row"><button type="button" class="py-row-play py-base" data-seq="${tones.map(n=>standalone+n).join(',')}" aria-label="Play all four tones of ${base}"><b>${base}</b>${speakIcon}</button></th>${tones.map(n=>`<td>${sound(standalone+n)}</td>`).join('')}</tr>`).join('') + '</tbody></table>';
  }
  function referenceBody(i) {
    if (i === 0) return `<div class="py-tone-grid">${tones.map(n => sound('ma'+n, null, `${curve(+n)}<small>${n}</small>`)).join('')}</div>${rowPlay(tones.map(n=>'ma'+n),'all four tones')}`;
    if (i === 1) return matrix(vowels);
    if (i === 2) return `<div class="py-families">${initialGroups.map(group=>`<div class="py-family">${rowPlay(group,'this group')}${group.map(initialCard).join('')}</div>`).join('')}</div>`;
    return `<div class="py-example"><span lang="zh-Latn">z + ai + 4</span><span aria-hidden="true">→</span>${sound('zai4','zài · 在')}</div>${matrix(finals)}`;
  }
  let refLife;
  const reference = {
    id:'zh-pinyin-sounds', mount(view, i) {
      refLife = Life(); const life = refLife, s = stage[i];
      view.dataset.pinyinGame = 'zh-sounds';
      Shell.title(s.name); Shell.back(() => Shell.go(menu)); Sound.song('calm'); view.classList.add('scroll');
      const page = h('section','ja-ls py-ref',`<div class="ip-top"><span class="ip-ch">Pinyin</span><span class="ip-bar"><i style="width:${(i+1)*20}%"></i></span><span class="ip-n">${i+1}/5</span></div>
        <div class="py-reference">${referenceBody(i)}</div><div class="btns py-start"><button type="button" class="cta">Practice</button></div>
        <p class="py-note" role="status"></p>`);
      const note = page.querySelector('.py-note'), usual = note.textContent;
      const ref = page.querySelector('.py-reference');
      ref.setAttribute('aria-label','Tap a sound');
      ref.addEventListener('click', async e => {
        const button = e.target.closest('button'); if (!button) return;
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
  function questions(i) {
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
    if (i === 2) {
      const all = initialGroups.flat();
      const representatives = initialGroups.map(group=>take(group,1)[0]);
      const chosen = shuffle([...representatives,...take(all.filter(k=>!representatives.includes(k)),4)]);
      return chosen.map(k => {
        const similar = initialGroups.find(g=>g.includes(k)).filter(other=>other!==k);
        const others = [...similar,...take(all.filter(x=>x!==k && !similar.includes(x)),3)].slice(0,3).map(initial);
        return q(k,initial(k),[initial(k),...others],'',initial(k)+' · '+mark(k));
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
    const s = stage[i];
    return {title:s.name, label:'Pinyin '+(i+1), game:'zh-'+s.id, questions:()=>questions(i),
      play:key=>play([key]), stop, toMenu:()=>Shell.go(menu), back:()=>Shell.go(reference,i), finish:()=>markDone(s)};
  }
  function openWords() {
    const lookup = vocabulary.map(([, ,ko,en]) => ({ko,en}));
    WordArt.apply([lookup], ART, 'il');
    const words = vocabulary.map(([zh,pinyin,,en,traditional,spoken],i)=>({ko:zh, zh, pinyin, en, alts:traditional ? [traditional] : [], spoken, art:lookup[i].art}));
    WordArt.preload(words);
    Shell.go(speaking, {id:'zh:pinyin:words', app:'zh', game:'zh-words', lang:'zh', title:stage[4].name, why:'Chinese · Try with words',
      words, keepOrder:true, penalty:true, play:w=>play([w.zh]), stop, alternative:()=>openWordListening(words), exit:()=>Shell.go(menu),
      onFinish:({graded,total})=>{ if (graded === total) markDone(stage[4]); }});
  }
  function openWordListening(words) {
    const byWord = new Map(words.map(w=>[w.zh,w]));
    const menuBack = ()=>Shell.go(menu);
    Shell.go(listening, {practice:{
      title:'Listen & choose', label:'Pinyin 5', game:'zh-word-listen',
      questions:()=>take(words,10).map(w=>({
        key:w.zh, answer:w.zh, prompt:'', detail:w.zh+' · '+w.pinyin,
        options:shuffle([w,...take(words.filter(other=>other!==w),3)]).map(other=>other.zh)
      })),
      renderOption:zh=>{ const w=byWord.get(zh); return ART[w.art] + '<span lang="zh-Latn">'+w.pinyin+'</span>'; },
      play:key=>play([key]), stop, back:menuBack, toMenu:menuBack,
      finish:()=>Pet.gameDone('zh-word-listen:'+Date.now().toString(36),'zh-word-listen')
    }});
  }
  return {hub};
};
