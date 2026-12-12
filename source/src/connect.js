  /* ═════════ 5. Word Connect: 같은 한국어 단어 두 장을 찾아 '뿅' 없애기 (기억 게임) ═════════
     · 4열×4행 = 16장(8쌍). 고른 범위의 단어가 8개 이상이면 8개씩(마지막 판이 모자라면 앞에서 연습한 단어로 채움),
       8개보다 적으면 그 범위 안에서 단어 쌍을 되풀이해 16장을 채움. 범위 밖 단어는 섞이지 않음
     · SNU Korean+ 단원과 Hangul의 각 범위가 같은 게임을 씀 (tp = { id, name, words, [title, app, game, exit] })
     · 카드 앞면 = 그림 + 한국어. 처음 2초 보여 준 뒤 모두 뒤집음 → 눌러서 열고 기억으로 짝 찾기
     · 열 때마다 그 단어 발음 한 번 (녹음 → 없으면 기기 음성)
     · 같은 단어 두 장이면 자리와 상관없이 바로 '뿅' (연결선·길 막힘 없음)
     · 코인: 짝을 맞출 때마다 +1 (한 쌍에 한 번). 205단계: 끝 보너스·틀릴 때 −1 없음 */
  const ConnectGame = (() => {
    const PER = 8, COLS = 4, ROWS = 4, PEEK = 2000;   // 한 판 8쌍(4×4) · 처음에 보여 주는 시간
    let GAME = 'connect', APP = 'snu';
    const exit = () => (topic.exit ? topic.exit() : Shell.go(Modes, topic));
    const picOf = (w) => (!w ? '' : w.pic != null ? w.pic : w.art ? artHTML(w.art) : '');
    let L, RL, v, topic, E, G, R, ro;
    const WC_EARN_IC = '<i aria-hidden="true"></i>';      // 78단계: 끝까지 다 하면 +10 보너스 (마지막 판)
    const HINT_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>';
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const opId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    /* 긴 동사는 '하다' 앞에서 줄바꿈 가능 (아르바이트하다 → 아르바이트 / 하다) */
    const koHTML = (w) => (w.length >= 5 && w.endsWith('하다') ? esc(w.slice(0, -2)) + '<wbr>하다' : esc(w));

    function mount(view, tp) {
      v = view; topic = tp; L = Life(); RL = null;
      GAME = tp.game || 'connect'; APP = tp.app || 'snu';
      Shell.title('Word Connect'); Shell.back(exit); Sound.song('calm');
      const rs = iconBtn(ICON.restart, 'Shuffle the cards'); rs.classList.add('wc-mix'); rs.addEventListener('click', () => { if (R && !R.done && !R.shuffling && !R.peek && !R.busy) { Sound.tap(); mix(false); } }); Shell.tools(rs);      // 한 번 누르면 한 번만 섞임 (시간·라운드·힌트는 그대로)
      v.innerHTML = `<section class="wc"><div class="wc-head"><p class="wc-ins"><span class="wc-earn">${WC_EARN_IC}1 coin per pair</span></p>
        <div class="wc-stats"><span class="wc-time" aria-label="Time">0:00</span><span class="wc-round"></span><span class="wc-combo" aria-live="polite"></span><span class="wc-left"><b>0</b> Pairs left</span></div></div>
        <div class="wc-board" role="grid" aria-label="Word cards"></div>
        <p class="wc-msg" role="status" aria-live="polite"></p>
        <div class="wc-btns"><button class="ghost wc-hint" type="button">${HINT_IC}<span>Hint (2)</span></button></div></section>`;
      const root = v.firstElementChild, q = (s) => root.querySelector(s);
      E = { root, board: q('.wc-board'), time: q('.wc-time'), round: q('.wc-round'), combo: q('.wc-combo'), left: q('.wc-left b'), msg: q('.wc-msg'), head: q('.wc-head'), btns: q('.wc-btns'), hint: q('.wc-hint') };
      L.on(q('.wc-hint'), 'click', () => { if (R) hint(); });
      L.on(E.board, 'keydown', keyNav);
      if ('ResizeObserver' in window) { ro = new ResizeObserver(() => L.later(() => { if (R && !R.done) layout(false); }, 60)); ro.observe(v); }
      newGame();
    }
    function unmount() { if (RL) RL.end(); L.end(); if (ro) ro.disconnect(); WordVoice.stop(); }

    function newGame() {
      CoinFx.restart();                                         // 같은 화면에서 새 판: 지난 연출 정리
      Cheer.screen();                                          // 새 판: 응원용 누적 정답은 0부터
      const seen = new Map();
      (topic.words || []).forEach((w) => { const ck = topic.zv ? w.key : w.ko; if (w && w.ko && !seen.has(ck)) seen.set(ck, { id: topic.id + ':' + ck, ko: w.ko, en: w.en, art: w.art, pic: w.pic, jv: w.jv, zv: w.zv, key: w.key, ck }); });      // 227단계: 중국어는 낱말 id로 짝 (他 ≠ 她)      // 170단계: 일본어 자료도 같이   // 같은 표제어는 하나로
      const order = shuffle([...seen.values()]), parts = [];
      E.root.classList.toggle('empty', !order.length);
      if (!order.length) { if (RL) RL.end(); R = null; G = null; E.msg.className = 'wc-msg show'; E.msg.textContent = 'No words available yet.'; return; }   // 단어가 없으면 시작하지 않음
      for (let k = 0; k < order.length; k += PER) parts.push(order.slice(k, k + PER));
      const last = parts[parts.length - 1];
      if (parts.length > 1 && last.length < PER) last.push(...shuffle(order.slice(0, order.length - last.length)).slice(0, PER - last.length).map((w) => ({ ...w, review: true })));
      else for (let k = 0; last.length < PER; k++) last.push({ ...order[k % order.length], review: true });      // 8개보다 적은 범위: 같은 범위의 단어 쌍을 되풀이
      G = { id: opId(), parts, ri: 0, tx: 0, hints: 2, missed: new Set(), pairs: 0, total: { t: 0, rights: 0, wrongs: 0, coins: 0 } };      // 힌트는 새 게임을 시작할 때만 2번으로
      startRound(0);
    }
    function startRound(ri) {
      if (RL) RL.end(); RL = Life(); WordVoice.stop();          // 이전 라운드의 소리·예약된 효과 정리
      G.ri = ri; paintHint();
      const words = G.parts[ri], byKo = new Map(words.map((w) => [w.ck || w.ko, w]));
      let cols = COLS, rows = ROWS, cells;                      // 언제나 4×4
      const F = window.__wcForce;                                // 테스트용 고정 배치 (없으면 평소처럼)
      if (F && F.cells) { rows = F.rows; cols = F.cols; cells = F.cells.slice(); delete window.__wcForce; }
      else {
        cells = new Array(rows * cols).fill(null);
        const slots = shuffle(Array.from({ length: rows * cols }, (_, i) => i)), deck = shuffle(words.flatMap((w) => [w.ck || w.ko, w.ck || w.ko]));
        deck.forEach((k, i) => { cells[slots[i]] = k; });
      }
      if (cells.length > rows * cols) rows = Math.ceil(cells.length / cols);
      R = { words: [...new Set(cells.filter(Boolean))].map((k) => byKo.get(k) || { id: topic.id + ':' + k, ko: k }), byKo, rows, cols, cells, cards: [], sel: null, miss: new Set(),
        left: cells.filter(Boolean).length / 2, t0: 0, rights: 0, busy: false, peek: false, wrongs: 0, blocked: 0, coins: 0, pen: new Set(), combo: 0, lastHit: 0, done: false, shuffling: false, sfx: 0 };
      E.root.classList.remove('finished');
      [...E.board.querySelectorAll('.wc-card, .wc-done, .wc-spark')].forEach((x) => x.remove());
      E.msg.textContent = ''; E.msg.className = 'wc-msg'; E.combo.textContent = ''; E.combo.className = 'wc-combo';
      E.round.textContent = G.parts.length > 1 ? `Round ${ri + 1} of ${G.parts.length}` : '';
      E.left.textContent = R.left;
      cells.forEach((k, i) => {
        if (k == null) return;
        const pic = picOf(byKo.get(k));
        const b = h('button', 'wc-card up', `<span class="wc-sh"><span class="wc-in"><span class="wc-face wc-back"><i></i></span><span class="wc-face wc-front"><span class="wc-tile">${pic ? `<span class="wc-pic">${pic}</span>` : ''}<span class="wc-txt" lang="${topic.jv ? 'ja' : topic.zv ? 'zh-Hans' : 'ko'}">${topic.jv && byKo.get(k) && byKo.get(k).jv ? JV.ruby(byKo.get(k)) : topic.zv && byKo.get(k) && byKo.get(k).zv ? ZV.faceWord(byKo.get(k)) : koHTML(k)}</span></span></span></span></span>`);
        b.type = 'button'; b.dataset.w = k; b.setAttribute('aria-label', txtOf(k)); b.setAttribute('role', 'gridcell');
        const card = { key: k, cell: i, el: b, gone: false, up: true, seen: false };
        b.addEventListener('click', () => tap(card));
        R.cards.push(card); E.board.appendChild(b);
      });
      sortDom(); layout(true);
      R.cards.forEach((c, k) => { c.el.style.setProperty('--d', (k * 22) + 'ms'); c.el.classList.add('deal'); });
      RL.later(() => R.cards.forEach((c) => c.el.classList.remove('deal')), 1000);
      RL.every(() => { if (!R.done && R.t0) E.time.textContent = fmt((performance.now() - R.t0) / 1000); }, 500);
      peek(700);
    }
    const txtOf = (k) => { const w = R && R.byKo.get(k); return w ? (w.zv ? w.ko + ' ' + w.zv.pinyin : w.ko) : k; };
    function setUp(c, up) {
      c.up = up; c.el.classList.toggle('up', up);
      c.el.setAttribute('aria-label', up ? txtOf(c.key) : 'Card, face down');
    }
    /* 처음(그리고 섞은 뒤) 2초 동안 모두 보여 주고 다시 뒤집음. 그동안은 누를 수 없음 */
    function peek(delay, then) {
      R.peek = true; E.root.classList.add('peeking');
      R.cards.forEach((c) => { if (!c.gone) setUp(c, true); });
      say('Remember the cards!', 'info', delay + PEEK);
      RL.later(() => {
        R.cards.filter((c) => !c.gone).forEach((c, k) => RL.later(() => setUp(c, false), k * 25));
        RL.later(() => { R.peek = false; E.root.classList.remove('peeking'); if (!R.t0) R.t0 = performance.now(); if (then) then(); }, 420);
      }, delay + PEEK);
    }
    const sortDom = () => R.cards.slice().sort((a, b) => a.cell - b.cell).forEach((c) => E.board.appendChild(c.el));   // 키보드 순서 = 화면 순서
    /* 논리 격자 → 화면: 바깥 통로(P) 한 칸을 두고 카드 칸을 배치. 통로는 보드 안쪽이라 잘리지 않음 */
    function layout(first) {
      const W = E.board.clientWidth || 340;
      const P = Math.round(Math.max(10, Math.min(18, W * 0.035)));
      const cw = (W - 2 * P) / R.cols;
      const vh = v.clientHeight || 640, used = E.head.offsetHeight + E.msg.offsetHeight + E.btns.offsetHeight + 40;
      const ch = Math.max(60, Math.min((vh - used - 2 * P) / R.rows, cw * 1.3, 144));   // 그림 + 글자가 들어갈 높이
      const H = 2 * P + ch * R.rows, g = Math.max(3, Math.min(5, cw * 0.05));
      Object.assign(R, { W, H, P, cw, ch, g });
      E.board.style.height = H.toFixed(1) + 'px'; E.board.dataset.grid = R.rows + 'x' + R.cols;
      R.cards.forEach((c) => place(c));
      fitAll();
    }
    function place(c) {
      const r = Math.floor(c.cell / R.cols), col = c.cell % R.cols, st = c.el.style;
      c.el.dataset.cell = c.cell;
      st.left = (R.P + col * R.cw + R.g).toFixed(1) + 'px'; st.top = (R.P + r * R.ch + R.g).toFixed(1) + 'px';
      st.width = (R.cw - 2 * R.g).toFixed(1) + 'px'; st.height = (R.ch - 2 * R.g).toFixed(1) + 'px';
    }
    /* 글자가 잘리지 않게: 한 줄로 줄여 보고, 그래도 넘치면 긴 단어만 두 줄 */
    function fitAll() {
      R.cards.forEach((c) => {
        if (c.gone) return;
        const t = c.el.querySelector('.wc-txt'), pic = c.el.querySelector('.wc-pic'), inH = R.ch - 2 * R.g - 8, inW = R.cw - 2 * R.g - 8;
        const ph0 = pic && inH >= 40 ? Math.round(Math.min(inH * 0.5, inW * 0.7, 66)) : 0;
        let maxH = inH;
        const over = () => t.scrollWidth > t.clientWidth + 0.5 || t.scrollHeight > maxH + 0.5;
        const shrink = (px, min) => { t.style.fontSize = px + 'px'; while (px > min && over()) { px -= 1; t.style.fontSize = px + 'px'; } };
        const tryFit = (ph, min) => {
          if (pic) { pic.style.height = ph + 'px'; pic.style.display = ph ? '' : 'none'; }
          maxH = inH - ph - (ph ? 2 : 0);
          const start = Math.min(ph ? 22 : 28, Math.round(R.ch * (ph ? 0.21 : 0.3)));
          c.el.classList.remove('brk'); shrink(start, min); if (!over()) return true;
          c.el.classList.add('brk'); shrink(Math.min(start, 18), min); return !over();
        };
        /* 글자가 먼저: 다 보이지 않으면 그 카드만 그림을 줄임 (아주 좁은 화면에서는 그림 없이) */
        for (const [f, m] of [[1, 12], [0.8, 12], [0.6, 11], [0, 11]]) if (tryFit(Math.round(ph0 * f), m)) break;
      });
    }
    /* 코인 거래: 짝을 맞출 때마다 새 거래(+1) — 같은 단어의 둘째 쌍·다음 판의 같은 단어도 받음.
       차감(−1)은 짝을 이미 봤는데 다른 단어를 고른 경우, 한 판에서 단어마다 한 번 */
    const coinTx = (w, kind) => {
      if (kind === 'wrong') { if (R.pen.has(w)) return null; R.pen.add(w); }
      const a = Attempt.make({ flat: true, app: APP, game: GAME, cid: (R.byKo.get(w) || { id: w }).id + ':' + G.id + ':' + G.ri + ':' + kind + (++G.tx), timer: false, why: topic.name + ' ' + (APP === 'snu' ? GAME_NAMES.connect : 'Word Connect') });
      const r = kind === 'right' ? a.right() : a.wrong(); a.close();
      return r;
    };
    /* 효과음은 발음이 끝난 뒤 한 개만. 그사이 새 발음이 시작되면 버림 (밀려서 한꺼번에 나오지 않게) */
    function afterVoice(voice, fn, max = 2600) {
      const my = ++R.sfx, RLx = RL;
      return Promise.race([voice, RLx.wait(max).then(() => 'late')]).then((r) => { if (!RLx.alive || RLx !== RL) return null; return fn(r === 'cut' || my !== R.sfx); });
    }

    /* ── 고르기 → 발음 → 판정 ── */
    function tap(c) {
      if (!R || R.done || R.shuffling || R.peek || R.busy || c.gone) return;
      clearHint();
      if (R.sel === c) { c.el.classList.remove('sel'); setUp(c, false); R.sel = null; return; }   // 같은 카드를 다시 누르면 선택 해제(다시 덮음)
      c.el.classList.remove('shake', 'blocked'); void c.el.offsetWidth;
      setUp(c, true); c.el.classList.add('sel');
      const voice = WordVoice.play(R.byKo.get(c.key) ? R.byKo.get(c.key).ko : c.key, `wc:${G.id}:${G.ri}:${R.cards.indexOf(c)}`, 'wc');      // 229단계: 빨리 누르면 밀린 앞 단어는 버림 (지금 나는 소리는 끝까지)      // 고른 카드의 단어를 전역 대기열에 (앞 소리를 끊지 않음. 같은 단어의 다른 카드는 다른 요청)
      if (!R.sel) { R.sel = c; c.seen = true; Sound.tap && Sound.tap(); return; }
      const a = R.sel; R.sel = null;
      judge(a, c, voice);
      a.seen = true; c.seen = true;
    }
    function judge(a, b, voice) {
      if (a.key !== b.key) {                                   // 다른 단어: 오답
        R.wrongs++; R.combo = 0; showCombo(); R.busy = true;
        if (R.cards.some((x) => x !== a && !x.gone && x.key === a.key && x.seen)) { const r = coinTx(a.key, 'wrong'); if (r && r.ok) R.coins += r.delta || 0; }   // 짝을 이미 봤는데 틀림
        (Sound.ddaeng ? Sound.ddaeng() : Sound.error());              // 발음이 끝나길 기다리지 않음 (효과음은 발음과 다른 길로 바로 남)
        [a, b].forEach((x) => { x.el.classList.remove('sel', 'shake'); void x.el.offsetWidth; x.el.classList.add('shake'); });
        window.__wcWrong = { at: performance.now(), n: (window.__wcWrong ? window.__wcWrong.n : 0) + 1 };
        if (R.cards.some((x) => x !== a && !x.gone && x.key === a.key && x.seen)) {      // 짝을 이미 봤는데 틀린 단어 = 틀린 문제
          G.missed.add(a.key); R.miss.add(a.key);
                    /* 78단계: 사천성 끝 화면에는 오답 노트(Review your mistakes)를 붙이지 않음 — 틀린 수는 'N wrong out of M'으로만 */
        }
        RL.later(() => { [a, b].forEach((x) => { x.el.classList.remove('shake'); setUp(x, false); }); R.busy = false; }, 460);   // 틀린 두 장을 잠깐 보여 주고 바로 다시 덮음
        return;
      }
      /* 같은 단어: 자리와 상관없이 바로 판에서 빼고, 발음이 끝나면 '뿅' */
      R.rights++; R.left--; E.left.textContent = R.left;
      R.cells[a.cell] = null; R.cells[b.cell] = null; a.gone = b.gone = true;
      { const r = coinTx(a.key, 'right'); if (r && r.ok) R.coins += r.delta || 0; }                 // 짝 하나 = 보상 한 번
      const now = performance.now(); R.combo = now - R.lastHit < 4000 ? R.combo + 1 : 1; R.lastHit = now; showCombo();
      [a, b].forEach((x) => { x.el.classList.remove('sel'); x.el.classList.add('hit'); x.el.disabled = true; x.el.tabIndex = -1; x.el.setAttribute('aria-label', x.key + ', matched'); });
      const fin = R.left === 0;
      afterVoice(voice, (cut) => {
        if (!cut) Sound.pyong();
        [a, b].forEach((x) => { x.el.classList.add('pop'); sparkle(x); });
        RL.later(() => [a, b].forEach((x) => x.el.classList.add('gone')), 430);
        const cg = Cheer.gate(), life = RL;                   // 맞춘 단어의 발음이 끝난 자리: 응원 차례면 지금 지나감
        if (fin) RL.later(() => cg.then(() => { if (life.alive) roundDone(); }), 600);      // 마지막 짝이면 응원이 지나간 뒤 끝 화면
      }, 1800);
    }
    function showCombo() {
      const el = E.combo;
      if (R.combo >= 2) { el.textContent = `Combo ×${R.combo}`; el.className = 'wc-combo'; void el.offsetWidth; el.className = 'wc-combo on'; }
      else { el.className = 'wc-combo'; }
    }
    function say(t, cls, ms = 1300) { E.msg.className = 'wc-msg show ' + (cls || ''); E.msg.textContent = t; RL.later(() => { if (E.msg.textContent === t) E.msg.className = 'wc-msg ' + (cls || ''); }, ms); }
    function sparkle(c) {
      const x = parseFloat(c.el.style.left) + parseFloat(c.el.style.width) / 2, y = parseFloat(c.el.style.top) + parseFloat(c.el.style.height) / 2;
      for (let i = 0; i < 6; i++) {
        const s = h('span', 'wc-spark'), ang = (i / 6) * Math.PI * 2 + Math.random() * 0.6;
        s.style.left = x + 'px'; s.style.top = y + 'px';
        s.style.setProperty('--tx', (Math.cos(ang) * R.cw * 0.5).toFixed(1) + 'px'); s.style.setProperty('--ty', (Math.sin(ang) * R.ch * 0.55).toFixed(1) + 'px');
        E.board.appendChild(s); RL.later(() => s.remove(), 650);
      }
    }
    /* 힌트: 지금 실제로 이을 수 있는 한 쌍과 그 길을 잠깐 */
    function clearHint() { if (R) R.cards.forEach((c) => c.el.classList.remove('hint')); }
    function paintHint() { if (!E.hint || !G) return; E.hint.querySelector('span').textContent = `Hint (${G.hints})`; E.hint.disabled = G.hints <= 0; E.hint.classList.toggle('off', G.hints <= 0); }
    function hint() {
      if (!R || R.done || R.shuffling || R.peek || R.busy || R.hinting || !G || G.hints <= 0) return;      // 보여 주는 중·0번 남음 → 아무 일도 없음
      clearHint();
      const live = R.cards.filter((c) => !c.gone);
      const keys = shuffle([...new Set(live.map((c) => c.key))]);
      const k = R.sel ? R.sel.key : keys[0];                   // 하나를 열어 둔 상태면 그 짝을 알려 줌
      if (!k) return;
      const pair = live.filter((c) => c.key === k && c !== R.sel).slice(0, R.sel ? 1 : 2); if (R.sel) pair.push(R.sel);   // 같은 단어가 여러 쌍이어도 딱 두 장만
      if (pair.length < 2) return;                                   // 실제로 짝을 보여 줄 때만 한 번 씀
      G.hints--; paintHint(); R.hinting = true; Sound.hint && Sound.hint();
      pair.forEach((c) => c.el.classList.add('hint'));
      RL.later(() => { clearHint(); if (R) R.hinting = false; }, 1800);
    }
    /* 섞기: 남은 카드만, 카드가 있던 칸 안에서 자리 바꾸기. 코인·기록은 그대로 */
    function mix(auto) {
      if (R.done || R.shuffling) return;
      const live = R.cards.filter((c) => !c.gone); if (live.length < 2) return;
      R.shuffling = true; clearHint();
      if (R.sel) { R.sel.el.classList.remove('sel'); setUp(R.sel, false); R.sel = null; }
      E.root.classList.add('shuffling');
      say('Shuffling…', 'info');
      RL.later(() => {
        const occ = live.map((c) => c.cell);
        let order = shuffle(live.map((c) => c.key));
        for (let t = 0; t < 20 && order.every((k, i) => k === R.cells[occ[i]]); t++) order = shuffle(order);
        const next = new Array(R.cells.length).fill(null); occ.forEach((cell, i) => { next[cell] = order[i]; });
        {
          const pool = new Map(); next.forEach((k, i) => { if (k != null) { if (!pool.has(k)) pool.set(k, []); pool.get(k).push(i); } });
          live.forEach((c) => { c.cell = pool.get(c.key).shift(); });
          R.cells = next;
          live.forEach((c) => c.el.classList.add('moving'));
          live.forEach((c) => place(c));
          sortDom();
          RL.later(() => live.forEach((c) => c.el.classList.remove('moving')), 460);
        }
        R.shuffling = false; E.root.classList.remove('shuffling');
        R.shuffles = (R.shuffles || 0) + 1; R.autoShuffles = (R.autoShuffles || 0) + (auto ? 1 : 0);
        live.forEach((c) => { c.seen = false; });
        peek(480);                                             // 자리가 바뀌었으니 다시 2초 보여 줌
      }, auto ? 800 : 350);
    }
    function keyNav(e) {
      const el = e.target.closest && e.target.closest('.wc-card'); if (!el) return;
      const m = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]; if (!m) return;
      e.preventDefault();
      const me = R.cards.find((c) => c.el === el); if (!me) return;
      const r0 = Math.floor(me.cell / R.cols), c0 = me.cell % R.cols;
      let best = null, bd = Infinity;
      R.cards.forEach((o) => {
        if (o === me || o.gone) return;
        const dr = Math.floor(o.cell / R.cols) - r0, dc = (o.cell % R.cols) - c0;
        const along = dr * m[0] + dc * m[1], side = Math.abs(dr * m[1]) + Math.abs(dc * m[0]);
        if (along <= 0 || side > along) return;
        const d = along * along + side * side * 1.5; if (d < bd) { bd = d; best = o; }
      });
      if (best) best.el.focus();
    }
    /* ── 라운드 끝: 시간 · 연결 성공 · 잘못 고른 횟수 · 이번 코인 ── */
    function roundDone() {
      if (R.done) return;
      R.done = true; E.root.classList.add('finished'); WordVoice.stop();
      const sec = (performance.now() - (R.t0 || performance.now())) / 1000, T = G.total;
      T.t += sec; T.rights += R.rights; T.wrongs += R.wrongs; T.coins += R.coins;
      E.time.textContent = fmt(sec);
      Pet.gameDone(GAME + ':' + topic.id + ':' + G.id + ':' + G.ri, GAME);      // 실제로 한 과정·범위에 기록 (한 판에 한 번)
      const last = G.ri >= G.parts.length - 1;
      G.pairs += R.rights; G.wrongPairs = (G.wrongPairs || 0) + R.miss.size;
      const missed = [...G.missed];
      const box = h('div', 'wc-done', last
        ? `<h2>Done!</h2><p class="fin-sum">${G.wrongPairs} wrong out of ${G.pairs}</p>
           <div class="btns"><button class="cta" type="button" data-a="again">Play Again</button><button class="ghost" type="button" data-a="other">Other Games</button></div>`
        : `<h2>Round ${G.ri + 1} done!</h2><div class="btns"><button class="cta" type="button" data-a="next">Next Round</button><button class="ghost" type="button" data-a="other">Other Games</button></div>`);
      const nx = box.querySelector('[data-a="next"]'); if (nx) nx.addEventListener('click', () => { Sound.tap(); startRound(G.ri + 1); });
      const ag = box.querySelector('[data-a="again"]'); if (ag) ag.addEventListener('click', () => { Sound.tap(); newGame(); });
      box.querySelector('[data-a="other"]').addEventListener('click', exit);
      E.board.appendChild(box); E.board.style.height = '';
      if (last) {
        /* 205단계: 끝 보너스(+10) 없앰 — 코인은 짝을 맞출 때마다 1개씩만 (너무 쉽게 코인을 모으는 데 쓰여서) */
        const ref = box.querySelector('.fin-sum'); CoinFx.attach(box, ref ? ref.nextSibling : null, G); CoinFx.fanfare();
      } else Sound.success();      // 마지막 판: 코인 연출 (20단계)
      const f = box.querySelector('.cta'); if (f) f.focus({ preventScroll: true });
    }
    return { id: 'connect', mount, unmount };
  })();
  /* Hangul에서 연 Word Connect: 같은 게임, 학습 시간·기록은 'hg-connect'로 */
  const HgConnect = { id: 'hg-connect', mount: (v, tp) => ConnectGame.mount(v, tp), unmount: () => ConnectGame.unmount() };
