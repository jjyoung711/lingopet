// 링고카드 — 게임 화면 (시작 · AI 2~4인 · 친구 대기실(2~4인) · 판 · 결과). 규칙은 rules.mjs(v7), 튜토리얼은 tutorial.mjs
//   · AI 대전: 판 전체를 이 화면이 가짐 (rules.createMatch) · 친구 대전: 서버가 판을 가지고 내 좌석 화면(view)만 받음
//   · 화면은 언제나 view 하나로 그림 (render) · 새 턴(view.log)은 하나씩 움직여 보여 준 뒤 최종 view로 맞춤
//   · 내 턴: 진열대 사진을 누름 → 가져오기 · 붙이기(+점수) · 정리 가운데 하나. 같은 장면 내 사진은 저절로 골라지고, 눌러서 빼거나 넣을 수 있음
//   · v7: 판을 시작하면 손패에서 바꿀 카드를 고름(시작 교체 · 'mull') → 턴마다 행동한 뒤 내 덱 맨 위 1장을 받음 ('draw' 화면은 서버에서 고르는 중이던 예전 판에만 뜸)
import * as R from './rules.mjs?lc=8';
import { PET, ART, IC, SCENE_IC, STAR, cardEl, pill, sceneBadge, Snd, reduced, wait, fly, crumple, popPoints, esc } from './cards.mjs?lc=8';
import { openTutorial } from './tutorial.mjs?lc=8';

const $ = (id) => document.getElementById(id);
const q = new URLSearchParams(location.search);
const hostMode = q.has('host') && window.parent !== window;
let host = null;
if (hostMode) { try { host = window.parent.LingoPetLingoCard; } catch (e) { host = null; } }
const saved = (k) => { try { return localStorage.getItem('lingopet.lingocard.' + k); } catch (e) { return null; } };
const save = (k, v) => { try { localStorage.setItem('lingopet.lingocard.' + k, v); } catch (e) { /* 무시 */ } };
const dialog = $('sheet'), body = $('sheet-body'), fx = $('fx');
let me = { name: '나', pet: 'maltese' }, ready = !hostMode, sound = saved('sound') !== 'off';
Snd.on = () => { if (!sound) return false; try { return !host || host.soundOn?.() !== false; } catch (e) { return false; } };
let turnShown = '', turnAt = 0; const TURN_POP_MS = 520;      // 324: 차례 칸 '뿅' — 이미 보여 준 차례 (판:턴:자리)와 그 시각
const SEATC = ['#e0785c', '#4a8fd0', '#4f9a6e', '#9a6ad6'];      // 자리 컬러 (참가자 칸 · 앨범의 별 수)
const AI_K = 18;      // AI가 한 수마다 가정해 보는 횟수 (2장 중 1장 고르기를 없앤 뒤에도 전과 같은 세기: 12 → 18, 모의 800판)

/* ── 판 상태 ── */
let mode = '', local = null, view = null, busy = false, shownN = 0, aiTimer = 0, gid = '', paidFor = '', resultFor = '', coins = 0, sheetView = '';
let selShelf = null, selManual = false, goalFlash = ''; const selHand = new Set(), fresh = new Set();      // fresh = 시작 교체로 방금 받은 카드 (한 번 톡 튀며 들어옴)
let net = null, online = false, room = null, linkDown = false, nudgeAt = 0, noEnterUntil = 0, lobbyKey = '', lobbyHad = false, inviteEl = null, dismissed = '';

function tip(t) { const n = $('notice'); n.textContent = t; clearTimeout(tip.t); tip.t = setTimeout(() => { n.textContent = ''; }, 2200); }
function say(t) { $('sr').textContent = t; }
function button(html, cls, fn, id, label) {
  const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html;
  if (id) b.id = id; if (label) b.setAttribute('aria-label', label);
  b.addEventListener('click', fn); return b;
}
function img(src, cls = '') { const i = document.createElement('img'); i.src = src; i.alt = ''; i.draggable = false; if (cls) i.className = cls; return i; }
function openSheet(view_, cls = '', title = '') {
  sheetView = view_; dialog.className = cls; body.replaceChildren();
  if (title) { const h = document.createElement('div'); h.className = 'dialog-head'; const h2 = document.createElement('h2'); h2.textContent = title; h.append(h2, button(IC.close, 'close', closeSheet, '', '닫기')); body.append(h); }
  if (!dialog.open) dialog.showModal();
  mountInvite();
}
function closeSheet() {
  const prev = sheetView; sheetView = '';
  if (dialog.open) dialog.close();
  mountInvite();
  if (prev === 'lobby') { lobbyKey = ''; lobbyHad = false; if (net && lobbyRoom()) Promise.resolve(net.leave()).catch(() => {}); }
}
dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(); });
dialog.addEventListener('click', (e) => { if (e.target !== dialog || sheetView === 'lobby' || sheetView === 'result') return; const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSheet(); });

/* ── 공용 덱을 누르면: 아직 안 나온 사진을 장면 × 별로 (나온 사진은 모두가 봤으니 누구나 셀 수 있는 것 — 순서는 안 보임) ── */
function fillPool() {
  const L = view && view.poolLeft, g = $('pool-left'); if (!L || !g) return;
  $('pool-total').textContent = view.pool;
  g.replaceChildren(document.createElement('span'));
  [1, 2, 3].forEach((r) => { const hd = document.createElement('span'); hd.className = 'pl-st'; hd.innerHTML = ('<img src="' + STAR + '" alt="">').repeat(r); g.append(hd); });
  R.SCENES.forEach((sc) => {
    g.append(sceneBadge(sc));
    L[sc].forEach((n, k) => { const b = document.createElement('b'); b.className = 'pl-n sc-' + sc + (n ? '' : ' zero'); b.textContent = n; b.setAttribute('aria-label', R.SCENE_KO[sc] + ' ' + (k + 1) + '성 ' + n + '장'); g.append(b); });
  });
}
function showPool() {
  if (!view || !view.poolLeft || view.phase !== 'play' || intro.on) return;
  openSheet('pool', 'pool-sheet');
  const hd = document.createElement('div'); hd.className = 'dialog-head';
  const pile = document.createElement('span'); pile.className = 'pile pool'; pile.innerHTML = '<i></i><b id="pool-total"></b>'; pile.setAttribute('aria-label', '공용 덱에 남은 카드');
  hd.append(pile, button(IC.close, 'close', closeSheet, '', '닫기'));
  const g = document.createElement('div'); g.className = 'pleft'; g.id = 'pool-left';
  body.append(hd, g); fillPool();
}

/* ── 화면 전환 ── */
function screen(name) {
  $('app').dataset.screen = name;
  $('start').hidden = name !== 'start'; $('match').hidden = name !== 'match';
  $('tut-open').hidden = name !== 'start';
  $('turn-label').hidden = name !== 'match';
  $('back').hidden = name === 'start' && !hostMode;
}
function clearSel() { selShelf = null; selHand.clear(); selManual = false; }
function toStart() {
  clearTimeout(aiTimer); aiTimer = 0; stopIntro();
  if (online) { online = false; room = null; noEnterUntil = Date.now() + 4000; const n = net; if (n) Promise.race([n.leave(), wait(2500)]).catch(() => {}); }
  mode = ''; local = null; view = null; busy = false; shownN = 0; clearSel();
  if (dialog.open) { sheetView = ''; dialog.close(); }
  fx.replaceChildren(); screen('start'); mountInvite();
}

