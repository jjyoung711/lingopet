  /* ═════════ 20단계: 끝 화면의 "Review your mistakes" (한글·어휘 모든 게임 공통) ═════════
     · 게임이 틀린 순간마다 Review.miss(…) 로 기록: 문제(단어·글자), 내가 고른/만든 답, 정답, 발음(학습 음원 우선)
     · 한 번 틀린 문제는 나중에 맞혀도 남김. 같은 문제를 또 틀리면 한 카드에 모음(×2, 고른 답들)
     · 짝 맞추기: 잘못 이은 두 항목과 올바른 짝을 한 카드에. 항목마다 따로 발음
     · 기록은 판(게임) 단위: 새 판을 시작하면 비움(CoinFx.restart·화면 이동, 끝 화면을 본 뒤 새 문제가 나올 때). 끝 화면을 다시 그려도 남아 있음
     · 재생은 공통 오디오 관리자(AudioHub)로: 누를 때마다 앞 소리를 끊고 하나만 (대기열이 쌓이지 않음). 코인·점수와는 무관 */
  const Review = (() => {
    let list = [], map = new Map(), shown = false, seq = 0;
    const esc2 = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const isKo = (s) => /[ㄱ-ㆎ가-힣]/.test(String(s || ''));
    function restart() { list = []; map = new Map(); shown = false; }
    function fresh() { if (shown) restart(); }                      // 끝 화면을 본 뒤 새 문제 → 새 판
    /* it: { game, key, ko, en, art, you, ans, pairs: [{ ko, en }], voice: { '<text>': rec } } */
    function miss(it) {
      if (!it || !(it.ko || it.key)) return;
      fresh();
      const k = (it.game || '') + '|' + (it.key || it.ko); let r = map.get(k);
      if (!r) { r = { id: ++seq, game: it.game || '', ko: it.ko || '', en: it.en || '', art: it.art || '', ans: it.ans != null ? it.ans : it.ko, yous: [], pairs: [], n: 0, voice: {}, kind: it.kind || 'word' }; map.set(k, r); list.push(r); }
      r.n++;
      const add = (y) => { if (y != null && y !== '' && !r.yous.includes(String(y))) r.yous.push(String(y)); };
      (Array.isArray(it.you) ? it.you : [it.you]).forEach(add);
      (it.pairs || []).forEach((p) => { if (p && !r.pairs.some((q) => q.ko === p.ko && q.en === p.en)) r.pairs.push({ ko: p.ko, en: p.en }); });
      Object.assign(r.voice, it.voice || {});
      if (!r.art && it.art) r.art = it.art;
      window.__review = list;
    }
    /* 소리: 학습 음원(녹음)이 있으면 녹음, 없으면 기기 음성. 앞 소리는 끊음 */
    let playing = null;
    function play(text, rec, btn) {
      if (!text) return;
      try { if (Sound.unlock) Sound.unlock(); } catch (e) { /* 무시 */ }
      AudioHub.voiceReset();
      if (playing) playing.classList.remove('on');
      playing = btn || null; if (btn) btn.classList.add('on');
      const key = 'rv:' + text + ':' + Date.now();
      window.__rvPlays = (window.__rvPlays || 0) + 1; (window.__rvLog = window.__rvLog || []).push(text); if (window.__rvLog.length > 200) window.__rvLog.splice(0, 100);      // 확인용 기록은 200개까지만
      Promise.resolve(AudioHub.say({ text, lang: 'ko', rec: rec || null, key })).then(() => { if (btn && playing === btn) { btn.classList.remove('on'); playing = null; } });
    }
    const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" fill="currentColor"/><path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.8 6.2a8 8 0 0 1 0 11.6" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/></svg>';
    const say = (t) => `<button type="button" class="mx-say" data-t="${esc2(t)}" aria-label="Listen: ${esc2(t)}">${SPK}</button>`;
    const txt = (t) => `<span${isKo(t) ? ' lang="ko"' : ''}>${esc2(t)}</span>`;
    function card(r) {
      const head = `<div class="mx-head">${r.art ? `<span class="mx-art" aria-hidden="true">${r.art}</span>` : ''}<span class="mx-w"><b class="mx-ko"${isKo(r.ko) ? ' lang="ko"' : ''}>${esc2(r.ko)}</b>${r.en ? `<small class="mx-en">${esc2(r.en)}</small>` : ''}</span>${r.n > 1 ? `<span class="mx-n" aria-label="Missed ${r.n} times">×${r.n}</span>` : ''}${isKo(r.ko) ? say(r.ko) : ''}</div>`;
      if (r.kind === 'pair') {
        const yous = r.yous.map((y) => `<li class="mx-p bad"><i aria-hidden="true">✗</i>${y.split(' ↔ ').map((s) => `${txt(s)}${isKo(s) ? say(s) : ''}`).join('<span class="mx-ar" aria-hidden="true">↔</span>')}</li>`).join('');
        const good = r.pairs.map((p) => `<li class="mx-p good"><i aria-hidden="true">✓</i>${txt(p.ko)}${say(p.ko)}<span class="mx-ar" aria-hidden="true">↔</span>${txt(p.en)}</li>`).join('');
        return `<li class="mx-card pair" data-id="${r.id}">${head}<p class="mx-lab bad">You matched</p><ul class="mx-pl">${yous}</ul><p class="mx-lab good">Correct pairs</p><ul class="mx-pl">${good}</ul></li>`;
      }
      const you = r.yous.length ? r.yous.map((y) => txt(y)).join('<span class="mx-or">, </span>') : '<span class="mx-none">No answer</span>';
      return `<li class="mx-card" data-id="${r.id}" tabindex="0" role="button" aria-label="${esc2(r.ko)}: you answered ${esc2(r.yous.join(', ') || 'nothing')}, the answer is ${esc2(r.ans)}. Tap to listen">${head}
        <p class="mx-row bad"><i aria-hidden="true">✗</i><span class="mx-l">You</span><span class="mx-v">${you}</span></p>
        <p class="mx-row good"><i aria-hidden="true">✓</i><span class="mx-l">Answer</span><span class="mx-v">${txt(r.ans)}${isKo(r.ans) && r.ans !== r.ko ? say(r.ans) : ''}</span></p></li>`;
    }
    /* 끝 화면 아래에 붙임 (이미 있으면 새로 그림). 틀린 문제가 없으면 아무것도 넣지 않음 */
    function attach(parent) {
      if (!parent) return null;
      shown = true;
      const old = parent.querySelector(':scope > .mx-sec'); if (old) old.remove();
      if (!list.length) return null;
      const sec = document.createElement('section'); sec.className = 'mx-sec'; sec.setAttribute('aria-label', 'Review your mistakes');
      sec.innerHTML = `<h3 class="mx-h">Review your mistakes</h3><p class="mx-tip">Tap to listen</p><ul class="mx-list">${list.map(card).join('')}</ul>`;
      parent.appendChild(sec);
      const byId = new Map(list.map((r) => [String(r.id), r]));
      sec.addEventListener('click', (e) => {
        const b = e.target.closest('.mx-say'), c = e.target.closest('.mx-card'); if (!c) return;
        const r = byId.get(c.dataset.id); if (!r) return;
        if (b) { e.stopPropagation(); play(b.dataset.t, r.voice[b.dataset.t], b); return; }
        if (!c.classList.contains('pair') && isKo(r.ko)) play(r.ko, r.voice[r.ko], c.querySelector('.mx-head .mx-say'));
      });
      sec.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('mx-card')) { e.preventDefault(); e.target.click(); } });
      return sec;
    }
    return { miss, attach, restart, fresh, items: () => list.slice(), get shown() { return shown; } };
  })();
  /* 어휘 단어 한 개를 기록할 때 쓰는 모양 (그림·녹음 포함) */
  const rvWord = (game, w, you, ans, extra) => {
    if (!w || !w.ko) return null;
    let art = ''; try { art = w.art && typeof artHTML === 'function' ? artHTML(w.art) : ''; } catch (e) { art = ''; }
    const rec = typeof WORD_REC !== 'undefined' ? WORD_REC[w.ko] : null;
    return Object.assign({ game, key: w.ko, ko: w.ko, en: w.en || '', art, you, ans: ans == null ? w.ko : ans, voice: { [w.ko]: rec || null } }, extra || {});
  };
