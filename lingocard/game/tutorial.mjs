// 링고카드 — 세로 스와이프 튜토리얼 20단계 (324: 한 페이지에 한 내용 · 완전한 문장) (시작 화면 오른쪽 위 '튜토리얼'에서 엶 · 열 때마다 같은 연습 카드) · 규칙 v7 (20턴 · 진열대 5장 · 시작 교체 · 2장 중 1장)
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
const TITLES = ['화면 보기', '카드 종류', '시작할 때 바꾸기', '내 차례에 할 일', '가져오기', '붙이기', '정리', '두 장 중 한 장', '모아서 한 번에', '컬러 왕', '네 컬러 모두', '친구 칸 읽기', '앨범 칸 읽기', '카드 더미', '남은 카드는 감점', '지금 붙일까, 더 모을까?', '컬러 왕은 별 싸움', '비밀 목표', '직접 해 볼까요?', `모두 ${R.TURNS}번씩 하면 끝`];      // 324단계: 한 내용 = 한 페이지, 설명은 완전한 문장
const N = TITLES.length, LAST = N - 1, PRACTICE = TITLES.indexOf('직접 해 볼까요?');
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
const FRCAP = '친구 칸에는 진열대에서 가져간 카드만 보여요. 덱에서 나온 카드는 장수만 보여요.';
const S1CAP = ['맨 위는 친구 자리예요. 친구의 점수와 가져간 카드가 보여요.', '가운데는 진열대예요. 모두가 여기서 카드를 가져가요.', '그 아래는 내 앨범이에요. 컬러마다 모은 별이 보여요.', '맨 아래는 내 카드예요. 내 손에 든 카드예요.'];      // 324: 1쪽 설명 (하나씩)
const MULLCAP = ['게임을 시작하면 카드 세 장을 받아요.', '마음에 들지 않는 카드는 한 번 바꿀 수 있어요. 바꿀 카드를 눌러요.', '고른 카드는 내 덱 맨 아래로 가고, 덱 위에서 새 카드를 받아요.', '친구는 내가 무엇을 바꿨는지 볼 수 없어요.', '시작할 때 한 번, 마음에 들지 않는 카드를 새 카드로 바꿀 수 있어요. 바꾸지 않아도 돼요.'];      // v7: 시작 교체 (하나씩)
const DRAWCAP = ['차례에 할 일을 하고 나면, 내 덱 맨 위의 카드 두 장이 나와요.', '둘 중 한 장을 골라 손에 넣어요. 파랑을 모으고 있으니 파랑을 골라요.', '고르지 않은 카드는 내 덱 맨 아래로 가요.', '이 두 장은 나만 볼 수 있어요. 친구는 내 카드가 한 장 늘었다는 것만 알아요.', `손에 카드가 ${R.HAND_MAX}장이면 받지 않아요. 내 마지막 차례에도 받지 않아요.`, '차례마다 내 덱의 카드 두 장 가운데 한 장을 골라 받아요.'];      // v7: 2장 중 1장 (하나씩)
const TIDY = ['친구 칸을 보면, 친구가 초록 카드를 모으고 있어요.', '진열대에 친구에게 필요한 초록 카드가 있어요.', '정리를 하면 내 카드 한 장과 그 카드를 함께 버릴 수 있어요.', '이제 친구는 그 초록 카드를 가져갈 수 없어요. 정리는 친구를 막을 때 써요.'];      // 324: 정리 쪽 설명 (하나씩)
const KINGCAP = ['나는 파랑 카드 3장을 붙였어요. 별을 모두 더하면 6개예요.', '친구는 파랑 카드 2장을 붙였어요. 별을 더하면 4개예요.', `별이 더 많은 내가 파랑 왕이에요. 게임이 끝나면 ${R.KING}점을 더 받아요.`, '만약 친구도 별이 6개라면, 둘 다 왕이 아니에요.', `컬러마다 별을 더해서, 가장 많은 사람이 그 컬러의 왕이 돼요.`];      // 324
const ALLCAP = ['게임 화면 가운데의 네 칸이 내 앨범이에요. 컬러마다 카드를 한 번씩 붙여 볼까요?', `네 칸을 모두 채우면, 게임이 끝날 때 ${R.COMPLETE}점을 더 받아요. 왕이 아니어도 받아요.`];      // 324: '내 앨범'이 무엇인지 먼저
const DECKCAP = ['진열대 옆에 카드 더미가 있어요. 숫자는 더미에 남은 카드 장수예요.', '더미 맨 위 카드는 모두에게 보여요. 다음에 진열대로 나올 카드예요.', '누가 진열대에서 카드를 가져가면 빈자리가 생겨요.', '그러면 더미 맨 위 카드가 진열대 맨 오른쪽으로 와요.', '더미를 누르면 남은 카드를 컬러별로 볼 수 있어요.'];      // 324
const RESTCAP = ['게임이 끝났어요. 내 손에 카드가 3장 남았어요.', `손에 남은 카드는 한 장마다 ${R.REST}점씩 빠져요.`, '게임하는 동안 내 카드 옆의 빨간 숫자가 빠질 점수를 알려 줘요.', '그래서 내 마지막 차례에는 새 카드를 받지 않아요. 끝나기 전에 손에 든 카드를 붙여 두세요.'];
const GOALCAP = ['게임을 시작하면, 나만 아는 목표 컬러를 하나 받아요.', '목표 표시의 컬러는 카드 테두리 컬러와 같아요. 이번 목표는 보라예요.', '목표는 게임하는 동안 화면 맨 위에 계속 보여요.', `게임이 끝났을 때 내가 보라 왕이면 ${R.GOAL}점을 더 받아요.`, '목표는 게임이 끝나면 모두에게 공개돼요.'];
const actChip = (k, on) => h('span', 'tact ' + k + (on ? ' on' : ''), '<b>' + { take: '가져오기', meld: '붙이기', tidy: '정리' }[k] + '</b>');

