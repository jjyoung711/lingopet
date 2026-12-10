// 링고 카드 한판 — 게임 화면 (시작 · AI 2~4인 · 친구 대기실(2~4인) · 판 · 결과). 규칙은 rules.mjs, 튜토리얼은 tutorial.mjs
//   · AI 대전: 판 전체를 이 화면이 가짐 (rules.createMatch) · 친구 대전: 서버가 판을 가지고 내 좌석 화면(view)만 받음
//   · 화면은 언제나 view 하나로 그림 (render) · 새 턴(view.log)은 하나씩 움직여 보여 준 뒤 최종 view로 맞춤
import * as R from './rules.mjs';
import { PET, IC, SCENE_IC, cardEl, expect, Snd, reduced, wait, fly, popPoints, esc } from './cards.mjs';
import { openTutorial } from './tutorial.mjs';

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

/* ── 판 상태 ── */
let mode = '', local = null, view = null, sel = null, busy = false, shownN = 0, aiTimer = 0, gid = '', paidFor = '', resultFor = '', coins = 0, sheetView = '';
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

/* ── 화면 전환 ── */
function screen(name) {
  $('app').dataset.screen = name;
  $('start').hidden = name !== 'start'; $('match').hidden = name !== 'match';
  $('tut-open').hidden = name !== 'start';
  $('turn-label').hidden = name !== 'match';
  $('back').hidden = name === 'start' && !hostMode;
}
function toStart() {
  clearTimeout(aiTimer); aiTimer = 0;
  if (online) { online = false; room = null; noEnterUntil = Date.now() + 4000; const n = net; if (n) Promise.race([n.leave(), wait(2500)]).catch(() => {}); }
  mode = ''; local = null; view = null; sel = null; busy = false; shownN = 0;
  if (dialog.open) { sheetView = ''; dialog.close(); }
  fx.replaceChildren(); screen('start'); mountInvite();
}

