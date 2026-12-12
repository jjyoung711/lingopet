// 가짜 기기 음성: 실제처럼 말하는 시간(단어당 380ms)을 흉내 내고, 누가 언제 cancel()을 불렀는지 기록
(() => {
  const log = window.__tts = [];
  const t0 = performance.now(), T = () => Math.round(performance.now() - t0);
  let cur = null, timer = 0;
  const synth = {
    speaking: false, pending: false, paused: false,
    getVoices: () => [{ name: 'Mock US', lang: 'en-US', localService: true }, { name: 'Mock KR', lang: 'ko-KR', localService: true }, { name: 'Mock JP', lang: 'ja-JP', localService: true }],
    addEventListener() {}, removeEventListener() {},
    speak(u) {
      if (cur) { log.push({ t: T(), ev: 'queued-while-speaking', text: u.text.slice(0, 40) }); }
      const go = () => {
        cur = u; synth.speaking = true; const dur = Math.max(300, u.text.split(/\s+/).length * 380 / (u.rate || 1));
        u.__at = T(); log.push({ t: T(), ev: 'start', text: u.text.slice(0, 60), dur: Math.round(dur) });
        setTimeout(() => { if (cur === u && u.onstart) u.onstart({}); }, 30);
        timer = setTimeout(() => { if (cur !== u) return; cur = null; synth.speaking = false; log.push({ t: T(), ev: 'end', text: u.text.slice(0, 40) }); if (u.onend) u.onend({}); }, dur);
      };
      if (cur) { const w = setInterval(() => { if (!cur) { clearInterval(w); go(); } }, 20); } else setTimeout(go, 50);
    },
    cancel() {
      const st = (new Error().stack || '').split('\n').slice(2, 7).map((s) => s.trim().slice(0, 90));
      if (cur) { const u = cur; log.push({ t: T(), ev: 'CANCEL-MID', text: u.text.slice(0, 40), after: T() - u.__at, stack: st }); cur = null; synth.speaking = false; clearTimeout(timer); if (u.onerror) u.onerror({ error: 'interrupted' }); }
      else log.push({ t: T(), ev: 'cancel-idle' });
    },
    pause() {}, resume() {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.volume = 1; };
})();
