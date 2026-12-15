// 고스톱 — 그림으로 배우는 튜토리얼 10단계 (초등 3학년도 알 수 있게: 목표 → 꽃 카드 → 한 차례 → 점수 → 고·스톱 → 직접 해 보기) ('?' 단추에서 엶 · 글씨는 짧은 말만, 실제 카드 그림으로)
//   · 한 화면 = 한 단계 · 위로 밀면 다음, 아래로 밀면 이전 · 단추·점(●)으로도 이동
//   · 단계에 들어가면 짧은 움직임 한 번 → 멈춰도 뜻이 남게 마지막 모습을 화면에 둠 (모션 감소면 바로 마지막 모습)
//   · 카드 그림은 게임과 같은 cards/MM-S.webp (월 MM · 칸 S) — 규칙은 engine.mjs와 같게 (광 3장 3점 · 열끗·띠 5장 1점 · 피 10장 1점 · 7점부터 고/스톱)

import { makePages, CHAPTERS, cardLabel } from './lesson.mjs';
import { makeLayouts } from './lesson_layout.mjs';

const PET = (p) => `../../yut/game/assets/pets/${p}.webp`;
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const ID = (m, s) => `${String(m).padStart(2, '0')}-${s}`;
const card = (m, s, cls = '') => h('div', 'gt-card ' + cls, `<img src="cards/${ID(m, s)}.webp" alt="" draggable="false">`);
const back = (cls = '') => h('div', 'gt-card back ' + cls, '<img src="cards/back.webp" alt="" draggable="false">');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const I = {
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z" fill="#f5b81c" stroke="#d98f0a" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg>',
  hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3.5" width="12" height="17" rx="2.6"/><path d="M12 14.5V9M9.6 11.4L12 9l2.4 2.4" stroke-linecap="round"/></svg>',
  flip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="11" height="16" rx="2.6"/><path d="M19 8v4a3 3 0 0 1-3 3h-2M16.3 12.6L14 15l2.3 2.4"/></svg>',
};
const pt = (n, cls = '') => `<b class="gt-pt ${cls}">${n}</b>`;

