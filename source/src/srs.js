  /* ═════════ 복습 일정 (Spaced Repetition) — 숫자는 여기서만 고치면 됩니다 ═════════
     ※ 2026-11: 한 판에서 단어마다 정답 3번을 채우던 방식은 쓰지 않음 (게임이 너무 길어짐).
        한 판의 문제는 DeckCore가 만듦 (단어 수 + 약 30%, 매번 무작위). 여기서는 단어별 기록과 복습 날짜만 씀 */
  const SRS_CONFIG = {
    needRight: 3,                // (예전 방식의 값. 지금은 쓰지 않음)
    gapAfterRight: [3, 5],       // 첫 정답 뒤 다른 문제 3개, 두 번째 정답 뒤 다른 문제 5개를 푼 다음 다시 출제
    gapAfterWrong: 2,            // 틀린 단어는 다른 문제 2개 뒤에 다시
    reviewDays: [1, 3, 7, 14, 30],   // 처음 완료 → 1일, 복습 성공마다 3일 → 7일 → 14일 → 30일
    fillerRecent: 3,             // 간격을 채우는 복습 단어가 너무 자주 나오지 않게
  };

  /* 규칙 엔진 (화면과 무관, 시간·난수는 인자로).
     단원마다 한 판(session): 자모·음절·소나기 게임이 같은 판을 이어서 씀 */
  const SrsCore = (() => {
    const C = SRS_CONFIG, DAY = 86400000;
    const dayKey = (ms) => { const d = new Date(ms); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    const blank = () => ({ v: 2, words: {}, sessions: {} });
    function rec(D, id, unit) { return D.words[id] || (D.words[id] = { id, unit, shown: 0, right: 0, wrong: 0, last: 0, stage: 0, next: 0, first: 0 }); }
    /* 학습자에게 보이는 상태: new · due(Review due) · today(Practiced today) · scheduled · started */
    function status(r, now) {
      if (!r) return 'new';
      if (r.stage && r.next <= now) return 'due';
      if (r.last && dayKey(r.last) === dayKey(now)) return 'today';
      if (r.stage) return 'scheduled';
      return r.shown ? 'started' : 'new';
    }
    function priority(D, id, now, rnd) {   // 복습이 늦은 단어·오답이 많은 단어 먼저 (조금 섞어서)
      const r = D.words[id];
      if (!r) return rnd();
      return (r.stage && r.next <= now ? 2 + Math.min(4, (now - r.next) / DAY) : 0) + (r.right + r.wrong ? 6 * r.wrong / (r.right + r.wrong) : 0) + rnd() * 1.5;
    }
    function dueList(D, now, rnd = Math.random) {
      return Object.values(D.words).filter((r) => r.stage && r.next <= now)
        .map((r) => ({ id: r.id, k: priority(D, r.id, now, rnd) })).sort((a, b) => b.k - a.k).map((x) => x.id);
    }
    function start(D, ids, unit, now, rnd = Math.random) {
      const order = ids.map((id) => ({ id, k: priority(D, id, now, rnd) })).sort((a, b) => b.k - a.k).map((x) => x.id);
      const s = { id: 's' + now.toString(36) + Math.floor(rnd() * 1296).toString(36), unit, started: now, q: 0, t: 0, last: null, open: {}, items: {}, order, due: {}, recent: [], right: 0, wrong: 0, finished: 0 };
      order.forEach((id) => {
        rec(D, id, unit);
        s.items[id] = { right: 0, wrong: 0, asked: 0, nextQ: 0 };
        s.due[id] = !!(D.words[id].stage && D.words[id].next <= now);
      });
      D.sessions[unit] = s;
      return s;
    }
    const pending = (s) => s.order.filter((id) => s.items[id].right < C.needRight);
    function pickMin(ids, s, rnd) {   // 가장 오래 기다린 단어부터. 처음 나오는 단어는 우선순위 순서, 그 뒤 같으면 무작위
      const m = Math.min(...ids.map((id) => s.items[id].nextQ));
      const c = ids.filter((id) => s.items[id].nextQ === m);
      const fresh = c.filter((id) => !s.items[id].asked);
      if (fresh.length) return s.order.find((id) => fresh.includes(id));
      return c[Math.floor(rnd() * c.length)];
    }
    function filler(D, s, rnd, has, busy) {   // 간격을 채울 복습 단어: 이 판 밖의 배운 단어 → 없으면 이 판에서 세 번 다 맞힌 단어
      const free = (r) => r.stage && r.id !== s.last && !s.recent.includes(r.id) && !busy.has(r.id) && has(r.id);
      let c = Object.values(D.words).filter((r) => free(r) && !s.items[r.id]);
      if (!c.length) c = Object.values(D.words).filter((r) => free(r) && s.items[r.id] && s.items[r.id].right >= C.needRight);
      if (!c.length) return null;
      const scored = c.map((r) => ({ id: r.id, k: (r.right + r.wrong ? 2 * r.wrong / (r.right + r.wrong) : 0) + rnd() * 1.5 })).sort((a, b) => b.k - a.k);
      return scored[Math.floor(rnd() * Math.min(4, scored.length))].id;
    }
    /* 다음 문제를 하나 꺼냄 (exclude: 지금 화면에 있는 단어) */
    function issue(D, s, now, rnd = Math.random, has = () => true, exclude = []) {
      if (!s || s.finished) return null;
      const busy = new Set(exclude.concat(Object.values(s.open).map((o) => o.id)));
      const pend = pending(s).filter((x) => !busy.has(x));
      let id = null, fill = false;
      const elig = pend.filter((x) => s.items[x].nextQ <= s.q && x !== s.last);
      if (elig.length) id = pickMin(elig, s, rnd);
      else {
        const f = filler(D, s, rnd, has, busy);
        if (f) { id = f; fill = true; }
        else if (pend.length) { const c = pend.filter((x) => x !== s.last); id = pickMin(c.length ? c : pend, s, rnd); }   // 섞을 단어가 없으면 간격을 줄여서 계속
      }
      if (!id) return null;
      const t = { n: ++s.t, id, fill, practice: fill ? 0 : Math.min(C.needRight, s.items[id].right + 1) };
      s.open[t.n] = t;
      return t;
    }
    function oldest(s) { const k = Object.keys(s.open).map(Number).sort((a, b) => a - b)[0]; return k ? s.open[k] : null; }
    function drop(s, n) { if (s) delete s.open[n]; }
    function schedule(D, s, id, now) {
      const r = D.words[id], it = s.items[id], days = C.reviewDays;
      r.first = r.first || now;
      if (it.wrong > 0) { r.stage = 1; r.next = now + days[0] * DAY; }                          // 이번 판에서 한 번이라도 틀리면 1일 뒤로
      else if (!r.stage) { r.stage = 1; r.next = now + days[0] * DAY; }                          // 처음 완료
      else if (s.due[id]) { r.stage = Math.min(days.length, r.stage + 1); r.next = now + days[r.stage - 1] * DAY; }   // 예정된 복습 성공
      // 예정보다 일찍 다시 하면 일정은 그대로 (같은 날 반복을 장기 기억으로 치지 않음)
    }
    /* 채점: 같은 문제(n)는 한 번만 */
    function answer(D, s, n, ok, now) {
      const c = s && s.open[n];
      if (!c) return null;
      delete s.open[n];
      const r = rec(D, c.id, s.unit);
      r.shown++; r.last = now; if (ok) r.right++; else r.wrong++;
      s.q++; s.last = c.id;
      if (ok) s.right++; else s.wrong++;
      let done = false;
      if (c.fill) {
        s.recent = [c.id].concat(s.recent).slice(0, C.fillerRecent);
        if (!ok) { r.stage = 1; r.next = now + C.reviewDays[0] * DAY; }
      } else {
        const it = s.items[c.id];
        it.asked = (it.asked || 0) + 1;
        if (ok) { it.right++; if (it.right >= C.needRight) { done = true; schedule(D, s, c.id, now); } else it.nextQ = s.q + C.gapAfterRight[it.right - 1]; }
        else { it.wrong++; it.nextQ = s.q + C.gapAfterWrong; }
      }
      const fin = !s.finished && !pending(s).length;
      if (fin) { s.finished = now; s.open = {}; }
      return { ok, done, finished: !!s.finished, justFinished: fin, id: c.id, fill: c.fill, right: c.fill ? 0 : s.items[c.id].right };
    }
    return { DAY, blank, rec, status, dueList, start, issue, oldest, drop, answer, pending, dayKey, schedule };
  })();
