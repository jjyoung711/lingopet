  /* 단어 발음: 녹음이 있으면 녹음, 없으면 기기 음성. 전역 발음 대기열(AudioHub)에 넣기만 함 → 앞 소리를 끊지 않고 차례대로 */
  const WordVoice = (() => {
    function play(ko, key, group) {     // → true(끝까지 재생) · false(재생 못 함) · 'cut'(화면·문제가 바뀌어 취소됨). key = 이 요청을 구분하는 이름(카드·타일). group = 같은 무리의 새 요청이 오면 밀린 앞 요청을 버림
      const rec = typeof WORD_REC !== 'undefined' ? WORD_REC[ko] : null;
      return AudioHub.say({ text: ko, lang: 'ko', rec: rec || null, key, group });
    }
    function stop() { AudioHub.voiceReset(); }
    return { play, stop };
  })();
  window.__wv = (ko, key) => WordVoice.play(ko, key);      // 확인용
