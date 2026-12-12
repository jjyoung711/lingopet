  /* 300단계: 대전 경주 게이지 — 화면 위 가로로 길고 낮은 줄 하나 · 오른쪽 끝 결승선
     내 펫 한 마리가 왼쪽 → 오른쪽으로 달림(한 문제·한 단어마다 한 걸음) · 상대는 줄 아래 가장자리의 소라색 표식 (같은 자리여도 둘 다 보임) */
  const Race = (() => {
    const cl = (v) => Math.max(0, Math.min(1, +v || 0));
    function make(cls) {
      const el = document.createElement('div'); el.className = 'rg' + (cls ? ' ' + cls : ''); el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<div class="rg-t"><i class="rg-fill"></i><i class="rg-fin"></i><span class="rg-ops"></span><span class="rg-me"><span class="rg-pet"></span></span></div>';
      return el;
    }
    /* me: 0~1 · ops: [0~1, …] · pet: 내 펫 그림 HTML(처음 한 번) */
    function set(el, me, ops, pet) {
      if (!el) return;
      const m = el.querySelector('.rg-me'), pe = el.querySelector('.rg-pet'), t = el.querySelector('.rg-t');
      if (pet && !pe.firstChild) pe.innerHTML = pet;
      const p = cl(me), was = +(m.dataset.p || 0);
      t.style.setProperty('--p', p.toFixed(4)); m.dataset.p = p;
      if (p > was + 1e-4) { m.classList.remove('run'); void m.offsetWidth; m.classList.add('run'); }
      m.classList.toggle('fin', p >= 1);
      const box = el.querySelector('.rg-ops'), list = (ops || []).map(cl);
      while (box.children.length > list.length) box.lastChild.remove();
      while (box.children.length < list.length) box.appendChild(document.createElement('i'));
      list.forEach((q, i) => { const o = box.children[i]; o.style.setProperty('--q', q.toFixed(4)); o.classList.toggle('fin', q >= 1); });
      window.__race = { me: p, ops: list };      // 확인용
    }
    return { make, set };
  })();