/* ── 그리기 ── */
const myTurn = () => !!view && view.phase === 'play' && view.cur === view.me;
/* 업데이트 전에 시작한 v6 판도 이 화면으로 끝까지: 그 view 는 턴 수(turns 14)·진열대 4장이고 seq 가 없음(턴 번호로 셈) */
const TURNS = (v) => v.turns || R.TURNS, SHELF = (v) => (v && v.v === 6 ? 4 : R.SHELF);
const seqOf = (v) => (v.seq != null ? v.seq : v.log && v.log.length ? v.log[v.log.length - 1].n : v.turn);
const live = (v) => !!v && (v.phase === 'play' || v.phase === 'draw');      // 턴이 돌아가는 중 (행동 · 2장 중 1장 고르기)
const myDraw = () => !!view && view.phase === 'draw' && !!view.draw && view.draw.seat === view.me && Array.isArray(view.draw.opts);
const myMull = () => !!view && view.phase === 'mull' && Array.isArray(view.mull) && !view.mull[view.me];
function seatName(v, i) { const x = v.seats[i]; return i === v.me ? (x.name || me.name) : x.ai ? 'AI' : x.name; }
function sizes() {      // 카드 크기: 폭(진열 5장 · 손패 3~6장)과 높이(위 막대·참가자·단추 줄·앨범·여백을 뺀 곳) 가운데 작은 쪽
  const W = Math.min(window.innerWidth, 560) - 20, H = window.innerHeight, nh = Math.max(3, view ? view.hand.length : 3);
  const sn = SHELF(view), sw = Math.min(104, Math.floor((W - 12 - 7 * (sn - 1)) / sn)), hw = Math.min(118, Math.floor((W - 8 - 6 * (nh - 1)) / nh));
  const free = H - 64 - 70 - 56 - 96 - 70;
  const k = Math.max(0.55, Math.min(1, free / (sw * 1.397 + Math.min(hw, 118) * 1.397 + 30)));
  $('match').style.setProperty('--sw', Math.max(48, Math.floor(sw * k)) + 'px');
  $('match').style.setProperty('--hw', Math.max(46, Math.floor(hw * Math.min(1, k * 1.05))) + 'px');
}
window.addEventListener('resize', () => { if (view) { sizes(); } });
function render(v, ev) {
  view = v; sizes();
  const albums = v.seats.map((x) => x.album), T = R.tally(albums), K = R.kingsOf(T), tot = R.totalsOf(albums);
  const seats = $('seats'); seats.style.setProperty('--n', v.n); seats.replaceChildren();
  v.seats.forEach((x, i) => {
    const el = document.createElement('div');
    const playing = live(v) && !intro.on, turnKey = v.gid + ':' + v.turn + ':' + v.cur, mineNow = i === v.cur && playing;
    if (mineNow && turnShown !== turnKey) { turnShown = turnKey; turnAt = performance.now(); }      // 324: 차례가 넘어온 순간
    const since = mineNow ? performance.now() - turnAt : 1e9, popping = since < TURN_POP_MS && !reduced();
    el.className = 'seat' + (mineNow ? ' on' : '') + (i === v.me ? ' me' : '') + (x.left ? ' left' : '') + (ev && ev.seat === i && ev.pts ? ' pop' : '') + (popping ? ' turnin' : '');
    if (popping && since > 16) el.style.animationDelay = -Math.round(since) + 'ms';      // '뿅' 하는 도중에 화면을 다시 그려도 이어서 (처음부터 다시 튀거나 뚝 끊기지 않게)
    el.dataset.seat = i; el.style.setProperty('--sc', SEATC[i]);
    el.append(img(PET(x.pet)));
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = seatName(v, i);
    const sc = document.createElement('b'); sc.className = 'sc'; sc.textContent = tot[i].total;
    el.append(nm, sc);
    if (i !== v.me) {      // 남의 손: 진열대에서 가져간 사진(공개)은 알약으로, 나머지는 장수만
      const kn = document.createElement('span'); kn.className = 'kn';
      x.known.forEach((c) => {      // 324: 가져간 카드를 작은 카드 그림으로 (컬러 테두리 + 별 수) — 알약은 너무 작아 못 알아봄
        const k = document.createElement('i'); k.className = 'kc sc-' + c.s + (ev && ev.kind === 'take' && ev.seat === i && ev.shelf && ev.shelf.id === c.id ? ' new' : '');
        k.innerHTML = `<img src="${ART(c)}" alt="" draggable="false">${c.r < 3 ? `<img class="pt" src="${ART(c)}" alt="">` : ''}<b>${('<img src="' + STAR + '" alt="">').repeat(c.r)}</b>`; k.setAttribute('aria-label', R.SCENE_KO[c.s] + ' ' + c.r + '성'); kn.append(k);      // 12.77.34: 숫자 대신 작은 별 (숫자는 장수처럼 보였음)
      });
      const hid = Math.max(0, x.hand - x.known.length);      // 가려진 손패: 장수만 (카드 뒷면 + 숫자) — 가져간 카드 말고 내 덱에서 뽑은 카드도 손에 있음
      if (hid) { const h = document.createElement('i'); h.className = 'hn'; h.setAttribute('aria-label', '손에 든 카드 ' + hid + '장'); h.innerHTML = '<u></u><b>' + hid + '</b>'; kn.append(h); }
      el.append(kn);
    }
    if (x.ai && mode === 'ai') { const a = document.createElement('i'); a.className = 'ai'; a.textContent = 'AI'; el.append(a); }
    if (x.left) { const g = document.createElement('i'); g.className = 'gone'; g.innerHTML = IC.exit; el.append(g); }
    if (v.phase === 'mull' && v.mull && v.mull[i] && !intro.on) { el.classList.add('ready'); const r = document.createElement('i'); r.className = 'rdy'; r.innerHTML = IC.ok; el.append(r); }      // 시작 교체를 끝낸 사람
    if (v.phase === 'draw' && v.draw && v.draw.seat === i && i !== v.me) { el.classList.add('choosing'); const p = document.createElement('i'); p.className = 'pk2'; p.innerHTML = '<u></u><u></u>'; p.setAttribute('aria-label', '카드 고르는 중'); el.append(p); }
    const crowns = K.filter((k) => k === i).length;
    el.setAttribute('aria-label', seatName(v, i) + ' ' + tot[i].total + '점' + (crowns ? ', 컬러 왕 ' + crowns : '') + (x.left ? ', 나감' : '') + (i === v.cur ? ', 차례' : ''));
    seats.append(el);
  });
  /* 진열대: 남은 카드는 왼쪽으로 미끄러지고(FLIP) 새 카드는 오른쪽에서 */
  const shelf = $('shelf'), before = new Map([...shelf.children].map((c) => [c.dataset.id, c.getBoundingClientRect().left]));
  shelf.replaceChildren();
  v.shelf.forEach((c) => {
    const el = cardEl(c, ev && ev.add && ev.add.id === c.id && !reduced() ? 'enter' : '');
    el.tabIndex = 0; el.setAttribute('role', 'button');
    el.addEventListener('click', () => pickShelf(c.id));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickShelf(c.id); } });
    shelf.append(el);
  });
  if (!reduced()) for (const el of shelf.children) {
    const x0 = before.get(el.dataset.id); if (x0 == null) continue;
    const dx = x0 - el.getBoundingClientRect().left; if (Math.abs(dx) > 1) el.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,.7,.3,1)' });
  }
  $('pool').querySelector('b').textContent = v.pool; $('pool').classList.toggle('tap', !!v.poolLeft);
  if (sheetView === 'pool') fillPool();
  $('discard').querySelector('b').textContent = v.discard.count;
  $('mydeck').querySelector('b').textContent = v.seats[v.me].deck;
  /* 내 앨범: 장면마다 내 별 합(큰 숫자) · 남들의 별 합(자리 컬러) · 혼자 1등이면 왕관 */
  const album = $('album'); album.replaceChildren();
  R.SCENES.forEach((s, k) => {
    const mine = T[v.me], el = document.createElement('div');
    el.className = 'slot sc-' + s + (mine.ct[s] ? ' has' : '') + (K[k] === v.me ? ' king' : '') + (ev && ev.seat === v.me && ev.kind === 'meld' && ev.shelf.s === s ? ' flash' : '');
    el.dataset.s = s;
    el.innerHTML = `<span class="ic">${SCENE_IC[s]}</span>${K[k] === v.me ? '<i class="crown">' + IC.crown + '</i>' : ''}<b class="my"><img src="../../pc/rarity-star.webp" alt="">${mine.st[s]}</b>`;
    const others = document.createElement('span'); others.className = 'oth';
    let rival = -1, rv = -1;      // 이 장면에서 나와 겨루는 가장 센 사람
    v.seats.forEach((x, i) => { if (i === v.me) return; const o = document.createElement('i'); o.style.setProperty('--sc', SEATC[i]); o.textContent = T[i].st[s]; if (K[k] === i) o.className = 'king'; others.append(o); if (T[i].st[s] > rv) { rv = T[i].st[s]; rival = i; } });
    el.append(others);
    { const sum = mine.st[s] + Math.max(0, rv), race = document.createElement('span'); race.className = 'race' + (sum ? '' : ' none'); race.setAttribute('aria-hidden', 'true');      // 왕 순위 막대: 나(왼쪽) 대 가장 센 상대(오른쪽)
      race.style.setProperty('--me', SEATC[v.me]); race.style.setProperty('--rv', SEATC[rival < 0 ? v.me : rival]); race.style.setProperty('--p', sum ? Math.round(100 * mine.st[s] / sum) + '%' : '50%'); el.append(race); }
    if (v.goal === s) { const gl = document.createElement('i'); gl.className = 'goal' + (K[k] === v.me ? ' hit' : '') + (goalFlash === v.gid ? '' : ' reveal'); gl.innerHTML = IC.goal + '<b>+' + R.GOAL + '</b>'; gl.setAttribute('aria-label', '비밀 목표, 컬러 왕이 되면 +' + R.GOAL); el.append(gl); el.classList.add('goal'); }
    el.setAttribute('aria-label', R.SCENE_KO[s] + ', 내 별 ' + mine.st[s] + (K[k] === v.me ? ', 컬러 왕' : '') + (v.goal === s ? ', 비밀 목표' : '') + ', 다른 사람 ' + v.seats.map((x, i) => (i === v.me ? null : T[i].st[s])).filter((x) => x != null).join(' '));
    album.append(el);
  });
  album.classList.toggle('complete', tot[v.me].complete > 0);
  { const gc = $('goal-chip'); if (gc) {      // 324: 내 비밀 목표를 게임 내내 위 막대에 (카드와 같은 장면 배지)
    const on = !!v.goal && !intro.on && (live(v) || v.phase === 'mull'); gc.hidden = !on;
    if (on && gc.dataset.g !== v.goal) { gc.dataset.g = v.goal; gc.innerHTML = `<i class="gfl">${IC.goal}</i>${sceneBadge(v.goal).outerHTML}<b>+${R.GOAL}</b>`; gc.setAttribute('aria-label', '내 비밀 목표 ' + R.SCENE_KO[v.goal] + ', 그 컬러의 왕이 되면 +' + R.GOAL); }
    gc.classList.toggle('hit', on && K[R.SCENES.indexOf(v.goal)] === v.me); } }
  if (v.goal && (live(v) || v.phase === 'mull') && !intro.on) goalFlash = v.gid;      // 목표 표시는 판마다 처음 한 번만 반짝
  /* 공용 덱 맨 위 1장(모두에게 보임) · 손에 남은 사진 = 끝났을 때 −1장당 */
  { const nx = $('next'); nx.replaceChildren(); if (v.next) { const c = v.next, el = document.createElement('span'); el.className = 'nxc sc-' + c.s; el.dataset.id = c.id; el.innerHTML = `<img src="${ART(c)}" alt="" draggable="false">${c.r < 3 ? `<img class="pt" src="${ART(c)}" alt="">` : ''}<i class="si">${SCENE_IC[c.s]}</i><b>${('<img src="' + STAR + '" alt="">').repeat(c.r)}</b>`; nx.append(el); nx.setAttribute('aria-label', '다음에 나올 카드 ' + R.SCENE_KO[c.s] + ' ' + c.r + '성'); } else nx.removeAttribute('aria-label'); nx.hidden = !v.next; }
  { const rest = $('rest'), n = v.hand.length, left = live(v) ? TURNS(v) - R.turnsDone(v, v.me) : 0; rest.querySelector('b').textContent = n ? '−' + n * R.REST : '0'; rest.classList.toggle('zero', !n); rest.classList.toggle('late', left > 0 && left <= 2 && n > 0);
    rest.setAttribute('aria-label', '끝났을 때 손에 남은 카드 ' + n + '장 = ' + (n ? '−' + n * R.REST + '점' : '감점 없음')); }
  /* 손패 */
  const hand = $('hand'); hand.replaceChildren(); hand.classList.toggle('wait', !(myTurn() || myMull()) || busy);
  for (const id of [...selHand]) if (!v.hand.some((c) => c.id === id)) selHand.delete(id);
  if (selShelf && !v.shelf.some((c) => c.id === selShelf)) clearSel();
  const pub = new Set(v.seats[v.me].known.map((c) => c.id));
  v.hand.forEach((c) => {
    const el = cardEl(c, (((ev && ev.seat === v.me && ((ev.drew && ev.drew.id === c.id) || (ev.kind === 'take' && ev.shelf.id === c.id))) || fresh.has(c.id)) && !reduced() ? 'draw' : ''));
    if (pub.has(c.id)) { const e = document.createElement('i'); e.className = 'pub'; e.innerHTML = IC.eye; el.append(e); }
    el.tabIndex = 0; el.setAttribute('role', 'button');
    el.addEventListener('click', () => pickHand(c.id));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickHand(c.id); } });
    hand.append(el);
  });
  fresh.clear();
  const lab = $('turn-label');
  if (v.phase === 'mull' && !intro.on) { lab.innerHTML = `<span class="who">${esc('카드 바꾸기')}</span>`; lab.classList.add('mine'); lab.classList.remove('last'); }
  else if (!live(v)) { lab.textContent = ''; lab.classList.remove('mine', 'last'); }
  else {      // 324: 턴 숫자를 크게 · 마지막 라운드는 빨갛게 + 가운데 'Last!' 한 번
    const no = R.turnNo(v, v.cur), mine = v.cur === v.me;
    lab.innerHTML = `<span class="who">${esc(mine ? '내 턴' : seatName(v, v.cur))}</span><b>${no}</b><small>/${TURNS(v)}</small>`;
    lab.classList.toggle('mine', mine); lab.classList.toggle('last', no >= TURNS(v));
    if (no >= TURNS(v) && !intro.on && lastFlash !== v.gid) { lastFlash = v.gid; showLast(); }
  }
  paintPick();
}
let lastFlash = null;
function showLast() {      // 마지막 라운드 시작: 화면 가운데 크게 한 번
  const el = document.createElement('div'); el.className = 'last-pop'; el.textContent = 'Last!'; el.setAttribute('role', 'status');
  document.body.append(el); Snd.play('clack', 0.35); setTimeout(() => el.remove(), reduced() ? 1200 : 1700);
}
/* 고른 것 표시 + 단추 세 개 (진열대 사진을 골랐을 때만 보임) */
function paintPick() {
  const can = myTurn() && !busy && !timeOver(), mul = myMull() && !busy && !intro.on && !timeOver(), shelf = $('shelf'), acts = $('acts');
  shelf.classList.toggle('mine', can);
  const tc = can && selShelf ? view.shelf.find((c) => c.id === selShelf) : null;
  [...shelf.children].forEach((el) => el.classList.toggle('sel', !!tc && el.dataset.id === selShelf));
  [...$('hand').children].forEach((el) => { el.classList.toggle('sel', can && selHand.has(el.dataset.id)); el.classList.toggle('swap', mul && selHand.has(el.dataset.id)); });
  const take = $('act-take'), meld = $('act-meld'), tidy = $('act-tidy'), mb = $('act-mull');
  acts.hidden = !tc && !mul; $('pool').classList.toggle('dimmed', !!tc || mul); $('discard').classList.toggle('dimmed', !!tc || mul);
  mb.hidden = !mul; take.hidden = meld.hidden = tidy.hidden = mul;
  paintDraw();
  if (mul) {      // 시작 교체: 바꿀 카드를 누르고 한 번 확정 (안 고르면 그대로)
    const k = selHand.size; mb.classList.toggle('keep', !k);
    mb.innerHTML = k ? '<span>바꾸기</span><b>' + k + '</b>' : '<span>그대로</span>'; mb.setAttribute('aria-label', k ? `카드 ${k}장 바꾸기` : '바꾸지 않고 시작');
    return;
  }
  if (!tc) return;
  const picked = view.hand.filter((c) => selHand.has(c.id)), same = picked.length > 0 && picked.every((c) => c.s === tc.s);
  take.innerHTML = '<span>가져오기</span>'; take.disabled = view.hand.length >= R.HAND_MAX;
  meld.innerHTML = '<span>붙이기</span>' + (same ? '<b>+' + R.groupPoints(picked.length + 1) + '</b>' : ''); meld.disabled = !same;
  meld.setAttribute('aria-label', same ? `붙이기, ${picked.length + 1}장 ${R.groupPoints(picked.length + 1)}점` : '붙이기');
  tidy.innerHTML = '<span>정리</span>'; tidy.classList.toggle('off', picked.length !== 1);
}
function pickShelf(id) {
  if (!view || view.phase !== 'play') return;
  if (!myTurn()) { tip(seatName(view, view.cur) + ' 차례예요'); return; }
  if (busy) return;
  if (selShelf === id) { clearSel(); paintPick(); return; }
  const tc = view.shelf.find((c) => c.id === id); if (!tc) return;
  const picked = view.hand.filter((c) => selHand.has(c.id));
  const keep = selManual && picked.length > 0 && (picked.every((c) => c.s === tc.s) || picked.length === 1);      // 내가 직접 고른 것(일부만 붙이기 · 정리할 한 장)은 그대로
  selShelf = id;
  if (!keep) { selHand.clear(); view.hand.forEach((c) => { if (c.s === tc.s) selHand.add(c.id); }); selManual = false; }
  try { Snd.play('clack', 0.25); } catch (e) { /* 무시 */ }
  paintPick();
}
/* 2장 중 1장: 내 덱 위 두 장이 손패 위에 뜸 (진열대와 손패는 그대로 보임) — 한 장을 누르면 손으로, 다른 한 장은 덱 맨 아래로 */
function paintDraw() {
  const box = $('pick2'), opts = myDraw() && !intro.on ? view.draw.opts : null;
  box.hidden = !opts; box.classList.toggle('wait', busy || timeOver());
  if (!opts) { box.dataset.k = ''; box.replaceChildren(); return; }      // 닫을 때 비움 (시간이 지나 서버가 대신 골랐을 때도 지난 두 장이 남지 않게)
  const key = view.gid + ':' + opts.map((c) => c.id).join();
  if (box.dataset.k === key) return;
  box.dataset.k = key; box.replaceChildren();
  const cap = document.createElement('b'); cap.className = 'p2-cap'; cap.textContent = '1장 고르기';
  const row = document.createElement('div'); row.className = 'p2-row';
  opts.forEach((c) => {
    const el = cardEl(c); el.tabIndex = 0; el.setAttribute('role', 'button');
    el.addEventListener('click', () => pickDraw(c.id));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickDraw(c.id); } });
    row.append(el);
  });
  box.append(cap, row); say('내 덱에서 2장. 1장을 고르세요');
  try { Snd.play('clack', 0.22); } catch (e) { /* 무시 */ }
}
async function pickDraw(id) {
  if (busy || playback || timeOver() || !myDraw() || !view.draw.opts.some((c) => c.id === id)) return;
  busy = true; paintDraw();
  if (mode === 'ai') {
    const r = R.choose(local, view.me, id);
    if (!r.ok) { busy = false; render(view); return; }
    await show(R.viewFor(local, 0));
    busy = false; render(view); runAI(); maybeResult();
    return;
  }
  sending++;
  try { await net.draw(id, view.turn, view.seq); sent(); }
  catch (e) { busy = false; tip((e && e.message) || '잠시 뒤에 다시 해 주세요.'); Promise.resolve(net.refresh()).catch(() => {}); render(view); }
  finally { sending--; }
}
/* 시작 교체 확정 (한 번만): 고른 카드를 덱 맨 아래로 보내고 같은 수만큼 새로 받음 */
async function doMull(ids) {
  if (busy || playback || timeOver() || !myMull()) return;
  busy = true; const back = ids.filter((id) => view.hand.some((c) => c.id === id)), had = new Set(view.hand.map((c) => c.id)); clearSel(); paintPick();
  if (mode === 'ai') {
    R.mulligan(local, view.me, back);
    const nv = R.viewFor(local, 0); nv.hand.forEach((c) => { if (!had.has(c.id)) fresh.add(c.id); });
    busy = false; if (back.length) { try { Snd.play('clack', 0.3); } catch (e) { /* 무시 */ } }
    render(nv); runAI();
    return;
  }
  sending++;
  try { await net.mull(back); sent(); }
  catch (e) { busy = false; tip((e && e.message) || '잠시 뒤에 다시 해 주세요.'); Promise.resolve(net.refresh()).catch(() => {}); render(view); }
  finally { sending--; }
}
function pickHand(id) {
  if (!view) return;
  if (view.phase === 'mull') {      // 시작 교체: 바꿀 카드 고르기 (다시 누르면 취소)
    if (!myMull() || busy || intro.on) return;
    if (selHand.has(id)) selHand.delete(id); else selHand.add(id);
    try { Snd.play('clack', 0.2); } catch (e) { /* 무시 */ }
    paintPick(); return;
  }
  if (view.phase !== 'play') return;
  if (!myTurn()) { tip(seatName(view, view.cur) + ' 차례예요'); return; }
  if (busy) return;
  if (selHand.has(id)) selHand.delete(id); else selHand.add(id);
  selManual = true; try { Snd.play('clack', 0.2); } catch (e) { /* 무시 */ }
  paintPick();
}
$('act-mull').addEventListener('click', () => { if (myMull() && !busy) doMull([...selHand]); });
$('act-take').addEventListener('click', () => { if (myTurn() && !busy && selShelf) commit({ kind: 'take', shelf: selShelf, hand: [] }); });
$('act-meld').addEventListener('click', () => { if (myTurn() && !busy && selShelf) commit({ kind: 'meld', shelf: selShelf, hand: [...selHand] }); });
$('act-tidy').addEventListener('click', () => {
  if (!myTurn() || busy || !selShelf) return;
  if (selHand.size !== 1) { tip('버릴 내 카드 1장을 골라 주세요'); return; }
  commit({ kind: 'tidy', shelf: selShelf, hand: [...selHand] });
});

