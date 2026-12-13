  /* ═════════ 256·258단계: 급수별 읽기 (중국어 HSK · 한국어 TOPIK · 일본어 JLPT) — 영어 Today's Reading과 같은 화면·구조·코인 (급수를 먼저 고름) ═════════
     · 세 언어가 같은 코드 ReadKit(설정)을 씀 — 고치면 셋 다 같이 바뀜
     · 자료: <키트>/<급>.json (build/reading.py가 <키트>/src·gloss에서 만듦) — 지문은 직접 쓴 글, 낱말은 미리 나눔
     · 화면: 급수(HSK 1~6) → 목록 (한 쪽에 10줄 · 읽었으면 체크, 안 읽었으면 → · 쪽 넘김) → 읽기 → Shadowing · 단어장(목록 제목 줄 오른쪽 끝)
     · 기록(계정과 같이 저장): Pet.kv '<키트>:r:<id>' 읽음 · '<키트>:s:<id>' 섀도잉 · '<키트>:voc' 단어장 (키트 = hsk·topik·jlpt)
     · 코인: 모든 문장의 소리를 끝까지 들음 +30 (277단계) · 섀도잉의 모든 문장을 실제로 말함 +10 — 지문마다 처음 한 번만 (영어와 같음) */
  function ReadKit(C) {
    /* C = { key: 'hsk', dir: 'hsk', levels: [{ k: '1', pre: 'h1', label: 'HSK 1' }…], voice: 'zh', textLang: 'zh-CN', trLang: 'ko', trIcon: '가', trName: 'Korean',
             readLang: 'zh-Latn', wbr: true, back: () => 화면, covers: () => Promise<[그림 주소…]> | null, art: [낱말…] } */
    const LEVELS = C.levels, PER = 10, COIN = 10, COIN_READ = 10, GAP_MS = 360, K = C.key;      // 303단계: 다 듣기 = 10코인 · 섀도잉 = 10코인 (한·일·중 읽기·섀도잉 각각)
    const X = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const svg = (p, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra || ''}>${p}</svg>`;
    const IC = {
      spk: svg('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
      stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2.4" fill="currentColor"/></svg>',
      mic: svg('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
      check: svg('<path d="M5 12.5l4.2 4.2L19 7"/>', ' stroke-width="2.8"'),
      arrow: svg('<path d="M5 12h13M13 6l6 6-6 6"/>'),
      bulb: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>', ' stroke-width="2.2"'),
      chev: svg('<path d="M9 5l7 7-7 7"/>', ' stroke-width="2.6"'),
      again: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>', ' stroke-width="2.4"'),
      next: svg('<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>', ' stroke-width="2.6"'),
      mark: svg('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>'),
      markOn: svg('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" fill="currentColor"/>'),
      plus: svg('<path d="M12 5v14M5 12h14"/>', ' stroke-width="2.6"'),
      paper: svg('<rect x="4" y="4" width="13" height="16" rx="2"/><path d="M17 8h2.5a.5.5 0 0 1 .5.5V18a2 2 0 0 1-2 2H6M7.5 8h6M7.5 11.5h6M7.5 15h4"/>', ' stroke-width="1.9"'),
    };
    const kvGet = (k) => { try { return Pet.kv.get(K + ':' + k); } catch (e) { return null; } };
    const kvSet = (k, v) => { try { Pet.kv.set(K + ':' + k, v); } catch (e) { /* 무시 */ } };
    const kvJson = (k, d) => { try { const v = kvGet(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const today = () => { const d = new Date(typeof Pet !== 'undefined' && Pet.now ? Pet.now() : Date.now()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const longDate = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ''); return m ? `${MONTHS[+m[2] - 1]} ${+m[3]}, ${m[1]}` : ''; };
    const evSeen = new Set();
    const studyEv = (k, game, key) => { const id = today() + '|' + key; if (evSeen.has(id)) return; evSeen.add(id); try { Pet.studyEv({ k, game, evt: key }); } catch (e) { /* 무시 */ } };

    /* ───────── 자료 (급수마다 한 파일, 열 때 받음) ───────── */
    const DATA = {}, LOADING = {}, byId = new Map();
    /* Daily News: 그날의 영어 뉴스 10개를 이 언어의 가장 높은 급수로 다시 쓴 글 (매일 아침 GitHub news/kits/<키트>.json — 앱은 최신 파일을 먼저 받고, 안 되면 앱에 든 파일) */
    const NEWS = 'news', NEWS_LIVE = 'https://raw.githubusercontent.com/jjyoung711/lingopet/main/news/kits/' + K + '.json', NEWS_LOCAL = 'news/kits/' + K + '.json';
    /* 전래동화 (토픽만): 이야기 20개 × 두 급수(3급·6급) — 같은 번호 = 같은 이야기 · 그림은 <키트>/folk/NN.webp (작은 것 folk/s/NN.webp) */
    const FOLK = C.folk ? C.folk.levels : [], isFolk = (L) => FOLK.some((f) => f.k === String(L));
    const folkImg = (n, sm) => `${C.dir}/folk/${sm ? 's/' : ''}${String(n).padStart(2, '0')}.webp`;
    const lvOf = (id) => { const p = String(id || '').split('-')[0]; if (p === NEWS) return NEWS; const x = LEVELS.find((l) => l.pre === p) || FOLK.find((l) => l.pre === p); return x ? x.k : ''; };
    const labelOf = (L) => (String(L) === NEWS ? 'Daily News' : isFolk(L) ? 'Folktales' : (LEVELS.find((l) => l.k === String(L)) || {}).label || '');
    const getJson = (u, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), ms); fetch(u, { cache: 'no-cache' }).then((r) => { clearTimeout(t); if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(ok, no); });
    function load(L) {
      if (DATA[L]) return Promise.resolve(DATA[L]);
      const src = () => (L === NEWS ? getJson(NEWS_LIVE, 6000).catch(() => getJson(NEWS_LOCAL, 15000)) : fetch(C.dir + '/' + L + '.json').then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }));
      if (!LOADING[L]) LOADING[L] = src()
        .then((j) => { const d = { level: L, list: j.list || [], dict: j.dict || {} }; d.list.forEach((a) => { a.level = L; a.dict = d.dict; byId.set(a.id, a); }); DATA[L] = d; return d; })
        .catch((e) => { LOADING[L] = null; throw e; });
      return LOADING[L];
    }
    const readOf = (a) => !!kvGet('r:' + a.id);
    /* 295단계: 목록의 체크 = 끝까지 읽음(마지막 문장이 보이고 15초) · 다 들음 · 섀도잉 중 하나 — 코인(다 들음)과는 따로. 안 읽은 글은 → (첫 글은 살짝 움직임) */
    const seenOf = (a) => readOf(a) || !!kvGet('v:' + a.id) || !!kvGet('s:' + a.id);
    /* 295단계: 표시 셋 — → 안 읽음 · ✓ 읽음 · 🎤 섀도잉까지 (모든 언어 같음) */
    const markHTML = (a, cls) => { const sh = !!shadOf(a), r = sh || seenOf(a); return `<i class="${cls}${sh ? ' shad' : r ? '' : ' todo'}" role="img" aria-label="${sh ? 'Shadowing done' : r ? 'Read' : 'Not read'}">${sh ? IC.mic : r ? IC.check : IC.arrow}</i>`; };
    const coinTag = (a) => (readOf(a) ? '' : `<i class="rd-coin" role="img" aria-label="${COIN_READ} coins"><i></i>${COIN_READ}</i>`);      // 300단계: 다 들으면 받을 10코인
    const nudge = (box, sel) => { const n = box.querySelector(sel); if (n) n.classList.add('next'); };
    const SEEN_MS = 15000;
    function seenWatch(view, a) {
      const t0 = Date.now(); let end = false, done = seenOf(a), tm = 0;
      const check = () => {
        if (done || !view.isConnected) return;
        if (!end) { const ss = view.querySelectorAll('.en-body .en-s'), l = ss[ss.length - 1]; if (l) { const r = l.getBoundingClientRect(), vr = view.getBoundingClientRect(); end = r.height > 0 && r.top + Math.min(r.height, 40) <= vr.bottom; } }
        if (end && Date.now() - t0 >= SEEN_MS) { done = true; kvSet('v:' + a.id, today()); }
      };
      if (!done) { view.addEventListener('scroll', check, { passive: true }); tm = setInterval(check, 1000); }
      return () => { check(); clearInterval(tm); view.removeEventListener('scroll', check); };
    }
    const shadOf = (a) => kvJson('s:' + a.id, null);
    const readCount = (L) => (DATA[L] ? DATA[L].list.filter(seenOf).length : 0);

    /* ───────── 낱말 (미리 띄어 쓴 낱말 그대로 · '长#2' = 같은 글자의 다른 뜻) ───────── */
    const PUNCT = /^[^\p{L}\p{N}]+$/u;
    const shown = (t) => String(t).split('#')[0];
    /* 제목도 본문과 같은 조각으로 눌러 저장 (si === 't') — 자료에 'tt'가 있으면 그대로, 없으면(Daily News) 그날 사전의 낱말과 맞는 만큼만 나눔 */
    function titleArr(a) {
      if (a.tt) return a.tt;
      const D = a.dict || {};
      if (!D._kb) { const kb = {}; for (const k of Object.keys(D)) { const b = shown(k); if (!(b in kb) || k.indexOf('#') < 0) kb[b] = k; } Object.defineProperty(D, '_kb', { value: kb, enumerable: false }); }
      const kb = D._kb, out = []; let plain = '';
      const flush = () => { if (plain) { out.push(plain); plain = ''; } };
      String(a.title || '').split(/(\s+)/).forEach((chunk) => {
        if (!chunk || /^\s+$/.test(chunk)) { flush(); if (chunk) out.push(' '); return; }
        let i = 0, prev = false;
        while (i < chunk.length) {
          let hit = '';
          if (!PUNCT.test(chunk[i])) for (let j = Math.min(chunk.length, i + 10); j > i; j--) { const sub = chunk.slice(i, j); if (kb[sub] && (j - i > 1 || prev || !C.eojeol)) { hit = sub; break; } }
          if (hit) { flush(); out.push(kb[hit]); i += hit.length; prev = true; } else { plain += chunk[i]; i++; prev = false; }
        }
        flush();
      });
      return (a.tt = out);
    }
    function toks(a, si) {
      if (!a._t) a._t = {};
      return a._t[si] || (a._t[si] = (si === 't' ? titleArr(a) : a.s[si]).map((t) => (PUNCT.test(t) ? { t } : { t: shown(t), k: t })));
    }
    const look = (a, k) => { const e = a.dict && a.dict[k]; return e ? { rd: e[0] || '', mean: e[1] || '' } : null; };
    const text = (a, si) => a.s[si].map(shown).join('');
    const sylCount = (s) => (String(s).match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7a3]/g) || []).length;      // 섀도잉: 말한 길이가 너무 짧은지 볼 때 (한자·가나·한글 글자 수)
    /* 줄은 낱말 사이에서만 바뀜 (낱말 안에서 끊기지 않게 · 문장부호로 줄이 시작하지 않게) — <wbr> */
    const brk = (arr, html) => arr.map((x, i) => (C.wbr && i && !PUNCT.test(x.t) ? '<wbr>' : '') + html(x, i)).join('');
    const titleHTML = (a) => brk(toks(a, 't'), (x, xi) => (x.k ? `<span class="en-w" data-s="t" data-x="${xi}">${X(x.t)}</span>` : X(x.t)));
    const sentHTML = (a, si) => brk(toks(a, si), (x) => X(x.t));
    /* 웜업: 읽기 전에 모국어로 한두 줄 요지 (한·일·중 → 한국어, 토픽 → 영어) — 단추를 누르면 펼침 */
    const newsMeta = (a) => { const src = a.sources.join(' · ');      // Daily News: 날짜 · 곳 · 출처(원문 링크) 옆에 웜업 단추
      return `<p class="en-meta"><span>${X(longDate(a.date))}</span><span>${X(a.place || '')}</span><span class="en-srow">${a.url ? `<a class="en-src" href="${X(a.url)}" target="_blank" rel="noopener">${X(src)}</a>` : `<span class="en-src">${X(src)}</span>`}${a.wu ? `<button class="en-wu" type="button" aria-expanded="false">${IC.bulb}Warm-up</button>` : ''}</span></p>${a.wu ? `<p class="en-wub" lang="${C.trLang}" hidden>${X(a.wu)}</p>` : ''}`; };
    const wuHTML = (a) => (a.wu ? `<div class="en-wurow"><button class="en-wu" type="button" aria-expanded="false">${IC.bulb}Warm-up</button></div><p class="en-wub" lang="${C.trLang}" hidden>${X(a.wu)}</p>` : '');
    function wuBind(wrap, ev) {
      const b = wrap.querySelector('.en-wu'), box = wrap.querySelector('.en-wub'); if (!b || !box) return;
      b.addEventListener('click', () => { Sound.tap(); const on = box.hidden; box.hidden = !on; b.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); if (on && ev) ev(); });
    }
    const bodyHTML = (a) => a.s.map((_, si) => `<span class="en-s" data-i="${si}">${brk(toks(a, si), (x, xi) => (x.k ? `<span class="en-w" data-s="${si}" data-x="${xi}">${X(x.t)}</span>` : X(x.t)))}${a.tr && a.tr[si] ? `<span class="en-ko" lang="${C.trLang}" hidden>${X(a.tr[si])}</span>` : ''}<span class="en-acts">${a.tr && a.tr[si] ? `<button class="en-tr" type="button" data-i="${si}" aria-label="${C.trName} translation" aria-expanded="false"><span lang="${C.trLang}">${C.trIcon}</span></button>` : ''}<button class="en-sspk" type="button" data-i="${si}" aria-label="Listen to this sentence">${IC.spk}</button></span></span>`).join('');

    /* ───────── 내 단어장 (급수 모두 한 곳) ───────── */
    const Voc = {
      all() { const v = kvJson('voc', []); return Array.isArray(v) ? v : []; },
      key: (o) => o.w + '|' + (o.k || ''),
      has(o) { const k = this.key(o); return this.all().some((x) => this.key(x) === k); },
      add(o) { const L = this.all(); if (L.some((x) => this.key(x) === this.key(o))) return false; L.unshift(o); kvSet('voc', JSON.stringify(L.slice(0, 2000))); return true; },
      del(o) { const k = this.key(o), L = this.all().filter((x) => this.key(x) !== k); kvSet('voc', JSON.stringify(L)); },
    };

    function markRead(a) {
      if (readOf(a)) return false;
      kvSet('r:' + a.id, today());
      try { Pet.judge(K + '-read:' + a.id, 'bonus', K + '-read', 'Reading', COIN_READ); } catch (e) { /* 무시 */ }      // 모든 문장을 다 들으면 10코인 (글마다 한 번)
      try { Sound.coinDing ? Sound.coinDing(0) : Sound.chime(); } catch (e) { /* 무시 */ }
      return true;
    }
    const say = (t, key, onstart) => { try { return AudioHub.say({ text: t, lang: C.voice, key, onstart }); } catch (e) { return Promise.resolve(false); } };
    const sayWord = (t) => say(t, K + '-word:' + t);
    /* 295단계: 일본어 낱말 소리 = 그 자리의 읽기(사전의 가나) — 한자만 주면 기기·TTS가 음독·훈독을 잘못 고름 (主な → しゅ) */
    const HAN = /[\u3400-\u9fff々]/;
    /* 중국어: 한 글자 다음자(多音字)는 기기·TTS가 흔한 소리로 읽음 (地 de → dì) — 그 자리 병음과 같은 소리만 나는 글자로 읽힘 (같은 표 · .github/tts/extract.py) */
    const ZH_SAY = { '地|de': '的', '只|zhī': '织', '还|huán': '环', '种|zhòng': '众', '重|chóng': '虫', '得|dé': '德', '差|chà': '岔', '和|huó': '活' };
    const kanaOf = (surface, rd) => (C.sayKana && rd && HAN.test(surface) ? rd : (C.voice === 'zh' && rd && ZH_SAY[surface + '|' + rd]) || surface);

    function loading_(v, L, then) {
      const box = el('div', 'en-load', '<span class="en-dot"></span>');
      v.appendChild(box);
      load(L).then(() => { box.remove(); then(); }).catch(() => {
        box.innerHTML = `<button class="ghost en-retry" type="button">${IC.again}Retry</button>`;
        box.querySelector('button').addEventListener('click', () => { Sound.tap(); Shell.reload(); });
      });
    }

    /* ───────── 화면: 급수 고르기 ───────── */
    const TINT = ['#FFF1E6', '#EAF2FF', '#EEF7EC', '#F3EDFF', '#FFF4DB', '#E8F6F8'];
    const Levels = {
      id: K + '-levels',
      mount(v) {
        Shell.title('Reading'); Shell.back(() => Shell.go(C.back())); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = el('section', 'hk-levels', '<ul class="hk-rows hk-lvs"></ul>'), grid = wrap.querySelector('.hk-lvs');      // 낮은 급수부터 세로 한 줄로
        const img = (src) => `<svg class="il wa zv" viewBox="0 0 160 120" aria-hidden="true"><image href="${X(src)}" x="23" y="3" width="114" height="114" preserveAspectRatio="xMidYMid meet"/></svg>`;
        const wordArt = (ko) => { const w = { ko }; try { WordArt.apply([[w]], ART, 'il'); } catch (e) { /* 무시 */ } return w.art ? artHTML(w.art) : ''; };
        const o = FOLK.length ? 1 : 0;
        if (o) { const li = el('li'), c = el('button', 'hk-row hk-lv hk-folk', `<span class="hk-lth thumb"><img src="${folkImg(C.folk.cover, 1)}" alt="" draggable="false"></span><span class="hk-ll">Folktales</span><i class="hk-mk" aria-hidden="true">${IC.chev}</i>`);      // 가장 낮은 급수 앞: 전래동화
          c.type = 'button'; c.style.setProperty('--tint', '#FFF0E0'); c.style.setProperty('--i', 0);
          c.addEventListener('click', () => { Sound.tap(); Shell.go(Folk); });
          li.appendChild(c); grid.appendChild(li); }
        LEVELS.forEach((l, i) => {
          const li = el('li'), c = el('button', 'hk-row hk-lv', `<span class="hk-lth thumb">${C.art && C.art[i] ? wordArt(C.art[i]) : ''}</span><span class="hk-ll">${X(l.label)}</span><i class="hk-mk" aria-hidden="true">${IC.chev}</i>`);
          c.type = 'button'; c.style.setProperty('--tint', TINT[i % TINT.length]); c.style.setProperty('--i', i + o);
          c.addEventListener('click', () => { Sound.tap(); Shell.go(List, l.k); });
          li.appendChild(c); grid.appendChild(li);
        });
        { const li = el('li'), c = el('button', 'hk-row hk-lv hk-news', `<span class="hk-lth thumb">${IC.paper}</span><span class="hk-ll">Daily News</span><i class="hk-mk" aria-hidden="true">${IC.chev}</i>`);      // 가장 높은 급수 다음: 그날의 뉴스
          c.type = 'button'; c.style.setProperty('--tint', '#EEF2F6'); c.style.setProperty('--i', LEVELS.length + o);
          c.addEventListener('click', () => { Sound.tap(); Shell.go(NewsCats); });
          li.appendChild(c); grid.appendChild(li); }
        const rows = () => [...grid.querySelectorAll('.hk-lv:not(.hk-news):not(.hk-folk)')];
        fetch(C.dir + '/index.json').then((r) => r.json()).then((j) => { const n = (j && j.levels) || {}; rows().forEach((c, i) => { if (n[LEVELS[i].k] === 0) c.parentElement.hidden = true; }); }).catch(() => {});      // 지문이 아직 없는 급수는 숨김
        if (C.covers) C.covers().then((cs) => rows().forEach((c, i) => { const t = c.querySelector('.thumb'); if (cs[i] && t && !t.firstChild) t.innerHTML = img(cs[i]); })).catch(() => {});
        v.appendChild(wrap);
      },
    };

    /* ───────── 화면: Daily News — 분야 10개 (영어 By Genre와 같은 모양) → 분야의 기사 (최근 날부터) ───────── */
    const catsOf = () => { try { return En.CATS; } catch (e) { return []; } };
    const catArt = (id) => { try { return En.catArt(id); } catch (e) { return ''; } };
    const NewsCats = {
      id: K + '-news',
      mount(v) {
        Shell.title('Daily News'); Shell.back(() => Shell.go(Levels)); Sound.song('calm');
        v.classList.add('scroll');
        const CATS = catsOf();
        const wrap = el('section', 'toc en-home hk-newsc', '<div class="toc-grid en-cats"></div>'), grid = wrap.querySelector('.en-cats');
        CATS.forEach(([id, name, art, tint], i) => {
          const c = el('button', 'tile-card toc-card en-cat', `<div class="toc-art"><div class="thumb">${catArt(id)}</div></div><div class="toc-cap"><b>${X(name)}</b></div>`);
          c.type = 'button'; c.dataset.cat = id; c.style.setProperty('--tint', tint); c.style.setProperty('--i', i);
          c.addEventListener('click', () => { Sound.tap(); Shell.go(NewsList, id); });
          grid.appendChild(c);
        });
        v.appendChild(wrap);
        const fit = () => {                                            // 분야 10개(2줄 × 5칸)가 스크롤 없이 한 화면에
          if (!grid.isConnected) return;
          const c = grid.querySelector('.en-cat'), cap = c && c.querySelector('.toc-cap'); if (!cap) return;
          const top = grid.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop;
          const gap = parseFloat(getComputedStyle(grid).rowGap) || 10, rows = Math.ceil(CATS.length / 2);
          const pb = (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) + 2;
          const art = Math.floor((v.clientHeight - top - pb - gap * (rows - 1)) / rows - cap.offsetHeight);
          grid.style.setProperty('--en-art', Math.max(52, Math.min(c.offsetWidth, art)) + 'px');
        };
        fit(); requestAnimationFrame(fit);
        addEventListener('resize', fit); this.unfit = () => removeEventListener('resize', fit);
        load(NEWS).catch(() => {});                                    // 미리 받아 둠
      },
      unmount() { if (this.unfit) this.unfit(); this.unfit = null; },
    };
    const shortDate = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ''); return m ? `${MONTHS[+m[2] - 1].slice(0, 3)} ${+m[3]}` : ''; };
    const NewsList = {
      id: K + '-newsl',
      mount(v, cat) {
        const CATS = catsOf(), cc = CATS.find((c) => c[0] === cat) || CATS[0] || ['', 'Daily News'];
        Shell.title('Daily News'); Shell.back(() => Shell.go(NewsCats)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = el('section', 'hk-list hk-newsl', `<div class="en-hrow"><h2 class="h-title">${X(cc[1])}</h2></div><ol class="hk-rows"></ol>`), rows = wrap.querySelector('.hk-rows');
        v.appendChild(wrap);
        loading_(rows, NEWS, () => {
          const list = DATA[NEWS].list.filter((a) => a.cat === cc[0]);
          list.forEach((a, i) => {
            const r = seenOf(a), li = el('li');
            const b = el('button', 'hk-row' + (r ? ' read' : ''), `<span class="hk-no hk-dt">${X(shortDate(a.date))}</span><b class="hk-tt" lang="${C.textLang}">${X(a.title)}</b>${coinTag(a)}${markHTML(a, 'hk-mk')}`);
            b.type = 'button'; b.style.setProperty('--i', Math.min(i, 12));
            b.addEventListener('click', () => { Sound.tap(); readFrom = null; Shell.go(Read, a.id); });
            li.appendChild(b); rows.appendChild(li);
          });
          if (!list.length) rows.appendChild(el('li', 'hk-empty', '<span class="en-dot"></span>'));
          nudge(rows, '.hk-row:not(.read)');
        });
      },
    };

    /* ───────── 화면: 전래동화 — 그림 카드 20장 (같은 모양) · 위의 3 | 6 으로 급수를 바꿈 (고른 급수는 기억) ───────── */
    const folkLv = () => { const k = kvGet('folkLv'); return FOLK.some((f) => f.k === k) ? k : FOLK[0].k; };
    const Folk = {
      id: K + '-folk',
      mount(v) {
        Shell.title('Folktales'); Shell.back(() => Shell.go(Levels)); Sound.song('calm');
        v.classList.add('scroll');
        let L = folkLv();
        const wrap = el('section', 'hk-folkl', `<div class="hk-fseg" role="tablist">${FOLK.map((f) => `<button type="button" role="tab" data-k="${f.k}" aria-selected="${f.k === L}">${X(f.label)}</button>`).join('')}</div><ol class="hk-fgrid"></ol>`);
        const grid = wrap.querySelector('.hk-fgrid'), seg = wrap.querySelector('.hk-fseg');
        v.appendChild(wrap);
        const show = () => {
          seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === L)));
          grid.innerHTML = '';
          loading_(grid, L, () => {
            grid.innerHTML = '';
            DATA[L].list.forEach((a, i) => {
              const r = seenOf(a), li = el('li'), b = el('button', 'hk-fcard' + (r ? ' read' : ''), `<span class="hk-fpic"><img src="${folkImg(a.n, 1)}" alt="" loading="lazy" draggable="false"></span><b class="hk-ft" lang="${C.textLang}">${X(a.title)}</b>${coinTag(a)}${markHTML(a, 'hk-fmk')}`);
              b.type = 'button'; b.style.setProperty('--i', Math.min(i, 12));
              b.addEventListener('click', () => { Sound.tap(); readFrom = null; Shell.go(Read, a.id); });
              li.appendChild(b); grid.appendChild(li);
            });
            nudge(grid, '.hk-fcard:not(.read)');
          });
        };
        seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.k === L) return; Sound.tap(); L = b.dataset.k; kvSet('folkLv', L); show(); });
        show();
      },
    };

    /* ───────── 화면: 급수의 읽기 목록 — 한 쪽에 10줄 (표처럼 빽빽하게) ───────── */
    const pageOf = {};
    let vocFrom = 0;
    const List = {
      id: K + '-list',
      mount(v, L) {
        L = String(L || LEVELS[0].k);
        Shell.title('Reading'); Shell.back(() => Shell.go(Levels)); Sound.song('calm');
        v.classList.add('scroll');
        const n = Voc.all().length;
        const wrap = el('section', 'hk-list', `<div class="en-hrow"><h2 class="h-title">${X(labelOf(L))}</h2><button class="en-voc-btn" type="button" aria-label="My Vocabulary${n ? ', ' + n + ' words' : ''}">${IC.markOn}${n ? `<b>${n}</b>` : ''}</button></div><ol class="hk-rows" aria-live="polite"></ol><nav class="hk-pager" aria-label="Pages"></nav>`);
        const rows = wrap.querySelector('.hk-rows'), pager = wrap.querySelector('.hk-pager');
        wrap.querySelector('.en-voc-btn').addEventListener('click', () => { Sound.tap(); vocFrom = L; Shell.go(Vocab); });
        v.appendChild(wrap);
        loading_(rows, L, () => {
          const list = DATA[L].list, pages = Math.max(1, Math.ceil(list.length / PER));
          const show = (p, dir) => {
            p = Math.max(0, Math.min(pages - 1, p)); pageOf[L] = p;
            rows.innerHTML = ''; rows.dataset.dir = dir || '';
            list.slice(p * PER, p * PER + PER).forEach((a, i) => {
              const r = seenOf(a), li = el('li');
              const b = el('button', 'hk-row' + (r ? ' read' : ''), `<span class="hk-no">${a.n}</span><b class="hk-tt" lang="${C.textLang}">${X(a.title)}</b>${coinTag(a)}${markHTML(a, 'hk-mk')}`);
              b.type = 'button'; b.style.setProperty('--i', i);
              b.addEventListener('click', () => { Sound.tap(); readFrom = null; Shell.go(Read, a.id); });
              li.appendChild(b); rows.appendChild(li);
            });
            nudge(rows, '.hk-row:not(.read)');
            pager.innerHTML = pages > 1 ? Array.from({ length: pages }, (_, k) => `<button type="button" class="hk-pg${k === p ? ' on' : ''}" data-p="${k}" aria-label="Page ${k + 1}"${k === p ? ' aria-current="page"' : ''}>${k + 1}</button>`).join('') : '';
            fit();
          };
          pager.addEventListener('click', (e) => { const b = e.target.closest('.hk-pg'); if (!b) return; const p = +b.dataset.p; if (p === pageOf[L]) return; Sound.tap(); show(p, p > pageOf[L] ? 'l' : 'r'); });
          /* 화면 어디서든 좌우로 쓸면 쪽 넘김 (왼쪽으로 쓸면 다음 · 오른쪽으로 쓸면 앞) — 위아래는 그대로 스크롤, 쓴 뒤에는 글이 열리지 않게 */
          let x0 = 0, y0 = 0, down = false, swiped = false;
          wrap.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; x0 = e.clientX; y0 = e.clientY; down = true; });
          wrap.addEventListener('pointerup', (e) => {
            if (!down) return; down = false;
            const dx = e.clientX - x0, dy = e.clientY - y0;
            if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
            swiped = true; setTimeout(() => { swiped = false; }, 350);
            const p = (pageOf[L] || 0) + (dx < 0 ? 1 : -1); if (p < 0 || p >= pages) return;
            Sound.tap(); show(p, dx < 0 ? 'l' : 'r');
          });
          wrap.addEventListener('pointercancel', () => { down = false; });
          wrap.addEventListener('click', (e) => { if (swiped) { e.stopPropagation(); e.preventDefault(); } }, true);
          /* 10줄 + 쪽 번호가 스크롤 없이 한 화면에 */
          const fit = () => {
            if (!rows.isConnected) return;
            const top = rows.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop;
            const ph = pager.offsetHeight ? pager.offsetHeight + 14 : 0;
            const h = Math.floor((v.clientHeight - top - ph - 16) / PER);
            rows.style.setProperty('--hk-row', Math.max(44, Math.min(64, h)) + 'px');
          };
          show(pageOf[L] || 0);
          requestAnimationFrame(fit);
          addEventListener('resize', fit); this.unfit = () => removeEventListener('resize', fit);
        });
      },
      unmount() { if (this.unfit) this.unfit(); this.unfit = null; },
    };

    /* ───────── 화면: 읽기 (영어와 같음) ───────── */
    let readFrom = null, vocTop = 0, vocBack = false;
    const Read = (() => {
      let v = null, A = null, play = null, pop = null, live = false, heard = new Set(), shut = 0, unseen = null;
      function heardOne(si) {
        heard.add(si); kvSet('h:' + A.id, JSON.stringify([...heard]));      // 310단계: 들은 문장은 기억 (나갔다 와도 이어서 셈)
        studyEv('right', K + '-sent', K + '-sent:' + A.id + ':' + si);
        if (heard.size < A.s.length) return;
        studyEv('done', K + '-read', K + '-read:' + A.id);
        if (markRead(A)) { const t = v && v.querySelector('.en-ttl'); if (t) t.classList.add('en-got'); }
      }
      function mount(view, id) {
        v = view; live = true; heard = new Set(); try { const hh = JSON.parse(kvGet('h:' + id) || '[]'); if (Array.isArray(hh)) hh.forEach((x) => heard.add(x)); } catch (e) { /* 무시 */ }
        const L = lvOf(id);
        Shell.back(() => { if (readFrom === 'voc') { vocBack = true; Shell.go(Vocab); return; } if (L === NEWS) { const a = byId.get(id); Shell.go(NewsList, a ? a.cat : ''); return; } if (isFolk(L)) { Shell.go(Folk); return; } Shell.go(List, L || LEVELS[0].k); }); Sound.song('calm');
        Shell.title(labelOf(L));
        v.classList.add('scroll');
        loading_(v, L, () => {
          A = byId.get(id);
          if (!A) { Shell.go(Levels); return; }
          try { AudioHub.prefetch(C.voice, A.s.slice(0, 3).map((_, j) => text(A, j))); } catch (e) { /* 무시 */ }      // 268단계: 처음 세 문장 소리 파일을 미리
          const wrap = el('article', 'en-read hk-read', `
            <header class="en-head"><h1 class="en-ttl" lang="${C.textLang}">${titleHTML(A)}</h1><button class="en-spk" type="button" aria-label="Listen to the whole text" aria-pressed="false">${IC.spk}${IC.stop}</button></header>
            ${A.sources && A.sources.length ? newsMeta(A) : wuHTML(A)}
            ${isFolk(L) ? `<figure class="hk-fig"><img src="${folkImg(A.n)}" alt="" draggable="false"></figure>` : ''}
            <div class="en-body" lang="${C.textLang}">${bodyHTML(A)}</div>
            <footer class="en-foot"><button class="en-go" type="button">Go shadowing ${IC.arrow}</button></footer>`);
          v.appendChild(wrap);
          if (unseen) unseen(); unseen = seenWatch(v, A);
          wrap.querySelector('.en-spk').addEventListener('click', () => { Sound.tap(); if (play) stopRead(); else readAll(); });
          wuBind(wrap, () => studyEv('right', K + '-wu', K + '-wu:' + A.id));
          wrap.querySelector('.en-ttl').addEventListener('click', (e) => { const w = e.target.closest('.en-w'); if (w) word(w); });
          wrap.querySelector('.en-body').addEventListener('click', (e) => {
            const tr = e.target.closest('.en-tr'); if (tr) { Sound.tap(); const ko = tr.closest('.en-s').querySelector('.en-ko'), on = ko.hidden; ko.hidden = !on; tr.classList.toggle('on', on); tr.setAttribute('aria-expanded', String(on)); if (on) studyEv('right', K + '-tr', K + '-tr:' + A.id + ':' + tr.dataset.i); return; }
            const w = e.target.closest('.en-w'); if (w) { word(w); return; }
            if (Date.now() - shut < 450) return;
            const s = e.target.closest('.en-s'); if (s) readOne(+s.dataset.i);
          });
          wrap.querySelector('.en-go').addEventListener('click', () => { Sound.tap(); stopRead(); Shell.go(Shadow, A.id); });
          try { ReadTour.start(); } catch (e) { /* 무시 */ }      // 323: 읽기에 처음 들어온 사람에게 한 번 (크레파스 동그라미)
        });
      }
      function readAll() {
        closePop(); stopRead();
        const me = play = { alive: true }, btn = v.querySelector('.en-spk');
        btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true');
        (async () => {
          let all = 0;
          for (let si = 0; si < A.s.length; si++) {
            if (!me.alive || !live) return;
            try { AudioHub.prefetch(C.voice, [si + 1, si + 2].filter((j) => j < A.s.length).map((j) => text(A, j))); } catch (e) { /* 무시 */ }
            const r = await say(text(A, si), K + '-read:' + A.id + ':' + si, () => { if (me.alive) mark(si); });
            if (r === true) { heardOne(si); all++; }                     // 95% 넘게 듣고 멈춰도 들은 것 (AudioHub)
            if (!me.alive || r === 'cut') { if (all === A.s.length) studyEv('done', K + '-listen', K + '-listen:' + A.id); return; }
            if (r === false && si === 0) break;
            if (si < A.s.length - 1) await wait(GAP_MS);
          }
          if (all === A.s.length) studyEv('done', K + '-listen', K + '-listen:' + A.id);
          if (me.alive) stopRead();
        })();
      }
      function readOne(si) {
        closePop(); stopRead();
        const me = play = { alive: true, one: true };
        (async () => {
          const r = await say(text(A, si), K + '-one:' + A.id + ':' + si + ':' + Date.now(), () => { if (me.alive) mark(si); });
          if (r === true) heardOne(si);
          if (!me.alive || r === 'cut') return;
          if (me.alive) stopRead();
        })();
      }
      function mark(si) {
        v.querySelectorAll('.en-s.on').forEach((s) => s.classList.remove('on')); const s = v.querySelector(`.en-s[data-i="${si}"]`); if (!s) return; s.classList.add('on');
        if (play && !play.one) follow(s);                              // 전체 듣기: 읽는 문장 상자가 화면 밖이면 화면이 같이 내려감
      }
      function follow(s) {
        try {
          const vr = v.getBoundingClientRect(), r = s.getBoundingClientRect(), top = vr.top + 12, bot = vr.bottom - 24;
          if (r.top >= top && r.bottom <= bot) return;
          const want = v.scrollTop + (r.top - vr.top) - Math.max(16, (vr.height - r.height) * 0.3);
          v.scrollTo({ top: Math.max(0, want), behavior: 'smooth' });
        } catch (e) { /* 무시 */ }
      }
      function stopRead() {
        if (!play) return;
        play.alive = false; play = null;
        try { AudioHub.voiceReset(); } catch (e) { /* 무시 */ }
        if (!v) return;
        v.querySelectorAll('.en-s.on').forEach((s) => s.classList.remove('on'));
        const btn = v.querySelector('.en-spk'); if (btn) { btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); }
      }
      function word(w) {
        const si = w.dataset.s === 't' ? 't' : +w.dataset.s, t = toks(A, si)[+w.dataset.x]; if (!t) return;
        stopRead();
        v.querySelectorAll('.en-w.on').forEach((x) => x.classList.remove('on')); w.classList.add('on');
        const e = look(A, t.k);
        const xi = +w.dataset.x, T = toks(A, si); let i0 = xi, i1 = xi;      // 한국어: 조사·어미만 누르면 소리가 어색하니 그 어절 전체를 읽음
        if (C.eojeol) { while (i0 > 0 && T[i0 - 1].k) i0--; while (i1 < T.length - 1 && T[i1 + 1].k) i1++; }
        const spoken = kanaOf(T.slice(i0, i1 + 1).map((x) => x.t).join(''), e && e.rd);
        studyEv('right', K + '-word', K + '-word:' + t.k);
        try { AudioHub.voiceReset(); } catch (er) { /* 무시 */ }
        sayWord(spoken);
        openPop(w, t.t, e, spoken);
      }
      function openPop(w, surface, e, spoken) {
        closePop(true);
        const keep = v.scrollTop;
        const it = e ? { w: surface, p: e.rd && e.rd !== surface ? e.rd : '', k: e.mean, a: A.id, t: A.title } : null;
        const saved = it && Voc.has(it);
        const p = el('div', 'en-pop hk-pop', `<div class="en-pop-in" role="dialog" aria-label="${X(surface)}">
            <div class="en-ph"><b class="en-pw" lang="${C.textLang}">${X(surface)}</b>${it && it.p ? `<span class="en-pl hk-py" lang="${C.readLang}">${X(it.p)}</span>` : ''}<button class="en-pspk" type="button" aria-label="Listen">${IC.spk}</button></div>
            ${e && e.mean ? `<p class="en-pd${C.trLang === 'ko' ? ' ko' : ''}" lang="${C.trLang}">${X(e.mean)}</p>` : ''}
            ${it ? `<button class="en-psave${saved ? ' on' : ''}" type="button" aria-pressed="${saved}"><span class="a">${IC.plus}Save</span><span class="b">${IC.check}Saved</span></button>` : ''}</div>`);
        const out = (ev) => {
          if (!pop || pop.el !== p) return;
          const t = ev.target;
          if (p.contains(t) || (t.closest && (t.closest('.en-w') || t.closest('#btnBack')))) return;
          shut = Date.now(); closePop();
        };
        document.addEventListener('pointerdown', out, true);
        pop = { el: p, w, keep, out };
        p.querySelector('.en-pspk').addEventListener('click', () => { try { AudioHub.voiceReset(); } catch (er) { /* 무시 */ } sayWord(spoken || surface); });
        const sv = p.querySelector('.en-psave');
        if (sv) sv.addEventListener('click', () => {
          Sound.tap();
          if (Voc.has(it)) { Voc.del(it); sv.classList.remove('on'); sv.setAttribute('aria-pressed', 'false'); return; }
          if (Voc.add(Object.assign({}, it, { at: today() }))) studyEv('right', K + '-save', K + '-save:' + Voc.key(it)); sv.classList.add('on', 'pop'); sv.setAttribute('aria-pressed', 'true');
        });
        document.body.appendChild(p);
        Shell.esc(() => { if (!pop) return false; closePop(); return true; });
        requestAnimationFrame(() => {
          if (!pop || pop.el !== p) return;
          const card = p.querySelector('.en-pop-in').getBoundingClientRect(), r = w.getBoundingClientRect();
          if (r.bottom > card.top - 12) v.scrollTop += r.bottom - card.top + 24;
        });
      }
      function closePop(quick) {
        if (!pop) return;
        const P = pop; pop = null;
        P.w.classList.remove('on'); document.removeEventListener('pointerdown', P.out, true);
        if (v && v.scrollTop !== P.keep) v.scrollTop = P.keep;
        Shell.esc(null);
        if (quick) { P.el.remove(); return; }
        P.el.classList.add('out'); setTimeout(() => P.el.remove(), 180);
      }
      function unmount() { if (unseen) unseen(); unseen = null; live = false; stopRead(); closePop(true); v = null; }
      return { id: K + '-read', mount, unmount };
    })();

    /* ───────── 화면: My Vocabulary (중국어) ───────── */
    const Vocab = {
      id: K + '-voc',
      mount(v) {
        Shell.title('My Vocabulary'); Shell.back(() => Shell.go(vocFrom ? (isFolk(vocFrom) ? Folk : List) : Levels, vocFrom || undefined)); Sound.song('calm');
        v.classList.add('scroll');
        const L = Voc.all(), wrap = el('section', 'en-voc hk-voc');
        if (!L.length) wrap.innerHTML = `<div class="en-empty">${IC.mark}<p>No saved words</p></div>`;
        L.forEach((o, i) => {
          const c = el('div', 'en-vw', `<div class="en-vh"><b lang="${C.textLang}">${X(o.w)}</b>${o.p ? `<span class="en-pl hk-py" lang="${C.readLang}">${X(o.p)}</span>` : ''}<button class="en-pspk" type="button" aria-label="Listen">${IC.spk}</button><button class="en-vdel on" type="button" aria-label="Remove">${IC.markOn}</button></div>
            ${o.k ? `<p class="en-pd${C.trLang === 'ko' ? ' ko' : ''}" lang="${C.trLang}">${X(o.k)}</p>` : ''}
            <button class="en-vsrc" type="button"><span lang="${C.textLang}">${X(o.t || '')}</span><small>${X(labelOf(lvOf(o.a)))} · ${X(longDate(o.at))}</small></button>`);
          c.style.setProperty('--i', Math.min(i, 12));
          c.querySelector('.en-pspk').addEventListener('click', () => { try { AudioHub.voiceReset(); } catch (e) { /* 무시 */ } sayWord(kanaOf(o.w, o.p)); studyEv('right', K + '-voc', K + '-voc:' + Voc.key(o)); });
          c.querySelector('.en-vdel').addEventListener('click', () => { Sound.tap(); Voc.del(o); c.classList.add('gone'); setTimeout(() => { c.remove(); if (!wrap.querySelector('.en-vw')) Shell.reload(); }, 220); });
          c.querySelector('.en-vsrc').addEventListener('click', () => { Sound.tap(); readFrom = 'voc'; vocTop = v.scrollTop; Shell.go(Read, o.a); });
          wrap.appendChild(c);
        });
        v.appendChild(wrap);
        if (vocBack) { const y = vocTop; v.dataset.keepScroll = '1'; requestAnimationFrame(() => { v.scrollTop = y; requestAnimationFrame(() => { delete v.dataset.keepScroll; }); }); }
        vocBack = false;
      },
    };

    /* ───────── 화면: Shadowing (영어와 같음 · 기기 안에서 말했는지만 봄) ───────── */
    const Shadow = (() => {
      const MSG = { silence: 'No speech', noise: 'Only noise', short: 'Say the whole sentence', mismatch: 'Try this sentence', partial: 'Some words were missing', not_allowed: 'Allow the microphone', no_mic: 'No microphone', net: 'Check the connection' };
      let v = null, G = null;
      const M = () => En.Mic, H = () => En.Hear;
      const lvC = (n) => (n >= 85 ? 'a' : n >= 70 ? 'b' : n >= 50 ? 'c' : 'd');
      function mount(view, id) {
        v = view; G = null;
        Shell.back(() => Shell.go(Read, id)); Sound.song('calm');
        loading_(v, lvOf(id), () => {
          const a = byId.get(id); if (!a) { Shell.go(Levels); return; }
          Shell.title('Shadowing');
          G = { a, i: 0, tok: 0, ph: 'intro', ok: [], timer: 0 };
          v.innerHTML = `<section class="en-sh hk-sh" data-ph="intro">
            <div class="sw2-top"><div class="sw2-prog"><i></i></div><span class="sw2-n"></span></div>
            <div class="en-sh-mid"><p class="en-sh-s" lang="${C.textLang}"></p><p class="en-sh-st" role="status" aria-live="polite"></p><div class="en-sh-res" hidden></div></div>
            <div class="en-sh-ctl"><button class="icon-btn en-sh-again" type="button" aria-label="Listen again">${IC.spk}</button>
              <button class="sw3-mic en-sh-mic" type="button" aria-label="Microphone"><span class="sw2-ring"></span><span class="sw3-mb">${IC.mic}</span></button>
              <button class="icon-btn en-sh-skip" type="button" aria-label="Next sentence">${IC.next}</button></div>
            <div class="en-sh-wave" aria-hidden="true"><span class="sw3-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div>
            <div class="en-sh-intro"><p class="en-sh-t" lang="${C.textLang}">${X(a.title)}</p><button class="cta en-sh-start" type="button">Start</button></div>
            <div class="en-sh-done" hidden></div></section>`;
          const q = (s) => v.querySelector(s);
          G.E = { root: q('.en-sh'), s: q('.en-sh-s'), st: q('.en-sh-st'), res: q('.en-sh-res'), bar: q('.sw2-prog i'), n: q('.sw2-n'), mic: q('.en-sh-mic'), wave: q('.en-sh-wave'), done: q('.en-sh-done') }; G.got = [];
          try { AudioHub.solo(true); } catch (e) { /* 무시 */ }
          q('.en-sh-start').addEventListener('click', () => { Sound.tap(); M().ready().catch(() => {}); sentence(); });
          q('.en-sh-again').addEventListener('click', () => { Sound.tap(); if (G.ph === 'rec') abortRec(); sentence(true); });
          q('.en-sh-skip').addEventListener('click', () => { Sound.tap(); if (G.ph === 'rec') abortRec(); next(); });
          G.E.mic.addEventListener('click', () => {
            if (G.ph === 'rec') { G.stopNow = true; if (G.hear) H().stop(); return; }
            if (G.ph === 'retry' || G.ph === 'result' || G.ph === 'ready') { Sound.tap(); clearTimeout(G.timer); turn(); }
          });
          paint();
        });
      }
      const phase = (p) => { G.ph = p; G.E.root.dataset.ph = p; };
      /* 말한 것 ↔ 원문. 일본어는 한자 낱말을 읽기(가나)로 바꾼 원문과도 맞춰 보고 더 높은 쪽 (인식기가 가나로 적는 경우) */
      function judgeSaid(a, si, alts) {
        const surf = text(a, si), j1 = H().judge(C.voice, surf, alts);
        if (C.voice !== 'ja') return j1;
        const tk = toks(a, si), rd = tk.map((x) => (x.k && /[\u4e00-\u9fff]/.test(x.t) ? ((look(a, x.k) || {}).rd || x.t) : x.t)), j2 = H().judge('ja', rd.join(''), alts);
        if (j1.sc >= j2.sc) return j1;
        let k = 0; const html = tk.map((x, i) => { const n = H().unitsOf('ja', rd[i]).length; let miss = false; for (let q = 0; q < n; q++) if (!j2.hit.has(k++)) miss = true; return n && miss ? `<span class="en-bad">${X(x.t)}</span>` : X(x.t); }).join('');
        return { sc: j2.sc, hit: j2.hit, html };
      }
      /* 300단계: 위 숫자·막대 = 실제로 마친 문장 수 (다시 해도 한 번 · 건너뛴 문장은 빼고) */
      function prog() { window.__shT = { G, prog };      /* 확인용 */ const N = G.a.s.length, D = G.a.s.filter((_, k) => G.ok[k]).length; G.E.n.textContent = `${D} / ${N}`; G.E.bar.style.width = (N ? D / N * 100 : 0) + '%'; window.__shProg = [D, N]; }
      function paint() { prog(); G.E.s.innerHTML = sentHTML(G.a, G.i); G.E.res.hidden = true; G.E.res.innerHTML = ''; }
      async function sentence(again) {
        clearTimeout(G.timer); const me = ++G.tok;
        try { AudioHub.voiceReset(); } catch (e) { /* 무시 */ }
        paint();
        phase('listen'); G.E.st.innerHTML = IC.spk;
        const r = await say(text(G.a, G.i), K + '-sh:' + G.a.id + ':' + G.i + ':' + me);
        if (!G || me !== G.tok || r === 'cut') return;
        await wait(again ? 200 : 260);
        if (!G || me !== G.tok) return;
        turn();
      }
      async function turn() {
        const me = ++G.tok, s = text(G.a, G.i);
        G.E.s.innerHTML = sentHTML(G.a, G.i); G.E.res.hidden = true;
        phase('rec'); G.E.st.textContent = 'Your turn'; G.stopNow = false;
        const syl = sylCount(s), maxSec = Math.min(20, 4 + syl * 0.45);
        if (H() && H().ok()) {                                          // 무료 말하기 확인: 기기 음성 인식 → 원문과 글자(음절) 단위로 맞춤
          G.hear = true;
          const r = await H().listen(C.voice, (on) => { if (G && me === G.tok) G.E.wave.classList.toggle('voice', on); }, (maxSec + 2) * 1000);
          if (!G || me !== G.tok) return;
          G.E.wave.classList.remove('voice');
          if (r.err) { if (r.err === 'aborted') return; if (r.err === 'unsupported') { turn(); return; } retry(r.err); return; }
          const j = judgeSaid(G.a, G.i, r.alts); window['__' + K + 'Heard'] = j;
          if (j.sc < 30) { retry('mismatch'); return; }
          result({ kind: j.sc >= 70 ? 'ok' : 'partial', acc: j.sc, hit: j.hit, html: j.html });
          return;
        }
        let heard = 0, quiet = 0, t = 0, floor = null;
        try {
          await M().start((rms, dt) => {
            if (!G || me !== G.tok) return;
            t += dt;
            if (floor == null || (t < 0.35 && rms < floor)) floor = rms;
            const on = rms > Math.max((floor || 0) * 3.2, 0.012);
            G.E.wave.classList.toggle('voice', on);
            if (on) { heard += dt; quiet = 0; } else quiet += dt;
            if (G.stopNow || t > maxSec || (heard > 0.35 && quiet > 1.1) || (heard < 0.1 && t > 6)) { G.stopNow = false; finishRec(me); }
          });
        } catch (e) {
          if (!G || me !== G.tok) return;
          retry(e.code || 'no_mic');
        }
      }
      function abortRec() { try { H().abort(); } catch (e) { /* 무시 */ } if (M().on) M().stop(); G.tok++; G.E.wave.classList.remove('voice'); }
      async function finishRec(me) {
        if (!M().on) return;
        const { pcm, rate } = M().stop(); G.E.wave.classList.remove('voice');
        phase('wait'); G.E.st.textContent = '…';
        const x = En.to16k(pcm, rate);
        await wait(30);
        const m = En.analyze(x, sylCount(text(G.a, G.i))); window['__' + K + 'Last'] = m;
        if (!G || me !== G.tok) return;
        if (m.kind !== 'ok') { retry(m.kind); return; }
        result();
      }
      function retry(kind) {
        phase('retry'); Sound.pop ? Sound.pop() : Sound.tap();
        G.E.st.textContent = MSG[kind] || MSG.silence;
      }
      function result(sc) {
        phase('result');
        const valid = !sc || sc.kind === 'ok';
        if (sc) {                                                       // 정확도 + 못 맞힌 글자(음절)만 칠하기
          const prev = G.got[G.i]; if (prev == null || sc.acc > prev) G.got[G.i] = sc.acc;
          G.E.s.innerHTML = sc.html || H().markHTML(C.voice, text(G.a, G.i), sc.hit, X);
          G.E.st.textContent = sc.kind === 'partial' ? MSG.partial : '';
          G.E.res.innerHTML = `<div class="en-sc lv-${lvC(sc.acc)}"><span>Accuracy</span><b>${sc.acc}</b></div>`; G.E.res.hidden = false;
        } else G.E.st.innerHTML = `<i class="en-ok">${IC.check}</i>`;
        if (!valid) { (Sound.pop || Sound.tap).call(Sound); phase('retry'); return; }      // 점수가 낮음: 마이크를 다시 누르거나 다음으로
        G.ok[G.i] = true; prog();
        studyEv('right', K + '-shadow-s', K + '-sh:' + G.a.id + ':' + G.i);
        try { Cheer.hit({ game: K + '-shadow', app: C.voice }); } catch (e) { /* 무시 */ }
        (Sound.success || Sound.chime || (() => {})).call(Sound);
        const me = G.tok; G.timer = setTimeout(() => { if (G && me === G.tok && G.ph === 'result') next(); }, sc ? 2200 : 1300);
      }
      function next() {
        clearTimeout(G.timer); G.tok++;
        try { AudioHub.voiceReset(); } catch (e) { /* 무시 */ }
        if (G.i + 1 >= G.a.s.length) { finish(); return; }
        G.i++; sentence();
      }
      function finish() {
        phase('done'); prog();
        const a = G.a, N = a.s.length, all = G.ok.filter(Boolean).length === N;
        let paid = false;
        if (all) {
          studyEv('done', K + '-shadow', K + '-shd:' + a.id);
          const had = shadOf(a);
          kvSet('s:' + a.id, JSON.stringify({ d: today() }));
          if (!had) { window.__coinQuiet = true; try { const r = Pet.judge(K + '-shadow:' + a.id, 'bonus', K + '-shadow', 'Shadowing', COIN); paid = !!(r && r.ok); } catch (e) { /* 무시 */ } window.__coinQuiet = false; }
        }
        let pet = '';
        try { const id = Pet.S && Pet.S.dog && Pet.S.dog.breed; if (id && typeof dogSVG === 'function') pet = `<span class="en-fin-pet">${dogSVG(id, 'happy')}</span>`; } catch (e) { pet = ''; }
        const got = G.got.filter((x) => x != null), avg = got.length ? Math.round(got.reduce((a2, b2) => a2 + b2, 0) / got.length) : null;
        G.E.done.innerHTML = `${pet}<h2>Done!</h2>${avg != null ? `<div class="en-avg"><div class="en-sc lv-${lvC(avg)}"><span>Average Accuracy</span><b>${avg}</b></div></div>` : ''}${all ? '' : `<p class="fin-sum">${G.ok.filter(Boolean).length} / ${N}</p>`}
          <div class="btns"><button class="cta" type="button" data-a="again">Again</button><button class="ghost" type="button" data-a="back">Back</button></div>`;
        G.E.done.hidden = false;
        G.E.done.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(Shadow, a.id));
        G.E.done.querySelector('[data-a="back"]').addEventListener('click', () => Shell.go(Read, a.id));
        try { if (paid) CoinFx.attach(G.E.done, G.E.done.querySelector('.btns'), G.E.done); CoinFx.fanfare(); } catch (e) { /* 무시 */ }
      }
      function unmount() {
        if (G) { G.tok++; clearTimeout(G.timer); }
        try { H().abort(); } catch (e) { /* 무시 */ } if (M().on) M().stop();
        M().close(); G = null; v = null;
        try { AudioHub.solo(false); AudioHub.voiceReset(); } catch (e) { /* 무시 */ }
      }
      return { id: K + '-shadow', mount, unmount };
    })();

    window['__' + K] = { load, get DATA() { return DATA; }, kv: kvGet, toks, look, text, Voc, readCount };      // 확인용
    return { Levels, List, Read, Vocab, Shadow, NewsCats, NewsList, Folk, load };
  }
  /* 세 언어 — 같은 화면 코드, 설정만 다름 */
  const Hsk = ReadKit({ key: 'hsk', dir: 'hsk', levels: [1, 2, 3, 4, 5, 6].map((n) => ({ k: String(n), pre: 'h' + n, label: 'HSK ' + n })),
    voice: 'zh', textLang: 'zh-CN', trLang: 'ko', trIcon: '가', trName: 'Korean', readLang: 'zh-Latn', wbr: true, back: () => pinyinCourse().hub,
    covers: () => ZV.catalog().then((c) => c.levels.map((L) => (L.decks[1] || L.decks[0] || {}).cover)) });
  /* 258단계: 한국어 TOPIK 1~6 — 한국어를 배우는 학생용이라 번역·뜻은 영어 */
  const Topik = ReadKit({ key: 'topik', dir: 'topik', levels: [1, 2, 3, 4, 5, 6].map((n) => ({ k: String(n), pre: 't' + n, label: 'TOPIK ' + n })),
    voice: 'ko', textLang: 'ko', trLang: 'en', trIcon: 'A', trName: 'English', readLang: 'ko', wbr: false, eojeol: true, back: () => Hub,
    art: ['책', '교실', '컴퓨터', '회사', '은행', '카메라'], folk: { levels: [{ k: 'f3', pre: 'f3', label: 'TOPIK 3' }, { k: 'f6', pre: 'f6', label: 'TOPIK 6' }], cover: 10 } });
  /* 258단계: 일본어 JLPT N5~N1 — 번역·뜻은 한국어, 한자는 읽는 법(히라가나)도 */
  const Jlpt = ReadKit({ key: 'jlpt', dir: 'jlpt', sayKana: true, levels: [5, 4, 3, 2, 1].map((n) => ({ k: 'n' + n, pre: 'n' + n, label: 'JLPT N' + n })),
    voice: 'ja', textLang: 'ja', trLang: 'ko', trIcon: '가', trName: 'Korean', readLang: 'ja', wbr: true, back: () => Ja.JaHub,
    art: ['기차', '우산', '바다', '시계', '가방'] });
  window.__kits = { Hsk, Topik, Jlpt, go: (k, scr, arg) => Shell.go(({ Hsk, Topik, Jlpt, En })[k][scr], arg) };      // 확인용
