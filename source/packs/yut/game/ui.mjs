// LingoPet 275: 한 화면 윷놀이 — 위 윷판(기다리는 말은 X자로 나뉜 세모 네 칸), 아래 방석. 던지면 방석에 '도·개·걸…'이 뜨고, 말을 끌어서 판에 올림.
import {createGame, roll, move, legalMoves, throwFromStrength, NODES, EDGES, RESULT_NAMES, NAKBANG_STRENGTH, bestMove} from './rules.mjs';
import {createNetwork} from './net.mjs';

const $ = selector => document.querySelector(selector);
const hostQuery = new URLSearchParams(location.search);
let host = null;
try { if (window.parent !== window && hostQuery.has('host')) host = window.parent.LingoPetYut; } catch { /* cross-origin */ }
const hostMode = hostQuery.has('host');
const onlineReady = () => !hostMode || !!host?.apiBase;
const COLORS = ['#e0785c', '#4f9a6e', '#d9a32e', '#8c74c4'];
const ZONE = ['bottom', 'top', 'left', 'right'];
const SLOTS = {
  bottom: [[44, 67], [56, 67], [44, 77], [56, 77]], top: [[44, 33], [56, 33], [44, 23], [56, 23]],
  left: [[33, 44], [33, 56], [23, 44], [23, 56]], right: [[67, 44], [67, 56], [77, 44], [77, 56]],
};
const TRI = { bottom: '14,86 86,86 50,50', top: '14,14 86,14 50,50', left: '14,14 14,86 50,50', right: '86,14 86,86 50,50' };
const defaultPets = ['maltese', 'giraffe', 'hamster', 'sloth'];
let roster = defaultPets.map(id => ({ id, name: id, src: 'assets/pets/' + id + '.webp' }));
try {
  const response = await fetch('./assets/pets/roster.json');
  if (response.ok) { const records = await response.json(); if (Array.isArray(records) && records.length) roster = records; }
} catch { /* 기본 네 마리 */ }
const pets = new Map(roster.map(p => [p.id, p]));
const pet = id => pets.get(id) || roster[0];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const img = (id, cls = '') => '<img class="' + cls + '" src="' + esc(pet(id).src) + '" alt="" draggable="false">';
const readSetting = (k, f) => { try { return localStorage.getItem('lingopet.yut.' + k) ?? f; } catch { return f; } };
const saveSetting = (k, v) => { try { localStorage.setItem('lingopet.yut.' + k, v); } catch { /* 무시 */ } };
const IC = {
  ai: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9V5" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="4.4" r="2.8" fill="#7CF2D6"/><rect x="8" y="10" width="32" height="25" rx="10" fill="#fff"/><rect x="12.5" y="15" width="23" height="14" rx="7" fill="#26304A"/><g><rect x="16.2" y="19" width="4.6" height="6" rx="2.3" fill="#7CF2D6"/><rect x="27.2" y="19" width="4.6" height="6" rx="2.3" fill="#7CF2D6"/></g><rect x="4" y="17.5" width="4" height="9" rx="2" fill="#fff" opacity=".85"/><rect x="40" y="17.5" width="4" height="9" rx="2" fill="#fff" opacity=".85"/><path d="M17 40.5h14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  again: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>',
  friends: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.7.1 4.4 1.6 5 4.8"/></svg>',
  team: '<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="11" r="3.4"/><path d="M3 22.5c.7-3.6 3.2-5.5 6.5-5.5s5.8 1.9 6.5 5.5"/><circle cx="17.5" cy="12" r="2.8"/><path d="M17.2 17.3c2.8.2 4.6 1.9 5.3 4.9"/></g><circle cx="21.5" cy="6.5" r="5" fill="#E0785C"/><path d="M21.5 4v5M19 6.5h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',      // 275: 친구 초대 = 팀 모양 + 플러스
  invite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  bot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="8" width="15" height="11" rx="4"/><path d="M12 8V4.5"/><circle cx="12" cy="3.6" r="1.1" fill="currentColor"/><circle cx="9.3" cy="13.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.7" cy="13.2" r="1.3" fill="currentColor" stroke="none"/></svg>',      // AI와 하기
};
const AI_PRIZE = 50;      // AI전 이기면 50코인 (앱이 하루 10번까지만 줌)
let mode = 'local', aiMode = false, aiCoins = 0, aiIv = 0, aiAt = 0, playerCount = 2, chosen = [...defaultPets], localState = null, shown = null;
let net = null, snapshot = null;
let busy = false, requesting = false, epoch = 0, lastRev = -1, roomKey = '', transition = Promise.resolve();
let lastRoll = null, lastInviteKey = '', sheetView = '', pickSlot = null, dropMove = null, word = '', drag = null, selOrigin = null;
let volumeOn = readSetting('sound', host?.soundOn?.() === false ? 'off' : 'on') === 'on', audioCtx = null;
const cueBuffers = new Map(), soundNames = ['throw', 'clack', 'landing', 'move', 'no-move', 'stack', 'capture', 'nakbang', 'backdo', 'finish', 'victory', 'defeat', 'invite'];
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/* ── 소리 (첫 조작에서 열고, 음소거 단추) ── */
const soundIcon = on => '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>' + (on ? '<path d="M15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' : '<path d="m16 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>') + '</svg>';
function paintSound() { const b = $('#sound'); b.innerHTML = soundIcon(volumeOn); b.setAttribute('aria-pressed', String(volumeOn)); b.setAttribute('aria-label', volumeOn ? '소리 끄기' : '소리 켜기'); }
function unlockAudio() {
  if (!volumeOn) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      audioCtx = new AC();
      for (const name of soundNames) cueBuffers.set(name, fetch('./assets/audio/' + name + '.wav').then(r => r.ok ? r.arrayBuffer() : null).then(buf => buf ? audioCtx.decodeAudioData(buf) : null).catch(() => null));
    }
    if (audioCtx.state !== 'running') {
      audioCtx.resume().catch(() => {});
      try { const b = audioCtx.createBuffer(1, 1, 22050), src = audioCtx.createBufferSource(); src.buffer = b; src.connect(audioCtx.destination); src.start(0); } catch { /* 무시 */ }      // 아이폰: 조용한 소리 한 번으로 풀기
    }
  } catch { /* 소리 없음 */ }
}
async function cue(name, gain = .78) {
  if (!volumeOn) return;
  if (!audioCtx) unlockAudio();
  if (!audioCtx) return;
  const buffer = await cueBuffers.get(name);
  if (buffer && audioCtx.state !== 'running') { try { await Promise.race([audioCtx.resume(), wait(400)]); } catch { /* 무시 */ } }      // 방금 손가락을 뗀 그 순간에도 소리가 나게
  if (!buffer || !volumeOn || audioCtx.state !== 'running') return;
  const player = audioCtx.createBufferSource(), level = audioCtx.createGain(); player.buffer = buffer;
  level.gain.value = gain; player.connect(level); level.connect(audioCtx.destination); player.start();
}
for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click']) document.addEventListener(ev, unlockAudio, { passive: true, capture: true });      // 터치 화면은 손가락을 뗄 때(pointerup·touchend)라야 소리를 켤 수 있음
document.addEventListener('keydown', unlockAudio);
$('#sound').onclick = () => { volumeOn = !volumeOn; saveSetting('sound', volumeOn ? 'on' : 'off'); paintSound(); if (volumeOn) { unlockAudio(); cue('move', .5); } };
paintSound();
let flashT = 0;
function flash(message) { const f = $('#feedback'); f.textContent = message || ''; clearTimeout(flashT); if (message) flashT = setTimeout(() => { f.textContent = ''; }, 2800); }

