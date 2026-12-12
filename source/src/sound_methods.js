      /* 효과음 설정 */
      get fxOn() { return fxOn; },
      get fxVol() { return fxVol; },
      setFx(on, vol) {
        fxOn = !!on; if (typeof vol === 'number') fxVol = Math.max(0, Math.min(1, vol));
        if (ctx) glide(sfx.gain, fxLevel(), 0.05);
        if (!fxOn) this.stopClips();
      },
      /* 녹음 파일: name → data URI 또는 ArrayBuffer. null이면 그 소리는 내지 않음 */
      setClip(name, src) { clipData[name] = src || null; delete clipBuf[name]; },
      hasClip(name) { return !!clipData[name]; },
      preload() { Object.keys(clipData).forEach((n) => decodeClip(n)); },
      stopClips() { playing.forEach((s) => { try { s.stop(); } catch (e) { /* 무시 */ } }); playing = []; },
      /* 한국어 음성이 나오는 동안에는 강아지 소리를 내지 않음 */
      clip(name, opts = {}) {
        if (!live() || !fxOn || !clipData[name] || speaking()) return Promise.resolve(false);
        const tc = performance.now(); if (lastClip[name] && tc - lastClip[name] < 140) return Promise.resolve(false); lastClip[name] = tc;   // 연달아 눌러도 겹치지 않게
        if (playing.length >= 3) { try { playing.shift().stop(); } catch (e) { /* 무시 */ } }
        return decodeClip(name).then((b) => {
          if (!b || !live() || speaking()) return false;
          const s = ctx.createBufferSource(), g = ctx.createGain();
          s.buffer = b; s.playbackRate.value = opts.rate || 1; g.gain.value = opts.gain == null ? 1 : opts.gain;
          s.connect(g); g.connect(sfx); s.start(ctx.currentTime + (opts.delay || 0));
          playing.push(s); s.onended = () => { playing = playing.filter((x) => x !== s); };
          return true;
        });
      },
      /* 응원용 동물 소리 한 번 → { done: Promise<bool>, cancel() }.  발음 차례(AudioHub.cheer) 안에서 불리므로 speaking() 검사 없이 냄.
         names 중 길이(÷rate)가 max초 이하인 첫 녹음을 씀 — 긴 녹음을 잘라 쓰지 않음. cancel()은 짧게 줄이며 끔 */
      cheerClip(names, opts = {}) {
        let stop = () => {}, over = false;
        const done = new Promise((res) => {
          const end = (ok) => { if (over) return; over = true; res(ok); };
          stop = () => end(false);
          if (!live() || !fxOn) { end(false); return; }
          const rate = opts.rate || 1, max = opts.max || 1;
          Promise.all(names.map((n) => (clipData[n] ? decodeClip(n) : Promise.resolve(null)))).then((bufs) => {
            if (over) return;
            const b = bufs.find((x) => x && x.duration / rate <= max + 0.02 && x.duration / rate >= 0.2);
            if (!b || !live() || !fxOn) { end(false); return; }
            const src = ctx.createBufferSource(), g = ctx.createGain();
            src.buffer = b; src.playbackRate.value = rate; g.gain.value = opts.gain == null ? 1 : opts.gain;
            src.connect(g); g.connect(sfx); src.onended = () => end(true);
            stop = () => { if (over) return; try { const t2 = ctx.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setValueAtTime(g.gain.value, t2); g.gain.linearRampToValueAtTime(0.0001, t2 + 0.07); src.stop(t2 + 0.09); } catch (e) { /* 무시 */ } end(false); };
            try { src.start(); } catch (e) { end(false); return; }
            const sec = b.duration / rate;
            if (window.__sfx) window.__sfx.push('cheer:' + names[bufs.indexOf(b)] + ':' + sec.toFixed(2));
            if (opts.onstart) { try { opts.onstart(sec); } catch (e) { /* 무시 */ } }
            setTimeout(() => end(true), sec * 1000 + 400);                 // '끝' 이벤트가 오지 않는 오류용
          }, () => end(false));
        });
        return { done, cancel: () => stop() };
      },
      /* 햄스터 응원 '찍찍!': 녹음이 없어 짧은 합성음 세 번 (약 0.45초) */
      cheerPeep(rate = 1, opts = {}) {
        if (!live() || !fxOn) return { done: Promise.resolve(false), cancel() {} };
        const t = ctx.currentTime + 0.01, g = ctx.createGain(); let over = false, fin = null;
        g.gain.value = 1; g.connect(sfx);
        [0, 0.13, 0.29].forEach((dt, i) => { const f = (3250 + i * 190) * rate; tone('sine', f, f * 1.24, t + dt, 0.006, 0.085, 0.075, g, 0.03); tone('sine', f * 2, f * 2.4, t + dt, 0.004, 0.014, 0.045, g, 0.03); });
        if (window.__sfx) window.__sfx.push('cheer:peep:0.45');
        if (opts.onstart) { try { opts.onstart(0.45); } catch (e) { /* 무시 */ } }
        const done = new Promise((res) => { fin = (ok) => { if (over) return; over = true; setTimeout(() => { try { g.disconnect(); } catch (e) { /* 무시 */ } }, 150); res(ok); }; setTimeout(() => fin(true), 450); });
        return { done, cancel() { if (over) return; try { const t2 = ctx.currentTime; g.gain.setValueAtTime(g.gain.value, t2); g.gain.linearRampToValueAtTime(0.0001, t2 + 0.06); } catch (e) { /* 무시 */ } fin(false); } };
      },
      /* 토끼 응원 (20단계): 토끼는 뚜렷한 울음소리가 없어 짧게 올라가는 반짝 효과음 (약 0.45초). cheerPeep과 같은 모양 */
      cheerTwinkle(opts = {}) {
        if (!live() || !fxOn) return { done: Promise.resolve(false), cancel() {} };
        const t = ctx.currentTime + 0.01, g = ctx.createGain(); let over = false, fin = null;
        g.gain.value = 0.9; g.connect(sfx);
        [1318.5, 1661.2, 1975.5, 2637].forEach((f, i) => { const tt = t + i * 0.075; tone('sine', f, f * 1.01, tt, 0.005, 0.11, 0.16, g, 0.04); tone('triangle', f * 2, f * 2.02, tt, 0.004, 0.03, 0.09, g, 0.03); });
        if (window.__sfx) window.__sfx.push('cheer:twinkle:0.45');
        if (opts.onstart) { try { opts.onstart(0.45); } catch (e) { /* 무시 */ } }
        const done = new Promise((res) => { fin = (ok) => { if (over) return; over = true; setTimeout(() => { try { g.disconnect(); } catch (e) { /* 무시 */ } }, 150); res(ok); }; setTimeout(() => fin(true), 460); });
        return { done, cancel() { if (over) return; try { const t2 = ctx.currentTime; g.gain.setValueAtTime(g.gain.value, t2); g.gain.linearRampToValueAtTime(0.0001, t2 + 0.06); } catch (e) { /* 무시 */ } fin(false); } };
      },
      /* ── Say It on the Beat: 리듬 트랙 전용 줄. 배경음악 음량 × 전체 음량을 따름(AudioHub.applyLevels → setBeat). 평소 배경음악은 AudioHub.solo가 멈춰 둠 ── */
      setBeat(v) { beatVol = Math.max(0, Math.min(1, v)); if (ctx && beatBus && beatBus.context === ctx) glide(beatBus.gain, beatVol, 0.04); },
      /* 22단계: 리듬 줄 = 음량(beatBus) → 자체 컴프레서(악기 사이 고르게, 피크 억제) → 보정 이득 → 발음이 날 때 살짝 낮춤(beatDuck) → 전체 */
      beatOut() {
        if (!ensure()) return null;
        if (!beatBus || beatBus.context !== ctx) {
          beatBus = ctx.createGain(); beatBus.gain.value = beatVol;
          beatDuck = ctx.createGain(); beatDuck.gain.value = beatDucked ? 0.62 : 1;
          const c = ctx.createDynamicsCompressor(); c.threshold.value = -20; c.knee.value = 8; c.ratio.value = 3; c.attack.value = 0.006; c.release.value = 0.16;
          const mk = ctx.createGain(); mk.gain.value = 1.35;
          beatBus.connect(c); c.connect(mk); mk.connect(beatDuck); beatDuck.connect(master);      // 낮춤은 컴프레서 뒤에서 (그래야 정확히 −4 dB)
        }
        return beatBus;
      },
      duckBeat(on) { beatDucked = !!on; if (ctx && beatDuck && beatDuck.context === ctx) glide(beatDuck.gain, on ? 0.62 : 1, on ? 0.06 : 0.25); },      // 발음 동안 −4 dB (박자는 그대로 들림)
      beatLevel() { return beatVol; },
      /* 오디오 시계(초). 소리가 풀려 돌아가는 중일 때만 값이 있음 — 리듬 게임의 기준 시계 */
      clock() { return ctx && ctx.state === 'running' ? ctx.currentTime : null; },
      outLatency() { return ctx ? Math.min(0.3, (ctx.outputLatency || 0) + (ctx.baseLatency || 0)) : 0; },
      /* 한 번의 재생 구간(시작~일시정지)용 줄: stop()하면 이미 예약해 둔 소리까지 바로 조용해짐 */
      beatRun() {
        const out = this.beatOut(); if (!out) return null;
        const g = ctx.createGain(); g.gain.value = 1; g.connect(out);
        return { node: g, stop() { try { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.04); setTimeout(() => { try { g.disconnect(); } catch (e) { /* 무시 */ } }, 400); } catch (e) { /* 무시 */ } } };
      },
      /* 오디오 시계의 정해진 시각 t에 타악기 한 번 (미리 예약해 두므로 화면이 바빠도 박자가 밀리지 않음). dest = beatRun().node */
      /* 22단계 리듬 악기: 부드러운 어택과 자연스러운 여운, 휴대폰 스피커에서도 들리는 대역(200 Hz 위)에 몸통을 둠.
         x = 추가 값 (bass: { f, d }, stab: { fs: [Hz…], d }, tom: Hz). 모두 오디오 시계의 t에 예약 */
      beatHit(kind, t, v, dest, x) {
        const out = dest || this.beatOut(); if (!out || !live()) return false;
        const k = v == null ? 1 : v;
        const lp = (f, q) => { const n = ctx.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = f; n.Q.value = q || 0.7; return n; };
        const nz = (dur) => { if (!beatNoise || beatNoise.ctx !== ctx) { const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.2), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; beatNoise = { ctx, b }; } const s2 = ctx.createBufferSource(); s2.buffer = beatNoise.b; return s2; };
        const burst = (tt, peak, a, d, type, f, q, to) => { const s2 = nz(), fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 0.7; s2.connect(fl); fl.connect(env(tt, a, peak, d, to)); s2.start(tt, Math.random() * 0.4); s2.stop(tt + a + d + 0.05); };
        if (kind === 'kick') {                                            // 몸통(사인 165→52 Hz) + 펀치(삼각 330→120 Hz, 폰 스피커용) + 짧은 딸깍(낮은 대역 노이즈)
          tone('sine', 165, 52, t, 0.003, 0.85 * k, 0.34, out, 0.075);
          tone('triangle', 330, 120, t, 0.002, 0.34 * k, 0.07, out, 0.04);
          burst(t, 0.1 * k, 0.001, 0.008, 'lowpass', 3200, 0.7, out);
        } else if (kind === 'clap') {                                     // 손뼉: 짧은 노이즈 세 번 + 부드러운 꼬리 + 작은 몸통
          [0, 0.011, 0.023].forEach((dt, i) => burst(t + dt, (0.36 - i * 0.05) * k, 0.002, 0.022, 'bandpass', 1500, 0.9, out));
          burst(t + 0.03, 0.26 * k, 0.004, 0.2, 'bandpass', 1250, 0.8, out);
          tone('triangle', 210, 180, t, 0.003, 0.12 * k, 0.07, out);
        } else if (kind === 'snare') {                                    // 필인용 스네어
          burst(t, 0.34 * k, 0.002, 0.13, 'bandpass', 1900, 0.7, out); tone('triangle', 200, 165, t, 0.002, 0.18 * k, 0.08, out, 0.05);
        } else if (kind === 'hat') burst(t, 0.16 * k, 0.002, 0.04, 'highpass', 8000, 0.7, out);                         // 닫힌 하이햇
        else if (kind === 'ohat') burst(t, 0.11 * k, 0.003, 0.24, 'highpass', 7200, 0.7, out);                          // 열린 하이햇
        else if (kind === 'shaker') burst(t, 0.085 * k, 0.014, 0.05, 'bandpass', 5600, 1.4, out);                       // 셰이커 (어택이 부드러움)
        else if (kind === 'crash') burst(t, 0.07 * k, 0.004, 0.95, 'highpass', 4800, 0.6, out);                         // 구간 첫 박의 반짝임 (작게)
        else if (kind === 'tom') { tone('sine', x || 200, (x || 200) * 0.62, t, 0.003, 0.4 * k, 0.2, out, 0.12); burst(t, 0.05 * k, 0.001, 0.02, 'lowpass', 2500, 0.7, out); }
        else if (kind === 'wood') { tone('sine', 1046.5, 0, t, 0.002, 0.24 * k, 0.06, out); tone('sine', 1568, 0, t, 0.002, 0.09 * k, 0.035, out); }      // 세는 박: 나무 블록 '똑' (날카로운 삑 대신)
        else if (kind === 'bass') {                                       // 베이스: 톱니+사인을 저역통과(배음이 폰 스피커에서도 들림), 짧게 끊어 통통 튐
          const f = x.f, d = x.d || 0.25, g = ctx.createGain(), fl = lp(950, 0.9);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3 * k, t + 0.008); g.gain.setTargetAtTime(0.18 * k, t + 0.02, 0.09); g.gain.setTargetAtTime(0.0001, t + d, 0.035);
          fl.frequency.setValueAtTime(1400, t); fl.frequency.exponentialRampToValueAtTime(650, t + 0.12);
          const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o1.type = 'sawtooth'; o2.type = 'sine'; o1.frequency.value = f; o2.frequency.value = f;
          const g2 = ctx.createGain(); g2.gain.value = 0.55; o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g); g.connect(out);
          [o1, o2].forEach((o) => { o.start(t); o.stop(t + d + 0.25); });
        } else if (kind === 'stab') {                                     // 짧은 코드 (일렉트릭 피아노 느낌: 사인 + 2배음, 부드러운 어택)
          const d = x.d || 0.22, fl = lp(2600, 0.6), g = ctx.createGain(); g.gain.value = 1; fl.connect(g); g.connect(out);
          x.fs.forEach((f, i) => {
            const det = (i - 1) * 2.5;
            tone('sine', f, 0, t, 0.008, 0.075 * k, d + 0.18, fl); tone('triangle', f * 2 + det, 0, t, 0.006, 0.022 * k, d * 0.6, fl);
          });
        } else if (kind === 'bell') bell(1760, t, 0.16 * k, 0.6, out);
        else if (kind === 'tick') tone('triangle', 1320, 0, t, 0.002, 0.16 * k, 0.045, out);
        else if (kind === 'whistle' || kind === 'whistleL') {            // 27단계: 호루라기(심판·삼바 휘슬) — 3 kHz 두 음이 빠르게 떨림(콩 굴러가는 소리) + 숨소리. 짧게 '삑' / 길게 '삐익'
          const L = kind === 'whistleL', d = L ? 0.42 : 0.085, f = (x && x.f) || 2950, g = ctx.createGain(), am = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.24 * k, t + 0.006); g.gain.setTargetAtTime(0.2 * k, t + 0.02, 0.04); g.gain.setTargetAtTime(0.0001, t + d, 0.018);
          am.gain.value = 0.62; lfo.type = 'sine'; lfo.frequency.value = L ? 34 : 46; lg.gain.value = 0.38; lfo.connect(lg); lg.connect(am.gain);
          const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(); o1.type = 'sine'; o2.type = 'sine';
          o1.frequency.setValueAtTime(L ? f * 0.93 : f, t); if (L) { o1.frequency.exponentialRampToValueAtTime(f, t + 0.05); o1.frequency.setValueAtTime(f, t + d - 0.06); o1.frequency.exponentialRampToValueAtTime(f * 0.9, t + d + 0.05); }
          o2.frequency.setValueAtTime(f * 1.012, t);
          const m2 = ctx.createGain(); m2.gain.value = 0.45; o1.connect(am); o2.connect(m2); m2.connect(am); am.connect(g); g.connect(out);
          [o1, o2, lfo].forEach((o) => { o.start(t); o.stop(t + d + 0.12); });
          burst(t, 0.05 * k, 0.004, d * 0.9, 'bandpass', 3400, 1.2, out);
        } else if (kind === 'agogo') {                                   // 아고고 벨 (높은/낮은 두 음) — 삼바 느낌의 엇박
          const hi = !x || x.hi; tone('sine', hi ? 932 : 698, 0, t, 0.002, 0.16 * k, 0.13, out); tone('sine', (hi ? 932 : 698) * 2.76, 0, t, 0.001, 0.05 * k, 0.05, out);
        } else if (kind === 'surdo') { tone('sine', 92, 54, t, 0.004, 0.5 * k, 0.42, out, 0.14); burst(t, 0.05 * k, 0.002, 0.03, 'lowpass', 900, 0.7, out); }      // 큰북(수르두)
        if (window.__beatLog) window.__beatLog.push([kind, Math.round(t * 1000)]);
        return true;
      },
      /* 청소기: 움직이는 동안만 웅 소리 (멈추면 바로 끔) */
      vacuum() {
        if (!live() || !fxOn) return null;
        const t = ctx.currentTime, src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
        const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 850; f.Q.value = 0.7;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.12);
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 112; const og = ctx.createGain(); og.gain.value = 0.03;
        src.connect(f); f.connect(g); o.connect(og); og.connect(g); g.connect(sfx); src.start(t); o.start(t);
        let done = false;
        return { stop() { if (done) return; done = true; try { const t2 = ctx.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t2); g.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.1); src.stop(t2 + 0.12); o.stop(t2 + 0.12); } catch (e) { /* 무시 */ } } };
      },
      /* 샤워기·드라이기: 누르는 동안만 나는 소리 (stop()으로 바로 끔) */
      loop(kind) {
        if (!fxOn) return null;
        if (window.__sfx) window.__sfx.push(kind);              // 테스트용 기록
        if (!live()) return null;
        const t = ctx.currentTime, src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
        const f = ctx.createBiquadFilter(), g = ctx.createGain(); let o = null;
        if (kind === 'shower') { f.type = 'highpass'; f.frequency.value = 2600; f.Q.value = 0.4; }
        else { f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = 0.5; o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 176; const og = ctx.createGain(); og.gain.value = 0.02; o.connect(og); og.connect(g); o.start(t); }
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'shower' ? 0.09 : 0.14, t + 0.12);
        src.connect(f); f.connect(g); g.connect(sfx); src.start(t);
        let done = false;
        return { stop() { if (done) return; done = true; try { const t2 = ctx.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t2); g.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.1); src.stop(t2 + 0.12); if (o) o.stop(t2 + 0.12); } catch (e) { /* 무시 */ } } };
      },
      twinkle() { if (!fxOn) return; if (window.__sfx) window.__sfx.push('twinkle'); if (!live()) return; const t = ctx.currentTime + 0.01; [1568, 2093, 2637, 3136].forEach((f, i) => tone('sine', f, f, t + i * 0.07, 0.005, 0.07, 0.22, sfx)); },
      /* 햄스터: 무료 녹음이 없어 아주 짧은 '찍찍' 효과음으로 대신함 */
      peep(rate = 1) {
        if (!live() || !fxOn || speaking()) return;
        const t = ctx.currentTime + 0.01, n = 2 + (Math.random() < 0.4 ? 1 : 0);
        for (let i = 0; i < n; i++) { const tt = t + i * 0.11, f = (3300 + Math.random() * 500) * rate; tone('sine', f, f * 1.22, tt, 0.006, 0.07, 0.06, sfx, 0.03); tone('sine', f * 2, f * 2.4, tt, 0.004, 0.012, 0.04, sfx, 0.03); }
      },
      /* 228단계: 소리가 없는 동물(기린·나무늘보·카피바라·판다·레서판다) = 고무 삑삑이 장난감 '삑-삑' (반응했다는 신호) */
      squeak(rate = 1, n = 2) {
        if (!live() || !fxOn || speaking()) return;
        const t = ctx.currentTime + 0.01;
        for (let i = 0; i < n; i++) {
          const tt = t + i * 0.15, f = (820 + Math.random() * 90) * rate * (i ? 0.92 : 1);
          tone('triangle', f, f * 1.75, tt, 0.008, 0.11, 0.1, sfx, 0.05); tone('sine', f * 2.02, f * 3.3, tt, 0.006, 0.05, 0.08, sfx, 0.045);
          noise(tt, 0.012, 0.05, 'bandpass', 3200 * rate, 2, sfx);
        }
      },
      /* 토끼: 울지 않으므로 뒷발 '쿵' + 코 킁킁 소리 */
      hop(rate = 1) {
        if (!live() || !fxOn || speaking()) return;
        const t = ctx.currentTime + 0.01;
        tone('sine', 120 * rate, 55, t, 0.004, 0.35, 0.16, sfx, 0.08); noise(t, 0.12, 0.05, 'lowpass', 500, 0.7, sfx);
        [0.24, 0.33, 0.42].forEach((dt) => noise(t + dt, 0.05, 0.045, 'bandpass', 2600 * rate, 1.2, sfx));
      },
      /* 녹음이 없는 사물 소리는 짧게 합성 (강아지 목소리는 합성하지 않음) */
      kibble() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.01; for (let i = 0; i < 16; i++) { const tt = t + i * 0.045 + Math.random() * 0.03; noise(tt, 0.16 + Math.random() * 0.1, 0.022, 'bandpass', 2600 + Math.random() * 2200, 3, sfx); } },
      /* 160단계: 램프 스위치 딸깍 · 집에서 얼굴 뿅 · 가구 들기 */
      click(on = true) { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005; noise(t, 0.2, 0.012, 'highpass', 2600, 0.8, sfx); tone('square', on ? 2300 : 1900, on ? 1700 : 1400, t, 0.001, 0.05, 0.02, sfx, 0.01); noise(t + 0.06, 0.14, 0.01, 'highpass', 3200, 0.8, sfx); tone('square', on ? 1500 : 1200, 1050, t + 0.06, 0.001, 0.04, 0.018, sfx, 0.01); },
      pageFlip() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005; noise(t, 0.14, 0.2, 'bandpass', 1700, 0.9, sfx); noise(t + 0.06, 0.09, 0.16, 'highpass', 4200, 0.7, sfx); noise(t + 0.2, 0.05, 0.1, 'bandpass', 900, 1.2, sfx); tone('sine', 150, 90, t + 0.24, 0.004, 0.05, 0.08, sfx, 0.02); },      // 225단계: 앨범 책장 넘기는 소리
      ratchet() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.003; noise(t, 0.1, 0.008, 'highpass', 3200, 0.8, sfx); tone('square', 2000, 1500, t, 0.001, 0.028, 0.014, sfx, 0.006); },      // 215단계: 병음 눈금자 '따르륵' (한 칸에 한 번)
      roll(i) { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.003, f = 820 * Math.pow(2, Math.min(i || 0, 30) / 30); tone('triangle', f, f * 1.12, t, 0.002, 0.09, 0.045, sfx, 0.02); },      // 229단계: 숫자가 올라갈 때 '디로로록'
      pop() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005; tone('sine', 380, 980, t, 0.004, 0.22, 0.09, sfx, 0.04); tone('sine', 760, 1500, t + 0.02, 0.003, 0.08, 0.06, sfx, 0.03); },
      lift() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005; tone('sine', 300, 540, t, 0.01, 0.12, 0.12, sfx, 0.05); noise(t, 0.04, 0.05, 'bandpass', 1400, 1.2, sfx); },
      /* 감자밭 일하는 소리 (녹음 없이 합성) — 팔이 땅에 닿는 순간에 맞춰 냄: 밭 갈기 푹·사각 · 씨 뿌리기 촤르륵 · 물 주기 쏴아·졸졸 · 캐기 쑥·뽕 */
      dig() {
        if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005, r = Math.random;
        tone('sine', 160, 55, t, 0.003, 0.34, 0.15, sfx, 0.09); noise(t, 0.22, 0.14, 'lowpass', 950, 0.7, sfx);      // 푹
        for (let i = 0; i < 7; i++) noise(t + 0.06 + i * 0.04 + r() * 0.02, 0.12 + r() * 0.06, 0.06, 'bandpass', 1200 + r() * 1800, 1.5, sfx);      // 흙이 부서지는 사각사각
        tone('sine', 120, 60, t + 0.22, 0.003, 0.2, 0.1, sfx, 0.06); noise(t + 0.22, 0.12, 0.1, 'lowpass', 750, 0.7, sfx);      // 한 번 더 푹
      },
      sow() {
        if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005, r = Math.random;
        noise(t, 0.12, 0.28, 'bandpass', 3200, 0.9, sfx); noise(t + 0.05, 0.08, 0.2, 'highpass', 5200, 0.7, sfx);      // 촤르륵 흩뿌림
        for (let i = 0; i < 12; i++) { const tt = t + 0.05 + i * 0.028 + r() * 0.02; tone('sine', 1500 + r() * 1600, 0, tt, 0.001, 0.05, 0.02, sfx); noise(tt, 0.1, 0.012, 'bandpass', 3000 + r() * 2500, 3, sfx); }      // 씨앗 톡톡
        for (let i = 0; i < 4; i++) tone('sine', 230 + r() * 70, 150, t + 0.26 + i * 0.05 + r() * 0.03, 0.002, 0.07, 0.05, sfx, 0.03);      // 흙에 떨어지는 소리
      },
      pour() {
        if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005, r = Math.random;
        for (let k = 0; k < 6; k++) noise(t + k * 0.1, 0.09, 0.22, 'bandpass', 2200 + r() * 600, 0.7, sfx);      // 쏴아
        noise(t + 0.05, 0.05, 0.5, 'highpass', 3800, 0.7, sfx);
        for (let i = 0; i < 9; i++) { const f = 650 + r() * 500; tone('sine', f, f * 1.9, t + 0.12 + i * 0.07 + r() * 0.04, 0.002, 0.045, 0.05, sfx, 0.04); }      // 졸졸 물방울
      },
      pluck(n = 1) {
        if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005, r = Math.random;
        tone('sine', 200, 520, t, 0.004, 0.22, 0.1, sfx, 0.08); noise(t, 0.16, 0.12, 'bandpass', 1500, 1, sfx);      // 쑥
        for (let i = 0; i < 4; i++) noise(t + 0.03 + i * 0.03, 0.09, 0.04, 'bandpass', 1400 + r() * 1400, 2, sfx);      // 흙 털리는 소리
        tone('sine', 700, 1500, t + 0.1, 0.003, 0.2, 0.07, sfx, 0.03);      // 뽕
        for (let i = 1; i < Math.min(4, n); i++) tone('sine', 760 + r() * 240, 1500 + r() * 300, t + 0.1 + i * 0.07, 0.003, 0.1, 0.05, sfx, 0.03);      // 여러 개 캘 때 뽕뽕
      },
      bounce(v = 1) { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005; tone('sine', 230, 110, t, 0.003, 0.3 * v, 0.09, sfx, 0.05); noise(t, 0.08 * v, 0.03, 'lowpass', 900, 0.7, sfx); },
      squeak() {
        if (!live() || !fxOn) return;
        const t = ctx.currentTime + 0.01;
        [0, 0.2].forEach((dt) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(1500, t + dt); o.frequency.exponentialRampToValueAtTime(2400, t + dt + 0.05); o.frequency.exponentialRampToValueAtTime(1700, t + dt + 0.14); o.connect(env(t + dt, 0.01, 0.1, 0.14, sfx)); o.start(t + dt); o.stop(t + dt + 0.18); });
      },
      /* 156단계: 작은 고무 장난감의 짧은 '삑' 한 번 (k = 높낮이) · 붕어빵 인형의 '바스락' */
      peepToy(k = 1) {
        if (!live() || !fxOn) return;
        const t = ctx.currentTime + 0.01, o = ctx.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(1900 * k, t); o.frequency.exponentialRampToValueAtTime(2900 * k, t + 0.04); o.frequency.exponentialRampToValueAtTime(2100 * k, t + 0.1);
        o.connect(env(t, 0.006, 0.09, 0.1, sfx)); o.start(t); o.stop(t + 0.13);
      },
      crinkle(v = 1) { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005; for (let i = 0; i < 9; i++) { const tt = t + i * 0.028 + Math.random() * 0.02; noise(tt, 0.05 * v, 0.018 + Math.random() * 0.012, 'highpass', 3200 + Math.random() * 2600, 0.8, sfx); } },
      bubbles(n = 3) { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005; for (let i = 0; i < n; i++) { const tt = t + Math.random() * 0.25, f = 700 + Math.random() * 1300; tone('sine', f, f * 1.8, tt, 0.003, 0.07, 0.05, sfx, 0.035); } },
      flame(i = 0) { if (window.__sfx) window.__sfx.push('flame'); if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005, k = Math.pow(1.06, i);      // 162단계: 불꽃이 확 붙는 소리 (날이 갈수록 조금씩 높게)
        noise(t, 0.16, 0.34, 'bandpass', 700 * k, 0.9, sfx); noise(t + 0.05, 0.1, 0.42, 'lowpass', 1800 * k, 0.6, sfx); tone('sine', 140 * k, 260 * k, t, 0.01, 0.16, 0.26, sfx, 0.16); tone('triangle', 520 * k, 880 * k, t + 0.04, 0.004, 0.05, 0.16, sfx, 0.1); },
      swish() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.005; for (let i = 0; i < 3; i++) noise(t + i * 0.12, 0.09, 0.08, 'lowpass', 1100, 0.7, sfx); },
      chime() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.12; bell(1976, t, 0.08, 0.16, sfx); bell(2637, t + 0.06, 0.07, 0.26, sfx); },
      /* 304단계: 하루 첫 인사 화면 — 오르골 벨 (오리지널). 'jingle' = 또로로롱 따-단~ · 'ting' = 말풍선 한 마디 · 'go' = Let's go 단추.
         소리 장치가 아직 잠겨 있으면(첫 터치 전) false → 화면이 첫 터치 때 다시 부름 */
      ready() { return !!live(); },
      day(kind, i = 0) {
        if (!live()) return false; if (window.__sfx) window.__sfx.push('day:' + kind); if (!fxOn) return true;
        const t = ctx.currentTime + 0.03;
        const box = (f, at, v, d) => { tone('sine', f, 0, at, 0.003, v, d, sfx); tone('sine', f * 2, 0, at, 0.002, v * 0.3, d * 0.42, sfx); tone('sine', f * 3.01, 0, at, 0.002, v * 0.1, d * 0.18, sfx); tone('triangle', f * 5.2, 0, at, 0.001, v * 0.045, 0.04, sfx); };
        if (kind === 'ting') { const f = [1568, 1760, 2093][i % 3]; box(f, t, 0.06, 0.4); box(f * 1.5, t + 0.07, 0.045, 0.45); return true; }
        if (kind === 'go') { [1175, 1480, 1760, 2349].forEach((f, k) => box(f, t + k * 0.055, 0.07 + k * 0.008, k === 3 ? 0.7 : 0.3)); bell(3520, t + 0.26, 0.03, 0.4, sfx); return true; }
        [880, 1175, 1480, 1760, 2349].forEach((f, k) => box(f, t + k * 0.082, 0.075 + k * 0.008, 0.5));                    // 또로로롱 (올라가는 오르골)
        box(1568, t + 0.56, 0.1, 0.42); box(1976, t + 0.56, 0.085, 0.42);                                                 // 따
        [1175, 1480, 1760, 2349].forEach((f, k) => box(f, t + 0.8 + k * 0.012, k === 3 ? 0.11 : 0.09, 1.9));               // 단~
        tone('sine', 587, 0, t + 0.8, 0.01, 0.07, 1.3, sfx);
        [[3520, 0.98, 0.035], [4699, 1.07, 0.028], [2960, 1.17, 0.03], [3951, 1.28, 0.022], [4699, 1.42, 0.016]].forEach(([f, at, v]) => bell(f, t + at, v, 0.5, sfx));      // 반짝이는 여운
        return true;
      },
      /* 끝 화면 코인 (20단계): 8비트 '띵!'(네모파 두 음, 0.18초) · 마지막 '띠로롱!'(네 음 0.3초) · 짧은 팡파레(코인 연출이 있을 때 긴 화음 대신).
         효과음 음량(sfx 버스 = Sound Effects × Master)을 따르고, 학습 음성이 나오는 중이면 작게 */
      crowdCheer() {                                                   // 74단계: 짧은 환호성 (녹음 없음 → 합성)
        if (!live() || !fxOn) return;
        const t0 = ctx.currentTime + 0.02, out = ctx.createGain(); out.gain.value = 0.55; out.connect(sfx);
        const len = 1.7, buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate), d = buf.getChannelData(0); let b0 = 0, b1 = 0;
        for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = 0.97 * b0 + 0.03 * w; b1 = 0.6 * b1 + 0.4 * w; d[i] = b0 * 2.2 + b1 * 0.35; }
        const nz = ctx.createBufferSource(); nz.buffer = buf; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 0.7; const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.0001, t0); ng.gain.exponentialRampToValueAtTime(0.5, t0 + 0.18); ng.gain.setValueAtTime(0.5, t0 + 0.9); ng.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
        nz.connect(bp); bp.connect(ng); ng.connect(out); nz.start(t0); nz.stop(t0 + len);
        for (let k = 0; k < 7; k++) {                                  // 여러 사람의 '와~' (톱니파 + 모음 필터, 위로 휘어짐)
          const st = t0 + 0.05 + Math.random() * 0.25, f0 = 260 + Math.random() * 260, dur = 0.7 + Math.random() * 0.5;
          const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, st); o.frequency.exponentialRampToValueAtTime(f0 * 1.45, st + dur * 0.45); o.frequency.exponentialRampToValueAtTime(f0 * 1.2, st + dur);
          const fm = ctx.createBiquadFilter(); fm.type = 'bandpass'; fm.frequency.value = 900 + Math.random() * 300; fm.Q.value = 3;
          const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(0.07, st + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
          o.connect(fm); fm.connect(g); g.connect(out); o.start(st); o.stop(st + dur + 0.05);
        }
      },
      coinDing(k) { const ok = live() && fxOn, v = coinDuck(); coinLog('ding', ok ? v : 0); if (!ok) return; const t = ctx.currentTime + 0.004, p = 1 + ((k || 0) % 2) * 0.003;
        tone('square', 988 * p, 0, t, 0.002, 0.045 * v, 0.045, sfx); tone('square', 1319 * p, 0, t + 0.048, 0.002, 0.05 * v, 0.13, sfx); },
      coinFinale() { const ok = live() && fxOn, v = coinDuck(); coinLog('finale', ok ? v : 0); if (!ok) return; const t = ctx.currentTime + 0.01;
        [1047, 1319, 1568, 2093].forEach((f, i) => tone('square', f, 0, t + i * 0.055, 0.002, (i === 3 ? 0.05 : 0.04) * v, i === 3 ? 0.2 : 0.055, sfx)); bell(2093, t + 0.165, 0.05 * v, 0.3, sfx); },
      fanfareShort() { if (!live()) return; const t = ctx.currentTime + 0.05; [784, 988, 1175, 1568].forEach((f, i) => bell(f, t + i * 0.08, 0.16, 0.24, sfx)); },
      cash() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.01; noise(t, 0.12, 0.03, 'highpass', 4000, 0, sfx); [1319, 1568, 2093].forEach((f, i) => bell(f, t + 0.04 + i * 0.07, 0.15, 0.3, sfx)); },
      soft() { if (!live() || !fxOn) return; const t = ctx.currentTime + 0.05; [784, 659, 587, 523].forEach((f, i) => bell(f, t + i * 0.3, 0.09, 0.9, sfx)); },
      /* 192단계: 졸업 비행 소리 (녹음 없이 합성) — 공항 안내 차임 · 캐리어 바퀴 · 계단 · 엔진(이륙 굉음 → 순항 → 하강) · 좌석벨트 '띵' · 착륙(쿵 · 끼익 · 역추진) */
      flightFx() {
        const ok = () => live() && fxOn, made = [];
        let eng = null;
        const brown = () => {      // 2초 갈색 잡음 (엔진 바탕)
          const fb = window.__flightBrown; if (fb && fb.sampleRate === ctx.sampleRate) return fb;
          const n = Math.floor(ctx.sampleRate * 2), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
          for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
          window.__flightBrown = b; return b;
        };
        const set = (p, v, t, tc) => { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.setTargetAtTime(v, t, tc); };
        return {
          chime() { if (!ok()) return; const t = ctx.currentTime + 0.05; bell(659, t, 0.16, 1.1, sfx); bell(523, t + 0.55, 0.16, 1.4, sfx); },      // 딩—동 (공항 안내)
          roll(ms, step) {      // 캐리어 바퀴 + 발소리
            if (!ok()) return; const t0 = ctx.currentTime + 0.02, d = ms / 1000;
            const s = ctx.createBufferSource(); s.buffer = brown(); s.loop = true;
            const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.8;
            const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.22, t0 + 0.15); g.gain.setValueAtTime(0.22, t0 + d - 0.2); g.gain.linearRampToValueAtTime(0, t0 + d);
            s.connect(f); f.connect(g); g.connect(sfx); s.start(t0); s.stop(t0 + d + 0.05); made.push(s);
            for (let x = 0; x < d - 0.05; x += step / 1000) { noise(t0 + x, 0.05, 0.03, 'bandpass', 2400, 3, sfx); tone('sine', 150, 90, t0 + x + 0.01, 0.003, 0.06, 0.05, sfx); }
          },
          steps(n, gap) { if (!ok()) return; const t = ctx.currentTime + 0.02; for (let i = 0; i < n; i++) { tone('triangle', 240, 140, t + i * gap, 0.002, 0.09, 0.08, sfx); noise(t + i * gap, 0.06, 0.04, 'bandpass', 1500, 2, sfx); } },      // 철제 계단 통통
          engine() {      // 계속 도는 엔진: 갈색 잡음(굉음) + 높은 휘잉 + 낮은 웅웅
            if (!ok() || eng) return; const t = ctx.currentTime;
            const s = ctx.createBufferSource(); s.buffer = brown(); s.loop = true;
            const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = 0.7;
            const g = ctx.createGain(); g.gain.value = 0;
            const w = ctx.createOscillator(); w.type = 'sawtooth'; w.frequency.value = 1300;
            const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 1300; wf.Q.value = 6;
            const wg = ctx.createGain(); wg.gain.value = 0;
            const r = ctx.createOscillator(); r.type = 'sine'; r.frequency.value = 55; const rg = ctx.createGain(); rg.gain.value = 0;
            s.connect(lp); lp.connect(g); g.connect(sfx); w.connect(wf); wf.connect(wg); wg.connect(sfx); r.connect(rg); rg.connect(sfx);
            s.start(t); w.start(t); r.start(t); made.push(s, w, r);
            eng = { lp, g, w, wf, wg, rg };
          },
          thrust(level, bright, whine, tc) {      // 엔진 세기: level 0~1 · bright 막힘(낮음)~트임(높음) Hz · whine 휘잉 높이 Hz
            if (!eng || !live()) return; const t = ctx.currentTime, k = tc || 0.4;
            set(eng.g.gain, 0.55 * level, t, k); set(eng.lp.frequency, bright, t, k);
            set(eng.wg.gain, 0.05 * level, t, k); set(eng.w.frequency, whine, t, k); set(eng.wf.frequency, whine, t, k); set(eng.rg.gain, 0.12 * level, t, k);
          },
          ding() { if (!ok()) return; const t = ctx.currentTime + 0.02; bell(1175, t, 0.12, 1.2, sfx); },      // 좌석벨트 띵
          touchdown() {      // 쿵 + 타이어 끼익 두 번
            if (!ok()) return; const t = ctx.currentTime + 0.01;
            tone('sine', 90, 40, t, 0.004, 0.5, 0.35, sfx); noise(t, 0.25, 0.18, 'lowpass', 600, 0, sfx);
            [0.05, 0.22].forEach((x, i) => { noise(t + x, 0.14 - i * 0.04, 0.16, 'bandpass', 2600 - i * 300, 4, sfx); tone('sine', 1900 - i * 200, 1500, t + x, 0.01, 0.03, 0.14, sfx); });
          },
          stop(fade) {
            const t = live() ? ctx.currentTime : 0, f = fade == null ? 0.25 : fade;
            if (eng && t) { set(eng.g.gain, 0, t, f / 3); set(eng.wg.gain, 0, t, f / 3); set(eng.rg.gain, 0, t, f / 3); }
            made.forEach((n) => { try { n.stop(t ? t + f + 0.05 : 0); } catch (e) { /* 무시 */ } }); made.length = 0; eng = null;
          },
        };
      },
