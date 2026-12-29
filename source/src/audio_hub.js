  /* ═════════ 전역 Audio Manager ═════════
     세 채널을 한곳에서 관리한다 (우선순위: 학습 발음 > 효과음 > 배경음악)
     · Background Music : 앱 전체에 재생기 하나. 곡 = Original(기존 합성 엔진) + 음원 파일 3곡. 미리 듣기도 같은 재생기
     · Learning Voice   : 한국어·영어 발음(녹음 파일 + 기기 음성)이 모두 하나의 대기열에서 차례로. 실행기 하나, 실제 '끝' 이벤트로 다음 것 시작
     · Sound Effects    : 기존 Sound 효과음 (바로 반응, 발음 대기열을 기다리지 않음)
     설정(곡·켜짐·음량)은 이 기기(localStorage)와 계정 저장(S.settings.audio)에 함께 둔다. */
  const AudioHub = (() => {
    const KEY = 'hub-audio';
    /* len = 루프 한 바퀴(초). 파일은 [앞 0.5초: 끝부분] + [본문 len] + [뒤 0.5초: 첫부분] 으로 되어 있어 어느 지점에서 len만큼 돌려도 이음매가 없음 */
    const TRACKS = [
      { id: 'original', name: 'Original', tag: 'Kalimba' },
      { id: 'citypop', name: 'City Pop', tag: 'City pop', file: 'bgm/citypop.mp3', len: 48 * 240 / 108, gain: 0.36 },
      { id: 'lofi', name: 'Lo-Fi', tag: 'Lo-fi', file: 'bgm/lofi.mp3', len: 32 * 240 / 78, gain: 0.44 },
      { id: 'adventure', name: 'Adventure', tag: 'Marimba', file: 'bgm/adventure.mp3', len: 40 * 240 / 104, gain: 0.46 },
      { id: 'jazz', name: 'Jazz', tag: 'Swing', file: 'bgm/jazz.mp3', len: 32 * 240 / 116, gain: 0.44 },
      { id: 'kpop', name: 'K-Pop', tag: 'Dance pop', file: 'bgm/kpop.mp3', len: 32 * 240 / 120, gain: 0.42 },      // 228단계: 가사 없는 K-팝풍
      { id: 'kfolk', name: 'K-Folk', tag: 'Arirang', file: 'bgm/kfolk.mp3', len: 32 * 180 / 81, gain: 0.44 },      // 229단계: 본조 아리랑 선율 (가야금·대금·세마치 장단)
      /* 12.77.5: 게임 전용 배경음악 — 고르는 목록에는 안 나오고(game), 그 게임에 들어가 있는 동안에만 내가 고른 곡 대신 나옴 (build/bgm_src/game_*.py 로 직접 만든 곡) */
      { id: 'g-yut', name: 'Yut', tag: 'Jajinmori', file: 'bgm/game-yut.mp3', len: 24 * 12 * (60 / 100 / 3), gain: 0.42, game: true },            // 윷놀이: 자진모리장단 · 소금·가야금·장구 (신명 나게)
      { id: 'g-omok', name: 'Omok', tag: 'Daegeum', file: 'bgm/game-omok.mp3', len: 16 * 240 / 63, gain: 0.46, game: true },                      // 오목: 대금·가야금 (잔잔하고 서정적으로)
      { id: 'g-lingocard', name: 'LingoCard', tag: 'Space pop', file: 'bgm/game-lingocard.mp3', len: 32 * 240 / 118, gain: 0.38, game: true },    // 링고카드: 스페이스 팝·시티팝
      { id: 'g-gostop', name: 'Go-Stop', tag: 'Ppongjjak', file: 'bgm/game-gostop.mp3', len: 32 * 240 / 128, gain: 0.40, game: true },            // 고스톱: 흥겨운 뽕짝풍 (아코디언)
      { id: 'g-hail', name: 'Hangul Hail', tag: 'Arcade', file: 'bgm/game-hail.mp3', len: 32 * 240 / 138, gain: 0.38, game: true },               // 한글 우박: 통통 튀는 오락실풍 (얼음 종소리)
    ];
    const T = Object.fromEntries(TRACKS.map((t) => [t.id, t]));
    /* master = 앱 전체 음량(배경음악·효과음·발음에 모두 곱해짐). 켬/끔 스위치는 없음: 음량 0 = 꺼짐 (bgmOn·sfxOn은 음량에서 따라 나오는 값) */
    const DEF = { track: 'original', master: 1, bgmOn: true, bgmVol: 0.8, sfxOn: true, sfxVol: 0.8, voiceVol: 1, mix: false };
    const num = (v, d) => (typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(1, v)) : d);
    function clean(o) {                                             // 잘못된 값은 기본값으로
      o = o && typeof o === 'object' ? o : {};
      let bgmVol = num(o.bgmVol, DEF.bgmVol), sfxVol = num(o.sfxVol, DEF.sfxVol);
      if (o.bgmOn === false) bgmVol = 0;                          // 예전에 '끔'으로 저장된 값 → 음량 0
      if (o.sfxOn === false) sfxVol = 0;
      return { track: T[o.track] && !T[o.track].game ? o.track : DEF.track, master: num(o.master, DEF.master), bgmOn: bgmVol > 0, bgmVol, sfxOn: sfxVol > 0, sfxVol, voiceVol: num(o.voiceVol, DEF.voiceVol), mix: o.mix === true };
    }
    function load() {
      let o = null;
      try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; }
      if (!o) {                                                     // 예전 설정(음악 켬/끔, 효과음 켬/끔·음량)을 그대로 이어받음
        o = {};
        try { const m = localStorage.getItem('hub-music'); if (m === '0' || m === '1') o.bgmOn = m === '1'; const s = JSON.parse(localStorage.getItem('hub-sfx') || 'null'); if (s) { o.sfxOn = !!s.on; if (typeof s.vol === 'number') o.sfxVol = s.vol; } } catch (e) { /* 무시 */ }
      }
      return clean(o);
    }
    let cfg = load();
    /* 아이폰 · 아이패드 소리 세션. 기본은 '재생'(129단계: 무음 스위치가 켜져 있어도 소리가 나고, 마이크를 쓴 뒤에도 스피커로 나옴) — 다만 다른 앱 소리(유튜브·음악)를 멈춤.
       설정의 'Mix with Other Apps'를 켜면 '앰비언트': 유튜브·음악과 함께 나옴(대신 무음 스위치를 따름). 녹음하는 동안(play-and-record)은 건드리지 않음 (Safari 16.4+ navigator.audioSession, 없으면 아무것도 안 함) */
    const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    function applySession() {
      window.__asPref = IOS ? (cfg.mix ? 'ambient' : 'playback') : 'auto';
      try { const as = navigator.audioSession; if (IOS && as && as.type !== 'play-and-record') as.type = window.__asPref; } catch (e) { /* 이 기기에는 없음 */ }
    }
    applySession();
    const subs = new Set();
    const emit = () => subs.forEach((f) => { try { f(cfg); } catch (e) { /* 무시 */ } });
    function persist() {
      try { localStorage.setItem(KEY, JSON.stringify(cfg)); localStorage.setItem('hub-music', cfg.bgmOn ? '1' : '0'); localStorage.setItem('hub-sfx', JSON.stringify({ on: cfg.sfxOn, vol: cfg.sfxVol })); } catch (e) { /* 무시 */ }
      try { if (typeof Pet !== 'undefined' && Pet.ready && Pet.S.profile) Pet.settings({ audio: Object.assign({}, cfg), music: cfg.bgmOn, sound: cfg.sfxOn, volume: cfg.sfxVol }); } catch (e) { /* 무시 */ }
    }
    const log = (ev, it) => { if (window.__voiceLog) window.__voiceLog.push({ ev, t: Math.round(performance.now()), text: it && it.text, lang: it && it.lang, key: it && it.key, src: it && it.via }); };

    /* ───────── 배경음악: 재생기 하나 ───────── */
    let hidden = false, solo = false, tok = 0, node = null, nodeId = '', t0 = 0, off0 = 0, preview = null, failed = {}, starts = 0;
    let gameId = '';      // 12.77.5: 지금 들어가 있는 게임의 전용 곡 (없으면 '')
    const bufs = new Map(), loading = {};
    const want = () => (preview ? preview.id : gameId || cfg.track);      // 미리 듣기 > 게임 전용 곡 > 내가 고른 곡
    const audible = () => !solo && (preview ? true : cfg.bgmOn);     // solo = 리듬 게임이 자기 트랙 하나만 트는 동안
    const voiceLevel = () => cfg.voiceVol * cfg.master;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const playing = () => (node ? nodeId : Sound.procOn() ? 'original' : '');
    function applyLevels(tc) {
      const m = cfg.master;
      Sound.setFx(cfg.sfxOn && m > 0, cfg.sfxVol * m);
      Sound.setBgm({ on: audible() && !hidden, vol: (preview && cfg.bgmVol <= 0 ? DEF.bgmVol : cfg.bgmVol) * m,      // 배경음악이 0이어도 미리듣기는 들리게(기본 음량)
        trim: (T[playing()] && T[playing()].gain) || 1, tc });      // 곡마다 체감 음량을 맞춘 값(trim)
      Sound.setVoiceVol(voiceLevel());
      Sound.setBeat(cfg.bgmVol * m);                                // 리듬 게임 트랙도 배경음악 음량을 따름
    }
    function pos() { const ctx = Sound.context(); if (!node || !ctx) return off0; return (off0 + (ctx.currentTime - t0)) % (T[nodeId].len || 1); }
    function stopNode() { if (!node) return; off0 = pos(); try { node.onended = null; node.stop(); } catch (e) { /* 이미 멈춤 */ } try { node.disconnect(); } catch (e) { /* 무시 */ } node = null; }
    function fetchBuf(id) {
      if (bufs.has(id)) return Promise.resolve(bufs.get(id));
      if (!loading[id]) {
        const ctx = Sound.context();
        loading[id] = fetch(T[id].file).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); })
          .then((ab) => new Promise((res, rej) => { try { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }))
          .then((b) => { delete loading[id]; bufs.set(id, b); for (const k of [...bufs.keys()]) { if (bufs.size <= 2) break; if (k !== id && k !== nodeId) bufs.delete(k); } return b; })      // 풀어 둔 곡은 2개까지만
          .catch(() => { delete loading[id]; failed[id] = true; return null; });
      }
      return loading[id];
    }
    function startNode(id, buf, at) {
      const ctx = Sound.context(), out = Sound.fileOut(); if (!ctx || !out) return false;
      const L = T[id].len, pre = Math.max(0, (buf.duration - L) / 2);
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = pre; s.loopEnd = pre + L; s.connect(out);
      off0 = ((at || 0) % L + L) % L; t0 = ctx.currentTime;
      try { s.start(0, pre + off0); } catch (e) { return false; }
      node = s; nodeId = id; starts++;
      return true;
    }
    /* 지금 나야 할 곡·켜짐 상태에 실제 재생을 맞춤. 같은 곡이 이미 나고 있으면 건드리지 않음(다시 시작하지 않음).
       곡 바꾸기 = 지금 곡 짧게 줄임 → 완전히 멈춤 → 새 곡 키움 (두 곡이 겹치지 않음). 빠르게 여러 번 바꾸면 마지막 요청만 남음 */
    async function sync(at) {
      const my = ++tok, ctx = Sound.context();
      if (!ctx || !Sound.unlocked) return;
      const id = want(), on = audible() && !hidden, cur = playing();
      if (!on) { Sound.setBgm({ on: false, tc: 0.07 }); await wait(240); if (my !== tok) return; stopNode(); Sound.proc(false); return; }
      if (cur === id) { applyLevels(0.08); Sound.setBgm({ fade: 1, tc: 0.1 }); return; }      // 같은 곡이 이미 나는 중: 다시 시작하지 않고 그대로 이어감
      if (cur) { Sound.setBgm({ fade: 0, tc: 0.06 }); await wait(230); if (my !== tok) return; }
      stopNode(); Sound.proc(false);
      if (id === 'original') { Sound.proc(true, at); }
      else {
        const b = failed[id] ? null : await fetchBuf(id);
        if (my !== tok) return;
        if (!b || !startNode(id, b, at)) { failed[id] = true; if (gameId === id && !preview) { gameId = ''; emit(); sync(); return; } if (!preview && cfg.track === id) { Sound.proc(true); } emit(); }      // 게임 곡을 못 불렀으면 내가 고른 곡으로      // 음원을 못 불렀으면 조용히 두지 않고 Original로
      }
      applyLevels(0); Sound.setBgm({ fade: 1, tc: 0.16 });
      emit();
    }
    /* 미리 듣기: 원래 곡·재생 위치·켜짐 상태를 보관했다가 끝나면 그대로 돌려놓음 */
    function previewStart(id) {
      if (!T[id]) return;
      if (!preview) preview = { id, saved: { id: playing() || cfg.track, at: node ? pos() : Sound.procOn() ? Sound.procPos() : null } };
      else preview.id = id;
      emit(); sync();
    }
    function previewEnd() {
      if (!preview) return;
      const sv = preview.saved; preview = null; emit();
      sync(cfg.track === sv.id && sv.at != null ? sv.at : undefined);
    }
    function set(patch, opts) {
      const before = cfg; patch = Object.assign({}, patch);
      if (patch.bgmOn === true && patch.bgmVol === undefined && cfg.bgmVol <= 0) patch.bgmVol = DEF.bgmVol;      // (예전 코드의 '켜기') 음량이 0이면 기본 음량으로
      if (patch.sfxOn === true && patch.sfxVol === undefined && cfg.sfxVol <= 0) patch.sfxVol = DEF.sfxVol;
      if (patch.bgmVol !== undefined && patch.bgmOn === undefined) patch.bgmOn = patch.bgmVol > 0;
      if (patch.sfxVol !== undefined && patch.sfxOn === undefined) patch.sfxOn = patch.sfxVol > 0;
      cfg = clean(Object.assign({}, cfg, patch));
      if (cfg.mix !== before.mix) applySession();
      if (!opts || opts.save !== false) persist();
      emit();
      if (cfg.track !== before.track || cfg.bgmOn !== before.bgmOn) { if (preview && cfg.track !== before.track && preview.id === cfg.track) { preview = null; applyLevels(0.08); emit(); } else sync(); }
      else applyLevels(0.05);
    }

    /* ───────── 학습 발음: 대기열 하나 ───────── */
    const DUP_MS = 250, MAX_WAIT = 16, WAIT = 5000;      // WAIT = 한 낱말의 소리를 기다리는 시간 전체
    let q = [], cur = null, epoch = 0, running = false, duckT = 0, ducked = false;
    const recent = new Map(), clips = new Map(), pending = {};
    /* 268단계: Google WaveNet 소리 파일 — GitHub Actions(.github/tts/gen.py)가 앱이 읽어 주는 글마다 미리 만든 mp3 (폰에 언어팩이 없어도 같은 목소리)
       · 파일 이름 = cyrb53(언어 + 줄바꿈 + 글) 아래 40비트 (gen.py와 같은 계산) · tts/<언어>/index.txt = 있는 파일 목록 (10자씩 이어 붙임)
       · 배포본에 있으면 배포본, 아직 배포 전(오늘 뉴스 등)이면 GitHub 원본에서 · 없거나 못 받으면 예전처럼 녹음 → 기기 음성 */
    const TTS = (() => {
      const LIVE = 'https://raw.githubusercontent.com/jjyoung711/lingopet/main/', idx = {}, bufs = new Map();
      function cyrb53(str) { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return 4294967296 * (2097151 & h2) + (h1 >>> 0); }
      const fid = (l, t) => (cyrb53(l + '\n' + t) % 1099511627776).toString(16).padStart(10, '0');
      const parse = (txt) => { const st = new Set(); for (let i = 0; i + 10 <= txt.length; i += 10) st.add(txt.slice(i, i + 10)); return st; };
      const grab = (u, read, o) => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 8000); return fetch(u, Object.assign({ signal: ac.signal }, o)).then((r) => (r.ok ? read(r) : null)).catch(() => null).then((x) => { clearTimeout(t); return x; }); };      // 응답이 멈춘 요청은 8초 뒤 버림 → 다음에 누르면 새로 받음
      function load(lang) {
        if (idx[lang]) return idx[lang];
        const I = idx[lang] = { loc: new Set(), live: new Set() }, web = /^https?:$/.test(location.protocol);
        const get = (u, o) => grab(u, (r) => r.text(), o).then((x) => parse(x || ''));
        I.got = web ? get('tts/' + lang + '/index.txt').then((x) => { I.loc = x; if (!x.size) delete idx[lang]; }) : null;      // 못 받았으면 다음 요청 때 다시
        I.ready = Promise.all([I.got, web ? get(LIVE + 'tts/' + lang + '/index.txt', { cache: 'no-cache' }).then((x) => { I.live = x; }) : null]);
        return I;
      }
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      async function url(lang, text, wait) {
        if (!['ko', 'ja', 'zh', 'en'].includes(lang) || !text) return null;
        const I = load(lang), h = fid(lang, text);
        if (wait) { await Promise.race([I.got, sleep(8000)]); if (!I.loc.has(h)) await Promise.race([I.ready, sleep(wait)]); }
        const p = 'tts/' + lang + '/' + h.slice(0, 2) + '/' + h + '.mp3';
        return I.loc.has(h) ? p : I.live.has(h) ? LIVE + p : null;
      }
      function get(u) {      // 받은 mp3 (ArrayBuffer) — 최근 40개만
        if (!bufs.has(u)) { bufs.set(u, grab(u, (r) => r.arrayBuffer()).then((b) => { if (!b) bufs.delete(u); return b; })); if (bufs.size > 40) bufs.delete(bufs.keys().next().value); }
        return bufs.get(u);
      }
      function prefetch(lang, list) { (list || []).slice(0, 3).forEach((t) => { url(lang, String(t || '').trim(), 4000).then((u) => { if (u) get(u); }); }); }
      return { url, get, load, fid, prefetch };
    })();
    window.__tts = TTS;      // 확인용
    window.addEventListener('load', () => ['ko', 'ja', 'zh', 'en'].forEach(TTS.load), { once: true });      // 첫 터치에서 목록을 기다리지 않게
    function duck(on) {
      clearTimeout(duckT);
      if (on) { if (!ducked) { ducked = true; Sound.setBgm({ duck: true, tc: 0.07 }); Sound.duckFx(true); if (Sound.duckBeat) Sound.duckBeat(true); } }      // 22단계: 리듬 게임 트랙도 살짝(−4 dB)만 낮춤
      else duckT = setTimeout(() => { if (ducked && !running && !q.length) { ducked = false; Sound.setBgm({ duck: false, tc: 0.3 }); Sound.duckFx(false); if (Sound.duckBeat) Sound.duckBeat(false); } }, 260);      // 발음 사이마다 오르내리지 않게 조금 기다렸다 올림
    }
    const b64 = (s) => { const bin = atob(s.slice(s.indexOf(',') + 1)), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
    function decode(ctx, it) {                                        // 녹음 풀기: 같은 소리는 한 번만 풀고, 많이 쌓이면 오래된 것부터 버림
      const k = it.ck || it.lang + ':' + it.text;
      if (clips.has(k)) { const b = clips.get(k); clips.delete(k); clips.set(k, b); return Promise.resolve(b); }
      if (!pending[k]) {
        pending[k] = new Promise((res) => { try { const p = ctx.decodeAudioData(it.ab ? it.ab.slice(0) : b64(it.rec), res, () => res(null)); if (p && p.then) p.then(res, () => res(null)); } catch (e) { res(null); } })
          .then((b) => { delete pending[k]; if (b) { clips.set(k, b); if (clips.size > 80) clips.delete(clips.keys().next().value); } return b; });
      }
      return pending[k];
    }
    function ctxRunning(ctx) {
      if (ctx.state === 'running') return Promise.resolve(true);
      return new Promise((res) => { const t = setTimeout(() => res(ctx.state === 'running'), 1200); ctx.resume().then(() => { clearTimeout(t); res(ctx.state === 'running'); }, () => { clearTimeout(t); res(false); }); });
    }
    /* 한 건 재생 → true(끝까지) · false(못 냄). it.cancel 로 도중에 멈출 수 있음 */
    const trims = new WeakMap();
    function trimOf(buf) {      // 소리가 시작·끝나는 자리 (앞뒤 조용한 부분 제외) → [시작 초, 길이 초]
      if (trims.has(buf)) return trims.get(buf);
      const d = buf.getChannelData(0), N = d.length, R = buf.sampleRate, W = Math.max(1, Math.round(R * 0.01));
      let peak = 0; for (let i = 0; i < N; i += 4) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
      const th = Math.max(0.01, peak * 0.06), loud = (i) => { let m = 0; for (let j = i; j < Math.min(N, i + W); j += 2) m = Math.max(m, Math.abs(d[j])); return m > th; };
      let a = 0; while (a < N && !loud(a)) a += W;
      let b = N - W; while (b > a && !loud(b)) b -= W;
      const st = Math.max(0, a - R * 0.012) / R, en = Math.min(N, b + W + R * 0.06) / R, r = [st, Math.max(0.05, en - st)];
      trims.set(buf, r); return r;
    }
    function playClip(it) {
      const ctx = Sound.ensureCtx();
      if (!ctx || !(it.rec || it.ab)) return Promise.resolve(false);
      return Promise.all([decode(ctx, it), ctxRunning(ctx)]).then(([buf, on]) => new Promise((res) => {
        const out = Sound.voiceOut();
        if (it.dead || !buf || !on || !out) { res(false); return; }
        let done = false, timer = 0; const n = ctx.createBufferSource();
        let g = null, off = 0, len = buf.duration;
        if (it.trim) { const tr = trimOf(buf); off = tr[0]; len = tr[1]; }      // 229단계: 음절을 이어 붙일 때 앞뒤 조용한 부분은 건너뜀 (낱말처럼 이어지게)
        const fin = (ok) => { if (done) return; done = true; clearTimeout(timer); n.onended = null; try { n.stop(); } catch (e) { /* 이미 멈춤 */ } try { n.disconnect(); } catch (e) { /* 무시 */ } if (g) { try { g.disconnect(); } catch (e) { /* 무시 */ } } it.cancel = null; res(ok); };
        n.buffer = buf; if (it.gain != null && it.gain !== 1) { g = ctx.createGain(); g.gain.value = it.gain; n.connect(g); g.connect(out); } else n.connect(out); n.onended = () => fin(true);
        it.cancel = () => fin(false);
        try { if (it.trim) n.start(0, off, len); else n.start(); } catch (e) { fin(false); return; }
        const c0 = ctx.currentTime; setTimeout(() => { if (!done && ctx.currentTime - c0 < 0.05) { Sound.stall(); fin(false); } }, 500);      // 아이폰: 'running'인데 시계가 멈춘 소리 장치 → 무음을 '들음'으로 세지 않고 기기 음성으로
        it.via = 'clip'; it.t0 = performance.now(); it.dur = len; log('start', it); if (it.onstart) { try { it.onstart(buf.duration); } catch (e) { /* 무시 */ } }      // 82단계: 녹음 길이를 알려 줌 (얼마나 들었는지 셀 때)
        window.dispatchEvent(new CustomEvent('voiceclip', { detail: it.text }));
        timer = setTimeout(() => fin(true), len * 1000 + 1500);      // '끝' 이벤트가 오지 않는 오류에 대비한 안전장치
      }));
    }
    function playTts(it) {
      if (typeof Speech === 'undefined' || !Speech.raw) return Promise.resolve(false);
      const r = Speech.raw(it.text, it.lang, voiceLevel(), () => { it.via = 'tts'; it.t0 = performance.now(); it.dur = ttsDur(it.text, it.lang, it.opt); log('start', it); if (it.onstart) { try { it.onstart(); } catch (e) { /* 무시 */ } } }, it.opt);
      it.cancel = () => r.cancel();
      return r.done.then((ok) => { it.cancel = null; return ok; });
    }
    /* 기기 음성의 길이 어림 (끝 이벤트 전에 끊겼을 때 얼마나 들었는지 볼 때만 씀) — 초당 글자: 영어 14 · 한국어 6.5 · 일본어 7.5 · 중국어 4.5 */
    function ttsDur(text, lang, opt) {
      const t = String(text || ''), cps = { en: 14, ko: 6.5, ja: 7.5, zh: 4.5 }[lang] || 7, n = lang === 'en' ? t.length : (t.match(/[^\s.,!?。、，！？·…'"“”‘’-]/g) || []).length;
      return Math.max(0.6, n / cps / ((opt && opt.rate) || 1));
    }
    /* 95%를 넘게 들었으면 끝까지 들은 것으로 봄 (마지막 몇 음절 남기고 멈추거나 화면을 떠나도 '들음' — 코인·기록이 같은 기준) */
    /* 310단계: 거의 다 들었으면 들은 것 — 75% 넘게 들었거나 남은 소리가 1초 안쪽 (마지막 한 글자 전에 다음 문장으로 넘겨도 셈) */
    const HEARD = 0.75, HEARD_LEFT = 1.0, heardEnough = (it) => { if (!(it && it.t0 && it.dur > 0)) return false; const s = (performance.now() - it.t0) / 1000; return s >= it.dur * HEARD || it.dur - s <= HEARD_LEFT; };
    async function playCheer(it) {                                    // 응원 한 마디: 동물 소리(효과음 줄) 또는 짧은 기기 음성
      if (it.fx) {
        const r = it.fx(() => { it.via = 'fx'; log('start', it); if (it.onstart) { try { it.onstart(); } catch (e) { /* 무시 */ } } });
        it.cancel = () => r.cancel();
        const ok = await r.done; it.cancel = null; return ok;
      }
      if (voiceLevel() <= 0) return false;
      const cap = setTimeout(() => { if (it.cancel) { try { it.cancel(); } catch (e) { /* 무시 */ } } }, CHEER_CAP);      // 기기 음성이 지나치게 늘어지면 정리
      const ok = await playTts(it); clearTimeout(cap); return ok;
    }
    async function playOne(it) {
      let ok = false;
      if (it.cheer) { try { ok = await playCheer(it); } catch (e) { ok = false; } return ok; }
      if (it.rec) { try { ok = await playClip(it); } catch (e) { ok = false; } if (ok || it.dead) return ok; }
      if (it.dead || it.recordedOnly) return false;
      if (it.tl || it.late) {      // 앱을 켠 직후에는 선생님 녹음 묶음과 WaveNet 파일 가운데 먼저 준비된 것으로 — 둘을 합쳐 WAIT까지만 기다리고 기기 음성으로
        const need = (x) => x || Promise.reject(), rec = it.late ? REC_READY.then(() => need(recOf(it.text, it.lang))).then((r) => ({ rec: r })) : Promise.reject();
        const wav = it.tl ? TTS.url(it.tl, it.tt, 1500).then(need).then((u) => TTS.get(u).then(need).then((ab) => ({ rec: null, ab, ck: u, trim: false }))) : Promise.reject();
        it.wait = true; const got = await Promise.race([Promise.any([rec, wav]).catch(() => null), new Promise((r) => { it.cancel = () => r(null); setTimeout(r, WAIT); })]);
        it.wait = false; it.cancel = null; if (it.dead) return false;
        if (got) { const w = Object.assign({}, it, got, { onstart: (d) => { it.via = got.ab ? 'wavenet' : 'clip'; it.t0 = w.t0; it.dur = w.dur; if (it.onstart) it.onstart(d); } }); it.cancel = () => { w.dead = true; if (w.cancel) w.cancel(); };
          try { ok = await playClip(w); } catch (e) { ok = false; } it.cancel = null; if (w.t0) { it.t0 = w.t0; it.dur = w.dur; } if (ok || it.dead) return ok; }
      }
      if (it.recs) { ok = await playSeq(it); if (ok || it.dead) return ok; }      // 229단계: 중국어 낱말 = 음절 녹음을 이어서 (바로 나고 기기마다 같음 · 기기 음성은 늦게 시작하거나 겹치는 일이 있어 마지막 수단)
      if (voiceLevel() <= 0) return false;
      try { ok = await playTts(it); } catch (e) { ok = false; }
      return ok;
    }
    async function playSeq(it) {
      for (let i = 0; i < it.recs.length; i++) {
        if (it.dead) return false;
        const sub = { text: it.recs[i].k, lang: it.lang, rec: it.recs[i].rec, trim: true, gain: it.recs[i].g, dead: false, onstart: i ? null : it.onstart && ((d) => it.onstart(d * it.recs.length)) };
        it.cancel = () => { sub.dead = true; if (sub.cancel) sub.cancel(); };
        let ok = false; try { ok = await playClip(sub); } catch (e) { ok = false; }
        it.cancel = null; if (!ok) return false;
      }
      return true;
    }
    async function run() {                                            // 실행기는 하나뿐
      if (running) return;
      running = true;
      while (q.length) {
        const it = q.shift(); cur = it;
        if (it.dead || it.epoch !== epoch) { cur = null; it.done('cut'); continue; }
        let ok = false;
        try { ok = await playOne(it); } catch (e) { ok = false; }
        cur = null;
        const near = it.dead && !it.cheer && heardEnough(it);         // 거의 다 듣고 끊김 → 들은 것
        log(near ? 'end~' : it.dead ? 'cut' : ok ? 'end' : 'fail', it);
        it.done(near ? true : it.dead ? 'cut' : ok);                  // 실패한 건은 정리하고 다음 것으로
      }
      running = false; duck(false);
    }
    /* 발음 요청. req = { text, lang: 'ko' | 'en', rec?: 녹음(base64), key?: 요청을 구분하는 이름(세션·문제·카드/타일·동작), onstart? }
       → Promise<true | false | 'cut'>.  새 요청이 지금 나는 소리를 끊지 않음. 입력한 순서대로 하나씩 */
    /* 28단계: 한국어 음절·단어는 선생님 녹음이 있으면 늘 녹음으로 (기기 음성으로 단어를 읽던 화면도 모두). 녹음 표 = WORD_REC(= 한글 VOICE) */
    function recOf(text, lang) {
      if (lang !== 'ko') return null;
      try { const R = typeof WORD_REC !== 'undefined' ? WORD_REC : null; if (!R) return null; const t = String(text).trim(); return R[t] || R[t.replace(/[.!?。]+$/, '')] || null; } catch (e) { return null; }
    }
    window.__recOf = (t) => !!recOf(t, 'ko');      // 확인용
    function say(req) {
      let text = String(req && req.text != null ? req.text : '').trim();
      if (!text || hidden) return Promise.resolve(false);
      let lang = ['en', 'ja', 'zh'].includes(req.lang) ? req.lang : 'ko', now = performance.now();      // 133단계: 일본어(ja)도
      const tl = req.noWave ? null : lang, tt = text;      // 268단계: WaveNet 파일은 화면이 넘긴 글 그대로 찾음 (아래 변환 전)
      if ((lang === 'ko' || lang === 'zh') && typeof ZV !== 'undefined' && ZV.isZh(text)) { const z = ZV.speak(req); if (z) { req = lang === 'zh' && req.rec ? req : z; text = req.text; lang = 'zh'; if (!req.rec) req = Object.assign({}, req, { noRec: true }); } }      // 227단계: 중국어 단원의 한자 낱말 = 중국어 음성 (일본어로 읽지 않음)
      else if (lang === 'ko' && typeof JV !== 'undefined' && JV.isJa(text)) { text = JV.tts(text); lang = 'ja'; req = Object.assign({}, req, { rec: null }); }      // 170단계: 한국어 엔진이 일본어 낱말·가나를 읽으라고 하면 일본어 음성 (지금 묶음의 읽기: 十 = じゅう·とお)
      else if (lang === 'ja' && typeof JV !== 'undefined' && JV.cur && JV.cur.has(text)) text = JV.tts(text);
      else if (lang === 'ko' && /^[\u3400-\u9fff\uf900-\ufaff\s，。！？、·]+$/.test(text)) { lang = 'zh'; req = Object.assign({}, req, { rec: null, recs: null }); }      // 229단계: 한자만 있는 글은 한국어 음성으로 읽지 않음 (한자음 X) → 중국어 음성
      const key = req.key != null ? 'k:' + req.key : null, soft = 't:' + lang + ':' + text;
      const last = recent.get(key || soft);
      if (last && last.epoch === epoch && now - last.at < DUP_MS) { log('merge', { text, lang, key: req.key }); return last.p; }      // 같은 카드·같은 동작의 실수성 연속 입력
      { const w = (cur && cur.wait && !cur.dead ? [cur, ...q] : key ? q : []).find((x) => (key ? x.k === key : !x.k && x.text === text && x.lang === lang)); if (w) { log('merge', { text, lang, key: req.key }); return w.p; } }
      if (req.group) q = q.filter((x) => { if (x.group !== req.group) return true; x.dead = true; x.done('cut'); log('drop', x); return false; });      // 229단계: 같은 게임의 새 요청 → 아직 차례가 안 온 앞 요청은 버림 (빨리 누르면 소리가 한참 밀려 나오던 것)           // 같은 요청이 아직 차례를 기다리는 중 → 쌓지 않음
      yieldCheer();                                                 // 학습 발음이 먼저: 나고 있던 응원 소리는 비켜 줌
      let done; const p = new Promise((r) => { done = r; });
      const it = { tl, tt, text, lang, group: req.group || null, recordedOnly: !!req.recordedOnly, recs: req.recs || null, rec: req.rec || (req.noRec ? null : recOf(text, lang)), late: lang === 'ko' && !req.rec && !req.noRec && !window.__recReady && navigator.onLine !== false,      /* noRec: 녹음 대신 기기 음성 (비교 음성을 같은 목소리로) */
         key: req.key, k: key, onstart: req.onstart, at: now, epoch, done, p, dead: false, cancel: null };
      recent.set(key || soft, { at: now, epoch, p });
      if (recent.size > 60) { for (const [k, v] of recent) { if (now - v.at > 2000) recent.delete(k); } }
      while (q.length >= MAX_WAIT) { const old = q.shift(); old.dead = true; old.done('cut'); log('drop', old); }
      q.push(it); log('q', it);
      duck(true); run();
      return p;
    }
    /* ───────── 응원 한 마디 (학습 발음이 아님) ─────────
       · 발음이 나고 있거나 차례를 기다리는 것이 있으면 내지 않음('skip') → 쌓였다가 다음 문제에서 뒤늦게 나오는 일이 없음
       · 나는 동안 학습 발음 요청이 오면 바로 비켜 줌(say → yieldCheer), 화면 이동(voiceReset)에도 끊김
       · 효과음 설정을 따름(끄면 안 남). 구절은 기기 음성(음성 음량), 동물 소리는 효과음 줄(효과음 음량)
       req = { text, opt?: { rate, pitch }, fx?: (onstart) => ({ done, cancel }), onstart? } → Promise<true | false | 'cut' | 'skip'> */
    const CHEER_CAP = 1800;
    function yieldCheer() {
      if (cur && cur.cheer && !cur.dead) { cur.dead = true; log('yield', cur); if (cur.cancel) { try { cur.cancel(); } catch (e) { /* 무시 */ } } }
      if (q.some((x) => x.cheer)) q = q.filter((x) => { if (!x.cheer) return true; x.dead = true; x.done('cut'); return false; });
    }
    function cheer(req) {
      const text = String(req && req.text != null ? req.text : '').trim();
      if (hidden || running || q.length || !cfg.sfxOn || cfg.master <= 0 || (!req.fx && voiceLevel() <= 0)) { log('cheer-skip', { text, lang: 'ko', key: 'cheer' }); return Promise.resolve('skip'); }
      let done; const p = new Promise((r) => { done = r; });
      const it = { text, lang: ['ja', 'zh', 'en'].includes(req.lang) ? req.lang : 'ko', cheer: true, fx: req.fx || null, opt: req.opt || null, key: 'cheer', k: null, onstart: req.onstart, at: performance.now(), epoch, done, p, dead: false, cancel: null };
      q.push(it); log('q', it);
      duck(true); if (it.fx) Sound.duckFx(false);                    // 배경음악만 낮춤 (동물 소리는 효과음 줄로 나므로 그 줄은 낮추지 않음)
      run();
      return p;
    }
    function cheerStop() { yieldCheer(); }
    /* 화면 이동·문제 넘김·게임 끝: 지금 소리를 멈추고 기다리던 것도 모두 버림. 늦게 도착한 음원도 나지 않음 */
    function voiceReset() {
      epoch++;
      const old = q; q = [];
      old.forEach((it) => { it.dead = true; it.done('cut'); });
      if (cur) { cur.dead = true; if (cur.cancel) { try { cur.cancel(); } catch (e) { /* 무시 */ } } }
      try { if (typeof Speech !== 'undefined' && Speech.hush) Speech.hush(); } catch (e) { /* 무시 */ }
    }
    document.addEventListener('visibilitychange', () => {
      hidden = document.hidden;
      if (hidden) { voiceReset(); if (preview) { preview = null; emit(); } }      // 백그라운드: 발음은 버리고(돌아와서 한꺼번에 나오지 않게), 음악은 Sound.setActive가 멈춰 둠
      else sync();
    });
    window.addEventListener('pagehide', () => voiceReset());
    /* 12.77.5: 게임에 들어가면 그 게임의 곡으로 — 윷놀이·오목·고스톱·링고카드는 게임 화면(iframe)이 붙어 있는 동안, 한글 우박은 그 화면이 열려 있는 동안 */
    const GAME_BGM = { yut: 'g-yut', omok: 'g-omok', gostop: 'g-gostop', lingocard: 'g-lingocard' };
    let gameRaf = 0;
    const gameScan = () => {
      gameRaf = 0; let id = '';
      for (const f of document.getElementsByTagName('iframe')) { const m = /(?:^|\/)(yut|omok|gostop|lingocard)\/game\//.exec(f.getAttribute('src') || ''); if (m && f.isConnected) { id = GAME_BGM[m[1]]; break; } }
      if (!id) { const a = document.getElementById('app'); if (a && a.dataset.screen === 'hail') id = 'g-hail'; }
      try { api.game(id); } catch (e) { /* 무시 */ }
    };
    const gameWatch = () => { if (!gameRaf) gameRaf = requestAnimationFrame(gameScan); };
    const gameInit = () => { try { new MutationObserver(gameWatch).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-screen', 'src'] }); gameWatch(); } catch (e) { /* 무시 */ } };
    if (document.body) gameInit(); else document.addEventListener('DOMContentLoaded', gameInit);
    const api = {
      TRACKS, get cfg() { return cfg; }, get mixable() { return !!(IOS && navigator.audioSession); }, set, on(f) { subs.add(f); return () => subs.delete(f); },
      /* 저장된 계정 설정을 불러왔을 때 (계정 값이 있으면 그것을 따름) */
      adopt(o) { if (!o || typeof o !== 'object') return; const p = {}; for (const k in o) if (o[k] !== undefined) p[k] = o[k]; const c = clean(Object.assign({}, cfg, p)); if (JSON.stringify(c) === JSON.stringify(cfg)) return; cfg = c; applySession(); try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* 무시 */ } emit(); sync(); },
      kick() { applyLevels(0); sync(); },
      /* 리듬 게임: 평소 배경음악을 멈추고(on) 게임이 끝나면 원래대로(off). 게임의 비트는 Sound.beatOut()으로 따로 남 */
      solo(on) { on = !!on; if (solo === on) return; solo = on; sync(); },
      /* 12.77.5: 게임 전용 배경음악 — game('g-yut') 로 켜고 game('') 로 내가 고른 곡으로 돌아감 (음량·끔 설정은 그대로 따름) */
      game(id) { id = id && T[id] && T[id].game && !failed[id] ? id : ''; if (gameId === id) return; gameId = id; if (id) fetchBuf(id).catch(() => {}); sync(); },
      get gaming() { return gameId; },
      get soloing() { return solo; },
      musicLevel: () => cfg.bgmVol * cfg.master, voiceLevel, beatLevel: () => Sound.beatLevel(), fxLevel: () => Sound.fxGain(),                              // 첫 터치로 소리가 풀린 뒤, 또는 오디오 장치가 새로 만들어진 뒤
      lost() { node = null; bufs.clear(); },
      preview: previewStart, previewEnd, get previewing() { return preview ? preview.id : ''; },
      trackOk: (id) => !failed[id],
      bgmRms() { const m = Sound.meter(); if (!m) return 0; const d = new Float32Array(m.fftSize); m.getFloatTimeDomainData(d); let q2 = 0; for (let i = 0; i < d.length; i++) q2 += d[i] * d[i]; return Math.sqrt(q2 / d.length); },
      fxGain: () => Sound.fxGain(),
      bgmState: () => ({ playing: playing(), want: want(), on: audible(), pos: Math.round(pos() * 100) / 100, starts, nodes: node ? 1 : 0, proc: Sound.procOn(), level: Sound.bgmLevel() }),
      say, cheer, cheerStop, voiceReset, prefetch: (lang, list) => { try { TTS.prefetch(lang, list); } catch (e) { /* 무시 */ } }, speaking: () => running, voiceIdle: () => !running && !q.length, voiceBlocked: () => { try { return !!Speech.blocked; } catch (e) { return false; } },
      voiceState: () => ({ running, waiting: q.length, cur: cur ? cur.text : null, epoch }),
      /* 예전 이름 (다른 코드가 부름) */
      add() {}, claim() {}, stopAll() { voiceReset(); },
    };
    return api;
  })();
  window.__audio = AudioHub;                                         // 확인용
