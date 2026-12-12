"""A fake speechSynthesis for tests: every utterance takes a fixed time, start/end are logged with the voice language that was used."""
FAKE = """(() => { window.__tts = []; window.__voiceLog = []; const T = () => Math.round(performance.now()); let cur = null, tm = 0;
  const V = [{ lang: 'ko-KR', name: 'Fake Korean', localService: true }, { lang: 'en-US', name: 'Fake English', localService: true }];
  const S = { speaking: false, pending: false, paused: false, getVoices: () => V, addEventListener() {}, resume() {}, pause() {},
    speak(u) { if (!String(u.text).trim()) { setTimeout(() => u.onend && u.onend(), 1); return; }
      const dur = window.__ttsFail && window.__ttsFail(u.text) ? -1 : (window.__ttsMs || 320) + String(u.text).length * 25;
      if (dur < 0) { setTimeout(() => u.onerror && u.onerror({ error: 'synthesis-failed' }), 10); return; }
      const rec = { text: u.text, lang: u.lang, voice: u.voice && u.voice.name, vol: u.volume, rate: u.rate, pitch: u.pitch, t0: T(), t1: 0, overlap: !!cur }; __tts.push(rec);
      cur = u; S.speaking = true; setTimeout(() => u.onstart && u.onstart(), 4);
      tm = setTimeout(() => { S.speaking = false; cur = null; rec.t1 = T(); u.onend && u.onend(); }, dur); },
    cancel() { clearTimeout(tm); if (cur) { const u = cur; cur = null; S.speaking = false; const r = __tts[__tts.length - 1]; if (r && !r.t1) { r.t1 = T(); r.cut = true; } u.onerror && u.onerror({ error: 'interrupted' }); } } };
  Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ''; this.volume = 1; this.rate = 1; this.pitch = 1; };
})();"""
