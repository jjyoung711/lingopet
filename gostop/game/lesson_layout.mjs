// 고스톱 수업 — 쪽 모양 5가지 (rows 예시 줄 · grid 카드 소개 · flow 순서 · facts 설명 줄 · quiz 퀴즈)
//   · 카드는 문자열 'M-S' (월-칸) · 'h:M-S' = 내가 낸 카드(파란 테두리) · 'f:M-S' = 뒤집은 카드(주황 테두리)
//   · 그 밖의 글자는 기호(+ → = ≠ |) · 'pt:7점' = 점수 알약 · 'tx:3고' = 글자 알약 · 'st:6:a' = 카드 6장 더미(열끗)
//   · 카드를 누르면 크게 보임 (E.zoom)
export function makeLayouts(E) {
  const { h, card, back, ID, I, T } = E;
  const CARDRE = /^(?:([hf]):)?(\d{1,2})-(\d)$/;
  const isCard = (t) => typeof t === 'string' && CARDRE.test(t);
  const tt = (p) => (Array.isArray(p) ? T(p[0], p[1]) : p);
  const KC = { g: '#d9604a', a: '#8a6bd6', r: '#4a8fd0', p: '#7a8a5a' };

  function tok(t) {
    if (typeof t !== 'string') return t;
    const m = CARDRE.exec(t);
    if (m) { const el = card(+m[2], +m[3], m[1] ? 'r-' + m[1] : ''); el.dataset.z = ID(+m[2], +m[3]); return el; }
    let x;
    if ((x = /^pt:(.+)$/.exec(t))) return h('b', 'gt-pt big', x[1]);
    if ((x = /^tx:(.+)$/.exec(t))) return h('b', 'gt-tx', x[1]);
    if ((x = /^st:(\d+):([gartp])$/.exec(t))) {
      const REP = { g: [1, 1], a: [6, 1], r: [6, 2], p: [6, 3] }[x[2]];
      const s = h('div', 'gt-stk'); s.append(back('s3'), back('s2'), card(REP[0], REP[1], 's1'));
      const n = h('b', 'gt-stkn', '×' + x[1]); n.style.background = KC[x[2]]; s.append(n); return s;
    }
    return h('span', 'gt-op', t);
  }
  const resEl = (r) => {
    if (!r) return null;
    const [cls, ko, en] = r, txt = T(ko, en);
    const ic = cls === 'ok' ? I.ok : cls === 'no' ? I.no : '';
    return h('div', 'gt-res ' + cls, (ic ? `<i>${ic}</i>` : '') + `<span>${txt}</span>`);
  };
  const innerW = (c) => Math.min(c.W, 400) - 20;
  const wire = (el) => el.addEventListener('click', (e) => { const cd = e.target.closest && e.target.closest('.gt-card[data-z]'); if (cd && !cd.classList.contains('tap')) E.zoom(cd.dataset.z); });

  /* ── rows: 예시 줄 ── */
  function rows(c, spec) {
    const R = spec.rows, n = R.length;
    const wrap = h('div', 'gt-rowswrap');
    if (spec.legend) wrap.append(h('div', 'gt-legend', `<span class="lg-h">${T('내 카드', 'My card')}</span><span class="lg-n">${T('바닥 카드', 'Floor card')}</span>${spec.legend === 'flip' ? `<span class="lg-f">${T('뒤집은 카드', 'Flipped card')}</span>` : ''}`));
    const isBig = (t) => isCard(t) || /^st:/.test(t);
    const tw = (str, fs) => [...str].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? fs : fs * .62), 0) + 22;
    const widthOf = (t) => (/^pt:/.test(t) ? tw(t.slice(3), 17) : /^tx:/.test(t) ? tw(t.slice(3), 13) : 14);
    const hasCards = R.some((r) => r.c.some(isBig));
    const avail = c.H - (spec.legend ? 30 : 0);
    const fit = (below) => {
      const resW = below ? 0 : (spec.resW || 88);
      let best = 99;
      R.forEach((r) => {
        const nc = r.c.filter(isBig).length; if (!nc) return;
        const fixed = r.c.reduce((a, t) => a + (isBig(t) ? (/^st:/.test(t) ? 9 : 0) : widthOf(t)), 0) + (r.c.length - 1) * 4 + 8;
        best = Math.min(best, (innerW(c) - resW - fixed) / nc);
      });
      const hCw = hasCards ? ((avail - (n - 1) * 6) / n - (below ? 52 : 16)) * 7 / 11 : 99;
      return Math.min(best, hCw, spec.max || 58);
    };
    let below = !!spec.below, cw = fit(below);
    if (!below && cw < 36) { const b = fit(true); if (b > cw) { below = true; cw = b; } }
    cw = Math.round(Math.max(26, cw));
    const el = h('div', 'gt-rows' + (below ? ' below' : '')); wrap.append(el);
    el.style.setProperty('--cw', cw + 'px'); el.style.setProperty('--rw', (spec.resW || 88) + 'px');
    const els = R.map((r) => {
      const row = h('div', 'gt-rw' + (hasCards ? '' : ' flat'));
      const cs = h('div', 'gt-rcs'); r.c.forEach((t) => cs.append(tok(t)));
      row.append(cs); const re = resEl(r.r); if (re) row.append(re);
      el.append(row); return row;
    });
    wire(el);
    return { el: wrap, async run() {
      for (const r of els) { if (!c.alive()) return; r.classList.add('on'); await c.wait(spec.delay || 560); }
    } };
  }

  /* ── grid: 카드 소개 (이름표 붙은 카드 여러 장) ── */
  function grid(c, spec) {
    const I_ = spec.items, cols = spec.cols || 3, nr = Math.ceil(I_.length / cols);
    const el = h('div', 'gt-grid');
    const avail = c.H, hCw = ((avail - (nr - 1) * 12) / nr - 46) * 7 / 11;
    const wCw = (innerW(c) - (cols - 1) * 8) / cols;
    const cw = Math.round(Math.max(30, Math.min(spec.max || 84, hCw, wCw)));
    el.style.setProperty('--cw', cw + 'px'); el.style.setProperty('--gc', cols);
    const els = I_.map((it) => {
      const g = h('div', 'gt-gi' + (it.mark ? ' mk-' + it.mark : ''));
      const [gm, gs] = it.c.split('-').map(Number); const cd = card(gm, gs, ''); cd.dataset.z = ID(gm, gs);
      g.append(cd, h('b', 'gt-gcap', tt(it.cap)));
      if (it.sub) g.append(h('small', 'gt-gsub', tt(it.sub)));
      if (it.badge) g.append(h('em', 'gt-gbadge', tt(it.badge)));
      el.append(g); return g;
    });
    wire(el);
    return { el, async run() { for (const g of els) { if (!c.alive()) return; g.classList.add('on'); await c.wait(spec.delay || 300); } } };
  }

  /* ── flow: 순서 (번호 + 그림 + 큰 글 + 작은 글) ── */
  function flow(c, spec) {
    const el = h('div', 'gt-fl');
    const n = spec.steps.length; el.style.setProperty('--fs', n > 4 ? '13.5px' : '15px');
    const els = spec.steps.map((s, i) => {
      const r = h('div', 'gt-fs' + (s.ch != null ? ' link' : ''), `<span class="gt-fn">${s.ic || (i + 1)}</span><div class="gt-fx"><b>${tt(s.t)}</b><small>${tt(s.s || '')}</small></div>`);
      if (s.ch != null) r.addEventListener('click', () => { E.jumpCh(s.ch); });
      el.append(r); return r;
    });
    return { el, async run() { for (const r of els) { if (!c.alive()) return; r.classList.add('on'); await c.wait(spec.delay || 650); } } };
  }

  /* ── facts: 이름표 + 설명 한 줄씩 ── */
  function facts(c, spec) {
    const el = h('div', 'gt-facts');
    const els = spec.items.map((it) => {
      const r = h('div', 'gt-fa', `<b class="gt-fchip ${it.cls || ''}">${tt(it.chip)}</b><span>${tt(it.t)}</span>`);
      el.append(r); return r;
    });
    return { el, async run() { for (const r of els) { if (!c.alive()) return; r.classList.add('on'); await c.wait(spec.delay || 600); } } };
  }

  /* ── quiz: 풀어 보기 (맞으면 "정답!"만 · 틀리면 이유를 보여 주고 다음으로) ── */
  function quiz(c, spec) {
    const Q = spec.qs, N = Q.length;
    const el = h('div', 'gt-quiz');
    const dots = h('div', 'gt-qdots'); Q.forEach(() => dots.append(h('i', '')));
    const pic = h('div', 'gt-qpic'), prm = h('p', 'gt-qprm'), opts = h('div', 'gt-qopts'), why = h('div', 'gt-qwhy'), fin = h('div', 'gt-qfin');
    el.append(dots, pic, prm, opts, why, fin);
    const nShow = Math.max(...Q.map((q) => Math.max((q.show || []).length, q.pick ? q.pick.length : 0)), 3);
    const cw = Math.round(Math.max(34, Math.min(nShow <= 2 ? 96 : nShow <= 4 ? 78 : 72, (innerW(c) - 24 - nShow * 10) / nShow, (c.H - 250) * 7 / 11)));
    el.style.setProperty('--cw', cw + 'px');
    let qi = 0, right = 0, busy = false;
    const wait = (ms, fn) => setTimeout(() => { if (c.alive()) fn(); }, ms);
    function render(i) {
      const q = Q[i]; busy = false;
      [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
      pic.replaceChildren(); opts.replaceChildren(); why.className = 'gt-qwhy'; why.textContent = ''; fin.className = 'gt-qfin'; fin.replaceChildren();
      prm.textContent = tt(q.prompt); opts.className = 'gt-qopts' + (q.pick ? ' cards' : '');
      (q.show || []).forEach((t) => { const e = tok(t); if (e.classList && e.classList.contains('gt-card')) delete e.dataset.z; pic.append(e); });
      if (q.pick) {
        q.pick.forEach((t, k) => { const e = tok(t); delete e.dataset.z; e.classList.add('tap'); e.tabIndex = 0; e.addEventListener('click', () => answer(k, e)); opts.append(e); });
      } else {
        q.opts.forEach((o, k) => { const b = h('button', 'gt-qb', tt(o)); b.type = 'button'; b.addEventListener('click', () => answer(k, b)); opts.append(b); });
      }
    }
    function answer(k, btn) {
      if (busy) return; busy = true; const q = Q[qi], ok = k === q.ans;
      dots.children[qi].classList.remove('on'); dots.children[qi].classList.add(ok ? 'ok' : 'no');
      btn.classList.add(ok ? 'ok' : 'no');
      if (ok) {
        right++; why.className = 'gt-qwhy on good'; why.textContent = T('정답!', 'Correct!');
        wait(1000, next);
      } else {
        const good = opts.children[q.ans]; if (good) good.classList.add('ok');
        why.className = 'gt-qwhy on bad'; why.textContent = tt(q.why);
        wait(3400, next);
      }
    }
    function next() {
      qi++;
      if (qi >= N) {
        pic.replaceChildren(); opts.replaceChildren(); prm.textContent = ''; why.className = 'gt-qwhy';
        const stars = Math.round((right / N) * 3);
        fin.className = 'gt-qfin on';
        fin.innerHTML = `<div class="gt-bravo on">${I.star.repeat(Math.max(1, stars))}</div><b>${T(`${N}문제 중 ${right}개 맞혔어요!`, `${right} of ${N} correct!`)}</b>`;
        const again = h('button', 'gt-qb again', T('한 번 더', 'Try again')); again.type = 'button';
        again.addEventListener('click', () => { qi = 0; right = 0; [...dots.children].forEach((d) => { d.className = ''; }); render(0); });
        fin.append(again); return;
      }
      render(qi);
    }
    render(0);
    return { el, async run() { /* 풀이 쪽은 처음부터 보여 줌 */ } };
  }

  return { rows, grid, flow, facts, quiz, tok };
}