/* ── 한 턴 확정 (매 턴 한 번만) ── */
async function commit(a) {
  if (busy || playback || timeOver()) return;
  busy = true; $('acts').hidden = true; $('hand').classList.add('wait');
  const t0 = view.turn;
  if (mode === 'ai') {
    const r = R.act(local, view.me, a);
    if (!r.ok) { busy = false; tip(r.why === 'full' ? '손에는 6장까지만 들 수 있어요' : '다시 골라 주세요'); render(view); return; }
    clearSel();
    await show(R.viewFor(local, 0));
    busy = false; render(view); runAI(); maybeResult();
    return;
  }
  sending++;
  try { await net.act(a.kind, a.hand, a.shelf, t0, view.seq); clearSel(); sent(); }
  catch (e) { busy = false; tip((e && e.message) || '잠시 뒤에 다시 해 주세요.'); Promise.resolve(net.refresh()).catch(() => {}); render(view); }
  finally { sending--; }
}
/* 새 view: 지난번 뒤에 생긴 턴(log)을 하나씩 움직여 보여 주고, 끝에 진짜 view로 맞춤 */
/* playback: 받은 턴을 움직여 보여 주는 중 — 그동안의 화면은 지난 상태라 명령을 보내지 않음 (보내면 서버가 '판이 바뀌었어요'로 거절)
   sending: 내 명령이 서버로 가는 중 — 답이 올 때까지 입력을 열지 않음 (그 사이 도착한 확인이 옛 상태일 수 있음) */
