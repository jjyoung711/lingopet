// LingoPet 300: 고스톱(맞고) 화면 — 규칙은 engine.mjs가 정하고, 여기서는 엔진이 돌려준 사건을 순서대로 보여 줌
import * as G from './engine.mjs';

const Q = new URLSearchParams(location.search);
let host = null;
try { if (window.parent !== window && Q.has('host')) host = window.parent.LingoPetGoStop; } catch { /* cross-origin */ }
const $ = (s, r = document) => r.querySelector(s);
const ME = 0, BOT = 1;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const deck = await (await fetch('./deck.json')).json();
const CARD = deck.cards;      // engineIndex 순서 (0~47)
const IMG = (c) => `cards/${CARD[c].id}.webp`, BACK = 'cards/back.webp', ZOOM = (c) => `zoom/${CARD[c].id}.webp`;
const LABEL = (c) => `${CARD[c].month}월 ${CARD[c].monthNameKo}, ${c === G.CUP ? '국진' : CARD[c].categoryKo}`;
const PETS = ['maltese', 'greyhound', 'shihtzu', 'pom', 'golden', 'yorkie', 'jrt', 'chihuahua', 'white_poodle', 'korshort', 'british', 'siamese', 'ragdoll', 'minirex', 'lop', 'hamster', 'djungarian', 'giraffe', 'sloth', 'capybara', 'panda', 'red_panda'];
const petImg = (p) => `../../yut/game/assets/pets/${PETS.includes(p) ? p : 'maltese'}.webp`;
const KNUM = ['영', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스무'];
const kn = (n) => (n <= 20 ? KNUM[n] : String(n));
const josa = (w, a, b) => { const ch = w.charCodeAt(w.length - 1) - 0xAC00; return w + (ch >= 0 && ch <= 11171 && ch % 28 ? a : b); };      // 받침 있으면 a
const IC = {
  on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

/* ───── 소리: 여섯 개를 한 번 디코딩해 재사용 · 음량 집기 < 뒤집기·회수 < 착지 ───── */
const readSetting = (k, f) => { try { return localStorage.getItem('lingopet.gostop.' + k) ?? f; } catch { return f; } };
const writeSetting = (k, v) => { try { localStorage.setItem('lingopet.gostop.' + k, v); } catch { /* 무시 */ } };
let soundOn = readSetting('sound', host?.soundOn?.() === false ? 'off' : 'on') === 'on';
const VOL = { shuffle: 0.55, pick: 0.32, flip: 0.55, collect: 0.6, special: 0.62, slap: 0.85 };
let actx = null; const BUF = {};
function audio() {
  if (actx || !soundOn) return actx;
  try { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; actx = new C(); } catch { return null; }
  for (const n of Object.keys(VOL)) fetch(`audio/${n}.wav`).then((r) => r.arrayBuffer()).then((b) => actx.decodeAudioData(b)).then((d) => { BUF[n] = d; }).catch(() => {});
  return actx;
}
function sfx(n, delay = 0) {
  if (!soundOn || document.hidden) return;
  const a = audio(); if (!a || !BUF[n]) return;
  try { if (a.state === 'suspended') a.resume(); const s = a.createBufferSource(), g = a.createGain(); s.buffer = BUF[n]; s.playbackRate.value = 1 + (Math.random() - 0.5) * 0.05; g.gain.value = VOL[n]; s.connect(g).connect(a.destination); s.start(a.currentTime + Math.max(0, delay) / 1000); } catch { /* 무시 */ }
}
const buzz = () => { if (soundOn && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(15); } catch { /* 지원 안 함 */ } };      // 진동이 없는 기기도 같은 화면 반응
function paintSound() { const b = $('#sound'); b.querySelector('span').innerHTML = soundOn ? IC.on : IC.off; b.setAttribute('aria-label', soundOn ? '소리 끄기' : '소리 켜기'); b.setAttribute('aria-pressed', String(soundOn)); }
$('#sound').onclick = () => { soundOn = !soundOn; writeSetting('sound', soundOn ? 'on' : 'off'); paintSound(); if (soundOn) { audio(); sfx('pick'); } };
paintSound();
document.addEventListener('pointerdown', () => { audio(); if (actx?.state === 'suspended') actx.resume().catch(() => {}); }, { capture: true, passive: true });

/* ───── 상태 ───── */
const prof = (() => { try { return host?.getProfile?.() || {}; } catch { return {}; } })();
const myPet = PETS.includes(prof.pet) ? prof.pet : 'maltese';
let oppPet = PETS.filter((p) => p !== myPet)[Math.floor(Math.random() * 21)];
let S = null;            // 엔진 상태 (연습 = 이 기기가 진행)
let V = null;            // 지금 화면에 보이는 모습 (사건을 하나씩 반영)
let busy = false, mode = null, sel = null, starterNext = Math.random() < 0.5 ? ME : BOT;
const EL = new Map();    // 카드 번호 → 요소
const table = $('#table');
const live = (t) => { const l = $('#live'); l.textContent = ''; requestAnimationFrame(() => { l.textContent = t; }); };
const shuffle = () => { const a = [...Array(48).keys()], r = new Uint32Array(48); crypto.getRandomValues(r); for (let i = 47; i > 0; i--) { const j = r[i] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clone = (o) => JSON.parse(JSON.stringify(o));
function visOf(s) { return { hands: [s.hands[ME].slice(), s.hands[BOT].length], floor: s.floor.slice(), slots: Object.assign({}, s.slots), stock: s.stock.length, cap: clone(s.cap), blanks: s.blanks.slice(), shown: clone(s.shown), goes: s.goes.slice(), cup: s.cup, turn: s.turn, phase: s.phase, extra: {} }; }
const place = (v, c) => { const m = G.month(c); if (v.slots[m] == null) { const used = new Set(Object.values(v.slots)); let i = 0; while (used.has(i)) i++; v.slots[m] = i; } };
const unplace = (v, m) => { if (!v.floor.some((c) => G.month(c) === m)) delete v.slots[m]; };

/* ───── 자리 계산 (손패 자리는 10장 기준으로 고정 → 판 가운데가 매 턴 움직이지 않음) ───── */
let M = null;
const SLOT_CELLS = [[1, 1], [3, 1], [2, 0], [2, 2], [1, 0], [3, 0], [1, 2], [3, 2], [0, 1], [4, 1], [0, 0], [4, 0], [0, 2], [4, 2]];
const SLOT_CELLS_L = [[2, 0], [4, 0], [2, 1], [4, 1], [1, 0], [5, 0], [1, 1], [5, 1], [0, 0], [6, 0], [0, 1], [6, 1]];      // 가로 화면: 7칸 × 2줄 (가운데 줄 = 더미)
const R = 1.5714;
function metrics() {
  const root = $('#gs'), cs = getComputedStyle(root), W = root.clientWidth, H = root.clientHeight;
  const top = parseFloat(cs.paddingTop) || 0, bottom = H - (parseFloat(cs.paddingBottom) || 0);
  const pad = 8, gap = 5, maxN = 11, land = W > H * 1.25 && H < 560;
  let per = maxN, hw = (W - 2 * pad - (per - 1) * gap) / per, rows = 1;
  if (hw < 44) { rows = 2; per = 6; hw = Math.min(74, (W - 2 * pad - (per - 1) * gap) / per); }
  hw = Math.min(hw, 74); let hh = hw * R;
  const maxHand = land ? (bottom - top) * 0.25 : Math.max(140, (bottom - top) * 0.32);
  if (rows * hh + (rows - 1) * gap > maxHand) { hh = (maxHand - (rows - 1) * gap) / rows; hw = hh / R; }
  const handTop = bottom - 8 - rows * hh - (rows - 1) * gap;
  const capW = land ? Math.max(18, Math.min(26, (bottom - top) / 16)) : Math.max(20, Math.min(32, W / 13)), capH = capW * R;
  const myCapTop = handTop - (land ? 8 : 12) - capH;
  const barTop = top + 6, oppCapTop = land ? top + 4 : top + 56;
  let oppCapW = capW; let floorTop = land ? top + 54 : oppCapTop + oppCapW * R + 8;
  const floorBottom = myCapTop - (land ? 6 : 8);
  if (!land && floorBottom - floorTop < 210) { oppCapW = Math.max(16, capW * 0.7); floorTop = oppCapTop + oppCapW * R + 6; }      // 세로가 모자라면 상대가 딴 패부터 줄임
  const cols = land ? 7 : 5, frows = land ? 2 : 3;
  const fH = floorBottom - floorTop, cellW = (W - 12) / cols, cellH = fH / frows;
  const fw = Math.max(26, Math.min(cellW * 0.74, (cellH * 0.86) / R, 72)), fanOff = Math.min(fw * 0.3, Math.max(6, (cellW * 0.98 - fw) / 2));
  M = { land, cols, frows, W, H, top, bottom, pad, gap, rows, hw, hh, handTop, capW, capH, myCapTop, barTop, oppCapTop, oppCapW, floorTop, floorBottom, cellW, cellH, fw, fh: fw * R, fanOff };
  const felt = $('#felt'); felt.style.top = floorTop + 'px'; felt.style.height = fH + 'px';
}
function cellXY(i) { const L = M.land ? SLOT_CELLS_L : SLOT_CELLS, [cx, cy] = L[i % L.length]; return { x: 6 + (cx + 0.5) * M.cellW, y: M.floorTop + (cy + 0.5) * M.cellH }; }
const groupOf = (c, cup) => { const k = G.kind(c, cup); return k === 'G' ? 0 : k === 'A' ? 1 : k === 'R' ? 2 : 3; };
const GROUP_NAME = ['광', '열끗', '띠', '피'];
function capBoxes(p) {
  const y = p === ME ? M.myCapTop : M.oppCapTop, cw = p === ME ? M.capW : M.oppCapW, left = p === ME ? 96 : M.land ? 150 : 8, avail = M.W - left - (p === BOT && M.land ? 230 : 8);
  const share = [0.16, 0.24, 0.24, 0.36]; let x = left; const out = [];
  for (let g = 0; g < 4; g++) { const w = avail * share[g]; out.push({ x, y, w: w - 6, cw, ch: cw * R }); x += w; }
  return out;
}
/* 모든 패의 자리: { x, y, w, rot, face, z, cls } */
function layout() {
  const pos = new Map(), v = V;
  // 손패 (+ 빈패 자리)
  const items = v.hands[0].slice(); if (v.blanks[ME] > 0) items.push('blank');
  const n = items.length, per = M.rows === 2 && n > Math.floor((M.W - 16 + M.gap) / (M.hw + M.gap)) ? Math.ceil(n / 2) : n;
  const rowsUsed = Math.ceil(n / Math.max(1, per));
  items.forEach((c, i) => {
    const r = Math.floor(i / per), k = i - r * per, cnt = Math.min(per, n - r * per), rowW = cnt * M.hw + (cnt - 1) * M.gap;
    const x = (M.W - rowW) / 2 + k * (M.hw + M.gap), y = M.handTop + (M.rows - rowsUsed + r) * (M.hh + M.gap);
    pos.set(c, { x, y, w: M.hw, face: true, z: 12 + i, cls: 'hand' });
  });
  // 바닥
  const by = {}; v.floor.forEach((c) => { (by[G.month(c)] = by[G.month(c)] || []).push(c); });
  Object.entries(by).forEach(([m, cs]) => {
    const si = v.slots[m] != null ? v.slots[m] : 0, ctr = cellXY(si), off = M.fanOff / Math.max(1, (cs.length - 1) / 2), wTot = M.fw + (cs.length - 1) * off, dy = M.fh * 0.1;
    cs.forEach((c, k) => pos.set(c, { x: ctr.x - wTot / 2 + k * off, y: ctr.y - M.fh / 2 - (cs.length - 1) * dy / 2 + k * dy, w: M.fw, face: true, z: 4 + k, cls: 'fl', rot: 0 }));
  });
  // 딴 패
  for (const p of [ME, BOT]) {
    const boxes = capBoxes(p), gs = [[], [], [], []];
    v.cap[p].forEach((c) => gs[groupOf(c, v.cup)].push(c));
    gs.forEach((cs, g) => { const b = boxes[g], step = cs.length > 1 ? Math.min(b.cw * 0.55, (b.w - b.cw) / (cs.length - 1)) : 0; cs.forEach((c, k) => pos.set(c, { x: b.x + k * step, y: b.y, w: b.cw, face: true, z: 3 + k, cls: 'cap' })); });
  }
  return pos;
}
const stockXY = () => ({ x: 6 + (M.cols / 2) * M.cellW - M.fw / 2, y: M.floorTop + (M.frows / 2) * M.cellH - M.fh / 2 });      // 더미 = 바닥 한가운데
function fanXY(i, n) { const cx = M.W - 140, cy = M.barTop + 20, a = n > 1 ? (i / (n - 1) - 0.5) * 50 : 0; return { x: cx + a * 1.1 - 11, y: cy - 14 + Math.abs(a) * 0.12, rot: a * 0.6, w: 22 }; }

/* ───── 요소 ───── */
function cardEl(c) {
  let el = EL.get(c); if (el) return el;
  el = document.createElement('div'); el.className = 'cd'; el.dataset.c = c;
  el.innerHTML = `<i><img alt="" draggable="false"></i>`; table.appendChild(el); EL.set(c, el); el._face = null; return el;
}
function face(el, up, c) { const want = up ? IMG(c) : BACK; if (el._face !== want) { el.querySelector('img').src = want; el._face = want; } }
function setBox(el, b) {
  el.style.width = b.w + 'px'; el.style.height = b.w * R + 'px';
  el.style.transform = `translate(${b.x}px,${b.y}px) rotate(${b.rot || 0}deg)`; el.style.zIndex = b.z;
  el._box = { x: b.x, y: b.y, w: b.w, rot: b.rot || 0 };
}
const tf = (b) => `translate(${b.x}px,${b.y}px) rotate(${b.rot || 0}deg)`;
function animateTo(el, b, dur, easing = 'cubic-bezier(.25,.8,.35,1)') {
  const a = el._box; setBox(el, b);
  if (!a || !dur || reduce() || document.hidden) return null;
  if (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5 && (a.rot || 0) === (b.rot || 0)) return null;
  return el.animate([{ transform: tf(a), width: a.w + 'px', height: a.w * R + 'px' }, { transform: tf(b), width: b.w + 'px', height: b.w * R + 'px' }], { duration: dur, easing });
}
/* 화면 맞추기: dur>0이면 바뀐 자리만 그 시간 동안 미끄러짐 */
function paint(dur = 0, hot = []) {
  const pos = layout(), seen = new Set();
  const hotSet = new Set(hot);
  for (const [c, b] of pos) {
    if (c === 'blank') continue;
    const el = cardEl(c); seen.add(c); face(el, b.face, c);
    el.classList.toggle('hand', b.cls === 'hand'); el.classList.toggle('fl', b.cls === 'fl'); el.classList.toggle('cap', b.cls === 'cap');
    if (hotSet.has(c)) el.style.zIndex = 40;
    animateTo(el, Object.assign({}, b, hotSet.has(c) ? { z: 40 } : {}), dur);
    if (hotSet.has(c)) setTimeout(() => { if (el._box) el.style.zIndex = b.z; }, dur + 20);
  }
  for (const [c, el] of EL) if (!seen.has(c) && !el.classList.contains('fly')) { el.remove(); EL.delete(c); }
  paintHand(); paintStock(); paintFan(); paintWho(); paintGroups(); paintBlank(pos.get('blank'));
}
function paintHand() {
  const mine = V.turn === ME && V.phase === 'play' && !busy && S && S.phase === 'play' && S.turn === ME;
  for (const c of V.hands[0]) {
    const el = EL.get(c); if (!el) continue;
    if (!el._wired) wireHand(el, c);
    el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', LABEL(c));
    el.setAttribute('aria-disabled', String(!mine)); el.classList.toggle('dim', !!sel && sel.c !== c);
  }
  $('#gs').classList.toggle('mine-turn', mine);
}
let stockEls = [];
function paintStock() {
  const n = V.stock, xy = stockXY();
  while (stockEls.length < 3) { const el = document.createElement('div'); el.className = 'cd stock'; el.innerHTML = `<i><img alt="" src="${BACK}" draggable="false"></i>`; el.setAttribute('aria-hidden', 'true'); table.appendChild(el); stockEls.push(el); }
  stockEls.forEach((el, i) => { el.hidden = n <= i; setBox(el, { x: xy.x - i * 1.5, y: xy.y - i * 1.5, w: M.fw, z: 4 + (3 - i) }); });
  let badge = $('.stock-n'); if (!badge) { badge = document.createElement('span'); badge.className = 'stock-n'; table.appendChild(badge); }
  badge.textContent = n || ''; badge.hidden = !n; badge.style.left = (xy.x + M.fw - 12) + 'px'; badge.style.top = (xy.y + M.fh - 10) + 'px';
}
let fanEls = [];
function paintFan() {
  const n = V.hands[1];
  while (fanEls.length < 10) { const el = document.createElement('div'); el.className = 'cd'; el.innerHTML = `<i><img alt="" src="${BACK}" draggable="false"></i>`; el.setAttribute('aria-hidden', 'true'); table.appendChild(el); fanEls.push(el); }
  fanEls.forEach((el, i) => { el.hidden = i >= n; if (i < n) setBox(el, Object.assign(fanXY(i, n), { z: 6 + i })); });
}
let whoEls = null;
function paintWho() {
  if (!whoEls) {
    whoEls = [ME, BOT].map((p) => { const w = document.createElement('div'); w.className = 'who'; w.innerHTML = `<span class="face"><img alt="" src="${petImg(p === ME ? myPet : oppPet)}"><i class="lamp"></i></span><b class="pts"></b><span class="gos"></span><span class="shk"></span>`; $('#gs').appendChild(w); return w; });
  }
  [ME, BOT].forEach((p) => {
    const w = whoEls[p], sc = G.score(V.cap[p], V.cup).base;
    w.style.left = (p === ME ? 10 : 52) + 'px'; w.style.top = (p === ME ? M.myCapTop + M.capH / 2 - 19 : M.barTop + 1) + 'px';
    w.querySelector('img').src = petImg(p === ME ? myPet : oppPet);
    w.classList.toggle('on', V.turn === p && V.phase !== 'over');
    w.querySelector('.pts').textContent = sc;
    w.querySelector('.gos').textContent = V.goes[p] ? V.goes[p] + '고' : '';
    w.querySelector('.shk').textContent = V.shown[p].length ? '×' + 2 ** V.shown[p].length : '';
    w.setAttribute('aria-label', `${p === ME ? '내' : '상대'} 점수 ${sc}점${V.goes[p] ? `, ${V.goes[p]}고` : ''}`); w.setAttribute('role', 'img');
  });
}
let groupEls = null;
function paintGroups() {
  if (!groupEls) groupEls = [ME, BOT].map((p) => [0, 1, 2, 3].map((g) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'grp'; b.innerHTML = '<span class="n"></span>'; b.addEventListener('click', () => onGroup(p, g)); table.appendChild(b); return b; }));
  [ME, BOT].forEach((p) => {
    const boxes = capBoxes(p), gs = [[], [], [], []]; V.cap[p].forEach((c) => gs[groupOf(c, V.cup)].push(c));
    gs.forEach((cs, g) => {
      const b = groupEls[p][g], bx = boxes[g], piPts = cs.reduce((a, c) => a + (G.kind(c, V.cup) === 'D' ? 2 : 1), 0);
      const step = cs.length > 1 ? Math.min(bx.cw * 0.55, (bx.w - bx.cw) / (cs.length - 1)) : 0, w = cs.length ? bx.cw + (cs.length - 1) * step : bx.cw;
      Object.assign(b.style, { left: bx.x + 'px', top: bx.y + 'px', width: w + 'px', height: bx.ch + 'px' });
      b.hidden = !cs.length && !(mode === 'cup' && p === ME && (g === 1 || g === 3));
      const n = g === 3 ? piPts : cs.length; b.querySelector('.n').textContent = cs.length ? n : '';
      b.setAttribute('aria-label', `${p === ME ? '내' : '상대'} ${GROUP_NAME[g]} ${g === 3 ? kn(piPts) + ' 장' : kn(cs.length) + ' 장'}${groupPts(cs, g, p)}`);
      b.classList.toggle('choose', mode === 'cup' && p === ME && (g === 1 || g === 3));
    });
  });
}
function groupPts(cs, g, p) {
  const s = G.score(V.cap[p], V.cup), pts = [s.gwang_score, Math.max(0, s.animal - 4) + s.godori, Math.max(0, s.ribbon - 4) + s.ribbon_sets, Math.max(0, s.pi - 9)][g];
  return pts ? `, ${pts}점` : '';
}
let blankEl = null;
function paintBlank(b) {
  if (!b) { if (blankEl) blankEl.hidden = true; return; }
  if (!blankEl) {
    blankEl = document.createElement('div'); blankEl.className = 'cd hand blank'; blankEl.innerHTML = `<i><img alt="" src="${BACK}" draggable="false"></i>`; table.appendChild(blankEl);
    blankEl.setAttribute('role', 'button'); blankEl.tabIndex = 0;
    blankEl.addEventListener('click', () => { if (canAct()) submit({ blank: true }); });
    blankEl.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && canAct()) { e.preventDefault(); submit({ blank: true }); } });
  }
  blankEl.hidden = false; setBox(blankEl, Object.assign({}, b, { z: 30 }));
  blankEl.setAttribute('aria-label', `더미 한 장 뒤집기${V.blanks[ME] > 1 ? `, ${kn(V.blanks[ME])} 번 남음` : ''}`);
}

