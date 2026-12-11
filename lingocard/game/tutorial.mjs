// 링고카드 — 세로 스와이프 튜토리얼 10단계 (시작 화면 오른쪽 위 '튜토리얼'에서 엶 · 열 때마다 같은 연습 카드) · 규칙 v3
//   · 한 화면 = 한 단계 (세로 스크롤 스냅) · 위로 밀면 다음, 아래로 밀면 이전 · 이전/다음 단추·키보드도
//   · 점수·합법 행동은 실제 게임과 같은 rules.mjs 함수(act·options·groupPoints·tally·kingsOf·standings)를 부름 · 튜토리얼 상태는 따로 (소장 기록에 손대지 않음)
//   · 단계에 들어갈 때 짧은 움직임 한 번 → 멈춰도 뜻이 남게 이름표·숫자를 화면에 남김 · 다시 보기(↻) · 모션 감소면 바로 끝 모습
import * as R from './rules.mjs';
import { IC, SCENE_IC, STAR, ART, cardEl, sceneBadge, pill, reduced, wait, fly, popPoints, Snd } from './cards.mjs';

const P = (s, r, b, m) => ({ s, r, b: b || 'maltese', st: 'adult', m: m || R.FREE[s][r === 1 ? 0 : r === 2 ? 1 : 3] });      // 연습 카드 (펫은 예시 그림)
const TITLES = ['화면 보기', '카드 종류', '한 턴에 하나만 해요', '붙이기', '모아서 한 번에 붙여요', '끝나면 보너스 두 가지', '숫자 읽기', '이렇게 머리를 써요', '덱 위 사진 · 남은 손패', '비밀 목표', '직접 해 볼까요?', `모두 ${R.TURNS}번씩 하면 끝`];
const N = TITLES.length, LAST = N - 1, PRACTICE = TITLES.indexOf('직접 해 볼까요?');
const SEATS2 = [{ name: '나', pet: 'maltese' }, { name: '친구', pet: 'ragdoll' }];
const PETIMG = (p) => '../../yut/game/assets/pets/' + p + '.webp';

function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const K = () => Math.max(0.85, Math.min(1.3, window.innerWidth / 320, window.innerHeight / 620));      // 화면 크기에 맞춰 카드 키우기
function row(cards, cls, cw) { const r = h('div', 'trow ' + (cls || '')); r.style.setProperty('--cw', Math.round(cw * K()) + 'px'); cards.forEach((c) => r.append(c.el || (c.el = cardEl(c)))); return r; }
function albumRow(stars = {}) {      // 내 앨범 네 칸 (장면 · 별 합)
  const a = h('div', 'talbum');
  for (const s of R.SCENES) { const sl = h('div', 'slot sc-' + s + (stars[s] ? ' has' : ''), `<span class="ic">${SCENE_IC[s]}</span><b class="my"><img src="${STAR}" alt=""><em>${stars[s] || 0}</em></b>`); sl.dataset.s = s; a.append(sl); }
  return a;
}
const setStars = (al, s, n) => { const sl = al.querySelector(`[data-s="${s}"]`); sl.classList.add('has', 'flash'); sl.querySelector('.my em').textContent = n; };
const setGroup = (al, s, cards) => { const sl = al.querySelector(`[data-s="${s}"]`); sl.classList.add('has', 'flash', 'grp'); sl.querySelector('.my').innerHTML = cards.map((c) => `<img class="mini" src="${ART(c)}" alt="">`).join(''); };      // 붙인 사진이 그대로 보이게
const rect = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };
const SC2 = ['#e0785c', '#4a8fd0'];      // 게임의 자리 색 (나 · 친구)
function example() {      // 나: 목욕 3장(★6)·간식 2장(★3) · 친구: 놀이 3장(★5), 진열대에서 낮잠 ★★·★★★를 가져감, 안 보이는 사진 2장
  const A = (groups) => groups.map((g) => ({ cards: g, pts: R.groupPoints(g.length) }));
  const albums = [A([[P('bath', 3), P('bath', 2), P('bath', 1)], [P('snack', 2), P('snack', 1)]]), A([[P('play', 2, 'ragdoll'), P('play', 2, 'ragdoll'), P('play', 1, 'ragdoll')]])];
  const T = R.tally(albums);
  return { T, Kg: R.kingsOf(T), tot: R.totalsOf(albums), took: [P('nap', 2, 'ragdoll'), P('nap', 3, 'ragdoll')], hidden: 2 };
}
function seatChip(i, ex, big) {      // 게임의 참가자 칸과 같은 모양
  const el = h('div', 'seat' + (i === 0 ? ' me on' : '') + (big ? ' big' : '')); el.style.setProperty('--sc', SC2[i]);
  const im = document.createElement('img'); im.src = PETIMG(i === 0 ? 'maltese' : 'ragdoll'); im.alt = ''; el.append(im, h('span', 'nm', i === 0 ? '나' : '친구'), h('b', 'sc', String(ex.tot[i].total)));
  if (i === 1) { const kn = h('span', 'kn'); ex.took.forEach((c) => kn.append(pill(c))); kn.append(h('i', 'hid', String(ex.hidden))); el.append(kn); }
  return el;
}
function albumSlot(sc, ex) {      // 게임의 앨범 칸과 같은 모양: 큰 숫자 = 내 별 · 색 숫자 = 친구 별 · 왕관
  const k = R.SCENES.indexOf(sc), el = h('div', 'slot sc-' + sc + (ex.T[0].ct[sc] ? ' has' : '') + (ex.Kg[k] === 0 ? ' king' : ''));
  el.dataset.s = sc;
  el.innerHTML = `<span class="ic">${SCENE_IC[sc]}</span>${ex.Kg[k] === 0 ? '<i class="crown">' + IC.crown + '</i>' : ''}<b class="my"><img src="${STAR}" alt="">${ex.T[0].st[sc]}</b>`;
  const oth = h('span', 'oth'), o = h('i', ex.Kg[k] === 1 ? 'king' : '', String(ex.T[1].st[sc])); o.style.setProperty('--sc', SC2[1]); oth.append(o); el.append(oth);
  return el;
}
const actChip = (k, on) => h('span', 'tact ' + k + (on ? ' on' : ''), IC[k] + '<b>' + { take: '가져오기', meld: '붙이기', tidy: '정리' }[k] + '</b>');