/* ── 그리기 ── */
const mySeat = () => (view ? view.me : 0);
const myTurn = () => !!view && view.phase === 'play' && view.cur === view.me;
function seatName(v, i) { const x = v.seats[i]; return i === v.me ? (x.name || me.name) : x.ai ? 'AI' : x.name; }
function sizes() {      // 카드 크기: 폭(진열 4장 · 손패 3장)과 높이(위 막대·참가자·더미·앨범·여백을 뺀 곳) 가운데 작은 쪽
  const W = Math.min(window.innerWidth, 560) - 20, H = window.innerHeight;
  const sw = Math.min(104, Math.floor((W - 12 - 21) / 4)), hw = Math.min(128, Math.floor((W - 20 - 30) / 3));
  const free = H - 64 - 62 - 56 - 76 - 70;      // 위 막대 · 참가자 · 더미 줄 · 앨범 · 여백
  const k = Math.max(0.55, Math.min(1, free / (sw * 1.397 + hw * 1.397 + 30)));
  $('match').style.setProperty('--sw', Math.max(54, Math.floor(sw * k)) + 'px');
  $('match').style.setProperty('--hw', Math.max(64, Math.floor(hw * k)) + 'px');
}
window.addEventListener('resize', () => { if (view) sizes(); });
function render(v, ev) {
  view = v; sizes();
  const seats = $('seats'); seats.style.setProperty('--n', v.n); seats.replaceChildren();
  v.seats.forEach((x, i) => {
    const el = document.createElement('div');
    el.className = 'seat' + (i === v.cur ? ' on' : '') + (i === v.me ? ' me' : '') + (x.left ? ' left' : '') + (ev && ev.seat === i && ev.pts ? ' pop' : '');
    el.dataset.seat = i;
    el.append(img(PET(x.pet)));
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = seatName(v, i);
    const sc = document.createElement('b'); sc.className = 'sc'; sc.textContent = x.score;
    el.append(nm, sc);
    if (x.ai && mode === 'ai') { const a = document.createElement('i'); a.className = 'ai'; a.textContent = 'AI'; el.append(a); }
    if (x.left) { const g = document.createElement('i'); g.className = 'gone'; g.innerHTML = IC.exit; el.append(g); }
    if (i === v.cur && v.phase === 'play') { const t = document.createElement('span'); t.className = 'tn'; t.textContent = R.turnNo(v, i) + '/' + R.TURNS; el.append(t); }
    el.setAttribute('aria-label', seatName(v, i) + ' ' + x.score + '점' + (x.left ? ', 나감' : '') + (i === v.cur ? ', 차례' : ''));
    seats.append(el);
  });
  /* 진열대: 남은 카드는 왼쪽으로 미끄러지고(FLIP) 새 카드는 오른쪽에서 */
  const shelf = $('shelf'), before = new Map([...shelf.children].map((c) => [c.dataset.id, c.getBoundingClientRect().left]));
  shelf.replaceChildren();
  v.shelf.forEach((c) => {
    const el = cardEl(c, ev && ev.add && ev.add.id === c.id && !reduced() ? 'enter' : '');
    el.addEventListener('click', () => pickShelf(c.id));
    shelf.append(el);
  });
  if (!reduced()) for (const el of shelf.children) {
    const x0 = before.get(el.dataset.id); if (x0 == null) continue;
    const dx = x0 - el.getBoundingClientRect().left; if (Math.abs(dx) > 1) el.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,.7,.3,1)' });
  }
  $('pool').querySelector('b').textContent = v.pool; $('pool').hidden = false;
  $('discard').querySelector('b').textContent = v.discard.count;
  $('mydeck').querySelector('b').textContent = v.seats[v.me].deck;
  /* 내 앨범: 네 장면 칸 (짝 수) */
  const album = $('album'); album.replaceChildren();
  for (const s of R.SCENES) {
    const pairs = v.seats[v.me].album.filter((p) => p.a.s === s);
    const el = document.createElement('div'); el.className = 'slot sc-' + s + (pairs.length ? ' has' : '') + (ev && ev.seat === v.me && ev.kind === 'pair' && ev.hand.s === s ? ' flash' : '');
    el.dataset.s = s; el.setAttribute('aria-label', R.SCENE_KO[s] + ' ' + pairs.length + '쌍');
    el.innerHTML = `<span class="ic">${SCENE_IC[s]}</span>`;
    pairs.slice(-2).forEach((p) => { const m = document.createElement('span'); m.className = 'mini'; m.append(img(cardEl(p.a).querySelector('.art').src)); el.append(m); });
    if (pairs.length > 2) { const c = document.createElement('b'); c.className = 'cnt'; c.textContent = '×' + pairs.length; el.append(c); }
    album.append(el);
  }
  /* 손패 */
  const hand = $('hand'); hand.replaceChildren(); hand.classList.toggle('wait', !myTurn() || busy);
  if (sel && !v.hand.some((c) => c.id === sel)) sel = null;
  v.hand.forEach((c) => {
    const el = cardEl(c, (ev && ev.seat === v.me && ev.drew && ev.drew.id === c.id && !reduced() ? 'draw' : '') + (c.id === sel ? ' sel' : ''));
    el.tabIndex = 0; el.setAttribute('role', 'button');
    el.addEventListener('click', () => pickHand(c.id));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickHand(c.id); } });
    hand.append(el);
  });
  const lab = $('turn-label');
  if (v.phase !== 'play') { lab.textContent = ''; lab.classList.remove('mine'); }
  else if (v.cur === v.me) { lab.textContent = '내 턴 ' + R.turnNo(v, v.me) + '/' + R.TURNS; lab.classList.add('mine'); }
  else { lab.textContent = seatName(v, v.cur) + ' ' + R.turnNo(v, v.cur) + '/' + R.TURNS; lab.classList.remove('mine'); }
  paintPick();
}
/* 손패를 고르면: 같은 장면 진열 카드만 밝게 + 예상 점수 · 정리 단추 (진열대 맨 왼쪽과 함께 버림) */
function paintPick() {
  const shelf = $('shelf'), tidy = $('tidy'), can = myTurn() && !busy && !!sel;
  shelf.classList.toggle('picking', can);
  const h = can && view.hand.find((c) => c.id === sel);
  [...shelf.children].forEach((el, i) => {
    el.classList.remove('can', 'out'); el.querySelector('.exp')?.remove();
    if (!h) return;
    const c = view.shelf.find((x) => x.id === el.dataset.id), e = expect(view, view.me, h, c);
    if (e) { el.classList.add('can'); const b = document.createElement('b'); b.className = 'exp'; b.textContent = '+' + e.total; el.append(b); el.setAttribute('aria-label', el.getAttribute('aria-label').replace(/, 예상.*$/, '') + ', 예상 ' + e.total + '점'); }
    if (i === 0) el.classList.add('out');
  });
  [...$('hand').children].forEach((el) => el.classList.toggle('sel', el.dataset.id === sel));
  tidy.hidden = !can;
  tidy.innerHTML = IC.tidy + '<span>정리</span>';
}
function pickHand(id) {
  if (!view || view.phase !== 'play') return;
  if (!myTurn()) { tip(seatName(view, view.cur) + ' 차례예요'); return; }
  if (busy) return;
  sel = sel === id ? null : id; try { Snd.play('clack', 0.25); } catch (e) { /* 무시 */ }
  paintPick();
}
function pickShelf(id) {
  if (!myTurn() || busy || !sel) return;
  const h = view.hand.find((c) => c.id === sel), c = view.shelf.find((x) => x.id === id);
  if (!expect(view, view.me, h, c)) { tip('같은 장면을 골라 주세요'); return; }
  commit({ kind: 'pair', hand: sel, shelf: id });
}
$('tidy').addEventListener('click', () => { if (myTurn() && !busy && sel) commit({ kind: 'tidy', hand: sel }); });

