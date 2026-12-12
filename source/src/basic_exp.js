  /* ═════════ 39단계: Basic Expressions — 상황 그림으로 기본 표현 11개 익히기 (Hangul · Vocabulary와 따로 저장: Pet.kv 'be:seen') ═════════
     그림 → 큰 한국어 → 영어 뜻 → 짧은 상황. 그림이나 스피커를 누르면 표현 전체를 한 번 재생 (녹음이 있으면 녹음, 없으면 기기 음성 · 전역 발음 대기열 AudioHub, 같은 카드는 겹쳐 쌓이지 않음) */
  const BASIC_EXP = [{"ko": "안녕하세요.", "en": "Hello.", "sit": "When you meet someone.", "img": "basic/be01.webp", "wh": [366, 314]}, {"ko": "만나서 반가워요.", "en": "Nice to meet you.", "sit": "When you meet someone for the first time.", "img": "basic/be02.webp", "wh": [367, 319]}, {"ko": "잘 지냈어요?", "en": "How have you been?", "sit": "Asking someone you know how they are.", "img": "basic/be03.webp", "wh": [365, 331]}, {"ko": "감사합니다.", "en": "Thank you.", "sit": "When someone helps you.", "img": "basic/be04.webp", "wh": [361, 317]}, {"ko": "아니에요.", "en": "You're welcome. / Not at all.", "sit": "Answering “Thank you.”", "img": "basic/be05.webp", "wh": [353, 314]}, {"ko": "죄송합니다.", "en": "I'm sorry.", "sit": "After you make a mistake.", "img": "basic/be06.webp", "wh": [371, 335]}, {"ko": "실례합니다.", "en": "Excuse me.", "sit": "Passing by someone, or starting to talk to them.", "img": "basic/be07r.webp", "wh": [392, 383]}, {"ko": "안녕히 가세요.", "en": "Goodbye. — said to someone leaving.", "sit": "You stay. The other person leaves.", "img": "basic/be08.webp", "wh": [352, 357]}, {"ko": "안녕히 계세요.", "en": "Goodbye. — said by the person leaving.", "sit": "You leave. The other person stays.", "img": "basic/be09.webp", "wh": [358, 353]}, {"ko": "여보세요.", "en": "Hello? — on the phone.", "sit": "Answering or starting a phone call.", "img": "basic/be10.webp", "wh": [336, 314]}, {"ko": "여기요!", "en": "Excuse me! — to get a server's attention.", "sit": "Calling a server at a restaurant.", "img": "basic/be11.webp", "wh": [378, 344]}];
  /* 66단계: 음절 칸 — Basic Expressions와 같은 모양을 단어 공부 화면(한글 Word Cards · Vocabulary Word Swipe)에서도 씀.
     띄어쓰기는 칸 묶음 사이 간격, 문장 부호는 칸 밖. 한 줄에 들어가게 칸 크기(--ts)를 맞춤. 누르면 그 음절 (선생님 녹음이 있으면 녹음) */
  /* 68단계: 오답 음절은 선생님 녹음이 있는 음절만 (누르면 꼭 소리가 나게). 모자라면 정답과 닮은(첫소리·모음이 같은) 녹음 음절로 채움 */
  const RecSyl = (() => {
    const J = (c) => { const n = c.charCodeAt(0) - 0xAC00; return [Math.floor(n / 588), Math.floor((n % 588) / 28), n % 28]; };
    const has = (c) => { try { return typeof REC_VOICE !== 'undefined' && !!REC_VOICE[c] && /^[가-힣]$/.test(c); } catch (e) { return false; } };
    let ALL = null; window.addEventListener('rec-ready', () => { ALL = null; });      // 209단계: 녹음 표가 늦게 채워지면 다시 셈
    const all = () => ALL || (ALL = (() => { try { return Object.keys(REC_VOICE).filter((k) => /^[가-힣]$/.test(k)); } catch (e) { return []; } })());
    function pick(list, ans, n) {
      const out = []; for (const c of list) { if (out.length >= n) break; if (has(c) && !ans.includes(c) && !out.includes(c)) out.push(c); }
      if (out.length < n) {
        const A = ans.filter((c) => /^[가-힣]$/.test(c)).map(J), sim = (c) => { const j = J(c); return A.some((a) => a[0] === j[0] || a[1] === j[1]) ? 1 : 0; };
        const pool = all().filter((c) => !ans.includes(c) && !out.includes(c)), rnd = pool.map((c) => [sim(c) + Math.random() * 0.9, c]).sort((x, y) => y[0] - x[0]);
        for (const [, c] of rnd) { if (out.length >= n) break; out.push(c); }
      }
      return out;
    }
    return { has, pick };
  })();
  window.__recSyl = RecSyl;      // 확인용
  const SylTiles = {
    html(ko, cls) { const words = String(ko || '').normalize('NFC').split(' ').filter(Boolean); return `<div class="be-tiles${cls ? ' ' + cls : ''}" lang="ko">${words.map((w) => `<span class="be-w">${[...w].map((ch) => /[가-힣]/.test(ch) ? `<button type="button" class="be-t" data-s="${ch}" aria-label="Listen: ${ch}">${ch}</button>` : `<i class="be-p">${esc(ch)}</i>`).join('')}</span>`).join('')}</div>`; },
    fit(box, ko, max = 58, min = 30, wMax = 488) {
      const words = String(ko || '').split(' ').filter(Boolean), n = Math.max(1, [...String(ko || '')].filter((c) => /[가-힣]/.test(c)).length), gaps = Math.max(0, words.length - 1);
      const W = Math.min(box.clientWidth || (innerWidth - 64), wMax), ts = Math.max(min, Math.min(max, Math.floor((W - n * 4 - 10) / (n + gaps * 0.55))));      // 200단계: 낱말 사이 = 0.55칸
      box.style.setProperty('--ts', ts + 'px'); return ts;
    },
    wire(box, play) { box.querySelectorAll('.be-t').forEach((t, k) => t.addEventListener('click', (e) => { e.stopPropagation(); Sound.unlock && Sound.unlock(); t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit'); window.__sylTiles = (window.__sylTiles || 0) + 1; play(t.dataset.s, k, t); })); },
  };
  const BasicExp = (() => {
    const seen = () => { try { return new Set(String(Pet.kv.get('be:seen') || '').split(',').filter(Boolean).map(Number)); } catch (e) { return new Set(); } };
    const mark = (i) => { try { const s = seen(); if (s.has(i)) return; s.add(i); Pet.kv.set('be:seen', [...s].sort((a, b) => a - b).join(',')); } catch (e) { /* 무시 */ } };
    const lastAt = () => { try { const n = +Pet.kv.get('be:at'); return n >= 0 && n < BASIC_EXP.length ? n : 0; } catch (e) { return 0; } };
    const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
    const ARR = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d > 0 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}"/></svg>`;
    let my = 0;
    /* 44단계: 한 표현은 한 줄 — 줄바꿈 없이, 칸에 들어갈 때까지 글자 크기를 줄임 (최소 18px) */
    function fitLine(el, max, min) { el.style.fontSize = max + 'px'; let s = max; while (s > min && el.scrollWidth > el.clientWidth + 1) { s -= 1; el.style.fontSize = s + 'px'; } return s; }
    window.__fitLine = fitLine;
    const screen = {
      id: 'be-learn',
      mount(v) {
        Shell.title('Basic Expressions'); Shell.back(() => Shell.go(BasicMenu)); Sound.song('calm');
        const tok = ++my; let i = lastAt();
        const wrap = h('section', 'be');
        wrap.innerHTML = `<div class="be-card" aria-live="polite">
            <button class="be-pic" type="button" aria-label="Listen"></button>
            <div class="be-tiles" lang="ko"></div><p class="be-ko" lang="ko" hidden></p>
            <p class="be-en"></p><p class="be-sit"></p>
            <button class="be-spk" type="button" aria-label="Listen to the whole expression">${SPK}</button></div>
          <div class="be-nav"><button class="be-prev icon-btn" type="button" aria-label="Previous">${ARR(-1)}</button><span class="be-dots" aria-hidden="true">${BASIC_EXP.map(() => '<i></i>').join('')}</span><button class="be-next icon-btn" type="button" aria-label="Next">${ARR(1)}</button></div>
`;
        v.appendChild(wrap);
        BASIC_EXP.forEach((x) => { const im = new Image(); im.decoding = 'async'; im.src = x.img; });      // 그림을 미리 받아 둠 → 넘길 때 깜빡이지 않음
        const q = (s) => wrap.querySelector(s), pic = q('.be-pic');
        const say = () => { const x = BASIC_EXP[i]; window.__beSay = (window.__beSay || 0) + 1; mark(i); paintDots(); return AudioHub.say({ text: x.ko, lang: 'ko', key: 'be:' + i }); };
        const paintDots = () => { const s = seen(); wrap.querySelectorAll('.be-dots i').forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('done', s.has(k)); }); };
        function show(n, dir) {
          if (tok !== my) return;
          i = Math.max(0, Math.min(BASIC_EXP.length - 1, n)); const x = BASIC_EXP[i];
          try { Pet.kv.set('be:at', String(i)); } catch (e) { /* 무시 */ }
          AudioHub.voiceReset();                                            // 넘기면 앞 카드 소리는 그침
          pic.innerHTML = `<img src="${x.img}" alt="" draggable="false" style="aspect-ratio:${x.wh[0]}/${x.wh[1]}">`;
          pic.setAttribute('aria-label', 'Listen: ' + x.ko);
          q('.be-ko').textContent = x.ko; q('.be-en').textContent = x.en; q('.be-sit').textContent = x.sit;
          tiles(x.ko);
          q('.be-prev').disabled = i === 0; q('.be-next').disabled = i === BASIC_EXP.length - 1;
          const c = q('.be-card'); c.classList.remove('in-l', 'in-r'); void c.offsetWidth; if (dir) c.classList.add(dir > 0 ? 'in-r' : 'in-l');
          wrap.dataset.i = i; paintDots();
        }
        /* 48단계: 음절마다 네모 칸 (띄어쓰기는 칸 사이를 넓게, 마침표·물음표는 칸 밖 작은 글자). 칸 = 그 음절 소리, 아래 스피커·그림 = 문장 전체 (선생님 녹음) */
        function tiles(ko) {
          const box = q('.be-tiles'), words = ko.split(' ');
          box.innerHTML = words.map((w, wi) => `<span class="be-w">${[...w].map((ch) => /[가-힣]/.test(ch) ? `<button type="button" class="be-t" data-s="${ch}" aria-label="${ch}">${ch}</button>` : `<i class="be-p">${esc(ch)}</i>`).join('')}</span>`).join('');
          const n = [...ko].filter((c) => /[가-힣]/.test(c)).length, gaps = words.length - 1, W = Math.min(box.clientWidth || (innerWidth - 64), 488);
          const ts = Math.max(30, Math.min(58, Math.floor((W - n * 4 - 10) / (n + gaps * 0.55))));
          box.style.setProperty('--ts', ts + 'px');
          box.querySelectorAll('.be-t').forEach((t, k) => t.addEventListener('click', (e) => { e.stopPropagation(); Sound.unlock && Sound.unlock(); t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit'); window.__beSyl = (window.__beSyl || 0) + 1; const rec = (typeof REC_VOICE !== 'undefined' && REC_VOICE['be:' + i + ':' + k]) || undefined; window.__beSylRec = !!rec; AudioHub.say({ text: t.dataset.s, lang: 'ko', key: 'be-syl:' + i + ':' + k, rec }); }));      // 49단계: 선생님 음절 녹음 (표현별·자리별)
        }
        pic.addEventListener('click', (e) => { e.stopPropagation(); Sound.unlock && Sound.unlock(); say(); });
        q('.be-spk').addEventListener('click', (e) => { e.stopPropagation(); Sound.unlock && Sound.unlock(); say(); });
        q('.be-prev').addEventListener('click', () => { Sound.tap(); show(i - 1, -1); });
        q('.be-next').addEventListener('click', () => { Sound.tap(); show(i + 1, 1); });
        /* 옆으로 밀어서 넘기기 (짧게 누르면 듣기) */
        let sx = null; const card = q('.be-card');
        card.addEventListener('pointerdown', (e) => { sx = [e.clientX, e.clientY]; });
        card.addEventListener('pointerup', (e) => { if (!sx) return; const dx = e.clientX - sx[0], dy = e.clientY - sx[1]; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { Sound.tap(); show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); } });
        show(i, 0);
      },
      unmount() { my++; AudioHub.voiceReset(); },
    };
    return { screen, seen, count: () => seen().size };
  })();
  /* ═════════ 52단계: Basic Expressions 메뉴 — 위 Learn, 아래 Games (한글·Vocabulary와 같은 카드) ═════════ */
  const beWords = () => BASIC_EXP.map((x) => ({ ko: x.ko, en: x.en, img: x.img }));
  /* 90단계: Learn Expressions = 어휘·한글의 단어 넘기기(Swipe) 화면 그대로 — 위로 넘기기, "6 / 11" 위치, 마지막 다음은 첫 카드(Study again)
     그림 = 표현 그림, 아래 줄 = 상황 설명, 음절 칸 = 선생님 음절 녹음(표현별·자리별 'be:<번호>:<자리>'), 다 들으면 다른 단어 넘기기처럼 코인 1개 */
  const BE_DONE = (g) => { try { return Pet.kv.get('be:g:' + g) ? 2 : 0; } catch (e) { return 0; } };
  const BasicMenu = {
    id: 'basic',
    mount(v) {
      Shell.title('Basic Expressions'); Shell.back(() => Shell.go(Hub)); Sound.song('calm');
      v.classList.add('scroll');
      const n = BasicExp.count(), demo = `<span class="be-mdemo" aria-hidden="true"><img src="${BASIC_EXP[0].img}" alt=""><b lang="ko">안녕하세요</b></span>`;
      const wrap = h('section', 'modes be-menu', `<h2 class="h-title">Learn</h2>
        <button class="tile-card mode be-mode" type="button"><span class="ic" aria-hidden="true">${demo}</span><span class="tx"><b>Learn Expressions</b></span><span class="go">${ICON.go}</span></button>
        <button class="tile-card mode ty-mode" type="button"><span class="ic" aria-hidden="true">${Swipe.TY_IC}</span><span class="tx"><b>Test Yourself</b></span><span class="go">${ICON.go}</span></button>
        <h2 class="h-title">Games</h2><div class="ggrid">${GameArt.card('bematch', { status: BE_DONE('match'), attrs: 'data-game="match"' })}${GameArt.card('say', { status: BE_DONE('say'), attrs: 'data-game="say"' })}</div>`);
      wrap.querySelector('.ty-mode').addEventListener('click', () => { Sound.tap(); Shell.go(Ja.KoBETest); });      // 231단계: Test Yourself
      wrap.querySelector('.be-mode').addEventListener('click', () => { Sound.tap(); Shell.go(Ja.KoBELearn); });      // 141단계: 일본어와 같은 카드 화면      // 90단계: 단어 넘기기와 같은 화면 (위로 넘기기, 끝나면 처음으로)
      wrap.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => {
        Sound.tap();
        if (c.dataset.game === 'match') Shell.go(Ja.KoMatch);      // 141단계: 듣고 그림 고르기 (일본어와 같은 화면)
        else Shell.go(BeSay, { id: 'basic', words: beWords(), app: 'basic', game: 'be-say', why: 'Basic Expressions Say the Word', penalty: true, exit: () => { try { Pet.kv.set('be:g:say', 1); } catch (e) { /* 무시 */ } Shell.go(BasicMenu); } });      // 한글·어휘와 같은 말하기 게임 (섞어서)
      }));
      v.appendChild(wrap); GameArt.watch(wrap.querySelector('.ggrid'));
    },
  };

  /* ═════════ 52단계: Picture Match — 왼쪽 문장을 끌어 오른쪽 알맞은 그림에 놓기 (선긋기를 끌기로) ═════════
     · 한 화면에 4개, 다 맞히면 다음 4개 → 2화면 = 8개
     · 다시 들어오면 섞어서: 지난번에 안 나온 표현을 먼저 넣고, 지난번 것으로 8개를 채움 (Pet.kv 'be:mlast')
     · 문장을 누르면 소리 (선생님 녹음). 끌어서 놓거나, 문장을 누른 뒤 그림을 눌러도 됨
     · 다른 게임처럼 한 쌍 = Attempt 한 번 (처음에 맞히면 코인) */
  window.__be = { list: () => BASIC_EXP.map((x) => [x.ko, x.en, x.img]), seen: () => [...BasicExp.seen()] };      // 확인용