/* 한 단계 = { title, cap, build(ctx) → { el, run() } } — ctx.alive()는 이 단계가 아직 화면에 있는지 */
const STEPS = [
  { title: '카드를 모으면 점수!', cap: '점수가 더 높은 친구가 이겨요', build(c) {
    const el = h('div', 'gt-goal');
    c.fit(el, Math.min(c.cw * 0.95, (c.W - 192) / 1.94, (c.H - 54) / 1.95));
    const mk = (pet, who, cards) => {
      const seat = h('div', 'gt-seat gt-grow seen ' + who, `<img class="gt-pet" src="${PET(pet)}" alt="">`);
      const pl = h('div', 'gt-pile'); cards.forEach(([m, k]) => pl.append(card(m, k, 'mini')));
      const sc = h('span', 'gt-sc', pt('0점'));
      seat.append(pl, sc, h('span', 'gt-tag ' + (who === 'me' ? 'tg-me' : 'tg-opp'), who === 'me' ? '나' : '상대'));
      return { seat, cs: [...pl.children], sc };
    };
    const ME = mk('maltese', 'me', [[1, 1], [3, 1], [8, 1], [2, 1], [5, 3], [9, 3], [6, 3]]);
    const OP = mk('ragdoll', 'opp', [[4, 3], [7, 3], [12, 4]]);
    const crown = h('span', 'gt-crown', I.star); ME.seat.append(crown);
    el.append(OP.seat, ME.seat);
    const setPt = (X, n) => { const b = X.sc.querySelector('b'); const t = n + '점'; b.textContent = window.Lang && Lang.t ? Lang.t(t) : t; };
    return { el, async run() {
      const n = Math.max(ME.cs.length, OP.cs.length);
      for (let i = 0; i < n; i++) { if (!c.alive()) return; if (ME.cs[i]) ME.cs[i].classList.add('in'); if (OP.cs[i]) OP.cs[i].classList.add('in'); await c.wait(260); }
      await c.wait(200); if (!c.alive()) return;
      setPt(OP, 3); OP.sc.classList.add('in'); await c.wait(350);
      setPt(ME, 7); ME.sc.classList.add('in'); await c.wait(450); if (!c.alive()) return;
      ME.seat.classList.add('win'); crown.classList.add('in');
    } };
  } },

  { title: '카드가 이렇게 있어요', cap: '각자 10장씩 받고, 바닥에도 깔아요', build(c) {
    const el = h('div', 'gt-board');
    c.fit(el, Math.min(c.cw * 0.9, (c.W - 62) / 5, (c.H - 100) / 3.52));
    const opp = h('div', 'gt-seat opp', `<img class="gt-pet" src="${PET('ragdoll')}" alt=""><div class="gt-hand"></div>`);
    for (let i = 0; i < 5; i++) opp.querySelector('.gt-hand').append(back('mini'));
    const mid = h('div', 'gt-mid');
    const floor = h('div', 'gt-floor'); [[3, 2], [8, 3], [11, 3], [5, 1]].forEach(([m, s]) => floor.append(card(m, s)));
    const deck = h('div', 'gt-deck'); deck.append(back('d3'), back('d2'), back('d1'));
    mid.append(floor, deck);
    const me = h('div', 'gt-seat me', `<img class="gt-pet" src="${PET('maltese')}" alt=""><div class="gt-hand"></div>`);
    [[1, 3], [6, 1], [9, 4], [12, 2], [7, 3]].forEach(([m, s]) => me.querySelector('.gt-hand').append(card(m, s, 'mini')));
    const tag = (t, cls) => h('span', 'gt-tag ' + cls, t);
    opp.append(tag('상대', 'tg-opp')); floor.append(tag('바닥', 'tg-fl')); deck.append(tag('더미', 'tg-dk')); me.append(tag('내 패', 'tg-me'));
    el.append(opp, mid, me);
    return { el, async run() {
      const zones = [opp, floor, deck, me];
      for (const z of zones) { if (!c.alive()) return; z.classList.add('hi'); await c.wait(520); z.classList.remove('hi'); z.classList.add('seen'); }
    } };
  } },

  { title: '꽃 그림이 있어요', cap: '한 달에 꽃 한 가지, 카드는 4장씩!', build(c) {
    const el = h('div', 'gt-flowers');
    c.fit(el, Math.min(c.cw * 1.0, (c.W - 56) / 4.5, (c.H - 120) / 3.9));
    const grp = (cls, label, cards) => { const g = h('div', 'gt-fgrp ' + cls, `<b class="gt-lab">${label}</b>`); const row = h('div', 'gt-frow'); cards.forEach(([m, k]) => row.append(card(m, k))); g.append(row); return { g, cs: [...row.children] }; };
    const A = grp('same', '같은 꽃 4장', [[3, 1], [3, 2], [3, 3], [3, 4]]);
    const B = grp('diff', '다른 꽃', [[6, 3], [9, 3], [10, 3], [11, 3]]);
    el.append(A.g, B.g);
    return { el, async run() {
      for (const G of [A, B]) { if (!c.alive()) return; G.g.classList.add('on'); for (const k of G.cs) { k.classList.add('in'); await c.wait(170); if (!c.alive()) return; } await c.wait(450); }
    } };
  } },

  { title: '같은 꽃이면 짝!', cap: '내 카드와 바닥 카드가 같은 꽃이면 둘 다 가져와요', build(c) {
    const el = h('div', 'gt-pairs');
    c.fit(el, Math.min(c.cw * 1.45, (c.W - 44) / 2.35, (c.H - 82) / 3.14));
    const mk = (hm, hs, fm, fs, good) => {
      const row = h('div', 'gt-pair ' + (good ? 'good' : 'bad'));
      const a = card(hm, hs, 'hand'), b = card(fm, fs, 'floor');
      const mark = h('span', 'gt-mark ' + (good ? 'ok' : 'no'), good ? I.ok : I.no);
      row.append(a, b, mark); return { row, a, b, mark };
    };
    const A = mk(3, 3, 3, 1, true), B = mk(3, 3, 6, 1, false);
    el.append(A.row, B.row);
    return { el, async run() {
      for (const P of [A, B]) {
        if (!c.alive()) return;
        P.a.classList.add('lift'); await c.wait(380);
        if (P.row.classList.contains('good')) { P.a.classList.add('join'); P.b.classList.add('pull'); } else P.a.classList.add('nudge');
        await c.wait(520);
        P.row.classList.add('done'); await c.wait(520);
        if (P.row.classList.contains('bad')) P.a.classList.remove('nudge');
        P.a.classList.remove('lift');
      }
    } };
  } },

  { title: '짝이 없으면', cap: '그 카드는 바닥에 내려놓아요', build(c) {
    const el = h('div', 'gt-drop');
    c.fit(el, Math.min(c.cw * 1.2, (c.W - 54) / 4, (c.H - 88) / 3.14));
    const floor = h('div', 'gt-floor wide'); [[3, 2], [8, 3], [11, 3]].forEach(([m, s]) => floor.append(card(m, s)));
    const slot = h('div', 'gt-slot'); floor.append(slot);
    const hand = card(5, 3, 'hand');
    const mark = h('span', 'gt-mark no', I.no);
    const arrow = h('span', 'gt-arrow', I.up);
    el.append(floor, h('div', 'gt-handrow', ''), mark);
    el.querySelector('.gt-handrow').append(hand, arrow);
    return { el, async run() {
      if (!c.alive()) return;
      await c.wait(500); mark.classList.add('on'); await c.wait(700);
      await c.fly(hand, slot, 650); if (!c.alive()) return;
      slot.replaceWith(hand); hand.style.transform = ''; arrow.remove(); mark.classList.remove('on'); el.classList.add('done');
    } };
  } },

  { title: '한 장 더 뒤집어요', cap: '더미 맨 위 카드를 뒤집어요. 짝이 있으면 가져가요!', build(c) {
    const el = h('div', 'gt-flipstep');
    c.fit(el, Math.min(c.cw * 1.15, (c.W - 92) / 4, (c.H - 156) / 2.4));
    const steps = h('div', 'gt-nums', `<div class="gt-num n1"><span>${I.hand}<i>1</i></span><b>카드 내기</b></div><div class="gt-num n2"><span>${I.flip}<i>2</i></span><b>한 장 뒤집기</b></div>`);
    const mid = h('div', 'gt-midrow');
    const deck = h('div', 'gt-deck solo'); deck.append(back('d3'), back('d2'));
    const flipper = h('div', 'gt-flip'); flipper.innerHTML = '<div class="gt-flipin"><div class="face b"><img src="cards/back.webp" alt="" draggable="false"></div><div class="face f"><img src="cards/' + ID(7, 3) + '.webp" alt="" draggable="false"></div></div>';
    deck.append(flipper);
    const floor = h('div', 'gt-floor'); [[7, 1], [2, 2], [10, 3]].forEach(([m, s]) => floor.append(card(m, s)));
    mid.append(deck, floor);
    const tray = h('div', 'gt-tray'); tray.append(h('span', 'gt-tray-ic', I.ok));
    el.append(steps, mid, tray);
    return { el, async run() {
      if (!c.alive()) return;
      steps.classList.add('s1'); await c.wait(700); steps.classList.remove('s1'); steps.classList.add('s2'); await c.wait(300);
      flipper.classList.add('turn'); await c.wait(700);
      const target = floor.children[0]; await c.fly(flipper, target, 600); if (!c.alive()) return;
      el.classList.add('pair'); await c.wait(500);
      const pair = [flipper, target];
      await Promise.all(pair.map((n, k) => c.fly(n, tray, 600, 0.55, k ? 22 : -22))); if (!c.alive()) return;
      tray.classList.add('got');
    } };
  } },

  { title: '카드는 네 종류', cap: '칸을 모두 채우면 점수를 받아요', build(c) {
    const el = h('div', 'gt-kinds');
    c.fit(el, Math.min(c.cw, (c.H - 94) / 4.15));
    const ROWS = [
      { name: '광', desc: '빛나는 카드', ex: [1, 1], need: 3, score: 3, cls: 'k-g' },
      { name: '열끗', desc: '동물 카드', ex: [2, 1], need: 5, score: 1, cls: 'k-a' },
      { name: '띠', desc: '리본 카드', ex: [1, 2], need: 5, score: 1, cls: 'k-r' },
      { name: '피', desc: '보통 카드', ex: [1, 3], need: 10, score: 1, cls: 'k-p' },
    ];
    const rows = ROWS.map((r) => {
      const row = h('div', 'gt-kind ' + r.cls);
      const dots = h('div', 'gt-dots'); for (let i = 0; i < r.need; i++) dots.append(h('i', ''));
      row.append(card(r.ex[0], r.ex[1], 'ex'), h('div', 'gt-knw', `<b class="gt-kn">${r.name}</b><small>${r.desc}</small>`), dots, h('span', 'gt-eq', pt(r.score + '점')));
      return row;
    });
    el.append(...rows);
    return { el, async run() {
      for (const row of rows) {
        if (!c.alive()) return;
        row.classList.add('on'); const ds = [...row.querySelectorAll('.gt-dots i')];
        for (const d of ds) { d.classList.add('f'); await c.wait(ds.length > 6 ? 55 : 110); if (!c.alive()) return; }
        row.classList.add('full'); await c.wait(220);
      }
    } };
  } },

  { title: '세트를 모으면 보너스!', cap: '같은 세트 3장을 모으면 점수를 더 줘요', build(c) {
    const SET = [
      { name: '홍단', cards: [[1, 2], [2, 2], [3, 2]], p: '+3', cls: 'rd' },
      { name: '초단', cards: [[4, 2], [5, 2], [7, 2]], p: '+3', cls: 'gr' },
      { name: '청단', cards: [[6, 2], [9, 2], [10, 2]], p: '+3', cls: 'bl' },
      { name: '고도리', cards: [[2, 1], [4, 1], [8, 2]], p: '+5', cls: 'bd' },
    ];
    const el = h('div', 'gt-bonus');
    c.fit(el, Math.min(c.cw, (c.H - 94) / 4.15));
    const rows = SET.map((s) => {
      const row = h('div', 'gt-bset ' + s.cls); row.append(h('b', 'gt-bn', s.name));
      const cs = h('div', 'gt-bc'); s.cards.forEach(([m, k]) => cs.append(card(m, k, 'ex'))); row.append(cs, h('span', 'gt-eq', pt(s.p, 'big')));
      return row;
    });
    el.append(...rows);
    return { el, async run() {
      for (const r of rows) { if (!c.alive()) return; r.classList.add('on'); await c.wait(520); }
    } };
  } },

  { title: '7점이 되면?', cap: '계속할까요, 멈출까요?', build(c) {
    const el = h('div', 'gt-gs');
    const big = h('div', 'gt-seven', `${pt('7', 'huge')}<span>점</span>`);
    const row = h('div', 'gt-gsrow');
    const go = h('div', 'gt-gsbox go', `<button type="button" tabindex="-1" aria-hidden="true">고</button><i>${I.play}${I.play}</i><span>계속 해요</span><em>점수가 더 커져요<br>지면 두 배!</em>`);
    const st = h('div', 'gt-gsbox st', `<button type="button" tabindex="-1" aria-hidden="true">스톱</button><i>${I.star.repeat(3)}</i><span>여기서 끝!</span><em>지금 점수로 이겨요</em>`);
    row.append(go, st); el.append(big, row);
    return { el, async run() {
      if (!c.alive()) return;
      big.classList.add('pop'); await c.wait(600); go.classList.add('on'); await c.wait(600); st.classList.add('on');
    } };
  } },

  { title: '직접 해 봐요!', cap: '초록 테두리 카드와 같은 꽃을 눌러요', build(c) {
    const el = h('div', 'gt-try');
    c.fit(el, Math.min(c.cw * 1.05, (c.W - 56) / 4, (c.H - 104) / 3.96));
    const floor = h('div', 'gt-floor'); const F = [[2, 2], [5, 1], [9, 3], [11, 1]].map(([m, s]) => { const n = card(m, s); floor.append(n); return n; });
    const hand = h('div', 'gt-hand big');
    const H = [[8, 4], [5, 3], [12, 4], [6, 3]].map(([m, s]) => { const n = card(m, s, 'tap'); n.tabIndex = 0; hand.append(n); return n; });
    const tray = h('div', 'gt-tray'); tray.append(h('span', 'gt-tray-ic', I.ok));
    const bravo = h('div', 'gt-bravo', I.star.repeat(3) + '<b class="gt-well">잘했어요!</b>'); F[1].classList.add('target');
    el.append(floor, bravo, tray, hand);
    let done = false, wrong = 0;
    const pick = async (n) => {
      if (done) return;
      if (n !== H[1]) {
        wrong++; n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake');
        const x = h('span', 'gt-mark no on', I.no); n.append(x); setTimeout(() => x.remove(), 650);
        if (wrong >= 2) { H[1].classList.add('hint'); F[1].classList.add('hint'); }
        return;
      }
      done = true; H.forEach((k) => k.classList.remove('hint')); F.forEach((k) => { k.classList.remove('hint'); k.classList.remove('target'); });
      await c.fly(n, F[1], 450);
      await Promise.all([n, F[1]].map((k, j) => c.fly(k, tray, 600, 0.55, j ? 22 : -22)));
      tray.classList.add('got'); bravo.classList.add('on'); el.classList.add('won');
    };
    H.forEach((n) => { n.addEventListener('click', () => pick(n)); n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(n); } }); });
    return { el, async run() { /* 직접 하는 단계 — 처음엔 올바른 칸이 반짝 */ if (!c.alive()) return; await c.wait(900); if (c.alive() && !done) { H[1].classList.add('peek'); setTimeout(() => H[1].classList.remove('peek'), 900); } } };
  } },
];

