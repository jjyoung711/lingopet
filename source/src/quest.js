  /* ═════════ 207단계 → 210단계: 오늘의 퀘스트 (Today's Quests) — 언어별 ═════════
     · 퀘스트 창을 열면 먼저 언어 고르기: Korean · Japanese · Chinese · English → 고른 언어의 오늘 퀘스트 8개(영어 10개) 중 4개를 골라서 함 (226·253단계)
     · 한 개 끝낼 때마다 +1 XP → 한 언어를 다 하면 +10 XP, 세 언어를 다 하면 +30 XP (하루)
     · 매일(기기 현지 날짜) 새로 — 날짜·학생마다 정해진 순서라 새로고침해도 같음
     · 교사 관점: 한 가지만 반복하지 않게 여러 갈래에서 고루
       한국어: 단원 어휘(최근 단원·다음 단원·지난 단원 복습)·한글·기본 표현·활용 / 일본어: 글자·기본 표현·어휘 주제 / 중국어: 병음 6단계 연습·듣기
     · 진행은 공부 신호(study-ev: right·done·lesson)로 셈 — 앱 어디서 공부해도 바로 반영 */
  const DailyQuest = (() => {
    const N = 8, PICK = 4;      // 226단계: 언어마다 8개가 올라오고 그중 4개를 골라서 함
    const N_OF = { en: 10 };    // 253단계: 영어는 10개 중 4개
    const LANGS = [
      { id: 'ko', name: 'Korean', native: '한국어', ic: '한', lang: 'ko' },
      { id: 'ja', name: 'Japanese', native: '日本語', ic: 'あ', lang: 'ja' },
      { id: 'zh', name: 'Chinese', native: '中文', ic: '中', lang: 'zh-CN' },
      { id: 'en', name: 'English', native: 'English', ic: 'A', lang: 'en' },
    ];
    const dayKey = () => { const d = new Date(typeof Pet.now === 'function' ? Pet.now() : Date.now()); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const VOC = ['merge', 'syllable', 'build', 'rain', 'connect', 'beat', 'match', 'swipe', 'say'];
    const isJv = (e) => /(^|:)(jv|zv)-/.test(e.evt || '');      // 227단계: 중국어 어휘(zv-)도 한국어 어휘 퀘스트에서 뺌                       // 일본어 어휘 주제 (한국어와 같은 게임 엔진)
    const koVoc = (e) => VOC.includes(e.game) && !isJv(e);
    const unitIn = (ev, u) => !!u && new RegExp('(^|[:\\s])' + u.replace(/[-.]/g, '\\$&') + '[:\\s]').test((ev.evt || '') + ' ' + (ev.why || '') + ' ');
    const has = (e, re) => re.test(e.evt || '');
    const zhTap = (st) => (e) => e.k === 'right' && e.game === 'zh-sounds' && has(e, new RegExp('zh[tr]:' + st + ':'));
    /* 퀘스트 틀: 언어(L) · 갈래(cat) · 글(t) · 작은 글(sub) · 목표 수(n) · 맞는 신호(m) · 가는 곳(go) */
    const T = {
      /* 한국어 */
      'be-cards': { L: 'ko', cat: 'be', t: 'Learn 3 Basic Expressions', sub: 'Basic Expressions · Learn', n: 1, m: (e) => e.k === 'right' && e.game === 'be-swipe', go: 'basic' },
      'be-match': { L: 'ko', cat: 'be', t: 'Get 3 right in Picture Match', sub: 'Basic Expressions · Picture Match', n: 3, m: (e) => e.k === 'right' && e.game === 'be-match', go: 'basic' },
      'be-say': { L: 'ko', cat: 'be', t: 'Say 3 Basic Expressions', sub: 'Basic Expressions · Say It', n: 3, m: (e) => e.k === 'right' && e.game === 'be-say', go: 'basic' },
      'conj': { L: 'ko', cat: 'conj', t: 'Get 5 right in Conjugation', sub: 'Conjugation Practice', n: 5, m: (e) => e.k === 'right' && e.game === 'conj', go: 'conj' },
      'conj-done': { L: 'ko', cat: 'conj', t: 'Finish a Conjugation round', sub: 'Conjugation Practice', n: 1, m: (e) => e.k === 'done' && e.game === 'conj', go: 'conj' },
      'voc-any': { L: 'ko', cat: 'voc', t: 'Get 5 right in any word game', sub: 'Vocabulary · any unit', n: 5, m: (e) => e.k === 'right' && koVoc(e), go: 'vocab' },
      'voc-finish': { L: 'ko', cat: 'voc', t: 'Finish a word game', sub: 'Vocabulary · any unit', n: 1, m: (e) => e.k === 'done' && koVoc(e), go: 'vocab' },
      /* 228단계: 범위(단원) 없이 게임 종류만 — 공부 범위는 학습자마다 다름 · 한글 퀘스트 없음 */
      /* 일본어 */
      'ja-hira': { L: 'ja', cat: 'jal', t: 'Learn 3 hiragana letters', sub: 'Japanese Letters · ひらがな cards', n: 1, m: (e) => e.k === 'right' && e.game === 'ja-cards' && has(e, /ja-hira:/), go: 'ja-letters' },
      'ja-kata': { L: 'ja', cat: 'jal', t: 'Learn 3 katakana letters', sub: 'Japanese Letters · カタカナ cards', n: 1, m: (e) => e.k === 'right' && e.game === 'ja-cards' && has(e, /ja-kata:/), go: 'ja-letters' },
      'ja-listen-h': { L: 'ja', cat: 'jal', t: 'Hiragana: 5 right in Listen & Choose', sub: 'Japanese Letters · ひらがな', n: 5, m: (e) => e.k === 'right' && e.game === 'ja-listen' && has(e, /:hira:/), go: 'ja-letters' },
      'ja-listen-k': { L: 'ja', cat: 'jal', t: 'Katakana: 5 right in Listen & Choose', sub: 'Japanese Letters · カタカナ', n: 5, m: (e) => e.k === 'right' && e.game === 'ja-listen' && has(e, /:kata:/), go: 'ja-letters' },
      'ja-write': { L: 'ja', cat: 'jal', t: 'Write 3 Japanese letters', sub: 'Japanese Letters · Write', n: 3, m: (e) => e.k === 'right' && e.game === 'ja-write', go: 'ja-letters' },
      'ja-finish': { L: 'ja', cat: 'jal', t: 'Finish a Japanese letter game', sub: 'Listen & Choose or Write, to the end', n: 1, m: (e) => e.k === 'done' && /^ja-(listen|write)/.test(e.game || ''), go: 'ja-letters' },
      'ja-be': { L: 'ja', cat: 'jab', t: 'Learn 3 Japanese expressions', sub: 'Japanese · Basic Expressions', n: 1, m: (e) => e.k === 'right' && e.game === 'ja-be-learn', go: 'ja-be' },
      'ja-match': { L: 'ja', cat: 'jab', t: 'Get 3 right in Picture Match', sub: 'Japanese · Basic Expressions', n: 3, m: (e) => e.k === 'right' && e.game === 'ja-match', go: 'ja-be' },
      'ja-say': { L: 'ja', cat: 'jab', t: 'Say 3 Japanese expressions', sub: 'Japanese · Say It', n: 3, m: (e) => e.k === 'right' && e.game === 'ja-say', go: 'ja-be' },
      'jv-any': { L: 'ja', cat: 'jav', t: 'Get 5 right in any Japanese word game', sub: 'Japanese · Vocabulary', n: 5, m: (e) => e.k === 'right' && VOC.includes(e.game) && isJv(e), go: 'ja-voc' },
      'jv-finish': { L: 'ja', cat: 'jav', t: 'Finish a Japanese word game', sub: 'Japanese · Vocabulary', n: 1, m: (e) => e.k === 'done' && VOC.includes(e.game) && isJv(e), go: 'ja-voc' },
      /* 중국어 (병음 6단계) */
      'zh-words': { L: 'zh', cat: 'zhp', t: 'Try with words: 5 right', sub: 'Pinyin 5 · Try with words', n: 5, m: (e) => e.k === 'right' && (e.game === 'zh-words' || e.game === 'zh-word-listen'), go: 'zh-5' },
      'zh-be': { L: 'zh', cat: 'zhb', t: 'Learn 3 Chinese expressions', sub: 'Chinese · Basic Expressions', n: 1, m: (e) => e.k === 'right' && e.game === 'zh-be-learn', go: 'zh-be' },      // 226단계: 중국어 Basic Expressions (일본어와 같은 퀘스트)
      'zh-match': { L: 'zh', cat: 'zhb', t: 'Get 3 right in Picture Match', sub: 'Chinese · Basic Expressions', n: 3, m: (e) => e.k === 'right' && e.game === 'zh-match', go: 'zh-be' },
      'zh-say': { L: 'zh', cat: 'zhb', t: 'Say 3 Chinese expressions', sub: 'Chinese · Say It', n: 3, m: (e) => e.k === 'right' && e.game === 'zh-say', go: 'zh-be' },
      'zh-practice': { L: 'zh', cat: 'zhp', t: 'Get 5 right in Pinyin practice', sub: 'Pinyin · Practice', n: 5, m: (e) => e.k === 'right' && /^zh-(tones|vowels|finals|syllables)$/.test(e.game || ''), go: 'zh' },
      'zh-l-any': { L: 'zh', cat: 'zhp', t: 'Listen to 3 Pinyin sounds', sub: 'Pinyin · tap the sounds', n: 1, m: zhTap('[a-z]+'), go: 'zh' },
      'zh-finish': { L: 'zh', cat: 'zhp', t: 'Finish a Pinyin practice', sub: 'Any Pinyin step, to the end', n: 1, m: (e) => e.k === 'done' && /^zh-/.test(e.game || ''), go: 'zh' },
      /* 253단계: 영어 (Today's Reading) — 10개 · 기사·분야는 정하지 않음 */
      'en-read': { L: 'en', cat: 'enr', t: 'Read a story to the end', sub: "Today's Reading · hear every sentence", n: 1, m: (e) => e.k === 'done' && e.game === 'en-read', go: 'en' },
      'en-read2': { L: 'en', cat: 'enr', t: 'Read 2 stories to the end', sub: "Today's Reading · hear every sentence", n: 2, m: (e) => e.k === 'done' && e.game === 'en-read', go: 'en' },
      'en-listen': { L: 'en', cat: 'enr', t: 'Listen to a whole story', sub: "Today's Reading · Listen", n: 1, m: (e) => e.k === 'done' && e.game === 'en-listen', go: 'en' },
      'en-sent': { L: 'en', cat: 'enr', t: 'Listen to 5 sentences', sub: "Today's Reading · Listen", n: 5, m: (e) => e.k === 'right' && e.game === 'en-sent', go: 'en' },
      'en-tr': { L: 'en', cat: 'enr', t: 'Check 3 Korean translations', sub: "Today's Reading · 가", n: 3, m: (e) => e.k === 'right' && e.game === 'en-tr', go: 'en' },
      'en-word': { L: 'en', cat: 'enw', t: 'Look up 5 words', sub: "Today's Reading · tap a word", n: 5, m: (e) => e.k === 'right' && e.game === 'en-word', go: 'en' },
      'en-save': { L: 'en', cat: 'enw', t: 'Save 3 words', sub: 'My Vocabulary', n: 3, m: (e) => e.k === 'right' && e.game === 'en-save', go: 'en' },
      'en-voc': { L: 'en', cat: 'enw', t: 'Listen to 3 saved words', sub: 'My Vocabulary', n: 3, m: (e) => e.k === 'right' && e.game === 'en-voc', go: 'en-voc' },
      'en-shadow-s': { L: 'en', cat: 'ens', t: 'Shadow 5 sentences', sub: 'Shadowing', n: 5, m: (e) => e.k === 'right' && e.game === 'en-shadow-s', go: 'en' },
      'en-shadow': { L: 'en', cat: 'ens', t: 'Finish a Shadowing', sub: 'Shadowing · every sentence', n: 1, m: (e) => e.k === 'done' && e.game === 'en-shadow', go: 'en' },
    };
    /* 한국어 단원 퀘스트 'u:4-2:rain' · 일본어 어휘 주제 퀘스트 'j:countries:rain' */
    const VG = [
      ['any', 'get 5 right in any game', 'all games', 5, 'right', null],
      ['syllable', 'Picture Game, 5 right', 'Picture Game', 5, 'right', 'syllable'],
      ['merge', 'Jamo Game, 5 right', 'Jamo Game', 5, 'right', 'merge'],
      ['build', 'Check the Meaning, 5 right', 'Check the Meaning', 5, 'right', 'build'],
      ['rain', 'catch 5 words in Word Rain', 'Word Rain', 5, 'right', 'rain'],
      ['connect', 'finish Word Connect', 'Word Connect', 1, 'done', 'connect'],
      ['beat', 'Say It on the Beat', 'speaking', 1, 'done', 'beat'],
      ['swipe', 'learn 3 words with cards', 'Word Swipe', 1, 'right', 'swipe'],
    ];
    const vg = (g) => VG.find((x) => x[0] === g);
    /* 228단계: 게임 종류 퀘스트 (언어마다) — 'Play a Picture Game'처럼 한 판, 말하기·카드는 맞힌 수 */
    const langOfEv = (e) => (/(^|:)zv-/.test(e.evt || '') ? 'zh' : /(^|:)jv-/.test(e.evt || '') ? 'ja' : 'ko');
    const GT = [
      ['syllable', 'Play a Picture Game', 'Picture Game', 1, 'done'],
      ['build', 'Play Check the Meaning', 'Check the Meaning', 1, 'done'],
      ['merge', 'Play a Jamo Game', 'Jamo Game', 1, 'done'],
      ['connect', 'Play Word Connect', 'Word Connect', 1, 'done'],
      ['rain', 'Play Word Rain', 'Word Rain', 1, 'done'],
      ['beat', 'Play Say It on the Beat', 'Say It on the Beat', 1, 'done'],
      ['say', 'Say 3 words right', 'Say the Word', 3, 'right'],
      ['swipe', 'Learn words with Swipe to Learn', 'Learn Words', 1, 'right'],
    ];
    const GT_OF = { ko: { pre: 'kg-', cat: 'voc', go: 'vocab', name: 'Vocabulary', skip: [] }, ja: { pre: 'jg-', cat: 'jav', go: 'ja-voc', name: 'Japanese · Vocabulary', skip: ['merge', 'rain'] }, zh: { pre: 'zg-', cat: 'zhv', go: 'zh-voc', name: 'Chinese · Vocabulary', skip: ['merge', 'rain'] } };
    Object.keys(GT_OF).forEach((L) => { const o = GT_OF[L]; GT.filter((x) => !o.skip.includes(x[0])).forEach(([g, t, nm, n, k]) => { T[o.pre + g] = { L, cat: o.cat, t, sub: o.name + ' · ' + nm, n, m: (e) => e.k === k && e.game === g && langOfEv(e) === L, go: o.go }; }); });
    function topics() { try { return TEXTBOOKS.flatMap((b) => b.topics()); } catch (e) { return []; } }
    function decks() { try { return JV.D.decks.map((k) => k.id); } catch (e) { return []; } }
    function jvName(d) { try { return JV.D.decks.find((k) => k.id === d).en; } catch (e) { return d; } }
    const gm = (x, e) => e.k === x[4] && (x[5] ? e.game === x[5] : VOC.includes(e.game));
    function defOf(id) {
      if (T[id]) return Object.assign({ id }, T[id]);
      let m = /^u:([^:]+):(.+)$/.exec(id);
      if (m) {
        const x = vg(m[2]), u = m[1]; if (!x) return null;
        return { id, L: 'ko', cat: 'voc', t: `Unit ${u}: ${x[1]}`, sub: 'Vocabulary · ' + x[2], n: x[3], m: (e) => gm(x, e) && !isJv(e) && unitIn(e, u), go: 'unit:' + u + ':' + m[2] };
      }
      m = /^j:([^:]+):(.+)$/.exec(id);
      if (m) {
        const x = vg(m[2]), d = m[1], re = new RegExp('(^|:)jv-' + d.replace(/[-.]/g, '\\$&') + '[:\\s]'); if (!x) return null;
        return { id, L: 'ja', cat: 'jav', t: `${jvName(d)}: ${x[1]}`, sub: 'Japanese · Vocabulary · ' + x[2], n: x[3], m: (e) => gm(x, e) && has(e, re), go: 'jv:' + d + ':' + m[2] };
      }
      return null;
    }
    /* 같은 날 같은 학생 = 같은 순서 */
    function rng(seed) { let h = 2166136261; for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
    const pickN = (arr, n, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, Math.max(0, n)); };
    /* 한국어 단원: 최근에 공부한 단원 + 다음 단원 + 지난 단원 하나 (복습) */
    function units(S, r) {
      const all = topics().map((t) => t.id); if (!all.length) return [];
      const seen = []; (S.ledger || []).forEach((x) => { const m = /\b(\d+-\d+)\b/.exec(x.w || ''); if (m && all.includes(m[1]) && !seen.includes(m[1])) seen.push(m[1]); });
      const cur = seen[0] || all[0], i = all.indexOf(cur), next = all[Math.min(all.length - 1, i + 1)];
      const older = all.slice(0, Math.max(0, i)); const old = older.length ? older[Math.floor(r() * older.length)] : null;
      return [...new Set([cur, next, old].filter(Boolean))];
    }
    const ofL = (L, cat) => Object.keys(T).filter((id) => T[id].L === L && (!cat || T[id].cat === cat));
    function make(S, day, L) {
      const r = rng(day + '|' + L + '|' + ((S.profile && (S.profile.uid || S.profile.nick)) || '') + '|' + ((S.dog && S.dog.id) || '')), out = [];
      const add = (ids, n) => pickN(ids.filter((x) => !out.includes(x)), n, r).forEach((x) => out.push(x));
      const games = VG.map((x) => x[0]);
      if (L === 'ko') { add(ofL('ko', 'voc').filter((id) => /^kg-/.test(id)), 5); add(ofL('ko', 'be'), 1); add(ofL('ko', 'conj'), 1); }
      else if (L === 'ja') { add(ofL('ja', 'jal'), 3); add(ofL('ja', 'jab'), 2); add(ofL('ja', 'jav').filter((id) => /^jg-/.test(id)), 3); }
      else if (L === 'zh') { add(ofL('zh', 'zhp'), 2); add(ofL('zh', 'zhb'), 2); add(ofL('zh', 'zhv'), 4); }
      const n = N_OF[L] || N;
      add(ofL(L), n - out.length);      // 모자라면 같은 언어에서 (영어는 10개 모두, 순서만 섞음)
      return out.slice(0, n);
    }
    /* 저장: S.quests = { v: 3, d, sets: { ko, ja, zh }, p: {id: 수}, ok: {id: 1}, xp, last } — 날이 바뀌면 새로 */
    function state() {
      const S = Pet.S; if (!S) return null;
      const d = dayKey();
      if (!S.quests || S.quests.d !== d || S.quests.v !== 5 || !S.quests.sets) {
        const old = S.quests && S.quests.d === d ? S.quests : null;      // 같은 날 예전 모양(10개)에서 넘어오면 진행·XP는 이어 받음
        S.quests = { v: 5, d, sets: {}, pick: {}, p: old ? old.p || {} : {}, ok: old ? old.ok || {} : {}, xp: old ? old.xp || 0 : 0, last: (S.quests && S.quests.last) || '' };
        LANGS.forEach((x) => { const set = make(S, d, x.id); S.quests.sets[x.id] = set; const got = set.filter((id) => S.quests.ok[id]).slice(0, PICK); if (got.length) S.quests.pick[x.id] = got; });      // 이미 끝낸 퀘스트는 고른 것으로
        try { Pet.save('quests'); } catch (e) { /* 무시 */ }
      }
      const q = S.quests; let add = false;      // 253단계: 오늘 이미 만든 퀘스트에 새 언어(영어)만 더함 — 고른 것·진행은 그대로
      LANGS.forEach((x) => { if (!q.sets[x.id]) { q.sets[x.id] = make(S, d, x.id); add = true; } });
      if (add) { try { Pet.save('quests'); } catch (e) { /* 무시 */ } }
      return S.quests;
    }
    const picksOf = (q, L) => ((q.pick || (q.pick = {}))[L] || []).filter((id) => (q.sets[L] || []).includes(id));
    function list(L) { const q = state(); if (!q) return []; L = L || q.last || 'ko'; const pk = picksOf(q, L); return (q.sets[L] || []).map(defOf).filter(Boolean).map((x) => Object.assign(x, { have: Math.min(x.n, q.p[x.id] || 0), done: !!q.ok[x.id], picked: pk.includes(x.id) })); }
    const doneOf = (L) => list(L).filter((x) => x.picked && x.done).length;
    const left = (L) => Math.max(0, PICK - doneOf(L));
    const ready = (L) => { const q = state(); return !!q && picksOf(q, L).length >= PICK; };      // 4개를 다 골랐음
    /* 고른 퀘스트를 다 채웠으면 끝 (+1 XP · 알림) */
    function finish(q, ids) {
      const fin = [];
      ids.forEach((id) => { const x = defOf(id); if (!x || q.ok[id] || (q.p[id] || 0) < x.n) return; const L = Object.keys(q.sets).find((k) => picksOf(q, k).includes(id)); if (!L) return; q.ok[id] = 1; fin.push(x); });
      fin.forEach((x) => { const r = Pet.xpAdd(1, 'Quest: ' + x.t); if (r && r.added) q.xp = (q.xp || 0) + r.added; });
      fin.forEach((x, k) => setTimeout(() => toast(x), 400 + k * 1800));
      return fin.length;
    }
    function tick(e) {
      if (!Pet.ready || !Pet.S) return;
      const q = state(); if (!q) return; let changed = false;
      const ids = [...new Set(Object.values(q.sets).flat())];
      for (const id of ids) {                                        // 8개 모두 진행은 셈 (고르기 전에 한 것도 남음) · 끝(+XP)은 고른 4개만
        if (q.ok[id]) continue; const x = defOf(id); if (!x || (q.p[id] || 0) >= x.n) continue;
        let hit = false; try { hit = x.m(e); } catch (err) { hit = false; }
        if (!hit) continue;
        q.p[id] = Math.min(x.n, (q.p[id] || 0) + 1); changed = true;
      }
      if (!changed) return;
      finish(q, ids);
      try { Pet.save('quests'); } catch (err) { /* 무시 */ }
      window.dispatchEvent(new CustomEvent('quest-change'));
    }
    window.addEventListener('study-ev', (ev) => { try { tick(ev.detail || {}); } catch (e) { console.error('quest', e); } });
    window.addEventListener('quest-change', () => { try { paintBtn(document); } catch (e) { /* 무시 */ } });
    const langOf = (id) => LANGS.find((x) => x.id === id) || LANGS[0];
    function toast(x) {
      if (document.querySelector('.sk-toast, .qs-toast')) return void setTimeout(() => toast(x), 1200);      // 불꽃 알림·다른 퀘스트 알림과 겹치지 않게 차례로
      const lg = langOf(x.L);
      const t = h('div', 'qs-toast', `<span class="qs-ic">${QUEST_IC}</span><span class="qs-tx"><b>Quest complete! <em>+1 XP</em></b><small>${esc(lg.name)} · ${esc(x.t)} · ${doneOf(x.L)}/${PICK}</small></span>`);
      t.setAttribute('role', 'status'); document.body.appendChild(t);
      try { Sound.chime ? Sound.chime() : Sound.pop(); } catch (e) { /* 무시 */ }
      setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
    }
    /* 가는 곳 */
    function go(where) {
      try {
        if (where === 'hangul') return Shell.go(HangulScreen);
        if (where === 'basic') return Shell.go(BasicMenu);
        if (where === 'conj') return Shell.go(ConjBooks);
        if (where === 'vocab') return Shell.go(VocabBooks);
        if (where === 'ja-letters') return Shell.go(Ja.JaLetters);
        if (where === 'ja-be') return Shell.go(Ja.JaBEMenu);
        if (where === 'ja-voc') return Shell.go(JV.Topics);
        if (where === 'zh-be') return Shell.go(Ja.ZhBEMenu);
        if (where === 'zh-voc') return Shell.go(ZV.Levels);
        if (where === 'en') return Shell.go(En.Home);
        if (where === 'en-voc') return Shell.go(En.Vocab);
        const C = () => pinyinCourse();
        if (where === 'zh') return Shell.go(C().menu || C().hub);
        if (where === 'zh-charts') return Shell.go(C().charts || C().menu || C().hub);
        let m = /^zh-(\d)$/.exec(where || '');
        if (m) return C().reference ? Shell.go(C().reference, +m[1] - 1) : Shell.go(C().menu || C().hub);
        m = /^jv:([^:]+):?(.*)$/.exec(where || '');
        if (m) {
          const tp = JV.topic(m[1]), G = { syllable: SylDrag, build: BuildWord, connect: ConnectGame, rain: RainGame, beat: BeatGame }[m[2]];
          if (!G) return Shell.go(JV.Modes, tp);
          try { JV.use(tp); } catch (e) { /* 무시 */ }
          return Shell.go(G, tp);
        }
        m = /^unit:([^:]+):(.+)$/.exec(where || '');
        if (m) {
          const tp = topics().find((t) => t.id === m[1]); if (!tp) return Shell.go(VocabBooks);
          const G = { merge: MergeGame, syllable: SylDrag, build: BuildWord, connect: ConnectGame, rain: RainGame, beat: BeatGame }[m[2]];
          return G ? Shell.go(G, tp) : Shell.go(Modes, tp);
        }
        Shell.go(Hub);
      } catch (e) { console.error('quest go', e); try { Shell.go(Hub); } catch (err) { /* 무시 */ } }
    }
    /* 방 단추: 숫자 = 마지막으로 고른 언어(처음엔 한국어)의 남은 퀘스트 */
    const btnHTML = () => `<button class="study-cta quest-cta in-room" type="button" aria-haspopup="dialog"><span class="sc-ic">${QUEST_IC}<i class="qs-badge" aria-hidden="true"></i></span><span class="sc-tx" aria-hidden="true"><b>Quests</b></span></button>`;
    function paintBtn(root) {
      const b = root && root.querySelector('.quest-cta'); if (!b || !Pet.ready || !Pet.S || !Pet.S.dog) { if (b) b.hidden = true; return; }
      b.hidden = false; const q = state(), L = (q && q.last) || 'ko', n = left(L), bd = b.querySelector('.qs-badge');
      bd.textContent = n ? String(n) : '✓'; bd.classList.toggle('all', !n);
      b.setAttribute('aria-label', `Today's quests: ${langOf(L).name}, ${n} left`);
    }
    const CAT_IC = { hg: '한', voc: '단', be: '표', conj: '활', jal: 'あ', jab: '表', jav: '語', zhp: '拼', zhl: '音', zhb: '表', zhv: '词', enr: 'R', enw: 'W', ens: 'S' };
    const CAT_L = { jal: 'ja', jab: 'ja', jav: 'ja', zhp: 'zh-CN', zhl: 'zh-CN', zhb: 'zh-CN', zhv: 'zh-CN', enr: 'en', enw: 'en', ens: 'en' };
    /* 다음 퀘스트까지 남은 시간 (기기 현지 자정에 새로) */
    const nowMs = () => (typeof Pet.now === 'function' ? Pet.now() : Date.now());
    function resetLeft() { const n = nowMs(), d = new Date(n); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - n; }
    function resetTxt() { const m = Math.max(1, Math.ceil(resetLeft() / 60000)), hh = Math.floor(m / 60); return hh ? `${hh}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`; }
    const RESET_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    function sheet(html) {
      const el = h('div', 'qs-sheet', `<div class="qs-shade"></div><section class="qs-box" role="dialog" aria-modal="true" aria-label="Today's quests">${html}</section>`);
      const x0 = el.querySelector('.qs-x');
      if (x0) {
        const t0 = resetTxt(); x0.insertAdjacentHTML('beforebegin', `<span class="qs-reset" role="timer" aria-label="New quests in ${t0}">${RESET_IC}<b>${t0}</b></span>`);
        const rs = el.querySelector('.qs-reset'), day = dayKey();
        const paintReset = () => {
          if (!el.isConnected) return void clearInterval(tm);
          if (dayKey() !== day) { clearInterval(tm); close(el); return; }      // 자정이 지나면 닫음 (다시 열면 새 퀘스트)
          const t = resetTxt(); rs.querySelector('b').textContent = t; rs.setAttribute('aria-label', 'New quests in ' + t);
        };
        const tm = setInterval(paintReset, 15000);
      }
      document.body.appendChild(el);
      el.querySelector('.qs-shade').addEventListener('click', () => close(el));
      requestAnimationFrame(() => el.classList.add('on'));
      return el;
    }
    function close(el) { el.classList.add('out'); setTimeout(() => el.remove(), 220); }
    /* 1) 언어 고르기 */
    function open() {
      if (document.querySelector('.qs-sheet')) return;
      const q = state(); if (!q) return;
      const el = sheet(`<header class="qs-head"><span class="qs-hic">${QUEST_IC}</span><div><h2>Today's Quests</h2></div><button class="qs-x" type="button" aria-label="Close">✕</button></header>
        <div class="qs-langs">${LANGS.map((x) => { const d = doneOf(x.id); return `<button class="qs-lang${d >= PICK ? ' all' : ''}" type="button" data-l="${x.id}" aria-label="${x.name}: ${d} of ${PICK} done">
          <span class="ql-ic" lang="${x.lang}" aria-hidden="true">${x.ic}</span><span class="ql-tx"><b>${x.name}</b><span class="ql-bar" aria-hidden="true"><i style="width:${d / PICK * 100}%"></i></span></span>
          <span class="ql-n" aria-hidden="true">${d >= PICK ? CHECK_IC : `<span><b>${d}</b>/${PICK}</span>`}<em>+${d} XP</em></span></button>`; }).join('')}</div>
      `);
      el.querySelector('.qs-x').addEventListener('click', () => { Sound.tap(); close(el); });
      el.querySelectorAll('.qs-lang').forEach((b) => b.addEventListener('click', () => {
        Sound.tap(); q.last = b.dataset.l; try { Pet.save('quests'); } catch (e) { /* 무시 */ }
        el.remove(); openList(b.dataset.l); paintBtn(document);
      }));
      const f = el.querySelector('.qs-lang'); if (f) f.focus({ preventScroll: true });
    }
    /* 2) 고른 언어의 퀘스트: 8개 중 4개 고르기 → 고른 4개만 (Go) */
    function openList(L, repick) {
      const q = state(); if (!q) return;
      const all = list(L), lg = langOf(L), mine = all.filter((x) => x.picked);
      const pickMode = repick || mine.length < PICK;
      const head = `<header class="qs-head"><button class="qs-bk" type="button" aria-label="Back to languages">‹</button><span class="qs-hic ql-ic" lang="${lg.lang}" aria-hidden="true">${lg.ic}</span><div><h2>${lg.name} Quests</h2></div><button class="qs-x" type="button" aria-label="Close">✕</button></header>`;
      const cat = (x) => `<span class="qs-cat" lang="${CAT_L[x.cat] || 'ko'}" aria-hidden="true">${CAT_IC[x.cat] || '★'}</span>`;
      let el;
      if (pickMode) {
        let sel = mine.map((x) => x.id);
        const locked = (x) => x.picked && (x.done || x.have > 0);      // 이미 시작한(진행이 있는) 고른 퀘스트는 못 뺌
        el = sheet(`${head}
          <div class="qs-pk" aria-live="polite"><b>Pick ${PICK}</b><span class="qs-dots" aria-hidden="true"></span></div>
          <ol class="qs-list pick">${all.map((x) => `<li><button type="button" class="qs-it qs-pi${x.done ? ' done' : ''}" data-c="${x.cat}" data-id="${x.id}" aria-pressed="false"${locked(x) ? ' data-lock="1"' : ''}>
            ${cat(x)}<span class="qs-main"><b>${esc(x.t)}</b>${x.n > 1 && x.have && !x.done ? `<span class="qs-bar" aria-hidden="true"><i style="width:${(x.have / x.n) * 100}%"></i></span>` : ''}</span>
            <span class="qs-ck" aria-hidden="true">${CHECK_IC}</span></button></li>`).join('')}</ol>
          <button type="button" class="qs-start" disabled>Start</button>`);
        const paint = () => {
          el.querySelectorAll('.qs-pi').forEach((b) => { const on = sel.includes(b.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('off', !on && sel.length >= PICK); });
          el.querySelector('.qs-dots').innerHTML = Array.from({ length: PICK }, (_, k) => `<i class="${k < sel.length ? 'on' : ''}"></i>`).join('');
          const st = el.querySelector('.qs-start'); st.disabled = sel.length < PICK; st.classList.toggle('ready', sel.length >= PICK);
        };
        el.querySelectorAll('.qs-pi').forEach((b) => b.addEventListener('click', () => {
          const id = b.dataset.id, i = sel.indexOf(id);
          if (i >= 0) { if (b.dataset.lock) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; } sel.splice(i, 1); }
          else if (sel.length < PICK) sel.push(id); else { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
          Sound.tap(); paint();
        }));
        el.querySelector('.qs-start').addEventListener('click', () => {
          if (sel.length < PICK) return; Sound.tap();
          q.pick[L] = sel.slice(); finish(q, sel);
          try { Pet.save('quests'); } catch (e) { /* 무시 */ }
          window.dispatchEvent(new CustomEvent('quest-change'));
          el.remove(); openList(L);
        });
        paint();
      } else {
        const n = mine.filter((x) => x.done).length, fresh = !mine.some((x) => x.done || x.have > 0);
        el = sheet(`${head}
          <div class="qs-prog"><i style="width:${(n / PICK) * 100}%"></i></div>
          <ol class="qs-list">${mine.map((x) => `<li class="qs-it${x.done ? ' done' : ''}" data-c="${x.cat}">
            ${cat(x)}<span class="qs-main"><b>${esc(x.t)}</b>${x.n > 1 && !x.done ? `<span class="qs-bar" aria-hidden="true"><i style="width:${(x.have / x.n) * 100}%"></i></span>` : ''}</span>
            ${x.done ? `<span class="qs-ok" aria-label="Done, +1 XP">${CHECK_IC}<em>+1 XP</em></span>` : `<button class="qs-go" type="button" data-go="${x.go}" aria-label="Go: ${esc(x.t)}">${x.n > 1 ? `<small>${x.have}/${x.n}</small>` : ''}Go</button>`}
          </li>`).join('')}</ol>
          ${fresh ? '<button type="button" class="qs-chg">↺ Change</button>' : ''}`);
        el.querySelectorAll('.qs-go').forEach((b) => b.addEventListener('click', () => { Sound.tap(); el.remove(); go(b.dataset.go); }));
        const c = el.querySelector('.qs-chg'); if (c) c.addEventListener('click', () => { Sound.tap(); el.remove(); openList(L, true); });
      }
      el.querySelector('.qs-x').addEventListener('click', () => { Sound.tap(); close(el); });
      el.querySelector('.qs-bk').addEventListener('click', () => { Sound.tap(); el.remove(); open(); });
      const f = el.querySelector('.qs-go, .qs-pi') || el.querySelector('.qs-x'); if (f) f.focus({ preventScroll: true });
    }
    return { state, list, left, ready, tick, open, openList, go, btnHTML, paintBtn, defOf, make, resetTxt, LANGS, N, N_OF, PICK };
  })();
  window.__quest = DailyQuest;      // 확인용
