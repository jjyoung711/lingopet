
  /* ═════════ 펫 키우기 + 학습 기록: 저장소 · 세션 · 화면 (PATCHED-HUB) ═════════ */
  const HR = 3600000;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cleanName = (s, n) => String(s || '').replace(/[<>&"'`\\/]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const GAME_NAMES = { 'toeic-p5': 'English · TOEIC Part 5', 'toeic-rc': 'English · TOEIC Part 6–7', 'zh-tones':'Chinese · Four tones', 'zh-vowels':'Chinese · Vowels', 'zh-initials':'Chinese · Initials', 'zh-finals':'Chinese · More finals', 'zh-syllables':'Chinese · Build syllables', 'zh-words':'Chinese · Read words', 'zh-word-listen':'Chinese · Listen & Choose', 'zh-sounds':'Chinese · Learn sounds', 'zh-be-learn':'Chinese · Basic Expressions', 'zh-match':'Chinese · Picture Match', 'zh-say':'Chinese · Say the Word', 'ja-listen': 'Japanese · Listen & Choose', 'ja-write': 'Japanese · Write', 'ja-match': 'Japanese · Picture Match', 'ja-say': 'Japanese · Say the Word', conj: 'SNU Korean+ · Conjugation', merge: 'SNU Korean+ · Jamo Game', syllable: 'SNU Korean+ · Picture Game', build: 'SNU Korean+ · Check the Meaning', rain: 'SNU Korean+ · Word Rain', connect: 'SNU Korean+ · Word Connect', beat: 'SNU Korean+ · Say It on the Beat', 'hg-beat': 'Hangul · Say It on the Beat', 'hg-connect': 'Hangul · Word Connect', 'hg-syllable': 'Hangul · Picture Game', match: 'SNU Korean+ · Word Match', swipe: 'SNU Korean+ · Word Swipe', 'hg-swipe': 'Hangul · Learn Words', quest: 'Find my pet',
    'hg-letter': 'Hangul · Letter Game', 'hg-word': 'Hangul · Picture Game', 'hg-meaning': 'Hangul · Total Review · Check the Meaning', 'hg-build': 'Hangul · Jamo Game', 'hg-rv-build': 'Hangul · Total Review · Jamo Game', 'hg-syl': 'Hangul · Total Review · Picture Game', 'hg-rain': 'Hangul · Total Review · Word Rain',
    'hg-f6-sort': 'Hangul · Final Consonants · Sort', 'hg-f6-listen': 'Hangul · Final Consonants · Listen', 'hg-f6-read': 'Hangul · Final Consonants · Build & Read',
    'hg-sounds': 'Hangul · Learn Sounds', say: 'SNU Korean+ · Say the Word', 'hg-say': 'Hangul · Say the Word', 'be-say': 'Basic Expressions · Say the Word', 'be-match': 'Basic Expressions · Picture Match', 'hg-cards': 'Hangul · Word Cards', 'hg-write': 'Hangul · Write Letters', 'hg-intro-play': 'Hangul · Introduction', 'hg-finals': 'Hangul · Final Consonants', 'hg-f6-learn': 'Hangul · Final Consonants · Learn' };
  const withTimeout = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((r) => setTimeout(() => r(null), ms))]);

  /* 190단계: 졸업 연습 모드 (숨김) — 주소 끝 #grad-try 또는 홈 버전 글자 5번 탭. 진짜 저장과 따로 '연습용 복사본'에만 저장 */
  const GRAD_TRY = (() => { try { if (/#grad-try\b/.test(location.hash)) sessionStorage.setItem('grad-try', '1'); return sessionStorage.getItem('grad-try') === '1'; } catch (e) { return false; } })();
  const REAL_KEY = 'korean-study-guest-v1', TRY_KEY = 'korean-study-gradtry-v1';
  window.addEventListener('hashchange', () => { if (!GRAD_TRY && /#grad-try\b/.test(location.hash)) location.reload(); });      // 열린 탭에서 주소에 #grad-try만 붙였을 때
  /* 저장소 1: 게스트 데모 (이 브라우저에만 저장) */
  function GuestStore(KEY = REAL_KEY) {
    return {
      mode: 'guest',
      load() { try { const o = JSON.parse(store.get(KEY) || 'null'); return o && o.v === 3 ? o : null; } catch (e) { return null; } },
      save(S) { store.set(KEY, JSON.stringify(S)); return Promise.resolve(true); },
      saveNow(S) { try { const j = JSON.stringify(S); localStorage.setItem(KEY, j); return Promise.resolve(localStorage.getItem(KEY) === j); } catch (e) { return Promise.resolve(false); } },      // 171단계: 결제처럼 저장이 꼭 돼야 하는 일 (실패를 알려 줌)
      flush() { return Promise.resolve(true); },
      subscribe(cb) { const f = (e) => { if (e.key === KEY && e.newValue) { try { cb(JSON.parse(e.newValue)); } catch (err) { /* 무시 */ } } }; window.addEventListener('storage', f); return () => window.removeEventListener('storage', f); },
      clear() { store.set(KEY, ''); },
    };
  }
  /* 저장소 2: Claude 계정 (data/users/<내 id>/learner — 다른 사람은 읽기·쓰기 불가) */
  function AccountStore(db, uid, onFail) {
    const ref = db.doc('data/users/' + uid + '/learner');
    let chain = Promise.resolve(), pending = null, t = 0;
    const write = () => {
      clearTimeout(t); t = 0;
      if (!pending) return chain;
      const body = JSON.parse(JSON.stringify(pending)); pending = null;
      chain = chain.then(() => ref.set(body)).then(() => true, (e) => { onFail(e); return false; });
      return chain;
    };
    return {
      mode: 'account',
      load() { return ref.get().then((s) => (s.exists ? JSON.parse(JSON.stringify(s.data())) : null)); },   // 받은 문서는 읽기 전용이라 복사해서 씀
      save(S) { pending = S; if (!t) t = setTimeout(write, 600); return Promise.resolve(true); },
      saveNow(S) { pending = S; return write(); },      // 171단계: 바로 쓰고 결과(true/false)를 기다림
      flush: write,
      subscribe(cb) { try { return ref.onSnapshot((s) => { if (s.exists && !s.metadata.hasPendingWrites) cb(JSON.parse(JSON.stringify(s.data()))); }, () => {}); } catch (e) { return () => {}; } },
      clear() { return ref.delete(); },
    };
  }

  /* 195단계: 펫 옮기기 코드 — gzip(가능하면) + base64url. 'g' 압축 · 'p' 그대로 */
  async function packText(txt) {
    const bytes = new TextEncoder().encode(txt); let out = null, tag = 'p';
    if (typeof CompressionStream !== 'undefined') { try { out = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); tag = 'g'; } catch (e) { out = null; tag = 'p'; } }
    if (!out) out = bytes;
    let bin = ''; for (let i = 0; i < out.length; i += 0x8000) bin += String.fromCharCode.apply(null, out.subarray(i, i + 0x8000));
    return tag + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function unpackText(code) {
    const tag = code[0], b = code.slice(1).replace(/-/g, '+').replace(/_/g, '/'), bin = atob(b + '='.repeat((4 - (b.length % 4)) % 4));
    const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    if (tag === 'g') return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return new TextDecoder().decode(u);
  }
  /* 197단계: 입양 미리보기 = 그 품종의 아기 (stage baby · status adoptionPreview) */
  const babyPreview = (id, cls) => (typeof GRAD_ON !== 'undefined' && GRAD_ON && typeof Baby !== 'undefined' && Baby.has(breedOf(id)) ? Baby.svg(breedOf(id), cls.includes('happy') ? 'happy' : 'normal', cls, '', breedOf(id)) : '');
  /* ───────── 세션: 화면과 게임이 쓰는 창구 ───────── */
  /* 300단계: 같은 펫의 계정 저장본을 가져올 때(더 많이 진행한 기기의 기록) 이 기기에만 있던 진열장 구매·배치·선반 기록을 합침
     (그쪽에 같은 진열장이 없을 때만 · 자리가 겹치면 보관함으로 · 선반 물건이 다른 곳에 있으면 그 칸은 비움 · 코인은 그대로) */
  /* 문 선택: 계정 기록에 그 문 칸이 '없으면'(옛 버전이 올린 기록) 이 기기의 선택을 지킴 · 칸이 있으면(null = 자동으로 돌려 둠 포함) 계정 선택을 따름 */
  function keepDoors(L0, N) {
    const ld = L0 && L0.deco && L0.deco.doors; if (!ld || typeof ld !== 'object' || !N.deco || typeof N.deco !== 'object') return;
    const nd = N.deco.doors && typeof N.deco.doors === 'object' ? N.deco.doors : (N.deco.doors = {});
    ['front', 'bath'].forEach((k) => { if (nd[k] === undefined && ld[k] !== undefined) nd[k] = ld[k]; });
  }
  function keepCabs(L0, N) {
    if (!L0.home) return; N.home = N.home || {};
    const cab = (id) => !!(FURN[id] && FURN[id].line === 'displaycabinet'), cp = (o) => JSON.parse(JSON.stringify(o));
    for (const sp in L0.home) {
      const lh = L0.home[sp]; if (!lh || !lh.items) continue;
      const nh = N.home[sp] || (N.home[sp] = Object.assign(cp(lh), { items: {} })); nh.items = nh.items || {};
      for (const id in lh.items) {
        if (!cab(id) || nh.items[id]) continue;
        const rec = cp(lh.items[id]);
        if (rec.slot != null && Object.keys(nh.items).some((k) => nh.items[k] && nh.items[k].slot === rec.slot)) { rec.slot = null; delete rec.pos; }
        const onShelf = (x) => Object.keys(nh.items).some((k) => cab(k) && Array.isArray(nh.items[k].shelf) && nh.items[k].shelf.includes(x));
        if (Array.isArray(rec.shelf)) rec.shelf = rec.shelf.map((x) => {
          if (!x) return null;
          if (!nh.items[x]) { if (!lh.items[x]) return null; nh.items[x] = Object.assign(cp(lh.items[x]), { slot: null }); delete nh.items[x].pos; return x; }
          return nh.items[x].slot != null || onShelf(x) ? null : x;
        });
        nh.items[id] = rec; window.__cabKept = (window.__cabKept || 0) + 1;
      }
    }
  }
  const OUTFITS_OFF = true;      // 12/21 09:58 ET 사용자: 입는 옷(몸통 의상) 없앰 — 표시·판매·구매 함수 모두 끔, 저장된 옷 기록은 보존
const Pet = (() => {
    let S = PetCore.blank('guest', Date.now()), st = null, mode = 'connecting', notice = '', owner = false, offset = 0, skew = 0;
    let shared = { pauses: [] }, sharedRef = null, db = null, unsub = null, ready = false;
    let gradBusy = false;
    let vilBusy = false;
    const teacher = /#teacher\b/.test(location.hash);
    const queue = [], subs = new Set();
    const now = () => Date.now() + offset + skew * HR;
    const localPause = () => { try { return JSON.parse(store.get('korean-study-demo-pause') || '[]'); } catch (e) { return []; } };
    const OUT_LOVE = 5;      // 295단계: 친구가 한 번 쓰다듬을 때 애정도
    const outP = () => (Array.isArray(S.outs) ? S.outs : []).filter((o) => o && o.from && o.to).map((o) => ({ from: o.from, to: o.to }));      // 226단계: 친구 집에 외출한 동안은 게이지가 멈춤
    const pauses = () => PET_CONFIG.pauses.concat(shared.pauses || [], mode === 'guest' ? localPause() : [], outP());
    const emit = (type, data) => subs.forEach((f) => { try { f(type, data); } catch (e) { console.error(e); } });
    function commit(type, data) {
      if (!ready) return;
      if (type === 'home' && Village.state(S)) Village.sync(S);      // 내 섬마을: 놓기·넣기·옮기기·사기 직후 바깥 모양과 비율을 바로 다시 계산
      S.rev = (S.rev || 0) + 1; S.savedAt = now();
      st.save(S); emit(type || 'change', data);
    }
    function adoptRemote(o) { if (o && o.v === 3 && (o.rev || 0) > (S.rev || 0)) { S = PetCore.upgrade(o); emit('change', 'remote'); } }
    function startGuest(msg) {
      if (unsub) unsub();
      st = GuestStore(GRAD_TRY ? TRY_KEY : REAL_KEY); mode = 'guest'; notice = msg || '';
      let first = st.load();
      if (!first && GRAD_TRY) { try { const o = JSON.parse(localStorage.getItem(REAL_KEY) || 'null'); if (o && o.v === 3) first = o; } catch (e) { /* 무시 */ } }      // 연습 첫 시작: 지금 펫을 복사해 옴 (진짜 저장은 그대로)
      S = PetCore.upgrade(first || PetCore.blank('guest', now()));      // 예전 저장(장난감 '보유' 표시 등)은 여기서 한 번 새 구조로
      if (GRAD_TRY && S.coins) S.coins.balance = Math.max(S.coins.balance || 0, 10000);      // 298단계: 개발자(연습) 모드 = 코인 10,000 (복사본에만)
      unsub = st.subscribe(adoptRemote);
    }
    async function serverClock() {   // 서버 시간 (응답 Date 헤더). 실패하면 기기 시간
      try { const r = await withTimeout(fetch(location.href, { method: 'HEAD', cache: 'no-store' }), 4000); const d = r && Date.parse(r.headers.get('Date')); if (d) offset = d - Date.now(); } catch (e) { /* 기기 시간 */ }
    }
    async function boot() {
      const C = !GRAD_TRY && window.claude && typeof window.claude.use === 'function' ? window.claude : null;      // 연습 모드는 계정에 쓰지 않음
      let user = null, uid = null;
      if (C) {
        [db, user] = await Promise.all([withTimeout(C.use('db'), 9000), withTimeout(C.use('user'), 9000)]);
        if (user) { uid = await withTimeout(user.id(), 4000); owner = !!(await withTimeout(user.isOwner(), 4000)); }
      }
      if (db && uid) {
        await serverClock();
        const acc = AccountStore(db, uid, () => {
          if (mode !== 'account') return;
          const keep = S; startGuest('This account cannot save here, so you are in Guest demo on this device.');
          if (!S.profile && keep.profile) { S = keep; S.mode = 'guest'; st.save(S); }
          emit('mode');
        });
        const got = await withTimeout(acc.load().then((d) => ({ d })), 9000);   // 시간 초과와 '아직 없음'을 구분 (기록을 덮어쓰지 않도록)
        if (got) {
          st = acc; mode = 'account';
          S = PetCore.upgrade(got.d && got.d.v === 3 ? got.d : PetCore.blank('account', now()));
          unsub = st.subscribe(adoptRemote);
        } else startGuest('Your account could not be reached, so this is a Guest demo on this device for now.');
      } else startGuest();
      if (db) {   // 관리자 설정 (돌봄 감소 일시 정지)
        try { sharedRef = db.doc('config/settings'); sharedRef.onSnapshot((s) => { shared = (s.exists && JSON.parse(JSON.stringify(s.data()))) || { pauses: [] }; emit('change', 'pause'); }, () => {}); } catch (e) { sharedRef = null; }
      }
      ready = true;
      try { const st0 = S.settings || {}; AudioHub.adopt(st0.audio || (mode === 'account' ? { bgmOn: st0.music !== false, sfxOn: st0.sound !== false, sfxVol: typeof st0.volume === 'number' ? st0.volume : undefined } : null)); } catch (e) { /* 무시 */ }      // 계정에 저장된 소리 설정(곡·켜짐·음량)을 이어받음
      queue.splice(0).forEach((f) => f());
      emit('mode'); emit('change', 'boot');
    }
    window.addEventListener('pagehide', () => { if (st) st.flush(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && st) st.flush(); });
    const later = (f) => { if (ready) f(); else queue.push(f); };

    /* 코인 거래 하나: 거래 ID(evt)마다 한 번만 반영하고 바로 저장 (+1 / −1, 0 아래로 안 내려감). 잔액은 S.coins.balance 하나뿐 */
    function judge(evt, kind, game, why, amount) {
      if (!ready) { queue.push(() => judge(evt, kind, game, why, amount)); return { ok: true, queued: true, delta: 0 }; }   // 저장소가 아직 준비 중이면 버리지 않고 준비된 뒤 반영 (앱을 켜자마자 푼 문제)
      const r = PetCore.award(S, evt, kind, game, why, now(), amount);
      if (r.ok) { commit('coins', r.delta); emit('coin-fx', r.delta); if (kind === 'right') studyEv({ k: 'right', game, evt, why }); }      // 207단계: 퀘스트가 듣는 공부 신호
      return r;
    }
    /* 207단계: 공부 신호 (퀘스트가 셈) — right(정답·듣기 코인) · done(한 판 끝) · lesson(한글 강의·활동 끝) */
    function studyEv(d) { try { window.dispatchEvent(new CustomEvent('study-ev', { detail: d })); } catch (e) { /* 무시 */ } }
    let studyBuf = {}, useBuf = 0;
    /* 학습 시간(게임 화면)과 앱 사용 시간(어느 화면이든)을 기록에 더함. 사용 시간만 있을 때는 1분에 한 번만 저장 */
    function flushStudy(force) {
      if (!ready) return;
      const t = now(); let any = false;
      for (const g in studyBuf) { PetCore.study(S, g, studyBuf[g], t); any = true; }
      studyBuf = {};
      if (useBuf > 0 && (any || force === true || useBuf >= 60000)) { PetCore.use(S, useBuf, t); useBuf = 0; any = true; }
      if (any) commit('study');
    }
    setInterval(flushStudy, 15000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && ready && S.dog && typeof GRAD_ON !== 'undefined' && GRAD_ON) { try { const r = PetCore.xpSync(S, now(), pauses()); if (r && r.changed) commit('xp', r); } catch (e) { /* 무시 */ } } });      // 171단계: 앱으로 돌아오면 생존 XP 정산
    document.addEventListener('visibilitychange', () => { if (document.hidden && !window.__skipExitSave) { flushStudy(true); if (st) st.flush(); } });
    window.addEventListener('pagehide', () => { if (window.__skipExitSave) return; flushStudy(true); if (st) st.flush(); });      // __skipExitSave: 시험에서 저장값을 직접 바꾼 뒤 새로고침할 때만 씀

    const view = () => (S.dog ? PetCore.view(S.dog, now(), pauses()) : null);
    function settleIfEnded() {   // 끝난 상태(무지개다리·가출)는 한 번 확정해서 저장
      const v = view();
      if (v && v.status !== 'home' && S.dog.status === 'home') { PetCore.settle(S, now(), pauses()); commit('dog'); }
      return view();
    }
    boot();
    return {
      get S() { return S; }, get mode() { return mode; }, get ready() { return ready; }, get notice() { return notice; },
      get owner() { return owner; }, get teacher() { return teacher || owner; }, get hasShared() { return !!sharedRef; },
      gradTry: GRAD_TRY,
      tryReady() {      // 연습: 지금 펫을 140 XP(졸업 가능) + 코인 200 이상으로
        if (!GRAD_TRY || !ready) return false;
        settleIfEnded(); const D = S.dog; if (!D || D.status !== 'home') return false;
        const t = now(); D.xp = { v: PET_CONFIG.grad.xpMax, seg: t, nx: t + 864e5, at: t, src: 'born', told: 1 };
        S.coins.balance = Math.max(S.coins.balance || 0, PET_CONFIG.grad.price);
        commit(); return true;
      },
      /* 195단계: 펫 옮기기 — 이 기기의 기록 전체를 글자 코드 하나로 (아이폰: 사파리 ↔ 홈 화면 앱은 저장 공간이 따로) */
      snapshot() {      // 226단계: 이 기기의 기록 전체 (계정 백업·펫 옮기기가 같이 씀)
        flushStudy(true);
        const ls = {}; try { Object.keys(localStorage).filter((k) => /^(lrh-|hub-|hero-|snu-)/.test(k)).forEach((k) => { const v = localStorage.getItem(k); if (v != null && v.length < 300000) ls[k] = v; }); } catch (e) { /* 무시 */ }
        return { app: 'lingopet', v: 1, t: now(), S: JSON.parse(JSON.stringify(S)), ls };
      },
      async exportCode() { return 'LINGOPET1:' + await packText(JSON.stringify(this.snapshot())); },
      async readCode(txt) {      // 코드 → { S, ls } (틀리면 null)
        const m = String(txt || '').match(/LINGOPET1:([gp][A-Za-z0-9_-]+)/); if (!m) return null;
        try { const o = JSON.parse(await unpackText(m[1])); return o && o.app === 'lingopet' && o.S && o.S.v === 3 ? o : null; } catch (e) { return null; }
      },
      async importData(o) {
        if (!ready || !o || !o.S) return false;
        const N = PetCore.upgrade(JSON.parse(JSON.stringify(o.S))); N.mode = mode; N.rev = Math.max(S.rev || 0, N.rev || 0) + 1; N.savedAt = now();
        try { if (S && S.dog && N.dog && S.dog.id === N.dog.id) keepCabs(S, N); } catch (e) { console.warn('keepCabs', e); }
        try { keepDoors(S, N); } catch (e) { console.warn('keepDoors', e); }      // 계정 기록에 문 칸이 없으면(옛 버전이 쓴 기록) 이 기기에서 고른 문을 지킴      // 300단계: 이 기기에만 있던 진열장을 잃지 않게
        const ok = await st.saveNow(N); if (!ok) return false;
        S = N; try { for (const k in o.ls || {}) localStorage.setItem(k, o.ls[k]); } catch (e) { /* 무시 */ }
        emit('change', 'import'); return true;
      },
      /* 298단계: 개발자(연습) 모드 — 펫 품종 바꾸기 · 아기/청년 · 코인 10,000 (복사본에만, 계정·진짜 저장은 그대로) */
      tryBreed(b) { if (!GRAD_TRY || !ready || !S.dog || !BREEDS[b]) return false; settleIfEnded(); S.dog.breed = b; delete S.dog.outfit; Pet.home && Pet.home(spOf(b).id); commit('dog'); return true; },
      tryStage(st2) { if (!GRAD_TRY || !ready || !S.dog) return false; const t = now(); S.dog.xp = { v: st2 === 'baby' ? 0 : Math.max(PET_CONFIG.grad.adultAt || 70, 70), seg: t, nx: t + 864e5, at: t, src: 'born', told: 1 }; commit('xp'); return true; },
      tryCoins() { if (!GRAD_TRY || !ready) return false; S.coins.balance = Math.max(S.coins.balance || 0, 10000); commit('coins'); return true; },
      tryExit(reset) { try { if (reset) localStorage.removeItem(TRY_KEY); else sessionStorage.removeItem('grad-try'); } catch (e) { /* 무시 */ } window.__skipExitSave = true; location.replace(location.pathname + location.search); },
      now, pauses, view, settleIfEnded, judge, later, on(f) { subs.add(f); return () => subs.delete(f); },
      /* 273단계: 돌봄 알림 — 화면에 보이는 게이지(밥·물·청결·애정) 가운데 하나라도 th% 아래(반올림 기준)가 되는 첫 시각 (진짜 시계, 정지·외출 구간 반영). 이미 아래면 지금 */
      alarmPlan(th, keys) {      // keys: 볼 게이지만 (없으면 넷 다) — 애정도는 50 이하 알림을 따로 셈
        const D = S.dog; if (!ready || !D || D.status !== 'home') return null;
        const P = pauses(), t0 = now(), real = Date.now(), want = Array.isArray(keys) && keys.length ? keys : ['food', 'water', 'clean', 'aff'];
        const low = (t) => { const v = PetCore.view(D, t, P); if (!v || v.status !== 'home') return null; return want.map((k) => [k, v[k]]).reduce((a, b) => (b[1] < a[1] ? b : a)); };
        let lo = t0, m = low(t0); if (!m) return null;
        if (Math.round(m[1]) < th) return { at: real, k: m[0], now: true, name: D.name || '', breed: D.breed || '' };
        for (let t = t0 + 15 * 60000; t <= t0 + 72 * HR; t += 15 * 60000) {
          m = low(t); if (!m) return null;
          if (Math.round(m[1]) < th) { let a = lo, b = t; while (b - a > 60000) { const c = (a + b) / 2, x = low(c); if (x && Math.round(x[1]) < th) b = c; else a = c; } const x = low(b) || m; return { at: real + (b - t0), k: x[0], now: false, name: D.name || '', breed: D.breed || '' }; }
          lo = t;
        }
        return null;
      },
      addStudy(game, ms) { studyBuf[game] = (studyBuf[game] || 0) + ms; },
      addUse(ms) { useBuf += ms; },
      day(k) { return PetCore.dayView(S, k); },
      flushStudy,
      setProfile(nick) { S.profile = Object.assign({}, S.profile, { nick }); commit('profile'); },
      /* 닉네임은 계정당 딱 한 번만 바꿀 수 있음 (S.profile.nickChanged) — 바꾸면 리더보드·친구 목록·게임 이름도 바로 새 이름 */
      nickLocked() { return !!(S.profile && S.profile.nickChanged); },
      renameNick(nick) {
        const n = cleanName(nick, 14);
        if (!S.profile || !n) return { ok: false, why: 'empty' };
        if (S.profile.nickChanged) return { ok: false, why: 'used' };
        if (n === S.profile.nick) return { ok: false, why: 'same' };
        S.profile = Object.assign({}, S.profile, { nick: n, nickChanged: 1 }); commit('profile');
        try { if (typeof Cloud !== 'undefined') Cloud.push(); } catch (e) { /* 몇 초 뒤 자동 */ }
        return { ok: true, nick: n };
      },
      openGift() { const g = PetCore.openGift(S, now()); if (g) commit('coins', g.coins); return g; },      // 229단계: 선물 상자
      adopt(breed, name, nick) { if (nick) S.profile = Object.assign({}, S.profile, { nick }); const g = PetCore.adopt(S, breed, name, now()); if (!S.hangul) S.hangul = { kv: {} }; if (!S.hangul.kv) S.hangul.kv = {}; S.hangul.kv['sk:hello'] = StreakCore.today(now()); commit('dog'); window.__dailyCardApi?.maybe(900); return g; },      // 162단계: 입양한 날에는 하루 첫 Streak 알림을 띄우지 않음 (다음 날부터)
      canCare(k) { return PetCore.canCare(S, k, now(), pauses()); },
      care(k, op) { const r = PetCore.care(S, k, now(), pauses(), op); if (r.ok) commit('care', k); return r; },
      bond(kind, op) { const r = PetCore.bond(S, kind, now(), pauses(), op); if (r.ok) commit('care', kind); return r; },
      rub(ms, op) { const r = PetCore.rub(S, ms, now(), pauses(), op); if (r.ok) commit('care', 'rub'); return r; },
      picnicAff(place) { if (!S.dog) return { ok: false }; const r = PetCore.picnicAff(S, now(), pauses(), place); if (r.ok) commit('care', 'picnic'); return r; },      // 298단계: 피크닉 가구 놀이 +1 (하루 3번)
      spot(place, p) {      // 299단계: 펫을 들어 놓은 자리 (장소마다 · 펫 기록에 저장 → 계정 동기화 · 자라도 그대로) [x, y] = 무대 비율 (펫 상자 가운데 · 바닥)
        const D = S.dog; if (!D || !place) return null;
        if (p === undefined) { const q = D.spot && D.spot[place]; return Array.isArray(q) && q.length === 2 && q.every((n) => Number.isFinite(n)) ? q : null; }
        if (!Array.isArray(p) || !p.every((n) => Number.isFinite(n))) return null;
        D.spot = Object.assign({}, D.spot, { [place]: [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000] }); commit('spot'); return D.spot[place];
      },
      friendPat(n, op) { if (!S.dog) return { ok: false }; const r = PetCore.friendPat(S, n, now(), pauses(), op); if (r.ok) commit('care', 'pat'); return r; },      // 298단계: 친구가 쓰다듬은 만큼 애정도
      toyUse(id, op) { const r = PetCore.toyUse(S, id, now(), pauses(), op); if (r.ok) commit('care', 'toy'); return r; },
      toyBack(id) { const r = PetCore.toyBack(S, id); if (r.ok) commit('care', 'toy'); return r; },
      syncDust(place, tag) {      // 229단계: tag(d, list, i) → 그림 id (먼지마다 한 번만, [seq, x, y, 그림]의 넷째 칸. 자리는 그대로)
        let ch = !!(S.dog && PetCore.syncDust(S.dog, now(), pauses(), place));
        if (S.dog && tag && S.dog.dust) S.dog.dust.forEach((d, i, a) => { if (!d[3]) { const t = tag(d, a, i); if (t) { d[3] = t; ch = true; } } });
        if (ch) commit('dust'); return S.dog ? S.dog.dust || [] : [];
      },
      cleanDust(id, op) { const r = PetCore.cleanDust(S, id, now(), pauses(), op); if (r.ok) commit('dust'); return r; },
      syncMess() { const v = view(); if (v && v.status === 'home' && (v.mess || 0) > ((S.dog && S.dog.mess) || []).length) { PetCore.settle(S, now(), pauses()); commit('change', 'mess'); return true; } return false; },      // 시간이 지나 생긴 볼일을 저장(자리 고정)
      cleanMess(id) { const r = PetCore.cleanMess(S, id, now(), pauses()); if (r.ok) commit('care', 'mess'); return r; },      // 35단계: 오줌·똥 치우기
      cleanSnap() { return PetCore.cleanSnap(S, now(), pauses()); },      // 161단계: 청소 시작 때 모습
      cleanUndo(snap) { const r = PetCore.cleanUndo(S, snap, now(), pauses()); if (r.ok) commit('dust'); return r; },      // 161단계: ✕ = 청소 전으로 되돌리기
      cleanCycle(op) { const r = PetCore.cleanCycle(S, now(), pauses(), op); if (r.ok) commit('care', 'clean'); return r; },      // 방 청소 한 사이클을 끝까지 마쳤을 때: 청결도 100
      setClock(hour) { let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* 모름 */ } const r = PetCore.setClock(S, hour, now(), pauses(), tz); commit('dog'); return r; },   // 활동 시작 시각 (사용자별 저장)
      buy(id, op) { const r = PetCore.buy(S, id, now(), op); if (r.ok) commit('coins', 0); return r; },
      /* 감자밭: 서버 장부(net)와 이 지갑에 이미 반영한 양(applied)의 차이만 더하고 뺌 — 같은 값을 두 번 받아도, 다시 로그인해도 한 번만 반영 (지갑은 S.coins 하나)
         학습 통계(coinDay의 earn)와 XP·연속 학습에는 넣지 않음. 처음 이 계정 장부에 연결할 때는 지갑을 건드리지 않음 */
      farmSettle(net, uid) {
        net = Math.trunc(+net) || 0; if (!ready || !S || !uid) return 0;
        const f = S.farm && typeof S.farm === 'object' ? S.farm : (S.farm = { v: 1 });
        if (f.acct !== uid) { f.acct = uid; f.applied = net; commit('farm', 0); return 0; }
        const d = net - (Math.trunc(+f.applied) || 0); if (!d) return 0;
        const t = now(); PetCore.coinDay(S, 0, t);
        S.coins.balance = Math.max(0, (S.coins.balance || 0) + d);
        if (d > 0) S.coins.earned = (S.coins.earned || 0) + d; else S.coins.spent = (S.coins.spent || 0) - d;
        S.ledger.unshift({ t, d, w: d > 0 ? 'Potato sales' : 'Farm shop' }); if (S.ledger.length > 200) S.ledger.length = 200;
        f.applied = net; commit('coins', 0); return d;
      },
      leashBuy(color, op) { const r = PetCore.leashBuy(S, color, now(), op); if (r.ok) commit('coins', 0); return r; },      // 80단계: 산책 목줄
      leashOn() { return PetCore.leashOn(S); },
      leashes() { const own = !!(S.leash && S.leash.own); return { own, list: own ? [{ id: 'L', c: 'mint', left: Infinity }] : [], on: own ? 'L' : null }; },      // 153단계: 공용 목줄 하나
      bags() { return Math.max(0, S.bags || 0); },
      albumSeen() { if (!S || !S.album || !Array.isArray(S.album.cards)) return false; const m = S.album.cards.reduce((x, c) => Math.max(x, Number(c.n) || 0), 0); if ((S.album.seenN || 0) >= m) return false; S.album.seenN = m; commit('album', 0); return true; },      // 앨범 아이콘 숫자: 앨범을 열어 본 뒤엔 사라짐
      bagBuy(op) { const r = PetCore.bagBuy(S, now(), op); if (r.ok) commit('coins', 0); return r; },
      walkPend() { return S.walkPend || null; },
      pooWait(o) { const r = PetCore.pooWait(S, o, now()); if (r.ok) commit('leash'); return r; },
      pooPick(walkId) { const r = PetCore.pooPick(S, walkId, now()); if (r.ok) commit('coins', 0); return r; },      // 봉투 1장 · +20코인을 한 번에 저장
      fpooPick(walkId) { const r = PetCore.fpooPick(S, walkId, now()); if (r.ok) commit('coins', 0); return r; },      // 친구 펫 똥: 봉투 1장 · +20코인을 한 번에 저장
      fpooDone(walkId) { return !!(S.pooDone && S.pooDone[walkId + ':f']); },
      pendClear() { PetCore.pendClear(S); commit('leash'); },
      walkDone(walkId, petId, leashId) { const r = PetCore.walkDone(S, walkId, petId, leashId, now(), pauses()); if (r.ok) commit('care', 'walk'); return r; },
      /* 171단계: 생존 XP · 졸업 */
      xp() { return S.dog ? PetCore.xpView(S, now(), pauses()) : null; },
      xpTotal() { try { return PetCore.xpTotal(S, now(), pauses()); } catch (e) { return 0; } },      // 226단계: 명예의 전당 누적 XP
      /* 226단계: 친구 집 외출 (진짜 외출 — 방이 비고 게이지가 멈춤) */
      outNow() { const o = S.out; return o && o.to > now() ? o : null; },
      outStale() { const o = S.out; return o && o.to <= now() ? o : null; },
      goOut(o) {
        if (!ready || !S.dog || S.dog.status !== 'home' || this.outNow() || PicnicCore.visitNow(S, now())) return false;      // 265단계: 피크닉 중에는 못 보냄
        const t = now(); PetCore.settle(S, t, pauses());
        S.out = { id: o.id, host: o.host, hostNick: String(o.hostNick || '').slice(0, 20), from: t, to: o.to };
        S.outs = (Array.isArray(S.outs) ? S.outs : []).concat([{ from: t, to: o.to }]).slice(-20);
        commit('out'); return true;
      },
      /* 265단계: 피크닉 (마당·바닷가·캠핑장) — 체류 60분 · 그동안 애정도 감소 × 0.80 (PicnicCore) */
      picnicNow() { return ready && S.dog ? PicnicCore.visitNow(S, now()) : null; },
      picnicTick() { if (ready && S.picnic && S.picnic.visit && PicnicCore.expire(S, now())) commit('picnic', 'home'); },
      picnicStart(dest) { if (!ready) return { ok: false, why: 'ready' }; const r = PicnicCore.start(S, dest, now(), pauses()); if (r.ok) commit('picnic', dest); return r; },
      picnicEnd(vid) { if (!ready) return { ok: false }; const r = PicnicCore.end(S, vid, now(), pauses()); if (r.ok) commit('picnic', 'home'); return r; },
      picnicBuy(id, op) { if (!ready) return { ok: false, why: 'ready' }; const r = PicnicCore.buy(S, id, now(), op); if (r.ok) commit('coins', 0); return r; },
      picnicPlace(id) { const r = PicnicCore.place(S, id); if (r.ok) commit('picnic'); return r; },
      picnicMove(id, x, y) { const r = PicnicCore.move(S, id, x, y); if (r.ok) commit('picnic'); return r; },
      picnicStore(id) { const r = PicnicCore.store(S, id); if (r.ok) commit('picnic'); return r; },
      sentToday() { const d = StreakCore.today(now()); return (Array.isArray(S.outs) ? S.outs : []).some((o) => o && o.from && StreakCore.today(o.from) === d); },      // 259단계: 친구 집에 보내기는 하루에 한 번
      buddy(list) { if (!ready || !S.dog) return null; const r = PetCore.buddySet(S, list, now(), pauses()); if (r && r.changed) commit('care', 'buddy'); return r; },      // 259단계: 내 방에 온 친구 펫 → 애정도 20% 느리게
      /* 295단계: 친구가 내 펫을 쓰다듬을 때마다 애정도 +5 (외출 중에도 바로 · 돌아올 때 남은 만큼) — 100까지 */
      outLove(pets) {
        const o = S.out; if (!ready || !o || !S.dog || S.dog.status !== 'home') return 0;
        const n = Math.max(0, Math.round(pets || 0)), add = (n - (o.loved || 0)) * OUT_LOVE; if (add <= 0) return 0;
        PetCore.settle(S, now(), pauses()); const before = S.dog.aff || 0; S.dog.aff = Math.min(100, before + add); o.loved = n;
        commit('care', 'outlove'); return S.dog.aff - before;
      },
      comeBack(pets) {
        const o = S.out; if (!ready || !o) return null;
        const t = now(), last = (S.outs || []).find((x) => x.from === o.from); if (last) last.to = Math.min(last.to, t);
        S.out = null;
        const n = Math.max(0, Math.round(pets || 0)), bonus = Math.max(0, n - (o.loved || 0)) * OUT_LOVE;
        let got = 0; if (S.dog && S.dog.status === 'home') { PetCore.settle(S, t, pauses()); const b0 = S.dog.aff || 0; if (bonus) S.dog.aff = Math.min(100, b0 + bonus); got = (S.dog.aff || 0) - b0; }
        commit('out'); return { bonus: got, pets: n, host: o.hostNick };
      },
      xpSync() { if (!ready || !S.dog) return null; const r = PetCore.xpSync(S, now(), pauses()); if (r && r.changed) commit('xp', r); return r; },
      grad() { return S.grad || { v: 1, list: [], tix: {}, cur: null }; },
      adultTold(on) { if (S.dog && S.dog.xp && on && !S.dog.xp.told) { S.dog.xp.told = 1; commit('xp'); } return !!(S.dog && S.dog.xp && S.dog.xp.told); },
      /* 항공권 결제: 다른 탭과 겹치지 않게(잠금) → 저장된 최신 상태를 다시 읽고 → 한 거래로 바꾼 뒤 → 바로 저장. 저장이 안 되면 잔액·출발을 함께 되돌림 */
      async graduate(color) {
        if (!ready) return { ok: false, why: 'wait' };
        if (gradBusy) return { ok: false, why: 'busy' };
        gradBusy = true;
        const run = async () => {
          try { const o = await withTimeout(Promise.resolve(st.load()), 5000); if (o && o.v === 3 && (o.rev || 0) > (S.rev || 0)) { S = PetCore.upgrade(o); emit('change', 'remote'); } } catch (e) { /* 지금 값으로 */ }
          const keep = JSON.stringify(S), r = PetCore.graduate(S, now(), pauses(), color);
          if (!r.ok || r.dup) return r;
          S.rev = (S.rev || 0) + 1; S.savedAt = now();
          let saved = false; try { saved = (await withTimeout(st.saveNow ? st.saveNow(S) : Promise.resolve(st.save(S)), 9000)) === true; } catch (e) { saved = false; }
          if (!saved) { S = PetCore.upgrade(JSON.parse(keep)); emit('change', 'revert'); return { ok: false, why: 'save' }; }
          emit('coins', -r.price); emit('change', 'grad'); return r;
        };
        try { return navigator.locks && navigator.locks.request ? await navigator.locks.request('lingopet-grad', run) : await run(); } finally { gradBusy = false; }
      },
      landed(gid) {
        const r = PetCore.landed(S, gid, now()), g = S.grad && Array.isArray(S.grad.list) ? S.grad.list.find((x) => x.gid === gid) : null;
        const gift = r.ok && g && g.cardN && !g.cardSeen && S.album && Array.isArray(S.album.cards) ? S.album.cards.find((c) => c.n === g.cardN) : null;      // 졸업 선물 카드: 도착한 뒤 한 번만 보여 줌
        if (gift) { g.cardSeen = 1; r.changed = true; }
        if (r.ok && r.changed) commit('grad', gid);
        if (gift) emit('streak-card', { card: gift, title: 'Graduation gift! New photocard' });
        return r;
      },
      gradColor(gid, c) { const r = PetCore.gradColor(S, gid, c); if (r.ok) commit('grad', gid); return r; },
      gradFrame(gid, theme, op) { const r = PetCore.gradFrame(S, gid, theme, now(), op); if (r.ok && !r.same) commit('coins', 0); return r; },      // 300단계: 졸업 액자 (그 졸업생만 · 120코인)
      revive(deathId) { const r = PetCore.revive(S, now(), pauses(), deathId); if (r.ok) { commit('revive', 0); window.__dailyCardApi?.maybe(900); } return r; },      // 61단계: 코인 차감과 부활을 한 번에 저장
      /* 집·가구 (동물 종류별) */
      /* ───── 내 섬마을: 집 여러 채 ─────
         지갑·집이 걸린 일(분양·이사)은 한 번의 거래: 다른 탭과 겹치지 않게(잠금) → 저장된 최신 상태를 다시 읽고 → 메모리에서 한 번에 바꾼 뒤 → 바로 저장 → 저장이 안 되면 모두 되돌림
         같은 작업 ID는 한 번만 적용 (응답을 잃고 다시 보내도 같은 결과) */
      async villageTx(fn) {
        if (!ready) return { ok: false, why: 'wait' };
        if (vilBusy) return { ok: false, why: 'busy' };
        vilBusy = true;
        const run = async () => {
          try { if (typeof Cloud !== 'undefined' && Cloud.fresh) await withTimeout(Cloud.fresh(), 6000); } catch (e) { /* 이 기기 값으로 */ }      // 계정에 로그인했으면 다른 기기의 최신 저장을 먼저 가져옴
          try { const o = await withTimeout(Promise.resolve(st.load()), 5000); adoptRemote(o); } catch (e) { /* 지금 값으로 */ }
          const keep = JSON.stringify(S), r = fn(S, now());
          if (!r || !r.ok || r.dup) { if (r && r.dup) emit('change', 'village'); return r; }
          Village.sync(S); S.rev = (S.rev || 0) + 1; S.savedAt = now();
          let saved = false; try { saved = (await withTimeout(st.saveNow ? st.saveNow(S) : Promise.resolve(st.save(S)), 9000)) === true; } catch (e) { saved = false; }
          if (!saved) { S = PetCore.upgrade(JSON.parse(keep)); emit('change', 'revert'); return { ok: false, why: 'save' }; }
          emit('coins', -(r.price || 0)); emit('change', 'village');
          try { if (typeof Cloud !== 'undefined') Cloud.push(); } catch (e) { /* 몇 초 뒤 자동 */ }
          return r;
        };
        try { return navigator.locks && navigator.locks.request ? await navigator.locks.request('lingopet-village', run) : await run(); } finally { vilBusy = false; }
      },
      /* 지도를 처음 열 때: 첫 집을 한 번만 만들어 바로 저장 (기존 계정은 예전 방·펫이 그대로 첫 집에 연결) */
      async villageOpen() {
        if (!ready) return null;
        if (!Village.state(S)) await Pet.villageTx((S2, t) => (Village.ensure(S2, t) ? { ok: true } : { ok: true, dup: true }));
        if (Village.sync(S)) commit('home');
        return Village.state(S);
      },
      buyHouse(op, x, y) { return Pet.villageTx((S2, t) => Village.buy(S2, op, x, y, t)); },
      viewHouse(id) { Village.setView(id); },
      /* 펫이 없는 계정이 집만 꾸밀 때: 저장되지 않는 임시 펫(JSON에 들어가지 않는 숨은 속성)으로 방 화면을 그림 — 화면을 나가면 지움 */
      houseOnly(on) {
        if (!ready || !S.profile) return false;
        if (!on) { if (S.dog && S.dog.stub) Object.defineProperty(S, 'dog', { value: null, enumerable: true, writable: true, configurable: true }); return false; }
        if (S.dog) return !!S.dog.stub;
        const T = { careLog: [], giftGiven: true, clock: S.clock || null }, t = now();
        PetCore.adopt(T, 'pom', '', t); T.dog.stub = 1; T.dog.graceUntil = t + 1e11;
        Object.defineProperty(S, 'dog', { value: T.dog, enumerable: false, writable: true, configurable: true });
        return true;
      },
      /* 이사: 펫(이름·나이·XP·게이지·옷·진행)이 이 집으로. 피크닉 장소(마당·바다·캠핑장·클럽)의 가구는 옛 집에 남고 새 집은 빈 곳에서 시작. 친구 집 방문·졸업 연출 중에는 기존 활동 규칙대로 막음 */
      async moveIn(id, op) {
        if (!ready || !S.dog) return { ok: false, why: 'nopet', msg: '함께 살 펫이 아직 없어요' };
        if (typeof Grad !== 'undefined' && Grad.flying) return { ok: false, why: 'grad', msg: '지금은 이사할 수 없어요' };
        const r = await Pet.villageTx((S2, t) => Village.moveIn(S2, op, id, t));
        if (r && r.ok) { Village.setView(null); emit('change', 'move'); }
        else if (r && !r.msg) r.msg = r.why === 'save' ? '저장하지 못했어요. 다시 눌러 주세요.' : r.why === 'busy' ? '' : '이사하지 못했어요';
        return r;
      },
      home(sp) { const r = HomeCore.home(S, sp, now()), m = HomeCore.migrate(S, sp, now()); if (r.created || r.upgraded || m) commit('home'); return r.h; },      // 보고 있는 집의 가구 자료 (첫 집은 S.home[sp])
      buyFurn(id, op) { const r = HomeCore.buy(S, id, now(), op); if (r.ok) commit('coins', 0); return r; },
      placeFurn(id, slot) { const r = HomeCore.place(S, id, slot); if (r.ok) commit('home'); return r; },
      moveFurn(id, x, y) { const r = HomeCore.move(S, id, x, y); if (r.ok) commit('home'); return r; },      // 160단계: 가구를 들어서 옮김
      lampFurn(id, on) { const r = HomeCore.lamp(S, id, on); if (r.ok) commit('home'); return r; },      // 160단계: 램프 켜기·끄기
      storeFurn(id) {
        const f = FURN[id], was = f && Village.homes(S)[f.sp].items[id] && Village.homes(S)[f.sp].items[id].slot, r = HomeCore.store(S, id);
        if (r.ok && was && !f.free && (f.bottle || f.dish)) { const d = FURN_LIST.find((x) => x.free && x.sp === f.sp && x.line === f.line && (f.bottle ? x.bottle : x.dish)); if (d) HomeCore.place(S, d.id, was); }      // 그릇·물병을 보관하면 같은 자리에 기본(무료) 것을 묻지 않고 바로 놓음
        if (r.ok) commit('home'); return r;
      },
      shelveFurn(cabId, idx, itemId) { const r = HomeCore.shelve(S, cabId, idx, itemId); if (r.ok) commit('home'); return r; },      // 295단계: 진열장 칸에 올리기 · 칸끼리 바꾸기
      unshelveFurn(cabId, idx) { const r = HomeCore.unshelve(S, cabId, idx); if (r.ok) commit('home'); return r; },
      giftFurn(k) { const r = HomeCore.gift(S, k, now()); if (r.ok) { try { if (S.dog && S.dog.breed) HomeCore.home(S, (typeof BREEDS !== 'undefined' && BREEDS[S.dog.breed] && BREEDS[S.dog.breed].sp) || 'dog', now()); } catch (e) { /* 무시 */ } commit('gift', k); } return r; },      // 선물 가구 (설정의 Special Thanks 이름 6번)
      relocateDust(bad, place) { const D = S.dog; if (!D || !D.dust) return; let n = 0; D.dust.forEach((d) => { if (bad(d[1], d[2], d)) { const [x, y] = place(d[0], d[4] === 'w' ? 'w' : 'f'); d[1] = Math.round(x * 10) / 10; d[2] = Math.round(y * 10) / 10; n++; } }); if (n) commit('dust'); },
      rename(n) { if (PetCore.rename(S, n)) commit('dog'); },
      wear(on) { S.wear.collar = !!on; commit('dog'); },
      /* 156단계: 강아지 액세서리 — 사기(한 번) · 착용(지금 펫, 머리 1 + 목 1) · 지금 착용 */
      outfitOwn(theme) {      // 274단계: 산 옷 · 무료일 때(12.38.0) 이미 입혀 둔 옷은 그대로 가짐
        if (!theme) return true; const own = S.outfits || {}; if (own[theme]) return true;
        const D = S.dog; if (ready && D && D.outfit === theme) { (S.outfits || (S.outfits = {}))[theme] = 1; commit('wardrobe'); return true; }
        return false;
      },
      outfitBuy(theme, price, name, op) { if (OUTFITS_OFF) return { ok: false, err: 'off' }; const r = PetCore.outfitBuy(S, theme, price, name, now(), op); if (r.ok) commit('coins', 0); return r; },      // 12/21 사용자: 입는 옷 없앰 — 사는 길도 막음 (코인·구매 기록 그대로, OUTFITS_OFF=false 로 되돌림)
      accBuy(id, op, toyAsAcc) { const r = PetCore.accBuy(S, id, now(), op, toyAsAcc); if (r.ok) commit('coins', 0); return r; },
      accWear(id, on) { const r = PetCore.accWear(S, id, on); if (r.ok) { commit('dog'); try { window.dispatchEvent(new CustomEvent('pet:acc')); } catch (e) { /* 없음 */ } } return r; },
      accOf(petId) { return PetCore.accOf(S, petId); },
      visitOpen() { return ready ? PetCore.visitOpen(S, now()) : ''; },      // 214단계: 정해진 시간 방문 보상
      visitClaim() { if (!ready) return { ok: false }; const r = PetCore.visitClaim(S, now()); if (r.ok) { commit('coins', r.gain); emit('coin-fx', r.gain); } return r; },
      redeem(code) { const r = PetCore.redeem(S, code, now()); if (r.ok) { commit('coins', r.gain); emit('coin-fx', r.gain); } return r; },      // 159단계: 보상 코드
      accOwn(id) { PetCore.upgrade(S); return !!S.acc.own[id]; },
      tutorial(done) { S.tutorialDone = !!done; commit('tut'); },
      questStep() { const q = PetCore.questRight(S, now()); if (q.ok) commit(q.back ? 'dog' : 'quest'); return q; },
      settings(o) { Object.assign(S.settings, o); commit('settings'); },
      /* 간격 반복 연습: 같은 문서에 저장 (사용자별) */
      srs() { if (!S.srs) S.srs = SrsCore.blank(); return S.srs; },
      save(type, data) { commit(type, data); },
      expo() { if (!S.expo) S.expo = { v: 1, words: {} }; return S.expo; },   // 단어 넘기기: 본 횟수·들은 횟수 (퀴즈 기록과 따로)
      /* 학습 한 라운드를 마침: 기록 + 오늘의 연속 학습 칸 (하루 첫 칸 +10 XP, 7일째면 포토카드) */
      gameDone(evt, game) {
        if (!ready || !PetCore.finish(S, evt, game, now())) return;
        studyEv({ k: 'done', game, evt });
        const st = StreakCore.mark(S, now());
        commit('stats');
        st.xp = 0;      // 210단계: 오늘 첫 공부(불꽃 한 칸) = +10 XP (하루 지나서 받는 +10 XP와 따로 → 공부한 날은 하루 20 XP)
        if (st.changed && typeof GRAD_ON !== 'undefined' && GRAD_ON) { try { const xr = PetCore.xpAdd(S, 10, now(), pauses()); if (xr && xr.added) { st.xp = xr.added; commit('xp', xr); emit('xp-add', Object.assign({ why: 'Daily study' }, xr)); } } catch (e) { /* 무시 */ } }
        if (st.changed) emit('streak', st);
        if (st.reward) { emit('coin-fx', st.reward); emit('streak-reward', st); }
        if (st.card) emit('streak-card', st);      // 208단계: 포토카드
      },
      checkIn() {      // 접속만 해도 오늘의 포토카드 한 장 (공부와 별개 · 하루 한 번)
        if (!ready || typeof Album === 'undefined') return null;
        try {
          const t = now(), ps = pauses();
          if (!Album.canGrantDaily(S, t, ps) || Album.granted(S, t)) return null;
          const card = Album.add(S, t, ps); if (!card) return null;
          commit('stats'); emit('streak-card', { card, title: 'Daily Photocard' }); return card;
        } catch (e) { return null; }
      },
      streak() { return StreakCore.view(S, now()); },
      studyEv,
      xpAdd(n, why) { if (!ready || typeof GRAD_ON === 'undefined' || !GRAD_ON) return null; const r = PetCore.xpAdd(S, n, now(), pauses()); if (r && r.added) { commit('xp', r); emit('xp-add', Object.assign({ why }, r)); } return r; },      // 207단계: 퀘스트 XP
      today() { return StreakCore.today(now()); },      // 162단계: 오늘(현지 날짜) — 하루 첫 Streak 알림
      /* 벽지·바닥 */
      deco() { return DecoCore.state(S); },
      ownsDeco(id) { return DecoCore.owns(S, id); },
      buyDeco(id, op) { const r = DecoCore.buy(S, id, now(), op); if (r.ok) commit('coins', 0); return r; },
      applyDeco(id) { const r = DecoCore.apply(S, id); if (r.ok) commit('home'); return r; },
      doorTheme(slot) { return DecoCore.doorTheme(S, slot); },      // 지금 그려지는 문 테마 (고른 것 또는 벽지를 따라간 것)
      doorPick(slot) { return DecoCore.doorPick(S, slot); },      // 직접 고른 테마 (null = 벽지 따라가기)
      applyDoors(scope, id) { const r = DecoCore.setDoors(S, scope, id); if (r.ok && r.changed) commit('home'); return r; },      // 'both'|'front'|'bath' · 가진 문만 (코인 없음) · 한 번만 저장
      ownsDoor(id) { DecoCore.state(S); return DecoCore.doorOwns(S, id); },
      doorPrice(id) { return DecoCore.doorPrice(id); },
      buyDoor(id, op) { const r = DecoCore.buyDoor(S, id, now(), op, DoorArt.nameOf(id)); if (r.ok) commit('coins', 0); return r; },      // 문은 벽지·바닥과 따로 삼 (Basic 계열 40 · 그 밖 80 · 낡은 문 무료)
      bath() { return BathCore.state(S); },      // 300단계: 화장실 (소유·장착 여섯 칸)
      bathBuy(slot, theme, op) { const r = BathCore.buy(S, slot, theme, now(), op); if (r.ok) commit('coins', 0); return r; },
      bathEquip(slot, theme) { const r = BathCore.equip(S, slot, theme); if (r.ok && !r.same) commit('home'); return r; },
      /* 한글 앱 기록 (단원 진도 등): 같은 사용자 문서 안 hangul 칸에 */
      kv: { get(k) { const x = S.hangul && S.hangul.kv ? S.hangul.kv[k] : undefined; return x == null ? null : x; },
            set(k, val) { if (!S.hangul) S.hangul = { kv: {} }; if (!S.hangul.kv) S.hangul.kv = {}; if (S.hangul.kv[k] === String(val)) return; S.hangul.kv[k] = String(val); commit('hangul'); } },
      /* 관리자(선생님) */
      paused() { const t = now(); return PetCore.normPauses(pauses()).some((p) => t >= p.from && t < p.to); },
      async setPause(on) {
        const t = now();
        if (sharedRef && owner) {
          const list = (shared.pauses || []).map((p) => Object.assign({}, p));
          if (on) list.push({ from: t, to: null }); else list.forEach((p) => { if (p.to == null && p.from <= t) p.to = t; });
          try { await sharedRef.set({ pauses: list }); return true; } catch (e) { return false; }
        }
        const list = localPause(); if (on) list.push({ from: t, to: null }); else list.forEach((p) => { if (p.to == null) p.to = t; });
        store.set('korean-study-demo-pause', JSON.stringify(list)); emit('change', 'pause'); return true;
      },
      skip(h) { flushStudy(true); skew += h; emit('change', 'time'); },
      bonus(n) { PetCore.coinDay(S, n, now()); S.coins.balance += n; S.coins.earned += n; S.ledger.unshift({ t: now(), d: n, w: 'Test coins' }); commit('coins', n); },
      reset() { st.clear(); S = PetCore.blank(mode, now()); commit('dog'); },
      async resetAll() {                                            // 28단계: Settings의 Reset all — 펫·코인·학습 기록·설정을 모두 지우고 처음부터
        try { await withTimeout(st.clear(), 4000); } catch (e) { /* 무시 */ }
        S = PetCore.blank(mode, now()); commit('dog');
        try { await withTimeout(st.flush(), 4000); } catch (e) { /* 무시 */ }
        try { if (typeof Cloud !== 'undefined' && Cloud.wipe) await withTimeout(Cloud.wipe(), 6000); } catch (e) { /* 무시 */ }      // 229단계: 구글 계정에 저장된 펫도 비움
        try { Object.keys(localStorage).filter((k) => !/^(lp-cloud|sb-)/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* 무시 */ }      // 229단계: 이 기기 기록 전부 (로그인만 남김)
        try { sessionStorage.clear(); } catch (e) { /* 무시 */ }
        return true;
      },
    };
  })();

  window.__petSkip = (h) => Pet.skip(h); window.__petView = () => { const v = Pet.view(); return v ? { status: v.status, food: v.food, water: v.water, clean: v.clean, aff: v.aff, deathAt: v.deathAt, mess: v.mess, now: Pet.now() } : null; };      // 확인용 (31단계)
  window.__pet = Pet;      // 확인용(시험): 지갑·방문 상태를 직접 읽기
  window.__sound = Sound;      // 확인용(시험): 효과음을 직접 불러 크기 확인
  window.__vil = { get Village() { return Village; }, get HomeCore() { return HomeCore; }, get FURN() { return FURN; }, get FURN_LIST() { return FURN_LIST; } };      // 확인용(시험): 섬마을 외관·가구 계산을 직접 읽기
  /* 학습 시간: 게임 화면 + 탭이 보임 + 60초 안에 입력이 있을 때만 */
  let lastInput = Date.now();
  for (const ev of ['pointerdown', 'keydown', 'touchstart', 'input']) document.addEventListener(ev, () => { lastInput = Date.now(); }, true);
  const STUDY_SCREENS = ['toeic-p5', 'toeic-rc', 'merge', 'syllable', 'hg-syllable', 'connect', 'hg-connect', 'rain', 'swipe', 'hg-swipe', 'quest', 'beat', 'hg-beat', 'say', 'hg-say', 'be-say', 'basic', 'be-learn', 'be-match'];
  const HG_STUDY = ['sounds', 'cards', 'letter', 'word', 'build', 'write', 'intro-play', 'finals', 'syl', 'rain', 'f6-learn', 'f6-sort', 'f6-listen', 'f6-read'];
  setInterval(() => {
    const active = !document.hidden && Date.now() - lastInput <= PET_CONFIG.studyIdleMs;
    if (active) Pet.addUse(1000);                 // 앱 사용 시간 (Statistics 달력): 어느 화면이든, 탭이 보이고 60초 안에 입력이 있을 때
    let g = app.dataset.screen;
    if (g === 'hangul') { const x = app.dataset.hg || ''; if (!HG_STUDY.includes(x)) return; g = 'hg-' + x; }
    else if (g === 'zh-pinyin-listen' || g === 'zh-pinyin-sounds' || g === 'zh-pinyin') g = view.dataset.pinyinGame;
    else if (g !== 'zh-words' && !STUDY_SCREENS.includes(g)) return;
    if (!active) return;
    Pet.addStudy(g, 1000);
  }, 1000);

  /* 효과음 파일 등록 (+ 이 기기에서 교체한 파일) */
  Object.entries(SOUND_FILES).forEach(([k, v]) => Sound.setClip(k, v));
  const DeviceSounds = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res) => { try { const r = indexedDB.open('snu-pet-sounds', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } }));
    const tx = (mode, f) => open().then((d) => d && new Promise((res) => { try { const t = d.transaction('s', mode); const q = f(t.objectStore('s')); t.oncomplete = () => res(q && q.result); t.onerror = () => res(null); } catch (e) { res(null); } }));
    return {
      all() { return tx('readonly', (s) => s.getAll()).then(() => tx('readonly', (s) => s.getAllKeys())).then(async (keys) => { const out = {}; for (const k of keys || []) out[k] = await tx('readonly', (s) => s.get(k)); return out; }); },
      put(k, buf) { return tx('readwrite', (s) => s.put(buf, k)); },
      del(k) { return tx('readwrite', (s) => s.delete(k)); },
    };
  })();
  const deviceSounds = {};
  DeviceSounds.all().then((m) => { for (const k in m || {}) if (m[k]) { deviceSounds[k] = true; Sound.setClip(k, m[k]); } }).catch(() => {});
  const decoThumbs = {};
  const decoPic = (it) => decoImg(it, (Pet.S.dog && BREEDS[Pet.S.dog.breed] && BREEDS[Pet.S.dog.breed].sp) || 'dog');      // 벽지 그림: 지금 키우는 동물의 것

  /* 펫 목소리: 강아지 짖음·고양이 야옹은 실제 녹음, 햄스터 찍찍·토끼 쿵은 짧은 효과음 */
  const Voice = {
    bark(breed) {
      const B = BREEDS[breedOf(breed)], sp = B.sp || 'dog';
      if (sp === 'other') { if (Sound.squeak) Sound.squeak(B.rate || 1, 2); else if (Sound.pop) Sound.pop(); return; }      // 228단계: 삑삑이 · 80단계: 기린·나무늘보는 다른 동물 울음을 쓰지 않음 (전용 효과음을 받으면 연결)
      if (sp === 'cat') Sound.clip(Math.random() < 0.5 ? 'meow' : 'meow2', { rate: B.rate, gain: 0.9 });
      else if (sp === 'hamster') Sound.peep(B.rate);
      else if (sp === 'rabbit') Sound.hop(B.rate);
      else Sound.clip(B.bark, { rate: B.rate, gain: 0.9 });
    },
    yip(breed) {
      const B = BREEDS[breedOf(breed)], sp = B.sp || 'dog';
      if (sp === 'other') { if (Sound.squeak) Sound.squeak((B.rate || 1) * 1.1, 1); else if (Sound.pop) Sound.pop(); return; }
      if (sp === 'cat') Sound.clip('mew', { rate: B.rate, gain: 0.8 });
      else if (sp === 'hamster') Sound.peep(B.rate * 1.12);
      else if (sp === 'rabbit') Sound.hop(B.rate * 1.1);
      else Sound.clip('yip', { rate: B.rate, gain: 0.8 });
    },
    pant() { return Sound.clip('pant', { gain: 0.8 }); },
    whimper(breed) { return breed && (BREEDS[breedOf(breed)].sp || 'dog') !== 'dog' ? Promise.resolve(false) : Sound.clip('whimper', { gain: 0.8 }); },
  };

  /* ───────── 아이콘 (외곽선 없는 납작한 그림) ───────── */
  const kibble = [[22, 31, 4.6, '#B5763B'], [30, 29, 5, '#9A5F2C'], [38, 30, 4.6, '#B5763B'], [44, 33, 3.8, '#9A5F2C'], [25, 34, 3.6, '#9A5F2C'], [34, 34, 4, '#B5763B'], [31, 24.5, 4.2, '#B5763B']].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  const PAW = (c) => `<g fill="${c}"><ellipse cx="32" cy="38" rx="9" ry="7.5"/><ellipse cx="21.5" cy="29" rx="3.8" ry="4.6"/><ellipse cx="28" cy="23.5" rx="3.8" ry="4.8"/><ellipse cx="36" cy="23.5" rx="3.8" ry="4.8"/><ellipse cx="42.5" cy="29" rx="3.8" ry="4.6"/></g>`;
  const IC = {
    food: `<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M7 34 Q9 52 19 54 H45 Q55 52 57 34 Z" fill="#EE6A60"/><ellipse cx="32" cy="34" rx="25" ry="6.5" fill="#F58D84"/><ellipse cx="32" cy="34.5" rx="21" ry="4.6" fill="#B9473F"/>${kibble}</svg>`,
    water: `<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M7 34 Q9 52 19 54 H45 Q55 52 57 34 Z" fill="#59A8F0"/><ellipse cx="32" cy="34" rx="25" ry="6.5" fill="#8CC6FA"/><ellipse cx="32" cy="34.5" rx="19" ry="3.8" fill="#A9E0FF"/><path d="M45 6 C45 6 37 16 37 21 C37 25.4 40.6 28 45 28 C49.4 28 53 25.4 53 21 C53 16 45 6 45 6 Z" fill="#59A8F0"/></svg>`,
    shampoo: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="26" y="12" width="12" height="10" rx="2" fill="#E9EDF0"/><rect x="22" y="7" width="18" height="7" rx="3.5" fill="#2FC09A"/><path d="M40 9 h8 v4 h-8z" fill="#2FC09A"/><rect x="17" y="20" width="30" height="38" rx="10" fill="#FF9EBB"/><rect x="22" y="31" width="20" height="16" rx="5" fill="#fff"/><g transform="translate(16.5 24) scale(.48)">${PAW('#FF7FA6')}</g><circle cx="51" cy="22" r="5" fill="#BFE9FF"/><circle cx="11" cy="30" r="3.6" fill="#BFE9FF"/></svg>`,
    ball: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="33" r="21" fill="#CFE84D"/><path d="M15 22 Q31 33 15 46" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M49 20 Q33 33 49 46" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="25" cy="21" rx="5" ry="3" fill="#fff" opacity=".45"/></svg>`,
    bone: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-30 32 32)"><rect x="14" y="27" width="36" height="11" rx="5.5" fill="#F4E3C3"/><circle cx="14" cy="27" r="7.5" fill="#F4E3C3"/><circle cx="14" cy="38" r="7.5" fill="#F4E3C3"/><circle cx="50" cy="27" r="7.5" fill="#F4E3C3"/><circle cx="50" cy="38" r="7.5" fill="#F4E3C3"/><rect x="16" y="34" width="32" height="3.4" rx="1.7" fill="#E2CBA2"/></g></svg>`,
    fish: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-20 32 32)"><path d="M43 32 L60 19 Q55 32 60 45 Z" fill="#5FB3DE"/><ellipse cx="27" cy="32" rx="20" ry="13" fill="#7FC8EC"/><path d="M33 21 Q38 32 33 43" fill="none" stroke="#5FB3DE" stroke-width="3.2" stroke-linecap="round"/><circle cx="16" cy="29" r="3.2" fill="#24384A"/></g></svg>`,
    stick: hamToyArt('chew-stick','hamtoy-stick'),
    carrot: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(35 32 32)"><path d="M23 19 H41 Q39 44 32 59 Q25 44 23 19 Z" fill="#FF9A3C"/><path d="M27 28 h5 M33 37 h4 M28 46 h4" stroke="#E87F22" stroke-width="2.6" stroke-linecap="round"/><path d="M32 18 L25 5 M32 18 V3 M32 18 L39 5" stroke="#4CB050" stroke-width="5" stroke-linecap="round"/></g></svg>`,
    ribbon: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M30 31 L9 17 Q2 31 9 45 Z" fill="#FF8FB1"/><path d="M34 31 L55 17 Q62 31 55 45 Z" fill="#FF8FB1"/><path d="M28 35 L19 57 L28 53 Z M36 35 L45 57 L36 53 Z" fill="#FF6F9C"/><circle cx="32" cy="32" r="7.5" fill="#FF6F9C"/></svg>`,
    collar: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="30" rx="22" ry="14" fill="none" stroke="#2FC09A" stroke-width="8"/><circle cx="32" cy="48" r="7" fill="#FFC94D"/><circle cx="32" cy="48" r="2.6" fill="#F0A92E"/></svg>`,
    bed: `<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="40" rx="28" ry="14" fill="#7FB8F0"/><ellipse cx="32" cy="36" rx="22" ry="9" fill="#BFE0FF"/><ellipse cx="32" cy="38" rx="17" ry="6" fill="#A9D3FB"/></svg>`,
    pet: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 40 C14 30 18 22 24 26 L26 14 C27 9 33 9 33 14 L34 24 L36 12 C37 7 43 8 43 13 L42 26 L45 18 C47 14 52 15 51 20 L48 38 C46 50 36 56 28 52 C24 50 22 46 20 40 Z" fill="#FFD9C2"/><path d="M48 12 C48 12 44 6 41 9 C38 12 44 16 48 19 C52 16 58 12 55 9 C52 6 48 12 48 12 Z" fill="#FF7FA6"/></svg>`,
    coin: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="#F0A92E"/><circle cx="32" cy="30" r="26" fill="#FFC94D"/><g transform="translate(9.6 7.5) scale(.7)">${PAW('#E3961C')}</g></svg>`,
    paw: `<svg viewBox="0 0 64 64" aria-hidden="true">${PAW('#9AA3AB')}</svg>`,
    heart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 C5 16 2 12.5 2 8.6 C2 5.5 4.4 3.2 7.3 3.2 C9.2 3.2 10.9 4.2 12 5.8 C13.1 4.2 14.8 3.2 16.7 3.2 C19.6 3.2 22 5.5 22 8.6 C22 12.5 19 16 12 21Z" fill="#EE6A60"/></svg>`,
    love: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 C5 16 2 12.5 2 8.6 C2 5.5 4.4 3.2 7.3 3.2 C9.2 3.2 10.9 4.2 12 5.8 C13.1 4.2 14.8 3.2 16.7 3.2 C19.6 3.2 22 5.5 22 8.6 C22 12.5 19 16 12 21Z" fill="#FF7FA6"/><path d="M12 15.5 C9 13.4 7.6 11.8 7.6 10 C7.6 8.8 8.6 7.8 9.8 7.8 C10.7 7.8 11.5 8.3 12 9 C12.5 8.3 13.3 7.8 14.2 7.8 C15.4 7.8 16.4 8.8 16.4 10 C16.4 11.8 15 13.4 12 15.5Z" fill="#FFD0DF"/></svg>`,
    drop: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 C12 2.5 5 11 5 15 C5 19 8.1 21.5 12 21.5 C15.9 21.5 19 19 19 15 C19 11 12 2.5 12 2.5 Z" fill="#59A8F0"/></svg>`,
    soap: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="14" r="7" fill="#9FDDF8"/><circle cx="17" cy="9" r="4.6" fill="#C8EEFF"/><circle cx="17.5" cy="18" r="3" fill="#BFE9FF"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`,
    sound: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19z" fill="currentColor"/><path class="w" d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4"/><path class="x" d="M16 9l5 6M21 9l-5 6"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`,
    sponge: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="18" width="44" height="30" rx="10" fill="#FFD36B"/><rect x="10" y="18" width="44" height="10" rx="5" fill="#2FC09A"/><circle cx="22" cy="36" r="3" fill="#F2B94A"/><circle cx="36" cy="40" r="2.6" fill="#F2B94A"/><circle cx="44" cy="34" r="2.2" fill="#F2B94A"/></svg>`,
  };
  const coinIc = (cls = '') => `<span class="coin ${cls}">${IC.coin}</span>`;
  const ITEM_IC = { food: IC.food, water: IC.water, shampoo: IC.shampoo, ball: IC.ball, bone: IC.bone, collar: IC.collar, bed: IC.bed };
  /* 펫 종류에 따라 바뀌는 말·물건 이름 (펫이 없으면 'pet') */
  const TOYBOX_IC = UIC('toys');      // 86단계: 장난감 상자 아이콘 (첨부 그림)
  const TOY2_IC = { dog: IC.bone, cat: IC.fish, hamster: IC.stick, rabbit: IC.carrot };
  const PET_WORDS = { id: 'pet', label: 'Pet', pet: 'pet', Pet: 'Pet', pets: 'pets', food: 'Pet Food', shampoo: 'Pet Shampoo', toy: 'Chew Toy', toyShort: 'Toy', collar: 'Collar', hi: 'Hi!', ideas: ['콩이', 'Mochi', '보리', 'Coco', 'Luna'] };
  const curSp = () => (Pet.ready && Pet.S.dog ? spOf(Pet.S.dog.breed) : null);
  const words = () => curSp() || PET_WORDS;
  const itemIc = (id) => (typeof ACC_META !== 'undefined' && ACC_META[id] ? PetAcc.img(id) : ['food', 'water', 'shampoo'].includes(id) && curSp() ? CARE_IC[curSp().id][id] : id === 'bone' ? TOY2_IC[(curSp() || SPECIES.dog).id] : id === 'collar' && words().collar === 'Ribbon' ? IC.ribbon : PTOY_ART[id] || ITEM_IC[id]);
  const itemName = (it) => ({ food: words().food, shampoo: words().shampoo, bone: words().toy, collar: words().collar, bed: { dog: 'Dog Bed', cat: 'Cat Bed', hamster: 'Hamster Bed', rabbit: 'Bunny Bed' }[words().id] || 'Pet Bed' }[it.id] || it.name);

  /* ───────── 머리줄의 내 강아지 + 코인 (누르면 My Page) ───────── */
  const meChip = $('btnMe');
  /* 머리줄의 내 펫 얼굴 (동그란 프로필 아이콘만). 누르면 펫 방. 어느 화면에서든 보임 (펫 방 안에서만 숨김: CSS) */
  const mePet = h('button', 'me-pet'); mePet.type = 'button'; mePet.id = 'btnPet'; mePet.hidden = true; meChip.before(mePet);
  /* 67단계: 펫 얼굴 왼쪽의 서류 가방 = 공부 첫 화면(목차)으로. 공부 첫 화면·펫 방(Work for 단추가 있음)에서는 숨김 (CSS) */
  const meWork = h('button', 'me-work'); meWork.type = 'button'; meWork.id = 'btnWork'; meWork.hidden = true; meWork.setAttribute('aria-label', 'Go to study home'); meWork.title = 'Study home'; mePet.before(meWork);
  meWork.addEventListener('click', () => { Sound.tap(); Shell.go(LangPick); });
  let mePetKey = '';
  function renderChip() {
    const S = Pet.S, D = S.dog;
    const shown = typeof window.__coinShow === 'function' ? window.__coinShow(S.coins.balance) : S.coins.balance;      // 판 도중·끝 화면 연출 중에는 보여 주는 숫자가 따로 (CoinFx)
    if (meChip._shown !== shown || !meChip.firstChild) { meChip.innerHTML = `${coinIc('me-coin')}<b>${shown}</b>`; meChip._shown = shown; }      // 92단계: 코인 수가 그대로면 다시 그리지 않음 (넘기기만 해도 코인이 반응해 보이던 것)
    meChip.setAttribute('aria-label', `Coins: ${S.coins.balance}`);
    if (!meWork.firstChild) meWork.innerHTML = WORK_IC;
    if (!(Pet.ready && S.profile && D)) { mePet.hidden = true; meWork.hidden = true; mePetKey = ''; return; }
    meWork.hidden = false;
    const home = D.status === 'home', ex = home ? (PetExpr.pick(Pet.view()) || 'lonely') : '', key = [D.breed, D.name, D.status, ex].join('|');
    mePet.hidden = false;
    if (key === mePetKey) return;                      // 같은 얼굴이면 다시 그리지 않음
    mePetKey = key;
    mePet.style.setProperty('--tint', BREEDS[breedOf(D.breed)].tint);
    mePet.innerHTML = home ? dogHead(D.breed, ex) : IC.paw;
    mePet.setAttribute('aria-label', `My Pet: ${D.name}`); mePet.title = D.name;
  }
  window.__renderChip = renderChip;
  function floatDelta(d) {
    if (window.__coinQuiet) return;                       // 끝 화면에서 한꺼번에 주는 코인: +1 표시·소리 대신 코인 연출이 보여 줌
    const b = meChip.getBoundingClientRect();
    if (!b.width) return;
    meChip.classList.remove('bump', 'nope'); void meChip.offsetWidth; meChip.classList.add(d < 0 ? 'nope' : 'bump');
    clearTimeout(meChip._fxT); meChip._fxT = setTimeout(() => meChip.classList.remove('bump', 'nope'), 600);      // 92단계: 끝나면 지움 (다른 이유로 다시 그릴 때 코인이 또 튀어 보이지 않게)
    const f = h('span', 'me-float' + (d < 0 ? ' minus' : ''), d > 0 ? '+' + d : '−' + (-d));
    f.style.left = (b.left + b.width / 2) + 'px'; f.style.top = (b.bottom + 2) + 'px';
    $('fx').appendChild(f); f.addEventListener('animationend', () => f.remove(), { once: true });
    if (d > 0) Sound.chime();
  }
  Pet.on((type, d) => {
    renderChip();
    if (type === 'coin-fx' && d) floatDelta(d);
  });
  const openMe = () => Shell.go(Pet.S.profile && Pet.S.dog ? Room : Join, {});
  /* 26단계: 'Let's go study' — 펫 방·펫 가게에 늘 있는 공부하러 가기 버튼. 코인이 모자라면 통통 튀며 알려 줌 */
  const BOOK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/></svg>';
  /* 28단계: 공부하러 가기 = 방의 다른 둥근 아이콘과 같은 모양(책 + 가) + 아래 작은 글씨. 코인이 모자라면 화면 가운데에 같은 아이콘이 뿅 (몇 초 뒤 사라짐, 누르면 공부 화면) */
  /* 228단계: 기본(낡은) 벽의 구멍 — 바깥 하늘·구름·언덕이 보이고, 찬 바람 줄기와 나뭇잎이 방 안으로 */
  const DRAFT_HOLE = `<div class="pr-hole" aria-hidden="true"><svg class="ph-wind" viewBox="0 0 200 80"><path d="M4 22 C40 10 70 34 110 22 S170 12 196 26"/><path d="M10 44 C50 34 80 58 120 46 S176 38 198 50"/><path d="M2 64 C36 56 64 74 100 66 S150 58 180 68"/></svg>
  <i class="ph-leaf"></i><i class="ph-leaf l2"></i></div>`;
  /* 229단계: 기본 방(낡은 방) 벽 원화 960×832 — 창턱(manifest room.windowSillInWall)·깨진 창(바람 나오는 곳). 좌표 = 원화 왼쪽 위 기준
     벽은 아래 기준 cover → 화면 위치 = 가로 가운데 맞춤·세로 아래 맞춤 */
  const OLD_WALL = { w: 960, h: 832, sill: [0.288, 0.646], pane: [0.37, 0.5] };
  const wallPt = (W, Y0, u, v) => { const s = Math.max(W / OLD_WALL.w, Y0 / OLD_WALL.h); return [(W - OLD_WALL.w * s) / 2 + u * OLD_WALL.w * s, Y0 - OLD_WALL.h * s + v * OLD_WALL.h * s, s]; };
  /* 창턱 장식(고양이 Window 칸)·바람 자리를 벽 그림에 맞춤. g = { W, Y0, st, Hs } (fit이 잰 값) */
  function oldRoomFit(room, g) {
    if (!room || !g) return;
    const on = room.classList.contains('drafty'), hole = room.querySelector('.pr-hole');
    if (hole && on) { const [x, y, sc] = wallPt(g.W, g.Y0, OLD_WALL.pane[0], OLD_WALL.pane[1]), w = 100 * sc; hole.style.cssText = `left:${Math.round(x - w / 2)}px;top:${Math.round(y - w / 2.4)}px;width:${Math.round(w)}px`; }
    const [sx, sy] = wallPt(g.W, g.Y0, OLD_WALL.sill[0], OLD_WALL.sill[1]);
    room.querySelectorAll('.f-item.f-sill').forEach((el) => {
      if (el.dataset.l0 == null) { el.dataset.l0 = el.style.left; el.dataset.t0 = el.style.top; }
      if (on) { el.style.left = (sx / g.W * 100).toFixed(2) + '%'; el.style.top = ((sy - g.st) / g.Hs * 100).toFixed(2) + '%'; }
      else { el.style.left = el.dataset.l0; el.style.top = el.dataset.t0; }
    });
  }
  /* 62단계: 방의 'Work for 펫 이름' = 출근 가방(서류 가방). 다른 곳(공부하러 가기 안내)은 ㄱㄴㄷ 그대로 */
  const WORK_IC = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 13v-2.5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3V13" fill="none" stroke="#6E4220" stroke-width="3.2" stroke-linecap="round"/><rect x="6" y="13" width="36" height="26" rx="5" fill="#B36E38"/><path d="M11 13h26a5 5 0 0 1 5 5v6.5H6V18a5 5 0 0 1 5-5z" fill="#C9864D"/><path d="M6 24.5h36" stroke="#8A4F22" stroke-width="2.2"/><rect x="20" y="20.5" width="8" height="7.5" rx="1.8" fill="#F4C64F" stroke="#9A6A18" stroke-width="1.4"/><circle cx="24" cy="24.3" r="1.2" fill="#9A6A18"/><path d="M10 16.5h8" stroke="#E2A872" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg>';
  const STUDY_IC = '<svg viewBox="0 0 48 48" aria-hidden="true"><g font-family="Gothic A1,Apple SD Gothic Neo,Noto Sans KR,Malgun Gothic,sans-serif" font-weight="900" font-size="15.5" text-anchor="middle"><text x="10.5" y="21" fill="#3D7BF2">ㄱ</text><text x="24" y="21" fill="#F08A24">ㄴ</text><text x="37.5" y="21" fill="#22A879">ㄷ</text></g><g transform="rotate(-16 24 35)"><rect x="9" y="30.5" width="25" height="9" rx="1.6" fill="#FFC93C" stroke="#7A5A12" stroke-width="1.6"/><path d="M9 33.5h25" stroke="#E9A92A" stroke-width="1.3"/><rect x="4.5" y="30.5" width="5.5" height="9" rx="2" fill="#FF8FB1" stroke="#7A5A12" stroke-width="1.6"/><path d="M34 30.5l8.5 4.5-8.5 4.5z" fill="#F7DDB2" stroke="#7A5A12" stroke-width="1.6" stroke-linejoin="round"/><path d="M39.6 33.5l2.9 1.5-2.9 1.5z" fill="#3B3B3B"/></g></svg>';      // 32단계: 연필 + ㄱㄴㄷ
  /* 31단계: 무덤 (게이지 하나가 0인 채로 이틀 지나면) — 둥근 비석 + 발바닥 + 이름 + 풀·꽃 */
  const PET_IDEAS = ['유니', '페퍼', '콩이', '팝콘'];
  const petName = () => { try { return (Pet.S && Pet.S.dog && Pet.S.dog.name) || 'your pet'; } catch (e) { return 'your pet'; } };      // 42단계: 이름 고르기 칸은 이 셋만 (입력 칸에는 예시 글자 없음)
  /* 앨범 아래 Streak 불꽃: 테두리 없는 불꽃 안에 이어서 출석한 날 수 — 누르면 Statistics */
  const StreakBtn = (() => {
    const flame = (n) => { const on = n > 0, t = n > 99 ? '99+' : String(n), c = on ? ['#FF6A1F', '#FF9B1F', '#FFD84A', '#9A2F00'] : ['#CBD3D8', '#DCE2E6', '#EBEFF1', '#8D99A1'];
      return `<svg class="fl${on ? ' lit' : ''}" viewBox="0 0 48 48" aria-hidden="true"><g class="fl-g"><path fill="${c[0]}" d="M24.6 2c.5 7.6 6.6 11.4 10.6 18 4 6.5 4.3 14.6-.5 20.2C31.5 44 27.8 46 24 46s-7.500-2-10.700-5.800C8.500 34.600 8.800 27 12.600 21.500c1-1.500 2.400-2.800 3-4.800 1.900 2.400 3.600 3 5.100 2.600C22.200 15 21.700 7.600 24.600 2z"/><path fill="${c[1]}" d="M24 15.500c.4 5.200 5.400 8.200 7.400 13.200 1.900 4.800.6 9.600-2.800 12.300-1.600 1.200-3.200 1.800-4.600 1.800s-3-.6-4.600-1.800c-3.400-2.700-4.700-7.300-2.700-12.200 1-2.500 2.600-4 3.700-6.200 1.200 1.700 2.400 2 3.300 1.200 1-2.700.5-5.500.3-8.300z"/><path fill="${c[2]}" d="M24 24c.8 3.200 4.600 5.500 5.700 9.500 1 3.600-.3 7.200-2.600 8.700-1 .7-2 1-3.100 1s-2.100-.3-3.100-1c-2.300-1.500-3.600-5.100-2.600-8.700 1.100-4 4.900-6.300 5.700-9.500z"/></g><text x="24" y="39.6" text-anchor="middle" style="font:900 ${t.length === 1 ? 19 : t.length === 2 ? 15 : 11}px/1 var(--font-ui);fill:${c[3]}">${t}</text></svg>`; };
    const html = () => `<button class="study-cta streak-cta in-room" type="button" aria-label="Streak and statistics"><span class="sc-ic">${flame(0)}</span></button>`;
    function paint(root) {
      const b = root && root.querySelector('.streak-cta'); if (!b || !Pet.ready || !Pet.S) return;
      const n = Math.max(0, Math.min(999, (Pet.streak() || {}).run | 0));      // 이어서 출석한 날 수 (3일째면 3 · 4일째면 4) if (b.dataset.n === String(n)) return;
      b.dataset.n = String(n); b.querySelector('.sc-ic').innerHTML = flame(n); b.setAttribute('aria-label', `Streak: ${n} day${n === 1 ? '' : 's'}. Statistics`);
    }
    return { html, paint };
  })();
  const StudyCTA = {
    html(cls) { const n = esc(petName()), room = /\bin-room\b/.test(cls || ''); return `<button class="study-cta study-main${cls ? ' ' + cls : ''}" type="button" aria-label="Work for ${n}"><span class="sc-ic">${room ? WORK_IC : STUDY_IC}</span><span class="sc-tx" aria-hidden="true">Work for<br><b>${n}</b></span></button>`; },      // 43단계: 펫을 위해 코인 벌러 가기
    nudge(root) {
      const b = (root || document).querySelector('.study-main') || document.querySelector('.study-main');
      if (b) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
      this.pop(); window.__studyNudge = (window.__studyNudge || 0) + 1;
    },
    pop() {                                                         // 화면 가운데 (조금 위): 아이콘 + Let's go study + 코인. 바탕은 막지 않음
      let el = document.querySelector('.study-pop');
      if (!el) {
        el = h('div', 'study-pop', `<button class="sp-go" type="button"><span class="sc-ic">${STUDY_IC}</span><b>Let's go work for ${esc(petName())}!</b><span class="sp-coin">${coinIc()}<i>+</i></span></button><button class="sp-x" type="button" aria-label="Close">×</button>`);
        el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Work for ' + petName());
        el.querySelector('.sp-go').addEventListener('click', () => { this.hide(); Sound.tap(); Shell.go(LangPick); });
        el.querySelector('.sp-x').addEventListener('click', () => this.hide());
        (document.getElementById('app') || document.body).appendChild(el);
      }
      clearTimeout(this.t); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); el.hidden = false;
      const scr = (document.getElementById('app') || {}).dataset ? document.getElementById('app').dataset.screen : '';
      clearInterval(this.w); this.w = setInterval(() => { const a = document.getElementById('app'); if (!a || a.dataset.screen !== scr) this.hide(); }, 300);      // 다른 화면으로 가면 바로 닫음
      this.t = setTimeout(() => this.hide(), 4500);
    },
    hide() { clearTimeout(this.t); clearInterval(this.w); const el = document.querySelector('.study-pop'); if (el) el.remove(); },
  };
  window.__studyPop = () => !!document.querySelector('.study-pop.on');
  meChip.tabIndex = -1; meChip.setAttribute('role', 'status');      // 228단계: 코인 표시는 누르지 않음 (펫 방은 얼굴 단추로)
  /* 81단계: 머리줄의 내 펫 = 언제나 펫 방(다마고치 화면)으로. 펫 소리(멍멍·야옹·찍찍·깡총)는 공부 목차 위의 큰 펫을 누를 때 — petCry */
  const BARK_WORD = { dog: '멍멍!', cat: '야옹!', hamster: '찍찍!', rabbit: '깡총!', other: '♪' };
  let barkAt = 0;
  function petCry(el, breed) {                                          // 그 펫의 소리 + 머리 위 말풍선 (빨리 여러 번 눌러도 0.45초에 한 번)
    if (!el || !breed || Date.now() - barkAt < 450) return false; barkAt = Date.now(); window.__petBark = (window.__petBark || 0) + 1;
    Sound.unlock && Sound.unlock(); Voice.bark(breed);
    const r = el.getBoundingClientRect(), sp = (BREEDS[breedOf(breed)] || {}).sp || 'dog';
    const b = h('span', 'me-bark up', BARK_WORD[sp] || BARK_WORD.dog); b.setAttribute('aria-hidden', 'true');
    b.style.left = (r.left + r.width / 2) + 'px'; b.style.top = Math.max(4, r.top - 30) + 'px'; document.body.appendChild(b);
    setTimeout(() => b.remove(), 1100);
    return true;
  }
  mePet.addEventListener('click', () => { Sound.tap(); openMe(); });
  renderChip();

  /* ───────── My Page의 뒤로: My Page를 열기 전 화면으로 (홈에서 왔으면 홈) ───────── */
  let myFrom = null;
  const MY_IDS = ['room', 'shop', 'progress', 'stats', 'join', 'quest'];
  function noteFrom() { const p = Shell.prev(); if (p && !MY_IDS.includes(p[0].id)) myFrom = p[0].id === 'start' ? null : p; }      // 26단계: 앱을 열면 바로 펫 방 = 맨 처음 화면 (뒤로 없음)
  function myBack() {
    const f = myFrom; myFrom = null;
    if (!f || f[0] === Hub) Shell.go(Hub);
    else if (f[0] === HangulScreen) Shell.go(HangulScreen, 'resume');
    else Shell.go(f[0], ...f[1]);
  }
  /* ───────── My Page 위쪽 탭 (글자 대신 그림: 내 펫 · 펫 가게 · 기록) ───────── */
  const TAB_IC = {
    room: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 15 16 6l11 9v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#FFE3C2" stroke="#E09B4E" stroke-width="2" stroke-linejoin="round"/><ellipse cx="16" cy="21.5" rx="3.6" ry="3" fill="#E09B4E"/><circle cx="11.6" cy="17.2" r="1.7" fill="#E09B4E"/><circle cx="14.4" cy="14.6" r="1.7" fill="#E09B4E"/><circle cx="17.6" cy="14.6" r="1.7" fill="#E09B4E"/><circle cx="20.4" cy="17.2" r="1.7" fill="#E09B4E"/></svg>`,
    shop: UIC('shop'),      // 86단계: 펫 숍 아이콘 (첨부 그림)
    progress: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3c1 5 8 8 8 16a8 8 0 0 1-16 0c0-3 1.4-5 3-6.5.3 2 1.2 3.2 2.4 3.8C13 12 14 7 16 3z" fill="#FF8A3D"/><path d="M16 15c.6 2.6 3.6 4 3.6 7.4a3.6 3.6 0 0 1-7.2 0c0-2 1.2-3 2-4 .2 1 .6 1.5 1 1.8-.1-1.8.2-3.6.6-5.2z" fill="#FFD45E"/></svg>`,
  };
  /* 펫 기분 = 얼굴 그림 (Good · Needs care · Critical) */
  const MOOD_IC = {
    good: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#2FC09A"/><circle cx="8.6" cy="10" r="1.4" fill="#fff"/><circle cx="15.4" cy="10" r="1.4" fill="#fff"/><path d="M7.8 13.6q4.2 4.4 8.4 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    care: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#F2B33D"/><circle cx="8.6" cy="10" r="1.4" fill="#fff"/><circle cx="15.4" cy="10" r="1.4" fill="#fff"/><path d="M8.2 15.4h7.6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    crit: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#EE6A60"/><circle cx="8.6" cy="10" r="1.4" fill="#fff"/><circle cx="15.4" cy="10" r="1.4" fill="#fff"/><path d="M7.8 16.4q4.2-4 8.4 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  };
  IC.soap = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="15" width="20" height="12" rx="5" transform="rotate(-10 14 21)" fill="#F7A8C0"/><rect x="7" y="17.5" width="12" height="4" rx="2" transform="rotate(-10 13 19.5)" fill="#FCD3DF"/><circle cx="20" cy="9" r="5.5" fill="#DDF3FF" stroke="#7FC3EE" stroke-width="1.6"/><circle cx="27" cy="15" r="3.6" fill="#DDF3FF" stroke="#7FC3EE" stroke-width="1.5"/><circle cx="11" cy="8" r="3.2" fill="#DDF3FF" stroke="#7FC3EE" stroke-width="1.4"/><circle cx="26.5" cy="5.5" r="2" fill="#DDF3FF" stroke="#7FC3EE" stroke-width="1.2"/><path d="M17.6 7.2a3 3 0 0 1 2-1.4" stroke="#fff" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>';
  const SHOWER = { nozzles: [[0.2627, 0.6212], [0.3136, 0.6663], [0.3579, 0.6071], [0.4078, 0.6564], [0.4504, 0.5964], [0.5045, 0.6438], [0.5451, 0.5907]], c: [0.406, 0.626] };      // manifest shower (PNG 왼쪽 위 0,0 ~ 오른쪽 아래 1,1)
  const B3_TOOL = {
    scrub: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 30V14a4 4 0 0 1 8 0v12V10a4 4 0 0 1 8 0v16V13a4 4 0 0 1 8 0v15v-9a4 4 0 0 1 8 0v20c0 12-8 20-19 20-8 0-13-4-17-11L9 36a4 4 0 0 1 7-4z" fill="#FFDCC0" stroke="#E2A980" stroke-width="2.2" stroke-linejoin="round"/><circle cx="50" cy="12" r="5" fill="#E9F7FF" stroke="#8FCDF2" stroke-width="1.6"/><circle cx="12" cy="20" r="3.4" fill="#E9F7FF" stroke="#8FCDF2" stroke-width="1.4"/></svg>',
    rinse: '<img class="b3-shower" src="art/room-care/shower-head.png" alt="" draggable="false">',      // 229단계: 샤워기 그림 한 장 (Rinse 버튼과 끄는 헤드가 같은 파일). 분사구 = SHOWER
    dry: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="32" width="12" height="28" rx="5" transform="rotate(10 24 46)" fill="#D95C82"/><circle cx="24" cy="24" r="17" fill="#F283A4"/><path d="M34 12l26 4v16l-26 4z" fill="#F283A4"/><rect x="56" y="14" width="6" height="20" rx="2" fill="#C94C73"/><circle cx="24" cy="24" r="8" fill="#FBD0DD"/><circle cx="24" cy="24" r="3" fill="#D95C82"/></svg>',
  };
  /* ── 먹기·마시기·청소 도구 그림: 펫마다 한 장 (acts/<id>.webp, 4열×6행, 한 칸 256px. 칸 정보는 ACT_META) ── */
  const MOVE_IC = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="13" width="18" height="9" rx="3" fill="#F6C27A" stroke="#C98A3A" stroke-width="1.8"/><path d="M9 22v3M23 22v3" stroke="#C98A3A" stroke-width="2.2" stroke-linecap="round"/><g fill="none" stroke="#1F9E7D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3v7M13 6l3-3 3 3"/><path d="M3 17h3M5 14.5 2.5 17 5 19.5"/><path d="M29 17h-3M27 14.5l2.5 2.5-2.5 2.5"/></g></svg>';      // 164단계: 가구 옮기기
  const NO_FLIP = new Set(['jrt', 'chihuahua', 'giraffe', 'sloth', 'capybara', 'panda', 'red_panda']);      // 198단계: 기타 동물 3종도 왼쪽 걷기 전용 그림      // 80단계: 새 세 마리는 왼쪽 걷기 전용 그림이 있음      // 45단계: 좌우가 다른 무늬 → 뒤집지 않는 펫
  const ACT_BORROW = { maltese: 'golden', pom: 'golden', yorkie: 'golden', jrt: 'golden' };      // 29단계: 요키·잭 러셀은 그릇·도구 그림만 빌림 (몸은 자기 그림)      // 자기 시트가 없는 펫은 같은 종의 그릇·도구 그림만 빌림(몸은 자기 그림). 정글리안은 20단계에서 자기 시트가 생김
  const actId = (pid) => (ACT_META[pid] ? pid : ACT_BORROW[pid] || 'golden');
  const actPic = (aid, r, c, crop, wpx) => {
    const m = ACT_META[aid].c['' + r + c], q = crop && m ? [c * 256 + m[0], r * 256 + m[1], m[2], m[3]] : [c * 256, r * 256, 256, 256];
    return `<i class="act" style="aspect-ratio:${q[2]}/${q[3]};${wpx ? `width:${wpx.toFixed(1)}px;` : ''}background-image:url(acts/${aid}.webp);background-size:${(1024 / q[2] * 100).toFixed(2)}% ${(1536 / q[3] * 100).toFixed(2)}%;background-position:${(q[0] / (1024 - q[2]) * 100).toFixed(3)}% ${(q[1] / (1536 - q[3]) * 100).toFixed(3)}%"></i>`;
  };
  const actLoad = (() => { const done = {}; return (aid) => done[aid] || (done[aid] = new Promise((res) => { const im = new Image(); im.onload = () => res(true); im.onerror = () => { delete done[aid]; res(false); }; im.src = `acts/${aid}.webp`; })); })();
  const WIN_SVG = '<svg viewBox="0 0 120 110" preserveAspectRatio="none" aria-hidden="true"><rect x="2" y="2" width="116" height="100" rx="6" fill="#CFE9F7" stroke="#B89A72" stroke-width="6"/><path d="M8 78c18-16 34-8 52-16s34-4 52-12v46H8z" fill="#BFE3C7"/><path d="M60 4v96M4 52h112" stroke="#B89A72" stroke-width="5"/><rect x="0" y="100" width="120" height="10" rx="3" fill="#C9AB80"/></svg>';
  const MOON_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a.6.6 0 0 0-.8-.7A9.5 9.5 0 1 0 20.7 15.300a.6.6 0 0 0-.7-.8z" fill="#7C8CE0"/></svg>';
  const SUN_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="#FFB02E"/><g stroke="#FFB02E" stroke-width="2.2" stroke-linecap="round"><path d="M12 2.6v2.6M12 18.800v2.600M2.600 12h2.600M18.800 12h2.600M5.300 5.300l1.900 1.900M16.800 16.800l1.900 1.900M5.300 18.700l1.900-1.900M16.800 7.200l1.900-1.900"/></g></svg>';
  const CLOCK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  const PLACE_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M12 9v7M9 13l3 3 3-3"/></svg>';
  const CHECK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const MY_TITLES = { room: 'My Pet', shop: 'Pet Shop', progress: 'Daily Photocard' };
  function myHead(title) { noteFrom(); Shell.title(title); Shell.back(myFrom ? myBack : null); Sound.song('calm'); }
  function myTabs(v, active) {
    myHead(active === 'shop' ? '' : MY_TITLES[active]);      // 펫 숍은 제목 글자 없이 (뒤로 · 아이콘 · 코인만)
    const top = h('div', 'my-top', Pet.notice ? `<p class="my-note">${esc(Pet.notice)}</p>` : '');      // 298단계: 내 펫·펫 숍 탭 단추는 뺌 (맨 위 아이콘으로 오감)
    if (!Pet.notice) top.hidden = true;
    v.appendChild(top);
    return top;
  }
  const waitReady = (v, fn) => {
    if (Pet.ready) return fn();
    v.innerHTML = '<div class="pet-wait"><span class="spin"></span><p>Loading your pet…</p></div>';
    const scr = app.dataset.screen;
    const off = Pet.on((t) => { if (t === 'mode' && Pet.ready) { off(); if (app.dataset.screen === scr) Shell.reload(); } });
  };

  /* ───────── 가입: 닉네임 → 강아지 고르기 → 이름 짓기 ───────── */
  const Join = {
    id: 'join',
    mount(v, opt = {}) {
      const L = Life(); this.L = L;
      noteFrom(); Shell.title('My Page'); Shell.back(myBack); Sound.song('calm');
      v.classList.add('scroll');
      waitReady(v, () => {
        const S = Pet.S, again = !!(S.profile && S.dog);
        if (!S.dog) Shell.back(null);      // 125단계: 처음 입양하는 중(펫이 아직 없음)에는 뒤로 단추·왼쪽 밀기로 공부 화면에 가지 않음
        const st = { step: S.profile ? 2 : 0, nick: S.profile ? S.profile.nick : '', breed: null, name: '' };
        const steps = S.profile ? [2, 3] : [0, 1, 2, 3];
        const wrap = h('section', 'join'); v.replaceChildren(wrap);
        if (S.profile && !S.dog) VillageMap.joinBtn(v);      // 내 섬마을: 펫이 없어도 내 집은 꾸밀 수 있음
        const dots = () => `<div class="j-dots">${steps.map((n) => `<i class="${n <= st.step ? 'on' : ''}"></i>`).join('')}</div>`;
        const field = (label, ph, val, max) => `<label class="j-field"><span>${label}</span><input type="text" maxlength="${max}" placeholder="${ph}" value="${esc(val)}" autocomplete="off"></label>`;
        /* 80단계: 휴대폰 한글 자판은 글자를 다 쓰기 전까지 값을 넘기지 않는 경우가 있음 → Next를 끄지 않음(흐리게만).
           누르면 자판의 조합을 끝낸 뒤(blur) 값을 읽고, 비어 있으면 안내 + 입력란으로 커서. 이름 칸 어디를 눌러도 입력란에 커서 */
        /* 82단계: 단추를 누른 순간(손가락을 뗄 때) 바로 처리 — 휴대폰 자판이 닫히면서 화면이 밀려 'click'이 엉뚱한 곳에 떨어져도 놓치지 않음.
           손가락이 단추 위에서 시작해 단추 위에서 끝나면 실행 (스크롤하려고 끈 것은 무시). 키보드·보조기기의 click도 그대로, 두 번 실행되지는 않음 */
        const tapBtn = (btn, fn) => {
          let down = null, viaTouch = 0;
          const run = () => { if (!btn.isConnected) return; window.__joinTaps = (window.__joinTaps || 0) + 1; fn(); };      // 화면이 바뀌어 사라진 단추는 무시
          btn.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; down = { x: e.clientX, y: e.clientY, t: Date.now() }; if (e.pointerType !== 'mouse') e.preventDefault(); });      // preventDefault: 입력란 포커스를 먼저 빼앗지 않음 → 자판이 닫히며 단추가 움직이기 전에 처리
          btn.addEventListener('pointerup', (e) => { const d = down; down = null; if (!d) return; const r = btn.getBoundingClientRect(), pad = 24;
            const inside = e.clientX >= r.left - pad && e.clientX <= r.right + pad && e.clientY >= r.top - pad && e.clientY <= r.bottom + pad;
            if (inside && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 30) { viaTouch = Date.now(); run(); } });
          btn.addEventListener('pointercancel', () => { down = null; });
          btn.addEventListener('click', () => { if (Date.now() - viaTouch < 600) return; run(); });      // 같은 탭이 뒤이어 보내는 click만 건너뜀 (새로 누른 탭은 그대로)
        };
        const wire = (go) => {
          const inp = wrap.querySelector('input'), btn = wrap.querySelector('.j-next'), fld = wrap.querySelector('.j-field');
          const sync = () => { btn.classList.toggle('dim', !inp.value.trim()); };
          ['input', 'keyup', 'change', 'compositionupdate', 'compositionend'].forEach((k) => inp.addEventListener(k, sync)); sync();
          inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); btn.click(); } });
          if (fld) fld.addEventListener('pointerup', (e) => { if (e.target !== inp && document.activeElement !== inp) inp.focus(); });
          let tip = null;
          const nope = (msg) => {
            Sound.error && Sound.error(); fld && fld.classList.remove('nope'); void (fld && fld.offsetWidth); fld && fld.classList.add('nope');
            if (!tip) { tip = h('p', 'j-tip', ''); tip.setAttribute('role', 'alert'); fld.after(tip); }
            tip.textContent = msg; inp.focus();
          };
          let wait = false;
          tapBtn(btn, () => {
            if (wait) return; wait = true;                                       // 30ms 기다리는 동안 다시 눌러도 한 번만 (두 번 입양 방지)
            if (document.activeElement === inp) inp.blur();                       // 조합 중인 글자를 확정
            setTimeout(() => {
              wait = false; if (!btn.isConnected) return;
              sync();
              if (!inp.value.trim()) { nope('Please type a name first.'); return; }
              if (go(inp) === false) { nope('Please use letters for the name.'); return; }      // 82단계: 기호만 쓴 이름 → 조용히 멈추지 않고 알려 줌
              if (tip) { tip.remove(); tip = null; }
            }, 30);
          });
        };
        const render = (gift) => {
          wrap.classList.remove('enter-j'); void wrap.offsetWidth; wrap.classList.add('enter-j');
          if (st.step === 0) {
            wrap.innerHTML = `${dots()}<div class="j-hero multi j-welcome" aria-hidden="true">${[['maltese', 66], ['greyhound', 84], ['hamster', 46], ['sloth', 70]].map(([b, hgt]) => dogSVG(b, 'happy', `height:${hgt}%`)).join('')}</div><h2 class="h-title">Welcome to LingoPet!</h2>
              <button class="cta j-next" type="button">Let's start</button>${typeof Cloud !== 'undefined' && Cloud.on() && !Cloud.user ? `<button class="j-google" type="button">${Cloud.G}<span>I have a pet · Sign in</span></button>` : ''}`;
            tapBtn(wrap.querySelector('.j-next'), () => { Sound.tap(); st.step = 1; render(); });
            { const g = wrap.querySelector('.j-google'); if (g) g.addEventListener('click', () => { Sound.tap(); Cloud.signIn(); }); }      // 226단계: 다른 기기에서 키우던 펫 → 구글 로그인
            /* 300단계: 로그인 확인이 늦게 와도(세션이 이미 있음) 남아 있는 구글 단추를 숨김 */
            if (typeof Cloud !== 'undefined' && !window.__jgHook) { window.__jgHook = 1; try { Cloud.onChange((s2) => { if (s2 === 'in' || Cloud.user) document.querySelectorAll('.j-google').forEach((b) => { b.hidden = true; }); }); } catch (e) { /* 무시 */ } }
            if (typeof Cloud !== 'undefined' && Cloud.user) wrap.querySelectorAll('.j-google').forEach((b) => { b.hidden = true; });
          } else if (st.step === 1) {
            wrap.innerHTML = `${dots()}<h2 class="h-title">What should we call you?</h2>${field('Name', '', st.nick, 14)}<button class="cta j-next" type="button">Next</button>`;
            wire((inp) => { st.nick = cleanName(inp.value, 14); if (!st.nick) return false; inp.blur(); Sound.tap(); st.step = 2; render(); });
          } else if (st.step === 2) {
            if (!st.sp) st.sp = st.breed ? (BREEDS[st.breed].sp || 'dog') : 'dog';
            const spOfId = (id) => BREEDS[id].sp || 'dog';
            wrap.innerHTML = `${dots()}<h2 class="h-title">Choose your pet</h2>
              <div class="j-species" role="tablist" aria-label="Animal">${SPECIES_IDS.map((k) => { const first = BREED_IDS.find((b) => spOfId(b) === k), n = BREED_IDS.filter((b) => spOfId(b) === k).length;
                return `<button type="button" class="j-sp" role="tab" data-sp="${k}" aria-selected="${k === st.sp}" aria-label="${SPECIES[k].label}, ${n} breed${n > 1 ? 's' : ''}"><span class="av" style="--tint:${BREEDS[first].tint}">${dogHead(first, 'face')}</span></button>`; }).join('')}</div>
              <div class="j-breeds" role="tabpanel"></div><p class="j-tip pick" role="alert" hidden></p><button class="cta j-next dim" type="button">Choose a breed</button>`;
            const grid = wrap.querySelector('.j-breeds'), btn = wrap.querySelector('.j-next');
            const tipEl = wrap.querySelector('.j-tip.pick');
            const sync = () => { const ok = !!st.breed && spOfId(st.breed) === st.sp; btn.classList.toggle('dim', !ok); btn.classList.toggle('j-float', ok); if (ok) tipEl.hidden = true; btn.textContent = ok ? 'Choose this pet' : 'Pick a pet'; };      // 300단계: 고르면 단추가 화면 아래 가운데에 바로 떠 있음 (목록 끝까지 내려도 같은 자리)
            const fill = () => {
              const ids = BREED_IDS.filter((id) => spOfId(id) === st.sp);
              if (ids.length === 1) st.breed = ids[0];        // 품종이 하나뿐이면 바로 고름 (햄스터)
              grid.replaceChildren(); grid.classList.toggle('one', ids.length === 1);
              ids.forEach((id, i) => {
                const B = BREEDS[id];
                const c = h('button', 'tile-card j-breed' + (st.breed === id ? ' on' : ''), `<span class="j-art" style="--tint:${B.tint}">${babyPreview(id, '') || dogSVG(id)}</span><span class="j-check">${ICON.check}</span>`);
                c.type = 'button'; c.style.setProperty('--i', i); c.setAttribute('aria-pressed', String(st.breed === id)); c.setAttribute('aria-label', B.name);      // 204단계: 글씨 없이 그림만 (이름은 읽어 주기용)
                c.addEventListener('click', () => {
                  st.breed = id; sync();
                  grid.querySelectorAll('.j-breed').forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', String(x === c)); });
                  const fig = c.querySelector('.pet-fig');   // 고른 카드: 잠깐 깡충 + 웃는 칸
                  if (fig) { figExpr(fig, id, 'happy'); fig.classList.remove('pick'); void fig.offsetWidth; fig.classList.add('pick'); L.later(() => fig.classList.remove('pick'), 700); L.later(() => figExpr(fig, id, 'normal'), 1400); }
                  Voice.bark(id);
                });
                grid.appendChild(c);
              });
              sync();
            };
            wrap.querySelectorAll('.j-sp').forEach((b) => b.addEventListener('click', () => {
              if (b.dataset.sp === st.sp) return;
              st.sp = b.dataset.sp; Sound.tap();
              wrap.querySelectorAll('.j-sp').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
              fill();
            }));
            /* 동물 줄·품종 칸을 좌우로 쓸면 이웃 동물로 (왼쪽으로 쓸면 다음 · 오른쪽으로 쓸면 앞). 앱 전체의 '왼쪽으로 밀면 뒤로'는 여기서 쓰지 않음 */
            { let sx = 0, sy = 0, on = false, swiped = false; const sps = () => [...wrap.querySelectorAll('.j-sp')];
              const go = (d) => { const bs = sps(), i = bs.findIndex((x) => x.getAttribute('aria-selected') === 'true') + d; if (i >= 0 && i < bs.length) bs[i].click(); };
              [wrap.querySelector('.j-species'), wrap.querySelector('.j-breeds')].forEach((el) => {
                if (!el) return; el.style.touchAction = 'pan-y';
                el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; sx = e.clientX; sy = e.clientY; on = true; });
                el.addEventListener('pointerup', (e) => { if (!on) return; on = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; setTimeout(() => { swiped = false; }, 350); go(dx < 0 ? 1 : -1); } });
                el.addEventListener('pointercancel', () => { on = false; });
                el.addEventListener('click', (e) => { if (swiped && e.target.closest && e.target.closest('.j-breed')) { e.stopPropagation(); e.preventDefault(); } }, true);      // 쓸고 난 뒤에는 품종이 골라지지 않게
              }); }
            fill();
            tapBtn(btn, () => {                                                    // 82단계: 꺼진 단추는 눌러도 아무 반응이 없어 '안 된다'고 느낌 → 고를 곳을 알려 줌
              if (!(st.breed && spOfId(st.breed) === st.sp)) {
                Sound.error && Sound.error(); tipEl.textContent = st.sp === 'other' ? 'Tap an animal first.' : 'Tap a breed first.'; tipEl.hidden = false;
                grid.classList.remove('nudge'); void grid.offsetWidth; grid.classList.add('nudge'); try { grid.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* 무시 */ }
                return;
              }
              Sound.tap(); st.step = 3; render();
            });
          } else if (st.step === 3) {
            const B = BREEDS[st.breed], SP = spOf(st.breed);
            wrap.innerHTML = `${dots()}<div class="j-hero big" style="--tint:${B.tint}">${babyPreview(st.breed, 'happy wag') || dogSVG(st.breed, 'happy wag')}</div><h2 class="h-title">Name your ${SP.pet}</h2><p class="j-p">Korean or English names are both OK.</p>
              ${field(`${SP.Pet} name`, '', st.name, 12)}<div class="j-ideas">${PET_IDEAS.map((n) => `<button type="button" class="j-idea">${n}</button>`).join('')}</div><button class="cta j-next" type="button">Adopt</button>`;
            wrap.querySelectorAll('.j-idea').forEach((b) => b.addEventListener('click', () => { const inp = wrap.querySelector('input'); inp.value = b.textContent; inp.dispatchEvent(new Event('input')); Sound.pop(); }));
            wrap.querySelector('.j-hero').addEventListener('click', () => Voice.bark(st.breed));
            wire((inp) => {
              st.name = cleanName(inp.value, 12); if (!st.name) return false; inp.blur();
              const gift = Pet.adopt(st.breed, st.name, again || S.profile ? null : st.nick);
              st.step = 4; render(gift);
            });
          } else {
            const B = BREEDS[st.breed], SP = spOf(st.breed);
            wrap.innerHTML = `<div class="j-hero big welcome" style="--tint:${B.tint}">${dogSVG(st.breed, 'happy wag pant')}</div><h2 class="h-title">${esc(st.name)} is home!</h2>
              <button class="cta j-next" type="button">Meet ${esc(st.name)}</button>`;
            tapBtn(wrap.querySelector('.j-next'), () => Shell.go(Room, {}));
            Sound.fanfare(); L.later(() => Voice.bark(st.breed), 400);
            confetti(wrap.querySelector('.j-hero'));
          }
        };
        if (opt.again) st.step = 2;
        render();
      });
    },
    unmount() { if (this.L) this.L.end(); },
  };

  /* ───────── My Pet: 펫 방 ─────────
     첨부한 배경 PNG(4:3)를 그대로 깔고, 같은 좌표계(무대의 % 위치) 위에
     배경 → 침대 장식 → 먼지 → 펫 → 효과(거품·하트) → 도구(청소기·스펀지) 순서로 겹칩니다.
     배경에 그려진 그릇·가구는 정적인 그림이고, 먹이·물·청소는 따로 만든 요소로 보여 줍니다. */
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  /* 먼지가 놓일 자리: 먼지는 생길 때마다 바닥(방 아래쪽 넓게) · 벽(위쪽) 어디든 무작위로 정해 저장 (새로고침해도 그대로, 청소할 때마다 다른 자리).
     오줌·똥 자리만 번호마다 고정 (저장하지 않고 매번 같은 값으로 그림) */
  const FLOOR_UP = 0.12, WALL_ZONE = [0.2, 0.16, 0.8, 0.46];
  const dustZone = (RM, kind) => (kind === 'w' ? WALL_ZONE : kind === 'f' ? [RM.zones[0][0], RM.zones[0][1] - FLOOR_UP, RM.zones[0][2], RM.zones[0][3]] : RM.zones[0]);
  function dustPlace(D, seq, kind) {
    const RM = roomOf(D.breed), live = kind === 'f' || kind === 'w', wall = kind === 'w', z = dustZone(RM, kind);
    const near = (D.dust || []).filter((d) => (d[4] === 'w') === wall), gx = wall ? 0.13 : 0.05, gy = wall ? 0.1 : 0.045;
    for (let k = 0; k < 30; k++) {
      const u = live ? Math.random() : hash(D.id + ':' + seq + ':' + k), w = live ? Math.random() : hash(D.id + ':' + seq + ':' + k + 'y');
      const x = z[0] + (z[2] - z[0]) * u, y = z[1] + (z[3] - z[1]) * w;
      if (!wall && RM.avoid.some((a) => x > a[0] && x < a[2] && y > a[1] && y < a[3])) continue;
      if (near.some((d) => Math.abs(d[1] / 100 - x) < gx && Math.abs(d[2] / 100 - y) < gy) && k < 25) continue;
      return [x * 100, y * 100];
    }
    return [50, (z[1] + z[3]) * 50];
  }
  /* 먼지 그림: 방 청결도 구간에 따라 작은 먼지 → 털 → 먼지 뭉치·부스러기 → 넓게 더러운 자리 */
  const dustTier = (rc) => (rc >= 80 ? 0 : rc >= 60 ? 1 : rc >= 30 ? 2 : 3);
  /* 229단계: 먼지·부스러기·생활 쓰레기 그림 18종 (art/room-care, manifest artVersion 2). 너비 = 390px 방에서의 권장 너비 */
  const DEBRIS_W = {'dust-tuft':31,'fur-wisp':31,'blue-lint':26,'loose-hairs':42,'frayed-yarn':29,'dust-streak':35,'biscuit-crumbs':24,'kibble-bits':25,'bread-crust':28,'dry-leaf':33,'oat-flakes':24,'seed-hulls':29,'tissue':32,'cardboard':34,'wrapper':34,'paper-scrap':30,'wood-chip':32,'fabric-scrap':32};
  const DEBRIS_TIERS = [['loose-hairs','fur-wisp','dust-streak','oat-flakes','biscuit-crumbs'],['dust-tuft','fur-wisp','blue-lint','frayed-yarn','loose-hairs','biscuit-crumbs','kibble-bits','oat-flakes'],['dust-tuft','blue-lint','dust-streak','biscuit-crumbs','kibble-bits','bread-crust','dry-leaf','seed-hulls','paper-scrap','wood-chip','tissue'],['dust-tuft','frayed-yarn','dust-streak','dry-leaf','seed-hulls','bread-crust','tissue','cardboard','wrapper','paper-scrap','wood-chip','fabric-scrap']];      // 방 청결도 80↑ / 60↑ / 30↑ / 30↓
  const WALL_DUST = ['dust-tuft','dust-streak','blue-lint'];
  const debrisSrc = (id) => `art/room-care/debris/${id}.png`;
  window.addEventListener('error', (e) => { const t = e.target; if (!t || t.tagName !== 'IMG' || !t.classList.contains('dbr') || !t.parentNode) return; t.parentNode.innerHTML = dustSVG(+t.dataset.t || 0, +t.dataset.q || 0); }, true);      // 229단계: 그림을 못 받으면(미리보기 등) 예전 먼지 그림
  /* 새 먼지 하나의 그림: 그 먼지가 생길 때의 청결도 구간(쌓인 순서 = 가벼운 것부터)에서, 방에 적게 나온 그림 → 동률이면 펫 ID·seq 해시 */
  function debrisPick(D, d, all, i) {
    const wall = d[4] === 'w', pool = wall ? WALL_DUST : DEBRIS_TIERS[dustTier(100 - (i + 1) * 5)], n = (id) => all.reduce((m, x) => m + (x !== d && x[3] === id ? 1 : 0), 0);
    const low = Math.min(...pool.map(n)), cand = pool.filter((id) => n(id) === low);
    return cand[Math.min(cand.length - 1, Math.floor((wall ? Math.random() : hash(D.id + ':' + d[0])) * cand.length))];
  }
  /* 벽 먼지 그림: 벽에 붙은 먼지 뭉치 (WALL_DUST 그림만) — 기울기는 먼지마다 다름 */
  const wallImg = (D, d) => { const id = WALL_DUST.includes(d[3]) ? d[3] : WALL_DUST[0], rot = (hash(D.id + ':' + d[0] + ':r') * 24 - 12).toFixed(1);
    return `<img class="dbr" data-t="1" data-q="${d[0]}" src="${debrisSrc(id)}" alt="" draggable="false" style="transform:rotate(${rot}deg)">`; };
  const debrisImg = (D, d) => { const id = DEBRIS_W[d[3]] ? d[3] : 'dust-tuft', rot = (hash(D.id + ':' + d[0] + ':r') * 16 - 8).toFixed(1);
    return `<img class="dbr" data-t="${Math.max(0, DEBRIS_TIERS.findIndex((p) => p.includes(id)))}" data-q="${d[0]}" src="${debrisSrc(id)}" alt="" draggable="false" style="--w:${DEBRIS_W[id]}px;--d:${Math.max(0.9, Math.min(1.06, 0.95 + (d[2] / 100 - 0.64) * 0.3)).toFixed(3)};transform:rotate(${rot}deg)">`; };
  function dustSVG(tier, seq) {
    const v = seq % 3;
    if (tier === 0) return v === 1
      ? '<svg viewBox="0 0 40 24"><path d="M6 14c6-6 12 4 18-2s8 2 10 0" fill="none" stroke="#7B6E63" stroke-width="2" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 40 24"><circle cx="14" cy="13" r="3" fill="#8A7D72"/><circle cx="22" cy="10" r="2" fill="#9C8F83"/><circle cx="25" cy="15" r="2.4" fill="#8A7D72"/></svg>';
    if (tier === 1) return v === 0
      ? '<svg viewBox="0 0 40 24"><ellipse cx="20" cy="14" rx="9" ry="5.5" fill="#988B7F"/><circle cx="15" cy="12" r="3.4" fill="#B0A397"/><path d="M8 18c5-3 9 1 14-1M24 9c4 0 7 3 10 2" fill="none" stroke="#6C6058" stroke-width="1.6" stroke-linecap="round"/></svg>'
      : v === 1 ? '<svg viewBox="0 0 40 24"><path d="M5 16c7-8 13 5 20-2 4-4 7 1 10-1M9 12c4 2 8-2 12 0" fill="none" stroke="#6C6058" stroke-width="1.8" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 40 24"><circle cx="12" cy="14" r="3.4" fill="#8A7D72"/><circle cx="20" cy="11" r="2.6" fill="#9C8F83"/><circle cx="27" cy="15" r="3" fill="#8A7D72"/><circle cx="18" cy="17" r="2" fill="#6C6058"/></svg>';
    if (tier === 2) return v === 0
      ? '<svg viewBox="0 0 40 24"><ellipse cx="20" cy="13" rx="15" ry="9" fill="#8C8075"/><circle cx="13" cy="10" r="6" fill="#A4978B"/><circle cx="24" cy="9" r="5" fill="#A89B8F"/><path d="M5 15l-3 2M35 12l3-2M30 20l3 3M10 20l-2 3" stroke="#6C6058" stroke-width="1.6" stroke-linecap="round"/></svg>'
      : v === 1 ? '<svg viewBox="0 0 40 24"><path d="M8 14l3-3 3 3-3 2zM18 9l4-2 2 4-4 1zM26 15l4-1 1 4-4 1zM15 18l3-1 1 3-3 1z" fill="#B0773F"/><circle cx="31" cy="9" r="2" fill="#C99257"/><circle cx="11" cy="7" r="1.6" fill="#C99257"/></svg>'
      : '<svg viewBox="0 0 40 24"><ellipse cx="20" cy="14" rx="13" ry="7" fill="#988B7F"/><path d="M6 13c6-7 12 5 19-1 5-4 8 2 11 0M10 18c5-3 10 2 16-1" fill="none" stroke="#62564F" stroke-width="2" stroke-linecap="round"/></svg>';
    return v === 1
      ? '<svg viewBox="0 0 40 24"><path d="M4 14c0-6 8-10 16-10s16 3 16 9-7 10-16 10S4 20 4 14z" fill="#9E8A76" opacity=".75"/><circle cx="14" cy="12" r="4" fill="#998D81"/><circle cx="27" cy="15" r="3.4" fill="#8C7B6B"/><path d="M8 18l-3 3M33 8l3-2" stroke="#62564F" stroke-width="1.6" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 40 24"><path d="M3 15c1-7 9-11 18-10 9 0 16 4 16 10 0 5-8 8-17 8S2 21 3 15z" fill="#A08C78" opacity=".72"/><ellipse cx="22" cy="12" rx="9" ry="5" fill="#9C8F83"/><path d="M9 16l4-2 2 3-4 1zM28 17l4-1 1 3-4 1z" fill="#8A5A2E"/></svg>';
  }
  const ICV = UIC('vac');      // 213단계: 청소기 아이콘 (첨부 그림)

  /* 거실 문 두 개 (벽에 붙은 그림 · 글씨 없음): 왼쪽 현관문 + 발매트 = 밖으로 (산책 · 피크닉), 오른쪽 화장실 문(파랑 남자 · 빨강 여자) = 샤워.
     viewBox 84×172: 문은 0~150, 그 아래는 바닥에 깔린 발매트. 테두리 없이 면으로만 */
  const DOOR_FRONT = `<svg viewBox="0 0 84 172" aria-hidden="true" focusable="false"><rect x="1" y="3" width="82" height="147" rx="7" fill="#E7D5B8"/><rect x="7" y="9" width="70" height="141" rx="3" fill="#C98B57"/><rect x="7" y="9" width="70" height="8" rx="3" fill="#B87A48"/>
    <circle cx="42" cy="47" r="19" fill="#9A6439"/><circle cx="42" cy="47" r="15.5" fill="#BFE7F7"/><path d="M30 55c5-9 12-14 24-16v17c-9 5-17 5-24-1z" fill="#DDF3FC"/><path d="M33 40l7-7M38 45l11-11" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
    <rect x="15" y="76" width="54" height="29" rx="3" fill="#B67A4B"/><rect x="15" y="111" width="54" height="31" rx="3" fill="#B67A4B"/><rect x="15" y="76" width="54" height="3" rx="1.5" fill="#D59C69" opacity=".7"/><rect x="15" y="111" width="54" height="3" rx="1.5" fill="#D59C69" opacity=".7"/>
    <circle cx="66" cy="100" r="5.4" fill="#F4D067"/><circle cx="64.6" cy="98.6" r="1.8" fill="#FFF4C7"/><rect x="0" y="150" width="84" height="5" rx="2.5" fill="#CDBB9B"/>
    <path d="M13 158H71L79 170H5Z" fill="#37899B"/><path d="M17 160.5H67L72.5 168H11.5Z" fill="#4FA3B4"/><g fill="#EAF7FA"><ellipse cx="42" cy="166" rx="4.2" ry="3.2"/><circle cx="34.6" cy="161.6" r="1.6"/><circle cx="39.6" cy="160.2" r="1.6"/><circle cx="44.4" cy="160.2" r="1.6"/><circle cx="49.4" cy="161.6" r="1.6"/></g></svg>`;
  const DOOR_BATH = `<svg viewBox="0 0 84 172" aria-hidden="true" focusable="false"><rect x="1" y="3" width="82" height="147" rx="7" fill="#E7D5B8"/><rect x="7" y="9" width="70" height="141" rx="3" fill="#CFE6E2"/><rect x="7" y="9" width="70" height="8" rx="3" fill="#BBD9D4"/>
    <rect x="15" y="25" width="54" height="38" rx="8" fill="#fff"/>
    <circle cx="30" cy="35" r="4.6" fill="#2F7BE5"/><path d="M24 41.5h12a2.6 2.6 0 0 1 2.6 2.6v8.4h-4.2v8h-3.6v-8h-1.8v8h-3.6v-8h-4.2v-8.4A2.6 2.6 0 0 1 24 41.5z" fill="#2F7BE5"/>
    <rect x="41.3" y="30" width="1.4" height="29" rx=".7" fill="#D5DDE0"/>
    <circle cx="54" cy="35" r="4.6" fill="#E5484D"/><path d="M54 40.8l8.2 13.4h-3.4v6.4h-3.2v-6.4h-3.2v6.4h-3.2v-6.4h-3.4z" fill="#E5484D"/>
    <g fill="#B5D2CD"><rect x="17" y="84" width="50" height="3.6" rx="1.8"/><rect x="17" y="92" width="50" height="3.6" rx="1.8"/><rect x="17" y="100" width="50" height="3.6" rx="1.8"/><rect x="17" y="108" width="50" height="3.6" rx="1.8"/></g>
    <circle cx="18" cy="130" r="5.2" fill="#C9CFD4"/><circle cx="16.8" cy="128.8" r="1.7" fill="#F4F7F9"/><rect x="0" y="150" width="84" height="5" rx="2.5" fill="#CDBB9B"/></svg>`;
  /* ───────── 테마별 현관문·화장실문 그림 (assets/room-doors/) ─────────
     거실에 있는 두 문 단추 안의 '그림'만 바꿈 (단추·소리·눌림·뱃지는 그대로). 그림이 풀리기 전·못 받았을 때는 처음의 DOOR_FRONT·DOOR_BATH(SVG)를 그대로 보여 주고,
     풀리면 그림으로 바꿈 — 둘이 함께 보이지 않음. 연달아 바꾸면 마지막 것만. */
  const DoorArt = (() => {
    const BASE = 'assets/room-doors/', files = {}, loads = new Map(), pending = new Set();
    const NAME = { basic: 'Basic', modern: 'Modern City', pure_white: 'Pure White', default: 'Old Room', oak: 'Cozy Oak', cozy_cabin: 'Cozy Cabin', forest: 'Forest Cottage', jungle_haven: 'Jungle Haven', dancheong: 'Hanok Palace', gothic: 'Gothic', baroque: 'Baroque', royal: 'Classic Royal', princess: 'Princess', ribbon: 'Ribbon Palace', lavender: 'Lavender Dream', space: 'Space', moon: 'Moon Station', brick_pop: 'Brick Pop' };
    let man = null, manP = null, retryAt = 0;
    /* 창 밖 풍경: 현관문 창 안의 하늘이 시간대(내 기기 시계)에 따라 낮 → 저녁 노을 → 밤(별·달)으로 바뀜. 창에 풍경이 그려진 15개 테마만 (dancheong·lavender·space는 그대로) */
    const SCENE = new Set(['basic', 'modern', 'pure_white', 'default', 'oak', 'cozy_cabin', 'forest', 'jungle_haven', 'gothic', 'baroque', 'royal', 'princess', 'ribbon', 'brick_pop', 'moon']);
    const period = (d) => { const h = (d || new Date()).getHours(); return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; };
    const url = (id, slot, per) => BASE + (per && per !== 'day' && slot === 'front' && SCENE.has(id) ? `${id}/front_${per}.webp` : ((files[id] && files[id][slot]) || `${id}/${slot}.png`));      // per를 안 주면 낮 그림 (상점 목록 썸네일)
    function load(u) {      // 받고 풀어 둠 (실패하면 다음에 다시 시도할 수 있게 비움)
      if (loads.has(u)) return loads.get(u);
      const im = new Image(); im.decoding = 'async';
      const p = new Promise((ok, no) => { im.onload = () => ok(im); im.onerror = () => no(new Error('door image')); im.src = u; }).then((x) => (x.decode ? x.decode().catch(() => {}).then(() => x) : x));
      p.catch(() => { if (loads.get(u) === p) loads.delete(u); });
      loads.set(u, p); return p;
    }
    function manifest() {      // manifest.json → 테마 목록 (이름은 manifest의 영어 이름)
      if (man) return Promise.resolve(man);
      if (!manP) manP = fetch(BASE + 'manifest.json').then((r) => { if (!r.ok) throw new Error('manifest'); return r.json(); }).then((j) => {
        const ts = (j && j.themes || []).filter((t) => t && typeof t.id === 'string' && /^[\w-]+$/.test(t.id) && typeof t.front === 'string' && typeof t.bath === 'string');
        if (!ts.length) throw new Error('manifest empty');
        ts.forEach((t) => { files[t.id] = { front: t.front, bath: t.bath }; });
        DecoCore.doorIds(ts.map((t) => t.id));
        man = ts.map((t) => ({ id: t.id, name: (t.name && t.name.en) || NAME[t.id] || t.id }));
        return man;
      }).catch((e) => { manP = null; throw e; });
      return manP;
    }
    const list = () => man || DecoCore.doorIds().map((id) => ({ id, name: NAME[id] || id }));      // 아직 못 읽었으면 들어 있는 목록
    const nameOf = (id) => { const t = list().find((x) => x.id === id); return t ? t.name : NAME[id] || id; };
    function wait(btn, slot, theme, n) {      // 못 받았을 때: 조금 뒤·인터넷이 다시 연결될 때 다시 시도 (그 사이엔 SVG)
      pending.add(btn);
      const ms = [1200, 2500, 5000, 10000, 20000, 40000][n]; if (ms == null) return;
      setTimeout(() => { if (btn.isConnected && pending.has(btn) && btn.dataset.doorFail) paint(btn, slot, theme, n + 1); }, ms);
    }
    function paint(btn, slot, theme, again, noScene) {
      if (!btn || !btn.isConnected) return;
      const u = url(theme, slot, noScene ? 'day' : period()); btn.dataset.doorTheme = theme;
      if (again === undefined && btn.dataset.doorWant === u) return;      // 이미 이 그림을 기다리거나 보여 주는 중
      btn.dataset.doorWant = u; delete btn.dataset.doorFail;
      load(u).then(() => {
        if (!btn.isConnected || btn.dataset.doorWant !== u) return;      // 그 사이 다른 테마로 바뀜 → 마지막 것만
        const old = btn.querySelector(':scope > .rm-img'), im = document.createElement('img');
        im.className = 'rm-img'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false; im.decoding = 'async'; im.src = u;
        (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => {
          if (!btn.isConnected || btn.dataset.doorWant !== u) return;
          const svg = btn.querySelector(':scope > svg');
          if (old) old.replaceWith(im); else if (svg) svg.after(im); else btn.prepend(im);      // 단추를 통째로 다시 쓰지 않음
          btn.dataset.art = 'img'; delete btn.dataset.doorFail; pending.delete(btn);
        });
      }, () => {
        if (!btn.isConnected || btn.dataset.doorWant !== u) return;
        if (!noScene && u !== url(theme, slot)) return paint(btn, slot, theme, again, true);      // 저녁·밤 그림을 못 받으면 낮 그림으로
        const old = btn.querySelector(':scope > .rm-img'); if (old) old.remove();
        btn.dataset.art = 'svg'; btn.dataset.doorFail = '1'; wait(btn, slot, theme, again || 0);
      });
    }
    window.addEventListener('online', () => { pending.forEach((b) => { if (b.isConnected && b.dataset.doorFail) { const k = b.classList.contains('bath') ? 'bath' : 'front'; paint(b, k, DecoCore.doorTheme(Pet.S, k), 0); } else pending.delete(b); }); });
    let lastPer = period();
    const refreshScene = () => { const p = period(); if (p === lastPer) return; lastPer = p; document.querySelectorAll('.rm-ent.front[data-door-theme]').forEach((b) => paint(b, 'front', b.dataset.doorTheme)); };      // 방에 있는 채로 저녁·밤이 되면 창 밖도 바뀜
    setInterval(refreshScene, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshScene(); });
    return { url, load, manifest, list, nameOf, paint, period, warm() { ['front', 'bath'].forEach((k) => load(url(DecoCore.doorTheme(Pet.S, k), k, period())).catch(() => {})); } };
  })();

  /* ═════════ 230단계: 처음 한 번 둘러보기 — 크레파스 동그라미 + 화살표 + 한 줄 명령어. 아무 데나 누르면 다음 (1분 안에) ═════════ */
  /* 323단계: 화면 위치 순서대로 모든 아이콘 (위 줄 왼→오 · 게이지 · 왼쪽 줄 · 오른쪽 줄 · 문 · 펫 · 아래 줄 · 선물). 안 보이는 단추는 건너뜀 */
  const ROOM_STEPS = [
    ['h1.logo .pr-state', "Your pet's mood"],
    ['.pr-hud > .korea-cta', 'Graduates study in Seoul'],
    ['.pr-hud > .pr-map:not(.join-map)', 'Village: buy & move houses'],
    ['.pr-hud > .streak-cta', 'Study streak & stats'],
    ['#btnMe', 'Your coins'],
    ['#btnMenu', 'Settings & music'],
    ['.pr-g.food', 'Food'],
    ['.pr-g.water', 'Water'],
    ['.pr-g.clean', 'Clean: bath + room'],
    ['.pr-g.aff', 'Love: play & rub'],
    ['.pr-xp', 'XP: grow up & graduate'],
    ['.pr-rank', 'Leaderboard & friends'],
    ['.quest-cta', 'Daily quests = XP'],
    ['.pr-farm', 'Potato farm: plant & dig'],
    ['.pr-hud > .pr-nav button[data-k="shop"]', 'Dug potatoes?\nSell them here!\nFood, toys & furniture too'],      // 323: 감자밭 다음 = 상점에서 팔기
    ['.album-cta', 'Photocards: 1 a day'],
    ['.study-main.in-room', 'Study to earn coins'],
    ['.rm-ent.front', 'Walks & picnics'],
    ['.rm-ent.bath', 'Bathroom: wash your pet'],
    ['.rm-dog', 'Rub your pet ♥'],
    ['.it[data-k="food"]', 'Feed'],
    ['.it[data-k="water"]', 'Give water'],
    ['.it[data-k="clean"]', 'Clean the room'],
    ['.it[data-k="toys"]', 'Toys ♥'],
    ['.pr-gift', 'Open your gift!'],
  ];
  /* 323단계: 둘러보기 만드는 틀 — 방(Tour)·읽기(ReadTour)가 같은 크레파스 동그라미를 씀. cfg = { keys, steps, screen, ready, scroll } */
  const mkTour = (cfg) => {
    const KEY = cfg.keys[0];
    const STEPS = cfg.steps;
    const KEY2 = cfg.keys[cfg.keys.length - 1];
    let el = null, i = -1, list = [], after = null, waitT = 0, sc = null, sc0 = 0;
    const get = (k) => { try { return localStorage.getItem(k) === '1'; } catch (e) { return true; } };
    const seen = () => get(KEY2);
    const blocked = () => !!document.querySelector('.ig, .ia-sheet, .skh, .pm, .gift-fly, .pr-gift.opening, .pc-zoom, .dh, .al-ask');      // 323: 오늘의 포토카드·출석 축하·알림 묻기 창이 닫힌 뒤에 시작      // 설치 안내·Streak 알림·선물 열기 같은 다른 창이 있으면 기다림
    const vis = (sel) => { const t = document.querySelector(sel); return t && t.offsetParent !== null && t.getBoundingClientRect().width > 0; };
    function start(fn) {
      if (el) return; after = fn; clearTimeout(waitT); const t0 = Date.now();
      const go = () => { if (el || seen() || (cfg.screen && app.dataset.screen !== cfg.screen) || (cfg.alive && !cfg.alive())) return; if (blocked() || !vis(cfg.ready)) { if (Date.now() - t0 < 180000) waitT = setTimeout(go, 700); return; } open(); };
      waitT = setTimeout(go, 1200);
    }
    function open() {
      el = h('div', 'tour', `<div class="tour-hole"></div><svg class="tour-svg" aria-hidden="true"><path class="tc o"/><path class="tc a"/><path class="tc ah"/></svg><p class="tour-cap" role="status" aria-live="polite"></p><div class="tour-dots" aria-hidden="true"></div><button class="tour-skip" type="button">Skip</button>`);
      el.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('.tour-skip')) { finish(); return; } try { Sound.tap(); } catch (er) { /* 무시 */ } next(); });
      document.body.appendChild(el); requestAnimationFrame(() => { if (el) el.classList.add('on'); });
      window.addEventListener('resize', place);
      sc = cfg.scroll ? (document.getElementById('view') || document.scrollingElement) : null; sc0 = sc ? sc.scrollTop : 0;
      list = STEPS.filter(([sel]) => vis(sel)); i = -1; next();
    }
    function next() {
      i++; if (!el) return; if (i >= list.length) { finish(); return; } if (!vis(list[i][0])) { next(); return; }
      const t = document.querySelector(list[i][0]), r = t.getBoundingClientRect();
      if (sc && (r.top < 70 || r.bottom > innerHeight - 70)) { try { t.scrollIntoView({ block: 'center' }); } catch (e) { /* 무시 */ } requestAnimationFrame(() => requestAnimationFrame(place)); return; }      // 323: 화면 밖(아래쪽 Shadowing 단추 등)이면 먼저 보이게 굴림
      place();
    }
    /* 손으로 두 번 그린 듯한 동그라미 (조금 삐뚤게, 끝이 겹치게) */
    function oval(cx, cy, rx, ry, a0, turns, wob) {
      const n = 56, pts = [];
      for (let k = 0; k <= n; k++) { const f = k / n, t = a0 + f * turns * 2 * Math.PI, j = 1 + wob * Math.sin(k * 0.9) + f * 0.035; pts.push(`${(cx + Math.cos(t) * rx * j).toFixed(1)} ${(cy + Math.sin(t) * ry * j).toFixed(1)}`); }
      return 'M' + pts.join(' L');
    }
    function draw(p, len, ms, delay) { p.style.transition = 'none'; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; void p.getBoundingClientRect(); p.style.transition = `stroke-dashoffset ${ms}ms ease-out ${delay}ms`; p.style.strokeDashoffset = 0; }
    function place() {
      if (!el || i < 0 || i >= list.length) return;
      const [sel, txt] = list[i], t = document.querySelector(sel); if (!t) return;
      const r = t.getBoundingClientRect(), W = innerWidth, H = innerHeight, pad = 8;
      const hole = el.querySelector('.tour-hole'), cap = el.querySelector('.tour-cap'), P = el.querySelectorAll('.tc');
      Object.assign(hole.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px', borderRadius: Math.min(r.width, r.height) / 2 + pad + 'px' });
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, rx = r.width / 2 + pad + 9, ry = r.height / 2 + pad + 9;
      P[0].setAttribute('d', oval(cx, cy, rx, ry, -2.3, 1.04, 0.012));      // 230단계: 한 바퀴만 (끝이 살짝 겹치게)
      cap.classList.remove('on'); cap.style.left = '0px'; cap.textContent = txt;      // 323: 왼쪽 끝에서 너비를 재야 오른쪽 단추 글이 세 줄로 꺾이지 않음
      el.classList.toggle('lo', cy < H * 0.5);      // 323: 점·Skip은 동그라미 반대쪽 (위 줄 아이콘을 가리지 않게)
      const cw = cap.offsetWidth, ch = cap.offsetHeight, below = cy < H * 0.48, gap = 78;
      const left = Math.max(16, Math.min(W - 16 - cw, cx - cw / 2)), top = below ? Math.min(H - ch - 40, cy + ry + gap) : Math.max(56, cy - ry - gap - ch);
      cap.style.left = left + 'px'; cap.style.top = top + 'px';
      /* 화살표: 글 → 동그라미 가장자리 (살짝 휘게) */
      const sx = Math.max(left + 24, Math.min(left + cw - 24, cx)), sy = below ? top - 10 : top + ch + 10;
      const th = Math.atan2(sy - cy, sx - cx), ex = cx + Math.cos(th) * (rx + 8), ey = cy + Math.sin(th) * (ry + 8);
      const mx = (sx + ex) / 2, my = (sy + ey) / 2, dx = ex - sx, dy = ey - sy, dl = Math.hypot(dx, dy) || 1, bend = Math.min(34, dl * 0.28) * (cx < W / 2 ? 1 : -1);
      const qx = mx - dy / dl * bend, qy = my + dx / dl * bend;
      P[1].setAttribute('d', `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
      const ang = Math.atan2(ey - qy, ex - qx), L1 = 15, s1 = 0.5;
      P[2].setAttribute('d', `M${(ex - L1 * Math.cos(ang - s1)).toFixed(1)} ${(ey - L1 * Math.sin(ang - s1)).toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${(ex - L1 * Math.cos(ang + s1)).toFixed(1)} ${(ey - L1 * Math.sin(ang + s1)).toFixed(1)}`);
      draw(P[0], P[0].getTotalLength(), 520, 120); draw(P[1], P[1].getTotalLength(), 300, 600); draw(P[2], P[2].getTotalLength(), 140, 880);
      requestAnimationFrame(() => cap.classList.add('on'));
      el.querySelector('.tour-dots').innerHTML = list.map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'done' : ''}"></i>`).join('');
    }
    function finish() {
      clearTimeout(waitT); try { localStorage.setItem(KEY, '1'); localStorage.setItem(KEY2, '1'); } catch (e) { /* 무시 */ }
      window.removeEventListener('resize', place);
      if (sc) { try { sc.scrollTo({ top: sc0 }); } catch (e) { sc.scrollTop = sc0; } sc = null; }      // 323: 둘러보기 전 자리로
      if (el) { const e0 = el; el = null; e0.classList.remove('on'); setTimeout(() => e0.remove(), 300); }
      const f = after; after = null; if (f) f();
    }
    function stop() { clearTimeout(waitT); after = null; if (el) finish(); }      // 화면을 떠나면 그만 (본 것으로 침)
    return { want: () => !seen(), start, finish, stop };
  };
  const Tour = mkTour({ keys: ['lp-tour', 'lp-tour2'], steps: ROOM_STEPS, screen: 'room', ready: '.it[data-k="food"]' });      // 둘러보기 2판 키(lp-tour2): 예전 둘러보기를 본 사람도 한 번 더
  /* 323단계: 읽기(한중일영)에 처음 들어간 사람 — 글 듣기 · Warm-up · 낱말(뜻·단어장 저장) · 번역 · Shadowing을 위에서 아래 순서로 */
  const ReadTour = mkTour({ keys: ['lp-tour-read'], screen: null, ready: '.en-read .en-body .en-s', scroll: true, steps: [
    ['.en-read .en-spk', 'Listen to the whole text'],
    ['.en-read .en-wu', 'Warm-up: read this first'],
    ['.en-read .en-body .en-w', 'Tap a word: meaning\n★ = save to My Vocabulary'],
    ['.en-read .en-body .en-s', 'Tap a sentence to hear it'],
    ['.en-read .en-body .en-tr', 'Translation'],
    ['.en-read .en-go', 'Shadowing: listen & say it aloud'],
  ] });
  const Room = (() => {
    let HY = HYGIENE.dog, homeKey = '';
    const PET_K = 0.8 * ROOM_S;
  const PET_UNI_H = 0.48;      // 모든 펫이 같은 크기 (품종·동물 종류와 상관없이 방 높이 비율 0.48)      // 160단계: 방 안의 펫 크기 (가구와 어울리게 0.8배)
    let PID = 'maltese', PM = null, FR = [0, 0, 1, 1], FEETF = 0.87, expr = '', happyUntil = 0, happyT = 0, endedOn = false;
    let CLIP = null, clipOn = '', clipT = 0, clipReady = false, BB = false;      // BB = 197단계: 지금 아기(유아기) 그림      // 20단계: 동작 프레임이 있는 펫(정글리안)
    let L, v, E, B, RM, SP = SPECIES.dog, busy = false, mode = null, foam = 0, pd = null, capSaid = false, lastWhine = 0, x = 0, face = 1, playExpr = '';
    let vac = null, vacSound = null;
    const R = PET_CONFIG;
    const D = () => Pet.S.dog;
    const name = () => esc(D().name);
    const opId = (k) => k + ':' + Date.now().toString(36) + ':' + Math.random().toString(36).slice(2, 7);
    const when = (t) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    function setSpd() { const vw = Pet.view(); if (vw) E.body.style.setProperty('--spd', vw.low < 30 ? 1.8 : vw.low < 60 ? 1.3 : 1); }
    /* 몸짓(걷기·먹기·갸웃·쓰다듬을 때 살랑)은 몸 전체를 움직이는 클래스, 표정은 시트의 한 칸 (setExpr) */
    const MOTION = ['walk', 'run', 'eat', 'down', 'tilt', 'perk', 'bliss'];
    let temp = [], tempT = 0, motion = '';
    /* 229단계: 입양 선물 = 방 바닥의 선물 상자. 누르면 흔들리다 뚜껑이 열리고, 코인·사료·물·샴푸가 각 단추로 날아가 숫자가 디로로록 올라감 */
    const GIFT_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="95" rx="34" ry="4.5" fill="rgba(70,45,20,.2)"/><g class="gb-body"><rect x="17" y="46" width="66" height="47" rx="7" fill="#FF8DA6"/><rect x="17" y="46" width="66" height="9" fill="#E86F8C" opacity=".45"/><rect x="44" y="46" width="12" height="47" fill="#FFD95E"/><path d="M24 58v26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/></g><g class="gb-lid"><rect x="12" y="33" width="76" height="16" rx="6" fill="#FFA0B6"/><rect x="43" y="33" width="14" height="16" fill="#FFE07A"/><path d="M50 34C40 16 22 18 27 29c3 6 14 6 23 5z" fill="#FFD24D" stroke="#F2B630" stroke-width="2" stroke-linejoin="round"/><path d="M50 34c10-18 28-16 23-5-3 6-14 6-23 5z" fill="#FFD24D" stroke="#F2B630" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="32" r="5.5" fill="#F7B92B"/></g></svg>';
    function giftBox() {
      const want = !!(Pet.S.giftBox && D() && D().status === 'home' && !mode && !E.room.classList.contains('pr-empty'));
      if (!want) { if (E.gift && !E.gift.dataset.open) { E.gift.remove(); E.gift = null; } return; }
      if (E.gift) return;
      const g = h('button', 'pr-gift', GIFT_SVG); g.type = 'button'; g.setAttribute('aria-label', 'Open gift');
      g.style.left = '15%'; g.style.top = '97%';
      g.addEventListener('pointerdown', (e) => e.stopPropagation());
      g.addEventListener('click', (e) => { e.stopPropagation(); openGift(); });
      E.stage.appendChild(g); E.gift = g;
    }
    async function openGift() {
      const box = E.gift; if (!box || box.dataset.open || !Pet.S.giftBox) return; box.dataset.open = '1';
      const life = L; if (Sound.unlock) Sound.unlock();
      const inv = Pet.S.inv, old = { food: inv.food, water: inv.water, shampoo: inv.shampoo }; let coinShown = Pet.S.coins.balance;
      box.classList.add('opening'); Sound.pop(); await life.wait(520); if (!life.alive) return;
      box.classList.add('open'); Sound.chime && Sound.chime();
      { const sb = stageBox(), r = box.getBoundingClientRect(); for (let i = 0; i < 10; i++) particle(r.left - sb.left + r.width / 2, r.top - sb.top + r.height * 0.35, '✦', 'spark', (Math.random() - 0.5) * 120, -50 - Math.random() * 70, 800); }
      E.giftRoll = Object.assign({}, old);
      const show0 = window.__coinShow; window.__coinShow = () => coinShown;
      window.__coinQuiet = true; const g = Pet.openGift(); window.__coinQuiet = false;
      const done = () => { window.__coinShow = show0; E.giftRoll = null; try { renderChip(); } catch (e) { /* 무시 */ } paint(); };
      if (!g) { done(); return; }
      paint(); renderChip();
      const fx = document.getElementById('fx'), rb = box.getBoundingClientRect(), from = { x: rb.left + rb.width / 2, y: rb.top + rb.height * 0.4 };
      const chip = document.getElementById('btnMe'), coinT = chip && (chip.querySelector('.me-coin') || chip);
      const jobs = [['coin', coinT, g.coins, coinIc()], ['food', E.btns.food, g.food, CARE_IC[SP.id].food], ['water', E.btns.water, g.water, CARE_IC[SP.id].water], ['shampoo', E.btns.shampoo, g.shampoo, CARE_IC[SP.id].shampoo]];
      let tick = 0;
      const roll = (k, n, el) => new Promise((ok) => {
        let i = 0; const ms = k === 'coin' ? 38 : 110;
        const step = () => {
          if (!life.alive) { ok(); return; }
          i++; if (k === 'coin') { coinShown++; renderChip(); } else { E.giftRoll[k]++; const nn = E.btns[k].querySelector('.n'); nn.textContent = E.giftRoll[k]; E.btns[k].classList.remove('empty'); }
          if (Sound.roll) Sound.roll(tick++);
          if (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
          if (i < n) setTimeout(step, ms); else ok();
        };
        step();
      });
      const fly = (ic, to) => new Promise((ok) => {
        if (!fx || !to) { ok(); return; }
        const tr = to.getBoundingClientRect(), x1 = tr.left + tr.width / 2, y1 = tr.top + tr.height / 2, f = h('span', 'gift-fly', ic); f.style.left = from.x + 'px'; f.style.top = from.y + 'px'; fx.appendChild(f);
        const dx = x1 - from.x, dy = y1 - from.y, a = f.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { transform: `translate(${dx * 0.35}px,${Math.min(dy * 0.2, -90)}px) scale(1.25)`, opacity: 1, offset: 0.4 }, { transform: `translate(${dx}px,${dy}px) scale(.7)`, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.35,.1,.45,1)' });
        a.onfinish = () => { f.remove(); ok(); };
      });
      await Promise.all(jobs.map(([k, to, n, ic], i) => life.wait(i * 230).then(() => fly(ic, to)).then(() => roll(k, n, k === 'coin' ? chip : to))));
      if (!life.alive) return;
      Sound.coinFinale && Sound.coinFinale();
      box.classList.add('gone'); setTimeout(() => { box.remove(); if (E && E.gift === box) E.gift = null; }, 400);
      done();
    }
    function paint() {
      if (!E || !E.body) return;
      const t = temp.map((c) => (c === 'happy' ? 'perk' : c)).filter((c) => MOTION.includes(c));
      E.body.setAttribute('class', ['pet-body', ...new Set(t), motion].join(' ').trim());
      E.dog.classList.toggle('collar', !!(Pet.S.owned.collar && Pet.S.wear.collar && !PET_CONFIG.accOff));
    }
    /* 표정: 지금 능력치(경과 시간 반영)로 고름. 바뀔 때만 칸을 옮기므로 깜빡이지 않음 */
    function setExpr() {
      if (!E || !E.spr) return;
      const e0 = PetExpr.pick(Pet.view(), Date.now() < happyUntil), e = e0 && playExpr ? playExpr : e0;   // 장난감 놀이 중에는 놀이가 정한 표정
      if (!e) { if (!endedOn) { Pet.settleIfEnded(); ended(); } return; }   // 사망·가출이 먼저
      if (e === expr) return;
      const was = expr; expr = e; E.dog.dataset.expr = e; if (e !== 'normal' && e !== 'happy') stopClip();
      if (!BB && was && window.LPTrial) LPTrial.exprFade(PID, E.spr);      /* trial: maltese expression crossfade */
      if (BB) { E.spr.style.backgroundPosition = Baby.pos(Baby.frameOf(e, PID), PID); E.spr.dataset.expr = e; } else PetSheet.apply(E.spr, PID, e, FR);
      if (e !== 'happy' && was !== '' ) renderChip();
    }
    /* 쓰다듬기·놀이를 실제로 마쳤을 때만: 약 2초 happy → 다시 능력치로 */
    function beHappy(ms = PET_EXPR.happyMs) {
      if (D().status !== 'home' || endedOn) return;
      happyUntil = Date.now() + ms; setExpr();
      clearTimeout(happyT); happyT = setTimeout(() => { happyUntil = 0; if (L && L.alive) setExpr(); }, ms + 30);
    }
    function feel(c, ms = 1400) { temp = c; paint(); clearTimeout(tempT); if (ms) tempT = setTimeout(() => { temp = []; paint(); }, ms); }
    /* ── 20단계: 동작 프레임 (정글리안: 손 흔들기·눈 깜빡·눈웃음·해바라기씨). 그림은 미리 받아 디코드해 두고,
       정지 그림 ↔ 프레임은 같은 프레임 안에서 맞바꿈(겹치지 않음). 걷기·돌봄·만지기·표정 변화가 오면 바로 정지 그림으로 ── */
    const sadFace = () => !!expr && expr !== 'normal' && expr !== 'happy';
    function playClip(name) {
      if (E && E.nap && name !== 'sleep' && name !== 'sleepy') wake();      // 63단계: 깨어 있는 동작이 나오면 잠은 끝 (깨어 있는데 Zzz가 떠 있던 오류)
      if (!CLIP || !clipReady || clipOn || !E || !E.clip || busy || mode || walkA || drag || E.slOn || E.bfOn || E.wfOn) return false;
      if (expr !== 'normal' && expr !== 'happy') return false;
      if (window.LPTrial && LPTrial.clipCold && LPTrial.clipCold(PID)) return false;      // trial: clip sheet still coming back after a pose layer
      const seq = CLIP.seq[name], ms = CLIP.ms[name]; if (!seq) return false;
      clipOn = name; let i = 0; window.__clipLog = window.__clipLog || []; window.__clipLog.push({ name, t: performance.now() }); if (window.__clipLog.length > 200) window.__clipLog.splice(0, 100);
      const show = (f) => { E.clip.style.backgroundPosition = `${(f % CLIP.cols) / Math.max(1, CLIP.cols - 1) * 100}% ${Math.floor(f / CLIP.cols) / Math.max(1, CLIP.rows - 1) * 100}%`; E.clip.dataset.f = f; };
      show(seq[0]); E.clip.hidden = false; E.dog.classList.add('clip');
      // drinking stage1 REVISE (Dot e42d718): a meal pose sheet can push the clip sheet out of decoded memory, and the first blink then
      // painted nothing (lop vanished 3 frames, original too). The still picture stays under the clip until that sheet is decoded again.
      { const im = new Image(), hide = () => requestAnimationFrame(() => requestAnimationFrame(() => { if (clipOn === name && E && E.clip && !E.clip.hidden) E.spr.style.visibility = 'hidden'; })); im.src = CLIP.img; (im.decode ? im.decode() : Promise.resolve()).then(hide, hide); }
      const step = () => { if (!L || !L.alive || clipOn !== name) return; i++; if (i >= seq.length) { stopClip(); return; } show(seq[i]); clipT = setTimeout(step, ms); };
      clearTimeout(clipT); clipT = setTimeout(step, ms);
      return true;
    }
    function stopClip() {
      clearTimeout(clipT); if (!clipOn) return; clipOn = '';
      if (E && E.clip) { E.spr.style.visibility = ''; E.clip.hidden = true; E.dog.classList.remove('clip'); }
    }
    function blinkLoop() {
      if (!L || !L.alive || !CLIP) return;
      if (!document.hidden && !clipOn && !(E && E.nap) && (expr === 'normal' || expr === 'happy')) playClip('blink');      // 자는 동안·기운 없는 얼굴일 때는 깜빡이 동작(평소 얼굴)을 하지 않음 (65단계)
      L.later(blinkLoop, 3800 + Math.random() * 3600);
    }
    /* 255단계: 팁(숨은 규칙)은 연두 말풍선 + 왼쪽 위 'Tip 전구' — 평소 말과 다른 것임을 바로 알게 */
    const TIP_TAG = '<span class="bub-tip" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.6a6.9 6.9 0 0 0-4.1 12.5c.7.5 1.1 1.3 1.1 2.1v.6h6v-.6c0-.8.4-1.6 1.1-2.1A6.9 6.9 0 0 0 12 2.6Z" fill="#FFE15A" stroke="#C99A00" stroke-width="1.4"/><path d="M9.3 20.2h5.4M10.2 22.3h3.6" stroke="#5E6B73" stroke-width="1.8" stroke-linecap="round"/></svg>Tip</span>';
    function say(t, ms = 2600, tipMode) {
      if (!t) return; const b = E.bubble;
      b.classList.toggle('tip', !!tipMode); b.setAttribute('lang', tipMode ? 'en' : 'ko');
      if (tipMode) { b.innerHTML = TIP_TAG; b.appendChild(document.createTextNode(t)); b.setAttribute('aria-label', 'Tip: ' + t); } else { b.textContent = t; b.removeAttribute('aria-label'); }
      b.classList.toggle('wrap',String(t).length>22);
      const room=E;clearTimeout(room.bt);cancelAnimationFrame(room.bubbleRaf||0);
      bubbleFit(room);b.classList.add('show');
      // The pet can walk while a tip is still visible. Clamp against its
      // live rendered position, not the position at the instant say() ran.
      const update=()=>{if(E!==room||!b.isConnected||!b.classList.contains('show'))return;bubbleFit(room);room.bubbleRaf=requestAnimationFrame(update);};
      room.bubbleRaf=requestAnimationFrame(update);room.bt=setTimeout(()=>{b.classList.remove('show');cancelAnimationFrame(room.bubbleRaf||0);room.bubbleRaf=0;},ms);
    }
    function bubbleFit(room=E) {
      if(!room?.bubble?.isConnected)return;
      const b=room.bubble,sb=room.stage.getBoundingClientRect(),dog=room.dog.getBoundingClientRect();
      if(!sb.width)return;
      // The side action buttons are part of the room. Wrap within the
      // center lane; never let a tip hide under a book/briefcase button.
      const inset=Math.min(62,Math.max(8,(sb.width-188)/2)),maxW=Math.max(80,Math.min(b.classList.contains('wrap')?210:240,sb.width-2*inset));
      const mw=Math.floor(maxW)+'px';
      if(b.style.maxWidth!==mw)b.style.maxWidth=mw;
      if(b.style.whiteSpace!=='normal')b.style.whiteSpace='normal';
      const w=b.offsetWidth;if(!w)return;
      const center=dog.left+dog.width/2,lo=sb.left+inset+w/2,hi=sb.right-inset-w/2;
      const target=lo<=hi?Math.max(lo,Math.min(hi,center)):sb.left+sb.width/2;
      const dx=Math.round(target-center),v=dx+'px';
      if(b.style.getPropertyValue('--bx')!==v)b.style.setProperty('--bx',v);
      const tail=Math.round(Math.max(-w/2+13,Math.min(w/2-13,-dx)))+'px';
      if(b.style.getPropertyValue('--btail')!==tail)b.style.setProperty('--btail',tail);
    }
    function note(html, ms = 3200, cls = '') { E.msg.className = 'pr-msg show ' + cls; E.msg.innerHTML = html; clearTimeout(E.mt); if (ms) E.mt = setTimeout(() => { E.msg.className = 'pr-msg'; E.msg.textContent = tip(); }, ms); }
    function warn(html, ms) { Sound.error(); note(html, ms || 3600, 'warn'); }
    const tip = () => '';   // 평소 안내 문장 없음 (낮은 게이지는 막대 색과 펫 표정으로 알 수 있음)
    /* 활동·수면: 수면 중에는 게이지가 줄지 않음 → 'Sleeping' 표시. 시계 버튼으로 활동 시작 시각을 바꿈 (활동 12시간 · 수면 12시간) */
    const hh = (n) => String(((n % 24) + 24) % 24).padStart(2, '0') + ':00';
    function paintClock(vw) {
      const sl = E.sleep, cb = E.clock; if (!sl || !cb) return;
      const st = vw.start, range = `${hh(st)}–${hh(st + PET_CONFIG.activeHours)}`;
      if (cb.dataset.s !== String(vw.asleep) + st) { cb.dataset.s = String(vw.asleep) + st; cb.innerHTML = vw.asleep ? MOON_IC : SUN_IC; cb.classList.toggle('night', !!vw.asleep); }
      cb.setAttribute('aria-label', `Active time ${range}`); cb.title = `Active time ${range}`;
      sl.hidden = true;                                                // 60단계: 수면 시간 없음 → 'Sleeping until' 표시 없음
      if (E.nap && Math.round(vw.low) < 50) wake();                    // 71단계: 자다가 게이지가 50% 아래로 → 깨서 힘든 얼굴
      sleepFrame(!!E.nap && vw.status === 'home' && !busy && !mode);     // 가끔 낮잠 (들어올 때 정함)
      if (!sl.hidden) sl.innerHTML = `${MOON_IC}<span>Sleeping until ${hh(st)}</span>`;
    }
    /* 298단계: 위 막대(배고픔·갈증·청결도·애정도)를 누르면 그걸 채우는 아래 단추가 반짝 — 사료 · 물 · 청소기+샴푸 · 장난감+펫 쓰다듬기 */
    const CARE_HINT = { food: ['food'], water: ['water'], clean: ['clean', 'shampoo'], aff: ['toys', 'pet'] };
    function careHint(k) {
      if (!E) return; clearTimeout(E.hintT);
      E.room.querySelectorAll('.care-hint').forEach((x) => x.classList.remove('care-hint'));
      const els = (CARE_HINT[k] || []).map((b) => (b === 'pet' ? E.dog : E.btns[b])).filter(Boolean);
      els.forEach((x, i) => { void x.offsetWidth; x.style.setProperty('--hd', i * 160 + 'ms'); x.classList.add('care-hint'); });
      E.hintT = setTimeout(() => { if (E) E.room.querySelectorAll('.care-hint').forEach((x) => x.classList.remove('care-hint')); }, 2600);
      window.__careHint = (CARE_HINT[k] || []).slice();      // 확인용
    }
    function gauge(el, val) { const n = Math.round(val); el.querySelector('i').style.width = n + '%'; el.querySelector('em').textContent = n + '%'; el.setAttribute('aria-label', el.dataset.l + ' ' + n + '%'); el.title = el.dataset.l + ' ' + n + '%'; el.classList.toggle('low', n < 25); el.classList.toggle('mid', n >= 25 && n < 50); }
    function hud() {
      if (E && D() && D().status === 'home' && typeof Baby !== 'undefined' && BB !== Baby.key(PID) && !busy && !mode) { setTimeout(() => { if (L && L.alive) Shell.go(Room, {}); }, 0); return; }      // 197단계: 아기 ↔ 청년기가 바뀌면 방을 새로
      const vw = Pet.view(); if (!vw) return;
      gauge(E.g.food, vw.food); gauge(E.g.water, vw.water); gauge(E.g.clean, vw.cleanPct); gauge(E.g.aff, vw.aff);      // 청결도 = (방 + 펫) ÷ 2, 둘 다 100일 때만 100
      { const m = vw.label === 'Good' ? 'good' : vw.label === 'Critical' ? 'crit' : 'care'; if (E.state.dataset.m !== m) { E.state.dataset.m = m; E.state.innerHTML = MOOD_IC[m]; } E.state.className = 'pr-state ' + m; E.state.setAttribute('aria-label', vw.label); E.state.title = vw.label; }
      const inv = Pet.S.inv;
      const shownN = (k) => (E.giftRoll && E.giftRoll[k] != null ? E.giftRoll[k] : inv[k]);      // 229단계: 선물 상자를 여는 동안은 올라가는 숫자
      ['food', 'water', 'shampoo'].forEach((k) => { E.btns[k].querySelector('.n').textContent = shownN(k); E.btns[k].classList.toggle('empty', !shownN(k)); });
      giftBox();
      E.btns.clean.querySelector('.n').textContent = (vw.dust || 0) + (vw.mess || 0) || '';      // 먼지 + 오줌·똥
      if (!E.msg.classList.contains('show')) E.msg.textContent = tip();
      paintClock(vw);
      paintDeco(); renderHome();
      dust();
      if (E.pop && !E.pop.hidden) popPaint();
      setSpd(); paint(); setExpr();
      Grad.paint(E); DailyQuest.paintBtn(E.room); Album.paintBtn(E.room); StreakBtn.paint(E.room); if (typeof Rank !== 'undefined') Rank.paintBtn(E.room); stackSide();
      if (E.tg) { const on = !busy && !mode && !!Pet.visitOpen(); if (E.tg.hidden === on) E.tg.hidden = !on; }      // 214단계      // 171단계: XP 바 · 학사모/한국 버튼 · 벽 사진 · 207·208단계: 퀘스트·앨범 단추
    }
    /* 벽지·바닥: 가구·펫과 따로 있는 배경 층 (바꿔도 가구 배치·펫 상태는 그대로) */
    function paintDeco() {
      const d = Pet.deco(), key = d.wall + '|' + d.floor + '|' + (DecoCore.doorPick(Pet.S, 'front') || '') + '|' + (DecoCore.doorPick(Pet.S, 'bath') || ''); if (!E.wall || (E.decoKey === key && E.doorsOk)) return;      // 문 선택도 열쇠에 (벽지만 바뀌어도 따라가는 문이 바뀜) · 문 단추가 아직 없으면 다음에 다시
      E.room.classList.toggle('drafty', d.wall === 'wall-default'); oldRoomFit(E.room, E.geo);      // 228단계: 기본 벽 = 구멍 난 벽 (바깥이 보이고 바람이 들어옴) → 새 벽지를 사면 사라짐
      E.decoKey = key; E.wall.style.backgroundImage = `url(${decoPic(DECO[d.wall])})`; E.floorl.style.backgroundImage = `url(${decoPic(DECO[d.floor])})`;
      E.wall.classList.toggle('tiled', !!DECO[d.wall].sheet); E.floorl.classList.toggle('tiled', !!DECO[d.floor].sheet);      // 시트의 표면 샘플: 벽은 높이에 맞춰 옆으로 이어 붙이고, 바닥은 타일처럼 반복
      E.room.dataset.wall = DECO[d.wall].theme; E.room.dataset.floor = DECO[d.floor].theme;
      E.doorsOk = !!(E.door && E.btns && E.btns.shampoo);
      if (E.doorsOk) { DoorArt.paint(E.door, 'front', DecoCore.doorTheme(Pet.S, 'front')); DoorArt.paint(E.btns.shampoo, 'bath', DecoCore.doorTheme(Pet.S, 'bath')); }      // 현관문·화장실문: 고른 테마 · 안 골랐으면 벽지를 따라감
    }
    /* ── 집: 산 가구를 자리마다 그림 (러그는 먼지 아래, 나머지는 펫 뒤). 바뀐 게 있을 때만 다시 그림 ── */
    function renderHome() {
      const sp = SP.id, hm = Village.homes(Pet.S)[sp]; if (!hm || !E) return;
      const pl = HomeCore.placed(Pet.S, sp).filter(([, slot]) => HOME_SLOTS[sp][slot]);
      const key = JSON.stringify(pl.map(([id, slot]) => [id, slot, HomeCore.posOf(Pet.S, id), HomeCore.isOn(Pet.S, id) ? 1 : 0, HomeCore.isCab(FURN[id]) ? HomeCore.shelf(Pet.S, id) : 0]));      // 160단계: 옮긴 자리·램프 불도 바뀌면 다시 그림 · 295단계: 진열장 칸이 바뀌어도
      if (key === homeKey) return;
      const was = new Set(homeKey ? JSON.parse(homeKey).map(([id]) => id) : pl.map(([id]) => id)); homeKey = key;
      const SL = HOME_SLOTS[sp], used = Object.fromEntries(pl.map(([id, slot]) => [slot, id]));
      E.rug.replaceChildren(); E.furn.querySelectorAll('.f-item').forEach((n) => n.remove()); if (E.furnF) E.furnF.replaceChildren(); if (E.cab) E.cab.replaceChildren();
      for (const slot of Object.keys(used)) {
        const g = SL[slot]; if (!g) continue;
        const id = used[slot], it = FURN[id]; if (!it) continue;      // 158단계: 그릇은 가게에서 (공짜 Plain Bowls)
        if (g.k === 'cab') {      // 295단계: 진열장 — 벽에 붙여 바닥에 섬 (일반 가구보다 뒤 층) · 전시품과 한 상자 · 벽을 따라 좌우로만 옮김
          const P0 = HomeCore.posOf(Pet.S, id), cw = it.w, cx = Math.max(cw / 2 + 0.005, Math.min(1 - cw / 2 - 0.005, P0 ? P0[0] : g.x));
          const el = h('div', `f-item f-cab img${!was.has(id) ? ' new' : ''}`, Cabinet.inner(it, HomeCore.shelf(Pet.S, id)));
          el.style.cssText = `left:${(cx * 100).toFixed(2)}%;top:${(g.y * 100).toFixed(2)}%;width:${(cw * 100).toFixed(2)}%`;
          el.dataset.slot = slot; el.dataset.k = 'cab'; el.dataset.y = g.y; el.dataset.w0 = cw; el.dataset.w = cw; el.dataset.id = id; el.dataset.line = it.line;
          (E.cab || E.furn).appendChild(el); continue;
        }
        const P = HomeCore.posOf(Pet.S, id), deep = g.k === 'back' || g.k === 'floor' || g.k === 'dish', gy = P ? P[1] : g.y, gx0 = P ? P[0] : g.x;      // 160단계: 꾹 눌러 옮긴 자리
        const w = it.w * (P && deep ? depthS(gy) : (g.s || 1)), gx = g.k === 'sill' ? g.x : g.k === 'wall' && !P ? g.x : g.k === 'dish' && P ? ((r) => Math.max(r[0], Math.min(r[1], gx0)))(dishXR(w)) : Math.max(w / 2 + (g.k === 'rug' ? -0.1 : 0.005), Math.min(1 - w / 2 - (g.k === 'rug' ? -0.1 : 0.005), gx0));      // 240단계: 예전에 끝에 둔 그릇도 펫이 설 자리 안으로
        const lit = it.line === 'lamp' && HomeCore.isOn(Pet.S, id);
        const el = h('div', `f-item f-${g.k}${slot === 'dish' ? ' f-dish' : ''}${slot === 'bottle' ? ' f-bottle' : ''}${it.img ? ' img' : ''}${lit ? ' lit' : ''}${id && !was.has(id) ? ' new' : ''}`, furnSVG(it));
        el.style.cssText = `left:${(gx * 100).toFixed(2)}%;top:${(gy * 100).toFixed(2)}%;width:${(w * 100).toFixed(2)}%;z-index:${g.k === 'wall' || g.k === 'sill' ? 1 : Math.round(gy * 100)}`;
        el.dataset.slot = slot; el.dataset.k = g.k; el.dataset.y = gy; el.dataset.w0 = it.w; el.dataset.w = w; if (id) el.dataset.id = id; if (it.line) el.dataset.line = it.line;
        if (it.line === 'lamp') { const Lp = (it.img && typeof LAMP_LIGHT !== 'undefined' && LAMP_LIGHT[it.img]) || [0.5, 0.2, 0.42]; el.style.setProperty('--lx', (Lp[0] * 100) + '%'); el.style.setProperty('--ly', (Lp[1] * 100) + '%'); el.style.setProperty('--lr', Lp[2]); }
        (g.k === 'rug' ? E.rug : E.furn).appendChild(el);
      }
      oldRoomFit(E.room, E.geo);      // 229단계: 낡은 방이면 창턱 장식을 벽 그림의 창턱에
      if (E.inHouse) { if (houseEl()) peek(false); else leaveHouse(true); }      // 집을 치우거나 바꾸면 펫은 밖으로
      else if (E.houseGo && !houseEl()) leaveHouse(true);
      if (E.onBed) {      // 누워 있던 침대를 옮기거나 치우면 내려와서 새 자리로 (공중에 떠서 자지 않게)
        const be = furnEls().find((e) => e.dataset.id === E.onBed), sb = stageBox(), r = be && be.getBoundingClientRect(), A = E.bedAt || [0, 0, 0];
        if (!be || Math.abs(r.left - sb.left - A[0]) > 2 || Math.abs(r.top - sb.top - A[1]) > 2 || Math.abs(r.width - A[2]) > 2) { offBed(); if (E.nap && !busy && !mode) { if (bedEl()) setTimeout(() => { if (E && E.nap && !E.onBed && !E.bedGo) goBed(); }, 300); else sleepFrame(true); } }
      }
      if (E.nap && !E.onBed && !E.bedGo && !E.bedWait && !busy && !mode && bedEl()) setTimeout(() => { if (E && E.nap && !E.onBed && !E.bedGo) goBed(); }, 300);      // 자는 동안 침대를 놓으면 침대로
      depthSort(); moveBtn(); requestAnimationFrame(() => { if (E) glowPaint(); });
      if (pl.some(([, slot]) => SL[slot] && SL[slot].k !== 'sill') && !E.tipFurn) { E.tipFurn = true; let seen = false; try { seen = !!Pet.kv.get('tip:furnMove'); } catch (e) { /* 무시 */ }      // 160단계: 처음 한 번만 — 꾹 눌러 옮기기
        if (!seen) { try { Pet.kv.set('tip:furnMove', '1'); } catch (e) { /* 무시 */ } setTimeout(() => { if (E && !busy && !mode) note('Tip: hold furniture for 1 second to move it.', 5000); }, 2600); } }
    }
    /* ── 먼지 레이어: 저장된 위치에 그림. 청소기만 이 레이어를 바꿈 ── */
    function dust() {
      if (mode === 'clean' && ((vac && vac.sucking) || (CL && CL.wsuck))) return;
      const list = Pet.syncDust((seq, kind) => dustPlace(D(), seq, kind), (d, all, i) => debrisPick(D(), d, all, i)), vw = Pet.view(), tier = dustTier(vw ? vw.roomClean : 100);
      const have = new Map([...E.dust.children, ...E.wdl.children].map((el) => [+el.dataset.id, el]));
      for (const d of list) {
        const [id, dx, dy, sp] = d, wall = d[4] === 'w';
        let el = have.get(id);
        if (!el) { el = h('span', wall ? 'pr-wdust' : 'pr-dust'); el.dataset.id = id; el.style.left = dx + '%'; el.style.top = dy + '%'; (wall ? E.wdl : E.dust).appendChild(el); }
        if (el.dataset.s !== String(sp)) { el.dataset.s = sp; el.innerHTML = wall ? wallImg(D(), d) : debrisImg(D(), d); }      // 229단계: 그림 하나 = 청소 대상 하나 (빨아들일·털 때까지 같은 그림) · 벽 먼지는 먼지떨이로
        have.delete(id);
      }
      have.forEach((el) => el.remove());
      E.stage.dataset.dirt = tier;
      messes();
    }
    /* 35단계: 강아지 오줌·똥 (4시간마다 하나, 최대 3). 누르거나 청소기로 치움. 안 치우면 위생·방 청결이 빨리 떨어짐 */
    const MESS_SVG = {
      poo: '<svg viewBox="0 0 48 40" aria-hidden="true"><ellipse cx="24" cy="36" rx="18" ry="4" fill="rgba(60,40,20,.18)"/><path d="M8 33c0-5 4-7 8-7-1-4 3-8 8-8 0-4 4-7 8-6-2 2-1 5 2 6 4 1 6 5 4 8 4 1 6 4 4 7z" fill="#8A5A34" stroke="#6B4224" stroke-width="2" stroke-linejoin="round"/><path d="M16 26c4 2 10 2 16 0M20 19c3 1 7 1 10 0" stroke="#6B4224" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="19" cy="29" r="1.4" fill="#fff" opacity=".5"/></svg>',
      pee: '<svg viewBox="0 0 64 30" aria-hidden="true"><path d="M6 17c2-8 14-10 22-8 6-4 18-4 26 1 6 4 4 12-4 13-6 4-18 4-24 1-8 3-22 1-20-7z" fill="#F2D35B" opacity=".78"/><path d="M14 15c4-3 10-3 14-1M38 12c4-1 8 0 10 2" stroke="#fff" stroke-width="2.2" opacity=".65" fill="none" stroke-linecap="round"/></svg>',
    };
    function messes() {
      if (!E.mess) return;
      if (Pet.syncMess()) return;      // 저장하면 다시 그려짐(change → hud → dust → messes)
      const d = D(), list = (d && d.status === 'home' ? d.mess || [] : []), have = new Map([...E.mess.children].map((el) => [+el.dataset.mess, el]));
      for (const m of list) {
        if (have.has(m.s)) { have.delete(m.s); continue; }
        const [x, y] = dustPlace(d, 9000 + m.s), el = h('button', 'pr-mess ' + m.k, MESS_SVG[m.k]);
        el.type = 'button'; el.dataset.mess = m.s; el.setAttribute('aria-label', m.k === 'poo' ? 'Clean up the poop' : 'Clean up the pee');
        el.style.left = x + '%'; el.style.top = y + '%'; E.mess.appendChild(el);
        el.addEventListener('click', (e) => { e.stopPropagation(); if (mode || busy) return; cleanMessEl(el); });
      }
      have.forEach((el) => { if (!el.dataset.gone) el.remove(); });
    }
    function cleanMessEl(el, to) {
      if (el.dataset.gone) return; el.dataset.gone = '1';
      const r = Pet.cleanMess(+el.dataset.mess);
      if (!r.ok) { el.remove(); return; }
      Sound.swish && Sound.swish(); Sound.sparkle && Sound.sparkle();
      const b = stageBox(), q = el.getBoundingClientRect(), dx = to ? to.x - (q.left - b.left + q.width / 2) : 0, dy = to ? to.y - (q.top - b.top + q.height / 2) : -20;
      el.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.2)`, opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).onfinish = () => el.remove();
      window.__messClean = (window.__messClean || 0) + 1; hud();
    }
    const stageBox = () => E.stage.getBoundingClientRect();
    function dogW() { return E.dog.getBoundingClientRect().width || 120; }
    function turn(dir) { if (NO_FLIP.has(PID)) { face = 1; E.dog.style.setProperty('--face', 1); return; }      // 45단계: 잭 러셀은 좌우로 뒤집지 않음(얼굴 무늬가 반대쪽으로 가지 않게) → 왼쪽으로 걸을 때는 시트의 왼쪽 걷기 그림
      if (dir === face) return; const old = face; face = dir; if (window.LPTrial && LPTrial.turn(PID, E, dir, old, Baby.stage())) return;      /* stage 10: baby turns use the baby's own original tilt cell (motion js decides per stage) */      /* round-06: the turn sheet is young art; baby keeps the plain flip (accessories stay on) */      /* trial: maltese crossfade turn */
      E.dog.style.setProperty('--face', dir); E.flip.classList.remove('turning'); void E.flip.offsetWidth; if (parseFloat(getComputedStyle(E.flip).transitionDuration) > 0) E.flip.classList.add('turning'); }      // stage 5: the 40% turn (extras.css lp-turn) only where the flip was animated; an instant flip stays instant
    function reach() { const cx = (PM.box[0] + PM.box[2]) / 2; return Math.max(cx - PM.ext[0], PM.ext[2] - cx) / FR[2] * dogW(); }   // 좌우로 돌아도 안 잘리게
    function clampX(px, lim) {      // 299단계: lim = 들어 옮긴 줄에서 옆 단추(XP 막대·오른쪽 단추들)에 몸이 걸리지 않는 가로 범위 (E.xLim)
      if (lim === undefined) lim = E && E.xLim;
      const W = stageBox().width, r = reach() + 4; let lo = Math.max(W * RM.xr[0], r), hi = Math.min(W * RM.xr[1], W - r);
      if (lim && Math.max(lo, lim[0]) <= Math.min(hi, lim[1])) { lo = Math.max(lo, lim[0]); hi = Math.min(hi, lim[1]); }
      return lo > hi ? W / 2 : Math.max(lo, Math.min(hi, px));
    }
    /* 걷기(19단계): left는 도착점으로 바로 옮기고, 눈에 보이는 이동은 transform 애니메이션(GPU)으로 → 뚝뚝 끊기거나 지나간 자리에 잔상이 남지 않음.
       걸음 흔들림(pb-walk) 주기는 이동 시간에 딱 맞춰 정수 번 → 멈출 때 몸이 튀지 않음. 중간에 다른 동작이 오면 지금 보이는 자리에서 멈춤(stopWalk) */
    let walkA = null;
    function curX() { if (!walkA) return x; const r0 = E.dog.getBoundingClientRect(), b0 = stageBox(); return r0.left - b0.left + r0.width / 2; }
    function stopWalk() { if (E && E.wfOn) walkFrames(false); if (!walkA) return; const c = curX(); try { walkA.cancel(); } catch (e) { /* 무시 */ } walkA = null; E.dog.style.left = c + 'px'; x = c; if (E.hop) E.hop.classList.remove('step'); }
    function cancelRoomTravel(room=E) {
      if(!room || E!==room)return;
      room.travelGen=(room.travelGen||0)+1;
      stopWalk();
      if(room.depthA){
        const actual=room.dog.getBoundingClientRect().bottom-stageBox().top-homeFeet();
        try{room.depthA.cancel();}catch(e){}
        room.depthA=null;room.dy=Number.isFinite(actual)?actual:(room.dy||0);
        room.dog.style.translate=room.dy?'0 '+room.dy+'px':'';
        depthSort();
      }
      motion='';room.hop.classList.remove('step');paint();
    }
    function moveMs(px, run, free) {      // 230단계: moveTo가 걸릴 시간 (붓기가 끝날 때 그릇에 닿게 걷기 시작을 맞춤)
      if (free) { const W = stageBox().width, r = typeof free === 'number' ? free : reach() * 0.7; px = Math.max(r, Math.min(W - r, px)); } else px = clampX(px);
      const dist = Math.abs(px - x); if (dist < 4) return 0;
      const vw = Pet.view(), slow = vw && vw.low < 30 ? 0.55 : vw && vw.low < 60 ? 0.8 : 1;
      return Math.max(250, dist / ((run ? 260 : 120) * slow) * 1000);
    }
    /* trial round-06 (Dot): solid floor furniture on the walking line is walked around, not through. If a floor piece
       stands on the pet's foot line between here and the target, the pet steps to the front of it (feet just below its
       base, so it is drawn in front), walks past, then steps back. No room in front → it passes behind instead. */
    function solidOn(a, b, at) {      // at: test another foot line (lane) instead of the pet's own
      if (!E) return null;
      const sb = stageBox(), H = sb.height || 1, feet = at ?? homeFeet() + (E.dy || 0), lo = Math.min(a, b), hi = Math.max(a, b), m = dogW() * 0.3; let best = null;
      for (const el of furnEls()) {
        if (el.parentNode === E.rug || el.parentNode === E.cab || el === E.feedProp || el.dataset.id === E.useId || el.classList.contains('lift')) continue;
        const k = el.dataset.k; if (k !== 'floor' && k !== 'back') continue;
        const r = el.getBoundingClientRect(); if (!r.width) continue;
        const l = r.left - sb.left + r.width * 0.12, rr = r.right - sb.left - r.width * 0.12, foot = (+el.dataset.y || 0) * H, depth = Math.max(12, r.height * 0.25);
        if (rr + m < lo || l - m > hi) continue;                          // not on the way
        if (a > l - m && a < rr + m) continue;                            // already standing at it (leaving it): no detour
        if (feet < foot - depth || feet > foot + 6) continue;             // not at this piece's depth
        if (!best || foot > best.foot) best = { id: el.dataset.id, foot, top: foot - depth };
      }
      return best;
    }    async function moveTo(px, run, free, keepRoomPose = false, sourceFacing = 1, noRoute = false) {
      if (E && E.lifted) return;      // 299단계: 손에 든 동안은 걷지 않음
      if(!noRoute&&!keepRoomPose)cancelRoomTravel(E);
      stopClip(); stopWalk(); if (free) { const W = stageBox().width, r = typeof free === 'number' ? free : reach() * 0.7; px = Math.max(r, Math.min(W - r, px)); } else px = clampX(px);
      const dist = Math.abs(px - x); if (dist < 4) return;
      if (!noRoute && !keepRoomPose) {
        const room=E,life=L,gen=room.travelGen=(room.travelGen||0)+1;
        const guard=()=>E===room&&life.alive&&room.travelGen===gen;
        const feet=roomFootAnchor(room)[1],margin=typeof free==='number'?free:(free?reach()*.7:reach()+4);
        return walkRoomSafe(room,life,px,feet,margin,sourceFacing,room.useId||null,false,run,'ordinary-walk',false,guard);
      }
      turn((px > x ? 1 : -1) * sourceFacing);
      if (keepRoomPose && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        E.dog.style.left = px + 'px'; x = px; motion = ''; paint(); return;
      }
      if ((NO_FLIP.has(PID)&&px<x&&CLIP?.seq?.walkL)||(!keepRoomPose&&CLIP?.seq?.walk&&px>x)) walkFrames(true,px>x?1:-1);      // 80단계: 오른쪽 걷기 그림이 있으면 그것도
      const vw = Pet.view(), slow = vw && vw.low < 30 ? 0.55 : vw && vw.low < 60 ? 0.8 : 1;
      const speed = (run ? 260 : 120) * slow, ms = Math.max(250, dist / speed * 1000);
      const per = (run ? 200 : 360) * (parseFloat(E.body.style.getPropertyValue('--spd')) || 1), n = Math.max(1, Math.round(ms / per));
      E.dog.style.setProperty('--step', (ms / n / 1000).toFixed(3) + 's');
      motion = run ? 'run' : 'walk'; paint(); E.hop.classList.add('step');      // 걸음 흔들림은 rm-hop에서 (몸통의 숨쉬기는 그대로 이어짐 → 걷기 시작·끝에 튀지 않음)
      const from = x; E.dog.style.left = px + 'px'; x = px;
      const a = walkA = E.dog.animate([{ transform: `translateX(calc(-50% + ${(from - px).toFixed(1)}px))` }, { transform: 'translateX(-50%)' }], { duration: ms, easing: 'cubic-bezier(.35,.08,.65,.92)' });
      await L.wait(ms);
      if (walkA !== a) return;                                          // 그 사이 다른 걸음이나 동작이 이어받음
      walkA = null; motion = ''; paint(); E.hop.classList.remove('step'); walkFrames(false);
    }
    function walkFrames(on, dir) {                                    // 걷기 그림 (동작 그림 한 장 안의 칸만 바꿈) · dir 1 = 오른쪽(walk), 그 밖 = 왼쪽(walkL)
      clearInterval(E.wfT); E.wfT = 0;
      const q = CLIP && (dir > 0 ? CLIP.seq.walk : CLIP.seq.walkL);
      if (!on || !q || !clipReady || !E.clip) { if (E.wfOn) { E.wfOn = false; E.clip.hidden = true; E.spr.style.visibility = ''; } return; }
      let i = 0; const show = () => { const f = q[i++ % q.length]; E.clip.style.backgroundPosition = `${(f % CLIP.cols) / Math.max(1, CLIP.cols - 1) * 100}% ${Math.floor(f / CLIP.cols) / Math.max(1, CLIP.rows - 1) * 100}%`; };
      E.wfOn = true; show(); E.clip.hidden = false; E.spr.style.visibility = 'hidden'; E.wfT = setInterval(show, (CLIP.ms && CLIP.ms[dir > 0 ? 'walk' : 'walkL']) || 160);
    }
    function particle(px, py, html, cls, dx = 0, dy = -70, ms = 900) {
      const p = h('span', 'pt ' + (cls || ''), html); p.style.left = px + 'px'; p.style.top = py + 'px'; E.fx.appendChild(p);
      const a = p.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.2 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.9)`, opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)' });
      a.onfinish = () => p.remove();
    }
    const faceFrac = () => (PM.head[0] - FR[0]) / FR[2];
    const mouthFrac = () => (PM.head[0] + PM.head[2] * 0.45 - FR[0]) / FR[2];
    /* 입 자리 (청년기 평소 칸, 512 좌표) — 장난감(터그 줄·뼈·오리)을 무는 곳. 아기·기타 동물은 Baby.mouthPt */
    const PET_MOUTH = { maltese: [356, 214], greyhound: [370, 164], shihtzu: [339, 220], pom: [371, 212], golden: [361, 202], yorkie: [347, 260], jrt: [370, 268], chihuahua: [358, 262], korshort: [338, 226], british: [332, 213], siamese: [330, 212], ragdoll: [360, 200], minirex: [336, 254], lop: [358, 200], hamster: [346, 200], djungarian: [340, 234], giraffe: [356, 210], sloth: [348, 262] };
    function mouthCss() {
      const calibrated = motionLandmarks();
      if (calibrated && typeof calibrated.mouth[0] === 'number') {
        const [sx, sy] = calibrated.mouth;
        const pos = BB ? Baby.roomStyle(PID, FR, Baby.frameOf('normal', PID)) : sprStyle(PID, 'normal', FR);
        const metrics = /left:([-\d.]+)%;top:([-\d.]+)%;width:([-\d.]+)%;height:([-\d.]+)%/.exec(pos);
        if (metrics) {
          const [,left,top,width,height] = metrics.map(Number);
          return `left:${left + sx * width}%;top:${top + sy * height}%`;
        }
      }
      const p = (BB && Baby.mouthPt(PID, FR)) || PET_MOUTH[PID] || [PM.head[0] + PM.head[2] * 0.45, PM.head[1] + PM.head[2] * 0.2];
      return `left:${((p[0] - FR[0]) / FR[2] * 100).toFixed(2)}%;top:${((p[1] - FR[1]) / FR[3] * 100).toFixed(2)}%`;
    }
    function headXY() { const b = stageBox(), d = E.dog.getBoundingClientRect(), f = faceFrac(), fy = Math.max(0.06, (PM.head[1] - PM.head[2] * 0.3 - FR[1]) / FR[3]); return { x: d.left - b.left + d.width * (face > 0 ? f : 1 - f), y: d.top - b.top + d.height * fy }; }
    function hearts(n = 3) { const p = headXY(); for (let i = 0; i < n; i++) setTimeout(() => particle(p.x + (Math.random() - 0.5) * 50, p.y, IC.love, 'heart', (Math.random() - 0.5) * 40, -60 - Math.random() * 30), i * 110); }
    function plus(text, cls) { const p = headXY(); particle(p.x, p.y - 10, `<b>${text}</b>`, 'txt ' + (cls || ''), 0, -46, 1500); }
    function lock(on) { busy = on; E.bar.classList.toggle('busy', on); if (on && E.arr) arrange(false); if (on) { cancelRoomTravel(E); wake(); stopClip(); sleepFrame(false); if (E.inHouse || E.houseGo) leaveHouse(true); if (fp) { const f0 = fp; fp = null; clearTimeout(f0.timer); if (f0.lift) dropFurn(f0, true); } } }
    /* 60단계: 낮잠 — 들어올 때 가끔. 밥·물·목욕·청소·장난감(모두 lock을 거침)을 하면 깸. 잠 그림이 없는 펫은 눈 감은 얼굴 + 천천히 숨쉬기 + Zzz */
    function napStart(entry, bed) {
      if (!E || !E.dog || D().status !== 'home') return;
      if (bed && (busy || mode)) return;
      if (E.inHouse || E.houseGo) leaveHouse(true);      // 집에 들어가 있다가 방석을 누르면: 집 상태를 먼저 끝냄 (안 그러면 집에서 나오는 타이머가 침대 위 펫을 바닥으로 끌어내림)
      E.bedPick = bed ? bed.dataset.id : null;      // 178단계: 누른 침대
      { const vw = Pet.view(); if (!vw || (!bed && Math.round(vw.low) < 50)) return; }      // 71단계: 돌봄이 필요한 펫(50% 아래)은 낮잠 대신 힘든 얼굴을 보여 줌
      const hasSleep = !!(CLIP && CLIP.seq && CLIP.seq.sleep);      // 77단계: 잠 그림이 있으면 그 그림이 뜰 때까지 표정은 그대로 (눈 뜬 웃는 얼굴 + Zzz 방지)
      E.nap = true; window.__nap = 1; E.dog.classList.add('napping'); E.dog.classList.toggle('hasslp', hasSleep); if (!hasSleep) { playExpr = 'happy'; setExpr(); }
      if (!E.zz && !(CLIP && CLIP.seq && CLIP.seq.sleep && !CLIP.noZ)) { E.zz = h('span', 'pr-zz', '<i>z</i><i>z</i><i>Z</i>'); E.dog.appendChild(E.zz); }      // 71단계: 잠 그림에 Z가 그려져 있으면(요크셔·잭 러셀) 앱의 Zzz는 겹치지 않게 뺌
      if (!bedEl()) { try { renderHome(); } catch (e) { /* 무시 */ } }      // 160단계: 방에 들어오자마자 잠들 때는 아직 가구가 안 그려져 있음 → 먼저 그려 보고 침대를 찾음
      const myL = L, later = () => { if (L === myL && L.alive && E) { E.bedWait = false; if (E.nap && !E.onBed && !E.bedGo && !busy && !mode && bedEl()) goBed(); } };
      if (bedEl() && entry) { E.bedWait = true; setTimeout(later, 950); }      // 160단계: 방이 미끄러져 들어오는 중에는 침대 자리를 잴 수 없음 → 다 들어온 뒤 걸어가서 침대에 누움
      else if (bedEl()) goBed(); else if (!busy && !mode) sleepFrame(true);      // 75단계: 잠드는 즉시 잠 그림 · 155단계: 침대가 있으면 걸어가서 침대 위에서
      setTimeout(later, 1700);      // 160단계: 그 뒤에 침대가 그려져도 바닥에서 자고 있으면 침대로
    }
    /* 155단계: 침대(방석)를 놓으면 낮잠은 그 위에서 — 걸어가서 폴짝 올라가 누움, 깨면 내려옴 */
    const isBed = (el) => { const f = el && FURN[el.dataset.id], part = f ? String(f.id).split('.')[1] : ''; return !!f && el.dataset.slot !== 'window' && (f.line === 'bed' || part === 'bed' || part === 'cushion'); };
    function bedEl() {
      if (!E || !E.furn) return null;
      const all = furnEls().filter(isBed);
      return (E.bedPick && all.find((el) => el.dataset.id === E.bedPick)) || all[0] || null;
    }
    function bedStep(room,el,b,r) {
      const own=feedingBlocks(room,null,b).find(o=>o.id===el.dataset.id),cx=r.left-b.left+r.width/2,lo=dogW()*.5+4;if(!own)return null;
      const at=roomFootAnchor(room),q=own.solid;if(at[0]>q.l&&at[0]<q.r&&at[1]>q.t&&at[1]<q.b)return [...at,el.dataset.id];      // 이미 침대 자리에 서 있으면 그 자리에서 바로 올라감
      const bar=room.bar?.getBoundingClientRect()?.top,low=Math.min(b.height-4,Number.isFinite(bar)?bar-b.top-5:b.height),front=own.b+1,foot=Math.min(front,low);
      const spots=front<=low?[0,.25,-.25,.5,-.5].map(k=>[cx+k*r.width,front]):[];
      spots.push([own.r+1,foot],[own.l-1,foot]);
      return spots.map(p=>[Math.max(lo,Math.min(b.width-lo,p[0])),p[1]]).find(p=>safeRoomDestination(room,p[0],p[1],lo,null))||null;
    }
    async function goBed() {
      const el = bedEl(); if (!el || !E.nap || E.onBed || E.bedGo) return false; E.bedWait = false;
      const gen = E.bedGen = (E.bedGen || 0) + 1;      // 연타해서 깨웠다 눕혔다 하면 앞 걸음은 취소 (두 번 눕는 일 없게)
      E.bedGo = true; sleepFrame(false);
      const sc = Math.max(0.5, Math.min(1, (el.getBoundingClientRect().width * (BB ? 0.8 : 0.9)) / dogW()));      // 230단계: 아기는 조금 더 작게      // 침대보다 너무 크지 않게 · 160단계: 침대 안에 쏙 들어가 보이게 (테두리가 둘레로 보임)
      { const room=E,life=L,b=stageBox(),r=el.getBoundingClientRect();
        const spot=bedStep(room,el,b,r);      // 침대 바로 앞(막혔으면 옆)까지 가구를 돌아서 감 — 침대도 장애물로 쳐서 뚫고 지나가지 않게
        const ok=!!spot&&await walkRoomSafe(room,life,spot[0],spot[1],dogW()*sc*.5+4,1,spot[2]||null,false,false,'bed-approach',false,()=>E===room&&room.bedGen===gen&&room.bedGo);
        if(!ok){if(E===room&&room.bedGen===gen){room.bedGo=false;sleepFrame(true);}return false;}
      }      // 누운 몸이 화면 밖으로 잘리지 않는 데까지
      if (!E || gen !== E.bedGen) return false;
      if (!E.nap || busy || mode) { E.bedGo = false; return false; }
      if (!el.isConnected) { E.bedGo = false; setTimeout(() => { if (E && E.nap && !E.onBed && !E.bedGo && !busy && !mode) { if (bedEl()) goBed(); else sleepFrame(true); } }, 120); return false; }      // 걸어가는 사이 침대를 옮기거나 치움 → 새 자리로 (빈 공중에 눕지 않게)
      const b = stageBox(), r = el.getBoundingClientRect(), feet = b.height * FEETF, top = r.bottom - b.top - r.height * (BB ? 0.4 : SP.id === 'hamster' ? 0.36 : 0.22), dy = top - feet;      // 230단계: 아기는 방석 안쪽 깊이 (가장자리에 걸쳐 보이지 않게)
      const cx = r.left - b.left + r.width / 2, sx = roomFootAnchor(E)[0] - cx; E.bedOff = [sx, E.dy || 0]; x -= sx; E.dog.style.left = x + 'px';      // 옆에서 올라가면 가운데로 옮겨 앉고, 내려올 자리를 기억
      E.onBed = el.dataset.id; E.bedDy = dy; E.bedSc = sc; E.bedAt = [r.left - b.left, r.top - b.top, r.width]; window.__onBed = E.onBed; E.useId = el.dataset.id; const dy0 = E.dy || 0; E.dy = dy; depthSort();      // 160단계: 침대는 펫 뒤 (앞뒤 순서)
      try { E.dog.animate([{ translate: `${sx.toFixed(1)}px ${dy0.toFixed(1)}px` }, { translate: `${(sx / 2).toFixed(1)}px ${(Math.min(dy, dy0) - 26).toFixed(1)}px`, offset: 0.55 }, { translate: `0 ${dy.toFixed(1)}px` }], { duration: 460, easing: 'ease-out' }); E.hop.animate([{ scale: '1' }, { scale: String(sc) }], { duration: 460, easing: 'ease-out' }); } catch (e) { /* 무시 */ }
      E.dog.style.translate = `0 ${dy.toFixed(1)}px`; E.hop.style.scale = String(sc); E.dog.classList.add('on-bed');
      try { Sound.bounce && Sound.bounce(0.35); } catch (e) { /* 무시 */ }
      await L.wait(480); if (!E || gen !== E.bedGen) return false; E.bedGo = false;
      if (E.nap && !busy && !mode) sleepFrame(true);
      return true;
    }
    function offBed() {
      if (!E || !E.onBed) return; const dy = E.bedDy || 0, sc = E.bedSc || 1, [sx, to] = E.bedOff || [0, 0]; E.onBed = null; window.__onBed = null; E.dog.classList.remove('on-bed');
      if(busy){
        const actual=E.dog.getBoundingClientRect().bottom-stageBox().top-homeFeet();
        E.dog.getAnimations().forEach(a=>a.cancel());E.hop.getAnimations().forEach(a=>a.cancel());
        x+=sx;E.dog.style.left=x+'px';E.dy=to;E.dog.style.translate=to?'0 '+to+'px':'';E.hop.style.scale='';      // 돌봄이 재는 자리는 곧바로 침대 앞, 보이는 몸만 폴짝 내려옴 (침대를 뚫고 걸어 나오지 않게)
        const drop=(Number.isFinite(actual)?actual:dy)-to;
        try{E.hop.animate([{translate:`${-sx}px ${drop}px`,scale:String(sc)},{translate:`${-sx/2}px ${Math.min(drop,0)-20}px`,offset:.4},{translate:'0 0',scale:'1'}],{duration:380,easing:'ease-in'});}catch(e){}
        if(!E.inHouse)E.useId=null;depthSort();return;
      }
      try { x += sx; E.dog.style.left = x + 'px'; E.dog.animate([{ translate: `${(-sx).toFixed(1)}px ${dy.toFixed(1)}px` }, { translate: `${(-sx / 2).toFixed(1)}px ${(Math.min(dy, to) - 20).toFixed(1)}px`, offset: 0.4 }, { translate: `0 ${to.toFixed(1)}px` }], { duration: 380, easing: 'ease-in' }); E.hop.animate([{ scale: String(sc) }, { scale: '1' }], { duration: 380 }); } catch (e) { /* 무시 */ }
      E.dog.style.translate = to ? `0 ${to}px` : ''; E.hop.style.scale = ''; E.dy = to; if (!E.inHouse) E.useId = null; depthSort();
      if (to) { const room = E, life = L; setTimeout(() => {      // 올라왔던 자리로 내려온 뒤, 원래 줄까지 가구를 돌아서 걸어감
        const free = () => E === room && !room.nap && !room.bedGo && !room.onBed && !room.houseGo && !room.inHouse && !busy && !mode && !drag;
        if (life.alive && free()) walkRoomSafe(room, life, roomFootAnchor(room)[0], homeFeet(), reach() * .7, 1, null, true, false, 'bed-exit', false, free);
      }, 400); }
    }
    function wake() {
      if (E) { if(E.bedGo)cancelRoomTravel(E); E.bedGo = false; E.bedWait = false; E.bedGen = (E.bedGen || 0) + 1; offBed(); }
      if (!E || !E.nap) return;
      E.nap = false; E.bedPick = null; window.__nap = 0; E.dog.classList.remove('napping', 'hasslp'); if (E.zz) { E.zz.remove(); E.zz = null; }
      if (playExpr === 'happy') { playExpr = ''; setExpr(); }
      sleepFrame(false);
    }

    /* ═════════ 160단계: 가구 — 앞뒤 순서 · 꾹 눌러 들어 옮기기 · 집에 들어가 얼굴 내밀기 · 램프 켜고 끄기 ═════════ */
    const furnEls = () => (E && E.furn ? [...E.furn.querySelectorAll('.f-item[data-id]'), ...(E.furnF ? E.furnF.querySelectorAll('.f-item[data-id]') : []), ...(E.rug ? E.rug.querySelectorAll('.f-item[data-id]') : []), ...(E.cab ? E.cab.querySelectorAll('.f-item[data-id]') : [])] : []);
    const lineOf = (el) => { const f = el && FURN[el.dataset.id]; return f ? f.line || String(f.id).split('.')[1] : ''; };
    const homeFeet = () => stageBox().height * FEETF;      // 299단계: 들어 옮긴 자리(FEETF)가 펫의 새 줄                                   // 펫이 평소 서는 줄 (무대 px)
    const depthS = (y) => Math.max(0.9, Math.min(1.04, 0.95 + (y - 0.64) * 0.22));         // 뒤쪽(위)에 놓을수록 조금 작게 — 원근
    const clampW = (px) => { const W = stageBox().width, r = reach() + 4; return Math.max(r, Math.min(W - r, px)); };      // 걷는 범위 대신 화면 끝까지 (옮긴 가구에 가려면)
    let lastHouse = 0;
    /* 펫 발보다 앞(아래)에 놓인 가구는 펫 앞에 그림. 그릇·러그·벽 물건, 펫이 쓰는 가구(침대·집)는 늘 펫 뒤 */
    function depthSort() {
      if (!E || !E.furn || !E.furnF) return;
      const H = stageBox().height || 1; let fy = E.pkFy != null ? E.pkFy : (homeFeet() + (E.dy || 0)) / H;      // 299단계: 손에 든 동안은 손 아래 바닥 자리로
      if (E.useId) { const u = furnEls().find((n) => n.dataset.id === E.useId); if (u) fy = Math.max(fy, +u.dataset.y || 0); }      // 침대 위·집 앞: 펫은 그 가구와 같은 깊이 (올라간 발 높이가 아니라)
      furnEls().forEach((el) => {
        if (el.parentNode === E.rug || el.parentNode === E.cab || el.classList.contains('lift') || el === E.feedProp) return;
        const k = el.dataset.k, y = +el.dataset.y || 0, front = (k === 'back' || k === 'floor') && el.dataset.id !== E.useId && y > fy + 0.006;
        const want = front ? E.furnF : E.furn; if (el.parentNode !== want) want.appendChild(el);
      });
      glowPaint();
    }
    /* 펫을 앞뒤로 옮김 (발 높이를 dy px만큼) — 침대·집·옮긴 그릇까지 걸어감 */
    function goDepth(dy, ms) {
      if (!E) return Promise.resolve();
      const room=E,gen=room.travelGen||0;
      // A timer can resolve slightly before Web Animations finishes painting.
      // Start at the actual foot anchor, and settle every waypoint to its
      // explicit depth before horizontal travel; never inherit stale translate.
      const actual=room.dog.getBoundingClientRect().bottom-stageBox().top-homeFeet();
      const from=Number.isFinite(actual)?actual:(room.dy||0);dy=Math.round(dy*10)/10;
      if(room.depthA)try{room.depthA.cancel();}catch(e){}room.depthA=null;
      room.dog.style.translate=from?`0 ${from}px`:'';
      room.dy=dy;
      if(Math.abs(dy-from)<1.5){room.dog.style.translate=dy?`0 ${dy}px`:'';depthSort();return Promise.resolve();}
      ms=ms||Math.max(280,Math.min(1500,Math.abs(dy-from)/115*1000));
      let anim=null;try{anim=room.depthA=room.dog.animate([{translate:`0 ${from}px`},{translate:`0 ${dy}px`}],{duration:ms,easing:'ease-in-out'});}catch(e){/* 무시 */}
      room.dog.style.translate=dy?`0 ${dy}px`:'';
      room.dog.style.setProperty('--step','0.36s');motion='walk';paint();room.hop.classList.add('step');
      const myL=L;setTimeout(()=>{if(L===myL&&E===room&&(room.travelGen||0)===gen&&room.depthA===anim)depthSort();},ms/2);
      return L.wait(ms).then(()=>{if(E!==room||L!==myL||(room.travelGen||0)!==gen||room.depthA!==anim)return;
        if(anim)try{anim.cancel();}catch(e){}room.depthA=null;room.dy=dy;room.dog.style.translate=dy?`0 ${dy}px`:'';
        if(!walkA){motion='';paint();room.hop.classList.remove('step');}depthSort();});
    }
    /* 가구를 놓을 수 있는 범위 (무대 비율 · 바닥 물건은 아래쪽, 벽 물건은 가운데 기준) */
    /* 240단계: 밥그릇·물그릇은 펫이 그 옆(보통 왼쪽)에 설 자리가 남는 곳까지만 — 방 끝에 두면 펫이 그릇에 겹치거나 허공에서 먹던 것 */
    function dishXR(w) {
      const W = stageBox().width || 1; if (!E || !E.dog) return [w / 2 + 0.005, 1 - w / 2 - 0.005];
      const r = reach() + 4, lo = Math.max(W * RM.xr[0], r) / W, hi = Math.min(W * RM.xr[1], W - r) / W, m = dogW() / W;
      const a = Math.max(w / 2 + 0.005, lo + m * 0.32), b = Math.min(1 - w / 2 - 0.005, hi + m * 0.18);
      return a < b ? [a, b] : [0.5, 0.5];
    }
    function furnRange(k, w, hgt) {
      const sb = stageBox(), bt = (E.bar.hidden ? E.panel : E.bar).getBoundingClientRect().top, yMax = Math.min(1.02, (bt - sb.top) / sb.height - 0.01);
      if (k === 'wall') return { x: [w / 2 + 0.01, 1 - w / 2 - 0.01], y: [Math.max(0.06, hgt / 2 + 0.02), Math.max(0.1, 0.545 - hgt / 2)] };
      if (k === 'rug') return { x: [w / 2 - 0.1, 1 - w / 2 + 0.1], y: [0.72, yMax + 0.1] };
      if (k === 'dish') return { x: dishXR(w), y: [0.64, Math.max(0.66, yMax)] };      // 240단계
      if (k === 'cab') { const cy = (HOME_SLOTS[SP.id].cab || { y: 0.625 }).y; return { x: [w / 2 + 0.005, 1 - w / 2 - 0.005], y: [cy, cy] }; }      // 295단계: 진열장은 벽을 따라 좌우로만
      return { x: [w / 2 + 0.005, 1 - w / 2 - 0.005], y: [0.6, Math.max(0.62, yMax)] };
    }
    const clamp2 = (v, [a, b]) => Math.max(a, Math.min(b, v));
    /* ── 꾹 누르기(0.6초) = 들기 → 끌기 → 놓기 · 톡 누르기 = 그 가구로 놀기 (램프 켜기, 집에 들어가기, 침대에서 자기) ── */
    let fp = null; const HOLD_MS = 600;      // 290단계: 0.6초
    const furnOK = () => !!(E && !busy && !mode && !drag && !pd && D().status === 'home' && !E.bedGo && !E.houseGo);
    /* 164단계: 가구 옮기기 모드 — 오른쪽 Move 버튼. 켜면 가구가 살짝 흔들리고 점선 테두리 → 손가락으로 바로 끌어 옮김 → Done.
       (켜지 않아도 가구를 꾹 누르면 옮길 수 있음) */
    function arrange(on) {
      if (!E || !E.moveB) return;
      if (on && (busy || mode || D().status !== 'home')) return;
      E.arr = !!on; E.room.classList.toggle('arrange', E.arr);
      E.moveB.setAttribute('aria-pressed', String(E.arr)); E.moveB.setAttribute('aria-label', E.arr ? 'Done moving furniture' : 'Move furniture');
      E.moveB.querySelector('b').textContent = E.arr ? 'Done' : 'Move';
      if (E.arr) note('Drag furniture to a new spot. Tap <b>Done</b> when you finish.', 0, 'arr');
      else if (E.msg.classList.contains('arr')) { E.msg.className = 'pr-msg'; E.msg.innerHTML = ''; }
      window.__arrange = E.arr;      // 확인용
    }
    function moveBtn() { if (!E || !E.moveB) return; const has = !!E.stage.querySelector('.f-item[data-id]:not([data-k="sill"])'); E.moveB.hidden = !has; if (!has && E.arr) arrange(false); stackSide(); }
    /* 175단계: 오른쪽 버튼 줄(Shop 아래 Study · Walk · Move …)을 실제 높이대로 같은 간격으로 쌓음 — 이름표 줄 수가 달라도 틈이 같음 */
    function stackSide() {
      if (!E || !E.room) return;
      const hud = E.room.querySelector('.pr-hud'); if (!hud || !hud.offsetHeight) return;
      let y = 48 - 10;      // 첫 칸 = 위 48px (오른쪽 줄: 퀘스트 · 상점 · 앨범 · 서류가방 순서)
      const col = [...hud.querySelectorAll(':scope > .pr-nav, :scope > .study-cta.in-room:not(.streak-cta):not(.korea-cta)')];
      { const fm = hud.querySelector(':scope > .pr-farm'); if (fm) { const si = col.findIndex((b) => b.classList.contains('pr-nav')); col.splice(si < 0 ? col.length : si, 0, fm); } }      // 323: 감자밭 = 오른쪽 줄, 상점 바로 위
      col.forEach((b) => { if (b.hidden || !b.offsetHeight) return; y += 10; b.style.top = Math.round(y) + 'px'; y += b.offsetHeight; });
      /* Streak 불꽃: 맨 위 줄, 코인 칸 바로 왼쪽 (코인 숫자가 길어져도 안 겹치게 칸 위치를 재서 맞춤) */
      const sb = hud.querySelector(':scope > .streak-cta'), chip = document.getElementById('btnMe');
      if (sb && chip && chip.offsetWidth && sb.offsetWidth) {
        const h = hud.getBoundingClientRect(), c = chip.getBoundingClientRect();
        sb.style.right = 'auto'; sb.style.left = Math.round(c.left - 4 - sb.offsetWidth - h.left) + 'px'; sb.style.top = Math.round(c.top + (c.height - sb.offsetHeight) / 2 - h.top) + 'px';
        const mp = hud.querySelector(':scope > .pr-map:not(.join-map)');      // 마을지도 = 불꽃 바로 왼쪽
        if (mp && mp.offsetWidth) { mp.style.left = Math.round(c.left - 4 - sb.offsetWidth - 2 - mp.offsetWidth - h.left) + 'px'; mp.style.top = Math.round(c.top + (c.height - mp.offsetHeight) / 2 - h.top) + 'px'; }
        const kr = hud.querySelector(':scope > .korea-cta');      // 졸업한 펫이 있으면: 한국(서울 교실) = 마을지도 바로 왼쪽 (오른쪽 줄에서 뺌)
        if (kr && !kr.hidden && kr.offsetWidth) { const right = mp && mp.offsetWidth ? parseFloat(mp.style.left) : c.left - 4 - sb.offsetWidth - h.left; kr.style.right = 'auto'; kr.style.left = Math.round(right - 2 - kr.offsetWidth) + 'px'; kr.style.top = Math.round(c.top + (c.height - kr.offsetHeight) / 2 - h.top) + 'px'; }
        { const lg = document.querySelector('h1.logo'), ap = document.getElementById('app'); if (lg && ap) { const xs = [kr, mp, sb].filter((e) => e && !e.hidden && e.offsetWidth).map((e) => e.getBoundingClientRect().left); ap.style.setProperty('--logo-max', xs.length ? Math.max(56, Math.round(Math.min(...xs) - lg.getBoundingClientRect().left - 6)) + 'px' : 'none'); } }      // 323: 긴 이름은 … 로 줄여 위 줄 아이콘(한국·지도·불꽃)과 겹치지 않게
      }
    }
      /* Native :active is not reliable on touch when a tap is still a potential scroll.
     Track only these ordinary controls, not the draggable furniture or toys. */
    (() => {
      const SEL = '.dc-prev,.dc-apply,.sh-tier .st-in,.sh-tier .pl,.shop .go-room,.shop .go-mine,.slot-opt,.sty-chip:not(.pl-ic),.sh-tabs:not(.ic) button,.bth-msg .tshop,.pr-gift:not(.opening):not(.gone)';
      let press = null;
      const clear = () => { if (press) press.el.classList.remove('lp-ui-press'); press = null; };
      document.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
        clear();
        const el = e.target.closest?.(SEL);
        if (!el || el.disabled || el.closest('[aria-disabled="true"],[inert]')) return;
        press = {el,pid:e.pointerId,x:e.clientX,y:e.clientY};
        el.classList.add('lp-ui-press');
      }, true);
      document.addEventListener('pointermove', (e) => {
        if (press && e.pointerId===press.pid && Math.hypot(e.clientX-press.x,e.clientY-press.y)>12) clear();
      }, true);
      const end = (e) => { if (press && e.pointerId===press.pid) clear(); };
      ['pointerup','pointercancel','lostpointercapture'].forEach(t=>document.addEventListener(t,end,true));
      window.addEventListener('blur',clear);
      document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
    })();
    function wireFurn() {
      const st = E.stage;
      st.addEventListener('pointerdown', (e) => {
        const el = e.target && e.target.closest ? e.target.closest('.f-item[data-id]') : null;
        if (!el || !st.contains(el) || fp || !furnOK() || el.dataset.k === 'sill' || (e.pointerType === 'mouse' && e.button !== 0)) return;
        fp = { el, id: el.dataset.id, pid: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), slop: e.pointerType === 'touch' ? 18 : 12 };
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
        e.preventDefault();
        if (E.arr) { liftFurn(); return; }                              // 164단계: Move를 켠 동안은 누르자마자 들림
        /* 290단계: 0.6초 꾹 = 들기 (0.15초부터 초록빛이 차오르며 곧 들린다는 걸 보여 줌) */
        el.classList.add('f-press');
        fp.hold = setTimeout(() => { if (fp && !fp.cancel && !fp.lift) { fp.el.classList.add('hold'); cabHints(fp); } }, 150);      // 298: 조각상이면 진열장 칸마다 '여기에' 표시
        fp.timer = setTimeout(() => { if (fp && !fp.cancel) liftFurn(); }, HOLD_MS);
      });
      L.on(document, 'pointermove', (e) => {      // 문서 전체에서 받음: 가구를 끌다가 손가락이 방 밖(게이지 위 등)으로 나가도 놓을 수 있게
        if (!fp || e.pointerId !== fp.pid) return;
        fp.x = e.clientX; fp.y = e.clientY;
        if (!fp.lift) { if (Math.hypot(fp.x - fp.x0, fp.y - fp.y0) > fp.slop) { clearTimeout(fp.timer); clearTimeout(fp.hold); fp.el.classList.remove('hold', 'f-press'); fp.cancel = true; cabHints(null); } return; }
        e.preventDefault(); dragFurn();
      });
      const end = (e, cancel) => {
        if (!fp || (e && e.pointerId !== fp.pid)) return;
        const f0 = fp; fp = null; clearTimeout(f0.timer); clearTimeout(f0.hold); f0.el.classList.remove('hold', 'f-press');
        if (f0.lift) { dropFurn(f0, cancel); return; }
        cabHints(null);
        if (!cancel && !f0.cancel && performance.now() - f0.t0 < 420 && Math.hypot(f0.x - f0.x0, f0.y - f0.y0) < 12) tapFurn(f0.el);
      };
      L.on(document, 'pointerup', (e) => end(e, false));
      L.on(document, 'pointercancel', (e) => end(e, true));
      st.addEventListener('contextmenu', (e) => { if (e.target && e.target.closest && e.target.closest('.f-item[data-id]')) e.preventDefault(); });      // 꾹 누를 때 메뉴가 뜨지 않게
      st.addEventListener('lostpointercapture', (e) => { if (fp && e.pointerId === fp.pid && !fp.lift) { clearTimeout(fp.timer); clearTimeout(fp.hold); fp.el.classList.remove('hold', 'f-press'); fp = null; } });
    }
    function liftFurn() {
      const el = fp.el; el.classList.remove('f-press'); if (!furnOK() || !el.isConnected) { fp.cancel = true; return; }
      if (E.inHouse && el.dataset.id === E.inHouse) leaveHouse(true);
      if (E.useId === el.dataset.id && E.nap) wake();
      const sb = stageBox(), r = el.getBoundingClientRect(), k = el.dataset.k;
      fp.lift = true; fp.k = k; fp.hgt = r.height / sb.height;
      fp.ox = fp.x0 - (r.left + r.width / 2); fp.oy = fp.y0 - (k === 'wall' ? r.top + r.height / 2 : r.bottom);      // 잡은 곳과 놓이는 점(아래 가운데)의 차이
      if ((k === 'back' || k === 'floor' || k === 'dish' || k === 'cab') && el.parentNode !== E.furnF) { E.furnF.appendChild(el); try { el.setPointerCapture(fp.pid); } catch (e) { /* 무시 */ } }      // 들고 있는 동안은 맨 앞
      el.classList.remove('hold'); el.classList.add('lift'); el.style.zIndex = 120; E.stage.classList.add('fdrag'); E.stage.dataset.fk = k;
      try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) { /* 무시 */ }
      try { Sound.lift ? Sound.lift() : Sound.tap(); } catch (e) { /* 무시 */ }
      window.__furnLift = el.dataset.id; cabHints(fp); dragFurn();
    }
    function dragFurn() {
      const el = fp.el, sb = stageBox(), k = fp.k, w0 = +el.dataset.w0 || 0.2, deep = k === 'back' || k === 'floor' || k === 'dish';
      let y = (fp.y - fp.oy - sb.top) / sb.height; const w = deep ? w0 * depthS(y) : +el.dataset.w || w0;
      const R = furnRange(k, w, fp.hgt), x = clamp2((fp.x - fp.ox - sb.left) / sb.width, R.x); y = clamp2(y, R.y);
      el.style.left = (x * 100).toFixed(2) + '%'; el.style.top = (y * 100).toFixed(2) + '%'; el.style.width = (w * 100).toFixed(2) + '%';
      el.dataset.y = y; fp.nx = x; fp.ny = y; glowPaint();
      const tgt = shelfAt(fp, fp.x, fp.y); E.stage.querySelectorAll('.f-cab.cab-drop').forEach((c) => { if (!tgt || c !== tgt.el) c.classList.remove('cab-drop'); }); if (tgt) tgt.el.classList.add('cab-drop');      // 297단계: 조각상을 진열장 위로 끌면 진열장이 빛남
      E.stage.querySelectorAll('.cab-slot').forEach((x) => x.classList.toggle('on', !!tgt && +x.dataset.i === tgt.idx));      // 298: 들어갈 칸이 진해짐
    }
    /* 298단계: 조각상을 누르면 진열장 칸마다 '여기에 넣을 수 있어요' 표시 — 점선 칸이 차례로 톡 나타나 숨쉬듯 빛남 (빈칸엔 +) · 놓거나 떼면 사라짐 */
    function cabHints(f0) {
      if (!E) return; E.stage.querySelectorAll('.cab-hints').forEach((x) => x.remove());
      const f = f0 && FURN[f0.id], cab = f && f.display && E.cab && E.cab.querySelector('.f-cab[data-id]'); if (!cab) return;
      const T = Cabinet.themeOf(FURN[cab.dataset.id]), sh = HomeCore.shelf(Pet.S, cab.dataset.id), box = h('span', 'cab-hints'); box.setAttribute('aria-hidden', 'true');
      box.innerHTML = T.slots.map((s, i) => `<i class="cab-slot${sh[i] && sh[i] !== f0.id ? ' full' : ''}" data-i="${i}" style="left:${(s[0] * 100).toFixed(2)}%;top:${(s[1] * 100).toFixed(2)}%;width:${(s[2] * 100).toFixed(2)}%;height:${(s[3] * 100).toFixed(2)}%;--d:${i * 55}ms"></i>`).join('');
      cab.appendChild(box);
    }
    /* 297단계: 조각상(display)을 끌어 진열장 위에 놓으면 그 칸에 올림 — 손가락 아래 칸, 차 있으면 가까운 빈칸, 다 차 있으면 손가락 아래 칸과 바꿈 (다른 가구는 올리지 않음) */
    function shelfAt(f0, cx, cy) {
      const f = FURN[f0.id]; if (!f || !f.display || !E.cab) return null;
      const cab = E.cab.querySelector('.f-cab[data-id]'); if (!cab) return null;
      const r = cab.getBoundingClientRect(); if (!r.width || cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return null;
      const T = Cabinet.themeOf(FURN[cab.dataset.id]), nx = (cx - r.left) / r.width, ny = (cy - r.top) / r.height, sh = HomeCore.shelf(Pet.S, cab.dataset.id);
      const d = (s) => Math.hypot(nx - (s[0] + s[2] / 2), (ny - (s[1] + s[3] / 2)) * 1.25);
      const order = T.slots.map((s, i) => [i, d(s)]).sort((a, b) => a[1] - b[1]).map(([i]) => i);
      const under = order[0], idx = !sh[under] || sh[under] === f0.id ? under : (order.find((i) => !sh[i]) ?? under);
      return { el: cab, id: cab.dataset.id, idx };
    }
    function dropFurn(f0, cancel) {
      const el = f0.el; E.stage.querySelectorAll('.f-cab.cab-drop').forEach((c) => c.classList.remove('cab-drop'));
      const tgt = !cancel && f0.nx != null ? shelfAt(f0, f0.x, f0.y) : null;
      const pic = el.querySelector('img,svg'), from = tgt && pic ? pic.getBoundingClientRect() : null;      // 놓는 순간 조각상 그림 자리 (들린 모습 그대로)
      el.classList.remove('lift'); E.stage.classList.remove('fdrag'); cabHints(null);
      if (tgt && Pet.shelveFurn(tgt.id, tgt.idx, f0.id).ok) {      // 297단계: 진열장 칸으로
        homeKey = ''; renderHome(); depthSort(); window.__furnDrop = f0.id + '@shelf' + tgt.idx;
        const it = E.cab && E.cab.querySelector(`.f-cab[data-id="${tgt.id}"] .cab-it[data-i="${tgt.idx}"]`);
        /* 298단계: 쏘옥 — 놓은 자리에서 칸 쪽으로 빨려 들어가며 작아짐 → 칸에서 톡 */
        if (it && from && from.width && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const to = it.getBoundingClientRect(), g = h('img', 'cab-fly'); g.src = it.src; g.alt = ''; g.draggable = false;
          g.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`; document.body.appendChild(g); it.style.opacity = '0';
          const dx = to.left - from.left, dy = to.top - from.top, sx = to.width / from.width, sy = to.height / from.height;
          const a = g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 18}px) scale(${(sx + 1) / 2 * 1.05},${(sy + 1) / 2 * 0.95})`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px,${dy}px) scale(${sx * 0.92},${sy * 1.04})`, opacity: 1, offset: 0.85 }, { transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity: 1 }], { duration: 430, easing: 'cubic-bezier(.55,0,.75,.4)' });
          try { Sound.swish ? Sound.swish() : Sound.tap(); } catch (e) { /* 무시 */ }
          a.onfinish = a.oncancel = () => { g.remove(); it.style.opacity = ''; try { Sound.pop(); } catch (e) { /* 무시 */ } it.animate([{ transform: 'scale(1.18,.86)' }, { transform: 'scale(.95,1.06)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,1.5,.5,1)' }); };
        } else { try { Sound.pop(); } catch (e) { /* 무시 */ } if (it) it.animate([{ transform: 'translateY(-30%) scale(1.25)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }
        return;
      }
      let ok = false; if (!cancel && f0.nx != null) ok = Pet.moveFurn(f0.id, f0.nx, f0.ny).ok;
      window.__furnDrop = ok ? f0.id + '@' + f0.nx.toFixed(3) + ',' + f0.ny.toFixed(3) : '';
      homeKey = ''; renderHome(); depthSort();
      try { Sound.bounce(0.5); } catch (e) { /* 무시 */ }
      const n = furnEls().find((x) => x.dataset.id === f0.id); if (n) n.animate([{ transform: n.dataset.k === 'wall' ? 'translate(-50%,-50%) scale(1.04,.94)' : 'translate(-50%,-100%) scale(1.05,.92)' }, { transform: n.dataset.k === 'wall' ? 'translate(-50%,-50%)' : 'translate(-50%,-100%)' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    }
    /* 270단계: 가구를 두 번 톡톡 → 그 가구 위에 'Store' 단추 하나 → 누르면 보관함으로 (소유는 그대로, 가게 My Items에서 다시 놓기)
       한 번 누르기 동작(램프·집·침대·장난감 상자)은 0.3초 기다렸다가 — 두 번째 톡이 오면 보관 단추만 */
    let tapPend = null;
    function tapFurn(el) {
      const id = el.dataset.id, now = performance.now();
      if (tapPend && tapPend.id === id && now - tapPend.t < 330) { clearTimeout(tapPend.timer); tapPend = null; storeAsk(el); return; }
      if (tapPend) { clearTimeout(tapPend.timer); const p0 = tapPend; tapPend = null; p0.run(); }
      const run = () => { if (el.isConnected && E) tapFurn1(el); };
      tapPend = { id, t: now, run, timer: setTimeout(() => { tapPend = null; run(); }, 300) };
    }
    function storeAsk(el) {
      if (!E || !el.isConnected || busy || mode || drag || D().status !== 'home') return;
      E.stage.querySelectorAll('.f-ask').forEach((x) => x.remove());
      const sb = stageBox(), r = el.getBoundingClientRect(), id = el.dataset.id;
      const ask = h('div', 'f-ask', `<button type="button" class="f-store"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#F7C873"/><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5V8H3z" fill="#E59A3C"/><path d="M9.5 12h5" stroke="#8A5A1C" stroke-width="2" stroke-linecap="round"/></svg><b>Store</b></button>`);
      ask.style.left = ((r.left + r.width / 2 - sb.left) / sb.width * 100).toFixed(2) + '%'; ask.style.top = Math.max(8, r.top - sb.top - 8) + 'px';
      E.stage.appendChild(ask);
      try { Sound.pop ? Sound.pop() : Sound.tap(); } catch (e) { /* 무시 */ }
      const close = () => { ask.remove(); document.removeEventListener('pointerdown', away, true); clearTimeout(t); };
      const away = (e) => { if (!ask.contains(e.target)) close(); };
      const t = setTimeout(close, 4000);
      setTimeout(() => document.addEventListener('pointerdown', away, true), 0);
      ask.querySelector('.f-store').addEventListener('click', (e) => {
        e.stopPropagation(); close();
        if (busy || mode || !el.isConnected) return;
        try { Sound.swish ? Sound.swish() : Sound.tap(); } catch (er) { /* 무시 */ }
        const go = () => { Pet.storeFurn(id); homeKey = ''; renderHome(); window.__furnStored = id; };
        try { const pic = el.firstElementChild || el; pic.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.2) translateY(30%)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(go, go); } catch (er) { go(); }
      });
    }
    function tapFurn1(el) {
      const ln = lineOf(el);
      if (SP.id === 'hamster' && ln === 'sandbath') return playSandBath(el);
      if (ln === 'lamp') return lampTap(el);
      if (ln === 'house') { if (E.inHouse) leaveHouse(false, true); else goHouse(false); return; }
      if (ln === 'displaycabinet') { if (!busy && !mode && D().status === 'home') { try { Sound.tap(); } catch (e) { /* 무시 */ } CabEdit.open(el.dataset.id, () => { homeKey = ''; renderHome(); }); } return; }      // 295단계: 진열장을 누르면 선반 편집창
      if (isBed(el)) { if (E.nap) { if (E.onBed === el.dataset.id || E.bedGo) { wake(); try { Sound.tap(); } catch (e) { /* 무시 */ } return; } wake(); } napStart(false, el); if (E.nap) return; }      // 178단계: 방석·침대를 누르면 (돌봄 게이지와 상관없이) 그 침대로 가서 잠 · 자는 중에 다시 누르면 깸
      if (ln === 'toybox' || ln === 'toybasket') { if (!busy && !mode && D().status === 'home') { try { Sound.tap(); } catch (e) { /* 무시 */ } invOpen(); } return; }      // 178단계: 장난감 상자를 누르면 가진 장난감 창 (아래 장난감 단추와 같음)
      const pic = el.firstElementChild; if (pic && pic.animate) pic.animate([{ transform: 'none' }, { transform: 'scale(1.05,.95)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      try { Sound.tap(); } catch (e) { /* 무시 */ }
    }
    /* ── 램프: 톡 누르면 딸깍 + 램프 둘레만 환해짐 (방 색은 그대로) ── */
    function lampTap(el) {
      const r = Pet.lampFurn(el.dataset.id); if (!r.ok) return;
      try { Sound.click ? Sound.click(r.on) : Sound.tap(); } catch (e) { /* 무시 */ }
      homeKey = ''; renderHome(); depthSort(); window.__lamp = r.on ? 1 : 0;
    }
    function glowPaint() {
      if (!E || !E.glow) return;
      const sb = stageBox(), out = [];
      furnEls().forEach((el) => {
        if (!el.classList.contains('lit')) return;
        const f = FURN[el.dataset.id], Lp = (f && f.img && typeof LAMP_LIGHT !== 'undefined' && LAMP_LIGHT[f.img]) || [0.5, 0.2, 0.42], r = el.getBoundingClientRect(); if (!r.width) return;
        const cx = r.left - sb.left + r.width * Lp[0], cy = r.top - sb.top + r.height * Lp[1], rad = Math.max(r.width * 2.1, sb.width * 0.34);
        out.push(`<i class="pr-gl" style="left:${cx.toFixed(1)}px;top:${cy.toFixed(1)}px;width:${(rad * 2).toFixed(1)}px;height:${(rad * 2).toFixed(1)}px"></i>`);
      });
      const html = out.join(''); if (E.glow.dataset.h !== html) { E.glow.dataset.h = html; E.glow.innerHTML = html; }
    }
    /* ── 집: 걸어가서 문으로 쏙 들어간 뒤 문 안에서 얼굴만 뿅 (누르거나 조금 지나면 나옴) ── */
    const houseEl = () => furnEls().find((el) => lineOf(el) === 'house') || null;
    const doorOf = (el) => { const f = el && FURN[el.dataset.id]; return (f && f.img && typeof HOUSE_DOOR !== 'undefined' && HOUSE_DOOR[f.img]) || [0.3, 0.5, 0.7, 0.9, 'arch']; };
    async function goHouse(auto) {
      const el = houseEl(); if (!el || !E || E.inHouse || E.houseGo || busy || mode || drag || D().status !== 'home') return false;
      if (E.nap) wake(); stopClip(); sleepFrame(false); invClose && invClose();
      const myL = L, alive = () => L === myL && E && E.houseGo; E.houseGo = true; E.useId = el.dataset.id; depthSort(); lastHouse = Date.now(); window.__houseGo = 1;
      const redo = () => { E.houseGo = false; E.useId = null; window.__houseGo = 0; depthSort(); return houseEl() ? goHouse(auto) : false; };      // 걸어가는 사이 집을 옮김 → 새 자리로 다시
      { const room=E,sb=stageBox(),r=el.getBoundingClientRect(),d=doorOf(el);
        const ok=await walkRoomSafe(room,myL,r.left-sb.left+r.width*(d[0]+d[2])/2,r.bottom-sb.top-r.height*.03,dogW()*.5+4,1,el.dataset.id,false,false,'house-approach',false,alive);
        if(!ok){if(alive()){room.houseGo=false;room.useId=null;window.__houseGo=0;depthSort();}return false;}
      }
      if (!alive()) return false; if (!el.isConnected) { await goDepth(0); return E && E.houseGo ? redo() : false; }
      playExpr = 'happy'; setExpr();
      let a = null; try { a = E.hop.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-9%) scale(.58)', opacity: 0 }], { duration: 340, easing: 'ease-in', fill: 'forwards' }); } catch (e) { /* 무시 */ }
      try { Sound.swish(); } catch (e) { /* 무시 */ }
      await L.wait(330); if (!alive()) { if (a) a.cancel(); return false; }
      E.dog.classList.add('in-house'); if (a) a.cancel();
      E.inHouse = el.dataset.id; E.houseGo = false; window.__inHouse = E.inHouse; window.__houseGo = 0;
      peek(true);
      clearTimeout(E.houseT); E.houseT = setTimeout(() => { if (L === myL) leaveHouse(false, false); }, auto ? 7000 + Math.random() * 5000 : 11000);
      return true;
    }
    function peek(pop) {
      const el = houseEl(); if (!el || !E || !E.inHouse) return;
      el.querySelectorAll('.f-peek').forEach((n) => n.remove());
      const f = FURN[el.dataset.id], d = doorOf(el), A = (typeof ACC_ANCHOR !== 'undefined' && ACC_ANCHOR[PID]) || null;
      const iw = (f && f.vb && f.vb[0]) || 1, ih = (f && f.vb && f.vb[1]) || 1, dw = (d[2] - d[0]) * iw, dh = (d[3] - d[1]) * ih;      // 문 크기 (그림 px)
      const hw = A ? A.w : PM.head[2] * 1.3, cx = A ? A.c[0] : PM.head[0], ny = A ? A.n[1] : PM.head[1] + PM.head[2] * 0.55, k = dw * 0.9 / hw;      // 머리 너비 = 문 너비의 90% · 턱이 문턱에
      const ry = Math.min(dw / 2, dh * 0.55) / dh * 100, wear = Pet.accOf ? Pet.accOf() : null;
      const pk = h('div', 'f-peek ' + d[4]);
      pk.style.cssText = `left:${(d[0] * 100).toFixed(2)}%;top:${(d[1] * 100).toFixed(2)}%;width:${((d[2] - d[0]) * 100).toFixed(2)}%;height:${((d[3] - d[1]) * 100).toFixed(2)}%;border-radius:${d[4] === 'oval' ? '50%' : `50% 50% 0 0 / ${ry.toFixed(1)}% ${ry.toFixed(1)}% 0 0`}`;
      const ex=sadFace()?((E.spr&&E.spr.dataset.expr)||'normal'):'happy';
      if(BB){
        const age=Baby.peek(PID,ex,dw,dh);
        pk.innerHTML=`<div class="pk-c" style="${age.placement}"><div class="pk-b"><span class="pet-spr big baby pk-s" style="${age.sprite}"></span></div></div>`;
        el.appendChild(pk);
      }else{
      pk.innerHTML = `<div class="pk-c" style="left:${((dw / 2 - cx * k) / dw * 100).toFixed(2)}%;top:${((dh * 0.985 - ny * k) / dh * 100).toFixed(2)}%;width:${(512 * k / dw * 100).toFixed(2)}%;height:${(512 * k / dh * 100).toFixed(2)}%"><div class="pk-b"><span class="pet-spr big pk-s" data-sheet="${PID}"></span>${typeof PetAcc !== 'undefined' && PetAcc.has(PID) ? PetAcc.layer(PID, [0, 0, 512, 512], wear) : ''}</div></div>`;
      el.appendChild(pk);
      const sp=pk.querySelector('.pk-s');
      PetSheet.loadFull(PID, sp); PetSheet.apply(sp, PID, ex);
      const al = pk.querySelector('.pa-l'); if (al) { PetAcc.set(al, PID, wear); PetAcc.pose(al, PID, { e: ex }); }
      }
      if (pop) {
        pk.firstChild.animate([{ transform: 'translateY(80%) scale(.9)' }, { transform: 'translateY(-9%) scale(1.05)', offset: 0.62 }, { transform: 'translateY(2%) scale(.99)', offset: 0.82 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
        try { Sound.pop ? Sound.pop() : Sound.bounce(0.4); } catch (e) { /* 무시 */ }
      }
    }
    async function leaveHouse(instant, happy) {
      if (!E || (!E.inHouse && !E.houseGo)) return;
      clearTimeout(E.houseT);
      const el = houseEl(), pk = el && el.querySelector('.f-peek'), myL = L;
      if (instant || E.houseGo) {
        cancelRoomTravel(E);
        if (pk) pk.remove(); E.dog.classList.remove('in-house'); E.inHouse = null; E.houseGo = false; window.__inHouse = null; window.__houseGo = 0;
        E.useId = null; depthSort(); return;
      }
      E.inHouse = null; window.__inHouse = null; E.houseGo = true;
      if (pk) pk.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(80%) scale(.92)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' });
      await L.wait(200); if (L !== myL || !E) return; if (pk) pk.remove();
      E.dog.classList.remove('in-house');
      try { E.hop.animate([{ transform: 'translateY(-9%) scale(.58)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' }); } catch (e) { /* 무시 */ }
      try { Sound.hop ? Sound.hop(1.1) : Sound.bounce(0.4); } catch (e) { /* 무시 */ }
      if (happy) { hearts(3); say(pick(LINES.pet), 1800); }
      await L.wait(340); if (L !== myL || !E) return;
      if (E.nap || E.onBed || E.bedGo) { E.houseGo = false; return; }      // 그 사이 방석으로 갔으면 바닥으로 끌어내리지 않음
      {const room=E,home=homeFeet(),here=roomFootAnchor(room);await walkRoomSafe(room,myL,here[0],home,reach()*.7,1,room.useId,true,false,'house-exit',false,()=>E===room&&room.houseGo&&!room.nap);}
      if (L !== myL || !E) return;
      if (E.nap || E.onBed || E.bedGo) { E.houseGo = false; return; }
      E.houseGo = false; E.useId = null; depthSort();
      if (playExpr === 'happy') { life0(); }
    }
    function life0() { playExpr = ''; setExpr(); }

    /* ── 교감: 1초 이상 문지르면 +1 (빠른 탭은 세지 않음). 공·장난감 +5. 6시간에 +35까지 ── */
    function bondResult(r, kind) {
      if (r && r.ok) beHappy();
      if (r.gain) { plus(`+${r.gain >= 1 ? Math.round(r.gain) : r.gain} Affection`, 'love'); hearts(4); }
      else if (r.full) { hearts(1); if (!capSaid) { capSaid = true; note(`${name()} is so happy! Affection is already full.`); } }
      hud();
    }
    /* 대사: 상황마다 따로 */
    /* 26단계: 펫의 말은 한국어 — 한국어 학습자가 바로 알아볼 수 있게 아주 짧고 쉬운 말 */
    const LINES = {
      full: { food: ['배불러!'], water: ['괜찮아!'], clean: ['깨끗해!'] },
      empty: { food: '배고파…', water: '목말라…', clean: '샤워하고 싶어…' },
      done: { food: ['맛있어!'], water: ['시원해!'], clean: ['아이 깨끗해!', '기분 좋아!'] },
      hungry: ['배고파…'], thirsty: ['목말라…'],
      dirty: ['샤워하고 싶어…'], dusty: ['청소해 줘…'],
      lonely: ['돌봐주세요…'], sick: ['돌봐주세요…'],
      happy: () => { const n = esc(Pet.S.profile.nick), t = timeLines(n); return [`안녕, ${n}!`, '행복해!', '기분 좋아!'].concat(t, t); },      // 228단계: 시간대별 말을 더 자주
      pet: ['행복해!', '기분 좋아!'], toy: ['신난다!', '더 놀아줘!'],
    };
    /* 228단계: 시간대마다 하는 말 (아침 · 점심 · 오후 · 저녁 · 밤) — 모든 동물 같음 */
    const TIME_LINES = {
      morning: (n) => [`좋은 아침, ${n}!`, '잘 잤어?', '아침이다! 기지개 쭉~', '오늘도 같이 공부하자!', '햇살이 좋아!', '아침밥 먹었어?', '나도 방금 일어났어!', '오늘 하루도 화이팅!', '상쾌한 아침이야!'],
      lunch: (n) => [`${n}, 점심 먹었어?`, '배꼽시계가 울려!', '점심 맛있게 먹어!', '오늘 점심은 뭐야?', '밥 먹고 단어 하나 어때?', '햇볕이 따뜻해!', '꼭꼭 씹어 먹어!'],
      afternoon: (n) => [`${n}, 오후도 힘내!`, '낮잠 자고 싶다…', '간식 시간이야!', '같이 산책 갈까?', '조금만 더 공부하자!', '오후엔 졸려…', '놀아 줘서 고마워!'],
      evening: (n) => [`${n}, 오늘 하루 어땠어?`, '저녁 먹을 시간이야!', '오늘도 수고했어!', '노을이 예뻐!', '저녁엔 복습 어때?', '보고 싶었어!', '같이 쉬자~'],
      night: (n) => [`${n}, 잘 자!`, '졸려… 하암~', '좋은 꿈 꿔!', '오늘 공부 최고였어!', '별이 반짝반짝!', '내일 또 만나!', '이불 덮고 자야지~', '밤에는 푹 쉬어야 해!'],
    };
    function timeLines(n) {
      let hr = 12; try { hr = new Date(Pet.now()).getHours(); } catch (e) { /* 무시 */ }
      const k = hr < 5 || hr >= 21 ? 'night' : hr < 11 ? 'morning' : hr < 14 ? 'lunch' : hr < 17 ? 'afternoon' : 'evening';
      return TIME_LINES[k](n);
    }
    let lastLine = '';
    function pick(list) { const all = typeof list === 'function' ? list() : list, a = all.filter((x) => x !== lastLine); lastLine = a.length ? a[Math.floor(Math.random() * a.length)] : all[0]; return lastLine; }
    function moodLine(vw) {
      if (vw.low < 30) return pick(LINES.sick);
      const m = Math.min(vw.food, vw.water, vw.petClean, vw.roomClean, vw.aff);
      if (m >= 60) return pick(LINES.happy);
      if (m === vw.food) return pick(LINES.hungry);
      if (m === vw.water) return pick(LINES.thirsty);
      if (m === vw.petClean) return pick(LINES.dirty);
      if (m === vw.roomClean) return pick(LINES.dusty);
      return pick(LINES.lonely);
    }
    function tap() {
      const vw = Pet.view();
      E.hop.classList.remove('jump'); void E.hop.offsetWidth; E.hop.classList.add('jump');      // 작은 점프
      if (vw.low >= 60) { feel(['happy', 'wag'], 1200); Voice.yip(D().breed); } else feel(['tilt'], 1200);
      say(moodLine(vw), 2200);
    }
    /* 돌봄이 막혔을 때: 이미 100 · 6시간 대기 · 물품 없음 */
    const shortOfCoins = () => { try { const ps = PET_CONFIG.items.filter((x) => x.kind === 'use' && x.price > 0).map((x) => x.price); return ps.length > 0 && Pet.S.coins.balance < Math.min(...ps); } catch (e) { return false; } };      // 26단계: 살 수 있는 돌봄 용품이 하나도 없음
    function refuse(c, care, item) {
      if (c.why === 'full') { say(pick(LINES.full[care])); note({ food: `Food is already full.`, water: `Water is already full.`, clean: `${name()} is already clean.` }[care] + ' No item was used.'); }
      else if (c.why === 'wait') { say(pick(LINES.full[care])); note(`You can ${{ food: 'feed', water: 'give water', clean: HY.verb.toLowerCase() }[care]} again at ${when(c.until)} (every 6 hours).`); }
      else if (c.why === 'away') note(`${name()} is not in the room right now.`);
      else if (c.why === 'empty') { if (shortOfCoins()) StudyCTA.nudge(); say(LINES.empty[care]); warn(shopLink(), 4200); wireShopLink(); return; }      // 298: 글자 없이 펫 숍 아이콘만 톡
      Sound.error();
    }

    /* ── 먹이·물: 그릇(따로 만든 요소)을 펫 앞에 놓고 → 먹고 → 끝났을 때만 물품 사용 ── */
    /* ── 먹이·물 주기: 그릇이 날아와 놓임 → 사료·물을 부음(소리) → 펫이 고개를 숙이고 먹음(사료·물방울이 튐) → 다 먹고 나면 수치 100 ──
       그림은 펫마다 한 장(acts/<id>.webp). 자기 시트가 없는 펫(말티즈·포메·정글리안)은 그릇·붓는 그림만 빌리고 몸은 원래 그림으로 숙임 */
    /* 155단계: 방에 놓인 그릇(기본 그릇 또는 산 그릇 세트) — 밥은 왼쪽 그릇, 물은 오른쪽 그릇 (햄스터의 밥그릇 하나짜리는 가운데) */
    function dishSpot(food) {
      const el = E && E.furn && E.furn.querySelector('.f-dish'); if (!el) return null;
      const b = stageBox(), r = el.getBoundingClientRect(); if (!r.width) return null;
      const f = el.dataset.id ? FURN[el.dataset.id] : null, BO = typeof BOWL_OPEN !== 'undefined' ? BOWL_OPEN : {};
      const ell = (c) => c && [(c.b[0] + c.b[2]) / 2, (c.b[1] + c.b[3]) / 2, (c.b[2] - c.b[0]) / 2, (c.b[3] - c.b[1]) / 2];      // 160단계: 빈 그릇의 칸 (밥 f · 물 w) 입구
      const B2 = f && f.bowl2 && typeof BOWL2 !== 'undefined' ? BOWL2[f.bowl2] : null;
      const O = B2 ? { f: ell(B2.f), w: ell(B2.w) } : (f && f.img && BO[f.img]) || BO.plain || { f: [0.27, 0.48, 0.15, 0.08], w: [0.73, 0.48, 0.15, 0.08] };
      const o = (food ? O.f : O.w) || O.f, cx = r.left - b.left + r.width * o[0], cy = r.top - b.top + r.height * o[1], rx = r.width * o[2], ry = r.height * o[3];      // 158단계: 그림 속 밥·물 입구
      const C2 = B2 ? (food ? B2.f : B2.w) || B2.f : null, poly = C2 && C2.p && C2.b ? C2.p.map(([px, py]) => [(px - C2.b[0]) / (C2.b[2] - C2.b[0]) * 100, (py - C2.b[1]) / (C2.b[3] - C2.b[1]) * 100]) : null;      // 311단계: 그릇 칸 입구 모양 (입구 상자 안 %)
      return { el, x: cx, y: r.bottom - b.top - r.height * 0.1, rim: cy - ry, cx, cy, rx, ry, w: rx * 2, outer: !!B2, poly };      // outer = 그릇 바깥 테두리 (빈 그릇 시트) · 아니면 입구
    }
    /* 158단계: 그릇에 담기는 사료(수북이 쌓임)·물(차오름) — 가구 층(펫 뒤)에서 그릇 그림 바로 위. lvl(0~1)로 먹을수록 줄어듦 */
    const WATER_IN = { open: 0.94, outer: 0.94, h: 1, dy: 0 };      // 311단계: 입구 안쪽 비율 (테두리 두께만큼 줄임) · 확인용으로 바꿀 수 있음
    window.__waterIn = WATER_IN;
    const PILE = { dog: ['#B5753A', '#9C6230', '#C98B4E'], cat: ['#C07A45', '#A8643A', '#D59A62'], hamster: ['#D9B27A', '#3E3A36', '#E8D2A6'], rabbit: ['#9DBB5A', '#C8B65A', '#7FA048'] };
    function dishFill(sp, food) {
      const w = sp.rx * 2.04, el = h('span', 'pr-dfill ' + (food ? 'food' : 'water'));
      if (food) {
        const C = PILE[SP.id] || PILE.dog, hay = SP.id === 'rabbit', dots = [[18, 33], [30, 28], [42, 24], [54, 23], [66, 26], [78, 30], [26, 35], [40, 31], [52, 30], [64, 32], [74, 35], [36, 18], [48, 14], [60, 17], [46, 26], [57, 9], [50, 36], [84, 35], [14, 36]];
        el.innerHTML = `<svg viewBox="0 0 100 46" aria-hidden="true"><path d="M3 36C12 26 30 10 50 6s38 18 47 30c-6 6-26 9-47 9S9 42 3 36z" fill="${C[0]}"/>${hay
          ? dots.map(([x0, y0], i) => `<path d="M${x0 - 7} ${y0 + 2}q7 -${4 + (i % 3) * 2} 14 0" stroke="${C[i % 3]}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')
          : dots.map(([x0, y0], i) => `<ellipse cx="${x0}" cy="${y0}" rx="${5.2 + (i % 3) * 0.6}" ry="${4.4 + (i % 2) * 0.6}" fill="${C[i % 3]}"/>`).join('')}<ellipse cx="45" cy="13" rx="9" ry="3" fill="#fff" opacity=".18"/></svg>`;
        const hh = w * 0.46; el.style.cssText = `left:${(sp.cx - w / 2).toFixed(1)}px;top:${(sp.cy + sp.ry * 0.55 - hh * (40 / 46)).toFixed(1)}px;width:${w.toFixed(1)}px;height:${hh.toFixed(1)}px;transform-origin:50% 87%`;
        el.lvl = (f) => { el.style.transform = `scale(${(0.55 + 0.45 * f).toFixed(3)},${Math.max(0.05, f).toFixed(3)})`; el.style.opacity = f <= 0.02 ? '0' : '1'; };
      } else {
        /* 311단계: 물 = 그릇 입구 모양 안에서만 보임 (입구 타원으로 잘라 냄). 수면은 입구와 같은 모양으로 조금 작고 아래에 —
           앞쪽은 그릇 앞 테두리에 가려지고 뒤쪽 안벽만 초승달처럼 보임 (예전: 입구보다 납작한 작은 원반이 가운데 떠 보였음) */
        const k = sp.poly ? 1 : sp.outer ? WATER_IN.outer : WATER_IN.open, ow = sp.rx * 2 * k, oh = sp.ry * 2 * k * WATER_IN.h, clip = sp.poly ? `polygon(${sp.poly.map(([x, y]) => x.toFixed(1) + '% ' + y.toFixed(1) + '%').join(',')})` : 'ellipse(50% 50% at 50% 50%)';
        el.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C4ECFC"/><stop offset=".55" stop-color="#86D0F2"/><stop offset="1" stop-color="#5BB5E6"/></linearGradient></defs>'
          + '<g class="wsf"><ellipse cx="50" cy="50" rx="50" ry="50" fill="url(#wfg)"/><ellipse cx="50" cy="50" rx="48" ry="47" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><ellipse cx="36" cy="30" rx="15" ry="7" fill="#fff" opacity=".6"/><ellipse class="wr1" cx="60" cy="56" rx="15" ry="12" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.2"/></g></svg>';
        el.style.cssText = `left:${(sp.cx - ow / 2).toFixed(1)}px;top:${(sp.cy - oh / 2 + sp.ry * WATER_IN.dy).toFixed(1)}px;width:${ow.toFixed(1)}px;height:${oh.toFixed(1)}px;clip-path:${clip};-webkit-clip-path:${clip}`;
        const g = el.querySelector('.wsf');
        el.lvl = (f) => {      // f: 0(빈 그릇) ~ 1(가득) — 수면이 작아지며 내려감
          const sc = 0.8 + 0.16 * f, cy = 100 - 50 * sc + 3 + 6 * (1 - f);
          g.setAttribute('transform', `translate(50 ${cy.toFixed(2)}) scale(${sc.toFixed(3)}) translate(-50 -50)`);
          el.style.opacity = f <= 0.02 ? '0' : '1';
        };
      }
      el.style.position = 'absolute'; el.style.zIndex = '999'; el.lvl(0); E.furn.appendChild(el);
      return el;
    }
    /* 158단계: 그릇 위에서 사료통·물주전자로 붓기 (통·주전자만 — 그림 속 그릇은 잘라 냄) → 사료가 쌓이고 물이 차오름 */
    /* 300단계: 펫이 그릇·붓는 자리를 가리고 있으면 붓기 전에 먼저 옆으로 비킴 (몸이 붓는 길에서 완전히 벗어난 뒤 붓기) */
    async function clearPour(sp, life, side) {      // side: 먹을 때 펫이 서는 쪽 (-1 왼쪽 · 1 오른쪽) — 통·주전자는 그 반대쪽에서 기울임
      if (!sp || sp.cx == null) return false;
      const sb = stageBox(), r = E.dog.getBoundingClientRect(), dw = r.width, dl = r.left - sb.left + dw * 0.14, dr = r.right - sb.left - dw * 0.14, dt = r.top - sb.top, db = r.bottom - sb.top;
      const rx = sp.rx || 20, ry = sp.ry || 10, zl = sp.cx - rx * (side > 0 ? 2.8 : 1.7), zr = sp.cx + rx * (side > 0 ? 1.7 : 2.8), zt = sp.cy - ry * 0.6 - rx * 3.2, zb = sp.cy + ry * 1.2;
      if (!(dr > zl && dl < zr && db > zt && dt < zb)) return false;
      const W = sb.width, m = reach() * 0.7, left = x - (dr - zl) - 12, right = x + (zr - dl) + 12;
      const okL = left >= m, okR = right <= W - m, to = side > 0 ? (okR ? right : okL ? left : Math.min(W - m, right)) : (okL ? left : okR ? right : Math.max(m, left));
      window.__pourAside = (window.__pourAside || 0) + 1;
      // Make room for the pour using the same collision-safe path as feeding.
      // If the floor is crowded, leave the pet in place rather than crossing furniture.
      await walkRoomSafe(E,life,to,r.bottom-sb.top,m,1,null,true,true,'pour-aside'); if (!life.alive) return true; await life.wait(120);
      return true;
    }
    async function pourInto(sp, food, life, made, dir) {
      const aid = actId(PID), M = ACT_META[aid], P = M[food ? 'pourF' : 'pourW'], m = M.c[food ? '10' : '11'], pw = dogW();
      const rimT = P[2] - (P[1] - P[0]) * 0.5, ax = (P[0] + P[1]) / 2;      // 그림 속 그릇 입구 (이 아래는 잘라 냄)
      const x0 = m[0], y0 = m[1], x1 = m[0] + m[2], y1 = Math.min(m[1] + m[3], rimT - 4);
      let kp = (sp.rx * 2) / ((P[1] - P[0]) * 0.75); kp = Math.max(pw * 0.5 / m[2], Math.min(pw * 0.75 / m[2], kp));
      const col = food ? 0 : 1, W = (x1 - x0) * kp, H = (y1 - y0) * kp, el = h('span', 'pr-pour');
      el.innerHTML = `<i style="display:block;width:${W.toFixed(1)}px;height:${H.toFixed(1)}px;background:url(acts/${aid}.webp) ${(-(col * 256 + x0) * kp).toFixed(1)}px ${(-(256 + y0) * kp).toFixed(1)}px/${(1024 * kp).toFixed(1)}px ${(1536 * kp).toFixed(1)}px no-repeat"></i>`;
      const fl = dir > 0;                                                // 펫 반대쪽에서 기울임 (펫 얼굴을 가리지 않게)
      const left = fl ? sp.cx - (W - (ax - x0) * kp) : sp.cx - (ax - x0) * kp, top = sp.cy - sp.ry * 0.6 - H;
      el.style.cssText = `position:absolute;left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${W.toFixed(1)}px;height:${H.toFixed(1)}px;transform-origin:${fl ? W - (ax - x0) * kp : (ax - x0) * kp}px 100%;z-index:2`;
      if (fl) el.firstChild.style.transform = 'scaleX(-1)';
      E.fx.appendChild(el); made.push(el);
      const fill = dishFill(sp, food); made.push(fill);
      el.animate([{ opacity: 0, transform: 'translateY(-22px) rotate(0deg)' }, { opacity: 1, transform: 'translateY(0) rotate(0deg)', offset: 0.12 }, { transform: `rotate(${fl ? 3 : -3}deg)`, offset: 0.35 }, { transform: `rotate(${fl ? -2 : 2}deg)`, offset: 0.6 }, { transform: `rotate(${fl ? 3 : -3}deg)`, offset: 0.82 }, { opacity: 1, transform: 'none', offset: 0.9 }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 1500, easing: 'ease-in-out', fill: 'forwards' });
      const sx = sp.cx + (fl ? -1 : 1) * sp.rx * 0.15, sy = top + H * 0.86;     // 쏟아지는 곳
      if (food) {
        Sound.kibble(); life.later(() => Sound.kibble(), 600);
        const C = PILE[SP.id] || PILE.dog;
        for (let i = 0; i < 16; i++) life.later(() => {
          if (!life.alive) return;
          const d = h('i', 'pr-kib'), s0 = Math.max(3, sp.rx * (0.14 + Math.random() * 0.06)); d.style.cssText = `left:${(sx - s0 / 2).toFixed(1)}px;top:${sy.toFixed(1)}px;width:${s0.toFixed(1)}px;height:${(s0 * 0.85).toFixed(1)}px;background:${C[i % 3]}`;
          E.fx.appendChild(d); const tx = (Math.random() - 0.5) * sp.rx * 1.1, ty = sp.cy - sy - sp.ry * (0.2 + Math.random() * 0.6);
          d.animate([{ transform: 'translate(0,0) rotate(0deg)' }, { transform: `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${(Math.random() * 300).toFixed(0)}deg)`, offset: 0.85 }, { transform: `translate(${(tx * 1.15).toFixed(1)}px,${(ty - 3).toFixed(1)}px)`, opacity: 0 }], { duration: 360 + Math.random() * 120, easing: 'cubic-bezier(.4,0,1,.8)' }).onfinish = () => d.remove();
        }, 160 + i * 62);
      } else {
        Sound.clip('pour_water', { gain: 0.85 }); Sound.clip('splash', { gain: 0.45, delay: 0.5 });
        const sv = h('span', 'pr-stream'); const bw = Math.max(3, sp.rx * 0.24), x2 = sp.cx + (fl ? 1 : -1) * sp.rx * 0.08;
        sv.innerHTML = `<svg width="${(Math.abs(x2 - sx) + 40).toFixed(0)}" height="${(sp.cy - sy + 6).toFixed(0)}" viewBox="${(Math.min(sx, x2) - 20).toFixed(1)} ${sy.toFixed(1)} ${(Math.abs(x2 - sx) + 40).toFixed(1)} ${(sp.cy - sy + 6).toFixed(1)}" style="position:absolute;left:${(Math.min(sx, x2) - 20).toFixed(1)}px;top:${sy.toFixed(1)}px;overflow:visible" aria-hidden="true"><path d="M${sx} ${sy} Q${sx} ${(sy + sp.cy) / 2} ${x2} ${sp.cy}" stroke="#8FD3F2" stroke-width="${bw.toFixed(1)}" stroke-linecap="round" fill="none" opacity=".9"/><path d="M${sx - bw * 0.2} ${sy} Q${sx - bw * 0.2} ${(sy + sp.cy) / 2} ${x2 - bw * 0.2} ${sp.cy}" stroke="#E6F7FE" stroke-width="${(bw * 0.3).toFixed(1)}" stroke-linecap="round" fill="none"/></svg>`;
        E.fx.appendChild(sv); made.push(sv); sv.style.opacity = '0';
        sv.animate([{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)', offset: 0.18 }, { opacity: 1, clipPath: 'inset(0 0 0 0)', offset: 0.78 }, { opacity: 0, clipPath: 'inset(100% 0 0 0)' }], { duration: 1100, delay: 220, fill: 'forwards' });
        for (let i = 0; i < 7; i++) life.later(() => { if (life.alive) particle(x2 + (Math.random() - 0.5) * sp.rx * 0.6, sp.cy - sp.ry * 0.3, '<i class="pr-drop"></i>', '', (Math.random() - 0.5) * sp.rx * 1.6, -sp.ry * (1.5 + Math.random() * 2), 480); }, 380 + i * 120);
      }
      const t0 = performance.now(), T = 1150, grow = () => { if (!life.alive || !fill.isConnected) return; const f = Math.min(1, (performance.now() - t0 - 260) / T); if (f > 0) fill.lvl(f * f * (3 - 2 * f)); if (f < 1) requestAnimationFrame(grow); }; requestAnimationFrame(grow);
      await life.wait(POUR_MS);
      return fill;
    }
    const POUR_MS = 1560;
    function motionLandmarks() {
      const age = Baby.stage() === 'baby' ? 'baby' : 'young';
      return window.LingoPetRoomLandmarks?.[PID + '@' + age];
    }
    function roomCarePose(expression) {
      playExpr = expression;
      setExpr();
      if (E.clip) E.clip.hidden = true;
      E.spr.style.visibility = '';
    }
    function prepareCarePose() {
      stopWalk(); stopClip(); sleepFrame(false);
      feel([], 0); motion = ''; paint();
      roomCarePose('normal');
    }
    function feedingStage() {
      const room = E, board = stageBox(), r = room.dog.getBoundingClientRect(), cs = getComputedStyle(room.spr);
      const actor = {
        centerX:r.left - board.left + r.width / 2,
        feet:r.bottom - board.top,
        width:r.width,
        height:r.height,
        footUV:motionLandmarks()?.feet,
      };
      const sprite = {
        left:r.left - board.left + parseFloat(cs.left),
        top:r.top - board.top + parseFloat(cs.top),
        width:parseFloat(cs.width),
        height:parseFloat(cs.height),
      };
      const bottomBar = room.bar?.getBoundingClientRect()?.top;
      const bottomLimit = Number.isFinite(bottomBar) ? bottomBar - board.top - 5 : board.height;
      return {board, actor, sprite, stage:{width:board.width,height:board.height,bottomLimit}};
    }
    function roomFeedingSpot(food) {
      const sp = dishSpot(food);
      if (!sp) return null;
      const board = stageBox(), r = sp.el.getBoundingClientRect();
      return {...sp, type:'bowl', center:[sp.cx, sp.cy], floor:r.bottom-board.top,
        bounds:{left:r.left-board.left,top:r.top-board.top,right:r.right-board.left,bottom:r.bottom-board.top}};
    }
    async function planFeeding(art, spot) {
      const placement = window.LingoPetFeedingPlacement;
      if (!placement || !spot?.el) return null;
      const geometry = feedingStage();
      spot.silhouette = await placement.fixtureRows(spot.el, geometry.board);
      if (!spot.el.isConnected) return null;
      const directions=NO_FLIP.has(PID) ? [1] : [face,-face];
      const opts={...geometry,frames:art.frames,spot,currentDir:face,mouthSide:art.direction,
        peak:art.sequence.contactFrame,food:art.kind==='food'};
      // The two sides of a double dish are separate rims. A muzzle may
      // overlap the empty half in perspective, but never cross the occupied
      // bowl with the torso or paws. Apply the same retry to BOTH directions.
      let halfSpot=null;
      if(spot.type==='bowl' && spot.bounds){
        const other=dishSpot(!opts.food);
        if(other && Math.abs(other.cx-spot.cx)>2){
          const mid=(other.cx+spot.cx)/2,right=spot.cx>mid;
          const bounds=right?{...spot.bounds,left:Math.max(spot.bounds.left,mid)}:{...spot.bounds,right:Math.min(spot.bounds.right,mid)};
          halfSpot={...spot,solidRects:[bounds],silhouette:!spot.silhouette?.rows?.length?null:{...spot.silhouette,rows:spot.silhouette.rows.map(([y,...xs])=>{
            const row=[y];for(let i=0;i+1<xs.length;i+=2){const a=right?Math.max(xs[i],mid):xs[i],b=right?xs[i+1]:Math.min(xs[i+1],mid);if(b>a)row.push(a,b);}return row;
          })}};
        }
      }
      const tag=p=>{if(p){p.feedTargetId=spot.el?.dataset.id;if(!opts.food)p.waterGapLimit=Math.max(7.5,geometry.sprite.width*.045);}return p;};
      const reachable=p=>p && feedingSpace(p,spot) && feedingPathSteps(p,E);
      let plan=tag(placement.plan({...opts,directions}));
      const retry=p=>{
        if(!p || !halfSpot || (p.gap<=4 && reachable(p)))return p;
        const near=tag(placement.plan({...opts,spot:halfSpot,directions:[p.dir],occlude:.22}));
        if(near && near.clear){
          near.occlude=.22;
          if((!reachable(p)||near.gap<p.gap) && reachable(near))return near;
        }return p;
      };
      plan=retry(plan);
      if(plan && directions.length>1 && (!reachable(plan)||plan.gap>4)){
        const alt=retry(tag(placement.plan({...opts,directions:[-plan.dir]})));
        if(reachable(alt) && (!reachable(plan)||alt.gap+.5<plan.gap))plan=alt;
      }
      // A geometrically valid contact stance can still land inside a
      // nearby cabinet or bed. Re-solve on actual free floor, rather than
      // forcing the pet through the obstacle or rejecting a reachable bowl.
      if(plan && !reachable(plan)){
        const blocks=feedingBlocks(E,spot.el?.dataset.id,geometry.board);
        const canStand=(cx,feet)=>!blocks.some(o=>cx>o.l&&cx<o.r&&feet>o.t&&feet<o.b);
        let clearPlan=tag(placement.plan({...opts,directions,canStand}));
        if(halfSpot && (!reachable(clearPlan)||clearPlan.gap>4)){
          const near=tag(placement.plan({...opts,spot:halfSpot,directions,canStand,occlude:.22}));
          if(near){near.occlude=.22;if(reachable(near)&&(!reachable(clearPlan)||near.gap<clearPlan.gap))clearPlan=near;}
        }
        if(reachable(clearPlan))plan=clearPlan;
      }
      // A depth-correct stance can still hide most of the pet behind a bed.
      // Prefer a visible position on the same bowl, without compromising the
      // actual muzzle contact or walking through solid furniture.
      if (plan && reachable(plan)) {
        const board=geometry.board, sw=geometry.sprite.width, sh=geometry.sprite.height;
        const ox=geometry.sprite.left-geometry.actor.centerX, oy=geometry.sprite.top-geometry.actor.feet;
        const frame=art.frames[art.sequence.contactFrame], rows=frame?.rows||[];
        const fronts=furnEls().filter(el=>el!==spot.el&&el!==E.feedProp&&el.parentNode!==E.rug&&el.parentNode!==E.cab&&!el.classList.contains('lift')&&el.dataset.id!==E.useId&&['floor','back'].includes(el.dataset.k)).map(el=>{const r=el.getBoundingClientRect();return {l:r.left-board.left+r.width*.12,r:r.right-board.left-r.width*.12,t:r.top-board.top+r.height*.09,b:r.bottom-board.top,foot:(+el.dataset.y||0)*board.height};});
        const hiddenAt=(cx,feet,dir)=>{
          const fs=fronts.filter(o=>o.foot>feet+board.height*.006);if(!fs.length||!rows.length)return 0;
          let all=0,hidden=0;for(const [y,...xs] of rows){const py=feet+oy+y*sh;const active=fs.filter(o=>py>=o.t&&py<=o.b);
            for(let i=0;i+1<xs.length;i+=2){const a=cx+dir*(ox+xs[i]*sw),b=cx+dir*(ox+xs[i+1]*sw),l=Math.min(a,b),r=Math.max(a,b);all+=r-l;
              if(active.length){const cuts=active.map(o=>[Math.max(l,o.l),Math.min(r,o.r)]).filter(([x,z])=>z>x).sort((a,b)=>a[0]-b[0]);let end=l;for(const [x,z] of cuts){if(z>end){hidden+=z-Math.max(x,end);end=z;}}}
            }
          }return all>0?hidden/all:0;
        };
        const firstHidden=hiddenAt(plan.cx,plan.feet,plan.dir);plan.occlusion=firstHidden;
        if(firstHidden>.35){const blocks=feedingBlocks(E,spot.el?.dataset.id,board),limit=Math.max(.24,firstHidden-.22);
          const canStand=(cx,feet,dir)=>!blocks.some(o=>cx>o.l&&cx<o.r&&feet>o.t&&feet<o.b)&&hiddenAt(cx,feet,dir)<limit;
          let alt=tag(placement.plan({...opts,directions,canStand}));
          if(halfSpot&&(!reachable(alt)||alt.gap>4)){const near=tag(placement.plan({...opts,spot:halfSpot,directions,canStand,occlude:.22}));if(near){near.occlude=.22;if(reachable(near)&&(!reachable(alt)||near.gap<alt.gap))alt=near;}}
          if(reachable(alt)&&alt.gap<=Math.max(9,plan.gap+2)){alt.occlusion=hiddenAt(alt.cx,alt.feet,alt.dir);plan=alt;}
        }
      }
      if (window.__feed) window.__feed.plan = plan ? {
        cx:plan.cx,feet:plan.feet,dir:plan.dir,gap:plan.gap,occlusion:plan.occlusion??0,bodyOverlap:plan.bodyOverlap,bodyWallOverlap:plan.bodyWallOverlap,
        overlap:plan.overlap,solidOverlap:plan.solidOverlap,faceCoreOverlap:plan.faceCoreOverlap,visiblePropFraction:plan.visiblePropFraction,route:plan.route,contact:plan.contact,sprite:geometry.sprite,actor:geometry.actor,
      } : null;
      return plan;
    }
    // Route the actual foot anchor around solid furnishings. The feeding pose
    // flag must never make the approach ignore furniture.
    function feedingBlocks(room,targetId,board=stageBox()) {
      const pad = dogW()*.3;
      const blocks = [];
      for (const el of furnEls()) {
        if (el.parentNode === room.rug || el.parentNode === room.cab || el === room.feedProp || el.dataset.id === room.useId || el.dataset.id === targetId || el.classList.contains('lift')) continue;
        if (!['floor','back'].includes(el.dataset.k)) continue;
        const r=el.getBoundingClientRect(); if (!(r.width>0 && r.height>0)) continue;
        const foot=(+el.dataset.y || 0)*board.height;
        const solid={l:r.left-board.left+r.width*.12,r:r.right-board.left-r.width*.12,t:foot-Math.max(12,r.height*.25),b:foot+6};
        blocks.push({l:solid.l-pad-2,r:solid.r+pad+2,t:solid.t-2,b:solid.b+2,id:el.dataset.id,solid});
      }
      return blocks;
    }
    function feedingDetour(from, to, plan, room) {
      const board = stageBox(), margin = typeof plan.margin === 'number' ? plan.margin : reach() * .7;
      const bottom = room.bar?.getBoundingClientRect()?.top;
      const left = Math.min(from[0],to[0],margin), right = Math.max(from[0],to[0],board.width-margin);
      const top = Math.min(from[1],to[1],plan.travelTop ?? board.height*.52), floor = Math.max(from[1],to[1],plan.travelBottom ?? Math.min(board.height-4,Number.isFinite(bottom)?bottom-board.top-5:board.height-4));
      const blocks = plan.blocks || feedingBlocks(room,plan.feedTargetId,board);
      const inside = (p,o) => p[0]>o.l && p[0]<o.r && p[1]>o.t && p[1]<o.b;
      // A bowl placed inside a genuinely occupied floor footprint cannot be approached.
      if (blocks.some(o=>inside(to,o))) return null;
      const xs=[from[0],to[0],left,right], ys=[from[1],to[1],top,floor];
      for (const o of blocks) { if(o.l-1>=left)xs.push(o.l-1); if(o.r+1<=right)xs.push(o.r+1); if(o.t-1>=top)ys.push(o.t-1); if(o.b+1<=floor)ys.push(o.b+1); }
      const nodes=[from,to];
      for(const x of xs)for(const y of ys){const p=[x,y];if(x>=left&&x<=right&&y>=top&&y<=floor&&!blocks.some(o=>inside(p,o))&&!nodes.some(q=>Math.abs(q[0]-x)<.01&&Math.abs(q[1]-y)<.01))nodes.push(p);}
      function clear(a,b) {
        const horizontal=Math.abs(a[1]-b[1])<.01, vertical=Math.abs(a[0]-b[0])<.01;
        if(!horizontal&&!vertical)return false;
        const crosses=o=>(horizontal&&a[1]>o.t&&a[1]<o.b&&Math.max(a[0],b[0])>o.l&&Math.min(a[0],b[0])<o.r)||(vertical&&a[0]>o.l&&a[0]<o.r&&Math.max(a[1],b[1])>o.t&&Math.min(a[1],b[1])<o.b);
        for(const o of blocks) {
          // The padded clearance box may include a standing pet whose feet
          // are outside the actual furniture. An exit must not cross the
          // solid footprint just because the start is inside that padding.
          if(a===from&&inside(a,o)&&!inside(b,o)){
            const real=o.solid||o;
            if(!inside(a,real)){if(crosses(real))return false;continue;}
            // If saved furniture already occupies the feet, escape through
            // the nearest physical edge, not across the entire furniture.
            const nearest=Math.min(a[0]-real.l,real.r-a[0],a[1]-real.t,real.b-a[1]);
            const exit=horizontal?(b[0]<a[0]?a[0]-real.l:real.r-a[0]):(b[1]<a[1]?a[1]-real.t:real.b-a[1]);
            if(exit>nearest+3)return false;
            continue;
          }
          if(crosses(o))return false;
        }
        return true;
      }
      const n=nodes.length,dist=Array(n).fill(Infinity),prev=Array(n).fill(-1),done=Array(n).fill(false);dist[0]=0;
      for(let step=0;step<n;step++){
        let i=-1;for(let j=0;j<n;j++)if(!done[j]&&(i<0||dist[j]<dist[i]))i=j;
        if(i<0||!Number.isFinite(dist[i])||i===1)break;done[i]=true;
        for(let j=1;j<n;j++)if(!done[j]&&clear(nodes[i],nodes[j])){
          const d=dist[i]+Math.abs(nodes[i][0]-nodes[j][0])+Math.abs(nodes[i][1]-nodes[j][1])*1.15+2;
          if(d<dist[j]){dist[j]=d;prev[j]=i;}
        }
      }
      if(!Number.isFinite(dist[1]))return null;
      const path=[];for(let i=1;i>0;i=prev[i])path.unshift(nodes[i]);
      return path;
    }
    function feedingPathSteps(plan,room) {
      const b=stageBox(),r=room.dog.getBoundingClientRect();
      const start=[r.left-b.left+r.width/2,r.bottom-b.top];
      let at=start,steps=[];
      for(const point of plan.route||[plan]){
        const goal=[point.cx,point.feet],route=feedingDetour(at,goal,plan,room);
        // An original approach waypoint may fall inside furniture even though
        // the final contact stance is clear. Find a fresh safe path to the goal.
        if(!route)return feedingDetour(start,[plan.cx,plan.feet],plan,room);
        steps.push(...route);at=goal;
      }
      return steps;
    }
    function roomFootAnchor(room) {
      const b=stageBox(),r=room.dog.getBoundingClientRect();
      return [r.left-b.left+r.width/2,r.bottom-b.top];
    }
    function safeRoomDestination(room,targetX,targetFeet,margin,targetId,adjust=false,routeOptions=null) {
      const from=roomFootAnchor(room),W=stageBox().width;
      const lo=Math.min(W/2,typeof margin==='number'?margin:reach()*.7),hi=W-lo;
      const goal=Math.max(lo,Math.min(hi,targetX)), candidates=[goal];
      if(adjust)for(let d=6;d<=W;d+=6){if(goal-d>=lo)candidates.push(goal-d);if(goal+d<=hi)candidates.push(goal+d);}
      for(const tx of candidates) {
        const route=feedingDetour(from,[tx,targetFeet],{margin:lo,feedTargetId:targetId,...(routeOptions||{})},room);
        if(route)return {x:tx,route};
      }
      return null;
    }
    async function walkRoomSafe(room,life,targetX,targetFeet,margin,sourceFacing,targetId,adjust=false,run=false,label='room',keepPose=true,guard=null,routeOptions=null) {
      const gen=room.travelGen||0;
      const alive=()=>life.alive&&E===room&&!room.lifted&&(room.travelGen||0)===gen&&(!guard||guard());
      if(!alive())return false;
      const dest=safeRoomDestination(room,targetX,targetFeet,margin,targetId,adjust,routeOptions);
      if(!dest)return false;
      (window.__safeRoomRoutes ||= []).push({label,target:[targetX,targetFeet],destination:dest.x,points:dest.route.map(p=>p.map(v=>Math.round(v*10)/10))});
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      for(const point of dest.route){
        if(!alive())return false;
        const here=roomFootAnchor(room),dx=point[0]-here[0],dy=point[1]-here[1];
        if(Math.abs(dx)>=4)await moveTo(point[0],run,margin,keepPose,sourceFacing,true);
        else if(Math.abs(dx)>.12){x+=dx;room.dog.style.left=x+'px';}
        if(!alive())return false;
        if(Math.abs(dy)>.12)await goDepth(point[1]-homeFeet(),reduced?1:undefined);
      }
      return alive();
    }
    async function reachFeedingTarget(plan, art, life, room) {
      const alive = () => life.alive && E === room;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const currentAnchor = () => { const b=stageBox(),r=room.dog.getBoundingClientRect(); return [r.left-b.left+r.width/2,r.bottom-b.top]; };
      const steps=feedingPathSteps(plan,room);
      if(!steps) {
        if(window.__feed)window.__feed.routeBlocked=true;
        note('Move the furniture or bowl a little so your pet can reach it.');
        return false;
      }
      if(window.__feed)window.__feed.furnitureRoute=steps.map(p=>p.map(v=>Math.round(v*10)/10));
      for(const point of steps) {
        if(!alive())return false;
        const actual=currentAnchor(),dx=point[0]-actual[0],dy=point[1]-actual[1];
        if(Math.abs(dx)>=4)await moveTo(point[0],false,plan.margin,true,art.direction,true);
        else if(Math.abs(dx)>.12){x+=dx;room.dog.style.left=x+'px';}
        if(!alive())return false;
        if(Math.abs(dy)>.12)await goDepth(point[1]-homeFeet(),reduced?1:undefined);
      }
      const board = stageBox();
      // A previous depth step can still be the active Web Animation when its
      // timer resolves under load. Remove only that transient translation.
      for (const animation of room.dog.getAnimations()) {
        if (animation.effect?.getKeyframes().some(key => Object.hasOwn(key,'translate'))) animation.cancel();
      }
      let actor = room.dog.getBoundingClientRect();
      const dy = plan.feet - homeFeet();
      room.dy = dy;
      room.dog.style.translate = dy ? `0 ${dy}px` : '';
      depthSort();
      room.dog.dataset.roomMotion = 'feed';
      turn(plan.dir);
      actor = room.dog.getBoundingClientRect();
      const correctionX = plan.cx - (actor.left - board.left + actor.width / 2);
      if (Math.abs(correctionX) > .12 && Math.abs(correctionX) < 4) {
        // moveTo skips sub-4px walks. Settle that last offset before pose 0.
        x += correctionX;
        room.dog.style.left = x + 'px';
      }
      if (window.__feed) window.__feed.liveFeet = room.dog.getBoundingClientRect().bottom - board.top;
      return true;
    }
    function feedingTongue(host) {
      const el = h('span', 'lp-feed-tongue');
      el.hidden = true;
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<svg width="1" height="1" aria-hidden="true"><path fill="#EC8797"/><path fill="none" stroke="#F8B5BC" stroke-linecap="round"/></svg>';
      host.append(el);
      const [shape, shine] = el.querySelectorAll('path');
      return {
        el,
        draw(mouth, target, width, facing, nozzle, extent, fat = 1) {
          const dx = target[0] - mouth[0], dy = target[1] - mouth[1], dist = Math.hypot(dx,dy);
          const length = Math.min(width * (nozzle ? .047 : .067), Math.max(width * .027, dist + width * .022)) * extent;
          const thick = clamp2(width * .009 * fat, [.65, 2 * fat]);
          const xDirection = dist > 2 ? dx / dist : facing * .48;
          const yDirection = dist > 2 ? dy / dist : nozzle ? -.32 : .87;
          const turn = Math.atan2(yDirection,xDirection) * 180 / Math.PI;
          el.hidden = false;
          el.style.left = mouth[0] + 'px';
          el.style.top = mouth[1] + 'px';
          el.style.transform = `rotate(${turn}deg)`;
          shape.setAttribute('d', `M -1,${-thick} Q ${length*.58},${-thick*1.25} ${length},${-thick*.72} Q ${length+thick},0 ${length},${thick*.72} Q ${length*.59},${thick*1.08} -1,${thick*.78} Z`);
          shine.setAttribute('d', `M ${length*.35},${-.35*thick} Q ${length*.62},${-.55*thick} ${length*.80},${-.28*thick}`);
          shine.setAttribute('stroke-width', String(Math.max(.4,thick*.32)));
          return [mouth[0]+xDirection*(length+thick*.45),mouth[1]+yDirection*(length+thick*.45)];
        }
      };
    }
    async function prepareFeedingArt(kind) {
      const age = Baby.stage() === 'baby' ? 'baby' : 'young';
      const frames = window.LingoPetFeedingFrames;
      if (!frames) throw new Error('Feeding player is unavailable');
      const art = await frames.prepare(PID,age,kind);
      const theme = D()?.outfit;
      if (!art.gptNative && theme && window.PetWardrobeRender?.acquireFeeding) {
        let lease;
        try {
          lease = await window.PetWardrobeRender.acquireFeeding(art.image.src, theme,
            {breed:PID,stage:age,art,size:art.size,grid:art.grid});
          if (lease.url !== art.image.src) {
            const image = new Image();
            image.src = lease.url;
            await image.decode();
            return {...art,image,release:lease.release};
          }
        } catch (error) { /* The exact base pet is available when the wardrobe is offline. */ }
        lease?.release();
      }
      return art;
    }
    function feedingPhase(kind, phase) {
      window.__feed = {...(window.__feed || {}),kind,phase,at:Date.now()};
    }
    async function playFeedingFrames(art, spot, plan, life, room, onPulse, fill) {
      const alive = () => life.alive && E === room && spot.el.isConnected;
      if (!alive()) return false;
      const cell = room.spr.getBoundingClientRect();
      if (!(cell.width > 0) || !(cell.height > 0)) return false;
      const actor = window.LingoPetFeedingFrames.mount(room.spr, art);
      const bowlParent = spot.el.parentNode, fillParent = fill?.parentNode;
      // stage 8 (owner 13:46 ET, Dot 7c option): a young panda sits upright with its head down, so its muzzle stays above a floor bowl;
      // it lifts the bowl in its forepaws to the muzzle (bowl stays in front of the paws, original art untouched) and puts it back after
      const lift = !art.gptNative && spot.type === 'bowl' && (art.breed === 'panda' || art.breed === 'lop') && art.age === 'young';      // stage 10: young lop's lowest muzzle (.60) is also far above a floor bowl
      let liftD = null;
      const behindBowl = spot.type === 'bowl' && !!room.furn && !lift;
      if (behindBowl) {
        // 먹는 동안 펫이 그릇 앞에 그려짐 (그릇이 앞이면 햄스터 몸이 그릇 뒤로 가려져 먹는 모습이 안 보임).
        // 그릇의 자리와 크기는 그대로, 겹치는 순서만 바꾸고 끝나면 원래 층으로 되돌림
        room.feedProp = spot.el;
        room.furn.append(spot.el);
        if (fill) room.furn.append(fill);
      }
      // stage 9 (Dot c8a4ded): only the active bowl lifts: a copy cut to its half rises; the real dish keeps the other bowl rooted (active half hidden)
      const liftEl = lift && room.fx ? spot.el.cloneNode(true) : null, liftCut = art.kind === 'food' ? ['inset(0 50% 0 0)', 'inset(0 0 0 50%)'] : ['inset(0 0 0 50%)', 'inset(0 50% 0 0)'];
      if (liftEl) { liftEl.removeAttribute('id'); liftEl.setAttribute('aria-hidden', 'true'); liftEl.style.pointerEvents = 'none'; liftEl.style.clipPath = liftCut[0]; spot.el.style.clipPath = liftCut[1]; room.fx.append(liftEl); if (fill) room.fx.append(fill); }
      // owner 12/22 09:28 ET (COORDINATION): no drawn pink tongue on any pet; drinking shows the pet's own mouth art, mouth contact and the ripple
      const tongue = null;
      // drinking rev3 (Dot f593729): the maltese trial stance cannot come closer without hiding the bowl, so its drawn tongue stopped
      // at the bowl wall. At contact / lap_down a short tip in the same pink carries it over the rim into the water; the lap ripple starts there.
      const tip = null;
      let lapAt = null;
      // drinking stage 3 (Dot): the bottle sits on the furniture layer, behind the pet, and a baby hamster's mouth is inside its cheek outline,
      // so the nozzle end hid under the cheek and the tongue looked short of it. While it drinks, the same bottle art, cut to the straw, is laid over the face.
      const straw = (() => { const im = spot.type === 'nozzle' && (art.age === 'baby' || art.gptNative) && spot.tubeBounds && spot.el?.querySelector('img'); if (!im) return null;
        const b = spot.bounds, t0 = spot.tubeBounds, t = art.gptNative ? {left:t0.left, top:Math.max(b.top,t0.top-(b.bottom-b.top)*.20), right:Math.min(b.right,t0.right+(b.right-b.left)*.20), bottom:t0.bottom} : t0, w = h('span','pt'), c = im.cloneNode();
        w.style.cssText = `left:${t.left}px;top:${t.top}px;width:${t.right - t.left}px;height:${t.bottom - t.top}px;overflow:hidden;pointer-events:none;display:none`;
        c.removeAttribute('id'); c.alt = ''; c.style.cssText = `position:absolute;left:${b.left - t.left}px;top:${b.top - t.top}px;width:${b.right - b.left}px;height:${b.bottom - b.top}px;max-width:none;filter:${getComputedStyle(im).filter}`;
        w.setAttribute('aria-hidden','true'); w.append(c); room.fx.append(w); return w; })();
      // 햄스터: 고개를 숙이지 않고 서서 씨앗을 양손으로 쥐고 오물오물 먹음 (hold = frames.json 의 손 위치·순서)
      const hold = art.kind === 'food' ? art.hold : null;
      const seed = hold && !hold.seedBaked ? h('span','lp-seed st','') : null;
      if (seed) { seed.hidden = true; room.fx.append(seed); }
      const adornments = [[room.body.querySelector('.pa-l:not(.none)'), 'head'],
        [room.dog.classList.contains('collar') && room.body.querySelector('.pet-acc'), 'neck']]
        .filter(([node]) => node);
      const original = art.frames[0];
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const previous = adornments.map(([node]) => node.style.translate);
      let closed = false, hov = null, hatTop = null;      // rollout (Dot): head-over copy + hat copy, so the lowered head covers the neck item instead of fading it
      const cleanup = () => {
        if (closed) return;
        closed = true;
        hov?.remove(); hatTop?.remove(); room.body.querySelectorAll('.pa-it').forEach(it => { it.style.visibility = ''; });
        actor.remove();
        tongue?.el.remove(); tip?.el.remove(); straw?.remove();
        if (liftEl) { for (const el of [liftEl, fill]) if (el) el.style.translate = ''; setTimeout(() => { liftEl.remove(); spot.el.style.clipPath = ''; if (fill) { fill.style.transition = ''; if (fillParent && fill.parentNode === room.fx) fillParent.append(fill); } }, 260); }
        seed?.remove();
        if (behindBowl) {
          bowlParent?.append(spot.el);
          if (fill) fillParent?.append(fill);
          if (room.feedProp === spot.el) room.feedProp = null;
        }
        adornments.forEach(([node],i) => { node.style.translate = previous[i]; node.style.rotate = ''; node.style.transformOrigin = ''; node.querySelectorAll?.('.pa-it[data-slot="neck"]').forEach(it => { it.style.opacity = ''; }); });
        if (room.careMotion === cleanup) room.careMotion = null;
      };
      room.careMotion?.();
      room.careMotion = cleanup;
      let mouth;
      const show = (index, lick = 0) => {
        const frame = actor.show(index);
        const board = room.stage.getBoundingClientRect();
        const {left,right,top,width,height} = room.spr.getBoundingClientRect();
        const origin = [(plan.dir > 0 ? left : right) - board.left, top - board.top];
        mouth = [origin[0] + plan.dir * frame.mouth[0] * width, origin[1] + frame.mouth[1] * height];
        for (const [node,key] of adornments) {
          const old = original[key] || original.mouth;
          const now = frame[key] || frame.mouth;
          if (key === 'head' && frame.headMatrix) {      // rollout: every pet (all feed frames carry the rig's headMatrix) · trial round-06: the hat tilts with the lowered head (rig: rotate about the neck joint, then move with it)
            node.style.rotate = ''; node.style.translate = '';      // measure the box unrotated
            const sr = room.spr.getBoundingClientRect(), pr = node.getBoundingClientRect(), n0 = original.neck, n1 = frame.neck;
            const offX = plan.dir > 0 ? pr.left - sr.left : sr.right - pr.right, offY = pr.top - sr.top;
            node.style.transformOrigin = `${(n0[0]*width - offX).toFixed(1)}px ${(n0[1]*height - offY).toFixed(1)}px`;
            node.style.rotate = `${(Math.atan2(frame.headMatrix[1], frame.headMatrix[0]) * 180 / Math.PI).toFixed(2)}deg`;
            node.style.translate = `${(n1[0]-n0[0])*width}px ${(n1[1]-n0[1])*height}px`;
            const deg = Math.atan2(frame.headMatrix[1], frame.headMatrix[0]) * 180 / Math.PI;
            void deg;
            const lay = room.body.querySelector('.lp-feed-actor:not(.lp-feed-jaw):not(.lp-feed-headov)');
            const y6 = !!lay && /y[67]-(food|water)\.webp/.test(lay.style.backgroundImage), hp = art.rig && art.rig.headPath;      // maltese HD poses: drawn head mask · other pets: the rig's head outline moved by headMatrix
            if (!hov && lay && (y6 || hp) && art.age !== 'baby' && node.querySelector('.pa-it[data-slot="neck"]')) {      // drinking stage1: a baby's head outline covers its whole neck item (bow tie vanished), so babies keep the item on top
              // draw order: pose < neck item < the head of the same pose (head mask) < chewing jaw < hat
              hov = lay.cloneNode(false); hov.className = 'lp-feed-actor lp-feed-headov';
              hatTop = node.cloneNode(true); hatTop.querySelectorAll('.pa-it[data-slot="neck"]').forEach(it => it.remove());
              node.after(hov); const jaw = room.body.querySelector('.lp-feed-jaw'); if (jaw) { jaw.style.zIndex = '3'; hov.after(jaw); } (jaw || hov).after(hatTop);
              node.querySelectorAll('.pa-it:not([data-slot="neck"])').forEach(it => { it.style.visibility = 'hidden'; });
            }
            if (hov) {
              const m = lay.style.backgroundImage.replace(/(y[67]-(?:food|water))\.webp/, '$1-headmask.webp');
              hov.style.cssText = lay.style.cssText; hov.hidden = lay.hidden; hov.style.zIndex = '3';
              if (!y6) {
                const [a,b,c,d,tx,ty] = frame.headMatrix, pd = art.padding || 0, base = art.rig.base || 512, W = lay.offsetWidth, Hh = lay.offsetHeight;
                hov.style.clipPath = `path('${hp.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, x, y) => { const u0 = x / base, v0 = y / base; return `${((pd + (a*u0 + c*v0 + tx) * (1 - 2*pd)) * W).toFixed(1)} ${((pd + (b*u0 + d*v0 + ty) * (1 - 2*pd)) * Hh).toFixed(1)}`; })}')`;
              } else {
              hov.style.webkitMaskImage = hov.style.maskImage = `linear-gradient(#000,#000),${m}`;
              hov.style.webkitMaskSize = hov.style.maskSize = `100% 100%,${lay.style.backgroundSize}`;
              hov.style.webkitMaskPosition = hov.style.maskPosition = `0 0,${lay.style.backgroundPosition}`;
              hov.style.webkitMaskRepeat = hov.style.maskRepeat = 'no-repeat';
              hov.style.webkitMaskComposite = 'xor'; hov.style.maskComposite = 'exclude';
              }
              hatTop.style.cssText = node.style.cssText; hatTop.style.zIndex = '4'; hatTop.className = node.className;
            }
            continue;
          }
          node.style.translate = `${(now[0]-old[0])*width}px ${(now[1]-old[1])*height}px`;
        }
        let tongueTip;
        if (tongue) {
          if (lick) tongueTip = tongue.draw(mouth,plan.contact,width,plan.facing,spot.type==='nozzle' && art.age !== 'baby',lick);      // drinking stage 3 (Dot): a baby hamster's mouth sits further inside its cheek than the nozzle end, so its tongue may reach as far as at a bowl
          else tongue.el.hidden = true;
        }
        if (liftEl) {      // stage 9: the active opening (not the dish centre) comes to the muzzle, its front rim just under the mouth
          const down = frame.mouth[1] > .55;
          liftD = down ? [mouth[0] - spot.cx, mouth[1] + (spot.ry || 4) * .25 - spot.cy] : null;
          for (const el of [liftEl, fill]) if (el) { el.style.transition = 'translate .24s cubic-bezier(.3,.7,.4,1)'; el.style.translate = liftD ? `${liftD[0].toFixed(1)}px ${Math.min(0, liftD[1]).toFixed(1)}px` : ''; }
        }
        let touch = tongueTip || (frame.touch ? [origin[0]+plan.dir*frame.touch[0]*width, origin[1]+frame.touch[1]*height] : mouth);
        if (straw) straw.style.display = 'block';      // 꼭지는 마시는 내내 항상 보임 (예전엔 입이 닿는 자세에서만 켜져서 깜빡였음)
        if (tip) {
          const wet = frame.name === 'lap_down' ? .55 : frame.name === 'contact' ? .75 : 0;      // how far into the water: lap_down reaches deeper
          if (wet) {
            const s0 = [touch[0], touch[1] - 1.2], side = Math.sign(s0[0] - spot.cx) || 1;
            const end = [spot.cx + side * (spot.rx || 8) * wet, spot.cy + (spot.ry || 2) * (frame.name === 'lap_down' ? .2 : -.2)];
            const dist = Math.hypot(end[0] - s0[0], end[1] - s0[1]), L0 = Math.min(width * .067, Math.max(width * .027, dist + width * .022));
            touch = lapAt = tip.draw(s0, end, width, plan.facing, false, Math.min(1, (dist + .6) / L0), 1.35);      // as wide as the drawn tongue
          } else { tip.el.hidden = true; lapAt = null; }
        }
        const detail = {
          kind:art.kind, age:art.age, breed:art.breed, frame:index,
          assetWidth:art.size,assetHeight:art.size, bodyScale:1, mouth, contact:plan.contact,
          overlap:plan.overlap,solidOverlap:plan.solidOverlap,bodyOverlap:plan.bodyOverlap,bodyWallOverlap:plan.bodyWallOverlap,
          visiblePropFraction:plan.visiblePropFraction,bounds:spot.bounds,fixture:spot.type,touch,tongueTip,
          peak:art.sequence.contactFrame,gap:Math.hypot(touch[0]-plan.contact[0],touch[1]-plan.contact[1]),
          direction:plan.dir,
        };
        Object.assign(window.__feed, {frame:index,contact:detail.gap,bodyOverlap:plan.bodyOverlap});
        window.dispatchEvent(new CustomEvent('lingopet:feeding-frame',{detail}));
      };
      const wait = (ms) => life.wait((reduced ? Math.max(25,ms*.67) : ms) * (window.__lpSlow || 1));      // __lpSlow: tests only (pose stills)
      // 스프라이트 좌표(0~1) → 방 좌표
      const stagePoint = (pt) => {
        const board = room.stage.getBoundingClientRect();
        const {left,right,top,width,height} = room.spr.getBoundingClientRect();
        return [(plan.dir > 0 ? left : right) - board.left + plan.dir * pt[0] * width, top - board.top + pt[1] * height];
      };
      const SEEDS = [['#725548',1],['#ebc377',0],['#d49c55',0]];
      const placeSeed = (pt, scale, deg) => {
        if(!seed)return;
        seed.style.left = pt[0] + 'px';
        seed.style.top = pt[1] + 'px';
        seed.style.transform = `translate(-50%,-50%) rotate(${deg}deg) scale(${scale})`;
      };
      const eatHeld = async () => {
        const width = room.spr.getBoundingClientRect().width;
        const len = Math.max(7, width * hold.size);
        if(seed){seed.style.width = len + 'px';seed.style.height = len * .54 + 'px';}
        const deg = -plan.dir * hold.tilt, paw = stagePoint(hold.paw);
        const hand = [paw[0], paw[1] - width * .03];
        feedingPhase('food','eat');
        show(0);
        await wait(72);
        for (const index of art.sequence.approach) {
          if (!alive()) return false;
          show(index);
          await wait(100);
        }
        for (let round = 0; round < 3; round++) {
          const [color,stripe] = SEEDS[round % SEEDS.length];
          if(seed){seed.style.background = color;seed.classList.toggle('st', !!stripe);}
          // 그릇 쪽으로 살짝 숙여 씨앗 한 알을 집음
          if (!alive()) return false;
          // Pick up food once, then keep the head and body planted while chewing.
          if(round===0){show(hold.reach);await wait(120);}
          onPulse?.({x:plan.contact[0],y:plan.contact[1],contact:plan.contact,level:Math.max(.03,1-(round+1)*.31),index:round,kind:'food'});
          // 씨앗이 그릇에서 양손 사이로 올라옴
          const from = plan.contact;
          placeSeed(hand,1,deg);
          if(seed){seed.hidden = false;
          seed.animate([
            {transform:`translate(${from[0]-hand[0]}px,${from[1]-hand[1]}px) translate(-50%,-50%) rotate(${deg}deg) scale(.7)`,opacity:.2},
            {transform:`translate(${(from[0]-hand[0])*.45}px,${(from[1]-hand[1])*.45-width*.07}px) translate(-50%,-50%) rotate(${deg}deg) scale(1)`,opacity:1,offset:.5},
            {transform:`translate(0,0) translate(-50%,-50%) rotate(${deg}deg) scale(1)`,opacity:1}
          ],{duration:reduced ? 90 : 150,easing:'ease-out'});}
          if(round===0)for (const index of hold.rise) {
            if (!alive()) return false;
            show(index);
            await wait(80);
          }
          Sound.clip('eat',{gain:.7});
          for (let bite = 0; bite < hold.nibbles; bite++) {
            for (const [i,index] of hold.nibble.entries()) {
              if (!alive()) return false;
              show(art.gptNative ? index : (hold.rise.at(-1) || 1));
              if (i === 0) {
                // 한 입 베어 물 때마다 씨앗이 작아지고 부스러기가 떨어짐
                const left = 1 - (bite + 1) / hold.nibbles;
                placeSeed(hand,left * .85,deg);
                const crumb = ['#D9B27A','#E8D2A6','#C9A66B'][(round + bite) % 3];
                particle(mouth[0] + plan.dir * 3,mouth[1] + 7,`<i class="pr-kib" style="width:3px;height:3px;background:${crumb}"></i>`,'',
                  plan.dir * (4 + bite * 2),9,260);
              }
              await wait(i === 0 ? 110 : 120);
            }
          }
          if(seed)seed.hidden = true;
        }
        for (const [i,index] of hold.recover.entries()) {
          if (!alive()) return false;
          show(index);
          await wait([90,120,80][i] || 90);
        }
        return alive();
      };
      try {
        if (hold) return await eatHeld();
        feedingPhase(art.kind,art.kind === 'food' ? 'eat' : 'drink');
        show(0);
        await wait(72);
        for (const [i,index] of art.sequence.approach.entries()) {
          if (!alive()) return false;
          show(index);
          await wait([100,100,110,130][i] || 104);
        }
        Sound.clip(art.kind === 'food' ? 'eat' : 'drink', {gain:.86});
        for (let bite = 0; bite < 3; bite++) {
          for (const [i,index] of art.sequence.cycle.entries()) {
            if (!alive()) return false;
            const lap = art.kind === 'water' ? (i === 0 ? 1 : i === 1 ? .32 : 0) : 0;
            show(index,lap);
            if (i === 0) onPulse?.({x:mouth[0],y:mouth[1],contact:lapAt || (liftD ? [plan.contact[0] + liftD[0], plan.contact[1] + Math.min(0, liftD[1])] : plan.contact), level:Math.max(.03,1-(bite+1)*.31),index:bite,kind:art.kind});
            await wait([110,140,170][i] || 116);
          }
        }
        for (const [i,index] of art.sequence.recover.entries()) {
          if (!alive()) return false;
          show(index);
          await wait([102,90,140,80][i] || 92);
        }
        return alive();
      } finally {
        cleanup();
        delete room.dog.dataset.roomMotion;
      }
    }
    function finishFeeding(kind, operation) {
      const result = Pet.care(kind, operation), label = kind === 'food' ? 'Food' : 'Water';
      if (result.ok) {
        plus(`+${result.gain} ${label}`, kind);
        hearts(2); say(pick(LINES.done[kind]), 2400); playExpr = ''; beHappy(2400);      // round-04 (Dot): happy face for as long as the "Yummy!" bubble, not a sad stat face under it
      } else refuse(result, kind, kind === 'food' ? SP.food : label);
      hud();
      feedingPhase(kind, 'done');
      window.__feed.ok = !!result.ok;
    }
    function feedingSpace(plan, spot) {
      // Ignore tiny fractional edge samples, but never accept a pose in
      // which the torso or paws cross the opaque fixture.
      if (!plan || (plan.bodyWallOverlap ?? plan.bodyOverlap) >= 3) return false;
      // A real tongue must reach the water. If crowded furniture blocks all
      // valid contact stances, ask to move the bowl instead of drinking air.
      if (plan.waterGapLimit!=null && plan.gap>plan.waterGapLimit) return false;
      if (spot.type === 'nozzle') return (plan.solidOverlap ?? plan.overlap) < 130 && (plan.visiblePropFraction ?? 1) > .80;
      const shell = plan.solidOverlap ?? plan.overlap, visible = (plan.visiblePropFraction ?? 1) + (plan.occlude || 0);      // same allowance the short-mouth retry planned with
      // A lop ear or long cheek can project over the back of an intact bowl
      // in this camera angle, while the feet and muzzle remain collision-free.
      const faceCore = plan.faceCoreOverlap ?? shell;
      return (shell < 8 && visible > .64) || (faceCore < 7 && visible > .70) ||
        (faceCore < 1.25 && visible > .66);
    }
    async function mountRoomMotion(room, dir, life, reachTarget, mode = 'toy') {
      if (!life.alive || E !== room) return null;
      const landmarks = motionLandmarks();
      if (!landmarks) return null;
      const {spr, dog} = room;
      roomCarePose('normal');
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let renderer, fallback, disposed = false, raf = 0, settle = null;
      let contactMouth = landmarks.mouth;
      const adornment = room.body.querySelector('.pa-l:not(.none)');
      const collar = room.dog.classList.contains('collar') && room.body.querySelector('.pet-acc');
      function restoreAdornments() {
        for (const part of [adornment, collar]) {
          if (!part) continue;
          part.style.removeProperty('translate');
          part.style.removeProperty('rotate');
        }
      }
      const remove = () => {
        if (disposed) return;
        disposed = true;
        cancelAnimationFrame(raf);
        if (settle) settle(false);
        renderer?.destroy();
        fallback?.cancel();
        restoreAdornments();
        delete dog.dataset.roomMotion;
        if (room.careMotion === remove) room.careMotion = null;
      };
      room.careMotion?.();
      dog.dataset.roomMotion = mode;
      room.careMotion = remove;
      const cell = petSpriteCell(spr);
      try {
        const settings = {sprite:spr, cell, landmarks:{
          ...landmarks, feetY:landmarks.feet[1], frontPaw:[landmarks.paw[0],landmarks.feet[1]], deepBend:true
        }};
        if (landmarks.pacifier && !D()?.outfit) {
          const art = {src:`assets/room-motion/muzzles/${PID}.webp`,cols:1,rows:1,col:0,row:0};
          renderer = await window.LingoPetRoomMesh?.mount({...settings,cell:art});
          if (renderer && landmarks.openMouth) contactMouth = landmarks.openMouth;
        }
        if (!renderer) renderer = await window.LingoPetRoomMesh?.mount(settings);
      } catch (error) {
        remove();
        return null;
      }
      if (disposed || !life.alive || E !== room) { renderer?.destroy(); remove(); return null; }
      if (!renderer) {
        // A missing texture or unsupported renderer still keeps the original
        // whole pet visible. This also leaves all equipped accessories in place.
        const degrees = (landmarks.mouthSide === -1 ? -1 : 1) * 15;
        fallback = room.body.animate([{transform:'none'}, {transform:`rotate(${degrees}deg)`}], {duration:100, fill:'both'});
        fallback.pause();
      }
      const draw = (progress) => {
        if (!renderer) { fallback.currentTime = progress * 100; return; }
        const board = room.stage.getBoundingClientRect(), sprite = spr.getBoundingClientRect();
        const [x, y] = reachTarget();
        if (!sprite.width || !sprite.height) return;
        const target = [(dir > 0 ? board.left + x - sprite.left : sprite.right - board.left - x) / sprite.width,
          (board.top + y - sprite.top) / sprite.height];
        const side = landmarks.mouthSide === -1 ? -1 : 1;
        const down = target[1] - contactMouth[1];
        const angle = side * clamp2(down * .72, [-.19, .28]) * progress;
        const lean = side * clamp2(down * 2.15, [-.22, .27]) * progress;
        renderer.aim(contactMouth, target, progress, {angle, lean});
        for (const [part, anchor] of [[adornment, contactMouth], [collar, landmarks.neck]]) {
          if (!part) continue;
          const [px, py] = renderer.point(anchor);
          part.style.translate = `${(px - anchor[0]) * sprite.width}px ${(py - anchor[1]) * sprite.height}px`;
        }
      };
      let previous = 0;
      async function pose(value, duration) {
        if (disposed || !life.alive) return false;
        const start = previous;
        previous = value;
        if (reduced || !duration) { draw(value); return true; }
        return new Promise((resolve) => {
          const at = performance.now();
          settle = resolve;
          const frame = (now) => {
            if (disposed || !life.alive || E !== room) { settle = null; resolve(false); return; }
            const t = clamp2((now - at) / duration, [0, 1]), smooth = t * t * (3 - 2*t);
            draw(start + (value - start) * smooth);
            if (t < 1) raf = requestAnimationFrame(frame);
            else { settle = null; resolve(true); }
          };
          raf = requestAnimationFrame(frame);
        });
      }
      function mouth() {
        const box = spr.getBoundingClientRect(), board = room.stage.getBoundingClientRect();
        const [mx, my] = renderer ? renderer.point(contactMouth) : contactMouth;
        return {x: box.left - board.left + box.width * (dir > 0 ? mx : 1 - mx),
          y: box.top - board.top + box.height * my};
      }
      return {pose, remove, mouth};
    }
    async function playSandBath(target) {
      const player = window.LingoPetSandBath;
      if (!player || !furnOK() || E.arr || E.lifted || !target.isConnected) return;
      const room = E, life = L, controller = new AbortController();
      const alive = () => life.alive && E === room && !controller.signal.aborted;
      const initial = {x: curX() / (stageBox().width || 1), feet:roomFootAnchor(room)[1], dy: room.dy || 0, face};
      const sourceFacing = BB ? -1 : 1;
      room.sandBathAbort = controller;
      lock(true); palm(null); prepareCarePose();
      try {
        await player.play({
          stage: room.stage, target, pet: room.dog, tier: FURN[target.dataset.id]?.tier || 1,
          breed: PID, age: BB ? 'baby' : 'young', signal: controller.signal,
          petHeight: () => {
            const h = room.dog.getBoundingClientRect().height;
            return h * (BB ? BABY_META.pets[PID]?.K || .7 : (PM.box[3] - PM.box[1]) / FR[3]);
          },
          approach: async point => {
            if(!await walkRoomSafe(room,life,point.x,point.y,1,sourceFacing,target.dataset.id,false,false,'sand-approach')) {
              if(alive())note('Move the furniture a little so your hamster can reach the sand bath.');
              return false;
            }
            if (!alive() || !target.isConnected) return false;
            turn(point.side * sourceFacing);
            room.useId = target.dataset.id;
            depthSort();
            return true;
          }
        });
      } finally {
        if (room.sandBathAbort === controller) room.sandBathAbort = null;
        if (alive()) {
          room.useId = null;
          depthSort();
          try {
            await walkRoomSafe(room,life,stageBox().width * initial.x,initial.feet,1,sourceFacing,target.dataset.id,false,false,'sand-return');
            if (alive()) turn(initial.face);
          } finally {
            if (alive()) { playExpr = ''; setExpr(); lock(false); }
          }
        }
      }
    }
    let hamsterController = null;
    async function hamsterCare(kind) {
      // A care run that stops for no visible reason (not blocked by furniture) gets one automatic second try before any message.
      if (await hamsterCareOnce(kind, false) === 'retry') await hamsterCareOnce(kind, true);
    }
    async function hamsterCareOnce(kind, retried) {
      const kit = window.LingoPetHamsterCare, life = L, room = E;
      if (!kit) { note('The hamster care artwork is still loading. Please try again.'); return; }
      const slot = kind === 'water' ? 'bottle' : 'dish';
      const home = Pet.home('hamster'), id = kit.itemFor(home, FURN, slot);
      if (!id) { note(kind === 'water' ? 'A water bottle is needed.' : 'A food bowl is needed.'); return; }
      if (home.items[id].slot !== slot && !Pet.placeFurn(id, slot).ok) return;
      renderHome();
      const target = room.stage.querySelector('[data-slot="' + slot + '"][data-id="' + id + '"]');
      if (!target) { note('The hamster furniture is still loading. Please try again.'); return; }
      const controller = new AbortController(); hamsterController = controller;
      const alive = () => life.alive && E === room && !controller.signal.aborted;
      const operation = opId(kind);
      let artwork, blocked = false;
      window.__feed = {kind,phase:'loading',target:id};
      lock(true); rubFlush(); palm(null); prepareCarePose();
      try {
        artwork = await prepareFeedingArt(kind);
        if (!alive()) return;
        const complete = await kit.play({
          stage:room.stage,target,kind,style:FURN[id].style,bottleKey:FURN[id].bowl2,signal:controller.signal,alive,
          contact:async (getSpot, pulse) => {
            const spot = getSpot();
            const plan = await planFeeding(artwork, spot);
            if (!alive()) return false;
            if (!feedingSpace(plan,spot)) { blocked = true; return false; }
            if (!await reachFeedingTarget(plan,artwork,life,room)) { blocked = !!window.__feed?.routeBlocked; return false; }
            return playFeedingFrames(artwork,spot,plan,life,room,pulse);
          },
          sound:key => key === 'kibble' ? Sound.kibble() : Sound.clip(key, {gain:.85}),
          onPhase:phase => feedingPhase(kind,phase),
        });
        if (!alive()) return;
        if (!complete) {
          if (!blocked && !retried) return 'retry';
          note(blocked ? 'Move the bowl or bottle a little so your hamster can reach it.' : 'The care animation could not finish. Please try again.');
          return;
        }
        finishFeeding(kind,operation);
      } catch (error) {
        if (alive()) note('The hamster care artwork could not load. Please try again.');
      } finally {
        artwork?.release?.();
        if (hamsterController === controller) hamsterController = null;
        if (alive()) {
          delete room.dog.dataset.roomMotion;
          if(Math.abs(room.dy||0)>1)await walkRoomSafe(room,life,roomFootAnchor(room)[0],homeFeet(),reach()*.7,1,null,true,false,'care-return');
          if (alive()) { playExpr = ''; setExpr(); lock(false); }
        }
      }
    }
    async function feedOrWater(kind) {
      const food = kind === 'food', canCare = Pet.canCare(kind);
      if (!canCare.ok) return refuse(canCare, kind, food ? SP.food : 'Water');
      if (SP.id === 'hamster') return hamsterCare(kind);
      if (!dishSpot(food)) {
        Sound.tap(); say(food ? '배고파…' : '목말라…', 2200); note(`${name()} needs a bowl first. <button type="button" class="tshop">Get free bowls</button>`, 5200, 'warn');
        const button = E.msg.querySelector('.tshop');
        if (button) button.addEventListener('click', () => { Shop.style = 'all'; Shell.go(Shop, { tab:'furniture',focus:'bowl' }); });
        return;
      }
      const life = L, room = E, made = [], aid = actId(PID), operation = opId(kind);
      const alive = () => life.alive && E === room;
      let artwork;
      window.__feed = {kind,phase:'loading',dish:1};
      lock(true); rubFlush(); palm(null); prepareCarePose();
      try {
        artwork = await prepareFeedingArt(kind);
        if (!alive()) return;
        // 밥은 밥 칸, 물은 물 칸 — 막혀도 반대쪽 칸으로 바꾸지 않음 (같은 칸에 밥과 물이 같이 담기던 문제)
        const cup = food;
        const spot = roomFeedingSpot(cup);
        if (!spot) return;
        let plan = await planFeeding(artwork,spot);
        if (!alive()) return;
        if (!feedingSpace(plan,spot)) { note('Move the bowl a little so your pet can stand beside it.'); return; }
        feedingPhase(kind,'pour');
        await clearPour(spot,life,-plan.facing);
        if (!alive()) return;
        const artReady = await Promise.race([actLoad(aid),life.wait(1600).then(() => false)]);
        if (!alive()) return;
        let fill;
        if (artReady && ACT_META[aid]?.[food ? 'pourF' : 'pourW']) {
          fill = await pourInto(spot,food,life,made,plan.facing);
        } else {
          fill = dishFill(spot,food); made.push(fill); fill.lvl(1);
          if (food) Sound.kibble(); else Sound.clip('pour_water',{gain:.8});
          await life.wait(600);
        }
        if (!alive()) return;
        const currentSpot = roomFeedingSpot(cup);
        if (!currentSpot) return;
        plan = await planFeeding(artwork,currentSpot);
        if (!alive()) return;
        if (!feedingSpace(plan,currentSpot)) { note('Move the bowl a little so your pet can stand beside it.'); return; }
        feedingPhase(kind,'approach');
        if (!await reachFeedingTarget(plan,artwork,life,room)) return;
        const complete = await playFeedingFrames(artwork,currentSpot,plan,life,room,(pulse) => {
          fill?.lvl(pulse.level);
          const {x:px,y:py,contact,index} = pulse, direction=plan.facing;
          if (food) {
            const palette = PILE[SP.id] || PILE.dog;
            const crumb = h('span','pt',`<i class="pr-kib" style="width:5px;height:4px;background:${palette[index%palette.length]}"></i>`);
            crumb.style.left = contact[0] + 'px';
            crumb.style.top = (contact[1] - 2) + 'px';
            room.fx.append(crumb); made.push(crumb);
            const dx = px-contact[0], dy = py-contact[1]+2;
            const lift = crumb.animate([{transform:'translate(0,0)'},
              {transform:`translate(${dx*.62}px,${dy*.62-3}px)`,offset:.62},
              {transform:`translate(${dx}px,${dy}px) scale(.45)`,opacity:0}],{duration:135,fill:'forwards'});
            lift.onfinish = () => crumb.remove();
            for (let grain=0;grain<2;grain++) {
              particle(px,py,`<i class="pr-kib" style="width:3px;height:3px;background:${palette[(index+grain)%palette.length]}"></i>`,'',
                direction*(5+grain*4),-8-grain*5,300+grain*48);
            }
          } else {
            particle(contact[0],contact[1],'<i class="pr-drop" style="width:4px;height:5px"></i>','',direction*(5+index%2*3),-10,310);
            if (artwork.nozzle && currentSpot.el) {      // rollout drinking pilot: a bottle has no water surface to ripple; each lick sends bubbles up the bottle
              const fr = room.fx.getBoundingClientRect(), br = currentSpot.el.getBoundingClientRect(), bx = br.left - fr.left + br.width * .5, by = br.top - fr.top + br.height * .42;
              for (let k = 0; k < 2; k++) {
                const bub = h('span','pt'); const r = 3 + k * 1.5; bub.style.cssText = `left:${bx + (k ? 3 : -2)}px;top:${by}px;width:${r*2}px;height:${r*2}px;margin:-${r}px 0 0 -${r}px;border:1.5px solid rgba(255,255,255,.95);border-radius:50%;background:rgba(170,215,240,.35);pointer-events:none`;
                room.fx.append(bub); made.push(bub);
                bub.animate([{transform:'translate(0,0)',opacity:0},{transform:`translate(0,-${br.height*.08}px)`,opacity:1,offset:.2},{transform:`translate(${k?2:-2}px,-${br.height*.3}px)`,opacity:0}],{duration:560,delay:k*110,easing:'ease-out',fill:'both'}).onfinish = () => bub.remove();
              }
            } else if (true) {      // rollout: every pet; round-04 (Dot): each lap ripples the water where the tongue touches it
              for (const [k,col] of [[0,'rgba(255,255,255,.95)'],[1,'rgba(96,170,214,.85)']]) {      // round-06: two rings, white + blue, bigger, so the lap is readable at phone size
                // round-02 drinking REVISE (Dot): the ripple stays on the water surface: rings are clipped to the bowl's water opening
                const ox = currentSpot.cx, oy = currentSpot.cy, rx = (currentSpot.rx || 12) * .94, ry = (currentSpot.ry || 4) * .94, pool = h('span','pt');
                pool.style.cssText = `left:${ox - rx}px;top:${oy - ry}px;width:${rx * 2}px;height:${ry * 2}px;border-radius:50%;overflow:hidden;pointer-events:none;display:block`;
                const ring = h('span','pt'); ring.style.cssText = `left:${contact[0] - (ox - rx)}px;top:${Math.min(oy + ry * .5, Math.max(oy - ry * .5, contact[1])) - (oy - ry)}px;width:20px;height:6px;margin:-3px 0 0 -10px;border:2px solid ${col};border-radius:50%;pointer-events:none`;
                pool.append(ring); room.fx.append(pool); made.push(pool);
                ring.animate([{transform:'scale(.35)',opacity:1},{transform:'scale(2.4)',opacity:0}],{duration:520,delay:k*120,easing:'ease-out',fill:'both'}).onfinish = () => pool.remove();
              }
            }
            particle(px,py,'<i class="pr-drop" style="width:3px;height:4px"></i>','',-direction*5,-8,260);
          }
        },fill);
        if (!alive() || !complete) return;
        fill?.lvl(0);
        finishFeeding(kind,operation);
      } catch (error) {
        if (alive()) note('The food and drink poses could not load. Please try again.');
      } finally {
        artwork?.release?.();
        made.forEach(element => element.remove());
        if (alive()) {
          delete room.dog.dataset.roomMotion;
          if(Math.abs(room.dy||0)>1)await walkRoomSafe(room,life,roomFootAnchor(room)[0],homeFeet(),reach()*.7,1,null,true,false,'care-return');
          if (alive()) { playExpr = ''; setExpr(); lock(false); }
        }
      }
    }

    /* ── 위생: 물품 고르기 → 도구로 문지르기 → 헹구기·닦기·털기 → 끝. 몸 청결도만 +35 (동물마다 물품·동작이 다름) ── */
    const shopLink = () => `<button type="button" class="tshop tshop-ic" aria-label="Pet Shop">${TAB_IC.shop}</button>`;      // 298단계: 물품이 없을 때 = 펫 숍 아이콘 하나 (No water left · No Dog Shampoo 같은 글은 뺌)
    function wireShopLink() { const t = E.msg.querySelector('.tshop'); if (t) t.addEventListener('click', () => Shell.go(Shop, { tab: 'care' })); }
    function startBath() {
      if (D().status !== 'home') return;
      Shell.go(Bathroom.Screen, {}); return;      // 300단계: 목욕은 화장실에서 (아래 예전 목욕 흐름은 쓰지 않음)
      if (!(Pet.S.inv.shampoo > 0)) { say(LINES.empty.clean); warn(shopLink(), 4200); wireShopLink(); return; }
      const c = Pet.canCare('clean'); if (!c.ok) return refuse(c, 'clean', SP.shampoo);
      if (HY.water) return bath3Start();
      lock(true); mode = 'bath'; foam = 0;
      panel(`<div class="hy-pick"><b>${HY.title}</b>
        <div class="pr-pick"><button type="button" class="pr-sh" aria-pressed="true">${CARE_IC[SP.id].shampoo}<span>${esc(SP.shampoo)}</span><small>×${Pet.S.inv.shampoo}</small></button></div>
        <div class="b3"><button type="button" class="cta b3-go">Start</button><button type="button" class="icon-btn b3-x" aria-label="Cancel"><span class="xx" aria-hidden="true">✕</span><small aria-hidden="true">Cancel</small></button></div></div>`);
      E.panel.querySelector('.b3-go').addEventListener('click', bathScrub);
      E.panel.querySelector('.b3-x').addEventListener('click', cancelBath);
    }
    function bathScrub() {
      E.stage.classList.add('bathing'); E.sponge.hidden = false;
      const b = stageBox(); E.sponge.style.left = (b.width * 0.15) + 'px'; E.sponge.style.top = (b.height * 0.55) + 'px';
      panel(`<span class="msg"></span><span class="pp-bar"><i></i></span><div class="b3"><button type="button" class="ghost scr">${{ sponge: 'Scrub', brush: 'Brush', scoop: 'Sprinkle' }[HY.tool]}</button><button type="button" class="cta rinse" disabled>${HY.step2}</button><button type="button" class="icon-btn b3-x" aria-label="Cancel"><span class="xx" aria-hidden="true">✕</span><small aria-hidden="true">Cancel</small></button></div>`);
      E.panel.querySelector('.scr').addEventListener('click', scrubBtn);
      E.panel.querySelector('.rinse').addEventListener('click', rinse);
      E.panel.querySelector('.b3-x').addEventListener('click', cancelBath);
      bathFrame('wet');      // 75단계: 고양이·햄스터·토끼도 단계마다 그림
      updFoam(); E.tickled = false; say(HY.part === 'sand' ? '데굴데굴!' : HY.part === 'powder' ? '보송보송!' : '보글보글!', 1400);
    }
    function updFoam() { if (!E.panel.querySelector('.pp-bar')) return; E.panel.querySelector('.pp-bar i').style.width = foam + '%'; E.panel.querySelector('.rinse').disabled = foam < 100; E.panel.querySelector('.msg').textContent = foam < 100 ? `${HY.rub} ${name()}.` : HY.ready; }
    function scrub(e) {
      if (mode !== 'bath' || foam >= 100 || E.sponge.hidden) return;
      const d = E.dog.getBoundingClientRect();
      const fx = e ? Math.max(0.15, Math.min(0.85, (e.clientX - d.left) / d.width)) : 0.3 + Math.random() * 0.4;
      const fy = e ? Math.max(0.2, Math.min(0.8, (e.clientY - d.top) / d.height)) : 0.35 + Math.random() * 0.3;
      const ux = face > 0 ? fx : 1 - fx;                       // 펫이 뒤돌아 있어도 문지른 자리에
      const small = HY.part === 'sand' ? 0.45 : HY.part === 'powder' ? 0.8 : 1;
      for (let i = 0; i < (HY.part === 'sand' ? 4 : 2); i++) { const f = h('span', 'foam ' + HY.part), sz = (10 + Math.random() * 14) * small; f.style.cssText = `left:${(ux * 100 + (Math.random() - 0.5) * 12).toFixed(1)}%;top:${(fy * 100 + (Math.random() - 0.5) * 10).toFixed(1)}%;width:${sz}px;height:${sz}px`; E.foam.appendChild(f); }
      foam = Math.min(100, foam + 5); updFoam(); if (E.bfOn) bathFrame(foam >= 70 ? 'scrub' : foam >= 30 ? 'foam' : 'wet');
      if (foam >= 50 && !E.tickled) { E.tickled = true; say(HY.tickle, 1400); }
      if (!E.scrubAt || performance.now() - E.scrubAt > 700) { E.scrubAt = performance.now(); Sound.clip(HY.part === 'foam' ? 'scrub' : 'rustle', { gain: 0.45 }); if (HY.part === 'foam') Sound.bubbles(2); }
      feel(['bliss'], 800);
    }
    function scrubBtn() { for (let i = 0; i < 4; i++) scrub(null); }
    async function rinse() {
      if (mode !== 'bath' || foam < 100) return;
      mode = 'rinse'; E.sponge.hidden = true; const run = E.bathRun = { off: false }, gone = () => run.off || E.bathRun !== run;      // 161단계: 끝날 때까지 ✕로 취소 가능
      E.panel.querySelectorAll('.scr, .rinse').forEach((x) => { x.disabled = true; }); { const m = E.panel.querySelector('.msg'); if (m) m.textContent = HY.step2 + '…'; }
      if (HY.water) {          // 강아지: 물로 헹구고 털기
        E.shower.classList.add('on'); Sound.clip('pour_water', { gain: 0.7 }); Sound.clip('splash', { gain: 0.7, delay: 0.5 });
        await L.wait(1300); if (gone()) return; E.foam.classList.add('fade'); await L.wait(500); if (gone()) return;
        E.shower.classList.remove('on'); E.foam.replaceChildren(); E.foam.classList.remove('fade');
        E.hop.classList.add('shake'); Sound.swish();
        const p = headXY(); for (let i = 0; i < 10; i++) { const a = Math.random() * Math.PI * 2; particle(p.x - (face * 30), p.y + 30, '<i class="drop"></i>', 'drip', Math.cos(a) * 70, Math.sin(a) * 50 - 10, 650); }
        await L.wait(760); if (gone()) return; E.hop.classList.remove('shake');
      } else {                 // 고양이·토끼: 닦아 내기 / 햄스터: 몸을 털어 모래 털기 (물 없음)
        if (E.bfOn) bathFrame('rinse');
        E.hop.classList.add('shake'); Sound.swish(); E.foam.classList.add('dust-off');
        await L.wait(800); if (gone()) return; if (E.bfOn) bathFrame(CLIP && CLIP.seq.towel ? 'towel' : 'rinse');
        if (E.bfOn && CLIP && CLIP.seq.dry) { await L.wait(700); if (gone()) return; bathFrame('dry'); }      // 80단계: 수건 다음 '완전히 마른' 그림 (모래 목욕 햄스터는 모래 털어낸 깨끗한 모습) E.hop.classList.remove('shake'); E.foam.replaceChildren(); E.foam.classList.remove('dust-off');
        const p = headXY(); for (let i = 0; i < 6; i++) particle(p.x + (Math.random() - 0.5) * 60, p.y + 10 + Math.random() * 30, '✦', 'spark', 0, -40, 700);
        await L.wait(400); if (gone()) return;
      }
      E.bathRun = null; E.panel.querySelectorAll('.b3-x').forEach((x) => { x.disabled = true; });
      const r = Pet.care('clean', opId('bath'));
      if (E.bfOn) { await L.wait(500); bathFrame(null); }
      mode = null; E.stage.classList.remove('bathing'); closePanel();
      if (r.ok) plus(`+${r.gain} ${HY.done}`, 'clean'); else refuse(r, 'clean', SP.shampoo);
      feel(['happy'], 1200); Voice.bark(D().breed); hud(); lock(false);
      const vw = Pet.view();
      if (r.ok && vw.roomClean < vw.petClean - 0.5) note('Your room still needs cleaning. <button type="button" class="tclean">Clean Room</button>', 5000);
      else if (r.ok) say(pick(LINES.done.clean), 2400);
      const tc = E.msg.querySelector('.tclean'); if (tc) tc.addEventListener('click', () => { if (!busy) startClean(); });
    }
    /* ── 강아지 목욕 3단계: Scrub(손바닥으로 문질러 거품) → Rinse(샤워기로 헹굼) → Dry(드라이기로 말림).
       도구는 누른 채 움직여서 씀. 순서대로만 진행. 다 말리면 반짝반짝 + 몸 청결도 +35 (물품 1개는 끝났을 때 한 번만) ── */
    const B3_ORDER = ['scrub', 'rinse', 'dry'], B3_NAME = { scrub: 'Scrub', rinse: 'Rinse', dry: 'Dry' };
    let B3 = null;
    const b3Chip = (k) => E.panel.querySelector(`.b3-step[data-s="${k}"]`);
    const b3Zone = () => { const b = stageBox(), d = E.dog.getBoundingClientRect(); return { l: d.left - b.left, t: d.top - b.top, w: d.width, h: d.height }; };
    function bath3Start() {
      lock(true); mode = 'bath3'; E.pop.hidden = true;
      B3 = { step: '', prog: { scrub: 0, rinse: 0, dry: 0 }, down: false, last: null, loop: null, acc: 0, ticks: 0, foam0: 0, wet: 0, wetT: 0, drops: [], done: false, x: 0, y: 0 };
      E.stage.classList.add('bathing'); E.room.classList.add('bath3');
      E.tool = h('div', 'b3-tool'); E.tool.hidden = true; E.stage.appendChild(E.tool);
      panel(`<div class="b3-steps" role="group" aria-label="Bath steps">${B3_ORDER.map((k, i) => `<button type="button" class="b3-step${i ? '' : ' next'}" data-s="${k}" ${i ? 'disabled' : ''}><span class="ic">${B3_TOOL[k]}</span><b>${B3_NAME[k]}</b><span class="pg"><i></i></span><span class="ck">${CHECK_IC}</span></button>`).join('')}<button type="button" class="icon-btn b3-x" aria-label="Cancel bath"><span class="xx" aria-hidden="true">✕</span><small aria-hidden="true">Cancel</small></button></div>`);
      E.panel.querySelectorAll('.b3-step').forEach((c) => c.addEventListener('click', () => bath3Step(c.dataset.s)));
      E.panel.querySelector('.b3-x').addEventListener('click', bath3Cancel);
      B3.iv = setInterval(b3Tick, 80);
    }
    /* 46단계: 목욕 단계 그림이 있는 펫(요키·잭 러셀) — 젖음 → 거품 → 문지르기 반응 → 헹굼 → 수건 → 보송. 그림에 거품이 있으므로 앱의 거품 층은 숨김(두 겹 방지) */
    function sleepFrame(on) {                                          // 46단계: 밤에는 시트의 잠자는 그림 — 깨면 원래대로 · 157단계: 엎드렸다가(lie2) 웅크려 숨쉬기(공 없는 새 그림)
      const q = CLIP && CLIP.seq.sleep;
      if (!on || E.bedGo || E.bedWait || !q || !clipReady || !E.clip || E.bfOn || E.wfOn || clipOn) { if (E.slOn) { E.slOn = false; clearInterval(E.slT); E.clip.hidden = true; E.spr.style.visibility = ''; } if (E.dog) E.dog.classList.remove('zzin', 'slpic'); return; }
      if (E.slOn) return;
      E.slOn = true; let i = 1, lie = CLIP.seq.lie2 ? CLIP.seq.lie2[0] : null; const show = () => { let f; if (lie != null) { f = lie; lie = null; } else { f = q[Math.min(q.length - 1, i)]; i = i >= q.length - 1 ? 1 : i + 1; } E.clip.style.backgroundPosition = `${(f % CLIP.cols) / Math.max(1, CLIP.cols - 1) * 100}% ${Math.floor(f / CLIP.cols) / Math.max(1, CLIP.rows - 1) * 100}%`; };
      show(); E.clip.hidden = false; E.spr.style.visibility = 'hidden'; clearInterval(E.slT); E.slT = setInterval(show, (CLIP.ms && CLIP.ms.sleep) || 900); window.__sleepFrame = 1;
      E.dog.classList.add('slpic'); E.dog.classList.toggle('zzin', !!(CLIP.zzIn && CLIP.zzIn.sleep));      // 77단계: slpic = 눈 감은 잠 그림이 보이는 중 (이때만 Zzz) · 71단계: 잠 그림에 Z가 그려져 있으면 떠다니는 Zzz는 숨김 (겹치지 않게)
    }
    function bathFrame(name) {
      const f = name && CLIP && CLIP.seq[name] ? CLIP.seq[name][0] : null;
      if (f == null || !clipReady || !E.clip) { if (E.bfOn) { E.bfOn = ''; E.clip.hidden = true; E.spr.style.visibility = ''; E.stage.classList.remove('fbath'); } return false; }
      if (E.bfOn === name) return true;
      E.bfOn = name; E.clip.style.backgroundPosition = `${(f % CLIP.cols) / Math.max(1, CLIP.cols - 1) * 100}% ${Math.floor(f / CLIP.cols) / Math.max(1, CLIP.rows - 1) * 100}%`;
      E.clip.hidden = false; E.spr.style.visibility = 'hidden'; E.stage.classList.add('fbath'); window.__bathFrame = name; return true;
    }
    function bath3Step(k) {
      if (!B3 || B3.done || B3.step === k || B3.prog[k] >= 100) return;
      const i = B3_ORDER.indexOf(k); if (i > 0 && B3.prog[B3_ORDER[i - 1]] < 100) return;      // 순서를 건너뛸 수 없음
      b3Loop(false); Sound.tap(); B3.step = k; B3.down = false; B3.last = null;
      E.panel.querySelectorAll('.b3-step').forEach((c) => { c.classList.toggle('on', c.dataset.s === k); c.classList.remove('next'); });
      if (k === 'rinse') B3.foam0 = E.foam.children.length;
      bathFrame(k === 'scrub' ? 'wet' : k === 'rinse' ? 'rinse' : 'towel');
      const b = stageBox(), z = b3Zone(), cx = z.l + z.w / 2, cy = z.t + z.h / 2;
      const to = { scrub: [cx - z.w * 0.6, cy], rinse: [cx + z.w * 0.28, z.t - 46], dry: [cx - z.w * 0.8, cy - z.h * 0.12] }[k];
      E.tool.className = 'b3-tool ' + k; E.tool.innerHTML = B3_TOOL[k] + (k === 'rinse' ? '<span class="b3-water"></span>' : ''); E.tool.hidden = false;
      B3.x = k === 'rinse' ? b.width + 80 : -80; B3.y = to[1]; b3Place(); void E.tool.offsetWidth;   // 화면 옆에서 부드럽게 들어옴
      E.tool.classList.add('glide'); B3.x = Math.max(34, Math.min(b.width - 34, to[0])); b3Place();
      setTimeout(() => { if (E && E.tool) E.tool.classList.remove('glide'); }, 420);
    }
    function b3Place() {
      E.tool.style.left = B3.x.toFixed(1) + 'px'; E.tool.style.top = B3.y.toFixed(1) + 'px';
      if (B3.step === 'dry') { const z = b3Zone(); E.tool.classList.toggle('flip', B3.x > z.l + z.w / 2); }   // 드라이기는 펫 쪽을 향함
    }
    function b3Prog(k, val) {
      if (!B3) return;
      const was = B3.prog[k]; B3.prog[k] = Math.max(was, Math.min(100, val));
      if (k === 'scrub' && E.bfOn) bathFrame(B3.prog.scrub >= 70 ? 'scrub' : B3.prog.scrub >= 30 ? 'foam' : 'wet');
      const c = b3Chip(k); if (c) c.querySelector('.pg i').style.width = B3.prog[k].toFixed(0) + '%';
      if (B3.prog[k] < 100 || was >= 100) return;
      if (c) { c.classList.add('done'); c.classList.remove('on'); }
      b3Loop(false); B3.down = false; E.tool.classList.remove('held');
      const nx = B3_ORDER[B3_ORDER.indexOf(k) + 1];
      if (!nx) { bath3Finish(); return; }
      Sound.chime(); const n = b3Chip(nx); if (n) { n.disabled = false; n.classList.add('next'); }
      say(k === 'scrub' ? '보글보글!' : '아이 깨끗해!', 1400);
    }
    function b3Loop(on) {
      if (!B3) return;
      if (on && !B3.loop && B3.down && !B3.done && B3.step !== 'scrub') B3.loop = Sound.loop(B3.step === 'rinse' ? 'shower' : 'dryer') || { stop() {} };
      if (!on && B3.loop) { B3.loop.stop(); B3.loop = null; }
      if (!on) E.hop.classList.remove('blown');
    }
    function b3Wet(w) {            // 젖은 정도 0~1: 털 색이 조금 어두워지고 물방울이 맺힘
      B3.wet = w; E.dog.style.setProperty('--wet', w.toFixed(2)); E.dog.classList.toggle('wet', w > 0.02);
      const want = Math.round(7 * w);
      while (B3.drops.length < want) { const d = h('span', 'wetdrop'); d.dataset.w = '1'; d.style.cssText = `left:${(18 + Math.random() * 64).toFixed(0)}%;top:${(28 + Math.random() * 50).toFixed(0)}%;animation-delay:${(-Math.random()).toFixed(2)}s`; E.foam.appendChild(d); B3.drops.push(d); }
      while (B3.drops.length > want) B3.drops.pop().remove();
    }
    function b3Move(p, first) {
      if (!B3 || !B3.step || B3.done) return;
      const b = stageBox(), prev = B3.last, dist = first || !prev ? 0 : Math.hypot(p.x - prev.x, p.y - prev.y); B3.last = p;
      B3.x = Math.max(8, Math.min(b.width - 8, p.x)); B3.y = p.y - (B3.step === 'rinse' ? 64 : B3.step === 'dry' ? 16 : 0);   // 도구가 손가락에 가려지지 않게
      b3Place();
      if (B3.step === 'scrub') { if (dist > 0) b3Scrub(dist); } else b3Loop(true);
    }
    const SCRUB_MS = 3200;                                              // 160단계: 적어도 3.2초는 문질러야 거품 단계가 끝남 (예전보다 약 2초 더)
    function b3Scrub(dist) {
      const z = b3Zone(), fx = (B3.x - z.l) / z.w, fy = (B3.y - z.t) / z.h;
      if (fx < -0.04 || fx > 1.04 || fy < 0 || fy > 1.04) return;               // 몸 위에서만 (넉넉하게)
      { const t0 = performance.now(); if (B3.rubT) B3.rubMs = (B3.rubMs || 0) + Math.min(120, t0 - B3.rubT); B3.rubT = t0; }      // 160단계: 실제로 문지른 시간 (멈춘 시간은 안 셈)
      B3.acc += dist;
      while (B3.acc >= 12 && B3.prog.scrub < 100) {
        B3.acc -= 12; B3.ticks++;
        const cx = Math.max(0.16, Math.min(0.84, fx)), cy = Math.max(0.22, Math.min(0.84, fy)), ux = face > 0 ? cx : 1 - cx;
        if (E.foam.children.length < 90) for (let i = 0; i < 2; i++) { const f = h('span', 'foam foam3'), sz = Math.round(12 + Math.random() * 16); f.style.cssText = `left:${(ux * 100 + (Math.random() - 0.5) * 14).toFixed(1)}%;top:${(cy * 100 + (Math.random() - 0.5) * 12).toFixed(1)}%;width:${sz}px;height:${sz}px`; E.foam.appendChild(f); }
        if (B3.ticks % 3 === 0) particle(B3.x + (Math.random() - 0.5) * 30, B3.y - 8, '<i class="bub"></i>', 'bubp', (Math.random() - 0.5) * 50, -36 - Math.random() * 30, 700);   // 떠올랐다가 톡 터지는 거품
        b3Prog('scrub', Math.min(B3.prog.scrub + 100 / 30, (B3.rubMs || 0) / SCRUB_MS * 100));      // 160단계: 거품 문지르기 = 거리 + 최소 시간 (2초 더)
        if (!B3) return;
      }
      const t = performance.now();
      if (!B3.sAt || t - B3.sAt > 650) { B3.sAt = t; Sound.clip('scrub', { gain: 0.45 }); Sound.bubbles(2); }
      feel(['bliss'], 800);
    }
    function b3Tick() {
      if (!B3 || !B3.down || B3.done || !E.tool || E.tool.hidden || !L.alive) return;
      const z = b3Zone();
      if (B3.step === 'rinse' && B3.prog.rinse < 100) {
        const im = E.tool.querySelector('.b3-shower'), rc = im && im.getBoundingClientRect(), b0 = stageBox();      // 229단계: 실제 그림 위치의 분사구 (무대 좌표)
        const nx = rc && rc.width ? rc.left + SHOWER.c[0] * rc.width - b0.left : B3.x - 5, ny = rc && rc.width ? rc.top + SHOWER.c[1] * rc.height - b0.top : B3.y + 22;
        const nz = rc && rc.width ? SHOWER.nozzles.map(([u, v]) => [rc.left + u * rc.width - b0.left, rc.top + v * rc.height - b0.top]) : [[nx, ny]];
        for (let i = 0; i < 2; i++) { const q = nz[Math.floor(Math.random() * nz.length)]; particle(q[0] + (Math.random() - 0.5) * 6, q[1] + 60 + Math.random() * 60, '<i class="drop"></i>', 'drip', (Math.random() - 0.5) * 10, 40, 400); }
        if (nx < z.l - 12 || nx > z.l + z.w + 12 || ny > z.t + z.h * 0.85) return;
        const b = stageBox(); let left = 0;
        const wash = (f) => { f.dataset.w = '1'; f.classList.add('wash'); setTimeout(() => f.remove(), 520); };
        [...E.foam.children].forEach((f) => { if (f.dataset.w) return; const r = f.getBoundingClientRect(); if (Math.abs(r.left - b.left + r.width / 2 - nx) < 40) wash(f); else left++; });
        if (left <= 4) { [...E.foam.children].forEach((f) => { if (!f.dataset.w) wash(f); }); left = 0; }
        B3.wetT++;
        b3Wet(Math.max(B3.wet, Math.min(1, B3.wetT / 12)));
        if (!B3.spl || performance.now() - B3.spl > 900) { B3.spl = performance.now(); Sound.clip('splash', { gain: 0.3 }); }
        b3Prog('rinse', Math.min(100 * (1 - left / Math.max(1, B3.foam0)), B3.wetT / 20 * 100));   // 거품을 다 씻고 물도 충분히
      } else if (B3.step === 'dry' && B3.prog.dry < 100) {
        const dir = E.tool.classList.contains('flip') ? -1 : 1, nx = B3.x + dir * 32, ny = B3.y - 8;
        particle(nx, ny + (Math.random() - 0.5) * 18, '<i class="wind"></i>', 'windp', dir * 96, (Math.random() - 0.5) * 22, 340);
        const gap = (z.l + z.w / 2 - nx) * dir;
        if (gap < -z.w * 0.35 || gap > z.w * 0.5 + 160 || ny < z.t - 40 || ny > z.t + z.h + 16) { E.hop.classList.remove('blown'); return; }
        E.hop.classList.add('blown');
        b3Wet(1 - Math.min(100, B3.prog.dry + 100 / 34) / 100);
        b3Prog('dry', B3.prog.dry + 100 / 34);                   // 약 3초
      }
    }
    function wireBath3() {
      const pos = (e) => { const b = stageBox(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
      L.on(E.room, 'pointerdown', (e) => {
        if (mode !== 'bath3' || !B3 || !B3.step || B3.done || B3.prog[B3.step] >= 100 || e.target.closest('.pr-panel, .pr-hud')) return;
        B3.down = true; B3.pid = e.pointerId; try { E.room.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
        e.preventDefault(); E.tool.classList.remove('glide'); E.tool.classList.add('held'); b3Move(pos(e), true);
      });
      L.on(E.room, 'pointermove', (e) => { if (B3 && B3.down && e.pointerId === B3.pid) b3Move(pos(e)); });
      const up = (e) => { if (B3 && B3.down && e.pointerId === B3.pid) { B3.down = false; if (E.tool) E.tool.classList.remove('held'); b3Loop(false); } };
      L.on(E.room, 'pointerup', up); L.on(E.room, 'pointercancel', up);
    }
    function bath3Close() {
      if (B3) { clearInterval(B3.iv); if (B3.loop) B3.loop.stop(); B3.drops.forEach((d) => d.remove()); }
      B3 = null; mode = null; bathFrame(null);
      if (E.tool) { E.tool.remove(); E.tool = null; }
      E.stage.classList.remove('bathing'); E.room.classList.remove('bath3'); E.hop.classList.remove('blown', 'fluff');
      E.dog.classList.remove('wet'); E.dog.style.removeProperty('--wet'); closePanel();
    }
    async function bath3Finish() {
      if (!B3 || B3.done) return;
      const me = B3, gone = () => B3 !== me || me.off;
      B3.done = true; b3Loop(false); clearInterval(B3.iv); E.tool.hidden = true; b3Wet(0); E.foam.replaceChildren(); if (E.bfOn) bathFrame('dry');
      E.hop.classList.add('fluff'); feel(['happy', 'wag'], 1800);
      const z = b3Zone();
      for (let k = 0; k < 3; k++) {                                  // 별 반짝이 여러 번 + 반짝반짝 소리
        Sound.twinkle();
        for (let i = 0; i < 5; i++) particle(z.l + Math.random() * z.w, z.t + Math.random() * z.h * 0.85, '✦', 'spark big', 0, -26, 760);
        await L.wait(340); if (gone()) return;
      }
      B3.paid = true; E.panel.querySelectorAll('.b3-x').forEach((x) => { x.disabled = true; });
      const r = Pet.care('clean', opId('bath'));
      bath3Close();
      if (r.ok) plus(`+${r.gain}`, 'clean'); else refuse(r, 'clean', SP.shampoo);
      Voice.bark(D().breed); hud(); lock(false);
      if (r.ok) say(pick(LINES.done.clean), 2200);
    }
    function bath3Cancel() { if (!B3 || B3.paid) return; B3.off = true; E.foam.replaceChildren(); bath3Close(); lock(false); window.__bathCancel = (window.__bathCancel || 0) + 1; note(keptMsg()); hud(); }
    const keptMsg = () => `${HY.cancel} No ${SP.shampoo} used. You still have ${Pet.S.inv.shampoo}.`;      // 161단계: 취소 = 물품을 쓰지 않음
    function cancelBath() {
      if ((mode !== 'bath' && mode !== 'rinse') || (mode === 'rinse' && !E.bathRun)) return;      // 결과를 저장한 뒤에는 취소 없음
      if (E.bathRun) E.bathRun.off = true; E.bathRun = null;
      bathFrame(null); mode = null; foam = 0; E.sponge.hidden = true; E.foam.replaceChildren(); E.foam.classList.remove('fade', 'dust-off');
      E.shower.classList.remove('on'); E.hop.classList.remove('shake'); E.stage.classList.remove('bathing'); closePanel(); lock(false);
      window.__bathCancel = (window.__bathCancel || 0) + 1; note(keptMsg()); hud();
    }
    function wireSponge() {
      let sp = null;
      E.sponge.addEventListener('pointerdown', (e) => { if (mode !== 'bath') return; sp = { id: e.pointerId }; try { E.sponge.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ } e.preventDefault(); E.sponge.classList.add('held'); });
      E.sponge.addEventListener('pointermove', (e) => {
        if (!sp || e.pointerId !== sp.id) return;
        const b = stageBox(); E.sponge.style.left = (e.clientX - b.left) + 'px'; E.sponge.style.top = (e.clientY - b.top) + 'px';
        const d = E.dog.getBoundingClientRect();
        if (e.clientX > d.left + d.width * 0.12 && e.clientX < d.right - d.width * 0.12 && e.clientY > d.top + d.height * 0.15 && e.clientY < d.bottom - d.height * 0.1) { E.spAcc = (E.spAcc || 0) + 1; if (E.spAcc % 3 === 0) scrub(e); }
      });
      const end = () => { sp = null; E.sponge.classList.remove('held'); };
      E.sponge.addEventListener('pointerup', end); E.sponge.addEventListener('pointercancel', end);
    }

    /* ── 방 청소 (36단계: 직접 하는 2단계) ──
       ① 청소기가 날아와 놓임 → 손가락으로 끌고 다니며 바닥 먼지·오줌·똥을 빨아들임 (청소기는 손가락을 따라감, 끄는 동안만 소리)
       ② 다 치우면 청소기는 날아가고 먼지떨이가 날아옴 → 벽에 붙은 먼지 뭉치를 문질러 털어 냄
       ③ 벽까지 끝나면 한 사이클 완료 → 방 청결도 100. ✕로 그만두면 그때까지 치운 먼지만 반영 */
    let CL = null;
    const fly = (el, from, ms) => el.animate([{ transform: `translate(${from[0]}px,${from[1]}px) rotate(${from[2]}deg)`, opacity: 0.2 }, { transform: 'none', opacity: 1, offset: 0.7 }, { transform: 'translateY(-10px) rotate(4deg)', offset: 0.85 }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.3,.6,.4,1)', composite: 'add' });
    async function startClean() {
      const vw = Pet.view(); if (!vw || vw.status !== 'home' || mode) return;
      const floor = () => [...E.dust.children, ...(E.mess ? E.mess.children : [])].filter((el) => !el.dataset.gone);
      if (!floor().length && !walls().length && vw.roomClean >= 99.5) { note('The room is already clean.'); Sound.error(); return; }
      lock(true); mode = 'clean'; E.stage.classList.add('cleaning'); E.pop.hidden = true;
      const life = L, b = stageBox(), z = RM.zones[0];
      const me = CL = { step: 'vac', ptr: null, snap: Pet.cleanSnap(), n0: floor().length, w0: walls().length };      // 161단계: 시작 모습을 찍어 둠 (✕ = 그대로 되돌리기)
      const on = () => mode === 'clean' && CL === me && life.alive;
      /* 두 도구: 청소기(바닥 먼지·오줌·똥) · 먼지떨이(벽 먼지). 아래 칩을 눌러 언제든 바꿔 씀. 한 도구의 몫을 다 치우면 남은 쪽으로 저절로 넘어감 */
      CL.step = floor().length || !walls().length ? 'vac' : 'dust';
      vac = { x: b.width * 0.5, y: b.height * (z[1] + z[3]) / 2, auto: false, sucking: 0, n: 0 };
      CL.du = h('div', 'pr-duster', actPic(actId(PID), 1, 3, true)); CL.du.hidden = true; E.stage.appendChild(CL.du);
      clPanel(); clProg(); toolIn(CL.step);
      while (on()) {
        const f = Pet.view().roomLeft > 0 ? floor().length : 0, w = walls().length;
        if (!f && !w) break;
        if (!CL.swap) { if (CL.step === 'vac' && !f) await toolTo('dust'); else if (CL.step === 'dust' && !w) await toolTo('vac'); }
        clProg(); await life.wait(160);
      }
      if (!on()) return;
      clProg(); CL.paid = true; CL.swap = true; CL.ptr = null;      // 여기부터는 취소 없음 (바닥·벽 먼지까지 다 끝남)
      E.panel.querySelectorAll('.b3-x').forEach((x) => { x.disabled = true; });
      await life.wait(300); if (!on()) return;
      await toolOut(CL.step); if (mode !== 'clean' || CL !== me) return;
      const done = Pet.cleanCycle(opId('cycle'));                 // 한 사이클 완료 → 청결도 100 (실제로 오른 만큼만 표시)
      if (done.ok && done.gain > 0) { const sb = stageBox(); particle(sb.width / 2, sb.height * 0.4, `<b>+${done.gain}</b>`, 'txt clean', 0, -36, 1100); Sound.sparkle && Sound.sparkle(); }
      window.__cleanDone = (window.__cleanDone || 0) + 1;
      endClean();
    }
    /* 청소 도구 꺼내기·넣기·바꾸기 */
    const floorEls = () => [...E.dust.children, ...(E.mess ? E.mess.children : [])].filter((el) => !el.dataset.gone);
    const walls = () => [...E.wdl.children].filter((el) => !el.dataset.gone);
    function toolIn(k) {
      const b = stageBox();
      if (k === 'vac') {
        E.vac.getAnimations().forEach((a) => a.cancel()); E.vac.style.transition = ''; E.vac.classList.remove('flip'); E.vac.hidden = false; placeVac();
        fly(E.vac, [b.width * 0.6, -b.height * 0.7, -200], 650); L.later(() => Sound.bounce && Sound.bounce(0.6), 460); hint(E.vac);
      } else {
        const du = CL.du, w = walls(), w0 = w[Math.floor(Math.random() * w.length)];
        du.getAnimations().forEach((a) => a.cancel()); du.hidden = false; CL.duOn = false;
        CL.dx = w0 ? b.width * parseFloat(w0.style.left) / 100 + 34 : b.width * 0.5; CL.dy = w0 ? b.height * parseFloat(w0.style.top) / 100 + 30 : b.height * 0.42;      // 55단계: 벽 먼지 옆에 놓임
        du.style.left = CL.dx + 'px'; du.style.top = CL.dy + 'px';
        CL.lp = null; fly(du, [-b.width * 0.55, -b.height * 0.4, 220], 600); L.later(() => Sound.swish && Sound.swish(), 380); hint(du);
      }
    }
    async function toolOut(k) {
      const el = k === 'vac' ? E.vac : CL && CL.du, b = stageBox(); if (!el) return;
      vacOn(false);
      el.animate([{ transform: 'none' }, { transform: k === 'vac' ? `translate(${b.width}px,${-b.height * 0.6}px) rotate(220deg)` : `translate(${b.width}px,${-b.height * 0.5}px) rotate(200deg)` }], { duration: 470, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
      await L.wait(470); el.getAnimations().forEach((a) => a.cancel()); el.hidden = true;
    }
    async function toolTo(k) {
      const cl = CL; if (!cl || cl.swap || cl.paid || cl.step === k || mode !== 'clean') return;
      cl.swap = true; cl.ptr = null; cl.lx = null; cl.lp = null; E.stage.querySelectorAll('.cl-hint').forEach((x) => x.remove());
      await toolOut(cl.step); if (CL !== cl || mode !== 'clean' || !L.alive) return;
      cl.step = k; toolIn(k); cl.swap = false; clProg();
    }
    /* 벽 먼지 하나를 털어 냄: 사라지는 연출이 끝나면 방 청결도가 오름 (바닥 먼지와 같은 5점) */
    function wallOff(el) {
      const cl = CL; if (!cl) return; cl.wsuck = (cl.wsuck || 0) + 1;
      el.animate([{ opacity: 1, transform: 'translate(-50%,-50%)' }, { opacity: 0, transform: 'translate(-50%,-30%) scale(.5)' }], { duration: 360, fill: 'forwards' }).onfinish = () => {
        cl.wsuck--;
        const back = () => { el.getAnimations().forEach((a) => a.cancel()); el.removeAttribute('data-gone'); el.style.opacity = ''; delete el.dataset.rub; delete el.dataset.hit; };
        if (cl.off) { back(); return; }
        const res = Pet.cleanDust(+el.dataset.id, opId('dust'));
        if (res.ok) el.remove(); else { back(); if (res.why === 'capped') warn(`That's the cleaning limit for now (+35 every 6 hours). More at ${when(res.next)}.`, 5000); }
        hud(); clProg();
      };
    }
    function hint(el) {                                              // 손가락이 도구를 끌어 보이는 작은 안내 (글자 없음, 처음 만질 때 사라짐)
      E.stage.querySelectorAll('.cl-hint').forEach((x) => x.remove());
      const r = el.getBoundingClientRect(), b = stageBox(), hd = h('span', 'cl-hint', IC.pet);
      hd.style.left = (r.left - b.left + r.width * 0.55) + 'px'; hd.style.top = (r.top - b.top + r.height * 0.7) + 'px'; E.stage.appendChild(hd);
    }
    /* 끌기: 무대 어디를 눌러도 지금 도구가 손가락을 따라감 (청소기는 흡입구, 먼지떨이는 털 부분이 손가락 바로 위) */
    function wireClean() {
      const tool = () => (CL && CL.step === 'vac' ? E.vac : CL && CL.du);
      const move = (e) => {
        if (!CL || mode !== 'clean' || CL.swap || !CL.ptr || e.pointerId !== CL.ptr) return;
        const b = stageBox(), fx = e.clientX - b.left, fy = e.clientY - b.top;
        if (CL.step === 'vac') {
          const n0 = nozzle(); vac.x += fx - n0.x; vac.y += fy - 8 - n0.y; E.vac.classList.toggle('flip', fx < (CL.lx == null ? fx : CL.lx) - 2 ? true : fx > (CL.lx == null ? fx : CL.lx) + 2 ? false : E.vac.classList.contains('flip')); placeVac(); checkSuck();
        } else if (CL.du) {
          const lift = e.pointerType === 'touch' ? 34 : 6;                  // 55단계: 손가락에 가리지 않게 털 부분을 손끝 위로 (손잡이 쪽이 손가락 자리)
          const ow = CL.du.offsetWidth || 84, oh = CL.du.offsetHeight || 87;      // 움직임(transform)과 상관없는 크기로 바로 계산 → 날아오는 중에도 위치가 어긋나 쌓이지 않음
          if (!CL.duOn) { CL.duOn = true; CL.du.getAnimations().forEach((a) => a.cancel()); CL.du.style.transition = 'none'; }
          CL.dx = fx + ow / 2 - ow * 0.62; CL.dy = fy - lift + 14 - oh * 0.3; CL.du.style.left = CL.dx + 'px'; CL.du.style.top = CL.dy + 'px';
          const mv = CL.lp ? Math.hypot(fx - CL.lp[0], fy - CL.lp[1]) : 0; CL.lp = [fx, fy];
          CL.du.classList.add('dusting'); clearTimeout(CL.dt); CL.dt = setTimeout(() => CL && CL.du && CL.du.classList.remove('dusting'), 160);
          const rr = Math.max(30, b.width * 0.08);
          walls().forEach((w) => {
            const q = w.getBoundingClientRect(), wx = q.left - b.left + q.width / 2, wy = q.top - b.top + q.height / 2;
            const tx = fx, ty = fy - lift;                                 // 털 부분이 지나간 자리
            if (Math.hypot(wx - tx, wy - ty) < rr && mv >= 3) {
              w.dataset.rub = (+w.dataset.rub || 0) + Math.min(mv, 40); w.dataset.hit = Math.floor(+w.dataset.rub / 30);      // 실제로 문지른 거리 (가만히 누르기·톡 누르기로는 안 털림)
              if (+w.dataset.rub >= 180) { w.dataset.gone = '1'; Sound.swish && Sound.swish(); for (let i = 0; i < 7; i++) particle(wx + (Math.random() - 0.5) * 30, wy, '<i class="puff"></i>', 'puffp', (Math.random() - 0.5) * 90, -10 - Math.random() * 40, 620); wallOff(w); }
              else w.style.opacity = String(1 - +w.dataset.hit * 0.1);
            }
          });
        }
        CL.lx = fx;
      };
      E.stage.addEventListener('pointerdown', (e) => {
        if (!CL || mode !== 'clean' || CL.swap || e.target.closest('.cl-x, .pr-panel')) return;
        CL.hov = false; clearTimeout(CL.ht);
        CL.ptr = e.pointerId; try { E.stage.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
        E.stage.querySelectorAll('.cl-hint').forEach((x) => x.remove());
        if (CL.step === 'vac') { vacOn(true); E.vac.style.transition = 'none'; }
        e.preventDefault(); move(e);
      }, true);
      /* 300단계: PC(마우스)는 누르지 않고 움직이기만 해도 도구가 따라옴 (멈추면 0.4초 뒤 꺼짐) — 누르고 끌기도 그대로 */
      E.stage.addEventListener('pointermove', (e) => {
        if (CL && mode === 'clean' && !CL.swap && !CL.ptr && e.pointerType === 'mouse' && !e.buttons && !e.target.closest('.cl-x, .pr-panel')) {
          CL.ptr = e.pointerId; CL.hov = true; E.stage.querySelectorAll('.cl-hint').forEach((x) => x.remove());
          if (CL.step === 'vac') { vacOn(true); E.vac.style.transition = 'none'; }
        }
        move(e);
        if (CL && CL.hov) { clearTimeout(CL.ht); const cl = CL; CL.ht = setTimeout(() => { if (CL === cl && cl.hov) { cl.hov = false; cl.ptr = null; cl.lx = null; cl.lp = null; if (cl.step === 'vac') vacOn(false); } }, 400); }
      }, true);
      const up = (e) => { if (!CL || e.pointerId !== CL.ptr) return; CL.hov = false; clearTimeout(CL.ht); CL.ptr = null; CL.lx = null; CL.lp = null; if (CL.step === 'vac') vacOn(false); };
      E.stage.addEventListener('pointerup', up, true); E.stage.addEventListener('pointercancel', up, true);
    }
    function cleanPaint() { const vw = Pet.view(); if (!vw || !E.panel.querySelector('.pp-bar.rc')) return; E.panel.querySelector('.pp-bar.rc i').style.width = Math.round(vw.roomClean) + '%'; E.panel.querySelector('.msg').textContent = vw.dust ? `Room ${Math.round(vw.roomClean)} · Drag the vacuum over the dust.` : 'All clean! Tap Done.'; }
    function placeVac() { E.vac.style.left = vac.x + 'px'; E.vac.style.top = vac.y + 'px'; }
    function nozzle() { const b = stageBox(), r = E.vac.getBoundingClientRect(); return { x: r.left - b.left + r.width * 0.5, y: r.top - b.top + r.height * 0.88 }; }
    function vacOn(on) {
      if (on && !vacSound && mode === 'clean') vacSound = Sound.vacuum ? Sound.vacuum() : null;
      if (!on && vacSound) { vacSound.stop(); vacSound = null; }
      E.vac.classList.toggle('on', !!on);
    }
    function checkSuck() {
      if (!vac) return;
      const n = nozzle(), b = stageBox(), rr = Math.max(26, b.width * 0.07);
      if (E.mess) [...E.mess.children].forEach((el) => { if (el.dataset.gone) return; const r = el.getBoundingClientRect(); if (Math.hypot(r.left - b.left + r.width / 2 - n.x, r.top - b.top + r.height / 2 - n.y) < rr * 1.2) cleanMessEl(el, n); });
      [...E.dust.children].forEach((el) => {
        if (el.dataset.gone) return;
        const r = el.getBoundingClientRect(), cx = r.left - b.left + r.width / 2, cy = r.top - b.top + r.height / 2;
        if (Math.hypot(cx - n.x, cy - n.y) < rr) suck(el, n);
      });
    }
    function suck(el, n) {
      const vw = Pet.view();
      if (vw.roomLeft <= 0) { if (!vac.capSaid) { vac.capSaid = true; vacOn(false); warn(`That's the cleaning limit for now (+35 every 6 hours). More at ${when(vw.roomNext)}.`, 5000); } return; }
      el.dataset.gone = '1'; vac.sucking++; const cl = CL;
      const b = stageBox(), r = el.getBoundingClientRect(), dx = n.x - (r.left - b.left + r.width / 2), dy = n.y - (r.top - b.top + r.height / 2);
      el.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.15) rotate(160deg)`, opacity: 0.2 }], { duration: 320, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).onfinish = () => {
        if (vac) vac.sucking--;                       // 청소를 도중에 멈춘 뒤 끝난 연출일 수도 있음
        if (cl && cl.off) { el.removeAttribute('data-gone'); el.getAnimations().forEach((a) => a.cancel()); return; }      // 161단계: ✕로 취소한 청소 → 이 먼지도 그대로
        const res = Pet.cleanDust(+el.dataset.id, opId('dust'));
        if (res.ok) el.remove();
        else { el.removeAttribute('data-gone'); el.getAnimations().forEach((a) => a.cancel()); if (res.why === 'capped') { vacOn(false); warn(`That's the cleaning limit for now (+35 every 6 hours). More at ${when(res.next)}.`, 5000); } }
        hud(); cleanPaint();
      };
    }
    function endClean(quiet) {
      vacOn(false); mode = null; vac = null; E.vac.hidden = true; E.vac.getAnimations().forEach((x) => x.cancel()); E.stage.classList.remove('cleaning'); E.stage.querySelectorAll('.pr-duster, .cl-x, .cl-hint').forEach((x) => x.remove()); if (CL) clearTimeout(CL.dt); CL = null; closePanel(); lock(false);
      const vw = Pet.view(); hud();
      if (!quiet && vw && vw.dust === 0) { say('깨끗해!', 2000); feel(['happy', 'wag'], 1500); }
    }
    /* 161단계: 청소 아래 패널 — 단계 2개(청소기 · 먼지떨이)와 ✕. ✕ = 청소를 시작하기 전 모습으로 되돌림 (빨아들인 먼지·치운 오줌똥·오른 청결도 전부) */
    const clIc = (col) => { const aid = actId(PID), m = ACT_META[aid] && ACT_META[aid].c['1' + col]; return actPic(aid, 1, col, true, m ? (m[2] >= m[3] ? 34 : 34 * m[2] / m[3]) : 34); };      // 칩 그림 = 방 안 도구 그림(청소기 1,2 · 먼지털이 1,3) 그대로, 34칸 안에 맞춤
    function clPanel() {
      const chip = (k, ic, t) => `<span class="b3-step" data-s="${k}" aria-label="${t}"><span class="ic">${ic}</span><span class="pg"><i></i></span><span class="ck">${CHECK_IC}</span></span>`;
      panel(`<div class="b3-steps cl-steps" role="group" aria-label="Cleaning steps">${chip('vac', clIc(2), 'Vacuum')}${chip('dust', clIc(3), 'Dust')}<button type="button" class="icon-btn b3-x" aria-label="Cancel cleaning"><span class="xx" aria-hidden="true">✕</span><small aria-hidden="true">Cancel</small></button></div>`);
      E.panel.querySelector('.b3-x').addEventListener('click', (e) => { e.stopPropagation(); Sound.tap(); cancelClean(); });
      E.panel.querySelectorAll('.cl-steps .b3-step').forEach((c) => {      // 칩을 누르면 그 도구로 바꿈 (남은 먼지가 있는 도구만)
        c.setAttribute('role', 'button'); c.tabIndex = 0;
        c.addEventListener('click', (e) => { e.stopPropagation(); const k = c.dataset.s; if (!CL || CL.swap || CL.paid || k === CL.step || !(k === 'vac' ? floorEls().length : walls().length)) return; Sound.tap(); toolTo(k); });
      });
    }
    function clProg() {
      if (!CL) return;
      const c = (k) => E.panel.querySelector(`.cl-steps .b3-step[data-s="${k}"]`), v = c('vac'), d = c('dust'); if (!v || !d) return;
      const fl = floorEls().length, wl = walls().length, pc = (left, n0) => (n0 ? Math.max(0, Math.min(100, (1 - left / n0) * 100)) : 100);
      const pv = pc(fl, CL.n0), pd = pc(wl, CL.w0);
      v.style.display = CL.n0 || !CL.w0 ? '' : 'none'; d.style.display = CL.w0 ? '' : 'none';      // 치울 게 처음부터 없던 도구는 칩도 없음
      v.querySelector('.pg i').style.width = pv.toFixed(0) + '%'; d.querySelector('.pg i').style.width = pd.toFixed(0) + '%';
      v.classList.toggle('on', CL.step === 'vac'); v.classList.toggle('done', !fl);
      d.classList.toggle('on', CL.step === 'dust'); d.classList.remove('off'); d.classList.toggle('done', !wl);
    }
    function cancelClean() {
      if (!CL || mode !== 'clean' || CL.paid) return;
      const cl = CL; cl.off = true;
      E.dust.querySelectorAll('[data-gone]').forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.removeAttribute('data-gone'); });
      if (E.mess) E.mess.querySelectorAll('[data-gone]').forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.remove(); });
      E.wdl.querySelectorAll('.pr-wdust').forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.removeAttribute('data-gone'); el.style.opacity = ''; delete el.dataset.rub; delete el.dataset.hit; });
      const r = cl.snap ? Pet.cleanUndo(cl.snap) : { ok: false };
      endClean(true); dust(); hud();
      window.__cleanCancel = (window.__cleanCancel || 0) + 1;      // 확인용
      note(r.ok && (r.gained > 0 || r.mess > 0) ? 'Cleaning canceled. The room is back the way it was.' : 'Cleaning canceled.', 3200);
    }

    /* ── 장난감: 도구줄의 아이콘 하나 → 아래에서 올라오는 인벤토리 → 장난감을 끌어 방에 놓으면 놀이 시작 ──
       · 가진 장난감만 보임 (보유 기록 S.owned의 item ID 그대로). 다른 동물 전용은 흐리게, 끌 수 없음
       · 놀이를 끝까지 마쳤을 때만 등급만큼 애정도 ↑ (Basic +10 · Mid +25 · Premium +50). 여는 것·고르는 것·던지는 것만으로는 오르지 않음
       · 방 밖에 놓거나 취소하면 제자리로 돌아가고 아무 일도 없음. 쓸 때마다 코인이 들거나 없어지지 않음 */
    const toyGain = (id) => PetCore.toyGain(id, SP.id), toyTier = (id) => PetCore.tierOf(PetCore.ITEM[id], SP.id);
    const usable = it => canPlayToy(it, SP.id);
    function invPaint() {
      const S = Pet.S, cnt = (it) => S.inv[it.id] || 0, mine = PET_CONFIG.items.filter((it) => it.kind === 'toy' && S.inv[it.id] !== undefined && usable(it));      // 다른 동물 전용 장난감은 목록에서 아예 뺌 (동물을 바꾸면 그 동물이 쓸 수 있는 것만 보임)
      const list = E.inv.querySelector('.iv-list'), tip = E.inv.querySelector('.iv-tip');
      if (!mine.length) {
        tip.textContent = 'No toys yet.';
        list.innerHTML = '<button type="button" class="cta slim iv-shop">Pet Shop</button>';
        list.querySelector('.iv-shop').addEventListener('click', () => { Sound.tap(); invClose(); Shell.go(Shop, { tab: 'toys' }); });
        return;
      }
      tip.textContent = 'Drag a toy into the room.';
      list.innerHTML = mine.map((it) => { const ok = usable(it), t = toyTier(it.id), who = ok ? '' : (SPECIES[it.sp] || {}).label || '';
        const n = cnt(it), use = ok && n > 0;
        return `<button type="button" class="iv-it${ok ? '' : ' off'}${ok && !n ? ' zero' : ''}" data-id="${it.id}" data-n="${n}" ${use ? '' : 'aria-disabled="true"'} aria-label="${itemName(it)}, ${n} left, ${t.label}, Affection +${t.gain}${use ? '. Drag into the room to play' : ok ? '. None left: buy more in the Pet Shop' : `. For a ${who.toLowerCase()} only`}">
          <span class="art">${itemIc(it.id)}</span><i class="iv-n">×${n}</i><small class="tier ${t.id}">${t.tag}</small><span class="tag">${ok ? `${IC.love}+${t.gain}` : `${who} only`}</span></button>`; }).join('');
      list.querySelectorAll('.iv-it').forEach((b) => {
        if (b.classList.contains('off')) { b.addEventListener('click', () => { tip.textContent = b.querySelector('.tag').textContent + '.'; }); return; }
        if (b.classList.contains('zero')) { b.addEventListener('click', () => { Sound.tap(); invClose(); Shell.go(Shop, { tab: 'toys' }); }); return; }      // 0개: 쓸 수 없음 → 상점에서 다시 구매
        b.addEventListener('pointerdown', (e) => invGrab(b, e));
        b.addEventListener('click', (e) => {                              // 누르기만 하면 안내만. 키보드(Enter)로는 방 가운데에 놓음
          if (e.detail === 0 && !busy && !mode) { const sb = stageBox(); invClose(); playToy(b.dataset.id, { x: sb.width / 2, y: sb.height * FEETF - 40 }); return; }
          tip.textContent = 'Drag it up into the room.'; tip.classList.remove('nudge'); void tip.offsetWidth; tip.classList.add('nudge');
        });
      });
    }
    function invOpen() {
      if (!E.inv.hidden) { invClose(); return; }
      rubFlush(); palm(null);
      invPaint(); E.inv.hidden = false; E.shade.hidden = false; void E.inv.offsetWidth; E.inv.classList.add('open'); E.shade.classList.add('open');
    }
    function affClose() {      // 현관문 메뉴 닫기
      if (!E || !E.dm || E.dm.hidden) return;
      E.dm.hidden = true; E.door && E.door.setAttribute('aria-expanded', 'false');
      if (E.inv.hidden) { E.shade.classList.remove('open'); E.shade.hidden = true; }
    }
    function affMenu() { invOpen(); }      // 하트 단추 = 장난감 칸 (산책·피크닉은 현관문으로 옮김)
    function doorMenu() {      // 현관문을 누르면: 문 옆에 Walk · Picnic
      if (!E.dm.hidden) { affClose(); return; }
      rubFlush(); palm(null);
      const rr = E.room.getBoundingClientRect(), dr = E.door.getBoundingClientRect(), mw = 156;
      const left = Math.max(70, Math.min(rr.width - mw - 8, dr.left - rr.left + dr.width / 2 - mw / 2));
      E.dm.style.left = Math.round(left) + 'px'; E.dm.style.top = Math.round(Math.max(rr.top + 120, dr.top) - rr.top - 8) + 'px';
      E.dm.hidden = false; E.door.setAttribute('aria-expanded', 'true'); E.shade.hidden = false; void E.shade.offsetWidth; E.shade.classList.add('open');
    }
    function invClose() {
      affClose();
      if (E.inv.hidden) return;
      E.inv.classList.remove('open'); E.shade.classList.remove('open');
      const el = E.inv; clearTimeout(E.ivT); E.ivT = setTimeout(() => { if (!el.classList.contains('open')) { el.hidden = true; E.shade.hidden = true; } }, 240);
    }
    /* 장난감 그림을 누른 채 위로 끌면 꺼내짐 (옆으로 미는 것은 목록 넘기기). 손가락을 따라오는 그림은 패널이 닫히는 동안에도 끊기지 않음 */
    let drag = null;
    function invGrab(btn, e) {
      if (drag || busy || mode || D().status !== 'home' || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const id = btn.dataset.id, art = btn.querySelector('.art'), r0 = art.getBoundingClientRect();
      const d = drag = { id, pid: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, ghost: null, r0, touch: e.pointerType === 'touch' };
      btn.classList.add('f-press');
      const move = (ev) => {
        if (ev.pointerId !== d.pid) return;
        const dx = ev.clientX - d.x0, dy = ev.clientY - d.y0;
        if (!d.on) {
          if (Math.hypot(dx, dy) < 8) return;
          if (d.touch && Math.abs(dx) > Math.abs(dy) * 1.2) { end(ev, true); return; }      // 옆으로 = 목록 스크롤 → 꺼내기 아님
          d.on = true; btn.classList.remove('f-press'); d.ghost = h('span', 'iv-ghost', itemIc(id)); document.body.appendChild(d.ghost);
          d.ghost.style.width = r0.width + 'px'; d.ghost.style.height = r0.height + 'px'; btn.classList.add('out'); Sound.pop(); invClose();
        }
        ev.preventDefault();
        d.ghost.style.left = (ev.clientX - r0.width / 2) + 'px'; d.ghost.style.top = (ev.clientY - r0.height / 2 - (d.touch ? 26 : 0)) + 'px';   // 손가락에 가리지 않게 조금 위
        const sr = E.stage.getBoundingClientRect(), br = E.bar.getBoundingClientRect();
        d.over = ev.clientX >= sr.left && ev.clientX <= sr.right && ev.clientY >= sr.top && ev.clientY < br.top - 4;
        d.ghost.classList.toggle('ok', d.over);
        d.px = ev.clientX; d.py = ev.clientY - (d.touch ? 26 : 0);
      };
      const end = (ev, cancel) => {
        if (ev && ev.pointerId !== undefined && ev.pointerId !== d.pid) return;
        window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('pointercancel', cancelH, true); document.removeEventListener('visibilitychange', cancelH);
        drag = null; btn.classList.remove('out', 'f-press');
        if (!d.on) return;
        const g = d.ghost, sr = E.stage.getBoundingClientRect();
        if (!cancel && d.over && !busy && !mode && L.alive && D().status === 'home') { g.remove(); playToy(id, { x: d.px - sr.left, y: d.py - sr.top }); return; }
        const tb = E.btns.toys.getBoundingClientRect(), gr = g.getBoundingClientRect();      // 방 밖·취소: 제자리(장난감 아이콘)로 돌아감. 보상·차감 없음
        g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${tb.left + tb.width / 2 - gr.left - gr.width / 2}px,${tb.top + tb.height / 2 - gr.top - gr.height / 2}px) scale(.4)`, opacity: 0.2 }], { duration: 260, easing: 'ease-in' }).onfinish = () => g.remove();
        window.__toyCancel = (window.__toyCancel || 0) + 1;
      };
      const up = (ev) => end(ev, false), cancelH = (ev) => end(ev && ev.pointerId !== undefined ? ev : null, true);
      window.addEventListener('pointermove', move, { capture: true, passive: false }); window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', cancelH, true); document.addEventListener('visibilitychange', cancelH);
      E.dragEnd = () => end(null, true);
    }
    /* 놀이 한 번: (던지기 / 바닥에 놓기 / 레이저 점 조작) → 그 장난감의 놀이
       128단계: 애정도는 놀이가 시작되는 순간 한 번 지급하고 바로 저장 (던지기·놓기 = 방에 떨어뜨린 순간, 레이저 = 점을 처음 움직인 순간).
       고르기만 하거나 끌다가 취소한 것은 여기까지 오지 않음. 도중에 나가거나 새로고침해도 오른 값은 그대로, 끝나도 다시 주지 않음 */
    const MOUTH_TOYS = new Set(['ball','bone','dog.rope','toy-rubber-duck','toy-donut-squeaker',
      'toy-bungeoppang','ham.seed','rab.carrot']);
    /* trial round-06 (Dot): no open-mouth art for this age, so the toy sat in front of the face. The pet's own nose and
       upper lip (a copy of whatever cel is showing, cut to a small ellipse above the mouth) are drawn again over the toy
       every frame: the toy reads as held between the jaws. */
    function trialLip(room, life) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;      // rollout: every pet
      const lip = h('div', 'pt-lip'); lip.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:9;background-repeat:no-repeat;transform-origin:0 0';
      room.fx.append(lip); let raf = 0;
      const tick = () => {
        if (!life.alive || E !== room || !lip.isConnected) return;
        if (room.fx.lastElementChild !== lip) room.fx.append(lip);
        const clip = room.dog.querySelector('.pet-clip');
        const src = [clip, room.spr].find(e => e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).backgroundImage !== 'none');
        if (src && room.dog.dataset.playingToy) {
          // anchored on the mouth marker (it follows every body tilt): local mouth point -> on-screen mouth, same tilt and scale as the body
          const cs = getComputedStyle(src), r = src.getBoundingClientRect(), f = room.fx.getBoundingClientRect(), m = room.mouth.getBoundingClientRect();
          const w = src.offsetWidth, hh = src.offsetHeight, flip = new DOMMatrixReadOnly(getComputedStyle(room.flip).transform === 'none' ? undefined : getComputedStyle(room.flip).transform).a < 0, hm = new DOMMatrixReadOnly(getComputedStyle(room.hop).transform === 'none' ? undefined : getComputedStyle(room.hop).transform);
          const th = Math.atan2(hm.b, hm.a), k = r.width / (w * Math.abs(Math.cos(th)) + hh * Math.abs(Math.sin(th)));
          const lx = room.mouth.offsetLeft + room.mouth.offsetWidth / 2 - src.offsetLeft, ly = room.mouth.offsetTop + room.mouth.offsetHeight / 2 - src.offsetTop;      // rollout: the cel actually shown (other pets' clip box differs from the still's)
          const mxl = lx;      // the mouth marker sits inside the flip layer: unflipped art coords
          Object.assign(lip.style, {backgroundImage: cs.backgroundImage, backgroundSize: cs.backgroundSize, backgroundPosition: cs.backgroundPosition, filter: cs.filter, width: w + 'px', height: hh + 'px'});
          lip.style.transform = `translate(${m.left + m.width / 2 - f.left}px,${m.top + m.height / 2 - f.top}px) rotate(${flip ? -th : th}rad) scale(${flip ? -k : k},${k}) translate(${-mxl}px,${-ly}px)`;
          lip.style.clipPath = `ellipse(7.5% 5% at ${(mxl / w * 100).toFixed(2)}% ${((ly / hh - .005) * 100).toFixed(2)}%)`;
          lip.style.visibility = '';
        } else lip.style.visibility = 'hidden';
        raf = requestAnimationFrame(tick);
      };
      tick();
      return () => { cancelAnimationFrame(raf); lip.remove(); };
    }
    async function showToyMouth(room, life, id) {
      const point = motionLandmarks()?.openMouth;
      if (!point && MOUTH_TOYS.has(id)) return window.LPTrial?.on(PID) ? trialLip(room, life) : null;      // rollout round-01: young pets without open-mouth art other than maltese misplace the lip copy (eye pixels) -> previous look until each has a mouth anchor
      if (!point || !MOUTH_TOYS.has(id) || D()?.outfit) return null;
      const source = `assets/room-motion/muzzles/${PID}.webp`, im = new Image();
      const ready = new Promise(resolve => {
        im.onload = () => resolve(true);
        im.onerror = () => resolve(false);
      });
      im.src = source;
      if (!await Promise.race([ready, life.wait(650).then(() => false)]) || !life.alive || E !== room) return null;
      const {spr, mouth} = room, oldMouth = mouth.style.cssText;
      spr.style.setProperty('--lp-play-mouth-image', `url("${source}")`);
      spr.setAttribute('data-play-mouth', '');
      mouth.style.left = `${(spr.offsetLeft + point[0] * spr.offsetWidth) / (room.hop.offsetWidth || 1) * 100}%`;
      mouth.style.top = `${(spr.offsetTop + point[1] * spr.offsetHeight) / (room.hop.offsetHeight || 1) * 100}%`;
      const lipOff = trialLip(room, life);      // trial round-06: the upper lip over the toy here too (baby)
      return () => {
        lipOff?.();
        spr.removeAttribute('data-play-mouth');
        spr.style.removeProperty('--lp-play-mouth-image');
        mouth.style.cssText = oldMouth;
      };
    }
    /* Toy play uses the same collision-safe route as feeding, but all solid
       floor fixtures are obstacles (including bowls and cabinets). The larger
       clearance also leaves room for carrying a toy and the play body pose. */
    function toyRouteOptions(room,pw=dogW()) {
      const b=stageBox(),bar=room.bar?.getBoundingClientRect()?.top;
      const bottom=Math.min(b.height-4,Number.isFinite(bar)?bar-b.top-6:b.height-4);
      const blocks=furnEls().filter(el=>el.parentNode!==room.rug&&!el.classList.contains('lift')&&['floor','back','dish','cab'].includes(el.dataset.k))
        .map(el=>{const r=el.getBoundingClientRect(),foot=(+el.dataset.y||0)*b.height;
          const solid={l:r.left-b.left+r.width*.08,r:r.right-b.left-r.width*.08,t:foot-Math.max(12,r.height*.29),b:foot+7};
          return {l:solid.l-pw*.37-3,r:solid.r+pw*.37+3,t:solid.t-4,b:solid.b+4,id:el.dataset.id,solid,width:r.width,height:r.height,rect:{l:r.left-b.left,r:r.right-b.left,t:r.top-b.top,b:r.bottom-b.top,foot}};})
        .filter(o=>o.width>2&&o.height>2&&o.solid.r>o.solid.l);
      return {blocks,travelTop:b.height*.66,travelBottom:bottom};
    }
    function toyFootClear(opts,cx,feet,half,depth=4) {
      return !opts.blocks.some(o=>cx+half>o.solid.l&&cx-half<o.solid.r&&feet+depth>o.solid.t&&feet-depth<o.solid.b);
    }
    function toyExactRoute(room,from,cx,feet,opts) {
      if(cx<clampX(0)-.1||cx>clampX(stageBox().width)+.1)return null;
      return feedingDetour(from,[cx,feet],{margin:reach()+4,...opts},room);
    }
    function findToyStage(room,id,drop,pw,sourceFacing) {
      const b=stageBox(),from=roomFootAnchor(room),lo=clampX(0),hi=clampX(b.width),opts=toyRouteOptions(room,pw);
      const firstY=Math.max(opts.travelTop,Math.min(opts.travelBottom,from[1])),ys=[firstY];
      for(let d=7;d<=b.height;d+=7){if(firstY+d<=opts.travelBottom)ys.push(firstY+d);if(firstY-d>=opts.travelTop)ys.push(firstY-d);}
      const requested=clampX(drop.x),xs=[requested];
      for(let d=7;d<=b.width;d+=7){if(requested-d>=lo)xs.push(requested-d);if(requested+d<=hi)xs.push(requested+d);}
      if(!xs.includes(lo))xs.push(lo);if(!xs.includes(hi))xs.push(hi);
      const fixed=NO_FLIP.has(PID),gapById={'bone':.4,'ball':.34,'toy-rubber-duck':.36,'toy-donut-squeaker':.36,'toy-bungeoppang':.5,'dog.rope':.85,'cat.fly':.9,'rab.ball':.5,'cat.laser':.45};
      const gap=pw*(gapById[id]||.4);
      const sizeById={'bone':Math.max(30*ROOM_S,pw*.30),'ball':Math.max(26*ROOM_S,pw*.24),'toy-rubber-duck':pw*.34,'toy-donut-squeaker':pw*.36,'toy-bungeoppang':pw*.5,'dog.rope':pw*.35,'cat.fly':pw*.62,'rab.ball':pw*.4,'cat.laser':22};
      const candidates=[];
      // Prefer a play pose the player can actually see. Passing behind a
      // piece of furniture is legal, but do not choose an obscured stance
      // when a visible alternative is nearby.
      const petH=room.dog.getBoundingClientRect().height;
      const hidden=(cx,feet)=>opts.blocks.reduce((sum,o)=>{
        const r=o.rect;if(r.foot<=feet+b.height*.006)return sum;
        return sum+Math.max(0,Math.min(cx+pw*.43,r.r)-Math.max(cx-pw*.43,r.l))*Math.max(0,Math.min(feet,r.b)-Math.max(feet-petH*.88,r.t));
      },0)/(Math.max(1,pw*.86*petH*.88));
      for(const feet of ys)for(const at of xs){
        let propX=at,half=Math.max(11,(sizeById[id]||pw*.35)/2)+2,stances=[];
        if(id==='ham.seed'||id==='rab.carrot'){
          const seed=id==='ham.seed',width=Math.min(b.width*.6,Math.max((seed?120:130)*ROOM_S,pw*(seed?1.9:1.7))),left=width/2+pw*.35,right=width/2;
          propX=Math.max(left+4,Math.min(b.width-right-4,at+pw*.2));half=width/2+3;
          const separation=width*(seed?.30:.28),offset=pw*(seed?.5:.46);
          stances=[[propX-separation-offset,1],[propX-offset,1],[propX+separation-offset,1]];
        }else {
          const dirs=fixed?[sourceFacing]:(at>=from[0]?[1,-1]:[-1,1]);
          stances=dirs.map(d=>[at-d*gap,d]);
        }
        if(!toyFootClear(opts,propX,feet+Math.min(8,half*.3),half,Math.max(5,half*.2)))continue;
        // Never snap the contact point onto the wrong side of an obstacle.
        const good=([cx,dir])=>cx>=lo-.1&&cx<=hi+.1&&!opts.blocks.some(o=>cx>o.l&&cx<o.r&&feet>o.t&&feet<o.b);
        if(id==='ham.seed'||id==='rab.carrot'){
          if(!stances.every(good))continue;
          // A fixed puzzle board must be reachable at each hole, not just the first.
          candidates.push({at,feet,stances,score:Math.abs(at-requested)+Math.abs(feet-firstY)*1.6+Math.max(...stances.map(([cx])=>hidden(cx,feet)))*120}); 
        }else for(const stance of stances)if(good(stance))candidates.push({at,feet,stances:[stance],score:Math.abs(at-requested)+Math.abs(feet-firstY)*1.6+hidden(stance[0],feet)*120});
      }
      candidates.sort((a,b)=>a.score-b.score);
      for(const q of candidates){
        let prev=from,ok=true;
        for(const [cx] of q.stances){if(!toyExactRoute(room,prev,cx,q.feet,opts)){ok=false;break;}prev=[cx,q.feet];}
        if(ok)return {...q,dir:q.stances[0][1]};
      }
      return null;
    }
    function findMazeLane(room, dropX, pw, ratio) {
      const b=stageBox(),from=roomFootAnchor(room),low=clampX(0),high=clampX(b.width),available=high-low;
      const diameter=Math.max(pw,pw*ratio)*1.12,rx=diameter*.17;
      const bar=room.bar?.getBoundingClientRect()?.top, bottom=Math.min(b.height-3,Number.isFinite(bar)?bar-b.top-5:b.height-3);
      const ys=[Math.max(b.height*.60,Math.min(bottom,from[1]))];
      for(let d=6;d<=b.height;d+=6){if(from[1]+d<=bottom)ys.push(from[1]+d);if(from[1]-d>=b.height*.60)ys.push(from[1]-d);}
      const opts=toyRouteOptions(room,pw),solid=furnEls().filter(el=>el.parentNode!==room.rug&&!el.classList.contains('lift')&&['floor','back','dish','cab'].includes(el.dataset.k)).map(el=>{const r=el.getBoundingClientRect();return {l:r.left-b.left,r:r.right-b.left,t:r.top-b.top,b:r.bottom-b.top};}).filter(o=>o.r-o.l>2&&o.b-o.t>2);
      for(const span of [available*.60,available*.50,available*.40]){
        if(span<Math.max(pw*.9,28))continue;
        const minX=low+rx,maxX=high-span-rx;if(maxX<minX)continue;
        const preferred=Math.max(minX,Math.min(maxX,dropX-span*.5)),starts=[preferred];
        for(let d=6;d<=b.width;d+=6){if(preferred-d>=minX)starts.push(preferred-d);if(preferred+d<=maxX)starts.push(preferred+d);}
        for(const y of ys)for(const input of starts){
          const exit=input+span,cy=y-pw*ratio*.47,rect={l:input-rx-3,r:exit+rx+3,t:cy-diameter*.5-3,b:cy+diameter*.5+5};
          if(rect.t<b.height*.46||rect.b>bottom+12||solid.some(o=>rect.l<o.r&&rect.r>o.l&&rect.t<o.b&&rect.b>o.t))continue;
          const toInput=toyExactRoute(room,from,input,y,opts);
          const clear=toyExactRoute(room,[input,y],exit,y,opts);
          if(toInput&&clear&&clear.length===1)return {input,exit,feet:y};
        }
      }
      return null;
    }
    async function playToy(id, drop) {
      const it = PetCore.ITEM[id];
      if (busy || mode || D().status !== 'home' || !it || !(Pet.S.inv[id] > 0) || !usable(it) || !PToys.play[id]) return;
      lock(true); stopWalk(); motion = ''; feel([], 0); rubFlush(); palm(null);
      const life = L, room = E, b = stageBox(), made = [], offs = [], pw = dogW();
      let fy = roomFootAnchor(room)[1], mazeLane=null, playStage=null;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let bodyMotion = null, activeReach = null;
      const sourceFacing = motionLandmarks()?.mouthSide === -1 ? -1 : 1;
      if(id==='ham.maze'){
        mazeLane=findMazeLane(room,drop.x,pw,FR[3]/FR[2]);
        if(!mazeLane || !await walkRoomSafe(room,life,mazeLane.input,mazeLane.feet,reach()+4,sourceFacing,null,false,false,'maze-lane',true,null,toyRouteOptions(room,pw))){
          if(life.alive&&E===room){note('Move furniture to make space for the tunnel.');lock(false);}return;
        }
        fy=roomFootAnchor(room)[1];mazeLane.feet=fy;
      }else {
        playStage=findToyStage(room,id,drop,pw,sourceFacing);
        if(!playStage){note('Move furniture to make space for the toy.');lock(false);window.__toyCancel=(window.__toyCancel||0)+1;return;}
        fy=playStage.feet;
      }
      window.__toyPlan = {id,at:playStage?.at,feet:fy,stances:playStage?.stances,mazeLane};
      // Use an item only after confirming that its play area is reachable.
      if(!life.alive||E!==room)return;
      if (!Pet.toyUse(id, opId('use:' + id)).ok) { lock(false); return; }
      const fixedFace = NO_FLIP.has(PID);
      const travel=()=>toyRouteOptions(room,pw);
      const reachable=(tx)=>toyExactRoute(room,roomFootAnchor(room),tx,fy,travel());
      const safeClamp = value => safeRoomDestination(room,clampX(value),fy,reach()+4,null,true,travel())?.x ?? x;
      const toyX = playStage?.at ?? (mazeLane.input+mazeLane.exit)/2;
      // A rolling or dropped toy cannot slide through a piece of furniture.
      const rollTo=(from,to,half)=>{const opts=travel(),dir=Math.sign(to-from);let dest=Math.max(half+3,Math.min(b.width-half-3,to));
        if(!dir)return from;
        for(const o of opts.blocks){if(fy+10<o.solid.t||fy-6>o.solid.b)continue;
          const l=o.solid.l-half-2,r=o.solid.r+half+2;
          if(dir>0&&from<=l&&dest>l)dest=l;else if(dir<0&&from>=r&&dest<r)dest=r;
          else if(from>l&&from<r)dest=from;
        }return dest;};
      room.dog.dataset.playingToy = id;
      const oldToyFXDepth=room.fx.style.zIndex;room.fx.style.zIndex='4';
      playExpr = 'normal'; setExpr();
      let paid = null;
      const award = () => {                                          // 이 놀이의 애정도: 한 번만 (op도 놀이마다 하나라 중복 지급 없음)
        if (paid) return paid;
        paid = Pet.bond(id, opId(id)); bondResult(paid, id);
        window.__toyDone = { id, gain: paid.gain || 0, ok: paid.ok, at: Date.now() };
        return paid;
      };
      const put = (e, px, py) => { e._x = px; e._y = py; e.style.left = (px - e._w / 2) + 'px'; e.style.top = (py - e._h) + 'px'; };
      const c = {
        W: b.width, H: b.height, fy, pw, ratio: FR[3] / FR[2], snd: Sound, at: toyX, drop, mazeLane,
        x: () => x, face: () => face * sourceFacing, clamp: safeClamp, feel, particle,
        turn: direction => turn(direction * sourceFacing),
        walk: async (target, run) => {const tx=clampX(target);
          if(!await walkRoomSafe(room,life,tx,fy,reach()+4,sourceFacing,null,false,run,'toy',true,null,travel())){const err=Error('cancel');err.played=false;throw err;}
        },
        rollTo,
        wait: (ms) => life.wait(ms), later: (fn, ms) => life.later(fn, ms), alive: () => life.alive && v.isConnected,
        mouth() {
          if (activeReach) return activeReach.mouth();
          const s = stageBox(), r = room.mouth.getBoundingClientRect();
          return {x:r.left-s.left, y:r.top-s.top};
        },
        async reach(point, duration, onContact) {
          if (!c.alive()) return;
          if (reduced) { await onContact(); return; }
          let player;
          try {
            player = await mountRoomMotion(room, face, life, () => [point.x, point.y], 'toy');
            if (!c.alive()) return;
            if (!player) { await onContact(); return; }
            activeReach = player;
            await player.pose(1, duration * .55);
            if (c.alive()) await onContact();
            if (c.alive()) await player.pose(0, duration * .45);
          } finally {
            if (activeReach === player) activeReach = null;
            player?.remove();
          }
        },
        body(frames, opt) {
          if (reduced || !c.alive()) return;
          if (bodyMotion) bodyMotion.cancel();
          const oriented = sourceFacing > 0 ? frames : frames.map(frame => {
            if (frame.transform === 'none') return frame;
            const matrix = new DOMMatrixReadOnly(frame.transform);
            return Object.assign({}, frame, {transform:`matrix(${matrix.a},${-matrix.b},${-matrix.c},${matrix.d},${-matrix.e},${matrix.f})`});
          });
          bodyMotion = room.hop.animate(oriented, Object.assign({ duration: 400, easing: 'ease-in-out', fill: 'none' }, opt));
        },
        el(layer, html, w, hh) { const e = h('span', 'ptoy', html); e._w = w; e._h = hh; e.style.width = w + 'px'; e.style.height = hh + 'px'; (layer === 'back' ? E.tb : E.fx).appendChild(e); made.push(e); return e; },
        put,
        async move(e, px, py, ms = 300, easing = 'ease-in-out') {
          if (!reduced && c.alive()) {
            const a = e.animate([{ transform: 'none' }, { transform: `translate(${px - e._x}px,${py - e._y}px)` }], { duration: ms, easing, fill: 'forwards' });
            await life.wait(ms);
            a.cancel();
          }
          if (c.alive()) put(e, px, py);
        },
        async deploy(e, px, py, toss = false, ms = toss ? 720 : 280) {
          if (reduced || !c.alive()) { put(e, px, py); return; }
          const attached = Number.isFinite(e._x), startX = attached ? e._x : drop.x;
          const startY = attached ? e._y : drop.y + e._h / 2;
          put(e, startX, startY);
          const dx = px - startX, dy = py - startY;
          const frames = toss ? [
            { transform: 'none', easing: 'ease-out' },
            { transform: `translate(${dx * .47}px,${Math.min(0, dy) - 34 * ROOM_S}px) rotate(125deg)`, offset: .34, easing: 'ease-in' },
            { transform: `translate(${dx}px,${dy}px) rotate(250deg)`, offset: .66, easing: 'ease-out' },
            { transform: `translate(${dx}px,${dy - 12 * ROOM_S}px) rotate(310deg)`, offset: .80, easing: 'ease-in' },
            { transform: `translate(${dx}px,${dy}px) rotate(360deg)` }
          ] : [
            { transform: `translate(${dx}px,${dy - 12 * ROOM_S}px)`, opacity: .22 },
            { transform: `translate(${dx}px,${dy}px)`, opacity: 1 }
          ];
          const a = e.animate(frames, { duration: ms, fill: 'forwards' });
          if (toss) { life.later(() => Sound.bounce(.65), ms * .66); life.later(() => Sound.bounce(.4), ms); }
          await life.wait(ms);
          a.cancel();
          if (c.alive()) put(e, px, py);
        },
        async crossTunnel(path, floorCenter, exit) {
          if (!c.alive()) return;
          const start = x, end = clampX(exit);
          const route=toyExactRoute(room,roomFootAnchor(room),end,fy,travel());
          if(!route||route.length!==1){const err=Error('cancel');err.played=false;throw err;}
          if (!reduced) {
            const length = path.getTotalLength();
            const N = 48, frames = Array.from({length: N + 1}, (_, i) => {
              const point = path.getPointAtLength(length * i / N);
              const bob = Math.sin(i * Math.PI / 2) * Math.sin(i * Math.PI / N) * 2.5;
              return { transform: `translate(calc(-50% + ${point.x - start}px), ${point.y - floorCenter + bob}px)` };
            });
            const a = room.dog.animate(frames, { duration: 3400, easing: 'ease-in-out', fill: 'forwards' });      // 12.77.12: 터널 안에서 3초 넘게 신나게
            try { await life.wait(3400); } finally { a.cancel(); }
          }
          if (c.alive()) { room.dog.style.left = end + 'px'; x = end; }
        },
        icon: (k) => itemIc(k),
        spark(px, py) { for (let i = 0; i < 3; i++) particle(px + (i - 1) * 10, py, '<i class="pt-spark"></i>', '', (i - 1) * 16, -22 - (i % 2) * 8, 620); },
        hint(t) { if (t) note(t, 0); else { E.msg.className = 'pr-msg'; E.msg.textContent = ''; } },
        /* 펫이 ax에서 dist만큼 떨어져 설 수 있는 쪽 (지금 있는 쪽 먼저) */
        sideOf(ax, dist) { if (fixedFace) return sourceFacing;
          const d0 = playStage && Math.abs(ax-playStage.at)<1 ? playStage.dir : ax >= x ? 1 : -1;
          for(const d of [d0,-d0])if(reachable(ax-d*dist))return d;
          const err=Error('cancel');err.played=false;throw err;
        },
        fit(cx, left, right = left) { return Math.max(left + 4, Math.min(b.width - right - 4, cx)); },
        /* 레이저 점: 방 안에서 손가락(마우스)이 가리키는 곳 + 실제로 움직인 시간 */
        aim(p0) {
          let p = { x: p0.x, y: p0.y }, moved = 0, last = performance.now(), anc = null;
          const at = (e) => { const s = stageBox(), br = E.bar.getBoundingClientRect(); if (e.clientX < s.left || e.clientX > s.right || e.clientY < s.top || e.clientY > br.top) return null;
            return { x: Math.max(10, Math.min(s.width - 10, e.clientX - s.left)), y: Math.max(fy - b.height * 0.04, Math.min(Math.min(s.height, br.top - s.top) - 8, e.clientY - s.top + 11)) }; };
          const onMove = (e) => { if (e.pointerType !== 'mouse' && e.pressure === 0 && e.buttons === 0) return; const q = at(e); if (!q) { anc = null; return; }
            const t = performance.now(); p = q;
            if (!anc) { anc = { x: e.clientX, y: e.clientY, t }; return; }
            if (Math.hypot(e.clientX - anc.x, e.clientY - anc.y) < 4) return;
            if (t - anc.t <= 300) { moved += t - anc.t; if (moved > 0 && life.alive) award(); }      // 멈춰 있던 시간은 세지 않음 · 처음 움직인 순간 = 놀이 시작
            anc = { x: e.clientX, y: e.clientY, t }; last = t; if (e.cancelable) e.preventDefault(); };
          const onDown = (e) => { const q = at(e); if (!q) return; p = q; anc = { x: e.clientX, y: e.clientY, t: performance.now() }; last = anc.t; };
          const onKey = (e) => { const k = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!k) return; e.preventDefault(); p = { x: Math.max(10, Math.min(b.width - 10, p.x + k * b.width * 0.22)), y: p.y }; moved += 400; last = performance.now(); if (life.alive) award(); };
          window.addEventListener('pointermove', onMove, { capture: true, passive: false }); window.addEventListener('pointerdown', onDown, true); window.addEventListener('keydown', onKey, true);
          const stop = () => { window.removeEventListener('pointermove', onMove, true); window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('keydown', onKey, true); };
          offs.push(stop);
          return { pos: () => p, moved: () => moved, idle: () => performance.now() - last, stop };
        },
      };
      let ok = true, played = true, closeMouth;
      window.__toyStart = { id, at: Date.now(), use: PToys.USE[id] };
      try {
        c.turn(c.at >= x ? 1 : -1);
        closeMouth = await showToyMouth(room, life, id);
        if (!c.alive()) return;
        const playT0 = performance.now();
        await PToys.play[id](c);
        /* 12.77.12: 어떤 장난감이든 3초 넘게 — 일찍 끝나면 남은 시간 동안 깡충깡충 신나게 */
        for (let n = 0; c.alive() && performance.now() - playT0 < 3200 && n < 8; n++) {
          if (n === 0) c.feel(['happy'], 0);
          c.body([{ transform: 'none' }, { transform: `translateY(${-c.pw * .14}px) rotate(${n % 2 ? 4 : -4}deg)`, offset: .45 }, { transform: 'none' }], { duration: 420 });
          if (n % 2 === 0) { c.snd.pop(); c.spark(x, c.fy - c.pw * .7); }
          await c.wait(Math.min(460, Math.max(60, 3200 - (performance.now() - playT0))));
        }
      } catch (err) {
        ok = false; played = !(err && err.message === 'cancel' && !err.played);
        if (!err || err.message !== 'cancel') console.error(err);
      } finally {
        offs.forEach(stop => stop());
        made.forEach(el => el.remove());
        if (bodyMotion) bodyMotion.cancel();
        room.careMotion?.();
        closeMouth?.();
        delete room.dog.dataset.playingToy;
        room.fx.style.zIndex=oldToyFXDepth;
        if (life.alive && E === room) playExpr = '';
      }
      if (!life.alive || E !== room) return;
      if (!ok) {
        if (!played) Pet.toyBack(id);
        setExpr(); feel([], 0); window.__toyCancel = (window.__toyCancel || 0) + 1;
      } else {
        if (!paid) award();
        beHappy(2400); Voice.bark(D().breed); hearts(3); say(pick(LINES.toy), 2400);      // round-04: happy face under the toy bubble too (was a sad stat face)
      }
      await L.wait(400); lock(false);
    }

    /* ── 쓰다듬기: 버튼 없음. 몸 위에서 누른 채 실제로 문지른 시간만 쌓이고, 10초가 찰 때마다 +1 ──
       · 시간은 '움직인 두 지점 사이의 실제 경과 시간'으로만 셈 (이벤트 수·속도·프레임과 무관, 손가락이 여러 개여도 한 번만)
       · 가만히 누르고 있기, 톡 누르기, 올려만 두기(hover), 몸 밖, 다른 행동 중, 화면이 가려진 동안은 쌓이지 않음
       · 남은 시간은 펫마다 저장(S.dog.rub)되어 손을 떼거나 다시 들어와도 이어짐 */
    const RUB = { move: 3, gap: 300, flush: 1000, touch: 1000, ext: 12, back: 8, long: 160 };      // 50단계: 문지르기 1번(한쪽으로 쓸기) = 1000 → 87단계: 10번 = 애정 +1
    /* 한 번의 문지르기 = 한쪽으로 12px 이상 쓸다가 8px 이상 되돌아오거나(왕복의 반), 160px 넘게 한쪽으로 쭉 쓸거나, 쓸다가 손을 뗌. 톡 누르기·가만히 누르기는 셈하지 않음 */
    function strokeStart(x, y) { if (pd) { pd.sa = [x, y]; pd.pm = [x, y]; pd.ext = 0; } }
    function strokeMove(x, y, e) {
      if (!pd.sa) strokeStart(x, y);
      const dS = Math.hypot(x - pd.sa[0], y - pd.sa[1]);
      if (pd.ext < RUB.ext) { if (dS > pd.ext) { pd.ext = dS; pd.pm = [x, y]; } return; }      // 아직 방향이 안 정해짐 (12px 전)
      const ux = (pd.pm[0] - pd.sa[0]) / pd.ext, uy = (pd.pm[1] - pd.sa[1]) / pd.ext, proj = (x - pd.sa[0]) * ux + (y - pd.sa[1]) * uy;      // 쓸던 방향으로 얼마나 갔나
      if (proj > pd.ext) { pd.pm = [x, y]; pd.ext = dS; if (dS >= RUB.long) { stroke(e); strokeStart(x, y); } return; }
      if (pd.ext - proj >= RUB.back) { stroke(e); const pm = pd.pm; pd.sa = pm; pd.pm = [x, y]; pd.ext = Math.hypot(x - pm[0], y - pm[1]); }      // 되돌아옴 = 한 번
    }
    function stroke(e) { window.__strokes = (window.__strokes || 0) + 1; rubAdd(RUB.touch, e); }
    let rubPend = 0, rubT = 0, rubCapSaid = false;
    const bodyHit = () => PetTouch.hit(E.clip && !E.clip.hidden ? E.clip : E.spr);
    const onBody = e => !!bodyHit()?.(e.clientX, e.clientY);
    /* 손바닥: 마우스는 몸 위에 올리면, 손가락은 몸에 닿는 순간 보임. 손가락에 가리지 않게 조금 위·옆. 입력은 가로채지 않음 */
    function palm(e, touching) {
      const p = E.palm; if (!p) return;
      if (!e) { p.classList.remove('on', 'rub'); return; }
      const s = stageBox(), off = e.pointerType === 'touch' ? [-30, -40] : [6, 4];
      p.style.left = (e.clientX - s.left + off[0]) + 'px'; p.style.top = (e.clientY - s.top + off[1]) + 'px';
      p.classList.add('on'); p.classList.toggle('rub', !!touching);
      { const pv = Pet.view() || {}; p.style.setProperty('--p', String((pv.rubLeft ?? 1) <= 0 ? 0 : Math.min(1, ((pv.rub || 0) + rubPend) / PET_CONFIG.affection.rubMs))); }
    }
    function rubFlush() {
      if (!(rubPend > 0)) return null;
      const ms = rubPend; rubPend = 0;
      const r = Pet.rub(ms, opId('rub'));
      if (r && (r.why === 'daycap' || (r.ok && r.left === 0))) rubCapNote();      // 98단계: 오늘 쓰다듬기 한도 (+10)
      if (r && r.ok && r.units) {
        window.__rubDone = (window.__rubDone || 0) + r.units;
        if (r.gain > 0) { plus(`+${r.gain >= 1 ? Math.round(r.gain) : r.gain} Affection`, 'love'); hearts(1); beHappy(); Sound.pop(); say(pick(LINES.pet), 2000); }      // 26단계: 행복해! / 기분 좋아!     // 실제로 오른 만큼만 표시 (0이면 표시 없음)
        hud();
      }
      return r;
    }
    function rubCapNote() { if (rubCapSaid) return; rubCapSaid = true; setTimeout(() => note('Pet me again tomorrow.', 3200), 900); }
    function rubAdd(ms, e) {
      if (((Pet.view() || {}).rubLeft ?? 1) <= 0) { rubPend = 0; rubCapNote(); playExpr = 'happy'; setExpr(); feel(['bliss'], 700); clearTimeout(rubT); rubT = setTimeout(() => { if (!busy) { playExpr = E.nap ? 'happy' : ''; if (L && L.alive) setExpr(); } }, 700); palm(e, true); return; }      // 한도 뒤에는 좋아하기만 하고 쌓지 않음
      rubPend += ms;
      playExpr = 'happy'; setExpr(); feel(['bliss'], 700);            // 눈을 감고 살짝 기분 좋게 (몸을 크게 흔들지 않음)
      clearTimeout(rubT); rubT = setTimeout(() => { if (!busy) { playExpr = E.nap ? 'happy' : ''; if (L && L.alive) setExpr(); } }, 700);
      if (!E.rustleAt || performance.now() - E.rustleAt > 900) { E.rustleAt = performance.now(); Sound.clip('rustle', { gain: 0.3, rate: 1 + Math.random() * 0.1 }); }
      const have = ((Pet.view() || {}).rub || 0) + rubPend;
      if (rubPend >= RUB.flush || have >= PET_CONFIG.affection.rubMs) rubFlush();
      palm(e, true);
    }
    function rubbing(dt, e) {                                        // 목욕 중 문지르기 (거품)
      feel(['bliss', 'wag'], 900);
      E.hop.classList.add('wiggle'); clearTimeout(E.wt); E.wt = setTimeout(() => E.hop.classList.remove('wiggle'), 400);
      if (!E.rustleAt || performance.now() - E.rustleAt > 650) { E.rustleAt = performance.now(); Sound.clip('rustle', { gain: 0.35, rate: 1 + Math.random() * 0.1 }); }
      scrub(e);
    }
    /* ── 299단계: 펫 들어 옮기기 (PetPickup · assets/pet-pickup) — 0.29초 제자리 꾹 → 손이 들어 올림 → 끌어서 놓은 자리가 새 자리
       가로 = x(걷기 범위 clampX 안) · 앞뒤 = 펫이 서는 줄 FEETF(homeFeet) → 돌봄(그릇·침대·집)은 이 줄에서 다녀와 이 줄로 돌아옴. 쓰다듬기·톡·깨우기는 그대로 ── */
    function feetGap() {      // 펫 상자 바닥 ~ 그림 발 (px)
      const sp = E && E.dog.querySelector('.pet-spr'); if (!sp) return 0;
      const bb = PetPickup.bbNow(E.dog), r = E.dog.getBoundingClientRect(), c = sp.getBoundingClientRect();
      return Math.max(0, Math.min(r.height * 0.3, r.bottom - (c.top + c.height * (bb[1] + bb[3]))));
    }
    function hudBoxes() {      // 방 위에 떠 있는 단추들 (게이지 줄처럼 넓은 것은 빼고 — 그건 위쪽 한계로)
      const sb = stageBox();
      return [...E.room.querySelectorAll('.pr-hud > *')].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0 && r.width < sb.width * 0.6)
        .map((r) => ({ l: r.left - sb.left, r: r.right - sb.left, t: r.top - sb.top, b: r.bottom - sb.top }));
    }
    function xLimAt(by, boxes) {      // 이 줄(상자 바닥 by)에 서면 몸이 옆 단추와 겹치지 않는 가로 범위 (펫 상자 가운데)
      const W = stageBox().width, top = by - (E.dog.offsetHeight || 100) * 0.9, half = dogW() * 0.42; let lo = -1e9, hi = 1e9;
      boxes.forEach((o) => { if (o.b <= top || o.t >= by) return; if ((o.l + o.r) / 2 < W / 2) lo = Math.max(lo, o.r + half); else hi = Math.min(hi, o.l - half); });
      return lo <= -1e9 && hi >= 1e9 ? null : [lo, hi];
    }
    function xFits(lim) { if (!lim) return true; const W = stageBox().width, r = reach() + 4; return Math.max(W * RM.xr[0], r, lim[0]) <= Math.min(W * RM.xr[1], W - r, lim[1]) - 2; }
    function floorNative(p, g, keepLim) {      // 펫 상자 가운데 x · 상자 바닥 y (무대 px) → 밟을 수 있는 바닥 안 (벽 아래 · 아래 단추 위 · 게이지·옆 단추에 몸이 걸리지 않게)
      const sb = stageBox(), H = sb.height || 1, gap = g ? g.dy : feetGap(), hEl = E.dog.offsetHeight || 100, boxes = hudBoxes();
      const bt = (E.bar.hidden ? E.panel : E.bar).getBoundingClientRect().top - sb.top, gz = E.room.querySelector('.pr-gauges');
      const top = gz ? gz.getBoundingClientRect().bottom - sb.top + 4 : -1e9;
      const lo = Math.max(H * 0.66 + gap, top + hEl * 0.88), hi = Math.min(bt - 8 + gap, H);
      let y = lo > hi ? H * RM.feet : Math.max(lo, Math.min(hi, p.y)), lim = xLimAt(y, boxes);
      while (!xFits(lim) && y < hi) { y = Math.min(hi, y + 4); lim = xLimAt(y, boxes); }      // 옆 단추 사이가 좁은 줄 → 한 걸음씩 앞으로
      if (!xFits(lim)) { y = H * RM.feet; lim = null; }
      if (keepLim) E.xLim = lim;
      return { x: clampX(p.x, lim), y };
    }
    function spotFit() {      // 저장된 줄 → 지금 화면(회전·작은 화면)의 바닥 범위 안으로
      if (!E || !E.dog || E.lifted || mode) return; const s0 = Pet.spot('home'); if (!s0) { E.xLim = null; return; }
      const H = stageBox().height; if (!H) return;
      const f = floorNative({ x, y: s0[1] * H }, null, true).y / H;
      if (Math.abs(f - FEETF) > 0.0005) { FEETF = f; E.dog.style.bottom = ((1 - FEETF) * 100).toFixed(2) + '%'; depthSort(); }
    }
    function pickWire() {
      if (E.pick) E.pick.destroy();
      E.pick = PetPickup.mount({
        stage: E.stage, handle: E.dog, visual: E.flip, breed: PID, alive: () => L.alive && !!E && v.isConnected,
        canStart: () => !!(E && !E.lifted && D() && D().status === 'home' && !mode && !busy && !drag && !fp &&
          !(pd?.body && pd.dist >= RUB.move) && !E.nap && !E.inHouse && !E.houseGo && !E.onBed && !E.bedGo &&
          !E.dog.hidden && !E.dog.classList.contains('napping') && !E.room.classList.contains('arrange')),
        freeze: () => { E.lifted = true; lastInput = Date.now(); if (pd) { pd = null; rubFlush(); } palm(null); stopClip(); cancelRoomTravel(E); motion = ''; paint(); E.hop.classList.remove('step', 'wiggle'); },
        clampNative: floorNative,
        depth: (by) => { E.pkFy = by / (stageBox().height || 1); depthSort(); return 4; },      // 뒤 가구(3)와 앞 가구(5) 사이
        place: (p) => {
          const sb = stageBox(), W = sb.width || 1, H = sb.height || 1;
          const lim = xLimAt(p.y, hudBoxes()); E.xLim = xFits(lim) ? lim : null;      // p는 이미 바닥 안 (constrain)
          x = clampX(p.x); FEETF = Math.max(0.3, Math.min(1.05, p.y / H)); E.dy = 0; E.dog.style.translate = '';
          E.dog.style.left = x + 'px'; E.dog.style.bottom = ((1 - FEETF) * 100).toFixed(2) + '%';
          face = 1; E.dog.style.setProperty('--face', 1); E.flip.classList.remove('turning');      // 손에서 내려온 그림 방향(원래 방향) 그대로
          Pet.spot('home', [x / W, FEETF]); window.__pickPlaced = (window.__pickPlaced || 0) + 1;
        },
        resume: (placed) => { if (!E) return; E.lifted = false; E.pkFy = null; depthSort(); lastInput = Date.now(); if (placed) feel(['wag'], 900); },
        after: (cv) => { if (cv && cv.tagName === 'CANVAS') cv.classList.add('pk-lift'); },
      });
    }
    function wirePointer() {
      const stop = () => { if (pd) { pd = null; rubFlush(); } palm(null); };
      const petLayer = e => E.dog.contains(e.target) || e.target === E.stage;
      L.on(E.stage, 'pointerdown', (e) => {
        if (pd || drag || E.lifted || !petLayer(e)) return;
        if (D().status !== 'home' || (busy && mode !== 'bath') || mode === 'clean' || (e.pointerType === 'mouse' && e.button !== 0)) return;
        if (!(mode === 'bath' ? E.dog.contains(e.target) : onBody(e))) return;
        if (E.nap) { wake(); say('…!', 1400); if (!(CLIP && CLIP.seq.wake2 && playClip('wake2'))) feel(['blink'], 600); }      // 157단계: 기지개를 켜며 깸      // 63단계: 자다가 만지면 깸 (Zzz도 함께 사라짐)
        stopClip();
        const t = performance.now();
        pd = { id: e.pointerId, x: e.clientX, y: e.clientY, t, last: t, dist: 0, in: true, body: !mode && !busy, x0: e.clientX, y0: e.clientY, sa: [e.clientX, e.clientY], pm: [e.clientX, e.clientY], ext: 0 };
        try { E.dog.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ }
        e.preventDefault();
        if (!mode) palm(e, true);
      });
      L.on(E.stage, 'pointermove', (e) => {
        if (!pd) { if (e.pointerType !== 'touch' && !busy && !mode && !drag && !E.lifted && D().status === 'home') palm(petLayer(e) && onBody(e) ? e : null, false); return; }
        if (e.pointerId !== pd.id) return;
        const d = Math.hypot(e.clientX - pd.x, e.clientY - pd.y), t = performance.now();
        if (mode === 'bath') { const dt = Math.min(250, t - pd.last); pd.dist += d; pd.x = e.clientX; pd.y = e.clientY; pd.last = t; if (d > 1.5) rubbing(dt, e); return; }
        const hit = !mode && !busy && !E.lifted && bodyHit(), inside = !!hit && hit(e.clientX, e.clientY);
        if (!inside || (pd.in && !PetTouch.path(hit, pd.x, pd.y, e.clientX, e.clientY))) {
          if (hit && pd.in && pd.sa && pd.ext >= RUB.ext && !document.hidden) stroke(e);
          pd.in = false; pd.sa = null; pd.x = e.clientX; pd.y = e.clientY; pd.last = t;
          if (!inside) { palm(null); return; }
        }
        if (!pd.in) { pd.in = true; pd.x = e.clientX; pd.y = e.clientY; pd.last = t; strokeStart(e.clientX, e.clientY); palm(e, true); return; }      // 몸 안으로 다시 들어옴: 여기서부터 새로 셈
        palm(e, true);
        if (d < RUB.move) return;                                     // 아직 움직였다고 볼 수 없음 (기준점 그대로)
        pd.dist += d; pd.x = e.clientX; pd.y = e.clientY; pd.last = t;
        if (!document.hidden) strokeMove(e.clientX, e.clientY, e);      // 50단계: 시간이 아니라 문지른 횟수로 셈
      });
      const up = (e) => {
        if (!pd || e.pointerId !== pd.id) return;
        const was = pd; pd = null;
        if (Math.hypot(e.clientX - was.x0, e.clientY - was.y0) < 10 && was.dist < 10 && performance.now() - was.t < 400 && !mode && !busy && onBody(e)) tap();      // 톡 누르기: 인사
        if (was.body && was.in && was.sa && was.ext >= RUB.ext && !mode && !busy && !document.hidden) { pd = was; stroke(e); pd = null; }      // 쓸다가 손을 뗌 = 마지막 한 번
        rubFlush(); if (e.pointerType === 'touch' || !onBody(e)) palm(null); else palm(e, false);
      };
      L.on(E.stage, 'pointerup', up);
      L.on(E.stage, 'pointercancel', e => { if (pd && e.pointerId === pd.id) stop(); });
      E.dog.addEventListener('lostpointercapture', (e) => { if (pd && e.pointerId === pd.id) stop(); });
      L.on(E.stage, 'pointerleave', () => { if (!pd) palm(null); });
      L.on(document, 'visibilitychange', () => { if (document.hidden) stop(); });
      L.on(window, 'blur', stop);
    }

    /* ── 아래 패널 (목욕·청소 단계) ── */
    function panel(html) { E.panel.innerHTML = html; E.panel.hidden = !html; E.bar.hidden = !!html; if (html) reveal(); }
    /* 아래 패널(목욕·청소)이 화면 밖이면 그만큼만 올려서 버튼이 다 보이게 */
    function reveal() { /* 패널은 방 위에 떠 있어서 스크롤이 필요 없음 */ }
    /* 방 = 화면 전체. 벽지(위)·바닥(아래)은 같은 배율로 화면을 채우고(늘이지 않고 잘라 맞춤),
       가구·펫·먼지가 놓이는 칸(.pr-stage)은 벽·바닥 경계에 맞춰 바닥 깊이만큼 잡음 */
    function fit() {
      if (!E || !E.room || !v.isConnected) return;
      const rb = E.room.getBoundingClientRect(), W = rb.width, H = rb.height; if (!W || !H) return;
      const top = app.querySelector('.top'), hb = top ? Math.max(0, top.getBoundingClientRect().bottom - rb.top) : 60;
      E.room.style.setProperty('--hud', Math.round(hb + 6) + 'px');
      if (mode) return;                                            // 목욕·청소 중에는 방 크기를 바꾸지 않음
      const bt = (E.bar.hidden ? E.panel : E.bar).getBoundingClientRect().top - rb.top, barTop = bt > H * 0.5 ? bt : H - 84;
      const Y0 = Math.round(Math.max(hb + 150, Math.min(H * 0.52, barTop - 170)));   // 벽과 바닥이 만나는 높이 (화면 가운데쯤)
      E.wall.style.height = Y0 + 'px'; E.floorl.style.top = Y0 + 'px';               // 그림은 늘이지 않고 화면에 맞게 잘라 채움 (cover)
      const h0 = 0.56, feetY = Y0 + Math.min(H * 0.2, (barTop - Y0) * 0.62);         // 펫이 서는 줄: 가운데보다 조금 아래
      const Hs = (feetY - Y0) / (RM.feet - h0), st = Y0 - h0 * Hs;
      E.stage.style.top = Math.round(st) + 'px'; E.stage.style.height = Math.round(Hs) + 'px';
      E.geo = { W, Y0, st, Hs }; oldRoomFit(E.room, E.geo);      // 229단계
      E.stage.style.setProperty('--k', (W / 390).toFixed(3));
      E.stage.style.setProperty('--rs', String(ROOM_S));      // 거실 축소: 바닥 쓰레기·오물도 펫·가구와 같은 비율      // 229단계: 쓰레기 그림 너비 = 390px 기준 × 방 너비
      const room = st + RM.feet * Hs - hb - 100;                    // 게이지 아래부터 발까지
      E.dog.style.height = Math.round(Math.max(34, Math.min(PET_UNI_H * W * 0.9 * PET_K, room))) + 'px';      // 160단계: 펫을 0.8배로 — 가구(1.4배)와 크기가 어울리게
      spotFit();      // 299단계: 들어 옮겨 둔 자리를 지금 화면의 바닥 안으로
      requestAnimationFrame(() => { if (E) { depthSort(); if (E.inHouse) peek(false); } });
    }
    function closePanel() { E.panel.innerHTML = ''; E.panel.hidden = true; E.bar.hidden = false; requestAnimationFrame(fit); }
    /* ── 위생도 바를 누르면: 몸·방 청결도와 할 일 ── */
    const ROOM_IC = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15 16 5l12 10v12a1.5 1.5 0 0 1-1.5 1.5h-21A1.5 1.5 0 0 1 4 27z" fill="#EADBC4" stroke="#B89A72" stroke-width="2" stroke-linejoin="round"/><rect x="13" y="19" width="6" height="9.5" rx="1" fill="#B89A72"/></svg>';
    function popPaint() {
      const vw = Pet.view(); if (!vw) return;
      const pc = Math.round(vw.petClean), rc = Math.round(vw.roomClean);
      const st = (done, wait) => (done ? `<span class="ok">${CHECK_IC}</span>` : wait ? `<span class="wt">${CLOCK_IC}${when(wait)}</span>` : '');
      const row = (icon, lab, n, a, tool, done, wait) => `<div class="pr-pc" role="group" aria-label="${lab} ${n}"><span class="pi">${icon}</span><span class="tr"><i style="width:${n}%"></i></span><button type="button" data-a="${a}" aria-label="${lab}" ${done || wait ? 'disabled' : ''}>${done || wait ? st(done, wait) : tool}</button></div>`;
      E.pop.innerHTML = row(IC.soap, HY.verb, pc, 'bath', CARE_IC[SP.id].shampoo, vw.petClean >= 99.5, vw.wait.clean)
        + row(ROOM_IC, 'Clean Room', rc, 'clean', ICV, !vw.dust && !vw.mess, vw.dust && vw.roomLeft <= 0 ? vw.roomNext : 0)
        + `<button type="button" class="icon-btn x" aria-label="Close">✕</button>`;
      E.pop.querySelector('.x').addEventListener('click', () => { E.pop.hidden = true; });
      E.pop.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => { E.pop.hidden = true; if (busy) return; Sound.tap(); if (b.dataset.a === 'bath') startBath(); else startClean(); }));
    }

    /* ── 무지개다리 · 가출: 학습 기록·코인·물품은 그대로 ── */
    function ended() {
      if (endedOn) return; endedOn = true; clearTimeout(happyT); happyUntil = 0;
      const d = D(), dead = d.status === 'dead';
      if (d.status === 'departing' || d.status === 'grad') {      // 171단계: 서울로 출발(비행이 끝나지 않음) · 졸업 → 빈 방 + 카드
        E.stage.classList.add('away'); E.bar.classList.add('off'); E.dog.hidden = true;
        const c = Grad.card(E, d); E.card.hidden = false; E.card.innerHTML = c.html; c.wire(E.card); E.msg.textContent = '';
        Grad.paint(E); stackSide(); return;
      }
      E.stage.classList.add(dead ? 'rest' : 'away'); E.bar.classList.add('off'); E.dog.hidden = true;
      if (dead && !E.stage.querySelector('.rm-grave')) E.stage.insertAdjacentHTML('beforeend', `<div class="rm-grave tomb" style="bottom:${((1 - RM.feet) * 100).toFixed(2)}%"><img src="img/tomb.webp" alt="" draggable="false"></div>`);      // 31단계: 펫 자리에 무덤 · 61단계: 첨부한 비석 그림 (이름·안내는 글자로)
      const days = Math.max(1, Math.round(((d.endAt || Pet.now()) - d.born) / (24 * HR)));
      E.card.hidden = false;
      E.card.innerHTML = dead
        ? `<span class="rip-nm">${name()}</span><b>Your pet has passed away.</b><p>Revive your pet with a Revival Bible.</p><button class="cta" type="button">Revive</button>`
        : `<b>${name()} went out exploring.</b><p>Answer ${R.findPet.goal} review questions to find ${name()}.</p><div class="qdots">${Array.from({ length: R.findPet.goal }, (_, i) => `<i class="${i < (d.quest || 0) ? 'on' : ''}"></i>`).join('')}</div><button class="cta" type="button">Find ${name()}</button>`;
      E.card.querySelector('.cta').addEventListener('click', () => { Sound.tap(); if (dead) Shell.go(Shop, { tab: 'care', focus: 'bible' }); else Shell.go(Quest, {}); });      // 61단계: Revive → 펫 가게 Care의 성경책 카드
      E.msg.textContent = '';
      if (dead) Sound.soft();
      Grad.paint(E); stackSide();
    }
    const ROOM_TIPS = [      // 241단계: 펫이 알려 주는 숨은 규칙 (실제 규칙과 같게: 산책 똥 +20 · 0이 된 뒤 이틀이면 끝 · 7일 연속 학습 = 포토카드 · 퀘스트 = XP · 0·9·12·18·21시 30분 안 = 30코인 · 리더보드 → 친구 방)
      'Pick up my poop on walks: +20 coins!',
      'Leave me alone for 2 days and I’ll die… ㅠㅠ',
      'Visit every day for a photo card!',
      'Finish quests to earn XP!',
      'Visit at 9am, noon, 6pm, 9pm or midnight for 30 coins!',
      'Visit friends’ rooms from the Leaderboard!',
    ];
    function roomTip(tries) {      // 241·243단계: 처음 만난 날에도 — 바쁘면(도착 연출·돌보기 중) 조금 뒤에 다시
      if (!E || !L.alive || app.dataset.screen !== 'room' || E.nap || D().status !== 'home') return;
      if ((busy || mode) && tries < 6) { L.later(() => roomTip(tries + 1), 1500); return; }
      if (busy || mode) return;
      let n = 0; try { n = +(Pet.kv.get('pr:tip') || 0) || 0; Pet.kv.set('pr:tip', String((n + 1) % ROOM_TIPS.length)); } catch (e) { /* 무시 */ }
      say(ROOM_TIPS[n % ROOM_TIPS.length], 5600, true); window.__roomTip = ROOM_TIPS[n % ROOM_TIPS.length];
    }
    function studyHint() {
      const cta = v && v.querySelector('.study-main.in-room'); if (!cta || cta.parentNode.querySelector('.study-arrow')) return;
      const ar = h('span', 'study-arrow', '<svg viewBox="0 0 40 28" aria-hidden="true"><path d="M3 14h24M19 5l10 9-10 9" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 14h24M19 5l10 9-10 9" fill="none" stroke="#2FC09A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      ar.style.top = (cta.offsetTop + 22 - 14) + 'px'; cta.parentNode.appendChild(ar); window.__studyHint = (window.__studyHint || 0) + 1;
      L.later(() => { ar.classList.add('out'); L.later(() => ar.remove(), 450); }, 4200);
    }
    let lastIdle = '';
    function idlePick(names) {                                          // 80단계: 있는 동작 가운데 바로 전과 다른 것
      const ok = names.filter((n) => CLIP && CLIP.seq && CLIP.seq[n]), pool = ok.filter((n) => n !== lastIdle), n = (pool.length ? pool : ok)[Math.floor(Math.random() * (pool.length ? pool : ok).length)] || '';
      if (n) lastIdle = n; return n;
    }
    function idle() {
      if (!L.alive) return;
      const vw = Pet.view();
      if (!busy && !mode && !(E && (E.nap || E.inHouse || E.houseGo || fp || E.lifted)) && !(v && v.querySelector('.pr-empty')) && vw && vw.status === 'home' && !document.hidden && Date.now() - lastInput < 120000) {      // 63단계: 자는 동안은 돌아다니거나 말하지 않음
        const r = Math.random(), active = vw.low >= 60;
        if (vw.aff < 30 && Date.now() - lastWhine > 300000) { lastWhine = Date.now(); Voice.whimper(D().breed); say(pick(LINES.lonely)); }
        else if (r < (active ? 0.3 : 0.12)) { const W = stageBox().width; moveTo(W * (RM.xr[0] + Math.random() * (RM.xr[1] - RM.xr[0])), false).then(() => { if (Math.random() < 0.5) turn(-face); }); }
        else if (r < 0.5) { const n = idlePick(['smile', 'tilt', 'seed']); if (sadFace() || !n || !playClip(n)) feel(['tilt'], 1300); }      // 65단계: 힘든 얼굴일 때는 웃는 동작을 하지 않음 · 80단계: 미소·고개 기울이기를 돌아가며 (같은 동작 연속 X)
        else if (r < 0.62 && active && !sadFace()) { const n = idlePick(['wave', 'smile']); if (!n || !playClip(n)) feel(['happy', 'wag'], 1500); }
        else if (r < 0.7 && vw.low < 60) say(moodLine(vw), 3000);
        else if (r < 0.84 && active && houseEl() && Date.now() - lastHouse > 60000) goHouse(true);      // 160단계: 가끔 혼자 집에 들어가 얼굴만 내밂
      }
      L.later(idle, (Pet.view() && Pet.view().aff >= 50 ? 5000 : 9000) + Math.random() * 5000);
    }
    function intro() {   // 32단계: 복잡한 규칙 설명판은 없앰 → 방에 들어올 때마다 'Let's go study' 쪽으로 화살표가 콩콩 (4초쯤 뒤 사라짐)
      if (Tour.want()) { Tour.start(() => { if (E && app.dataset.screen === 'room') { studyHint(); L.later(() => roomTip(0), 1800); } }); return; }      // 243단계: 둘러보기 뒤에 숨은 규칙 하나      // 230단계: 처음 한 번은 둘러보기
      studyHint(); return;
      // eslint-disable-next-line no-unreachable
      if (Pet.S.tutorialDone) return;
      const ic4 = `${UIC('food')}${UIC('water')}${UIC('clean')}${UIC('aff')}`;      // 86단계: 위 게이지와 같은 아이콘
      E.tut.innerHTML = `<div class="tg" aria-label="Food, Water, Cleanliness and Affection go down 12.5 points every hour."><span class="ics">${ic4}</span><span class="dn">▼ 12.5 / ${CLOCK_IC}1h</span></div>
        <div class="tg" aria-label="Feeding, water and cleaning fill the gauge to 100."><span class="ics">${CARE_IC[SP.id].food}${CARE_IC[SP.id].water}${CARE_IC[SP.id].shampoo}</span><span class="up">▲ 100</span></div>
        <div class="tg" aria-label="Rub your pet: Affection +1 for every 10 seconds of rubbing, up to +10 a day. Toys: +10, +25 or +50 for each finished play."><span class="ics">${IC.pet}</span><span class="up">${CLOCK_IC}10s ▲ 1 <small class="cap">(max 10/day)</small></span><span class="ics">${TOYBOX_IC}</span><span class="up">▲ 10 · 25 · 50</span></div>
        <button type="button" class="cta slim ok" aria-label="Got it">${CHECK_IC}</button>`;
      E.tut.hidden = false; E.tut.querySelector('.ok').addEventListener('click', () => { Pet.tutorial(true); E.tut.hidden = true; });
    }

    function mount(view) {
      try { if (Pet.ready && Pet.S && Pet.S.dog) DoorArt.warm(); } catch (e) { /* 무시 */ }      // 방에 들어올 때 두 문 그림부터 받음 (상점 목록 썸네일보다 먼저)
      v = view; L = Life(); busy = false; mode = null; capSaid = false; rubCapSaid = false; rubPend = 0; drag = null; temp = []; motion = ''; vac = null; walkA = null;
      myHead('My Pet'); Shell.back(null); myFrom = null;      // 38단계: 펫 방은 맨 처음 화면 — 어디서 와도 왼쪽 위 뒤로 단추 없음 (공부는 'Let's go study', 메뉴는 오른쪽 위)
      waitReady(v, () => {
        if (!Pet.S.profile || !Pet.S.dog) { setTimeout(() => Shell.go(Join, {}), 0); return; }
        Pet.settleIfEnded();
        const d = D(); d.breed = breedOf(d.breed); B = BREEDS[d.breed]; SP = spOf(d.breed); RM = roomOf(d.breed);
        { const sp0 = Pet.spot('home'); FEETF = sp0 ? Math.max(0.6, Math.min(1, sp0[1])) : RM.feet; }      // 299단계: 들어 옮겨 둔 자리 (바닥 범위는 fit 뒤 spotFit에서 다시 맞춤)
        PID = petId(d.breed); PM = PET_MANIFEST.pets[PID]; FR = frameOf(PID, true); expr = ''; happyUntil = 0; endedOn = false; PetSheet.ensureCSS();
        CLIP = (typeof PET_CLIPS !== 'undefined' && PET_CLIPS[PID]) || null; clipOn = ''; clearTimeout(clipT); clipReady = false;
        BB = typeof Baby !== 'undefined' ? Baby.key(PID) : ''; if (BB) CLIP = Baby.clip(PID);      // 197단계: 0~69 XP는 아기 그림 · 동작도 아기 칸으로
        HY = HYGIENE[SP.id] || HYGIENE.dog; homeKey = ''; Pet.home(SP.id);
        Pet.relocateDust((x, y, d) => { const z = dustZone(RM, d[4] === 'w' ? 'w' : 'f'); return y < z[1] * 100 - 0.5 || y > z[3] * 100 + 0.5 || x < z[0] * 100 - 0.5 || x > z[2] * 100 + 0.5; }, (seq, kind) => dustPlace(D(), seq, kind));
        const sec = h('section', 'room pr');
        const btn = (k, ic, l) => `<button class="it" type="button" data-k="${k}" aria-label="${l}" title="${l}">${ic}<b class="n"></b></button>`;
        const g = (k, ic, l, pop) => `<button class="pr-g ${k}" data-l="${l}" type="button"${pop ? ' aria-haspopup="dialog"' : ''}>${ic}<span class="gv"><em></em><span class="tr"><i></i></span></span></button>`;      // 298: 네 막대 모두 누르면 채우는 방법이 반짝
        sec.className = 'room pr full';
        if ((Pet.S.dog && Pet.S.dog.stub) || Village.curId(Pet.S) !== Village.resId(Pet.S)) sec.classList.add('pr-empty');      // 내 섬마을: 펫이 살지 않는 집 = 펫·돌봄 없이 꾸미기만
        sec.innerHTML = `<div class="pr-room">
          <div class="pr-wall">${DRAFT_HOLE}</div><div class="pr-floorl"></div>
          <div class="rm-stage pr-stage" data-room="${SP.id}">
            ${SP.id === 'cat' ? `<div class="pr-win">${WIN_SVG}</div>` : ''}
            <div class="pr-doors"><button class="rm-ent front" type="button" data-k="out" aria-label="Go outside" aria-haspopup="menu">${DOOR_FRONT}</button><button class="rm-ent bath" type="button" data-k="shampoo" aria-label="Bathroom">${DOOR_BATH}<b class="n"></b></button></div>${Grad.wallHTML()}<div class="pr-cabl"></div><div class="pr-rug"></div><div class="pr-dustl"></div><div class="pr-wdl"></div><div class="pr-glowl" aria-hidden="true"></div><div class="pr-messl"></div><div class="pr-furn"></div><div class="pr-items"></div><div class="pr-toyb"></div>
            <div class="rm-dog${BB ? ' baby' : ''}" data-expr="normal" style="bottom:${((1 - FEETF) * 100).toFixed(2)}%;aspect-ratio:${FR[2]}/${FR[3]}"><div class="rm-flip"><div class="rm-hop"><div class="pet-body">${BB ? `<span class="pet-spr big baby" style="${Baby.roomStyle(PID, FR, 0)}"></span><span class="pet-clip baby" style="${Baby.roomStyle(PID, FR, 0)}" hidden></span><style>${Baby.hideCss(PID)}</style><span class="bb-acc" style="${Baby.accStyle(PID, FR)}">${PetAcc.layer(Baby.accKey(PID), FR, Pet.accOf())}</span>` : `<span class="pet-spr big" data-sheet="${PID}" style="${sprStyle(PID, 'normal', FR)}"></span>${CLIP ? `<span class="pet-clip" style="${sprStyle(PID, 'normal', FR)};background-image:url(${CLIP.img});background-size:${CLIP.cols * 100}% ${CLIP.rows * 100}%" hidden></span>` : ''}${petAccSVG(PID, FR)}${PetAcc.layer(PID, FR, Pet.accOf())}`}</div><div class="rm-foam"></div><i class="pt-mouth" style="${mouthCss()}"></i></div></div><div class="bubble" lang="ko"></div><button type="button" class="tg-bub" hidden aria-label="Visit bonus: 30 coins. Tap to collect.">${coinIc()}<b>30</b></button></div>
            <div class="pr-furn pr-furnf"></div><div class="rm-shower"></div><div class="rm-fx"></div><span class="pr-palm" aria-hidden="true">${IC.pet}<i class="ph">${IC.love}</i></span>
            <button class="sponge" type="button" aria-label="Drag over your pet" hidden>${HY.tool === 'sponge' ? IC.sponge : TOOL_IC[HY.tool]}</button>
            <div class="pr-vac" hidden>${actPic(actId(PID), 1, 2, true)}</div>
            <div class="rm-card" hidden></div>
          </div>
          <div class="pr-hud"><div class="pr-gauges">${g('food', UIC('food'), 'Food')}${g('water', UIC('water'), 'Water')}${g('clean', UIC('clean'), 'Cleanliness', 1)}${g('aff', UIC('aff'), 'Affection')}</div>${Grad.xpHTML()}${typeof Rank !== 'undefined' ? Rank.btnHTML() : ''}${VillageMap.btnHTML()}
            <p class="pr-sleep" role="status" hidden></p><button class="pr-clock" type="button" aria-haspopup="dialog"></button>${DailyQuest.btnHTML()}
            <nav class="pr-nav" aria-label="My Page">${['shop'].map((k) => `<button type="button" data-k="${k}" aria-label="${MY_TITLES[k]}" title="${MY_TITLES[k]}" ${k === 'room' ? 'aria-current="page"' : ''}>${TAB_IC[k]}</button><span class="nav-tx" aria-hidden="true">Shop</span>`).join('')}</nav>${Album.btnHTML()}${StudyCTA.html('in-room')}${StreakBtn.html()}${Grad.btnHTML()}</div>
          <div class="pr-pop" role="dialog" aria-label="Cleanliness" hidden></div>
          <div class="pr-ckp" role="dialog" aria-label="Active time" hidden></div>
          <div class="pr-tut" hidden></div>
          <p class="pr-msg" role="status" aria-live="polite"></p>
          <div class="pr-panel" hidden></div>
          <div class="rm-bar pr-bar">${btn('food', CARE_IC[SP.id].food, 'Feed')}${btn('water', CARE_IC[SP.id].water, 'Water')}${btn('clean', ICV, 'Clean Room')}${btn('toys', UIC('aff'), 'Toys')}</div>
          <div class="pr-shade" hidden></div>
          <div class="pr-inv" role="dialog" aria-label="Toys" hidden><button type="button" class="iv-grip" aria-label="Close"><i></i></button><p class="iv-tip" role="status"></p><div class="iv-list"></div></div>
          <div class="pr-dmenu" role="menu" aria-label="Go outside" hidden><button type="button" class="dm-b" data-k="walk" role="menuitem" aria-label="Walk">${WALK_IC}</button><button type="button" class="dm-b picnic-cta" data-k="picnic" role="menuitem" aria-label="Picnic">${Picnic.iconHTML()}</button></div>
        </div>`;
        v.appendChild(sec);
        const q = (s) => sec.querySelector(s);
        VillageMap.roomBtn(sec, (t) => note(esc(t)));      // 내 섬마을: 펫이 살지 않는 집에는 '이사하기'
        const away = sec.classList.contains('pr-empty');
        if (Village.curId(Pet.S) !== Village.resId(Pet.S)) Shell.back(() => Shell.go(VillageMap.Screen));      // 마을 지도에서 들어간 다른 집: 뒤로 = 지도로 (앱이 꺼지지 않게)
        Shell.title(away ? esc(Village.label(Village.exterior(Pet.S, Village.houseOf(Pet.S, Village.curId(Pet.S))))) : name());
        { const lg = app.querySelector('.logo'); if (lg && !lg.querySelector('.pr-state')) { const ms = h('span', 'pr-state'); ms.setAttribute('role', 'img'); lg.appendChild(ms); } }
        if (away) app.setAttribute('data-vaway', '1'); else app.removeAttribute('data-vaway');   // 이름 옆 기분 얼굴
        E = { room: q('.pr-room'), wall: q('.pr-wall'), floorl: q('.pr-floorl'), stage: q('.pr-stage'), dog: q('.rm-dog'), flip: q('.rm-flip'), hop: q('.rm-hop'), body: q('.pet-body'), spr: q('.pet-spr'), bubble: q('.bubble'), fx: q('.rm-fx'), foam: q('.rm-foam'), shower: q('.rm-shower'),
          dust: q('.pr-dustl'), wdl: q('.pr-wdl'), mess: q('.pr-messl'), rug: q('.pr-rug'), cab: q('.pr-cabl'), furn: q('.pr-furn:not(.pr-furnf)'), furnF: q('.pr-furnf'), glow: q('.pr-glowl'), items: q('.pr-items'), vac: q('.pr-vac'), msg: q('.pr-msg'), panel: q('.pr-panel'), pop: q('.pr-pop'), tut: q('.pr-tut'), sleep: q('.pr-sleep'), clock: q('.pr-clock'), ckp: q('.pr-ckp'), sponge: q('.sponge'), card: q('.rm-card'), bar: q('.pr-bar'), tb: q('.pr-toyb'), mouth: q('.pt-mouth'), inv: q('.pr-inv'), shade: q('.pr-shade'), palm: q('.pr-palm'), state: app.querySelector('.logo .pr-state') || h('span'),
          g: { food: q('.pr-g.food'), water: q('.pr-g.water'), clean: q('.pr-g.clean'), aff: q('.pr-g.aff') }, btns: {} };
        window.LPGPTArtTurn?.warm(PID,Baby.stage());
        sec.querySelectorAll('.it').forEach((b) => { E.btns[b.dataset.k] = b; });
        E.dm = q('.pr-dmenu'); E.btns.shampoo = q('.rm-ent.bath'); E.door = q('.rm-ent.front');      // 현관문 = Walk · Picnic 고르기 · 화장실 문 = 샤워 (아래 단추들과 같은 흐름)
        /* 214단계: 정해진 시간 방문 보상 말풍선 — 누르면 30코인 */
        E.tg = q('.tg-bub');
        if (E.tg) {
          E.tg.addEventListener('pointerdown', (e) => e.stopPropagation());
          E.tg.addEventListener('click', (e) => {
            e.stopPropagation(); const r = Pet.visitClaim(); E.tg.hidden = true;
            if (!r.ok) return;
            try { Sound.cash ? Sound.cash() : Sound.pop(); } catch (err) { /* 무시 */ }
            plus(`+${r.gain} coins`, 'coin'); beHappy(); setTimeout(() => { if (L && L.alive) say('고마워!', 1800); }, 1300);
          });
        }
        const act = { food: () => feedOrWater('food'), water: () => feedOrWater('water'), shampoo: startBath, clean: startClean, toys: affMenu };
        Object.entries(E.btns).forEach(([k, b]) => b.addEventListener('click', () => { if (sec.classList.contains('pr-empty')) { Sound.tap(); note('펫이 사는 집에서 할 수 있어요'); return; } if (busy || mode || D().status !== 'home') return; Sound.tap(); if (k !== 'toys') invClose(); act[k](); }));
        E.door.addEventListener('click', () => { if (sec.classList.contains('pr-empty')) { Sound.tap(); note('피크닉은 펫이 사는 집에서 갈 수 있어요'); return; } if (busy || mode || D().status !== 'home') return; Sound.tap(); if (!E.inv.hidden) invClose(); doorMenu(); });
        E.dm.querySelector('.dm-b[data-k="walk"]').addEventListener('click', () => { if (busy || mode || D().status !== 'home') return; Sound.tap(); affClose(); Shell.go(WalkScreen, {}); });      // Walk = 목줄·똥봉투 사는 산책 준비 화면 (Picnic은 피크닉 쪽 코드가 연결)
        E.dm.querySelector('.picnic-cta').addEventListener('click', () => { affClose(); });
        E.shade.addEventListener('pointerdown', (e) => { e.preventDefault(); invClose(); });                     // 바깥을 누르면 닫힘
        { const grip = E.inv.querySelector('.iv-grip'); let gy = null;                                              // 손잡이: 누르거나 아래로 끌면 닫힘
          grip.addEventListener('click', () => invClose());
          grip.addEventListener('pointerdown', (e) => { gy = e.clientY; }); grip.addEventListener('pointermove', (e) => { if (gy !== null && e.clientY - gy > 24) { gy = null; invClose(); } }); grip.addEventListener('pointerup', () => { gy = null; }); }
        const hdBreed = PID, hdKey = BB && Baby.key(hdBreed);
        const leaveIdleHD = mountRoomIdleHD(E.spr, hdKey, () => {
          const pet = D();
          return !!pet && pet.status === 'home' && !pet.outfit && Baby.key(hdBreed) === hdKey;
        });
        PetTouch.hit(E.spr); actLoad(actId(PID));
        E.g.clean.addEventListener('click', () => { if (D().status !== 'home') return; Sound.tap(); E.pop.hidden = !E.pop.hidden; if (!E.pop.hidden) popPaint(); careHint('clean'); });
        ['food', 'water', 'aff'].forEach((k) => E.g[k].addEventListener('click', () => { Sound.tap(); careHint(k); }));      // 298단계: 막대를 누르면 채우는 물품·행동이 반짝
        wirePointer(); wireFurn(); wireSponge(); wireClean(); wireBath3(); if (!BB) PetSheet.loadFull(PID, E.spr);
        E.clip = sec.querySelector('.pet-clip');
        if (E.accOff) E.accOff(); E.accOff = PetAcc.watch(E, BB ? Baby.accKey(PID) : PID, () => Pet.accOf());      // 156단계: 액세서리가 펫 그림을 따라감 · 206단계: 아기는 아기 기준점
        window.__clip = (n) => playClip(n); window.__clipState = () => ({ on: clipOn, ready: clipReady, has: !!CLIP });
        if (CLIP && E.clip) { const im = new Image(), myL = L; im.src = CLIP.img; (im.decode ? im.decode() : new Promise((ok) => { im.onload = ok; })).then(() => { if (L === myL && L.alive) { clipReady = true; if (E && E.nap && !busy && !mode) sleepFrame(true); } }, () => {}); }
        E.clock.hidden = true;      // 60단계: 활동 시간(수면 시간) 설정 단추 없앰
        { const v0 = Pet.view(); if (Math.random() < (PET_CONFIG.napChance || 0) && D().status === 'home' && v0 && Math.round(v0.low) >= 50) napStart(true); }      // 63단계: 들어오자마자 정함 · 71단계: 돌봄이 필요하면(게이지 하나라도 50% 미만) 낮잠 대신 깨어서 배고픔·목마름 얼굴을 보여 줌
        window.__petNap = (on) => (on ? napStart() : wake());      // 확인용
        window.__homeT = () => ({ HomeCore, FURN, FURN_LIST, FURN_PRE });      // 확인용: 가구 규칙 시뮬레이션
        window.__shopDump = () => ({ furn: FURN_LIST.filter((f) => !f.retired && !f.free).map((f) => [f.id, f.sp, f.line || '', f.tier || 0, f.style || '', f.price]), deco: DECO_LIST.map((d) => [d.id, d.price]) });      // 확인용: 상점 가격 목록 (가격 조정 계산)
        window.__furnTry = (line, tier) => { const sp = SP.id, f = FURN_LIST.find((x) => x.sp === sp && x.line === line && !x.retired && (!tier || x.tier === tier)); if (!f) return null; Pet.S.coins.balance += 500; Pet.buyFurn(f.id, 'test:' + Date.now()); const r = Pet.placeFurn(f.id, f.slots[0]); renderHome(); return { id: f.id, slot: f.slots[0], ok: r.ok }; };      // 확인용: 그 동물의 가구 하나를 사서 놓아 봄
        window.__furnSet = (style) => { const sp = SP.id, out = []; Pet.S.coins.balance += 5000;      // 확인용: 그 스타일 가구를 종류마다 하나씩 사서 놓음
          FURN_LIST.filter((f) => f.sp === sp && !f.retired && f.line && f.style === style && !f.free).forEach((f) => { if (out.some((o) => FURN[o].line === f.line)) return; Pet.buyFurn(f.id, 't:' + f.id + ':' + Date.now()); const h0 = Village.homes(Pet.S)[sp]; if (h0 && h0.items[f.id] && !h0.items[f.id].slot) { const sl = HomeCore.freeSlot(h0, f) || f.slots[0]; Pet.placeFurn(f.id, sl); } out.push(f.id); });
          homeKey = ''; renderHome(); return out; };
        window.__furnMove = (line, fx, fy) => { const el = furnEls().find((e) => lineOf(e) === line); if (!el) return null; const r = Pet.moveFurn(el.dataset.id, fx, fy); homeKey = ''; renderHome(); return r; };
        window.__houseIds = () => FURN_LIST.filter((f) => f.sp === SP.id && f.line === 'house' && !f.retired).map((f) => f.id); window.__placeHouse = (id) => { Pet.S.coins.balance += 500; if (!HomeCore.owned(Pet.S, id)) Pet.buyFurn(id, 't:' + id + Date.now()); Pet.placeFurn(id, 'backL'); homeKey = ''; renderHome(); return true; };
        window.__storeAsk = (line) => { const el = furnEls().find((e) => lineOf(e) === line); if (el) storeAsk(el); return !!el; }; window.__goHouse = (auto) => goHouse(!!auto); window.__leaveHouse = () => leaveHouse(false, true); window.__lampTap = () => { const el = furnEls().find((e) => lineOf(e) === 'lamp'); if (el) lampTap(el); return !!el; };
        window.__furnState = () => ({ inHouse: E.inHouse || null, houseGo: !!E.houseGo, dy: E.dy || 0, useId: E.useId || null, front: [...E.furnF.querySelectorAll('.f-item')].map((e) => e.dataset.id), lit: furnEls().filter((e) => e.classList.contains('lit')).map((e) => e.dataset.id), glows: E.glow.children.length, peek: !!document.querySelector('.f-peek') });
        window.__dishSpot = (food) => { const d = dishSpot(food); return d && { x: Math.round(d.x), y: Math.round(d.y), w: Math.round(d.w) }; };
        sec.querySelector('.study-main').addEventListener('click', () => { Sound.tap(); Shell.go(LangPick); });
        Grad.wire(E);      // 171단계: 졸업 버튼·한국 버튼·벽 사진
        if (typeof Friends !== 'undefined') { try { Friends.room(E, sec); } catch (e) { console.warn('friends room', e); } }
        try { Picnic.room(E, sec); } catch (e) { console.warn('picnic room', e); }      // 265단계: 피크닉 단추 · 피크닉 중이면 빈 방      // 226단계: 외출 중 빈 방 · 친구 펫 손님
        { const qb = sec.querySelector('.quest-cta'), ab = sec.querySelector('.album-cta');      // 207·208단계: 오늘의 퀘스트 · 포토카드 앨범
          if (qb) qb.addEventListener('click', () => { Sound.tap(); DailyQuest.open(); });
          if (ab) ab.addEventListener('click', () => { Sound.tap(); Shell.go(Album.Screen); });
          { const sb = sec.querySelector('.streak-cta'); if (sb) sb.addEventListener('click', () => { Sound.tap(); Shell.go(Stats, {}); }); }      // 앨범 아래: 나의 Streak · Statistics
          const rb = sec.querySelector('.pr-rank'); if (rb) rb.addEventListener('click', () => { Sound.tap(); Shell.go(Rank.Board); });
          VillageMap.wire(sec); Farm.wire(sec);      // 내 섬마을: 리더보드 아래 지도 버튼      // 226단계: 명예의 전당
          try { if (rb && typeof Chat !== 'undefined') Chat.badgeOn(rb); } catch (e) { /* 무시 */ }      // 305단계: 새 채팅 수
          DailyQuest.paintBtn(sec); Album.paintBtn(sec); StreakBtn.paint(sec); if (typeof Rank !== 'undefined') Rank.paintBtn(sec); }
        E.moveB = null;      // 279단계: 가구 옮기기 버튼은 없앰 — 가구를 1초 꾹 누르면 들림      // 164단계: 가구 옮기기 버튼      // 80단계: 산책      // 26단계: 언제든 공부하러
        L.on(document, 'pointerdown', (e) => { if (!E.ckp.hidden && !e.target.closest('.pr-ckp') && !e.target.closest('.pr-clock')) E.ckp.hidden = true; });
        sec.querySelectorAll('.pr-nav button').forEach((nb) => nb.addEventListener('click', () => { if (busy || mode || nb.dataset.k === 'room') return; Sound.tap(); Shell.go(Shop, {}); }));     // 방의 옆 버튼은 방·상점만 (7-Day Streak는 홈 화면에)
        const W = E.stage.getBoundingClientRect().width || 340;
        const sp0 = Pet.spot('home'); E.lastW = W; x = W * (sp0 ? sp0[0] : 0.5); face = 1; E.dog.style.setProperty('--face', 1); stopWalk(); x = W * (sp0 ? sp0[0] : 0.5); E.dog.style.left = x + 'px';      // 299단계: 들어 옮겨 둔 자리 window.__petMove = (f, run) => moveTo(stageBox().width * f, !!run); window.__playToy = (id, fx = 0.5) => { const sb = stageBox(); return playToy(id, { x: sb.width * fx, y: sb.height * FEETF - 40 }); };      // 확인용
        hud(); stackSide(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (L.alive) stackSide(); });
        if (D().status !== 'home') { ended(); return; }
        const touring = Tour.want();
        intro();
        if (!touring) L.later(() => roomTip(0), 3000);      // 241단계: 방에 들어올 때마다 숨은 규칙 하나 (둘러보기가 있으면 끝난 뒤에)
        L.later(async () => {   // 돌아오면 반갑게
          if (E.nap) return;                                          // 63단계: 낮잠 중이면 인사하러 오지 않음
          const vw = Pet.view();
          if (vw.low >= 40) { feel(['happy', 'wag'], 2200); if (!Pet.spot('home')) await moveTo(stageBox().width * 0.55, true); Voice.bark(D().breed); if (playClip('wave')) { clearTimeout(tempT); temp = []; paint(); } hearts(2); say(`안녕, ${esc(Pet.S.profile.nick)}!`, 1800); }
          else { if (!Pet.spot('home')) await moveTo(stageBox().width * 0.45, false); say(vw.aff < 30 ? '돌봐주세요…' : '안녕…', 2600); if (vw.aff < 30) { lastWhine = Date.now(); Voice.whimper(D().breed); } }
        }, 350);
        L.later(idle, 6000);
        if (CLIP) L.later(blinkLoop, 4200);
        L.every(() => { if (busy || mode) return; const vw = Pet.settleIfEnded(); if (vw && vw.status !== 'home') ended(); else hud(); }, 15000);
        const offG = Pet.on((t) => { if (t === 'gift' && L.alive && v.isConnected) { homeKey = ''; renderHome(); } });      // 선물 가구를 받으면 방에 바로
        const off = Pet.on((t) => { if (t === 'change' && !busy && !mode && L.alive) { if (D() && D().status !== 'home') ended(); else hud(); } });
        const onSize = () => { const W2 = stageBox().width; if (!W2 || Math.abs(W2 - (E.lastW || 0)) < 0.5) return; stopWalk(); x = clampX(x * W2 / (E.lastW || W2)); E.lastW = W2; stopWalk(); E.dog.style.left = x + 'px'; };   // 크기가 바뀌어도 같은 비율 위치
        if (window.ResizeObserver) { E.ro = new ResizeObserver(() => { fit(); onSize(); stackSide(); Grad.paint(E); }); E.ro.observe(E.room); { const mc = document.getElementById('btnMe'); if (mc) E.ro.observe(mc); } } else L.on(window, 'resize', () => { fit(); onSize(); stackSide(); });
        fit(); onSize(); spotFit(); { const sp1 = Pet.spot('home'); if (sp1) { x = clampX(sp1[0] * stageBox().width); E.dog.style.left = x + 'px'; } }
        pickWire();      // 299단계: 꾹 눌러 들어 옮기기
        /* 뒤로(화면 버튼·휴대폰 뒤로): 열린 창 → 청소 → 목욕 순서로 먼저 닫음 */
        Shell.esc(() => {
          if (E.pop && !E.pop.hidden) { E.pop.hidden = true; return true; }
          if (E.inv && !E.inv.hidden) { invClose(); return true; }
          if (mode === 'clean') { if (CL && !CL.paid) cancelClean(); return true; }        // 161단계: 청소 중 뒤로 = ✕와 같음 (청소 전으로 되돌리고 방에 머묾)
          if (mode === 'bath' || mode === 'rinse') { cancelBath(); return true; }
          if (mode === 'bath3') { bath3Cancel(); return true; }
          return false;
        });
        L.on(document, 'visibilitychange', () => { if (document.hidden) vacOn(false); });
        this.off = () => { off(); offG(); leaveIdleHD(); };
      });
    }
    function unmount() { window.LPGPTArtTurn?.stop('unmount'); stopClip(); if (E) { cancelAnimationFrame(E.bubbleRaf||0);clearTimeout(E.bt); if (E.accOff) { E.accOff(); E.accOff = null; } hamsterController?.abort(); E.careMotion?.(); if (E.pick) { E.pick.destroy(); E.pick = null; } E.lifted = false; clearInterval(E.slT); clearInterval(E.wfT); E.slOn = E.wfOn = false; E.bfOn = ''; } clipReady = false; if (E && E.dragEnd && drag) E.dragEnd(); document.querySelectorAll('.iv-ghost').forEach((g) => g.remove()); pd = null; rubFlush(); clearTimeout(rubT); vacOn(false); if (B3) { clearInterval(B3.iv); if (B3.loop) B3.loop.stop(); B3 = null; } { const ms = app.querySelector('.logo .pr-state'); if (ms) ms.remove(); } if (E && E.ro) { E.ro.disconnect(); E.ro = null; } if (L) L.end(); if (Room.off) Room.off(); clearTimeout(tempT); clearTimeout(happyT); happyUntil = 0; busy = false; mode = null; vac = null; playExpr = ''; Sound.stopClips(); }
    return { id: 'room', mount, unmount };
  })();

  /* ───────── Pet Shop: 지금 키우는 동물에 맞는 상품만 ─────────
     Care(먹이·물·위생, 소모품) · Furniture(가구·생활용품) · Decor(장식) · My Items(산 가구 놓기·보관)
     가구는 한 번만 결제하는 영구 소유품. 사면 빈 추천 자리에 바로 놓이고, 집에 들어가면 보임 */
  UI_ICON_SRC.stash = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 8h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#F7C873"/><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5V8H3z" fill="#E59A3C"/><path d="M9.5 12h5" stroke="#8A5A1C" stroke-width="2" stroke-linecap="round"/></svg>');      // 보관 탭: 보관 버튼과 같은 상자 그림
  const SHOP_TAB_IC = { care: 'food', furniture: 'bed', toys: 'toys', decor: 'decor', wear: 'hat', farm: 'potato', mine: 'stash' };      // 탭은 글자 없이 앱 그림 (ui_icons_shop.js)
  const SHOP_TABS = [['care', 'Care'], ['toys', 'Toys'], ['furniture', 'Furniture'], ['decor', 'Decor'], ['wear', 'Wear'], ['farm', 'Farm'], ['mine', 'Storage']].filter(([k]) => k !== 'wear' || !PET_CONFIG.accOff);      // 12/22: no Wear tab while accessories are off      // 298단계: Accessories → Wear · My Items → Storage      // 158단계: 착용하는 것은 모두 Accessories
  /* 자리 고르기: 놓을 수 있는 자리만. 다른 물건이 있으면 그 물건은 보관함으로 */
  const SlotSheet = (() => {
    let el = null;
    function close() { if (el) { el.remove(); el = null; } }
    function open(id, done) {
      close();
      const f = FURN[id], hm = Village.homes(Pet.S)[f.sp];
      { const only = f.slots.filter((sl) => HOME_SLOTS[f.sp][sl]); if (only.length === 1) { const r = hm.items[id] && hm.items[id].slot === only[0] ? { ok: true } : Pet.placeFurn(id, only[0]); done(r, only[0]); return; } }      // 자리가 하나뿐이면(그릇·물병) 묻지 않음 — 이미 그 자리여도 시트 없이
      { const can = f.slots.filter((sl) => HOME_SLOTS[f.sp][sl] && !(hm.items[id] && hm.items[id].slot === sl));      // 247단계: 놓을 자리가 하나뿐이면(밥그릇) 묻지 않고 바로 — 있던 것은 My Items로, 옮겨 둔 위치는 그대로
        if (can.length === 1) { const r = Pet.placeFurn(id, can[0]); done(r, can[0]); return; }
        /* 273단계: 묻지 않고 알아서 — 빈자리가 있으면 그중 첫 자리, 없으면 첫 자리에 (있던 것은 My Items로). 모든 가구 같음 */
        if (can.length > 1) { const sl = can.find((x) => !HomeCore.conflicts(hm, f, x).length) || can[0]; const r = Pet.placeFurn(id, sl); done(r, sl); return; } }
      const opts = f.slots.filter((sl) => HOME_SLOTS[f.sp][sl]).map((sl) => {
        const here = hm.items[id] && hm.items[id].slot === sl, cs = here ? [] : HomeCore.conflicts(hm, f, sl);
        return `<button type="button" class="slot-opt ${here ? '' : cs.length ? 'swap' : 'free'}" data-s="${sl}" ${here ? 'disabled' : ''}><b>${SLOT_LABEL[sl]}</b><small>${here ? 'It is here now' : cs.length ? `Swap: ${cs.map((o) => 'the ' + esc(FURN[o].name)).join(' and ')} will move to My Items` : 'Empty spot'}</small></button>`;
      }).join('');
      el = h('div', 'sheet-bg');
      el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="Choose a spot"><div class="sh-head"><b>Where should the ${esc(f.name)} go?</b><button class="icon-btn x" type="button" aria-label="Close">✕</button></div><div class="slot-list">${opts}</div></div>`;
      document.body.appendChild(el);
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelector('.x').addEventListener('click', close);
      el.querySelectorAll('.slot-opt:not([disabled])').forEach((b) => b.addEventListener('click', () => { const r = Pet.placeFurn(id, b.dataset.s); close(); done(r, b.dataset.s); }));
    }
    return { open, close, isOpen: () => !!el };
  })();
  /* 벽지·바닥 미리보기: 사기 전에 방에 적용된 모습을 보여 줌 (코인은 그대로) */
  const DecoPreview = (() => {
    let el = null;
    function close() { if (el) { el.remove(); el = null; } }
    function open(id, act) {
      close();
      const it = DECO[id], d = Pet.deco(), wall = it.kind === 'wall' ? it : DECO[d.wall], floor = it.kind === 'floor' ? it : DECO[d.floor], D = Pet.S.dog;
      const own = Pet.ownsDeco(id), on = d[it.kind] === id;
      el = h('div', 'sheet-bg');
      el.innerHTML = `<div class="sheet dc-sheet" role="dialog" aria-modal="true" aria-label="${it.full}"><div class="sh-head"><b>${it.full}</b><button class="icon-btn x" type="button" aria-label="Close">✕</button></div>
        <div class="dc-room" data-wall="${wall.theme}" data-floor="${floor.theme}"><div class="w${wall.sheet ? ' tiled' : ''}" style="background-image:url(${decoPic(wall)})"></div><div class="f${floor.sheet ? ' tiled' : ''}" style="background-image:url(${decoPic(floor)})"></div>${D ? `<div class="p">${dogSVG(D.breed)}</div>` : ''}</div>
        ${on ? '<span class="dc-eq big">Equipped</span>' : `<button type="button" class="cta dc-go">${own ? 'Apply' : `${coinIc()}<span>${it.price}</span>`}</button>`}</div>`;
      document.body.appendChild(el);
      el.addEventListener('click', (e) => { if (e.target === el) close(); });
      el.querySelector('.x').addEventListener('click', close);
      const go = el.querySelector('.dc-go'); if (go) go.addEventListener('click', () => { close(); act(); });
    }
    return { open, close, isOpen: () => !!el };
  })();
  const Shop = {
    id: 'shop', tab: 'care',
    unmount() { SlotSheet.close(); DecoPreview.close(); },
    mount(v, opt) {
      myTabs(v, 'shop'); v.classList.add('scroll');
      { const pv = Shell.prev && Shell.prev(); Shop.fromBath = !!(pv && pv[0] === Bathroom.Screen); }      // 300단계: 화장실에서 꾸미러 왔으면 뒤로 = 화장실
      { const pv = Shell.prev && Shell.prev(); if (pv && pv[0] && pv[0].id === 'farm') Shop.fromFarm = pv; else if (!(pv && pv[0] && pv[0].id === 'shop')) Shop.fromFarm = null; }      // 농장에서 샵으로 왔으면 뒤로 = 농장
      Shell.back(() => { if (Shop.fromFarm) Shell.go(Shop.fromFarm[0], Shop.fromFarm[1] || {}); else if (Shop.fromBath && Pet.ready && Pet.S && Pet.S.dog && Pet.S.dog.status === 'home') Shell.go(Bathroom.Screen, {}); else if (Pet.ready && Pet.S && Pet.S.dog) Shell.go(Room, {}); else myBack(); });      // 22단계: 펫 가게의 뒤로 = 내 펫 방 (방의 뒤로가 들어오기 전 화면)
      if (opt && opt.tab) Shop.tab = opt.tab;
      Shop.focus = opt && opt.focus || null;
      waitReady(v, () => {
        const S = Pet.S, D = S.dog, sp = D ? spOf(D.breed).id : null;
        if (sp) Pet.home(sp);
        const sec = h('section', 'shop', `          <nav class="sh-tabs ic" role="tablist">${SHOP_TABS.map(([k, l]) => `<button type="button" role="tab" data-k="${k}" aria-label="${l}">${SHIC(SHOP_TAB_IC[k])}</button>`).join('')}</nav><div class="shop-body"></div><p class="shop-msg" role="status" aria-live="polite"></p>`);
        v.appendChild(sec);
        const body = sec.querySelector('.shop-body'), msg = sec.querySelector('.shop-msg');
        Shell.esc(() => { if (DecoPreview.isOpen()) { DecoPreview.close(); return true; } if (SlotSheet.isOpen()) { SlotSheet.close(); return true; } return false; });
        let lockBuy = false;
        const once = () => { if (lockBuy) return false; lockBuy = true; setTimeout(() => { lockBuy = false; }, 450); return true; };          // 두 번 눌러도 한 번만
        const opId = (k) => k + ':' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const say = (html, cls) => { msg.className = 'shop-msg' + (cls ? ' ' + cls : ''); msg.innerHTML = html; const r = msg.querySelector('.go-room'); if (r) r.addEventListener('click', () => Shell.go(Room, {})); const m = msg.querySelector('.go-mine'); if (m) m.addEventListener('click', () => { Shop.tab = 'mine'; render(); }); };
        const refuse = (btn, r) => {      // 잔액 부족: 경고음 + 흔들기 + 안내. 결제·지급은 하지 않음
          Sound.error(); btn.classList.remove('nope'); void btn.offsetWidth; btn.classList.add('nope');
          say(r.why === 'owned' ? 'You already have this.' : r.why === 'coins' ? (r.zero ? 'No coins left. Practice to earn more.' : 'Not enough coins.') : 'Please try again.', 'warn');
          if (r.why === 'coins') StudyCTA.nudge(v);      // 26단계: 코인이 모자라면 공부하러 가기 버튼이 통통
        };
        const priceTag = (p) => `<span class="price">${coinIc()}<span>${p}</span></span>`;
        /* Care: 먹이·물·위생용품 (동물마다 이름·그림만 다름, 값·회복량은 같음) */
        /* 300단계(패치 H): 물·밥·샴푸를 연달아 사도 카드·단추는 그대로 — 개수와 잔액만 바로 바뀜 (다시 그리며 튀지 않게) */
        let refreshBible = null;
        function refreshCare() {
          const { inv, coins } = Pet.S;
          for (const card of body.querySelectorAll('.sh-care')) {
            const item = PetCore.ITEM[card.dataset.item]; if (!item) continue;
            const count = inv[item.id] || 0, have = card.querySelector('.have');
            if (have.textContent !== `×${count}`) { have.textContent = `×${count}`; have.setAttribute('aria-label', `You have ${count}`); }
            card.querySelector('.buy').classList.toggle('short', coins.balance < item.price);
          }
          if (refreshBible) refreshBible();
        }
        function careCard(it, i) {
          const c = h('div', 'tile-card sh-item sh-care'); c.style.setProperty('--i', i); c.dataset.item = it.id;
          c.innerHTML = `<span class="sh-ic" role="img" aria-label="${esc(itemName(it))}">${itemIc(it.id)}</span><span class="have"></span>
            <button class="buy" type="button" aria-label="Buy ${itemName(it)} for ${it.price} coins">${coinIc()}<span>${it.price}</span></button>`;
          const buy = c.querySelector('.buy');
          buy.addEventListener('click', () => {
            const r = Pet.buy(it.id, opId('buy:' + it.id));
            if (!r.ok) return refuse(buy, r);
            refreshCare(); Sound.cash();
          });
          return c;
        }
        /* 61단계: Revival Bible — Care 맨 아래. 세상을 떠난 펫에게만 구매(=바로 부활). 산 펫에게는 보이기만 */
        let rvBusy = false;
        function bibleCard(i) {
          const P = PET_CONFIG.revive.price;
          const c = h('div', 'tile-card sh-item sh-bible sq'); c.style.setProperty('--i', i); c.id = 'sh-bible';      // 228단계: 다른 Care 상품과 같은 네모 카드 (펫 샴푸 옆)
          const btn = `<button class="buy rv" type="button" disabled aria-label="Revive for ${P} coins">${coinIc()}<span>${P}</span></button>`;      // 298단계: 'Revive' 글씨 없이 코인 값만 (다른 상품 단추와 같게)
          c.innerHTML = `<span class="sh-ic" role="img" aria-label="Revival Bible"><img src="img/bible.webp" alt="" draggable="false"></span>${btn}`;
          const b = c.querySelector('.rv');
          let deathId = null, petAt = null;      // 구매 대상 펫·사망 회차 (refreshBible이 그때그때 고정)
          refreshBible = () => {
            const vw = Pet.view(), dead = !!(vw && vw.status === 'dead'), short = Pet.S.coins.balance < P;
            deathId = dead ? vw.endAt : null; petAt = Pet.S.dog ? Pet.S.dog.id : null;
            c.classList.toggle('on', dead); b.classList.toggle('short', !dead || short); b.disabled = !dead || short || rvBusy;
          };
          refreshBible();
          b.addEventListener('click', () => {
            if (rvBusy || b.disabled) return; rvBusy = true; b.disabled = true;               // 누르는 동안·처리 중에는 다시 못 누름
            if (!Pet.S.dog || Pet.S.dog.id !== petAt) { rvBusy = false; say('Please try again.', 'warn'); render(); return; }
            const r = Pet.revive(deathId);
            if (r.ok) { window.__revived = (window.__revived || 0) + 1; Sound.cash(); revivedFx(); return; }
            rvBusy = false; Sound.error();
            say(r.why === 'coins' ? 'Not enough coins.' : r.why === 'alive' || r.why === 'done' ? 'Your pet is already back.' : 'Please try again.', 'warn'); render();
          });
          return c;
        }
        function revivedFx() {                                           // 짧고 부드러운 빛 + 안내 → My Pet (저장은 이미 끝남)
          const fx = h('div', 'rv-fx', '<i class="rv-glow"></i><b>Your pet is back!</b>'); document.body.appendChild(fx);
          Sound.sparkle && Sound.sparkle();
          setTimeout(() => { fx.classList.add('out'); setTimeout(() => fx.remove(), 400); Shell.go(Room, {}); }, 1500);
        }
        /* 공·씹는 장난감(놀이용, 영구) · 목걸이/리본(착용) — 예전 상품 그대로 */
        function toyCard(it, i) {
          const pr = PetCore.priceOf(it, sp), toy = it.kind === 'toy', n = toy ? S.inv[it.id] || 0 : 0, own = !toy && !!S.owned[it.id], c = h('div', 'tile-card sh-item' + (toy ? ' sh-toy' : '') + (own ? ' owned' : '')); c.style.setProperty('--i', i);      // 장난감은 소모품: 1개 = 놀이 1번
          c.innerHTML = `<span class="sh-ic${it.premium ? ' big' : ''}" role="img" aria-label="${esc(itemName(it))}">${itemIc(it.id)}</span>${toy ? '' : `<b>${itemName(it)}</b>`}${it.kind === 'toy' ? `<small class="tier ${PetCore.tierOf(it, sp).id}">${PetCore.tierOf(it, sp).tag}</small><span class="sh-aff" aria-label="Affection +${PetCore.toyGain(it.id, sp)} each play">${IC.love}+${PetCore.toyGain(it.id, sp)}</span>${n ? `<span class="sh-n" aria-label="You have ${n}">×${n}</span>` : ''}` : ''}${own ? priceTag(pr) : ''}
            ${own ? (it.id === 'collar' ? `<span class="st placed">${S.wear.collar ? 'Wearing' : 'Owned'}</span><button class="ghost wear" type="button">${S.wear.collar ? 'Take off' : 'Put on'}</button>` : '<span class="st owned">Owned</span>')
              : `<button class="buy${S.coins.balance < pr ? ' short' : ''}" type="button" aria-label="Buy ${itemName(it)} for ${pr} coins">${coinIc()}<span>${pr}</span></button>`}`;
          const buy = c.querySelector('.buy');
          if (buy) buy.addEventListener('click', () => { if (!once()) return; const r = Pet.buy(it.id, opId('buy:' + it.id)); if (r.ok) { Sound.cash(); render(); return; } refuse(buy, r); });
          const wear = c.querySelector('.wear'); if (wear) wear.addEventListener('click', () => { Pet.wear(!S.wear.collar); Sound.pop(); render(); });
          return c;
        }
        /* 156단계: Wear (강아지) — 그림을 누르면 입어 보기(미리보기, 저장 안 함) · 사기 → 바로 착용 · Wear / Take off.
           머리 1개 + 목 1개, 강아지마다 따로 저장. 장난감 4종은 Toys에서 산 것(또는 여기서 사기)을 머리에 얹을 수 있음. 착용·미리보기는 꾸미기라 보상 없음 */
        function wearTab() {
          const pid = petId(D.breed), fr = frameOf(pid, true), box = h('div', 'wr');
          const oldCollar = () => { if (!Pet.S.owned.collar) return; const it = PetCore.ITEM.collar, row = h('section', 'sh-line', `<div class="shop-grid wr-grid"></div>`); row.querySelector('.wr-grid').appendChild(toyCard(it, 0)); box.appendChild(row); };      // 예전에 산 목걸이·리본
          if (!(typeof PetAcc !== 'undefined' && PetAcc.has(pid))) { box.appendChild(h('p', 'mi-empty', 'Wear is for puppies for now. More friends are coming soon!')); oldCollar(); return box; }
          if (Shop.tryPet !== D.id) { Shop.tryPet = D.id; Shop.try = {}; }
          const T = Shop.try, worn = () => Pet.accOf(), shown = () => { const w = worn(); return { head: 'head' in T ? T.head : w.head, neck: 'neck' in T ? T.neck : w.neck }; };
          const nm = (a) => esc(PetCore.ACC[a.id].name);      // 강아지 장난감으로 놀 수 있는 동물 (강아지·기린·나무늘보)
          const bb = typeof Baby !== 'undefined' ? Baby.key(pid) : '', ak = bb ? Baby.accKey(pid) : pid;      // 206단계: 아기(·기타 동물)는 지금 그림 + 그 그림의 기준점으로 입어 보기
          const fig = h('div', 'wr-fig', `<span class="wr-pet" style="aspect-ratio:${fr[2]}/${fr[3]}">${bb ? `<span class="pet-spr baby" style="${Baby.roomStyle(pid, fr, 0)}"></span><span class="bb-acc" style="${Baby.accStyle(pid, fr)}">${PetAcc.layer(ak, fr, shown())}</span>` : `<span class="pet-spr" data-sheet="${pid}" style="${sprStyle(pid, 'normal', fr)}"></span>${PetAcc.layer(pid, fr, shown())}`}</span>`);
          box.appendChild(fig);
          const lay = fig.querySelector('.pa-l');
          const paintFig = () => {
            const w = worn(), v = shown(); PetAcc.set(lay, ak, v);
            box.querySelectorAll('.wr-card').forEach((c) => { const a = PetCore.ACC[c.dataset.id]; c.classList.toggle('on', v[a.slot] === a.id); c.querySelector('.wr-pic').setAttribute('aria-pressed', String(v[a.slot] === a.id)); });
          };
          const card = (a, i) => {
            const playable = a.toy && canPlayToy(PetCore.ITEM[a.id], sp);
            const it = PetCore.ACC[a.id], own = Pet.accOwn(a.id), w = worn(), on = w[a.slot] === a.id, n = playable ? S.inv[a.id] || 0 : 0;
            const c = h('div', 'tile-card sh-item wr-card' + (own ? ' owned' : '')); c.dataset.id = a.id; c.style.setProperty('--i', i);
            c.innerHTML = `<button type="button" class="wr-pic" aria-label="Try on ${nm(a)}">${PetAcc.img(a.id)}</button>${a.toy && n ? `<span class="sh-n" aria-label="You have ${n} to play">×${n}</span>` : ''}
              ${own ? `<button class="ghost slim wr-wear${on ? ' off' : ''}" type="button" aria-label="${on ? 'Take off' : 'Wear'} ${nm(a)}">${on ? CHECK_IC : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8a2.3 2.3 0 1 0-2.3-2.3"/><path d="M12 8v1.6L3.6 15.6a1.7 1.7 0 0 0 1 3.1h14.8a1.7 1.7 0 0 0 1-3.1L12 9.6"/></svg>'}</button>` : `<button class="buy${S.coins.balance < it.price ? ' short' : ''}" type="button" aria-label="Buy ${nm(a)} for ${it.price} coins">${coinIc()}<span>${it.price}</span></button>`}`;
            c.querySelector('.wr-pic').addEventListener('click', () => { Sound.tap(); const v = shown(); T[a.slot] = v[a.slot] === a.id ? null : a.id; if (T[a.slot] === worn()[a.slot]) delete T[a.slot]; paintFig(); });
            const wb = c.querySelector('.wr-wear');
            if (wb) wb.addEventListener('click', () => { const r = Pet.accWear(a.id, !on); if (!r.ok) { Sound.error(); return; } Sound.pop(); delete T[a.slot]; say(on ? `Took off the ${nm(a)}.` : `${nm(a)} on!`); keep(render); });
            const buy = c.querySelector('.buy');
            if (buy) buy.addEventListener('click', () => {
              if (!once()) return;
              const r = a.toy && playable ? Pet.buy(a.id, opId('buy:' + a.id)) : Pet.accBuy(a.id, opId('acc:' + a.id), a.toy);      // 놀 수 있는 동물은 장난감으로(수량 +1), 아니면 장식으로만
              if (!r.ok) { refuse(buy, r); return; }
              Sound.cash(); Pet.accWear(a.id, true); delete T[a.slot];
              keep(render);
            });
            return c;
          };
          let n = 0;
          PET_CONFIG.accCats.forEach(([cat, title]) => {
            const list = PET_CONFIG.acc.filter((a) => a.cat === cat && !a.retired && !a.hide && PetAcc.META[a.id]); if (!list.length) return;      // 168단계: 그만 파는 것은 빼고
            const row = h('section', 'sh-line', `<div class="shop-grid wr-grid"></div>`), g = row.querySelector('.wr-grid'); row.setAttribute('aria-label', title);
            list.forEach((a) => g.appendChild(card(a, n++))); box.appendChild(row);
          });
          oldCollar();
          paintFig();
          return box;
        }
        const keep = (fn) => { const sc = document.scrollingElement || document.documentElement, y = sc.scrollTop, vy = v.scrollTop; fn(); sc.scrollTop = y; v.scrollTop = vy; };      // 다시 그려도 보던 자리 그대로
        /* 가구·장식: Buy → Owned(보관 중) → Placed(방에 있음) */
        function furnCard(f, i) {
          const rec = Village.homes(S)[sp].items[f.id], own = !!rec, c = h('div', 'tile-card sh-item' + (own ? ' owned' : '')); c.style.setProperty('--i', i);
          const wide = f.vb[0] / f.vb[1] > 2.2;
          c.innerHTML = `<span class="sh-art${wide ? ' wide' : ''}">${furnSVG(f)}</span><b>${f.name}</b>${own ? priceTag(f.price) : ''}
            ${!own ? `<button class="buy${S.coins.balance < f.price ? ' short' : ''}" type="button" aria-label="Buy ${f.name} for ${f.price} coins">${coinIc()}<span>${f.price}</span></button>`
              : rec.slot ? `<span class="st placed">Placed · ${SLOT_LABEL[rec.slot]}</span>` : `<span class="st owned">Owned</span><button class="ghost slim pl" type="button">Place</button>`}`;
          const buy = c.querySelector('.buy');
          if (buy) buy.addEventListener('click', () => {
            if (!once()) return;
            const r = Pet.buyFurn(f.id, opId('furn:' + f.id));
            if (!r.ok) return refuse(buy, r);
            Sound.cash();
            say(r.slot ? `<button type="button" class="go-room">See my room</button>`
              : `<button type="button" class="go-mine">Storage</button>`);
            render(); const n = body.querySelector(`[data-f="${f.id}"]`); if (n) n.classList.add('pop');
          });
          const pl = c.querySelector('.pl'); if (pl) pl.addEventListener('click', () => { Sound.tap(); placeIt(f.id); });
          c.dataset.f = f.id;
          return c;
        }
        const dupFree = (f) => sp === 'hamster' && f.tier === 1 && !f.free && (f.bottle || f.dish) && !Village.homes(S)[sp].items[f.id];      // 무료 그릇·물병과 똑같은 그림·기능의 40코인 Basic은 안 보임
        /* 등급 카드: 그림 · 별(등급) · 동전 값. 산 뒤에는 ✓(방에 있음) 또는 놓기 버튼 */
        function tierCard(f, i) {
          const rec = Village.homes(S)[sp].items[f.id], own = !!rec, c = h('div', `tile-card sh-tier t${f.tier}${own ? ' owned' : ''}${rec && rec.slot ? ' placed' : ''}`);
          c.style.setProperty('--i', i); c.title = `${f.name} · ${f.price} coins`; c.dataset.f = f.id;
          c.innerHTML = `<span class="tier-art">${furnSVG(f)}</span>${f.free ? '<span class="sh-free">Free</span>' : ''}
            ${!own ? (f.free ? `<button class="buy free" type="button" aria-label="Get ${f.name} for free">Get</button>` : `<button class="buy${S.coins.balance < f.price ? ' short' : ''}" type="button" aria-label="Buy ${f.name} for ${f.price} coins">${coinIc()}<span>${f.price}</span></button>`)
              : rec.slot ? `<button class="st-in" type="button" aria-label="${f.name} is in your room. Move it">${CHECK_IC}</button>` : `<button class="pl" type="button" aria-label="Place ${f.name} in your room">${PLACE_IC}</button>`}`;
          const buy = c.querySelector('.buy');
          if (buy) buy.addEventListener('click', () => {
            if (!once()) return;
            const r = Pet.buyFurn(f.id, opId('furn:' + f.id));
            if (!r.ok) return refuse(buy, r);
            Sound.cash();
            say(r.slot ? `<button type="button" class="go-room">See my room</button>` : `<button type="button" class="go-mine">Storage</button>`);      // 229단계: 이름·✓ 문구 없이 단추만
            render(); const n = body.querySelector(`[data-f="${f.id}"]`); if (n) n.classList.add('pop');
          });
          const mv = c.querySelector('.st-in, .pl'); if (mv) mv.addEventListener('click', () => { Sound.tap(); placeIt(f.id); });
          return c;
        }
        /* 벽지·바닥 카드: 미리보기 그림 · 짧은 이름 · Buy · 200 / Apply / Equipped */
        function decoAct(it, btn) {
          if (Pet.ownsDeco(it.id)) { if (Pet.applyDeco(it.id).ok) { Sound.pop(); say(`<button type="button" class="go-room">See my room</button>`); render(); } return; }
          if (!once()) return;
          const r = Pet.buyDeco(it.id, opId('deco:' + it.id));
          if (r.ok) { Sound.cash(); say(`<button type="button" class="go-room">See my room</button>`); render(); return; }
          Sound.error(); const b2 = btn && btn.isConnected ? btn : body.querySelector(`[data-d="${it.id}"] .dc-buy`); if (b2) { b2.classList.remove('nope'); void b2.offsetWidth; b2.classList.add('nope'); }
          say(r.why === 'coins' ? `Need ${r.need} more coins.` : r.why === 'owned' ? 'You already have this.' : 'Please try again.', 'warn');
          if (r.why === 'coins') StudyCTA.nudge(v);
        }
        const bgThumb = (u) => (decoThumbs[u] ||= fetch(u).then((r) => { if (!r.ok) throw Error(r.status); return r.blob(); }).then((b) => createImageBitmap(b, { resizeWidth: 640, resizeQuality: 'medium' })).then((m) => {
          const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); m.close();
          return new Promise((ok) => c.toBlob((b) => ok(b ? URL.createObjectURL(b) : u), 'image/webp', 0.9));
        }).catch(() => u));      // 카드에는 줄인 그림 (1668px 원본을 카드마다 풀면 탭이 0.5초 멈춤)
        const bgIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const el = e.target; bgIO.unobserve(el); bgThumb(el.dataset.bg).then((u) => { el.style.backgroundImage = `url(${u})`; }); }), { rootMargin: '240px 0px' }) : null;
        const lazyBg = (el) => { if (!el) return; if (bgIO) bgIO.observe(el); else el.style.backgroundImage = `url(${el.dataset.bg})`; };
        function decoCard(it, i) {
          const d = Pet.deco(), own = Pet.ownsDeco(it.id), on = d[it.kind] === it.id, c = h('div', `tile-card sh-deco${on ? ' on' : ''}`);
          c.style.setProperty('--i', i); c.dataset.d = it.id;
          c.innerHTML = `<button type="button" class="dc-prev ${it.kind}${it.sheet ? ' tiled' : ''}" data-bg="${decoPic(it)}" aria-label="Preview ${it.full}"></button>
            ${on ? '<span class="dc-eq">Equipped</span>' : own ? '<button type="button" class="dc-apply">Apply</button>' : `<button type="button" class="dc-buy${S.coins.balance < it.price ? ' short' : ''}" aria-label="Buy ${it.full} for ${it.price} coins">${coinIc()}<span>${it.price}</span></button>`}`;
          c.querySelector('.dc-prev').addEventListener('click', () => { Sound.tap(); DecoPreview.open(it.id, () => decoAct(it)); });
          const b = c.querySelector('.dc-apply, .dc-buy'); if (b) b.addEventListener('click', () => decoAct(it, b));
          lazyBg(c.querySelector('.dc-prev'));      // 79단계: 화면에 보일 때만 그림을 풂 (Decor 탭을 열 때 0.5초 멈춤 방지)
          return c;
        }
        /* 문 (Decor): 벽지·바닥과 따로 삼 — 한 번 사면 영구, 두 문 함께·현관문·화장실문에 코인 없이 적용. 카드 하나가 왼쪽 현관문 + 오른쪽 화장실문을 나란히 · 낡은 문이 기본(무료) · 싼 것부터 */
        const doorSeen = new Set();      // 문 고르는 버튼은 글자 없이 아이콘만
        
        const doorIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const el = e.target; doorIO.unobserve(el); el.src = el.dataset.src; }), { rootMargin: '240px 0px' }) : null;
        const doorThumb = (id, slot) => {      // 썸네일은 화면에 보일 때만 받음 (이미 받은 건 바로)
          const u = DoorArt.url(id, slot), im = document.createElement('img');
          im.className = 'dr-img ' + slot; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.draggable = false; im.decoding = 'async'; im.dataset.src = u;
          im.addEventListener('load', () => doorSeen.add(u)); im.addEventListener('error', () => im.classList.add('bad'));
          if (doorSeen.has(u) || !doorIO) im.src = u; else doorIO.observe(im);
          return im;
        };
        let doorSig = '';
        function doorAct(t, btn) {
          const scope = 'both';      // 문은 항상 앞문·욕실 문 함께
          if (Pet.ownsDoor(t.id)) { const r = Pet.applyDoors(scope, t.id); if (!r.ok) { Sound.error(); say('Please try again.', 'warn'); return; } Sound.pop(); say(`<button type="button" class="go-room">See my room</button>`); render(); return; }
          if (!once()) return;
          const r = Pet.buyDoor(t.id, opId('door:' + t.id));
          if (r.ok) { Pet.applyDoors(scope, t.id); Sound.cash(); say(`<button type="button" class="go-room">See my room</button>`); render(); return; }
          Sound.error(); const b2 = btn && btn.isConnected ? btn : body.querySelector(`[data-door="${t.id}"] .dc-buy`); if (b2) { b2.classList.remove('nope'); void b2.offsetWidth; b2.classList.add('nope'); }
          say(r.why === 'coins' ? `Need ${r.need} more coins.` : r.why === 'owned' ? 'You already have this.' : 'Please try again.', 'warn');
          if (r.why === 'coins') StudyCTA.nudge(v);
        }
        function doorsSection(st) {
          const all = DoorArt.list(), styleOf = (id) => DECO_STYLE[id] || id;
          const cur = ['front', 'bath'].map((k) => DecoCore.doorTheme(Pet.S, k));
          const ts = all.map((t, i) => ({ t, i })).filter((x) => st === 'all' || styleOf(x.t.id) === st).sort((a, b) => Pet.doorPrice(a.t.id) - Pet.doorPrice(b.t.id) || a.i - b.i).map((x) => x.t);      // 싼 것부터 (낡은 문 무료가 맨 앞)
          doorSig = all.map((t) => t.id + ':' + t.name).join('|');
          const row = h('section', 'sh-line dr-line'); row.setAttribute('aria-label', 'Doors');
          const g = h('div', 'dc-grid dr-grid'); row.appendChild(g);
          ts.forEach((t, i) => {
            const own = Pet.ownsDoor(t.id), price = Pet.doorPrice(t.id), on = cur.every((x) => x === t.id);
            const c = h('div', `tile-card sh-door dr-card${on ? ' on' : ''}`); c.style.setProperty('--i', i); c.dataset.door = t.id;
            c.innerHTML = `<div class="dr-prev" role="img" aria-label="${esc(t.name)} doors"></div>${on ? '<span class="dc-eq">Equipped</span>' : own ? '<button type="button" class="dc-apply">Apply</button>' : `<button type="button" class="dc-buy${S.coins.balance < price ? ' short' : ''}" aria-label="Buy ${esc(t.name)} doors for ${price} coins">${coinIc()}<span>${price}</span></button>`}`;
            const pv = c.querySelector('.dr-prev'); pv.appendChild(doorThumb(t.id, 'front')); pv.appendChild(doorThumb(t.id, 'bath'));
            const b = c.querySelector('.dc-apply, .dc-buy'); if (b) b.addEventListener('click', () => doorAct(t, b));
            g.appendChild(c);
          });
          return row;
        }
        DoorArt.manifest().then(() => { if (Shop.tab === 'decor' && body.isConnected && DoorArt.list().map((t) => t.id + ':' + t.name).join('|') !== doorSig) render(); }, () => { /* 못 읽으면 들어 있는 목록 그대로 */ });
        function placeIt(id) {
          SlotSheet.open(id, (r, slot) => {
            if (!r.ok) { Sound.error(); say('That spot does not fit this item.', 'warn'); return; }
            Sound.pop(); say(`<button type="button" class="go-room">See my room</button>`);      // 229단계: 설명 문장 없이 단추만
            render();
          });
        }
        /* My Items: 이 동물의 집에 있는 가구 — 270단계: 'In Room'·'Storage' 두 묶음의 같은 모양 네모 카드 (방에서 두 번 톡톡 → Store 로 넣은 것도 여기)
           방에 있는 것: 카드를 누르면 자리 바꾸기 · 작은 Store 단추 / 보관함: 카드를 누르면 놓기. 보관해도 소유는 그대로 */
        function mine() {
          const box = h('div', 'mi-list'), hm = Village.homes(S)[sp];
          const all = Object.keys(hm.items).filter((id) => FURN[id]).sort((a, b) => hm.items[a].at - hm.items[b].at);
          const onShelf = (id) => { const at = HomeCore.shelfAt(S, id); return !!(at && hm.items[at[0]] && hm.items[at[0]].slot); };      // 295단계: 놓인 진열장 선반 위 = 방에 있음
          const placed = all.filter((id) => hm.items[id].slot || onShelf(id)), stored = all.filter((id) => !hm.items[id].slot && !onShelf(id));
          if (!all.length) box.appendChild(h('p', 'mi-empty', 'No items yet.'));
          const card = (id, on) => {
            const f = FURN[id], c = h('div', 'tile-card mi-card' + (on ? ' on' : ''), `<button type="button" class="mi-pic" aria-label="${on ? 'Move' : 'Place'} ${esc(f.name)}"><span class="mi-art">${furnSVG(f)}</span></button>${on ? '<button type="button" class="mi-st" aria-label="Store ' + esc(f.name) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="#F7C873"/><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5V8H3z" fill="#E59A3C"/><path d="M9.5 12h5" stroke="#8A5A1C" stroke-width="2" stroke-linecap="round"/></svg>Store</button>' : '<button type="button" class="cta slim mi-pl">Place</button>'}`);
            c.dataset.id = id;
            if (HomeCore.isCab(f)) { const eb = h('button', 'mi-cab', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2" fill="#E9C48F"/><path d="M6.5 5.5h11v13h-11z" fill="#FFF6E6"/><path d="M12 5.5v13M6.5 10h11M6.5 14.5h11" stroke="#C7955A" stroke-width="1.6"/></svg>'); eb.type = 'button'; eb.setAttribute('aria-label', 'Edit shelves'); eb.addEventListener('click', () => { Sound.tap(); CabEdit.open(id, () => render()); }); c.appendChild(eb); }      // 295단계: 가려져 있어도 여기서 선반 편집
            c.querySelector('.mi-pic').addEventListener('click', () => { Sound.tap(); placeIt(id); });
            const pl = c.querySelector('.mi-pl'); if (pl) pl.addEventListener('click', () => { Sound.tap(); placeIt(id); });
            const st = c.querySelector('.mi-st'); if (st) st.addEventListener('click', () => { Pet.storeFurn(id); try { Sound.swish ? Sound.swish() : Sound.tap(); } catch (e) { /* 무시 */ } render(); });
            return c;
          };
          [['In Room', placed, true], ['Storage', stored, false]].forEach(([t, L, on]) => {
            if (!L.length) return;
            const sec = h('section', 'mi-sec', `<h3>${t}<span>${L.length}</span></h3><div class="mi-grid"></div>`), g = sec.querySelector('.mi-grid');
            L.forEach((id) => g.appendChild(card(id, on))); box.appendChild(sec);
          });
          { const dc = Pet.deco(), paid = Object.keys(dc.owned).length, L = DECO_LIST.filter((x) => (x.price ? dc.owned[x.id] : paid));      // 270단계: 벽지·바닥도 같은 네모 카드
            if (L.length) {
              const sec = h('section', 'mi-sec', `<h3>Wallpaper · Floor<span>${L.length}</span></h3><div class="mi-grid"></div>`), g = sec.querySelector('.mi-grid');
              L.forEach((it) => {
                const on = dc[it.kind] === it.id, c = h('div', 'tile-card mi-card dc' + (on ? ' on' : ''), `<span class="mi-pic"><span class="mi-art dc ${it.kind}${it.sheet ? ' tiled' : ''}" style="background-image:url(${decoPic(it)})"></span></span>${on ? '<span class="dc-eq">Equipped</span>' : '<button type="button" class="cta slim ap">Apply</button>'}`);
                c.dataset.d = it.id;
                const ap = c.querySelector('.ap'); if (ap) ap.addEventListener('click', () => decoAct(it));
                g.appendChild(c);
              });
              box.appendChild(sec);
            } }
          return box;
        }
        /* 스타일 고르기 (Furniture·Decor 공통, 탭을 오가도 선택 유지). 고르는 것만으로는 사거나 놓지 않음 */
        function styleChips() {
          const bar = h('div', 'sty-bar', FURN_STYLES.map(([k, n]) => `<button type="button" class="sty-chip" data-k="${k}" aria-pressed="${(Shop.style || 'all') === k}">${n}</button>`).join(''));
          bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Style');
          bar.querySelectorAll('.sty-chip').forEach((b) => b.addEventListener('click', () => { if ((Shop.style || 'all') === b.dataset.k) return; Shop.style = b.dataset.k; Sound.tap(); const x = bar.scrollLeft; render(); const nb = body.querySelector('.sty-bar'); if (nb) nb.scrollLeft = x; }));
          requestAnimationFrame(() => { const on = bar.querySelector('[aria-pressed="true"]'); if (on && bar.scrollWidth > bar.clientWidth && !bar.scrollLeft) bar.scrollLeft = Math.max(0, on.offsetLeft - 16); });
          return bar;
        }
        /* 같은 화면에서 다시 그릴 때(물건을 살 때마다) — 카드가 다시 올라오는 애니메이션·스크롤 튐 없이 그 자리에서 숫자·단추만 바뀌게 */
        let viewKey = '';
        const scroller = () => { for (let n = body; n && n !== document.body; n = n.parentElement) { const o = getComputedStyle(n).overflowY; if ((o === 'auto' || o === 'scroll') && n.scrollHeight > n.clientHeight) return n; } return null; };
        function render() {
          const key = [Shop.tab, Shop.place || 'room', Shop.style || 'all'].join('|'), same = key === viewKey && !Shop.focus; viewKey = key;
          const sc = same ? scroller() : null, top = sc ? sc.scrollTop : 0;
          body.classList.toggle('keep', same);
          renderNow();
          if (sc) sc.scrollTop = top;
        }
        function renderNow() {
          sec.querySelectorAll('.sh-tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === Shop.tab)));
          body.replaceChildren();
          if (!sp) { body.appendChild(h('p', 'mi-empty', 'Adopt a pet first. Then its own shop opens here.')); return; }
          if (Shop.tab === 'mine') { body.appendChild(mine()); return; }
          if (Shop.tab === 'farm') { Farm.shopBody(body, { coinIc, say, refuse, once, render }); return; }      // 감자밭: 농기구·씨감자·두더지 가게
          const grid = h('div', 'shop-grid');
          if (Shop.tab === 'care') {
            const care = PET_CONFIG.items.filter((it) => it.kind === 'use'); care.forEach((it, i) => grid.appendChild(careCard(it, i)));
            const bc = bibleCard(care.length); grid.appendChild(bc);
            // 158단계: 목줄·똥봉투는 산책하기 화면에서만 보이고 삼 (가게에는 없음)
            if (Shop.focus === 'bible') { Shop.focus = null; bc.classList.add('flash'); requestAnimationFrame(() => { try { bc.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { bc.scrollIntoView(); } }); }
          }
          else if (Shop.tab === 'wear' && !PET_CONFIG.accOff) { body.appendChild(wearTab()); return; }
          else if (Shop.tab === 'toys') PET_CONFIG.items.filter((it) => it.kind === 'toy' && canPlayToy(it, sp)).map((it, k) => [it, k]).sort((a, b) => PetCore.priceOf(a[0], sp) - PetCore.priceOf(b[0], sp) || a[1] - b[1]).forEach(([it], i) => grid.appendChild(toyCard(it, i)));      // 228단계: 싼 것부터
          else if (Shop.tab === 'furniture') {
            if (Shop.focus === 'bowl') Shop.place = 'room';      // 방 그릇으로 가는 길은 Room
            body.appendChild(Picnic.placeChips(Shop.place || 'room', (k) => { Shop.place = k; render(); }));      // 265단계: Room · Yard · Beach · Camp
            if (Shop.place === 'bath') { body.appendChild(styleChips()); Bathroom.shopBody(body, { coinIc, CHECK_IC, PLACE_IC, once, refuse, opId, render, style: Shop.style || 'all' }); return; }      // 300단계: 화장실 가구 · 테마(스타일) 골라 보기
            if ((Shop.place || 'room') !== 'room') { if (Picnic.hasThemes(Shop.place)) body.appendChild(styleChips()); Picnic.shopBody(body, Shop.place, { coinIc, CHECK_IC, PLACE_IC, once, refuse, opId, render, style: Shop.style || 'all' }); return; }      // 마당은 테마 · 해변·캠프는 색이라 칩 없음
            body.appendChild(styleChips());
            const wrap = h('div', 'sh-lines'), st = Shop.style || 'all';
            /* 24단계: 스타일 하나를 고르면 종류마다 한 줄(세로로 한 장씩) 대신 한 판에 가로로 (카드마다 종류 이름) */
            if (st !== 'all') {
              const g = h('div', 'sh-tiers sh-one'); let n = 0;
              (FURN_LINES[sp] || []).flatMap((L) => FURN_LIST.filter((f) => f.sp === sp && f.line === L.line && f.tier && !f.retired && !dupFree(f) && f.style === st).map((f) => [f, L])).sort((a, b) => a[0].price - b[0].price)      // 277단계: 가격 순
                .forEach(([f, L]) => { const c = tierCard(f, n++); c.insertAdjacentHTML('afterbegin', `<b class="sh-nm">${esc(L.name)}</b>`); g.appendChild(c); });
              wrap.appendChild(g.children.length ? g : h('p', 'mi-empty sty-none', `No ${STYLE_NAME[st]} furniture for your ${esc(spOf(D.breed).pet)} yet.`));
              body.appendChild(wrap); return;
            }
            (FURN_LINES[sp] || []).forEach((L, li) => {
              const fs = FURN_LIST.filter((f) => f.sp === sp && f.line === L.line && f.tier && !f.retired && !dupFree(f) && (st === 'all' || f.style === st))
                .sort((a, b) => a.tier - b.tier || STYLE_ORDER.indexOf(a.style) - STYLE_ORDER.indexOf(b.style) || a.price - b.price);
              if (!fs.length) return;
              const row = h('section', 'sh-line', `<h4>${L.name}</h4><div class="sh-tiers"></div>`), g = row.querySelector('.sh-tiers');
              fs.forEach((f, t) => g.appendChild(tierCard(f, li * 2 + t)));
              wrap.appendChild(row);
            });
            if (!wrap.children.length) wrap.appendChild(h('p', 'mi-empty sty-none', `No ${STYLE_NAME[st]} furniture for your ${esc(spOf(D.breed).pet)} yet.`));
            body.appendChild(wrap);
            if (Shop.focus === 'bowl') { Shop.focus = null; const fc = wrap.querySelector('[data-f$=".bowls.free"]'); if (fc) { fc.classList.add('flash'); requestAnimationFrame(() => { try { fc.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { fc.scrollIntoView(); } }); } }      // 158단계: 그릇 안내에서 왔을 때
            return;
          } else {
            body.appendChild(styleChips());
            const wrap = h('div', 'sh-lines'), st = Shop.style || 'all';   // Decor: 벽지 · 바닥 · 그 밖의 장식 (같은 스타일 선택)
            if (st !== 'all') {                                            // 24단계: 스타일 하나면 벽지·바닥을 한 줄에 가로로
              const g = h('div', 'dc-grid sh-one'); let n = 0;
              [['wall', 'Wallpaper'], ['floor', 'Floor']].forEach(([kind, title]) => DECO_LIST.filter((x) => x.kind === kind && x.style === st).forEach((it) => { g.appendChild(decoCard(it, n++)); }));
              wrap.appendChild(g.children.length ? g : h('p', 'mi-empty sty-none', `No ${STYLE_NAME[st]} wallpaper or floor yet.`));
              wrap.appendChild(doorsSection(st));
              body.appendChild(wrap); return;
            }
            [['wall', 'Wallpapers'], ['floor', 'Floors']].forEach(([kind, title]) => {
              const row = h('section', 'sh-line', `<div class="dc-grid"></div>`), g = row.querySelector('.dc-grid'); row.setAttribute('aria-label', title);
              const ds = DECO_LIST.filter((x) => x.kind === kind && (st === 'all' || x.style === st)).sort((x, y) => x.price - y.price);      // 262단계: 가격이 등급별로 달라져서 싼 것부터
              ds.forEach((it, i) => g.appendChild(decoCard(it, i)));
              if (!ds.length) g.replaceWith(h('p', 'mi-empty sty-none', `No ${STYLE_NAME[st]} ${kind === 'wall' ? 'wallpaper' : 'floor'} yet.`));
              wrap.appendChild(row);
            });
            wrap.appendChild(doorsSection('all'));
            body.appendChild(wrap);
            if (st !== 'all') return;                                       // 스타일을 골랐을 때는 그 스타일의 벽지·바닥만
            const more = h('section', 'sh-line', '<h4>More</h4>'); more.appendChild(grid); wrap.appendChild(more);
            const cat = 'Decor';   // 벽·창가 장식 등 등급 세트에 없는 물건
            const fs = FURN_LIST.filter((f) => f.sp === sp && !f.tier && !f.retired && !f.gift).sort((a, b) => a.price - b.price);      // 선물 가구는 상점에 없음
            fs.forEach((f, i) => grid.appendChild(furnCard(f, i)));
            if (cat === 'Furniture') PET_CONFIG.items.filter((it) => it.kind === 'toy' && !it.sp).forEach((it, i) => grid.appendChild(toyCard(it, fs.length + i)));      // 158단계: 목걸이(예전에 산 사람)는 Accessories로
            if (!grid.children.length) more.remove();
            return;
          }
          body.appendChild(grid);
          if (Shop.tab === 'care') refreshCare();
        }
        sec.querySelectorAll('.sh-tabs button').forEach((b) => b.addEventListener('click', () => { if (Shop.tab === b.dataset.k) return; Sound.tap(); Shop.tab = b.dataset.k; msg.textContent = ''; render(); }));
        render();
      });
    },
  };

  /* ───────── 7-Day Streak: 7일 연속 학습 → 100코인 (예전 통계 화면 자리. 기록 자료는 그대로 저장됨) ───────── */
  const CHEST_IC = (open) => `<svg viewBox="0 0 48 48" aria-hidden="true">${open ? '<path d="M8 20 12 7h24l4 13z" fill="#C98A3C"/><path d="M12 7h24l1.6 5H10.4z" fill="#E3A85A"/><circle cx="17" cy="17" r="4" fill="#FFD23E" stroke="#E5A91C" stroke-width="1.4"/><circle cx="25" cy="14.5" r="4.4" fill="#FFD23E" stroke="#E5A91C" stroke-width="1.4"/><circle cx="32" cy="17.5" r="3.6" fill="#FFD23E" stroke="#E5A91C" stroke-width="1.4"/>' : '<path d="M8 22v-4c0-7 5-11 16-11s16 4 16 11v4z" fill="#E3A85A"/><path d="M8 18c2-5 7-7 16-7s14 2 16 7" fill="none" stroke="#C98A3C" stroke-width="2"/>'}<rect x="6" y="20" width="36" height="21" rx="4" fill="#D9963F"/><rect x="6" y="20" width="36" height="5" fill="#B9762B"/><rect x="11" y="20" width="5" height="21" fill="#F2C063"/><rect x="32" y="20" width="5" height="21" fill="#F2C063"/><rect x="20.5" y="21" width="7" height="9" rx="2" fill="#FFE08A" stroke="#B9762B" stroke-width="1.6"/><circle cx="24" cy="25.5" r="1.4" fill="#B9762B"/></svg>`;
  /* 7칸 줄: 7-Day Streak 화면과 홈 화면 카드가 같이 씀 */
  const streakDays = (st) => `<ol class="sk-days" style="--n:${StreakCore.GOAL}">${Array.from({ length: StreakCore.GOAL }, (_, i) => i + 1).map((n) => { const done = n <= st.done, next = n === st.next, G = StreakCore.GOAL;
    return `<li class="${done ? 'done' : next ? 'next' : 'todo'}${n === G ? ' last' : ''}" aria-label="Day ${n}${done ? ', done' : next ? ', today' : ''}"><span class="dot">${n === G ? `<span class="sk-card">${ALBUM_IC}</span>` : done ? TAB_IC.progress : `<b>${n}</b>`}${done ? `<i class="ck">${CHECK_IC}</i>` : ''}</span><small>${G === 1 ? `Day ${Math.max(1, st.run || 0)}` : `Day ${n}`}</small></li>`; }).join('')}</ol>`;
  const Progress = {
    id: 'progress',
    mount(v) {
      myHead(MY_TITLES.progress); v.classList.add('scroll');     // 펫 탭 없이 제목과 뒤로만: 홈 화면에서 들어오는 화면
      { const p = Shell.prev(); if (p && p[0].id === 'stats') Shell.back(() => Shell.go(Stats)); }      // 163단계: Statistics에서 열었으면 Statistics로
      waitReady(v, () => {
        const sec = h('section', 'streak'); v.appendChild(sec);
        const paint = () => {
          const st = Pet.streak();
          sec.innerHTML = `<h2 class="h-title">Daily Photocard</h2>
            ${streakDays(st)}
            ${st.todayDone ? `<p class="sk-done">${CHECK_IC}<span>Done for today! See you tomorrow.</span></p>` : ''}
            <div class="sk-acts"><button class="study-cta sk-al" type="button" aria-label="Album"><span class="sc-ic">${ALBUM_IC}</span><span class="sc-tx" aria-hidden="true"><b>Album</b></span></button><button class="study-cta sk-go" type="button" aria-label="Work for ${esc(petName())}"><span class="sc-ic">${WORK_IC}</span><span class="sc-tx" aria-hidden="true">Work for<br><b>${esc(petName())}</b></span></button></div>`;      // 228단계: 방의 앨범 · Work for 단추와 같은 모양
          const go = sec.querySelector('.sk-go'); if (go) go.addEventListener('click', () => { Sound.tap(); Shell.go(LangPick); });
          const al = sec.querySelector('.sk-al'); if (al) al.addEventListener('click', () => { Sound.tap(); Shell.go(Album.Screen); });      // 208단계
        };
        paint();
        this.off = Pet.on((t) => { if (t === 'streak' || t === 'change') paint(); });
      });
    },
    unmount() { if (this.off) { this.off(); this.off = null; } },
  };
  /* 오늘 칸을 채웠을 때 작은 알림, 7일째에는 보물상자가 열리고 코인이 잔액으로 들어감 */
  const StreakFx = {
    toast(n, xp) {
      const t = h('div', 'sk-toast', `${TAB_IC.progress}<b>Day ${n}</b>${xp ? `<em class="sk-xp">+${xp} XP</em>` : ''}${CHECK_IC}`); t.setAttribute('role', 'status'); if (document.querySelector('.qs-toast')) t.classList.add('low'); document.body.appendChild(t);
      setTimeout(() => t.remove(), xp ? 2800 : 2200);
    },
    reward() {
      if (document.querySelector('.sk-fx')) return;
      const el = h('div', 'sk-fx', `<div class="box" role="alertdialog" aria-label="3-day streak complete! +100 coins"><div class="chest">${CHEST_IC(false)}</div><b>3-day streak complete!</b><span class="amt">${coinIc()} +100 coins</span></div>`);
      document.body.appendChild(el);
      const close = () => { if (el.isConnected) { el.classList.add('out'); setTimeout(() => el.remove(), 260); } };
      el.addEventListener('click', close);
      setTimeout(() => {                                   // 상자가 열리고 코인이 위쪽 잔액으로 날아감
        if (!el.isConnected) return;
        const ch = el.querySelector('.chest'); ch.innerHTML = CHEST_IC(true); ch.classList.add('open'); Sound.fanfare();
        const a = ch.getBoundingClientRect(), b = meChip.getBoundingClientRect();
        for (let i = 0; i < 9; i++) {
          const c = h('span', 'sk-coin', IC.coin); c.style.left = (a.left + a.width / 2) + 'px'; c.style.top = (a.top + a.height * 0.35) + 'px'; el.appendChild(c);
          const mx = (Math.random() - 0.5) * 120, my = -60 - Math.random() * 60;
          c.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { transform: `translate(calc(-50% + ${mx}px),calc(-50% + ${my}px)) scale(1.1)`, opacity: 1, offset: 0.35 },
            { transform: `translate(calc(-50% + ${b.left + b.width / 2 - a.left - a.width / 2}px),calc(-50% + ${b.top + b.height / 2 - a.top - a.height * 0.35}px)) scale(.6)`, opacity: 0.9 }], { duration: 900, delay: i * 70, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' }).onfinish = () => c.remove();
        }
      }, 550);
      setTimeout(close, 3400);
    },
  };
  Pet.on((type) => { if (type === 'xp-add') { try { const r = document.querySelector('.pr-room'); if (r && typeof Grad !== 'undefined') Grad.paint({ room: r, stage: r.querySelector('.pr-stage') }); } catch (e) { /* 무시 */ } } });      // 207단계: 퀘스트 XP → 막대
  try { Village.onView(() => { const r = document.querySelector('.pr-room'); if (r && typeof Grad !== 'undefined') Grad.paint({ room: r, stage: r.querySelector('.pr-stage') }); }); } catch (e) { /* 무시 */ }      // 다른 집을 보러 가면 졸업 액자는 바로 사라지고, 사는 집으로 돌아오면 다시 걸림
  Pet.on((type, d) => { if (type === 'streak-reward') StreakFx.reward(); else if (type === 'streak-card') setTimeout(() => { if (String(d.card?.grant || '').startsWith('streak:') && Pet.view()?.status === 'dead') return; Album.reveal(d.card, d.title); }, 600); else if (type === 'streak' && d && !d.reward && !d.card) StreakFx.toast(d.run || d.n, d.xp); });
  window.__gameDoneTest = (g) => Pet.gameDone('test-done:' + Date.now().toString(36), g || 'test');      // 확인용 (한 판 끝 → 불꽃·XP)

  /* ───────── 162단계: 하루 첫 Streak 알림 ─────────
     그날(현지 날짜, 자정이 지나면 새날) 앱을 처음 열면: 화면 가득 햇살 · 큰 별 · 내 펫 · DAY n → 'Let's go!'를 누르면 닫힘 (304단계. 그 전에는 작은 카드였음).
     · 하루 한 번 (Pet.kv 'sk:hello' = 그날, 계정이면 다른 기기와도 같이). 입양한 날은 띄우지 않음
     · 앱을 여는 시작 화면·다시 돌아왔을 때(화면이 다시 보일 때)만 확인. 시작 애니메이션·튜토리얼·메뉴·게임 중에는 끝날 때까지 기다림
     · 움직임 줄이기 설정이면 짧게 */
  const StreakHello = (() => {
    const K = 'sk:hello', OK = new Set(['room', 'hub', 'lang', 'books', 'levels', 'progress', 'stats', 'shop', 'ja-hub', 'modes']);
    let timer = 0, on = false, tries = 0;
    const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function due() {
      try { if (window.__noSkHello || !Pet.ready || !Pet.S || !Pet.S.dog) return false; return Pet.kv.get(K) !== Pet.today(); } catch (e) { return false; }
    }
    function blocked() {
      const a = document.getElementById('app'), scr = a ? a.dataset.screen || '' : '';
      if (!OK.has(scr)) return true;
      if (document.querySelector('.sk-fx, .skh, #cheerLayer')) return true;
      const tut = document.querySelector('.pr-tut'); if (tut && tut.offsetParent !== null) return true;
      try { if ((typeof MainMenu !== 'undefined' && MainMenu.isOpen()) || (typeof Settings !== 'undefined' && Settings.isOpen())) return true; } catch (e) { /* 무시 */ }
      return false;
    }
    function maybe(wait = 0) {
      clearTimeout(timer); if (!wait) tries = 0;
      timer = setTimeout(() => {
        if (on || document.hidden || !due()) return;
        if (blocked()) { if (++tries < 2000) maybe(700); return; }      // 게임·튜토리얼이 끝나고 다른 화면으로 오면 그때
        show();
      }, wait || 500);
    }
    /* 304단계: 하루 첫 인사를 화면 가득 — 햇살이 도는 배경 · 큰 별이 뿅 · 내 펫이 폴짝 · DAY n · Let's go!
       · 오르골 '또로로롱 따-단~' (Sound.day) · 펫이 공부하는 언어로 '가자! 할 수 있어! 파이팅!' (동물 소리 + 높은 목소리)
       · 소리 장치가 잠겨 있으면(첫 터치 전) 화면을 처음 누를 때 소리와 함께 다시 한 번
       · 움직임은 transform·opacity만, 칸 크기는 모두 고정 (글자가 바뀌어도 화면이 밀리지 않음). Let's go!를 눌러야 닫힘 */
    const SAY = { ko: ['가자!', '할 수 있어!', '파이팅!'], ja: ['行こう！', 'できるよ！', 'ファイト！'], zh: ['走吧！', '你可以的！', '加油！'], en: ["Let's go!", 'You can do it!', 'Go for it!'] };
    const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, k) => { const a = (k * 36 - 90) * Math.PI / 180, q = k % 2 ? r : R; return (cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1); }).join(' ');
    const STAR_PTS = starPts(100, 106, 76, 43), starShape = (fill, sw) => `<polygon points="${STAR_PTS}" fill="${fill}" stroke="${fill}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    const SPARK = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-11C1.6-3.2 3.2-1.6 11 0 3.2 1.6 1.6 3.2 0 11-1.6 3.2-3.2 1.6-11 0-3.2-1.6-1.6-3.2 0-11Z" fill="#fff"/></svg>';
    function bigStar() {
      const rays = Array.from({ length: 10 }, (_, k) => { const a0 = (k * 36 - 99) * Math.PI / 180, a1 = (k * 36 - 81) * Math.PI / 180; return `<path d="M100 122L${(100 + 170 * Math.cos(a0)).toFixed(1)} ${(122 + 170 * Math.sin(a0)).toFixed(1)}L${(100 + 170 * Math.cos(a1)).toFixed(1)} ${(122 + 170 * Math.sin(a1)).toFixed(1)}Z"/>`; }).join('');
      return `<svg class="dh-star" viewBox="0 0 200 200" aria-hidden="true"><defs><mask id="dhStarMask" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">${starShape('#fff', 22)}</mask></defs>${starShape('#FFF4E6', 40)}${starShape('#FDBD2B', 22)}<g mask="url(#dhStarMask)" fill="#FFD969" opacity=".78">${rays}</g></svg>`;
    }
    function raysCanvas() {
      const cv = document.createElement('canvas'); cv.className = 'dh-rays'; cv.width = cv.height = 512; cv.setAttribute('aria-hidden', 'true');
      try {
        const g = cv.getContext('2d'); g.translate(256, 256);
        const gr = g.createRadialGradient(0, 0, 16, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,.3)'); gr.addColorStop(0.45, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,.05)'); g.fillStyle = gr;
        for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 256, a - 0.135, a + 0.135); g.closePath(); g.fill(); }
      } catch (e) { /* 그림판을 못 쓰면 햇살 없이 */ }
      return cv;
    }
    function show() {
      on = true; try { Pet.kv.set(K, Pet.today()); } catch (e) { /* 무시 */ }
      const st = Pet.streak(), n = Math.max(1, st.todayDone ? st.done : st.next || 1), rm = reduce();
      let lang = 'ko'; try { const l = Pet.kv.get('ja:lang'); if (SAY[l]) lang = l; } catch (e) { lang = 'ko'; }
      const words = SAY[lang], shownTx = (t) => t.replace(/!$/, '!!');
      const size = () => Math.round(Math.max(150, Math.min(window.innerWidth * 0.72, (window.innerHeight - 128) / 2.1, 360)));
      const S0 = size();
      const el = h('div', 'skh dh', `<div class="dh-rayw"></div>
        <i class="dh-bs b1"><svg viewBox="0 0 200 200" aria-hidden="true">${starShape('#FFD15C', 26)}</svg></i><i class="dh-bs b2"><svg viewBox="0 0 200 200" aria-hidden="true">${starShape('#FFD15C', 26)}</svg></i><i class="dh-bs b3"><svg viewBox="0 0 200 200" aria-hidden="true">${starShape('#FFD15C', 26)}</svg></i><i class="dh-bs b4"><svg viewBox="0 0 200 200" aria-hidden="true">${starShape('#FFD15C', 26)}</svg></i>
        <div class="dh-col">
          <div class="dh-bub" aria-hidden="true"><b></b><svg class="dh-tail" viewBox="0 0 30 24"><path d="M3 0C5 9 9 17 15 22c2 2 5 0 4-3C17 12 18 6 22 0Z" fill="#fff"/></svg></div>
          <div class="dh-stage"><div class="dh-starw">${bigStar()}</div><i class="dh-ring"></i>
            <i class="dh-sp s1">${SPARK}</i><i class="dh-sp s2">${SPARK}</i><i class="dh-sp s3">${SPARK}</i><i class="dh-sp s4">${SPARK}</i>
            <i class="dh-shadow"></i><div class="dh-petw"><div class="dh-pet"><div class="dh-hop"></div></div></div></div>
          <div class="dh-day"><small>DAY</small><span class="dh-n"><b>${n > 1 && !rm ? n - 1 : n}</b></span></div>
        </div>`);
      el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `Day ${n}. ${words.join(' ')}`);
      el.querySelector('.dh-rayw').appendChild(raysCanvas());
      const stage = el.querySelector('.dh-stage'), bub = el.querySelector('.dh-bub'), nb = el.querySelector('.dh-n'), petw = el.querySelector('.dh-petw');
      let P = null; try { P = Cheer.pom(Math.round(S0 * 0.68)); } catch (e) { P = null; }
      if (P) el.querySelector('.dh-hop').appendChild(P.el); else el.classList.add('nopet');
      const fit = () => { const S = size(); el.style.setProperty('--s', S + 'px'); petw.style.setProperty('--pk', (S / S0).toFixed(4)); const r = stage.getBoundingClientRect(); if (r.height) el.style.setProperty('--cy', Math.round(r.top + r.height * 0.53) + 'px'); };
      const T = [], PT = [], later = (f, ms, arr) => (arr || T).push(setTimeout(f, ms));
      const log = window.__skHello = { n, at: Date.now(), lang, pet: P ? P.breed + ':' + P.pose : '', sound: 0, said: [], cheer: 0, out: 0 };
      let closed = false, needTap = false, pi = -1, pokeAt = 0;
      const metas = [...document.querySelectorAll('meta[name="theme-color"]')], metaOld = metas.map((m) => m.content);
      const confetti = () => {
        if (rm) return; const S = size(), C = ['#fff', '#FFE58F', '#9BE8CC', '#FFC9DA', '#FFF4C2'];
        for (let k = 0; k < 18; k++) {
          const c = h('i', 'dh-cf'), a = (k / 18) * Math.PI * 2 + Math.random() * 0.3, d = S * (0.5 + Math.random() * 0.42), z = S * (0.03 + Math.random() * 0.028), x = Math.cos(a) * d, y = Math.sin(a) * d - S * 0.12, r0 = Math.random() * 360;
          c.style.cssText = `width:${z.toFixed(1)}px;height:${(z * (k % 3 ? 1 : 0.5)).toFixed(1)}px;background:${C[k % C.length]};border-radius:${k % 2 ? '50%' : '3px'}`; stage.appendChild(c);
          c.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: `translate(calc(-50% + ${(x * 0.82).toFixed(1)}px),calc(-50% + ${(y * 0.82).toFixed(1)}px)) rotate(${r0.toFixed(0)}deg)`, opacity: 1, offset: 0.32 },
            { transform: `translate(calc(-50% + ${x.toFixed(1)}px),calc(-50% + ${(y + S * 0.34).toFixed(1)}px)) scale(.75) rotate(${(r0 + 220).toFixed(0)}deg)`, opacity: 0 }], { duration: 1150 + Math.random() * 450, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' }).onfinish = () => c.remove();
        }
      };
      const pulse = () => { const r = el.querySelector('.dh-ring'); r.classList.remove('go'); void r.offsetWidth; r.classList.add('go'); };
      const roll = () => { const o = nb.querySelector('b'); if (!o || o.textContent === String(n)) return; o.className = 'old'; nb.appendChild(h('b', 'new', String(n))); setTimeout(() => o.remove(), 340); };
      const phrase = (k, voiced) => {
        if (!P) return; pi = k; const tx = words[k % words.length], first = !bub.classList.contains('on');
        bub.classList.add('on'); bub.classList.remove('boing'); if (!first) { void bub.offsetWidth; bub.classList.add('boing'); }
        const b = h('b', '', esc(shownTx(tx))); b.lang = lang === 'zh' ? 'zh-CN' : lang; bub.replaceChild(b, bub.querySelector('b'));
        log.said.push(tx); log.cheer = Date.now();
        if (voiced) { try { Sound.day('ting', k); } catch (e) { /* 무시 */ } try { Cheer.talk(tx, lang); } catch (e) { /* 무시 */ } }
      };
      const talkAll = (t0) => { PT.forEach(clearTimeout); PT.length = 0; words.forEach((_, k) => later(() => phrase(k, true), t0 + k * (rm ? 1500 : 1900), PT)); };
      const jingle = () => { let ok = false; try { ok = !!Sound.day('jingle'); } catch (e) { ok = false; } if (ok) log.sound++; return ok; };
      /* 소리 장치가 잠겨 있었으면: 화면을 처음 누를 때 풀고 '따단~'부터 다시 */
      const wake = () => {
        needTap = false; try { Sound.unlock && Sound.unlock(); Speech.unlock && Speech.unlock(); } catch (e) { /* 무시 */ }
        let tries = 0; const go1 = () => { if (closed) return; if (jingle()) { later(pulse, 800); later(confetti, 800); talkAll(1250); } else if (++tries < 14) later(go1, 70); }; go1();
      };
      const poke = () => {      // 펫을 누르면: 폴짝 + 다음 한 마디
        const t = Date.now(); if (t - pokeAt < 650) return; pokeAt = t;
        const p = el.querySelector('.dh-pet'); p.classList.remove('poke'); void p.offsetWidth; p.classList.add('poke');
        PT.forEach(clearTimeout); PT.length = 0; phrase((pi + 1) % words.length, true);
      };
      const end = () => { T.forEach(clearTimeout); PT.forEach(clearTimeout); window.removeEventListener('resize', fit); metas.forEach((m, k) => { m.content = metaOld[k]; }); el.remove(); on = false; };
      const close = () => {
        if (closed) return; closed = true; T.forEach(clearTimeout); PT.forEach(clearTimeout); log.out = Date.now();
        try { Sound.unlock && Sound.unlock(); Speech.unlock && Speech.unlock(); } catch (e) { /* 무시 */ }
        if (P && pi !== 0) phrase(0, false); el.classList.add('bye');
        setTimeout(() => { try { Sound.day('go'); } catch (e) { /* 무시 */ } if (P) { try { Cheer.talk(words[0], lang); } catch (e) { /* 무시 */ } } }, needTap ? 140 : 0);
        setTimeout(() => el.classList.add('out'), rm ? 0 : 330); setTimeout(end, rm ? 220 : 800);
      };
      let shownAt = 0;
      /* 화면을 한 번 누르면 닫힘 (아래 단추 없음 — 위 말풍선만) · 막 떠서 손이 닿은 첫 0.4초는 무시 */
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (closed || !shownAt || Date.now() - shownAt < 400) return; close(); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); if (shownAt && Date.now() - shownAt >= 400) close(); } });
      el.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });      // 화면이 끌려 움직이지 않게
      const start = () => {
        if (closed) return;
        el.style.setProperty('--s', S0 + 'px'); document.body.appendChild(el); fit(); window.addEventListener('resize', fit);
        shownAt = Date.now(); el.tabIndex = -1; try { el.focus({ preventScroll: true }); } catch (e) { /* 무시 */ }
        metas.forEach((m) => { m.content = '#FF9B53'; });
        try { Sound.unlock && Sound.unlock(); } catch (e) { /* 무시 */ }
        later(() => { if (!jingle()) needTap = true; }, rm ? 60 : 150);
        later(() => { roll(); pulse(); confetti(); }, rm ? 300 : 960);
        talkAll(rm ? 500 : 1450);
      };
      (P ? Promise.race([P.ready, new Promise((ok) => setTimeout(ok, 900))]) : Promise.resolve()).then(start, start);
      return { close };
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) maybe(600); });
    return { maybe, due, show };
  })();
  window.__skHelloApi = StreakHello;      // 확인용

  /* 접속하면 오늘의 포토카드 한 장 — 공부하지 않아도, 앱을 여는 모든 유저에게 하루 한 번 (입양한 날도).
     하루 첫 인사(StreakHello)나 튜토리얼·게임·메뉴가 끝난 뒤 안전한 화면에서만 보여 줌 */
  const DailyCard = (() => {
    const OK = new Set(['room', 'hub', 'lang', 'books', 'levels', 'progress', 'stats', 'shop', 'ja-hub', 'modes']);
    let timer = 0, tries = 0;
    const has = () => { try { const S = Pet.S; return !!(S && (S.dog || (S.grad && Array.isArray(S.grad.list) && S.grad.list.length))); } catch (e) { return false; } };
    function blocked() {
      const a = document.getElementById('app'), scr = a ? a.dataset.screen || '' : '';
      if (!OK.has(scr)) return true;
      if (document.querySelector('.sk-fx, .skh, #cheerLayer, .pc-zoom')) return true;
      const tut = document.querySelector('.pr-tut'); if (tut && tut.offsetParent !== null) return true;
      try { if ((typeof MainMenu !== 'undefined' && MainMenu.isOpen()) || (typeof Settings !== 'undefined' && Settings.isOpen())) return true; } catch (e) { /* 무시 */ }
      return false;
    }
    function maybe(wait = 0) {
      clearTimeout(timer); if (!wait) tries = 0;
      timer = setTimeout(() => {
        if (document.hidden) return;
        if (!Pet.ready || !has()) { if (++tries < 2000) maybe(1000); return; }      // 펫이 생기면(입양 뒤) 그때
        if (!Album.canGrantDaily(Pet.S, Pet.now(), Pet.pauses())) return; // dead: no daily grant or popup
        let got = true; try { got = Album.granted(Pet.S, Pet.now()); } catch (e) { got = true; }
        if (got) return;
        if (blocked()) { if (++tries < 2000) maybe(800); return; }
        Pet.checkIn();
      }, wait || 700);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) maybe(900); });
    return { maybe };
  })();
  window.__dailyCardApi = DailyCard;      // 확인용

  /* ───────── Find my pet: 복습 10문제 ───────── */
  const Quest = {
    id: 'quest',
    mount(v) {
      const L = Life(); this.L = L;
      Shell.title('Find my pet'); Shell.back(() => Shell.go(Room, {})); Sound.song('uke');
      waitReady(v, () => {
        const S = Pet.S, d = S.dog;
        if (!d || d.status !== 'gone') { setTimeout(() => Shell.go(Room, {}), 0); return; }
        const pool = shuffle(TOPICS.flatMap((t) => t.words.map((w) => Object.assign({ tint: t.tint }, w))));
        const sid = 'quest-' + Date.now().toString(36);
        let i = 0, locked = false, A = null;
        const sec = h('section', 'quest'); v.replaceChildren(sec);
        const draw = () => {
          const goal = PET_CONFIG.findPet.goal, n = Pet.S.dog.quest || 0;
          if (A) A.close();
          const w = pool[i % pool.length], opts = shuffle([w].concat(shuffle(pool.filter((x) => x.ko !== w.ko)).slice(0, 3)));
          sec.innerHTML = `<div class="qt-top"><span class="qt-av" style="--tint:${BREEDS[breedOf(d.breed)].tint}">${dogHead(d.breed, 'sad')}</span><span><b>Find ${esc(d.name)}</b><small>${n} / ${goal} right answers</small></span></div>
            <div class="qdots">${Array.from({ length: goal }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div><div class="qt-bar"></div>
            <figure class="art" style="--tint:${w.tint}">${artHTML(w.art)}</figure><p class="qt-en">${esc(w.en)}</p>
            <button class="ghost qt-say" type="button">${ICON.speaker} Listen</button>
            <div class="qt-opts">${opts.map((o) => `<button class="qt-o" type="button" lang="ko">${esc(o.ko)}</button>`).join('')}</div>`;
          sec.querySelector('.qt-say').addEventListener('click', () => { Sound.stopClips(); Speech.say(w.ko, 'ko'); });
          A = Attempt.make({ app: 'pet', game: 'quest', cid: w.ko, kind: 'choice', bar: sec.querySelector('.qt-bar'), why: 'Find my pet' }); Quest.A = A; A.start(true);
          sec.querySelectorAll('.qt-o').forEach((b) => b.addEventListener('click', async () => {
            if (locked) return;
            const right = b.textContent === w.ko;
            if (right) {
              locked = true; b.classList.add('right'); Sound.success();
              A.right(); const r = Pet.questStep();
              await L.say(w.ko, 'ko');
              if (r && r.back) { win(); return; }
              await L.wait(500); i++; locked = false; draw();
            } else {
              b.classList.add('wrong'); b.disabled = true; Sound.fail();
              A.wrong();
            }
          }));
        };
        const win = () => {
          sec.innerHTML = `<div class="j-hero big welcome" style="--tint:${BREEDS[breedOf(d.breed)].tint}">${dogSVG(d.breed, 'happy wag run')}</div><h2 class="h-title">You found ${esc(d.name)}!</h2><p class="j-p">${esc(d.name)} is back home. Timers rest for ${PET_CONFIG.findPuppy.graceHours} hours, so there is time for food, water and a bath.</p><button class="cta" type="button">Go home</button>`;
          sec.querySelector('.cta').addEventListener('click', () => Shell.go(Room, {}));
          Sound.fanfare(); L.later(() => Voice.bark(d.breed), 500); confetti(sec.querySelector('.j-hero'));
          if (A) A.close(); Pet.gameDone(sid + ':done', 'quest');
        };
        draw();
      });
    },
    unmount() { if (this.L) this.L.end(); if (this.A) { this.A.close(); this.A = null; } },
  };

  /* ───────── 설정: 화면은 하나(music_sheet.js의 Settings 시트). 예전의 소리 파일 바꾸기·초안 시험 도구는 사용자 화면에서 뺌 ───────── */
  const Settings = { open: () => MusicSheet.open(), close: () => MusicSheet.close(), isOpen: () => MusicSheet.isOpen() };
