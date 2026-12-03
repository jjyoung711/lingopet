// LingoPet 275: 한 화면 윷놀이 — 위 윷판(기다리는 말은 X자로 나뉜 세모 네 칸), 아래 방석. 던지면 방석에 '도·개·걸…'이 뜨고, 말을 끌어서 판에 올림.
import {createGame, roll, move, legalMoves, throwFromStrength, NODES, EDGES, RESULT_NAMES, NAKBANG_STRENGTH} from './rules.mjs';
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
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  again: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>',
  friends: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.3 3-5 6-5s5.4 1.7 6 5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.7.1 4.4 1.6 5 4.8"/></svg>',
  team: '<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="11" r="3.4"/><path d="M3 22.5c.7-3.6 3.2-5.5 6.5-5.5s5.8 1.9 6.5 5.5"/><circle cx="17.5" cy="12" r="2.8"/><path d="M17.2 17.3c2.8.2 4.6 1.9 5.3 4.9"/></g><circle cx="21.5" cy="6.5" r="5" fill="#E0785C"/><path d="M21.5 4v5M19 6.5h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',      // 275: 친구 초대 = 팀 모양 + 플러스
  invite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
};
let mode = 'local', playerCount = 2, chosen = [...defaultPets], localState = null, shown = null;
let net = null, snapshot = null;
let busy = false, requesting = false, epoch = 0, lastRev = -1, roomKey = '', transition = Promise.resolve();
let lastRoll = null, lastInviteKey = '', playingGesture = null, sheetView = '', pickSlot = null, dropMove = null, word = '', drag = null, selOrigin = null;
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
function roster4() { return shown?.players ?? (mode === 'online' && snapshot?.room?.members?.length ? snapshot.room.members : mode === 'online' ? [] : localPlayers()); }
function myTurn() { return !!shown && shown.phase !== 'over' && (mode === 'local' || (snapshot?.connected && snapshot?.self?.id === shown.players[shown.turn].id)); }
function activeMoves() { return shown && shown.phase === 'move' && myTurn() && !busy && !requesting ? legalMoves(shown) : []; }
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
  ps.forEach((p, i) => {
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

/* ── 끌어서 옮기기 (누르고 놓을 자리 누르기도 됨) ── */
function nearestTarget(x, y) {
  let best = null, bd = Infinity;
  const r = $('#board').getBoundingClientRect(), lim = r.width * .11;
  for (const b of $('#target-layer').children) {
    const q = b.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - x, q.top + q.height / 2 - y);
    if (d < bd) { bd = d; best = b; }
  }
  return bd <= lim ? best : null;
}
$('#piece-layer').addEventListener('pointerdown', e => {
  const el = e.target.closest('.pc.can'); if (!el || busy || requesting || !e.isPrimary) return;
  e.preventDefault(); unlockAudio();
  const origin = el.dataset.origin;
  const ghost = el.cloneNode(true); ghost.classList.remove('can', 'zone'); ghost.classList.add('ghost');
  ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; ghost.style.width = el.getBoundingClientRect().width + 'px';
  document.body.appendChild(ghost); el.classList.add('lift');
  drag = { el, origin, ghost, id: e.pointerId, sx: e.clientX, sy: e.clientY, moved: false };
  try { el.setPointerCapture(e.pointerId); } catch { /* 무시 */ }
  drawTargets(origin); cue('move', .3);
});
$('#piece-layer').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  e.preventDefault();
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
  drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
  const hot = nearestTarget(e.clientX, e.clientY);
  for (const b of $('#target-layer').children) b.classList.toggle('hot', b === hot);
});
function endDrag(e, cancel) {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  const d = drag; drag = null; d.ghost.remove(); d.el.classList.remove('lift');
  const hot = !cancel && e ? nearestTarget(e.clientX, e.clientY) : null;
  if (hot) { selOrigin = null; doMove(hot.dataset.move, true); return; }
  if (!d.moved && !cancel) { selOrigin = d.origin; drawTargets(d.origin); return; }      // 눌렀다 떼기 → 갈 자리 보이고, 자리를 누르면 이동
  selOrigin = null; drawTargets(null);
}
$('#piece-layer').addEventListener('pointerup', e => endDrag(e, false));
$('#piece-layer').addEventListener('pointercancel', e => endDrag(e, true));
$('#target-layer').addEventListener('click', e => { const b = e.target.closest('[data-move]'); if (b) { selOrigin = null; doMove(b.dataset.move, true); } });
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
  const who = $('#mat-who'); if (p) { who.src = pet(p.pet).src; who.hidden = false; } else who.hidden = true;
  const extra = !shown || shown.phase === 'over' ? 0 : shown.phase === 'move' ? shown.remainingThrows : shown.remainingThrows - 1;
  $('#mat-pips').innerHTML = extra > 0 ? '<i></i>'.repeat(Math.min(extra, 6)) : '';
  $('#swipe-cue').hidden = !live;
  if (!busy) {
    if (shown && shown.phase === 'move') setWord(RESULT_NAMES[shown.pending.kind], false);
    else if (live || !lastRoll || !shown) { setWord(''); idleScene(); }
    else if (lastRoll) settledScene(lastRoll);
  }
}
const stickFiles = { flat: './assets/stick-flat.webp', round: './assets/stick-round.webp', back: './assets/stick-back.webp' };
const faceFile = (flat, i) => flat ? (i === 0 ? 'back' : 'flat') : 'round';
function buildScene(palm) {
  const scene = $('#throw-scene');
  scene.innerHTML = (palm ? '<img class="palm" src="./assets/hand.webp" alt="">' : '') + Array.from({ length: 4 }, (_, i) => '<i class="stick-shadow" data-shadow="' + i + '"></i><img class="stick" data-stick="' + i + '" src="' + stickFiles[i === 0 ? 'back' : 'flat'] + '" alt="">').join('');
  return { sticks: [...scene.querySelectorAll('.stick')], shadows: [...scene.querySelectorAll('.stick-shadow')], palm: scene.querySelector('.palm') };
}
function placeStick(el, shadow, x, ground, z, angle, spin, face) {
  const s = Math.max(.2, Math.abs(Math.cos(spin)));
  const transform = 'translate(-50%, -50%) rotate(' + angle + 'deg)';
  el.style.left = (x * 100) + '%'; el.style.top = ((ground - z) * 100) + '%';
  el.style.transform = transform + ' scaleX(' + s + ')'; if (el.dataset.face !== face) { el.dataset.face = face; el.src = stickFiles[face]; }
  shadow.style.left = (x * 100) + '%'; shadow.style.top = (ground * 100) + '%'; shadow.style.transform = transform + ' scale(' + (1 + .5 * z) + ')'; shadow.style.opacity = String(Math.max(.08, .59 - z * 1.55));
}
function idleScene() {
  const scene = buildScene(true); $('#power').hidden = true;
  scene.sticks.forEach((el, i) => { placeStick(el, scene.shadows[i], .472 + i * .023, .62 - (i % 2) * .012, .018, -15 + i * 8, 0, i === 0 ? 'back' : 'flat'); scene.shadows[i].style.opacity = '0'; });
}
function grip(power = 0) {
  const palm = $('#throw-scene .palm'); if (!palm) return; palm.src = './assets/hand-grip.webp';
  palm.style.transform = 'translateX(-50%) translateY(' + (-power * 10) + '%) rotate(' + (-power * 4) + 'deg)';
  $('#throw-scene').querySelectorAll('.stick,.stick-shadow').forEach(el => { el.style.visibility = 'hidden'; });
  $('#swipe-cue').hidden = true; $('#power').hidden = false; $('#power i').style.left = (power * 100) + '%';
}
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
  const lanes = [.185, .395, .605, .815];
  for (let i = 3; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [lanes[i], lanes[j]] = [lanes[j], lanes[i]]; }
  return lanes.map(x => ({ x: x + (random() - .5) * .022, y: .42 + random() * .32, angle: (random() - .5) * 46, turns: (random() < .5 ? -1 : 1) * (random() < .68 ? 1 : 2), spin: 2 + Math.floor(random() * 3), velocity: .95 + random() * .1, offset: random() * .045 }));
}
function settledScene(result) {
  const s = buildScene(false), out = result.kind === 'nakbang', layout = restingLayout(result);
  $('#power').hidden = true; $('#swipe-cue').hidden = true;
  s.sticks.forEach((el, i) => { const p = layout[i]; placeStick(el, s.shadows[i], p.x, out ? -1 : p.y, 0, p.angle, 0, faceFile(result.faces?.[i], i)); });
}
async function animateThrow(result, strength, serial) {
  const s = buildScene(true), out = result.kind === 'nakbang'; $('#swipe-cue').hidden = true; $('#power').hidden = true; setWord('');
  $('#tray').classList.remove('live');
  s.palm.style.opacity = '0.55'; s.palm.style.transform = 'translateX(-50%) translateY(12%)';
  cue('throw');
  if (reduce()) { await wait(120); if (serial === epoch) { settledScene(result); cue(out ? 'nakbang' : 'landing'); } return; }
  // 높이 z = v·t − g·t²/2 로 날고, 작게 두 번 튐. 너무 세면 방석 밖으로(낙방)
  const gravity = 9.81, velocity = 2.7 + strength * 1.15, flight = 2 * velocity / gravity, drift = out ? -.58 : 0;
  const throws = restingLayout(result).map(p => ({ ...p, y: out ? (p.y - 1.02 + drift * .16) : p.y, vel: velocity * p.velocity }));
  const start = performance.now(); let clacked = false, landed = false;
  await new Promise(resolve => {
    function frame(now) {
      if (serial !== epoch) { resolve(); return; }
      const t = (now - start) / 1000;
      if (!clacked && t > flight * .34) { cue('clack', .62); clacked = true; }
      if (!landed && t > flight) { cue(out ? 'nakbang' : 'landing', .75); landed = true; }
      s.palm.style.opacity = String(Math.max(0, .55 - t * 3));
      throws.forEach((p, i) => {
        const time = Math.max(0, t - p.offset), duration = 2 * p.vel / gravity;
        const progress = Math.min(1, time / duration), rem = Math.max(0, time - duration);
        const restitution = .29, firstBounce = duration * restitution;
        const bounceTime = rem <= firstBounce ? rem : rem - firstBounce;
        const bounceVelocity = rem <= firstBounce ? p.vel * restitution : p.vel * restitution ** 2;
        const z = time <= duration ? Math.max(0, p.vel * time - gravity * time * time / 2) : Math.max(0, bounceVelocity * bounceTime - gravity * bounceTime * bounceTime / 2);
        const slide = Math.min(1, rem / .15) * .015;
        const x = (.475 + i * .02) * (1 - progress) + p.x * progress + (slide - .015) * (i - 1.5);
        const y = .66 * (1 - progress) + p.y * progress;
        const angle = (-12 + i * 7) * (1 - progress) + (p.angle + 360 * p.turns) * progress;
        const spin = progress * Math.PI * 2 * p.spin;
        const trueFace = !!result.faces?.[i], flat = Math.cos(spin) >= 0 ? trueFace : !trueFace;
        placeStick(s.sticks[i], s.shadows[i], x, y, z * .48, angle, spin, faceFile(flat, i));
      });
      if (t < flight * 1.55 + .1) requestAnimationFrame(frame); else { settledScene(result); resolve(); }
    } requestAnimationFrame(frame);
  });
}
function burst(node, color) {
  const b = document.createElement('i'); b.className = 'burst'; b.setAttribute('style', at(node) + ';--c:' + color);
  $('#board').appendChild(b); setTimeout(() => b.remove(), 600);
}
async function animateMove(next, serial) {
  const m = next.last.move; if (!m) return;
  const i = next.players.findIndex(p => p.id === m.playerId), p = next.players[i];
  const layer = $('#piece-layer'), sel = m.from === 'reserve' ? '.pc[data-owner="' + CSS.escape(String(p.id)) + '"][data-tok="' + m.tokenIds[0] + '"]' : '.pc[data-owner="' + CSS.escape(String(p.id)) + '"][data-origin="' + CSS.escape(m.from) + '"]';
  const src = layer.querySelector(sel);
  const start = src ? [src.style.left, src.style.top] : [NODES.home.x + '%', NODES.home.y + '%'];
  if (src) src.classList.add('gone');
  layer.insertAdjacentHTML('beforeend', '<div class="pc moving" style="left:' + start[0] + ';top:' + start[1] + ';--team:' + COLORS[i] + '"><i class="base"></i>' + img(p.pet) + (m.tokenIds.length > 1 ? '<span class="n">' + m.tokenIds.length + '</span>' : '') + '</div>');
  const actor = layer.lastElementChild;
  const dropped = dropMove === m.id; dropMove = null;
  await wait(24);
  for (const node of (dropped || reduce() ? [m.to] : m.path)) {
    if (serial !== epoch) return;
    actor.style.left = NODES[node].x + '%'; actor.style.top = NODES[node].y + '%'; cue('move', .34); await wait(dropped ? 120 : 190);
  }
  if (serial !== epoch) return;
  if (m.finished) { cue('finish'); burst('home', '#F5B81C'); }
  else if (m.captured.length) { cue('capture'); burst(m.to, '#e0785c'); }
  else if (m.stacked.length) { cue('stack'); burst(m.to, COLORS[i]); }
  await wait(140);
}

