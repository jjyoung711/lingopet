  /* ───────── 293단계: 한글 우박 — 판 규칙 (화면 없이 계산만 · 시뮬레이션에서도 그대로 씀) ─────────
     · 하늘에서 단어 돌이 떨어짐. 그 단어를 치면 '와장창' 깨지고 상대 칸으로 날아감(상대 칸에서 다시 떨어짐) · 상대가 보낸 돌은 깨면 그냥 없어짐
     · 돌이 땅에 닿으면 '쿵' 하트 하나 (하트 4개) · 하트가 다 없어지면 짐
     · 15초마다 한 단계씩 빨라짐 (처음엔 천천히: 배우는 사람도 칠 수 있게 · 끝없이 가지 않음) */
  const HailEngine = (() => {
    const HEARTS = 4;
    /* 298단계: 15초마다 한 단계씩 빨라짐 (단계마다 떨어지는 시간·돌 사이가 k배) — 끝없이 가지 않게 바닥을 아주 낮게 둠 */
    const PACE = { gap0: 5.5, fall0: 13, k: 0.88, step: 15, gapMin: 0.7, fallMin: 2.2, sent: 1.3, cap: 6 };      // test/hail_human.mjs grid6
    const levelAt = (t, P = PACE) => Math.max(0, Math.floor(t / P.step));      // 0부터
    const spawnGap = (t, P = PACE) => Math.max(P.gapMin, P.gap0 * Math.pow(P.k, levelAt(t, P)));      // 초: 새 돌 사이
    const fallTime = (t, P = PACE) => Math.max(P.fallMin, P.fall0 * Math.pow(P.k, levelAt(t, P)));    // 초: 꼭대기 → 땅 (화면 높이와 상관없이 시간으로 — 자판이 올라와도 빨라지지 않음)
    function create(o) {
      const rnd = o.rnd || Math.random, words = o.words, P = Object.assign({}, PACE, o.pace || {}), SENT_FAST = P.sent;
      const S = { t: 0, hearts: HEARTS, stones: [], next: 1.2, seq: 0, over: false, deadAt: null, cleared: 0, sent: 0, got: 0, hits: 0, lv: 0 };
      const out = [];                                                // 밖으로 알릴 일 (화면·상대에게)
      const emit = (e) => out.push(e);
      const pickWord = () => {
        const near = new Set(S.stones.map((s) => s.w));
        for (let k = 0; k < 12; k++) { const w = words[Math.floor(rnd() * words.length)]; if (!near.has(w)) return w; }
        return words[Math.floor(rnd() * words.length)];
      };
      const freeX = () => {      // 다른 돌과 너무 겹치지 않는 가로 자리 (0.12~0.88)
        let best = 0.5, bestD = -1;
        for (let k = 0; k < 8; k++) { const x = 0.12 + rnd() * 0.76, d = Math.min(1, ...S.stones.filter((s) => s.y < 0.35).map((s) => Math.abs(s.x - x))); if (d > bestD) { bestD = d; best = x; } }
        return best;
      };
      function add(w, kind) {
        const s = { id: o.prefix + (++S.seq), w, x: freeX(), y: kind === 'sent' ? -0.02 : -0.08, v: (kind === 'sent' ? SENT_FAST : 1) / fallTime(S.t, P), kind, born: S.t };
        S.stones.push(s); emit({ type: 'spawn', stone: s }); return s;
      }
      function step(dt) {
        if (S.over) return;
        dt = Math.min(dt, 0.25); S.t += dt;
        { const lv = levelAt(S.t, P); if (lv !== S.lv) { S.lv = lv; for (const s of S.stones) s.v = (s.kind === 'sent' ? SENT_FAST : 1) / fallTime(S.t, P); emit({ type: 'level', lv }); } }      // 298: 단계가 오르면 떨어지던 돌도 같이 빨라짐
        if ((S.next -= dt) <= 0) { if (S.stones.length < P.cap) { add(pickWord(), 'own'); S.next = spawnGap(S.t, P) * (0.85 + rnd() * 0.3); } else S.next = 0.8; }      // 칸이 붐비면 새 돌은 잠깐 쉼
        for (const s of S.stones.slice()) {
          s.y += s.v * dt;
          if (s.y >= 1) {
            S.stones.splice(S.stones.indexOf(s), 1); S.hearts = Math.max(0, S.hearts - 1); S.hits++;
            emit({ type: 'hit', stone: s, hearts: S.hearts });
            if (S.hearts === 0) { S.over = true; S.deadAt = S.t; emit({ type: 'dead', t: S.t }); return; }
          }
        }
      }
      const norm = (x) => String(x || '').normalize('NFC').replace(/\s+/g, '');
      function type(text) {      // 친 말이 떨어지는 돌과 같으면 → 가장 아래 돌을 깸
        if (S.over) return null;
        const t = norm(text); if (!t) return null;
        const hit = S.stones.filter((s) => s.w === t).sort((a, b) => b.y - a.y)[0];
        if (!hit) return null;
        S.stones.splice(S.stones.indexOf(hit), 1); S.cleared++; if (hit.kind !== 'sent') S.sent++;      // 297: 받은 돌을 깨면 그냥 없어짐 (상대에게 다시 가지 않음)
        emit({ type: 'clear', stone: hit });
        return hit;
      }
      function receive(w) { if (S.over) return null; S.got++; return add(norm(w), 'sent'); }      // 상대가 깬 단어가 내 칸으로
      function stop() { S.over = true; }
      return { S, step, type, receive, stop, drain: () => out.splice(0), HEARTS };
    }
    /* 두벌식 타수 (초성 1 · 중성 1, 겹모음 2 · 받침 1, 겹받침 2) */
    const keys = (w) => { let k = 0; for (const ch of w) { const c = ch.charCodeAt(0) - 0xac00; if (c < 0 || c > 11171) { k++; continue; } const jung = Math.floor(c / 28) % 21, jong = c % 28; k += 1 + ([9, 10, 11, 14, 15, 16, 19].includes(jung) ? 2 : 1) + (jong ? ([3, 5, 6, 9, 10, 11, 12, 13, 14, 15, 18].includes(jong) ? 2 : 1) : 0); } return k; };
    /* 연습 상대(로봇): 사람처럼 — 가장 아래 돌을 보고(0.55~1.15초) 분당 타수만큼 침 · 가끔 오타 */
    function bot(engine, o) {
      const rnd = o.rnd || Math.random, kps = (o.tpm || 380) / 60;
      let busy = 0, target = null;
      return function think(dt) {
        if (engine.S.over) return null;
        if (target && !engine.S.stones.includes(target)) { target = null; busy = 0; }
        if (!target) { const vis = engine.S.stones.filter((s) => s.y > 0.06); if (!vis.length) return null; target = vis.sort((a, b) => b.y - a.y)[0]; busy = 0.55 + rnd() * 0.6 + keys(target.w) / kps; if (rnd() < 0.07) busy += keys(target.w) / kps * 0.8 + 0.3; }
        if ((busy -= dt) > 0) return null;
        const w = target.w; target = null; return engine.type(w);
      };
    }
    /* 둘 다 하트가 없어졌을 때: 나중에 진 사람이 이김 (같으면 아이디 순) */
    const winnerOf = (a, b) => (a.deadAt == null ? a.id : b.deadAt == null ? b.id : a.deadAt > b.deadAt ? a.id : b.deadAt > a.deadAt ? b.id : (a.id < b.id ? a.id : b.id));
    return { create, bot, keys, winnerOf, HEARTS, spawnGap, fallTime, levelAt, PACE };
  })();
  if (typeof module !== 'undefined' && module.exports) module.exports = HailEngine;