const eqRow = (box, cls, left, right, label) => { const r = h('div', 'teq ' + cls); const l = h('span', 'tq-l'), m = h('i', 'tq-eq', '='), rr = h('span', 'tq-r'); left(l); right(rr); r.append(l, m, rr, h('b', 'tq-lab', label)); box.append(r); return r; };
const zbox = () => h('section', 'tbonus tzoom slim');
const reveal = {      // 칸을 하나씩 켬 (숫자 읽기·목표 단계 공통)
  async play(o, t) { o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on')); for (const x of o.rows) { const first = x === o.rows[0]; await (first ? wait(500) : hold()); if (t()) return; x.classList.add('on'); mark(first); } },      // 칸 하나(설명 하나)에 3초씩
  end(o) { o.boxes.forEach((x) => x.classList.add('on')); o.rows.forEach((x) => x.classList.add('on')); },
};
const tipBox = (st, cls, ic, title) => { const b = h('section', 'tbonus ttip ' + cls); if (title) b.append(h('h3', '', `<i class="tic">${ic}</i>${title}`)); st.append(b); return b; };      // 324: 쪽 제목과 겹치는 상자 제목은 안 씀
const oneOn = { async play(o, t) { o.box.classList.remove('on'); await wait(400); if (!t()) o.box.classList.add('on'); }, end(o) { o.box.classList.add('on'); } };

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
  /* 324: 지금 설명하는 곳 = 빨간 테두리·빨간 바탕 상자 (그림 뒤). 설명 글씨는 모든 쪽에서 제목 바로 아래 */
  const SPOT = '.tut-stage .hi, .tut-stage .zhi, .tut-stage .ttbar.top';
  function spot() {
    const b = built && built[cur]; if (!b) return;
    const page = b.pg;
    root.querySelectorAll('.tspot').forEach((x) => { if (x.parentNode !== page) x.remove(); });
    const els = cur === PRACTICE ? [] : [...page.querySelectorAll(SPOT)].filter((e) => e.getClientRects().length);
    let sp = page.querySelector(':scope > .tspot');
    if (!els.length) { if (sp) sp.remove(); page.classList.remove('spotting'); return; }
    const pr = page.getBoundingClientRect(); let L = 1e9, T = 1e9, R2 = -1e9, B = -1e9;
    els.forEach((e) => { const r = e.getBoundingClientRect(); L = Math.min(L, r.left); T = Math.min(T, r.top); R2 = Math.max(R2, r.right); B = Math.max(B, r.bottom); });
    if (!sp) { sp = h('div', 'tspot'); page.prepend(sp); }      // 324: 빨간 테두리 + 빨간 바탕 상자를 그림 뒤에 (설명 글씨는 맨 위)
    const pad = 8, w = Math.min(pr.width - 16, R2 - L + pad * 2);
    const left = Math.max(8, Math.min(pr.width - w - 8, L - pad - pr.left));
    sp.style.left = left + 'px'; sp.style.width = w + 'px'; sp.style.top = (T - pr.top + page.scrollTop - pad) + 'px';
    sp.style.height = (B - T + pad * 2) + 'px';
    page.classList.add('spotting');
  }
  let sweepT = 0;
  const mo = new MutationObserver(() => { if (!sweepT) sweepT = requestAnimationFrame(() => { sweepT = 0; sweep(); spot(); }); });
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  const flash = () => { const f = h('div', 'flash-shot'); document.body.append(f); setTimeout(() => f.remove(), 400); };

  /* 단계마다: build() = 처음 모습 · play(t) = 움직임 (t()가 참이면 멈춤) · end() = 끝 모습 (모션 감소) */
  const steps = [
    { // 화면 보기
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
        pg.cap.innerHTML = `카드는 노랑, 파랑, 보라, 초록 네 컬러예요. 컬러마다 별이 1~3개 있어서, 한 벌은 <b>${R.SCENES.length * R.STARS.length}장</b>이에요.`;
        return { rows: [...grid.querySelectorAll('.tk-row')] };
      },
      async play(o, t) { o.rows.forEach((r) => r.classList.remove('on')); for (const r of o.rows) { await wait(380); if (t()) return; r.classList.add('on'); } },
      end(o) { o.rows.forEach((r) => r.classList.add('on')); },
      text: `카드는 노랑, 파랑, 보라, 초록 네 컬러예요. 컬러마다 별 1개 카드 1장, 별 2개 카드 4장, 별 3개 카드 1장이 있어서 한 벌은 ${R.DECK}장이에요.`,
    },
    { // 시작할 때 바꾸기 — v7: 손패 3장 → 바꿀 카드 고르기 → 덱 맨 아래로 보내고 새 카드 받기 (3초씩)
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
    { // 내 차례에 할 일 — 세 가지 중 하나
      build(pg) {
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); const cs = ['take', 'meld', 'tidy'].map((k) => actChip(k)); chips.append(...cs);
        st.append(chips); pg.stage.append(st);
        pg.cap.textContent = '내 차례에는 가져오기, 붙이기, 정리 가운데 하나만 할 수 있어요.';
        return { cs };
      },
      async play(o, t) { o.cs.forEach((c) => c.classList.remove('on')); for (const c of o.cs) { await wait(c === o.cs[0] ? 500 : 1600); if (t()) return; o.cs.forEach((x) => x.classList.toggle('on', x === c)); } await wait(1600); if (!t()) o.cs.forEach((x) => x.classList.add('on')); },
      end(o) { o.cs.forEach((x) => x.classList.add('on')); },
      text: '내 차례에는 가져오기, 붙이기, 정리 가운데 하나만 할 수 있어요.',
    },
    { // 가져오기
      build(pg) {
        const taken = P('bath', 3, 'ragdoll'), add = P('play', 1, 'capybara');
        const shelf = [taken, P('snack', 3, 'pom'), P('bath', 2, 'golden'), P('nap', 1, 'shihtzu'), P('snack', 2, 'lop', 'golden-autumn-leaf')], hand = [P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), P('play', 2, 'korshort')];
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); chips.append(actChip('take', true), actChip('meld'), actChip('tidy'));
        const sh = row(shelf, '', 50), hd = row(hand, '', 54);
        sh.dataset.tag = '진열대'; hd.dataset.tag = '내 카드'; sh.classList.add('tagged'); hd.classList.add('tagged');
        st.append(chips, sh, hd); pg.stage.append(st);
        pg.cap.textContent = '진열대 카드 한 장을 내 손으로 가져와요. 빈자리에는 새 카드가 와요.';
        return { taken, add, sh, hd };
      },
      async play(o, t) {
        await wait(500); if (t()) return;
        o.taken.el.classList.add('sel'); await wait(700); if (t()) return;
        const from = rect(o.taken.el), last = rect(o.hd.lastElementChild), to = { left: last.left + last.width * 0.6, top: last.top, width: last.width, height: last.height };
        o.taken.el.style.visibility = 'hidden';
        await fly(layer, o.taken, from, to, { scale: 1, ms: 520 }); if (t()) return;
        this.end(o); Snd.play('clack', 0.3); say('파랑 별 3개 카드를 내 손으로 가져왔어요. 진열대에는 새 카드가 왔어요.');
      },
      end(o) { if (o.done) return; o.done = true; o.taken.el.remove(); o.hd.append(cardEl(o.taken, 'fresh')); o.sh.append(cardEl(o.add, 'enter')); },
      text: '가져오기는 진열대 카드 한 장을 내 손으로 가져오는 거예요. 빈자리에는 새 카드가 와요.',
    },
    { // 붙이기
      build(pg) {
        const a = P('bath', 1, 'maltese'), b = P('bath', 2, 'maltese'), anchor = P('bath', 3, 'ragdoll');
        const shelf = [anchor, P('snack', 3, 'pom'), P('play', 1, 'capybara'), P('nap', 1, 'shihtzu'), P('nap', 2, 'hamster', 'amethyst-stargazing')], hand = [a, b, P('play', 2, 'korshort')];
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); chips.append(actChip('take'), actChip('meld', true), actChip('tidy'));
        const sh = row(shelf, '', 50), al = albumRow(), hd = row(hand, '', 62);
        al.classList.add('plain'); sh.dataset.tag = '진열대'; al.dataset.tag = '내 앨범'; hd.dataset.tag = '내 카드'; [sh, al, hd].forEach((x) => x.classList.add('tagged'));
        st.append(chips, sh, al, hd); pg.stage.append(st);
        pg.cap.innerHTML = '진열대 카드 한 장과 <b>같은 컬러</b>의 내 카드를 함께 앨범에 붙여요.';
        const res = h('p', 'tres', `파랑 3장을 붙여서 <b>${R.groupPoints(3)}점</b>을 받았어요.`); pg.extra.append(res);
        return { a, b, anchor, al, res };
      },
      async play(o, t) {
        o.res.classList.remove('on');
        await wait(500); if (t()) return;
        o.anchor.el.classList.add('sel'); await wait(600); if (t()) return;
        o.a.el.classList.add('sel'); o.b.el.classList.add('sel'); await wait(800); if (t()) return;
        const to = rect(o.al.querySelector('[data-s="bath"]')), fr = [o.a, o.b, o.anchor].map((c) => rect(c.el));
        [o.a, o.b, o.anchor].forEach((c) => { c.el.style.visibility = 'hidden'; });
        await Promise.all([o.a, o.b, o.anchor].map((c, i) => fly(layer, c, fr[i], to, { scale: 0.3, delay: i * 60 }))); if (t()) return;
        Snd.shutter(); flash(); this.end(o); popPoints(layer, to, '+' + R.groupPoints(3), ['3장']); say('파랑 카드 3장을 앨범에 붙였어요. 3점을 받았어요.');
      },
      end(o) { [o.a, o.b, o.anchor].forEach((c) => { c.el.style.visibility = 'hidden'; }); setGroup(o.al, 'bath', [o.anchor, o.b, o.a]); o.res.classList.add('on'); },
      text: '붙이기는 진열대 카드 한 장과 같은 컬러의 내 카드를 함께 앨범에 붙이는 거예요. 다른 컬러끼리는 붙일 수 없어요.',
    },
    { // 정리 — 324: 친구 진영을 먼저 보여 주고, 친구가 원하는 진열대 카드를 내 카드와 함께 버려 막음 (2초씩)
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
    { // 두 장 중 한 장 — v7: 행동 뒤 내 덱 위 2장이 나옴 → 1장은 손으로 → 다른 1장은 덱 맨 아래로 → 나만 봄 → 6장·마지막 차례엔 없음 (3초씩)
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
    { // 모아서 한 번에
      build(pg) {
        const st = h('div', 'tstage s4');
        const ladder = h('div', 'tladder');
        [2, 3, 4, 5].forEach((n) => { const li = h('div', 'trung'); const stack = h('span', 'tstack'); for (let i = 0; i < n; i++) stack.append(h('i', 'sc-bath')); li.append(stack, h('span', 'cnt', n + '장'), h('b', 'pt', R.groupPoints(n) + '점')); ladder.append(li); });
        const cmp = h('div', 'tcmp', `<div class="no"><span>2장 + 2장</span><b>${R.groupPoints(2) * 2}점</b></div><div class="yes"><span>4장 한 번에</span><b>${R.groupPoints(4)}점</b></div>`);
        st.append(ladder, cmp); pg.stage.append(st);
        pg.cap.textContent = '카드를 많이 모아서 한 번에 붙일수록 점수가 커져요.';
        return { ladder, cmp };
      },
      async play(o, t) {
        const rs = [...o.ladder.children]; rs.forEach((x) => x.classList.remove('on')); o.cmp.classList.remove('on');
        for (const r of rs) { await wait(450); if (t()) return; r.classList.add('on'); }
        await wait(700); if (t()) return; o.cmp.classList.add('on'); say('2장은 1점, 3장은 3점, 4장은 6점, 5장은 10점이에요. 2장씩 두 번 붙이면 2점이지만, 4장을 한 번에 붙이면 6점이에요.');
      },
      end(o) { [...o.ladder.children].forEach((x) => x.classList.add('on')); o.cmp.classList.add('on'); },
      text: '카드를 많이 모아서 한 번에 붙일수록 점수가 커져요. 2장은 1점, 3장은 3점, 4장은 6점, 5장은 10점이에요.',
    },
    { // 컬러 왕 — 324: 상황으로 (내 별 합 → 친구 별 합 → 왕관 → 동점이면 왕 없음), 2초씩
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
    { // 친구 칸 읽기
      build(pg) {
        const ex = example(), st = h('div', 'tstage s7n s8v');
        const a = zbox(); const chip = seatChip(1, ex, true); a.append(chip);
        const r1 = eqRow(a, 'q-sc', (l) => l.append(h('b', 'znum', String(ex.tot[1].total))), (r) => r.append(h('span', 'zpt', '점')), '큰 숫자는 친구의 점수예요.');
        const r2 = eqRow(a, 'q-pill', (l) => ex.took.forEach((c) => l.append(kc(c))), (r) => { const cs = h('span', 'tq-cards'); ex.took.forEach((c) => cs.append(cardEl(c))); r.append(cs); }, '작은 카드는 친구가 진열대에서 가져간 카드예요.');
        const r3 = eqRow(a, 'q-hid', (l) => l.append(h('i', 'hn zhn', `<u></u><b>${ex.hidden}</b>`)), (r) => { for (let k = 0; k < ex.hidden; k++) r.append(h('i', 'zhb')); }, '뒷면 카드의 숫자는 덱에서 나온 카드의 장수예요.');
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
      build(pg) {
        const ex = example(), st = h('div', 'tstage s7n s8v');
        const b = zbox(); const slots = h('div', 'album tslots'); ['bath', 'play'].forEach((sc) => slots.append(albumSlot(sc, ex))); b.append(slots);
        const r4 = eqRow(b, 'q-my', (l) => l.append(h('b', 'znum', `<img src="${STAR}" alt="">${ex.T[0].st.bath}`)), (r) => r.append(row([P('bath', 3), P('bath', 2), P('bath', 1)], 'mini', 26)), '큰 숫자는 내가 붙인 별의 합이에요.');
        const r5 = eqRow(b, 'q-oth', (l) => { const o = h('i', 'zoth king', String(ex.T[1].st.play)); o.style.setProperty('--sc', SC2[1]); l.append(o); }, (r) => r.append(row([P('play', 2, 'ragdoll'), P('play', 2, 'ragdoll'), P('play', 1, 'ragdoll')], 'mini', 26)), '컬러 작은 숫자는 친구가 붙인 별의 합이에요.');
        const r6 = eqRow(b, 'q-king', (l) => l.append(h('i', 'zcrown', IC.crown)), (r) => r.append(h('span', 'zpt', `+${R.KING}`)), '왕관은 지금 그 컬러의 왕이라는 뜻이에요.');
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
    { // 카드 더미 — 324: 상황으로 (더미 → 맨 위 카드 → 진열대에 빈자리 → 맨 위 카드가 맨 오른쪽으로), 2초씩
      build(pg) {
        const gone = P('snack', 3, 'pom'), top = P('play', 2, 'ragdoll'), nxt = P('bath', 1, 'golden');
        const st = h('div', 'tstage');
        const sh = row([gone, P('nap', 1, 'shihtzu'), P('bath', 2, 'golden'), P('snack', 1, 'maltese'), P('nap', 2, 'lop', 'lavender-tea')], '', 50); sh.dataset.tag = '진열대'; sh.classList.add('tagged');
        const pw = h('div', 'trow tagged tpilew'); pw.dataset.tag = '카드 더미';
        const pile = h('span', 'pile pool zpile tbigpile'); pile.innerHTML = '<i></i><b>24</b>';
        const nx = h('span', 'nx'); pile.append(nx); pw.append(pile);
        const nxc = (c) => { const e = h('span', 'nxc sc-' + c.s, `<img src="${ART(c)}" alt="">${c.r < 3 ? `<img class="pt" src="${ART(c)}" alt="">` : ''}<i class="si">${SCENE_IC[c.s]}</i><b>${('<img src="' + STAR + '" alt="">').repeat(c.r)}</b>`); nx.replaceChildren(e); return e; };
        nxc(top);
        st.append(sh, pw); pg.stage.append(st);
        pg.cap.textContent = DECKCAP[0];
        return { sh, pw, pile, nx, nxc, gone, top, nxt, cnt: pile.querySelector('b'), cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = DECKCAP[k]; say(DECKCAP[k]); mark(k === 0); };
        o.pw.classList.add('hi'); cap(0); await hold(); if (t()) return;
        o.pw.classList.remove('hi'); o.nx.classList.add('zhi'); cap(1); await hold(); if (t()) return;
        o.nx.classList.remove('zhi'); o.gone.el.classList.add('sel', 'hi'); cap(2); await wait(1300); if (t()) return; o.gone.el.classList.remove('hi');
        { const r = rect(o.gone.el); o.gone.el.style.visibility = 'hidden'; await fly(layer, o.gone, r, { left: r.left, top: -r.height - 40, width: r.width, height: r.height }, { scale: 0.7, ms: 650 }); if (t()) return; o.gone.el.remove(); }
        await hold(); if (t()) return;
        cap(3);
        { const fr = rect(o.nx.firstElementChild), last = rect(o.sh.lastElementChild), to = { left: last.left + last.width + 6, top: last.top, width: last.width, height: last.height };
          o.nx.firstElementChild.style.visibility = 'hidden';
          await fly(layer, o.top, { left: fr.left, top: fr.top, width: last.width, height: last.height }, to, { scale: 1, ms: 700 }); if (t()) return; }
        Snd.play('clack', 0.3); this.end(o); await hold(); if (t()) return; o.cap.textContent = DECKCAP[4]; mark();
      },
      end(o) { if (!o.done) { o.done = true; o.gone.el.remove(); o.sh.append(cardEl(o.top, 'enter')); o.nxc(o.nxt); o.cnt.textContent = '23'; } o.pw.classList.remove('hi'); o.nx.classList.remove('zhi'); o.cap.textContent = DECKCAP[3]; },
      text: '진열대 옆 카드 더미의 숫자는 남은 카드 장수예요. 더미 맨 위 카드는 모두에게 보이고, 누가 진열대 카드를 가져가면 그 카드가 진열대 맨 오른쪽으로 와요.',
    },
    { // 남은 카드는 감점 — 324: 끝났을 때 손에 남은 카드가 한 장씩 −1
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
    { // 지금 붙일까, 더 모을까?
      build(pg) {
        const st = h('div', 'tstage s7t');
        const a = tipBox(st, 'tt-wait', null, null);
        const cmp = h('div', 'tt-cmp'), now = h('div', 'tt-opt'), more = h('div', 'tt-opt more');
        now.append(row([P('bath', 1), P('bath', 2), P('bath', 2), P('bath', 3)], 'mini', 30), h('b', '', `4장 <em>${R.groupPoints(4)}점</em>`));
        more.append(row([P('bath', 1), P('bath', 2), P('bath', 2), P('bath', 3), P('bath', 1)], 'mini', 30), h('b', '', `5장 <em>${R.groupPoints(5)}점</em>`));
        cmp.append(now, h('span', 'arr', '→'), more);
        a.append(cmp, h('p', 'tt-warn', `손에는 카드를 ${R.HAND_MAX}장까지 들 수 있어요.`));
        pg.stage.append(st);
        pg.cap.textContent = `파랑 4장을 지금 붙이면 ${R.groupPoints(4)}점이에요. 한 장 더 모아 5장을 붙이면 ${R.groupPoints(5)}점이에요.`;
        return { box: a };
      },
      ...oneOn,
      text: `파랑 4장을 지금 붙이면 ${R.groupPoints(4)}점이고, 한 장 더 모아 5장을 붙이면 ${R.groupPoints(5)}점이에요. 손에는 카드를 ${R.HAND_MAX}장까지 들 수 있으니, 남은 차례를 보고 정해요.`,
    },
    { // 컬러 왕은 별 싸움
      build(pg) {
        const st = h('div', 'tstage s7t');
        const c = tipBox(st, 'tt-king', null, null);      // 324: 상자 안 설명 없음 — 아래 한 줄로 충분
        c.append(row([P('nap', 3), P('nap', 2), P('nap', 1)], 'mini', 34));
        pg.stage.append(st);
        pg.cap.textContent = '컬러 왕은 별의 합으로 정해져요. 친구가 약한 컬러를 노려 보세요.';
        return { box: c };
      },
      ...oneOn,
      text: '컬러 왕은 별의 합으로 정해져요. 친구가 약한 컬러를 노려 보세요.',
    },
    { // 비밀 목표 — 324: 실제 카드와 같은 컬러 표시로, 받기 → 카드와 짝 → 위 막대 → 왕이면 +2 → 공개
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
    { // 9. 직접 해 보기 — 두 턴에 6점 (가져온 다음 한 번에 붙이기). 실제 규칙 함수로 진행
      build(pg) {
        const st = h('div', 'tstage s6'); pg.stage.append(st);
        const goal = h('div', 'tgoal', '<span>목표</span><b>6점</b><i></i>');
        const msg = h('p', 'tmsg'); msg.setAttribute('aria-live', 'polite');
        const again = h('button', 'secondary tagain', '다시 해보기'); again.type = 'button'; again.hidden = true;
        pg.cap.append(msg); pg.extra.append(again);
        const o = { st, msg, again, sel: null, lock: false, mine: 0 };
        const draw = () => {
          const s = o.state; st.replaceChildren();
          goal.querySelector('i').textContent = `${Math.min(2, o.mine + 1)} / 2턴 · ${s.scores[0]}점`;
          const sh = h('div', 'trow'); sh.style.setProperty('--cw', Math.round(50 * K()) + 'px');
          const tc = o.sel ? s.cards[o.sel] : null, picking = s.phase === 'draw' && !o.over;      // v7: 행동 뒤 내 덱 위 2장 중 1장
          s.shelf.forEach((id) => {
            const el = cardEl(Object.assign({ id }, s.cards[id]), id === o.sel ? 'sel' : ''); sh.append(el);
            el.tabIndex = 0; el.setAttribute('role', 'button');
            const go = () => { if (o.lock) return; o.sel = o.sel === id ? null : id; draw(); }; el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
          });
          const acts = h('div', 'tacts live');
          const opt = tc ? R.options(s, 0).melds.find((m) => m.shelf === o.sel) : null;
          const bt = h('button', 'act take', '<span>가져오기</span>'); bt.type = 'button'; bt.disabled = !tc || o.lock;
          const bm = h('button', 'act meld', '<span>붙이기</span>' + (opt ? `<b>+${opt.pts}</b>` : '')); bm.type = 'button'; bm.disabled = !opt || o.lock;
          bt.addEventListener('click', () => move({ kind: 'take', shelf: o.sel })); bm.addEventListener('click', () => move({ kind: 'meld', shelf: o.sel }));
          acts.append(bt, bm);
          const box = h('div', 'pick2 tpick on'); box.append(h('b', 'p2-cap', '1장 고르기')); const pr = h('div', 'p2-row'); box.append(pr);
          if (picking) s.draw.opts.forEach((id) => { const el = cardEl(Object.assign({ id }, s.cards[id])); el.tabIndex = 0; el.setAttribute('role', 'button'); const go = () => pick(id); el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); pr.append(el); });
          const al = albumRow(R.tally(R.albumsOf(s))[0].st); o.al = al;
          const hd = h('div', 'trow'); hd.style.setProperty('--cw', Math.round(Math.min(62, 290 / Math.max(3, s.hands[0].length)) * K()) + 'px');
          s.hands[0].forEach((id) => hd.append(cardEl(Object.assign({ id }, s.cards[id]), tc && s.cards[id].s === tc.s ? 'sel' : '')));
          st.append(goal, sh, picking ? box : acts, al, hd);
        };
        const fresh = () => {
          o.state = R.buildState({ seats: SEATS2, first: 0,
            hands: [[P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), P('play', 2, 'korshort')], [P('play', 1, 'ragdoll'), P('snack', 2, 'ragdoll'), P('nap', 2, 'ragdoll')]],
            shelf: [P('bath', 3, 'golden'), P('snack', 3, 'pom'), P('bath', 2, 'lop'), P('nap', 1, 'shihtzu'), P('play', 2, 'giraffe', 'forest-mushroom')],
            decks: [[P('nap', 2, 'maltese'), P('snack', 1, 'maltese'), P('play', 3, 'maltese')], [P('bath', 1, 'ragdoll'), P('nap', 3, 'ragdoll')]],
            pool: [P('play', 3, 'hamster'), P('snack', 1, 'panda'), P('nap', 3, 'sloth'), P('play', 2, 'giraffe'), P('snack', 2, 'capybara')] });
          o.sel = null; o.lock = false; o.mine = 0; o.over = false; msg.textContent = '두 턴 안에 6점을 만들어 보세요.'; msg.className = 'tmsg'; again.hidden = true; draw();
        };
        const move = async (a) => {
          const s = o.state; if (o.lock || !a.shelf) return;
          const scene = s.cards[a.shelf].s, r = R.act(s, 0, a); if (!r.ok) return;
          o.lock = true; o.mine += 1; o.sel = null;
          if (a.kind === 'meld') { Snd.shutter(); if (!reduced()) flash(); } else Snd.play('clack', 0.3);
          draw();
          if (a.kind === 'meld') popPoints(layer, rect(o.al.querySelector(`[data-s="${scene}"]`)), '+' + r.event.pts, [(r.event.hand.length + 1) + '장']);
          const pts = s.scores[0];
          if (o.mine >= 2 || pts >= 6) {
            o.over = true; draw();
            if (pts >= 6) { msg.textContent = '한 턴 참았다가 4장을 한 번에 붙여서 6점을 받았어요!'; msg.className = 'tmsg good'; }
            else { msg.textContent = `${pts}점을 받았어요. 먼저 가져온 다음, 한 번에 붙여 보세요.`; msg.className = 'tmsg warn'; }
            again.hidden = false; say(msg.textContent); return;
          }
          msg.className = 'tmsg';
          o.tip = a.kind === 'meld' ? `${pts}점을 받았어요. 한 장 더 모았다면 6점이었어요.` : scene === 'bath' ? '좋아요! 파랑 카드가 3장이에요. 이제 붙여 보세요.' : '파랑 카드를 모아 보세요.';
          msg.textContent = s.phase === 'draw' ? '내 덱에서 두 장이 나왔어요. 한 장을 골라요.' : o.tip;      // v7: 고른 다음에 다음 말을 보여 줌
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
      text: '내 손에는 파랑 카드가 2장 있고, 진열대에도 파랑 카드가 2장 있어요. 두 턴 안에 6점을 만들어 보세요. 진열대 카드를 누른 다음, 가져오기나 붙이기를 골라요.',
    },
    { // 모두 20번씩 하면 끝 (R.TURNS)
      build(pg) {
        const st = h('div', 'tstage s7');
        const ring = h('div', 'tseats'); const pets = ['maltese', 'ragdoll', 'pom', 'golden'];
        pets.forEach((p, i) => { const s = h('span', 'tseat'); const im = document.createElement('img'); im.src = PETIMG(p); im.alt = ''; s.append(im); s.dataset.i = i; ring.append(s); });
        const marker = h('i', 'tmark'); ring.append(marker);
        const facts = h('div', 'tfacts', `<span>각자 ${R.TURNS}턴</span><span>한 턴 ${R.TURN_MS / 1000}초</span>`);
        pg.cap.textContent = `2~4명이 차례대로 한 명당 ${R.TURNS}턴씩 해요. 점수가 가장 높은 사람이 이겨요.`;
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

  const built = [];
  TITLES.forEach((title, i) => {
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
    const b = built[i]; b.stage.replaceChildren(); b.cap.replaceChildren(); b.extra.replaceChildren(); layer.replaceChildren(); b.pg.querySelectorAll(':scope > .tspot').forEach((x) => x.remove()); b.pg.classList.remove('spotting');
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
    say(`${i + 1} / ${N} 단계, ${TITLES[i]}. ${steps[i].text}`);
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
  replay.addEventListener('click', () => { if (cur === PRACTICE) { state[PRACTICE].fresh(); return; } enter(cur, true); });
  close.addEventListener('click', () => finish(false));
  pages.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goTo(cur + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(cur - 1); }
    else if (e.key === 'Escape') finish(false);
  });
  pages.scrollTop = 0; enter(0); pages.focus({ preventScroll: true });
  return () => finish(false);
}
