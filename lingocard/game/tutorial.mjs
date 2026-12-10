// 링고 카드 한판 — 세로 스와이프 튜토리얼 7단계 (시작 화면 오른쪽 위 '튜토리얼'에서 엶 · 열 때마다 같은 연습 카드)
//   · 한 화면 = 한 단계 (세로 스크롤 스냅) · 위로 밀면 다음, 아래로 밀면 이전 · 이전/다음 단추·키보드도
//   · 점수·합법 행동은 실제 게임과 같은 rules.mjs 함수(pairScore·act·options·standings)를 부름 · 튜토리얼 상태는 따로 (소장 기록·별 등급에 손대지 않음)
//   · 단계에 들어갈 때 짧은 움직임 한 번 → 멈춰서 읽기 · 다시 보기(↻)로 다시 · 모션 감소면 바로 끝 모습 + 점수 문구
import * as R from './rules.mjs';
import { IC, SCENE_IC, cardEl, sceneBadge, reduced, wait, fly, popPoints, Snd } from './cards.mjs';

const P = (s, r, b, m) => ({ s, r, b, st: 'adult', m: m || R.FREE[s][r === 1 ? 0 : r === 2 ? 1 : 3] });      // 연습 카드 (펫 이름은 예시 그림)
const TITLES = ['내 사진과 진열대 사진', '같은 장면을 붙여요', '별을 더해서 4를 만들어요', '처음 모은 장면은 한 점 더', '정리하면 새 사진이 와요', '직접 짝을 찾아볼까요?', '모두 6번씩 하면 끝'];
const SEATS2 = [{ name: '나', pet: 'maltese' }, { name: '친구', pet: 'ragdoll' }];