/* ── 그리기 ── */
function render() {
  drawBoard(); drawPieces(); drawTargets(selOrigin && activeMoves().some(m => m.from === selOrigin) ? selOrigin : null); drawMat(); drawSheet(); drawInvite();
}
function sheet(html, cls = '') { const s = $('#sheet'); s.className = 'sheet' + (cls ? ' ' + cls : ''); s.innerHTML = html; s.hidden = !html; }
function drawSheet() {
  if (shown?.phase === 'over') { if (sheetView !== 'result' || !$('#sheet').innerHTML) resultSheet(); return; }
  if (shown) { sheetView = ''; sheet(''); return; }
  if (sheetView === 'pick') return;
  if (mode === 'online') { lobbySheet(); return; }
  sheetView = 'setup';
  const ps = localPlayers();
  sheet('<div class="row">' + [2, 3, 4].map(n => '<button class="count" type="button" data-count="' + n + '" aria-pressed="' + (n === playerCount) + '" aria-label="' + n + '명">' + n + '</button>').join('') + '</div>'
    + '<div class="row">' + ps.map((p, i) => '<button class="pick" type="button" data-pick="' + i + '" style="--team:' + COLORS[i] + '" aria-label="말 바꾸기">' + img(p.pet) + '</button>').join('') + '</div>'
    + '<div class="row"><button class="go" type="button" id="start-local" aria-label="시작">' + IC.play + '</button></div>'
    + (onlineReady() ? '<button class="corner" type="button" id="to-online" aria-label="친구 초대">' + IC.team + '</button>' : ''));      // 친구 초대 단추 = 아래 오른쪽 구석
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
  sheet('<div class="row">' + members.map((p, i) => '<span class="pick" style="--team:' + COLORS[i] + '">' + img(p.pet) + (room && p.id === room.hostId ? '<i class="host"></i>' : '') + '</span>').join('') + '</div>'
    + '<div class="friends">' + rows + '</div>'
    + '<div class="row"><button class="small" type="button" id="' + (room ? 'leave-room' : 'to-local') + '" aria-label="나가기">' + IC.back + '</button>' + (room && isHost ? '<button class="go" type="button" id="start-net" ' + (members.length < 2 ? 'disabled' : '') + ' aria-label="시작">' + IC.play + '</button>' : '') + '</div>');
}
function resultSheet() {
  sheetView = 'result';
  const winner = shown.players.find(p => p.id === shown.winner), wi = shown.players.indexOf(winner), won = mode === 'local' || winner.id === snapshot?.self?.id;
  sheet('<div><img class="result-art" src="./assets/' + (won ? 'victory' : 'defeat') + '.webp" alt="' + (won ? '승리' : '패배') + '">'
    + '<img class="result-pet" src="' + esc(pet(winner.pet).src) + '" alt="" style="filter:drop-shadow(0 0 0 ' + COLORS[wi] + ')">'
    + (mode === 'online' ? '<p class="coin">' + (won ? '<i></i>+100' : esc(winner.name)) + '</p>' : '')
    + '<div class="row"><button class="go" type="button" id="new-game" aria-label="다시">' + IC.again + '</button></div></div>', 'center');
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
  if (b.id === 'to-online') { mode = 'online'; render(); action(connectOnline); return; }
  if (b.id === 'to-local') { if (snapshot?.room) return; mode = 'local'; render(); return; }
  if (b.id === 'connect') { action(connectOnline); return; }
  if (b.classList.contains('inv')) { action(() => net.invite(b.dataset.id)); return; }
  if (b.id === 'start-net') { action(() => net.start()); return; }
  if (b.id === 'leave-room') { action(() => net.leave()); return; }
  if (b.id === 'new-game') { action(async () => { if (mode === 'online') await net.leave(); resetScene(); render(); }); }
});

