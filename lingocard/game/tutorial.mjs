// 링고카드 — 세로 스와이프 튜토리얼 (v8: 조삼모사로 시작 · 설명 한 줄 · 빨간 상자와 화살표가 볼 곳을 가리킴 · 사이사이 직접 해 보기) (시작 화면 오른쪽 위 '튜토리얼'에서 엶 · 열 때마다 같은 연습 카드) · 규칙 v7 (20턴 · 진열대 5장 · 시작 교체 · 2장 중 1장)
//   · 한 화면 = 한 단계 (세로 스크롤 스냅) · 위로 밀면 다음, 아래로 밀면 이전 · 이전/다음 단추·키보드도
//   · 점수·합법 행동은 실제 게임과 같은 rules.mjs 함수(act·options·groupPoints·tally·kingsOf·standings)를 부름 · 튜토리얼 상태는 따로 (소장 기록에 손대지 않음)
//   · 단계에 들어갈 때 짧은 움직임 한 번 → 멈춰도 뜻이 남게 이름표·숫자를 화면에 남김 · 다시 보기(↻) · 모션 감소면 바로 끝 모습
import * as R from './rules.mjs?lc=7';
import { IC, SCENE_IC, STAR, ART, cardEl, sceneBadge, pill, reduced, wait, fly, crumple, popPoints, Snd } from './cards.mjs?lc=7';
const HOLD = 3000;      // 설명 하나를 읽는 시간 — 바뀐 뒤 최소 3초
let capAt = 0;
const mark = (quiet) => { capAt = performance.now(); if (!quiet) { try { Snd.bell(1175, 0.05, 0.14); } catch (e) { /* 무시 */ } } };      // 설명이 바뀔 때 가벼운 딩 + 바뀐 시각 기록 (quiet: 소리 없이 시각만)
const hold = (ms = HOLD) => wait(Math.max(0, ms - (performance.now() - capAt)));      // 설명이 바뀐 지 ms가 될 때까지 기다림
const kc = (c) => { const k = document.createElement('i'); k.className = 'kc sc-' + c.s; k.innerHTML = `<img src="${ART(c)}" alt="">${c.r < 3 ? `<img class="pt" src="${ART(c)}" alt="">` : ''}<b>${('<img src="' + STAR + '" alt="">').repeat(c.r)}</b>`; return k; };      // 324: 게임 친구 칸과 같은 작은 카드

const ALT2 = {}, PETS = ['pom', 'golden', 'ragdoll', 'hamster', 'lop', 'korshort', 'capybara', 'shihtzu', 'siamese', 'panda', 'yorkie', 'red_panda']; let petK = 0;
const nextPet = () => PETS[petK++ % PETS.length];      // 324: 예시 카드 동물을 돌아가며 (말티즈만 나오지 않게)      // 2성 예시는 네 그림을 돌아가며 (같은 그림 두 장이 나란히 안 보이게) · v7: FREE = [1성, 2성 ×4, 3성]
const P = (s, r, b, m) => ({ s, r, b: b || nextPet(), st: 'adult', m: m || R.FREE[s][r === 1 ? 0 : r === 2 ? (ALT2[s] = (ALT2[s] || 0) % 4 + 1) : R.FREE[s].length - 1] });      // 연습 카드 (펫은 예시 그림)

const SEATS2 = [{ name: '나', pet: 'maltese' }, { name: '친구', pet: 'ragdoll', ai: true }];      // 연습의 친구는 스스로 둠 (2장 중 1장도 스스로 고름)
const PETIMG = (p) => '../../yut/game/assets/pets/' + p + '.webp';

function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const K = () => Math.max(0.85, Math.min(1.3, window.innerWidth / 320, window.innerHeight / 620));      // 화면 크기에 맞춰 카드 키우기
function row(cards, cls, cw) { const r = h('div', 'trow ' + (cls || '')); r.style.setProperty('--cw', Math.round(cw * K()) + 'px'); cards.forEach((c) => r.append(c.el || (c.el = cardEl(c)))); return r; }
function albumRow(stars = {}) {      // 내 앨범 네 칸 (컬러 · 별 합)
  const a = h('div', 'talbum');
  for (const s of R.SCENES) { const sl = h('div', 'slot sc-' + s + (stars[s] ? ' has' : ''), `<span class="ic">${SCENE_IC[s]}</span><b class="my"><img src="${STAR}" alt=""><em>${stars[s] || 0}</em></b>`); sl.dataset.s = s; a.append(sl); }
  return a;
}
const setStars = (al, s, n) => { const sl = al.querySelector(`[data-s="${s}"]`); sl.classList.add('has', 'flash'); sl.querySelector('.my em').textContent = n; };
const setGroup = (al, s, cards) => { const sl = al.querySelector(`[data-s="${s}"]`); sl.classList.add('has', 'flash', 'grp'); sl.querySelector('.my').innerHTML = cards.map((c) => `<img class="mini" src="${ART(c)}" alt="">`).join(''); };      // 붙인 카드가 그대로 보이게
const rect = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
const SC2 = ['#e0785c', '#4a8fd0'];      // 게임의 자리 컬러 (나 · 친구)
function example() {      // 나: 파랑 3장(★6)·노랑 2장(★3) · 친구: 초록 3장(★5), 진열대에서 보라 ★★·★★★를 가져감, 안 보이는 카드 2장
  const A = (groups) => groups.map((g) => ({ cards: g, pts: R.groupPoints(g.length) }));
  const albums = [A([[P('bath', 3), P('bath', 2), P('bath', 1)], [P('snack', 2), P('snack', 1)]]), A([[P('play', 2, 'ragdoll'), P('play', 2, 'ragdoll'), P('play', 1, 'ragdoll')]])];
  const T = R.tally(albums);
  return { T, Kg: R.kingsOf(T), tot: R.totalsOf(albums), took: [P('nap', 2, 'ragdoll'), P('nap', 3, 'ragdoll')], hidden: 2 };
}
function seatChip(i, ex, big) {      // 게임의 참가자 칸과 같은 모양
  const el = h('div', 'seat' + (i === 0 ? ' me on' : '') + (big ? ' big' : '')); el.style.setProperty('--sc', SC2[i]);
  const im = document.createElement('img'); im.src = PETIMG(i === 0 ? 'maltese' : 'ragdoll'); im.alt = ''; el.append(im, h('span', 'nm', i === 0 ? '나' : '친구'), h('b', 'sc', String(ex.tot[i].total)));
  if (i === 1) { const kn = h('span', 'kn'); ex.took.forEach((c) => kn.append(kc(c))); if (ex.hidden) kn.append(h('i', 'hn', `<u></u><b>${ex.hidden}</b>`)); el.append(kn); }      // 가려진 손패: 카드 뒷면 + 장수 (게임 친구 칸과 같은 모양)
  return el;
}
function albumSlot(sc, ex) {      // 게임의 앨범 칸과 같은 모양: 큰 숫자 = 내 별 · 컬러 숫자 = 친구 별 · 왕관
  const k = R.SCENES.indexOf(sc), el = h('div', 'slot sc-' + sc + (ex.T[0].ct[sc] ? ' has' : '') + (ex.Kg[k] === 0 ? ' king' : ''));
  el.dataset.s = sc;
  el.innerHTML = `<span class="ic">${SCENE_IC[sc]}</span>${ex.Kg[k] === 0 ? '<i class="crown">' + IC.crown + '</i>' : ''}<b class="my"><img src="${STAR}" alt="">${ex.T[0].st[sc]}</b>`;
  const oth = h('span', 'oth'), o = h('i', ex.Kg[k] === 1 ? 'king' : '', String(ex.T[1].st[sc])); o.style.setProperty('--sc', SC2[1]); oth.append(o); el.append(oth);
  return el;
}
const FRCAP = '가져간 카드는 보여요. 덱에서 받은 카드는 장수만!';
const JOCAP = ['카드를 붙이면 점수를 받아요.', `2장씩 두 번 붙이면 ${R.groupPoints(2)}점 + ${R.groupPoints(2)}점.`, `4장을 모아서 한 번에 붙이면 ${R.groupPoints(4)}점!`, '모아서 한 번에! 이것만 기억해요.'];      // v8: 첫 쪽 — 같은 카드 네 장, 붙이는 때만 다름
const SRCCAP = ['진열대 카드는 모두의 더미에서 와요.', '누구나 가져갈 수 있어요.', '내 덱은 나만의 카드예요.', '내 덱 카드는 나만 받아요.', '진열대는 모두가, 내 덱은 나만!'];      // v8: 카드가 오는 두 곳
const S1CAP = ['맨 위는 친구 자리예요.', '가운데는 진열대예요. 모두의 카드!', '여기는 내 앨범이에요. 카드를 붙여요.', '맨 아래는 내 카드예요.'];      // 설명은 한 줄씩 (v8)
const MULLCAP = ['처음에 카드 세 장을 받아요.', '싫은 카드를 눌러요.', '새 카드로 바뀌어요.', '친구는 볼 수 없어요.', '시작할 때 딱 한 번 바꿀 수 있어요.'];
const DRAWCAP = ['내 차례가 끝나면 내 덱에서 두 장!', '모으는 파랑을 골라요.', '다른 한 장은 덱 아래로 가요.', '이 두 장은 나만 볼 수 있어요.', `손에 ${R.HAND_MAX}장이 있으면 받지 않아요.`, '차례마다 두 장 중 한 장!'];
const TIDY = ['친구가 초록 카드를 모아요.', '진열대에 초록 카드가 있어요.', '정리! 내 카드 한 장과 함께 버려요.', '친구를 막았어요!'];
const KINGCAP = ['내 파랑 별은 6개예요.', '친구의 파랑 별은 4개예요.', `별이 많은 내가 파랑 왕! +${R.KING}점`, '별이 같으면 왕이 없어요.', `컬러마다 별이 가장 많으면 왕! +${R.KING}점`];
const ALLCAP = ['내 앨범 네 칸을 모두 채워 볼까요?', `네 컬러를 모두 붙이면 +${R.COMPLETE}점!`];