let showing = Promise.resolve(), playback = 0, sending = 0;
/* 내 명령의 답이 온 뒤 입력을 다시 엶. 답에 움직여 보여 줄 턴이 없으면(시작 교체 등) 화면이 '보내는 중'으로 이미 그려졌으므로 한 번 더 그림 */
function sent() { busy = false; if (!playback && view && mode === 'online') render(view); }
function show(next, { quiet = false } = {}) {
  showing = showing.then(async () => {
    const evs = (next.log || []).filter((e) => e.n > shownN);
    if (quiet || !view || next.gid !== view.gid || !evs.length || evs[0].n !== shownN + 1) {
      shownN = seqOf(next) || 0; render(next); return;
    }
    let v = view; playback++;
    try { for (const e of evs) { await animate(v, e); v = step(v, e); render(v, e); await wait(reduced() ? 60 : 260); shownN = e.n; } }
    finally { playback--; }
    render(next);
  }).catch((err) => { console.error(err); render(next); });
  return showing;
}
/* 한 턴을 화면 view에 적용 (공개된 것만) — 최종 view가 오면 그것으로 덮음 */
function step(v, e) {
  const n = JSON.parse(JSON.stringify(v)), st = n.seats[e.seat], mine = e.seat === n.me, ids = new Set(e.hand.map((c) => c.id));
  if (e.kind !== 'draw') {      // 행동(가져오기·붙이기·정리)
    n.shelf = n.shelf.filter((c) => c.id !== e.shelf.id); if (e.add) n.shelf.push(e.add);
    n.pool = Math.max(0, n.pool - (e.add ? 1 : 0));
    st.known = st.known.filter((c) => !ids.has(c.id)); st.hand -= e.hand.length;
    if (mine) n.hand = n.hand.filter((c) => !ids.has(c.id));
    if (e.kind === 'take') { st.known.push(e.shelf); st.hand += 1; if (mine) n.hand.push(e.shelf); }
    else if (e.kind === 'meld') { st.album.push({ cards: e.hand.concat([e.shelf]), pts: e.pts }); st.score += e.pts; }
    else { n.discard.count += 1 + e.hand.length; n.discard.top = e.hand.concat([e.shelf]).slice(-2); }
  }
  if (e.drew) { st.deck = Math.max(0, st.deck - 1); st.hand += 1; if (mine && e.drew !== true) n.hand.push(e.drew); }
  const waiting = e.kind !== 'draw' && e.t === v.turn;      // 턴이 아직 안 넘어감 = 그 사람이 2장 중 1장을 고르는 중 (내 두 장은 최종 view에만 있음)
  n.turn = e.t != null ? e.t : e.n; n.seq = e.n; n.cur = (n.first + n.turn) % n.n;      // v6 판의 턴 기록에는 t 가 없음 (n 이 곧 턴 번호) n.phase = waiting ? 'draw' : 'play'; n.draw = waiting ? { seat: e.seat, opts: null } : null;
  return n;
}
const rectOf = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
async function animate(v, e) {
  const name = seatName(v, e.seat), seatEl = $('seats').querySelector(`[data-seat="${e.seat}"]`);
  if (e.kind === 'draw') {      // 2장 중 1장을 고름: 내 것은 손패에 톡 들어옴(render) · 남의 것은 그 칸이 한 번 통
    say(e.seat === v.me ? '카드 1장을 골랐어요' : `${name} 카드 1장 고름`);
    if (e.seat !== v.me && seatEl && !reduced()) { seatEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); await wait(180); }
    return;
  }
  const shelfEl = $('shelf').querySelector(`[data-id="${e.shelf.id}"]`), mine = e.seat === v.me, size = e.hand.length + 1;
  say(e.kind === 'take' ? `${name} ${R.SCENE_KO[e.shelf.s]} ${e.shelf.r}성 가져오기` : e.kind === 'meld' ? `${name} ${R.SCENE_KO[e.shelf.s]} ${size}장 붙이기 +${e.pts}` : `${name} 정리`);
  if (reduced() || !shelfEl || !seatEl) return;
  const sr = rectOf(shelfEl), chip = rectOf(seatEl);
  if (e.kind === 'take') {
    const hand = rectOf($('hand')), to = mine ? { left: hand.left + hand.width - sr.width * 0.6, top: hand.top, width: sr.width, height: sr.height } : chip;
    shelfEl.style.visibility = 'hidden';
    await fly(fx, e.shelf, sr, to, { ms: 460, scale: mine ? 0.9 : 0.3 });
    Snd.play('clack', 0.3);
    return;
  }
  let from = e.hand.map((c, i) => { const el = mine ? $('hand').querySelector(`[data-id="${c.id}"]`) : null; if (el) { const r = rectOf(el); el.style.visibility = 'hidden'; return r; } return { left: chip.left + chip.width / 2 - sr.width / 2 + (i - (e.hand.length - 1) / 2) * 16, top: chip.top, width: sr.width, height: sr.height }; });
  if (!mine) {      // 상대 손패: 참가자 칸에서 나와 진열대 사진 옆으로 모였다가 함께 감
    const near = e.hand.map((c, i) => ({ left: sr.left + (i - (e.hand.length - 1) / 2) * 18, top: sr.top + sr.height * 0.4, width: sr.width, height: sr.height }));
    const els = await Promise.all(e.hand.map((c, i) => fly(fx, c, from[i], near[i], { ms: 380, scale: 1, keep: true })));
    await wait(160); els.forEach((x) => x.remove()); from = near;
  }
  shelfEl.style.visibility = 'hidden';
  if (e.kind === 'tidy') {      // 324: 정리 — 두 장이 진열대 자리에 모여 구겨지며 사라짐 (버림 더미 없음)
    const at = mine ? e.hand.map((c, i) => ({ left: sr.left - sr.width * 0.35 + i * 10, top: sr.top + 6, width: sr.width, height: sr.height })) : from;
    if (mine) await Promise.all(e.hand.map((c, i) => fly(fx, c, from[i], at[i], { ms: 340, scale: 1, keep: true }).then((x) => x.remove())));
    Snd.crumple();
    await Promise.all(e.hand.map((c, i) => crumple(fx, c, at[i], { delay: 40 })).concat([crumple(fx, e.shelf, sr)]));
    return;
  }
  const slot = e.kind === 'meld' && mine ? $('album').querySelector(`[data-s="${e.shelf.s}"]`) : null;
  const target = rectOf(slot || seatEl);
  await Promise.all(e.hand.map((c, i) => fly(fx, c, from[i], target, { ms: 540, scale: 0.3, delay: i * 50 })).concat([fly(fx, e.shelf, sr, target, { ms: 540, scale: 0.3, delay: e.hand.length * 50 })]));
  if (e.kind === 'meld') {
    Snd.shutter();
    if (mine) { const f = document.createElement('div'); f.className = 'flash-shot'; document.body.append(f); setTimeout(() => f.remove(), 400); }
    popPoints(fx, target, '+' + e.pts, [size + '장']);
    if (mine && e.t === v.turn) await wait(400);      // 내 점수(+N)를 먼저 보여 주고 나서 '1장 고르기' 창을 띄움 (둘이 같이 뜨면 점수 글자가 고를 카드를 가렸음)
  }
}