/* ── 상태 흐름 (던지기 애니메이션 → 이동 애니메이션 → 다음 상태) ── */
function resetScene() { epoch++; transition = Promise.resolve(); lastRev = -1; roomKey = ''; busy = false; lastRoll = null; shown = null; localState = null; selOrigin = null; dropMove = null; setWord(''); }
function enqueueState(next, key, strength = 0.52, persistentThrow = null) {
  if (!next) return;
  if (roomKey !== key) {
    resetScene(); roomKey = key; lastRev = next.revision; shown = next;
    lastRoll = visualThrow(next.pending || persistentThrow?.result, persistentThrow?.revision ?? next.revision, persistentThrow?.playerId ?? next.last?.playerId); render(); return;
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
    shown = next; busy = false; if (next.phase !== 'move') setWord(''); render();
    if (next.phase === 'over') cue(mode === 'local' || next.winner === snapshot?.self?.id ? 'victory' : 'defeat');
  }).catch(err => { if (serial === epoch) { busy = false; shown = next; render(); } console.error(err); });
}
async function action(work) {
  if (requesting) return; requesting = true; flash('');
  if (shown) $('#tray').classList.remove('live');
  try { await work(); } catch (e) { flash(e?.message || '다시 해 주세요.'); }
  finally { requesting = false; if (!busy) render(); }
}
function doThrow(power) {
  if (!shown || shown.phase !== 'roll' || !myTurn() || busy || requesting) return;
  unlockAudio(); const strength = Math.min(1, Math.max(0, power));
  action(async () => {
    if (mode === 'online') { await net.roll(strength); return; }
    const next = roll(localState, throwFromStrength(strength)); localState = next; enqueueState(next, 'local', strength); await transition;
  });
}
function doMove(id, dropped) {
  if (!activeMoves().some(m => m.id === id)) return;
  if (dropped) dropMove = id;
  drawTargets(null);
  action(async () => {
    if (mode === 'online') { await net.move(id); return; }
    const next = move(localState, id); localState = next; enqueueState(next, 'local'); await transition;
  });
}
const tray = $('#tray');
function powerFor(event) {
  if (!playingGesture) return 0;
  const distance = Math.max(0, playingGesture.startY - event.clientY), seconds = Math.max(.08, (performance.now() - playingGesture.time) / 1000);
  const fraction = distance / Math.max(100, tray.getBoundingClientRect().height);
  return Math.min(1, Math.max(0, .95 * fraction + Math.min(.44, .16 * fraction / seconds)));
}
tray.addEventListener('pointerdown', e => {
  if (!e.isPrimary || !tray.classList.contains('live') || busy || requesting || e.button !== 0) return;
  e.preventDefault(); unlockAudio(); playingGesture = { id: e.pointerId, startY: e.clientY, time: performance.now() };
  tray.setPointerCapture(e.pointerId); grip(0);
});
tray.addEventListener('pointermove', e => { if (playingGesture?.id === e.pointerId) { e.preventDefault(); grip(powerFor(e)); } });
tray.addEventListener('pointerup', e => {
  if (playingGesture?.id !== e.pointerId) return;
  const power = powerFor(e), distance = playingGesture.startY - e.clientY; playingGesture = null;
  if (tray.hasPointerCapture(e.pointerId)) tray.releasePointerCapture(e.pointerId);
  if (distance < 9) { drawMat(); return; } doThrow(power);
});
function cancelGesture() { if (playingGesture) { playingGesture = null; drawMat(); } }
tray.addEventListener('pointercancel', cancelGesture); tray.addEventListener('lostpointercapture', cancelGesture);
tray.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); doThrow(.52); } });

