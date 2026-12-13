// 링고카드 — 세로 스와이프 튜토리얼 20단계 (324: 한 페이지에 한 내용 · 완전한 문장) (시작 화면 오른쪽 위 '튜토리얼'에서 엶 · 열 때마다 같은 연습 카드) · 규칙 v3
//   · 한 화면 = 한 단계 (세로 스크롤 스냅) · 위로 밀면 다음, 아래로 밀면 이전 · 이전/다음 단추·키보드도
//   · 점수·합법 행동은 실제 게임과 같은 rules.mjs 함수(act·options·groupPoints·tally·kingsOf·standings)를 부름 · 튜토리얼 상태는 따로 (소장 기록에 손대지 않음)
//   · 단계에 들어갈 때 짧은 움직임 한 번 → 멈춰도 뜻이 남게 이름표·숫자를 화면에 남김 · 다시 보기(↻) · 모션 감소면 바로 끝 모습
import * as R from './rules.mjs';
import { IC, SCENE_IC, STAR, ART, cardEl, sceneBadge, pill, reduced, wait, fly, popPoints, Snd } from './cards.mjs';

const P = (s, r, b, m) => ({ s, r, b: b || 'maltese', st: 'adult', m: m || R.FREE[s][r === 1 ? 0 : r === 2 ? 1 : 3] });      // 연습 카드 (펫은 예시 그림)
const TITLES = ['화면 보기', '카드 종류', '내 차례에 할 일', '가져오기', '붙이기', '정리', '모아서 한 번에', '장면 왕', '네 장면 모두', '친구 칸 읽기', '앨범 칸 읽기', '카드 더미', '남은 사진은 감점', '지금 붙일까, 더 모을까?', '장면 왕은 별 싸움', '비밀 목표', '비밀 목표는 왜 있을까요?', '직접 해 볼까요?', `모두 ${R.TURNS}번씩 하면 끝`];      // 324단계: 한 내용 = 한 페이지, 설명은 완전한 문장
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
const S1CAP = ['맨 위는 친구 자리예요. 친구의 점수와 가져간 사진이 보여요.', '가운데는 진열대예요. 모두가 여기서 사진을 가져가요.', '그 아래는 내 앨범이에요. 장면마다 모은 별이 보여요.', '맨 아래는 내 사진이에요. 내 손에 든 사진이에요.'];      // 324: 1쪽 설명 (하나씩)
const TIDY = ['친구 칸을 보면, 친구가 놀이 사진을 모으고 있어요.', '진열대에 친구에게 필요한 놀이 사진이 있어요.', '정리를 하면 내 사진 한 장과 그 사진을 함께 버릴 수 있어요.', '이제 친구는 그 놀이 사진을 가져갈 수 없어요. 정리는 친구를 막을 때 써요.'];      // 324: 정리 쪽 설명 (하나씩)
const KINGCAP = ['나는 목욕 사진 3장을 붙였어요. 별을 모두 더하면 6개예요.', '친구는 목욕 사진 2장을 붙였어요. 별을 더하면 4개예요.', `별이 더 많은 내가 목욕 왕이에요. 게임이 끝나면 ${R.KING}점을 더 받아요.`, '만약 친구도 별이 6개라면, 둘 다 왕이 아니에요.', `장면마다 별을 더해서, 가장 많은 사람이 그 장면의 왕이 돼요.`];      // 324
const ALLCAP = ['간식, 목욕, 낮잠, 놀이 앨범에 한 장씩 붙여 볼까요?', `네 장면을 모두 채우면, 게임이 끝날 때 ${R.COMPLETE}점을 더 받아요.`];
const DECKCAP = ['진열대 옆에 카드 더미가 있어요. 숫자는 더미에 남은 사진 장수예요.', '더미 맨 위 사진은 모두에게 보여요. 다음에 진열대로 나올 사진이에요.', '누가 진열대에서 사진을 가져가면 빈자리가 생겨요.', '그러면 더미 맨 위 사진이 진열대 맨 오른쪽으로 와요.', '더미를 누르면 남은 사진을 종류별로 볼 수 있어요.'];      // 324
const RESTCAP = ['게임이 끝났어요. 내 손에 사진이 3장 남았어요.', `손에 남은 사진은 한 장마다 ${R.REST}점씩 빠져요.`, '게임하는 동안 내 사진 옆의 빨간 숫자가 빠질 점수를 알려 줘요.', '그래서 내 마지막 차례에는 새 사진을 받지 않아요. 끝나기 전에 손에 든 사진을 붙여 두세요.'];
const GOALCAP = ['게임을 시작하면, 나만 아는 목표 장면을 하나 받아요.', '목표 표시는 카드 위의 장면 표시와 똑같아요. 이번 목표는 낮잠이에요.', '목표는 게임하는 동안 화면 맨 위에 계속 보여요.', `게임이 끝났을 때 내가 낮잠 왕이면 ${R.GOAL}점을 더 받아요.`, '목표는 게임이 끝나면 모두에게 공개돼요.'];
const actChip = (k, on) => h('span', 'tact ' + k + (on ? ' on' : ''), IC[k] + '<b>' + { take: '가져오기', meld: '붙이기', tidy: '정리' }[k] + '</b>');

