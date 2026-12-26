  /* ───────── Say It on the Beat — 그림을 보고 비트에 맞춰 한국어 단어 말하기 ─────────
     · 카드 8장(4열 × 2행), 강조가 윗줄 왼→오, 아랫줄 왼→오로 한 박에 한 장씩. 8라운드 = 64번. 배열·단어 고르기·글자 맞추기는 BeatCore
     · 박자: 60 BPM. 단어 소개 12박 → 세기 8박(Practice! 1~8 · Ready?) → 연습 라운드 8장(채점 없음) → 사이 8박(Ready?) → Go! 박(1초 이상, 81단계) → 라운드 8박 → 사이 8박 → … 모든 시각은 '시작 시각 + 박 번호 × 박 길이'로만 계산(쌓이는 오차 없음).
       22단계: 기준 시각 = 화면 시계(performance.now). 소리는 오디오 시계에 미리 예약하되 '오디오 시각 = 화면 시각 + aoff'로 옮겨 적음.
       오디오 시계가 멈추거나(장치 전환·헤드셋이 마이크로 바뀔 때 'running'인데 시간이 안 감) 새 오디오 장치로 바뀌어도 게임 진행은 멈추지 않음:
       예약해 둔 소리는 바로 끄고(나중에 한꺼번에 나지 않게) 오디오가 돌아오면 다음 박부터 다시 예약, 1.5초 넘게 안 돌아오면 일시정지하고 알림
     · 듣기: 이 페이지는 마이크를 직접 쓸 수 없음. claude.ai의 받아쓰기(dictation)가 되는 곳에서만 글자를 받아 채점하고,
       안 되는 곳에서는 시작 전에 알리고 채점·코인 없는 연습만 함. 받아쓰기는 글자만 주므로(소리·발화 시각 없음) 박자별 시각 판정은 하지 않음
     · 게임 중에는 정답 단어를 읽어 주지 않음(자기 소리를 듣고 맞았다고 하지 않게). 평소 배경음악은 멈추고 이 게임의 리듬 트랙만 남
     · 일시정지: 소리·카드·채점 시간축이 함께 멈춤. 다시 시작하면 카운트인 뒤 그 라운드를 처음부터(이전 판정은 버림) */
  const BeatGame = (() => {
    const C = BeatCore;
    let L = null, v = null, tp = null, G = null, E = null, hg = false, offs = [];
    const GAME = () => (hg ? 'hg-beat' : 'beat');
    const BEAT_WIN = { rate: 0.7, coins: 10 };      // 205단계: 끝까지 해서 70% 이상 맞으면 +10 (보너스 50 → 완료 보상 10)
    const GO_MIN = 1.0;      // 81단계: 'Go!' 뒤 첫 카드까지 최소 1초 (박에 맞춰 1박 이상 — 1×: 1박=1초, 1.5×·2×: 2박=1.33·1초)
    const BT_SACK = `<svg class="bt-sack" viewBox="0 0 200 132" aria-hidden="true"><defs><radialGradient id="btSk" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#EDB874"/><stop offset=".6" stop-color="#CB8A45"/><stop offset="1" stop-color="#985F2B"/></radialGradient><radialGradient id="btCn" cx="34%" cy="30%" r="80%"><stop offset="0" stop-color="#FFF4B8"/><stop offset=".5" stop-color="#FFCD33"/><stop offset="1" stop-color="#E29A00"/></radialGradient></defs><ellipse cx="100" cy="124" rx="78" ry="7" fill="#7A5410" opacity=".12"/><g stroke="#C98400" stroke-width="2"><circle cx="82" cy="30" r="11" fill="url(#btCn)"/><circle cx="118" cy="30" r="11" fill="url(#btCn)"/><circle cx="100" cy="22" r="12" fill="url(#btCn)"/><circle cx="90" cy="38" r="11" fill="url(#btCn)"/><circle cx="111" cy="39" r="11" fill="url(#btCn)"/></g><path d="M74 46 C46 56 36 84 42 104 C46 118 64 124 100 124 C136 124 154 118 158 104 C164 84 154 56 126 46 Z" fill="url(#btSk)"/><path d="M58 96 C60 112 76 118 100 118" fill="none" stroke="#FFF" stroke-opacity=".18" stroke-width="5" stroke-linecap="round"/><path d="M68 42 Q76 33 84 41 Q92 31 100 40 Q108 31 116 41 Q124 33 132 42 L128 51 L72 51 Z" fill="#D9A05C"/><rect x="70" y="46" width="60" height="9" rx="4.5" fill="#8A5626"/><path d="M128 51 q10 6 6 16 M128 51 q-2 10 -10 13" fill="none" stroke="#8A5626" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="88" r="19" fill="url(#btCn)" stroke="#C98400" stroke-width="2.5"/><g fill="#C27A00"><ellipse cx="100" cy="94" rx="7.5" ry="6"/><circle cx="91.5" cy="84.5" r="3.2"/><circle cx="97" cy="80" r="3.2"/><circle cx="103" cy="80" r="3.2"/><circle cx="108.5" cy="84.5" r="3.2"/></g><g stroke="#C98400" stroke-width="2"><ellipse cx="30" cy="118" rx="13" ry="5.5" fill="#FFCD33"/><ellipse cx="30" cy="115.5" rx="13" ry="5.5" fill="url(#btCn)"/><ellipse cx="170" cy="119" rx="12" ry="5" fill="#FFCD33"/><ellipse cx="170" cy="116.5" rx="12" ry="5" fill="url(#btCn)"/><circle cx="150" cy="108" r="10" fill="url(#btCn)"/><ellipse cx="54" cy="122" rx="10" ry="4" fill="url(#btCn)"/><circle cx="186" cy="104" r="7.5" fill="url(#btCn)"/></g><g fill="#FFD84D"><path class="tw" d="M22 72l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path class="tw t2" d="M176 64l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4z"/><path class="tw t3" d="M150 20l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z"/></g></svg>`;      // 78단계: 코인이 두둑한 자루 + 흩어진 코인      // 78단계: 성공 기준(정답 비율)·성공 코인 — 여기 한 곳에서 조정
    const NAME = 'Say It on the Beat', HOW0 = 'Look at the pictures and say the Korean words on the beat.';
    let HOW = HOW0;      // 170단계: 일본어 묶음이면 Japanese
    const exit = () => { try { return tp.exit ? tp.exit() : Shell.go(Modes, tp.base || tp); } catch (e) { console.error(e); Shell.go(Modes, tp.base || tp); } };      // 201단계: 게임 중에도 뒤로는 꼭
    const hasPic = (w) => !!(w.pic != null ? w.pic : artHTML(w.art));
    const LG = () => (tp && tp.zv ? 'zh-Hans' : tp && tp.jv ? 'ja' : 'ko');      // 227단계: 표기 언어
    const picOf = (w) => (w.pic != null ? w.pic : artHTML(w.art)) || `<b class="bt-ko" lang="${LG()}">${esc(w.ko)}</b>`;      // 그림이 없는 단어는 글자로 (엉뚱한 그림을 붙이지 않음)
    const sayWord = (ko) => WordVoice.play(ko, 'beat:' + ko);
    const log = (ev, o) => { if (window.__beatEv) window.__beatEv.push(Object.assign({ ev, t: G ? +now().toFixed(3) : 0 }, o || {})); };
    const PAUSE_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.6" fill="currentColor"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.6" fill="currentColor"/></svg>';
    const PRACTICE = [0, 1, 2, 3, 0, 1, 2, 3];
    const TUT_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/></svg>';      // 연습(다시 해 보기) 표시
    const SPEEDS = [1, 1.5, 2], SPD_NAME = { 1: 'Normal speed', 1.5: '1.5 times speed', 2: 'Double speed' };
    const SPD_IC = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 17.5a8.6 8.6 0 1 1 15.6 0"/><path d="M12 14.5l4.2-4.6"/><circle cx="12" cy="14.5" r="1.4" fill="currentColor"/></svg>';      // 빠르기 (계기판)
    const MIC_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/></svg>';

    /* 받아쓰기: claude.ai가 마이크를 잡고 글자만 넘겨 줌. 없으면 null */
    const Ear = (() => {
      let api = null, probing = null;
      function probe() {
        if (probing) return probing;
        const cl = window.claude && typeof window.claude.use === 'function' ? window.claude : null;
        probing = !cl ? Promise.resolve(null)
          : Promise.race([Promise.resolve().then(() => cl.use('dictation')).catch(() => null), new Promise((r) => setTimeout(() => r(null), 11000))]).then((x) => { api = x && typeof x.start === 'function' ? x : null; return api; });
        return probing;
      }
      return { probe, get api() { return api; } };
    })();
    /* ── 30단계: DJ 무대 — 지금 키우는 펫이 리듬 게임의 박자(같은 시계·같은 BPM)에 맞춰 디제잉. 4박 = 8칸(한 박에 2칸) ──
       · 그림은 make_dj.py가 기기 자리를 맞춘 8칸 한 장(dj/<펫>.webp): 칸만 바꾸므로 기기는 그대로, 잔상·깜빡임 없음
       · 따로 세는 타이머 없음: 매 화면 프레임에 '지금 몇 박째인가'로 칸을 정함 → 오래 해도 음악과 어긋나지 않음, 멈추면 같이 멈춤
       · 오른쪽 판은 박자마다 앞뒤로 살짝 돌고, 음표는 두 박마다 하나씩만 떠올랐다 사라짐(끝나면 지움). 소리는 내지 않음(같은 음악을 또 틀지 않음) */
    const DJ = (() => {
      let el = null, fig = null, disc = null, notes = null, meta = null, f = -1, lastB = null, side = 0;
      function mount(root) {
        el = root.querySelector('.bt-dj'); f = -1; lastB = null; meta = null; if (!el) return;
        const d = Pet.S && Pet.S.dog; let alive = false; try { const vw = Pet.view && Pet.view(); alive = !!(vw && vw.status === 'home'); } catch (e) { alive = false; }
        const id = d && alive ? petId(d.breed) : null;      // 61단계: 지금 시각 기준으로 살아 있을 때만 DJ
        meta = id && typeof Baby !== 'undefined' && Baby.is(id) ? { img: Baby.src(id), baby: true, id } : id && typeof DJ_META !== 'undefined' ? DJ_META[id] || null : null;      // 197단계: 아기 DJ (헤드폰 두 칸)
        if (!meta) { el.hidden = true; if (id) console.warn('DJ: no sheet for', id); window.__dj = { id, ok: false }; return; }
        fig = el.querySelector('.dj-fig'); disc = el.querySelector('.dj-disc'); notes = el.querySelector('.dj-notes');
        el.hidden = false; el.classList.add('loading'); el.dataset.id = id;
        const im = new Image(); im.src = meta.img;
        (im.decode ? im.decode() : new Promise((ok) => { im.onload = ok; })).then(() => { if (el) { fig.style.backgroundImage = `url(${meta.img})`; el.classList.remove('loading'); } }, () => { console.warn('DJ: picture failed', meta.img); });
        el.classList.toggle('baby', !!meta.baby); if (meta.baby) { fig.style.backgroundSize = Baby.djSize(id); disc.style.display = 'none'; } else { fig.style.backgroundSize = ''; disc.style.display = ''; }
        { /* 카피바라·판다·레서판다·흰 푸들은 칸 안에 작게 그려져 있어 다른 품종보다 작게 나옴 → 발밑 기준으로 키움 [청년기, 유아기] */
          const small = { capybara: [1.28, 1.52], panda: [1.29, 1.4], red_panda: [1.28, 1.48], white_poodle: [1.23, 1.24] }[id], bx = el.querySelector('.dj-box');      // 기준: 몸 높이를 다른 18품종의 가운데 값에(너비는 최대까지만)
          if (bx) { bx.style.transformOrigin = '50% 100%'; bx.style.transform = small ? `translateX(-50%) scale(${small[typeof Baby !== 'undefined' && Baby.stage && Baby.stage() === 'baby' ? 1 : 0]})` : ''; } }
        if (meta.discR) { disc.style.left = (meta.discR[0] / 256 * 100) + '%'; disc.style.top = (meta.discR[1] / 256 * 100) + '%'; }
        window.__dj = { id, ok: true, get f() { return f; } };
        show(0);
      }
      function show(k) { if (!fig || k === f) return; f = k; fig.style.backgroundPosition = meta && meta.baby ? Baby.djPos(meta.id, k) : `${(k % 4) / 3 * 100}% ${Math.floor(k / 4) * 100}%`; el.dataset.f = k; }
      function tick(pos) {                                              // pos = 시작 시각부터 지금까지 몇 박 (소수)
        if (!meta || !fig) return;
        show(((Math.floor(pos * 2) % 8) + 8) % 8);
        if (disc) disc.style.transform = `translate(-50%,-50%) rotate(${(Math.sin(pos * Math.PI) * 26).toFixed(1)}deg)`;
        const b = Math.floor(pos);
        if (b !== lastB) { lastB = b; if (b >= 0 && b % 2 === 0 && notes && notes.childElementCount < 3) note(); }
      }
      function note() {
        side = 1 - side; const n = document.createElement('i'); n.className = 'dj-note ' + (side ? 'r' : 'l');
        n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5l10-2v12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="3" fill="currentColor"/><circle cx="16.5" cy="15" r="3" fill="currentColor"/></svg>';
        n.addEventListener('animationend', () => n.remove()); notes.appendChild(n);
      }
      function rest() { show(0); if (disc) disc.style.transform = 'translate(-50%,-50%)'; }
      function unmount() { if (notes) notes.replaceChildren(); el = fig = disc = notes = meta = null; f = -1; }
      return { mount, tick, rest, unmount };
    })();
    /* 기준 시계(초) = 화면 시계 (22단계). 이전에는 오디오 시계를 기준으로 써서, 오디오 시계가 멈추면 게임 전체가 그 자리에서 멈췄음 */
    const now = () => performance.now() / 1000;
    const LOST_PAUSE = 1.5, MIC_WAIT = 12000;
    /* 들은 글자와 듣기 구간은 늘 화면 시계로 적음(게임 시작 전에도 오므로). 카드는 e = 같은 시계로 옮긴 박 시각 */
    const pnow = () => performance.now() / 1000;
    let PYP = null;
    const zhPy = () => PYP || (PYP = fetch('zv/py.json').then((r) => (r.ok ? r.json() : null)).then((j) => (j && j.py) || null).catch(() => { PYP = null; return null; }));

    function mount(view, t) {
      v = view; tp = t; L = Life(); hg = tp.app === 'hangul'; offs = []; E = null; HOW = tp.zv ? HOW0.replace('Korean', 'Chinese') : tp.jv ? HOW0.replace('Korean', 'Japanese') : HOW0;
      Shell.title(NAME); Shell.back(exit); Shell.sub();                 // 제목이 길어 단원 이름은 붙이지 않음
      C.setLang(tp.zv ? 'zh' : tp.jv ? 'ja' : 'ko', tp.zv ? ZV.beatMap(tp.words) : tp.jv ? JV.beatMap(tp.words) : null);
      if (tp.zv) zhPy().then((t) => { if (tp && tp.zv) C.setPy(t); });      // 247단계: 소리로 맞추기 (못 받으면 글자 그대로 비교)      // 227단계: 중국어 묶음이면 한자로 맞춤      // 170단계: 일본어 묶음이면 가나로 맞춤
      const said = (w) => (w.jv ? JV.k2h(w.jv.reading) : C.hangul(w.ko));
      const words = (hg ? tp.words : wordsFor(tp, 'beat')).filter((w) => w && w.ko && said(w));
      let hist = null; try { hist = JSON.parse(Pet.kv.get('beat:' + tp.id) || 'null'); } catch (e) { hist = null; }
      let p = C.pick(words, hist);
      const sound = (w) => String((w.zv && w.zv.pinyin) || said(w)).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\u3400-\u9fff]/g, '');      // 247단계: 성조만 다른 낱말(是·事)도 한 판에 같이 안 나오게
      for (let n = 0; tp.zv && !p.error && n < 40 && (new Set(p.words.map(said)).size < p.words.length || new Set(p.words.map(sound)).size < p.words.length); n++) p = C.pick(words, hist);      // 227단계: 소리가 같은 두 낱말(他·她)은 한 판에 함께 나오지 않게
      if (p.error) {                                                    // 서로 다른 단어가 4개 미만: 다른 단원의 단어를 섞지 않고 알림
        G = null;
        v.innerHTML = `<section class="bt"><div class="bt-intro"><p class="bt-how">${HOW}</p><p class="bt-few" role="status">At least 4 words are needed.</p><div class="btns"><button class="ghost" type="button" data-a="back">Back</button></div></div></section>`;
        v.querySelector('[data-a="back"]').addEventListener('click', exit);
        return;
      }
      const bpm = window.__beatBpm > 0 ? +window.__beatBpm : C.BPM;      // (__beatBpm: 시험에서만 빠르게)
      /* 23단계: 빠르기 1× / 2× — 시작 화면에서 고름. 2×는 박이 두 배 빠름(음악·카드·채점 시각이 모두 G.B를 따름). 고른 값은 다음 판에도 그대로 */
      let spd = 1; try { spd = +Pet.kv.get('beat:spd'); } catch (e) { spd = 1; } if (SPEEDS.indexOf(spd) < 0) spd = 1;      // 24단계: 1.5×도
      G = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), words: p.words, vocab: p.words.map(said), rounds: C.layout(p.variant, Math.random, hist && hist.v),
        hist: Object.assign({}, p.hist), mode: 'practice', scored: false, phase: 'intro', B: 60 / (bpm * spd), bpm, spd, audio: null, lastT: 0, run: null, runs: 0, cards: [], stream: null, listen: [], hearing: false,
        res: null, shown: -1, dirty: false, resume: null, coins: null, started: false, got: 0, ask: 0 };
      G.hist.v = G.rounds.slice(5);
      G.stream = C.stream(G.vocab);
      try { WordArt.preload(G.words); } catch (e) { /* 무시 */ }      // 단어 소개 카드가 박자에 맞춰 바로 보이게
      v.innerHTML = `<section class="bt" data-phase="intro">
        <div class="bt-intro"><p class="bt-how">${HOW}</p>
          <ul class="bt-words">${G.words.map((w, i) => `<li><button type="button" class="bt-w" data-i="${i}" aria-label="Listen: ${esc(w.ko)}"><span class="pic">${picOf(w)}</span><b lang="${LG()}">${tp && tp.zv && w.zv ? ZV.rubyWord(w.zv.hanzi, w.zv.pinyin) : esc(w.ko)}</b></button></li>`).join('')}</ul>      <!-- 323: 영어 뜻은 뺌 -->
          <div class="bt-bonus" role="note" aria-label="Finish to earn ${BEAT_WIN.coins} coins. Get ${Math.round(BEAT_WIN.rate * 100)} percent right.">${BT_SACK}<p><b>Finish: ${BEAT_WIN.coins} coins</b><small>Get ${Math.round(BEAT_WIN.rate * 100)}% right</small></p></div>      <!-- 78단계 -->
          <div class="bt-spd" role="radiogroup" aria-label="Speed">${SPD_IC}${SPEEDS.map((x) => `<button type="button" role="radio" data-s="${x}" aria-checked="${x === spd}" aria-label="${SPD_NAME[x]}">${x}×</button>`).join('')}</div>
          <p class="bt-mic" role="status"></p>${InApp.chip()}
          <div class="btns"><button class="cta bt-start" type="button" disabled>Start</button><button class="ghost bt-prac" type="button" hidden>Start without scoring</button></div></div>
        <div class="bt-play" hidden>
          <div class="bt-top"><b class="bt-round" aria-live="polite"></b><span class="bt-pips" aria-hidden="true">${Array.from({ length: C.ROUNDS }, () => '<i></i>').join('')}</span><span class="bt-mode"></span></div>
          <div class="bt-dj" aria-hidden="true" hidden><span class="dj-box"><span class="dj-fig"></span><span class="dj-disc"></span></span><span class="dj-notes"></span></div>
          <div class="bt-stage"><div class="bt-grid">${Array.from({ length: C.CARDS }, (_, i) => `<div class="bt-card" data-i="${i}"><span class="pic"></span><b class="lb" lang="${LG()}"></b><i class="mk" aria-hidden="true"></i></div>`).join('')}</div><div class="bt-teach" aria-hidden="true"></div>
            <div class="bt-pr" hidden aria-live="polite"><b class="pr-t">Practice!</b><p class="pr-s">Feel the beat. Start on “Go!”</p><div class="pr-n" aria-hidden="true"></div></div><b class="bt-go" aria-hidden="true">Go!</b><p class="bt-tut" aria-hidden="true">${TUT_IC}<b>Practice</b></p></div>
          <p class="bt-snd" hidden role="status"><span>The sound stopped.</span><button type="button" class="ghost slim">Turn sound on</button></p>
          <div class="bt-bot"><span class="bt-dots" aria-hidden="true">${'<i></i>'.repeat(8)}</span><button class="bt-pause" type="button" aria-label="Pause">${PAUSE_IC}<span>Pause</span></button></div>
          <div class="bt-ov" hidden role="dialog" aria-modal="true" aria-label="Paused"><b class="ov-t">Paused</b><p class="ov-m"></p><div class="btns"><button class="cta" type="button" data-a="resume">Resume</button><button class="ghost" type="button" data-a="noscore" hidden>Continue without scoring</button><button class="ghost" type="button" data-a="quit">Quit</button></div></div>
        </div></section>`;
      const q = (s) => v.querySelector(s);
      E = { root: q('.bt'), intro: q('.bt-intro'), play: q('.bt-play'), mic: q('.bt-mic'), start: q('.bt-start'), prac: q('.bt-prac'), round: q('.bt-round'), mode: q('.bt-mode'), pips: [...v.querySelectorAll('.bt-pips i')],
        cards: [...v.querySelectorAll('.bt-card')], teach: q('.bt-teach'), dots: [...v.querySelectorAll('.bt-dots i')], pause: q('.bt-pause'), ov: q('.bt-ov'), ovT: q('.ov-t'), ovM: q('.ov-m'),
        pr: q('.bt-pr'), prT: q('.pr-t'), prS: q('.pr-s'), prN: q('.pr-n'), go: q('.bt-go'), snd: q('.bt-snd') };
      InApp.wire(v);                                                    // 82단계: 앱 안 브라우저면 '크롬/사파리에서 열기'
      E.snd.querySelector('button').addEventListener('click', () => { Sound.unlock(); try { Sound.revive(true); } catch (e) { /* 무시 */ } if (G && G.run && G.run.snd === 'off') { G.audio = true; G.run.snd = 'lost'; G.run.lostAt = now(); G.run.soft = true; } });      // 누른 자리에서 소리를 다시 켬
      v.querySelectorAll('.bt-w').forEach((b) => b.addEventListener('click', () => { Sound.unlock(); sayWord(G.words[+b.dataset.i].ko); }));
      v.querySelectorAll('.bt-spd button').forEach((b) => b.addEventListener('click', () => setSpeed(+b.dataset.s)));
      E.start.addEventListener('click', () => onStart(true));
      E.prac.addEventListener('click', () => onStart(false));
      E.pause.addEventListener('click', () => pause('user'));
      E.ov.querySelector('[data-a="resume"]').addEventListener('click', () => onResume(true));
      E.ov.querySelector('[data-a="noscore"]').addEventListener('click', () => onResume(false));
      E.ov.querySelector('[data-a="quit"]').addEventListener('click', exit);
      L.on(document, 'visibilitychange', () => { if (document.hidden) pause('hidden'); });       // 다른 앱·탭으로 가면 자동으로 멈춤
      L.on(window, 'pagehide', () => pause('hidden'));
      micUI('probing');
      const me = G;
      L.later(() => { if (G === me && G.phase === 'intro' && E.start.disabled) micUI('slow'); }, 2500);      // 받아쓰기 확인이 늦으면 연습부터 할 수 있게
      Ear.probe().then((d) => {
        if (!L || !L.alive || G !== me) return;
        if (d) {
          try {
            offs.push(d.onPartial((e) => { if (G === me && G.scored) { G.stream.partial(e && e.text, pnow()); G.dirty = true; log('partial', { text: e && e.text }); } }));
            offs.push(d.onFinal((e) => { if (G === me && G.scored) { G.stream.final(e && e.text, pnow()); G.dirty = true; log('final', { text: e && e.text }); } }));
            offs.push(d.onState((e) => earState(me, e || {})));
          } catch (err) { /* 못 붙이면 채점 없이 */ }
        }
        if (G.phase === 'intro') micUI(d ? 'ready' : 'none');
      });
    }

    function setSpeed(x) {
      if (!G || G.phase !== 'intro' || SPEEDS.indexOf(x) < 0) return;          // 시작한 뒤(마이크를 기다리는 동안 포함)에는 바꾸지 않음
      Sound.unlock(); Sound.tap();
      G.spd = x; G.B = 60 / (G.bpm * x);
      v.querySelectorAll('.bt-spd button').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.s === x)));
      try { Pet.kv.set('beat:spd', String(x)); } catch (e) { /* 무시 */ }
      log('speed', { spd: x });
    }

    /* ── 시작 전 안내: 채점을 쓸 수 있는지 정확히 알림 ── */
    const MIC_TEXT = {
      probing: '',      // 323: 안내 문장 뺌 (마이크를 쓸 수 있으면 Start만)
      slow: 'Still checking the microphone. You can start now without scoring.',
      ready: '',
      none: 'Speech scoring is not available in this browser. Say the words out loud with the beat.',
      starting: 'Waiting for the microphone…',
      not_granted: 'The microphone is not allowed, so answers cannot be checked. You can play without scoring.',
      dismissed: 'The microphone question was closed. Press Start to try again.',
      get unavailable() { return (tp && tp.zv ? 'Chinese' : tp && tp.jv ? 'Japanese' : 'Korean') + ' speech recognition is not available here. You can play without scoring.'; },
      rate_limited: 'Speech recognition is busy. Try again in a moment, or play without scoring.',
      upstream_error: 'Speech recognition is not working right now. Try again, or play without scoring.',
      no_answer: 'The microphone did not answer. Try again, or start without scoring.',
    };
    function micUI(s) {
      if (!E) return;
      E.root.dataset.mic = s; E.mic.textContent = MIC_TEXT[s] || MIC_TEXT.upstream_error;
      const can = !!Ear.api && ['ready', 'dismissed', 'rate_limited', 'upstream_error', 'no_answer'].indexOf(s) >= 0;
      E.start.hidden = !can && s !== 'probing' && s !== 'starting';
      E.start.disabled = !can; E.start.textContent = s === 'ready' ? 'Start' : 'Try again';
      if (s === 'probing' || s === 'starting') E.start.textContent = 'Start';
      E.prac.hidden = s === 'probing' || s === 'ready';
      E.prac.disabled = false;                                          // 마이크를 기다리는 동안에도 채점 없이 시작할 수 있음 (그 기다림은 취소)
      E.prac.classList.toggle('cta', !can && s !== 'probing' && s !== 'starting'); E.prac.classList.toggle('ghost', can);
      if (!can && !E.prac.hidden) E.prac.textContent = s === 'none' ? 'Start' : 'Start without scoring';
      else E.prac.textContent = 'Start without scoring';
    }
    function earStart() {                                               // 반드시 누른 그 자리에서 바로 불러야 함
      const d = Ear.api; if (!d) return Promise.reject({ code: 'unavailable' });
      let p; try { p = d.start({ language: tp && tp.zv ? 'zh' : tp && tp.jv ? 'ja' : 'ko' }); } catch (e) { p = Promise.reject(e); }
      return Promise.resolve(p);
    }
    function earStop() {                                                // 마지막 글자까지 받고 끝냄 (오래 걸리면 4초에서 그만 기다림)
      const d = Ear.api; if (!d) return Promise.resolve();
      let p; try { p = d.stop(); } catch (e) { p = null; }
      return Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, 4000))]);
    }
    function earState(me, e) {
      if (G !== me) return;
      const t = pnow(); log('state', { state: e.state, reason: e.reason });
      if (e.state === 'listening') { if (!G.hearing) { G.hearing = true; G.listen.push([t, null]); } }
      else if (e.state === 'finishing' || e.state === 'idle') {
        if (G.hearing) { G.hearing = false; const last = G.listen[G.listen.length - 1]; if (last && last[1] == null) last[1] = t; }
        if (e.state === 'idle' && G.phase === 'play' && G.mode === 'score' && e.reason !== 'stopped') relisten(me, e.reason || 'upstream_error');      // 54단계: 듣기가 끊겨도 게임은 멈추지 않음 → 조용히 다시 듣기 (끊긴 동안의 카드는 결과에 'Not checked')
      }
    }
    /* 54단계: 많이 틀리거나 인식이 끊겨도 멈추지 않고 끝까지. 다시 켜 보고(최대 12번), 안 되면 남은 카드는 채점 없이 그대로 진행 → 끝에 결과로 알려 줌 */
    function relisten(me, why) {
      if (G !== me || G.re) return;
      G.reN = (G.reN || 0) + 1; log('mic-drop', { why, n: G.reN });
      if (!G.reNote) { G.reNote = true; micNote('Keep going! Words said while listening restarts show as “Not checked”.'); }
      if (why === 'not_granted' || G.reN > 12) return;                // 마이크 권한이 사라짐 / 너무 자주 끊김: 채점 없이 끝까지
      G.re = true;
      L.later(() => {
        if (G !== me || G.phase !== 'play') { if (G === me) G.re = false; return; }
        earStart().then(() => { if (G === me) { G.re = false; log('mic-back'); } }, (err) => { if (G === me) { G.re = false; log('mic-lost', { code: err && err.code }); } });
      }, why === 'rate_limited' ? 1500 : 250);
    }
    function micNote(text) {
      if (!E || !E.play) return; let n = E.play.querySelector('.bt-mnote');
      if (!n) { n = document.createElement('p'); n.className = 'bt-mnote'; n.setAttribute('role', 'status'); E.play.appendChild(n); }
      n.textContent = text; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on');
      clearTimeout(G.mnT); G.mnT = setTimeout(() => n.classList.remove('on'), 3800);
    }
    function onStart(scored) {
      if (!G) return;
      if (G.phase === 'asking' && !scored) { G.ask = (G.ask || 0) + 1; earStop(); G.phase = 'intro'; log('mic-cancel'); }      // 마이크 기다림을 그만두고 채점 없이
      if (G.phase !== 'intro') return;
      Sound.unlock(); AudioHub.voiceReset();
      const go = () => {
        if (!L.alive || !G) return;
        G.mode = scored ? 'score' : 'practice'; G.scored = scored;
        if (!G.started) { G.started = true; try { Pet.kv.set('beat:' + tp.id, JSON.stringify(G.hist)); } catch (e) { /* 무시 */ } }      // 실제로 시작한 게임만 이력에 남김
        E.intro.hidden = true; E.play.hidden = false; DJ.mount(E.play); begin(0);      // 30단계: DJ는 놀이 화면이 열릴 때 지금 펫으로
      };
      if (!scored) { go(); return; }
      G.phase = 'asking'; micUI('starting');
      const ask = G.ask = (G.ask || 0) + 1, me = G;
      earStart().then(() => { if (G === me && G.ask === ask && G.phase === 'asking') go(); }, (err) => { if (!L.alive || G !== me || G.ask !== ask) return; G.phase = 'intro'; micUI(MIC_TEXT[err && err.code] ? err.code : 'upstream_error'); log('mic-fail', { code: err && err.code }); });
      /* 마이크가 끝내 답하지 않으면(질문 창이 닫히지 않음 등) 시작 화면이 '기다리는 중'에 영원히 머물렀음 → 12초 뒤 기다림을 취소하고 다시 고를 수 있게 */
      L.later(() => { if (G === me && G.ask === ask && G.phase === 'asking') { G.ask++; earStop(); G.phase = 'intro'; micUI('no_answer'); log('mic-timeout'); } }, MIC_WAIT);
    }

    /* ── 재생 구간: r0 라운드부터 끝까지의 박 목록을 한 번에 정함 ── */
    async function begin(r0) {
      const me = G; G.phase = 'starting'; paintRound(r0); status();
      Sound.unlock();
      for (let i = 0; i < 14 && Sound.clock() == null; i++) await L.wait(50);
      if (G !== me || G.phase !== 'starting') return;
      G.audio = Sound.clock() != null;                                  // 소리를 못 쓰면 소리 없이 (비트 표시는 그대로) + 'Turn sound on'
      AudioHub.solo(true);                                              // 평소 배경음악은 멈추고 리듬 트랙 하나만
      const beats = [];
      const teach = r0 === 0 && !G.taught;                             // 처음: 네 단어를 박자에 맞춰 세 번 보여 주고(12박) 8박 쉼. 다시 시작할 때는 4박만 셈
      /* 27단계: 단어 소개 12박 → 세기 8박(Practice! 1~8 + 안내) → 1라운드(Go!) → 사이 8박(Practice: 다음 카드를 미리 보며 연습) → 2라운드(Go!) → …
         (24단계의 노란 연습 라운드는 뺌: 사이 8박이 곧 연습) */
      if (teach) { for (let k = 0; k < C.TEACH * 4; k++) beats.push({ kind: 'teach', r: 0, k, w: k % 4 }); for (let k = 0; k < C.REST; k++) beats.push({ kind: 'rest', r: 0, k }); }
      else for (let k = 0; k < C.LEAD; k++) beats.push({ kind: 'lead', r: r0, k });
      const goN = 0, goW = 0.5;        // 323: Go! = 첫 카드 박 (예전 81단계: Go! 뒤 1박 이상 쉼 → 'Go! 하고 1초 뒤에 시작'이 헷갈림). 첫 카드는 0.5초 일찍 말해도 채점
      for (let r = r0; r < C.ROUNDS; r++) {
        for (let k = 0; k < goN; k++) beats.push({ kind: 'go', r, k });
        for (let i = 0; i < C.CARDS; i++) beats.push({ kind: 'card', r, i, k: i });
        if (r < C.ROUNDS - 1) for (let k = 0; k < C.GAP; k++) beats.push({ kind: 'gap', r: r + 1, k });
      }
      beats.push({ kind: 'out', r: C.ROUNDS - 1, k: 0 }, { kind: 'out', r: C.ROUNDS - 1, k: 1 });
      const lat = G.audio ? Sound.outLatency() : 0, t0 = now() + 0.35;      // lat: 예약한 소리가 스피커로 나오기까지 → 화면도 그만큼 늦춰 맞춤
      const run = G.run = { soft: true, n: ++G.runs, r0, t0, lat, beats, nextA: 0, shown: -9, bus: null, ctx: null, aoff: 0, hw: null, snd: G.audio ? 'ok' : 'off', lostAt: 0, timer: 0, raf: 0,      // 54단계 soft: 소리가 끊겨도 멈추지 않고 화면 박자로 계속 ('Turn sound on' 단추만 보임)
        c0: beats.findIndex((b) => b.kind === 'card'), ends: [], paid: new Set(), goAt: -1, prMode: '', goN, goW };
      if (G.audio && !audioOn(run)) { run.snd = 'lost'; run.lostAt = now(); }
      beats.forEach((b, n) => { if (b.kind === 'card') { G.cards.push({ w: G.rounds[b.r][b.i], t: t0 + n * G.B, e: t0 + n * G.B + lat, r: b.r, i: b.i, run: run.n, off: G.mode !== 'score', early: b.i === 0 ? goW + 0.05 : undefined }); if (b.i === C.CARDS - 1) run.ends.push([b.r, n]); } });
      sndUI(run);
      { const from = G.dropFrom != null ? G.dropFrom : (teach ? 0 : null); if (from != null) { const c0 = G.cards.find((c) => c.run === run.n); run.drop = [from, c0.e - goW + 0.1]; G.dropFrom = null; } }      // 연습·카운트 동안 한 말은 채점하지 않음: 첫 카드 박 + 0.25초 전에 도착한 글자는 버림 (받아쓰기는 말한 뒤 0.3초 넘게 지나야 옴)
      G.phase = 'play'; status(); log('run', { r0, t0: +t0.toFixed(3), audio: !!G.audio });
      run.timer = L.every(tick, 25);
      const loop = () => { if (G === me && G.run === run) { draw(now()); run.raf = requestAnimationFrame(loop); } };
      run.raf = requestAnimationFrame(loop);
      tick();
    }
    /* ── 오디오: 이번 재생 구간의 리듬 줄을 만들고, 화면 시계 ↔ 오디오 시계 차이(aoff)를 잼. 이미 지난 박은 건너뜀(밀린 소리를 한꺼번에 내지 않음) ── */
    function audioOn(run) {
      const c = Sound.context(), a = Sound.clock(); if (!c || a == null) return false;
      const bus = Sound.beatRun(); if (!bus) return false;
      run.bus = bus; run.ctx = c; run.aoff = run.offF = a - now(); run.slewAt = now(); run.hw = [now(), a]; run.snd = 'ok'; run.lostAt = 0; run.back = null;
      while (run.nextA < run.beats.length && run.t0 + run.nextA * G.B + run.aoff < a + 0.03) run.nextA++;
      return true;
    }
    function audioLost(run, why) {
      if (run.snd !== 'ok') return;
      run.snd = 'lost'; run.lostAt = now(); run.back = null; log('audio-lost', { why });
      if (run.bus) { try { run.bus.stop(); } catch (e) { /* 무시 */ } run.bus = null; }      // 예약해 둔 소리는 바로 조용히
      try { Sound.revive(false); } catch (e) { /* 무시 */ }
      sndUI(run);
    }
    /* 25ms마다: 오디오 시계가 실제로 가는지(화면 시계와 비교), 같은 장치인지 확인. 돌아오면 다음 박부터 이어서 */
    function health(run) {
      if (!G.audio || run.snd === 'off') return;
      const c = Sound.context(), a = Sound.clock(), w = now();
      if (run.snd === 'ok') {
        if (a == null || c !== run.ctx) { audioLost(run, a == null ? 'suspended' : 'context'); return; }
        if (w - run.hw[0] >= 0.3) { const dw = w - run.hw[0], da = a - run.hw[1]; run.hw = [w, a]; if (da < dw * 0.5) { audioLost(run, 'frozen'); return; } }
        /* 두 시계가 조금씩 어긋나면(장치마다 속도 차이, 짧은 끊김) 박 간격이 튀지 않게 아주 천천히 따라감(초당 최대 4ms = 0.4%). 0.2초 넘게 벌어졌을 때만 한 번에 맞춤 */
        const off = a - w, dt = Math.min(0.1, w - (run.slewAt || w)); run.slewAt = w;
        run.offF = run.offF == null ? off : run.offF + (off - run.offF) * 0.1;            // 오디오 시각은 덩어리로 갱신되므로 부드럽게 본 값을 씀
        if (Math.abs(off - run.aoff) > 0.2) { log('resync', { by: +(off - run.aoff).toFixed(3) }); run.aoff = run.offF = off; }
        else { const err = run.offF - run.aoff; if (Math.abs(err) > 0.004) { const st = Math.sign(err) * Math.min(Math.abs(err) - 0.004, 0.004 * dt); run.aoff += st; run.slew = (run.slew || 0) + st; } }
        return;
      }
      if (a == null) { run.back = null; if (w - (run.tryAt || 0) > 1) { run.tryAt = w; try { Sound.revive(false); } catch (e) { /* 무시 */ } } }
      else if (!run.back || run.back.c !== c) run.back = { c, w, a };
      else if (w - run.back.w >= 0.25) { if (a - run.back.a >= (w - run.back.w) * 0.6 && audioOn(run)) { log('audio-back'); sndUI(run); return; } run.back = { c, w, a }; }
      if (!run.soft && w - run.lostAt > LOST_PAUSE) pause('audio');      // 소리가 1.5초 넘게 안 돌아옴: 멈추고 알림 (Resume을 누르면 소리를 다시 켜고 그 라운드부터)
    }
    function sndUI(run) { if (E && E.snd) E.snd.hidden = !(run && (run.snd === 'lost' || run.snd === 'off')); }
    /* ── 22단계 음악: 밝은 팝·펑크 그루브. 박(B)·마디(4박) 구조와 박 배치는 그대로, 16분(B/4) 격자 위에만 예약 ──
       마디 첫 박 = 킥 크게 + 코드, 2·4박 = 손뼉, 8분 뒷박 = 하이햇, 베이스 = 코드 뿌리음(C–Am–F–G).
       말하는 카드 구간은 비워 둠(킥·손뼉·작은 하이햇·마디 첫 코드), 단어 소개·사이 구간은 조금 더 채우고, 구간 마지막 박에는 짧은 필인 */
    const PROG = [{ r: 130.81, c: [261.63, 329.63, 392.0] }, { r: 110.0, c: [220.0, 261.63, 329.63] }, { r: 87.31, c: [220.0, 261.63, 349.23] }, { r: 98.0, c: [246.94, 293.66, 392.0] }];
    function hit(run, n) {                                              // n번째 박의 소리를 그 박의 오디오 시각에 예약
      const b = run.beats[n], d = run.bus && run.bus.node; if (!d) return;
      const B = G.B, s = B / 4, at = run.t0 + n * B + run.aoff;
      const H = (k, t, v, x) => Sound.beatHit(k, t, v, d, x);
      const pos = (b.kind === 'card' || b.kind === 'pcard' ? b.i : b.k) % 4, ch = PROG[Math.floor(n / 4) % 4];
      if (b.kind === 'out') { if (b.k === 0) { H('kick', at, 1); H('crash', at, 1); H('bass', at, 0.9, { f: PROG[0].r, d: B * 1.4 }); H('stab', at, 0.9, { fs: PROG[0].c, d: B * 1.2 }); H('bell', at, 0.8); } return; }
      const card = b.kind === 'card' || b.kind === 'pcard', count = b.kind === 'rest' || b.kind === 'lead';
      const last = (b.kind === 'gap' || b.kind === 'rest') && b.k === C.GAP - 1 || b.kind === 'lead' && b.k === C.LEAD - 1 || b.kind === 'teach' && b.k === C.TEACH * 4 - 1;
      H('kick', at, pos === 0 ? 1 : 0.72);                                                         // 박마다 킥, 마디 첫 박을 강조
      if (pos === 1 || pos === 3) H('clap', at, card ? 0.72 : 0.78);
      if ((b.kind === 'card' && b.i === 0) || (b.kind === 'teach' && b.k === 0)) H('crash', at, 0.85);           // 81단계: 라운드 시작 = Go! 박           // 라운드·단어 소개의 첫 박
      if (count) H('wood', at, pos === 0 ? 0.7 : 0.5);                                             // 세는 박 (연습·다시 시작) — 27단계: 호루라기와 함께 작게
      H('hat', at + 2 * s, card ? 0.58 : 0.62);
      H('hat', at + s, card ? 0.16 : 0.22); H('hat', at + 3 * s, card ? 0.2 : 0.28);                // 16분 잔박 (말하는 구간은 더 작게)
      if (b.kind === 'gap' || b.kind === 'teach' || (card && b.r >= 4)) for (let q = 0; q < 4; q++) H('shaker', at + q * s, q % 2 ? 0.6 : 0.34);      // 뒤쪽 라운드는 셰이커를 더함
      if (b.kind === 'gap' && pos === 3 && !last) H('ohat', at + 3 * s, 0.7);
      if (card) { if (pos % 2 === 0) H('bass', at, 0.85, { f: ch.r, d: B * 0.42 }); }
      else if (count) H('bass', at, 0.75, { f: ch.r, d: B * 0.3 });
      else { H('bass', at, 0.78, { f: ch.r, d: s * 1.4 }); H('bass', at + 2 * s, 0.5, { f: ch.r * 2, d: s * 0.8 }); if (pos % 2) H('bass', at + 3 * s, 0.46, { f: ch.r * 1.5, d: s * 0.7 }); }
      if (pos === 0) H('stab', at, card ? 0.62 : 0.62, { fs: ch.c, d: card ? B * 0.35 : B * 0.25 });
      if (!card && !count && pos % 2 === 1) H('stab', at + 2 * s, 0.45, { fs: ch.c, d: s * 0.8 });
      if (last) { H('snare', at + s, 0.4); H('tom', at + 2 * s, 0.55, 196); H('tom', at + 2.5 * s, 0.6, 165); H('snare', at + 3 * s, 0.7); H('snare', at + 3.5 * s, 0.85); }      // 필인 → 다음 첫 박
      /* 27단계: 호루라기로 박을 맞추는 재미 (참고 영상의 느낌을 새로 만든 것) — 세는 박마다 '삑', 라운드 첫 카드(Go!)에 길게 '삐익', 말하는 카드마다 짧게 '삑',
         사이 8박(Practice)은 앞 3박에 '삑삑 삑삑 삑 삐익' 부르기 + 아고고 벨 엇박 + 큰북 */
      if (count) H('whistle', at, pos === 0 ? 0.95 : 0.8);
      if (b.kind === 'card' && b.i === 0) H('whistleL', at, 0.95);      // 323: Go! = 첫 카드
      else if (card) H('whistle', at, b.i === 0 ? 0.7 : 0.5);
      if (b.kind === 'teach') H('whistle', at, 0.38);
      if (b.kind === 'gap') {
        if (b.k <= 1) { H('whistle', at, 0.85); H('whistle', at + 2 * s, 0.75); }
        else if (b.k === 2) { H('whistle', at, 0.85); H('whistleL', at + 2 * s, 0.8); }
        if (b.k >= 3 && !last) { H('agogo', at, 0.8, { hi: true }); H('agogo', at + 2 * s, 0.7, { hi: false }); if (pos % 2) H('agogo', at + 3 * s, 0.6, { hi: true }); }
        if (pos === 1 || pos === 3) H('surdo', at, 0.8);
      }
      if (b.kind === 'teach') { H('agogo', at + 2 * s, 0.5, { hi: pos % 2 === 0 }); if (pos === 3) H('surdo', at, 0.6); }
    }
    function tick() {
      const run = G && G.run; if (!run || G.phase !== 'play') return;
      health(run); if (!G || G.run !== run || G.phase !== 'play') return;
      if (run.snd === 'ok' && run.bus) {
        const a = Sound.clock();
        if (a != null) while (run.nextA < run.beats.length && run.t0 + run.nextA * G.B + run.aoff < a + 0.22) {
          try { hit(run, run.nextA); } catch (e) { log('audio-error', { msg: String(e && e.message).slice(0, 80) }); audioLost(run, 'error'); break; }
          run.nextA++;
        }
      }
      const t = now();
      if (run.drop && pnow() >= run.drop[1]) { G.stream.drop(run.drop[0], run.drop[1]); run.drop = null; G.dirty = true; }
      draw(t);
      pay(run, t);
      if (G.dirty && t - (G.markedAt || 0) > 0.3) { try { marks(t); } catch (e) { log('marks-error', { msg: String(e && e.message).slice(0, 80) }); } }
      if (t >= run.t0 + run.beats.length * G.B + run.lat) finish();
    }
    /* 22단계: 라운드 8장을 끝까지 하면 그때 바로 +1 코인 (같은 판·같은 라운드는 한 번만). 끝 화면에서는 모은 코인을 한 번 더 좌르륵 보여 줌 */
    function pay(run, t) {
      for (const [r, ne] of run.ends) {
        if (run.paid.has(r) || t - run.lat < run.t0 + (ne + 1) * G.B) continue;
        run.paid.add(r);      // 78단계: 라운드마다 주던 +1 코인은 없앰 — 끝까지 해서 성공하면 한 번에 +50 (results)
        log('round', { r });
      }
    }
    function draw(t) {
      const run = G && G.run; if (!run || !E) return;
      const tv = t - run.lat;              // 스피커로 나오는 때에 화면을 맞춤
      DJ.tick((tv - run.t0) / G.B);
      const n = Math.floor((tv - run.t0) / G.B);
      if (n === run.shown) return; run.shown = n;
      const b = run.beats[Math.max(0, Math.min(run.beats.length - 1, n))];
      if (b.kind === 'gap' && b.k === 1 && G.audio && run.latAt !== n) { run.latAt = n; const l = Sound.outLatency(); if (Math.abs(l - run.lat) > 0.04) run.lat = l; }      // 출력 지연이 크게 바뀌었으면(이어폰 연결 등) 라운드 사이에만 반영
      if (b.r !== G.shown) paintRound(b.r);                             // 사이 4박이 시작될 때 다음 8장이 한꺼번에 바뀜 (한 장씩 늦게 뜨지 않음)
      const isCard = b.kind === 'card' || b.kind === 'pcard', on = n >= 0 && isCard ? b.i : -1;
      E.cards.forEach((el, i) => { el.classList.toggle('on', i === on); el.classList.toggle('past', isCard && i < on || b.kind === 'out'); });
      /* 점 8개 = 8박: 카드 8장·쉬는 8박은 1→8로 하나씩 차오름. 다시 시작할 때 세는 4박은 5→8. 단어 소개 때는 숨김 */
      const di = n < 0 ? -1 : isCard ? b.i : b.kind === 'gap' || b.kind === 'rest' ? b.k : b.kind === 'lead' ? 4 + b.k : -1;
      E.dots.forEach((el, i) => { el.classList.toggle('on', i === di); el.classList.toggle('done', di >= 0 && i < di); });
      const seg = n < 0 ? (run.beats[0].kind === 'teach' ? 'teach' : 'lead') : b.kind;
      E.root.dataset.seg = seg; G.beat = n;
      practice(run, n, b, seg);
      if (seg === 'teach') { E.round.textContent = 'Words'; if (n >= 0) showTeach(b); }
      else { if (b.kind !== 'lead' && !G.taught) G.taught = true; if (E.teach.firstChild) clearTeach(); E.round.textContent = seg === 'rest' || seg === 'gap' ? 'Practice' : `Round ${G.shown + 1}/${C.ROUNDS}`; E.root.classList.toggle('prac', seg === 'gap'); }      // 27단계: 사이 8박 = Practice
    }
    /* 7번: 연습 8박(처음 한 번) · 다시 시작할 때 세는 4박. 같은 draw(화면 시계 = 소리와 같은 박)에서 숫자를 바꿈 → 소리와 어긋나지 않음.
       연습 박에 들린 말은 채점하지 않음(첫 카드 직전까지의 받아쓰기는 버림). 마지막 박 = Ready?, 첫 카드 박 = Go! + 첫 카드 강조 */
    function practice(run, n, b, seg) {
      const pre = false;
      const on = seg === 'rest' || seg === 'lead' || pre;
      E.pr.hidden = !on; E.pr.classList.toggle('only', pre);
      if (on && pre) { run.prMode = 'pre'; E.prT.textContent = 'Ready?'; E.pr.classList.add('ready'); }
      else if (on) {
        const cnt = seg === 'rest' ? C.REST : C.LEAD;
        if (run.prMode !== seg) {
          run.prMode = seg;
          E.prN.innerHTML = `<span class="g n${cnt}">${Array.from({ length: cnt }, (_, x) => `<i>${x + 1}</i>`).join('')}</span>`;      // 24단계: 1 2 3 4 5 6 7 8 한 줄
          E.prS.textContent = seg === 'rest' ? 'Feel the beat. Start on “Go!”' : 'Start on “Go!”';
        }
        const k = n < 0 ? -1 : b.k, ready = k === cnt - 1;
        E.prT.textContent = ready ? 'Ready?' : seg === 'rest' ? 'Practice!' : 'Get ready';
        E.pr.classList.toggle('ready', ready);
        E.prN.querySelectorAll('i').forEach((el, i) => { el.classList.toggle('on', i === k); el.classList.toggle('done', i < k); });
      }
      { const nb = n >= 0 ? run.beats[n + 1] : null, nx = !!nb && nb.kind === 'card' && nb.i === 0; E.cards.forEach((el, i) => el.classList.toggle('next', nx && i === 0)); }      // 323: Ready? 박에 첫 카드를 미리 알려 줌      // 81단계: Go! 동안 첫 카드를 미리 알려 줌
      if (n >= 0 && b.kind === 'card' && b.i === 0 && run.goAt !== n) { run.goAt = n; E.go.classList.remove('on'); void E.go.offsetWidth; E.go.classList.add('on'); log('go', { n }); }      // 27단계: 라운드마다 첫 카드에 Go!
    }
    /* 단어 소개: 박마다 카드 한 장이 오른쪽에서 들어오고, 앞 카드는 왼쪽으로 나감 */
    function showTeach(b) {
      const w = G.words[b.w], old = E.teach.querySelector('.bt-tc:not(.out)');
      if (old) { old.classList.add('out'); L.later(() => old.remove(), 320); }
      const el = document.createElement('div'); el.className = 'bt-tc'; el.dataset.w = b.w; el.dataset.k = b.k;
      el.innerHTML = `<span class="pic">${picOf(w)}</span>${hasPic(w) ? `<b lang="${LG()}">${tp && tp.zv && w.zv ? ZV.rubyWord(w.zv.hanzi, w.zv.pinyin) : esc(w.ko)}</b>` : ''}${w.en ? `<i>${esc(w.en)}</i>` : ''}`;
      E.teach.appendChild(el);
    }
    function clearTeach() { [...E.teach.children].forEach((el) => { if (!el.classList.contains('out')) { el.classList.add('out'); L.later(() => el.remove(), 320); } }); }
    function paintRound(r) {
      G.shown = r;
      const row = r < 0 ? PRACTICE : G.rounds[r];                    // r = −1: 연습 라운드 (네 단어를 소개한 순서대로 두 번)
      E.cards.forEach((el, i) => { const w = G.words[row[i]], lb = el.querySelector('.lb'); el.querySelector('.pic').innerHTML = picOf(w); lb.textContent = w.ko; lb.style.setProperty('--n', Math.max(2, [...w.ko].length)); el.classList.toggle('noart', !hasPic(w)); el.dataset.w = row[i]; el.classList.remove('on', 'past', 'ok'); });
      E.round.textContent = r < 0 ? 'Practice' : `Round ${r + 1}/${C.ROUNDS}`;
      E.pips.forEach((p, i) => p.classList.toggle('cur', i === r));
    }
    function status() {
      if (!E) return;
      E.root.dataset.phase = G.phase; E.root.dataset.mode = G.mode;
      E.mode.innerHTML = (G.mode === 'score' ? `${MIC_IC}<span>Listening</span>` : '') + (G.spd !== 1 ? `<b class="bt-x" aria-label="${SPD_NAME[G.spd]}">${G.spd}×</b>` : '');
    }
    /* 듣고 있지 않던 때의 카드는 '확인 못 함'으로 */
    function withOff(cards) {
      return cards.map((c) => { if (c.off) return c; const on = G.listen.some(([a, b]) => a <= c.e + 0.1 && (b == null || b >= c.e + G.B * 0.4)); return on ? c : Object.assign({}, c, { off: true }); });
    }
    function judgeAll(upto) {
      const cards = withOff(G.cards.filter((c) => upto == null || c.t <= upto));
      return { cards, res: C.align(cards.map((c) => ({ w: c.w, t: c.e, off: c.off, early: c.early })), G.stream.all(), G.vocab, { late: 6 }) };
    }
    /* 진행 중 표시: 확실히 들린 카드에만 작은 체크. 아직 결과가 안 온 카드는 그대로 둠(오답으로 표시하지 않음) */
    function marks(t) {
      G.dirty = false; G.markedAt = t;
      if (!G.scored || !E) return;
      const { cards, res } = judgeAll(t);
      cards.forEach((c, k) => { if (c.r === G.shown && res[k].st === 'ok' && E.cards[c.i]) E.cards[c.i].classList.add('ok'); });      // 화면에 있는 라운드의 카드만
      for (let r = 0; r < C.ROUNDS; r++) { const idx = cards.map((c, k) => (c.r === r ? k : -1)).filter((k) => k >= 0); if (idx.length === C.CARDS && idx.filter((k) => res[k].st === 'ok').length >= 6) E.pips[r].classList.add('ok'); }
    }
    function stopRun() {
      const run = G && G.run; if (!run) return;
      L.clear(run.timer); cancelAnimationFrame(run.raf); if (run.bus) run.bus.stop();
      G.run = null;
      if (E) { E.cards.forEach((el) => el.classList.remove('on')); E.dots.forEach((el) => el.classList.remove('on', 'done')); E.teach.innerHTML = ''; E.pr.hidden = true; E.go.classList.remove('on'); E.root.classList.remove('prac'); E.snd.hidden = true; }
    }
    /* ── 일시정지: 소리·카드·채점이 함께 멈춤. 하던 라운드는 버리고, 다시 시작하면 그 라운드 첫 카드부터 ── */
    const WHY = { user: '', hidden: '', audio: 'The sound stopped. Press Resume to turn it back on and play this round again.', 'mic:viewer_stopped': 'Listening was stopped.', 'mic:hidden': '', 'mic:time_limit': 'Listening reached its time limit.',
      'mic:rate_limited': 'Speech recognition is busy.', 'mic:not_granted': 'The microphone is no longer allowed.', 'mic:upstream_error': 'Speech recognition stopped working.' };
    function pause(why) {
      if (!G || G.phase !== 'play' || !G.run) return;
      const run = G.run, t = now(), n = Math.floor((t - run.t0) / G.B), b = run.beats[Math.max(0, Math.min(run.beats.length - 1, n))];
      if (n >= 0 && b.kind === 'out') return;                           // 마지막 두 박: 곧 끝나므로 그대로 끝냄
      const rr = Math.max(0, n < 0 ? run.r0 : b.r);                     // 다시 할 라운드 (사이 4박이면 다음 라운드; 소개·연습 중이면 1라운드)
      stopRun();
      const first = G.cards.find((c) => c.run === run.n && c.r === rr);
      G.cards = G.cards.filter((c) => !(c.run === run.n && c.r >= rr));  // 끝까지 못 간 라운드의 카드는 집계에서 뺌
      const gw = run.goW || (run.goN || 1) * G.B, d0 = first && first.t - gw <= t ? first.e - gw - 0.1 : null, d1 = run.drop ? run.drop[0] : null;
      G.resume = { r: rr, drop: d0 != null && d1 != null ? Math.min(d0, d1) : (d0 != null ? d0 : d1), mic: why.indexOf('mic:') === 0 };
      G.phase = 'paused'; status(); log('pause', { why, r: rr });
      if (G.mode === 'score' && !G.resume.mic) earStop();
      E.ovT.textContent = 'Paused'; E.ovM.textContent = WHY[why] != null ? WHY[why] : WHY['mic:upstream_error']; E.ovM.hidden = !E.ovM.textContent;
      E.ov.querySelector('[data-a="noscore"]').hidden = !(G.mode === 'score' && G.resume.mic);
      E.ov.hidden = false;
      const f = E.ov.querySelector('[data-a="resume"]'); if (f && !document.hidden) f.focus({ preventScroll: true });
    }
    function onResume(keepScore) {
      if (!G) return;
      if (G.phase === 'resuming' && !keepScore) { G.ask = (G.ask || 0) + 1; earStop(); G.phase = 'paused'; log('mic-cancel'); }      // 마이크 기다림을 그만두고 채점 없이 계속
      if (G.phase !== 'paused') return;
      Sound.unlock(); try { Sound.revive(true); } catch (e) { /* 무시 */ }      // 누른 자리에서: 멈춘 오디오를 다시 켜거나 새로 만듦
      const go = () => {
        if (!L.alive || !G || G.phase !== 'resuming') return;
        if (G.resume.drop != null) { G.stream.drop(G.resume.drop, pnow() + 0.001); G.dropFrom = G.resume.drop; }      // 다시 하는 라운드에서 앞서 들은 글자는 버림 (두 번 세지 않음)
        E.ov.hidden = true; begin(G.resume.r);
      };
      G.phase = 'resuming';
      if (G.mode === 'score' && keepScore) {
        const ask = G.ask = (G.ask || 0) + 1, me = G, rb = E.ov.querySelector('[data-a="resume"]');
        E.ovM.hidden = false; E.ovM.textContent = MIC_TEXT.starting; E.ov.querySelector('[data-a="noscore"]').hidden = false; rb.disabled = true;      // 기다리는 동안에도 채점 없이 계속할 수 있음
        const back = (msg) => { G.phase = 'paused'; G.resume.mic = true; E.ovM.hidden = false; E.ovM.textContent = msg; E.ov.querySelector('[data-a="noscore"]').hidden = false; rb.disabled = false; };
        earStart().then(() => { if (G === me && G.ask === ask && G.phase === 'resuming') { rb.disabled = false; go(); } }, (err) => { if (!L.alive || G !== me || G.ask !== ask) return; back(MIC_TEXT[err && err.code] || MIC_TEXT.upstream_error); });
        L.later(() => { if (G === me && G.ask === ask && G.phase === 'resuming') { G.ask++; earStop(); back(MIC_TEXT.no_answer); log('mic-timeout'); } }, MIC_WAIT);      // 마이크가 끝내 답하지 않음: 다시 고를 수 있게
      } else { if (G.mode === 'score') { G.mode = 'practice'; earStop(); } go(); }      // 채점 없이 계속: 남은 카드는 '확인 못 함'
    }

    /* ── 끝: 결과 틀을 바로 보여 주고, 마지막 글자까지 받은 뒤 숫자를 채움 ── */
    function finish() {
      if (!G || G.phase === 'done') return;
      const me = G; if (G.run) pay(G.run, Infinity); stopRun(); G.phase = 'done'; AudioHub.solo(false); log('finish'); DJ.rest();
      try { Pet.gameDone(GAME() + ':' + tp.id + ':' + G.id, GAME()); } catch (e) { /* 무시 */ }
      const all = G.words.slice();
      /* 코인: 라운드마다 끝나는 순간 +1 (pay). 여덟 라운드를 끝까지 하면 8코인. 끝 화면은 이번 판에 모은 코인을 한 번 더 보여 줌 */
      G.coins = { got: G.got || 0, lost: 0 };
      /* 'Coins collected' 줄과 지갑으로 날아가는 연출은 공통 끝 화면이 붙임 (CoinFx) */
      finishScreen(v, all, () => { Sound.tap(); Shell.go(hg ? HgBeat : BeatGame, tp); }, exit, G.scored ? `<p class="fin-sum bt-wait" role="status">Checking your answers…</p><div class="bt-res"></div>` : `${review(all)}`);
      bindReview();
      if (!G.scored) return;
      earStop().then(() => { if (G !== me || !L.alive) return; L.later(() => { if (G === me) results(); }, 250); });
    }
    const review = (ws) => (ws.length ? `<ul class="bt-review" aria-label="Words to review">${ws.map((w) => `<li><button type="button" class="bt-rv" data-ko="${esc(w.ko)}" aria-label="Listen: ${esc(w.ko)}"><span class="pic">${picOf(w)}</span><b lang="${LG()}">${tp && tp.zv && w.zv ? ZV.rubyWord(w.zv.hanzi, w.zv.pinyin) : esc(w.ko)}</b></button></li>`).join('')}</ul>` : '');
    function bindReview() { v.querySelectorAll('.bt-rv').forEach((b) => b.addEventListener('click', () => { Sound.unlock(); sayWord(b.dataset.ko); })); }
    function results() {
      const { cards, res } = judgeAll(null), n = C.tally(res), total = cards.length, bad = n.wrong + n.unclear;
      G.res = { cards, res, n };
      const missed = []; cards.forEach((c, k) => { if (res[k].st !== 'ok' && res[k].st !== 'tech' && missed.indexOf(c.w) < 0) missed.push(c.w); });
      const box = v.querySelector('.bt-res'), wait = v.querySelector('.bt-wait'); if (!box) return;
      if (wait) { wait.classList.remove('bt-wait'); wait.textContent = `Incorrect: ${bad} out of ${total}`; }
      box.innerHTML = `${n.none ? `<p class="bt-note">Not heard: ${n.none}</p>` : ''}${n.tech ? `<p class="bt-note tech">Not checked: ${n.tech} <small>(speech recognition was not listening)</small></p>` : ''}
`;
      if (!G.rvDone) cards.forEach((c, k) => { const st = res[k].st; if (st === 'ok' || st === 'tech') return; const w = G.words[c.w];      // 20단계: 끝 화면 오답 복습 (들린 말 / 안 들림)
        Review.miss(rvWord(hg ? 'hg-beat' : 'beat', w, st === 'none' ? 'Not heard' : (res[k].heard || res[k].said || 'Not clear'), null, { art: w.pic != null ? w.pic : artHTML(w.art) })); });
      G.rvDone = true; Review.attach(v.querySelector('.fin'));
      /* 78단계: 성공 = 확인된 단어의 70% 이상 정답 (확인된 단어가 절반 이상일 때) → +50 코인 한 번 (같은 판은 한 번만) */
      const checked = total - n.tech, rate = checked ? n.ok / checked : 0, win = !!G.scored && checked >= Math.ceil(total / 2) && rate >= BEAT_WIN.rate;
      if (win && !G.won) {
        G.won = true; let a = null;
        try { a = Pet.judge(`${GAME()}:${tp.id}:${G.id}:win`, 'bonus', GAME(), (hg ? 'Hangul · ' : tp.name + ' ') + NAME + ' success', BEAT_WIN.coins); } catch (e) { a = null; }
        const fin = v.querySelector('.fin');
        if (a && a.ok && fin) {
          G.coins.got = (G.coins.got || 0) + a.delta; window.__beatWin = (window.__beatWin || 0) + 1;
          const old = fin.querySelector('.fin-coins'), ref = old ? old.nextSibling : (wait ? wait.nextSibling : null); if (old) old.remove();
          const ban = h('p', 'wc-bonus bt-win', `<b>COMPLETE!</b><span>+${a.delta}</span>`); fin.insertBefore(ban, ref);
          CoinFx.attach(fin, ref, {}); CoinFx.fanfare(); L.later(() => { try { Sound.crowdCheer && Sound.crowdCheer(); } catch (e) { /* 무시 */ } }, 150);
        }
      } else if (!win && box) box.insertAdjacentHTML('beforeend', `<p class="bt-note">Get ${Math.round(BEAT_WIN.rate * 100)}% right to earn ${BEAT_WIN.coins} coins.</p>`);
      log('results', { n, got: G.coins ? G.coins.got : 0, lost: 0, total, win });
    }
    function unmount() {
      const g = G;
      if (g) { stopRun(); if (g.scored && g.phase !== 'done') earStop(); else if (g.phase === 'done' && Ear.api && Ear.api.active && Ear.api.active()) earStop(); }
      offs.splice(0).forEach((f) => { try { f(); } catch (e) { /* 무시 */ } });
      AudioHub.solo(false);                                             // 나가면 평소 배경음악으로
      DJ.unmount(); if (L) L.end(); L = null; G = null; E = null;
    }
    window.__beat = { get G() { return G; }, now: () => (G ? now() : 0), pause: (w) => pause(w || 'user'), core: C, judge: () => (G ? judgeAll(null) : null), spd: () => { try { return Pet.kv.get('beat:spd'); } catch (e) { return null; } } };      // 확인용
    window.__beatTest = (words, o) => Shell.go(HgBeat, Object.assign({ id: 'hg:test', name: 'Test', words, app: 'hangul', game: 'hg-beat', exit: () => Shell.go(Hub) }, o || {}));      // 확인용: 주어진 단어로 열기
    return { id: 'beat', mount, unmount };
  })();
  /* Hangul에서 연 같은 게임: 학습 시간·기록은 'hg-beat'로 */
  const HgBeat = { id: 'hg-beat', mount: (v, tp) => BeatGame.mount(v, tp), unmount: () => BeatGame.unmount() };
