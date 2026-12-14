  /* ═════════ 170단계: 일본어 Vocabulary — 한국어 Vocabulary와 같은 화면·같은 게임 엔진에 일본어 자료와 일본어 처리만 얹음 ═════════
     · 7 주제 → (숫자 · 단위명사는 두 묶음 중 하나 고르기) → 묶음 화면(Learn Words + 게임 7개, 한국어 단원 화면과 같은 배치)
     · 낱말 = 한국어 엔진의 낱말 모양 { ko: 일본어 표기, en: 영어 뜻, art, key: 고정 id, _u: 'ja', jv: {…일본어 자료} }
       진도·오답은 고정 id(key)로 ('ja:ja.numbers-sino.10' ≠ 'ja:ja.numbers-native.10' — 둘 다 十)
     · 소리: AudioHub가 일본어 글자를 보면 ja-JP로 — 지금 묶음의 표기면 그 낱말의 ttsText(十 = じゅう / とお)
     · 조립 게임: 가나 박(moraTiles) · 가나 조합(き+ょ → きょ, か+゛ → が) · 입력은 등록 표기·읽기로 채점 */
  const JV = (() => {
    const D = JA_VOCAB, DECK = new Map(D.decks.map((k) => [k.id, k])), CAT = new Map(D.cats.map((c) => [c.id, c]));
    const TINT = { countries: '#EAF2FF', jobs: '#FFF1E6', objects: '#EEF7EC', places: '#EAF2FF', 'numbers-sino': '#F3EDFF', 'numbers-native': '#FFF4DB', weekdays: '#E8F6F8', 'counter-ko': '#FDEDEF', 'counter-nin': '#EEF7EC' };
    const NUMERIC = new Set(['number', 'native-count', 'counter']);
    /* ── 글자 ── */
    const KANA = /[぀-ヿ]/, KANJI = /[㐀-鿿]/;
    const k2h = (s) => String(s).replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
    const h2k = (s) => String(s).replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
    /* 비교용: 전각·반각 통일(NFKC) · 떨어진 탁점(゛゜·결합 문자)을 붙임 · 가타카나 → 히라가나 · 띄어쓰기·문장부호 없앰. 작은 っ·장음 ー는 그대로 (발음 차이) */
    function norm(s) {
      let t = String(s == null ? '' : s).replace(/゛/g, '゙').replace(/゜/g, '゚').normalize('NFKC').normalize('NFC');
      t = t.replace(/ｰ|ー|―|—|−/g, 'ー');
      return k2h(t).replace(/[\s　・、。，．,.!?！？「」『』（）()〜~]/g, '');
    }
    /* ── 탁점·반탁점: 가 = か + ゛, ぱ = は + ゜ (히라가나·가타카나) ── */
    const DAK = {}, HAN = {};
    'かきくけこさしすせそたちつてとはひふへほ'.split('').forEach((c) => { DAK[c] = String.fromCharCode(c.charCodeAt(0) + 1); });
    'はひふへほ'.split('').forEach((c) => { HAN[c] = String.fromCharCode(c.charCodeAt(0) + 2); });
    DAK['う'] = 'ゔ';
    const UNV = {}; Object.entries(DAK).forEach(([a, b]) => { UNV[b] = [a, '゛']; UNV[h2k(b)] = [h2k(a), '゛']; }); Object.entries(HAN).forEach(([a, b]) => { UNV[b] = [a, '゜']; UNV[h2k(b)] = [h2k(a), '゜']; });
    const SMALL = /[ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ]/;
    function voice(base, mark) { const hira = k2h(base), kata = hira !== base, m = mark === '゛' ? DAK[hira] : mark === '゜' ? HAN[hira] : null; return m ? (kata ? h2k(m) : m) : base + mark; }
    /* 박 하나 → 조립 부품: [처음에 놓인 글자, 넣을 타일들]. 탁점·작은 글자가 없는 박은 빈 칸 + 그 글자 한 장 */
    function partsOf(m) {
      const ch = [...m], base = ch[0], uv = UNV[base], small = ch.slice(1).filter((c) => SMALL.test(c));
      if (!uv && !small.length) return { s: m, init: '', add: [m] };
      return { s: m, init: uv ? uv[0] : base, add: (uv ? [uv[1]] : []).concat(small) };
    }
    const isKanaParts = (parts) => (parts || []).some((p) => p && (KANA.test(p) || p === '゛' || p === '゜'));
    function compose(parts) {
      let base = '', marks = [], tail = '';
      (parts || []).forEach((p) => { if (!p) return; if (p === '゛' || p === '゜') marks.push(p); else if (!base && !SMALL.test(p)) base = p; else tail += p; });
      if (!base) return marks.join('') + tail;
      let b = base; marks.forEach((mk) => { b = voice(b, mk); });
      return b + tail;
    }
    /* 헷갈리기 쉬운 가나 (자모 게임의 덤 타일) */
    const LOOK = { 'っ': ['つ'], 'つ': ['っ', 'し'], 'ゃ': ['や', 'ゅ'], 'ゅ': ['ゆ', 'ょ'], 'ょ': ['よ', 'ゃ'], 'ん': ['そ', 'し'], 'し': ['つ', 'も'], 'さ': ['ち', 'き'], 'き': ['さ', 'ち'], 'ち': ['さ', 'ら'], 'ぬ': ['め', 'ね'], 'め': ['ぬ', 'あ'], 'ね': ['れ', 'わ'], 'れ': ['わ', 'ね'], 'わ': ['れ', 'ね'], 'る': ['ろ', 'ら'], 'ろ': ['る', 'ら'], 'は': ['ほ', 'け'], 'ほ': ['は', 'ま'], 'ま': ['も', 'ほ'], 'も': ['し', 'ま'], 'い': ['り', 'こ'], 'り': ['い', 'わ'], 'こ': ['に', 'い'], 'に': ['こ', 'た'], 'た': ['な', 'に'], 'な': ['た', 'は'], 'あ': ['お', 'め'], 'お': ['あ', 'す'], 'す': ['む', 'お'], 'む': ['す', 'ね'], 'う': ['ら', 'つ'], 'ら': ['ち', 'う'], 'く': ['へ', 'し'], 'へ': ['く', 'ぺ'], 'け': ['は', 'に'], 'と': ['ど', 'こ'], 'そ': ['ん', 'て'], 'て': ['そ', 'と'], 'よ': ['ま', 'ょ'], 'や': ['か', 'ゃ'], 'か': ['や', 'が'], 'ゆ': ['ぬ', 'ゅ'], 'ひ': ['ぴ', 'び'], 'ふ': ['ぶ', 'ぷ'], 'ー': ['う', '一'],
      'シ': ['ツ', 'ソ'], 'ツ': ['シ', 'ソ'], 'ソ': ['ン', 'リ'], 'ン': ['ソ', 'シ'], 'ク': ['ケ', 'タ'], 'タ': ['ク', 'ヌ'], 'ス': ['ヌ', 'フ'], 'ヌ': ['ス', 'メ'], 'フ': ['ラ', 'ワ'], 'ワ': ['ウ', 'フ'], 'ウ': ['ワ', 'ラ'], 'ラ': ['フ', 'ヲ'], 'コ': ['ユ', 'ロ'], 'ユ': ['コ', 'ヨ'], 'ロ': ['コ', 'ヨ'], 'カ': ['ガ', '力'], 'ナ': ['メ', 'チ'], 'チ': ['テ', 'ナ'], 'テ': ['チ', 'ラ'], 'ト': ['ド', 'ナ'], 'リ': ['ソ', 'ン'], 'メ': ['ナ', 'ヌ'], 'イ': ['ト', 'ィ'], 'ア': ['マ', 'ヤ'], 'マ': ['ア', 'ム'], 'パ': ['バ', 'ハ'], 'ペ': ['ベ', 'へ'], 'ー': ['一', 'ニ'], 'ェ': ['エ', 'ィ'], 'ャ': ['ヤ', 'ュ'], 'ョ': ['ヨ', 'ュ'], 'ュ': ['ユ', 'ョ'] };
    function mergePlan(w) {
      const syllables = w.jv.mora.map(partsOf), need = syllables.flatMap((y) => y.add), dec = [];
      const push = (c) => { if (c && dec.length < 3 && !need.includes(c) && !dec.includes(c)) dec.push(c); };
      need.forEach((c) => { if (c === '゛') push('゜'); else if (c === '゜') push('゛'); else (LOOK[c] || []).forEach(push); });
      const pool = []; deckWords(w).forEach((o) => o.jv.mora.forEach((m) => partsOf(m).add.forEach((c) => { if (c !== '゛' && c !== '゜') pool.push(c); })));
      for (const c of shuffle(pool)) { if (dec.length >= 3) break; push(c); }
      for (const c of ['な', 'こ', 'し', 'ト', 'ン']) push(c);
      return { syllables, decoys: dec.slice(0, 3) };
    }
    /* 박 배열 게임의 덤 타일: 같은 묶음 다른 낱말의 박 (정답 박은 빼고) */
    function decoys(word, list, n) {
      const ans = word.jv.mora, all = [...new Set((list || []).filter((o) => o !== word && o.jv).flatMap((o) => o.jv.mora))].filter((m) => !ans.includes(m));
      const near = shuffle(all.filter((m) => ans.some((a) => a[0] === m[0] || (LOOK[a] || []).includes(m))));
      const out = []; for (const m of near.concat(shuffle(all))) { if (out.length >= n) break; if (!out.includes(m)) out.push(m); }
      return out;
    }
    /* 입력 채점: 일반 표기 문제 = 등록 표기 + 읽기 / 읽기 문제(reading) = 읽기만. 로마자·숫자만으로는 통과하지 않음 */
    function typedOk(w, val, reading) {
      const n = norm(val); if (!n || /^[0-9a-z]+$/i.test(n)) return false;
      const ok = (reading ? w.jv.readings : w.jv.forms.concat(w.jv.readings)).map(norm);
      return ok.includes(n);
    }
    /* ── 보여 주기 ── */
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const same = (w) => k2h(w.jv.written) === k2h(w.jv.reading) || w.jv.written === w.jv.reading;
    /* 174단계: 이 단계에서는 한자를 배우지 않음 → 히라가나·가타카나가 큰 글씨, 한자 표기는 아래에 작게 */
    const kj = (w) => w.jv.written !== w.jv.kana && KANJI.test(w.jv.written);
    const ruby = (w) => `<span class="jv-km" lang="ja">${esc(w.jv.kana)}${kj(w) ? `<small class="jv-kj">${esc(w.jv.written)}</small>` : ''}</span>`;
    /* 180단계: 낱말 카드 = 음절(모라)마다 네모 칸 — 칸을 누르면 그 음절 소리, 한자 표기는 아래 작게 */
    const cardWord = (w) => `<div class="jv-w" lang="ja"><div class="be-tiles sw-tiles jv-tiles" lang="ja"><span class="be-w">${w.jv.mora.map((m, k) => `<button type="button" class="be-t" data-s="${esc(m)}" data-k="${k}" aria-label="Listen: ${esc(m)}">${esc(m)}</button>`).join('')}</span></div>${kj(w) ? `<span class="jv-rd jv-kj">${esc(w.jv.written)}</span>` : ''}</div>`;
    /* 칸 하나의 소리: 장음 ー는 앞 음절을 늘여서, 작은 っ는 다음 음절과 붙여서 (혼자서는 소리가 없음) */
    function moraSay(w, k) {
      const M = w.jv.mora, m = M[k] || '';
      if (/^[ーー]$/.test(m)) return (M[k - 1] || '') + 'ー';
      if (/^[っッ]$/.test(m)) return m + (M[k + 1] || '');
      return m;
    }
    function fitTiles(box, w) {
      const n = Math.max(1, w.jv.mora.length), W = Math.min(box.clientWidth || (innerWidth - 64), 420);
      const ts = Math.max(30, Math.min(64, Math.floor((W - n * 4 - 10) / n))); box.style.setProperty('--ts', ts + 'px'); return ts;
    }
    const reveal = (w) => `<span class="jv-rv">${ruby(w)}</span><span class="jv-en">${esc(w.en)}</span>`;
    /* ── 낱말 · 묶음 ── */
    const artKey = (id, k) => 'jv:' + id + (k ? '~' + k : '');
    const svgOf = ([src, x, y]) => { const C = D.cell, [SW, SH] = D.size[src.slice(3, -5)]; return `<svg xmlns="http://www.w3.org/2000/svg" class="il wa jv" viewBox="0 0 160 120" aria-hidden="true"><svg x="23" y="3" width="114" height="114" viewBox="${x} ${y} ${C} ${C}"><image href="${src}" width="${SW}" height="${SH}"/></svg></svg>`; };      // 묶음 한 장에서 그 칸만
    let ready = false;
    function ensure() {
      if (ready) return; ready = true;
      D.words.forEach((x) => x.img.forEach((src, k) => { ART[artKey(x.id, k)] = svgOf(src); }));
      Object.assign(GAME_CARD, {
        jjamo: Object.assign({}, GAME_CARD.jamo, { name: 'Kana Game', desc: 'Drag kana together to build the word.', art: '<span class="ga ga-jamo" aria-hidden="true" lang="ja"><i class="j j1">か</i><i class="j j2">゛</i><i class="j j3">ょ</i><i class="res">が</i></span>' }),
        jsyl: Object.assign({}, GAME_CARD.syllable, { art: '<span class="ga ga-syl" aria-hidden="true" lang="ja"><i class="bx b1"></i><i class="bx b2"></i><i class="tl t1">が</i><i class="tl t3">こ</i><i class="tl t2">っ</i></span>' }),
        jbuild: Object.assign({}, GAME_CARD.build, { art: '<span class="ga ga-syl ga-bw" aria-hidden="true" lang="ja"><i class="en">book</i><i class="bx b1"></i><i class="bx b2"></i><i class="tl t1">ほ</i><i class="tl t2">ん</i></span>' }),
        jconnect: Object.assign({}, GAME_CARD.connect, { desc: 'Match identical Japanese words.', art: '<span class="ga ga-con" aria-hidden="true" lang="ja"><i class="ln"></i><i class="tl c1">ほ</i><i class="tl c2">え</i><i class="tl c3">か</i><i class="tl c4">ほ</i></span>' }),
        jrain: Object.assign({}, GAME_CARD.rain, { art: '<span class="ga ga-rain" aria-hidden="true" lang="ja"><i class="fl"></i><i class="tl r2">え</i><i class="tl r1">ほ</i></span>' }),
        jsay: Object.assign({}, GAME_CARD.say, { art: GAME_CARD.say.art.replace('<i class="tl w">말</i>', '<i class="tl w" lang="ja">ほ</i>') }),
        jbeat: Object.assign({}, GAME_CARD.beat, { desc: 'Look at the pictures and say the Japanese words on the beat.' }),
      });
    }
    const wordOf = (x) => ({ ko: x.kana, en: x.en, art: artKey(x.id, 0), key: x.id, _u: 'ja', jv: x });
    const topics = new Map();
    function topic(deckId) {
      ensure();      // 210단계: 퀘스트에서 게임으로 바로 가도 그림이 준비되게
      if (topics.has(deckId)) return topics.get(deckId);
      const k = DECK.get(deckId), cat = CAT.get(k.cat), words = D.words.filter((x) => x.deck === deckId).map(wordOf);
      const tp = { id: 'jv-' + deckId, jv: true, lang: 'ja', deck: deckId, cat: k.cat, name: k.en, en: '', theme: k.ko, tint: TINT[deckId] || '#EEF2F6', words, app: 'ja', noun: ['word', 'words'],
        exit: () => Shell.go(Modes, tp) };
      topics.set(deckId, tp); return tp;
    }
    function deckWords(w) { const tp = topics.get(w.jv.deck); return tp ? tp.words : []; }
    /* 지금 묶음: 소리(十 = じゅう·とお)를 고를 때 씀 */
    let cur = null;
    const use = (tp) => { if (tp && tp.jv && typeof ZV !== 'undefined') ZV.use(null); cur = tp && tp.jv ? new Map(tp.words.map((w) => [w.ko, w])) : cur; };
    function tts(text) {
      const t = String(text).trim(); if (cur && cur.has(t)) return cur.get(t).jv.tts;
      const w = D.words.find((x) => x.kana === t || x.written === t || x.reading === t); return w ? w.tts : t;
    }
    const isJa = (t) => { const s = String(t || ''); return !/[가-힣ㄱ-ㆎ]/.test(s) && (KANA.test(s) || KANJI.test(s) || /[゛゜]/.test(s)); };
    /* 게임에 낼 낱말: 요일은 기본 그림·달력 그림 중 하나 (같은 id = 같은 진도) */
    const pick = (w) => (w.jv && w.jv.img.length > 1 ? Object.assign({}, w, { art: artKey(w.jv.id, Math.floor(Math.random() * w.jv.img.length)) }) : w);
    /* 말하기 채점용: 숫자·단위명사 묶음은 한자·숫자만 들린 결과로 읽기를 가를 수 없음 → 가나가 있어야 채점 */
    const needKana = (w) => !!(w.jv && NUMERIC.has(w.jv.kind));
    function sayWords(list) {
      return list.map((w) => ({ ko: w.ko, ja: w.jv.kana, kana: w.jv.reading, en: w.en, art: w.art, key: w.key,
        alts: [...new Set(w.jv.readings.concat(needKana(w) ? w.jv.forms.filter((f) => !KANJI.test(f) && !/\d/.test(f)) : w.jv.forms))], needKana: needKana(w) }));
    }
    /* 리듬 말하기: 받아쓴 글 속의 표기를 읽기로 (숫자·단위명사 묶음은 한자·숫자를 바꾸지 않음 → 가나로 들린 것만) */
    function beatMap(list) {
      const out = []; (list || []).forEach((w) => { if (!w.jv) return; if (!needKana(w)) w.jv.forms.forEach((f) => { if (KANJI.test(f)) out.push([f, w.jv.reading]); }); });
      return out.sort((a, b) => b[0].length - a[0].length);
    }
    /* ── 화면 ── */
    const thumbs = (ws) => ws.slice(0, 1).map((w) => `<div class="thumb">${artHTML(w.art)}</div>`).join('');
    const back = { topics: () => Shell.go(Topics), sub: (catId) => Shell.go(Sub, catId) };
    const jname = (o) => ((typeof Lang !== 'undefined' && Lang.get() === 'ko' && o.ko) ? o.ko : o.en);      // 한국어 설정이면 주제 이름도 한국어로
    const Topics = {
      id: 'jv-topics',
      mount(v) {
        ensure(); Shell.title('Vocabulary'); Shell.back(() => Shell.go(Ja.JaHub)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'toc jv-toc', '<div class="toc-grid"></div>'), grid = wrap.querySelector('.toc-grid');
        wrap.prepend(ReviewCard('ja'));      // 228단계: Review by Game (한국어와 같음)
        D.cats.forEach((c, i) => {
          const ws = c.decks.flatMap((d) => topic(d).words), card = h('button', 'tile-card toc-card', `<div class="toc-art">${thumbs(ws)}</div><div class="toc-cap"><b>${esc(jname(c))}</b></div>`);
          card.type = 'button'; card.dataset.cat = c.id; card.style.setProperty('--tint', TINT[c.decks[0]] || '#EEF2F6'); card.style.setProperty('--i', i);
          card.setAttribute('aria-label', `Topic ${i + 1}, ${c.en}`);
          card.addEventListener('click', () => { Sound.tap(); if (c.decks.length > 1) Shell.go(Sub, c.id); else Shell.go(Modes, topic(c.decks[0])); });
          grid.appendChild(card);
        });
        v.appendChild(wrap);
      },
    };
    const Sub = {
      id: 'jv-sub',
      mount(v, catId) {
        ensure(); const c = CAT.get(catId); Shell.title(c.en); Shell.back(back.topics); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'toc jv-toc jv-sub', '<div class="toc-grid"></div>'), grid = wrap.querySelector('.toc-grid');
        c.decks.forEach((d, i) => {
          const tp = topic(d), k = DECK.get(d), card = h('button', 'tile-card toc-card', `<div class="toc-art">${thumbs(tp.words)}</div><div class="toc-cap"><b>${esc(jname(k))}</b></div>`);
          card.type = 'button'; card.dataset.deck = d; card.style.setProperty('--tint', tp.tint); card.style.setProperty('--i', i);
          card.setAttribute('aria-label', `${k.en}, ${tp.words.length} words`);
          card.addEventListener('click', () => { Sound.tap(); Shell.go(Modes, tp); });
          grid.appendChild(card);
        });
        v.appendChild(wrap);
      },
    };
    const NOTE = {
      'numbers-sino': 'Sino-Japanese numbers. <span lang="ja">四</span> is practiced as <span lang="ja">し</span> and <span lang="ja">七</span> as <span lang="ja">しち</span>; the everyday <span lang="ja">よん</span> and <span lang="ja">なな</span> are also correct. <span lang="ja">九</span> = <span lang="ja">きゅう</span> or <span lang="ja">く</span>, <span lang="ja">零</span> = <span lang="ja">れい</span> or <span lang="ja">ゼロ</span>. With counters, each card uses its own reading.',
      'numbers-native': 'Native Japanese counting: <span lang="ja">一つ</span> (<span lang="ja">ひとつ</span>) to <span lang="ja">九つ</span> (<span lang="ja">ここのつ</span>), and <span lang="ja">十</span> is <span lang="ja">とお</span> here.',
      'counter-ko': '<span lang="ja">個</span> counts small, separate things like apples. Watch the small <span lang="ja">っ</span>: <span lang="ja">いっこ</span>, <span lang="ja">ろっこ</span>, <span lang="ja">はっこ</span>, <span lang="ja">じゅっこ</span>.',
      'counter-nin': '<span lang="ja">人</span> counts people: <span lang="ja">ひとり</span>, <span lang="ja">ふたり</span>, then <span lang="ja">さんにん</span>… Note <span lang="ja">よにん</span> (4) and <span lang="ja">じゅうよにん</span> (14).',
    };
    const KIND = { merge: 'jjamo', syllable: 'jsyl', build: 'jbuild', connect: 'jconnect', rain: 'jrain', beat: 'jbeat', say: 'jsay' };
    const Modes = {
      id: 'jv-modes',
      mount(v, tp) {
        ensure(); use(tp); const c = CAT.get(tp.cat);
        Shell.title(tp.name); Shell.back(() => (c.decks.length > 1 ? back.sub(c.id) : back.topics())); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'modes jv-modes', '<h2 class="h-title">Games</h2>');
        // 181단계: 숫자·조수사 묶음 안내 글은 뺌 (학생에게 필요 없음)
        wrap.prepend(h('h2', 'h-title', 'Learn'), Swipe.modeCard(tp), Swipe.testCard(tp));      // 231단계: Test Yourself
        const grid = h('div', 'ggrid', GAMES.filter((g) => g.id !== 'merge' && g.id !== 'rain').map((g) => GameArt.card(KIND[g.id], { attrs: `data-game="${g.id}"` })).join(''));
        grid.querySelectorAll('.gcard').forEach((cd) => cd.addEventListener('click', () => { Sound.tap(); use(tp); Shell.go({ merge: MergeGame, syllable: SylDrag, build: BuildWord, connect: ConnectGame, rain: RainGame, beat: BeatGame, say: VocabSay }[cd.dataset.game], tp); }));
        Duel.decorate(grid, tp); wrap.appendChild(grid); GameArt.watch(grid);      // 298단계: 친구 대전
        v.appendChild(wrap);
      },
    };
    const NAMES = { merge: 'Kana Game' };
    return { D, topic, Topics, Sub, Modes, NAMES, norm, k2h, compose, isKanaParts, partsOf, mergePlan, decoys, typedOk, ruby, cardWord, moraSay, fitTiles, reveal, tts, isJa, use, pick, sayWords, beatMap, needKana, ensure, artOf: (id, k) => ART[artKey(id, k || 0)],
      get cur() { return cur; } };
  })();
  window.__jv = JV;      // 확인용
  const zhListening = { id:'zh-pinyin-listen', mount:Ja.JaListen.mount, unmount:Ja.JaListen.unmount };
  let mandarinCourse;
  function pinyinCourse() {
    if (!mandarinCourse) mandarinCourse = window.makePinyinCourse({
      Shell, Sound, AudioHub, Pet, WordArt, ART, Life, h, shuffle, speakIcon:Ja.speakIcon, goIcon:ICON.go,
      picker:LangPick, listening:zhListening, speaking:zhSpeaking, basic:Ja.ZhBEMenu, vocab:ZV.Levels, reading:Hsk.Levels, tapCoin:(scope,key,why,mode)=>mode === 'word' ? paySoundTap('zh',scope,key,why,1,'zh-words') : paySoundTap('zh',scope,key,why)
    });
    return mandarinCourse;
  }