/* ── 누가 노는지 ── */
function localPlayers() { return chosen.slice(0, playerCount).map((id, i) => ({ id: 'p' + (i + 1), name: '참가자 ' + (i + 1), pet: id })); }
const aiTurn = () => aiMode && mode === 'local' && !!shown && (shown.auto || []).includes(shown.players[shown.turn]?.id);      // AI와 하기: 지금이 AI 차례
function roster4() { return shown?.players ?? (mode === 'online' && snapshot?.room?.members?.length ? snapshot.room.members : mode === 'online' ? [] : localPlayers()); }
function myTurn() { return !!shown && shown.phase !== 'over' && ((mode === 'local' && !aiTurn()) || (snapshot?.connected && snapshot?.self?.id === shown.players[shown.turn].id)); }
function activeMoves() { return shown && shown.phase === 'move' && myTurn() && !busy && !requesting ? legalMoves(shown) : []; }
/* 링고펫 282: 같은 펫을 키우는 사람이 둘 이상이면 뒤 사람의 말은 다른 펫으로 (어느 화면에서나 같게: 사람 id로 정함) */
const dispCache = new Map();
function petsOf(ps) {
  const key = ps.map(p => p.id + ':' + p.pet).join('|') + '#' + roster.length;
  if (dispCache.has(key)) return dispCache.get(key);
  const all = roster.map(r => r.id), used = new Set(), out = [];
  for (const p of ps) {
    let id = p.pet;
    if (!id || used.has(id)) {
      const free = all.filter(x => !used.has(x) && !ps.some(q => q.pet === x)), pool = free.length ? free : all.filter(x => !used.has(x));
      let h = 2166136261; for (const c of String(p.id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
      if (pool.length) id = pool[h % pool.length];
    }
    used.add(id); out.push(id);
  }
  dispCache.set(key, out); return out;
}
const petAt = (ps, i) => petsOf(ps)[i] ?? ps[i]?.pet;
const pos = (x, y) => 'left:' + x + '%;top:' + y + '%';
const at = node => pos(NODES[node].x, NODES[node].y);

/* ── 윷판 ── */
const MAJOR = new Set(['o5', 'o10', 'o15', 'center', 'home']);
$('#node-layer').innerHTML = Object.keys(NODES).map(k => '<i class="dot ' + (MAJOR.has(k) ? 'major ' : '') + k + '" style="' + at(k) + '"></i>').join('');
const LINES = EDGES.map(([a, b]) => '<line class="route" x1="' + NODES[a].x + '" y1="' + NODES[a].y + '" x2="' + NODES[b].x + '" y2="' + NODES[b].y + '"/>').join('');
function drawBoard() {
  const ps = roster4(), turn = shown && shown.phase !== 'over' ? shown.turn : -1;
  $('#routes').innerHTML = ps.map((p, i) => '<polygon class="zone' + (i === turn ? ' on' : '') + '" style="--team:' + COLORS[i] + '" points="' + TRI[ZONE[i]] + '"/>').join('') + LINES;
}
function pieceHTML(p, i, origin, x, y, cls, n, tok) {
  return '<div class="pc ' + cls + '" data-owner="' + esc(p.id) + '" data-origin="' + esc(origin) + '"' + (tok != null ? ' data-tok="' + tok + '"' : '') + ' style="' + pos(x, y) + ';--team:' + COLORS[i] + '"><i class="base"></i>' + img(p.pet) + (n > 1 ? '<span class="n">' + n + '</span>' : '') + '</div>';
}
function drawPieces() {
  const ps = roster4(), choices = activeMoves(), origins = new Set(choices.map(m => m.from)), cur = shown && shown.players[shown.turn]?.id;
  let html = '';
  ps.forEach((p0, i) => {
    const p = { ...p0, pet: petAt(ps, i) };
    const slots = SLOTS[ZONE[i]], tokens = p.tokens || [0, 1, 2, 3].map(id => ({ id, pos: 'reserve' }));
    const groups = new Map();
    for (const t of tokens) {
      const [x, y] = slots[t.id];
      if (t.pos === 'reserve') html += pieceHTML(p, i, 'reserve', x, y, 'zone' + (p.id === cur && origins.has('reserve') ? ' can' : ''), 1, t.id);
      else if (t.pos === 'finished') html += pieceHTML(p, i, 'finished', x, y, 'zone done', 1, t.id);
      else if (NODES[t.pos]) { if (!groups.has(t.pos)) groups.set(t.pos, []); groups.get(t.pos).push(t.id); }
    }
    for (const [node, ids] of groups) html += pieceHTML(p, i, node, NODES[node].x, NODES[node].y, p.id === cur && origins.has(node) ? 'can' : '', ids.length, null);
  });
  $('#piece-layer').innerHTML = html;
  if (dropLand) $('#piece-layer').querySelector(dropLand.sel)?.classList.add('lift');      // 놓은 말이 내려앉는 동안 원래 자리는 흐리게
}
function targetsFor(origin) {
  const seen = new Set();
  return activeMoves().filter(m => m.from === origin && !seen.has(m.to) && seen.add(m.to));
}
function drawTargets(origin) {
  const list = origin ? targetsFor(origin) : [];
  $('#target-layer').innerHTML = list.map(m => '<button class="tg" type="button" data-move="' + esc(m.id) + '" style="' + at(m.to) + '" aria-label="' + esc(RESULT_NAMES[m.kind]) + '"></button>').join('');
  $('#target-layer').style.pointerEvents = origin && !drag ? 'auto' : 'none';
  for (const b of $('#target-layer').children) b.style.pointerEvents = origin && !drag ? 'auto' : 'none';
}

/* ── 끌어서 옮기기 (LingoPet 282): 누르면 말이 들리고 · 손가락을 따라오다 · 갈 자리 가까이 가면 자석처럼 붙고(착) · 놓으면 내려앉음 ──
   눌렀다 바로 떼면 갈 자리가 보이고, 자리를 누르면 이동 */
let dropLand = null;      // 놓은 말이 자리에 내려앉는 중 { el, done }
function nearestTarget(x, y, lim) {
  let best = null, bd = Infinity;
  for (const b of $('#target-layer').children) {
    const q = b.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - x, q.top + q.height / 2 - y);
    if (d < bd) { bd = d; best = b; }
  }
  return bd <= lim ? best : null;
}
const centerOf = b => { const q = b.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; };
function follow() {
  const d = drag; if (!d) return;
  const [tx, ty] = d.hot ? centerOf(d.hot) : [d.fx + d.ox, d.fy + d.oy];
  const k = reduce() ? 1 : d.hot ? .4 : .5;
  d.x += (tx - d.x) * k; d.y += (ty - d.y) * k;
  d.ghost.style.left = d.x.toFixed(1) + 'px'; d.ghost.style.top = d.y.toFixed(1) + 'px';
  d.raf = requestAnimationFrame(follow);
}
function dropGhost(g) { g.classList.add('back'); g.classList.remove('up', 'snap'); }
$('#piece-layer').addEventListener('pointerdown', e => {
  const el = e.target.closest('.pc.can'); if (!el || busy || requesting || drag || dropLand || !e.isPrimary) return;
  e.preventDefault(); unlockAudio();
  const origin = el.dataset.origin, r = el.getBoundingClientRect(), bw = $('#board').getBoundingClientRect().width;
  const ax = r.left + r.width / 2, ay = r.top + r.height * .58;
  const ghost = el.cloneNode(true); ghost.classList.remove('can', 'zone', 'lift'); ghost.classList.add('ghost');
  ghost.style.left = ax + 'px'; ghost.style.top = ay + 'px'; ghost.style.width = r.width + 'px';
  document.body.appendChild(ghost); el.classList.add('lift');
  drag = { el, origin, ghost, id: e.pointerId, sx: e.clientX, sy: e.clientY, fx: e.clientX, fy: e.clientY, ox: ax - e.clientX, oy: ay - e.clientY, x: ax, y: ay, ax, ay, hot: null, moved: false, lim: bw * .12, raf: 0 };
  void ghost.offsetWidth; ghost.classList.add('up'); ghost.style.width = (bw * .094) + 'px';      // 쑥 들림
  try { el.setPointerCapture(e.pointerId); } catch { /* 무시 */ }
  drawTargets(origin); tickWood();
  drag.raf = requestAnimationFrame(follow);
});
$('#piece-layer').addEventListener('pointermove', e => {
  const d = drag; if (!d || e.pointerId !== d.id) return;
  e.preventDefault();
  d.fx = e.clientX; d.fy = e.clientY;
  if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true;
  const px = d.fx + d.ox, py = d.fy + d.oy;
  let hot = d.hot;
  if (hot) { const [hx, hy] = centerOf(hot); if (Math.hypot(hx - px, hy - py) > d.lim * 1.45) hot = null; }      // 붙은 뒤엔 조금 더 멀어져야 떨어짐
  if (!hot && d.moved) hot = nearestTarget(px, py, d.lim);
  if (hot === d.hot) return;
  d.hot = hot;
  for (const b of $('#target-layer').children) b.classList.toggle('hot', b === hot);
  if (hot) { d.ghost.classList.remove('snap'); void d.ghost.offsetWidth; d.ghost.classList.add('snap'); tickWood(); try { navigator.vibrate?.(8); } catch { /* 무시 */ } }      // 착
});
function endDrag(e, cancel) {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  const d = drag; drag = null; cancelAnimationFrame(d.raf);
  for (const b of $('#target-layer').children) b.classList.remove('hot');
  const hot = cancel ? null : d.hot;
  if (hot && activeMoves().some(m => m.id === hot.dataset.move)) {
    const [x, y] = centerOf(hot), g = d.ghost;
    g.classList.add('land'); g.classList.remove('up', 'snap'); g.style.left = x + 'px'; g.style.top = y + 'px';      // 내려앉음
    const o = d.el.dataset, sel = '.pc[data-owner="' + CSS.escape(o.owner) + '"][data-origin="' + CSS.escape(o.origin) + '"]' + (o.tok != null ? '[data-tok="' + o.tok + '"]' : '');
    dropLand = { el: g, sel, done: wait(reduce() ? 0 : 160) };
    setTimeout(() => { if (dropLand?.el === g) { dropLand = null; g.remove(); render(); } }, 8000);
    selOrigin = null; doMove(hot.dataset.move, true); return;
  }
  dropGhost(d.ghost); d.ghost.style.left = d.ax + 'px'; d.ghost.style.top = d.ay + 'px';      // 제자리로 돌아감
  setTimeout(() => { d.ghost.remove(); if (drag?.el !== d.el) d.el.classList.remove('lift'); }, reduce() ? 0 : 200);
  if (!d.moved && !cancel) { selOrigin = d.origin; drawTargets(d.origin); return; }      // 눌렀다 떼기 → 갈 자리 보이고, 자리를 누르면 이동
  selOrigin = null; drawTargets(null);
}
$('#piece-layer').addEventListener('pointerup', e => endDrag(e, false));
$('#piece-layer').addEventListener('pointercancel', e => endDrag(e, true));
$('#target-layer').addEventListener('click', e => { const b = e.target.closest('[data-move]'); if (b) { selOrigin = null; doMove(b.dataset.move, false); } });
$('#board').addEventListener('click', e => { if (selOrigin && !e.target.closest('.pc,.tg')) { selOrigin = null; drawTargets(null); } });

/* ── 방석 ── */
function setWord(text, pop) {
  word = text || ''; const w = $('#mat-word'); w.textContent = word;
  if (pop && word) { w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop'); }
}
function drawMat() {
  const mat = $('#tray'), live = shown && shown.phase === 'roll' && myTurn() && !busy && !requesting;
  const i = shown && shown.phase !== 'over' ? shown.turn : -1, p = i >= 0 ? shown.players[i] : null;
  mat.style.setProperty('--team', i >= 0 ? COLORS[i] : '#d9cba8');
  mat.classList.toggle('live', !!live); mat.setAttribute('aria-disabled', String(!live)); mat.tabIndex = live ? 0 : -1;
  const who = $('#mat-who'); if (p) { who.src = pet(petAt(shown.players, i)).src; who.hidden = false; } else who.hidden = true;
  mat.classList.toggle('auto', !!(p && (shown.auto || []).includes(p.id)));      // 297: 자동 두기 중인 사람 차례 = 로봇 표시
  const extra = !shown || shown.phase === 'over' ? 0 : shown.phase === 'move' ? shown.remainingThrows : shown.remainingThrows - 1;
  $('#mat-pips').innerHTML = extra > 0 ? '<i></i>'.repeat(Math.min(extra, 6)) : '';
  if (!live && hold) { hold = null; hideHand(); }
  $('#swipe-cue').hidden = !(live && hold && hold.all);
  if (!busy) {
    if (shown && shown.phase === 'move') setWord(RESULT_NAMES[shown.pending.kind], false);
    else setWord('');
    if (!hold) { if (!rest) rest = lastRoll ? fromLayout(lastRoll) : scatter(); drawRest(); }
  }
}

/* ── 방석: 3D 윷가락 · 손으로 쓸어 모아 쥐고 튕겨 던짐 (LingoPet 278) ──
   · 내 차례 = 방석에 흩어진 윷가락. 손가락을 대면 손이 나오고, 지나가는 윷가락을 쓸어 모음(딱) · 다 모이면 쥠(다그닥)
   · 쥔 채 위로 튕기면 던짐 (빠를수록 세게, 너무 세면 낙방) · 그냥 떼면 계속 쥐고 있음 · 한 번 톡 = 그 자리로 다 모음
   · 날아가는 윷가락은 긴 축으로 구르고(앞=납작한 면, 뒤=둥근 면) 높이만큼 커지고 그림자는 작아짐 · 떨어질 때 둔탁한 나무 소리, 튈 때 딱 */
const STICK = { flat: './assets/stick-flat.webp', round: './assets/stick-round.webp', back: './assets/stick-back.webp' };
let rest = null, hold = null, throwFrom = null, SC = null, rattleAt = 0;
function rnd(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; }; }
function scatter(seed = (Date.now() & 0xffffff) + 7) {
  const r = rnd(seed), lanes = [.2, .4, .6, .8].sort(() => r() - .5);
  return lanes.map(x => ({ x: x + (r() - .5) * .06, y: .38 + r() * .34, a: (r() - .5) * 70, flat: r() < .5 }));
}
const fromLayout = result => restingLayout(result).map((p, i) => ({ x: p.x, y: result.kind === 'nakbang' ? .4 + i * .08 : p.y, a: p.angle, flat: !!result.faces?.[i] }));
function scene() {
  if (SC && SC.root.isConnected && SC.root.firstChild) return SC;
  const root = $('#throw-scene');
  root.innerHTML = [0, 1, 2, 3].map(i => '<i class="shd"></i><div class="stk"><img class="f" src="' + (i === 0 ? STICK.back : STICK.flat) + '" alt="" draggable="false"><img class="b" src="' + STICK.round + '" alt="" draggable="false"></div>').join('')
    + '<img class="hand" src="./assets/hand.webp" alt="" draggable="false" hidden>';
  SC = { root, st: [...root.querySelectorAll('.stk')], sh: [...root.querySelectorAll('.shd')], hand: root.querySelector('.hand') };
  return SC;
}
const matH = () => $('#tray').getBoundingClientRect().height || 300;
/* x·y = 방석 위 자리(0~1) · z = 높이(방석 크기 비율) · a = 놓인 방향 · spin = 긴 축 회전(0이면 납작한 면이 위) · tilt = 앞뒤로 기울기 */
function put(i, x, y, z, a, spin, tilt = 0, show = true) {
  const s = scene(), el = s.st[i], sh = s.sh[i], h = matH();
  el.style.visibility = sh.style.visibility = show ? '' : 'hidden';
  el.style.left = (x * 100) + '%'; el.style.top = ((y - z * .22) * 100) + '%';
  el.style.transform = 'translate(-50%,-50%) translateZ(' + (z * h * .9).toFixed(1) + 'px) rotateZ(' + a.toFixed(1) + 'deg) rotateX(' + tilt.toFixed(1) + 'deg) rotateY(' + spin.toFixed(1) + 'deg)';
  sh.style.left = (x * 100) + '%'; sh.style.top = (y * 100) + '%';
  sh.style.transform = 'translate(-50%,-50%) rotateZ(' + a.toFixed(1) + 'deg) scale(' + (1 + z * .9).toFixed(3) + ')';
  sh.style.opacity = String(Math.max(.05, .42 - z * 1.1));
}
function drawRest() {
  scene(); if (!rest) return;
  rest.forEach((r, i) => { SC.st[i].classList.remove('glide'); put(i, r.x, r.y, 0, r.a, r.flat ? 0 : 180); });
}
function showHand(x, y, grip) {
  const hd = scene().hand, src = grip ? './assets/hand-grip.webp' : './assets/hand.webp';
  if (!hd.src.endsWith(src.slice(1))) hd.src = src;
  hd.classList.remove('fly'); hd.hidden = false; hd.style.left = (x * 100) + '%'; hd.style.top = (y * 100) + '%';
}
function hideHand() { if (SC?.hand) { SC.hand.hidden = true; SC.hand.classList.remove('fly'); } }

/* 나무 소리 (만들어 내는 소리 · 파일 없이) */
let noiseBuf = null;
function wood(freq = 2000, gain = .4, dur = .06, delay = 0) {
  if (!volumeOn) return;
  if (!audioCtx) unlockAudio();
  const c = audioCtx; if (!c) return;
  if (c.state !== 'running') c.resume().catch(() => {});
  try {
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, Math.floor(c.sampleRate * .3), c.sampleRate); const d = noiseBuf.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; }
    const t = c.currentTime + .005 + delay;
    const n = c.createBufferSource(); n.buffer = noiseBuf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = 6;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.0006, t + dur);
    n.connect(bp); bp.connect(g); g.connect(c.destination); n.start(t, Math.random() * .2, dur + .03);
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(freq * .42, t); o.frequency.exponentialRampToValueAtTime(freq * .3, t + dur);
    const og = c.createGain(); og.gain.setValueAtTime(gain * .55, t); og.gain.exponentialRampToValueAtTime(.0006, t + dur * .9);
    o.connect(og); og.connect(c.destination); o.start(t); o.stop(t + dur + .03);
  } catch { /* 무시 */ }
}
const tickWood = () => wood(2100 + Math.random() * 700, .3, .045);                                   // 하나 집을 때 '딱'
const clatter = (n = 3, g = .34) => { for (let k = 0; k < n; k++) wood(1500 + Math.random() * 1100, g, .055, k * .048 + Math.random() * .018); };   // 다그닥
const thud = () => wood(780 + Math.random() * 260, .62, .13);                                        // 방석에 떨어짐
function bell(freq = 880, gain = .16, dur = .3) {      // 딩 (만들어 내는 종소리 · 파일 없이)
  if (!volumeOn) return;
  if (!audioCtx) unlockAudio();
  const c = audioCtx; if (!c) return;
  if (c.state !== 'running') c.resume().catch(() => {});
  try {
    const t = c.currentTime + .005, out = c.createGain();
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(gain, t + .004); out.gain.exponentialRampToValueAtTime(.0005, t + dur); out.connect(c.destination);
    for (const [m, a] of [[1, 1], [2.01, .32], [3.97, .1]]) { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = freq * m; og.gain.value = a; o.connect(og); og.connect(out); o.start(t); o.stop(t + dur + .05); }
  } catch { /* 무시 */ }
}

