  /* ═════════ 247단계: English — Today's Reading (읽기 · 단어 사전 · My Vocabulary · Shadowing) ═════════
     · 자료는 en/news.json 한 파일 (build/en/weeks/<주>.json + <주>.gloss.json + dict_base.json → build/en/make_en.py가 합침).
       새 주 = 파일 두 개만 더하고 다시 만들기 → 목록·최신순·전체 듣기·단어 소리·사전·단어장·섀도잉·평가·기록·코인이 그대로 붙음 (화면 코드는 안 바뀜)
     · 문장(sentences)이 원본. 본문은 문장을 이어서 보여 줌 (따로 적지 않음 → 둘이 달라질 일 없음)
     · 사전: 기사마다 그 글의 뜻(gloss) → 공통 사전(base). 'word#s2' = 그 기사 셋째 문장에서만. 사전에 없으면 뜻·품사를 지어내지 않음 (단어와 소리만)
     · 기록(계정과 같이 저장): Pet.kv 'en:r:<id>' 읽음 · 'en:s:<id>' 섀도잉 {d,p,f} · 'en:voc' 내 단어장
     · 코인: 읽기 완료(체크 또는 Go shadowing) +10 · 섀도잉의 모든 문장을 실제로 말함 +10 — 자료마다 활동별 처음 한 번만
     · 발음 평가: 기기에서 녹음 → 소리 분석(무음·소음·너무 짧음 걸러냄) → 평가 엔진(Supabase 함수 en-assess → Azure 발음 평가).
       엔진이 없거나 꺼져 있으면 점수를 보여 주지 않음 (가짜 점수 없음) */
  const En = (() => {
    const CATS = [
      ['entertainment', 'Entertainment', 'wa:b02-2', '#F3EEFF'], ['nature', 'Nature', 'wa:b07-9', '#EAF7EF'], ['culture', 'Culture', 'wa:b28-7', '#FFF2E3'],
      ['science', 'Science', 'wa:b08-9', '#EAF2FF'], ['sports', 'Sports', 'wa:b06-7', '#E6F6F5'], ['economy', 'Economy', 'wa:b14-3', '#FFF7DE'],
      ['society', 'Society', 'wa:b16-6', '#FFEFF1'], ['health', 'Health', 'wa:b19-2', '#E8F4FF'], ['politics', 'Politics', 'wa:b08-5', '#EEF2F6'], ['odd', 'Odd News', 'wa:b18-9', '#FFF0E6'],
    ];
    const CAT = new Map(CATS.map((c) => [c[0], { id: c[0], name: c[1], art: c[2], tint: c[3] }]));
    /* 분야 그림 = 이미 있는 낱말 그림 (WordArt가 그 낱말의 그림 칸을 만들어 줌) */
    const ARTW = { entertainment: { ko: '가수' }, nature: { ko: '나무' }, culture: { ko: '구경하다', en: 'to look around or sightsee' }, science: { ko: '달' }, sports: { ko: '공' },
      economy: { ko: '원' }, society: { ko: '우리' }, health: { ko: '병원', en: 'hospital' }, politics: { ko: '나라' }, odd: { ko: '왜요?' } };
    function catArt(id) { const w = Object.assign({}, ARTW[id]); try { WordArt.apply([[w]], ART, 'il'); } catch (e) { /* 무시 */ } return w.art ? artHTML(w.art) : ''; }
    const COIN = 10, COIN_READ = 10, GAP_MS = 320;      // 303단계: 다 듣기 = 10코인 · 섀도잉 = 10코인 (읽기·섀도잉 각각)
    /* 271단계: Daily Journal — 분야별 세계 최고 학술지의 최신 논문을 원문 난이도 그대로 15문장으로 요약 (매일 아침 GitHub news/journal → en/journal.json)
       다 들으면 10코인 · 섀도잉도 10코인 · 읽기 화면·낱말 카드·번역·섀도잉은 Daily News와 같음 */
    const COIN_J = 10, J_LIVE = 'https://raw.githubusercontent.com/jjyoung711/lingopet/main/en/journal.json', J_DATA = 'en/journal.json';
    const FIELDS = [['politics', 'Politics', '#5B6CF0'], ['economics', 'Economics', '#E0A21B'], ['society', 'Society', '#E0607E'], ['science', 'Science', '#2E9BDB'],
      ['health', 'Health', '#2FB37E'], ['humanities', 'Humanities', '#8B5CF6'], ['arts', 'Arts', '#F06A3C'], ['language', 'Language', '#14A3A3']];
    const FIELD = new Map(FIELDS.map((f) => [f[0], { id: f[0], name: f[1], c: f[2] }]));
    const isJ = (id) => /^j-/.test(String(id || ''));
    const coinOf = (a) => (a && a.kind === 'journal' ? COIN_J : COIN);
    let JD = null, jLoading = null;
    function loadJ() {
      if (JD) return Promise.resolve(JD);
      const get = (u, ms) => { const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, t = ac ? setTimeout(() => ac.abort(), ms) : 0;
        return fetch(u, Object.assign({ cache: 'no-cache' }, ac ? { signal: ac.signal } : {})).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).finally(() => clearTimeout(t)); };
      const good = (j) => { if (!j || !Array.isArray(j.days)) throw new Error('empty'); return j; };
      if (!jLoading) jLoading = get(J_LIVE, 6000).then(good).catch(() => get(J_DATA, 15000).then(good))
        .then((j) => { const list = []; j.days.forEach((d) => (d.articles || []).forEach((a) => { if (a && a.id && Array.isArray(a.sentences) && a.sentences.length) list.push(Object.assign({ kind: 'journal', day: d.day }, a)); }));
          list.sort((x, y) => String(y.day || '').localeCompare(String(x.day || '')) || FIELDS.findIndex((f) => f[0] === x.field) - FIELDS.findIndex((f) => f[0] === y.field));
          JD = { list, byId: new Map(list.map((a) => [a.id, a])) }; return JD; }).catch((e) => { jLoading = null; throw e; });
      return jLoading;
    }
    const getA = (id) => (isJ(id) ? JD && JD.byId.get(id) : D && D.byId.get(id));
    const DATA_URL = 'en/news.json';
    /* 257단계: 매일 아침 새 기사 10개가 GitHub 저장소(news/days → en/news.json)에 올라감 — 앱은 그 최신 파일을 먼저 받고, 안 되면 앱에 든 파일 */
    const LIVE_URL = 'https://raw.githubusercontent.com/jjyoung711/lingopet/main/en/news.json';
    const EVAL_URL = 'https://adswurfrdfyvkktdxgoo.supabase.co/functions/v1/en-assess', EVAL_KEY = 'sb_publishable_IHh7-T02JcP-I2s1k5eP8w_FK9Oo_Zl';
    const X = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const svg = (p, extra) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra || ''}>${p}</svg>`;
    const IC = {
      spk: svg('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
      stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2.4" fill="currentColor"/></svg>',
      mic: svg('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
      check: svg('<path d="M5 12.5l4.2 4.2L19 7"/>', ' stroke-width="2.8"'),
      chev: svg('<path d="M9 5l7 7-7 7"/>', ' stroke-width="2.6"'),
      arrow: svg('<path d="M5 12h13M13 6l6 6-6 6"/>'),
      bulb: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>', ' stroke-width="2.2"'),
      again: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>', ' stroke-width="2.4"'),
      next: svg('<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>', ' stroke-width="2.6"'),
      mark: svg('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>'),
      markOn: svg('<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z" fill="currentColor"/>'),
      plus: svg('<path d="M12 5v14M5 12h14"/>', ' stroke-width="2.6"'),
    };
    const kvGet = (k) => { try { return Pet.kv.get('en:' + k); } catch (e) { return null; } };
    const kvSet = (k, v) => { try { Pet.kv.set('en:' + k, v); } catch (e) { /* 무시 */ } };
    const kvJson = (k, d) => { try { const v = kvGet(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
    const today = () => { const d = new Date(typeof Pet !== 'undefined' && Pet.now ? Pet.now() : Date.now()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    /* 253단계: 영어 퀘스트가 듣는 공부 신호 — 같은 날 같은 것(같은 문장·낱말)은 한 번만 셈 */
    const evSeen = new Set();
    const studyEv = (k, game, key) => { const id = today() + '|' + key; if (evSeen.has(id)) return; evSeen.add(id); try { Pet.studyEv({ k, game, evt: key }); } catch (e) { /* 무시 */ } };
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const longDate = (iso) => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || ''); return m ? `${MONTHS[+m[2] - 1]} ${+m[3]}, ${m[1]}` : ''; };
    const dateOf = (a) => (a.dateText ? a.dateText + ', ' + String(a.date || '').slice(0, 4) : longDate(a.date));

    /* ───────── 자료 ───────── */
    let D = null, loading = null;
    function load() {
      if (D) return Promise.resolve(D);
      const get = (u, ms) => { const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, t = ac ? setTimeout(() => ac.abort(), ms) : 0;
        return fetch(u, ac ? { signal: ac.signal } : undefined).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).finally(() => clearTimeout(t)); };
      const good = (j) => { if (!j || !Array.isArray(j.weeks) || !j.weeks.length) throw new Error('empty'); return j; };
      if (!loading) loading = get(LIVE_URL, 6000).then(good).catch(() => get(DATA_URL, 15000).then(good))
        .then((j) => { D = prep(j); return D; }).catch((e) => { loading = null; throw e; });
      return loading;
    }
    function prep(j) {
      const list = [];
      (j.weeks || []).forEach((w) => (w.articles || []).concat(w.levels || []).forEach((a) => { if (a && a.id && Array.isArray(a.sentences) && a.sentences.length) list.push(Object.assign({ week: w.week }, a, { lv: +a.lv || 3 })); }));      // 263단계: 같은 기사의 레벨 1·2 (w.levels)
      list.sort((x, y) => String(y.date || '').localeCompare(String(x.date || '')) || String(y.week || '').localeCompare(String(x.week || '')) || String(x.id).localeCompare(String(y.id)));
      return { base: j.base || {}, list, byId: new Map(list.map((a) => [a.id, a])) };
    }
    const inCat = (cat) => (D ? D.list.filter((a) => a.cat === cat && a.lv === 3) : []);      // By Genre = TOEFL(레벨 3)만
    const inLv = (L) => (D ? D.list.filter((a) => a.lv === L) : []);
    const readOf = (a) => !!kvGet('r:' + a.id);
    const shadOf = (a) => kvJson('s:' + a.id, null);
    /* 295단계: 목록의 체크 = 끝까지 읽음(마지막 문장이 보이고 15초) · 다 들음 · 섀도잉 중 하나 — 코인(다 들음)과는 따로. 안 읽은 글은 → (첫 글은 살짝 움직임) */
    const seenOf = (a) => readOf(a) || !!kvGet('v:' + a.id) || !!shadOf(a);
    const nudge = (box, sel) => { const n = box.querySelector(sel); if (n) n.classList.add('next'); };
    /* 295단계: 표시 하나 — → 안 읽음 · ✓ 읽음 · 🎤 섀도잉까지 (한·중·일 읽기와 같음) */
    const markEn = (a) => { const sh = !!shadOf(a), r = sh || seenOf(a); return `<i class="en-mk ${sh ? 's on' : r ? 'r on' : 'r todo'}" role="img" aria-label="${sh ? 'Shadowing done' : r ? 'Read' : 'Not read'}">${sh ? IC.mic : r ? IC.check : IC.arrow}</i>`; };
    /* 300단계: 다 들으면 받을 10코인이 남은 글 (글마다 한 번 · 이미 받은 글은 안 보임) */
    const coinTag = (a) => (readOf(a) ? '' : `<i class="rd-coin" role="img" aria-label="${COIN_READ} coins"><i></i>${COIN_READ}</i>`);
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

    /* ───────── 낱말 나누기 · 사전 찾기 (make_en.py가 같은 규칙으로 빠진 말이 없는지 확인함) ───────── */
    const WORD = /[$€£]?\d+(?:,\d{3})*(?:\.\d+)?(?:[–-]\d+)?(?:st|nd|rd|th)?|[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[’'][A-Za-zÀ-ÖØ-öø-ÿ]+)*(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*/g;
    const norm = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'");
    function toks(a, si) {                                            // → [{ t, k? }] : k가 있으면 누를 수 있는 낱말(또는 구)
      if (!a._t) a._t = [];
      if (a._t[si]) return a._t[si];
      const s = a.sentences[si], ws = [], out = []; let m, last = 0;
      WORD.lastIndex = 0;
      while ((m = WORD.exec(s))) ws.push({ i: m.index, j: m.index + m[0].length, k: norm(m[0]) });
      const ph = (a.phrases || []).map((p) => norm(p).split(/\s+/));
      for (let i = 0; i < ws.length;) {
        let n = 1, key = ws[i].k;
        for (const p of ph) if (p.length > n && p.every((x, q) => ws[i + q] && ws[i + q].k === x)) { n = p.length; key = p.join(' '); }
        const g = { i: ws[i].i, j: ws[i + n - 1].j, k: key };
        if (g.i > last) out.push({ t: s.slice(last, g.i) });
        out.push({ t: s.slice(g.i, g.j), k: g.k }); last = g.j; i += n;
      }
      if (last < s.length) out.push({ t: s.slice(last) });
      return (a._t[si] = out);
    }
    function look(a, k, si) {
      const G = a.gloss || {}, B = (D && D.base) || {};
      const pick = (x) => G[x + '#s' + si] || G[x] || B[x + '#s' + si] || B[x] || null;
      let e = pick(k), poss = false;
      if (!e && /'s$/.test(k)) { e = pick(k.slice(0, -2)); poss = !!e; }
      if (!e || !e[1]) return null;
      return { lem: e[0] || (poss ? k.slice(0, -2) : ''), pos: e[1], def: e[2] || '', ex: e[3] || '', say: e[4] || '', ko: e[5] || '' };
    }
    const speech = (a, si) => toks(a, si).map((x) => { if (!x.k) return x.t; const e = look(a, x.k, si); return e && e.say ? e.say : x.t; }).join('');
    /* 254단계: 문장 하나 = 네모 상자 하나 — 상자의 빈 곳을 누르면 그 문장을 읽음 (낱말은 낱말만) · 오른쪽 아래 끝에 '가'(번역) + 연한 스피커 */
    const bodyHTML = (a) => a.sentences.map((s, si) => `<span class="en-s" data-i="${si}">${toks(a, si).map((x, xi) => (x.k ? `<span class="en-w" data-s="${si}" data-x="${xi}">${X(x.t)}</span>` : X(x.t))).join('')}${a.ko && a.ko[si] ? `<span class="en-ko" lang="ko" hidden>${X(a.ko[si])}</span>` : ''}<span class="en-acts">${a.ko && a.ko[si] ? `<button class="en-tr" type="button" data-i="${si}" aria-label="Korean translation" aria-expanded="false"><span lang="ko">가</span></button>` : ''}<button class="en-sspk" type="button" data-i="${si}" aria-label="Listen to this sentence">${IC.spk}</button></span></span>`).join(' ');      // 248단계: 문장 끝 작은 스피커 = 그 문장만 듣기 · '가' = 그 문장의 한국어 번역 보기

    /* ───────── 내 단어장 ───────── */
    const Voc = {
      all() { const v = kvJson('voc', []); return Array.isArray(v) ? v : []; },
      key: (o) => norm(o.l || o.w) + '|' + norm(o.d || ''),
      has(o) { const k = this.key(o); return this.all().some((x) => this.key(x) === k); },
      add(o) { const L = this.all(); if (L.some((x) => this.key(x) === this.key(o))) return false; L.unshift(o); kvSet('voc', JSON.stringify(L.slice(0, 2000))); return true; },
      del(o) { const k = this.key(o), L = this.all().filter((x) => this.key(x) !== k); kvSet('voc', JSON.stringify(L)); },
    };

    /* ───────── 코인 · 기록 ───────── */
    function markRead(a) {
      if (readOf(a)) return false;
      kvSet('r:' + a.id, today());
      try { Pet.judge('en-read:' + a.id, 'bonus', 'en-read', a.kind === 'journal' ? 'Journal' : 'Reading', COIN_READ); } catch (e) { /* 무시 */ }      // 모든 문장을 다 들으면 10코인 (글마다 한 번)
      try { Sound.coinDing ? Sound.coinDing(0) : Sound.chime(); } catch (e) { /* 무시 */ }
      return true;
    }
    const sayWord = (text) => { try { return AudioHub.say({ text, lang: 'en', key: 'en-word:' + text }); } catch (e) { return Promise.resolve(false); } };

    /* ───────── 화면: English (Today's Reading) ───────── */
    /* ───────── 263단계: English 첫 화면 = By Level · By Genre ───────── */
    const LEVELS = [[1, 'Level 1', 'Middle School', '#3FB68B'], [2, 'Level 2', 'CSAT', '#F2A93B'], [3, 'Level 3', 'TOEFL', '#7B5CE6']];
    const Home = {
      id: 'en-home',
      mount(v) {
        Shell.title('English'); Shell.back(() => Shell.go(LangPick)); Sound.song('calm');
        v.classList.add('scroll');
        const n = Voc.all().length;
        /* 269단계: 한·일·중 공부 홈과 같은 모양 (제목 줄 없이 카드 세 장 · 같은 › 표시) — 단어장은 세 번째 카드 */
        const wrap = el('section', 'hub en-by', `<button class="tile-card hub-card en-by-lv" type="button" style="--i:0"><span class="hb-big">${svg('<path d="M5 19v-5M12 19V10M19 19V5"/>', ' stroke-width="3.2"')}</span><span class="tx"><b>By Level</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card hub-card en-by-cat" type="button" style="--i:1"><span class="hb-big">${svg('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>', ' stroke-width="2.4"')}</span><span class="tx"><b>By Genre</b></span><span class="go">${ICON.go}</span></button>