/* ───── 손패 입력: 누르면 들림(+집는 소리) · 같은 패에서 떼거나 위로 쓸면 냄 · 밖으로 끌고 떼면 취소 · 길게 누르면 크게 ───── */
const canAct = () => !busy && S && S.phase === 'play' && S.turn === ME && V.phase !== 'over' && !mode;
function wireHand(el, c) {
  el._wired = true; let pr = null;
  const inside = (e) => { const r = el.getBoundingClientRect(); return e.clientX >= r.left - 4 && e.clientX <= r.right + 4 && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4; };
  el.addEventListener('pointerdown', (e) => {
    if (mode === 'target' && sel && !busy) clearSel();      // 가져올 패를 고르다가 다른 손패를 누르면 다시 고름
    if (!canAct() || pr || (e.pointerType === 'mouse' && e.button !== 0)) return;
    if (sel && sel.c !== c) clearSel();
    pr = { id: e.pointerId, x: e.clientX, y: e.clientY, long: false, swipe: false };
    try { el.setPointerCapture(e.pointerId); } catch { /* 무시 */ }
    el.classList.add('up'); sfx('pick');
    pr.t = setTimeout(() => { if (pr && !pr.moved) { pr.long = true; el.classList.remove('up'); zoomCard(c); } }, 480);
  });
  el.addEventListener('pointermove', (e) => {
    if (!pr || e.pointerId !== pr.id) return;
    const dx = e.clientX - pr.x, dy = e.clientY - pr.y;
    if (Math.hypot(dx, dy) > 9) { pr.moved = true; clearTimeout(pr.t); }
    pr.swipe = dy < -28 && Math.abs(dx) < Math.abs(dy) * 1.2;
    el.classList.toggle('up', inside(e) || pr.swipe);
  });
  const end = (e, cancel) => {
    if (!pr || (e && e.pointerId !== pr.id)) return;
    clearTimeout(pr.t); const p = pr; pr = null;
    if (p.long) return;
    if (!cancel && (inside(e) || p.swipe) && canAct()) choose(c);
    else if (!sel || sel.c !== c) el.classList.remove('up');
  };
  el.addEventListener('pointerup', (e) => end(e, false));
  el.addEventListener('pointercancel', (e) => end(e, true));
  el.addEventListener('lostpointercapture', (e) => { if (pr && e.pointerId === pr.id) end(e, false); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (canAct()) { sfx('pick'); el.classList.add('up'); choose(c); } }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const L = V.hands[0], i = L.indexOf(c), nx = L[(i + (e.key === 'ArrowRight' ? 1 : -1) + L.length) % L.length]; EL.get(nx)?.focus(); }
  });
}
function clearSel() {
  if (sel) { EL.get(sel.c)?.classList.remove('up'); }
  sel = null; document.querySelectorAll('.acts').forEach((x) => x.remove());
  if (mode === 'target') endPick();
  paintHand();
}
/* 낼 패를 골랐을 때: 흔들기·폭탄 기회 → 옆에 단추 / 바닥 두 장과 맞으면 → 가져올 패 고르기 */
function choose(c) {
  const o = G.options(S, ME)?.cards.find((x) => x.card === c); if (!o) return;
  sel = { c }; paintHand(); EL.get(c)?.classList.add('up');
  if (o.bomb || o.shake) { offer(c, o); return; }
  if (o.needTarget) { pickTarget(o.matches, (t) => submit({ card: c, target: t })); return; }
  submit({ card: c });
}
function offer(c, o) {
  document.querySelectorAll('.acts').forEach((x) => x.remove());
  const b = EL.get(c)._box, box = document.createElement('div'); box.className = 'acts';
  box.innerHTML = `<button type="button" class="hot" data-k="${o.bomb ? 'bomb' : 'shake'}">${o.bomb ? '폭탄' : '흔들기'}</button><button type="button" data-k="plain">내기</button>`;
  $('#gs').appendChild(box);
  const w = box.offsetWidth || 150; box.style.left = Math.max(6, Math.min(M.W - w - 6, b.x + b.w / 2 - w / 2)) + 'px'; box.style.top = (M.handTop - 54) + 'px';
  box.addEventListener('click', (e) => {
    const k = e.target.closest('button')?.dataset.k; if (!k) return; box.remove();
    if (k === 'bomb') submit({ card: c, bomb: true });
    else if (k === 'shake') submit({ card: c, shake: true });
    else if (o.needTarget) pickTarget(o.matches, (t) => submit({ card: c, target: t }));
    else submit({ card: c });
  });
  box.querySelector('button').focus({ preventScroll: true });
}
let pickDone = null;
function pickTarget(list, done) {
  mode = 'target'; pickDone = done; table.classList.add('dimfloor');
  { // 두 후보를 나란히 펼쳐 둘 다 다 보이게 (같은 달의 다른 패는 살짝 위로)
    const b0 = EL.get(list[0])?._box; if (b0) {
      const m = G.month(list[0]), si = V.slots[m] != null ? V.slots[m] : 0, ctr = cellXY(si), w = M.fw, gap = 4;
      list.forEach((t, i) => { const el = EL.get(t); if (el) animateTo(el, { x: Math.max(4, Math.min(M.W - w - 4, ctr.x - w - gap / 2 + i * (w + gap))), y: ctr.y - M.fh / 2, w, z: 20 + i }, 140); });
      V.floor.filter((c) => G.month(c) === m && !list.includes(c)).forEach((c, i) => { const el = EL.get(c); if (el) animateTo(el, { x: ctr.x - w / 2 + i * 6, y: ctr.y - M.fh * 1.05, w, z: 22 + i }, 140); });
    }
  }
  for (const t of list) {
    const el = EL.get(t); if (!el) continue; el.classList.add('pick'); el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', LABEL(t) + ' 가져오기');
    el.onclick = () => { if (mode === 'target' || mode === 'draw') { const f = pickDone; endPick(); f(t); } };
    el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.onclick(); } };
  }
  EL.get(list[0])?.focus({ preventScroll: true });
  live(`${CARD[list[0]].month}월 패 두 장 중 가져올 패를 골라요`);
}
function endPick() {
  table.classList.remove('dimfloor'); mode = null; pickDone = null; if (V) paint(reduce() ? 0 : 120);
  document.querySelectorAll('.cd.pick').forEach((el) => { el.classList.remove('pick'); el.onclick = null; el.onkeydown = null; el.removeAttribute('role'); el.removeAttribute('tabindex'); el.removeAttribute('aria-label'); });
}