/* 손가락 → 방석 위 자리 */
function rel(e) { const r = $('#tray').getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }
function sweep(x, y) {
  if (!hold || hold.all || !rest) return;
  rest.forEach((r, i) => {
    if (hold.got[i] || Math.hypot(r.x - x, r.y - y) > .17) return;
    hold.got[i] = true; tickWood();
    const el = SC.st[i]; el.classList.add('glide'); put(i, x + (i - 1.5) * .02, y + .03, .02, r.a * .3, r.flat ? 0 : 180);
    setTimeout(() => { if (hold && hold.got[i]) { el.classList.remove('glide'); put(i, x, y, 0, 0, 0, 0, false); } }, 130);
  });
  if (hold.got.every(Boolean)) { hold.all = true; setTimeout(() => clatter(3), 90); showHand(hold.x, hold.y, true); $('#swipe-cue').hidden = false; }
}
function gatherAll(x, y) {      // 톡 한 번 → 그 자리로 하나씩 모음
  if (!hold || !rest) return;
  const order = rest.map((r, i) => i).filter(i => !hold.got[i]).sort((a, b) => Math.hypot(rest[a].x - x, rest[a].y - y) - Math.hypot(rest[b].x - x, rest[b].y - y));
  order.forEach((i, k) => setTimeout(() => {
    if (!hold) return; hold.got[i] = true; tickWood();
    const el = SC.st[i]; el.classList.add('glide'); put(i, x, y + .03, .02, 0, rest[i].flat ? 0 : 180);
    setTimeout(() => { el.classList.remove('glide'); put(i, x, y, 0, 0, 0, 0, false); }, 130);
    if (k === order.length - 1) setTimeout(() => { if (!hold) return; hold.all = true; clatter(3); showHand(hold.x, hold.y, true); $('#swipe-cue').hidden = false; }, 160);
  }, k * 85));
}
function dropSome() {      // 다 못 모으고 손을 떼면 모은 것만 그 자리에 떨어뜨림
  const x = hold.x, y = hold.y, r = rnd(Date.now());
  hold.got.forEach((g, i) => { if (g) { rest[i] = { x: Math.min(.9, Math.max(.1, x + (r() - .5) * .16)), y: Math.min(.88, Math.max(.2, y + (r() - .5) * .1)), a: (r() - .5) * 80, flat: rest[i].flat }; } });
  if (hold.got.some(Boolean)) clatter(2, .3);
  hold = null; hideHand(); drawRest();
}
function flickSpeed() {      // 손을 떼기 직전 0.1초 동안 위로 움직인 빠르기 (방석 높이/초) · 멈춰 있다 떼면 0
  const s = hold.samples, now = performance.now(), recent = s.filter(p => now - p.t < 100);
  if (recent.length < 2) return 0;
  const a = recent[0], b = recent[recent.length - 1], dt = Math.max(.016, (b.t - a.t) / 1000);
  return (a.y - b.y) / dt;
}
const NAK_V = 16;
function throwNow(v) {
  const strength = v >= NAK_V ? 1 : Math.min(.85, Math.max(.05, (v - 1.5) / 12));      // 291: 빠를수록 세게 · 정말 세게(방석 16배/초 이상) 튕겨야만 낙방
  throwFrom = { x: hold.x, y: hold.y }; hold = null; $('#swipe-cue').hidden = true;
  const hd = scene().hand; hd.classList.add('fly');
  doThrow(strength);
}
const tray = $('#tray');
tray.addEventListener('pointerdown', e => {
  if (!e.isPrimary || !tray.classList.contains('live') || busy || requesting || e.button > 0) return;
  e.preventDefault(); unlockAudio(); scene();
  const p = rel(e), now = performance.now();
  if (!hold) hold = { got: [false, false, false, false], all: false };
  Object.assign(hold, { id: e.pointerId, x: p.x, y: p.y, sx: p.x, sy: p.y, moved: false, samples: [{ x: p.x, y: p.y, t: now }] });
  try { tray.setPointerCapture(e.pointerId); } catch { /* 무시 */ }
  showHand(p.x, p.y, hold.all); sweep(p.x, p.y);
});
tray.addEventListener('pointermove', e => {
  if (!hold || hold.id !== e.pointerId) return;
  e.preventDefault();
  const p = rel(e), now = performance.now();
  hold.x = Math.min(.97, Math.max(.03, p.x)); hold.y = Math.min(1.05, Math.max(-.3, p.y));
  if (Math.hypot(p.x - hold.sx, p.y - hold.sy) > .025) hold.moved = true;
  hold.samples.push({ x: p.x, y: p.y, t: now }); if (hold.samples.length > 10) hold.samples.shift();
  showHand(hold.x, hold.y, hold.all); sweep(hold.x, hold.y);
  if (hold.all && hold.samples.length > 2) {      // 쥐고 흔들면 다그닥
    const a = hold.samples[hold.samples.length - 3], sp = Math.hypot(p.x - a.x, p.y - a.y) / Math.max(.016, (now - a.t) / 1000);
    if (sp > 2.2 && now - rattleAt > 150) { rattleAt = now; clatter(2, .22); }
  }
});
tray.addEventListener('pointerup', e => {
  if (!hold || hold.id !== e.pointerId) return;
  hold.id = null; try { tray.releasePointerCapture(e.pointerId); } catch { /* 무시 */ }
  { const p = rel(e); hold.samples.push({ x: p.x, y: p.y, t: performance.now() }); }
  if (hold.all) { const v = flickSpeed(); if (v > 1.6) throwNow(v); return; }      // 튕기지 않고 떼면 계속 쥐고 있음
  if (!hold.moved && !hold.got.some(Boolean)) { gatherAll(hold.x, hold.y); return; }
  dropSome();
});
tray.addEventListener('pointercancel', e => { if (hold && hold.id === e.pointerId) { hold.id = null; if (!hold.all) dropSome(); } });
tray.addEventListener('keydown', e => {
  if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat || !tray.classList.contains('live')) return;
  e.preventDefault(); unlockAudio(); scene();
  hold = { got: [false, false, false, false], all: false, x: .5, y: .78, samples: [] }; gatherAll(.5, .78);
  setTimeout(() => { if (hold && hold.all) { hold.samples = [{ y: .9, t: performance.now() - 80 }, { y: .5, t: performance.now() }]; throwNow(5.5); } }, 600);
});

