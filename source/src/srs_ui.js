  /* ═════════ 게임 한 판의 문제 묶음 + 단어별 기록·복습 날짜를 기존 게임에 연결 ═════════ */
  const Study = (() => {
    const C = SRS_CONFIG;
    const idOf = (tp, w) => tp.id + ':' + w.ko;   // 고유 단어 ID (예: "1-1:프랑스")
    const data = () => Pet.srs();
    const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const md = (t) => { const d = new Date(t); return MON[d.getMonth()] + ' ' + d.getDate(); };
    function when(t, now) { const a = new Date(now), b = new Date(t); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); const n = Math.round((b - a) / SrsCore.DAY); return n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`; }
    function pill(id, now) {
      const r = data().words[id], st = SrsCore.status(r, now);
      if (st === 'due') return '';      // 복습일·복습 표시는 화면에 안 보임 (복습 일정 자체는 그대로 저장되어 문제 고르는 데 쓰임)
      if (st === 'today') return '<span class="pr-pill today">Practiced today</span>';
      if (st === 'scheduled') return '';
      if (st === 'started') return '<span class="pr-pill">Started</span>';
      return '<span class="pr-pill new">New</span>';
    }
    /* 저장소가 준비되면 실행 (화면을 떠나면 그만) */
    function whenReady(L, fn) {
      if (Pet.ready) { fn(); return; }
      const off = Pet.on(() => { if (!L.alive) { off(); return; } if (Pet.ready) { off(); fn(); } });
    }
    function live(el, fn) {
      if (Pet.ready) fn();
      const off = Pet.on((t) => { if (!el.isConnected) { off(); return; } if (Pet.ready && (t === 'change' || t === 'mode')) fn(); });
    }

    /* 게임 한 판: 들어올 때마다 새 문제 묶음 (단어 수 + 약 30%, 순서·단어별 횟수 무작위). 저장하지 않음.
       틀린 단어를 다시 내서 판이 길어지는 일은 없음. 단어별 기록(맞힘·틀림·복습 날짜)만 저장 */
    function session(tp, game, list) {
      const byId = new Map(list.map((w) => [idOf(tp, w), w]));
      let s = null;
      function fresh() {
        const D = data(), now = Pet.now(), ids = [...byId.keys()], dd = tp.duel && tp.duel.seed ? DeckCore.make(ids, tp.duel.cap || 8, ((a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(tp.duel.seed)).slice(0, tp.duel.max || 10) : null, deck = dd && dd.length ? dd : DeckCore.make(ids, tp.cap);      // tp.cap: 한 판에 쓰는 서로 다른 단어 수 (Total Review 12) · 298: 친구 대전 = 모두 같은 문제 순서
        if (D.sessions && Object.keys(D.sessions).length) D.sessions = {};        // 예전 방식(정답 3번)의 진행 기록은 지움
        s = { id: 's' + now.toString(36) + Math.floor(Math.random() * 1296).toString(36), unit: tp.id, deck, total: deck.length, t: 0, done: 0, open: {}, order: ids, items: {}, due: {}, right: 0, wrong: 0, finished: 0 };
        ids.forEach((id) => { s.items[id] = { right: 0, wrong: 0, asked: 0 }; s.due[id] = !!(D.words[id] && D.words[id].stage && D.words[id].next <= now); });
        window.__round = { game, total: s.total, deck: deck.slice(), words: ids.length };      // 시험용: 이번 판의 문제 순서
      }
      fresh();
      const why = tp.name + ' ' + GAME_NAMES[game];
      return {
        word: (t) => byId.get(t.id),
        get session() { return s; },
        current() { return this.next(); },
        /* 다음 문제 (exclude: 지금 화면에 떠 있는 단어 — 소나기에서 같은 단어가 두 장 뜨지 않게) */
        next(exclude = []) {
          if (s.finished) return null;
          const busy = new Set(exclude.concat(Object.values(s.open).map((o) => o.id)));
          const i = s.deck.findIndex((id) => !busy.has(id));
          if (i < 0) return null;
          const t = { n: ++s.t, id: s.deck.splice(i, 1)[0], fill: false };
          s.open[t.n] = t;
          return t;
        },
        /* 채점: 같은 문제는 한 번만. 묶음의 문제를 다 풀면 끝 */
        answer(t, ok) {
          const c = t && s.open[t.n];
          if (!c) return null;
          delete s.open[t.n];
          const now = Pet.now(), r = SrsCore.rec(data(), c.id, tp.id), it = s.items[c.id];
          r.shown++; r.last = now; if (ok) r.right++; else r.wrong++;
          it.asked++; if (ok) { it.right++; s.right++; } else { it.wrong++; s.wrong++; }
          s.done++;
          const fin = !s.finished && s.done >= s.total;
          if (fin) {
            s.finished = now;
            s.order.forEach((id) => { if (s.items[id].asked) SrsCore.schedule(data(), s, id, now); });   // 복습 날짜: 틀린 단어는 내일, 다 맞힌 단어는 다음 단계
            Pet.gameDone(`${s.unit ? s.unit + ':' : ''}${s.id}:done`, game);      // 228단계: 어느 단원(언어)의 판인지 (퀘스트가 언어를 가림)
          }
          Pet.save('srs');
          if (tp.duel && tp.duel.tick) { try { tp.duel.tick(s.done, s.total, !!s.finished); } catch (e) { /* 무시 */ } }      // 298: 친구 대전 진행
          return { ok, done: true, finished: !!s.finished, justFinished: fin, id: c.id, fill: false, right: it.right };
        },
        drop(t) { if (t && s.open[t.n]) { delete s.open[t.n]; s.deck.unshift(t.id); } },   // 자리가 없어 못 낸 문제는 다시 맨 앞으로
        dropAll() { s.open = {}; },
        reset() { fresh(); },                                   // 소나기 Start / Restart: 새 묶음
        rights: (id) => (s.items[id] ? s.items[id].right : 0),
        progress() { return { done: s.done, total: s.total, rights: s.right, now: Math.max(1, Math.min(s.total, s.done + Object.keys(s.open).length)) }; },
        summary() { return summaryHTML(s, tp); },
        why,
      };
    }
    /* 예전에는 단어 밑에 'Practice 2 of 3'과 동그라미 3개를 보여 줬음 → 없앰 (자리만 남겨 둠: 게임 코드가 부름) */
    function indicator() {
      const el = h('span', 'sr-cur'); el.hidden = true;
      return { el, set() {}, hit() {} };
    }
    function show(prog, Q) {   // 문제 번호 / 이 판의 문제 수 (단어 10개면 13) — 풀 때마다 막대가 참
      const p = Q.progress();
      prog.set(p.now, p.total, p.done);
      prog.el.setAttribute('aria-label', `Question ${p.now} of ${p.total}`);
    }

    /* 끝 화면에 붙는 요약 */
    function summaryHTML(s, tp) {
      if (!s) return '';
      /* 이번 판의 채점 기록만 씀: 전체 문제 수(s.total) 가운데 틀린 문제 수(s.wrong)와, 틀린 단어(한 번만, 한국어만). 복습 일정은 그대로 저장되고 화면에만 안 보임 */
      const W = new Map(tp.words.map((w) => [idOf(tp, w), w]));
      const missed = s.order.filter((id) => W.has(id) && s.items[id].wrong > 0);
      return `<p class="fin-sum">${s.wrong} wrong out of ${s.total}</p>`;
    }

    /* 목차 카드: 복습할 단어 수 */
    function tocBadges(grid) { grid.querySelectorAll('.sr-badge').forEach((b) => b.remove()); }      // 단원 카드의 'Review N' 배지는 안 보임
    /* 단원 화면의 단어 카드: 단어 상태 (New · Practiced today · Review …) */
    function decorate(cards, tp) {
      const draw = () => {
        const now = Pet.now();
        [...cards.children].forEach((c, i) => {
          const w = tp.words[i]; if (!w) return;
          const cap = c.querySelector('.cap');
          let st = cap.querySelector('.pr-st'); if (!st) { st = h('span', 'pr-st'); cap.appendChild(st); }
          st.innerHTML = pill(idOf(tp, w), now);
        });
      };
      live(cards, draw);
    }
    /* 단원 화면 위쪽 한 줄 안내: 복습할 단어가 있을 때만 */
    function unitNote() {}      // 단원 화면의 'N review due' 안내도 안 보임

    /* My Progress: 단어 복습 요약 */
    function progressCard() {
      const D = data(), now = Pet.now(), all = Object.values(D.words);
      const learned = all.filter((r) => r.stage), due = all.filter((r) => r.stage && r.next <= now);
      const today = all.filter((r) => r.last && SrsCore.dayKey(r.last) === SrsCore.dayKey(now));
      const next = learned.filter((r) => r.next > now).sort((a, b) => a.next - b.next)[0];
      const stages = C.reviewDays.map((d, i) => [d, learned.filter((r) => r.stage === i + 1).length]);
      return `<div class="mp-card"><h3>Word review</h3><div class="pg-cards"><div><b>${learned.length}</b><span>Words learned</span></div><div><b class="${due.length ? 'neg' : ''}">${due.length}</b><span>Review due</span></div><div><b>${today.length}</b><span>Practiced today</span></div></div>
        <p class="pg-note">${next ? `Next review: ${when(next.next, now)} (${md(next.next)}). ` : ''}${learned.length ? 'Review steps: ' + stages.map(([d, n]) => `${d}d ${n}`).join(' · ') : 'Finish a game to start your review schedule.'}</p>
        ${(() => { const E = Object.values((Pet.S.expo || { words: {} }).words); return E.length ? `<p class="pg-note">Word Swipe: ${E.length} words seen · ${E.reduce((a, r) => a + r.heard, 0)} listens (not counted as answers or coins)</p>` : ''; })()}</div>`;
    }
    return { idOf, whenReady, session, indicator, show, tocBadges, decorate, unitNote, progressCard };
  })();