/* ── AI 대전 ── */
function startAI(n) {
  if (!ready) return;
  closeSheet(); clearTimeout(aiTimer);
  const pets = R.shuffle(R.BREEDS.filter((b) => b !== me.pet)).slice(0, n - 1);
  const seats = [{ id: 'me', name: me.name, pet: me.pet }].concat(pets.map((p) => ({ name: 'AI', pet: p, ai: true })));
  let cards = []; try { cards = (host && host.getCards && host.getCards()) || []; } catch (e) { cards = []; }
  local = R.createMatch({ seats, decks: [R.ownedDeck(me.pet, cards)].concat(pets.map((p) => R.freeDeck(p))), pool: R.poolDeck(n), gid: 'ai' + Date.now().toString(36) });
  mode = 'ai'; online = false; busy = false; shownN = 0; coins = 0; clearSel();
  screen('match'); view = null; render(R.viewFor(local, 0)); gid = local.gid;
  say('내 카드 3장, 진열대 ' + R.SHELF + '장');
  const g = local.gid; busy = true; paintPick();
  playIntro(view).then(() => { if (mode !== 'ai' || !local || local.gid !== g) return; busy = false; render(view); runAI(); });
}
function runAI() {
  clearTimeout(aiTimer);
  if (mode !== 'ai' || !local || local.phase !== 'play' || R.current(local) === 0) return;
  busy = true; paintPick(); $('hand').classList.add('wait');
  aiTimer = setTimeout(async () => {
    if (mode !== 'ai' || !local || local.phase !== 'play') return;
    const seat = R.current(local), mv = R.botMove(local, seat, Math.random, { k: AI_K });
    if (mv) R.act(local, seat, mv);
    await show(R.viewFor(local, 0));
    busy = false;
    if (local.phase === 'play' && R.current(local) !== 0) runAI(); else { render(view); maybeResult(); }
  }, 700);
}

/* ── 결과: 참가자별 합계(묶음 + 왕 + 완성) · 컬러 왕 · 내 묶음 ── */
const PRIZE_WIN = 50, PRIZE_REST = 10;
function maybeResult() {
  if (!view || view.phase !== 'over' || resultFor === view.gid + mode) return;
  resultFor = view.gid + mode;
  setTimeout(() => { if (view && view.phase === 'over') showResult(); }, reduced() ? 100 : 900);
}
function payout(v) {
  if (paidFor === v.gid) return coins; paidFor = v.gid; coins = 0;
  const r = v.result; if (!r || v.seats[v.me].left) return 0;
  const win = r.winners.includes(v.me), amount = win ? PRIZE_WIN : PRIZE_REST;
  try { coins = Math.max(0, Number(host && host.reward && host.reward('lc' + v.gid + ':' + v.me, amount)) || 0); } catch (e) { coins = 0; }
  return coins;
}
/* Fit only the finished-match dialog before paint. Result content is not a scroller;
   allow all ranking rows, every set thumbnail and both actions on small phones. */
function fitResult() {
  if (!dialog.open || !dialog.classList.contains('result')) return;
  dialog.classList.remove('compact'); dialog.style.setProperty('--result-thumb', '38px');
  const over = () => body.scrollHeight > dialog.clientHeight + 1;
  if (over()) dialog.classList.add('compact');
  for (let w = 37; w >= 12 && over(); w--) dialog.style.setProperty('--result-thumb', w + 'px');
  dialog.scrollTop = 0; body.scrollTop = 0;
}
window.addEventListener('resize', fitResult);
function showResult() {
  const v = view; if (!v || !v.result) return;
  payout(v);
  const r = v.result, win = r.winners.includes(v.me);
  openSheet('result', 'result');
  const head = document.createElement('div'); head.className = 'res-head';
  if (r.tie === 'draw') head.innerHTML = '<h2 class="draw">무승부</h2>';
  else if (win && r.tie === 'joint') head.innerHTML = '<h2>공동 1위</h2>';
  else head.append(img('../../omok/game/assets/ui/' + (win ? 'victory' : 'defeat') + '.webp'));
  body.append(head);
  const order = v.seats.map((x, i) => i).sort((a, b) => (v.seats[a].left ? 1 : 0) - (v.seats[b].left ? 1 : 0) || r.scores[b] - r.scores[a]);
  const ol = document.createElement('ol'); ol.className = 'rank';
  let place = 0, last = null;
  order.forEach((i, k) => {
    const x = v.seats[i], p = r.parts[i]; if (r.scores[i] !== last) { place = k + 1; last = r.scores[i]; }
    const li = document.createElement('li'); li.className = (i === v.me ? 'me' : '') + (r.winners.includes(i) ? ' win' : '') + (x.left ? ' left' : '');
    li.innerHTML = `<span class="pl">${x.left ? '–' : place}</span>`;
    li.append(img(PET(x.pet)));
    const mid = document.createElement('span'); mid.className = 'mid';
    const b = document.createElement('b'); b.textContent = seatName(v, i);
    const sm = document.createElement('small');
    const gs = r.goals && r.goals[i];      // 끝나면 모두의 비밀 목표가 공개됨 (이룬 사람은 +2)
    sm.innerHTML = `<i>묶음 ${p.meld}</i>` + r.kings.map((kk, si) => (kk === i ? `<i class="kg sc-${R.SCENES[si]}">${IC.crown}+${R.KING}</i>` : '')).join('') + (p.complete ? `<i class="cp">완성 +${p.complete}</i>` : '')
      + (gs ? `<i class="gl sc-${gs}${p.goal ? ' hit' : ''}" aria-label="비밀 목표 ${R.SCENE_KO[gs]}${p.goal ? ' 성공 +' + p.goal : ' 못 이룸'}">${IC.goal}${SCENE_IC[gs]}${p.goal ? '+' + p.goal : ''}</i>` : '') + (p.rest ? `<i class="rs" aria-label="손에 남은 카드 ${-p.rest / R.REST}장">${p.rest}</i>` : '');
    mid.append(b, sm); li.append(mid);
    if (x.left) { const g = document.createElement('i'); g.className = 'gone'; g.innerHTML = IC.exit; g.style.cssText = 'position:static;width:16px;height:16px'; li.append(g); }
    const s = document.createElement('span'); s.className = 'v'; s.textContent = r.scores[i]; li.append(s);
    li.setAttribute('aria-label', seatName(v, i) + ' ' + r.scores[i] + '점, 묶음 ' + p.meld + ', 컬러 왕 ' + p.king + ', 완성 ' + p.complete + (p.goal ? ', 목표 +' + p.goal : '') + (p.rest ? ', 손패 ' + p.rest : '') + (r.winners.includes(i) ? (r.tie === 'joint' ? ', 공동 1위' : r.tie === 'draw' ? ', 무승부' : ', 1위') : ''));
    ol.append(li);
  });
  body.append(ol);
  const mine = v.seats[v.me].album;
  if (mine.length) {
    const g = document.createElement('div'); g.className = 'mypairs'; g.setAttribute('aria-label', '내 묶음'); g.style.setProperty('--pair-cols', Math.min(4, mine.length));
    for (const p of mine) {
      const d = document.createElement('div'); d.className = 'mypair'; d.style.setProperty('--spread', 1 + .34 * Math.max(0, p.cards.length - 1));
      const two = document.createElement('span'); two.className = 'two'; p.cards.forEach((c) => two.append(cardEl(c)));
      const sm = document.createElement('small'); sm.innerHTML = `${p.cards.length}장 <b>+${p.pts}</b>`;
      d.append(two, sm); g.append(d);
    }
    body.append(g);
  }
  if (coins > 0) { const c = document.createElement('p'); c.className = 'res-coin'; c.innerHTML = '<i></i>+' + coins; body.append(c); }
  const acts = document.createElement('div'); acts.className = 'actions';
  acts.append(button('한 판 더', 'action', again, 'again'), button('시작 화면', 'secondary', toStart, 'to-start'));
  body.append(acts);
  fitResult(); requestAnimationFrame(fitResult);      // 영어로 바뀐 글은 더 길어 줄이 늘어남 → 번역이 끝난 다음에 한 번 더 맞춤 (20턴이라 묶음이 많음)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitResult);
  try { Snd.play(win ? 'victory' : 'defeat', 0.45); } catch (e) { /* 무시 */ }
  $('again').focus({ preventScroll: true });
}
function again() {
  if (mode === 'ai') { startAI(view.n); return; }
  if (online && net) { const b = $('again'); if (b) b.disabled = true; net.again().catch((e) => tip((e && e.message) || '잠시 뒤에 다시 해 주세요.')); }
}