function visualThrow(result, revision, owner) {
  if (!result) return null;
  const key = [revision, owner, result.kind, ...(result.faces || []).map(Number)].join('/');
  let seed = 2166136261;
  for (const c of key) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  return { ...result, visualSeed: seed >>> 0 };
}
function restingLayout(result) {      // 어느 화면에서나(다시 접속해도) 같은 자리에 떨어짐
  let state = result.visualSeed ?? 1;
  const random = () => { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296; };
  const lanes = [.2, .4, .6, .8];
  for (let i = 3; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [lanes[i], lanes[j]] = [lanes[j], lanes[i]]; }
  return lanes.map(x => ({ x: x + (random() - .5) * .03, y: .34 + random() * .36, angle: (random() - .5) * 60, turns: (random() < .5 ? -1 : 1) * (random() < .68 ? 1 : 2), spin: 2 + Math.floor(random() * 3), velocity: .92 + random() * .14, offset: random() * .05 }));
}
function settledScene(result) { rest = fromLayout(result); hideHand(); drawRest(); }
async function animateThrow(result, strength, serial) {
  const s = scene(), out = result.kind === 'nakbang', end = restingLayout(result), from = throwFrom || { x: .5, y: .86 };
  throwFrom = null; hold = null; $('#swipe-cue').hidden = true; setWord(''); $('#tray').classList.remove('live');
  s.st.forEach(el => el.classList.remove('glide'));
  setTimeout(hideHand, 170);
  cue('throw', .7);
  if (reduce()) { await wait(120); if (serial === epoch) { settledScene(result); if (out) cue('nakbang'); else { thud(); cue('landing', .5); } } return; }
  const g = 9.81, v0 = 2.5 + strength * 1.4;
  const P = end.map((p, i) => {
    const vel = v0 * p.velocity, dur = 2 * vel / g, face = result.faces?.[i] ? 0 : 180, dir = p.turns > 0 ? 1 : -1;
    return { ...p, vel, dur, sx: from.x + (i - 1.5) * .025, sy: from.y + (i % 2) * .012, ex: out ? .5 + (p.x - .5) * 1.8 : p.x, ey: out ? -.45 - p.offset * 3 : p.y,
      spinEnd: face + dir * 360 * (1 + p.spin), aStart: -10 + i * 6, aEnd: p.angle + 180 * p.turns, landed: false, bounced: false };
  });
  const last = Math.max(...P.map(p => p.offset + p.dur)) * 1.5 + .25;
  const start = performance.now(); let clacked = false, landedAny = false;
  const ease = t => 1 - Math.pow(1 - t, 3);
  await new Promise(resolve => {
    function frame(now) {
      if (serial !== epoch) { resolve(); return; }
      const t = (now - start) / 1000;
      if (!clacked && t > P[0].dur * .45) { clacked = true; cue('clack', .55); }
      P.forEach((p, i) => {
        const time = Math.max(0, t - p.offset), k = Math.min(1, time / p.dur), rem = Math.max(0, time - p.dur);
        let z, spin, tilt, x, y, a;
        if (time <= p.dur) {      // 날아감: 높이 = v·t − g·t²/2 · 긴 축으로 구르고 앞뒤로 흔들림
          z = Math.max(0, p.vel * time - g * time * time / 2) * .5;
          spin = p.spinEnd * ease(k); tilt = Math.sin(k * Math.PI) * 38 * (i % 2 ? 1 : -1);
          x = p.sx + (p.ex - p.sx) * k; y = p.sy + (p.ey - p.sy) * k; a = p.aStart + (p.aEnd - p.aStart) * ease(k);
        } else {                  // 튐: 두 번 작게 · 조금 미끄러지며 자리를 잡음
          const b1 = p.dur * .26, b2 = p.dur * .1;
          if (!p.landed) { p.landed = true; if (!out) { thud(); if (!landedAny) { landedAny = true; cue('landing', .45); } } }
          let bz = 0, wob = 0;
          if (rem < b1) { const u = rem; bz = Math.max(0, (p.vel * .26) * u - g * u * u / 2); wob = Math.sin(rem / b1 * Math.PI) * 26 * (i % 2 ? 1 : -1); }
          else if (rem < b1 + b2) { if (!p.bounced) { p.bounced = true; if (!out) wood(1900 + i * 120, .28, .05); } const u = rem - b1; bz = Math.max(0, (p.vel * .1) * u - g * u * u / 2); wob = Math.sin(u / b2 * Math.PI) * 9; }
          z = bz * .5; spin = p.spinEnd + wob; tilt = wob * .4;
          const slide = Math.min(1, rem / .25);
          x = p.ex + (out ? 0 : (1 - slide) * .012 * (i - 1.5)); y = p.ey; a = p.aEnd + (1 - slide) * 6 * (i % 2 ? 1 : -1);
        }
        put(i, x, y, z, a, spin, tilt, true);
      });
      if (t < last) requestAnimationFrame(frame);
      else { if (out) cue('nakbang'); settledScene(result); resolve(); }
    }
    requestAnimationFrame(frame);
  });
}
function burst(node, color) {
  const b = document.createElement('i'); b.className = 'burst'; b.setAttribute('style', at(node) + ';--c:' + color);
  $('#board').appendChild(b); setTimeout(() => b.remove(), 600);
}
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
async function animateMove(next, serial) {
  const m = next.last.move; if (!m) return;
  const i = next.players.findIndex(p => p.id === m.playerId), p = next.players[i];
  const layer = $('#piece-layer'), sel = m.from === 'reserve' ? '.pc[data-owner="' + CSS.escape(String(p.id)) + '"][data-tok="' + m.tokenIds[0] + '"]' : '.pc[data-owner="' + CSS.escape(String(p.id)) + '"][data-origin="' + CSS.escape(m.from) + '"]';
  const src = layer.querySelector(sel);
  const start = src ? [src.style.left, src.style.top] : [NODES.home.x + '%', NODES.home.y + '%'];
  if (src) src.classList.add('gone');
  const landing = dropMove === m.id ? dropLand : null; dropMove = null;
  const actorHTML = at => '<div class="pc moving" style="left:' + at[0] + ';top:' + at[1] + ';--team:' + COLORS[i] + '"><i class="base"></i>' + img(petAt(next.players, i)) + (m.tokenIds.length > 1 ? '<span class="n">' + m.tokenIds.length + '</span>' : '') + '</div>';
  let actor;
  if (landing) {      // 끌어 놓은 말: 내려앉는 모습 그대로 판 위의 말로 바뀜
    await landing.done;
    if (dropLand === landing) dropLand = null;
    landing.el.remove();
    if (serial !== epoch) return;
    layer.insertAdjacentHTML('beforeend', actorHTML([NODES[m.to].x + '%', NODES[m.to].y + '%'])); actor = layer.lastElementChild;
    cue('move', .42);
  } else {
    layer.insertAdjacentHTML('beforeend', actorHTML(start)); actor = layer.lastElementChild;
    await wait(24);
    for (const node of (reduce() ? [m.to] : m.path)) {      // 한 칸씩 콩콩
      if (serial !== epoch) return;
      actor.style.left = NODES[node].x + '%'; actor.style.top = NODES[node].y + '%'; replay(actor, 'hop'); cue('move', .34); await wait(200);
    }
  }
  if (serial !== epoch) return;
  replay(actor, 'settle');      // 착
  if (m.finished) { cue('finish'); burst('home', '#F5B81C'); }
  else if (m.captured.length) { cue('capture'); burst(m.to, '#e0785c'); }
  else if (m.stacked.length) { cue('stack'); burst(m.to, COLORS[i]); }
  await wait(200);
}