/* ── 한 턴 확정 (매 턴 한 번만) ── */
async function commit(a) {
  if (busy) return;
  busy = true; paintPick(); $('hand').classList.add('wait');
  const v0 = view, t0 = v0.turn;
  if (mode === 'ai') {
    const r = R.act(local, mySeat(), a);
    if (!r.ok) { busy = false; tip('다시 골라 주세요'); render(view); return; }
    sel = null;
    await show(R.viewFor(local, 0));
    busy = false; render(view); runAI(); maybeResult();
    return;
  }
  try { await net.act(a.kind, a.hand, a.shelf || '', t0); sel = null; }
  catch (e) { busy = false; tip((e && e.message) || '잠시 뒤에 다시 해 주세요.'); Promise.resolve(net.refresh()).catch(() => {}); render(view); }
}
/* 새 view: 지난번 뒤에 생긴 턴(log)을 하나씩 움직여 보여 주고, 끝에 진짜 view로 맞춤 */
let showing = Promise.resolve();
function show(next, { quiet = false } = {}) {
  showing = showing.then(async () => {
    const evs = (next.log || []).filter((e) => e.n > shownN);
    if (quiet || !view || next.gid !== view.gid || !evs.length || evs[0].n !== shownN + 1) {
      shownN = next.log && next.log.length ? next.log[next.log.length - 1].n : next.turn; render(next); return;
    }
    let v = view;
    for (const e of evs) { await animate(v, e); v = step(v, e); render(v, e); await wait(reduced() ? 60 : 260); shownN = e.n; }
    render(next);
  }).catch((err) => { console.error(err); render(next); });
  return showing;
}
/* 한 턴을 화면 view에 적용 (공개된 것만) — 최종 view가 오면 그것으로 덮음 */
function step(v, e) {
  const n = JSON.parse(JSON.stringify(v));
  n.shelf = n.shelf.filter((c) => c.id !== e.shelf.id); if (e.add) n.shelf.push(e.add);
  n.pool = Math.max(0, n.pool - (e.add ? 1 : 0));
  const st = n.seats[e.seat];
  if (e.kind === 'pair') { st.album.push({ a: e.hand, b: e.shelf, pts: e.pts, bonus: e.bonus }); st.score += e.pts; }
  else { n.discard.count += 2; n.discard.top = [e.hand, e.shelf]; }
  if (e.drew) st.deck = Math.max(0, st.deck - 1);
  if (e.seat === n.me) { n.hand = n.hand.filter((c) => c.id !== e.hand.id); if (e.drew && e.drew !== true) n.hand.push(e.drew); }
  n.turn = e.n; n.cur = (n.first + n.turn) % n.n;
  return n;
}
async function animate(v, e) {
  const name = seatName(v, e.seat), seatEl = $('seats').querySelector(`[data-seat="${e.seat}"]`);
  const shelfEl = $('shelf').querySelector(`[data-id="${e.shelf.id}"]`), mine = e.seat === v.me;
  const handEl = mine ? $('hand').querySelector(`[data-id="${e.hand.id}"]`) : null;
  const text = e.kind === 'pair' ? `${name} ${R.SCENE_KO[e.hand.s]} 짝 +${e.pts}` + (e.bonus ? ` (같은 장면 1${e.bonus.star ? ', 별 합 4 1' : ''}${e.bonus.first ? ', 첫 장면 1' : ''})` : '') : `${name} 정리`;
  say(text);
  if (reduced() || !shelfEl || !seatEl) return;
  const sr = shelfEl.getBoundingClientRect(), chip = seatEl.getBoundingClientRect();
  let hr = handEl ? handEl.getBoundingClientRect() : null;
  if (!mine) {      // 상대 손패: 참가자 칸에서 나와 진열 카드 위로
    const from = { left: chip.left + chip.width / 2 - sr.width / 2, top: chip.top, width: sr.width, height: sr.height };
    const to = { left: sr.left, top: sr.top + sr.height * 0.35, width: sr.width, height: sr.height };
    const el = await fly(fx, e.hand, from, to, { ms: 420, scale: 1, keep: true });
    hr = { left: to.left, top: to.top, width: to.width, height: to.height }; el.remove();
  }
  if (handEl) handEl.style.visibility = 'hidden';
  shelfEl.style.visibility = 'hidden';
  let target;
  if (e.kind === 'pair') {
    const slot = mine ? $('album').querySelector(`[data-s="${e.hand.s}"]`) : null;
    target = (slot || seatEl).getBoundingClientRect();
  } else target = $('discard').getBoundingClientRect();
  const hfrom = { left: hr.left, top: hr.top, width: sr.width, height: sr.width * 704 / 504 };
  await Promise.all([fly(fx, e.hand, hfrom, target, { ms: 560, scale: 0.35 }), fly(fx, e.shelf, sr, target, { ms: 560, scale: 0.35, delay: 60 })]);
  if (e.kind === 'pair') {
    Snd.shutter();
    if (mine) { const f = document.createElement('div'); f.className = 'flash-shot'; document.body.append(f); setTimeout(() => f.remove(), 400); }
    popPoints(fx, target, e.bonus ? { total: e.pts, ...e.bonus } : null);
  } else Snd.play('clack', 0.35);
}

