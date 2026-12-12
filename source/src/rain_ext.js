    /* 이 판의 문제 묶음(단어 수 + 약 30%)을 다 풀면 끝. 맞히거나 바닥에 닿으면 그 문제는 끝 (다시 나오지 않음) */
    function rainProg() {
      if (!Q) return;
      const p = Q.progress();
      RP.querySelector('b').textContent = p.done; RP.querySelector('.pnum span').textContent = p.total;
      RP.querySelector('i').style.width = (p.total ? p.done / p.total * 100 : 0) + '%';
      RP.setAttribute('aria-label', `${p.done} of ${p.total} words`);
    }
    function rainAnswer(c, ok) {
      const r = Q && c.word.t ? Q.answer(c.word.t, ok && !c.miss) : null;   // 철자를 틀린 적이 있는 단어는 기록에 오답으로
      if (!r) return;
      rainProg();
      if (r.finished && !S.ending) { S.ending = true; L.later(rainFinish, 2600); }
    }
    /* 틀린 철자를 입력함 (냉장고 → 냉중고): 떨어지는 단어 가운데 가장 비슷한 단어의 오답 → −1 코인 (문제당 한 번만) */
    function wrongTyped(val) {
      if (S.cards.some((o) => o.state !== 'fall' && o.word.ko === val)) return;      // 방금 바닥에 닿았거나 이미 맞힌 단어를 한발 늦게 친 것: 또 깎지 않음
      const fall = S.cards.filter((o) => o.state === 'fall').sort((a, b) => b.p - a.p);
      const c = fall[DeckCore.nearest(val, fall.map((o) => o.word.ko))];
      Sound.fail();
      if (!c) return;
      c.miss = true;
      Review.miss(rvWord('rain', c.word, val));      // 20단계: 끝 화면 오답 복습 (내가 친 철자)
      c.el.classList.remove('nope'); void c.el.offsetWidth; c.el.classList.add('nope');
      if (c.A) c.A.wrong();
    }
    function rainFinish() {
      if (S.phase === 'gone') return;
      S.phase = 'done'; voiceTok++;
      btnPause.disabled = btnRestart.disabled = true;
      if (document.activeElement === E.input) E.input.blur();
      finishScreen(v, wordsFor(topic, 'rain'), () => Shell.go(RainGame, topic), () => Shell.go(Modes, topic), Q.summary());
    }