/* ── 제한 시간 20초 (LingoPet 282): 던지기·말 놓기 각각. 시간이 다 되면 알아서 던지거나 말을 옮김 ── */
const TURN_MS = 20000, RING = 113.1;
const clock = { key: '', end: 0, iv: 0, tick: 0 };
/* 288: 친구 차례가 그대로면 서버에 '대신 두기'를 부탁 (297: 자동 두기)
   · 나갔거나 연결이 끊긴 사람(10초 넘게 접속 없음)은 서버가 자동 두기로 바꿈 → 그 뒤로는 1초 남짓마다 똑똑하게 대신 둠
   · 접속은 돼 있는데 가만있는 사람은 40초가 지났을 때만 한 번 · 돌아오면(앱을 다시 보면) 자동 두기가 풀림 */
const idle = { key: '', at: 0, iv: 0, asking: false };
function waitSync() {
  const s = shown, key = mode === 'online' && s && s.phase !== 'over' && snapshot?.self?.id && s.players[s.turn]?.id !== snapshot.self.id ? roomKey + ':' + s.revision : '';
  if (key === idle.key) return;
  idle.key = key; idle.at = performance.now(); clearInterval(idle.iv);
  if (!key) return;
  idle.iv = setInterval(() => {
    if (idle.key !== key) { clearInterval(idle.iv); return; }
    const auto = (s.auto || []).includes(s.players[s.turn]?.id), wait = auto ? 1300 : 11000;
    if (document.hidden || !snapshot?.connected || busy || requesting || idle.asking || !net?.nudge || performance.now() - idle.at < wait) return;
    idle.asking = true; idle.at = performance.now() - wait + (auto ? 1500 : 4000);      // 안 되면 조금 뒤 다시
    net.nudge().catch(() => {}).finally(() => { idle.asking = false; });
  }, 1000);
}
function clockSync() {
  waitSync();
  const cur = shown && shown.players[shown.turn], theirs = !!cur && mode === 'online' && !!snapshot?.self?.id && cur.id !== snapshot.self.id && !(shown.auto || []).includes(cur.id);      // 친구 차례에도 같은 시계 (서버가 대신 두는 사람은 제외)
  const live = shown && (myTurn() || theirs) && !busy && !requesting && (shown.phase === 'roll' || shown.phase === 'move');
  const key = live ? roomKey + ':' + shown.revision + ':' + shown.phase : '';
  if (key === clock.key) return;
  clock.key = key; clearInterval(clock.iv);
  const el = $('#turn-clock');
  if (!key) { el.toggleAttribute('hidden', true); el.classList.remove('hurry'); return; }
  clock.end = performance.now() + TURN_MS; clock.tick = 6; el.toggleAttribute('hidden', false); paintClock();
  clock.iv = setInterval(paintClock, 100);
}
function paintClock() {
  if (rulesOpen && myTurn()) clock.end += 100;      // 규칙을 보는 동안은 시간이 멈춤 (내 차례만)
  const left = clock.end - performance.now(), el = $('#turn-clock');
  el.querySelector('.run').style.strokeDashoffset = (RING * Math.min(1, Math.max(0, 1 - left / TURN_MS))).toFixed(2);
  el.classList.toggle('hurry', left <= 5000);
  const sec = Math.ceil(left / 1000);
  if (left > 0 && sec <= 5 && sec < clock.tick) { clock.tick = sec; if (myTurn()) try { wood(2600, .16, .03); } catch { /* 무시 */ } }      // 마지막 5초 똑딱 (내 차례만)
  if (left <= 0) { clearInterval(clock.iv); timeUp(clock.key); }
}
function timeUp(key) {
  if (key !== clock.key || !shown || !myTurn()) return;
  if (busy || requesting || dropLand) { setTimeout(() => timeUp(key), 300); return; }
  if (drag) endDrag(null, true);
  selOrigin = null;
  if (shown.phase === 'roll') { if (hold) { hold = null; hideHand(); } throwFrom = null; doThrow(.3 + Math.random() * .35); }
  else if (shown.phase === 'move') { const ms = activeMoves(); if (ms.length) { const b = bestMove(shown); doMove(ms.some(m => m.id === b) ? b : ms[0].id, false); } }      // 297: 시간이 다 되면 가장 좋은 수로
}