/* ───── 진행 ───── */
let gen = 0;
async function submit(act) {
  if (busy) return;
  document.querySelectorAll('.acts').forEach((x) => x.remove());
  const r = G.play(S, ME, act);
  if (!r.ok) { clearSel(); return; }
  sel = null; await flow(r, ME);
}
async function flow(r, p) {
  const my = gen; busy = true; paintHand();
  try {
    for (;;) {
      await run(r.events, my); if (my !== gen) return;
      if (r.need === 'drawTarget') {
        V.phase = 'drawTarget';
        if (p === ME) { busy = false; const t = await new Promise((ok) => { pickTarget(S.pend.options, ok); mode = 'draw'; }); busy = true; r = G.chooseDraw(S, ME, t); }
        else { await wait(450); r = G.chooseDraw(S, p, G.botDraw(S)); }
        continue;
      }
      if (r.need === 'cup') {
        if (p === ME) { busy = false; mode = 'cup'; paintGroups(); live('국진을 열끗 또는 쌍피로 정해요'); const m = await new Promise((ok) => { cupDone = ok; }); mode = null; busy = true; r = G.chooseCup(S, ME, m); }
        else { await wait(350); r = G.chooseCup(S, p, G.botCup(S, p)); }
        continue;
      }
      if (r.need === 'gostop') {
        if (p === ME) { busy = false; const go = await askGoStop(); busy = true; r = G.goStop(S, ME, go); }
        else { await wait(650); r = G.goStop(S, p, G.botGo(S, p)); }
        continue;
      }
      break;
    }
  } finally { if (my === gen) busy = false; }
  if (my !== gen) return;
  V = visOf(S); paint(reduce() ? 0 : 120); paintHand();
  if (S.phase === 'over') { setTimeout(() => { if (my === gen) endSheet(); }, 650); return; }
  if (S.turn === BOT) botTurn(my);
  else { live('내 차례'); }
}
async function botTurn(my) {
  await wait(700); if (my !== gen || S.phase !== 'play' || S.turn !== BOT) return;
  const r = G.play(S, BOT, G.botPlay(S, BOT));
  if (r.ok) flow(r, BOT);
}
let cupDone = null;
function onGroup(p, g) {
  if (mode === 'cup' && p === ME && (g === 1 || g === 3) && cupDone) { const f = cupDone; cupDone = null; f(g === 1 ? 'A' : 'D'); return; }
  zoomGroup(p, g);
}
/* 고·스톱: 아래쪽에 같은 크기 두 단추 · 차례 연출이 끝난 뒤 나타나고, 그 전에 시작한 터치는 받지 않음 */
function askGoStop() {
  return new Promise((ok) => {
    const sc = G.score(S.cap[ME], S.cup).base, box = document.createElement('div'); box.className = 'gostop';
    box.style.top = (M.handTop + 4) + 'px';
    box.innerHTML = `<p class="sc">${sc}점${S.goes[ME] ? ` · ${S.goes[ME]}고` : ''}</p><button type="button" class="go">고</button><button type="button" class="st">스톱</button>`;
    const shown = performance.now() + 120; let done = false;
    box.addEventListener('pointerdown', (e) => { if (performance.now() < shown) e.preventDefault(); }, true);
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || done || performance.now() < shown) return; done = true;
      box.remove(); sfx('pick'); ok(b.classList.contains('go'));
    });
    $('#gs').appendChild(box); setTimeout(() => box.querySelector('.st').focus({ preventScroll: true }), 130);
    live(`${sc}점, 고 또는 스톱`);
  });
}