const RESTCAP = ['게임 끝! 손에 세 장이 남았어요.', `남은 카드는 한 장에 −${R.REST}점이에요.`, '빨간 숫자가 빠질 점수예요.', '끝나기 전에 모두 붙여요!'];
const GOALCAP = ['나만 아는 목표 컬러를 받아요.', '이번 목표는 보라예요.', '목표는 맨 위에 보여요.', `보라 왕이 되면 +${R.GOAL}점!`, '게임이 끝나면 모두에게 보여 줘요.'];
const actChip = (k, on) => h('span', 'tact ' + k + (on ? ' on' : ''), '<b>' + { take: '가져오기', meld: '붙이기', tidy: '정리' }[k] + '</b>');

const eqRow = (box, cls, left, right, label) => { const r = h('div', 'teq ' + cls); const l = h('span', 'tq-l'), m = h('i', 'tq-eq', '='), rr = h('span', 'tq-r'); left(l); right(rr); r.append(l, m, rr, h('b', 'tq-lab', label)); box.append(r); return r; };
const zbox = () => h('section', 'tbonus tzoom slim');
const reveal = {      // 칸을 하나씩 켬 (숫자 읽기·목표 단계 공통)
  async play(o, t) { o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on')); for (const x of o.rows) { const first = x === o.rows[0]; await (first ? wait(500) : hold()); if (t()) return; x.classList.add('on'); mark(first); } },      // 칸 하나(설명 하나)에 3초씩
  end(o) { o.boxes.forEach((x) => x.classList.add('on')); o.rows.forEach((x) => x.classList.add('on')); },
};

export function openTutorial(root, { onClose }) {
  let cur = -1, tok = 0, closing = false;
  root.hidden = false; root.replaceChildren();
  const top = h('header', 'tut-top');
  const prog = h('span', 'tut-prog'); prog.setAttribute('aria-live', 'polite');
  const replay = h('button', 'tut-ic', IC.replay); replay.type = 'button'; replay.setAttribute('aria-label', '다시 보기');
  const close = h('button', 'tut-ic', IC.close); close.type = 'button'; close.setAttribute('aria-label', '닫기');
  replay.classList.add('tut-replay'); replay.innerHTML = IC.replay + '<span>다시 보기</span>';
  top.append(prog, h('span', 'tut-sp'), replay, close);      // 324: ↻ 아래 '다시 보기'
  const pages = h('div', 'tut-pages'); pages.tabIndex = 0; pages.setAttribute('aria-label', '튜토리얼 단계');
  const bot = h('footer', 'tut-bot');
  const prev = h('button', 'secondary', '이전'); prev.type = 'button';
  const next = h('button', 'action', '다음'); next.type = 'button';
  bot.append(prev, next);
  const sr = h('p', 'sr-only'); sr.setAttribute('aria-live', 'polite');
  const layer = h('div', 'fx');
  root.append(top, pages, bot, sr, layer);
  const say = (t) => { sr.textContent = t; };
  /* 324: 설명 줄바꿈 — 문장마다 한 덩어리(inline-block)로 묶어, 줄이 모자라면 한 단어만 넘어가지 않고 문장 통째로 다음 줄로 */
  const SNT = '.tut-cap, .tq-lab, .twhy p, .tmsg, .tt-tx';
  const wrapSnt = (el) => {
    if (!el || el.dataset.snt === el.innerHTML) return;
    const html = el.innerHTML.trim();
    if (!html || /class="snt"/.test(html) || [...el.children].some((c) => !/^(B|I|EM|STRONG)$/.test(c.tagName))) { el.dataset.snt = el.innerHTML; return; }      // 안에 다른 요소(문단·단추)가 있으면 건드리지 않음
    const parts = html.split(/(?<=[.?!])\s+(?=[^<>]*(?:<|$))/).filter(Boolean);
    if (parts.length < 2) { el.dataset.snt = el.innerHTML; return; }      // 한 문장은 CSS 줄 고르기만
    el.innerHTML = parts.map((x) => '<span class="snt">' + x + '</span>').join(' ');
    el.dataset.snt = el.innerHTML;
  };
  const sweep = () => root.querySelectorAll(SNT).forEach(wrapSnt);
  const popCap = () => { const b = built && built[cur], c = b && b.cap; if (!c || c.dataset.tx === c.textContent) return; c.dataset.tx = c.textContent; if (reduced()) return; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); };      // v8: 설명이 바뀌면 글씨가 살짝 떠오름 (바뀐 줄 알게)
  /* 324: 지금 설명하는 곳 = 빨간 테두리·빨간 바탕 상자 (그림 뒤). 설명 글씨는 모든 쪽에서 제목 바로 아래 */
  const SPOT = '.tut-stage .hi, .tut-stage .zhi, .tut-stage .ttbar.top';
  function spot() {
    const b = built && built[cur]; if (!b) return;
    const page = b.pg;
    root.querySelectorAll('.tspot, .tarrow').forEach((x) => { if (x.parentNode !== page) x.remove(); });
    const els = [...page.querySelectorAll(SPOT)].filter((e) => e.getClientRects().length);
    let sp = page.querySelector(':scope > .tspot'), ar = page.querySelector(':scope > .tarrow');
    if (!els.length) { if (sp) sp.remove(); if (ar) ar.remove(); page.classList.remove('spotting'); return; }
    const pr = page.getBoundingClientRect(); let L = 1e9, T = 1e9, R2 = -1e9, B = -1e9;
    els.forEach((e) => { const r = e.getBoundingClientRect(); L = Math.min(L, r.left); T = Math.min(T, r.top); R2 = Math.max(R2, r.right); B = Math.max(B, r.bottom); });
    if (!sp) { sp = h('div', 'tspot'); page.prepend(sp); }      // 324: 빨간 테두리 + 빨간 바탕 상자를 그림 뒤에 (설명 글씨는 맨 위)
    const box = els[0].closest('.tbonus'), inBox = !!box && els.every((e) => e.closest('.tbonus') === box);      // 바탕이 있는 상자 안: 뒤에 그리면 상자에 가려 안 보이므로 앞에 그리고, 화살표는 상자 위에 둠 (상자 안 글씨·그림을 가리지 않게)
    sp.classList.toggle('front', inBox);
    const pad = inBox ? 5 : 8, w = Math.min(pr.width - 16, R2 - L + pad * 2);
    const left = Math.max(8, Math.min(pr.width - w - 8, L - pad - pr.left));
    sp.style.left = left + 'px'; sp.style.width = w + 'px'; sp.style.top = (T - pr.top + page.scrollTop - pad) + 'px';
    sp.style.height = (B - T + pad * 2) + 'px';
    if (!ar) { ar = h('i', 'tarrow'); page.append(ar); }      // v8: 볼 곳을 가리키는 화살표 (상자 위에서 아래로 · 위에 자리가 없으면 아래에서 위로)
    // 화살표는 글씨·그림을 덮지 않는 자리에만: 빨간 상자 위 → 아래 → 둘 다 막혀 있으면 화살표 없이 빨간 상자만 (상자 안을 가리킬 때는 그 상자의 위·아래)
    const top = T - pr.top + page.scrollTop - pad, bot = top + B - T + pad * 2, vy = pr.top - page.scrollTop, br = inBox ? box.getBoundingClientRect() : null;
    const yA = (inBox ? Math.min(top, br.top - vy) : top) - 20, yB = (inBox ? Math.max(bot, br.bottom - vy) : bot) + 4, cx = pr.left + left + w / 2;
    const cap = page.querySelector('.tut-cap'), capY = cap ? cap.getBoundingClientRect().bottom - parseFloat(getComputedStyle(cap).paddingBottom) : 0;
    const bare = (x, y) => { const e = document.elementFromPoint(x, y + vy); return !e || e === page || e.matches('.tut-stage, .tstage, .tut-extra') || (e === cap && y + vy > capY - 5); };      // 그 점에 바탕만 있는가
    const okA = yA > 4 && [[0, 13], [-8, -4], [8, -4], [0, 4]].every(([dx, dy]) => bare(cx + dx, yA + dy));
    const okB = !okA && !inBox && yB + 18 < page.scrollTop + page.clientHeight && [[0, 0], [-8, 14], [8, 14], [0, 9]].every(([dx, dy]) => bare(cx + dx, yB + dy));
    ar.hidden = !okA && !okB; ar.classList.toggle('up', okB); ar.style.left = (left + w / 2) + 'px'; ar.style.top = (okB ? yB : yA) + 'px';
    page.classList.add('spotting');
  }
  let sweepT = 0, spotT = 0;
  const mo = new MutationObserver(() => { if (!sweepT) sweepT = requestAnimationFrame(() => { sweepT = 0; sweep(); popCap(); spot(); }); clearTimeout(spotT); spotT = setTimeout(spot, 450); });      // 카드가 움직임을 마친 뒤 한 번 더: 화살표 자리를 그때의 배치로 다시 봄
  mo.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });      // v8: .hi 를 붙이고 떼는 것만으로도 상자·화살표가 따라감
  const flash = () => { const f = h('div', 'flash-shot'); document.body.append(f); setTimeout(() => f.remove(), 400); };

  /* 직접 해 보기 (v8) — 실제 규칙 함수로 진행하고, 누를 곳을 빨간 상자와 화살표로 알려 줌
     take = 가져오기 한 번 · meld = 붙이기 한 번 · six = 두 턴 안에 6점 (조삼모사: 먼저 가져오고, 모아서 한 번에) */
  const DRILL = {
    take: { title: '해 보세요: 가져오기', start: '파랑 카드를 눌러요.', text: '진열대의 파랑 카드를 누른 다음, 가져오기를 눌러요.' },
    meld: { title: '해 보세요: 붙이기', start: '진열대의 파랑 카드를 눌러요.', text: '진열대의 파랑 카드를 누른 다음, 붙이기를 눌러요.' },
    six: { title: '해 보세요: 조삼모사', start: '두 턴 안에 6점을 만들어 보세요.', text: '내 손에는 파랑 카드가 2장 있고, 진열대에도 파랑 카드가 2장 있어요. 두 턴 안에 6점을 만들어 보세요. 진열대 카드를 누른 다음, 가져오기나 붙이기를 골라요.' },
  };
  const drill = (mode) => ({
    title: DRILL[mode].title, live: true,
    build(pg) {
      const six = mode === 'six', st = h('div', 'tstage s6'); pg.stage.append(st);
      const goal = h('div', 'tgoal', '<span>목표</span><b>6점</b><i></i>');
      const msg = h('p', 'tmsg'); msg.setAttribute('aria-live', 'polite');
      const again = h('button', 'secondary tagain', '다시 해보기'); again.type = 'button'; again.hidden = true;
      pg.cap.append(msg); pg.extra.append(again);
      const o = { st, msg, again, sel: null, lock: false, mine: 0 };
      const tell = (tx, cls) => { msg.textContent = tx; msg.className = 'tmsg' + (cls ? ' ' + cls : ''); say(tx); };
      const draw = () => {
        const s = o.state; st.replaceChildren();
        if (six) goal.querySelector('i').textContent = `${Math.min(2, o.mine + 1)} / 2턴 · ${s.scores[0]}점`;
        const sh = h('div', 'trow'); sh.style.setProperty('--cw', Math.round(50 * K()) + 'px');
        const tc = o.sel ? s.cards[o.sel] : null, picking = s.phase === 'draw' && !o.over;      // v7: 행동 뒤 내 덱 위 2장 중 1장
        const guide = !o.over && !o.lock && !picking, blue = s.shelf.filter((id) => s.cards[id].s === 'bath').sort((x, y) => s.cards[y].r - s.cards[x].r)[0];      // v8: 누를 곳(빨간 상자·화살표) — 진열대의 파랑 카드 → 단추
        s.shelf.forEach((id) => {
          const el = cardEl(Object.assign({ id }, s.cards[id]), id === o.sel ? 'sel' : ''); sh.append(el);
          if (guide && id === blue && !(tc && tc.s === 'bath')) el.classList.add('hi');
          el.tabIndex = 0; el.setAttribute('role', 'button');
          const go = () => { if (o.lock) return; o.sel = o.sel === id ? null : id; draw(); }; el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        });
        const acts = h('div', 'tacts live');
        const opt = tc ? R.options(s, 0).melds.find((m) => m.shelf === o.sel) : null;
        const bt = h('button', 'act take', '<span>가져오기</span>'); bt.type = 'button'; bt.disabled = !tc || o.lock;
        const bm = h('button', 'act meld', '<span>붙이기</span>' + (opt ? `<b>+${opt.pts}</b>` : '')); bm.type = 'button'; bm.disabled = !opt || o.lock;
        bt.addEventListener('click', () => move({ kind: 'take', shelf: o.sel })); bm.addEventListener('click', () => move({ kind: 'meld', shelf: o.sel }));
        if (guide && tc && tc.s === 'bath') ((mode === 'meld' || (six && o.mine > 0)) && opt ? bm : bt).classList.add('hi');
        if (mode !== 'meld') acts.append(bt); if (mode !== 'take') acts.append(bm);
        const box = h('div', 'pick2 tpick on'); box.append(h('b', 'p2-cap', '1장 고르기')); const pr = h('div', 'p2-row'); box.append(pr);
        if (picking) s.draw.opts.forEach((id) => { const el = cardEl(Object.assign({ id }, s.cards[id])); el.tabIndex = 0; el.setAttribute('role', 'button'); const go = () => pick(id); el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); pr.append(el); });
        const al = albumRow(R.tally(R.albumsOf(s))[0].st); o.al = al;
        const hd = h('div', 'trow'); hd.style.setProperty('--cw', Math.round(Math.min(62, 290 / Math.max(3, s.hands[0].length)) * K()) + 'px');
        s.hands[0].forEach((id) => hd.append(cardEl(Object.assign({ id }, s.cards[id]), tc && s.cards[id].s === tc.s ? 'sel' : '')));
        st.append(...(six ? [goal] : []), sh, picking ? box : acts, al, hd);
      };
      const fresh = () => {
        o.state = R.buildState({ seats: SEATS2, first: 0,
          hands: [[P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), P('play', 2, 'korshort')], [P('play', 1, 'ragdoll'), P('snack', 2, 'ragdoll'), P('nap', 2, 'ragdoll')]],
          shelf: [P('bath', 3, 'golden'), P('snack', 3, 'pom'), P('bath', 2, 'lop'), P('nap', 1, 'shihtzu'), P('play', 2, 'giraffe', 'forest-mushroom')],
          decks: [six ? [P('nap', 2, 'maltese'), P('snack', 1, 'maltese'), P('play', 3, 'maltese')] : [], [P('bath', 1, 'ragdoll'), P('nap', 3, 'ragdoll')]],      // 가져오기·붙이기 연습은 내 덱 없이 (두 장 중 한 장은 뒤에서 배움)
          pool: [P('play', 3, 'hamster'), P('snack', 1, 'panda'), P('nap', 3, 'sloth'), P('play', 2, 'giraffe'), P('snack', 2, 'capybara')] });
        o.sel = null; o.lock = false; o.mine = 0; o.over = false; o.tip = ''; msg.textContent = DRILL[mode].start; msg.className = 'tmsg'; again.hidden = true; draw();
      };
      const move = async (a) => {
        const s = o.state; if (o.lock || !a.shelf) return;
        const scene = s.cards[a.shelf].s, r = R.act(s, 0, a); if (!r.ok) return;
        o.lock = true; o.mine += 1; o.sel = null;
        if (a.kind === 'meld') { Snd.shutter(); if (!reduced()) flash(); } else Snd.play('clack', 0.3);
        draw();
        const n = a.kind === 'meld' ? r.event.hand.length + 1 : 0;
        if (n) popPoints(layer, rect(o.al.querySelector(`[data-s="${scene}"]`)), '+' + r.event.pts, [n + '장']);
        const pts = s.scores[0];
        if (!six) { o.over = true; draw(); tell(n ? `잘했어요! ${n}장을 붙여서 ${r.event.pts}점!` : '잘했어요! 카드가 내 손에 왔어요.', 'good'); again.hidden = false; return; }
        if (o.mine >= 2 || pts >= 6) {
          o.over = true; draw();
          if (pts >= 6) tell('참았다가 4장을 한 번에! 6점!', 'good'); else tell(`${pts}점이에요. 먼저 가져오고, 한 번에 붙여 봐요.`, 'warn');
          again.hidden = false; return;
        }
        msg.className = 'tmsg';
        o.tip = a.kind === 'meld' ? `${pts}점이에요. 한 장 더 모았다면 6점!` : scene === 'bath' ? '좋아요! 이제 한 번에 붙여요.' : '파랑 카드를 모아 봐요.';
        msg.textContent = s.phase === 'draw' ? '내 덱에서 두 장! 한 장을 골라요.' : o.tip;      // v7: 고른 다음에 다음 말을 보여 줌
        if (a.kind === 'meld') again.hidden = false;
        say(msg.textContent);
        if (s.phase !== 'draw') friend(s);
      };
      const pick = (id) => {      // v7: 2장 중 1장 — 나머지는 내 덱 맨 아래로 (실제 규칙 함수)
        const s = o.state; if (o.over || !R.choose(s, 0, id).ok) return;
        Snd.play('clack', 0.3); msg.textContent = o.tip; say(msg.textContent); draw(); friend(s);
      };
      const friend = async (s) => {
        await wait(reduced() ? 50 : 700);
        if (o.state !== s) return;      // 그 사이 다시 해보기를 누름
        const other = s.shelf.find((id) => s.cards[id].s !== 'bath') || s.shelf[0];      // 친구의 턴: 파랑이 아닌 카드를 가져감 (친구는 스스로 1장을 고름)
        R.act(s, 1, { kind: 'take', shelf: other });
        o.lock = false; draw();
      };
      again.addEventListener('click', fresh);
      fresh(); o.fresh = fresh;
      return o;
    },
    async play() { /* 직접 하는 단계 */ },
    end() {},
    text: DRILL[mode].text,
  });

  /* 단계마다: title = 쪽 제목 · build() = 처음 모습 · play(t) = 움직임 (t()가 참이면 멈춤) · end() = 끝 모습 (모션 감소) · live = 직접 하는 쪽 */
  const steps = [
    { // 조삼모사 (v8 첫 쪽) — 같은 파랑 네 장: 조금씩 두 번(1점 + 1점)과 모아서 한 번(6점)을 실제 카드로 나란히
      title: '하나만 기억해요: 조삼모사',
      build(pg) {
        const st = h('div', 'tstage sjo'), B = (r, b) => P('bath', r, b, r === 2 ? (b === 'maltese' ? 'aquarium-bubbles' : 'snow-globe-wish') : undefined);
        const lane = (cls, tag, groups) => {
          const l = h('div', 'tjo ' + cls), cs = h('div', 'tjo-cards'); let sum = 0;
          groups.forEach((g) => { const grp = h('span', 'tjo-g'); g.forEach((c) => grp.append(cardEl(c))); grp.append(h('b', 'tjo-p', '+' + R.groupPoints(g.length))); cs.append(grp); sum += R.groupPoints(g.length); });
          l.append(h('span', 'tjo-tag', tag), cs, h('b', 'tjo-sum', sum + '점'));
          return l;
        };
        const four = () => [B(1, 'maltese'), B(2, 'maltese'), B(2, 'golden'), B(3, 'ragdoll')];
        const a = lane('no', '조금씩', [four().slice(0, 2), four().slice(2)]), b = lane('yes', '모아서', [four()]);
        st.append(a, b); pg.stage.append(st);
        pg.cap.textContent = JOCAP[0];
        return { a, b, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = JOCAP[k]; say(JOCAP[k]); mark(k === 0); };
        this.reset(o); cap(0); await hold(2400); if (t()) return;
        o.a.classList.add('hi'); cap(1);
        for (const g of o.a.querySelectorAll('.tjo-g')) { await wait(800); if (t()) return; g.classList.add('on'); Snd.play('clack', 0.25); }
        await wait(700); if (t()) return; o.a.classList.add('on'); await hold(); if (t()) return;
        o.a.classList.remove('hi'); o.b.classList.add('hi'); cap(2);
        await wait(1000); if (t()) return; o.b.querySelector('.tjo-g').classList.add('on'); Snd.shutter();
        await wait(700); if (t()) return; o.b.classList.add('on'); await hold(); if (t()) return;
        cap(3);
      },
      reset(o) { [o.a, o.b].forEach((l) => { l.classList.remove('on', 'hi'); l.querySelectorAll('.tjo-g').forEach((g) => g.classList.remove('on')); }); },
      end(o) { [o.a, o.b].forEach((l) => { l.classList.add('on'); l.querySelectorAll('.tjo-g').forEach((g) => g.classList.add('on')); }); o.a.classList.remove('hi'); o.b.classList.add('hi'); o.cap.textContent = JOCAP[3]; },
      text: JOCAP.join(' '),
    },
    { // 화면 보기
      title: '화면 보기',
      build(pg) {
        const ex = example(), st = h('div', 'tstage s1');
        const seats = h('div', 'seats tseats tagged'); seats.style.setProperty('--n', 2); seats.append(seatChip(0, ex), seatChip(1, ex)); seats.dataset.tag = '나 · 친구';
        const sh = row([P('bath', 3, 'ragdoll'), P('play', 3, 'pom'), P('snack', 2, 'golden'), P('nap', 1, 'shihtzu'), P('play', 2, 'hamster', 'forest-mushroom')], '', 50);
        const al = h('div', 'album talbum'); R.SCENES.forEach((sc) => al.append(albumSlot(sc, ex)));
        const hd = row([P('nap', 1), P('play', 2), P('snack', 2)], '', 62);
        sh.dataset.tag = '진열대'; al.dataset.tag = '내 앨범'; hd.dataset.tag = '내 카드';
        st.append(seats, sh, al, hd); pg.stage.append(st);
        pg.cap.textContent = S1CAP[0];
        return { rows: [seats, sh, al, hd], cap: pg.cap };
      },
      async play(o, t) {      // 324: 친구 칸 → 진열대 → 내 앨범(별 모으기) → 내 카드, 하나에 2초씩 천천히 (설명 글도 같이 바뀜)
        for (let k = 0; k < o.rows.length; k++) { if (t()) return; o.rows.forEach((x, i) => x.classList.toggle('hi', i === k)); o.cap.textContent = S1CAP[k]; say(S1CAP[k]); mark(k === 0); await hold(); }
        if (!t()) { o.rows.forEach((x) => x.classList.remove('hi')); o.cap.textContent = S1CAP[0]; mark(); }
      },
      end(o) { o.rows.forEach((x) => x.classList.remove('hi')); o.cap.textContent = S1CAP[0]; },
      text: '맨 위에는 나와 친구의 자리가 있어요. 가운데 진열대는 모두가 함께 써요. 그 아래는 내 앨범이고, 맨 아래는 내 카드예요.',
    },
    { // 카드 종류
      title: '카드 종류',
      build(pg) {
        const st = h('div', 'tstage s2c');
        const grid = h('div', 'tkinds');
        grid.style.setProperty('--cw', Math.max(44, Math.min(76, Math.floor((Math.min(window.innerWidth, 440) - 28 - 5 * 5) / R.STARS.length), Math.floor((window.innerHeight - 340) / 5.9))) + 'px');      // 324: 작은 화면에서도 설명 글이 보이게 높이도 봄
        const hd = h('div', 'tk-hd'); hd.append(h('b', '', '★'), h('b', 'two', '★★'), h('b', '', '★★★')); grid.append(hd);
        R.SCENES.forEach((sc, k) => {
          const r = h('div', 'tk-row'); r.dataset.k = k;
          R.STARS.forEach((rr, i) => r.append(cardEl({ s: sc, r: rr, m: R.FREE[sc][i], b: PETS[(k * 5 + i) % PETS.length], st: 'adult' })));
          grid.append(r);
        });
        st.append(grid); pg.stage.append(st);
        pg.cap.textContent = '컬러는 네 가지, 별은 1~3개예요.';
        return { rows: [...grid.querySelectorAll('.tk-row')] };
      },
      async play(o, t) { o.rows.forEach((r) => r.classList.remove('on')); for (const r of o.rows) { await wait(380); if (t()) return; r.classList.add('on'); } },
      end(o) { o.rows.forEach((r) => r.classList.add('on')); },
      text: `카드는 노랑, 파랑, 보라, 초록 네 컬러예요. 컬러마다 별 1개 카드 1장, 별 2개 카드 4장, 별 3개 카드 1장이 있어서 한 벌은 ${R.DECK}장이에요.`,
    },
    { // 내 차례에 할 일 — 세 가지 중 하나
      title: '내 차례에 할 일',
      build(pg) {
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); const cs = ['take', 'meld', 'tidy'].map((k) => actChip(k)); chips.append(...cs);
        st.append(chips); pg.stage.append(st);
        pg.cap.textContent = '내 차례에는 셋 중 하나만 해요.';
        return { cs };
      },
      async play(o, t) { o.cs.forEach((c) => c.classList.remove('on')); for (const c of o.cs) { await wait(c === o.cs[0] ? 500 : 1600); if (t()) return; o.cs.forEach((x) => x.classList.toggle('on', x === c)); } await wait(1600); if (!t()) o.cs.forEach((x) => x.classList.add('on')); },
      end(o) { o.cs.forEach((x) => x.classList.add('on')); },
      text: '내 차례에는 가져오기, 붙이기, 정리 가운데 하나만 할 수 있어요.',
    },
    { // 가져오기
      title: '가져오기',
      build(pg) {
        const taken = P('bath', 3, 'ragdoll'), add = P('play', 1, 'capybara');
        const shelf = [taken, P('snack', 3, 'pom'), P('bath', 2, 'golden'), P('nap', 1, 'shihtzu'), P('snack', 2, 'lop', 'golden-autumn-leaf')], hand = [P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), P('play', 2, 'korshort')];
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); chips.append(actChip('take', true), actChip('meld'), actChip('tidy'));
        const sh = row(shelf, '', 50), hd = row(hand, '', 54);
        sh.dataset.tag = '진열대'; hd.dataset.tag = '내 카드'; sh.classList.add('tagged'); hd.classList.add('tagged');
        st.append(chips, sh, hd); pg.stage.append(st);
        pg.cap.textContent = '진열대 카드 한 장을 내 손으로!';
        return { taken, add, sh, hd };
      },
      async play(o, t) {
        await wait(500); if (t()) return;
        o.taken.el.classList.add('sel', 'hi'); await wait(1400); if (t()) return;
        const from = rect(o.taken.el), last = rect(o.hd.lastElementChild), to = { left: last.left + last.width * 0.6, top: last.top, width: last.width, height: last.height };
        o.taken.el.style.visibility = 'hidden';
        await fly(layer, o.taken, from, to, { scale: 1, ms: 520 }); if (t()) return;
        this.end(o); Snd.play('clack', 0.3); say('파랑 별 3개 카드를 내 손으로 가져왔어요. 진열대에는 새 카드가 왔어요.');
      },
      end(o) { if (o.done) return; o.done = true; o.taken.el.remove(); o.hd.append(cardEl(o.taken, 'fresh hi')); o.sh.append(cardEl(o.add, 'enter')); },
      text: '가져오기는 진열대 카드 한 장을 내 손으로 가져오는 거예요. 빈자리에는 새 카드가 와요.',
    },
    drill('take'),
    { // 붙이기
      title: '붙이기',
      build(pg) {
        const a = P('bath', 1, 'maltese'), b = P('bath', 2, 'maltese'), anchor = P('bath', 3, 'ragdoll');
        const shelf = [anchor, P('snack', 3, 'pom'), P('play', 1, 'capybara'), P('nap', 1, 'shihtzu'), P('nap', 2, 'hamster', 'amethyst-stargazing')], hand = [a, b, P('play', 2, 'korshort')];
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); chips.append(actChip('take'), actChip('meld', true), actChip('tidy'));
        const sh = row(shelf, '', 50), al = albumRow(), hd = row(hand, '', 62);
        al.classList.add('plain'); sh.dataset.tag = '진열대'; al.dataset.tag = '내 앨범'; hd.dataset.tag = '내 카드'; [sh, al, hd].forEach((x) => x.classList.add('tagged'));
        st.append(chips, sh, al, hd); pg.stage.append(st);
        pg.cap.textContent = '같은 컬러끼리 앨범에 붙여요.';
        const res = h('p', 'tres', `<span>3장</span><i>=</i><b>${R.groupPoints(3)}점</b>`); pg.extra.append(res);
        return { a, b, anchor, al, res };
      },
      async play(o, t) {
        o.res.classList.remove('on');
        await wait(500); if (t()) return;
        o.anchor.el.classList.add('sel', 'hi'); await wait(1400); if (t()) return;
        o.anchor.el.classList.remove('hi'); o.a.el.classList.add('sel', 'hi'); o.b.el.classList.add('sel', 'hi'); await wait(1400); if (t()) return;
        const to = rect(o.al.querySelector('[data-s="bath"]')), fr = [o.a, o.b, o.anchor].map((c) => rect(c.el));
        [o.a, o.b, o.anchor].forEach((c) => { c.el.style.visibility = 'hidden'; });
        await Promise.all([o.a, o.b, o.anchor].map((c, i) => fly(layer, c, fr[i], to, { scale: 0.3, delay: i * 60 }))); if (t()) return;
        Snd.shutter(); flash(); this.end(o); popPoints(layer, to, '+' + R.groupPoints(3), ['3장']); say('파랑 카드 3장을 앨범에 붙였어요. 3점을 받았어요.');
      },
      end(o) { [o.a, o.b, o.anchor].forEach((c) => { c.el.style.visibility = 'hidden'; c.el.classList.remove('hi'); }); setGroup(o.al, 'bath', [o.anchor, o.b, o.a]); o.al.querySelector('[data-s="bath"]').classList.add('hi'); o.res.classList.add('on'); },
      text: '붙이기는 진열대 카드 한 장과 같은 컬러의 내 카드를 함께 앨범에 붙이는 거예요. 다른 컬러끼리는 붙일 수 없어요.',
    },
    drill('meld'),
    { // 모아서 한 번에 — v8: 실제 카드 묶음(2·3·4·5장) 옆에 점수
      title: '모아서 한 번에',
      build(pg) {
        const st = h('div', 'tstage s4');
        const ladder = h('div', 'tladder'), pets = ['maltese', 'golden', 'ragdoll', 'pom', 'lop'], stars = [2, 1, 2, 3, 2], arts = ['aquarium-bubbles', undefined, 'snow-globe-wish', undefined, 'aquarium-bubbles'];
        [2, 3, 4, 5].forEach((n) => { const li = h('div', 'trung'); const stack = h('span', 'tstack'); for (let i = 0; i < n; i++) stack.append(cardEl(P('bath', stars[i], pets[i], arts[i]))); li.append(stack, h('span', 'cnt', n + '장'), h('b', 'tpts', R.groupPoints(n) + '점')); ladder.append(li); });
        st.append(ladder); pg.stage.append(st);
        pg.cap.textContent = '한 번에 많이 붙일수록 점수가 커져요.';
        return { ladder };
      },
      async play(o, t) {
        const rs = [...o.ladder.children]; rs.forEach((x) => x.classList.remove('on'));
        for (const r of rs) { await wait(r === rs[0] ? 600 : 1100); if (t()) return; r.classList.add('on'); Snd.play('clack', 0.2); }
        say('2장은 1점, 3장은 3점, 4장은 6점, 5장은 10점이에요.');
      },
      end(o) { [...o.ladder.children].forEach((x) => x.classList.add('on')); },
      text: '카드를 많이 모아서 한 번에 붙일수록 점수가 커져요. 2장은 1점, 3장은 3점, 4장은 6점, 5장은 10점이에요.',
    },
    { // 카드는 두 곳에서 (v8) — 진열대 카드는 모두의 더미에서(누구나 가져감) · 내 덱 카드는 나만 받음
      title: '카드는 두 곳에서 와요',
      build(pg) {
        const st = h('div', 'tstage ssrc'), top = P('play', 2, 'ragdoll', 'forest-mushroom'), mine = P('bath', 2, 'maltese', 'aquarium-bubbles');
        const all = h('div', 'tsrc all'), me = h('div', 'tsrc me');
        const pile = h('span', 'pile pool zpile', '<i></i><b>24</b>'), deck = h('span', 'pile tdeck', '<i></i>');
        const sh = row([P('snack', 3, 'pom'), P('nap', 1, 'shihtzu'), P('bath', 2, 'golden', 'snow-globe-wish'), P('snack', 1, 'capybara')], '', 44), hd = row([P('bath', 1, 'maltese'), P('bath', 3, 'maltese')], '', 44);
        const slotA = cardEl(top), slotB = cardEl(mine); slotA.style.visibility = slotB.style.visibility = 'hidden'; sh.append(slotA); hd.append(slotB);
        sh.dataset.tag = '진열대'; hd.dataset.tag = '내 카드'; sh.classList.add('tagged'); hd.classList.add('tagged');
        all.append(h('b', 'tsrc-tag', '모두의 카드'), pile, h('i', 'tsrc-ar', IC.up), sh);
        me.append(h('b', 'tsrc-tag', '나만의 카드'), deck, h('i', 'tsrc-ar', IC.up), hd);
        st.append(all, me); pg.stage.append(st);
        pg.cap.textContent = SRCCAP[0];
        return { all, me, pile, deck, slotA, slotB, top, mine, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = SRCCAP[k]; say(SRCCAP[k]); mark(k === 0); };
        const send = async (from, slot, card) => { const fr = rect(from), to = rect(slot); await fly(layer, card, { left: fr.left + fr.width / 2 - to.width / 2, top: fr.top + fr.height / 2 - to.height / 2, width: to.width, height: to.height }, to, { scale: 1, ms: 700 }); };
        this.reset(o); o.all.classList.add('hi'); cap(0); await wait(1000); if (t()) return;
        await send(o.pile, o.slotA, o.top); if (t()) return; o.slotA.style.visibility = ''; Snd.play('clack', 0.3);
        await hold(); if (t()) return; cap(1); await hold(); if (t()) return;
        o.all.classList.remove('hi'); o.me.classList.add('hi'); cap(2); await wait(1000); if (t()) return;
        await send(o.deck, o.slotB, o.mine); if (t()) return; o.slotB.style.visibility = ''; Snd.play('clack', 0.3);
        await hold(); if (t()) return; cap(3); await hold(); if (t()) return;
        o.me.classList.remove('hi'); cap(4);
      },
      reset(o) { o.slotA.style.visibility = o.slotB.style.visibility = 'hidden'; o.all.classList.remove('hi'); o.me.classList.remove('hi'); },
      end(o) { o.slotA.style.visibility = o.slotB.style.visibility = ''; o.all.classList.remove('hi'); o.me.classList.remove('hi'); o.cap.textContent = SRCCAP[4]; },
      text: SRCCAP.join(' '),
    },
    { // 두 장 중 한 장 — v7: 행동 뒤 내 덱 위 2장이 나옴 → 1장은 손으로 → 다른 1장은 덱 맨 아래로 → 나만 봄 → 6장·마지막 차례엔 없음 (3초씩)
      title: '두 장 중 한 장',
      build(pg) {
        const pick = P('bath', 2, 'maltese', 'aquarium-bubbles'), other = P('nap', 2, 'maltese', 'lavender-tea');
        const st = h('div', 'tstage');
        const box = h('div', 'pick2 tpick'); box.append(h('b', 'p2-cap', '1장 고르기')); const pr = h('div', 'p2-row'); box.append(pr);
        pr.append(pick.el = cardEl(pick), other.el = cardEl(other));
        const hd = row([P('bath', 1, 'maltese'), P('bath', 3, 'maltese'), P('play', 1, 'maltese')], '', 58);
        const slot = cardEl(pick, 'fresh'); slot.style.visibility = 'hidden'; hd.append(slot);      // 받을 자리를 미리 잡아 둠 (카드가 와도 쪽 크기가 달라지지 않게)
        const pw = h('div', 'trow tagged tdeckw'); pw.dataset.tag = '내 덱'; const pile = h('span', 'pile tdeck', '<i></i>'); pw.append(pile);
        hd.dataset.tag = '내 카드'; hd.classList.add('tagged');
        st.append(box, hd, pw); pg.stage.append(st);
        pg.cap.textContent = DRAWCAP[0];
        return { pick, other, box, pr, hd, slot, pile, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = DRAWCAP[k]; say(DRAWCAP[k]); mark(k === 0); };
        this.reset(o); cap(0); await wait(700); if (t()) return;
        o.box.classList.add('on'); Snd.play('clack', 0.25); await hold(); if (t()) return;
        cap(1); o.pick.el.classList.add('sel'); await hold(); if (t()) return;
        { const fr = rect(o.pick.el), to = rect(o.slot);
          await fly(layer, o.pick, fr, to, { scale: to.width / fr.width, ms: 560 }); if (t()) return;
          o.slot.style.visibility = ''; Snd.play('clack', 0.3); }
        cap(2); o.other.el.classList.add('dead'); await wait(900); if (t()) return;
        { const fr = rect(o.other.el), to = rect(o.pile.firstElementChild); await fly(layer, o.other, fr, to, { scale: 0.3, ms: 620 }); if (t()) return; }
        this.fin(o); await hold(); if (t()) return;
        cap(3); await hold(); if (t()) return;
        cap(4); await hold(); if (t()) return;
        cap(5);
      },
      reset(o) { o.box.classList.remove('on'); o.pick.el.classList.remove('sel'); o.other.el.classList.remove('dead'); o.slot.style.visibility = 'hidden'; },
      fin(o) { o.box.classList.add('on'); o.pick.el.classList.add('sel'); o.other.el.classList.add('dead'); o.slot.style.visibility = ''; },      // 끝 모습: 고른 장 표시 · 다른 장 흐리게 · 손에 새 카드
      end(o) { this.fin(o); o.cap.textContent = DRAWCAP[5]; },
      text: `${DRAWCAP[0]} 둘 중 한 장을 골라 손에 넣어요. ${DRAWCAP[2]} 이 두 장은 나만 볼 수 있어요. ${DRAWCAP[4]}`,      // 번역은 240자까지라 요점만 (lang.js t())
    },
    drill('six'),
    { // 정리 — 324: 친구 진영을 먼저 보여 주고, 친구가 원하는 진열대 카드를 내 카드와 함께 버려 막음 (2초씩)
      title: '정리',
      build(pg) {
        const ex = Object.assign(example(), { took: [P('play', 2, 'ragdoll'), P('play', 1, 'ragdoll')], hidden: 2 });
        const want = P('play', 3, 'pom'), junk = P('snack', 1, 'maltese'), add = P('nap', 2, 'lop');
        const st = h('div', 'tstage');
        const fr = h('div', 'seats tseats tagged'); fr.style.setProperty('--n', 1); fr.append(seatChip(1, ex)); fr.dataset.tag = '친구';
        const chips = h('div', 'tacts'); const tidy = actChip('tidy'); chips.append(actChip('take'), actChip('meld'), tidy);
        const sh = row([P('bath', 2, 'golden'), want, P('snack', 3, 'golden'), P('nap', 1, 'shihtzu'), P('snack', 2, 'yorkie', 'honey-toast-picnic')], '', 50), hd = row([P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), junk], '', 54);
        sh.dataset.tag = '진열대'; hd.dataset.tag = '내 카드'; sh.classList.add('tagged'); hd.classList.add('tagged');
        st.append(fr, chips, sh, hd); pg.stage.append(st);
        pg.cap.textContent = TIDY[0];
        return { fr, tidy, want, junk, add, sh, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = TIDY[k]; say(TIDY[k]); mark(k === 0); };
        o.fr.classList.add('hi'); cap(0); await hold(); if (t()) return;
        o.fr.classList.remove('hi'); o.want.el.classList.add('sel', 'hi'); cap(1); await hold(); if (t()) return;
        o.tidy.classList.add('on'); o.junk.el.classList.add('sel', 'hi'); cap(2); await hold(); if (t()) return;
        o.want.el.classList.remove('hi'); o.junk.el.classList.remove('hi');
        const fr = [o.junk, o.want].map((c) => rect(c.el));      // 324: 두 장이 그 자리에서 구겨지며 사라짐
        [o.junk, o.want].forEach((c) => { c.el.style.visibility = 'hidden'; });
        Snd.crumple(); await Promise.all([o.junk, o.want].map((c, i) => crumple(layer, c, fr[i], { delay: i * 90 }))); if (t()) return;
        mark(); this.end(o);
      },
      end(o) { if (!o.done) { o.done = true; o.junk.el.remove(); o.want.el.remove(); o.sh.append(cardEl(o.add, 'enter')); } o.fr.classList.remove('hi'); o.tidy.classList.add('on'); o.cap.textContent = TIDY[3]; },
      text: '정리는 내 카드 한 장과 진열대 카드 한 장을 함께 버리는 거예요. 친구가 모으는 컬러의 카드를 진열대에서 치워서, 친구를 막을 때 써요.',
    },
    { // 컬러 왕 — 324: 상황으로 (내 별 합 → 친구 별 합 → 왕관 → 동점이면 왕 없음), 2초씩
      title: '컬러 왕',
      build(pg) {
        const mineB = [P('bath', 3, 'maltese'), P('bath', 2, 'maltese'), P('bath', 1, 'maltese')], yoursB = [P('bath', 2, 'ragdoll'), P('bath', 2, 'ragdoll')], extra = P('bath', 2, 'ragdoll');
        const st = h('div', 'tstage s6b');
        const king = h('section', 'tbonus tb-king on sc-bath');      // 324: 왕 표시는 그 컬러로
        king.append(h('h3', '', `<i class="crown">${IC.crown}</i>컬러 왕 <b>+${R.KING}</b>`));
        const vs = h('div', 'tvs');
        const line = (who, pet, cards) => { const ln = h('div', 'tvl'); ln.append(h('span', 'who', `<img src="${PETIMG(pet)}" alt="">${who}`)); const rw = row(cards, 'mini', 34); ln.append(rw); const sum = h('b', 'sum', `<img src="${STAR}" alt=""><em>0</em>`); ln.append(sum, h('span', 'got')); vs.append(ln); return { ln, rw, sum: sum.querySelector('em'), got: ln.querySelector('.got') }; };
        const me = line('나', 'maltese', mineB), fr = line('친구', 'ragdoll', yoursB);
        const same = h('p', 'tsame', '');
        king.append(vs, same); st.append(king); pg.stage.append(st);
        pg.cap.textContent = KINGCAP[0];
        return { me, fr, same, extra, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = KINGCAP[k]; say(KINGCAP[k]); mark(k === 0); };
        const count = async (el, n) => { for (let i = 1; i <= n; i++) { el.textContent = i; await wait(170); if (t()) return; } };
        this.reset(o);
        o.me.ln.classList.add('on', 'hi'); cap(0); await count(o.me.sum, 6); await hold(); if (t()) return;
        o.me.ln.classList.remove('hi'); o.fr.ln.classList.add('on', 'hi'); cap(1); await count(o.fr.sum, 4); await hold(); if (t()) return;
        o.fr.ln.classList.remove('hi'); o.me.ln.classList.add('win', 'hi'); o.me.got.innerHTML = `<i class="crown">${IC.crown}</i>+${R.KING}`; cap(2); Snd.play('clack', 0.2); await hold(); if (t()) return;
        o.fr.rw.append(o.extra.el || (o.extra.el = cardEl(o.extra))); o.fr.sum.textContent = 6; o.me.ln.classList.remove('win'); o.me.got.innerHTML = ''; o.same.textContent = '별이 같으면 왕이 없어요.'; o.same.classList.add('hit'); o.fr.ln.classList.add('hi'); cap(3); await hold(); if (t()) return;
        mark(); this.end(o);
      },
      reset(o) { o.me.ln.classList.remove('hi'); o.fr.ln.classList.remove('hi'); o.me.ln.classList.remove('on', 'win'); o.fr.ln.classList.remove('on'); o.me.sum.textContent = 0; o.fr.sum.textContent = 0; o.me.got.innerHTML = ''; o.same.textContent = ''; o.same.classList.remove('hit'); if (o.extra.el) o.extra.el.remove(); },
      end(o) { if (o.extra.el) o.extra.el.remove(); o.me.ln.classList.remove('hi'); o.fr.ln.classList.remove('hi'); o.me.ln.classList.add('on', 'win'); o.fr.ln.classList.add('on'); o.me.sum.textContent = 6; o.fr.sum.textContent = 4; o.me.got.innerHTML = `<i class="crown">${IC.crown}</i>+${R.KING}`; o.same.textContent = '별이 같으면 왕이 없어요.'; o.same.classList.remove('hit'); o.cap.textContent = KINGCAP[4]; },
      text: `게임이 끝나면 컬러마다 앨범에 붙인 별을 더해요. 별이 가장 많은 사람이 그 컬러의 왕이 되어 ${R.KING}점을 받아요. 별이 같으면 왕이 없어요.`,
    },
    { // 네 컬러 모두 — 324: 게임 화면 가운데의 '내 앨범' 네 칸이 하나씩 채워지고 마지막에 완성 +3 (게임과 같은 모양)
      title: '네 컬러 모두',
      build(pg) {
        const st = h('div', 'tstage');
        const cards = R.SCENES.map((sc, k) => P(sc, [1, 2, 1, 2][k], 'maltese'));
        const hd = row(cards, '', 56); hd.dataset.tag = '붙일 카드'; hd.classList.add('tagged');
        const al = albumRow({}); al.dataset.tag = '내 앨범'; al.classList.add('tagged', 'tall-al');
        st.append(hd, al); pg.stage.append(st);
        pg.cap.textContent = ALLCAP[0];
        return { cards, hd, al, cap: pg.cap };
      },
      async play(o, t) {
        this.reset(o); o.cap.textContent = ALLCAP[0]; say(ALLCAP[0]); o.al.classList.add('hi');
        await wait(900); if (t()) return;
        for (const c of o.cards) {
          const sl = o.al.querySelector(`[data-s="${c.s}"]`), fr = rect(c.el), to = rect(sl);
          c.el.style.visibility = 'hidden';
          await fly(layer, c, fr, { left: to.left + to.width / 2 - fr.width * 0.25, top: to.top, width: fr.width, height: fr.height }, { scale: 0.4, ms: 480 }); if (t()) return;
          setStars(o.al, c.s, c.r); Snd.play('clack', 0.15); await wait(560); if (t()) return;
        }
        await wait(400); if (t()) return;
        this.end(o); say(ALLCAP[1]); Snd.shutter();
      },
      reset(o) { o.hd.style.visibility = ''; o.cards.forEach((c) => { c.el.style.visibility = ''; }); o.al.classList.remove('complete', 'hi'); o.al.querySelectorAll('.slot').forEach((sl) => { sl.classList.remove('has', 'flash'); sl.querySelector('.my em').textContent = '0'; }); },
      end(o) { o.cards.forEach((c) => { c.el.style.visibility = 'hidden'; setStars(o.al, c.s, c.r); }); o.hd.style.visibility = 'hidden'; o.al.classList.remove('hi'); o.al.classList.add('complete'); o.cap.textContent = ALLCAP[1]; },
      text: `게임 화면 가운데의 내 앨범 네 칸(노랑, 파랑, 보라, 초록)에 모두 한 번 이상 붙이면, 게임이 끝날 때 ${R.COMPLETE}점을 더 받아요. 그 컬러의 왕이 아니어도 받아요.`,
    },
    { // 남은 카드는 감점 — 324: 끝났을 때 손에 남은 카드가 한 장씩 −1
      title: '남은 카드는 감점',
      build(pg) {
        const hand = [P('bath', 1, 'maltese'), P('nap', 2, 'maltese'), P('snack', 1, 'maltese')];
        const st = h('div', 'tstage');
        const sc = h('div', 'tscore', `<img src="${PETIMG('maltese')}" alt=""><span>나</span><b>20</b>`);
        const hw = h('div', 'thandw'); const rest = h('span', 'rest', '<i></i><b>−3</b>'); const hd = row(hand, '', 62); hd.dataset.tag = '내 카드'; hd.classList.add('tagged'); hw.append(rest, hd);
        st.append(sc, hw); pg.stage.append(st);
        pg.cap.textContent = RESTCAP[0];
        return { hand, hd, rest, num: sc.querySelector('b'), cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = RESTCAP[k]; say(RESTCAP[k]); mark(k === 0); };
        o.hand.forEach((c) => c.el.classList.remove('dead')); o.num.textContent = '20'; o.rest.classList.remove('zhi');
        o.hd.classList.add('hi'); cap(0); await hold(); if (t()) return;
        cap(1); await wait(600);
        for (let i = 0; i < o.hand.length; i++) { if (t()) return; const c = o.hand[i]; c.el.classList.add('dead'); popPoints(layer, rect(c.el), '−' + R.REST); o.num.textContent = String(20 - (i + 1) * R.REST); Snd.play('clack', 0.15); await wait(800); }
        await hold(); if (t()) return;
        o.hd.classList.remove('hi'); o.rest.classList.add('zhi'); cap(2); await hold(); if (t()) return;
        mark(); this.end(o);
      },
      end(o) { o.hand.forEach((c) => c.el.classList.add('dead')); o.num.textContent = String(20 - 3 * R.REST); o.hd.classList.remove('hi'); o.rest.classList.remove('zhi'); o.cap.textContent = RESTCAP[3]; },
      text: `게임이 끝날 때 손에 남은 카드는 한 장마다 ${R.REST}점씩 빠져요. 그래서 내 마지막 차례에는 새 카드를 받지 않아요.`,
    },
    { // 비밀 목표 — 324: 실제 카드와 같은 컬러 표시로, 받기 → 카드와 짝 → 위 막대 → 왕이면 +2 → 공개
      title: '비밀 목표',
      build(pg) {
        const st = h('div', 'tstage');
        const bar = h('div', 'ttbar'); bar.append(h('i', 'tback big'));
        const chip = h('span', 'goal-chip zg', `<i class="gfl">${IC.goal}</i>${sceneBadge('nap').outerHTML}<b>+${R.GOAL}</b>`); chip.hidden = true; bar.append(chip);
        const nap = [P('nap', 2, 'maltese'), P('nap', 3, 'maltese')]; const cr = row(nap, '', 56); cr.style.opacity = '0';
        const al = albumRow({ bath: 3, snack: 2 }); al.style.opacity = '0';
        st.append(bar, cr, al); pg.stage.append(st);
        pg.cap.textContent = GOALCAP[0];
        return { bar, chip, back: bar.firstElementChild, nap, cr, al, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = GOALCAP[k]; say(GOALCAP[k]); mark(k === 0); };
        this.reset(o); cap(0); await wait(900); if (t()) return;
        o.back.classList.add('flip'); await wait(350); if (t()) return; o.back.hidden = true; o.chip.hidden = false; o.chip.classList.add('pop'); Snd.play('clack', 0.2); await hold(); if (t()) return;
        o.cr.style.opacity = '1'; o.cr.classList.add('hi'); o.chip.classList.add('hi'); cap(1); await hold(); if (t()) return;
        o.cr.classList.remove('hi'); o.chip.classList.remove('hi');
        o.bar.classList.add('top'); cap(2); await hold(HOLD - 500); if (t()) return;
        o.bar.classList.remove('top'); o.al.style.opacity = '1'; await wait(500); if (t()) return;
        setStars(o.al, 'nap', 5); const sl = o.al.querySelector('[data-s="nap"]'); sl.classList.add('king'); sl.insertAdjacentHTML('afterbegin', `<i class="crown">${IC.crown}</i>`);
        o.chip.classList.add('hit'); o.al.classList.add('hi'); popPoints(layer, rect(sl), '+' + R.GOAL); Snd.shutter(); cap(3); await hold(); if (t()) return;
        mark(); this.end(o);
      },
      reset(o) { o.al.classList.remove('hi'); o.cr.classList.remove('hi'); o.chip.classList.remove('hi'); o.back.hidden = false; o.back.classList.remove('flip'); o.chip.hidden = true; o.chip.classList.remove('pop', 'hit'); o.cr.style.opacity = '0'; o.al.style.opacity = '0'; o.bar.classList.remove('top'); const sl = o.al.querySelector('[data-s="nap"]'); sl.classList.remove('has', 'king', 'flash'); sl.querySelector('.my em').textContent = '0'; const k = sl.querySelector('.crown'); if (k) k.remove(); },
      end(o) { o.al.classList.remove('hi'); o.back.hidden = true; o.chip.hidden = false; o.chip.classList.add('hit'); o.cr.style.opacity = '1'; o.al.style.opacity = '1'; o.bar.classList.remove('top'); const sl = o.al.querySelector('[data-s="nap"]'); if (!sl.querySelector('.crown')) { setStars(o.al, 'nap', 5); sl.classList.add('king'); sl.insertAdjacentHTML('afterbegin', `<i class="crown">${IC.crown}</i>`); } o.cap.textContent = GOALCAP[4]; },
      text: `게임을 시작하면 나만 아는 비밀 목표 컬러를 하나 받아요. 목표는 게임하는 동안 화면 맨 위에 보여요. 게임이 끝났을 때 그 컬러의 왕이 되면 ${R.GOAL}점을 더 받아요. 목표는 게임이 끝나면 모두에게 공개돼요.`,
    },
    { // 친구 칸 읽기
      title: '친구 칸 읽기',
      build(pg) {
        const ex = example(), st = h('div', 'tstage s7n s8v');
        const a = zbox(); const chip = seatChip(1, ex, true); a.append(chip);
        const r1 = eqRow(a, 'q-sc', (l) => l.append(h('b', 'znum', String(ex.tot[1].total))), (r) => r.append(h('span', 'zpt', '점')), '친구 점수');
        const r2 = eqRow(a, 'q-pill', (l) => ex.took.forEach((c) => l.append(kc(c))), (r) => { const cs = h('span', 'tq-cards'); ex.took.forEach((c) => cs.append(cardEl(c))); r.append(cs); }, '진열대에서 가져간 카드');
        const r3 = eqRow(a, 'q-hid', (l) => l.append(h('i', 'hn zhn', `<u></u><b>${ex.hidden}</b>`)), (r) => { for (let k = 0; k < ex.hidden; k++) r.append(h('i', 'zhb')); }, '덱에서 받은 카드 수');
        st.append(a); pg.stage.append(st);
        pg.cap.classList.add('tcap-l'); pg.cap.textContent = FRCAP;      // 위쪽 큰 설명: 진열대에서 가져간 카드만 보이고 덱에서 나온 카드는 장수만
        const hiOf = [chip.querySelector('.sc'), [...chip.querySelectorAll('.kc')], chip.querySelector('.hn')];
        return { rows: [r1, r2, r3], boxes: [a], hiOf };
      },
      async play(o, t) {
        o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on'));
        for (let k = 0; k < o.rows.length; k++) { await (k ? hold() : wait(500)); if (t()) return; o.hiOf.forEach((x, i) => [].concat(x || []).forEach((e) => e.classList.toggle('zhi', i === k))); o.rows[k].classList.add('on'); mark(k === 0); }
        await hold(); if (!t()) o.hiOf.forEach((x) => [].concat(x || []).forEach((e) => e.classList.remove('zhi')));
      },
      end(o) { reveal.end(o); o.hiOf.forEach((x) => [].concat(x || []).forEach((e) => e.classList.remove('zhi'))); },
      text: `친구 칸에서 큰 숫자는 친구의 점수예요. 작은 카드는 친구가 진열대에서 가져간 카드예요. ${FRCAP}`,
    },
    { // 앨범 칸 읽기
      title: '앨범 칸 읽기',
      build(pg) {
        const ex = example(), st = h('div', 'tstage s7n s8v');
        const b = zbox(); const slots = h('div', 'album tslots'); ['bath', 'play'].forEach((sc) => slots.append(albumSlot(sc, ex))); b.append(slots);
        const r4 = eqRow(b, 'q-my', (l) => l.append(h('b', 'znum', `<img src="${STAR}" alt="">${ex.T[0].st.bath}`)), (r) => r.append(row([P('bath', 3), P('bath', 2), P('bath', 1)], 'mini', 26)), '내가 붙인 별');
        const r5 = eqRow(b, 'q-oth', (l) => { const o = h('i', 'zoth king', String(ex.T[1].st.play)); o.style.setProperty('--sc', SC2[1]); l.append(o); }, (r) => r.append(row([P('play', 2, 'ragdoll'), P('play', 2, 'ragdoll'), P('play', 1, 'ragdoll')], 'mini', 26)), '친구가 붙인 별');
        const r6 = eqRow(b, 'q-king', (l) => l.append(h('i', 'zcrown', IC.crown)), (r) => r.append(h('span', 'zpt', `+${R.KING}`)), '지금 이 컬러의 왕');
        st.append(b); pg.stage.append(st);
        const hiOf = [slots.querySelector('[data-s=bath] .my'), slots.querySelector('[data-s=play] .oth'), slots.querySelector('[data-s=bath] .crown')];
        return { rows: [r4, r5, r6], boxes: [b], hiOf };
      },
      async play(o, t) {
        o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on'));
        for (let k = 0; k < o.rows.length; k++) { await (k ? hold() : wait(500)); if (t()) return; o.hiOf.forEach((x, i) => x && x.classList.toggle('zhi', i === k)); o.rows[k].classList.add('on'); mark(k === 0); }
        await hold(); if (!t()) o.hiOf.forEach((x) => x && x.classList.remove('zhi'));
      },
      end(o) { reveal.end(o); o.hiOf.forEach((x) => x && x.classList.remove('zhi')); },
      text: '내 앨범 칸에서 큰 숫자는 내가 그 컬러에 붙인 별의 합이에요. 컬러 작은 숫자는 친구가 붙인 별의 합이고, 왕관은 지금 그 컬러의 왕이라는 뜻이에요.',
    },
    { // 시작할 때 바꾸기 — v7: 손패 3장 → 바꿀 카드 고르기 → 덱 맨 아래로 보내고 새 카드 받기 (3초씩)
      title: '시작할 때 바꾸기',
      build(pg) {
        const keep = P('bath', 2, 'maltese', 'snow-globe-wish'), outs = [P('nap', 1, 'maltese'), P('play', 1, 'maltese')], ins = [P('bath', 1, 'maltese'), P('snack', 2, 'maltese', 'honey-toast-picnic')];
        const st = h('div', 'tstage');
        const sh = row([P('bath', 3, 'ragdoll'), P('snack', 3, 'pom'), P('bath', 2, 'golden', 'aquarium-bubbles'), P('nap', 2, 'lop', 'lavender-tea'), P('play', 2, 'capybara', 'greenhouse-seedling')], '', 50);
        const hd = row([outs[0], keep, outs[1]], '', 62), btn = h('span', 'tact mull', '<b>그대로</b>');
        const pw = h('div', 'trow tagged tdeckw'); pw.dataset.tag = '내 덱'; const pile = h('span', 'pile tdeck', '<i></i>'); pw.append(pile);
        sh.dataset.tag = '진열대'; hd.dataset.tag = '내 카드'; sh.classList.add('tagged'); hd.classList.add('tagged');
        st.append(sh, btn, hd, pw); pg.stage.append(st);
        pg.cap.textContent = MULLCAP[0];
        return { keep, outs, ins, hd, btn, pile, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = MULLCAP[k]; say(MULLCAP[k]); mark(k === 0); };
        this.reset(o); o.hd.classList.add('hi'); cap(0); await hold(); if (t()) return;
        o.hd.classList.remove('hi'); cap(1); await wait(800); if (t()) return;
        for (let k = 0; k < 2; k++) { o.outs[k].el.classList.add('swap'); Snd.play('clack', 0.2); o.btn.classList.add('on'); o.btn.innerHTML = `<b>바꾸기</b><i>${k + 1}</i>`; await wait(700); if (t()) return; }
        await hold(); if (t()) return;
        cap(2);
        const pr = rect(o.pile.firstElementChild), fr = o.outs.map((c) => rect(c.el));
        o.outs.forEach((c) => { c.el.style.visibility = 'hidden'; });
        await Promise.all(o.outs.map((c, i) => fly(layer, c, fr[i], pr, { scale: 0.3, ms: 560, delay: i * 120 }))); if (t()) return;
        Snd.play('clack', 0.25);
        await Promise.all(o.ins.map((c, i) => fly(layer, c, { left: pr.left + pr.width / 2 - fr[i].width / 2, top: pr.top + pr.height / 2 - fr[i].height / 2, width: fr[i].width, height: fr[i].height }, fr[i], { scale: 1, ms: 560, delay: i * 120 }))); if (t()) return;
        this.fin(o); Snd.play('clack', 0.3); await hold(); if (t()) return;
        cap(3); await hold(); if (t()) return;
        cap(4);
      },
      reset(o) { o.done = false; o.hd.replaceChildren(cardEl(o.outs[0]), o.keep.el || cardEl(o.keep), cardEl(o.outs[1])); o.outs[0].el = o.hd.children[0]; o.keep.el = o.hd.children[1]; o.outs[1].el = o.hd.children[2]; o.btn.classList.remove('on'); o.btn.innerHTML = '<b>그대로</b>'; },
      fin(o) { if (!o.done) { o.done = true; o.hd.replaceChildren(cardEl(o.ins[0], 'fresh'), o.keep.el, cardEl(o.ins[1], 'fresh')); } o.hd.classList.remove('hi'); o.btn.classList.add('on'); o.btn.innerHTML = '<b>바꾸기</b><i>2</i>'; },      // 끝 모습: 새 카드 두 장(NEW) · 바꾸기 2
      end(o) { this.fin(o); o.cap.textContent = MULLCAP[4]; },
      text: MULLCAP.join(' '),
    },
    { // 모두 20번씩 하면 끝 (R.TURNS)
      title: `모두 ${R.TURNS}번씩 하면 끝`,
      build(pg) {
        const st = h('div', 'tstage s7');
        const ring = h('div', 'tseats'); const pets = ['maltese', 'ragdoll', 'pom', 'golden'];
        pets.forEach((p, i) => { const s = h('span', 'tseat'); const im = document.createElement('img'); im.src = PETIMG(p); im.alt = ''; s.append(im); s.dataset.i = i; ring.append(s); });
        const marker = h('i', 'tmark'); ring.append(marker);
        const facts = h('div', 'tfacts', `<span>각자 ${R.TURNS}턴</span><span>한 턴 ${R.TURN_MS / 1000}초</span>`);
        pg.cap.textContent = `한 명당 ${R.TURNS}번씩! 점수가 높으면 이겨요.`;
        const scores = [14, 14, 12, 9], r = R.standings(scores, [], 4);
        const res = h('ol', 'trank');
        scores.forEach((v, i) => { const li = h('li', r.winners.includes(i) ? 'win' : '', `<img src="${PETIMG(pets[i])}" alt=""><b>${v}</b>${r.winners.includes(i) ? '<i class="crown"></i>' : ''}`); li.setAttribute('aria-label', v + '점' + (r.winners.includes(i) ? ', 공동 1위' : '')); res.append(li); });
        const joint = h('p', 'tjoint', r.tie === 'joint' ? '점수가 같으면 함께 1등이에요.' : '');
        st.append(ring, facts, res, joint); pg.stage.append(st);
        const fin = h('div', 'actions');
        const done = h('button', 'action', '게임하기'); done.type = 'button'; done.id = 'tut-done';      // 324: 바로 게임 화면으로
        const restart = h('button', 'secondary', '처음부터'); restart.type = 'button'; restart.id = 'tut-restart';
        done.addEventListener('click', () => finish(true, true)); restart.addEventListener('click', () => goTo(0));
        fin.append(restart, done); pg.extra.append(fin);
        return { ring, marker, res, joint };
      },
      async play(o, t) {
        o.res.classList.remove('on'); o.joint.classList.remove('on');
        const seats = [...o.ring.querySelectorAll('.tseat')];
        for (let k = 0; k < 8; k++) { if (t()) return; const s = seats[k % 4], rr = rect(s), base = rect(o.ring); o.marker.style.transform = `translateX(${rr.left - base.left + rr.width / 2 - 7}px)`; seats.forEach((x) => x.classList.toggle('on', x === s)); await wait(420); }
        if (t()) return; o.res.classList.add('on'); await wait(500); if (t()) return; o.joint.classList.add('on'); mark(); say('14점, 14점, 12점, 9점이면 앞의 두 사람이 함께 1등이에요.');
      },
      end(o) { o.res.classList.add('on'); o.joint.classList.add('on'); },
      text: `2~4명이 차례대로 한 명당 ${R.TURNS}턴씩 해요. 한 턴은 ${R.TURN_MS / 1000}초이고, 시간이 지나면 저절로 둬요. 점수가 가장 높은 사람이 이기고, 점수가 같으면 함께 1등이에요.`,
    },
  ];

  const N = steps.length, LAST = N - 1;
  const built = [];
  steps.forEach(({ title }, i) => {
    const pg = h('article', 'tut-page'); pg.dataset.i = i; pg.setAttribute('aria-label', `${i + 1} / ${N} 단계, ${title}`);
    const hd = h('h2', 'tut-h'); hd.textContent = title;
    const stage = h('div', 'tut-stage'), cap = h('div', 'tut-cap'), extra = h('div', 'tut-extra');
    pg.append(hd, stage, cap, extra);
    if (i < LAST) pg.append(h('div', 'tut-cue', IC.up + '<span>Swipe</span>'));      // 324
    pages.append(pg);
    built.push({ pg, stage, cap, extra });
  });
  const state = built.map((b, i) => steps[i].build(b));
  requestAnimationFrame(() => built.forEach((_, j) => fit(j)));      // 324: 모든 쪽 크기를 미리 → 넘길 때 작아졌다 커지지 않음
  function rebuild(i) {      // 다시 보기: 그 단계를 처음 모습으로
    const b = built[i]; b.stage.replaceChildren(); b.cap.replaceChildren(); b.extra.replaceChildren(); layer.replaceChildren(); b.pg.querySelectorAll(':scope > .tspot, :scope > .tarrow').forEach((x) => x.remove()); b.pg.classList.remove('spotting');
    state[i] = steps[i].build(b);
  }
  /* 324: 동화책처럼 — 쪽마다 남는 높이에 맞춰 그림 부분(stage)을 키워 꽉 채움 (작은 화면에서는 줄여서 넘치지 않게) */
  function fit(i, keep) {
    const b = built[i]; if (!b) return;
    const st = b.stage;
    if (keep && b.z) { st.style.zoom = b.z; return; }
    st.style.zoom = '';
    const page = b.pg, cs = getComputedStyle(page), gap = parseFloat(cs.rowGap) || 10;
    const other = [...page.children].filter((c) => c !== st && c.offsetHeight).reduce((a, c) => a + c.offsetHeight + gap, 0);
    const avail = page.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - other - 8;
    const h0 = st.getBoundingClientRect().height; if (!h0 || avail <= 0) return;
    let z = Math.max(0.7, Math.min(2.2, avail * 0.8 / h0));      // 80%까지만 채워 그림과 설명이 화면 가운데(눈높이)에 모이게
    const ok = () => st.scrollWidth <= st.clientWidth + 1 && st.getBoundingClientRect().height <= avail + 2;
    st.style.zoom = z.toFixed(3);
    while (z > 0.72 && !ok()) { z -= 0.04; st.style.zoom = z.toFixed(3); }
    st.style.zoom = b.z = (z * 0.97).toFixed(3);      // 애니메이션 중 카드가 늘어날 여유
  }
  let fitT = 0; const onResize = () => { clearTimeout(fitT); fitT = setTimeout(() => { built.forEach((b) => { b.z = 0; }); built.forEach((_, j) => fit(j)); spot(); }, 150); };
  window.addEventListener('resize', onResize);
  function enter(i, again = false) {
    if (i === cur && !again) return;
    cur = i; const my = ++tok; const stopped = () => my !== tok || closing;
    prog.textContent = `${i + 1} / ${N}`;
    prev.disabled = i === 0; next.hidden = i === LAST;
    rebuild(i); fit(i, true);
    say(`${i + 1} / ${N} 단계, ${steps[i].title}. ${steps[i].text}`);
    if (reduced()) { steps[i].end(state[i]); return; }
    mark();      // 쪽이 바뀌어 새 설명이 나올 때도 딩
    Promise.resolve(steps[i].play(state[i], stopped)).catch(() => {});
  }
  function goTo(i) {
    i = Math.max(0, Math.min(LAST, i));
    const pg = built[i].pg;
    pages.scrollTo({ top: pg.offsetTop, behavior: reduced() ? 'auto' : 'smooth' });
    if (reduced()) enter(i);
  }
  function finish(done, play) { if (closing) return; closing = true; tok++; io.disconnect(); mo.disconnect(); window.removeEventListener('resize', onResize); root.hidden = true; root.replaceChildren(); onClose(!!done, !!play); }
  /* 한 번 밀면 한 단계에서 멈춤 (스냅) → 화면 가운데 온 단계를 재생 */
  const io = new IntersectionObserver((ents) => { for (const e of ents) if (e.isIntersecting && e.intersectionRatio > 0.6) enter(+e.target.dataset.i); }, { root: pages, threshold: [0.6] });
  built.forEach((b) => io.observe(b.pg));
  prev.addEventListener('click', () => goTo(cur - 1));
  next.addEventListener('click', () => goTo(cur + 1));
  replay.addEventListener('click', () => { if (steps[cur].live) { state[cur].fresh(); return; } enter(cur, true); });
  close.addEventListener('click', () => finish(false));
  pages.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goTo(cur + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(cur - 1); }
    else if (e.key === 'Escape') finish(false);
  });
  pages.scrollTop = 0; enter(0); pages.focus({ preventScroll: true });
  return () => finish(false);
}