/* ── 그리기 ── */
function render() {
  drawBoard(); drawPieces(); drawTargets(selOrigin && activeMoves().some(m => m.from === selOrigin) ? selOrigin : null); drawMat(); drawSheet(); drawInvite(); clockSync(); reactSync();
}
function sheet(html, cls = '') { const s = $('#sheet'); s.className = 'sheet' + (cls ? ' ' + cls : ''); s.innerHTML = html; s.hidden = !html; }
function drawSheet() {
  if (shown?.phase === 'over') { if (sheetView !== 'result' || !$('#sheet').innerHTML) resultSheet(); return; }
  if (shown) { sheetView = ''; sheet(''); return; }
  if (sheetView === 'pick') return;
  if (mode === 'online') { lobbySheet(); return; }
  sheetView = 'setup';
  sheet('<div class="ask-box"><h1 class="ask-title" aria-label="윷놀이 한 판?"><span class="l1">윷놀이</span><span class="l2">한 판?</span></h1><div class="ask-row">'
    + (onlineReady() ? '<button class="ask-btn ask-fr" type="button" id="ask-friend" aria-label="친구와 하기">' + IC.team + '</button>' : '')
    + '<button class="ask-btn ask-ai" type="button" id="ask-ai" aria-label="AI와 하기">' + IC.ai + '</button></div></div>', 'center');      // 301: 고스톱과 같은 시작 화면 (왼쪽 친구 · 오른쪽 AI)
}
function pickSheet(slot) {
  sheetView = 'pick'; pickSlot = slot;
  const cur = chosen[slot];
  sheet('<div class="grid">' + roster.map(p => '<button class="opt" type="button" data-pet="' + esc(p.id) + '" aria-pressed="' + (p.id === cur) + '" aria-label="' + esc(p.name) + '">' + img(p.id) + '</button>').join('') + '</div>');
}
function lobbySheet() {
  sheetView = 'lobby';
  if (!snapshot?.connected) { sheet('<div class="row"><button class="small" type="button" id="to-local" aria-label="한 기기에서">' + IC.back + '</button><button class="go" type="button" id="connect" aria-label="연결">' + IC.friends + '</button></div>'); return; }
  const room = snapshot.room, self = snapshot.self, isHost = !room || room.hostId === self.id;
  const members = room?.members || [self], pending = room?.pending || [];
  const friends = [...(snapshot.friends || [])].sort((a, b) => Number(b.online) - Number(a.online));
  const rows = friends.map(f => {
    const isMember = members.some(p => p.id === f.id), invited = pending.includes(f.id), can = isHost && !isMember && f.online && !invited && members.length + pending.length < 4;
    return '<div class="fr">' + img(f.pet) + '<b>' + esc(f.name) + '</b><i class="' + (f.online ? 'on' : '') + '"></i><button type="button" class="inv" data-id="' + esc(f.id) + '" ' + (can ? '' : 'disabled') + ' aria-label="초대">' + (isMember || invited ? IC.ok : IC.invite) + '</button></div>';
  }).join('');
  sheet('<div class="row">' + members.map((p, i) => '<span class="pick" style="--team:' + COLORS[i] + '">' + img(petAt(members, i)) + (room && p.id === room.hostId ? '<i class="host"></i>' : '') + '</span>').join('') + '</div>'
    + '<div class="friends">' + rows + '</div>'
    + '<div class="row"><button class="small" type="button" id="' + (room ? 'leave-room' : 'to-local') + '" aria-label="나가기">' + IC.back + '</button>' + (room && isHost ? '<button class="go" type="button" id="start-net" ' + (members.length < 2 ? 'disabled' : '') + ' aria-label="시작">' + IC.play + '</button>' : '') + '</div>');
}
const PRIZE = (r, n) => (r === 0 ? 100 : r === 1 && n >= 3 ? 50 : r >= 2 ? 10 : 0);      // 291: 1등 100 · 2등 50(셋 이상) · 301: 3·4등 10
function rankPop(i, r, c) {      // 291: 등수가 정해지면 잠깐 (게임은 계속)
  const el = document.createElement('div'); el.className = 'rank-pop'; el.style.setProperty('--c', COLORS[i]);
  el.innerHTML = '<b>' + (r + 1) + '</b>' + img(petAt(shown.players, i)) + (c ? '<em class="coin"><i></i>+' + c + '</em>' : '');
  document.body.appendChild(el); setTimeout(() => el.remove(), 2400);
}
function resultSheet() {
  sheetView = 'result';
  const winner = shown.players.find(p => p.id === shown.winner), wi = shown.players.indexOf(winner), me = snapshot?.self?.id;
  const ranks = shown.ranks?.length ? shown.ranks : [shown.winner], n = shown.players.length, mine = ranks.indexOf(me);
  const won = (mode === 'local' && (!aiMode || winner.id === 'p1')) || winner.id === me, art = '<img class="result-art" src="./assets/' + (won || mine === 1 && n >= 3 ? 'victory' : 'defeat') + '.webp" alt="">';
  const again = '<div class="row"><button class="go" type="button" id="new-game" aria-label="다시">' + IC.again + '</button></div>';
  if (n >= 3 && ranks.length === n && !aiMode) {      // 291: 등수 (1·2·3·4) — 내 줄은 표시, 받은 코인
    sheet('<div>' + art + '<ol class="ranks">' + ranks.map((id, r) => {
      const i = shown.players.findIndex(p => p.id === id), c = mode === 'online' ? PRIZE(r, n) : 0;
      return '<li class="' + (id === me ? 'me' : '') + '" style="--c:' + COLORS[i] + '"><b>' + (r + 1) + '</b><img src="' + esc(pet(petAt(shown.players, i)).src) + '" alt=""><span>' + esc(shown.players[i].name || '') + '</span>' + (c ? '<em class="coin"><i></i>+' + c + '</em>' : '') + '</li>';
    }).join('') + '</ol>' + again + '</div>', 'center');
    return;
  }
  sheet('<div>' + art
    + '<img class="result-pet" src="' + esc(pet(petAt(shown.players, wi)).src) + '" alt="" style="filter:drop-shadow(0 0 0 ' + COLORS[wi] + ')">'
    + (mode === 'online' ? '<p class="coin">' + (won ? '<i></i>+100' : esc(winner.name)) + '</p>' : '')
    + (aiMode && aiCoins ? '<p class="coin"><i></i>+' + aiCoins + '</p>' : '')
    + again + '</div>', 'center');
}
function drawInvite() {
  const item = snapshot?.invites?.[0], old = $('.invite');
  if (!item || shown) { if (old) old.remove(); return; }
  if (old && old.dataset.id === item.id) return; if (old) old.remove();
  const el = document.createElement('div'); el.className = 'invite'; el.dataset.id = item.id;
  const from = (snapshot.friends || []).find(f => f.id === item.fromId);
  el.innerHTML = (from ? img(from.pet) : '') + '<b>' + esc(item.fromName) + '</b><button class="small" type="button" data-yes aria-label="수락">' + IC.ok + '</button><button class="small" type="button" data-no aria-label="거절">' + IC.no + '</button>';
  el.querySelector('[data-yes]').onclick = () => action(() => net.respond(item.id, true));
  el.querySelector('[data-no]').onclick = () => action(() => net.respond(item.id, false));
  document.body.appendChild(el);
}
$('#sheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.count) { playerCount = Number(b.dataset.count); render(); return; }
  if (b.dataset.pick !== undefined) { pickSheet(Number(b.dataset.pick)); return; }
  if (b.dataset.pet) { chosen[pickSlot] = b.dataset.pet; sheetView = ''; render(); return; }
  if (b.id === 'start-local') { startLocal(); return; }
  if (b.id === 'to-ai' || b.id === 'ask-ai') { startLocal(true); return; }
  if (b.id === 'to-online' || b.id === 'ask-friend') { mode = 'online'; render(); action(connectOnline); return; }
  if (b.id === 'to-local') { if (snapshot?.room) return; mode = 'local'; render(); return; }
  if (b.id === 'connect') { action(connectOnline); return; }
  if (b.classList.contains('inv')) { action(() => net.invite(b.dataset.id)); return; }
  if (b.id === 'start-net') { action(() => net.start()); return; }
  if (b.id === 'leave-room') { action(() => net.leave()); return; }
  if (b.id === 'new-game') { if (aiMode && mode === 'local') { startLocal(true); return; } action(async () => { if (mode === 'online') await net.leave(); resetScene(); render(); }); }      // AI와 하기: 바로 한 판 더
});

/* ── 시작 연출: 3·2·1 → 순서 룰렛(프로필이 나란히 · 딩딩딩딩 두 바퀴 돌다 '띵!' = 첫 사람) → 나머지 2·3·4번 ──
   순서는 서버가 정한 그대로 (첫 사람 = state.turn · 그 뒤 = 판에 놓인 차례) — 어느 화면에서나 같음 */
const intro = { el: null, skip: false };
function clearIntro() { if (intro.el) { intro.el.remove(); intro.el = null; } }
async function introRun(state, serial) {
  const ps = state.players, n = ps.length, first = state.turn, look = petsOf(ps), fast = reduce();
  const ok = () => serial === epoch && intro.el;
  const nap = ms => intro.skip ? Promise.resolve() : wait(ms);
  const ding = (...a) => { if (!intro.skip) bell(...a); };
  clearIntro(); intro.skip = false;
  const el = document.createElement('div'); el.className = 'intro';
  el.innerHTML = '<b class="cd" aria-hidden="true"></b><div class="roul">' + ps.map((p, i) => '<div class="rp" style="--c:' + COLORS[i] + '"><i class="ord"></i><img src="' + esc(pet(look[i]).src) + '" alt="" draggable="false">' + (mode === 'online' ? '<span>' + esc(p.name || '') + '</span>' : '') + '</div>').join('') + '</div>';
  el.addEventListener('pointerdown', () => { intro.skip = true; });
  document.body.appendChild(el); intro.el = el;
  const cards = [...el.querySelectorAll('.rp')], cd = el.querySelector('.cd'), ord = i => cards[i].querySelector('.ord');
  const order = k => { const i = (first + k) % n; cards[i].classList.add('set'); const o = ord(i); o.textContent = k + 1; o.classList.add('on'); };
  if (!fast) {
    for (const num of [3, 2, 1]) {      // 3 · 2 · 1
      if (!ok()) return;
      cd.textContent = num; cd.classList.remove('pop'); void cd.offsetWidth; cd.classList.add('pop'); ding(num === 1 ? 880 : 620, .15, .28);
      await nap(780);
    }
    if (!ok()) return;
    cd.textContent = '';
    const laps = Math.max(2, Math.ceil(8 / n)), total = laps * n + first;      // 보통 두 바퀴 (둘이 할 땐 너무 짧아서 여덟 칸 이상)
    let at = -1;
    for (let k = 0; k <= total; k++) {      // 딩딩딩딩… 점점 느려짐
      if (!ok()) return;
      const i = k % n; if (at >= 0) cards[at].classList.remove('hot'); cards[i].classList.add('hot'); at = i;
      if (k < total) { ding(700 + (k % n) * 70, .13, .16); await nap(80 + 250 * Math.pow(k / total, 3)); }
    }
    if (!ok()) return;
    cards[first].classList.remove('hot'); cards[first].classList.add('win'); ding(1320, .3, .95); ding(1980, .1, .8);      // 띵!
    try { navigator.vibrate?.(14); } catch { /* 무시 */ }
    order(0); await nap(650);
    for (let k = 1; k < n; k++) { if (!ok()) return; order(k); ding(980, .12, .22); await nap(420); }      // 2 · 3 · 4
    await nap(900);
  } else {
    cards[first].classList.add('win'); for (let k = 0; k < n; k++) order(k);
    await wait(1200);
  }
  if (!ok()) return;
  el.classList.add('out'); await wait(fast ? 0 : 300);
  if (intro.el === el) clearIntro();
}

/* ── 반응 (킬킬·아놔·대박·ㄷㄷ·제발·빨리): 누르면 같은 판 친구 화면 오른쪽 아래에 작은 말풍선이 팟 (소리는 살짝 작게) ──
   서버를 거치지 않고 실시간 방송으로 · 받는 쪽은 방 식구가 보낸 것만, 정해진 여섯 가지 말만 보여 줌
   · 한 차례(턴)에 5번까지 연타 · 내가 보낸 것도 내 화면에 바로 뜸 (보내졌는지 확인) */
