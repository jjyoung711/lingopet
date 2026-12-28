  /* ═════════ 127단계: Conjugation Practice (동사 활용 연습) ═════════
     공부 홈 4번째 → 책(SNU Korean+) → 레벨(1A) → 왼쪽 '단어 묶음' + 오른쪽 '어미'를 함께 고르기 → 규칙 설명 → 게임.
     게임: 동사 카드를 알맞은 어미 상자로 끌어 놓으면 두 조각이 합쳐져 활용형이 '뿅' 나오고 소리로 읽어 줌.
     어미가 늘면 CONJ_ENDINGS에 한 줄씩 (boxes = 상자들, form(verb) = { box, stem, out }) */
  const CONJ = (() => {
    const stemOf = (v) => v.slice(0, -1);                                       // 다 떼기
    /* 현재 · 해요체: 하다 → 해요 / 마지막 모음 ㅏ·ㅗ → 아요 / 나머지 → 어요 (받침이 없으면 모음이 합쳐짐) */
    function present(v) {
      const st = stemOf(v), last = st.slice(-1), d = decompose(last);
      if (last === '하') return { box: 'hae', stem: st.slice(0, -1), out: st.slice(0, -1) + '해요', how: 'hae' };
      if (!d) return { box: 'eo', stem: st, out: st + '어요', how: 'eo' };
      const bright = d.jung === 'ㅏ' || d.jung === 'ㅗ', box = bright ? 'a' : 'eo';
      if (d.jong) return { box, stem: st, out: st + (bright ? '아요' : '어요'), how: box };
      const MERGE = { 'ㅏ': 'ㅏ', 'ㅗ': 'ㅘ', 'ㅜ': 'ㅝ', 'ㅣ': 'ㅕ', 'ㅓ': 'ㅓ', 'ㅐ': 'ㅐ', 'ㅔ': 'ㅔ', 'ㅕ': 'ㅕ', 'ㅡ': 'ㅓ' };
      const nv = MERGE[d.jung] || d.jung;
      return { box, stem: st, out: st.slice(0, -1) + compose([d.cho, nv]) + '요', how: box, merged: true, from: d.jung, to: nv };
    }
    /* 234단계: 명사 + 이에요/예요 — 받침이 있으면 이에요, 없으면 예요 (미국이에요 · 친구예요) */
    function copula(n) {
      const d = decompose(n.slice(-1)), con = !!(d && d.jong);
      return { box: con ? 'i' : 'ye', stem: n, out: n + (con ? '이에요' : '예요'), how: con ? 'i' : 'ye' };
    }
    /* 235단계: 명사 + 이/가 아니에요 — 받침이 있으면 이 아니에요, 없으면 가 아니에요 (미국이 아니에요 · 친구가 아니에요) */
    function notBe(n) {
      const d = decompose(n.slice(-1)), con = !!(d && d.jong);
      return { box: con ? 'ni' : 'ga', stem: n, out: n + (con ? '이 아니에요' : '가 아니에요'), how: con ? 'ni' : 'ga' };
    }
    /* 236단계: 명사 + 이/가 있어요 · 없어요 — 문제의 반은 있어요, 반은 없어요 (i = 몇 번째 문제) */
    const EX_V = (i) => (i % 2 ? '없어요' : '있어요');
    function exist(n, i) {
      const d = decompose(n.slice(-1)), con = !!(d && d.jong), V = EX_V(i || 0);
      return { box: con ? 'c' : 'v', stem: n, out: n + (con ? '이 ' : '가 ') + V, how: con ? 'c' : 'v' };
    }
    /* 269단계: 애니메이션 계획 — 기본형에서 '다'(하다)를 지우고 어미 조각을 붙인 뒤 (ㅂ→우 · 모음 합치기 · ㄹ 받침) 합쳐진 말
       plan = { pre, last, drop, ends: [조각], k: 색, pre1: [붙기 전 단계], ops: [붙은 뒤 단계], out } */
    const MERGE_V = { 'ㅏ': 'ㅏ', 'ㅗ': 'ㅘ', 'ㅜ': 'ㅝ', 'ㅣ': 'ㅕ', 'ㅓ': 'ㅓ', 'ㅐ': 'ㅐ', 'ㅔ': 'ㅔ', 'ㅕ': 'ㅕ', 'ㅡ': 'ㅓ', 'ㅚ': 'ㅙ' };
    const split = (st) => ({ pre: st.slice(0, -1), last: st.slice(-1) });
    function planOf(kind, v) {
      const st = stemOf(v), d = decompose(st.slice(-1)) || {};
      if (kind === 'future') {
        if (d.jong && d.jong !== 'ㄹ') return Object.assign(split(st), { drop: '다', ends: ['을 거예요'], k: 'eul', box: 'eul', ops: [], out: st + '을 거예요' });
        if (d.jong === 'ㄹ') return Object.assign(split(st), { drop: '다', ends: [' 거예요'], k: 'l', box: 'l', ops: [], out: st + ' 거예요' });
        const into = compose([d.cho, d.jung, 'ㄹ']);
        return Object.assign(split(st), { drop: '다', ends: ['ㄹ', ' 거예요'], k: 'l', box: 'l', ops: [{ op: 'jong', into }], out: st.slice(0, -1) + into + ' 거예요' });
      }
      const past = kind === 'past', E = past ? { a: '았어요', eo: '었어요', hae: '했어요' } : { a: '아요', eo: '어요', hae: '해요' };
      if (kind === 'birr') {      // ㅂ 불규칙: ㅂ이 빠지고 우 → 우 + 어 = 워
        const base = compose([d.cho, d.jung]);
        return { pre: st.slice(0, -1), last: st.slice(-1), drop: '다', ends: [E.eo], k: 'eo', box: 'eo', pre1: [{ op: 'birr', to: base, add: '우' }], ops: [{ op: 'merge', into: past ? '웠' : '워', rest: E.eo.slice(1) }], out: st.slice(0, -1) + base + (past ? '웠어요' : '워요') };
      }
      if (st.slice(-1) === '하') return Object.assign(split(st.slice(0, -1)), { drop: '하다', ends: [E.hae], k: 'hae', box: 'hae', ops: [], out: st.slice(0, -1) + E.hae });
      const bright = d.jung === 'ㅏ' || d.jung === 'ㅗ', box = bright ? 'a' : 'eo', e = E[box];
      if (d.jong || !d.jung) return Object.assign(split(st), { drop: '다', ends: [e], k: box, box, ops: [], out: st + e });
      const into = compose([d.cho, MERGE_V[d.jung] || d.jung, past ? 'ㅆ' : '']);
      return Object.assign(split(st), { drop: '다', ends: [e], k: box, box, ops: [{ op: 'merge', into, rest: e.slice(1) }], out: st.slice(0, -1) + into + e.slice(1) });
    }
    const formOf = (kind) => (v) => { const P = planOf(kind, v); return { box: P.box, stem: P.pre + P.last, out: P.out, how: P.box, plan: P }; };
    const topicWords = (id) => () => (TOPICS.find((t) => t.id === id) || { words: [] }).words;
    /* 269단계: 새 묶음의 낱말 — 어휘 단원(SNU_MORE)에 이미 있는 그림·뜻을 그대로 씀 (테니스를 치다 = 단원의 '테니스 치다' 그림) */
    const CJ_LISTS = {
      adj: [['5-1'], ['맛있다', '맛없다', '재미있다', '재미없다', '많다', '비싸다', '싸다', '좋다', '친절하다', '깨끗하다']],
      badj: [['8-2'], ['춥다', '덥다', '어렵다', '쉽다', '무겁다', '가볍다', '맵다', '무섭다', '귀엽다']],
      adv: [['6-2', '7-1', '7-2'], ['구경하다', '등산하다', '빨래하다', '사진을 찍다', '산책하다', '쇼핑하다', '청소하다', '일어나다', '세수하다', '이를 닦다', '화장하다', '옷을 입다', '샤워하다', '요리하다', '이야기하다', '수업이 끝나다', '시험이 끝나다', '여행하다', '캠핑을 하다', '축구하다', '농구하다', '야구하다', '수영하다', '테니스를 치다', '골프를 치다']],
    };
    const CJ_ALIAS = { '테니스를 치다': '테니스 치다', '골프를 치다': '골프 치다' };
    const cjWords = (g) => () => {
      const [ids, list] = CJ_LISTS[g], all = ids.flatMap((id) => (TOPICS.find((t) => t.id === id) || { words: [] }).words);
      return list.map((ko) => { const w = all.find((x) => x.ko === ko || x.ko === CJ_ALIAS[ko]); return w ? Object.assign({}, w, { ko }) : null; }).filter(Boolean);
    };
    /* 왼쪽 단어 묶음마다 맞는 어미가 정해져 있음 (end) — 하나를 고르면 짝이 같이 골라짐 */
    const GROUPS = [
      { id: 'countries', name: 'Countries', ko: '나라', kind: 'noun', words: topicWords('1-1'), end: 'copula' },
      { id: 'jobs', name: 'Jobs', ko: '직업', kind: 'noun', words: topicWords('1-2'), end: 'not-be' },      // 235단계
      { id: 'classroom', name: 'Classroom', ko: '교실', kind: 'noun', words: () => topicWords('2-1')().filter((w) => w.ko !== '교실'), end: 'exist' },      // 236단계
      { id: 'basic-verbs', name: 'Basic Verbs', ko: '동사', kind: 'verb', words: topicWords('4-1'), end: 'present-polite' },
      { id: 'places', name: 'Places', ko: '장소', kind: 'place', words: topicWords('4-2'), end: 'place-go' },      // 300단계: 4-2 장소 ↔ 에 가요/와요 · 에서 (동사 활용 규칙에는 넣지 않음)
      { id: 'adv-verbs', name: 'Advanced Verbs', ko: '동사', kind: 'verb', words: cjWords('adv'), end: 'present-polite' },      // 269단계: 6-2 · 7-1 · 7-2
      { id: 'adjectives', name: 'Adjectives', ko: '형용사', kind: 'adj', words: cjWords('adj'), end: 'present-polite' },      // 269단계: 5-1
      { id: 'b-adj', name: 'ㅂ Adjectives', ko: 'ㅂ 형용사', kind: 'badj', words: cjWords('badj'), end: 'b-irr' },      // 269단계: 8-2
    ];
    const ENDINGS = [{
      id: 'copula', name: 'To Be', ko: '-이에요 / -예요', short: '이에요/예요', form: copula, noun: true,
      boxes: [{ k: 'i', label: '-이에요' }, { k: 'ye', label: '-예요' }],
      rules: [{ k: 'i', head: '이에요', ex: [['미국', '이에요']] }, { k: 'ye', head: '예요', ex: [['친구', '예요']] }],
    }, {
      id: 'not-be', name: 'Not To Be', ko: '이 / 가 아니에요', short: '이/가 아니에요', form: notBe, noun: true,
      boxes: [{ k: 'ni', label: '이 아니에요' }, { k: 'ga', label: '가 아니에요' }],
      rules: [{ k: 'ni', head: '이 아니에요', ex: [['미국', '이 아니에요']] }, { k: 'ga', head: '가 아니에요', ex: [['친구', '가 아니에요']] }],
    }, {
      id: 'exist', only: 'classroom', name: 'There Is / Isn’t', ko: '이 / 가 있어요 · 없어요', short: '있어요/없어요', form: exist, noun: true,
      boxes: [{ k: 'c', label: '이 있어요' }, { k: 'v', label: '가 있어요' }], labels: (i) => ({ c: '이 ' + EX_V(i), v: '가 ' + EX_V(i) }),
      rules: [{ k: 'c', head: '이 있어요 · 이 없어요', ex: [['책', '이 있어요'], ['책', '이 없어요']] }, { k: 'v', head: '가 있어요 · 가 없어요', ex: [['의자', '가 있어요'], ['의자', '가 없어요']] }],
    }, {
      id: 'present-polite', name: 'Present', ko: '-아요 / -어요 / -해요', form: formOf('present'), kinds: ['verb', 'adj'], anim: 'present',
      boxes: [{ k: 'a', label: '-아요' }, { k: 'eo', label: '-어요' }, { k: 'hae', label: '-해요' }],
    }, {
      id: 'place-go', name: 'Go / Come', ko: '에 가요 / 와요', short: '에 가요/와요', kinds: ['place'], place: 'motion',      // 300단계: 장면 그림 28장 → 에 가요 / 에 와요
      boxes: [{ k: 'go', label: '에 가요' }, { k: 'come', label: '에 와요' }],
    }, {
      id: 'place-at', name: 'At a Place', ko: '에서', short: '에서', kinds: ['place'], place: 'actions',      // 300단계: '○○에서' 카드 → 어울리는 행동
      boxes: [],
    }, {
      id: 'future', name: 'Future', ko: '-을 / ㄹ 거예요', short: '을/ㄹ 거예요', form: formOf('future'), kinds: ['verb'], anim: 'future',
      boxes: [{ k: 'eul', label: '-을 거예요' }, { k: 'l', label: '-ㄹ 거예요' }],
    }, {
      id: 'past', name: 'Past', ko: '-았어요 / -었어요 / -했어요', short: '았/었/했어요', form: formOf('past'), kinds: ['verb', 'adj'], anim: 'past',      // 286단계: 형용사도 과거
      boxes: [{ k: 'a', label: '-았어요' }, { k: 'eo', label: '-었어요' }, { k: 'hae', label: '-했어요' }],
    }, {
      id: 'b-irr', name: 'ㅂ Irregular', ko: 'ㅂ → 우 + 어요', short: 'ㅂ → 워요', form: formOf('birr'), kinds: ['badj'], anim: 'birr',
      boxes: [{ k: 'eo', label: '-어요' }],      // 285단계: ㅂ 불규칙은 -어요 하나만
    }];
    ENDINGS.forEach((x) => { if (!x.kinds) x.kinds = x.noun ? ['noun'] : ['verb']; });
    const LEVELS = [{ id: '1A', groups: GROUPS, endings: ENDINGS }];
    const BOOKS = [{ id: 'snu', name: 'SNU Korean+', desc: 'Verbs from your SNU Korean+ textbook', levels: LEVELS }];
    return { present, copula, notBe, exist, BOOKS, stemOf, planOf, words: (g) => cjWords(g)(), LISTS: CJ_LISTS };
  })();
  const cjSay = (ko) => { try { return WordVoice.play(ko, 'cj:' + ko); } catch (e) { return Promise.resolve(false); } };
  const CJ_SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  /* 269단계: 활용 애니메이션 (규칙 카드 · 게임 공통) — 기본형 → '다'(하다)에 빨간 줄 → 빠짐 → (ㅂ이 빠지고 우) → 어미 조각이 붙음 → (모음이 합쳐짐 · ㄹ이 받침으로) → 합쳐진 말
     영어 설명 없이 그림처럼: 바뀌는 글자는 잠깐 주황색으로 반짝 */
  const CJA = (() => {
    const X = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/ /g, '&nbsp;');
    const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function html(P) {
      return `<span class="cja-row" lang="ko"><span class="cja-c st"><span class="cja-pre">${X(P.pre)}</span><span class="cja-l">${X(P.last)}</span><span class="cja-dr">${X(P.drop)}</span></span>${P.ends.map((t, i) => `<span class="cja-c e k-${P.k}${P.ends.length > 1 && !i ? ' jm' : ''}" data-i="${i}">${X(t)}</span>`).join('')}</span><span class="cja-eq">→</span><b class="cja-out" lang="ko">${X(P.out)}</b>`;
    }
    const A = (el, kf, o) => { try { return el.animate(kf, Object.assign({ fill: 'forwards', easing: 'ease-out' }, o)).finished.catch(() => {}); } catch (e) { return Promise.resolve(); } };
    /* el = .cja 상자 (html(P)이 들어 있음) · sp = 빠르기 · alive() = 아직 이 화면인지 */
    async function run(el, P, sp, alive) {
      sp = sp || 1; const ok = () => el.isConnected && (!alive || alive());
      const wait = (ms) => new Promise((r) => setTimeout(r, ms / sp));
      el.classList.remove('done'); el.querySelectorAll('.cja-ghost').forEach((g) => g.remove());
      el.innerHTML = html(P);
      const st = el.querySelector('.cja-c.st'), dr = el.querySelector('.cja-dr'), ends = [...el.querySelectorAll('.cja-c.e')], eq = el.querySelector('.cja-eq'), out = el.querySelector('.cja-out');
      let last = el.querySelector('.cja-l');
      if (reduce()) { el.innerHTML = `<b class="cja-out" lang="ko" style="opacity:1">${X(P.out)}</b>`; el.classList.add('done'); return true; }
      await A(st, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380 / sp });
      await wait(350); if (!ok()) return false;
      dr.classList.add('x'); await wait(650); if (!ok()) return false;
      dr.style.maxWidth = dr.offsetWidth + 'px';
      await A(dr, [{ opacity: 1, transform: 'none', maxWidth: dr.offsetWidth + 'px' }, { opacity: 0.4, transform: 'translateY(10px) rotate(8deg)', offset: 0.6 }, { opacity: 0, transform: 'translateY(18px) rotate(12deg)', maxWidth: '0px' }], { duration: 800 / sp, easing: 'ease-in' });
      dr.remove(); if (!ok()) return false;
      for (const op of P.pre1 || []) {
        if (op.op === 'birr') {      // ㅂ이 받침에서 빠져나와 '우'로 바뀌어 옆에 붙음
          await wait(250); last.classList.add('hot'); await A(last, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 420 / sp }); if (!ok()) return false;
          const r0 = last.getBoundingClientRect(), rb = el.getBoundingClientRect(), g = document.createElement('span');
          g.className = 'cja-ghost jm'; g.textContent = 'ㅂ'; g.style.left = (r0.left - rb.left + r0.width * 0.52) + 'px'; g.style.top = (r0.top - rb.top + r0.height * 0.5) + 'px'; el.appendChild(g);
          last.textContent = op.to;
          await A(g, [{ transform: 'translate(-50%,-30%) scale(.7)', opacity: 0.2 }, { transform: 'translate(-50%,10%) scale(1.1)', opacity: 1 }], { duration: 420 / sp }); if (!ok()) return false;
          await wait(300);
          const nu = document.createElement('span'); nu.className = 'cja-l hot add'; nu.textContent = op.add; last.classList.remove('hot'); last.after(nu);
          const r1 = nu.getBoundingClientRect(); nu.style.opacity = '0';
          const dx = (r1.left - rb.left + r1.width / 2) - parseFloat(g.style.left), dy = (r1.top - rb.top + r1.height / 2) - parseFloat(g.style.top);
          await A(g, [{ transform: 'translate(-50%,10%) scale(1.1)' }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9) rotate(-20deg)`, opacity: 0.6 }], { duration: 480 / sp, easing: 'ease-in-out' });
          g.textContent = op.add; await A(g, [{ opacity: 0.6 }, { opacity: 0 }], { duration: 160 / sp }); g.remove();
          nu.style.opacity = ''; await A(nu, [{ transform: 'scale(.5)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 380 / sp, easing: 'cubic-bezier(.3,1.5,.5,1)' });
          last = nu; if (!ok()) return false;
        }
      }
      await wait(200);
      for (const e of ends) {      // 어미 조각이 오른쪽에서 와서 붙음 (자리는 처음부터 잡혀 있어서 글자가 들썩이지 않음)
        await A(e, [{ opacity: 0, transform: 'translateX(40px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 600 / sp, easing: 'cubic-bezier(.3,1.3,.5,1)' });
        e.classList.add('on'); e.getAnimations().forEach((x) => x.cancel()); if (!ok()) return false; await wait(120);
      }
      for (const op of P.ops || []) {
        await wait(350); if (!ok()) return false;
        const rb = el.getBoundingClientRect();
        if (op.op === 'merge') {      // 어미의 첫 글자가 날아가 앞 글자와 합쳐짐 (우 + 어 = 워 · 가 + 았 = 갔)
          const e = ends[0], first = e.textContent[0], re = e.getBoundingClientRect(), rl = last.getBoundingClientRect(), g = document.createElement('span');
          g.className = 'cja-ghost k-' + P.k; g.textContent = first; g.style.left = (re.left - rb.left + 14) + 'px'; g.style.top = (re.top - rb.top + re.height / 2) + 'px'; el.appendChild(g);
          last.classList.add('hot'); e.textContent = op.rest;
          await A(g, [{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${rl.left + rl.width / 2 - re.left - 14}px), -95%) scale(1.1)`, opacity: 1, offset: 0.6 }, { transform: `translate(calc(-50% + ${rl.left + rl.width / 2 - re.left - 14}px), -50%) scale(.6)`, opacity: 0 }], { duration: 700 / sp, easing: 'ease-in-out' });
          g.remove(); last.textContent = op.into;
          await A(last, [{ transform: 'scale(.6)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 420 / sp, easing: 'cubic-bezier(.3,1.5,.5,1)' });
        } else if (op.op === 'jong') {      // ㄹ 조각이 앞 글자 밑으로 들어가 받침이 됨 (보 + ㄹ = 볼)
          const e = ends[0], re = e.getBoundingClientRect(), rl = last.getBoundingClientRect();
          last.classList.add('hot');
          await A(e, [{ transform: 'none', opacity: 1 }, { transform: `translate(${rl.left + rl.width / 2 - re.left - re.width / 2}px, ${rl.height * 0.25}px) scale(.55)`, opacity: 0.9, offset: 0.75 }, { transform: `translate(${rl.left + rl.width / 2 - re.left - re.width / 2}px, ${rl.height * 0.3}px) scale(.4)`, opacity: 0 }], { duration: 760 / sp, easing: 'ease-in-out' });
          last.textContent = op.into; e.style.visibility = 'hidden';
          await Promise.all([A(e, [{ maxWidth: e.offsetWidth + 'px', paddingLeft: getComputedStyle(e).paddingLeft, marginLeft: getComputedStyle(e).marginLeft }, { maxWidth: '0px', paddingLeft: '0px', paddingRight: '0px', marginLeft: '0px' }], { duration: 300 / sp }), A(last, [{ transform: 'scale(.6)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 420 / sp, easing: 'cubic-bezier(.3,1.5,.5,1)' })]);
        }
        if (!ok()) return false;
      }
      await wait(500); if (!ok()) return false;
      el.querySelectorAll('.hot').forEach((x) => x.classList.remove('hot'));
      await A(eq, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 / sp });
      await A(out, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 480 / sp, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      el.classList.add('done');
      return ok();
    }
    return { html, run };
  })();

  const ConjBooks = {
    id: 'cj-books',
    mount(v) {
      Shell.title('Conjugation'); Shell.back(() => Shell.go(Hub)); Sound.song('calm');
      v.classList.add('scroll');
      const wrap = h('section', 'hub-list');
      CONJ.BOOKS.forEach((b, i) => {
        const vs = (b.levels[0].groups.find((g) => g.id === 'basic-verbs') || b.levels[0].groups[0]).words(), strip = vs.slice(0, 4).map((w) => `<span class="hb-th">${artHTML(w.art)}</span>`).join('');
        const c = h('button', 'tile-card hub-card book', `<span class="hb-art">${strip}</span><span class="tx"><b>${b.name}</b></span><span class="go">${ICON.go}</span>`);
        c.type = 'button'; c.style.setProperty('--i', i);
        c.addEventListener('click', () => { Sound.tap(); Shell.go(ConjLevels, { book: b.id }); });
        wrap.appendChild(c);
      });
      v.appendChild(wrap);
    },
  };
  const ConjLevels = {
    id: 'cj-levels',
    mount(v, o) {
      const b = CONJ.BOOKS.find((x) => x.id === o.book);
      Shell.title(b.name); Shell.back(() => Shell.go(ConjBooks)); Sound.song('calm');
      this.off = LevelWheel(v, b.levels.map((lv) => ({ id: lv.id, label: lv.id })), (it) => Shell.go(ConjPick, { book: b.id, level: it.id }), 'cj:' + b.id);      // 230단계: 레벨 = 가운데 휠
    },
    unmount() { if (this.off) this.off(); this.off = null; },
  };
  /* 왼쪽 = 단어 묶음, 오른쪽 = 어미. 둘 다 고르면 Start */
  const ConjPick = {
    id: 'cj-pick',
    mount(v, o) {
      const b = CONJ.BOOKS.find((x) => x.id === o.book), lv = b.levels.find((x) => x.id === o.level);
      Shell.title(b.name + ' ' + lv.id); Shell.back(() => Shell.go(ConjLevels, { book: b.id })); Sound.song('calm');
      v.classList.add('scroll');
      let g = o.group || null, e = o.ending || null;
      const fits = (G0, E0) => !!G0 && !!E0 && E0.kinds.includes(G0.kind) && (!E0.only || E0.only === G0.id);      // 269단계: 동사·형용사·ㅂ 형용사·명사마다 맞는 어미만
      const wrap = h('section', 'cj-pick', `
        <div class="cj-cols"><div class="cj-col"><h3><span class="cj-mark w">Words</span></h3><div class="cj-list" data-side="g"></div></div><div class="cj-col"><h3><span class="cj-mark e">Endings</span></h3><div class="cj-list" data-side="e"></div></div></div>
        <div class="rv-foot"><div class="rv-sum" aria-live="polite"></div><button type="button" class="cta rv-go">Start</button></div>`);
      const gl = wrap.querySelector('[data-side="g"]'), el = wrap.querySelector('[data-side="e"]'), sum = wrap.querySelector('.rv-sum'), go = wrap.querySelector('.rv-go');
      lv.groups.forEach((x) => {
        const ws = x.words(), c = h('button', 'cj-opt', `<span class="cj-art">${ws.slice(0, 3).map((w) => `<span>${artHTML(w.art)}</span>`).join('')}</span><b>${x.name}</b><i class="cj-ck" aria-hidden="true"></i>`);
        c.type = 'button'; c.dataset.id = x.id; c.addEventListener('click', () => { Sound.tap(); g = x.id; if (!fits(x, lv.endings.find((y) => y.id === e))) e = x.end; paint(); }); gl.appendChild(c);      // 234·235단계: 나라·직업 ↔ 이에요/예요·이/가 아니에요 · 동사 ↔ 아요/어요/해요
      });
      lv.endings.forEach((x) => {
        const c = h('button', 'cj-opt end', `<span class="cj-end" lang="ko">${x.ko.replace(/-/g, '\u2011')}</span><b>${x.name}</b><i class="cj-ck" aria-hidden="true"></i>`);
        c.type = 'button'; c.dataset.id = x.id; c.addEventListener('click', () => { Sound.tap(); e = x.id; if (!fits(lv.groups.find((y) => y.id === g), x)) { const m = lv.groups.find((y) => y.end === x.id) || lv.groups.find((y) => fits(y, x)); if (m) g = m.id; } paint(); }); el.appendChild(c);
      });
      function paint() {
        gl.querySelectorAll('.cj-opt').forEach((c) => { const on = c.dataset.id === g; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        el.querySelectorAll('.cj-opt').forEach((c) => { const on = c.dataset.id === e; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        const G = lv.groups.find((x) => x.id === g), E = lv.endings.find((x) => x.id === e);
        /* 298단계: 낱말 묶음을 고르면 함께 연습할 수 있는 어미가 반짝이고(나머지는 흐리게), 어미만 골랐으면 맞는 낱말 묶음이 반짝임 */
        const mark = (list, pickFit) => list.querySelectorAll('.cj-opt').forEach((c) => { const f = pickFit(c.dataset.id); const was = c.classList.contains('fit'); c.classList.toggle('fit', f === true); c.classList.toggle('nofit', f === false); if (f === true && !was) { c.classList.remove('glint'); void c.offsetWidth; c.classList.add('glint'); } });
        mark(el, (id) => (G ? fits(G, lv.endings.find((y) => y.id === id)) : null));
        mark(gl, (id) => (!G && E ? fits(lv.groups.find((y) => y.id === id), E) : null));
        if (G && paint.lastG !== g) { const first = el.querySelector('.cj-opt.fit'); if (first && paint.lastG !== undefined) { const r = first.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 110) first.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
        paint.lastG = g;
        sum.innerHTML = G && E ? `<b>${G.name}</b><span>+ ${E.name}</span>` : G || E ? `<b>${G ? G.name : E.name}</b>` : '';      // 269단계: 안내 문장 없이
        go.disabled = !(G && E); go.classList.toggle('ready', !!(G && E));
      }
      go.addEventListener('click', () => { if (go.disabled) return; Sound.tap(); Shell.go(ConjRules, { book: b.id, level: lv.id, group: g, ending: e }); });
      paint(); v.appendChild(wrap);
    },
  };
  const cjFind = (o) => { const b = CONJ.BOOKS.find((x) => x.id === o.book), lv = b.levels.find((x) => x.id === o.level); return { b, lv, G: lv.groups.find((x) => x.id === o.group), E: lv.endings.find((x) => x.id === o.ending) }; };
  /* 규칙 설명 (게임 전에): 하다 → 해요 · ㅏ/ㅗ → 아요 · 나머지 → 어요 · 모음이 합쳐지는 것 */
  const ConjRules = {
    id: 'cj-rules',
    mount(v, o) {
      const { E } = cjFind(o);
      Shell.title(E.name); Shell.back(() => Shell.go(ConjPick, o)); Sound.song('calm');
      v.classList.add('scroll');
      if (E.place) { PlaceGame.intro(v, o, E); return; }      // 300단계: 장소 문법은 처음 배우기 예시 한 장
      /* 158단계: 기본형(먹다) → '다'에 줄을 긋고 빠짐 → 어미(어요)가 붙음 → 먹어요 */
      const ex = (a, drop, b2, out, note) => `<button type="button" class="cj-ex" data-say="${out}"><span class="cj-ln"><span class="cj-w"><span class="cj-pc st" lang="ko">${a}<span class="cj-dr">${drop}</span></span><span class="cj-pc e k-${b2 === '아요' ? 'a' : b2 === '어요' ? 'eo' : 'hae'}" lang="ko"><span>${b2}</span></span></span><span class="cj-eq">→</span><b class="cj-out" lang="ko">${out}</b><span class="cj-spk">${CJ_SPK}</span></span>${note ? `<small class="cj-note" lang="ko">${note}</small>` : ''}</button>`;      // 160단계: 한 줄 고정 (칸 높이가 변하지 않게)
      if (E.noun) {      /* 234단계: 이에요/예요 — 두 줄만 (받침 있으면 이에요 · 없으면 예요). 마지막 글자에 색 */
        const nx = (n, e2, k) => `<button type="button" class="cj-ex cp${e2.length > 3 ? ' long' : ''}" data-say="${n + e2}"><span class="cj-ln"><span class="cj-w"><span class="cj-pc st" lang="ko">${n.slice(0, -1)}<b class="cj-last k-${k}">${n.slice(-1)}</b></span><span class="cj-pc e k-${k}" lang="ko"><span>${e2}</span></span></span><span class="cj-eq">=</span><span class="cj-out" lang="ko">${n + e2}</span><span class="cj-spk">${CJ_SPK}</span></span></button>`;
        const wrap = h('section', 'cj-rules', `
          ${E.rules.map((r, i) => `<div class="cj-card rule k-${r.k}"><h3>${i ? 'After Vowel' : 'After Consonant'} + <span lang="ko">${r.head}</span></h3>${r.ex.map(([n, e2]) => nx(n, e2, r.k)).join('')}</div>`).join('')}
          <div class="rv-foot solo"><button type="button" class="cta rv-go ready">Start Game</button></div>`);
        wrap.querySelectorAll('.cj-ex').forEach((b2, i) => {
          b2.style.setProperty('--d', i * (E.rules[0].ex.length > 1 ? 0.45 : 0.6) + 's');
          b2.addEventListener('click', () => { Sound.tap(); b2.classList.remove('play'); void b2.offsetWidth; b2.classList.add('play'); AudioHub.voiceReset(); cjSay(b2.dataset.say); });
        });
        requestAnimationFrame(() => wrap.querySelectorAll('.cj-ex').forEach((x) => x.classList.add('play')));
        wrap.querySelector('.rv-go').addEventListener('click', () => { Sound.tap(); Shell.go(ConjGame, o); });
        v.appendChild(wrap); return;
      }
      /* 269단계: 동사·형용사 어미 — 카드마다 예시가 애니메이션으로 (영어는 제목만) · 보이면 차례로 재생, 누르면 다시 + 소리 */
      const { G: grp } = cjFind(o), adj = grp && grp.kind === 'adj';
      const X2 = (w) => ({ w, P: CONJ.planOf(E.anim, w) });
      const SETS = {
        present: adj ? [['하다 → 해요', 'hae', ['친절하다']], ['ㅏ ㅗ → 아요', 'a', ['많다', '좋다']], ['ㅓ ㅜ ㅣ … → 어요', 'eo', ['맛있다', '재미없다']], ['ㅏ + ㅏ = ㅏ', 'merge', ['비싸다', '싸다']]]
          : [['하다 → 해요', 'hae', ['공부하다']], ['ㅏ ㅗ → 아요', 'a', ['앉다', '놀다']], ['ㅓ ㅜ ㅣ … → 어요', 'eo', ['먹다', '읽다']], ['ㅗ + ㅏ = ㅘ<i class="cj-sl" aria-hidden="true">/</i>ㅜ + ㅓ = ㅝ', 'merge', ['가다', '보다', '배우다', '마시다']]],
        birr: [['ㅂ → 우 + 어요', 'eo', ['춥다', '덥다', '어렵다', '귀엽다']]],
        future: [['After Consonant + 을 거예요', 'eul', ['먹다', '읽다']], ['After Vowel + ㄹ 거예요', 'l', ['보다', '공부하다', '만나다']]],
        past: adj ? [['하다 → 했어요', 'hae', ['친절하다']], ['ㅏ ㅗ → 았어요', 'a', ['많다', '좋다']], ['ㅓ ㅜ ㅣ … → 었어요', 'eo', ['맛있다', '재미없다']], ['ㅏ + ㅏ = ㅏ', 'merge', ['비싸다', '싸다']]]
          : [['하다 → 했어요', 'hae', ['공부하다']], ['ㅏ ㅗ → 았어요', 'a', ['앉다', '가다', '보다']], ['ㅓ ㅜ ㅣ … → 었어요', 'eo', ['먹다', '배우다', '마시다']]],
      };
      const cards = SETS[E.anim] || SETS.present;
      const wrap = h('section', 'cj-rules', cards.map(([head, k, ws]) => `<div class="cj-card rule ${k === 'merge' ? 'merge' : k} k-${k}"><h3 lang="ko">${head}</h3>${ws.map((w) => { const x = X2(w); return `<button type="button" class="cj-ex cja-ex" data-w="${w}" data-say="${x.P.out}"><span class="cja">${CJA.html(x.P)}</span><span class="cj-spk">${CJ_SPK}</span></button>`; }).join('')}</div>`).join('')
        + `<div class="rv-foot solo"><button type="button" class="cta rv-go ready">Start Game</button></div>`);
      let alive = true; this.alive = () => alive; this.stop = () => { alive = false; };
      const exs = [...wrap.querySelectorAll('.cja-ex')], queue = [], playing = new Set();
      const play = async (b2, say) => {
        if (playing.has(b2)) return; playing.add(b2);
        const box = b2.querySelector('.cja'), done = await CJA.run(box, CONJ.planOf(E.anim, b2.dataset.w), 1, () => alive);
        playing.delete(b2); if (done && say && alive) { AudioHub.voiceReset(); cjSay(b2.dataset.say); }
      };
      exs.forEach((b2) => b2.addEventListener('click', () => { Sound.tap(); play(b2, true); }));
      /* 화면에 들어온 카드부터 하나씩 차례로 (동시에 여러 개가 움직이면 눈이 따라가지 못함) */
      let busy = false;
      const next = async () => { if (busy || !alive) return; const b2 = queue.shift(); if (!b2) return; busy = true; await play(b2, false); busy = false; if (alive) setTimeout(next, 250); };
      if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { queue.push(x.target); io.unobserve(x.target); next(); } }), { threshold: 0.6 }); exs.forEach((x) => io.observe(x)); this.io = io; }
      else { exs.forEach((x) => queue.push(x)); next(); }
      wrap.querySelector('.rv-go').addEventListener('click', () => { Sound.tap(); Shell.go(ConjGame, o); });
      v.appendChild(wrap);
    },
    unmount() { if (this.stop) this.stop(); if (this.io) { this.io.disconnect(); this.io = null; } AudioHub.voiceReset(); },
  };
  /* 게임: 동사 카드를 어미 상자로 끌기 (상자를 눌러도 됨) */
  const ConjGame = (() => {
    let L = null, v = null, O = null, G = null;
    function mount(view, o) {
      { const { E: E0 } = cjFind(o); if (E0 && E0.place) { O = o; G = null; PlaceGame.mount(view, o, E0); return; } }      // 300단계: 장소 문법 게임
      v = view; O = o; L = Life(); const { G: grp, E } = cjFind(o);
      Shell.title(grp.name + ' · ' + (E.short || E.ko.split(' / ')[0].replace('-', '') + '…')); Shell.back(() => Shell.go(ConjPick, o)); Sound.song('uke');
      const words = grp.words().slice().sort(() => Math.random() - 0.5);
      G = { E, words, i: 0, right: 0, first: 0, A: null, tries: 0, sess: 'cj' + Date.now().toString(36), done: [] };
      v.replaceChildren(h('section', 'cj-game', `<div class="cj-top"><div class="cj-bar"><i></i></div><span class="cj-cnt"></span></div>
        <div class="cj-stage"><div class="cj-pic"></div><p class="cj-mean"></p><div class="cj-hint" aria-live="polite"></div><div class="cj-card-slot"></div><div class="cj-pop" aria-live="polite"></div></div>
        <div class="cj-boxes" style="grid-template-columns:${E.boxes.length > 1 ? `repeat(${E.boxes.length},1fr)` : `min(100%,200px);justify-content:center`}">${E.boxes.map((bx) => `<button type="button" class="cj-box${bx.label.length > 4 ? ' lg' : ''}" data-k="${bx.k}" lang="ko"><span>${bx.label}</span></button>`).join('')}</div>`));
      v.querySelectorAll('.cj-box').forEach((bx) => bx.addEventListener('click', () => { if (!G.busy && !G.dragged) choose(bx.dataset.k, bx); }));
      show();
    }
    function show() {
      const w = G.words[G.i]; if (!w) return finish();
      G.form = G.E.form(w.ko, G.i); G.tries = 0; G.busy = false;
      if (G.E.labels) { const lb = G.E.labels(G.i); v.querySelectorAll('.cj-box').forEach((b) => { const sp = b.querySelector('span'), t = lb[b.dataset.k]; if (sp.textContent !== t) { sp.textContent = t; b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap'); } }); }      // 236단계: 있어요 ↔ 없어요 바뀌면 상자가 통통
      v.querySelector('.cj-bar i').style.width = (G.i / G.words.length * 100) + '%';
      v.querySelector('.cj-cnt').textContent = `${G.i + 1} / ${G.words.length}`;
      v.querySelector('.cj-pic').innerHTML = artHTML(w.art); v.querySelector('.cj-mean').textContent = w.en;
      v.querySelector('.cj-hint').textContent = ''; v.querySelector('.cj-pop').innerHTML = ''; v.querySelector('.cj-pop').style.top = '';
      v.querySelectorAll('.cj-box').forEach((b) => b.classList.remove('ok', 'no', 'hot'));
      const slot = v.querySelector('.cj-card-slot'), nn = [...w.ko].length; slot.innerHTML = `<div class="cj-verb${nn > 6 ? ' xl' : nn > 4 ? ' lg' : ''}" lang="ko" role="button" tabindex="0" aria-label="${w.ko}. Drag to an ending">${G.E.noun ? `<span class="st">${w.ko}</span>` : `<span class="st">${CONJ.stemOf(w.ko)}</span><span class="da">다</span>`}</div>`;      // 234단계: 명사는 그대로
      slot.classList.remove('gone'); drag(slot.querySelector('.cj-verb'));
      if (G.A) G.A.close();
      G.A = Attempt.make({ app: 'snu', game: 'conj', cid: G.sess + ':' + w.ko, timer: false, kind: 'choice', why: 'SNU Korean+ · Conjugation' });
      L.later(() => cjSay(w.ko), 250);
    }
    function drag(el) {
      let sx = 0, sy = 0, on = false, hot = null;
      const boxAt = (x, y) => { let best = null; v.querySelectorAll('.cj-box').forEach((b) => { const r = b.getBoundingClientRect(); if (x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 30 && y <= r.bottom + 12) best = b; }); return best; };
      el.addEventListener('pointerdown', (e) => { if (G.busy) return; on = true; G.dragged = false; sx = e.clientX; sy = e.clientY; el.setPointerCapture(e.pointerId); el.classList.add('lift'); Sound.tap(); });
      el.addEventListener('pointermove', (e) => {
        if (!on) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 6) G.dragged = true;
        el.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
        const b = boxAt(e.clientX, e.clientY); if (b !== hot) { if (hot) hot.classList.remove('hot'); hot = b; if (hot) hot.classList.add('hot'); }
      });
      const end = (e) => {
        if (!on) return; on = false; el.classList.remove('lift'); if (hot) hot.classList.remove('hot');
        const b = G.dragged ? boxAt(e.clientX, e.clientY) : null; hot = null;
        if (b) choose(b.dataset.k, b, el); else { el.style.transform = ''; }
        setTimeout(() => { G.dragged = false; }, 0);
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); v.querySelector('.cj-box').focus(); } });
    }
    function hintFor(f, w) {
      if (f.box === 'i') return 'After Consonant + 이에요';      // 234단계
      if (f.box === 'ye') return 'After Vowel + 예요';
      if (f.box === 'ni') return 'After Consonant + 이 아니에요';
      if (f.box === 'ga') return 'After Vowel + 가 아니에요';
      if (f.box === 'c' || f.box === 'v') { const lb = G.E.labels(G.i); return f.box === 'c' ? 'After Consonant + ' + lb.c : 'After Vowel + ' + lb.v; }
      const id = G.E.id, st = CONJ.stemOf(w.ko), d = decompose(st.slice(-1)) || {};
      if (id === 'b-irr') return 'ㅂ → 우 + 어요';      // 269단계
      if (f.box === 'eul') return 'After Consonant + 을 거예요';
      if (f.box === 'l') return 'After Vowel + ㄹ 거예요';
      const E3 = id === 'past' ? { a: '았어요', eo: '었어요', hae: '했어요' } : { a: '아요', eo: '어요', hae: '해요' };
      if (f.box === 'hae') return '하다 → ' + E3.hae;
      return f.box === 'a' ? `${d.jung} → ${E3.a}` : `${d.jung} → ${E3.eo}`;
    }
    function choose(k, box, el) {
      if (G.busy) return; const w = G.words[G.i], f = G.form, card = el || v.querySelector('.cj-verb');
      if (k !== f.box) {
        G.tries++; box.classList.remove('no'); void box.offsetWidth; box.classList.add('no'); try { Sound.error(); } catch (e) { /* 무시 */ }
        if (G.tries === 1) { try { G.A.wrong(); } catch (e) { /* 무시 */ } }
        v.querySelector('.cj-hint').textContent = hintFor(f, w);
        if (card) { card.style.transition = 'transform .25s'; card.style.transform = ''; setTimeout(() => { card.style.transition = ''; }, 260); }
        return;
      }
      G.busy = true; box.classList.add('ok'); if (!G.tries) G.first++; G.right++;
      try { G.A.right(); } catch (e) { /* 무시 */ }
      const br = box.getBoundingClientRect();
      if (card) { const cr = card.getBoundingClientRect(), cur = card.style.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\)/) || [0, 0, 0];
        card.style.transition = 'transform .28s cubic-bezier(.4,0,.6,1), opacity .28s'; card.style.transform = `translate(${+cur[1] + br.left + br.width / 2 - cr.left - cr.width / 2}px, ${+cur[2] + br.top + br.height / 2 - cr.top - cr.height / 2}px) scale(.6)`; card.classList.add('drop'); }
      const end = box.querySelector('span').textContent.replace('-', '');      // 236단계: 지금 상자에 적힌 어미
      if (f.plan) {      // 269단계: 동사·형용사 — 규칙 카드와 같은 애니메이션 ('다' 지우기 → 어미 → 합쳐짐), 조금 빠르게
        const me = G;
        L.later(async () => {
          v.querySelector('.cj-card-slot').classList.add('gone');
          const pop = v.querySelector('.cj-pop'), n = [...f.out].length, sl = v.querySelector('.cj-card-slot');
          pop.style.top = (sl.offsetTop + sl.offsetHeight / 2) + 'px';      // 그림을 가리지 않게 카드가 있던 자리에서
          pop.innerHTML = `<div class="cja big${[...(f.plan.pre + f.plan.last + f.plan.drop + f.plan.ends.join(''))].length > 9 ? ' long' : ''}"></div><div class="cj-res" lang="ko"${n > 5 ? ` style="font-size:${Math.max(26, Math.floor(300 / n))}px"` : ''}>${f.out}</div>`;
          const ok = await CJA.run(pop.querySelector('.cja'), f.plan, 1.3, () => L && L.alive && G === me);
          if (!ok || G !== me) return;
          pop.classList.add('done'); cjSay(f.out); try { Sound.merge(); } catch (e) { /* 무시 */ }
          G.done.push({ ko: w.ko, out: f.out, en: w.en });
          L.later(() => { if (G !== me) return; v.querySelector('.cj-pop').classList.remove('done'); G.i++; show(); }, 1700);
        }, 300);
        return;
      }
      L.later(() => {
        v.querySelector('.cj-card-slot').classList.add('gone');
        const pop = v.querySelector('.cj-pop');
        const n = [...f.out].length;      // 235단계: 긴 말(프로그래머가 아니에요)도 한 줄에
        pop.innerHTML = `<div class="cj-merge" lang="ko"${n > 7 ? ` style="font-size:${Math.max(24, Math.floor(310 / n))}px"` : ''}><span class="a">${f.stem}</span><span class="b${G.E.noun ? ' k-' + k : ''}">${end}</span></div><div class="cj-res" lang="ko"${n > 5 ? ` style="font-size:${Math.max(26, Math.floor(300 / n))}px"` : ''}>${f.out}</div>`;
        L.later(() => { pop.classList.add('done'); cjSay(f.out); try { Sound.merge(); } catch (e) { /* 무시 */ } }, 620);
        G.done.push({ ko: w.ko, out: f.out, en: w.en });
      }, 300);
      L.later(() => { v.querySelector('.cj-pop').classList.remove('done'); G.i++; show(); }, 2700);
    }
    function finish() {
      if (G.A) { G.A.close(); G.A = null; }
      try { Pet.gameDone(G.sess + ':done', 'conj'); } catch (e) { /* 무시 */ }
      const fin = h('section', 'cj-fin', `<h2>Done!</h2><p class="sub">${G.first} / ${G.words.length} right on the first try</p>
        <div class="cj-list-done">${G.done.map((x) => `<button type="button" class="cj-row" data-say="${x.out}"><span lang="ko">${x.ko}</span><span class="cj-eq">→</span><b lang="ko">${x.out}</b><small>${x.en}</small><span class="cj-spk">${CJ_SPK}</span></button>`).join('')}</div>
        <div class="btns"><button class="cta" type="button" data-a="again">Play Again</button><button class="ghost" type="button" data-a="other">Back</button></div>`);
      fin.querySelectorAll('.cj-row').forEach((r) => r.addEventListener('click', () => { AudioHub.voiceReset(); cjSay(r.dataset.say); }));
      fin.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(ConjGame, O));
      fin.querySelector('[data-a="other"]').addEventListener('click', () => Shell.go(ConjPick, O));
      v.replaceChildren(fin); v.classList.add('scroll');
      try { CoinFx.attach(fin, fin.querySelector('.sub').nextSibling, fin); CoinFx.fanfare(); } catch (e) { /* 무시 */ }
    }
    function unmount() { PlaceGame.unmount(); if (L) L.end(); if (G && G.A) G.A.close(); AudioHub.voiceReset(); }
    return { id: 'cj-game', mount, unmount };
  })();
  /* ═════════ 300단계: 장소 문법 (SNU Korean+ 1A · 4-2 장소) ═════════
     · 에 가요/와요: 장소 이름 + 장면 그림 카드 한 장 → '에 가요' / '에 와요' 칸 (28장을 한 번씩 · 같은 장소가 바로 이어지지 않게)
     · 에서: '○○에서' + 4-2 그림 카드 → 행동 두 개 중 어울리는 쪽 (11곳 한 번씩 · 정답 자리는 왼쪽·오른쪽 고르게)
     · 끌어 놓기 · 카드를 누른 뒤 칸 누르기 · 키보드 모두 됨. 정답이면 완성 문장이 뿅 (한 번만 집계) */
  const PlaceGame = (() => {
    const DIR = 'assets/grammar/';
    let L = null, v = null, O = null, G = null, dataP = {};
    const getJSON = (f) => dataP[f] || (dataP[f] = fetch(DIR + f).then((r) => { if (!r.ok) throw new Error(f); return r.json(); }).catch((e) => { delete dataP[f]; throw e; }));
    const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function noRepeat(cards) {      // 같은 장소 두 장이 바로 이어지지 않게
      for (let t = 0; t < 60; t++) { const a = shuffle(cards.slice()); if (a.every((c, i) => !i || a[i - 1].placeId !== c.placeId)) return a; }
      const a = shuffle(cards.slice()); for (let i = 1; i < a.length; i++) if (a[i - 1].placeId === a[i].placeId) { const j = a.findIndex((c, k) => k > i && c.placeId !== a[i - 1].placeId && (!a[k + 1] || a[k + 1].placeId !== a[i].placeId)); if (j > 0) [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    }
    const placeArt = (ko) => { const w = ((TOPICS.find((t) => t.id === '4-2') || { words: [] }).words).find((x) => x.ko === ko); return w ? artHTML(w.art) : ''; };
    const X = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    /* 처음 배우기: 에 가요/와요 = 도서관 두 장 · 에서 = 도서관에서 카드 하나 */
    function intro(view, o, E) {
      const sec = h('section', 'cj-rules pl-intro', '<span class="en-dot"></span>'); view.appendChild(sec);
      const f = E.place === 'motion' ? 'place-motion/manifest.json' : 'place-actions/questions.json';
      getJSON(f).then((d) => {
        if (!sec.isConnected) return;
        if (E.place === 'motion') {
          const go = d.cards.find((c) => c.id === 'library_go'), come = d.cards.find((c) => c.id === 'library_come');
          sec.innerHTML = `<div class="cj-card rule pl-ex"><img src="${DIR}place-motion/${go.file}" alt="${X(go.alt)}"><button type="button" class="pl-say" data-say="도서관에 가요" lang="ko"><b>도서관에 가요</b>${CJ_SPK}</button></div>
            <div class="cj-card rule pl-ex"><img src="${DIR}place-motion/${come.file}" alt="${X(come.alt)}"><button type="button" class="pl-say" data-say="친구가 도서관에 와요." lang="ko"><b>친구가 도서관에 와요.</b>${CJ_SPK}</button></div>`;
        } else {
          const q = d.questions.find((x) => x.id === 'library') || d.questions[0], lg = (t) => (t.length > 6 ? ' lg' : '');
          sec.innerHTML = `<div class="cj-card rule pl-ex at"><p class="pl-how">Choose the action that fits best.</p>
            <div class="pl-demo pl-game" aria-hidden="true"><div class="pl-card at mini pl-dcard" lang="ko"><b>${X(q.placeCard)}</b><span class="pl-art">${placeArt(q.place)}</span></div>
              <div class="pl-dboxes"><span class="cj-box pl-box${lg(q.other)}" data-k="wrong" lang="ko"><span>${X(q.other)}</span></span><span class="cj-box pl-box${lg(q.correct)}" data-k="right" lang="ko"><span>${X(q.correct)}</span></span></div>
              <span class="pl-hand">${HAND}</span></div>
            <button type="button" class="pl-say" data-say="${X(q.sentence)}" lang="ko"><b>${X(q.sentence)}</b>${CJ_SPK}</button></div>`;
          demo(sec);
        }
        sec.insertAdjacentHTML('beforeend', '<div class="rv-foot solo"><button type="button" class="cta rv-go ready">Start Game</button></div>');
        sec.querySelectorAll('.pl-say').forEach((b) => b.addEventListener('click', () => { Sound.tap(); AudioHub.voiceReset(); cjSay(b.dataset.say); }));
        sec.querySelector('.rv-go').addEventListener('click', () => { Sound.tap(); Shell.go(ConjGame, o); });
      }).catch(() => { if (sec.isConnected) sec.innerHTML = `<button class="ghost en-retry" type="button">Retry</button>`; const r = sec.querySelector('.en-retry'); if (r) r.addEventListener('click', () => Shell.reload()); });
    }
    /* 에서 예시: 장소 카드를 맞는 행동 칸으로 끌어다 놓는 손 (되풀이) → 칸이 초록 · 문장이 톡 */
    const HAND = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12.5 4.5a2.3 2.3 0 0 1 4.6 0v9.2l1-.2a2.3 2.3 0 0 1 2.7 1.6l.1.4.8-.1a2.3 2.3 0 0 1 2.6 1.7l.1.5.4-.1a2.3 2.3 0 0 1 2.7 2.2v4.2c0 3.6-2.9 6.6-6.6 6.6h-3.2c-2 0-3.9-.9-5.1-2.5l-4.7-6.1a2.3 2.3 0 0 1 3.5-2.9l1.1 1.2z" fill="#fff" stroke="#3A3F47" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    function demo(sec) {
      const box = sec.querySelector('.pl-demo'), card = box.querySelector('.pl-dcard'), ok = box.querySelector('[data-k="right"]'), hand = box.querySelector('.pl-hand'), say = sec.querySelector('.pl-say');
      if (reduce()) { ok.classList.add('ok'); say.classList.add('on'); hand.hidden = true; return; }
      const loop = () => {
        if (!sec.isConnected) return;
        card.getAnimations().forEach((a) => a.cancel()); hand.getAnimations().forEach((a) => a.cancel()); ok.classList.remove('ok'); say.classList.remove('on');
        const R = box.getBoundingClientRect(), cr = card.getBoundingClientRect(), br = ok.getBoundingClientRect();
        const dx = br.left + br.width / 2 - (cr.left + cr.width / 2), dy = br.top + br.height / 2 - (cr.top + cr.height / 2);
        const hx = cr.left + cr.width / 2 - R.left - 6, hy = cr.top + cr.height * 0.62 - R.top;
        card.animate([{ transform: 'none', opacity: 0, offset: 0 }, { transform: 'none', opacity: 1, offset: 0.08 }, { transform: 'scale(.94)', opacity: 1, offset: 0.2 }, { transform: `translate(${dx * 0.94}px,${dy * 0.94}px) scale(.62)`, opacity: 1, offset: 0.66 }, { transform: `translate(${dx}px,${dy}px) scale(.45)`, opacity: 0, offset: 0.76 }, { transform: `translate(${dx}px,${dy}px) scale(.45)`, opacity: 0, offset: 1 }], { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
        hand.animate([{ transform: `translate(${hx}px,${hy + 20}px)`, opacity: 0, offset: 0 }, { transform: `translate(${hx}px,${hy}px)`, opacity: 1, offset: 0.14 }, { transform: `translate(${hx}px,${hy + 4}px) scale(.9)`, opacity: 1, offset: 0.2 }, { transform: `translate(${hx + dx * 0.94}px,${hy + dy * 0.94}px) scale(.9)`, opacity: 1, offset: 0.66 }, { transform: `translate(${hx + dx}px,${hy + dy + 10}px)`, opacity: 0, offset: 0.84 }, { transform: `translate(${hx + dx}px,${hy + dy + 10}px)`, opacity: 0, offset: 1 }], { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
        setTimeout(() => { if (sec.isConnected) { ok.classList.add('ok'); try { Sound.tap(); } catch (e) { /* 무시 */ } } }, 1600);
        setTimeout(() => { if (sec.isConnected) say.classList.add('on'); }, 1750);
        setTimeout(loop, 4400);
      };
      setTimeout(loop, 500);
    }
    function mount(view, o, E) {
      v = view; O = o; L = Life();
      const { G: grp } = cjFind(o);
      Shell.title((grp ? grp.name : 'Places') + ' · ' + E.short); Shell.back(() => Shell.go(ConjPick, o)); Sound.song('uke');
      v.replaceChildren(h('section', 'cj-game pl-game', '<span class="en-dot"></span>'));
      const f = E.place === 'motion' ? 'place-motion/manifest.json' : 'place-actions/questions.json';
      const me = L;
      getJSON(f).then((d) => {
        if (L !== me || !me.alive) return;
        let items;
        if (E.place === 'motion') items = noRepeat(d.cards).map((c) => ({ id: c.id, place: c.place, img: DIR + 'place-motion/' + c.file, alt: c.alt, ok: c.verb, boxes: E.boxes, sentence: c.place + c.target }));
        else {
          const sides = shuffle(d.questions.map((_, i) => i % 2));      // 정답 자리: 왼쪽·오른쪽 고르게
          items = shuffle(d.questions.slice()).map((q, i) => { const left = sides[i] === 0; return { id: q.id, place: q.place, card: q.placeCard, ok: 'right', boxes: left ? [{ k: 'right', label: q.correct }, { k: 'wrong', label: q.other }] : [{ k: 'wrong', label: q.other }, { k: 'right', label: q.correct }], sentence: q.sentence }; });
        }
        G = { E, items, i: 0, first: 0, tries: 0, busy: false, sess: 'pl' + Date.now().toString(36), done: [], A: null, picked: false };
        v.replaceChildren(h('section', 'cj-game pl-game ' + E.place, `<div class="cj-top"><div class="cj-bar"><i></i></div><span class="cj-cnt"></span></div>
          <div class="cj-stage"><div class="cj-card-slot pl-slot"></div><div class="cj-pop pl-pop" aria-live="polite"></div></div>
          <div class="cj-boxes pl-boxes" style="grid-template-columns:1fr 1fr"></div>`));
        show();
      }).catch(() => { if (L === me) v.replaceChildren(h('section', 'cj-game', `<button class="ghost en-retry" type="button">Retry</button>`)); const r = v.querySelector('.en-retry'); if (r) r.addEventListener('click', () => Shell.reload()); });
    }
    function show() {
      const it = G.items[G.i]; if (!it) return finish();
      G.tries = 0; G.busy = false; G.picked = false;
      v.querySelector('.cj-bar i').style.width = (G.i / G.items.length * 100) + '%';
      v.querySelector('.cj-cnt').textContent = `${G.i + 1} / ${G.items.length}`;
      const pop = v.querySelector('.pl-pop'); pop.innerHTML = ''; pop.classList.remove('done');
      const slot = v.querySelector('.pl-slot');
      slot.innerHTML = G.E.place === 'motion'
        ? `<div class="pl-card" lang="ko" role="button" tabindex="0" aria-label="${X(it.place)}. ${X(it.alt)}"><b>${X(it.place)}</b><img src="${it.img}" alt="" draggable="false"></div>`
        : `<div class="pl-card at" lang="ko" role="button" tabindex="0" aria-label="${X(it.card)}"><b>${X(it.card)}</b><span class="pl-art">${placeArt(it.place)}</span></div>`;
      slot.classList.remove('gone');
      const boxes = v.querySelector('.pl-boxes');
      boxes.innerHTML = it.boxes.map((bx) => `<button type="button" class="cj-box pl-box${bx.label.length > 6 ? ' lg' : ''}" data-k="${bx.k}" lang="ko"><span>${X(bx.label)}</span></button>`).join('');
      boxes.querySelectorAll('.pl-box').forEach((bx) => bx.addEventListener('click', () => { if (!G.busy && !G.dragged) choose(bx.dataset.k, bx); }));
      drag(slot.querySelector('.pl-card'));
      if (G.A) G.A.close();
      G.A = Attempt.make({ app: 'snu', game: 'conj', cid: G.sess + ':' + it.id, timer: false, kind: 'choice', why: 'SNU Korean+ · ' + G.E.ko });
      if (G.E.place === 'actions') L.later(() => cjSay(it.card), 250);
    }
    function drag(el) {
      let sx = 0, sy = 0, on = false, hot = null, pid = null;
      const boxAt = (x, y) => { let best = null; v.querySelectorAll('.pl-box').forEach((b) => { const r = b.getBoundingClientRect(); if (x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 18 && y <= r.bottom + 8) best = b; }); return best; };
      el.addEventListener('pointerdown', (e) => { if (G.busy || on) return; on = true; pid = e.pointerId; G.dragged = false; sx = e.clientX; sy = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (err) { /* 무시 */ } el.classList.add('lift'); Sound.tap(); });
      el.addEventListener('pointermove', (e) => {
        if (!on || e.pointerId !== pid) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 8) G.dragged = true;
        if (G.dragged) el.style.transform = `translate(${dx}px, ${dy}px) scale(${reduce() ? 1 : 0.9})`;
        const b = G.dragged ? boxAt(e.clientX, e.clientY) : null; if (b !== hot) { if (hot) hot.classList.remove('hot'); hot = b; if (hot) hot.classList.add('hot'); }
      });
      const end = (e, cancel) => {
        if (!on || (e && e.pointerId !== pid)) return; on = false; el.classList.remove('lift'); if (hot) hot.classList.remove('hot');
        const b = !cancel && G.dragged ? boxAt(e.clientX, e.clientY) : null; hot = null;
        if (b) choose(b.dataset.k, b, el);
        else { el.style.transition = 'transform .2s'; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 210); if (!G.dragged && !cancel) { G.picked = true; el.classList.add('picked'); } }      // 손을 떼면 그냥 돌아감 (칸 사이·취소 = 미제출) · 누르기만 했으면 '골랐음'
        setTimeout(() => { G.dragged = false; }, 0);
      };
      el.addEventListener('pointerup', (e) => end(e, false)); el.addEventListener('pointercancel', (e) => end(e, true));
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); G.picked = true; el.classList.add('picked'); const b = v.querySelector('.pl-box'); if (b) b.focus(); } });
    }
    function choose(k, box, el) {
      if (G.busy) return;
      const it = G.items[G.i], card = el || v.querySelector('.pl-card');
      if (k !== it.ok) {
        G.tries++; box.classList.remove('no'); void box.offsetWidth; box.classList.add('no'); try { Sound.error(); } catch (e) { /* 무시 */ }
        if (G.tries === 1) { try { G.A.wrong(); } catch (e) { /* 무시 */ } }
        if (card) { card.style.transition = 'transform .25s'; card.style.transform = ''; card.classList.remove('picked'); setTimeout(() => { card.style.transition = ''; }, 260); }
        return;
      }
      G.busy = true; box.classList.add('ok'); if (!G.tries) G.first++;      // 정답은 한 번만 집계 (busy)
      try { G.A.right(); } catch (e) { /* 무시 */ }
      if (card && !reduce()) { const br = box.getBoundingClientRect(), cr = card.getBoundingClientRect(), cur = card.style.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\)/) || [0, 0, 0];
        card.style.transition = 'transform .26s cubic-bezier(.4,0,.6,1), opacity .26s'; card.style.transform = `translate(${+cur[1] + br.left + br.width / 2 - cr.left - cr.width / 2}px, ${+cur[2] + br.top + br.height / 2 - cr.top - cr.height / 2}px) scale(.45)`; card.classList.add('drop'); }
      const me = G;
      L.later(() => {
        if (G !== me) return;
        v.querySelector('.pl-slot').classList.add('gone');
        const pop = v.querySelector('.pl-pop'), n = [...it.sentence].length;
        pop.innerHTML = `<div class="cj-res" lang="ko"${n > 7 ? ` style="font-size:${Math.max(22, Math.floor(330 / n))}px"` : ''}>${X(it.sentence)}</div>`;
        pop.classList.add('done'); cjSay(it.sentence); try { Sound.merge(); } catch (e) { /* 무시 */ }
        G.done.push({ ko: it.sentence });
        L.later(() => { if (G !== me) return; G.i++; show(); }, G.E.place === 'actions' ? 3800 : 1800);      // 에서: 완성 문장을 2초 더
      }, reduce() ? 60 : 280);
    }
    function finish() {
      if (G.A) { G.A.close(); G.A = null; }
      try { Pet.gameDone(G.sess + ':done', 'conj'); } catch (e) { /* 무시 */ }
      const fin = h('section', 'cj-fin', `<h2>Done!</h2><p class="sub">${G.first} / ${G.items.length} right on the first try</p>
        <div class="cj-list-done">${G.done.map((x) => `<button type="button" class="cj-row" data-say="${X(x.ko)}"><b lang="ko">${X(x.ko)}</b><span class="cj-spk">${CJ_SPK}</span></button>`).join('')}</div>
        <div class="btns"><button class="cta" type="button" data-a="again">Play Again</button><button class="ghost" type="button" data-a="other">Back</button></div>`);
      fin.querySelectorAll('.cj-row').forEach((r) => r.addEventListener('click', () => { AudioHub.voiceReset(); cjSay(r.dataset.say); }));
      fin.querySelector('[data-a="again"]').addEventListener('click', () => Shell.go(ConjGame, O));
      fin.querySelector('[data-a="other"]').addEventListener('click', () => Shell.go(ConjPick, O));
      v.replaceChildren(fin); v.classList.add('scroll');
      try { CoinFx.attach(fin, fin.querySelector('.sub').nextSibling, fin); CoinFx.fanfare(); } catch (e) { /* 무시 */ }
    }
    function unmount() { if (L) { L.end(); L = null; } if (G && G.A) G.A.close(); G = null; }
    return { intro, mount, unmount, get G() { return G; } };
  })();
  window.__plG = () => PlaceGame.G;      // 확인용
  window.__conj = { words: () => ({ adj: CONJ.words('adj'), badj: CONJ.words('badj'), adv: CONJ.words('adv') }), present: CONJ.present, planOf: CONJ.planOf, go: (scr, o) => Shell.go({ pick: ConjPick, rules: ConjRules, game: ConjGame }[scr], Object.assign({ book: 'snu', level: '1A' }, o)) };      // 확인용