/* ───── 사건 연출 (규칙 엔진이 확정한 순서 그대로) ───── */
const T = () => (reduce() ? 0.35 : 1);
function word(text, c) { const el = EL.get(c), b = el && el._box; const w = document.createElement('div'); w.className = 'word'; w.textContent = text; w.style.left = (b ? b.x + b.w / 2 : M.W / 2) + 'px'; w.style.top = (b ? b.y : M.floorTop + 60) + 'px'; $('#gs').appendChild(w); setTimeout(() => w.remove(), 820); }
const SPECIAL = { jjok: '쪽', ttadak: '따닥', sweep: '싹쓸이', ppeok: '뻑', bomb: '폭탄', shake: '흔들기', selfppeok: '자뻑', takeppeok: '뻑 가져오기' };
async function run(events, my) {
  const rush = () => document.hidden || my !== gen;
  const specialTurn = events.some((e) => ['jjok', 'ttadak', 'sweep', 'bomb', 'selfppeok', 'takeppeok'].includes(e.t));
  let collected = false, lastPlay = null;
  for (const e of events) {
    if (my !== gen) return;
    if (rush()) { continue; }
    switch (e.t) {
      case 'play': {
        const p = e.p; lastPlay = e.cards[0];
        if (p === ME) { V.hands[0] = V.hands[0].filter((c) => !e.cards.includes(c)); }
        else {
          V.hands[1] -= e.cards.length;
          e.cards.forEach((c, i) => { const el = cardEl(c); face(el, true, c); const f = fanXY(Math.max(0, V.hands[1] + i), V.hands[1] + e.cards.length); setBox(el, Object.assign(f, { z: 40, w: 26 })); });
          live(`상대가 ${josa(LABEL(e.cards[0]), '을', '를')} 냈어요`);
        }
        for (const c of e.cards) { V.floor.push(c); place(V, c); }
        paint(Math.round(150 * T()), e.cards);
        await wait(150 * T());
        sfx('slap'); buzz();
        if (!reduce()) for (const c of e.cards) EL.get(c)?.animate([{ transform: tf(EL.get(c)._box) + ' rotate(3deg)' }, { transform: tf(EL.get(c)._box) }], { duration: 55, easing: 'ease-out' });
        await wait(70 * T());
        break;
      }
      case 'blank': V.blanks[e.p]--; paint(0); break;
      case 'flip': {
        const c = e.card, el = cardEl(c), xy = stockXY(); V.stock--;
        face(el, false, c); el.classList.add('fly'); setBox(el, { x: xy.x, y: xy.y, w: M.fw, z: 41 }); paintStock();
        if (!reduce()) {
          await el.animate([{ transform: tf({ x: xy.x, y: xy.y }) }, { transform: tf({ x: xy.x, y: xy.y - 9 }) }], { duration: 70, fill: 'forwards' }).finished.catch(() => {});
          sfx('flip', 170 - 75);
          await el.animate([{ transform: tf({ x: xy.x, y: xy.y - 9 }) + ' scaleY(1)' }, { transform: tf({ x: xy.x, y: xy.y - 9 }) + ' scaleY(0)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
          face(el, true, c);
          await el.animate([{ transform: tf({ x: xy.x, y: xy.y - 9 }) + ' scaleY(0)' }, { transform: tf({ x: xy.x, y: xy.y - 9 }) + ' scaleY(1)' }], { duration: 160, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
          el.getAnimations().forEach((a) => a.cancel()); el._box = { x: xy.x, y: xy.y - 9, w: M.fw, rot: 0 };
        } else { sfx('flip'); face(el, true, c); }
        live(`뒤집은 패 ${LABEL(c)}`);
        el.classList.remove('fly'); V.floor.push(c); place(V, c);
        paint(Math.round(170 * T()), [c]); await wait(180 * T());
        break;
      }
      case 'lay': break;
      case 'match': {
        const set = [e.card, ...e.with];
        set.forEach((c) => EL.get(c)?.classList.add('glow')); await wait(150 * T());
        break;
      }
      case 'ppeok': { sfx('special'); e.cards.forEach((c) => { const el = EL.get(c); el?.classList.remove('bounce'); void el?.offsetWidth; el?.classList.add('bounce'); }); word('뻑', e.cards[0]); live(`${e.month}월 뻑`); await wait(320 * T()); break; }
      case 'jjok': case 'ttadak': case 'bomb': case 'selfppeok': case 'takeppeok': case 'sweep': case 'shake':
        word(SPECIAL[e.t], lastPlay != null ? lastPlay : (e.cards && e.cards[0]));
        if (e.t === 'shake') { sfx('special'); V.shown[e.p] = V.shown[e.p].concat([e.month]); paintWho(); await wait(260 * T()); }
        break;
      case 'take': {
        const cs = e.cards;
        if (!collected) { sfx(specialTurn ? 'special' : 'collect'); collected = true; }
        if (specialTurn && !reduce()) cs.forEach((c) => { const el = EL.get(c); el?.classList.remove('bounce'); void el?.offsetWidth; el?.classList.add('bounce'); });
        V.floor = V.floor.filter((c) => !cs.includes(c)); for (const c of cs) unplace(V, G.month(c));
        V.cap[e.p] = V.cap[e.p].concat(cs);
        cs.forEach((c) => EL.get(c)?.classList.remove('glow'));
        paint(Math.round(195 * T()), cs); await wait(210 * T());
        live(`${e.p === ME ? '내가' : '상대가'} ${cs.length === 1 ? `${CARD[cs[0]].month}월 패 한 장` : kn(cs.length) + ' 장'} 획득`);
        break;
      }
      case 'cup': V.cup = e.mode; paint(Math.round(180 * T())); live(`국진은 ${e.mode === 'A' ? '열끗' : '쌍피'}`); await wait(180 * T()); break;
      case 'steal': {
        V.cap[e.from] = V.cap[e.from].filter((c) => c !== e.card); V.cap[e.to] = V.cap[e.to].concat([e.card]);
        paint(Math.round(210 * T()), [e.card]); await wait(230 * T());
        live(`${e.to === ME ? '상대 피 한 장을 가져왔어요' : '상대가 내 피 한 장을 가져갔어요'}`);
        break;
      }
      case 'score': V.cap = clone(S.cap); paintWho(); break;
      case 'go': V.goes[e.p] = e.n; paintWho(); word(e.n + '고', null); live(`${e.p === ME ? '' : '상대 '}${e.n}고`); await wait(500 * T()); break;
      case 'turn': V.turn = e.p; break;
      case 'over': break;
      default: break;
    }
  }
  document.querySelectorAll('.cd.glow').forEach((el) => el.classList.remove('glow'));
}

/* ───── 시트: 크게 보기 · 도움말 · 끝 ───── */
function sheet(html, cls = '') {
  closeSheet(); const shade = document.createElement('div'); shade.className = 'shade'; const s = document.createElement('div'); s.className = 'sheet ' + cls; s.setAttribute('role', 'dialog'); s.innerHTML = html;
  shade.addEventListener('click', closeSheet); document.body.append(shade, s); return s;
}
function closeSheet() { document.querySelectorAll('.sheet,.shade').forEach((x) => x.remove()); }
function zoomCard(c) { const s = sheet(`<img class="big" src="${ZOOM(c)}" alt="${LABEL(c)}">`, 'center'); s.addEventListener('click', closeSheet); }
function zoomGroup(p, g) {
  const cs = V.cap[p].filter((c) => groupOf(c, V.cup) === g); if (!cs.length) return;
  const s = G.score(V.cap[p], V.cup), pi = cs.reduce((a, c) => a + (G.kind(c, V.cup) === 'D' ? 2 : 1), 0);
  const pts = [s.gwang_score, Math.max(0, s.animal - 4) + s.godori, Math.max(0, s.ribbon - 4) + s.ribbon_sets, Math.max(0, s.pi - 9)][g];
  const line = g === 3 ? `피 ${pi}장${pts ? ` · ${pts}점` : ''}` : `${GROUP_NAME[g]} ${cs.length}장${pts ? ` · ${pts}점` : ''}`;
  sheet(`<div class="zoomrow">${cs.map((c) => `<figure><img src="${IMG(c)}" alt="${LABEL(c)}">${G.kind(c, V.cup) === 'D' ? '<figcaption>×2</figcaption>' : ''}</figure>`).join('')}</div><p class="sumline">${line}</p>`);
}
$('#help').onclick = () => {
  sheet(`<h3>점수</h3><table class="rules"><tr><td>광</td><td>3장 3점 (비광 포함 2점) · 4장 4점 · 5장 15점</td></tr><tr><td>열끗</td><td>5장 1점, 한 장마다 +1 · 고도리(2·4·8월 새) +5</td></tr><tr><td>띠</td><td>5장 1점, 한 장마다 +1 · 홍단·초단·청단 각 +3</td></tr><tr><td>피</td><td>10장 1점, 한 장마다 +1 · 쌍피는 2장</td></tr><tr><td>고·스톱</td><td>7점부터 · 스톱 = (점수 + 고 횟수) × 배수</td></tr><tr><td>배수</td><td>3고부터 ×2씩 · 흔들기·폭탄 · 광박 · 피박 · 열끗 7장 · 고박 각 ×2</td></tr></table>`);
};
function endSheet() {
  const res = S.result, me = res.winner === ME, nag = res.ending === 'nagari';
  const pw = res.powers || {}, PN = { shake_bomb: '흔들기·폭탄', three_plus_go: '3고 이상', gwang_bak: '광박', pi_bak: '피박', seven_animals: '열끗 7장', go_bak: '고박' };
  const tags = Object.entries(pw).filter(([, n]) => n).map(([k, n]) => `<span>${PN[k]}${n > 1 ? ' ×' + 2 ** n : ' ×2'}</span>`).join('');
  const s = sheet(`<div class="end"><img class="face" src="${petImg(nag ? myPet : me ? myPet : oppPet)}" alt=""><b>${nag ? '나가리' : me ? '이겼어요' : '졌어요'}</b>${nag ? '' : `<p class="pt">${res.score}점</p>`}${res.ending === 'chongtong' ? '<div class="pw"><span>총통</span></div>' : tags ? `<div class="pw">${tags}</div>` : ''}
    <div class="row"><button class="again" type="button" data-a="again">한 판 더</button><button class="small" type="button" data-a="exit" aria-label="나가기">${IC.no}</button></div></div>`, 'center');
  s.querySelector('[data-a="again"]').onclick = () => { closeSheet(); starterNext = nag ? 1 - S.starter : res.winner; newRound(); };
  s.querySelector('[data-a="exit"]').onclick = () => { closeSheet(); leave(); };
  s.querySelector('[data-a="again"]').focus();
  live(nag ? '나가리' : `${me ? '이겼어요' : '졌어요'}, ${res.score}점`);
}
function leave() { if (host?.close) host.close(); else location.href = '../../index.html'; }
function quitAsk() {
  if (document.querySelector('.ask')) return;
  const el = document.createElement('div'); el.className = 'ask';
  el.innerHTML = `<div><button class="quit-go" type="button" data-yes>게임 종료</button><button class="small" type="button" data-no aria-label="계속">${IC.no}</button></div>`;
  el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-no]')) el.remove(); else if (e.target.closest('[data-yes]')) { el.remove(); gen++; leave(); } });
  document.body.appendChild(el); el.querySelector('[data-yes]').focus();
}
function goBack() {
  const a = document.querySelector('.ask'); if (a) { a.remove(); return; }
  if (document.querySelector('.sheet:not(.center)') || (document.querySelector('.sheet.center') && S && S.phase !== 'over')) { closeSheet(); return; }
  if (sel || mode === 'target') { if (mode === 'target' && !sel) return; clearSel(); return; }
  quitAsk();
}
$('#exit').onclick = goBack;
window.__gsBack = goBack;
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); goBack(); } });

