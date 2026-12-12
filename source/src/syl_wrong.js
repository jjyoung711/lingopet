      } else {   // 틀리면: 정답을 보여 주고 다음 문제로 (틀린 단어를 다시 내서 판을 늘리지 않음)
        PS.wrong(); artFx(E.art, 'il-nope');
        Review.miss(rvWord('syllable', S.word, guess));      // 20단계: 끝 화면 오답 복습 (내가 만든 단어)
        S.res = Q.answer(S.tk, false); Study.show(prog, Q);
        slots.forEach((s) => s.classList.add('wrong'));
        E.slots.classList.remove('shake'); void E.slots.offsetWidth; E.slots.classList.add('shake');
        Sound.fail();
        await L.wait(850);
        if (run !== S.run) return;
        E.slots.classList.remove('shake');
        const ans = sylls(S.word.ko);
        slots.forEach((s, k) => { const chip = h('div', 'sy-chip', ans[k] || ''); chip.lang = 'ko'; s.replaceChildren(chip); s.classList.remove('wrong'); s.classList.add('res', 'fix'); s.style.setProperty('--i', k); });
        E.meaning.textContent = S.word.en; E.meaning.classList.add('show');
        await L.say(S.word.ko, 'ko');                       // ① 한국어
        if (run !== S.run) return;
        await L.wait(250);
        await L.say(S.word.en, 'en');                       // ② 영어
        if (run !== S.run) return;
        await L.wait(1300);
        E.root.classList.add('out');
        await L.wait(340);
        E.root.classList.remove('out');
        advance();
      }
    }
    function advance() {   // 다음 문제 또는 끝 화면
      const nt = S.res && S.res.finished ? null : Q.next();
      if (!nt) { IND.set(null); finishScreen(v, wordsFor(topic, 'syllable'), () => Shell.go(SyllableGame, topic), () => Shell.go(Modes, topic), Q.summary()); return; }
      setQuestion(nt);
      E.root.classList.add('in');
      L.later(() => E.root.classList.remove('in'), 480);
    }