/* ── AI 대전 ── */
function aiNames(n) { return ['AI', 'AI', 'AI'].slice(0, n - 1); }
function startAI(n) {
  if (!ready) return;
  closeSheet(); clearTimeout(aiTimer);
  const pets = R.shuffle(R.BREEDS.filter((b) => b !== me.pet)).slice(0, n - 1);
  const seats = [{ id: 'me', name: me.name, pet: me.pet }].concat(pets.map((p, i) => ({ name: aiNames(n)[i], pet: p, ai: true })));
  let cards = []; try { cards = (host && host.getCards && host.getCards()) || []; } catch (e) { cards = []; }
  local = R.createMatch({ seats, decks: [R.ownedDeck(me.pet, cards)].concat(pets.map((p) => R.freeDeck(p))), pool: R.poolDeck(n), gid: 'ai' + Date.now().toString(36) });
  mode = 'ai'; online = false; sel = null; busy = false; shownN = 0; coins = 0;
  screen('match'); view = null; render(R.viewFor(local, 0)); gid = local.gid;
  say('내 사진 3장, 진열대 4장');
  runAI();
}
function runAI() {
  clearTimeout(aiTimer);
  if (mode !== 'ai' || !local || local.phase !== 'play' || R.current(local) === 0) return;
  busy = true; paintPick(); $('hand').classList.add('wait');
  aiTimer = setTimeout(async () => {
    if (mode !== 'ai' || !local || local.phase !== 'play') return;
    const seat = R.current(local), mv = R.botMove(local, seat);
    if (mv) R.act(local, seat, mv);
    await show(R.viewFor(local, 0));
    busy = false;
    if (local.phase === 'play' && R.current(local) !== 0) runAI(); else { render(view); maybeResult(); }
  }, 650);
}