function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const K = () => Math.max(0.85, Math.min(1.3, window.innerWidth / 320, window.innerHeight / 620));      // 화면 크기에 맞춰 카드 키우기
function row(cards, cls, cw) { const r = h('div', 'trow ' + (cls || '')); r.style.setProperty('--cw', Math.round(cw * K()) + 'px'); cards.forEach((c) => r.append(c.el || (c.el = cardEl(c)))); return r; }
function albumRow(fill = {}) {
  const a = h('div', 'talbum');
  for (const s of R.SCENES) { const sl = h('div', 'slot sc-' + s + (fill[s] ? ' has' : ''), `<span class="ic">${SCENE_IC[s]}</span>`); sl.dataset.s = s; if (fill[s]) fill[s].forEach((p) => sl.append(mini(p))); a.append(sl); }
  return a;
}
function mini(c) { const m = h('span', 'mini'); m.append(cardEl(c).querySelector('.art')); return m; }
const rect = (el) => el.getBoundingClientRect();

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

  /* 단계마다: build() = 처음 모습 · play(t) = 움직임 (t가 바뀌면 멈춤) · end() = 끝 모습 (모션 감소) */
  const steps = [
    { // 1. 내 사진과 진열대 사진
      build(pg) {
        const shelf = [P('bath', 3, 'ragdoll'), P('play', 3, 'pom'), P('snack', 2, 'golden'), P('nap', 1, 'shihtzu')], hand = [P('bath', 1, 'maltese'), P('play', 2, 'korshort'), P('nap', 2, 'lop')];
        const st = h('div', 'tstage s1');
        const sh = row(shelf, 'shelf-z', 54), al = albumRow(), hd = row(hand, 'hand-z', 66);
        sh.dataset.tag = '진열대'; al.dataset.tag = '내 앨범'; hd.dataset.tag = '내 사진';
        st.append(sh, al, hd);
        const badges = h('div', 'tbadges'); R.SCENES.forEach((s) => badges.append(sceneBadge(s))); badges.style.setProperty('--cw', '84px');
        pg.stage.append(st); pg.cap.textContent = '내 사진은 아래, 모두의 사진은 위에 있어요.'; pg.extra.append(badges);
        return { sh, al, hd };
      },
      async play(o, t) {
        for (const el of [o.hd, o.sh, o.al]) { if (t()) return; [o.hd, o.sh, o.al].forEach((x) => x.classList.toggle('hi', x === el)); await wait(900); }
        if (!t()) [o.hd, o.sh, o.al].forEach((x) => x.classList.remove('hi'));
      },
      end(o) { [o.hd, o.sh, o.al].forEach((x) => x.classList.remove('hi')); },      // 이름표(내 사진·진열대·내 앨범)는 늘 보임
      text: '내 손패 3장, 공용 진열대 4장, 비어 있는 내 앨범. 장면은 간식, 목욕, 낮잠, 놀이.',
    },
    { // 2. 같은 장면을 붙여요
      build(pg) {
        const a = P('bath', 1, 'maltese'), b = P('bath', 3, 'ragdoll'), c = P('play', 3, 'pom');
        const shelf = [b, c, P('snack', 2, 'golden'), P('nap', 1, 'shihtzu')], hand = [a, P('nap', 2, 'lop'), P('snack', 1, 'panda')];
        const st = h('div', 'tstage');
        const sh = row(shelf, '', 58), al = albumRow(), hd = row(hand, '', 70);
        st.append(sh, al, hd); pg.stage.append(st);
        pg.cap.innerHTML = '<b class="big">같은 장면 +1</b>';
        return { a, b, c, al };
      },
      async play(o, t) {
        await wait(400); if (t()) return;
        o.a.el.classList.add('sel'); await wait(600); if (t()) return;
        o.b.el.classList.add('can'); o.c.el.classList.add('dim'); await wait(900); if (t()) return;
        await pairToAlbum(o.a, o.b, o.al, t, null);
        if (t()) return; popPoints(layer, rect(o.al.querySelector('[data-s="bath"]')), null, '같은 장면 +1'); say('목욕 1성 말티즈와 목욕 3성 랙돌. 같은 장면 +1');
      },
      end(o) { o.a.el.style.visibility = o.b.el.style.visibility = 'hidden'; fillSlot(o.al, 'bath', [o.a, o.b]); o.c.el.classList.add('dim'); },
      text: '손패 목욕 1성 말티즈와 진열대 목욕 3성 랙돌. 펫이 달라도 장면이 같으면 짝. 같은 장면 +1.',
    },
    { // 3. 별을 더해서 4를 만들어요 — 같은 장면 짝의 별 합이 정확히 4면 +1 (아래 두 줄: 4가 되는 예 · 안 되는 예)
      build(pg) {
        const a = P('bath', 1, 'maltese'), b = P('bath', 3, 'ragdoll');
        const st = h('div', 'tstage s3');
        const big = row([a, b], 'eq', 92);
        const sum = h('div', 'tsum', '<span class="n">1 + 3 = 4</span><b class="bonus">별 보너스 +1</b>');
        const ex = (x, y, sb) => {      // 점수는 실제 규칙 함수로 계산
          const s0 = R.buildState({ seats: SEATS2, hands: [[x], []], shelf: [y], albums: [[[P('bath', 2, 'golden'), P('bath', 2, 'pom')]], []] });
          const sc = R.pairScore(s0, 0, s0.hands[0][0], s0.shelf[0]);
          const line = h('div', 'tex ' + (sc.star ? 'yes' : 'no'));
          line.append(row([x, y], '', 40), h('span', 'eqn', `${x.r} + ${y.r} = ${x.r + y.r}`), h('b', 'res', sc.star ? '별 +1' : sb));
          return line;
        };
        const small = h('div', 'tsmall');
        small.append(ex(P('bath', 2, 'shihtzu'), P('bath', 2, 'korshort')), ex(P('bath', 1, 'lop'), P('bath', 1, 'hamster'), '별 0'));
        st.append(big, sum, small); pg.stage.append(st);
        pg.cap.textContent = '별 합이 4가 아니어도 짝은 돼요';
        return { big, sum, small };
      },
      async play(o, t) {
        o.sum.classList.remove('on'); o.small.classList.remove('on'); o.big.classList.remove('meet');
        await wait(300); if (t()) return; o.big.classList.add('meet'); await wait(700); if (t()) return;
        o.sum.classList.add('on'); say('1 더하기 3은 4, 별 보너스 +1'); await wait(900); if (t()) return; o.small.classList.add('on'); say('2 더하기 2도 4라서 별 +1. 1 더하기 1은 2라서 별 보너스는 없지만 짝은 돼요');
      },
      end(o) { o.big.classList.add('meet'); o.sum.classList.add('on'); o.small.classList.add('on'); },
      text: '같은 장면 짝의 별을 더해서 정확히 4면 별 보너스 +1. 1 + 3 = 4, 2 + 2 = 4는 +1. 1 + 1 = 2는 보너스가 없지만 짝은 돼요.',
    },
    { // 4. 처음 모은 장면은 한 점 더
      build(pg) {
        const s1 = R.buildState({ seats: SEATS2, hands: [[P('bath', 1, 'maltese')], []], shelf: [P('bath', 3, 'ragdoll')] });
        const x = R.pairScore(s1, 0, s1.hands[0][0], s1.shelf[0]);
        const s2 = R.buildState({ seats: SEATS2, hands: [[P('bath', 2, 'pom')], []], shelf: [P('bath', 2, 'golden')], albums: [[[P('bath', 1, 'maltese'), P('bath', 3, 'ragdoll')]], []] });
        const y = R.pairScore(s2, 0, s2.hands[0][0], s2.shelf[0]);
        const st = h('div', 'tstage s4');
        const a = P('bath', 1, 'maltese'), b = P('bath', 3, 'ragdoll');
        const pair = row([a, b], '', 62), al = albumRow();
        const line = h('p', 'tline', `같은 장면 ${x.pair} + 별 합 4 보너스 ${x.star} + 내 첫 장면 ${x.first} = <b>${x.total}점</b>`);
        const two = h('div', 'tsecond'); const al2 = albumRow({ bath: [P('bath', 1, 'maltese')] });
        two.append(row([P('bath', 2, 'pom'), P('bath', 2, 'golden')], '', 44), h('p', 'tline', `이미 목욕이 있으면 2성 + 2성 = <b>${y.total}점</b>`), al2);
        st.append(pair, al, line, two); pg.stage.append(st);
        pg.cap.textContent = '첫 장면은 각자의 앨범 기준이에요.';
        return { a, b, al, line, two, x, y };
      },
      async play(o, t) {
        o.line.classList.remove('on'); o.two.classList.remove('on');
        await wait(400); if (t()) return;
        await pairToAlbum(o.a, o.b, o.al, t, null); if (t()) return;
        popPoints(layer, rect(o.al.querySelector('[data-s="bath"]')), null, '내 첫 목욕 +1'); say('내 첫 목욕 +1. 같은 장면 1, 별 합 4 보너스 1, 내 첫 장면 1, 3점');
        await wait(800); if (t()) return; o.line.classList.add('on'); await wait(1100); if (t()) return; o.two.classList.add('on');
      },
      end(o) { o.a.el.style.visibility = o.b.el.style.visibility = 'hidden'; fillSlot(o.al, 'bath', [o.a, o.b]); o.line.classList.add('on'); o.two.classList.add('on'); },
      text: '빈 목욕 칸에 짝이 들어가요. 내 첫 목욕 +1. 같은 장면 1 + 별 합 4 보너스 1 + 내 첫 장면 1 = 3점. 이미 목욕이 있으면 2성 + 2성은 2점.',
    },
    { // 5. 정리하면 새 사진이 와요 — ① 내 사진 1장 + 진열대 맨 왼쪽 → 버림(0점) ② 새 사진이 오른쪽에 ③ 내 덱에서 1장
      build(pg) {
        const shelf = [P('nap', 3, 'sloth'), P('snack', 1, 'panda'), P('play', 1, 'capybara'), P('nap', 2, 'giraffe')], hand = [P('bath', 2, 'maltese'), P('snack', 3, 'pom'), P('play', 2, 'lop')];
        const add = P('bath', 1, 'red_panda'), drew = P('nap', 1, 'yorkie');
        const st = h('div', 'tstage s5');
        const sh = row(shelf, '', 54), mid = h('div', 'tpiles');
        const pool = h('span', 'pile pool', '<i></i><b>27</b><small>새 사진</small>'), disc = h('span', 'pile discard', '<i></i><b>0</b><small>버림</small>');
        const tidy = h('span', 'ttidy', IC.tidy + '<b>정리</b>'); mid.append(pool, tidy, disc);
        const hd = row(hand, '', 66), deck = h('span', 'pile mine', '<i></i><b>12</b><small>내 덱</small>');
        const hw = h('div', 'thand'); hw.append(hd, deck);
        const steps = h('ol', 'tsteps', '<li>내 사진 1장 + 맨 왼쪽 사진 → 버림 <b>0점</b></li><li>새 사진이 오른쪽에</li><li>내 덱에서 1장</li>');
        st.append(sh, mid, hw); pg.stage.append(st); pg.extra.append(steps);
        pg.cap.textContent = '짝이 없을 때 써요';
        return { shelf, hand, add, drew, sh, hd, pool, disc, deck, tidy, steps };
      },
      async play(o, t) {
        const li = [...o.steps.children]; li.forEach((x) => x.classList.remove('on'));
        await wait(400); if (t()) return;
        const pick = o.hand[0], left = o.shelf[0];
        pick.el.classList.add('sel'); left.el.classList.add('out'); o.tidy.classList.add('on'); li[0].classList.add('on'); await wait(1000); if (t()) return;
        const to = rect(o.disc);
        const [r1, r2] = [rect(pick.el), rect(left.el)];
        pick.el.style.visibility = left.el.style.visibility = 'hidden';
        await Promise.all([fly(layer, pick, r1, to, { scale: 0.3 }), fly(layer, left, r2, to, { scale: 0.3, delay: 60 })]); if (t()) return;
        Snd.play('clack', 0.3); o.disc.querySelector('b').textContent = '2'; o.disc.classList.add('hit'); say('내 사진 1장과 맨 왼쪽 사진이 버림으로, 0점');
        await wait(600); if (t()) return;
        const before = [...o.sh.children].map((e) => rect(e).left);
        left.el.remove();
        [...o.sh.children].forEach((e, i) => { const dx = before[i + 1] - rect(e).left; if (!reduced()) e.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)' }); });
        await wait(450); if (t()) return;
        const ne = cardEl(o.add, 'enter fresh'); o.sh.append(ne); o.pool.querySelector('b').textContent = '26'; li[1].classList.add('on'); say('새 사진이 오른쪽에');
        await wait(900); if (t()) return;
        pick.el.remove(); const de = cardEl(o.drew, 'draw fresh'); o.hd.append(de); o.deck.querySelector('b').textContent = '11'; li[2].classList.add('on'); say('내 덱에서 한 장');
      },
      end(o) {
        const pick = o.hand[0], left = o.shelf[0];
        left.el.remove(); pick.el.remove(); o.sh.append(cardEl(o.add, 'fresh')); o.hd.append(cardEl(o.drew, 'fresh'));
        o.disc.querySelector('b').textContent = '2'; o.pool.querySelector('b').textContent = '26'; o.deck.querySelector('b').textContent = '11'; o.tidy.classList.add('on');
        [...o.steps.children].forEach((x) => x.classList.add('on'));
      },
      text: '짝이 없을 때는 정리해요. 내 사진 1장과 진열대 맨 왼쪽 사진을 버리고 0점. 새 사진이 오른쪽에 오고, 내 덱에서 1장 받아요. 짝이 있어도 정리할 수 있어요.',
    },
    { // 6. 직접 짝을 찾아볼까요?
      build(pg) {
        const st = h('div', 'tstage s6'); pg.stage.append(st);
        const msg = h('p', 'tmsg', '3점짜리 짝을 찾아보세요.'); msg.setAttribute('aria-live', 'polite');
        const again = h('button', 'secondary tagain', '다시 해보기'); again.type = 'button'; again.hidden = true;
        pg.cap.append(msg); pg.extra.append(again);
        const o = { st, msg, again, sel: null, done: false };
        const fresh = () => {
          o.state = R.buildState({ seats: SEATS2, hands: [[P('bath', 2, 'maltese'), P('play', 2, 'korshort'), P('nap', 1, 'lop')], []], shelf: [P('bath', 2, 'golden'), P('play', 2, 'ragdoll'), P('snack', 3, 'pom'), P('nap', 1, 'shihtzu')],
            albums: [[[P('bath', 1, 'hamster'), P('bath', 3, 'panda')]], []], decks: [[P('snack', 1, 'giraffe')], []], pool: [P('snack', 2, 'sloth')] });
          o.sel = null; o.done = false; msg.textContent = '3점짜리 짝을 찾아보세요.'; msg.className = 'tmsg'; again.hidden = true; draw();
        };
        const draw = () => {
          const s = o.state; st.replaceChildren();
          const sh = h('div', 'trow'); sh.style.setProperty('--cw', Math.round(62 * K()) + 'px');
          const hs = s.hands[0].find((id) => id === o.sel);
          s.shelf.forEach((id) => {
            const c = Object.assign({ id }, s.cards[id]), el = cardEl(c); sh.append(el);
            if (hs) { const sc = R.pairScore(s, 0, hs, id); if (sc) { el.classList.add('can'); el.append(h('b', 'exp', '+' + sc.total)); } else el.classList.add('dim'); }
            el.tabIndex = 0; el.setAttribute('role', 'button');
            const go = () => tapShelf(id, el); el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
          });
          const fill = {}; for (const p of s.albums[0]) (fill[s.cards[p.a].s] = fill[s.cards[p.a].s] || []).push(Object.assign({}, s.cards[p.a]));
          const al = albumRow(fill); o.al = al;
          const hd = h('div', 'trow'); hd.style.setProperty('--cw', Math.round(76 * K()) + 'px');
          s.hands[0].forEach((id) => {
            const el = cardEl(Object.assign({ id }, s.cards[id]), id === o.sel ? 'sel' : ''); hd.append(el); el.tabIndex = 0; el.setAttribute('role', 'button');
            const go = () => { if (o.done) return; o.sel = o.sel === id ? null : id; draw(); }; el.addEventListener('click', go); el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
          });
          st.append(sh, al, hd);
        };
        const tapShelf = async (id, el) => {
          if (o.done) return;
          const s = o.state;
          if (!o.sel) { msg.textContent = '먼저 내 사진을 골라 보세요'; return; }
          const sc = R.pairScore(s, 0, o.sel, id);
          if (!sc) { msg.textContent = '같은 장면을 골라보세요'; msg.className = 'tmsg warn'; say('같은 장면을 골라보세요'); return; }      // 상태는 그대로
          const a = Object.assign({ id: o.sel }, s.cards[o.sel]), b = Object.assign({ id }, s.cards[id]);
          const handEl = o.st.querySelector(`.trow:last-child [data-id="${o.sel}"]`);
          const r = R.act(s, 0, { kind: 'pair', hand: o.sel, shelf: id });
          if (!r.ok) return;
          o.done = true;
          const slot = o.al.querySelector(`[data-s="${a.s}"]`);
          if (!reduced() && handEl) { const r1 = rect(handEl), r2 = rect(el), to = rect(slot); handEl.style.visibility = el.style.visibility = 'hidden'; await Promise.all([fly(layer, a, r1, to, { scale: 0.3 }), fly(layer, b, r2, to, { scale: 0.3, delay: 60 })]); Snd.shutter(); }
          popPoints(layer, rect(slot), { total: r.event.pts, ...r.event.bonus });
          o.sel = null; draw();
          msg.textContent = r.event.pts === 3 ? `${R.SCENE_KO[a.s]}는 처음 모은 장면이라 3점!` : `${r.event.pts}점이에요. 3점짜리도 찾아볼까요?`;
          msg.className = 'tmsg ' + (r.event.pts === 3 ? 'good' : '');
          say(msg.textContent); again.hidden = false;
        };
        again.addEventListener('click', fresh);
        fresh(); o.fresh = fresh;
        return o;
      },
      async play() { /* 직접 하는 단계 */ },
      end() {},
      text: '이미 목욕 짝이 하나 있어요. 손패 목욕 2성, 놀이 2성, 낮잠 1성. 진열대 목욕 2성, 놀이 2성, 간식 3성, 낮잠 1성. 3점짜리 짝을 찾아보세요.',
    },
    { // 7. 모두 6번씩 하면 끝
      build(pg) {
        const st = h('div', 'tstage s7');
        const ring = h('div', 'tseats'); const pets = ['maltese', 'ragdoll', 'pom', 'golden'];
        pets.forEach((p, i) => { const s = h('span', 'tseat'); const im = document.createElement('img'); im.src = '../../yut/game/assets/pets/' + p + '.webp'; im.alt = ''; s.append(im); s.dataset.i = i; ring.append(s); });
        const marker = h('i', 'tmark'); ring.append(marker);
        const facts = h('div', 'tfacts', '<span>각자 6턴</span><span>최고 점수가 승리</span>');
        const scores = [14, 14, 12, 9], r = R.standings(scores, [], 4);
        const res = h('ol', 'trank');
        scores.forEach((v, i) => { const li = h('li', r.winners.includes(i) ? 'win' : '', `<img src="../../yut/game/assets/pets/${pets[i]}.webp" alt=""><b>${v}</b>${r.winners.includes(i) ? '<i class="crown"></i>' : ''}`); li.setAttribute('aria-label', v + '점' + (r.winners.includes(i) ? ', 공동 1위' : '')); res.append(li); });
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
      text: '2명에서 4명까지 차례대로 각자 6턴. 최고 점수가 승리. 14, 14, 12, 9점이면 앞의 두 사람만 공동 1위.',
    },
  ];

  async function pairToAlbum(a, b, al, t) {
    const slot = al.querySelector(`[data-s="${a.s}"]`);
    if (reduced()) { a.el.style.visibility = b.el.style.visibility = 'hidden'; fillSlot(al, a.s, [a, b]); return; }
    const r1 = rect(a.el), r2 = rect(b.el), to = rect(slot);
    a.el.style.visibility = b.el.style.visibility = 'hidden';
    await Promise.all([fly(layer, a, r1, to, { scale: 0.3 }), fly(layer, b, r2, to, { scale: 0.3, delay: 60 })]);
    if (t()) return;
    Snd.shutter(); const f = h('div', 'flash-shot'); document.body.append(f); setTimeout(() => f.remove(), 400);
    fillSlot(al, a.s, [a, b]);
  }
  function fillSlot(al, s, cards) { const sl = al.querySelector(`[data-s="${s}"]`); sl.classList.add('has', 'flash'); sl.querySelectorAll('.mini').forEach((m) => m.remove()); cards.forEach((c) => sl.append(mini(c))); }

  const built = [];
  TITLES.forEach((title, i) => {
    const pg = h('article', 'tut-page'); pg.dataset.i = i; pg.setAttribute('aria-label', `${i + 1} / 7 단계, ${title}`);
    const hd = h('h2', 'tut-h'); hd.textContent = title;
    const stage = h('div', 'tut-stage'), cap = h('div', 'tut-cap'), extra = h('div', 'tut-extra');
    pg.append(hd, stage, cap, extra);
    if (i < 6) pg.append(h('div', 'tut-cue', IC.up + '<span>위로 밀어 다음</span>'));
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
    prog.textContent = `${i + 1} / 7`;
    prev.disabled = i === 0; next.hidden = i === 6;
    rebuild(i);
    say(`${i + 1} / 7 단계, ${TITLES[i]}. ${steps[i].text}`);
    if (reduced()) { steps[i].end(state[i]); return; }
    Promise.resolve(steps[i].play(state[i], stopped)).catch(() => {});
  }
  function goTo(i) {
    i = Math.max(0, Math.min(6, i));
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
  replay.addEventListener('click', () => { if (cur === 5) { state[5].fresh(); return; } enter(cur, true); });
  close.addEventListener('click', () => finish(false));
  pages.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goTo(cur + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goTo(cur - 1); }
    else if (e.key === 'Escape') finish(false);
  });
  pages.scrollTop = 0; enter(0); pages.focus({ preventScroll: true });
  return () => finish(false);
}
