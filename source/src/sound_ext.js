    window.__soundTest = { newContext: () => { stale = true; revive(true); }, duckNow: () => (beatDuck && beatDuck.context === ctx ? beatDuck.gain.value : null) };      // 시험용: 오디오가 멈춘 줄 알고 새 오디오를 만드는 경우 (아이폰에서 음성 뒤 + 화면을 누름)
    /* ── 녹음 효과음 재생 (강아지 짖음·마시기·물 붓기 등) + 효과음 켜기/끄기·볼륨 ── */
    const clipBuf = {}, clipData = {};
    let fxOn = true, fxVol = 0.8, playing = [];
    function b64ToBuf(uri) {
      const s = atob(uri.slice(uri.indexOf(',') + 1)), u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      return u.buffer;
    }
    function decodeClip(name) {
      if (clipBuf[name]) return Promise.resolve(clipBuf[name]);
      const src = clipData[name];
      if (!src || !ensure()) return Promise.resolve(null);
      const ab = typeof src === 'string' ? b64ToBuf(src) : src.slice(0);
      return new Promise((res) => { try { ctx.decodeAudioData(ab, (b) => { clipBuf[name] = b; res(b); }, () => res(null)); } catch (e) { res(null); } });
    }
    const speaking = () => { try { return !!(window.speechSynthesis && window.speechSynthesis.speaking) || (typeof AudioHub !== 'undefined' && AudioHub.speaking()); } catch (e) { return false; } };
    const lastClip = {};
    let fxDuck = false;                                     // 학습 발음이 나오는 동안 효과음을 조금 낮춤 (발음을 가리지 않게, 효과음은 기다리지 않고 바로 남)
    function fxLevel() { return fxOn ? 1.1 * fxVol * (fxDuck ? 0.6 : 1) : 0; }
    /* 끝 화면 코인 소리 (20단계): 학습 음성(한국어 발음)이 나오는 중이면 효과음을 작게 / 확인용 기록 */
    const coinDuck = () => { try { return typeof AudioHub !== 'undefined' && AudioHub.speaking && AudioHub.speaking() ? 0.35 : 1; } catch (e) { return 1; } };
    const coinLog = (k, v) => { if (window.__coinLog) window.__coinLog.push([k, +(+v).toFixed(2), Math.round(performance.now())]); };