/* 움직이는 쪽들 (lesson.mjs의 key와 이어짐) — 'flowers' 쪽은 새 수업의 '카드 읽기' 장으로 대신함 */
const CUSTOM = {};
['goal', 'seats', 'flowers', 'pair', 'drop', 'flip', 'kinds', 'bonus', 'gs', 'try'].forEach((k, i) => { CUSTOM[k] = STEPS[i].build; });
const T = (ko, en) => (window.Lang && Lang.is && Lang.is('en') ? en : ko);

export function openGoStopTutorial(root, { onClose } = {}) {
  let cur = -1, token = 0, closing = false;
  const LAY = makeLayouts({ h, card, back, ID, I, T, zoom: (id) => openZoom(id), jumpCh: (k) => show(starts[k] ?? 0, 1) });
  const raw = makePages({ T, I });
  const pages = raw.map((p) => ({
    ch: p.ch, title: T(p.title[0], p.title[1]), cap: p.cap ? T(p.cap[0], p.cap[1]) : '', focus: p.focus ? T(p.focus[0], p.focus[1]) : '',
    build: p.key ? CUSTOM[p.key] : (c) => LAY[p.L](c, p.spec),
  }));
  const N = pages.length;
  const starts = CHAPTERS.map((_, k) => pages.findIndex((p) => p.ch === k));
  const counts = CHAPTERS.map((_, k) => pages.filter((p) => p.ch === k).length);
  root.hidden = false; root.className = 'gtut'; root.replaceChildren();
  const cw = () => Math.max(46, Math.min(84, innerWidth * 0.2, (innerHeight - 330) / 3.3));
  const size = () => root.style.setProperty('--cw', Math.round(cw()) + 'px');
  size(); addEventListener('resize', size);

  const top = h('header', 'gt-top');
  const chip = h('button', 'gt-chip', '<b></b><span></span>' + I.down); chip.type = 'button'; chip.setAttribute('aria-haspopup', 'true');
  const prog = h('div', 'gt-prog', '<i></i>'); prog.setAttribute('aria-hidden', 'true');
  const cnt = h('span', 'gt-cnt');
  const replay = h('button', 'gt-ic gt-replay', I.replay + '<span>다시 보기</span>'); replay.type = 'button'; replay.setAttribute('aria-label', T('다시 보기', 'Replay'));      // 링고카드와 같게: ↻ 아래 '다시 보기'
  const close = h('button', 'gt-ic', I.close); close.type = 'button'; close.setAttribute('aria-label', T('닫기', 'Close'));
  top.append(chip, cnt, replay, close, prog);
  const page = h('main', 'gt-page'); page.tabIndex = 0;
  const head = h('h2', 'gt-title'); const stage = h('div', 'gt-stage'); const cap = h('p', 'gt-cap'); const focus = h('p', 'gt-focus');
  const slot = h('div', 'gt-cue');      // 맨 아래: ↑ 스와이프 (마지막 쪽은 ✓)
  page.append(head, cap, focus, stage, slot);
  const next = h('button', 'gt-nav main', I.down); next.type = 'button';
  const sr = h('p', 'sr'); sr.setAttribute('aria-live', 'polite');
  root.append(top, page, sr);

  const ctx = (t) => ({
    W: Math.max(240, (stage.clientWidth || innerWidth - 28)), H: Math.max(200, stage.clientHeight || innerHeight - 230), cw: cw(),
    fit(el, px) { el.style.setProperty('--cw', Math.max(34, Math.round(px)) + 'px'); },
    alive: () => t === token && !closing,
    wait: (ms) => (reduced() ? Promise.resolve() : sleep(ms)),
    async fly(el, to, ms = 600, scale = 1, ox = 0) {
      if (!el.isConnected || !to.isConnected) return;
      const a = el.getBoundingClientRect(), b = to.getBoundingClientRect();
      const dx = b.left + b.width / 2 + ox - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const prev0 = getComputedStyle(el).transform; const from = prev0 && prev0 !== 'none' ? prev0 : 'none';
      let tx = 0, ty = 0; try { if (from !== 'none') { const m = new DOMMatrix(from); tx = m.m41; ty = m.m42; } } catch { /* 처음 위치 */ }
      const to_ = `translate(${tx + dx}px,${ty + dy}px) scale(${scale})`;      // 이미 옮겨진 만큼에 더해서 (두 번째 이동도 제자리로)
      if (reduced() || !el.animate) { el.style.transform = to_; return; }
      const an = el.animate([{ transform: from }, { transform: to_ }], { duration: ms, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'forwards' });
      try { await an.finished; } catch { return; }
      el.style.transform = to_; an.cancel();
    },
  });

  /* 카드 확대 (카드를 누르면) */
  let zoomEl = null;
  function openZoom(id) {
    closeZoom();
    zoomEl = h('div', 'gt-zoom', `<img src="zoom/${id}.webp" alt="" draggable="false"><p>${cardLabel(id, T)}</p><button type="button" class="gt-ic" aria-label="${T('닫기', 'Close')}">${I.close}</button>`);
    zoomEl.addEventListener('click', closeZoom); root.append(zoomEl);
    requestAnimationFrame(() => zoomEl && zoomEl.classList.add('on'));
  }
  function closeZoom() { if (zoomEl) { zoomEl.remove(); zoomEl = null; return true; } return false; }

  /* 장(章) 메뉴 */
  let menu = null;
  function closeMenu() { if (menu) { menu.remove(); menu = null; chip.classList.remove('open'); return true; } return false; }
  function openMenu() {
    if (closeMenu()) return;
    chip.classList.add('open');
    menu = h('div', 'gt-menu'); const list = h('div', 'gt-menul');
    CHAPTERS.forEach((c, k) => {
      const b = h('button', 'gt-mi' + (pages[cur] && pages[cur].ch === k ? ' on' : ''), `<b>${k + 1}</b><span>${T(c[0], c[1])}</span><small>${counts[k]}</small>`); b.type = 'button';
      b.addEventListener('click', (e) => { e.stopPropagation(); closeMenu(); show(starts[k], starts[k] > cur ? 1 : -1, true); });
      list.append(b);
    });
    menu.append(list); menu.addEventListener('click', closeMenu); root.append(menu);
  }

  function show(i, dir = 1, force = false) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === cur && !force) return;
    closeZoom(); closeMenu();
    const first = cur < 0; cur = i; const t = ++token;
    const last = i === N - 1; slot.classList.toggle('last', last);      // 마지막 쪽만 ✓, 나머지는 ↑ 스와이프
    if (last) { next.innerHTML = I.ok; next.setAttribute('aria-label', T('끝', 'Done')); next.classList.add('done'); slot.replaceChildren(next); }
    else slot.innerHTML = I.up + '<span>스와이프</span>';
    const S = pages[i];
    head.textContent = S.title; cap.textContent = S.cap; focus.textContent = S.focus; focus.hidden = !S.focus;
    chip.querySelector('b').textContent = String(S.ch + 1); chip.querySelector('span').textContent = T(CHAPTERS[S.ch][0], CHAPTERS[S.ch][1]);
    prog.firstChild.style.width = ((i + 1) / N * 100) + '%'; cnt.textContent = `${i + 1}/${N}`;
    sr.textContent = `${i + 1} / ${N}. ${S.title}. ${S.cap}`;
    page.classList.remove('in-up', 'in-down'); void page.offsetWidth;
    const built = S.build(ctx(t));
    stage.replaceChildren(built.el); stage.dataset.step = String(i); stage.dataset.lay = S.ch + '';
    { /* 작은 화면 안전장치: 내용이 칸보다 크면 비율을 유지한 채 줄여서 맞춤 (보통 크기 폰에서는 그대로) */
      const el = built.el, sh = stage.clientHeight, eh = el.offsetHeight, sw = stage.clientWidth, ew = el.scrollWidth;
      const k = Math.max(0.55, Math.min(1, sh > 80 ? sh / eh : 1, sw > 80 && ew > sw + 1 ? sw / ew : 1));
      if (k < 0.999) { el.style.transformOrigin = 'top center'; el.style.transform = `scale(${k.toFixed(3)})`; }
    }
    if (!first && !reduced()) page.classList.add(dir > 0 ? 'in-up' : 'in-down');
    requestAnimationFrame(() => { if (t === token) built.run().catch(() => {}); });
  }
  const go = (d) => { const j = cur + d; if (j < 0) return; if (j >= N) { end(true); return; } show(j, d); };
  function end(done) { if (closing) return; closing = true; token++; removeEventListener('resize', size); root.hidden = true; root.replaceChildren(); if (onClose) onClose(!!done); }

  next.addEventListener('click', () => go(1));
  close.addEventListener('click', () => end(false));
  chip.addEventListener('click', openMenu);
  replay.addEventListener('click', () => show(cur, 1, true));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!closeZoom() && !closeMenu()) end(false); return; }
    if (zoomEl || menu) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  /* 위아래로 쓸어 넘기기 (카드를 누르는 연습 단계의 톡 누르기는 그대로) */
  let y0 = 0, x0 = 0, down = false;
  page.addEventListener('pointerdown', (e) => { y0 = e.clientY; x0 = e.clientX; down = true; });
  page.addEventListener('pointerup', (e) => { if (!down) return; down = false; const dy = e.clientY - y0, dx = e.clientX - x0; if (Math.abs(dy) > 52 && Math.abs(dy) > Math.abs(dx) * 1.4) go(dy < 0 ? 1 : -1); });
  page.addEventListener('pointercancel', () => { down = false; });
  show(0); try { page.focus({ preventScroll: true }); } catch { /* 무시 */ }
  return { close: () => end(false), go: (i) => show(i, 1, true), get step() { return cur; }, N, chapters: starts, titles: pages.map((p) => p.title) };
}