const eqRow = (box, cls, left, right, label) => { const r = h('div', 'teq ' + cls); const l = h('span', 'tq-l'), m = h('i', 'tq-eq', '='), rr = h('span', 'tq-r'); left(l); right(rr); r.append(l, m, rr, h('b', 'tq-lab', label)); box.append(r); return r; };
const zbox = () => h('section', 'tbonus tzoom slim');
const reveal = {      // 칸을 하나씩 켬 (숫자 읽기·목표 단계 공통)
  async play(o, t) { o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on')); for (const x of o.rows) { await wait(x === o.rows[0] ? 500 : 2000); if (t()) return; x.classList.add('on'); } },      // 324: 2초에 하나씩
  end(o) { o.boxes.forEach((x) => x.classList.add('on')); o.rows.forEach((x) => x.classList.add('on')); },
};
const tipBox = (st, cls, ic, title) => { const b = h('section', 'tbonus ttip ' + cls); b.append(h('h3', '', `<i class="tic">${ic}</i>${title}`)); st.append(b); return b; };
const oneOn = { async play(o, t) { o.box.classList.remove('on'); await wait(400); if (!t()) o.box.classList.add('on'); }, end(o) { o.box.classList.add('on'); } };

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
    { // 화면 보기
      build(pg) {
        const ex = example(), st = h('div', 'tstage s1');
        const seats = h('div', 'seats tseats tagged'); seats.style.setProperty('--n', 2); seats.append(seatChip(0, ex), seatChip(1, ex)); seats.dataset.tag = '나 · 친구';
        const sh = row([P('bath', 3, 'ragdoll'), P('play', 3, 'pom'), P('snack', 2, 'golden'), P('nap', 1, 'shihtzu')], '', 54);
        const al = h('div', 'album talbum'); R.SCENES.forEach((sc) => al.append(albumSlot(sc, ex)));
        const hd = row([P('nap', 1), P('play', 2), P('snack', 2)], '', 62);
        sh.dataset.tag = '진열대'; al.dataset.tag = '내 앨범'; hd.dataset.tag = '내 사진';
        st.append(seats, sh, al, hd); pg.stage.append(st);
        pg.cap.textContent = S1CAP[0];
        return { rows: [seats, sh, al, hd], cap: pg.cap };
      },
      async play(o, t) {      // 324: 친구 칸 → 진열대 → 내 앨범(별 모으기) → 내 사진, 하나에 2초씩 천천히 (설명 글도 같이 바뀜)
        for (let k = 0; k < o.rows.length; k++) { if (t()) return; o.rows.forEach((x, i) => x.classList.toggle('hi', i === k)); o.cap.textContent = S1CAP[k]; say(S1CAP[k]); await wait(2000); }
        if (!t()) { o.rows.forEach((x) => x.classList.remove('hi')); o.cap.textContent = S1CAP[0]; }
      },
      end(o) { o.rows.forEach((x) => x.classList.remove('hi')); o.cap.textContent = S1CAP[0]; },
      text: '맨 위에는 나와 친구의 자리가 있어요. 가운데 진열대는 모두가 함께 써요. 그 아래는 내 앨범이고, 맨 아래는 내 사진이에요.',
    },
    { // 카드 종류
      build(pg) {
        const st = h('div', 'tstage s2c');
        const grid = h('div', 'tkinds');
        grid.style.setProperty('--cw', Math.max(44, Math.min(76, Math.floor((Math.min(window.innerWidth, 420) - 48) / 4), Math.floor((window.innerHeight - 340) / 5.9))) + 'px');      // 324: 작은 화면에서도 설명 글이 보이게 높이도 봄
        const hd = h('div', 'tk-hd'); hd.append(h('b', '', '★'), h('b', 'two', '★★'), h('b', '', '★★★')); grid.append(hd);
        R.SCENES.forEach((sc, k) => {
          const r = h('div', 'tk-row'); r.dataset.k = k;
          R.STARS.forEach((rr, i) => r.append(cardEl({ s: sc, r: rr, m: R.FREE[sc][i], b: 'maltese', st: 'adult' })));
          grid.append(r);
        });
        st.append(grid); pg.stage.append(st);
        pg.cap.innerHTML = `카드는 간식, 목욕, 낮잠, 놀이 네 장면이에요. 장면마다 별이 1~3개 있어서, 한 벌은 <b>${R.SCENES.length * R.STARS.length}장</b>이에요.`;
        return { rows: [...grid.querySelectorAll('.tk-row')] };
      },
      async play(o, t) { o.rows.forEach((r) => r.classList.remove('on')); for (const r of o.rows) { await wait(380); if (t()) return; r.classList.add('on'); } },
      end(o) { o.rows.forEach((r) => r.classList.add('on')); },
      text: '카드는 간식, 목욕, 낮잠, 놀이 네 장면이에요. 장면마다 별 1개 카드 1장, 별 2개 카드 2장, 별 3개 카드 1장이 있어서 한 벌은 16장이에요.',
    },
    { // 내 차례에 할 일 — 세 가지 중 하나
      build(pg) {
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); const cs = ['take', 'meld', 'tidy'].map((k) => actChip(k)); chips.append(...cs);
        st.append(chips); pg.stage.append(st);
        pg.cap.textContent = '내 차례에는 가져오기, 붙이기, 정리 가운데 하나만 할 수 있어요.';
        return { cs };
      },
      async play(o, t) { o.cs.forEach((c) => c.classList.remove('on')); for (const c of o.cs) { await wait(c === o.cs[0] ? 500 : 2000); if (t()) return; o.cs.forEach((x) => x.classList.toggle('on', x === c)); } await wait(2000); if (!t()) o.cs.forEach((x) => x.classList.add('on')); },
      end(o) { o.cs.forEach((x) => x.classList.add('on')); },
      text: '내 차례에는 가져오기, 붙이기, 정리 가운데 하나만 할 수 있어요.',
    },
    { // 가져오기
      build(pg) {
        const taken = P('bath', 3, 'ragdoll'), add = P('play', 1, 'capybara');
        const shelf = [taken, P('snack', 3, 'pom'), P('bath', 2, 'golden'), P('nap', 1, 'shihtzu')], hand = [P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), P('play', 2, 'korshort')];
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); chips.append(actChip('take', true), actChip('meld'), actChip('tidy'));
        const sh = row(shelf, '', 54), hd = row(hand, '', 54);
        sh.dataset.tag = '진열대'; hd.dataset.tag = '내 사진'; sh.classList.add('tagged'); hd.classList.add('tagged');
        st.append(chips, sh, hd); pg.stage.append(st);
        pg.cap.textContent = '진열대 사진 한 장을 내 손으로 가져와요. 차례가 끝나면 내 덱에서도 한 장을 받아요.';
        return { taken, add, sh, hd };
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
      text: '가져오기는 진열대 사진 한 장을 내 손으로 가져오는 거예요. 차례가 끝나면 내 덱에서도 사진 한 장을 받아요.',
    },
    { // 붙이기
      build(pg) {
        const a = P('bath', 1, 'maltese'), b = P('bath', 2, 'maltese'), anchor = P('bath', 3, 'ragdoll');
        const shelf = [anchor, P('snack', 3, 'pom'), P('play', 1, 'capybara'), P('nap', 1, 'shihtzu')], hand = [a, b, P('play', 2, 'korshort')];
        const st = h('div', 'tstage');
        const chips = h('div', 'tacts'); chips.append(actChip('take'), actChip('meld', true), actChip('tidy'));
        const sh = row(shelf, '', 54), al = albumRow(), hd = row(hand, '', 62);
        al.classList.add('plain'); sh.dataset.tag = '진열대'; al.dataset.tag = '내 앨범'; hd.dataset.tag = '내 사진'; [sh, al, hd].forEach((x) => x.classList.add('tagged'));
        st.append(chips, sh, al, hd); pg.stage.append(st);
        pg.cap.innerHTML = '진열대 사진 한 장과 <b>같은 장면</b>의 내 사진을 함께 앨범에 붙여요.';
        const res = h('p', 'tres', `목욕 3장을 붙여서 <b>${R.groupPoints(3)}점</b>을 받았어요.`); pg.extra.append(res);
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
        Snd.shutter(); flash(); this.end(o); popPoints(layer, to, '+' + R.groupPoints(3), ['3장']); say('목욕 사진 3장을 앨범에 붙였어요. 3점을 받았어요.');
      },
      end(o) { [o.a, o.b, o.anchor].forEach((c) => { c.el.style.visibility = 'hidden'; }); setGroup(o.al, 'bath', [o.anchor, o.b, o.a]); o.res.classList.add('on'); },
      text: '붙이기는 진열대 사진 한 장과 같은 장면의 내 사진을 함께 앨범에 붙이는 거예요. 다른 장면끼리는 붙일 수 없어요.',
    },
    { // 정리 — 324: 친구 진영을 먼저 보여 주고, 친구가 원하는 진열대 사진을 내 사진과 함께 버려 막음 (2초씩)
      build(pg) {
        const ex = Object.assign(example(), { took: [P('play', 2, 'ragdoll'), P('play', 1, 'ragdoll')], hidden: 2 });
        const want = P('play', 3, 'pom'), junk = P('snack', 1, 'maltese'), add = P('nap', 2, 'lop');
        const st = h('div', 'tstage');
        const fr = h('div', 'seats tseats tagged'); fr.style.setProperty('--n', 1); fr.append(seatChip(1, ex)); fr.dataset.tag = '친구';
        const chips = h('div', 'tacts'); const tidy = actChip('tidy'); chips.append(actChip('take'), actChip('meld'), tidy);
        const sh = row([P('bath', 2, 'golden'), want, P('snack', 3, 'golden'), P('nap', 1, 'shihtzu')], '', 54), hd = row([P('bath', 1, 'maltese'), P('bath', 2, 'maltese'), junk], '', 54);
        sh.dataset.tag = '진열대'; hd.dataset.tag = '내 사진'; sh.classList.add('tagged'); hd.classList.add('tagged');
        st.append(fr, chips, sh, hd); pg.stage.append(st);
        pg.cap.textContent = TIDY[0];
        return { fr, tidy, want, junk, add, sh, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = TIDY[k]; say(TIDY[k]); };
        o.fr.classList.add('hi'); cap(0); await wait(2000); if (t()) return;
        o.fr.classList.remove('hi'); o.want.el.classList.add('sel'); cap(1); await wait(2000); if (t()) return;
        o.tidy.classList.add('on'); o.junk.el.classList.add('sel'); cap(2); await wait(1600); if (t()) return;
        const out = (c) => { const r = rect(c.el); return { left: window.innerWidth + 30, top: r.top, width: r.width, height: r.height }; };
        const fr = [o.junk, o.want].map((c) => rect(c.el)), to = [o.junk, o.want].map(out);
        [o.junk, o.want].forEach((c) => { c.el.style.visibility = 'hidden'; });
        await Promise.all([o.junk, o.want].map((c, i) => fly(layer, c, fr[i], to[i], { scale: 0.6, delay: i * 120, ms: 700 }))); if (t()) return;
        Snd.play('clack', 0.3); this.end(o);
      },
      end(o) { if (!o.done) { o.done = true; o.junk.el.remove(); o.want.el.remove(); o.sh.append(cardEl(o.add, 'enter')); } o.fr.classList.remove('hi'); o.tidy.classList.add('on'); o.cap.textContent = TIDY[3]; },
      text: '정리는 내 사진 한 장과 진열대 사진 한 장을 함께 버리는 거예요. 친구가 모으는 장면의 사진을 진열대에서 치워서, 친구를 막을 때 써요.',
    },
    { // 모아서 한 번에
      build(pg) {
        const st = h('div', 'tstage s4');
        const ladder = h('div', 'tladder');
        [2, 3, 4, 5].forEach((n) => { const li = h('div', 'trung'); const stack = h('span', 'tstack'); for (let i = 0; i < n; i++) stack.append(h('i', 'sc-bath')); li.append(stack, h('span', 'cnt', n + '장'), h('b', 'pt', R.groupPoints(n) + '점')); ladder.append(li); });
        const cmp = h('div', 'tcmp', `<div class="no"><span>2장 + 2장</span><b>${R.groupPoints(2) * 2}점</b></div><div class="yes"><span>4장 한 번에</span><b>${R.groupPoints(4)}점</b></div>`);
        st.append(ladder, cmp); pg.stage.append(st);
        pg.cap.textContent = '사진을 많이 모아서 한 번에 붙일수록 점수가 커져요.';
        return { ladder, cmp };
      },
      async play(o, t) {
        const rs = [...o.ladder.children]; rs.forEach((x) => x.classList.remove('on')); o.cmp.classList.remove('on');
        for (const r of rs) { await wait(450); if (t()) return; r.classList.add('on'); }
        await wait(700); if (t()) return; o.cmp.classList.add('on'); say('2장은 1점, 3장은 3점, 4장은 6점, 5장은 10점이에요. 2장씩 두 번 붙이면 2점이지만, 4장을 한 번에 붙이면 6점이에요.');
      },
      end(o) { [...o.ladder.children].forEach((x) => x.classList.add('on')); o.cmp.classList.add('on'); },
      text: '사진을 많이 모아서 한 번에 붙일수록 점수가 커져요. 2장은 1점, 3장은 3점, 4장은 6점, 5장은 10점이에요.',
    },
    { // 장면 왕 — 324: 상황으로 (내 별 합 → 친구 별 합 → 왕관 → 동점이면 왕 없음), 2초씩
      build(pg) {
        const mineB = [P('bath', 3, 'maltese'), P('bath', 2, 'maltese'), P('bath', 1, 'maltese')], yoursB = [P('bath', 2, 'ragdoll'), P('bath', 2, 'ragdoll')], extra = P('bath', 2, 'ragdoll');
        const st = h('div', 'tstage s6b');
        const king = h('section', 'tbonus tb-king on');
        king.append(h('h3', '', `<i class="crown">${IC.crown}</i>장면 왕 <b>+${R.KING}</b>`));
        const vs = h('div', 'tvs'); vs.append(sceneBadge('bath'));
        const line = (who, pet, cards) => { const ln = h('div', 'tvl'); ln.append(h('span', 'who', `<img src="${PETIMG(pet)}" alt="">${who}`)); const rw = row(cards, 'mini', 34); ln.append(rw); const sum = h('b', 'sum', `<img src="${STAR}" alt=""><em>0</em>`); ln.append(sum, h('span', 'got')); vs.append(ln); return { ln, rw, sum: sum.querySelector('em'), got: ln.querySelector('.got') }; };
        const me = line('나', 'maltese', mineB), fr = line('친구', 'ragdoll', yoursB);
        const same = h('p', 'tsame', '');
        king.append(vs, same); st.append(king); pg.stage.append(st);
        pg.cap.textContent = KINGCAP[0];
        return { me, fr, same, extra, cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = KINGCAP[k]; say(KINGCAP[k]); };
        const count = async (el, n) => { for (let i = 1; i <= n; i++) { el.textContent = i; await wait(170); if (t()) return; } };
        this.reset(o);
        o.me.ln.classList.add('on'); cap(0); await count(o.me.sum, 6); await wait(1000); if (t()) return;
        o.fr.ln.classList.add('on'); cap(1); await count(o.fr.sum, 4); await wait(1300); if (t()) return;
        o.me.ln.classList.add('win'); o.me.got.innerHTML = `<i class="crown">${IC.crown}</i>+${R.KING}`; cap(2); Snd.play('clack', 0.2); await wait(2200); if (t()) return;
        o.fr.rw.append(o.extra.el || (o.extra.el = cardEl(o.extra))); o.fr.sum.textContent = 6; o.me.ln.classList.remove('win'); o.me.got.innerHTML = ''; o.same.textContent = '별이 같으면 왕이 없어요.'; o.same.classList.add('hit'); cap(3); await wait(2600); if (t()) return;
        this.end(o);
      },
      reset(o) { o.me.ln.classList.remove('on', 'win'); o.fr.ln.classList.remove('on'); o.me.sum.textContent = 0; o.fr.sum.textContent = 0; o.me.got.innerHTML = ''; o.same.textContent = ''; o.same.classList.remove('hit'); if (o.extra.el) o.extra.el.remove(); },
      end(o) { if (o.extra.el) o.extra.el.remove(); o.me.ln.classList.add('on', 'win'); o.fr.ln.classList.add('on'); o.me.sum.textContent = 6; o.fr.sum.textContent = 4; o.me.got.innerHTML = `<i class="crown">${IC.crown}</i>+${R.KING}`; o.same.textContent = '별이 같으면 왕이 없어요.'; o.same.classList.remove('hit'); o.cap.textContent = KINGCAP[4]; },
      text: `게임이 끝나면 장면마다 앨범에 붙인 별을 더해요. 별이 가장 많은 사람이 그 장면의 왕이 되어 ${R.KING}점을 받아요. 별이 같으면 왕이 없어요.`,
    },
    { // 네 장면 모두 — 324: 장면이 하나씩 채워지고 마지막에 +3
      build(pg) {
        const st = h('div', 'tstage s6b');
        const done = h('section', 'tbonus tb-all on');
        const ttl = h('h3', '', `네 장면 모두 <b>+${R.COMPLETE}</b>`); ttl.style.opacity = '0'; done.append(ttl);
        const al = h('div', 'tall'), slots = [];
        R.SCENES.forEach((sc, k) => { const sl = h('div', 'tal-s'); sl.append(sceneBadge(sc)); const c = cardEl(P(sc, k === 1 ? 2 : 1 + (k % 3), 'maltese')); const ok = h('i', 'ok', '✓'); sl.append(c, ok); al.append(sl); slots.push({ c, ok }); });
        done.append(al); st.append(done); pg.stage.append(st);
        pg.cap.textContent = ALLCAP[0];
        return { slots, ttl, cap: pg.cap };
      },
      async play(o, t) {
        o.slots.forEach((x) => { x.c.style.opacity = '.12'; x.ok.style.opacity = '0'; }); o.ttl.style.opacity = '0'; o.cap.textContent = ALLCAP[0]; say(ALLCAP[0]);
        for (const x of o.slots) { await wait(x === o.slots[0] ? 600 : 1400); if (t()) return; x.c.style.opacity = '1'; x.ok.style.opacity = '1'; Snd.play('clack', 0.15); }
        await wait(900); if (t()) return;
        this.end(o); say(ALLCAP[1]); Snd.shutter();
      },
      end(o) { o.slots.forEach((x) => { x.c.style.opacity = '1'; x.ok.style.opacity = '1'; }); o.ttl.style.opacity = '1'; o.cap.textContent = ALLCAP[1]; },
      text: `간식, 목욕, 낮잠, 놀이 네 장면에 모두 한 장 이상 붙이면, 게임이 끝날 때 ${R.COMPLETE}점을 더 받아요.`,
    },
    { // 친구 칸 읽기
      build(pg) {
        const ex = example(), st = h('div', 'tstage s7n s8v');
        const a = zbox(); const chip = seatChip(1, ex, true); a.append(chip);
        const r1 = eqRow(a, 'q-sc', (l) => l.append(h('b', 'znum', String(ex.tot[1].total))), (r) => r.append(h('span', 'zpt', '점')), '큰 숫자는 친구의 점수예요.');
        const r2 = eqRow(a, 'q-pill', (l) => ex.took.forEach((c) => l.append(pill(c))), (r) => { r.append(sceneBadge('nap')); ex.took.forEach((c) => r.append(cardEl(c))); }, '색깔 숫자는 친구가 진열대에서 가져간 사진이에요.');
        const r3 = eqRow(a, 'q-hid', (l) => l.append(h('i', 'hid', String(ex.hidden))), (r) => { for (let k = 0; k < ex.hidden; k++) r.append(h('i', 'tback')); }, '회색 숫자는 친구 손에 있는 사진의 장수예요.');
        st.append(a); pg.stage.append(st);
        const hiOf = [chip.querySelector('.sc'), chip.querySelector('.kn'), chip.querySelector('.hid')];
        return { rows: [r1, r2, r3], boxes: [a], hiOf };
      },
      async play(o, t) {
        o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on'));
        for (let k = 0; k < o.rows.length; k++) { await wait(k ? 2000 : 500); if (t()) return; o.hiOf.forEach((x, i) => x && x.classList.toggle('zhi', i === k)); o.rows[k].classList.add('on'); }
        await wait(900); if (!t()) o.hiOf.forEach((x) => x && x.classList.remove('zhi'));
      },
      end(o) { reveal.end(o); o.hiOf.forEach((x) => x && x.classList.remove('zhi')); },
      text: '친구 칸에서 큰 숫자는 친구의 점수예요. 색깔 숫자는 친구가 진열대에서 가져간 사진이고, 회색 숫자는 친구 손에 있는 보이지 않는 사진의 장수예요.',
    },
    { // 앨범 칸 읽기
      build(pg) {
        const ex = example(), st = h('div', 'tstage s7n s8v');
        const b = zbox(); const slots = h('div', 'album tslots'); ['bath', 'play'].forEach((sc) => slots.append(albumSlot(sc, ex))); b.append(slots);
        const r4 = eqRow(b, 'q-my', (l) => l.append(h('b', 'znum', `<img src="${STAR}" alt="">${ex.T[0].st.bath}`)), (r) => r.append(row([P('bath', 3), P('bath', 2), P('bath', 1)], 'mini', 26)), '큰 숫자는 내가 붙인 별의 합이에요.');
        const r5 = eqRow(b, 'q-oth', (l) => { const o = h('i', 'zoth king', String(ex.T[1].st.play)); o.style.setProperty('--sc', SC2[1]); l.append(o); }, (r) => r.append(row([P('play', 2, 'ragdoll'), P('play', 2, 'ragdoll'), P('play', 1, 'ragdoll')], 'mini', 26)), '색깔 작은 숫자는 친구가 붙인 별의 합이에요.');
        const r6 = eqRow(b, 'q-king', (l) => l.append(h('i', 'zcrown', IC.crown)), (r) => r.append(h('span', 'zpt', `+${R.KING}`)), '왕관은 지금 그 장면의 왕이라는 뜻이에요.');
        st.append(b); pg.stage.append(st);
        const hiOf = [slots.querySelector('[data-s=bath] .my'), slots.querySelector('[data-s=play] .oth'), slots.querySelector('[data-s=bath] .crown')];
        return { rows: [r4, r5, r6], boxes: [b], hiOf };
      },
      async play(o, t) {
        o.rows.forEach((x) => x.classList.remove('on')); o.boxes.forEach((x) => x.classList.add('on'));
        for (let k = 0; k < o.rows.length; k++) { await wait(k ? 2000 : 500); if (t()) return; o.hiOf.forEach((x, i) => x && x.classList.toggle('zhi', i === k)); o.rows[k].classList.add('on'); }
        await wait(900); if (!t()) o.hiOf.forEach((x) => x && x.classList.remove('zhi'));
      },
      end(o) { reveal.end(o); o.hiOf.forEach((x) => x && x.classList.remove('zhi')); },
      text: '내 앨범 칸에서 큰 숫자는 내가 그 장면에 붙인 별의 합이에요. 색깔 작은 숫자는 친구가 붙인 별의 합이고, 왕관은 지금 그 장면의 왕이라는 뜻이에요.',
    },
    { // 카드 더미 — 324: 상황으로 (더미 → 맨 위 사진 → 진열대에 빈자리 → 맨 위 사진이 맨 오른쪽으로), 2초씩
      build(pg) {
        const gone = P('snack', 3, 'pom'), top = P('play', 2, 'ragdoll'), nxt = P('bath', 1, 'golden');
        const st = h('div', 'tstage');
        const sh = row([gone, P('nap', 1, 'shihtzu'), P('bath', 2, 'golden'), P('snack', 1, 'maltese')], '', 54); sh.dataset.tag = '진열대'; sh.classList.add('tagged');
        const pw = h('div', 'trow tagged tpilew'); pw.dataset.tag = '카드 더미';
        const pile = h('span', 'pile pool zpile tbigpile'); pile.innerHTML = '<i></i><b>24</b>';
        const nx = h('span', 'nx'); pile.append(nx); pw.append(pile);
        const nxc = (c) => { const e = h('span', 'nxc sc-' + c.s, `<img src="${ART(c)}" alt=""><i class="si">${SCENE_IC[c.s]}</i><b>${c.r}</b>`); nx.replaceChildren(e); return e; };
        nxc(top);
        st.append(sh, pw); pg.stage.append(st);
        pg.cap.textContent = DECKCAP[0];
        return { sh, pw, pile, nx, nxc, gone, top, nxt, cnt: pile.querySelector('b'), cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = DECKCAP[k]; say(DECKCAP[k]); };
        o.pw.classList.add('hi'); cap(0); await wait(2000); if (t()) return;
        o.pw.classList.remove('hi'); o.nx.classList.add('zhi'); cap(1); await wait(2000); if (t()) return;
        o.nx.classList.remove('zhi'); o.gone.el.classList.add('sel'); cap(2); await wait(700); if (t()) return;
        { const r = rect(o.gone.el); o.gone.el.style.visibility = 'hidden'; await fly(layer, o.gone, r, { left: r.left, top: -r.height - 40, width: r.width, height: r.height }, { scale: 0.7, ms: 650 }); if (t()) return; o.gone.el.remove(); }
        await wait(1300); if (t()) return;
        cap(3);
        { const fr = rect(o.nx.firstElementChild), last = rect(o.sh.lastElementChild), to = { left: last.left + last.width + 6, top: last.top, width: last.width, height: last.height };
          o.nx.firstElementChild.style.visibility = 'hidden';
          await fly(layer, o.top, { left: fr.left, top: fr.top, width: last.width, height: last.height }, to, { scale: 1, ms: 700 }); if (t()) return; }
        Snd.play('clack', 0.3); this.end(o); await wait(1800); if (t()) return; o.cap.textContent = DECKCAP[4];
      },
      end(o) { if (!o.done) { o.done = true; o.gone.el.remove(); o.sh.append(cardEl(o.top, 'enter')); o.nxc(o.nxt); o.cnt.textContent = '23'; } o.pw.classList.remove('hi'); o.nx.classList.remove('zhi'); o.cap.textContent = DECKCAP[3]; },
      text: '진열대 옆 카드 더미의 숫자는 남은 사진 장수예요. 더미 맨 위 사진은 모두에게 보이고, 누가 진열대 사진을 가져가면 그 사진이 진열대 맨 오른쪽으로 와요.',
    },
    { // 남은 사진은 감점 — 324: 끝났을 때 손에 남은 사진이 한 장씩 −1
      build(pg) {
        const hand = [P('bath', 1, 'maltese'), P('nap', 2, 'maltese'), P('snack', 1, 'maltese')];
        const st = h('div', 'tstage');
        const sc = h('div', 'tscore', `<img src="${PETIMG('maltese')}" alt=""><span>나</span><b>20</b>`);
        const hw = h('div', 'thandw'); const rest = h('span', 'rest', '<i></i><b>−3</b>'); const hd = row(hand, '', 62); hd.dataset.tag = '내 사진'; hd.classList.add('tagged'); hw.append(rest, hd);
        st.append(sc, hw); pg.stage.append(st);
        pg.cap.textContent = RESTCAP[0];
        return { hand, hd, rest, num: sc.querySelector('b'), cap: pg.cap };
      },
      async play(o, t) {
        const cap = (k) => { o.cap.textContent = RESTCAP[k]; say(RESTCAP[k]); };
        o.hand.forEach((c) => c.el.classList.remove('dead')); o.num.textContent = '20'; o.rest.classList.remove('zhi');
        o.hd.classList.add('hi'); cap(0); await wait(2000); if (t()) return;
        o.hd.classList.remove('hi'); cap(1); await wait(600);
        for (let i = 0; i < o.hand.length; i++) { if (t()) return; const c = o.hand[i]; c.el.classList.add('dead'); popPoints(layer, rect(c.el), '−' + R.REST); o.num.textContent = String(20 - (i + 1) * R.REST); Snd.play('clack', 0.15); await wait(800); }
        await wait(800); if (t()) return;
        o.rest.classList.add('zhi'); cap(2); await wait(2400); if (t()) return;
        this.end(o);
      },
      end(o) { o.hand.forEach((c) => c.el.classList.add('dead')); o.num.textContent = String(20 - 3 * R.REST); o.hd.classList.remove('hi'); o.rest.classList.remove('zhi'); o.cap.textContent = RESTCAP[3]; },
      text: `게임이 끝날 때 손에 남은 사진은 한 장마다 ${R.REST}점씩 빠져요. 그래서 내 마지막 차례에는 내 덱에서 새 사진을 받지 않아요.`,
    },
    { // 지금 붙일까, 더 모을까?
      build(pg) {
        const st = h('div', 'tstage s7t');
        const a = tipBox(st, 'tt-wait', IC.meld, '지금 붙일까, 더 모을까?');
        const cmp = h('div', 'tt-cmp'), now = h('div', 'tt-opt'), more = h('div', 'tt-opt more');
        now.append(row([P('bath', 1), P('bath', 2), P('bath', 2), P('bath', 3)], 'mini', 30), h('b', '', `4장 <em>${R.groupPoints(4)}점</em>`));
        more.append(row([P('bath', 1), P('bath', 2), P('bath', 2), P('bath', 3), P('bath', 1)], 'mini', 30), h('b', '', `5장 <em>${R.groupPoints(5)}점</em>`));
        cmp.append(now, h('span', 'arr', '→'), more);
        a.append(cmp, h('p', 'tt-warn', `손에는 사진을 ${R.HAND_MAX}장까지 들 수 있어요.`));
        pg.stage.append(st);
        pg.cap.textContent = `목욕 4장을 지금 붙이면 ${R.groupPoints(4)}점이에요. 한 장 더 모아 5장을 붙이면 ${R.groupPoints(5)}점이에요.`;
        return { box: a };
      },
      ...oneOn,
      text: `목욕 4장을 지금 붙이면 ${R.groupPoints(4)}점이고, 한 장 더 모아 5장을 붙이면 ${R.groupPoints(5)}점이에요. 손에는 사진을 ${R.HAND_MAX}장까지 들 수 있으니, 남은 차례를 보고 정해요.`,
    },
    { // 장면 왕은 별 싸움
      build(pg) {
        const st = h('div', 'tstage s7t');
        const c = tipBox(st, 'tt-king', IC.crown, '장면 왕은 별 싸움');
        c.append(row([P('nap', 3), P('nap', 2), P('nap', 1)], 'mini', 34), h('p', '', '같은 장면이면 별 3개 사진부터 모아요.'));
        pg.stage.append(st);
        pg.cap.textContent = '장면 왕은 별의 합으로 정해져요. 친구가 약한 장면을 노려 보세요.';
        return { box: c };
      },
      ...oneOn,
      text: '장면 왕은 별의 합으로 정해져요. 같은 장면이면 별 3개 사진부터 모으고, 친구가 약한 장면을 노려 보세요.',
    },
    { // 비밀 목표 — 324: 실제 카드와 같은 장면 표시로, 받기 → 카드와 짝 → 위 막대 → 왕이면 +2 → 공개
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
        const cap = (k) => { o.cap.textContent = GOALCAP[k]; say(GOALCAP[k]); };
        this.reset(o); cap(0); await wait(900); if (t()) return;
        o.back.classList.add('flip'); await wait(350); if (t()) return; o.back.hidden = true; o.chip.hidden = false; o.chip.classList.add('pop'); Snd.play('clack', 0.2); await wait(1500); if (t()) return;
        o.cr.style.opacity = '1'; o.nap.forEach((c) => c.el.querySelector('.sc').classList.add('zhi')); o.chip.querySelector('.sc').classList.add('zhi'); cap(1); await wait(2600); if (t()) return;
        o.nap.forEach((c) => c.el.querySelector('.sc').classList.remove('zhi')); o.chip.querySelector('.sc').classList.remove('zhi');
        o.bar.classList.add('top'); cap(2); await wait(2400); if (t()) return;
        o.bar.classList.remove('top'); o.al.style.opacity = '1'; await wait(500); if (t()) return;
        setStars(o.al, 'nap', 5); const sl = o.al.querySelector('[data-s="nap"]'); sl.classList.add('king'); sl.insertAdjacentHTML('afterbegin', `<i class="crown">${IC.crown}</i>`);
        o.chip.classList.add('hit'); popPoints(layer, rect(sl), '+' + R.GOAL); Snd.shutter(); cap(3); await wait(2600); if (t()) return;
        this.end(o);
      },
      reset(o) { o.back.hidden = false; o.back.classList.remove('flip'); o.chip.hidden = true; o.chip.classList.remove('pop', 'hit'); o.cr.style.opacity = '0'; o.al.style.opacity = '0'; o.bar.classList.remove('top'); const sl = o.al.querySelector('[data-s="nap"]'); sl.classList.remove('has', 'king', 'flash'); sl.querySelector('.my em').textContent = '0'; const k = sl.querySelector('.crown'); if (k) k.remove(); },
      end(o) { o.back.hidden = true; o.chip.hidden = false; o.chip.classList.add('hit'); o.cr.style.opacity = '1'; o.al.style.opacity = '1'; o.bar.classList.remove('top'); const sl = o.al.querySelector('[data-s="nap"]'); if (!sl.querySelector('.crown')) { setStars(o.al, 'nap', 5); sl.classList.add('king'); sl.insertAdjacentHTML('afterbegin', `<i class="crown">${IC.crown}</i>`); } o.cap.textContent = GOALCAP[4]; },
      text: `게임을 시작하면 나만 아는 비밀 목표 장면을 하나 받아요. 목표는 게임하는 동안 화면 맨 위에 보여요. 게임이 끝났을 때 그 장면의 왕이 되면 ${R.GOAL}점을 더 받아요. 목표는 게임이 끝나면 모두에게 공개돼요.`,
    },
    { // 비밀 목표는 왜 있을까요?
      build(pg) {
        const st = h('div', 'tstage s7n s8v s9w');
        const why = h('div', 'twhy');
        ['사람마다 목표가 달라서, 모두가 한 장면만 노리다가 서로 막히는 일이 줄어요.', '친구가 자꾸 가져가는 장면은 친구의 목표일지도 몰라요.', `목표를 못 이뤄도 점수가 깎이지는 않아요. 장면 왕 ${R.KING}점과는 따로 받아요.`].forEach((t) => why.append(h('p', '', t)));
        st.append(why); pg.stage.append(st);
        return { box: why };
      },
      ...oneOn,
      text: `사람마다 목표가 달라서, 모두가 한 장면만 노리다가 서로 막히는 일이 줄어요. 친구가 자꾸 가져가는 장면은 친구의 목표일지도 몰라요. 목표를 못 이뤄도 점수가 깎이지는 않아요.`,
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
            if (pts >= 6) { msg.textContent = '한 턴 참았다가 4장을 한 번에 붙여서 6점을 받았어요!'; msg.className = 'tmsg good'; }
            else { msg.textContent = `${pts}점을 받았어요. 먼저 가져온 다음, 한 번에 붙여 보세요.`; msg.className = 'tmsg warn'; }
            again.hidden = false; say(msg.textContent); return;
          }
          msg.className = 'tmsg';
          msg.textContent = a.kind === 'meld' ? `${pts}점을 받았어요. 한 장 더 모았다면 6점이었어요.` : scene === 'bath' ? '좋아요! 목욕 사진이 3장이에요. 이제 붙여 보세요.' : '목욕 사진을 모아 보세요.';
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
      text: '내 손에는 목욕 사진이 2장 있고, 진열대에도 목욕 사진이 2장 있어요. 두 턴 안에 6점을 만들어 보세요. 진열대 사진을 누른 다음, 가져오기나 붙이기를 골라요.',
    },
    { // 10. 모두 12번씩 하면 끝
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
        if (t()) return; o.res.classList.add('on'); await wait(500); if (t()) return; o.joint.classList.add('on'); say('14점, 14점, 12점, 9점이면 앞의 두 사람이 함께 1등이에요.');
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