export function openTutorial(root, { onClose }) {
  let cur = -1, tok = 0, closing = false;
  root.hidden = false; root.replaceChildren();
  const top = h('header', 'tut-top');
  const prog = h('span', 'tut-prog'); prog.setAttribute('aria-live', 'polite');
  const replay = h('button', 'tut-ic', IC.replay); replay.type = 'button'; replay.setAttribute('aria-label', '다시 보기');
  const close = h('button', 'tut-ic', IC.close); close.type = 'button'; close.setAttribute('aria-label', '닫기');
  top.append(prog, h('span', 'tut-sp'), replay, close);
  const pages = h('div', 'tut-pages'); pages.tabIndex = 0; pages.setAttribute('aria-label', '튜토리얼 단계');
  const bot = h('footer', 'tut-bot');
  const prev = h('button', 'secondary', '이전'); prev.type = 'button';
  const next = h('button', 'action', '다음'); next.type = 'button';
  bot.append(prev, next);
  const sr = h('p', 'sr-only'); sr.setAttribute('aria-live', 'polite');
  const layer = h('div', 'fx');
  root.append(top, pages, bot, sr, layer);
  const say = (t) => { sr.textContent = t; };
  const flash = () => { const f = h('div', 'flash-shot'); document.body.append(f); setTimeout(() => f.remove(), 400); };

  /* 단계마다: build() = 처음 모습 · play(t) = 움직임 (t()가 참이면 멈춤) · end() = 끝 모습 (모션 감소) */
  const steps = [
    { // 1. 화면 보기 — 게임 화면과 같은 배치 (숫자 뜻은 '숫자 읽기' 단계에서 그림으로)
      build(pg) {
        const ex = example(), st = h('div', 'tstage s1');
        const seats = h('div', 'seats tseats tagged'); seats.style.setProperty('--n', 2); seats.append(seatChip(0, ex), seatChip(1, ex)); seats.dataset.tag = '나 · 친구';
        const sh = row([P('bath', 3, 'ragdoll'), P('play', 3, 'pom'), P('snack', 2, 'golden'), P('nap', 1, 'shihtzu')], '', 54);
        const al = h('div', 'album talbum'); R.SCENES.forEach((sc) => al.append(albumSlot(sc, ex)));
        const hd = row([P('nap', 1), P('play', 2), P('snack', 2)], '', 62);
        sh.dataset.tag = '진열대'; al.dataset.tag = '내 앨범'; hd.dataset.tag = '내 사진';
        st.append(seats, sh, al, hd); pg.stage.append(st);
        pg.cap.textContent = '내 사진은 아래, 모두의 사진은 가운데 진열대';
        return { rows: [seats, sh, al, hd] };
      },
      async play(o, t) { for (const el of o.rows) { if (t()) return; o.rows.forEach((x) => x.classList.toggle('hi', x === el)); await wait(800); } if (!t()) o.rows.forEach((x) => x.classList.remove('hi')); },
      end(o) { o.rows.forEach((x) => x.classList.remove('hi')); },
      text: '맨 위는 나와 친구의 칸, 그 아래 모두가 쓰는 진열대, 내 앨범, 맨 아래 내 사진.',
    },
    { // 2. 카드 종류 — 장면 4가지 × 별 (1성 1장 · 2성 2장 · 3성 1장) = 한 벌 16장
      build(pg) {
        const st = h('div', 'tstage s2c');
        const grid = h('div', 'tkinds');
        grid.style.setProperty('--cw', Math.max(52, Math.min(76, Math.floor((Math.min(window.innerWidth, 420) - 48) / 4))) + 'px');      // 카드 4장이 화면 폭에 딱 맞게
        const hd = h('div', 'tk-hd'); hd.append(h('b', '', '★'), h('b', 'two', '★★'), h('b', '', '★★★')); grid.append(hd);
        R.SCENES.forEach((sc, k) => {
          const r = h('div', 'tk-row'); r.dataset.k = k;
          R.STARS.forEach((rr, i) => r.append(cardEl({ s: sc, r: rr, m: R.FREE[sc][i], b: 'maltese', st: 'adult' })));
          grid.append(r);
        });
        st.append(grid); pg.stage.append(st);
        pg.cap.innerHTML = `장면 4가지 × 별 1~3개 = <b>한 벌 ${R.SCENES.length * R.STARS.length}장</b>`;
        return { rows: [...grid.querySelectorAll('.tk-row')] };
      },
      async play(o, t) { o.rows.forEach((r) => r.classList.remove('on')); for (const r of o.rows) { await wait(380); if (t()) return; r.classList.add('on'); } },
      end(o) { o.rows.forEach((r) => r.classList.add('on')); },
      text: '카드는 간식, 목욕, 낮잠, 놀이 네 장면. 장면마다 별 1개 1장, 별 2개 2장, 별 3개 1장, 한 벌 16장.',
    },
    { // 3. 한 턴에 하나만 — 가져오기 시연
      build(pg) {
        const taken = P('bath', 3, 'ragdoll'), add = P('play', 1, 'capybara'), drew = P('snack', 1, 'panda');
        const shelf = [taken, P('snack', 3, 'pom'), P('bath', 2, 'golden'), P('nap', 1, 'shihtzu')], hand = [P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), P('play', 2, 'korshort')];
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); chips.append(actChip('take', true), actChip('meld'), actChip('tidy'));
        const sh = row(shelf, '', 54), hd = row(hand, '', 54);
        sh.dataset.tag = '진열대'; hd.dataset.tag = '내 사진'; sh.classList.add('tagged'); hd.classList.add('tagged');
        st.append(chips, sh, hd); pg.stage.append(st);
        pg.cap.innerHTML = '<b class="big blue">가져오기</b><br>진열대 사진 1장을 내 손으로';
        return { taken, add, drew, sh, hd };
      },
      async play(o, t) {
        await wait(500); if (t()) return;
        o.taken.el.classList.add('sel'); await wait(700); if (t()) return;
        const from = rect(o.taken.el), last = rect(o.hd.lastElementChild), to = { left: last.left + last.width * 0.6, top: last.top, width: last.width, height: last.height };
        o.taken.el.style.visibility = 'hidden';
        await fly(layer, o.taken, from, to, { scale: 1, ms: 520 }); if (t()) return;
        this.end(o); Snd.play('clack', 0.3); say('목욕 3성 사진을 내 손으로 가져왔어요. 진열대에는 새 사진이 왔어요.');
      },
      end(o) { if (o.done) return; o.done = true; o.taken.el.remove(); o.hd.append(cardEl(o.taken, 'fresh')); o.sh.append(cardEl(o.add, 'enter')); },
      text: '한 턴에 가져오기, 붙이기, 정리 가운데 하나만 해요. 가져오기: 진열대 사진 1장을 내 손으로. 턴이 끝나면 내 덱에서 1장 받아요.',
    },
    { // 4. 붙이기
      build(pg) {
        const a = P('bath', 1, 'maltese'), b = P('bath', 2, 'maltese'), anchor = P('bath', 3, 'ragdoll');
        const shelf = [anchor, P('snack', 3, 'pom'), P('play', 1, 'capybara'), P('nap', 1, 'shihtzu')], hand = [a, b, P('play', 2, 'korshort')];
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); chips.append(actChip('take'), actChip('meld', true), actChip('tidy'));
        const sh = row(shelf, '', 54), al = albumRow(), hd = row(hand, '', 62);
        al.classList.add('plain'); sh.dataset.tag = '진열대'; al.dataset.tag = '내 앨범'; hd.dataset.tag = '내 사진'; [sh, al, hd].forEach((x) => x.classList.add('tagged'));
        st.append(chips, sh, al, hd); pg.stage.append(st);
        pg.cap.innerHTML = '진열대 사진 1장 + <b>같은 장면</b> 내 사진';
        const res = h('p', 'tres', `목욕 3장 = <b>${R.groupPoints(3)}점</b>`); pg.extra.append(res);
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
        Snd.shutter(); flash(); this.end(o); popPoints(layer, to, '+' + R.groupPoints(3), ['3장']); say('목욕 사진 3장을 앨범에 붙였어요. 3점.');
      },
      end(o) { [o.a, o.b, o.anchor].forEach((c) => { c.el.style.visibility = 'hidden'; }); setGroup(o.al, 'bath', [o.anchor, o.b, o.a]); o.res.classList.add('on'); },
      text: '붙이기: 진열대 사진 1장과 같은 장면의 내 사진을 함께 앨범에 붙여요. 목욕 3장 = 3점. 다른 장면끼리는 붙일 수 없어요.',
    },
    { // 5. 모아서 한 번에
      build(pg) {
        const st = h('div', 'tstage s4');
        const ladder = h('div', 'tladder');
        [2, 3, 4, 5].forEach((n) => { const li = h('div', 'trung'); const stack = h('span', 'tstack'); for (let i = 0; i < n; i++) stack.append(h('i', 'sc-bath')); li.append(stack, h('span', 'cnt', n + '장'), h('b', 'pt', R.groupPoints(n) + '점')); ladder.append(li); });
        const cmp = h('div', 'tcmp', `<div class="no"><span>2장 + 2장</span><b>${R.groupPoints(2) * 2}점</b></div><div class="yes"><span>4장 한 번에</span><b>${R.groupPoints(4)}점</b></div>`);
        st.append(ladder, cmp); pg.stage.append(st);
        pg.cap.textContent = '지금 붙일까, 더 모을까?';
        return { ladder, cmp };
      },
      async play(o, t) {
        const rs = [...o.ladder.children]; rs.forEach((x) => x.classList.remove('on')); o.cmp.classList.remove('on');
        for (const r of rs) { await wait(450); if (t()) return; r.classList.add('on'); }
        await wait(700); if (t()) return; o.cmp.classList.add('on'); say('2장 1점, 3장 3점, 4장 6점, 5장 10점. 2장씩 두 번은 2점, 4장을 한 번에 붙이면 6점.');
      },
      end(o) { [...o.ladder.children].forEach((x) => x.classList.add('on')); o.cmp.classList.add('on'); },
      text: '많이 모아 한 번에 붙일수록 점수가 커져요. 2장 1점, 3장 3점, 4장 6점, 5장 10점. 2장씩 두 번 붙이면 2점, 4장을 한 번에 붙이면 6점.',
    },
    { // 6. 끝나면 보너스 두 가지 — 카드로 보여 줌 (별 합·왕은 실제 규칙 함수로 계산)
      build(pg) {
        const A = (groups) => groups.map((g) => ({ cards: g, pts: R.groupPoints(g.length) }));
        const mineB = [P('bath', 3, 'maltese'), P('bath', 2, 'maltese'), P('bath', 1, 'maltese')], yoursB = [P('bath', 2, 'ragdoll'), P('bath', 2, 'ragdoll')];
        const T = R.tally([A([mineB]), A([yoursB])]), Kg = R.kingsOf(T)[R.SCENES.indexOf('bath')];
        const st = h('div', 'tstage s6b');
        /* ① 장면 왕 */
        const king = h('section', 'tbonus tb-king');
        king.append(h('h3', '', `<i class="crown">${IC.crown}</i>장면 왕 <b>+${R.KING}</b>`));
        const vs = h('div', 'tvs'); vs.append(sceneBadge('bath'));
        [[0, '나', 'maltese', mineB], [1, '친구', 'ragdoll', yoursB]].forEach(([i, who, pet, cards]) => {
          const ln = h('div', 'tvl' + (Kg === i ? ' win' : '')); ln.dataset.i = i;
          ln.append(h('span', 'who', `<img src="${PETIMG(pet)}" alt="">${who}`));
          const cs = row(cards, 'mini', 34); ln.append(cs);
          ln.append(h('b', 'sum', `<img src="${STAR}" alt="">${T[i].st.bath}`));
          if (Kg === i) ln.append(h('span', 'got', `<i class="crown">${IC.crown}</i>+${R.KING}`));
          vs.append(ln);
        });
        king.append(vs, h('p', 'tsame', '별이 같으면 왕 없음'));
        /* ② 네 장면 모두 */
        const done = h('section', 'tbonus tb-all');
        done.append(h('h3', '', `네 장면 모두 <b>+${R.COMPLETE}</b>`));
        const al = h('div', 'tall');
        R.SCENES.forEach((sc, k) => { const sl = h('div', 'tal-s'); sl.append(sceneBadge(sc)); sl.append(cardEl(P(sc, k === 1 ? 2 : 1 + (k % 3), 'maltese'))); sl.append(h('i', 'ok', '✓')); al.append(sl); });
        done.append(al);
        st.append(king, done); pg.stage.append(st);
        pg.cap.innerHTML = '장면마다 앨범에 붙인 <b>별을 더해서</b> 비교';
        return { king, done, lines: [...vs.querySelectorAll('.tvl')] };
      },
      async play(o, t) {
        o.king.classList.remove('on'); o.done.classList.remove('on'); o.lines.forEach((x) => x.classList.remove('on'));
        await wait(400); if (t()) return; o.king.classList.add('on');
        for (const l of o.lines) { await wait(600); if (t()) return; l.classList.add('on'); }
        await wait(900); if (t()) return; o.done.classList.add('on');
        say('게임이 끝나면 장면마다 앨범에 붙인 별을 더해요. 목욕: 나 별 6, 친구 별 4, 내가 목욕 왕, 3점. 별이 같으면 왕이 없어요. 네 장면에 모두 붙였으면 3점 더.');
      },
      end(o) { o.king.classList.add('on'); o.done.classList.add('on'); o.lines.forEach((x) => x.classList.add('on')); },
      text: '게임이 끝나면 보너스가 두 가지. 하나, 장면 왕: 장면마다 앨범에 붙인 카드의 별을 더해서 가장 많은 사람이 3점. 목욕은 나 별 6, 친구 별 4라서 내가 목욕 왕. 별이 같으면 왕이 없어요. 둘, 네 장면 모두: 간식, 목욕, 낮잠, 놀이에 한 장씩이라도 붙였으면 3점.',
    },
    { // 7. 숫자 읽기 — 친구 칸·앨범 칸을 크게 놓고, 숫자가 무엇인지 그림으로 (= 오른쪽이 실제 카드)
      build(pg) {
        const ex = example(), st = h('div', 'tstage s7n');
        const eq = (box, cls, left, right, label) => { const r = h('div', 'teq ' + cls); const l = h('span', 'tq-l'), m = h('i', 'tq-eq', '='), rr = h('span', 'tq-r'); left(l); right(rr); r.append(l, m, rr, h('b', 'tq-lab', label)); box.append(r); return r; };
        /* ① 친구 칸 */
        const a = h('section', 'tbonus tzoom'); const chip = seatChip(1, ex, true); a.append(chip);
        const r1 = eq(a, 'q-sc', (l) => l.append(h('b', 'znum', String(ex.tot[1].total))), (r) => r.append(h('span', 'zpt', '점')), '친구 점수');
        const r2 = eq(a, 'q-pill', (l) => ex.took.forEach((c) => l.append(pill(c))), (r) => { r.append(sceneBadge('nap')); ex.took.forEach((c) => r.append(cardEl(c))); }, '친구가 진열대에서 가져간 사진');
        const r3 = eq(a, 'q-hid', (l) => l.append(h('i', 'hid', String(ex.hidden))), (r) => { for (let k = 0; k < ex.hidden; k++) r.append(h('i', 'tback')); }, '친구 손의 안 보이는 사진');
        /* ② 내 앨범 칸 */
        const b = h('section', 'tbonus tzoom'); const slots = h('div', 'album tslots'); ['bath', 'play'].forEach((sc) => slots.append(albumSlot(sc, ex))); b.append(slots);
        const r4 = eq(b, 'q-my', (l) => l.append(h('b', 'znum', `<img src="${STAR}" alt="">${ex.T[0].st.bath}`)), (r) => r.append(row([P('bath', 3), P('bath', 2), P('bath', 1)], 'mini', 26)), '내가 붙인 별');
        const r5 = eq(b, 'q-oth', (l) => { const o = h('i', 'zoth king', String(ex.T[1].st.play)); o.style.setProperty('--sc', SC2[1]); l.append(o); }, (r) => r.append(row([P('play', 2, 'ragdoll'), P('play', 2, 'ragdoll'), P('play', 1, 'ragdoll')], 'mini', 26)), '친구가 붙인 별');
        const r6 = eq(b, 'q-king', (l) => l.append(h('i', 'zcrown', IC.crown)), (r) => r.append(h('span', 'zpt', `+${R.KING}`)), '지금 그 장면 왕');
        /* ③ 진열대 옆 공용 덱: 숫자 = 앞으로 진열대에 나올 사진 · 누르면 장면 × 별로 남은 장수 (작은 표 그림) */
        const c = h('section', 'tbonus tzoom slim');
        const r7 = eq(c, 'q-pool', (l) => { const pl = h('span', 'pile pool zpile'); pl.append(h('i', ''), h('b', '', String(R.poolSets(2) * 16 - R.SHELF))); l.append(pl); },
          (r) => { const g = h('span', 'zgrid'); R.SCENES.forEach((sc) => { for (let k = 0; k < 3; k++) g.append(h('i', 'sc-' + sc)); }); r.append(g); }, '진열대에 나올 사진 · 누르면 종류별');
        st.append(a, b, c); pg.stage.append(st);
        /* 줄이 나올 때 위의 칸에서 같은 곳이 반짝 */
        const hiOf = [chip.querySelector('.sc'), chip.querySelector('.kn'), chip.querySelector('.hid'), slots.querySelector('[data-s=bath] .my'), slots.querySelector('[data-s=play] .oth'), slots.querySelector('[data-s=bath] .crown'), null];
        return { rows: [r1, r2, r3, r4, r5, r6, r7], hiOf, boxes: [a, b, c] };
      },
      async play(o, t) {
        o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on'));
        for (let k = 0; k < o.rows.length; k++) {
          await wait(700); if (t()) return;
          o.hiOf.forEach((x, i) => x && x.classList.toggle('zhi', i === k)); o.rows[k].classList.add('on');
        }
        await wait(900); if (!t()) o.hiOf.forEach((x) => x && x.classList.remove('zhi'));
      },
      end(o) { o.boxes.forEach((x) => x.classList.add('on')); o.rows.forEach((x) => x.classList.add('on')); o.hiOf.forEach((x) => x && x.classList.remove('zhi')); },
      text: '친구 칸: 큰 숫자는 친구 점수. 색깔 숫자는 친구가 진열대에서 가져간 사진으로, 색은 장면, 숫자는 별. 보라색 2와 3은 낮잠 별 2개, 별 3개 사진. 회색 카드 숫자는 친구 손의 안 보이는 사진 장수. 내 앨범 칸: 큰 숫자는 내가 그 장면에 붙인 별, 파란 작은 숫자는 친구가 붙인 별, 왕관은 지금 그 장면 왕. 진열대 옆 카드 더미의 숫자는 앞으로 진열대에 나올 사진 장수이고, 누르면 장면과 별마다 몇 장 남았는지 보여요.',
    },
    { // 8. 이렇게 머리를 써요 — 고르는 기준 세 가지 (모의 대전에서 이기는 쪽이 하는 것)
      build(pg) {
        const st = h('div', 'tstage s7t');
        const tip = (cls, ic, title) => { const b = h('section', 'tbonus ttip ' + cls); b.append(h('h3', '', `<i class="tic">${ic}</i>${title}`)); st.append(b); return b; };
        /* ① 지금 붙일까, 더 모을까 */
        const a = tip('tt-wait', IC.meld, '지금 붙일까, 더 모을까?');
        const cmp = h('div', 'tt-cmp');
        const now = h('div', 'tt-opt'), more = h('div', 'tt-opt more');
        now.append(row([P('bath', 1), P('bath', 2), P('bath', 2), P('bath', 3)], 'mini', 30), h('b', '', `4장 <em>${R.groupPoints(4)}점</em>`));
        more.append(row([P('bath', 1), P('bath', 2), P('bath', 2), P('bath', 3), P('bath', 1)], 'mini', 30), h('b', '', `5장 <em>${R.groupPoints(5)}점</em>`));
        cmp.append(now, h('span', 'arr', '→'), more);
        a.append(cmp, h('p', 'tt-warn', `손은 ${R.HAND_MAX}장까지 · <b>끝날 때 손에 남은 사진은 1장마다 −${R.REST}점</b>`));
        /* ② 친구가 모으는 장면 읽기 */
        const b = tip('tt-read', IC.eye, '친구가 뭘 모으는지 봐요');
        const seat = h('div', 'tt-seat'); seat.append(h('img', '')); seat.querySelector('img').src = PETIMG('ragdoll');
        const pills = h('span', 'tt-pills'); [P('play', 2), P('play', 1), P('play', 3)].forEach((c) => pills.append(pill(c))); pills.append(h('i', 'hid', '2'));
        seat.append(pills, h('span', 'tt-lab', `${sceneBadge('play').outerHTML} 모으는 중`));
        b.append(seat, h('p', '', '친구에게 필요한 사진은 <b>먼저 가져오거나</b> <b>정리로 버려요</b>'), h('p', 'tt-def', '<b class="gray">정리</b> 내 사진 1장 + 진열대 사진 1장 버리기'));
        /* ③ 장면 왕은 별로 */
        const c = tip('tt-king', IC.crown, '장면 왕은 별 싸움');
        c.append(h('p', '', `같은 장면이면 <b>★★★</b>부터 · 친구가 약한 장면을 노려요`));
        pg.stage.append(st);
        return { tips: [a, b, c] };
      },
      async play(o, t) { o.tips.forEach((x) => x.classList.remove('on')); for (const x of o.tips) { await wait(650); if (t()) return; x.classList.add('on'); } },
      end(o) { o.tips.forEach((x) => x.classList.add('on')); },
      text: '머리 쓰는 법 세 가지. 하나, 지금 붙일까 더 모을까: 목욕 4장이면 6점, 한 장 더 모아 5장이면 10점. 하지만 손은 6장까지이고, 끝날 때 손에 남은 사진은 1장마다 마이너스 1점이라 남은 턴을 보고 정해요. 둘, 친구 칸에 보이는 색깔 숫자는 친구가 진열대에서 가져간 사진이에요. 친구가 놀이를 모으면, 친구에게 필요한 놀이 사진을 먼저 가져오거나 정리로 버려요. 셋, 장면 왕은 별 합으로 정해지니 같은 장면이면 별 3개 사진부터 모으고, 친구가 약한 장면을 노려요.',
    },
    { // 9. 덱 위 사진 · 남은 손패 — 그림으로 두 줄 (게임 화면과 같은 모양)
      build(pg) {
        const st = h('div', 'tstage s7n s8v');
        const eq = (box, cls, left, right, label) => { const r = h('div', 'teq ' + cls); const l = h('span', 'tq-l'), m = h('i', 'tq-eq', '='), rr = h('span', 'tq-r'); left(l); right(rr); r.append(l, m, rr, h('b', 'tq-lab', label)); box.append(r); return r; };
        const a = h('section', 'tbonus tzoom slim'), b = h('section', 'tbonus tzoom slim');
        const top = P('play', 2, 'ragdoll');
        const r1 = eq(a, 'q-next', (l) => { const pl = h('span', 'pile pool zpile'); pl.append(h('i', ''), h('b', '', '24')); const nx = h('span', 'nx'), nc = h('span', 'nxc sc-play'); nc.innerHTML = `<img src="${ART(top)}" alt=""><i class="si">${SCENE_IC.play}</i><b>2</b>`; nx.append(nc); pl.append(nx); l.append(pl); },
          (r) => r.append(row([P('nap', 1), P('snack', 2), P('bath', 1), top], 'mini', 26)), '덱 맨 위 = 다음 진열대 사진');
        const r2 = eq(b, 'q-rest', (l) => { for (let k = 0; k < 3; k++) l.append(h('i', 'tback')); }, (r) => r.append(h('b', 'zpt zneg', `−${3 * R.REST}`)), '손에 남은 사진 1장 = −' + R.REST);
        st.append(a, b); pg.stage.append(st);
        return { rows: [r1, r2], boxes: [a, b] };
      },
      async play(o, t) {
        o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on'));
        for (const x of o.rows) { await wait(750); if (t()) return; x.classList.add('on'); }
      },
      end(o) { o.boxes.forEach((x) => x.classList.add('on')); o.rows.forEach((x) => x.classList.add('on')); },
      text: `두 가지가 더 있어요. 하나, 공용 덱 맨 위 사진은 모두에게 보여요. 턴이 끝나면 그 사진이 진열대 맨 오른쪽에 나와요. 둘, 게임이 끝났을 때 손에 남은 사진은 1장마다 마이너스 ${R.REST}점이에요. 그래서 내 마지막 턴에는 덱에서 새로 뽑지 않아요.`,
    },
    { // 10. 비밀 목표 — 그림으로 세 줄 + 왜 있는지 (게임 시작 때 나오는 목표 카드와 같은 그림)
      build(pg) {
        const st = h('div', 'tstage s7n s8v s9w');
        const eq = (box, cls, left, right, label) => { const r = h('div', 'teq ' + cls); const l = h('span', 'tq-l'), m = h('i', 'tq-eq', '='), rr = h('span', 'tq-r'); left(l); right(rr); r.append(l, m, rr, h('b', 'tq-lab', label)); box.append(r); return r; };
        const a = h('section', 'tbonus tzoom slim'), b = h('section', 'tbonus tzoom slim'), c = h('section', 'tbonus tzoom slim');
        const chip = () => h('span', 'zgoal sc-nap', `${IC.goal}${SCENE_IC.nap}`);
        const r1 = eq(a, 'q-get', (l) => { l.append(h('i', 'tback')); }, (r) => r.append(chip()), '시작할 때 나만 받아요');
        const r2 = eq(b, 'q-win', (l) => l.append(chip()), (r) => r.append(h('i', 'zcrown', IC.crown), h('b', 'zpt', `+${R.GOAL}`)), '그 장면의 왕 = +' + R.GOAL + ' 더');
        const r3 = eq(c, 'q-open', (l) => l.append(chip()), (r) => r.append(h('i', 'zeye', IC.eye)), '끝나면 모두에게 공개');
        const why = h('div', 'twhy');      // 왜 있는지 — 눈에 보이는 짧은 글 세 줄
        ['사람마다 목표가 달라서, 다 같이 한 장면만 노리다 막히는 일이 없어요.', '친구가 자꾸 가져가는 장면 = 친구의 목표?', `못 이뤄도 감점 없어요. 왕 +${R.KING}과 따로예요.`].forEach((t) => why.append(h('p', '', t)));
        st.append(a, b, c, why); pg.stage.append(st);
        return { rows: [r1, r2, r3, why], boxes: [a, b, c] };
      },
      async play(o, t) {
        o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on'));
        for (const x of o.rows) { await wait(750); if (t()) return; x.classList.add('on'); }
      },
      end(o) { o.boxes.forEach((x) => x.classList.add('on')); o.rows.forEach((x) => x.classList.add('on')); },
      text: `게임을 시작하면 비밀 목표 장면을 하나 받아요. 예를 들어 낮잠이에요. 나만 볼 수 있고, 친구마다 달라요. 게임이 끝났을 때 그 장면의 왕이 되면 ${R.GOAL}점을 더 받아요. 왕 보너스 ${R.KING}점에 더해서 받는 점수예요. 못 이뤄도 감점은 없어요. 왜 있을까요? 모두가 같은 장면만 노리면 서로 막다가 끝나요. 목표가 사람마다 다르면 모으는 장면도 달라져서 덜 부딪혀요. 친구가 자꾸 가져가는 장면은 친구의 목표일지도 몰라요. 목표는 끝나야 공개되니, 들키기 싫으면 다른 사진도 섞어 가져가 보세요.`,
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
          const sh = h('div', 'trow'); sh.style.setProperty('--cw', Math.round(56 * K()) + 'px');
          const tc = o.sel ? s.cards[o.sel] : null;
          s.shelf.forEach((id) => {
            const el = cardEl(Object.assign({ id }, s.cards[id]), id === o.sel ? 'sel' : ''); sh.append(el);
            el.tabIndex = 0; el.setAttribute('role', 'button');
            const go = () => { if (o.lock) return; o.sel = o.sel === id ? null : id; draw(); }; el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
          });
          const acts = h('div', 'tacts live');
          const opt = tc ? R.options(s, 0).melds.find((m) => m.shelf === o.sel) : null;
          const bt = h('button', 'act take', IC.take + '<span>가져오기</span>'); bt.type = 'button'; bt.disabled = !tc || o.lock;
          const bm = h('button', 'act meld', IC.meld + '<span>붙이기</span>' + (opt ? `<b>+${opt.pts}</b>` : '')); bm.type = 'button'; bm.disabled = !opt || o.lock;
          bt.addEventListener('click', () => move({ kind: 'take', shelf: o.sel })); bm.addEventListener('click', () => move({ kind: 'meld', shelf: o.sel }));
          acts.append(bt, bm);
          const al = albumRow(R.tally(R.albumsOf(s))[0].st); o.al = al;
          const hd = h('div', 'trow'); hd.style.setProperty('--cw', Math.round(Math.min(62, 290 / Math.max(3, s.hands[0].length)) * K()) + 'px');
          s.hands[0].forEach((id) => hd.append(cardEl(Object.assign({ id }, s.cards[id]), tc && s.cards[id].s === tc.s ? 'sel' : '')));
          st.append(goal, sh, acts, al, hd);
        };
        const fresh = () => {
          o.state = R.buildState({ seats: SEATS2, first: 0,
            hands: [[P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), P('play', 2, 'korshort')], [P('play', 1, 'ragdoll'), P('snack', 2, 'ragdoll'), P('nap', 2, 'ragdoll')]],
            shelf: [P('bath', 3, 'golden'), P('snack', 3, 'pom'), P('bath', 2, 'lop'), P('nap', 1, 'shihtzu')],
            decks: [[P('nap', 2, 'maltese'), P('snack', 1, 'maltese'), P('play', 3, 'maltese')], [P('bath', 1, 'ragdoll'), P('nap', 3, 'ragdoll')]],
            pool: [P('play', 3, 'hamster'), P('snack', 1, 'panda'), P('nap', 3, 'sloth'), P('play', 2, 'giraffe'), P('snack', 2, 'capybara')] });
          o.sel = null; o.lock = false; o.mine = 0; msg.textContent = '두 턴 안에 6점을 만들어 보세요.'; msg.className = 'tmsg'; again.hidden = true; draw();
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
            if (pts >= 6) { msg.textContent = '한 턴 참았다가 4장을 한 번에, 6점!'; msg.className = 'tmsg good'; }
            else { msg.textContent = `${pts}점이에요. 먼저 가져온 다음 한 번에 붙여 보세요.`; msg.className = 'tmsg warn'; }
            again.hidden = false; say(msg.textContent); return;
          }
          msg.className = 'tmsg';
          msg.textContent = a.kind === 'meld' ? `${pts}점. 한 장 더 모았다면 6점이었어요.` : scene === 'bath' ? '좋아요! 목욕 사진이 3장이에요. 이제 붙여 보세요.' : '목욕 사진을 모아 보세요.';
          if (a.kind === 'meld') again.hidden = false;
          say(msg.textContent);
          await wait(reduced() ? 50 : 700);
          if (o.state !== s) return;      // 그 사이 다시 해보기를 누름
          const other = s.shelf.find((id) => s.cards[id].s !== 'bath') || s.shelf[0];      // 친구의 턴: 목욕이 아닌 사진을 가져감
          R.act(s, 1, { kind: 'take', shelf: other });
          o.lock = false; draw();
        };
        again.addEventListener('click', fresh);
        fresh(); o.fresh = fresh;
        return o;
      },
      async play() { /* 직접 하는 단계 */ },
      end() {},
      text: '내 손에 목욕 사진 2장. 진열대에 목욕 사진 2장. 두 턴 안에 6점을 만들어 보세요. 진열대 사진을 누르고 가져오기 또는 붙이기를 골라요.',
    },
    { // 10. 모두 12번씩 하면 끝
      build(pg) {
        const st = h('div', 'tstage s7');
        const ring = h('div', 'tseats'); const pets = ['maltese', 'ragdoll', 'pom', 'golden'];
        pets.forEach((p, i) => { const s = h('span', 'tseat'); const im = document.createElement('img'); im.src = PETIMG(p); im.alt = ''; s.append(im); s.dataset.i = i; ring.append(s); });
        const marker = h('i', 'tmark'); ring.append(marker);
        const facts = h('div', 'tfacts', `<span>각자 ${R.TURNS}턴</span><span>한 턴 ${R.TURN_MS / 1000}초</span><span>최고 점수가 승리</span>`);
        const scores = [14, 14, 12, 9], r = R.standings(scores, [], 4);
        const res = h('ol', 'trank');
        scores.forEach((v, i) => { const li = h('li', r.winners.includes(i) ? 'win' : '', `<img src="${PETIMG(pets[i])}" alt=""><b>${v}</b>${r.winners.includes(i) ? '<i class="crown"></i>' : ''}`); li.setAttribute('aria-label', v + '점' + (r.winners.includes(i) ? ', 공동 1위' : '')); res.append(li); });
        const joint = h('p', 'tjoint', r.tie === 'joint' ? '공동 1위' : '');
        st.append(ring, facts, res, joint); pg.stage.append(st);
        const fin = h('div', 'actions');
        const done = h('button', 'action', '튜토리얼 완료'); done.type = 'button'; done.id = 'tut-done';
        const restart = h('button', 'secondary', '처음부터 다시 보기'); restart.type = 'button'; restart.id = 'tut-restart';
        done.addEventListener('click', () => finish(true)); restart.addEventListener('click', () => goTo(0));
        fin.append(restart, done); pg.extra.append(fin);
        return { ring, marker, res, joint };
      },
      async play(o, t) {
        o.res.classList.remove('on'); o.joint.classList.remove('on');
        const seats = [...o.ring.querySelectorAll('.tseat')];
        for (let k = 0; k < 8; k++) { if (t()) return; const s = seats[k % 4], rr = rect(s), base = rect(o.ring); o.marker.style.transform = `translateX(${rr.left - base.left + rr.width / 2 - 7}px)`; seats.forEach((x) => x.classList.toggle('on', x === s)); await wait(420); }
        if (t()) return; o.res.classList.add('on'); await wait(500); if (t()) return; o.joint.classList.add('on'); say('14, 14, 12, 9점. 앞의 두 사람만 공동 1위');
      },
      end(o) { o.res.classList.add('on'); o.joint.classList.add('on'); },
      text: `2명에서 4명까지 차례대로 각자 ${R.TURNS}턴, 한 턴은 ${R.TURN_MS / 1000}초. 시간이 지나면 저절로 둬요. 최고 점수가 승리. 14, 14, 12, 9점이면 앞의 두 사람만 공동 1위.`,
    },
  ];

  const built = [];
  TITLES.forEach((title, i) => {
    const pg = h('article', 'tut-page'); pg.dataset.i = i; pg.setAttribute('aria-label', `${i + 1} / ${N} 단계, ${title}`);
    const hd = h('h2', 'tut-h'); hd.textContent = title;
    const stage = h('div', 'tut-stage'), cap = h('div', 'tut-cap'), extra = h('div', 'tut-extra');
    pg.append(hd, stage, cap, extra);
    if (i < LAST) pg.append(h('div', 'tut-cue', IC.up + '<span>위로 밀어 다음</span>'));
    pages.append(pg);
    built.push({ pg, stage, cap, extra });
  });
  const state = built.map((b, i) => steps[i].build(b));
  function rebuild(i) {      // 다시 보기: 그 단계를 처음 모습으로
    const b = built[i]; b.stage.replaceChildren(); b.cap.replaceChildren(); b.extra.replaceChildren(); layer.replaceChildren();
    state[i] = steps[i].build(b);
  }
  function enter(i, again = false) {
    if (i === cur && !again) return;
    cur = i; const my = ++tok; const stopped = () => my !== tok || closing;
    prog.textContent = `${i + 1} / ${N}`;
    prev.disabled = i === 0; next.hidden = i === LAST;
    rebuild(i);
    say(`${i + 1} / ${N} 단계, ${TITLES[i]}. ${steps[i].text}`);
    if (reduced()) { steps[i].end(state[i]); return; }
    Promise.resolve(steps[i].play(state[i], stopped)).catch(() => {});
  }
  function goTo(i) {
    i = Math.max(0, Math.min(LAST, i));
    const pg = built[i].pg;
    pages.scrollTo({ top: pg.offsetTop, behavior: reduced() ? 'auto' : 'smooth' });
    if (reduced()) enter(i);
  }
  function finish(done) { if (closing) return; closing = true; tok++; io.disconnect(); root.hidden = true; root.replaceChildren(); onClose(!!done); }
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
