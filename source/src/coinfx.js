  /* ───────── 끝 화면 코인 연출 (20단계) ─────────
     · 실제 지급은 게임 중 Pet.judge가 이미 함(거래 ID마다 한 번, 바로 저장). 여기서는 이번 판에 늘어난(got)·줄어든(lost) 코인을 세어 두었다가
       끝 화면에서 '보여 주기'만 함 → 연출이 몇 번 그려지든, 화면을 떠나든, 새로고침하든 잔액은 바뀌지 않음
     · 22단계: 판이 진행되는 동안에도 머리줄 지갑 숫자는 바로바로 오르내림(+1·−1 표시와 소리 그대로).
       끝 화면에서는 이번 판에 모은 코인을 마리오 동전처럼 한 번 더 좌르륵 보여 줌 — 'Coins collected'가 0부터 오르고 코인이 지갑으로 날아가 '띵'(지갑 숫자는 이미 실제 잔액이라 내리지 않음)
     · 연출: 코인이 통통 생겨나 곡선을 따라 지갑으로(작아지며 흡수) → 들어갈 때마다 '띵!'·숫자 +1·지갑 살짝 커짐 → 마지막에 '띠로롱!'과 반짝임
     · 많이 얻으면 보이는 코인은 10개까지(한 개가 여러 코인 몫). 화면을 옮기면 남은 연출·소리·타이머를 바로 정리하고 실제 잔액을 보여 줌 */
  const CoinFx = (() => {
    const MAXV = 10, NO_RUN = new Set(['quest']);          // 끝 화면이 없는 코인(펫 찾기)은 지갑에 바로바로
    let run = null, show = null, cur = null;
    const real = () => (Pet.ready && Pet.S && Pet.S.coins ? Pet.S.coins.balance : 0);
    const redraw = () => { try { if (window.__renderChip) window.__renderChip(); } catch (e) { /* 무시 */ } };
    window.__coinShow = (bal) => (show != null ? show : bal);
    const fmt = (n) => (n > 0 ? '+' + n : '0');
    const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    /* 게임 코인 세기: Pet.judge를 감쌈 (지급은 원래 함수가 그대로 함) */
    const judge0 = Pet.judge;
    Pet.judge = function (evt, kind, game, why) {
      const before = Pet.ready ? real() : null;
      const r = judge0.apply(this, arguments);
      try { if (r && r.ok && r.delta && !NO_RUN.has(game)) note(r.delta, before); } catch (e) { /* 무시 */ }
      return r;
    };
    function note(d, before) {
      if (cur) cur.finish();                                  // 지난 판의 연출이 남아 있으면 바로 마무리
      if (!run) run = { got: 0, lost: 0, base: before != null ? before : real() - d };
      if (d > 0) run.got += d; else run.lost -= d;
      redraw();
    }
    function release() { if (run) { run = null; redraw(); } }
    /* 화면이 바뀜: 결과 화면(한글 앱의 Result)으로 가는 것만 판을 이어 감 */
    function screen(id) { if (id === 'result') return; Review.restart(); if (cur) cur.finish(); release(); }
    function restart() { Review.restart(); if (cur) cur.finish(); release(); }   // 같은 화면에서 새 판 (소나기 Start·Restart 등)
    function take() { const r = run || { got: 0, lost: 0 }; run = null; return { got: r.got, lost: r.lost }; }
    const seen = new WeakMap();                                // 같은 결과를 다시 그리면 숫자만 (연출·소리 없음)
    /* 끝 화면에 'Coins collected'(+ 'Coins lost') 줄을 붙이고 연출 시작. parent 안의 ref 앞에 넣음 */
    function attach(parent, ref, key) {
      if (!parent) return null;
      let res = key && seen.get(key); const again = !!res;
      if (!res) { res = take(); if (key && typeof key === 'object') seen.set(key, res); }
      const el = document.createElement('div'); el.className = 'fin-coins';
      el.innerHTML = `<div class="fc-row got" role="status" aria-label="Coins collected: ${res.got}"><span class="fc-ic" aria-hidden="true">${IC.coin}</span><span class="fc-l">Coins collected</span><b class="fc-n" data-total="${res.got}">${fmt(again ? res.got : 0)}</b></div>`
        + (res.lost ? `<div class="fc-row lost" aria-label="Coins lost: ${res.lost}"><span class="fc-ic" aria-hidden="true">${IC.coin}</span><span class="fc-l">Coins lost</span><b class="fc-n" data-total="${-res.lost}">−${res.lost}</b></div>` : '');
      parent.insertBefore(el, ref || null);
      Review.attach(parent);                                    // 20단계: 틀린 문제가 있으면 끝 화면 아래에 'Review your mistakes'
      if (again || !res.got) { el.querySelector('.got .fc-n').textContent = fmt(res.got); redraw(); return el; }
      play(el, res);
      return el;
    }
    /* 연출이 있으면 짧은 팡파레(긴 화음이 코인 소리와 겹치지 않게), 없으면 원래 팡파레 */
    function fanfare() { if (cur) Sound.fanfareShort(); else Sound.fanfare(); }
    function split(total, n) { const out = [], b = Math.floor(total / n), extra = total % n; for (let i = 0; i < n; i++) out.push(b + (i < extra ? 1 : 0)); return out; }
    function play(el, res) {
      const fx = document.getElementById('fx'), n = Math.min(res.got, MAXV), parts = split(res.got, n);
      const final = real(), nEl = el.querySelector('.got .fc-n');
      let got = 0, alive = true, arrived = 0;
      const timers = [], anims = [], nodes = [];
      const later = (f, ms) => { const id = setTimeout(() => { if (alive) f(); }, ms); timers.push(id); };
      const add = (node) => { fx.appendChild(node); nodes.push(node); return node; };
      const drop = (node) => { const i = nodes.indexOf(node); if (i >= 0) nodes.splice(i, 1); node.remove(); };
      const chipCoin = () => { const c = document.getElementById('btnMe'); const ic = c && c.querySelector('.coin'); const r = (ic || c) && (ic || c).getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < innerHeight ? r : null; };
      const T0 = 380, GAP = n > 1 ? Math.min(85, 640 / (n - 1)) : 0, FLY = 540;
      function arrive(v, k) {
        got += v; arrived++;
        nEl.textContent = fmt(got); nEl.classList.remove('tick'); void nEl.offsetWidth; nEl.classList.add('tick');
        redraw();
        const c = document.getElementById('btnMe'), ic = c && c.querySelector('.coin');
        if (ic) { try { anims.push(ic.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 170, easing: 'ease-out' })); } catch (e) { /* 무시 */ } }
        Sound.coinDing(k);
        if (arrived === n) { later(end, 70); }
      }
      function end() {
        Sound.coinFinale();
        const r = chipCoin();
        if (r && !reduced()) for (let i = 0; i < 6; i++) {                       // 마지막: 지갑 둘레에 작은 반짝임
          const s = add(document.createElement('i')); s.className = 'fc-spk'; const a = i / 6 * Math.PI * 2, R = 20 + (i % 2) * 6;
          s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
          const an = s.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${(Math.cos(a) * R).toFixed(1)}px),calc(-50% + ${(Math.sin(a) * R).toFixed(1)}px)) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(calc(-50% + ${(Math.cos(a) * R * 1.25).toFixed(1)}px),calc(-50% + ${(Math.sin(a) * R * 1.25).toFixed(1)}px)) scale(.4)`, opacity: 0 }], { duration: 460, easing: 'ease-out' });
          anims.push(an); an.onfinish = () => drop(s);
        }
        later(done, 480);
      }
      function done() { alive = false; timers.forEach(clearTimeout); nodes.slice().forEach(drop); show = null; nEl.textContent = fmt(res.got); redraw(); if (cur === api) cur = null; }
      function launch(i, v) {
        const ic = el.querySelector('.got .fc-ic'), from = ic && ic.getBoundingClientRect(), to = chipCoin();
        if (!from || !from.width || !to || reduced()) { arrive(v, i); return; }      // 지갑이 안 보이거나 움직임 줄이기: 숫자만
        const x0 = from.left + from.width / 2, y0 = Math.min(Math.max(from.top + from.height / 2, 40), innerHeight - 30);
        const x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
        const jx = ((i * 37) % 29) - 14, hop = 26 + (i % 3) * 6;                  // 통통: 코인마다 조금씩 다른 자리·높이
        const xa = x0 + jx, ya = y0 - hop, cx = (xa + x1) / 2 + (x1 > xa ? -60 : 60), cy = Math.min(ya, y1) - 70;
        const coin = add(document.createElement('span')); coin.className = 'fc-fly'; coin.innerHTML = IC.coin;
        coin.style.left = '0px'; coin.style.top = '0px';
        const K = [], at = (x, y, s, o, off) => K.push({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(3)})`, opacity: o, offset: off });
        at(x0, y0, 0.2, 0, 0); at(x0 + jx * 0.6, y0 - hop * 0.8, 1.18, 1, 0.12); at(xa, ya, 1, 1, 0.22);
        for (let k = 1; k <= 12; k++) {                                            // 곡선(2차 베지어), 지갑에 가까울수록 빨라지고 작아짐
          const u = Math.pow(k / 12, 1.55), q = 1 - u, x = q * q * xa + 2 * q * u * cx + u * u * x1, y = q * q * ya + 2 * q * u * cy + u * u * y1;
          at(x, y, 1 - 0.58 * (k / 12), k === 12 ? 0 : k >= 11 ? 0.75 : 1, 0.22 + 0.78 * k / 12);
        }
        const an = coin.animate(K, { duration: FLY, easing: 'linear', fill: 'forwards' }); anims.push(an);
        an.onfinish = () => { drop(coin); if (alive) arrive(v, i); };
        const sp = add(document.createElement('i')); sp.className = 'fc-spk'; sp.style.left = x0 + 'px'; sp.style.top = y0 + 'px';      // 생겨날 때 작은 반짝임
        const a2 = sp.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1) rotate(45deg)', opacity: 1, offset: 0.4 }, { transform: 'translate(-50%,-50%) scale(.3) rotate(90deg)', opacity: 0 }], { duration: 300, easing: 'ease-out' });
        anims.push(a2); a2.onfinish = () => drop(sp);
      }
      parts.forEach((v, i) => later(() => launch(i, v), T0 + i * GAP));
      const api = {
        finish() {                                             // 화면 이동·새 판: 남은 코인·반짝임·타이머 정리, 숫자는 실제 값으로
          if (!alive && cur !== api) return;
          alive = false; timers.forEach(clearTimeout); anims.forEach((a) => { try { a.cancel(); } catch (e) { /* 무시 */ } }); nodes.slice().forEach(drop);
          if (nEl.isConnected) nEl.textContent = fmt(res.got);
          show = null; if (cur === api) cur = null; redraw();
        },
        get got() { return got; },
      };
      cur = api;
    }
    window.__coinFx = { get run() { return run; }, get show() { return show; }, get busy() { return !!cur; }, attach, take };      // 확인용
    return { attach, screen, restart, fanfare, get busy() { return !!cur; } };
  })();