/* ── 온라인 ── */
function incoming(next) {
  const previous = snapshot; snapshot = next;
  if (mode !== 'online') { drawInvite(); return; }
  if (previous?.connected && !next.connected && shown) { flash('연결 중…'); return; }
  const invites = (next.invites || []).map(inv => inv.id).join(',');
  if (invites && invites !== lastInviteKey) cue('invite'); lastInviteKey = invites;
  const room = next.room;
  if (room?.state) { enqueueState(room.state, room.id, room.lastThrow?.strength ?? .52, room.lastThrow); drawInvite(); return; }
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
  if (net && snapshot?.room?.status === 'playing') await net.leave().catch(() => {});
  if (net) await Promise.resolve(net.disconnect()).catch(() => {});
  if (host?.close) host.close(); else history.back();
}
$('#exit').onclick = () => {
  if (sheetView === 'pick') { sheetView = ''; render(); return; }
  if (shown && shown.phase !== 'over') { ask(() => action(async () => { if (mode === 'online') await leaveAll(); else { resetScene(); render(); } })); return; }
  if (shown) { resetScene(); render(); return; }
  if (mode === 'online' && !snapshot?.room) { mode = 'local'; render(); return; }
  action(leaveAll);
};
function startLocal() { resetScene(); const state = createGame(localPlayers()); enqueueState(state, 'local'); localState = state; render(); }      // enqueueState가 처음에 장면을 비우므로 그 뒤에 localState
if (hostMode) {
  try { const profile = await host?.getProfile?.(); if (profile?.pet && pets.has(profile.pet)) chosen[0] = profile.pet; } catch { /* 무시 */ }
}
window.__yut = { get shown() { return shown; }, activeMoves, doMove, doThrow, startLocal, get busy() { return busy; }, get audio() { return audioCtx ? audioCtx.state : 'none'; } };      // 확인용
if (hostQuery.get('online') === '1' && onlineReady()) { mode = 'online'; render(); action(connectOnline); } else render();