const REACTS = { kk: '킬킬', an: '아놔', db: '대박', dd: 'ㄷㄷ', jb: '제발', bl: '빨리' };
const REACT_MAX = 5;
let reactCh = null, reactRoom = '', reactTurnIdx = -2, reactTurnNo = 0, reactLeft = REACT_MAX, reactSoundAt = 0;
const reactSeen = new Map();      // 보낸 사람 → { no: 차례 번호, n: 이번 차례에 받은 수 }
function reactSound(k) {      // 작고 짧은 소리 — 연타할 때는 한 음만 (킬킬 = 도도 · 아놔 = 내려옴 · 대박 = 올라감 · ㄷㄷ = 떨림 · 제발 = 간절 · 빨리 = 재촉)
  const t = performance.now(), quick = t - reactSoundAt < 260; reactSoundAt = t;
  const seq = { kk: [[880, 0], [1100, .06]], an: [[520, 0], [380, .08]], db: [[600, 0], [820, .06], [1180, .12]], dd: [[700, 0], [640, .045], [700, .09], [640, .135]], jb: [[500, 0], [560, .1]], bl: [[700, 0], [900, .04], [1150, .08]] }[k] || [[880, 0]];
  for (const [f, d] of quick ? seq.slice(0, 1) : seq) setTimeout(() => bell(f, .06, .12), d * 1000);
}
function showReact(msg, mine = false) {      // mine = 내가 보낸 것도 내 화면에 (보내졌는지 확인)
  const room = snapshot?.room, from = msg && typeof msg.from === 'string' ? msg.from : '', k = msg?.k;
  if (!room?.state || !REACTS[k] || (from === snapshot?.self?.id && !mine)) return;
  const i = room.state.players.findIndex(p => p.id === from); if (i < 0) return;
  if (!mine) {      // 받는 쪽 안전장치: 한 사람이 한 차례에 보낼 수 있는 수(두 배까지는 차례가 바뀌는 시간차로 봐줌)
    const r = reactSeen.get(from) || { no: reactTurnNo, n: 0 }; if (r.no !== reactTurnNo) { r.no = reactTurnNo; r.n = 0; }
    if (++r.n > REACT_MAX * 2) return; reactSeen.set(from, r);
  }
  const box = $('#bubs'); while (box.children.length >= 6) box.firstElementChild.remove();
  const el = document.createElement('div'); el.className = 'bub k-' + k; el.style.setProperty('--c', COLORS[i]);
  el.innerHTML = img(petAt(room.state.players, i)) + '<b>' + REACTS[k] + '</b>';
  box.appendChild(el); setTimeout(() => el.remove(), 1700);
  reactSound(k);
}
function paintReact() { $('#react').classList.toggle('spent', reactLeft <= 0); }
function reactSync() {
  const ti = shown && shown.phase !== 'over' ? shown.turn : -1;
  if (ti !== reactTurnIdx) { reactTurnIdx = ti; reactTurnNo++; reactLeft = REACT_MAX; paintReact(); }      // 차례가 바뀌면 5번 다시
  const want = mode === 'online' && !!host?.channel && !!snapshot?.connected && !!snapshot.room?.state ? snapshot.room.id : '';
  $('#react').hidden = !want;
  if (want === reactRoom) return;
  const old = reactCh; reactCh = null; reactRoom = want; if (old) { try { host.dropChannel?.(old); } catch { /* 무시 */ } }
  if (!want) { $('#bubs').innerHTML = ''; return; }
  (async () => {
    try {
      const ch = await host.channel('yut-react:' + want, { config: { broadcast: { self: false } } });
      if (reactRoom !== want) { try { host.dropChannel?.(ch); } catch { /* 무시 */ } return; }
      ch.on('broadcast', { event: 'r' }, ({ payload }) => showReact(payload)); ch.subscribe(); reactCh = ch;
    } catch { /* 반응만 안 됨 */ }
  })();
}
function fireReact(b) {
  if (!b || !reactCh || !snapshot?.self?.id) return;
  if (reactLeft <= 0) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; }      // 이번 차례 5번을 다 씀 — 단추가 살짝 흔들림
  reactLeft--; paintReact(); unlockAudio();
  b.classList.remove('sent'); void b.offsetWidth; b.classList.add('sent');
  const payload = { k: b.dataset.k, from: snapshot.self.id };
  reactCh.send({ type: 'broadcast', event: 'r', payload }).catch(() => {});
  showReact(payload, true);      // 내 말풍선도 내 화면에 바로
  try { navigator.vibrate?.(8); } catch { /* 지원 안 함 */ }
}
$('#react').addEventListener('pointerdown', e => { const b = e.target.closest('button[data-k]'); if (b) { e.preventDefault(); fireReact(b); } });      // 손가락이 닿는 순간 (연타가 빠르게)
$('#react').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b && e.detail === 0) fireReact(b); });      // 키보드
window.__yutDispose = () => { const c = reactCh; reactCh = null; reactRoom = ''; if (c) { try { host?.dropChannel?.(c); } catch { /* 무시 */ } } };
window.addEventListener('pagehide', () => window.__yutDispose());

