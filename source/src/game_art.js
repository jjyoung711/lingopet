  /* ═════════ 게임 카드의 동작 아이콘 (한글·어휘 공통) ═════════
     · 같은 게임 = 같은 이름·아이콘·움직임: GAME_CARD[kind] = { name, desc, art }
     · 그림은 CSS 애니메이션뿐: 게임 판정·코인·진도·타이머·소리와 무관
     · 화면에 보이는 카드만 재생 (IntersectionObserver), 화면 밖·백그라운드에서는 멈춤. 움직임 줄이기 설정이면 멈춘 그림 */
  const GAME_CARD = {
    jamo: { name: 'Jamo Game', desc: 'Drag letters together to build the word.', art: '<span class="ga ga-jamo" aria-hidden="true"><i class="j j1">ㅎ</i><i class="j j2">ㅏ</i><i class="j j3">ㄴ</i><i class="res">한</i></span>' },
    syllable: { name: 'Picture Game', desc: 'Match the word with the picture.', art: '<span class="ga ga-syl" aria-hidden="true"><i class="bx b1"></i><i class="bx b2"></i><i class="tl t1">가</i><i class="tl t3">다</i><i class="tl t2">나</i></span>' },
    build: { name: 'Check the Meaning', desc: 'Match the word with the meaning.', art: '<span class="ga ga-syl ga-bw" aria-hidden="true"><i class="en">book</i><i class="bx b1"></i><i class="bx b2"></i><i class="tl t1">책</i><i class="tl t2">상</i></span>' },
    beat: { name: 'Say It on the Beat', desc: 'Look at the pictures and say the Korean words on the beat.', art: '<span class="ga ga-beat" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<i class="c" style="--n:${i};left:${9 + (i % 4) * 21.5}%;top:${i < 4 ? 27 : 53}%"></i>`).join('') + '</span>' },
    say: { name: 'Say the Word', desc: 'Listen, then say the word.', art: '<span class="ga ga-say" aria-hidden="true"><i class="sp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9z"/></svg></i><i class="wv w1"></i><i class="wv w2"></i><i class="tl w">말</i><i class="rg"></i><i class="m"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></i></span>' },      // 41단계 · 56단계: 듣기(스피커 물결) → 말하기(마이크)
    bematch: { name: 'Picture Match', desc: 'Drag each sentence to its picture.', art: '<span class="ga ga-bm" aria-hidden="true"><i class="pc p1"></i><i class="pc p2"></i><i class="tl">안녕</i></span>' },
    connect: { name: 'Word Connect', desc: 'Match identical Korean words.', art: '<span class="ga ga-con" aria-hidden="true"><i class="ln"></i><i class="tl c1">말</i><i class="tl c2">집</i><i class="tl c3">물</i><i class="tl c4">말</i></span>' },
    rain: { name: 'Word Rain', desc: 'Type the falling words before they land.', art: '<span class="ga ga-rain" aria-hidden="true"><i class="fl"></i><i class="tl r2">눈</i><i class="tl r1">비</i></span>' },
    letter: { name: 'Letter Game', desc: 'Hear a sound. Pick the block.', art: '<span class="ga ga-pick" aria-hidden="true"><i class="sp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></i><i class="tl p1">아</i><i class="tl p2">어</i><i class="tl p3">오</i></span>' },
    listen: { name: 'Listen', desc: 'Which final sound do you hear?', art: '<span class="ga ga-pick" aria-hidden="true"><i class="sp"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></i><i class="tl p1">ㄱ</i><i class="tl p2">ㄴ</i><i class="tl p3">ㅁ</i></span>' },
    sort: { name: 'Sort', desc: 'Drag each letter to its sound group.', art: '<span class="ga ga-sort" aria-hidden="true"><i class="bk k1">ㄱ</i><i class="bk k2">ㄷ</i><i class="tl">ㅅ</i></span>' },
    bread: { name: 'Build & Read', desc: 'Complete the word. Then listen.', art: '<span class="ga ga-bread" aria-hidden="true"><i class="tl m"><i class="a">가</i><i class="b">강</i></i><i class="pc">ㅇ</i></span>' },
  };
  /* 229단계: 일본어·중국어 Basic Expressions 카드는 그 언어 글자 (한국어 '안녕'·'말'이 보이지 않게) */
  Object.assign(GAME_CARD, {
    jbematch: Object.assign({}, GAME_CARD.bematch, { art: GAME_CARD.bematch.art.replace('<i class="tl">안녕</i>', '<i class="tl" lang="ja">やあ</i>') }),
    zbematch: Object.assign({}, GAME_CARD.bematch, { art: GAME_CARD.bematch.art.replace('<i class="tl">안녕</i>', '<i class="tl" lang="zh-Hans">你好</i>') }),
    jbesay: Object.assign({}, GAME_CARD.say, { art: GAME_CARD.say.art.replace('<i class="tl w">말</i>', '<i class="tl w" lang="ja">やあ</i>') }),
    zbesay: Object.assign({}, GAME_CARD.say, { art: GAME_CARD.say.art.replace('<i class="tl w">말</i>', '<i class="tl w" lang="zh-Hans">你好</i>') }),
  });
  const GameArt = (() => {
    const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.500"/></svg>';
    const roots = new Set();
    let io = null;
    const sync = (el, on) => el.classList.toggle('ga-on', !!on && !document.hidden);
    function watch(root) {             // root 안의 .ga만: 보이는 동안만 움직임
      const arts = [...root.querySelectorAll('.ga')];
      if (!('IntersectionObserver' in window)) { arts.forEach((a) => { a.dataset.vis = '1'; sync(a, true); }); roots.add(root); return; }
      if (!io) io = new IntersectionObserver((es) => es.forEach((e) => { e.target.dataset.vis = e.isIntersecting ? '1' : ''; sync(e.target, e.isIntersecting); }), { threshold: 0.2 });
      arts.forEach((a) => io.observe(a)); roots.add(root);
    }
    document.addEventListener('visibilitychange', () => roots.forEach((r) => { if (!r.isConnected) { roots.delete(r); return; } r.querySelectorAll('.ga').forEach((a) => sync(a, a.dataset.vis === '1')); }));
    /* 정사각형 게임 카드 하나. kind = GAME_CARD의 열쇠, o = { desc?, status?(0·1·2), disabled?, attrs? } */
    function card(kind, o = {}) {
      const g = GAME_CARD[kind], s = o.status || 0, desc = o.desc || g.desc;
      const bonus = /beat$/.test(kind) ? 10 : 0;      // 229단계: 일본어·중국어 Say It on the Beat도 같은 +10 표시      // 78단계 → 205단계: 끝까지 하면 코인을 더 주는 게임만 표시 (Say It on the Beat +10 · Word Connect 보너스는 없앰)
      return `<button class="gcard" type="button" data-kind="${kind}" data-s="${s}"${o.attrs ? ' ' + o.attrs : ''}${o.disabled ? ' disabled' : ''} aria-label="${g.name}. ${desc}${bonus ? ` Finish to earn ${bonus} coins.` : ''}${s === 2 ? ' Completed.' : s === 1 ? ' In progress.' : ''}">${bonus ? `<span class="gbonus" aria-hidden="true"><i></i>+${bonus}</span>` : ''}${g.art}<b>${g.name}</b><span class="gs" aria-hidden="true">${CHECK}</span></button>`;
    }
    return { card, watch, of: (k) => GAME_CARD[k] };
  })();
