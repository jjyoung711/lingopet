  /* ═════════ 133단계: 일본어 (Japanese) — 공부를 시작할 때 Korean / Japanese 고르기
     · Japanese = Basic Expressions(한국어 11표현을 일본어로 · 같은 그림) + Japanese Letters(위: ひらがな, 아래: カタカナ)
     · 글자마다: 위로 넘기며 배우는 카드(누르면 소리) · 듣고 고르기 · 쓰기(획순 = KanjiVG, CC BY-SA 3.0)
     · 소리: 기기의 일본어 음성(ja-JP). 일본어 음성이 없는 기기는 안내
     · 코인: 다른 게임처럼 한 문제 = Attempt 한 번 · 카드 묶음을 처음 끝까지 보면 +10 */
  const JA_ROWS = [['あいうえお', 'アイウエオ', 'a i u e o'], ['かきくけこ', 'カキクケコ', 'ka ki ku ke ko'], ['さしすせそ', 'サシスセソ', 'sa shi su se so'], ['たちつてと', 'タチツテト', 'ta chi tsu te to'],
    ['なにぬねの', 'ナニヌネノ', 'na ni nu ne no'], ['はひふへほ', 'ハヒフヘホ', 'ha hi fu he ho'], ['まみむめも', 'マミムメモ', 'ma mi mu me mo'], ['やゆよ', 'ヤユヨ', 'ya yu yo'],
    ['らりるれろ', 'ラリルレロ', 'ra ri ru re ro'], ['わをん', 'ワヲン', 'wa o n']];
  const JA_SCRIPTS = {
    hira: { id: 'hira', name: 'Hiragana', jp: 'ひらがな', desc: 'The basic Japanese letters, for Japanese words.', col: 0 },
    kata: { id: 'kata', name: 'Katakana', jp: 'カタカナ', desc: 'For words from other languages, like コーヒー (coffee).', col: 1 },
  };
  const jaKana = (sc) => { const out = []; JA_ROWS.forEach((r) => { const ks = [...r[sc.col]], ro = r[2].split(' '); ks.forEach((k, i) => out.push({ k, ro: ro[i], row: r[0][0] })); }); return out; };
  /* Basic Expressions 일본어판 (한국어판과 같은 그림 · 같은 순서) */
  const JA_BE_RAW = [
    { ja: 'こんにちは。', kana: 'こんにちは', ro: 'Konnichiwa.', en: 'Hello.', sit: 'When you meet someone during the day.', alts: ['今日は'] },
    { ja: 'はじめまして。', kana: 'はじめまして', ro: 'Hajimemashite.', en: 'Nice to meet you.', sit: 'When you meet someone for the first time.', alts: ['初めまして'] },
    { ja: 'お元気でしたか。', kana: 'おげんきでしたか', ro: 'O-genki deshita ka?', en: 'How have you been?', sit: 'Asking someone you know how they are.', alts: ['お元気でしたか', '元気でしたか', 'げんきでしたか'] },
    { ja: 'ありがとうございます。', kana: 'ありがとうございます', ro: 'Arigatō gozaimasu.', en: 'Thank you.', sit: 'When someone helps you.', alts: ['有難うございます', 'ありがとう御座います'] },
    { ja: 'どういたしまして。', kana: 'どういたしまして', ro: 'Dō itashimashite.', en: "You're welcome.", sit: 'Answering “Thank you.”', alts: [] },
    { ja: 'ごめんなさい。', kana: 'ごめんなさい', ro: 'Gomen nasai.', en: "I'm sorry.", sit: 'After you make a mistake.', alts: ['御免なさい'] },
    { ja: '失礼します。', kana: 'しつれいします', ro: 'Shitsurei shimasu.', en: 'Excuse me.', sit: 'Passing by someone, or entering a room.', alts: ['失礼します'] },
    { ja: '気をつけて。', kana: 'きをつけて', ro: 'Ki o tsukete.', en: 'Take care. — said to someone leaving.', sit: 'You stay. The other person leaves.', alts: ['気を付けて'] },
    { ja: 'では、また。', kana: 'では、また', ro: 'Dewa, mata.', en: 'See you. — said by the person leaving.', sit: 'You leave. The other person stays.', alts: ['ではまた', 'では又', 'じゃあ、また', 'じゃあまた', 'じゃ、また', 'またね'] },      // 160단계: さようなら는 오래 헤어질 때의 말 → 매일 쓰는 가벼운 인사로
    { ja: 'もしもし。', kana: 'もしもし', ro: 'Moshi moshi.', en: 'Hello? — on the phone.', sit: 'Answering or starting a phone call.', alts: [] },
    { ja: 'すみません！', kana: 'すみません', ro: 'Sumimasen!', en: "Excuse me! — to get a server's attention.", sit: 'Calling a server at a restaurant.', alts: [] },
  ];
  /* 226단계: Basic Expressions 중국어판 (한국어·일본어판과 같은 그림 · 같은 순서) · keys = 글자마다 병음 녹음 (null = 경성: 기기 음성) */
  const ZH_BE_RAW = [
    { zh: '你好。', py: 'Nǐ hǎo.', keys: ['ni3', 'hao3'], en: 'Hello.', sit: 'When you meet someone.' },
    { zh: '很高兴认识你。', py: 'Hěn gāoxìng rènshi nǐ.', keys: ['hen3', 'gao1', 'xing4', 'ren4', 'shi2', 'ni3'], en: 'Nice to meet you.', sit: 'When you meet someone for the first time.' },
    { zh: '你最近好吗？', py: 'Nǐ zuìjìn hǎo ma?', keys: ['ni3', 'zui4', 'jin4', 'hao3', null], en: 'How have you been?', sit: 'Asking someone you know how they are.' },
    { zh: '谢谢。', py: 'Xièxie.', keys: ['xie4', 'xie4'], en: 'Thank you.', sit: 'When someone helps you.' },
    { zh: '不客气。', py: 'Bú kèqi.', keys: ['bu2', 'ke4', 'qi4'], en: "You're welcome.", sit: 'Answering “Thank you.”' },
    { zh: '对不起。', py: 'Duìbuqǐ.', keys: ['dui4', 'bu4', 'qi3'], en: "I'm sorry.", sit: 'After you make a mistake.' },
    { zh: '打扰一下。', py: 'Dǎrǎo yíxià.', keys: ['da3', 'rao3', 'yi2', 'xia4'], en: 'Excuse me.', sit: 'Passing by someone, or entering a room.' },
    { zh: '慢走。', py: 'Màn zǒu.', keys: ['man4', 'zou3'], en: 'Take care. — said to someone leaving.', sit: 'You stay. The other person leaves.' },
    { zh: '再见。', py: 'Zàijiàn.', keys: ['zai4', 'jian4'], en: 'See you. — said by the person leaving.', sit: 'You leave. The other person stays.' },
    { zh: '喂？', py: 'Wéi?', keys: ['wei2'], en: 'Hello? — on the phone.', sit: 'Answering or starting a phone call.' },
    { zh: '服务员！', py: 'Fúwùyuán!', keys: ['fu2', 'wu4', 'yuan2'], en: "Excuse me! — to get a server's attention.", sit: 'Calling a server at a restaurant.' },
  ];
  let ZH_BE_C = null;
  const ZB = () => ZH_BE_C || (ZH_BE_C = ZH_BE_RAW.map((x, i) => Object.assign(x, { img: BASIC_EXP[i].img, wh: BASIC_EXP[i].wh })));
  let JA_BE_C = null;
  const JB = () => JA_BE_C || (JA_BE_C = JA_BE_RAW.map((x, i) => { const p = (x.ja.match(/[。！？!?]+$/) || [''])[0], kanji = x.ja;      // 148단계: 한자 없이 가나로만 보임 (한자로 알아들어도 맞음)
    return Object.assign(x, { img: BASIC_EXP[i].img, wh: BASIC_EXP[i].wh, kanji, ja: (x.kana || kanji.replace(/[。！？!?]+$/, '')) + p, alts: [...new Set([...(x.alts || []), kanji])] }); }));      // 그림은 한국어판과 같은 것 (불러온 뒤에 채움)

  const Ja = (() => {
    const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
    /* 160단계: '일본어 음성 없음' 안내는 기기 음성 목록을 보고 띄우지 않음 (목록에 일본어가 없어도 소리가 나는 폰이 많음)
       → 일본어 소리를 실제로 내 보았는데 시작도 못 했을 때만 띄움. 한 번이라도 소리가 나면 그 기기에서는 다시 안 띄움 */
    let jaFail = false;
    const say = (t, key, on) => { let st = false;
      const p = AudioHub.say({ text: t, lang: 'ja', key, onstart: (d) => { st = true; voiceOk(); if (on) on(d); } });
      Promise.resolve(p).then((r) => { if (st || r === 'cut' || !(r === true || r === false)) return; try { if (AudioHub.cfg && AudioHub.cfg.voiceVol * AudioHub.cfg.master <= 0) return; } catch (e) { /* 무시 */ } if (document.visibilityState === 'hidden') return; voiceFail(); });
      return p; };      // 147단계: 일본어 소리가 실제로 나면 '음성 없음' 안내를 지움
    const kv = { get: (k) => { try { return Pet.kv.get('ja:' + k); } catch (e) { return null; } }, set: (k, v) => { try { Pet.kv.set('ja:' + k, v); } catch (e) { /* 무시 */ } } };
    const once = (id, why) => { if (kv.get('c:' + id)) return false; kv.set('c:' + id, '1'); try { Pet.judge('ja-sec:' + id, 'bonus', 'ja-lesson', why, 10); } catch (e) { /* 무시 */ } return true; };
    const done = (id) => !!kv.get('c:' + id);
    /* 147단계: 일본어 음성 안내 — 기기 음성 목록은 늦게 오거나(안드로이드) 설치 뒤 바로 바뀌지 않음.
       목록에 일본어가 보이거나 일본어 소리가 한 번 나면 그 기기에서는 다시 안 띄움. 목록을 아직 못 받았으면 안 띄움 */
    const voiceOk = () => { jaFail = false; try { if (!Pet.kv.get('ja:voice')) Pet.kv.set('ja:voice', '1'); } catch (e) { /* 무시 */ } document.querySelectorAll('.ja-note').forEach((n) => { n.hidden = true; }); };
    const played = () => { try { return !!Pet.kv.get('ja:voice'); } catch (e) { return false; } };
    const FAIL_TX = 'Japanese sounds are not playing on this device. To add a Japanese voice — iPhone: Settings → Accessibility → Spoken Content → Voices → Japanese. Android: Settings → Text-to-speech → Speech Services by Google → install Japanese.';
    /* 160단계: 안내는 ×로 닫으면 그 기기에서는 다시 안 뜸 */
    const noteOff = () => { try { return !!Pet.kv.get('ja:noteOff'); } catch (e) { return false; } };
    const fillNote = (n, tx) => { n.innerHTML = `<span>${tx}</span><button type="button" class="ja-nx" aria-label="Close">×</button>`; n.hidden = false;
      n.querySelector('.ja-nx').onclick = () => { try { Pet.kv.set('ja:noteOff', '1'); } catch (e) { /* 무시 */ } document.querySelectorAll('.ja-note').forEach((x) => { x.hidden = true; }); }; };
    function voiceFail() { if (played() || noteOff()) return; jaFail = true; document.querySelectorAll('.ja-note').forEach((n) => fillNote(n, FAIL_TX)); }
    const voiceNote = (box) => {
      const n = h('p', 'ja-note'); n.hidden = true; box.appendChild(n);
      if (noteOff()) return;
      if (!('speechSynthesis' in window)) { fillNote(n, 'This browser cannot play Japanese sounds.'); return; }
      if (jaFail && !played()) fillNote(n, FAIL_TX);
    };
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    /* ── 공부 첫 화면: Korean / Japanese ── */
    const LangPick = {
      id: 'lang',
      mount(v) {
        Shell.title(APP_NAME); Shell.back(() => openMe()); Sound.song('calm');
        v.classList.add('scroll');
        const last = kv.get('lang') || 'ko';
        const wrap = h('section', 'ja-lang', `
          <button class="tile-card ja-lc ko${last === 'ko' ? ' last' : ''}" type="button" data-l="ko"><span class="ja-flag" lang="ko">한</span><span class="tx"><b>Korean</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card ja-lc ja${last === 'ja' ? ' last' : ''}" type="button" data-l="ja"><span class="ja-flag" lang="ja">あ</span><span class="tx"><b>Japanese</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card ja-lc zh${last === 'zh' ? ' last' : ''}" type="button" data-l="zh"><span class="ja-flag" lang="zh-CN">中</span><span class="tx"><b>Chinese</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card ja-lc en${last === 'en' ? ' last' : ''}" type="button" data-l="en"><span class="ja-flag" lang="en">A</span><span class="tx"><b>English</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card ja-lc ex${last === 'ex' ? ' last' : ''}" type="button" data-l="ex"><span class="ja-flag" aria-hidden="true">${Toeic.IC.exam}</span><span class="tx"><b>Exam</b></span><span class="go">${ICON.go}</span></button>`);      // 247단계: English (Today's Reading) · 307단계: Exam (노무사 · 토익)
        wrap.querySelectorAll('.ja-lc').forEach((b) => b.addEventListener('click', () => { Sound.tap(); kv.set('lang', b.dataset.l); Shell.go(b.dataset.l === 'ex' ? Toeic.Exams : b.dataset.l === 'en' ? En.Home : b.dataset.l === 'zh' ? pinyinCourse().hub : b.dataset.l === 'ja' ? JaHub : Hub); }));
        v.appendChild(wrap);
        this.off = typeof hubFoot === 'function' ? hubFoot(wrap) : null;      // 262단계: 7-Day Streak은 언어 고르기 아래에만
      },
      unmount() { if (this.off) this.off(); this.off = null; },
    };
    const JaHub = {
      id: 'ja-hub',
      mount(v) {
        Shell.title('Japanese'); Shell.back(() => Shell.go(LangPick)); Sound.song('calm');
        v.classList.add('scroll');
        const wrap = h('section', 'hub ja-hub', `<button class="tile-card hub-card ja-let" type="button"><span class="hb-big" lang="ja">かな</span><span class="tx"><b>Japanese Letters</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card hub-card ja-be" type="button"><span class="hb-big" lang="ja">表現</span><span class="tx"><b>Basic Expressions</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card hub-card vocab ja-voc" type="button"><span class="hb-big" lang="ja">単語</span><span class="tx"><b>Vocabulary</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card hub-card rd ja-read" type="button"><span class="hb-big" lang="ja">読解</span><span class="tx"><b>Reading</b></span><span class="go">${ICON.go}</span></button>`);      // 170단계: 한국어 홈의 Vocabulary와 같은 버튼
        voiceNote(wrap);
        wrap.querySelector('.ja-be').addEventListener('click', () => { Sound.tap(); Shell.go(JaBEMenu); });
        wrap.querySelector('.ja-let').addEventListener('click', () => { Sound.tap(); Shell.go(JaLetters); });
        wrap.querySelector('.ja-voc').addEventListener('click', () => { Sound.tap(); Shell.go(JV.Topics); });
        wrap.querySelector('.ja-read').addEventListener('click', () => { Sound.tap(); Shell.go(Jlpt.Levels); });      // 258단계: JLPT N5~N1 읽기
        this.off = hubFoot(wrap, true);      // 229단계: 세 언어 같은 아래쪽 (7-Day Streak · 버전)
        v.appendChild(wrap);
      },
      unmount() { if (this.off) this.off(); this.off = null; },
    };

    /* ── Japanese Letters: 위 = ひらがな, 아래 = カタカナ ── */
    const ACTS = [['listen', 'Listen & Choose', 'Hear a sound and pick the letter.'], ['write', 'Write', 'Follow the stroke order.']];
    const rowDone = (sc, r) => !!kv.get('r:' + sc.id + ':' + r);      // 145단계: 행마다 다 배웠는지
    const rowName = (sc, r) => JA_ROWS[r][sc.col][0] + '行';
    const ACT_IC = { cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M9 9h6M9 13h4"/></svg>', listen: SPK, write: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/></svg>' };
    const JaLetters = {
      id: 'ja-letters',
      mount(v, o) {
        Shell.title('Japanese Letters'); Shell.back(() => Shell.go(JaHub)); Sound.song('calm');
        v.classList.add('scroll');
        const sec = (sc) => `<section class="ja-sc ${sc.id}" id="ja-sc-${sc.id}"><h2 class="h-title">${sc.name}</h2>
          <div class="ja-toc">${JA_ROWS.map((r, i) => { const ok = rowDone(sc, i); return `<button class="ja-rw${ok ? ' done' : ''}" type="button" data-s="${sc.id}" data-r="${i}" aria-label="${rowName(sc, i)}: ${[...r[sc.col]].join(' ')}${ok ? ', done' : ''}"><b lang="ja">${rowName(sc, i)}</b><span lang="ja">${[...r[sc.col]].join(' ')}</span>${ok ? '<i class="ja-ok" aria-hidden="true">✓</i>' : ''}</button>`; }).join('')}</div>
          <div class="ja-acts">${ACTS.map(([id, t]) => `<button class="tile-card ja-act" type="button" data-s="${sc.id}" data-a="${id}"><span class="ja-aic">${ACT_IC[id]}</span><span class="tx"><b>${t}</b></span>${done(sc.id + ':' + id) ? '<span class="ja-ok" aria-label="Done">✓</span>' : ''}</button>`).join('')}</div></section>`;
        const wrap = h('section', 'ja-let-list', sec(JA_SCRIPTS.hira) + sec(JA_SCRIPTS.kata) + '<p class="ja-credit">Stroke order data: KanjiVG by Ulrich Apel (CC BY-SA 3.0)</p>');
        voiceNote(wrap);
        wrap.querySelectorAll('.ja-act').forEach((b) => b.addEventListener('click', () => { Sound.tap(); const sc = JA_SCRIPTS[b.dataset.s]; Shell.go({ listen: JaListen, write: JaWrite }[b.dataset.a], sc); }));
        wrap.querySelectorAll('.ja-rw').forEach((b) => b.addEventListener('click', () => { Sound.tap(); Shell.go(JaCards, { sc: JA_SCRIPTS[b.dataset.s], r: +b.dataset.r }); }));
        v.appendChild(wrap);
        if (o && o.to === 'kata') requestAnimationFrame(() => { const el = wrap.querySelector('#ja-sc-kata'); if (el) el.scrollIntoView({ block: 'start' }); });
      },
    };

    /* 위·아래로 밀어 넘기는 카드 묶음 (글자 카드 · 표현 카드가 같이 씀) */
    /* 154단계: 끝까지 들었거나, 80% 넘게 들은 뒤 넘겼으면 '들음' (소리 길이: 녹음은 실제 길이, 기기 음성은 글자 수로 어림) */
    const estSec = (t, lang) => { const n = [...String(t)].filter((c) => /[\u3040-\u30ff\uac00-\ud7a3\u3400-\u9fffa-z]/i.test(c)).length; return Math.max(0.45, (lang === 'ja' ? 0.13 : lang === 'zh' ? 0.3 : 0.2) * n + 0.3); };
    function listen(fn, text, lang, onHeard) {      // fn(on) = 소리 시작 (on(dur)은 소리가 시작될 때) → onHeard()는 많아야 한 번
      let t0 = 0, dur = 0, left = 0, paid = false;
      const pay = () => { if (paid) return; paid = true; onHeard(); };
      Promise.resolve(fn((d) => { t0 = performance.now(); dur = d > 0 ? d : estSec(text, lang); })).then((ok) => {
        if (ok === true) { pay(); return; }
        if (t0 && ((left || performance.now()) - t0) / 1000 >= 0.8 * (dur || estSec(text, lang))) pay();
      });
      return { leave() { if (!left) left = performance.now(); } };
    }
    function Pager(stage, n, render, onEnd, onFwd) {      // 146단계: 끝에서 멈추지 않음 — 마지막 다음은 첫 카드 + "Start again" (onEnd = 한 바퀴 끝) · 160단계: onFwd(i) = 카드 i를 위로 넘김
      let i = 0, busy = false, y0 = null, t0 = 0, againT = 0;
      const again = () => {
        let el = stage.parentElement.querySelector('.sw-again');
        if (!el) { el = h('div', 'sw-again', '<span class="sw-spark" aria-hidden="true">✦</span><b>Start again</b>'); el.setAttribute('role', 'status'); stage.parentElement.appendChild(el); }
        const busy = () => { try { return typeof Cheer !== 'undefined' && Cheer.busy && Cheer.busy(); } catch (e) { return false; } };
        let tries = 0; const go = () => { if (!el.isConnected) return; if (busy() && tries++ < 20) { setTimeout(go, 160); return; }      // 154단계: 펫 응원이 지나간 뒤에 (겹치지 않게)
          try { Sound.cheerTwinkle(); } catch (e) { /* 무시 */ }
          el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(againT); againT = setTimeout(() => el.classList.remove('on'), 1500); };
        go();
        window.__swAgain = (window.__swAgain || 0) + 1;
      };
      const show = (k, dir) => {
        if (busy || k < 0) return;
        if (onFwd && dir > 0 && stage.querySelector('.ja-pg.cur')) { try { onFwd(i); } catch (e) { /* 무시 */ } }
        if (k >= n) { if (busy) return; let held = false; try { held = !!onEnd(); } catch (e) { /* 무시 */ } k = 0; if (!held) again(); }
        if (dir) { const uh = stage.parentElement.querySelector('.up-hint'); if (uh) uh.classList.add('gone'); }      // 229단계: 한 번 넘기면 'Swipe' 표시는 사라짐
        const old = stage.querySelector('.ja-pg.cur'), pg = h('div', 'ja-pg cur'); render(pg, k);
        if (old && dir) { busy = true; pg.style.transform = `translateY(${dir > 0 ? 100 : -100}%)`; stage.appendChild(pg); void pg.offsetWidth; pg.style.transform = ''; old.classList.remove('cur'); old.style.transform = `translateY(${dir > 0 ? -100 : 100}%)`; old.style.opacity = '.3'; setTimeout(() => { old.remove(); busy = false; }, 400); }
        else { if (old) old.remove(); stage.appendChild(pg); }
        i = k;
      };
      stage.addEventListener('pointerdown', (e) => { y0 = e.clientY; t0 = Date.now(); });
      stage.addEventListener('pointerup', (e) => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; const v2 = Math.abs(dy) / Math.max(1, Date.now() - t0); if (dy < -60 || (dy < -25 && v2 > 0.5)) show(i + 1, 1); else if (dy > 60 || (dy > 25 && v2 > 0.5)) show(i - 1, -1); });
      stage.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) < 30 || busy) return; show(i + (e.deltaY > 0 ? 1 : -1), e.deltaY > 0 ? 1 : -1); }, { passive: true });
      return { show, get i() { return i; }, next: () => show(i + 1, 1), prev: () => show(i - 1, -1) };
    }
    /* ── 글자 카드 ── */
    const JaCards = (() => {
      let L, P;
      function mount(v, o) {
        const sc = o.sc || o, r = Math.max(0, Math.min(JA_ROWS.length - 1, +(o.r || 0)));
        L = Life(); const ks = jaKana(sc).filter((x) => JA_ROWS[r][sc.col].includes(x.k)), heard = new Set();
        Shell.title(sc.name + ' · ' + rowName(sc, r)); Shell.back(() => Shell.go(JaLetters, { to: sc.id })); Sound.song('calm');
        v.classList.remove('scroll');
        v.innerHTML = `<section class="ja-cards"><div class="ip-top"><span class="ip-ch" lang="ja">${rowName(sc, r)}</span><span class="ip-bar"><i></i></span><span class="ip-n"></span></div><div class="ja-stage"></div><p class="ja-swipe"><span class="up-hint" aria-hidden="true"><span class="up-chev"></span><b>Swipe</b></span></p></section>`;
        const root = v.firstElementChild, stage = root.querySelector('.ja-stage');
        const pass = new Set(); let curK = 0, lis = null;
        /* 205단계: 소리를 90% 이상 들은 카드만 셈 (끝나기 조금 전에 넘겨도 됨) — 소리를 안 듣고 빨리 넘기기만 해서 코인을 모으지 못하게 */
        const SND = {}, HEARD = 0.8;      // 229단계: 모든 카드 공부 = 소리 80%
        const play = (x, k) => { AudioHub.voiceReset(); heard.add(k); const t = SND[k] = { at: 0, dur: 0.7, done: false };
          Promise.resolve(say(x.k, 'jk:' + sc.id + ':' + x.k + ':' + Date.now().toString(36), (d) => { t.at = performance.now(); if (d > 0) t.dur = d; })).then((r) => { if (r === true) t.done = true; }); };
        const enough = (k) => { const t = SND[k]; return !!t && (t.done || (t.at > 0 && (performance.now() - t.at) / 1000 >= t.dur * HEARD)); };
        window.__kanaHeard = (k) => enough(k);      // 확인용
        /* 160단계: 히라가나·가타카나 카드는 위로 넘긴 카드 3장마다 +1 — 한 바퀴에 카드마다 한 번 세고, 하루 2바퀴까지 (날이 바뀌면 다시) */
        let capSaid = false;
        const fwd = (k) => { const x = ks[k]; if (!x || !L || !L.alive || !enough(k)) return; const r2 = payCard('ja-' + sc.id, x.k, pass, { app: 'ja', game: 'ja-cards', why: 'Japanese · ' + sc.name + ' Cards' }, KANA_DAY, 3);
          };
        P = Pager(stage, ks.length, (pg, k) => {
          const x = ks[k]; if (curK !== k && lis) lis.leave(); curK = k;
          pg.innerHTML = `<button class="ja-card" type="button" aria-label="Listen: ${x.ro}"><span class="ja-big" lang="ja">${x.k}</span><span class="ja-ro">${x.ro}</span>
            <span class="ja-spk" aria-hidden="true">${SPK}</span></button>`;
          pg.querySelector('.ja-card').addEventListener('click', () => play(x, k));
          root.querySelector('.ip-bar i').style.width = ((k + 1) / ks.length * 100) + '%'; root.querySelector('.ip-n').textContent = `${k + 1}/${ks.length}`;
          L.later(() => play(x, k), 350);
        }, () => {
          const first = !rowDone(sc, r); kv.set('r:' + sc.id + ':' + r, '1');      // 한 바퀴 → 목차에 체크
          showNext(first); pass.clear(); heard.clear();
          return false;
        }, fwd);
        /* 다음 행 버튼: 이 행을 한 바퀴 다 보면(또는 이미 끝낸 행이면) 카드 아래에 */
        const nx = r + 1 < JA_ROWS.length ? r + 1 : -1, foot = root.querySelector('.ja-swipe');
        const showNext = (fresh) => {
          if (root.querySelector('.ja-nextrow')) return;
          const btn = h('button', 'cta ja-nextrow' + (fresh ? ' pop' : ''), nx >= 0 ? `Next: <span lang="ja">${rowName(sc, nx)}</span>` : 'Listen & Choose'); btn.type = 'button';
          btn.addEventListener('click', () => { Sound.tap(); if (nx >= 0) Shell.go(screen, { sc, r: nx }); else Shell.go(JaListen, sc); });
          foot.after(btn);
        };
        if (rowDone(sc, r)) showNext(false);
        P.show(0, 0);
      }
      const screen = { id: 'ja-cards', mount, unmount() { if (L) L.end(); AudioHub.voiceReset(); } };
      return screen;
    })();
    /* ── 듣고 고르기 (10문제 · 보기 4개) ── */
    const JaListen = (function sharedListening() {
      let life, attempt, activity;
      function kanaRound(sc) {
        const all = jaKana(sc);
        return {
          game:'ja-listen', title:'Listen & Choose', label:sc.jp,
          questions:() => shuffle(all.slice()).slice(0,10).map(x => {
            const near = all.filter(y => y.k !== x.k && (y.row === x.row || y.ro.slice(-1) === x.ro.slice(-1)));
            const pool = shuffle(near.slice()).slice(0,3);
            pool.push(...shuffle(all.filter(y=>y.k !== x.k && !pool.includes(y))).slice(0,3-pool.length));
            return {key:x.k, answer:x.k, options:shuffle([x,...pool]).map(y=>y.k), detail:x.k+' = '+x.ro};
          }),
          why:'Japanese · '+sc.name+' Listen & Choose', play:(key,id)=>say(key,id), stop:()=>AudioHub.voiceReset(),
          wrong:b=>`That is ${b} (${all.find(y=>y.k===b).ro}). Listen again!`,
          finish:()=>{ kv.set('c:'+sc.id+':listen','1'); Pet.gameDone('ja-done:listen:'+Date.now().toString(36),'ja-listen'); },
          back:()=>Shell.go(JaLetters), toMenu:()=>Shell.go(JaLetters)
        };
      }
      function mount(view, sc) {
        const zh = !!sc.practice, a = activity = sc.practice || kanaRound(sc), qs = a.questions(), L = life = Life();
        const result = {ok:0}; let index = 0, serial = 0;
        if (zh) view.dataset.pinyinGame = a.game;
        Shell.title(a.title); Shell.back(a.back); Sound.song('calm'); view.classList.add('scroll');
        view.innerHTML = `<section class="ja-ls${zh ? ' py-quiz' : ''}"><div class="ip-top"><span class="ip-ch"${zh ? '' : ' lang="ja"'}>${a.label}</span><span class="ip-bar"><i></i></span><span class="ip-n"></span></div>
          <button class="ja-play" type="button" aria-label="Listen again">${SPK}<span>Listen</span></button><p class="py-prompt" hidden></p><div class="ja-opts"></div><p class="ja-msg" aria-live="polite"></p><div class="ja-done" hidden></div></section>`;
        const root = view.firstElementChild, options = root.querySelector('.ja-opts'), msg = root.querySelector('.ja-msg'), prompt = root.querySelector('.py-prompt'), speaker = root.querySelector('.ja-play');
        const bar = root.querySelector('.ip-bar i'), progress = root.querySelector('.ip-n');
        function ask() {
          if (attempt) attempt.close();
          const question = qs[index]; let tried = false, answered = false, heard = !zh;
          const number = index;
          attempt = Attempt.make({app:zh?'zh':'ja', game:a.game, cid:a.game+':'+(sc.id||'pinyin')+':'+question.key, timer:false, kind:'choice', why:a.why||'Chinese · '+a.title});
          prompt.textContent = question.prompt || ''; prompt.hidden = !question.prompt;
          options.innerHTML = question.options.map(t=>`<button class="ja-o${a.renderOption?' py-word-option':''}" type="button" lang="${zh?'zh-Latn':'ja'}" data-k="${t}"${zh?' disabled':''}>${a.renderOption?a.renderOption(t):t}</button>`).join('');
          msg.textContent = ''; msg.className = 'ja-msg';
          bar.style.width = index/qs.length*100+'%'; progress.textContent = (index+1)+'/'+qs.length;
          async function listen() {
            if (answered) return;
            const seq = ++serial;
            a.stop();
            const ok = await a.play(question.key,(zh?'py':'jl')+':'+index+':'+seq);
            if (!L.alive || answered || index!==number || seq!==serial || !zh || ok==='cut') return;
            if (ok===true && !heard) { heard=true; options.querySelectorAll('button').forEach(b=>b.disabled=false); msg.textContent=''; }
            if (ok===false && !heard) msg.textContent='Audio unavailable. Tap Listen to retry.';
          }
          speaker.onclick = listen;
          options.querySelectorAll('button').forEach(b=>b.onclick=()=>{
            if (b.disabled || answered || !heard) return;
            if (b.dataset.k === question.answer) {
              answered = true; b.classList.add('right');
              options.querySelectorAll('button').forEach(other=>other.disabled=true);
              if (!tried) result.ok++;
              attempt.right(); Sound.success(); msg.textContent=question.detail; msg.className='ja-msg ok';
              L.later(()=>{ index++; if (index===qs.length) end(); else ask(); },1100);
            } else {
              tried=true; b.classList.add('wrong'); b.disabled=true; attempt.wrong();
              Sound.pop ? Sound.pop() : Sound.tap();
              msg.textContent = a.wrong ? a.wrong(b.dataset.k) : 'Try again'; msg.className='ja-msg no'; listen();
            }
          });
          const cue=serial; L.later(()=>{ if (cue===serial) listen(); },index===0?300:250);
        }
        function end() {
          if (attempt) attempt.close();
          options.innerHTML=''; msg.textContent=''; speaker.hidden=true; prompt.hidden=true; bar.style.width='100%';
          const d=root.querySelector('.ja-done'); d.hidden=false;
          d.innerHTML=`<h2>Done!</h2><p class="fin-sum">${result.ok} of ${qs.length} right on the first try</p><div class="btns"><button class="cta" type="button" data-a="a">Play Again</button><button class="ghost" type="button" data-a="b">Back</button></div>`;
          d.querySelector('[data-a="a"]').onclick=()=>Shell.go(zh ? zhListening : screen,sc);
          d.querySelector('[data-a="b"]').onclick=a.toMenu;
          a.finish(); CoinFx.attach(d,d.querySelector('.btns'),result); CoinFx.fanfare();
        }
        ask();
      }
      function unmount() { if (life) life.end(); if (attempt) attempt.close(); attempt=null; if (activity) activity.stop(); }
      const screen={id:'ja-listen',mount,unmount};
      return screen;
})();
    /* ── 쓰기: 획순 보여 주기 → 한 획씩 따라 쓰기 (시작점 · 끝점 · 길을 따라갔는지) ── */
    const JaWrite = (() => {
      let L, G;
      const NS = 'http://www.w3.org/2000/svg';
      function mount(v, sc) {
        L = Life(); const ks = jaKana(sc), start = Math.max(0, Math.min(ks.length - 1, +(kv.get('w:' + sc.id) || 0)));
        G = { i: start, ks, sc, A: null };
        Shell.title('Write ' + sc.name); Shell.back(() => Shell.go(JaLetters)); Sound.song('calm');
        v.classList.add('scroll');
        v.innerHTML = `<section class="ja-wr"><div class="ja-rows" role="tablist">${JA_ROWS.map((r, i) => `<button class="ja-row" type="button" data-i="${i}" lang="ja">${r[sc.col][0]}</button>`).join('')}</div>
          <div class="ja-wtop"><span class="ja-wk" lang="ja"></span><span class="ja-wro"></span><button class="icon-btn ja-wspk" type="button" aria-label="Listen">${SPK}</button></div>
          <div class="ja-pad"><svg viewBox="0 0 109 109" aria-label="Writing area"><g class="ja-grid"><rect x="1" y="1" width="107" height="107" rx="10"/><path d="M54.5 4v101M4 54.5h101"/></g><g class="ja-guide"></g><g class="ja-good"></g><g class="ja-demo"></g><path class="ja-ink" d=""/></svg></div>
          <p class="ja-wmsg" aria-live="polite"></p>
          <div class="ja-wbtns"><button class="ghost ja-show" type="button">Show the order</button><button class="ghost ja-skip" type="button">Next letter</button></div></section>`;
        const root = v.firstElementChild, svg = root.querySelector('.ja-pad svg');
        G.root = root; G.svg = svg;
        root.querySelectorAll('.ja-row').forEach((b) => b.addEventListener('click', () => { Sound.tap(); const r = JA_ROWS[+b.dataset.i][sc.col][0]; letter(ks.findIndex((x) => x.k === r)); }));
        root.querySelector('.ja-wspk').addEventListener('click', () => { AudioHub.voiceReset(); say(ks[G.i].k, 'jw:' + G.i); });
        root.querySelector('.ja-show').addEventListener('click', () => { Sound.tap(); demo(); });
        root.querySelector('.ja-skip').addEventListener('click', () => { Sound.tap(); letter((G.i + 1) % ks.length); });
        pad(svg);
        letter(start);
      }
      function letter(i) {
        if (G.A) G.A.close();
        G.i = i; G.s = 0; kv.set('w:' + G.sc.id, String(i));
        const x = G.ks[i], st = (JA_STROKES[x.k] || []);
        G.st = st; G.A = Attempt.make({ app: 'ja', game: 'ja-write', cid: 'ja-write:' + x.k, timer: false, kind: 'build', why: 'Japanese · Write ' + G.sc.name });
        G.wrong = 0;
        const r = G.root; r.querySelector('.ja-wk').textContent = x.k; r.querySelector('.ja-wro').textContent = x.ro;
        r.querySelectorAll('.ja-row').forEach((b) => b.classList.toggle('on', JA_ROWS[+b.dataset.i][G.sc.col].includes(x.k)));
        const g = r.querySelector('.ja-guide'), good = r.querySelector('.ja-good');
        g.innerHTML = st.map((d) => `<path d="${d}"/>`).join(''); good.innerHTML = '';
        G.samples = [...g.querySelectorAll('path')].map((p) => { const n = Math.max(12, Math.round(p.getTotalLength() / 3)), L2 = p.getTotalLength(); return Array.from({ length: n + 1 }, (_, k) => { const q = p.getPointAtLength(L2 * k / n); return [q.x, q.y]; }); });
        msg(`Stroke 1 of ${st.length}`);
        L.later(() => { say(x.k, 'jw:' + i); demo(); }, 250);
      }
      const msg = (t, k) => { const m = G.root.querySelector('.ja-wmsg'); m.textContent = t; m.className = 'ja-wmsg' + (k ? ' ' + k : ''); };
      function demo() {                                              // 획순: 한 획씩 그려 보임
        const d = G.root.querySelector('.ja-demo'); d.innerHTML = '';
        G.st.forEach((p, k) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', p); d.appendChild(e); const len = e.getTotalLength(); e.style.strokeDasharray = len; e.style.strokeDashoffset = len;
          e.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 520, delay: k * 620, fill: 'forwards', easing: 'ease-in-out' }); });
        L.later(() => { if (G && d.isConnected) d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).onfinish = () => { d.innerHTML = ''; d.getAnimations().forEach((a) => a.cancel()); }; }, G.st.length * 620 + 700);
      }
      function pad(svg) {
        const ink = svg.querySelector('.ja-ink'); let pts = null;
        const pt = (e) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 109, (e.clientY - r.top) / r.height * 109]; };
        svg.addEventListener('pointerdown', (e) => { if (!G || G.s >= G.st.length) return; e.preventDefault(); pts = [pt(e)]; ink.setAttribute('d', ''); try { svg.setPointerCapture(e.pointerId); } catch (err) { /* 일부 기기 */ } });
        svg.addEventListener('pointermove', (e) => { if (!pts) return; e.preventDefault(); const p = pt(e), l = pts[pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 1.2) return; pts.push(p); ink.setAttribute('d', 'M' + pts.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')); });
        const up = () => { if (!pts) return; const p = pts; pts = null; judge(p); ink.setAttribute('d', ''); };
        svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', () => { pts = null; ink.setAttribute('d', ''); });
        svg.style.touchAction = 'none';
      }
      function judge(p) {
        const S2 = G.samples[G.s]; if (!S2 || p.length < 2) return;
        const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
        const plen = p.reduce((s, q, k) => s + (k ? d(q, p[k - 1]) : 0), 0), slen = S2.reduce((s, q, k) => s + (k ? d(q, S2[k - 1]) : 0), 0);
        const near = S2.filter((q) => p.some((u) => d(u, q) < 13)).length / S2.length, off = p.filter((u) => !S2.some((q) => d(u, q) < 15)).length / p.length;
        const okStart = d(p[0], S2[0]) < 24, okEnd = d(p[p.length - 1], S2[S2.length - 1]) < 26 || (slen < 18 && plen < 30), dotty = slen < 14;
        const ok = (dotty ? d(p[0], S2[0]) < 20 : okStart && okEnd && near >= 0.62 && off <= 0.4) && plen < slen * 2.6 + 20;
        if (ok) {
          const g = G.root.querySelector('.ja-good'), e = document.createElementNS(NS, 'path'); e.setAttribute('d', G.st[G.s]); g.appendChild(e);
          G.s++; Sound.tap();
          if (G.s >= G.st.length) {
            try { if (!G.wrong) G.A.right(); } catch (err) { /* 무시 */ }
            Sound.success(); msg('Great writing!', 'ok'); AudioHub.voiceReset(); say(G.ks[G.i].k, 'jw:' + G.i + ':ok');
            g.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 400 });
            if (G.i === G.ks.length - 1) kv.set('c:' + G.sc.id + ':write', '1');
            const my = G.i; L.later(() => { if (G && G.i === my) letter((my + 1) % G.ks.length); }, 1400);
          } else msg(`Stroke ${G.s + 1} of ${G.st.length}`);
        } else {
          G.wrong++; Sound.pop ? Sound.pop() : Sound.tap();
          msg(!okStart ? 'Start at the beginning of the stroke (watch the order).' : 'Follow the gray line, then try again.', 'no');
          const gp = G.root.querySelectorAll('.ja-guide path')[G.s]; if (gp) { gp.classList.remove('hint'); void gp.getBoundingClientRect(); gp.classList.add('hint'); }
          if (G.wrong === 3) demo();
        }
      }
      return { id: 'ja-write', mount, unmount() { if (L) L.end(); if (G && G.A) G.A.close(); G = null; AudioHub.voiceReset(); } };
    })();

    /* ── Basic Expressions (일본어) ── */
    const JaBEMenu = {
      id: 'ja-be',
      mount(v) {
        Shell.title('Basic Expressions'); Shell.back(() => Shell.go(JaHub)); Sound.song('calm');
        v.classList.add('scroll');
        const demo = `<span class="be-mdemo" aria-hidden="true"><img src="${JB()[0].img}" alt=""><b lang="ja">こんにちは</b></span>`;
        const wrap = h('section', 'modes be-menu', `<h2 class="h-title">Learn</h2>
          <button class="tile-card mode be-mode" type="button"><span class="ic" aria-hidden="true">${demo}</span><span class="tx"><b>Learn Expressions</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card mode ty-mode" type="button"><span class="ic" aria-hidden="true">${Swipe.TY_IC}</span><span class="tx"><b>Test Yourself</b></span><span class="go">${ICON.go}</span></button>
          <h2 class="h-title">Games</h2><div class="ggrid">${GameArt.card('jbematch', { status: done('be:match') ? 2 : 0, attrs: 'data-game="match"' })}${GameArt.card('jbesay', { status: done('be:say') ? 2 : 0, attrs: 'data-game="say"' })}</div>`);
        voiceNote(wrap);
        wrap.querySelector('.be-mode').addEventListener('click', () => { Sound.tap(); Shell.go(JaBELearn); });
        wrap.querySelector('.ty-mode').addEventListener('click', () => { Sound.tap(); Shell.go(JaBETest); });      // 231단계
        wrap.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => {
          Sound.tap();
          if (c.dataset.game === 'match') Shell.go(JaMatch);
          else Shell.go(BeSay, { id: 'ja-basic', lang: 'ja', words: JB().map((x) => ({ ko: x.ja, ja: x.ja, kana: x.kana, alts: x.alts, en: x.en, img: x.img })), app: 'ja', game: 'ja-say', why: 'Japanese Basic Expressions Say the Word', exit: () => { kv.set('c:be:say', '1'); Shell.go(JaBEMenu); } });
        }));
        v.appendChild(wrap); GameArt.watch(wrap.querySelector('.ggrid'));
      },
    };
    /* ── 226단계: Basic Expressions (중국어) — 일본어와 같은 구조 · 같은 코인 ── */
    const ZhBEMenu = {
      id: 'zh-be',
      mount(v) {
        Shell.title('Basic Expressions'); Shell.back(() => Shell.go(pinyinCourse().hub)); Sound.song('calm');
        v.classList.add('scroll');
        const demo = `<span class="be-mdemo" aria-hidden="true"><img src="${ZB()[0].img}" alt=""><b lang="zh-CN">你好</b></span>`;
        const wrap = h('section', 'modes be-menu', `<h2 class="h-title">Learn</h2>
          <button class="tile-card mode be-mode" type="button"><span class="ic" aria-hidden="true">${demo}</span><span class="tx"><b>Learn Expressions</b></span><span class="go">${ICON.go}</span></button>
          <button class="tile-card mode ty-mode" type="button"><span class="ic" aria-hidden="true">${Swipe.TY_IC}</span><span class="tx"><b>Test Yourself</b></span><span class="go">${ICON.go}</span></button>
          <h2 class="h-title">Games</h2><div class="ggrid">${GameArt.card('zbematch', { status: done('zbe:match') ? 2 : 0, attrs: 'data-game="match"' })}${GameArt.card('zbesay', { status: done('zbe:say') ? 2 : 0, attrs: 'data-game="say"' })}</div>`);
        wrap.querySelector('.be-mode').addEventListener('click', () => { Sound.tap(); Shell.go(ZhBELearn); });
        wrap.querySelector('.ty-mode').addEventListener('click', () => { Sound.tap(); Shell.go(ZhBETest); });      // 231단계
        wrap.querySelectorAll('.gcard').forEach((c) => c.addEventListener('click', () => {
          Sound.tap();
          if (c.dataset.game === 'match') Shell.go(ZhMatch);
          else Shell.go(BeSay, { id: 'zh-basic', lang: 'zh', words: ZB().map((x) => ({ ko: x.zh, zh: x.zh, pinyin: x.py, alts: [], en: x.en, img: x.img })), app: 'zh', game: 'zh-say', why: 'Chinese Basic Expressions Say the Word',
            play: (w) => zhSay(w.zh, 'zsay:' + w.zh + ':' + Date.now().toString(36)), exit: () => { kv.set('c:zbe:say', '1'); Shell.go(ZhBEMenu); } });
        }));
        v.appendChild(wrap); GameArt.watch(wrap.querySelector('.ggrid'));
      },
    };
    /* 230단계: 중국어 소리 = 휴대폰 내장 음성만 (삼성·애플). 병음 녹음은 병음 페이지에서만 */
    const zhSay = (t, key, on) => AudioHub.say({ text: t, lang: 'zh', key, noRec: true, onstart: (d) => { if (on) on(d); } });
    const zhSyl = (key, ch, tag) => AudioHub.say({ text: ch, lang: 'zh', key: tag, noRec: true });      // 230단계: 휴대폰 내장 중국어 음성만
    const isHan = (ch) => /[\u3400-\u9fff]/.test(ch);
    const ZT = {
      html(x) { const u = [...x.t].filter(isHan), tail = (String(x.t).match(/[。！？!?]+$/) || [''])[0], S = ZV.syllables(x.t, x.py) || []; return `<div class="be-tiles jt zh" lang="zh-CN"><span class="be-w">${u.map((s, i) => `<button type="button" class="be-t" data-s="${s}" aria-label="Listen: ${s}">${ZV.ruby(s, S[i] ? S[i].py : '')}</button>`).join('')}${tail ? `<i class="be-p">${esc(tail)}</i>` : ''}</span></div>`; },
    };
    const ZH_C = {
      lang: 'zh', ch: '表达', key: 'zbe', back: () => Shell.go(ZhBEMenu), match: () => ZhMatch,
      list: () => ZB().map((x) => ({ t: x.zh, rd: '', ro: '', py: x.py, en: x.en, sit: x.sit, img: x.img, wh: x.wh, keys: x.keys })),      // 230단계: 병음은 한자 위에 (아래 줄 없앰)
      tiles: (x) => ZT.html(x), fit: (box, x) => JT.fit(box, [...x.t].filter(isHan).length),
      tap: (x, k, s, idx) => zhSyl(x.keys[idx], s, 'zsyl:' + k + ':' + idx + ':' + Date.now().toString(36)),
      say: (t, key, on) => zhSay(t, key, on),
      played: (k, pass) => zhBePay(k, pass),
      att: { app: 'zh', game: 'zh-match', cid: 'zh-match:', why: 'Chinese Basic Expressions Picture Match' }, matched: () => kv.set('c:zbe:match', '1'),
    };
    /* 141단계: Learn Expressions · Picture Match를 한국어·일본어가 같은 화면으로 씀 (c = 언어별 설정) */
    const KO_RO = ['Annyeonghaseyo.', 'Mannaseo bangawoyo.', 'Jal jinaesseoyo?', 'Gamsahamnida.', 'Anieyo.', 'Joesonghamnida.', 'Sillyehamnida.', 'Annyeonghi gaseyo.', 'Annyeonghi gyeseyo.', 'Yeoboseyo.', 'Yeogiyo!'];
    const JA_C = {
      lang: 'ja', ch: '表現', key: 'jbe', back: () => Shell.go(JaBEMenu), match: () => JaMatch,
      list: () => JB().map((x) => ({ t: x.ja, kana: x.kana || x.ja.replace(/[。！？!?]/g, ''), rd: x.kana && x.kana !== x.ja.replace(/[。！？!?]/g, '') ? x.ja : '', ro: x.ro, en: x.en, sit: x.sit, img: x.img, wh: x.wh })),
      tiles: (x) => JT.html(x), fit: (box, x) => JT.fit(box, JT.units(x.kana).length),
      tap: (x, k, s, idx, n) => say(JT.snd(x, s, idx, n), 'jsyl:' + k + ':' + idx + ':' + Date.now().toString(36)),
      say: (t, key, on) => say(t, key, on),
      played: (k, pass) => jaBePay(k, pass),
      att: { app: 'ja', game: 'ja-match', cid: 'ja-match:', why: 'Japanese Basic Expressions Picture Match' }, matched: () => kv.set('c:be:match', '1'),
    };
    /* 한국어: 제대로 들은(끝까지 들은) 표현마다 +1, 한 바퀴에 표현마다 한 번, 하루에 표현마다 3번까지 (예전 단어 넘기기와 같은 규칙·같은 기록) */
    const koDay = () => { const d = new Date(typeof Pet.now === 'function' ? Pet.now() : Date.now()); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    /* 150단계: 한국어·일본어 배우기 카드 코인 통일 — 끝까지 들은 카드마다 +1 (한 바퀴에 한 번, 하루에 카드마다 3번까지) */
    const KANA_DAY = 3;      // 229단계: 모든 카드 공부 = 하루 3바퀴까지
    const payCard = (id, k, pass, att, max = 3, every = 1) => {      // 160단계: every = 카드 몇 장마다 1코인 (글자 카드는 3장마다)
      if (pass.has(k)) return 'pass'; pass.add(k);
      let o; try { o = JSON.parse(Pet.kv.get('sw:pc:' + id) || '{}'); } catch (e) { o = {}; }
      if (o.d !== koDay()) o = { d: koDay(), c: {} };
      const n = o.c[k] || 0; if (n >= max) return 'cap';
      o.c[k] = n + 1; o.r = (o.r || 0) + 1; const due = o.r >= every; if (due) o.r -= every;
      try { Pet.kv.set('sw:pc:' + id, JSON.stringify(o)); } catch (e) { /* 무시 */ }
      if (!due) return 'count';
      window.__swCard = (window.__swCard || 0) + 1;
      try { const A = Attempt.make({ flat: true, app: att.app, game: att.game, cid: 'swc:' + id + ':' + k + ':' + Date.now().toString(36), timer: false, why: att.why }); A.right(); A.close(); } catch (e) { /* 무시 */ }
      try { Sound.coinDing ? Sound.coinDing(0) : Sound.chime(); } catch (e) { /* 무시 */ }
      return 'paid';
    };
    const koPay = (k, pass) => payCard('basic', k, pass, { app: 'basic', game: 'be-swipe', why: 'Basic Expressions Learn' }, 3, 3);      // 229단계: 3장마다 +1 · 하루 3바퀴
    const jaBePay = (k, pass) => payCard('ja-basic', k, pass, { app: 'ja', game: 'ja-be-learn', why: 'Japanese · Basic Expressions Learn' }, 3, 3);
    const zhBePay = (k, pass) => payCard('zh-basic', k, pass, { app: 'zh', game: 'zh-be-learn', why: 'Chinese · Basic Expressions Learn' }, 3, 3);
    /* 한 바퀴 끝: 이번 바퀴에 모은 코인이 있으면 'Coins collected' + 지갑으로 날아가는 연출(이미 받은 코인 — 두 번 주지 않음) */
    const KO_C = {
      lang: 'ko', ch: '표현', key: 'kbe', back: () => Shell.go(BasicMenu), match: () => KoMatch,
      list: () => BASIC_EXP.map((x, i) => ({ t: x.ko, rd: '', ro: KO_RO[i] || '', en: x.en, sit: x.sit, img: x.img, wh: x.wh })),
      say: (t, key, on) => AudioHub.say({ text: t, lang: 'ko', key, onstart: on }),
      tiles: (x) => SylTiles.html(x.t, 'jt'), fit: (box, x) => SylTiles.fit(box, x.t, 58, 26, 420),
      tap: (x, k, s, idx) => { let rec; try { rec = (typeof REC_VOICE !== 'undefined' && REC_VOICE['be:' + k + ':' + idx]) || undefined; } catch (e) { rec = undefined; } AudioHub.say({ text: s, lang: 'ko', key: 'ksyl:' + k + ':' + idx + ':' + Date.now().toString(36), rec }); },      // 음절 칸 = 선생님 음절 녹음
      played: (k, pass) => koPay(k, pass),
      att: { app: 'basic', game: 'be-match', cid: 'be-match:', why: 'Basic Expressions Picture Match' }, matched: () => { try { Pet.kv.set('be:g:match', 1); } catch (e) { /* 무시 */ } },
    };
    const JT = {
      units(kana) { const out = []; [...String(kana || '')].forEach((ch) => { if (/[ゃゅょぁぃぅぇぉャュョァィゥェォー]/.test(ch) && out.length) out[out.length - 1] += ch; else if (!/[。！？!?、\s]/.test(ch)) out.push(ch); }); return out; },
      html(x) { const u = JT.units(x.kana), tail = (String(x.t).match(/[。！？!?]+$/) || [''])[0]; return `<div class="be-tiles jt" lang="ja"><span class="be-w">${u.map((s) => `<button type="button" class="be-t" data-s="${s}" aria-label="Listen: ${s}">${s}</button>`).join('')}${tail ? `<i class="be-p">${esc(tail)}</i>` : ''}</span></div>`; },
      fit(box, n) { const W = Math.min(box.clientWidth || (innerWidth - 64), 420), ts = Math.max(22, Math.min(58, Math.floor((W - n * 4 - 14) / Math.max(1, n)))); box.style.setProperty('--ts', ts + 'px'); },
      snd(x, s, i, n) { if (s === 'を') return 'お'; if (s === 'は' && i === n - 1 && /^(こんにちは|こんばんは)$/.test(x.kana)) return 'わ'; return s; },      // 읽는 소리대로 (조사 は·を)
    };
    /* 230단계: Learn Expressions = Learn Words와 같은 카드 더미 (한·일·중 모두) — 오른쪽 = 알아요(빠짐) · 왼쪽 = 몰라요(다음 라운드에 다시) · 3라운드까지.
       왼쪽·오른쪽 상관없이 소리를 80% 들은 카드를 넘기면 한 장 (3장 = 1코인 · 카드마다 하루 3번) */
    function beLearn(c, T) {      // 231단계: T = Test Yourself (앞은 그림만 · 누르면 정답 · 오른쪽으로만 · 카드 3장 = 1코인)
      let L, ro = null;
      const ROUNDS = 3;
      function mount(v) {
        L = Life(); const X = c.list(), I = Swipe.IC, C = SWIPE_CONFIG;
        const edgeDir = edgeSwipe(L);
        Shell.title(T ? 'Test Yourself' : 'Learn Expressions'); Shell.back(() => { const d = edgeDir(); if (d && started && !finished) { drag = null; decide(d); return; } c.back(); }); Sound.song('calm');      // 232단계: 가장자리 스와이프가 뒤로 가기로 바뀐 것 → 나가지 않고 넘기기
        v.classList.remove('scroll');
        X.forEach((x) => { const im = new Image(); im.src = x.img; });
        const root = h('div', T ? 'sw deck be-deck ty' : 'sw deck be-deck');
        root.innerHTML = `<div class="sw-track"></div><div class="sw-pos" aria-live="polite"></div>
          <div class="sw-again" role="status"><span class="sw-spark" aria-hidden="true">✦</span><b></b></div>
          <div class="sw-fin" role="status" hidden><span class="sw-fin-ic" aria-hidden="true">${I.know}</span><b></b><button class="cta sw-re" type="button">${I.again}<span>Again</span></button></div>
          <div class="sw-hint lr-hint" aria-hidden="true"><span class="lr l">${I.again}</span><span class="lr r">${I.know}</span></div>
          ${Swipe.startHTML()}`;      // 246단계: Test Yourself도 몰라요 / 알아요 · 3라운드
        v.appendChild(root);
        const track = root.querySelector('.sw-track'), posEl = root.querySelector('.sw-pos'), hintEl = root.querySelector('.sw-hint') || h('div'), againEl = root.querySelector('.sw-again'), finEl = root.querySelector('.sw-fin'), startEl = root.querySelector('.sw-start');
        let started = false, moving = false, finished = false, drag = null, lis = null, active = -1, anim = 0, H = 0, lockAt = 0;
        const unstick = () => { if (moving && !finished && performance.now() - lockAt > 2200) { moving = false; try { cards.forEach((el) => { el.style.opacity = ''; }); } catch (e) { /* 무시 */ } } };      // 카드가 넘어가는 중에 멈춰 버린 채 남는 일 없게 (폰에서 시간이 밀려도 다음 손길에 풀림)
        let queue = [], nextQ = [], round = 1, roundN = 0, decided = 0, known = new Set(), pass = new Set(), R = { ok: new Set(), gone: new Set() };
        const pay = (k) => { if (!L.alive) return; if (T) payCard(c.key + '-test', k, pass, { app: c.att.app, game: c.lang + '-be-test', why: c.att.why.replace('Picture Match', 'Test Yourself') }, 3, 3); else if (c.played) c.played(k, pass); };
        const play = (k) => {
          AudioHub.voiceReset(); if (lis) lis.leave(); const r = R;
          lis = listen((on) => c.say(X[k].t, c.key + ':' + k + ':' + Date.now().toString(36), on), X[k].t, c.lang, () => { if (r !== R) return; if (r.gone.has(k)) pay(k); else r.ok.add(k); });
        };
        const hush = () => { if (lis) lis.leave(); AudioHub.voiceReset(); };
        const cards = X.map((x, k) => {
          const el = h('section', 'sw-card be-sw jt-card');
          el.innerHTML = `<button class="jt-pic" type="button" aria-label="Listen"><img src="${x.img}" alt="" draggable="false" style="aspect-ratio:${x.wh[0]}/${x.wh[1]}"></button>${c.tiles(x)}${x.rd ? `<span class="ja-rd" lang="${c.lang}">${esc(x.rd)}</span>` : ''}${x.ro ? `<span class="ja-ro">${esc(x.ro)}</span>` : ''}<span class="ja-be-en">${esc(x.en)}</span><span class="ja-be-sit">${esc(x.sit)}</span><button class="be-spk big sw-play" type="button" aria-label="Listen to the whole expression">${ICON.speaker}</button><span class="sw-mark no" aria-hidden="true">${I.again}</span><span class="sw-mark yes" aria-hidden="true">${I.know}</span>${T ? `<span class="ty-flip" aria-hidden="true">${Swipe.TY_FLIP}</span>` : ''}`;
          let p0 = null;
          const still = (e) => !p0 || Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) <= 12;
          el.addEventListener('pointerdown', (e) => { p0 = [e.clientX, e.clientY]; });
          el.addEventListener('click', (e) => { if (!started || k !== active || moving || !still(e) || e.target.closest('.be-t')) return; if (T && !el.classList.contains('shown')) { flip(k); return; } play(k); });      // 카드 아무 곳 = 전체 소리 (끌 때는 소리 없음)
          const box = el.querySelector('.be-tiles'), ts = [...box.querySelectorAll('.be-t')];
          ts.forEach((t, idx) => t.addEventListener('click', (e) => { e.stopPropagation(); if (!started || k !== active || moving || !still(e)) return; AudioHub.voiceReset(); t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit'); window.__sylTiles = (window.__sylTiles || 0) + 1; c.tap(x, k, t.dataset.s, idx, ts.length); }));      // 음절 칸 = 그 음절만
          return el;
        });
        track.append(...cards);
        const fitted = new Set();
        const paint = () => {
          const top = finished ? -1 : queue[0], nx = finished ? -1 : queue[1];
          cards.forEach((el, k) => {
            const on = k === top, second = k === nx && nx !== top;
            el.classList.toggle('on', on); el.classList.toggle('next', second); el.hidden = !(on || second);
            el.setAttribute('aria-hidden', on ? 'false' : 'true'); el.querySelectorAll('button').forEach((b) => { b.tabIndex = on ? 0 : -1; });
            if (!on) { el.style.transform = ''; el.style.setProperty('--dx', 0); el.classList.remove('shown', 'flip'); }
            if ((on || second) && !fitted.has(k)) { fitted.add(k); const box = el.querySelector('.be-tiles'); requestAnimationFrame(() => c.fit(box, X[k])); }
          });
          posEl.innerHTML = `<span class="sw-rd" aria-label="Round ${round} of ${ROUNDS}">${[1, 2, 3].map((r) => `<i class="${r < round ? 'done' : r === round ? 'on' : ''}"></i>`).join('')}</span><b>${decided}</b> / ${roundN}`;
        };
        const newPass = () => { pass = new Set(); R = { ok: new Set(), gone: new Set() }; };
        const startRounds = () => { queue = X.map((_, k) => k); if (T) shuffle(queue); nextQ = []; round = 1; roundN = queue.length; decided = 0; known = new Set(); finished = false; newPass(); };
        const showTop = () => { active = queue[0]; paint(); if (T) return; const k = active; L.later(() => { if (k === active && started && !moving && !finished) play(k); }, C.speakDelayMs); };      // 시험 카드는 뒤집기 전에는 소리 없음
        const flip = (k) => {
          const el = cards[k]; if (!T || k !== active || moving || el.classList.contains('shown')) return;
          SwipeVoice.unlock(); Sound.tap(); el.classList.add('flip'); hintEl.classList.add('gone');
          L.later(() => { el.classList.add('shown'); play(k); }, 150); L.later(() => el.classList.remove('flip'), 330);
        };
        const again = (label) => {
          try { Sound.cheerTwinkle(); } catch (e) { /* 무시 */ }
          againEl.querySelector('b').textContent = label; againEl.classList.remove('on'); void againEl.offsetWidth; againEl.classList.add('on');
          L.later(() => againEl.classList.remove('on'), 1500);
        };
        const finish = () => {
          finished = true; active = -1; paint();
          const all = known.size === X.length;
          finEl.querySelector('b').textContent = all ? `All ${X.length} expressions!` : `${known.size} / ${X.length}`;
          finEl.classList.toggle('all', all); finEl.hidden = false; void finEl.offsetWidth; finEl.classList.add('on');
          try { Sound.cheerTwinkle(); } catch (e) { /* 무시 */ }
        };
        const roundEnd = () => {
          paint();
          if (!nextQ.length || round >= ROUNDS) { finish(); return; }
          round++; queue = nextQ; nextQ = []; roundN = queue.length; decided = 0; newPass();
          again(`Round ${round}`); paint(); moving = true; lockAt = performance.now();      // 'Round 2' 동안은 넘기지 않음
          const my = anim; L.later(() => { if (my !== anim || finished) return; moving = false; showTop(); }, 1300);
        };
        const decide = (dir) => {
          unstick();
          if (!started || moving || finished || !queue.length) return;
          if (T && !cards[queue[0]].classList.contains('shown')) { const e0 = cards[queue[0]]; e0.style.transition = 'transform .25s cubic-bezier(.3,1.4,.5,1)'; e0.style.transform = ''; e0.style.setProperty('--dx', 0); flip(queue[0]); return; }      // 246단계: 뒤집어 확인한 뒤에 넘김
          const k = queue[0], el = cards[k]; moving = true; lockAt = performance.now(); hintEl.classList.add('gone');
          try { R.gone.add(k); if (R.ok.has(k)) pay(k); } catch (e) { /* 코인 계산이 실패해도 카드는 그대로 넘어감 */ }
          try { hush(); } catch (e) { /* 무시 */ }
          try { if (dir > 0) Sound.pop(); else Sound.tap(); } catch (e) { /* 무시 */ }
          el.style.transition = 'transform .3s cubic-bezier(.3,.6,.4,1), opacity .3s'; el.style.setProperty('--dx', dir);
          el.style.transform = `translateX(${dir * 120}%) rotate(${dir * 16}deg)`; el.style.opacity = '0';
          const my = ++anim; let settled = false;
          const settle = () => {
            if (settled || my !== anim) return; settled = true;
            el.style.transition = 'none'; el.style.transform = ''; el.style.opacity = ''; el.style.setProperty('--dx', 0); void el.offsetWidth; el.style.transition = '';
            queue.shift(); decided++; if (dir > 0) known.add(k); else nextQ.push(k);
            moving = false;
            if (queue.length) showTop(); else roundEnd();
          };
          L.later(settle, 300); L.later(settle, 1100);      // 300ms 뒤 넘김 · 폰에서 첫 타이머가 밀리거나 빠져도 1.1초 안에는 꼭 넘김 (숫자·코인이 멈춰 있던 것 방지)
        };
        finEl.querySelector('.sw-re').addEventListener('click', () => { Sound.tap(); finEl.classList.remove('on'); finEl.hidden = true; startRounds(); showTop(); });
        /* 손가락·마우스: 좌우로 끌기 (Learn Words와 같은 값) */
        L.on(root, 'pointerdown', (e) => { unstick(); if (!started || moving || finished || (e.pointerType === 'mouse' && e.button !== 0) || !queue.length) return; drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, on: false, pts: [{ t: e.timeStamp, x: e.clientX }] }; });
        L.on(root, 'pointermove', (e) => {
          if (!drag || e.pointerId !== drag.id) return;
          drag.lx = e.clientX;      // 마지막 손가락 위치 (아이폰은 손을 떼는 대신 pointercancel을 보내고 위치가 0으로 올 때가 있음)
          let dx = e.clientX - drag.sx;
          if (!drag.on) { if (Math.abs(dx) < C.dragStartPx || Math.abs(dx) < Math.abs(e.clientY - drag.sy)) return; drag.on = true; try { root.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } }
          const el = cards[queue[0]], W = root.clientWidth || 360;
          el.style.transition = 'none'; el.style.transform = `translateX(${dx}px) rotate(${(dx / W * 14).toFixed(2)}deg)`; el.style.setProperty('--dx', Math.max(-1, Math.min(1, dx / (W * 0.3))).toFixed(3));
          drag.pts.push({ t: e.timeStamp, x: e.clientX }); if (drag.pts.length > 8) drag.pts.shift();
        });
        const up = (e) => {
          if (!drag || e.pointerId !== drag.id) return;
          const d = drag; drag = null; if (!d.on) return;
          try { root.releasePointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
          const ex = ((e.type === 'pointercancel' || (e.clientX === 0 && e.clientY === 0) || !Number.isFinite(e.clientX)) && d.lx != null) ? d.lx : e.clientX;
          const W = root.clientWidth || 360, dx = ex - d.sx, a = d.pts.filter((p) => e.timeStamp - p.t < 110)[0] || d.pts[0], vel = (ex - a.x) / Math.max(16, e.timeStamp - a.t);
          if ((Math.abs(dx) > W * 0.28 || (Math.abs(vel) > C.flickV && Math.sign(vel) === Math.sign(dx) && Math.abs(dx) > 24))) { decide(dx > 0 ? 1 : -1); return; }
          const el = cards[queue[0]]; el.style.transition = 'transform .25s cubic-bezier(.3,1.4,.5,1)'; el.style.transform = ''; el.style.setProperty('--dx', 0);
        };
        L.on(root, 'pointerup', up); L.on(root, 'pointercancel', up);
        L.on(document, 'keydown', (e) => { if (!started || e.altKey || e.ctrlKey || e.metaKey) return; if (T && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') && active >= 0) { e.preventDefault(); flip(active); return; } if (e.key === 'ArrowRight') { e.preventDefault(); decide(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); decide(-1); } });
        L.on(document, 'visibilitychange', () => { if (document.hidden) hush(); });
        L.on(window, 'pagehide', hush);
        const measure = () => { const nh = root.clientHeight; if (!nh || nh === H) return; H = nh; cards.forEach((el) => { el.style.top = '0px'; el.style.height = H + 'px'; }); root.style.setProperty('--sw-h', H + 'px'); };
        measure(); ro = new ResizeObserver(measure); ro.observe(root);
        startRounds(); active = queue[0]; paint();
        startEl.querySelector('.sw-go').addEventListener('click', () => { SwipeVoice.unlock(); started = true; startEl.classList.add('gone'); L.later(() => startEl.remove(), 300); showTop(); });
        window.__beDeck = () => ({ queue: queue.slice(), next: nextQ.slice(), round, decided, known: known.size, finished, active, started, moving });      // 시험용
      }
      return { id: c.lang + (T ? '-be-test' : '-be-learn'), mount, unmount() { if (ro) ro.disconnect(); ro = null; if (L) L.end(); AudioHub.voiceReset(); } };
    }
    /* Picture Match: 듣고 알맞은 그림 고르기 (8문제 · 그림 3개). 소리 단추에 뜻(영어)도 */
    function beMatch(c) {
      let L, G;
      function mount(v) {
        const X = c.list(); L = Life(); const qs = shuffle(X.map((_, i) => i)).slice(0, 8);
        G = { i: 0, ok: 0, A: null };
        Shell.title('Picture Match'); Shell.back(c.back); Sound.song('calm');
        v.classList.add('scroll');
        v.innerHTML = `<section class="ja-ls ja-pm"><div class="ip-top"><span class="ip-ch">Picture Match</span><span class="ip-bar"><i></i></span><span class="ip-n"></span></div>
          <button class="ja-play" type="button" aria-label="Listen again">${SPK}<span class="ja-pt"><span class="t" lang="${c.lang}"></span></span></button><div class="ja-pics"></div><p class="ja-msg" aria-live="polite"></p><div class="ja-done" hidden></div></section>`;
        const root = v.firstElementChild, pics = root.querySelector('.ja-pics'), msg = root.querySelector('.ja-msg');
        const sayQ = (k, tag) => c.say(X[qs[k]].t, 'm' + c.key + ':' + k + ':' + tag + ':' + Date.now().toString(36));
        const ask = () => {
          if (G.A) G.A.close();
          const a = qs[G.i], x = X[a]; G.A = Attempt.make({ app: c.att.app, game: c.att.game, cid: c.att.cid + a, timer: false, kind: 'choice', why: c.att.why });
          const others = shuffle(X.map((_, i) => i).filter((i) => i !== a)).slice(0, 2), ch = shuffle([a, ...others]);
          root.querySelector('.ja-pt .t').textContent = x.t;
          pics.innerHTML = ch.map((i) => `<button class="ja-pic" type="button" data-i="${i}"><img src="${X[i].img}" alt="" draggable="false"><span class="ja-pic-en">${esc(X[i].en)}</span></button>`).join('');
          msg.textContent = ''; msg.className = 'ja-msg';
          root.querySelector('.ip-bar i').style.width = (G.i / qs.length * 100) + '%'; root.querySelector('.ip-n').textContent = `${G.i + 1}/${qs.length}`;
          let tried = false;
          pics.querySelectorAll('.ja-pic').forEach((b) => b.addEventListener('click', () => {
            if (b.disabled) return;
            if (+b.dataset.i === a) {
              b.classList.add('right'); pics.querySelectorAll('.ja-pic').forEach((o) => { o.disabled = true; });
              if (!tried) G.ok++; try { G.A.right(); } catch (e) { /* 무시 */ }
              Sound.success(); msg.textContent = `${x.t} = ${x.en}`; msg.className = 'ja-msg ok';
              L.later(() => { G.i++; if (G.i >= qs.length) end(); else { ask(); L.later(() => sayQ(G.i, 'a'), 250); } }, 1300);
            } else { tried = true; b.classList.add('wrong'); b.disabled = true; Sound.pop ? Sound.pop() : Sound.tap(); try { G.A.wrong(); } catch (e) { /* 무시 */ } msg.textContent = `That one is “${X[+b.dataset.i].t}”. Listen again!`; msg.className = 'ja-msg no'; sayQ(G.i, 'r'); }
          }));
        };
        const end = () => {
          if (G.A) G.A.close();
          pics.innerHTML = ''; msg.textContent = ''; root.querySelector('.ja-play').hidden = true;
          const d = root.querySelector('.ja-done'); d.hidden = false;
          d.innerHTML = `<h2>Done!</h2><p class="fin-sum">${G.ok} of ${qs.length} right on the first try</p><div class="btns"><button class="cta" type="button" data-a="a">Play Again</button><button class="ghost" type="button" data-a="b">Back</button></div>`;
          d.querySelector('[data-a="a"]').addEventListener('click', () => Shell.go(screen)); d.querySelector('[data-a="b"]').addEventListener('click', c.back);
          c.matched(); CoinFx.attach(d, d.querySelector('.btns'), G); CoinFx.fanfare();
        };
        root.querySelector('.ja-play').addEventListener('click', () => { AudioHub.voiceReset(); sayQ(G.i, 'p'); });
        ask(); L.later(() => sayQ(0, 's'), 400);
      }
      const screen = { id: c.lang + '-match', mount, unmount() { if (L) L.end(); if (G && G.A) G.A.close(); AudioHub.voiceReset(); } };
      return screen;
    }
    const JaBELearn = beLearn(JA_C), JaMatch = beMatch(JA_C), KoBELearn = beLearn(KO_C), KoMatch = beMatch(KO_C), ZhBELearn = beLearn(ZH_C), ZhMatch = beMatch(ZH_C);
    const JaBETest = beLearn(JA_C, true), KoBETest = beLearn(KO_C, true), ZhBETest = beLearn(ZH_C, true);      // 231단계: Test Yourself
    return { LangPick, JaHub, JaLetters, JaCards, JaListen, speakIcon:SPK, JaWrite, JaBEMenu, JaBELearn, JaMatch, KoBELearn, KoMatch, ZhBEMenu, ZhBELearn, ZhMatch, JaBETest, KoBETest, ZhBETest };
  })();
  /* 183단계: 중국어 병음 — 한 줄(행)을 끝까지 들으면 +1코인, 하루 3코인까지. 204단계: 낱칸도 한글처럼 3번 들으면 +1코인 (paySoundTap 'zh') */
  function paySoundTap(language, scope, key, why, every = 3, game) {      // 215단계: every = 몇 번 눌러야 +1코인 (단어 말하기는 1) · 같은 키는 하루 3번까지
    const prefix = language === 'hangul' ? 'hg' : 'zh', store = every === 1 ? ':wtap' : ':tap';
    const d0 = new Date(typeof Pet.now === 'function' ? Pet.now() : Date.now()), day = d0.getFullYear() + '-' + (d0.getMonth() + 1) + '-' + d0.getDate();
    let o; try { o = JSON.parse(Pet.kv.get(prefix + store) || '{}') || {}; } catch (e) { o = {}; }
    if (o.d !== day) o = { d: day, c: {}, r: 0 };
    const k = scope + '|' + key, n = o.c[k] || 0;
    if (n >= 3) return 'cap';
    o.c[k] = n + 1; o.r = (o.r || 0) + 1; let paid = false;
    if (o.r >= every) { o.r -= every; paid = true; }
    try { Pet.kv.set(prefix + store, JSON.stringify(o)); } catch (e) { /* 무시 */ }
    if (!paid) return 'count';
    try { const A = Attempt.make({ flat: true, app: language, game: game || prefix + '-sounds', cid: prefix + 't:' + scope + ':' + Date.now().toString(36), timer: false, why }); A.right(); A.close(); } catch (e) { /* 무시 */ }
    try { Sound.coinDing ? Sound.coinDing(0) : Sound.chime(); } catch (e) { /* 무시 */ }
    if (language === 'hangul') window.__hgTapPaid = (window.__hgTapPaid || 0) + 1;
    return 'paid';
  }
  const LangPick = Ja.LangPick;