/* ───── 시작 ───── */
function newRound() {
  gen++; busy = false; mode = null; sel = null; closeSheet(); document.querySelectorAll('.acts,.gostop,.word').forEach((x) => x.remove());
  for (const el of EL.values()) el.remove(); EL.clear();
  S = G.newGame({ starter: starterNext, shuffle });
  V = visOf(S); metrics(); paint(0);
  sfx('shuffle');
  if (!reduce()) [...EL.values()].forEach((el, i) => el.animate([{ opacity: 0, transform: tf(Object.assign({}, el._box, stockXY())) }, { opacity: 1, transform: tf(el._box) }], { duration: 260, delay: Math.min(i * 18, 360), easing: 'ease-out', fill: 'backwards' }));
  window.__gs = { get S() { return S; }, get V() { return V; }, G, submit, get busy() { return busy; }, get mode() { return mode; } };      // 확인용
  if (S.phase === 'over') { setTimeout(endSheet, 900); return; }
  live(S.turn === ME ? '내가 먼저 시작해요' : '상대가 먼저 시작해요');
  const my = gen; if (S.turn === BOT) setTimeout(() => botTurn(my), 500); else paintHand();
}
let rz = 0;
addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (!V) return; metrics(); paint(0); }); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && V && !busy) { V = visOf(S); paint(0); } });
metrics(); newRound();
