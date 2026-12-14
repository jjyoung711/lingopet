  /* ═════════ 226단계: 중국어 Vocabulary (HSK 1~6) — 한국어 Vocabulary와 같은 화면·같은 게임 엔진에 중국어 자료와 중국어 처리만 얹음 ═════════
     · 자료: zv/catalog.json (급수 6 × 주제 8) → 단원을 열 때 그 단원 JSON 하나와 그림 15장만 받음 (같은 급수의 다른 단원 JSON은 덤 타일용으로 뒤에서)
     · 낱말 = 한국어 엔진의 낱말 모양 { key: 고정 id, ko: 한자(학습 대상 표기), en, art, _u: 'zh', zv: 원본 } — 한국어 뜻은 w.zv.ko
       진도·오답 키 = 'zh:' + 고정 id (한국어·일본어와 겹치지 않음)
     · 게임: Picture Game · Check the Meaning · Word Connect · Say the Word · Say It on the Beat (자모·소나기 없음)
     · 소리: 한 글자 낱말 = 병음 그대로의 녹음 음절(长 cháng · 教 jiāo) → 없으면 중국어 기기 음성. 여러 글자 = 녹음된 낱말이 있으면 그것, 없으면 기기 음성
       타일: 정답 글자는 그 낱말 병음에서 그 글자 몫의 음절만. 정답이 아닌 덤 글자는 읽지 않음 (여러 음이 있는 글자를 잘못 확정하지 않게) */
  const ZV = (() => {
    const abs = (p) => { try { return new URL(p, document.baseURI).href; } catch (e) { return p; } };
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const HAN = /[㐀-鿿]/;
    const zname = (d) => ((typeof Lang !== 'undefined' && Lang.get() === 'ko' && d.nameKo) ? d.nameKo : d.nameEn);      // 한국어 설정이면 주제 이름도 한국어로
    const TINT = ['#FFF1E6', '#EAF2FF', '#EEF7EC', '#F3EDFF', '#FFF4DB', '#E8F6F8', '#FDEDEF', '#EEF2F6'];
    /* ── 자료 ── */
    let CAT = null, catP = null;
    const unitP = new Map(), UNIT = new Map(), topics = new Map();
    const getJSON = (p) => fetch(abs(p), { cache: 'default' }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    function catalog() { if (CAT) return Promise.resolve(CAT); return catP || (catP = getJSON('zv/catalog.json').then((c) => (CAT = c)).catch((e) => { catP = null; throw e; })); }
    const levelOf = (n) => CAT && CAT.levels.find((L) => L.level === n);
    const deckOf = (id) => { if (!CAT) return null; for (const L of CAT.levels) { const d = L.decks.find((x) => x.id === id); if (d) return Object.assign({ level: L.level }, d); } return null; };
    function unit(deck) {
      if (UNIT.has(deck.id)) return Promise.resolve(UNIT.get(deck.id));
      if (!unitP.has(deck.id)) unitP.set(deck.id, getJSON(deck.data).then((u) => { if (!u || !Array.isArray(u.words) || !u.words.length) throw new Error('empty'); UNIT.set(deck.id, u); return u; }).catch((e) => { unitP.delete(deck.id); throw e; }));
      return unitP.get(deck.id);
    }
    const artKey = (id) => 'zv:' + id;
    const svgOf = (src, label) => `<svg xmlns="http://www.w3.org/2000/svg" class="il wa zv" viewBox="0 0 160 120" aria-hidden="true"><image href="${esc(abs(src))}" x="23" y="3" width="114" height="114" preserveAspectRatio="xMidYMid meet"/></svg>`;
    const wordOf = (x, deck) => { ART[artKey(x.id)] = svgOf(x.image); return { key: x.id, ko: x.hanzi, en: x.en, art: artKey(x.id), _u: 'zh', zv: Object.assign({ deck: deck.id, level: deck.level }, x) }; };
    function topicOf(deck) {
      if (topics.has(deck.id)) return topics.get(deck.id);
      const u = UNIT.get(deck.id), words = u.words.map((x) => wordOf(x, deck)), L = levelOf(deck.level), i = L ? L.decks.findIndex((d) => d.id === deck.id) : 0;
      const tp = { id: 'zv-' + deck.id, zv: true, lang: 'zh', deck: deck.id, level: deck.level, name: zname(deck), en: '', theme: deck.nameKo, tint: TINT[i % TINT.length], words, app: 'zh', noun: ['word', 'words'],
        exit: () => Shell.go(Modes, tp) };
      topics.set(deck.id, tp); return tp;
    }
    /* 덤 타일 보충: 이미 받아 둔 같은 급수 단원의 한자 (단원 15개 낱말로 거의 늘 충분) */
    const levelChars = (level) => { const out = new Set(); UNIT.forEach((u, id) => { const d = deckOf(id); if (d && d.level === level) u.words.forEach((x) => [...x.hanzi].forEach((c) => { if (HAN.test(c)) out.add(c); })); }); return [...out]; };
    /* 단원 열기: JSON + 그림 15장이 다 준비돼야 화면으로 (못 받으면 그 자리에서 다시 시도) */
    async function open(deckId) {
      await catalog(); const deck = deckOf(deckId); if (!deck) throw new Error('deck');
      await unit(deck); const tp = topicOf(deck);
      await Promise.all(tp.words.map((w) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = () => ok(); im.src = abs(w.zv.image); if (im.decode) im.decode().then(ok, ok); })));
      return tp;
    }
    /* ── 지금 단원 (소리·채점에 씀) ── */
    let cur = null;
    const use = (tp) => { cur = tp && tp.zv ? new Map(tp.words.map((w) => [w.ko, w])) : null; };
    const active = () => !!cur;
    const isZh = (t) => !!cur && cur.has(String(t || '').trim());
    /* 병음 → 글자마다 음절 (医院 yīyuàn → yi1 · yuan4) */
    const FIN = /^(iang|iong|uang|ueng|ang|eng|ing|ong|uai|iao|ian|uan|üan|üe|ai|ei|ao|ou|an|en|in|un|ün|ia|ie|iu|ua|uo|ui|ue|a|o|e|i|u|ü)$/, ZERO = /^(a|o|e|ai|ei|ao|ou|an|en|ang|eng|er|ng|n|m)$/;
    const isSy = (x) => { if (x === 'r') return true; const m = x.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])/); return m ? FIN.test(x.slice(m[1].length)) : ZERO.test(x); };      // 성모 없는 음절은 a·o·e로 시작할 때만 (bàn|gōng, jiā|rén) · r 혼자 = 儿
    const MARK = { '̄': 1, '́': 2, '̌': 3, '̀': 4 };
    function sylls(py, n) {
      const cs = []; for (const ch of String(py || '').split('/')[0].toLowerCase().normalize('NFD')) { if (/['’‘]/.test(ch)) { if (cs.length) cs[cs.length - 1].cut = 1; } else if (MARK[ch]) { if (cs.length) cs[cs.length - 1].t = MARK[ch]; } else if (ch === '̈') { if (cs.length) cs[cs.length - 1].c = 'ü'; } else if (/[a-zü]/.test(ch)) cs.push({ c: ch, t: 0 }); }
      const s = cs.map((x) => x.c).join(''), N = s.length, memo = new Map();
      const go = (i, k) => { const key = i + ':' + k; if (memo.has(key)) return memo.get(key); let r = null;
        if (i === N) r = k === 0 ? [] : null; else if (k > 0) for (let L = Math.min(7, N - i); L >= 1 && !r; L--) { if (isSy(s.slice(i, i + L)) && !cs.slice(i, i + L - 1).some((x) => x.cut)) { const rest = go(i + L, k - 1); if (rest) r = [[i, i + L]].concat(rest); } }
        memo.set(key, r); return r; };
      const seg = go(0, n); if (!seg) return null;
      return seg.map(([a, b]) => ({ b: s.slice(a, b), t: cs.slice(a, b).reduce((m, x) => Math.max(m, x.t), 0) }));
    }
    const keyOf = (y) => (y && y.t ? y.b + y.t : null);      // 경성(성조 없음)은 녹음 없음
    const TONE = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', 'ü': 'ǖǘǚǜ' };
    function marked(b, t) {      // 성조 부호 자리: a·e 먼저, ou는 o, 그 밖에는 마지막 모음
      if (!t) return b;
      let i = b.indexOf('a'); if (i < 0) i = b.indexOf('e'); if (i < 0) i = b.indexOf('ou');
      if (i < 0) for (let k = b.length - 1; k >= 0; k--) if ('iouü'.includes(b[k])) { i = k; break; }
      return i < 0 ? b : b.slice(0, i) + TONE[b[i]][t - 1] + b.slice(i + 1);
    }
    /* 228단계: 한자 낱말 → 글자마다 { ch, py(성조 부호), key(녹음) }. 나눌 수 없으면 null */
    function syllables(hz, py) {
      const chars = [...String(hz || '')].filter((c) => HAN.test(c)), y = chars.length ? sylls(py, chars.length) : null;
      return y ? chars.map((ch, k) => ({ ch, py: marked(y[k].b, y[k].t), key: keyOf(y[k]) })) : null;
    }
    /* 230단계: 한자 위에 그 글자의 병음 (같이 움직임) */
    const ruby = (ch, py) => `<span class="zr">${py ? `<span class="zr-p" lang="zh-Latn">${esc(py)}</span>` : ''}<span class="zr-h" lang="zh-Hans">${esc(ch)}</span></span>`;
    const PY_FALLBACK = { 人: 'rén', 大: 'dà', 小: 'xiǎo', 中: 'zhōng', 上: 'shàng', 下: 'xià', 天: 'tiān', 日: 'rì', 月: 'yuè', 水: 'shuǐ', 火: 'huǒ', 山: 'shān', 口: 'kǒu', 心: 'xīn', 手: 'shǒu' };
    function pyOf(ch, w) {      // 그 낱말 안의 읽기 먼저 (다음자), 없으면 받아 둔 단원 낱말들에서
      if (w && w.zv) { const S = syllables(w.zv.hanzi, w.zv.pinyin); const x = S && S.find((y) => y.ch === ch); if (x) return x.py; }
      for (const u of UNIT.values()) for (const x of (u.words || [])) { if (!x.hanzi || !x.hanzi.includes(ch)) continue; const S = syllables(x.hanzi, x.pinyin); const y = S && S.find((z) => z.ch === ch); if (y) return y.py; }
      return PY_FALLBACK[ch] || '';
    }
    function rubyWord(hz, py) { const S = syllables(hz, py); return S ? `<span class="zr-w">${S.map((x) => ruby(x.ch, x.py)).join('')}</span>` : `<span class="zr-w">${ruby(hz, py)}</span>`; }
    /* 음절 상자: mode 'hz' = 한자 상자 + 그 아래 그 글자 병음 · 'py' = 병음 음절 상자. 상자를 누르면 그 음절 녹음 */
    function tiles(hz, py, mode) {
      const S = syllables(hz, py), two = String(py || '').includes('/');
      if (!S) return mode === 'py' ? `<span class="zt-flat" lang="zh-Latn">${esc(py)}</span>` : `<span class="zt-flat" lang="zh-Hans">${esc(hz)}</span><span class="zv-py" lang="zh-Latn">${esc(py)}</span>`;
      const box = (x, k) => `<button type="button" class="be-t" data-k="${k}" aria-label="Listen: ${esc(x.py)}">${mode === 'py' ? `<span lang="zh-Latn">${esc(x.py)}</span>` : ruby(x.ch, two ? '' : x.py)}</button>`;      // 230단계: 한자 상자 안 위쪽에 병음
      return `<span class="be-tiles zt zt-${mode}"><span class="be-w">${S.map((x, k) => box(x, k)).join('')}</span></span>${mode === 'hz' && two ? `<span class="zv-py" lang="zh-Latn">${esc(py)}</span>` : ''}`;
    }
    function wireTiles(root, hz, py) {
      const S = syllables(hz, py); if (!S) return;
      root.querySelectorAll('.zt .be-t').forEach((t) => t.addEventListener('click', (e) => {
        e.stopPropagation(); Sound.unlock && Sound.unlock(); t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit');
        const x = S[+t.dataset.k]; if (!x) return; AudioHub.voiceReset(); AudioHub.say({ text: x.ch, lang: 'zh', key: 'zt:' + x.ch + ':' + Date.now(), noRec: true });      // 230단계: 휴대폰 내장 중국어 음성만
      }));
      const n = S.length, box = root.querySelector('.zt'), W = Math.min(root.clientWidth || (innerWidth - 64), 420);
      if (box) box.style.setProperty('--ts', Math.max(34, Math.min(box.classList.contains('zt-py') ? 58 : 66, Math.floor((W - n * 6 - 10) / n))) + 'px');
    }
    function charKeys(w) { const hz = [...w.zv.hanzi], y = sylls(w.zv.pinyin, hz.length); return hz.map((c, i) => (y ? keyOf(y[i]) : null)); }
    /* ── 소리 ── */
    const C = () => { try { return pinyinCourse(); } catch (e) { return null; } };
    /* 229단계: 글자마다 병음 녹음 [{ k, rec, g }] — 성조 변화(3성+3성 → 2성 · 不·一)를 적용. 경성은 같은 음절의 4·1·2·3성 녹음을 작게. 하나라도 없으면 null */
    /* AudioHub가 부름: 지금 단원의 낱말이면 중국어로 */
    function speak(req) {
      const w = cur && cur.get(String(req.text || '').trim());
      if (!w) return null;
      return Object.assign({}, req, { text: w.zv.hanzi, lang: 'zh', rec: null, noRec: true, recs: null });      // 230단계: 휴대폰 내장 중국어 음성만 (녹음은 병음 페이지에서만)      // 229단계: 게임 소리 = 기기 중국어 음성 (낱말 한 번에). 기기에 중국어 음성이 없을 때만 병음 녹음      // 229단계: 낱말 녹음이 없고 기기에 중국어 음성도 없으면 → 글자마다 병음 녹음을 이어서 (한국어 음성으로 읽지 않음)
    }
    function tileSay(word, k, key, ch) {      // 230단계: 타일 한 장 = 휴대폰 내장 중국어 음성으로 그 글자
      const c0 = ch || (k != null ? [...word.zv.hanzi][k] : null);
      return c0 ? AudioHub.say({ text: c0, lang: 'zh', key, noRec: true }) : Promise.resolve(false);
    }
    /* ── 게임 도움 ── */
    function decoys(word, list, n) {
      const ans = [...word.ko].filter((c) => HAN.test(c)), out = [];
      const add = (pool) => { for (const c of shuffle(pool)) { if (out.length >= n) break; if (!ans.includes(c) && !out.includes(c)) out.push(c); } };
      add([...new Set((list || []).filter((o) => o !== word).flatMap((o) => [...o.ko].filter((c) => HAN.test(c))))]);
      if (out.length < n) add(levelChars(word.zv.level));
      if (out.length < n) add('人大小中上下天日月水火山口心手'.split(''));
      return out.slice(0, n);
    }
    const core = (en) => String(en || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim().toLowerCase();
    function hint(w) {      // 뜻이 같은 다른 낱말이 있을 때만 짧은 구별 단서
      if (!w.zv.senseHintEn) return '';
      const c = core(w.en); let dup = false;
      UNIT.forEach((u, id) => { const d = deckOf(id); if (d && d.level === w.zv.level) u.words.forEach((x) => { if (x.id !== w.zv.id && core(x.en) === c) dup = true; }); });
      return dup ? w.zv.senseHintEn : '';
    }
    const reveal = (w) => `<span class="zv-en">${esc(w.en)}</span>`;      // 230단계: 병음은 한자 위에 이미 있음 → 뜻만      // 229단계: 한자는 위 상자에 이미 있음 → 병음·뜻만
    const cardWord = (w) => `<div class="zv-w zv-card">${tiles(w.zv.hanzi, w.zv.pinyin, 'hz')}</div>`;      // 228단계: 한국어·일본어처럼 음절 상자
    const faceWord = (w) => `<div class="zv-w">${rubyWord(w.zv.hanzi, w.zv.pinyin)}</div>`;      // 230단계: 글자마다 위에 병음
    const sub = (w) => (w.zv && w.zv.depictedSenseEn ? 'pictured: ' + w.zv.depictedSenseEn : '');
    function sayWords(list) {
      return list.map((w) => ({ ko: w.ko, zh: w.zv.hanzi, pinyin: w.zv.pinyin, en: w.en, art: w.art, key: w.key, alts: (w.zv.spokenEquivalents || []).slice() }));
    }
    function beatMap(list) {      // 같은 소리 다른 글자(他·她·它): 말하기에서만 같은 낱말로 봄 → [표기, 대표 표기] (긴 것부터 바꿈)
      const classes = [], own = (list || []).map((w) => w.ko), out = [];
      (list || []).forEach((w) => {
        const al = (w.zv && w.zv.spokenEquivalents) || []; if (!al.length) return;
        const set = new Set([w.ko].concat(al));
        for (let i = classes.length - 1; i >= 0; i--) if ([...classes[i]].some((x) => set.has(x))) { classes[i].forEach((x) => set.add(x)); classes.splice(i, 1); }
        classes.push(set);
      });
      classes.forEach((set) => { const r = own.find((k) => set.has(k)) || [...set][0]; set.forEach((x) => { if (x !== r) out.push([x, r]); }); });
      return out.sort((a, b) => b[0].length - a[0].length);
    }
    /* ── 화면 ── */
    const GAMES_ZH = ['syllable', 'build', 'connect', 'say', 'beat'];
    let ready = false;
    function ensure() {
      if (ready) return; ready = true;
      Object.assign(GAME_CARD, {
        zsyl: Object.assign({}, GAME_CARD.syllable, { art: '<span class="ga ga-syl" aria-hidden="true" lang="zh-Hans"><i class="bx b1"></i><i class="bx b2"></i><i class="tl t1">医</i><i class="tl t3">水</i><i class="tl t2">院</i></span>' }),
        zbuild: Object.assign({}, GAME_CARD.build, { art: '<span class="ga ga-syl ga-bw" aria-hidden="true" lang="zh-Hans"><i class="en">book</i><i class="bx b1"></i><i class="bx b2"></i><i class="tl t1">书</i><i class="tl t2">本</i></span>' }),
        zconnect: Object.assign({}, GAME_CARD.connect, { desc: 'Match identical Chinese words.', art: '<span class="ga ga-con" aria-hidden="true" lang="zh-Hans"><i class="ln"></i><i class="tl c1">水</i><i class="tl c2">书</i><i class="tl c3">人</i><i class="tl c4">水</i></span>' }),
        zsay: Object.assign({}, GAME_CARD.say, { art: GAME_CARD.say.art.replace('<i class="tl w">말</i>', '<i class="tl w" lang="zh-Hans">说</i>') }),
        zbeat: Object.assign({}, GAME_CARD.beat, { desc: 'Look at the pictures and say the Chinese words on the beat.' }),
      });
    }
    const KIND = { syllable: 'zsyl', build: 'zbuild', connect: 'zconnect', beat: 'zbeat', say: 'zsay' };
    const SCREEN = () => ({ syllable: SylDrag, build: BuildWord, connect: ConnectGame, beat: BeatGame, say: VocabSay });
    const thumbs = (srcs) => srcs.slice(0, 1).map((s) => `<div class="thumb">${svgOf(s)}</div>`).join('');
    const pic3 = (level, deckNo) => [1, 2, 3].map((r) => `zv/art/h${level}/${String(deckNo).padStart(2, '0')}-${String(r).padStart(2, '0')}.webp`);
    function failBox(box, retry) {
      box.innerHTML = '<div class="zv-err"><button type="button" class="rk-retry" aria-label="Try again">↻</button></div>';
      box.querySelector('button').addEventListener('click', () => { Sound.tap(); retry(); });
    }
    let LL = null;
    const Levels = {
      id: 'zv-levels',
      mount(v) {
        ensure(); LL = Life(); Shell.title('Vocabulary'); Shell.back(() => Shell.go(pinyinCourse().hub)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'toc zv-toc', '<div class="toc-grid"><div class="zv-wait"><span class="spin"></span></div></div>'), grid = wrap.querySelector('.toc-grid');
        wrap.prepend(ReviewCard('zh'));      // 228단계: Review by Game (한국어와 같음)
        v.appendChild(wrap);
        const draw = () => catalog().then((c) => {
          if (!LL || !LL.alive) return; grid.innerHTML = '';
          c.levels.forEach((L, i) => {
            const card = h('button', 'tile-card toc-card zv-lv', `<div class="toc-art">${thumbs(L.decks.slice(0, 3).map((d) => d.cover))}</div><div class="toc-cap"><b>${esc(L.name)}</b></div>`);
            card.type = 'button'; card.style.setProperty('--tint', TINT[i % TINT.length]); card.style.setProperty('--i', i);
            card.setAttribute('aria-label', `${L.name}, ${L.decks.length} topics`);
            card.addEventListener('click', () => { Sound.tap(); Shell.go(Decks, L.level); });
            grid.appendChild(card);
          });
        }).catch(() => { if (LL && LL.alive) failBox(grid, draw); });
        draw();
      },
      unmount() { if (LL) LL.end(); LL = null; },
    };
    const Decks = {
      id: 'zv-decks',
      mount(v, level) {
        ensure(); LL = Life(); Shell.title('HSK ' + level); Shell.back(() => Shell.go(Levels)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'toc zv-toc', '<div class="toc-grid"><div class="zv-wait"><span class="spin"></span></div></div>'), grid = wrap.querySelector('.toc-grid');
        v.appendChild(wrap);
        const draw = () => catalog().then(() => {
          if (!LL || !LL.alive) return; const L = levelOf(level); grid.innerHTML = '';
          L.decks.forEach((d, i) => {
            const card = h('button', 'tile-card toc-card zv-deck', `<div class="toc-art">${thumbs(pic3(level, i + 1))}</div><div class="toc-cap"><b>${esc(zname(d))}</b></div>`);
            card.type = 'button'; card.dataset.deck = d.id; card.style.setProperty('--tint', TINT[i % TINT.length]); card.style.setProperty('--i', i);
            card.setAttribute('aria-label', `${zname(d)}, ${d.count} words`);
            card.addEventListener('click', async () => {
              if (card.classList.contains('busy')) return; Sound.tap(); card.classList.add('busy');
              try { const tp = await open(d.id); if (LL && LL.alive) Shell.go(Modes, tp); }
              catch (e) { console.warn('zv open', e); card.classList.remove('busy'); card.classList.add('fail'); setTimeout(() => card.classList.remove('fail'), 1600); }
            });
            grid.appendChild(card);
          });
        }).catch(() => { if (LL && LL.alive) failBox(grid, draw); });
        draw();
      },
      unmount() { if (LL) LL.end(); LL = null; },
    };
    const Modes = {
      id: 'zv-modes',
      mount(v, tp) {
        ensure(); use(tp);
        Shell.title(tp.name); Shell.back(() => Shell.go(Decks, tp.level)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'modes zv-modes', '<h2 class="h-title">Games</h2>');
        wrap.prepend(h('h2', 'h-title', 'Learn'), Swipe.modeCard(tp), Swipe.testCard(tp));      // 231단계: Test Yourself
        const grid = h('div', 'ggrid', GAMES.filter((g) => GAMES_ZH.includes(g.id)).map((g) => GameArt.card(KIND[g.id], { attrs: `data-game="${g.id}"` })).join(''));
        grid.querySelectorAll('.gcard').forEach((cd) => cd.addEventListener('click', () => { Sound.tap(); use(tp); Shell.go(SCREEN()[cd.dataset.game], tp); }));
        Duel.decorate(grid, tp); wrap.appendChild(grid); GameArt.watch(grid);      // 298단계: 친구 대전
        v.appendChild(wrap);
      },
    };
    window.__zv = { catalog, open, sylls, charKeys, decoys, get cur() { return cur; }, UNIT };      // 확인용
    return { Levels, Decks, Modes, open, use, ensure, catalog, levelOf: (n) => levelOf(n), active, isZh, speak, tileSay, decoys, hint, reveal, cardWord, faceWord, tiles, wireTiles, syllables, ruby, rubyWord, pyOf, sub, sayWords, beatMap, GAMES_ZH, abs, get cur() { return cur; } };
  })();