/* ── 결과 ── */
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
  const order = v.seats.map((x, i) => i).sort((a, b) => (v.seats[b].left ? -1 : 0) - (v.seats[a].left ? -1 : 0) || r.scores[b] - r.scores[a]);
  const ol = document.createElement('ol'); ol.className = 'rank';
  let place = 0, last = null;
  order.forEach((i, k) => {
    const x = v.seats[i]; if (r.scores[i] !== last) { place = k + 1; last = r.scores[i]; }
    const li = document.createElement('li'); li.className = (i === v.me ? 'me' : '') + (r.winners.includes(i) ? ' win' : '') + (x.left ? ' left' : '');
    li.innerHTML = `<span class="pl">${x.left ? '–' : place}</span>`;
    li.append(img(PET(x.pet)));
    const b = document.createElement('b'); b.textContent = seatName(v, i); li.append(b);
    if (r.winners.includes(i)) { const c = document.createElement('i'); c.className = 'crown'; li.append(c); }
    if (x.left) { const g = document.createElement('i'); g.className = 'gone'; g.innerHTML = IC.exit; g.style.cssText = 'width:16px;height:16px;color:#8a8576'; li.append(g); }
    const s = document.createElement('span'); s.className = 'v'; s.textContent = r.scores[i]; li.append(s);
    li.setAttribute('aria-label', seatName(v, i) + ' ' + r.scores[i] + '점' + (r.winners.includes(i) ? (r.tie === 'joint' ? ', 공동 1위' : r.tie === 'draw' ? ', 무승부' : ', 1위') : ''));
    ol.append(li);
  });
  body.append(ol);
  const mine = v.seats[v.me].album;
  if (mine.length) {
    const g = document.createElement('div'); g.className = 'mypairs'; g.setAttribute('aria-label', '내 짝');
    for (const p of mine) {
      const d = document.createElement('div'); d.className = 'mypair';
      const two = document.createElement('span'); two.className = 'two'; two.append(cardEl(p.a), cardEl(p.b));
      const sm = document.createElement('small'); sm.innerHTML = `<b>+${p.pts}</b> ${p.bonus && p.bonus.star ? '별4 ' : ''}${p.bonus && p.bonus.first ? '첫 장면' : ''}`;
      d.append(two, sm); g.append(d);
    }
    body.append(g);
  }
  if (coins > 0) { const c = document.createElement('p'); c.className = 'res-coin'; c.innerHTML = '<i></i>+' + coins; body.append(c); }
  const acts = document.createElement('div'); acts.className = 'actions';
  acts.append(button('한 판 더', 'action', again, 'again'), button('시작 화면', 'secondary', toStart, 'to-start'));
  body.append(acts);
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
    const { createNetwork } = await import('./net.mjs');
    net = createNetwork({ base: host.apiBase, getToken: () => host.getToken(), pollMs: 4000, fastMs: 1200, onChange: onNet, onOk: () => setLink(false), onError: () => setLink(true) });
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
  if (rm && rm.view && (rm.status === 'playing' || rm.status === 'finished') && rm.seat != null) { enterOnline(rm); return; }
  drawInvite(mode ? null : snap.invites && snap.invites[0]);
  if (mode) return;
  if (rm && rm.status === 'lobby') { if (!dialog.open || sheetView === 'lobby') showLobby(); return; }
  if (sheetView === 'lobby' && lobbyHad) { sheetView = ''; lobbyKey = ''; lobbyHad = false; if (dialog.open) dialog.close(); mountInvite(); tip('대기실이 닫혔어요.'); }
}
function enterOnline(rm) {
  if (dialog.open) { sheetView = ''; dialog.close(); }
  lobbyKey = ''; lobbyHad = false; drawInvite(null);
  online = true; mode = 'online'; room = rm; local = null; sel = null; busy = false; coins = 0;
  screen('match'); view = null; shownN = 0;
  show(rm.view, { quiet: true }).then(maybeResult);
}
function applyOnline(v) {
  if (view && v.gid !== view.gid) { shownN = 0; view = null; resultFor = ''; }
  busy = false;
  show(v).then(() => { maybeResult(); });
}
function endOnline(msg) { online = false; room = null; toStart(); tip(msg); }
/* 차례인 사람이 오래 안 두면 서버에 알림 (서버가 끊김 45초 → 이탈 · 1분 → 그 턴만 AI 로 판단) */
setInterval(() => {
  if (!online || !net || !view || view.phase !== 'play' || view.cur === view.me || busy || document.hidden) return;
  const s = net.getSnapshot(), rm = s && s.room; if (!rm) return;
  const idle = Date.now() - Date.parse(rm.updated);
  if (idle < 46000 || Date.now() - nudgeAt < 8000) return;
  nudgeAt = Date.now(); net.nudge(view.turn).catch(() => {});
}, 5000);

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
  tutClose = openTutorial($('tut'), { onClose: (done) => { tutClose = null; if (done) save('tut', '1'); $('tut-open').classList.remove('new'); screen('start'); $('tut-open').focus({ preventScroll: true }); } });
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
window.__lc = { get view() { return view; }, get local() { return local; }, get mode() { return mode; }, get busy() { return busy; }, startAI, R };      // 시험용