/* ── AI 인원 고르기 (기존 모달 · 2인 기본) ── */
function askAI() {
  if (!ready) { tip('내 펫 정보를 확인해 주세요.'); return; }
  openSheet('ai', '', 'AI');
  let n = 2;
  const list = document.createElement('div'); list.className = 'ai-pick'; list.setAttribute('role', 'radiogroup');
  const pets = R.shuffle(R.BREEDS.filter((b) => b !== me.pet)).slice(0, 3);
  for (const k of [2, 3, 4]) {
    const b = button('', 'ai-opt', () => { n = k; paint(); }, 'ai-' + k);
    b.setAttribute('role', 'radio'); b.dataset.n = k;
    b.innerHTML = `<b>${k}인</b><span>${[me.pet].concat(pets.slice(0, k - 1)).map((p) => `<img src="${PET(p)}" alt="">`).join('')}</span>`;
    b.setAttribute('aria-label', k + '인, 나와 AI ' + (k - 1) + '명');
    list.append(b);
  }
  const paint = () => list.querySelectorAll('.ai-opt').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.n === n)));
  paint(); body.append(list);
  body.append(button(IC.play, 'ai-go', () => startAI(n), 'ai-start', '시작'));
  list.querySelector('[aria-checked="true"]').focus({ preventScroll: true });
}

/* ── 친구 대전 ── */
function setLink(d) { linkDown = d; }
async function connectNet() {
  if (!net) {
    const { createNetwork } = await import('./net.mjs?lc=8');
    net = createNetwork({ base: host.apiBase, getToken: () => host.getToken(), pollMs: 3000, fastMs: 1000, rules: R.RULES, onChange: onNet, onOk: () => setLink(false), onError: () => setLink(true) });
  }
  await net.connect({ name: me.name, pet: me.pet });
}
const lobbyRoom = () => { const s = net && net.getSnapshot(); return s && s.connected && s.room && s.room.status === 'lobby' ? s.room : null; };
function onNet(snap) {
  if (!snap || !snap.connected) { setLink(true); return; }
  const rm = snap.room;
  if (online) {
    if (!rm) { endOnline('판이 끝났어요.'); return; }
    room = rm;
    if (rm.status === 'lobby') { online = false; view = null; local = null; screen('start'); if (dialog.open) { sheetView = ''; dialog.close(); } showLobby(); return; }      // 한 판 더 → 대기실
    if (rm.view) applyOnline(rm.view);
    return;
  }
  if (Date.now() < noEnterUntil) return;
  /* 업데이트 전에 시작한 판(v6: 14턴 · 진열대 4장)은 이 화면으로 그대로 이어서 끝까지 함 — 자리에서 내보내지 않음 (서버가 그 판은 예전 규칙으로 처리).
     더 새로운 규칙의 판(이 화면이 모르는 것)만 들어가지 않고 알림 */
  if (rm && rm.view && rm.view.v !== R.RULES && rm.view.v !== 6 && rm.status === 'playing') { if (Date.now() > noEnterUntil) tip('새 버전이 나왔어요. 게임을 닫았다가 다시 열어 주세요.'); noEnterUntil = Date.now() + 4000; return; }
  if (rm && rm.view && (rm.status === 'playing' || rm.status === 'finished') && rm.seat != null) { enterOnline(rm); return; }
  drawInvite(mode ? null : snap.invites && snap.invites[0]);
  if (mode) return;
  if (rm && rm.status === 'lobby') { if (!dialog.open || sheetView === 'lobby') showLobby(); return; }
  if (sheetView === 'lobby' && lobbyHad) { sheetView = ''; lobbyKey = ''; lobbyHad = false; if (dialog.open) dialog.close(); mountInvite(); tip('대기실이 닫혔어요.'); }
}
function enterOnline(rm) {
  if (dialog.open) { sheetView = ''; dialog.close(); }
  lobbyKey = ''; lobbyHad = false; drawInvite(null);
  online = true; mode = 'online'; room = rm; local = null; busy = false; coins = 0; clearSel();
  screen('match'); view = null; shownN = 0;
  show(rm.view, { quiet: true }).then(() => { introOnline(rm.view); maybeResult(); });
}
function applyOnline(v) {
  const isNew = view && v.gid !== view.gid;
  if (isNew) { shownN = 0; view = null; resultFor = ''; }
  else if (view && view.phase === 'mull' && !(view.mull && view.mull[view.me]) && (v.phase !== 'mull' || (v.mull && v.mull[v.me]))) { const had = new Set(view.hand.map((c) => c.id)); v.hand.forEach((c) => { if (!had.has(c.id)) fresh.add(c.id); }); }      // 시작 교체로 받은 카드 표시 (AI 대전과 같게)
  if (!sending) busy = false;      // 내 명령이 가는 중에 도착한 확인(옛 상태)으로는 입력을 다시 열지 않음
  show(v, { quiet: isNew }).then(() => { if (isNew) introOnline(v); maybeResult(); });
}
const introSeen = new Set();
function introOnline(v) {      // 새 판을 처음 볼 때만 (판 중간에 다시 들어오면 건너뜀)
  if (!v || introSeen.has(v.gid) || !(v.phase === 'mull' || (v.phase === 'play' && v.turn === 0 && !v.seq))) return;
  introSeen.add(v.gid);
  if (v.phase === 'mull' && v.due > 0 && v.due - net.serverNow() < R.MULL_MS) return;      // 교체 시간이 이미 흐르는 중(다시 들어옴): 연출을 또 보여 주면 남은 시간을 까먹음 → 바로 고르게
  busy = true; paintPick();
  playIntro(v).then(() => { if (mode !== 'online') return; busy = false; render(view); });
}
function endOnline(msg) { online = false; room = null; toStart(); tip(msg); }
/* ── 시작 연출: 3·2·1 → 순서 룰렛 (윷놀이와 같음: 프로필이 나란히 · 딩딩딩 돌다 '띵!' = 첫 사람 → 2·3·4번) ──
   순서는 판이 정한 그대로 (첫 사람 = view.first · 그 뒤 = 자리 순서) — 어느 화면에서나 같음 · 누르면 빨리 넘김 */
