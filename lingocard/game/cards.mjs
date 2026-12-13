// 링고카드 — 카드·아이콘·소리 (게임 화면과 튜토리얼이 같이 씀)
//   그림은 앱에 이미 있는 것만: 포토카드(pc/series-01) · 별(pc/rarity-star.webp) · 펫 얼굴(yut/game/assets/pets) · 소리(yut/game/assets/audio)
import * as R from './rules.mjs';

export const ROOT = '../../';
export const PET = (id) => ROOT + 'yut/game/assets/pets/' + R.okBreed(id) + '.webp';
export const ART = (c) => ROOT + 'pc/series-01/' + R.okBreed(c.b) + '/' + (c.st === 'baby' && c.r < 3 ? 'baby' : 'adult') + '/s' + c.r + '-' + String(R.artNo(c.m, c.r)).padStart(2, '0') + '.webp';
export const STAR = ROOT + 'pc/rarity-star.webp';
const svg = (d, w = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const SCENE_IC = {
  snack: svg('<path d="M3.5 11.5h17a8.5 7 0 0 1-17 0z" fill="currentColor" stroke="none"/><path d="M8 9c0-1.6 1.6-1.6 1.6-3.2M12.6 9c0-1.6 1.6-1.6 1.6-3.2"/>'),
  bath: svg('<circle cx="8.5" cy="14.5" r="4.5" fill="currentColor" stroke="none"/><circle cx="16.5" cy="9" r="3.2"/><circle cx="17" cy="17" r="2"/><circle cx="9.5" cy="5.8" r="1.6"/>'),
  nap: svg('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" fill="currentColor" stroke="none"/><path d="M15 4h4l-4 4h4"/>', 2),
  play: svg('<circle cx="12" cy="12" r="8.5"/><path d="M4.5 9.8c5 1.6 10 1.6 15 0M9 20c1.3-5.2 1.2-10.6-1.2-15.6"/>', 2.2),
};
export const IC = {
  back: svg('<path d="M15 5l-7 7 7 7"/>', 2.6),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>', 2.6),
  wave: svg('<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M15 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/>', 2),
  quiet: svg('<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 9 5 6m0-6-5 6"/>', 2),
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  ok: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 3),
  no: svg('<path d="M6 6l12 12M18 6L6 18"/>', 3),
  invite: svg('<path d="M12 5v14M5 12h14"/>', 2.4),
  tidy: svg('<path d="M14 3l-4 9"/><path d="M6 12h9l-1.2 8.5H7.2z" fill="currentColor"/><path d="M9 15v3M12 15v3"/>', 2.2),
  exit: svg('<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>', 2.4),
  replay: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>', 2.4),
  up: svg('<path d="M12 20V5M6 11l6-6 6 6"/>', 2.6),
  take: svg('<path d="M12 4v11M7 11l5 5 5-5"/><path d="M5 20h14"/>', 2.6),
  meld: svg('<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 7l1.6-3h4.8L16 7"/><circle cx="12" cy="13.5" r="3.4"/>', 2.2),
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18V8l4.5 4L12 5l4.5 7L21 8v10z" fill="currentColor"/></svg>',
  goal: svg('<path d="M6 21V3.5"/><path d="M6 4h11.5l-2.6 4.2 2.6 4.3H6z" fill="currentColor"/>', 2.2),      // 324: 목표 = 깃발 (예전 과녁 모양이 놀이 공 문양과 헷갈림)
  eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/>', 2),
};
export const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
/* 카드 한 장: 사진 + 장면 배지(아이콘·글자) + 별 */
export function cardEl(c, cls = '') {
  const el = document.createElement('div');
  el.className = 'card r' + c.r + (cls ? ' ' + cls : '');
  if (c.id) el.dataset.id = c.id;
  el.dataset.s = c.s; el.dataset.r = c.r;
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', R.SCENE_KO[c.s] + ' ' + c.r + '성' + (R.TITLES[c.m] ? ', ' + R.TITLES[c.m] : ''));
  el.innerHTML = `<img class="art" src="${ART(c)}" alt="" draggable="false" loading="eager" decoding="async"><span class="sc sc-${c.s}">${SCENE_IC[c.s]}${R.SCENE_KO[c.s]}</span><span class="st">${('<img src="' + STAR + '" alt="">').repeat(c.r)}</span>`;
  return el;
}
export function sceneBadge(s) {
  const el = document.createElement('span'); el.className = 'sc sc-' + s; el.innerHTML = SCENE_IC[s] + R.SCENE_KO[s]; return el;
}
/* 작은 알약: 장면 색 + 별 수 (남이 가져간 사진 표시용) */
export function pill(c) {
  const el = document.createElement('i'); el.className = 'pill sc-' + c.s; el.textContent = c.r;
  el.setAttribute('aria-label', R.SCENE_KO[c.s] + ' ' + c.r + '성'); return el;
}
/* 소리: 앱 설정을 따름. 찰칵은 짧은 합성음 (파일 없음) */
let AC = null;
const audio = {};
export const Snd = {
  on: () => true,
  play(name, vol = 0.5) {
    if (!Snd.on()) return;
    try { const a = audio[name] || (audio[name] = new Audio(ROOT + 'yut/game/assets/audio/' + name + '.wav')); a.volume = vol; a.currentTime = 0; a.play().catch(() => {}); } catch (e) { /* 무시 */ }
  },
  bell(freq = 880, gain = 0.16, dur = 0.3) {      // 딩 (파일 없이 만드는 종소리 — 윷놀이 시작 연출과 같은 소리)
    if (!Snd.on()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state !== 'running') AC.resume().catch(() => {});
      const t = AC.currentTime + 0.005, out = AC.createGain();
      out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(gain, t + 0.004); out.gain.exponentialRampToValueAtTime(0.0005, t + dur); out.connect(AC.destination);
      for (const [m, a] of [[1, 1], [2.01, 0.32], [3.97, 0.1]]) { const o = AC.createOscillator(), og = AC.createGain(); o.type = 'sine'; o.frequency.value = freq * m; og.gain.value = a; o.connect(og); og.connect(out); o.start(t); o.stop(t + dur + 0.05); }
    } catch (e) { /* 무시 */ }
  },
  shutter() {
    if (!Snd.on()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const t = AC.currentTime, len = Math.floor(AC.sampleRate * 0.09), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3) * (i < len * 0.3 || i > len * 0.55 ? 1 : 0.25);
      const src = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter();
      f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = 0.35;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(AC.destination); src.start(t);
    } catch (e) { /* 무시 */ }
  },
};
export const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* 한 사진을 A 자리에서 B 자리로 날리기 (WAAPI) — 끝나면 지움 */
export async function fly(layer, c, from, to, { ms = 520, scale = 0.5, delay = 0, keep = false } = {}) {
  const el = cardEl(c);
  const w = from.width;
  el.style.setProperty('--cw', w + 'px');
  el.style.left = from.left + 'px'; el.style.top = from.top + 'px';
  layer.appendChild(el);
  if (reduced()) { if (!keep) el.remove(); return el; }
  const dx = to.left + to.width / 2 - (from.left + w / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const an = el.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 30}px) scale(${(1 + scale) / 2}) rotate(-6deg)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(${scale})` }], { duration: ms, delay, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
  await an.finished.catch(() => {});
  if (!keep) el.remove();
  return el;
}
export function popPoints(layer, at, label, chips = []) {
  const el = document.createElement('div'); el.className = 'pts';
  el.style.left = Math.max(90, Math.min(window.innerWidth - 90, at.left + at.width / 2)) + 'px'; el.style.top = Math.max(110, at.top + at.height / 2) + 'px';
  el.innerHTML = `<b>${esc(label)}</b>${chips.length ? '<span>' + chips.map((x) => '<i>' + esc(x) + '</i>').join('') + '</span>' : ''}`;
  layer.appendChild(el); setTimeout(() => el.remove(), 1400);
  return el;
}