`);
        /* 275단계: Journal은 By Level의 Level 4, My Vocabulary는 제목 줄 오른쪽 아이콘 · 278단계: 세 번째 카드 By Exam (TOEIC) */
        { const vb = el('button', 'icon-btn en-voc-tool', `${IC.markOn}${n ? `<span class="en-voc-n">${n}</span>` : ''}`); vb.type = 'button'; vb.setAttribute('aria-label', 'My Vocabulary' + (n ? ', ' + n + ' words' : '')); vb.title = 'My Vocabulary';
          vb.addEventListener('click', () => { Sound.tap(); Shell.go(Vocab); }); Shell.tools(vb); }
        loadJ().catch(() => {});
        wrap.querySelector('.en-by-lv').addEventListener('click', () => { Sound.tap(); Shell.go(Levels); });
        wrap.querySelector('.en-by-cat').addEventListener('click', () => { Sound.tap(); Shell.go(Genres); });
        /* 307단계: By Exam(TOEIC)은 공부 첫 화면의 Exam → 토익으로 옮김 */
        try { this.off = typeof hubFoot === 'function' ? hubFoot(wrap, true) : null; } catch (e) { this.off = null; }
        v.appendChild(wrap);
        load().catch(() => {});                                       // 미리 받아 둠
      },
      unmount() { if (this.off) this.off(); this.off = null; },
    };
    /* By Level: 레벨 1·2·3 (세로 한 줄 — 읽기 급수 화면과 같은 모양) */
    const Levels = {
      id: 'en-levels',
      mount(v) {
        Shell.title('By Level'); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = el('section', 'hk-levels en-lvs', '<ul class="hk-rows hk-lvs"></ul>'), ul = wrap.querySelector('ul');
        LEVELS.forEach(([L, name, sub, c], i) => {
          const li = el('li'), b = el('button', 'hk-row hk-lv', `<span class="hk-lth en-lvn" style="--tint:${c}">${L}</span><span class="hk-ll">${name}<small>${sub}</small></span><i class="hk-mk" aria-hidden="true">${IC.chev}</i>`);
          b.type = 'button'; b.style.setProperty('--i', i);
          b.addEventListener('click', () => { Sound.tap(); Shell.go(LvList, L); });
          li.appendChild(b); ul.appendChild(li);
        });
        { const li = el('li'), b = el('button', 'hk-row hk-lv en-lv-jr', `<span class="hk-lth en-lvn" style="--tint:#2E6FD6">4</span><span class="hk-ll">Level 4<small>Journal</small></span><i class="hk-mk" aria-hidden="true">${IC.chev}</i>`);      // 275단계: Journal = 마지막 레벨
          b.type = 'button'; b.style.setProperty('--i', LEVELS.length);
          b.addEventListener('click', () => { Sound.tap(); Shell.go(JList, null); });
          li.appendChild(b); ul.appendChild(li); loadJ().catch(() => {}); }
        v.appendChild(wrap);
        load().catch(() => {});
      },
    };
    const Genres = {
      id: 'en-genres',
      mount(v) {
        Shell.title('By Genre'); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = el('section', 'toc en-home', `<div class="toc-grid en-cats"></div>`), grid = wrap.querySelector('.en-cats');      // 249단계: My Vocabulary = 제목 줄 오른쪽 끝 (누르기 쉽게)
        CATS.forEach(([id, name, art, tint], i) => {
          const c = el('button', 'tile-card toc-card en-cat', `<div class="toc-art"><div class="thumb">${catArt(id)}</div></div><div class="toc-cap"><b>${name}</b></div>`);
          c.type = 'button'; c.dataset.cat = id; c.style.setProperty('--tint', tint); c.style.setProperty('--i', i);
          c.addEventListener('click', () => { Sound.tap(); Shell.go(List, id); });
          grid.appendChild(c);
        });
        v.appendChild(wrap);
        /* 252단계: 분야 10개(2줄 × 5칸)가 스크롤 없이 한 화면에 — 남은 높이를 5줄로 나눠 그림 높이를 정함 */
        const fit = () => {
          if (!grid.isConnected) return;
          const c = grid.querySelector('.en-cat'), cap = c && c.querySelector('.toc-cap'); if (!cap) return;
          const top = grid.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop;
          const gap = parseFloat(getComputedStyle(grid).rowGap) || 10, rows = Math.ceil(CATS.length / 2);
          const pb = (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) + 2;      // 263단계: 아래 여백까지 넣어 계산 (위아래로 끌리지 않게)
          const art = Math.floor((v.clientHeight - top - pb - gap * (rows - 1)) / rows - cap.offsetHeight);
          grid.style.setProperty('--en-art', Math.max(52, Math.min(c.offsetWidth, art)) + 'px');
        };
        fit(); requestAnimationFrame(fit);
        addEventListener('resize', fit); this.unfit = () => removeEventListener('resize', fit);
        load().catch(() => {});                                       // 미리 받아 둠 (목록을 열 때 바로)
      },
      unmount() { if (this.unfit) this.unfit(); this.unfit = null; },
    };

    /* 받는 중·실패 화면 (한 곳에서) */
    const loadingJ_ = (v, then) => loading_(v, then, true);
    function loading_(v, then, j) {
      const box = el('div', 'en-load', '<span class="en-dot"></span>');
      v.appendChild(box);
      (j ? loadJ() : load()).then(() => { box.remove(); then(); }).catch(() => {
        box.innerHTML = `<button class="ghost en-retry" type="button">${IC.again}Retry</button>`;
        box.querySelector('button').addEventListener('click', () => { Sound.tap(); Shell.reload(); });
      });
    }

    /* ───────── 화면: 분야별 읽기 목록 (최신이 위) ───────── */
    const List = {
      id: 'en-list',
      mount(v, cat) {
        const C = CAT.get(cat) || CATS[0];
        Shell.title(C.name || 'Reading'); Shell.back(() => Shell.go(Genres)); Sound.song('calm');
        v.classList.add('scroll');
        loading_(v, () => {
          const wrap = el('section', 'en-list');
          inCat(cat).forEach((a, i) => {
            const s = shadOf(a), r = seenOf(a);
            const b = el('button', 'en-item', `<span class="tx"><b>${X(a.title)}</b><small>${X(dateOf(a))}</small></span>
              <span class="en-marks">${coinTag(a)}${markEn(a)}</span>`);
            b.type = 'button'; b.dataset.id = a.id; b.style.setProperty('--i', Math.min(i, 12));
            b.addEventListener('click', () => { Sound.tap(); readFrom = null; fromLv = 0; Shell.go(Read, a.id); });
            wrap.appendChild(b);
          });
          nudge(wrap, '.en-mk.r.todo');
          v.appendChild(wrap);
        });
      },
    };

    /* 263단계: 한 레벨의 읽기 목록 — 분야 상관없이 최신이 위 */
    let fromLv = 0;
    const LvList = {
      id: 'en-lvlist',
      mount(v, L) {
        L = +L || 1; const meta = LEVELS.find((x) => x[0] === L) || LEVELS[0];
        Shell.title(meta[1]); Shell.back(() => Shell.go(Levels)); Sound.song('calm');
        v.classList.add('scroll');
        loading_(v, () => {
          const wrap = el('section', 'en-list');
          inLv(L).forEach((a, i) => {
            const s = shadOf(a), r = seenOf(a), C = CAT.get(a.cat);
            const b = el('button', 'en-item', `<span class="tx"><b>${X(a.title)}</b><small>${C ? X(C.name) + ' · ' : ''}${X(dateOf(a))}</small></span>
              <span class="en-marks">${coinTag(a)}${markEn(a)}</span>`);
            b.type = 'button'; b.dataset.id = a.id; b.style.setProperty('--i', Math.min(i, 12));
            b.addEventListener('click', () => { Sound.tap(); readFrom = null; fromLv = L; Shell.go(Read, a.id); });
            wrap.appendChild(b);
          });
          nudge(wrap, '.en-mk.r.todo');
          v.appendChild(wrap);
        });
      },
    };

    /* 271단계: Journal 목록 — 위에 분야 칩(All · 8분야), 아래 최신 논문이 위 (제목 = 논문 원제목 · 분야 · 학술지 · 날짜) */
    let jField = '';
    const JList = {
      id: 'en-jlist',
      mount(v, f) {
        if (f != null) jField = f;
        Shell.title('Journal'); Shell.back(() => Shell.go(Levels)); Sound.song('calm');
        v.classList.add('scroll');
        loadingJ_(v, () => {
          const chips = [['', 'All']].concat(FIELDS.map((x) => [x[0], x[1]]));
          const wrap = el('section', 'en-jl', `<div class="en-jchips" role="group" aria-label="Field">${chips.map(([k, n]) => `<button type="button" class="en-jchip" data-f="${k}" aria-pressed="false"${k ? ` style="--c:${FIELD.get(k).c}"` : ''}>${n}</button>`).join('')}</div><div class="en-list en-jlist"></div>`);
          const list = wrap.querySelector('.en-jlist');
          const paint = () => {
            wrap.querySelectorAll('.en-jchip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.f === jField)));
            list.innerHTML = '';
            const L = JD.list.filter((a) => !jField || a.field === jField);
            if (!L.length) { list.appendChild(el('p', 'en-jempty', 'Coming soon')); return; }
            L.forEach((a, i) => {
              const s2 = shadOf(a), r = seenOf(a), F = FIELD.get(a.field) || { name: '', c: '#888' };
              const b = el('button', 'en-item en-jitem', `<span class="tx"><b lang="en">${X(a.title)}</b><small><i class="en-jf" style="--c:${F.c}">${X(F.name)}</i><i class="en-jn">${X(a.journal || '')}</i><span>${X(longDate(a.published || a.date))}</span></small></span>
                <span class="en-marks">${coinTag(a)}${markEn(a)}</span>`);
              b.type = 'button'; b.dataset.id = a.id; b.style.setProperty('--i', Math.min(i, 12));
              b.addEventListener('click', () => { Sound.tap(); readFrom = null; fromLv = 0; Shell.go(Read, a.id); });
              list.appendChild(b);
            });
            nudge(list, '.en-mk.r.todo');
          };
          const order = chips.map((x) => x[0]), bar = wrap.querySelector('.en-jchips'), calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
          const centerChip = () => { const c = wrap.querySelector(`.en-jchip[data-f="${jField}"]`); if (!c) return; const left = c.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft; bar.scrollTo({ left: Math.max(0, left - (bar.clientWidth - c.offsetWidth) / 2), behavior: calm() ? 'auto' : 'smooth' }); };
          wrap.querySelectorAll('.en-jchip').forEach((c) => c.addEventListener('click', () => { Sound.tap(); jField = c.dataset.f; paint(); }));
          /* 좌우로 쓸면 이웃 분야로 (왼쪽으로 쓸면 다음 · 오른쪽으로 쓸면 앞) — 위아래로 밀면 그대로 스크롤 */
          let sx = 0, sy = 0, down = false, swiped = false;
          const step = (d) => {
            const i = order.indexOf(jField) + d; if (i < 0 || i >= order.length) return;
            jField = order[i]; Sound.tap(); paint(); v.scrollTop = 0; centerChip();
            if (!calm() && list.animate) list.animate([{ transform: `translateX(${d * 36}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' });
          };
          list.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; sx = e.clientX; sy = e.clientY; down = true; });
          list.addEventListener('pointerup', (e) => { if (!down) return; down = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; setTimeout(() => { swiped = false; }, 350); step(dx < 0 ? 1 : -1); } });
          list.addEventListener('pointercancel', () => { down = false; });
          list.addEventListener('click', (e) => { if (swiped) { e.stopPropagation(); e.preventDefault(); } }, true);      // 쓸고 난 뒤에는 논문이 열리지 않게
          v.appendChild(wrap); paint(); centerChip();
        });
      },
    };

    /* ───────── 화면: 읽기 ───────── */
    /* 251단계: 단어장에서 기사로 들어가면 뒤로 가기 = 단어장 (보던 위치 그대로) */
    let readFrom = null, vocTop = 0, vocBack = false;
    const Read = (() => {
      let v = null, A = null, play = null, pop = null, live = false, heard = new Set(), shut = 0, unseen = null;
      /* 248단계: 읽기 코인 = 모든 문장의 소리를 끝까지 들었을 때 (전체 듣기든 문장 스피커든, 끊기지 않고 끝난 문장만 셈) — 단추만 눌러서는 안 줌 */
      function heardOne(si) {
        heard.add(si); kvSet('h:' + A.id, JSON.stringify([...heard]));      // 310단계: 들은 문장은 기억 (나갔다 와도 이어서 셈)
        studyEv('right', 'en-sent', 'en-sent:' + A.id + ':' + si);
        if (heard.size < A.sentences.length) return;
        studyEv('done', 'en-read', 'en-read:' + A.id);
        if (markRead(A)) { const t = v && v.querySelector('.en-ttl'); if (t) t.classList.add('en-got'); }
      }
      function mount(view, id) {
        v = view; live = true; heard = new Set(); try { const hh = JSON.parse(kvGet('h:' + id) || '[]'); if (Array.isArray(hh)) hh.forEach((x) => heard.add(x)); } catch (e) { /* 무시 */ }
        Shell.back(() => { if (readFrom === 'voc') { vocBack = true; Shell.go(Vocab); return; } if (isJ(id)) { Shell.go(JList, jField); return; } const x = D && D.byId.get(id); if (x && (fromLv || x.lv !== 3)) Shell.go(LvList, fromLv || x.lv); else if (x) Shell.go(List, x.cat); else Shell.go(Home); }); Sound.song('calm');
        v.classList.add('scroll');
        (isJ(id) ? loadingJ_ : loading_)(v, () => {
          A = getA(id);
          if (!A) { Shell.go(Home); return; }
          try { AudioHub.prefetch('en', A.sentences.slice(0, 3).map((_, j) => speech(A, j))); } catch (e) { /* 무시 */ }      // 268단계
          Shell.title(A.kind === 'journal' ? (FIELD.get(A.field) || {}).name || 'Journal' : (CAT.get(A.cat) || {}).name || 'Reading');
          const src = (A.sources || []).join(' · ');
          const wrap = el('article', 'en-read', `
            <header class="en-head"><h1 class="en-ttl" lang="en">${X(A.title)}</h1><button class="en-spk" type="button" aria-label="Listen to the whole story" aria-pressed="false">${IC.spk}${IC.stop}</button></header>
            ${A.kind === 'journal' ? `<p class="en-meta en-jmeta"><span>${X(longDate(A.published || A.date))}</span><span class="en-jau">${X(A.authors || '')}</span><span class="en-srow"><a class="en-src" href="${X(A.url || (A.doi ? 'https://doi.org/' + A.doi : '#'))}" target="_blank" rel="noopener"><i>${X(A.journal || '')}</i></a>` : `<p class="en-meta"><span>${X(dateOf(A))}</span><span>${X(A.place || '')}</span><span class="en-srow">${A.url ? `<a class="en-src" href="${X(A.url)}" target="_blank" rel="noopener">${X(src)}</a>` : `<span class="en-src">${X(src)}</span>`}`}${A.warmup ? `<button class="en-wu" type="button" aria-expanded="false">${IC.bulb}Warm-up</button>` : ''}</span></p>
            ${A.warmup ? `<p class="en-wub" lang="ko" hidden>${X(A.warmup)}</p>` : ''}
            <div class="en-body" lang="en">${bodyHTML(A)}</div>
            <footer class="en-foot"><button class="en-go" type="button">Go shadowing ${IC.arrow}</button></footer>`);
          v.appendChild(wrap);
          if (unseen) unseen(); unseen = seenWatch(v, A);
          wrap.querySelector('.en-spk').addEventListener('click', () => { Sound.tap(); if (play) stopRead(); else readAll(); });
          { const b = wrap.querySelector('.en-wu'), box = wrap.querySelector('.en-wub');      // 웜업: 읽기 전에 한국어로 한두 줄 요지
            if (b && box) b.addEventListener('click', () => { Sound.tap(); const on = box.hidden; box.hidden = !on; b.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); if (on) studyEv('right', 'en-wu', 'en-wu:' + A.id); }); }
          wrap.querySelector('.en-body').addEventListener('click', (e) => {
            const tr = e.target.closest('.en-tr'); if (tr) { Sound.tap(); const ko = tr.closest('.en-s').querySelector('.en-ko'), on = ko.hidden; ko.hidden = !on; tr.classList.toggle('on', on); tr.setAttribute('aria-expanded', String(on)); if (on) studyEv('right', 'en-tr', 'en-tr:' + A.id + ':' + tr.dataset.i); return; }
            const w = e.target.closest('.en-w'); if (w) { word(w); return; }
            if (Date.now() - shut < 450) return;                      // 낱말 카드를 닫으려고 누른 것은 소리 내지 않음
            const s = e.target.closest('.en-s'); if (s) readOne(+s.dataset.i);
          });
          wrap.querySelector('.en-go').addEventListener('click', () => { Sound.tap(); stopRead(); Shell.go(Shadow, A.id); });
          try { ReadTour.start(); } catch (e) { /* 무시 */ }      // 323: 읽기에 처음 들어온 사람에게 한 번 (크레파스 동그라미)
        });
      }
      /* 전체 듣기: 문장마다 차례로 (사이에 짧은 쉼) · 읽는 문장은 은은하게 칠함 · 같은 단추로 멈춤 */
      function readAll() {
        closePop(); stopRead();
        const me = play = { alive: true }, btn = v.querySelector('.en-spk');
        btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true');
        (async () => {
          let all = 0;
          for (let si = 0; si < A.sentences.length; si++) {
            if (!me.alive || !live) return;
            try { AudioHub.prefetch('en', [si + 1, si + 2].filter((j) => j < A.sentences.length).map((j) => speech(A, j))); } catch (e) { /* 무시 */ }
            const r = await AudioHub.say({ text: speech(A, si), lang: 'en', key: 'en-read:' + A.id + ':' + si, onstart: () => { if (me.alive) mark(si); } });
            if (r === true) { heardOne(si); all++; }                     // 95% 넘게 듣고 멈춰도 들은 것 (AudioHub)
            if (!me.alive || r === 'cut') { if (all === A.sentences.length) studyEv('done', 'en-listen', 'en-listen:' + A.id); return; }
            if (r === false && si === 0) break;                       // 기기에 영어 음성이 없음 → 멈춤
            if (si < A.sentences.length - 1) await wait(GAP_MS);
          }
          if (all === A.sentences.length) studyEv('done', 'en-listen', 'en-listen:' + A.id);      // 처음부터 끝까지 한 번에 들음
          if (me.alive) stopRead();
        })();
      }
      function readOne(si) {                                          // 문장 하나만 (전체 듣기 중이면 그것은 멈춤)
        closePop(); stopRead();
        const me = play = { alive: true, one: true };
        (async () => {
          const r = await AudioHub.say({ text: speech(A, si), lang: 'en', key: 'en-one:' + A.id + ':' + si + ':' + Date.now(), onstart: () => { if (me.alive) mark(si); } });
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
      /* 낱말 누름: 바로 소리 + 아래 작은 사전 카드 (전체 듣기는 멈춤) */
      function word(w) {
        const si = +w.dataset.s, t = toks(A, si)[+w.dataset.x]; if (!t) return;
        stopRead();
        v.querySelectorAll('.en-w.on').forEach((x) => x.classList.remove('on')); w.classList.add('on');
        const e = look(A, t.k, si);
        studyEv('right', 'en-word', 'en-word:' + norm((e && e.lem) || t.t));
        try { AudioHub.voiceReset(); } catch (er) { /* 무시 */ }
        sayWord(e && e.say ? e.say : t.t);
        openPop(w, t.t, e, si);
      }
      function openPop(w, surface, e, si) {
        closePop(true);
        const keep = v.scrollTop;
        const it = e ? { w: surface, l: e.lem && norm(e.lem) !== norm(surface) ? e.lem : '', p: e.pos, d: e.def, k: e.ko || '', e: e.ex, a: A.id, t: A.title, s: e.say || '' } : null;
        const saved = it && Voc.has(it), num = e && e.pos === 'number';
        const p = el('div', 'en-pop', `<div class="en-pop-in" role="dialog" aria-label="${X(surface)}">
            <div class="en-ph"><b class="en-pw" lang="en">${X(surface)}</b>${it && it.l ? `<span class="en-pl" lang="en">${X(it.l)}</span>` : ''}<button class="en-pspk" type="button" aria-label="Listen">${IC.spk}</button></div>
            ${e ? `<p class="en-pp">${X(e.pos)}</p>${e.ko ? `<p class="en-pd ko" lang="ko">${X(e.ko)}</p>` : `<p class="en-pd" lang="en">${X(e.def)}</p>`}${e.ex && !num ? `<p class="en-pe" lang="en">${X(e.ex)}</p>` : ''}` : ''}
            ${it ? `<button class="en-psave${saved ? ' on' : ''}" type="button" aria-pressed="${saved}"><span class="a">${IC.plus}Save</span><span class="b">${IC.check}Saved</span></button>` : ''}</div>`);
        const out = (ev) => {                                         // 카드 밖을 누르면 닫힘 (다른 낱말을 누르면 바로 그 낱말로 · 뒤로 단추는 닫기만)
          if (!pop || pop.el !== p) return;
          const t = ev.target;
          if (p.contains(t) || (t.closest && (t.closest('.en-w') || t.closest('#btnBack')))) return;
          shut = Date.now(); closePop();
        };
        document.addEventListener('pointerdown', out, true);
        pop = { el: p, w, keep, out };
        p.querySelector('.en-pspk').addEventListener('click', () => { try { AudioHub.voiceReset(); } catch (er) { /* 무시 */ } sayWord(e && e.say ? e.say : surface); });
        const sv = p.querySelector('.en-psave');
        if (sv) sv.addEventListener('click', () => {
          Sound.tap();
          if (Voc.has(it)) { Voc.del(it); sv.classList.remove('on'); sv.setAttribute('aria-pressed', 'false'); return; }
          if (Voc.add(Object.assign({}, it, { at: today() }))) studyEv('right', 'en-save', 'en-save:' + Voc.key(it)); sv.classList.add('on', 'pop'); sv.setAttribute('aria-pressed', 'true');
        });
        document.body.appendChild(p);
        Shell.esc(() => { if (!pop) return false; closePop(); return true; });
        requestAnimationFrame(() => {                                 // 누른 낱말이 카드에 가리면 그만큼만 올려 보여 줌 (닫으면 제자리)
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
      return { id: 'en-read', mount, unmount };
    })();

    /* ───────── 화면: My Vocabulary ───────── */
    const Vocab = {
      id: 'en-voc',
      mount(v) {
        Shell.title('My Vocabulary'); Shell.back(() => Shell.go(Home)); Sound.song('calm');
        v.classList.add('scroll');
        const L = Voc.all(), wrap = el('section', 'en-voc');
        if (!L.length) wrap.innerHTML = `<div class="en-empty">${IC.mark}<p>No saved words</p></div>`;
        L.forEach((o, i) => {
          const c = el('div', 'en-vw', `<div class="en-vh"><b lang="en">${X(o.w)}</b>${o.l ? `<span class="en-pl" lang="en">${X(o.l)}</span>` : ''}<button class="en-pspk" type="button" aria-label="Listen">${IC.spk}</button><button class="en-vdel on" type="button" aria-label="Remove">${IC.markOn}</button></div>
            <p class="en-pp">${X(o.p || '')}</p>${o.k ? `<p class="en-pd ko" lang="ko">${X(o.k)}</p>` : `<p class="en-pd" lang="en">${X(o.d || '')}</p>`}${o.e ? `<p class="en-pe" lang="en">${X(o.e)}</p>` : ''}
            <button class="en-vsrc" type="button">${X(o.t || '')}<small>${X(longDate(o.at))}</small></button>`);
          c.style.setProperty('--i', Math.min(i, 12));
          c.querySelector('.en-pspk').addEventListener('click', () => { try { AudioHub.voiceReset(); } catch (e) { /* 무시 */ } sayWord(o.s || o.w); studyEv('right', 'en-voc', 'en-voc:' + Voc.key(o)); });
          c.querySelector('.en-vdel').addEventListener('click', (e) => { Sound.tap(); Voc.del(o); c.classList.add('gone'); setTimeout(() => { c.remove(); if (!wrap.querySelector('.en-vw')) Shell.reload(); }, 220); });
          c.querySelector('.en-vsrc').addEventListener('click', () => { Sound.tap(); readFrom = 'voc'; vocTop = v.scrollTop; Shell.go(Read, o.a); });
          wrap.appendChild(c);
        });
        v.appendChild(wrap);
        if (vocBack) { const y = vocTop; v.dataset.keepScroll = '1'; requestAnimationFrame(() => { v.scrollTop = y; requestAnimationFrame(() => { delete v.dataset.keepScroll; }); }); }
        vocBack = false;
        load().catch(() => {});
      },
    };

    /* ───────── 녹음 (기기 마이크 → 16 kHz) ───────── */
    const Mic = (() => {
      let ctx = null, st = null, src = null, node = null, sink = null, chunks = [], on = false;
      async function ready() {                                        // Start를 누를 때 (사용자 동작 안에서) 소리 장치를 깨워 둠
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw new Error('no-audio');
        if (!ctx || ctx.state === 'closed') ctx = new AC();
        if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) { /* 무시 */ } }
        return ctx;
      }
      async function start(onLevel) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('no-mic'), { code: 'no_mic' });
        await ready();
        try { st = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
        catch (e) { throw Object.assign(new Error('mic'), { code: e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'not_allowed' : 'no_mic' }); }
        if (ctx.state === 'suspended') { try { await ctx.resume(); } catch (e) { /* 무시 */ } }
        src = ctx.createMediaStreamSource(st); node = ctx.createScriptProcessor(2048, 1, 1); sink = ctx.createGain(); sink.gain.value = 0;
        chunks = []; on = true;
        const rate = ctx.sampleRate;
        node.onaudioprocess = (ev) => {
          if (!on) return;
          const d = ev.inputBuffer.getChannelData(0); chunks.push(new Float32Array(d));
          let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i];
          if (onLevel) onLevel(Math.sqrt(s / d.length), d.length / rate);
        };
        src.connect(node); node.connect(sink); sink.connect(ctx.destination);
        return rate;
      }
      function stop() {
        on = false;
        try { if (src) src.disconnect(); if (node) { node.onaudioprocess = null; node.disconnect(); } if (sink) sink.disconnect(); } catch (e) { /* 무시 */ }
        if (st) st.getTracks().forEach((t) => t.stop());
        st = src = node = sink = null;
        const n = chunks.reduce((m, b) => m + b.length, 0), pcm = new Float32Array(n); let o = 0;
        chunks.forEach((b) => { pcm.set(b, o); o += b.length; }); chunks = [];
        return { pcm, rate: ctx ? ctx.sampleRate : 48000 };
      }
      function close() { if (on || st) stop(); if (ctx) { try { ctx.close(); } catch (e) { /* 무시 */ } ctx = null; } }
      return { ready, start, stop, close, get on() { return on; } };
    })();
    function to16k(pcm, rate) {
      if (rate === 16000) return pcm;
      const k = rate / 16000, n = Math.floor(pcm.length / k), out = new Float32Array(n);
      for (let i = 0; i < n; i++) { const a = Math.floor(i * k), b = Math.min(pcm.length, Math.floor((i + 1) * k)); let s = 0; for (let j = a; j < b; j++) s += pcm[j]; out[i] = b > a ? s / (b - a) : 0; }
      return out;
    }
    function wav16(x) {
      const b = new ArrayBuffer(44 + x.length * 2), d = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
      w(0, 'RIFF'); d.setUint32(4, 36 + x.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
      d.setUint32(24, 16000, true); d.setUint32(28, 32000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, x.length * 2, true);
      for (let i = 0; i < x.length; i++) { const v = Math.max(-1, Math.min(1, x[i])); d.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
      return new Blob([b], { type: 'audio/wav' });
    }
    /* 문장의 음절 수 (말한 길이가 너무 짧은지 볼 때만 씀) */
    const sylOf = (s) => (String(s).toLowerCase().match(/[a-z]+|\d+/g) || []).reduce((n, w) => n + (/^\d+$/.test(w) ? Math.max(1, Math.ceil(w.length * 1.3)) : Math.max(1, (w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '').match(/[aeiouy]{1,2}/g) || []).length)), 0);
    /* 녹음 분석 (16 kHz): 말소리 구간(에너지) · 유성음(자기상관 = 목소리 떨림) · 음절 봉우리 · 쉼 → 무음 / 소음만 / 너무 짧음 / 말함 */
    function analyze(x, sentence) {
      const HOP = 160, WIN = 400, n = Math.max(0, Math.floor((x.length - WIN) / HOP));
      const E = new Float32Array(n), V = new Uint8Array(n);
      for (let f = 0; f < n; f++) { let s = 0; const o = f * HOP; for (let i = 0; i < WIN; i++) s += x[o + i] * x[o + i]; E[f] = 10 * Math.log10(s / WIN + 1e-10); }
      const sorted = Array.from(E).sort((a, b) => a - b), floor = sorted.length ? sorted[Math.floor(sorted.length * 0.1)] : -100;
      const thr = Math.max(floor + 9, -52);
      let act = 0, voiced = 0, first = -1, lastF = -1, loud = 0;
      for (let f = 0; f < n; f++) if (E[f] > -45) loud++;              // 늘 시끄러움 (바닥 소리가 커서 말소리 구간이 안 잡힘) = 소음
      for (let f = 0; f < n; f++) {
        if (E[f] < thr) continue;
        act++; if (first < 0) first = f; lastF = f;
        const o = f * HOP; let best = 0;                               // 70~400 Hz 자기상관
        for (let lag = 40; lag <= 228; lag += 2) {
          let xy = 0, xx = 0, yy = 0;
          for (let i = 0; i < WIN - lag; i += 2) { const p = x[o + i], q = x[o + i + lag]; xy += p * q; xx += p * p; yy += q * q; }
          const r = xy / Math.sqrt(xx * yy + 1e-12); if (r > best) best = r;
        }
        if (best > 0.5) { V[f] = 1; voiced++; }
      }
      let peaks = 0, lastPk = -99, pauses = 0, longP = 0, gap = 0;          // 음절 봉우리: 유성음 에너지가 솟은 곳 (100 ms 넘게 떨어져)
      for (let f = 2; f < n - 2; f++) if (V[f] && E[f] >= E[f - 1] && E[f] > E[f + 1] && E[f] >= E[f - 2] && E[f] >= E[f + 2] && f - lastPk >= 10) { peaks++; lastPk = f; }
      for (let f = first; f >= 0 && f <= lastF; f++) { if (E[f] < thr) gap++; else { if (gap >= 30) pauses++; if (gap >= 60) longP++; gap = 0; } }
      const sec = (k) => (k * HOP) / 16000, syl = typeof sentence === 'number' ? sentence : sylOf(sentence);      // 256단계: 수를 주면 그 음절 수 (중국어 HSK = 글자 수)
      const m = { act: sec(act), voiced: sec(voiced), span: first < 0 ? 0 : sec(lastF - first + 1), peaks, syl, pauses, longP, floor: Math.round(floor), thr: Math.round(thr) };
      m.loud = n ? +(loud / n).toFixed(2) : 0;
      if (m.act < 0.25) m.kind = m.loud > 0.3 ? 'noise' : 'silence';
      else if (m.voiced < 0.2 || voiced < act * 0.2) m.kind = 'noise';
      else if (m.voiced < syl * 0.06 && peaks < syl * 0.35) m.kind = 'short';
      else m.kind = 'ok';
      return m;
    }
    /* 평가 엔진 (바꿔 끼울 수 있게 한 곳에): 녹음 wav + 원문 → { ok, status, pa{Accuracy, Fluency, Completeness, Prosody}, words[{w, a, e}] } */
    const Engine = (() => {
      let off = true;                                                 // 248단계: 점수 평가는 나중에 (지금은 녹음을 서버로 보내지 않음 · 기기 안에서 말했는지만 봄)
      async function assess(wav, text) {
        if (off) return { ok: false, code: 'unconfigured' };
        if (navigator.onLine === false) return { ok: false, code: 'offline' };
        const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, t = setTimeout(() => { if (ac) ac.abort(); }, 15000);
        try {
          const r = await fetch(EVAL_URL + '?text=' + encodeURIComponent(text), { method: 'POST', headers: { 'Content-Type': 'audio/wav', apikey: EVAL_KEY }, body: wav, signal: ac ? ac.signal : undefined });
          const j = await r.json().catch(() => null);
          if (!j) return { ok: false, code: 'bad' };
          if (j.code === 'unconfigured') off = true;
          return j;
        } catch (e) { return { ok: false, code: 'net' }; } finally { clearTimeout(t); }
      }
      return { assess, get off() { return off; }, set off(x) { off = !!x; } };
    })();
    /* 무료 말하기 확인 (모든 언어): 기기의 음성 인식(Web Speech)으로 말한 것을 글자로 받아 원문과 맞춰 봄
       영어 = 낱말, 한·중·일 = 글자(음절) 단위. 정확도 = 맞은 수 ÷ (원문 수와 말한 수 중 큰 것) — 아무 소리나 내면 점수가 낮음 · 70 이상이면 통과 */
    const Hear = (() => {
      const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
      const LANG = { en: 'en-US', ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-CN' };
      let cur = null, broken = false;
      const ok = () => !!SR && !broken;
      function listen(lang, onVoice, maxMs) {
        return new Promise((res) => {
          let r; try { r = new SR(); } catch (e) { res({ err: 'unsupported' }); return; }
          let alts = [], done = false, timer = 0;
          const end = (o) => { if (done) return; done = true; clearTimeout(timer); if (cur === r) cur = null; try { onVoice && onVoice(false); } catch (e) { /* 무시 */ } res(o); };
          r.lang = LANG[lang] || lang; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
          r.onspeechstart = () => { try { onVoice && onVoice(true); } catch (e) { /* 무시 */ } };
          r.onspeechend = () => { try { onVoice && onVoice(false); } catch (e) { /* 무시 */ } };
          r.onresult = (e) => {
            const R = e.results, out = [];
            const head = []; for (let i = 0; i < R.length; i++) head.push(R[i][0].transcript);
            const last = R[R.length - 1];
            for (let k = 0; k < last.length; k++) out.push(head.slice(0, -1).concat(last[k].transcript).join(' '));
            if (out.length) alts = out;
          };
          r.onerror = (e) => {
            const c = e.error;
            if (c === 'not-allowed' || c === 'service-not-allowed') end({ err: 'not_allowed' });
            else if (c === 'audio-capture') end({ err: 'no_mic' });
            else if (c === 'network') end({ err: 'net' });
            else if (c === 'language-not-supported' || c === 'bad-grammar') { broken = true; end({ err: 'unsupported' }); }
            else if (c === 'aborted') end({ err: 'aborted' });
            else end(alts.length ? { alts } : { err: 'silence' });
          };
          r.onend = () => end(alts.length ? { alts } : { err: 'silence' });
          cur = r;
          try { r.start(); } catch (e) { end({ err: 'unsupported' }); return; }
          timer = setTimeout(() => { try { r.stop(); } catch (e) { /* 무시 */ } }, maxMs || 15000);
        });
      }
      const stop = () => { try { if (cur) cur.stop(); } catch (e) { /* 무시 */ } };
      const abort = () => { try { if (cur) cur.abort(); } catch (e) { /* 무시 */ } };
      const LET = /[\p{L}\p{N}]/u;
      const unitsOf = (lang, t) => { t = String(t || '').normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'");
        return lang === 'en' ? (t.match(/[\p{L}\p{N}']+/gu) || []).map((w) => w.replace(/'/g, '')).filter(Boolean) : [...t].filter((ch) => LET.test(ch)); };
      function lcs(A, B) {                                             // 맞은 원문 단위 (순서를 지킨 가장 긴 공통 부분)
        const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
        for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
        const hit = new Set(); let i = 0, j = 0;
        while (i < n && j < m) { if (A[i] === B[j]) { hit.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
        return hit;
      }
      function judge(lang, target, alts) {
        const T = unitsOf(lang, target); let best = null;
        (alts || []).forEach((h) => { const H = unitsOf(lang, h); if (!H.length) return; const hit = lcs(T, H), sc = Math.round(100 * hit.size / Math.max(T.length, H.length));      // 빠뜨려도, 더 말해도 낮아짐
          if (!best || sc > best.sc) best = { sc, hit, said: h, n: T.length }; });
        return best || { sc: 0, hit: new Set(), said: '', n: T.length };
      }
      /* 원문을 그대로 보여 주되 못 맞힌 단위만 칠함 */
      function markHTML(lang, target, hit, esc) {
        let k = 0;
        if (lang === 'en') return String(target).replace(/[\p{L}\p{N}’'-]+/gu, (w) => { const u = w.normalize('NFKC').toLowerCase().replace(/[’']/g, ''); const parts = (u.match(/[\p{L}\p{N}]+/gu) || []); if (!parts.length) return esc(w); const miss = parts.some(() => !hit.has(k++)); return miss ? `<span class="en-bad">${esc(w)}</span>` : esc(w); });
        return [...String(target)].map((ch) => (LET.test(ch.normalize('NFKC')) ? (hit.has(k++) ? esc(ch) : `<span class="en-bad">${esc(ch)}</span>`) : esc(ch))).join('');
      }
      return { ok, listen, stop, abort, judge, markHTML, unitsOf };
    })();
    /* 엔진 결과 → 점수. 빠진 낱말은 0점으로 셈 (일부만 읽으면 점수가 낮아짐) · 다른 문장 = 원문 낱말 30% 미만 → 점수 없음 */
    function scoreOf(j) {
      const st = j.status || '';
      if (st && st !== 'Success') return { kind: st === 'NoMatch' || st === 'InitialSilenceTimeout' || st === 'BabbleTimeout' ? 'silence' : 'error' };
      const pa = j.pa || {}, ws = (j.words || []).filter((w) => w.e !== 'Insertion');
      if (!ws.length) return { kind: 'mismatch' };
      const said = ws.filter((w) => w.e !== 'Omission'), cover = said.length / ws.length;
      if (cover < 0.3) return { kind: 'mismatch' };
      const acc = ws.reduce((s, w) => s + (w.e === 'Omission' ? 0 : Math.max(0, Math.min(100, +w.a || 0))), 0) / ws.length;
      const pro = typeof pa.Prosody === 'number' ? pa.Prosody : null, flu0 = typeof pa.Fluency === 'number' ? pa.Fluency : null;
      if (flu0 == null) return { kind: 'error' };
      const p = Math.round(pro == null ? acc : acc * 0.85 + pro * cover * 0.15);
      const f = Math.round((pro == null ? flu0 : flu0 * 0.6 + pro * 0.4) * cover);
      return { kind: cover < 0.6 ? 'partial' : 'ok', p: Math.max(0, Math.min(100, p)), f: Math.max(0, Math.min(100, f)), cover, words: ws };
    }

    /* ───────── 화면: Shadowing ───────── */
    const Shadow = (() => {
      const MSG = { silence: 'No speech', noise: 'Only noise', short: 'Say the whole sentence', mismatch: 'Try this sentence', partial: 'Some words were missing', not_allowed: 'Allow the microphone', no_mic: 'No microphone', net: 'Check the connection' };
      let v = null, G = null;
      const lv = (n) => (n >= 85 ? 'a' : n >= 70 ? 'b' : n >= 50 ? 'c' : 'd');
      function mount(view, id) {
        v = view; G = null;
        Shell.back(() => Shell.go(Read, id)); Sound.song('calm');
        (isJ(id) ? loadingJ_ : loading_)(v, () => {
          const a = getA(id); if (!a) { Shell.go(Home); return; }
          Shell.title('Shadowing');
          G = { a, i: 0, tok: 0, ph: 'intro', got: [], ok: [], timer: 0, alive: true };
          v.innerHTML = `<section class="en-sh" data-ph="intro">
            <div class="sw2-top"><div class="sw2-prog"><i></i></div><span class="sw2-n"></span></div>
            <div class="en-sh-mid"><p class="en-sh-s" lang="en"></p><p class="en-sh-st" role="status" aria-live="polite"></p>
              <div class="en-sh-res" hidden></div></div>
            <div class="en-sh-ctl"><button class="icon-btn en-sh-again" type="button" aria-label="Listen again">${IC.spk}</button>
              <button class="sw3-mic en-sh-mic" type="button" aria-label="Microphone"><span class="sw2-ring"></span><span class="sw3-mb">${IC.mic}</span></button>
              <button class="icon-btn en-sh-skip" type="button" aria-label="Next sentence">${IC.next}</button></div>
            <div class="en-sh-wave" aria-hidden="true"><span class="sw3-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></div>
            <div class="en-sh-intro"><p class="en-sh-t" lang="en">${X(a.title)}</p><button class="cta en-sh-start" type="button">Start</button></div>
            <div class="en-sh-done" hidden></div></section>`;
          const q = (s) => v.querySelector(s);
          G.E = { root: q('.en-sh'), s: q('.en-sh-s'), st: q('.en-sh-st'), res: q('.en-sh-res'), bar: q('.sw2-prog i'), n: q('.sw2-n'), mic: q('.en-sh-mic'), wave: q('.en-sh-wave'), done: q('.en-sh-done') };
          try { AudioHub.solo(true); } catch (e) { /* 무시 */ }         // 녹음에 배경음악이 섞이지 않게
          q('.en-sh-start').addEventListener('click', () => { Sound.tap(); Mic.ready().catch(() => {}); sentence(); });
          q('.en-sh-again').addEventListener('click', () => { Sound.tap(); if (G.ph === 'rec') abortRec(); sentence(true); });
          q('.en-sh-skip').addEventListener('click', () => { Sound.tap(); if (G.ph === 'rec') abortRec(); next(); });
          G.E.mic.addEventListener('click', () => {
            if (G.ph === 'rec') { G.stopNow = true; if (G.hear) Hear.stop(); return; }             // 말을 마쳤으면 눌러서 끝냄
            if (G.ph === 'retry' || G.ph === 'result' || G.ph === 'ready') { Sound.tap(); clearTimeout(G.timer); turn(); }
          });
          paint();
        });
      }
      const phase = (p) => { G.ph = p; G.E.root.dataset.ph = p; };
      /* 300단계: 위 숫자·막대 = 실제로 마친 문장 수 (다시 해도 한 번 · 건너뛴 문장은 빼고) */
      function prog() { window.__shT = { G, prog };      /* 확인용 */ const N = G.a.sentences.length, D = G.a.sentences.filter((_, k) => G.ok[k]).length; G.E.n.textContent = `${D} / ${N}`; G.E.bar.style.width = (N ? D / N * 100 : 0) + '%'; window.__shProg = [D, N]; }
      function paint() { prog(); G.E.s.textContent = G.a.sentences[G.i]; }
      /* 한 문장: 원어민 소리(기기 음성) → Your turn → 녹음 → 평가 → 결과 → 다음 */
      async function sentence(again) {
        clearTimeout(G.timer); const me = ++G.tok;
        try { AudioHub.voiceReset(); } catch (e) { /* 무시 */ }
        paint(); G.E.res.hidden = true; G.E.res.innerHTML = ''; G.E.s.innerHTML = X(G.a.sentences[G.i]);
        phase('listen'); G.E.st.innerHTML = IC.spk;
        const r = await AudioHub.say({ text: speech(G.a, G.i), lang: 'en', key: 'en-sh:' + G.a.id + ':' + G.i + ':' + me });
        if (!G || me !== G.tok || r === 'cut') return;
        await wait(again ? 200 : 260);
        if (!G || me !== G.tok) return;
        turn();
      }
      async function turn() {
        const me = ++G.tok, s = G.a.sentences[G.i];
        G.E.res.hidden = true; G.E.s.innerHTML = X(s);
        phase('rec'); G.E.st.textContent = 'Your turn'; G.stopNow = false;
        const syl = sylOf(s), maxSec = Math.min(20, 4 + syl * 0.5);
        if (Engine.off && Hear.ok()) {                                 // 무료 말하기 확인 (음성 인식 → 원문과 맞춤)
          G.hear = true;
          const r = await Hear.listen('en', (on) => { if (G && me === G.tok) G.E.wave.classList.toggle('voice', on); }, (maxSec + 2) * 1000);
          if (!G || me !== G.tok) return;
          G.E.wave.classList.remove('voice');
          if (r.err) { if (r.err === 'aborted') return; if (r.err === 'unsupported') { turn(); return; } retry(r.err); return; }
          const j = Hear.judge('en', speech(G.a, G.i), r.alts); window.__enHeard = j;
          if (j.sc < 30) { retry('mismatch'); return; }
          result({ kind: j.sc >= 70 ? 'ok' : 'partial', acc: j.sc, hit: j.hit });
          return;
        }
        let heard = 0, quiet = 0, t = 0, floor = null;
        try {
          await Mic.start((rms, dt) => {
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
          retry(e.code || 'no_mic'); return;
        }
      }
      function abortRec() { Hear.abort(); if (Mic.on) Mic.stop(); G.tok++; G.E.wave.classList.remove('voice'); }
      async function finishRec(me) {
        if (!Mic.on) return;
        const { pcm, rate } = Mic.stop(); G.E.wave.classList.remove('voice');
        phase('wait'); G.E.st.textContent = '…';
        const x = to16k(pcm, rate), s = G.a.sentences[G.i];
        await wait(30);
        const m = analyze(x, s); window.__enLast = m;
        if (!G || me !== G.tok) return;
        if (m.kind !== 'ok') { retry(m.kind); return; }
        let sc = null;
        const j = await Engine.assess(wav16(x), speech(G.a, G.i).replace(/[“”]/g, '"'));
        if (!G || me !== G.tok) return;
        if (j && j.ok) { sc = scoreOf(j); window.__enScore = sc; if (sc.kind === 'silence' || sc.kind === 'mismatch') { retry(sc.kind); return; } if (sc.kind === 'error') sc = null; }
        result(sc);
      }
      function retry(kind) {
        phase('retry'); Sound.pop ? Sound.pop() : Sound.tap();
        G.E.st.textContent = MSG[kind] || MSG.silence;
      }
      function result(sc) {
        phase('result');
        const valid = !sc || sc.kind === 'ok';
        if (valid) { G.ok[G.i] = true; prog(); }
        if (sc && sc.acc != null) {                                     // 무료 말하기 확인: 정확도 하나 + 못 맞힌 낱말 칠하기
          const prev = G.got[G.i]; if (!prev || sc.acc > prev.p) G.got[G.i] = { p: sc.acc, f: sc.acc };
          G.E.s.innerHTML = Hear.markHTML('en', G.a.sentences[G.i], sc.hit, X);
          G.E.st.textContent = sc.kind === 'partial' ? MSG.partial : '';
          G.E.res.innerHTML = `<div class="en-sc lv-${lv(sc.acc)}"><span>Accuracy</span><b>${sc.acc}</b></div>`;
          G.E.res.hidden = false;
        } else if (sc) {
          const prev = G.got[G.i]; if (!prev || sc.p + sc.f > prev.p + prev.f) G.got[G.i] = { p: sc.p, f: sc.f };
          const bad = new Set(); let k = 0;                            // 원문 낱말 중 잘못·빠진 것 칠하기
          const words = sc.words || [], low = (w) => w.e === 'Omission' || w.e === 'Mispronunciation' || (+w.a || 0) < 60;
          toks(G.a, G.i).forEach((t, ti) => { if (!t.k) return; t.k.split(' ').forEach(() => { const w = words[k++]; if (w && low(w)) bad.add(ti); }); });
          G.E.s.innerHTML = toks(G.a, G.i).map((t, ti) => (t.k && bad.has(ti) ? `<span class="en-bad">${X(t.t)}</span>` : X(t.t))).join('');
          G.E.st.textContent = sc.kind === 'partial' ? MSG.partial : '';
          G.E.res.innerHTML = `<div class="en-sc lv-${lv(sc.p)}"><span>Pronunciation</span><b>${sc.p}</b></div><div class="en-sc lv-${lv(sc.f)}"><span>Fluency</span><b>${sc.f}</b></div>`;
          G.E.res.hidden = false;
        } else { G.E.st.innerHTML = `<i class="en-ok">${IC.check}</i>`; }
        if (valid) studyEv('right', 'en-shadow-s', 'en-sh:' + G.a.id + ':' + G.i);
        if (valid) { try { Cheer.hit({ game: 'en-shadow', app: 'en' }); } catch (e) { /* 무시 */ } (Sound.success || Sound.chime || (() => {})).call(Sound); }
        else (Sound.pop || Sound.tap).call(Sound);
        if (valid) { const me = G.tok; G.timer = setTimeout(() => { if (G && me === G.tok && G.ph === 'result') next(); }, sc ? 2200 : 1300); }
        else phase('retry');                                            // 점수가 낮음: 마이크를 다시 누르거나 다음으로
      }
      function next() {
        clearTimeout(G.timer); G.tok++;
        try { AudioHub.voiceReset(); } catch (e) { /* 무시 */ }
        if (G.i + 1 >= G.a.sentences.length) { finish(); return; }
        G.i++; sentence();
      }
      function finish() {
        phase('done'); prog();
        const a = G.a, N = a.sentences.length, all = G.ok.filter(Boolean).length === N;
        const sc = G.got.filter(Boolean), avg = (k) => Math.round(sc.reduce((s, x) => s + x[k], 0) / sc.length);
        const P = sc.length ? avg('p') : null, F = sc.length ? avg('f') : null;
        let paid = false;
        if (all) {
          studyEv('done', 'en-shadow', 'en-shd:' + a.id);
          const had = shadOf(a);
          kvSet('s:' + a.id, JSON.stringify({ d: today(), p: P, f: F }));
          if (!had) { window.__coinQuiet = true; try { const r = Pet.judge('en-shadow:' + a.id, 'bonus', 'en-shadow', 'Shadowing', coinOf(a)); paid = !!(r && r.ok); } catch (e) { /* 무시 */ } window.__coinQuiet = false; }
        }
        let pet = '';
        try { const id = Pet.S && Pet.S.dog && Pet.S.dog.breed; if (id && typeof dogSVG === 'function') pet = `<span class="en-fin-pet">${dogSVG(id, 'happy')}</span>`; } catch (e) { pet = ''; }
        G.E.done.innerHTML = `${pet}<h2>Done!</h2>${sc.length ? `<div class="en-avg">${G.hear ? `<div class="en-sc lv-${lv(P)}"><span>Average Accuracy</span><b>${P}</b></div>` : `<div class="en-sc lv-${lv(P)}"><span>Average Pronunciation</span><b>${P}</b></div><div class="en-sc lv-${lv(F)}"><span>Average Fluency</span><b>${F}</b></div>`}</div>` : ''}${all ? '' : `<p class="fin-sum">${G.ok.filter(Boolean).length} / ${N}</p>`}
          <div class="btns"><button class="cta" type="button" data-a="again">Again</button><button class="ghost" type="button" data-a="back">Back</button></div>`;
        G.E.done.hidden = false;
        G.E.done.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(Shadow, a.id));
        G.E.done.querySelector('[data-a="back"]').addEventListener('click', () => Shell.go(Read, a.id));
        try { if (paid) CoinFx.attach(G.E.done, G.E.done.querySelector('.btns'), G.E.done); CoinFx.fanfare(); } catch (e) { /* 무시 */ }
      }
      function unmount() {
        if (G) { G.tok++; clearTimeout(G.timer); }
        Hear.abort(); if (Mic.on) Mic.stop();
        Mic.close(); G = null; v = null;
        try { AudioHub.solo(false); AudioHub.voiceReset(); } catch (e) { /* 무시 */ }
      }
      return { id: 'en-shadow', mount, unmount };
    })();

    window.__en = { load, get D() { return D; }, kv: kvGet, coins: () => (Pet.S && Pet.S.coins ? Pet.S.coins.balance : null), get mic() { return Mic.on; }, toks, look, speech, analyze, scoreOf, sylOf, Voc, Engine, wav16, to16k, Hear };      // 확인용
    window.__enj = { loadJ, get JD() { return JD; }, JList };      // 확인용
    return { Home, List, Read, Vocab, Shadow, JList, CATS, catArt, load, Mic, to16k, analyze, Hear };      // 256단계: 녹음·분석은 HSK Reading도 같이 씀
  })();