const intro = { el: null, on: false, skip: false, tok: 0 };
async function playIntro(v) {
  if (intro.el) intro.el.remove();
  const n = v.n, first = v.first, fast = reduced(), tok = ++intro.tok;      // 새로 시작하면 앞의 연출은 멈춤
  intro.on = true; intro.skip = false;
  const el = document.createElement('div'); el.className = 'intro';
  el.innerHTML = '<b class="cd" aria-hidden="true"></b><div class="roul">' + v.seats.map((x, i) => `<div class="rp" style="--c:${SEATC[i]}"><i class="ord"></i><img src="${PET(x.pet)}" alt="" draggable="false"><span>${String(seatName(v, i)).replace(/[&<>]/g, '')}</span></div>`).join('') + '</div>';
  el.addEventListener('pointerdown', () => { intro.skip = true; });
  document.body.append(el); intro.el = el;
  const gone = () => intro.tok !== tok, nap = (ms) => (intro.skip || gone() ? Promise.resolve() : wait(ms)), ding = (...a) => { if (!intro.skip && !gone()) Snd.bell(...a); };
  const cards = [...el.querySelectorAll('.rp')], cd = el.querySelector('.cd');
  const order = (k) => { const i = (first + k) % n; cards[i].classList.add('set'); const o = cards[i].querySelector('.ord'); o.textContent = k + 1; o.classList.add('on'); };
  say(seatName(v, first) + '부터 시작');
  if (!fast) {
    for (const num of [3, 2, 1]) { cd.textContent = num; cd.classList.remove('pop'); void cd.offsetWidth; cd.classList.add('pop'); ding(num === 1 ? 880 : 620, 0.15, 0.28); await nap(780); }
    cd.textContent = '';
    const laps = Math.max(2, Math.ceil(8 / n)), total = laps * n + first;
    let at = -1;
    for (let k = 0; k <= total; k++) {      // 딩딩딩… 점점 느려짐
      const i = k % n; if (at >= 0) cards[at].classList.remove('hot'); cards[i].classList.add('hot'); at = i;
      if (k < total) { ding(700 + (k % n) * 70, 0.13, 0.16); await nap(80 + 250 * Math.pow(k / total, 3)); }
    }
    cards[first].classList.remove('hot'); cards[first].classList.add('win'); ding(1320, 0.3, 0.95); ding(1980, 0.1, 0.8);      // 띵!
    try { navigator.vibrate && navigator.vibrate(14); } catch (e) { /* 무시 */ }
    order(0); await nap(650);
    for (let k = 1; k < n; k++) { order(k); ding(980, 0.12, 0.22); await nap(420); }
    await nap(900);
  } else { cards[first].classList.add('win'); for (let k = 0; k < n; k++) order(k); await wait(1200); }
  if (v.goal && !gone()) {      // 내 비밀 목표 장면 (나만 봄)
    const g = document.createElement('div'); g.className = 'glr sc-' + v.goal; g.setAttribute('role', 'img'); g.setAttribute('aria-label', '내 비밀 목표 ' + R.SCENE_KO[v.goal] + ', 그 컬러의 왕이 되면 +' + R.GOAL);
    g.innerHTML = `<i>${IC.goal}</i>${sceneBadge(v.goal).outerHTML}<b>+${R.GOAL}</b>`;      // 324: 카드 왼쪽 위와 같은 장면 배지 el.classList.add('goal-on'); el.append(g); ding(1046, 0.16, 0.3); ding(1568, 0.1, 0.5); await nap(fast ? 1100 : 1500);
  }
  el.classList.add('out'); await wait(fast || gone() ? 0 : 300);
  el.remove(); if (gone()) return; intro.el = null; intro.on = false; turnShown = '';
  goalFlash = v.gid; { const g = document.querySelector('#album .goal'); if (g) { g.classList.remove('reveal'); void g.offsetWidth; g.classList.add('reveal'); } }
}
function stopIntro() { intro.tok++; if (intro.el) intro.el.remove(); intro.el = null; intro.on = false; turnShown = ''; }

/* ── 한 턴 15초 (행동 + 2장 중 1장 고르기를 합쳐서): 참가자 칸 아래 막대가 줄어듦 (내 차례 = 주황 · 남의 차례 = 그 사람 컬러 · 마지막 5초 빨강) ──
   AI 대전: 내 시간이 끝나면 그 단계만 대신 (행동 = 간단한 수 · 고르기 = 정해진 규칙) · 창을 연 동안은 멈춤
   친구 대전: 마감은 서버가 정함(view.due · 서버 시계) — 화면은 그때까지 남은 시간만 보여 주므로 새로 고쳐도 그대로.
             마감이 지나면 화면이 서버에 알리고(nudge) 서버가 대신 둠. 마감 뒤에 누른 것은 보내지 않음 (보내도 서버가 받지 않음) */
let tKey = '', tSince = 0, tFired = 0, tOver = false, tTick = -1, tTurnKey = '', tTurnAt = 0, tOffAt = 0;
const SAFE = 400;      // 화면 시계를 서버 마감보다 이만큼 일찍 끝냄 — 마지막 순간에 누른 명령이 서버에 닿는 시간
const timed = () => mode === 'online' && !!view && view.due > 0;      // 서버가 마감을 알려 주는 판 (v7). 업데이트 전에 시작한 v6 판은 예전처럼 화면이 잼
function timeLeft() {
  if (timed()) return view.due - net.serverNow() - SAFE;
  const now = Date.now();
  if (view.phase === 'mull') return R.MULL_MS - (now - tSince);
  return R.TURN_MS - (now - tTurnAt);      // 고르기 단계로 넘어가도 그 턴의 시계 그대로
}
const timeOver = () => timed() && (live(view) || view.phase === 'mull') && timeLeft() <= 0;      // 마감이 지남 → 내 명령을 보내지 않음
setInterval(() => {
  const bar = $('tbar'); if (!bar || playback) return;      // 받은 턴을 움직여 보여 주는 동안의 view 는 지나가는 상태(마감도 지난 턴의 것) → 시계는 그대로 두었다가 끝나면 새 마감으로
  const on = !!view && (live(view) || view.phase === 'mull') && !intro.on && (timed() || !busy), mull = on && view.phase === 'mull';
  const mine = on && (mull ? myMull() : view.cur === view.me);
  const run = on && ((mode === 'ai' && mine && (!dialog.open || sheetView === 'pool')) || (mode === 'online' && online));
  const key = run ? view.gid + ':' + view.turn + ':' + view.phase : '';
  if (key !== tKey) {
    const now = Date.now(), tk = run ? view.gid + ':' + (mull ? 'mull' : view.turn) : tTurnKey;      // 시작 교체에 쓴 시간이 첫 턴에서 빠지지 않게
    if (!key) tOffAt = now;      // 시계가 멈춤 (창을 엶 · 내 명령을 움직여 보여 주는 중 · 남의 차례)
    if (run && tk !== tTurnKey) { tTurnKey = tk; tTurnAt = now; }      // 새 턴이 시작된 때 (고르기 단계로 넘어가도 그대로)
    else if (run && !tKey && tOffAt) tTurnAt += now - tOffAt;      // 같은 턴으로 돌아옴 → 멈춘 동안은 빼 줌
    tKey = key; tSince = now; tFired = 0; tOver = false; tTick = -1;
  }
  if (!key) { bar.classList.remove('on', 'low', 'mine'); return; }
  const left = timeLeft();
  bar.classList.add('on'); bar.classList.toggle('mine', mine); bar.classList.toggle('low', mine && left < 5000);
  bar.style.setProperty('--c', mull ? '#e0603a' : SEATC[view.cur] || '#999');
  bar.firstElementChild.style.transform = 'scaleX(' + Math.max(0, Math.min(1, left / R.TURN_MS)).toFixed(3) + ')';
  const sec = Math.ceil(left / 1000); if (mine && sec <= 3 && sec >= 1 && sec !== tTick) { tTick = sec; Snd.bell(sec === 1 ? 760 : 620, 0.08, 0.12); }
  if (left > 0) return;
  if (mode === 'ai') { if (tFired) return; tFired = Date.now(); timeUp(); return; }
  if (mine && !tOver) { tOver = true; clearSel(); paintPick(); paintDraw(); tip(mull ? '시간 끝! 그대로 시작해요' : view.phase === 'draw' ? '시간 끝! 대신 골랐어요' : '시간 끝! 대신 뒀어요'); }      // 화면 시계가 끝나는 순간 한 번
  /* 서버에 알림: 서버 마감(화면보다 SAFE 늦음)이 지난 뒤에만 · 남의 차례는 그 사람 화면이 먼저 알리게 조금 더 기다림 · 못 받았으면 1초마다 다시.
     v6 판(마감을 모름)은 예전 그대로: 남의 차례 2초 뒤 · 4초마다 */
  const wait = timed() ? SAFE + 150 + (mine ? 0 : 850) : mine ? 0 : 2000, again = timed() || mull ? 1000 : 4000;
  if (-left < wait || (tFired && Date.now() - tFired < again) || !net || document.hidden) return;
  tFired = Date.now();
  net.nudge(view.turn, view.seq).catch(() => {});
}, 200);
function timeUp() {      // AI 대전에서 내 시간이 끝남: 시작 교체 = 그대로 · 고르기 = 정해진 규칙 · 행동 = 간단한 수
  if (mode !== 'ai' || !local || busy) return;
  if (myMull()) { tip('시간 끝! 그대로 시작해요'); doMull([]); return; }
  if (myDraw()) { tip('시간 끝! 대신 골랐어요'); pickDraw(R.drawPick(local, 0, local.draw.opts)); return; }
  if (local.phase !== 'play' || R.current(local) !== 0) return;
  const mv = R.simpleMove(local, 0, Math.random, 2); if (!mv) return;
  clearSel(); tip('시간 끝! 대신 뒀어요');
  commit(mv);
}