/* ── 상태 흐름 (던지기 애니메이션 → 이동 애니메이션 → 다음 상태) ── */
function resetScene() { clearIntro(); aiMode = false; aiCoins = 0; clearInterval(aiIv); clearDrop(); clock.key = ''; clearInterval(clock.iv); idle.key = ''; clearInterval(idle.iv); epoch++; transition = Promise.resolve(); lastRev = -1; roomKey = ''; busy = false; lastRoll = null; shown = null; localState = null; selOrigin = null; dropMove = null; hold = null; rest = null; setWord(''); }
function enqueueState(next, key, strength = 0.52, persistentThrow = null) {
  if (!next) return;
  if (roomKey !== key) {
    resetScene(); roomKey = key; lastRev = next.revision; shown = next;
    lastRoll = visualThrow(next.pending || persistentThrow?.result, persistentThrow?.revision ?? next.revision, persistentThrow?.playerId ?? next.last?.playerId);
    if (next.revision === 0 && next.last?.type === 'start' && next.phase === 'roll') {      // 새 판의 시작: 3·2·1 → 순서 룰렛 (판이 이어지는 중간에 들어오면 건너뜀)
      const serial = epoch; busy = true;
      transition = introRun(next, serial).catch(() => {}).finally(() => { if (serial === epoch) { busy = false; render(); } });
    }
    render(); return;
  }
  if (next.revision <= lastRev) return;
  lastRev = next.revision; const serial = epoch;
  transition = transition.then(async () => {
    if (serial !== epoch) return;
    const prev = shown; busy = true; selOrigin = null; render();
    const last = next.last;
    if ((last.type === 'roll' || last.type === 'pass') && last.result) {
      lastRoll = visualThrow(last.result, next.revision, last.playerId); await animateThrow(lastRoll, strength, serial);
      if (serial !== epoch) return;
      setWord(RESULT_NAMES[last.result.kind], true);
      if (last.result.kind === 'backdo') cue('backdo'); if (last.reason === 'no_move') cue('no-move');
      if (last.type === 'pass') await wait(reduce() ? 120 : 1100);
    } else if (last.type === 'move') {
      lastRoll = visualThrow(last.result, next.revision - 1, last.playerId);
      if (persistentThrow && prev?.revision < persistentThrow.revision && prev?.revision + 1 === persistentThrow.revision) {
        await animateThrow(visualThrow(persistentThrow.result, persistentThrow.revision, persistentThrow.playerId), persistentThrow.strength, serial);
        if (serial !== epoch) return;
      }
      await animateMove(next, serial);
      setWord('');
    }
    if (serial !== epoch) return;
    if (aiMode && next.phase === 'over' && next.winner === 'p1' && !aiCoins) aiCoins = Math.max(0, Number(host?.reward?.('yut-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), AI_PRIZE)) || 0);      // AI를 이기면 50코인 (하루 10번까지)
    shown = next; busy = false; if (next.phase !== 'move') setWord(''); render();
    if (next.phase === 'over') cue((mode === 'local' && (!aiMode || next.winner === 'p1')) || next.winner === snapshot?.self?.id ? 'victory' : 'defeat');
    else if ((next.ranks?.length || 0) > (prev?.ranks?.length || 0)) {      // 291: 누가 다 들어옴 → 등수 알림, 나머지는 계속
      const r = next.ranks.length - 1, id = next.ranks[r], i = next.players.findIndex(p => p.id === id), c = mode === 'online' ? PRIZE(r, next.players.length) : 0;
      cue(mode === 'online' && id === snapshot?.self?.id ? 'victory' : 'finish');
      rankPop(i, r, c);
    }
  }).catch(err => { if (serial === epoch) { busy = false; shown = next; render(); } console.error(err); });
}
async function action(work) {
  if (requesting) return; requesting = true; flash('');
  if (shown) $('#tray').classList.remove('live');
  try { await work(); } catch (e) { flash(e?.message || '다시 해 주세요.'); }
  finally { requesting = false; if (!busy) render(); }
}
function doThrow(power, byAI = false) {
  if (!shown || shown.phase !== 'roll' || !(myTurn() || (byAI && aiTurn())) || busy || requesting) return;
  unlockAudio(); const strength = Math.min(1, Math.max(0, power));
  action(async () => {
    if (mode === 'online') { await net.roll(strength); return; }
    const next = roll(localState, throwFromStrength(strength)); localState = next; enqueueState(next, 'local', strength); await transition;
  });
}
function clearDrop() { if (dropLand) { dropLand.el.remove(); dropLand = null; } }
function doMove(id, dropped, byAI = false) {
  if (!(byAI && aiTurn() && shown.phase === 'move' && !busy && !requesting ? legalMoves(shown) : activeMoves()).some(m => m.id === id)) { clearDrop(); render(); return; }
  if (dropped) dropMove = id;
  drawTargets(null);
  let failed = false;
  action(async () => {
    try {
      if (mode === 'online') { await net.move(id); return; }
      const next = move(localState, id); localState = next; enqueueState(next, 'local'); await transition;
    } catch (e) { failed = true; throw e; }
  }).then(() => { if (failed) { dropMove = null; clearDrop(); render(); } });
}
/* ── 온라인 ── */
let resuming = false;
function incoming(next) {
  const previous = snapshot; snapshot = next;
  if (mode !== 'online') { drawInvite(); return; }
  if (previous?.connected && !next.connected && shown) { flash('연결 중…'); if (!busy) render(); return; }      // 288: 끊기면 방석·시계를 멈추고
  const invites = (next.invites || []).map(inv => inv.id).join(',');
  if (invites && invites !== lastInviteKey) cue('invite'); lastInviteKey = invites;
  const room = next.room;
  if (room?.state && (room.state.auto || []).includes(next.self?.id) && !document.hidden && !resuming && net?.resume) { resuming = true; net.resume().catch(() => {}).finally(() => { setTimeout(() => { resuming = false; }, 3000); }); }      // 297: 돌아왔으면 자동 두기를 풀고 내가 둠
  if (room?.state) { enqueueState(room.state, room.id, room.lastThrow?.strength ?? .52, room.lastThrow); if (previous && !previous.connected && !busy) render(); else drawInvite(); return; }      // 288: 다시 이어지면 방석·시계를 다시 켬
  const ended = !!shown;
  if (ended) resetScene();
  if (ended || !previous || JSON.stringify([next.self, next.friends, next.invites, next.room, next.connected]) !== JSON.stringify([previous.self, previous.friends, previous.invites, previous.room, previous.connected])) render();
}
async function connectOnline() {
  if (hostMode && (!host || !await host.authenticated())) { flash('로그인이 필요해요.'); mode = 'local'; render(); return; }
  const profile = hostMode ? await host.getProfile() : { name: readSetting('name', '친구'), pet: chosen[0] };
  net ??= createNetwork({ base: host?.apiBase ?? '/api/yut', getToken: host ? () => host.getToken() : undefined, onChange: incoming, onError: err => flash(err.message) });
  await net.connect(profile); render();
}
function ask(onYes) {
  const el = document.createElement('div'); el.className = 'ask';
  el.innerHTML = '<div><button class="small" type="button" data-no aria-label="계속">' + IC.no + '</button><button class="go" type="button" data-yes aria-label="나가기">' + IC.ok + '</button></div>';
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-no]')) el.remove(); else if (e.target.closest('[data-yes]')) { el.remove(); onYes(); } });
  document.body.appendChild(el);
}
async function leaveAll() {
  if (net && (snapshot?.room?.status === 'playing' || snapshot?.room?.status === 'finished')) await net.leave().catch(() => {});      // 292: 끝난 판에서도 나감 (다시 열 때 지난 판이 뜨지 않게)
  if (net) await Promise.resolve(net.disconnect()).catch(() => {});
  if (host?.close) host.close(); else history.back();
}
/* 링고펫 279: 뒤로 = '게임 종료' 단추 → 누르면 게임을 끝내고 Play Games 목록으로 (바깥을 누르면 계속) */
const playTap = () => { try { tickWood(); } catch { /* 무시 */ } };
function quitAsk() {
  if (document.querySelector('.ask')) return;
  const el = document.createElement('div'); el.className = 'ask quit';
  el.innerHTML = '<div><button class="quit-go" type="button" data-yes>게임 종료</button><button class="small" type="button" data-no aria-label="계속">' + IC.no + '</button></div>';
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-no]')) { el.remove(); playTap(); } else if (e.target.closest('[data-yes]')) { el.remove(); playTap(); action(leaveAll); } });
  document.body.appendChild(el); el.querySelector('[data-yes]').focus();
}
/* 링고펫 282: 규칙 — ? 단추 → 그림과 한 줄씩 (닫기: 바깥 · × · 뒤로) */
const STK = { F: './assets/stick-flat.webp', R: './assets/stick-round.webp', B: './assets/stick-back.webp' };
const sticks = faces => '<span class="rl-pic">' + [...faces].map(f => '<img src="' + STK[f] + '" alt="" draggable="false">').join('') + '</span>';
const miniBoard = inner => '<span class="rl-pic"><svg viewBox="0 0 60 60" aria-hidden="true"><rect x="8" y="8" width="44" height="44" rx="5" fill="#f6ecd6" stroke="#d6c29b" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M8 8 52 52M52 8 8 52" stroke="#dccaa5" stroke-width="1.4" stroke-dasharray="3 3"/>'
  + [[8, 8], [52, 8], [8, 52], [52, 52], [30, 30]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#c98b5d"/>').join('') + inner + '</svg></span>';
const PIECE = (x, y, c = '#e0785c') => '<circle cx="' + x + '" cy="' + y + '" r="5.6" fill="' + c + '" stroke="#fff" stroke-width="1.6"/>';
const ARROW = (d, c = '#3f8a5f') => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#rlA)"/>';
const DEFS = '<defs><marker id="rlA" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10z" fill="#3f8a5f"/></marker></defs>';
const STAR = (x, y) => '<path transform="translate(' + x + ' ' + y + ') scale(.55)" d="M0-10 3 -3 10-3 4.5 1.5 6.5 9 0 4.5-6.5 9-4.5 1.5-10-3-3-3z" fill="#F5B81C" stroke="#d49a12" stroke-width="1"/>';
const RULES = [
  [sticks('FRRR'), '도', '1 step'],
  [sticks('FFRR'), '개', '2 steps'],
  [sticks('FFFR'), '걸', '3 steps'],
  [sticks('FFFF'), '윷', '4 steps <em>+ one more throw</em>'],
  [sticks('RRRR'), '모', '5 steps <em>+ one more throw</em>'],
  [sticks('BRRR'), '빽도', '1 step back'],
  ['<span class="rl-pic"><svg viewBox="0 0 60 60" aria-hidden="true">' + DEFS + PIECE(42, 40, '#6d8fc9') + ARROW('M12 40Q24 18 36 34') + PIECE(12, 40) + '<path d="M42 22l3-6M48 28l6-2M36 20l-2-6" stroke="#F5B81C" stroke-width="2.2" stroke-linecap="round"/></svg></span>', 'Catch', '<em>one more throw</em>'],
  [miniBoard(DEFS + STAR(52, 52) + PIECE(52, 38) + ARROW('M57 40Q60 48 55 50')), '도 → 빽도', 'Finish right away'],
  [miniBoard(DEFS + PIECE(52, 8) + ARROW('M48 12 35 25')), 'Corner', 'Take the shortcut'],
  [miniBoard(DEFS + STAR(52, 52) + PIECE(52, 30) + ARROW('M57 33V46')), 'Finish', 'Land exactly'],
];
let rulesOpen = false;
function showRules() {
  if (document.querySelector('.ask')) return;
  const el = document.createElement('div'); el.className = 'ask rules';
  el.innerHTML = '<div role="dialog" aria-label="윷놀이 규칙"><button class="rl-x" type="button" data-no aria-label="닫기">' + IC.no + '</button>'
    + RULES.map(([pic, name, txt], i) => '<p class="rl-row" style="--i:' + i + '">' + pic + '<b>' + name + '</b><span>' + txt + '</span></p>').join('') + '</div>';
  rulesOpen = true;
  const close = () => { el.remove(); rulesOpen = false; playTap(); };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-no]')) close(); });
  new MutationObserver((m, o) => { if (!el.isConnected) { rulesOpen = false; o.disconnect(); } }).observe(document.body, { childList: true });
  document.body.appendChild(el);
}
$('#help').onclick = () => { playTap(); showRules(); };
function goBack() {
  const open = document.querySelector('.ask'); if (open) { open.remove(); return; }
  if (sheetView === 'pick') { sheetView = ''; render(); return; }
  if (!shown && mode !== 'online' && sheetView === 'setup') { action(leaveAll); return; }      // 시작 화면에서는 바로 나감
  quitAsk();
}
$('#exit').onclick = () => { playTap(); goBack(); };
window.__yutBack = goBack;      // 휴대폰 뒤로 (바깥 앱이 부름)
document.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); if (host?.back) host.back(); else goBack(); } });      // 컴퓨터 Esc = 뒤로
function startLocal(ai = false) {
  resetScene();
  const ps = localPlayers().map((p, i) => (ai && i > 0 ? Object.assign({}, p, { name: 'AI' }) : p));
  let state = createGame(ps, Math.floor(Math.random() * ps.length));
  if (ai) state = Object.assign({}, state, { auto: ps.slice(1).map(p => p.id) });      // AI와 하기: 1번 = 나, 나머지 = AI (로봇 표시)
  enqueueState(state, 'local'); localState = state;      // (enqueueState가 장면을 비우므로 AI 표시는 그 뒤에)
  if (ai) { aiMode = true; aiAt = performance.now() + 500; clearInterval(aiIv); aiIv = setInterval(aiTick, 450); }
  render();
}
function aiTick() {      // AI 차례가 되면 잠깐 뒤 던지고, 가장 좋은 수로 말을 옮김
  if (!aiMode || mode !== 'local' || !shown || shown.phase === 'over' || busy || requesting || document.hidden || rulesOpen || !aiTurn()) return;
  if (performance.now() - aiAt < 800) return; aiAt = performance.now();
  if (shown.phase === 'roll') doThrow(.3 + Math.random() * .35, true);
  else if (shown.phase === 'move') { const id = bestMove(shown); if (id) doMove(id, false, true); }
}      // enqueueState가 처음에 장면을 비우므로 그 뒤에 localState
if (hostMode) {
  try { const profile = await host?.getProfile?.(); if (profile?.pet && pets.has(profile.pet)) chosen[0] = profile.pet; } catch { /* 무시 */ }
}
window.__yut = { get shown() { return shown; }, activeMoves, doMove, doThrow, startLocal, loadAI(state) { resetScene(); enqueueState(state, 'local'); localState = state; aiMode = true; aiAt = performance.now() + 500; clearInterval(aiIv); aiIv = setInterval(aiTick, 450); render(); }, feed(s) { mode = 'online'; incoming(s); }, get busy() { return busy; }, get audio() { return audioCtx ? audioCtx.state : 'none'; } };      // 확인용
if (hostQuery.get('online') === '1' && onlineReady()) { mode = 'online'; render(); action(connectOnline); } else render();