const TEAM = ['#e0785c', '#4f9a6e', '#4a8fd0', '#9a6ad6'];
function showLobby() {
  const snap = net && net.getSnapshot(); if (!snap || !snap.connected) return;
  const rm = lobbyRoom(), selfId = snap.self;
  const members = rm ? rm.members.filter((m) => m && m.id) : [{ id: selfId, name: me.name, pet: me.pet }];
  const pending = rm ? rm.waiting || [] : [];
  const isHost = !rm || rm.hostId === selfId;
  const fs = (snap.friends || []).slice().sort((x, y) => (y.online ? 1 : 0) - (x.online ? 1 : 0));
  const key = [isHost ? 'h' : 'g', members.map((m) => m.id).join(','), pending.join(','), fs.map((f) => f.id + (f.online ? 1 : 0)).join('|')].join('/');
  if (sheetView === 'lobby' && key === lobbyKey) return;
  lobbyKey = key; lobbyHad = !!rm;
  openSheet('lobby', 'lobby-sheet');
  const row = document.createElement('div'); row.className = 'lb-row';
  members.forEach((m, i) => {
    const p = document.createElement('span'); p.className = 'lb-pick'; p.style.setProperty('--team', TEAM[i] || TEAM[0]); p.append(img(PET(m.pet)));
    if (rm && m.id === rm.hostId) { const c = document.createElement('i'); c.className = 'lb-host'; p.append(c); }
    p.setAttribute('aria-label', m.name); row.append(p);
  });
  for (let i = members.length; i < 4; i++) { const p = document.createElement('span'); p.className = 'lb-pick empty'; p.setAttribute('aria-hidden', 'true'); row.append(p); }
  body.append(row);
  const list = document.createElement('div'); list.className = 'lb-friends';
  for (const f of fs) {
    const isMember = members.some((m) => m.id === f.id), invited = pending.includes(f.id);
    const can = isHost && !isMember && f.online && !invited && members.length + pending.length < 4;
    const line = document.createElement('div'); line.className = 'lb-fr'; line.dataset.friend = f.id;
    const inv = button(isMember || invited ? IC.ok : IC.invite, 'lb-inv', () => { inv.disabled = true; inviteFriend(f.id); }, '', '초대');
    inv.disabled = !can; inv.dataset.id = f.id;
    const nm = document.createElement('b'); nm.textContent = f.name;
    const dot = document.createElement('i'); if (f.online) dot.className = 'on';
    line.append(img(PET(f.pet)), nm, dot, inv); list.append(line);
  }
  body.append(list);
  const bar = document.createElement('div'); bar.className = 'lb-row';
  bar.append(button(IC.back, 'lb-small', closeSheet, 'leave-lobby', '나가기'));
  if (rm && isHost) { const go = button(IC.play, 'lb-go', startOnline, 'start-net', '시작'); go.disabled = members.length < 2; bar.append(go); }
  body.append(bar);
}
async function inviteFriend(id) {
  try { await net.invite(id); }
  catch (e) { tip((e && e.message) || '잠시 뒤에 다시 해 주세요.'); Promise.resolve(net.refresh()).catch(() => {}); lobbyKey = ''; showLobby(); }
}
async function startOnline() {
  const go = $('start-net'); if (go) go.disabled = true;
  try { await net.start(); }
  catch (e) { tip((e && e.message) || '잠시 뒤에 다시 해 주세요.'); Promise.resolve(net.refresh()).catch(() => {}); lobbyKey = ''; showLobby(); }
}
function mountInvite() { if (!inviteEl) return; const p = dialog.open ? dialog : document.body; if (inviteEl.parentNode !== p) p.append(inviteEl); }
function drawInvite(it) {
  if (!it || it.id === dismissed) { if (inviteEl) { inviteEl.remove(); inviteEl = null; } return; }
  if (inviteEl && inviteEl.dataset.id === it.id) { mountInvite(); return; }
  if (inviteEl) inviteEl.remove();
  const el = document.createElement('div'); el.className = 'invite'; el.dataset.id = it.id;
  const yes = button(IC.ok, 'lb-small', async () => {
    try { await net.respond(it.id, true); }
    catch (e) { tip((e && e.message) || '초대를 다시 확인해 주세요.'); dismissed = it.id; drawInvite(null); Promise.resolve(net.refresh()).catch(() => {}); }
  }, 'accept-invite', '수락');
  const no = button(IC.no, 'lb-small', async () => { dismissed = it.id; drawInvite(null); try { await net.respond(it.id, false); } catch (e) { /* 끝난 초대 */ } }, 'decline-invite', '거절');
  const nm = document.createElement('b'); nm.textContent = it.fromName;
  el.append(img(PET(it.fromPet)), nm, yes, no);
  inviteEl = el; mountInvite();
}

/* ── 나가기 · 뒤로 ── */
function requestExit() {
  if (!view || view.phase !== 'play') { toStart(); return; }
  openSheet('exit', '', '나갈까요?');
  const acts = document.createElement('div'); acts.className = 'actions';
  acts.append(button('계속', 'secondary', closeSheet, 'stay'), button('나가기', 'action', toStart, 'leave-match'));
  body.append(acts);
}
function goBack() {
  if (tutClose) { tutClose(); return; }
  if (dialog.open) { if (sheetView === 'result') { toStart(); return; } closeSheet(); return; }
  if ($('app').dataset.screen === 'match') { requestExit(); return; }
  try { host && host.close(); } catch (e) { /* 무시 */ }
}
window.__lingocardBack = goBack;

/* ── 튜토리얼 (오른쪽 위 · 언제든 처음부터) ── */
let tutClose = null;
function startTutorial() {
  if (tutClose) return;
  tutClose = openTutorial($('tut'), { onClose: (done, play) => { tutClose = null; if (done) save('tut', '1'); $('tut-open').classList.remove('new'); screen('start'); if (play) { startAI(2); return; } $('tut-open').focus({ preventScroll: true }); } });      // 324: '게임하기' → 바로 AI 대전
}

/* ── 시작 ── */
function paintSound() { const on = Snd.on(); $('sound').innerHTML = on ? IC.wave : IC.quiet; $('sound').setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기'); $('sound').setAttribute('aria-pressed', String(on)); }
$('sound').addEventListener('click', () => { sound = !sound; save('sound', sound ? 'on' : 'off'); paintSound(); });
$('back').innerHTML = IC.back; $('back').addEventListener('click', goBack);
$('tut-open').addEventListener('click', startTutorial);
if (saved('tut') !== '1') $('tut-open').classList.add('new');
$('go-friend').append(img('../../omok/game/assets/ui/friend-add.svg'));
$('go-ai').append(img('../../omok/game/assets/ui/ai.svg'));
$('go-ai').addEventListener('click', askAI);
$('pool').addEventListener('click', showPool);
$('pool').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showPool(); } });
$('go-friend').addEventListener('click', () => {
  if (!ready) { tip('내 펫 정보를 확인해 주세요.'); return; }
  if (host && host.apiBase && host.authenticated && host.authenticated() !== false) {
    connectNet().then(() => { if (!online && !sheetView) showLobby(); }).catch((e) => tip((e && e.message) || '친구 대기실에 연결할 수 없어요.'));
    return;
  }
  if (host && typeof host.openFriendLobby === 'function') Promise.resolve().then(() => host.openFriendLobby()).catch(() => tip('친구 대기실에 연결할 수 없어요.'));
  else tip('로그인이 필요해요.');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dialog.open && tutClose) { e.preventDefault(); tutClose(); } });
window.addEventListener('pagehide', () => { try { net && net.disconnect(); } catch (e) { /* 무시 */ } });
screen('start'); paintSound();
if (hostMode && host) {
  $('go-ai').disabled = true; $('go-friend').disabled = true;
  Promise.resolve().then(() => host.getProfile()).then((p) => {
    if (p && typeof p.pet === 'string' && p.pet.trim()) me = { name: String(p.name || '나').slice(0, 32), pet: R.okBreed(p.pet.trim()) };
    ready = true; paintSound();
    if (q.get('online') === '1' && host.apiBase && host.authenticated?.() !== false) connectNet().catch(() => tip('친구 대전에 연결할 수 없어요.'));
  }).catch(() => { ready = true; }).finally(() => { $('go-ai').disabled = false; $('go-friend').disabled = false; });
}
if (q.get('tut') === '1') startTutorial();
window.__lc = { get view() { return view; }, get local() { return local; }, get mode() { return mode; }, get busy() { return busy || playback > 0; }, startAI, R, hint: () => (mode === 'ai' && local && local.phase === 'play' ? R.simpleMove(local, 0, Math.random, 3) : null) };      // 시험용
