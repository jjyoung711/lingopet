  /* Photocard series 01, one card for every day you open the app (the first time that day). The book belongs to the account (it never changes when a pet graduates); each card is for the breed being raised at that time. */
  const ALBUM_IC = UIC('album');
  const QUEST_IC = UIC('quest');
  const Album = (() => {
    const Series = window.LingoPhotocards;
    const SET = Series.setSize * 3;
    function data(S = Pet.S) {
      if (!S.album || !Array.isArray(S.album.cards)) S.album = { v: 1, cards: [] };
      return S.album;
    }
    /* 홀로 규칙: 아기 카드는 일반·희귀만 · 어른이 된 뒤 첫 카드는 홀로 50% · 두 번째 카드는 (아직 홀로가 없으면) 꼭 홀로 · 졸업 순간에도 없으면 한 장 선물 (graduate) */
    function holoRule(A, pid, st) {
      if (st !== 'adult') return 0;
      const mine = A.cards.filter((card) => card.pid === pid && card.st === 'adult');
      if (mine.some((card) => card.rarity === 3)) return null;      // 어른 홀로는 이미 받음: 그 뒤는 기본 확률
      return mine.length === 0 ? 0.5 : 1;
    }
    /* Duplicate protection is account-wide, based on the exact catalog image (not award day,
       pet instance, name or collection serial). Preserve all historical records, including duplicates. */
    const UNIQUE_IDS = [
      ['hello','dream','bubble','snack','towel','smile','curious','win','muscle','jump','love','walk'],
      ['water','bed','bowl','swing','pool','sand','slide','trampoline','toybox','hideout','tug','corner'],
      ['starship','moonbase','saturn','rose-palace','crystal-ballroom','lantern-garden','brick-castle','brick-playground','brick-fair','versailles','royal-fountains','palace-knight'],
    ]; // stable LP01 catalog IDs; audit test compares every canonical URL against the catalog
    function uniqueDraw(A, seed, breed, st, holo, strictHolo = false) {
      const picture = (c) => Series.describe(c).file;
      const held = new Set(A.cards.map(picture).filter(Boolean));
      const tiers = strictHolo ? [3] : (st === 'baby' ? [1, 2] : [1, 2, 3]);
      const choices = new Map(tiers.map(rarity => [rarity, UNIQUE_IDS[rarity-1].map(m => ({ rarity, m }))
        .filter(c => { const file = picture({ ...c, breed, st }); return !!file && !held.has(file); })]));
      if (!tiers.some(r => choices.get(r).length)) return null;
      const first = Series.draw(seed, { holo });
      // Keep original tier probabilities and exact deterministic draw whenever still unowned.
      let tier = first.rarity, pool = choices.get(tier) || [];
      if (pool.some(c => c.m === first.m)) return first;
      // Once a tier is exhausted, select only from eligible remaining tiers, weighted 70/25/5.
      // A forced graduation holographic award never changes rarity (eligible tiers = [3]).
      const unit = lane => { let h = 2166136261; for (const ch of Series.series + '|' + seed + '|' + lane) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 16; h = Math.imul(h, 0x7feb352d); h ^= h >>> 15; h = Math.imul(h, 0x846ca68b); return ((h ^ h >>> 16) >>> 0) / 0x100000000; };
      if (!pool.length) {
        const available = tiers.filter(r => choices.get(r).length);
        const weights = [0, 70, 25, 5];
        let p = unit('remaining-tier') * available.reduce((sum, r) => sum + weights[r], 0);
        tier = available.find(r => (p -= weights[r]) < 0) || available[available.length-1];
        pool = choices.get(tier);
      }
      return pool[Math.floor(unit('remaining-art') * pool.length)];
    }
    /* 졸업 선물: 어른 때 홀로를 못 받았다면 꼭 한 장 (같은 펫은 한 번만) */
    function graduate(S, now, D) {
      if (!D) return null;
      const A = data(S), breed = breedOf(D.breed), pid = D.id || (breed + ':' + D.born), grant = 'grad:' + pid;
      if (A.cards.some((card) => card.grant === grant)) return null;
      if (A.cards.some((card) => card.pid === pid && card.st === 'adult' && card.rarity === 3)) return null;
      const selected = uniqueDraw(A, pid + '|' + grant, breed, 'adult', 1, true);
      if (!selected) return null; // all holographic cards for this breed already held
      const { rarity, m } = selected;
      const n = A.cards.reduce((max, card) => Math.max(max, Number(card.n) || 0), 0) + 1;
      const c = { n, m, rarity, series:Series.series, grant, breed, st:'adult', k:Baby.key(breed), name:D.name || '', t:now, pid };
      A.v = 2; A.cards.push(c);
      return c;
    }
    function granted(S, now) { return data(S).cards.some((card) => card.grant === 'streak:' + StreakCore.today(now)); }      // 오늘의 카드는 이미 받았나
    // Daily check-in is not a death reward. Evaluate elapsed time and actual freeze intervals,
    // not the rounded UI gauge or only the persisted status. Graduation gifts remain separate.
    function canGrantDaily(S, now, pauseList) {
      if (!S) return false;
      const D = S.dog;
      if (!D) {
        const gl = S.grad && Array.isArray(S.grad.list) ? S.grad.list : [];
        return !!gl[gl.length - 1]?.breed; // preserve existing post-graduation collection
      }
      if (D.status === 'dead') return false;
      if (D.status !== 'home') return true; // preserve existing non-death rules
      try {
        const ps = pauseList ?? (typeof Pet !== 'undefined' && Pet.S === S ? Pet.pauses() : PET_CONFIG.pauses);
        const v = PetCore.view(D, now, ps);
        return !!v && v.status !== 'dead';
      } catch (e) { return false; } // no award when current life status cannot be verified
    }
    function add(S, now, pauseList) {
      if (!canGrantDaily(S, now, pauseList)) return null; // before creating or mutating album data
      const A = data(S), gl = S.grad && Array.isArray(S.grad.list) ? S.grad.list : [], last = gl[gl.length - 1];
      const D = S.dog || (last && last.breed ? { id: last.pid, breed: last.breed, name: last.name, born: last.born } : null);      // 졸업 뒤 새 펫을 입양하기 전에도 카드는 마지막으로 키운 펫 것으로
      if (!D) return null;
      const grant = 'streak:' + StreakCore.today(now);
      const existing = A.cards.find(card => card.grant === grant);
      if (existing) return existing;
      const breed = breedOf(D.breed);
      let stage = ''; try { stage = (S === Pet.S ? Pet.xp() : PetCore.xpView(S, now))?.stage; } catch (e) { stage = ''; }
      const st = stage === 'baby' ? 'baby' : 'adult';
      const pid = D.id || (breed + ':' + D.born);
      const selected = uniqueDraw(A, pid + '|' + grant, breed, st, holoRule(A, pid, st));
      if (!selected) return null; // the eligible collection is complete; never re-award its art
      const { rarity, m } = selected;
      const n = A.cards.reduce((max, card) => Math.max(max, Number(card.n) || 0), 0) + 1;
      const c = { n, m, rarity, series:Series.series, grant, breed, st, k:Baby.key(breed),
        name:D.name || '', t:now, pid };
      A.v = 2;
      A.cards.push(c);
      return c;
    }
    /* 카드 그림 (펫 동작 칸을 잘라서) */
    function cropStyle(r) {      // r = { img, sw, sh, x, y, w, h } → 칸만 보이는 배경
      const bx = r.sw > r.w ? r.x / (r.sw - r.w) * 100 : 0, by = r.sh > r.h ? r.y / (r.sh - r.h) * 100 : 0;
      return `aspect-ratio:${r.w}/${r.h};background-image:url(${r.img});background-size:${(r.sw / r.w * 100).toFixed(3)}% ${(r.sh / r.h * 100).toFixed(3)}%;background-position:${bx.toFixed(3)}% ${by.toFixed(3)}%`;
    }
    function art(c, big = false) {
      const catalog = Series.describe(c);
      if (!catalog.file) return oldArt(c);
      return `<span class="pc-art pc-cell"><img class="pc-img" src="${catalog.file}" loading="${big ? 'eager' : 'lazy'}" alt="" draggable="false" decoding="async"></span>`;
    }
    window.addEventListener('error', e => {
      const img = e.target;
      if (!img?.classList?.contains('pc-img')) return;
      const box = img.closest('.pc-cell');
      if (!box) return;
      const status = document.createElement('span');
      status.className = 'pc-offline';
      status.setAttribute('role', 'img');
      status.setAttribute('aria-label', 'Image unavailable');
      status.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.3"/><path d="m4 17 4-4 3 3 4.5-5 4.5 5"/></svg>';
      box.replaceWith(status);
    }, true);
    function oldArt(c) {
      const mo = c.m, id = typeof petId === 'function' ? petId(c.breed) : c.breed;
      try {
        if (c.k && typeof Baby !== 'undefined') { const r = Baby.cardCell(c.breed, c.k, mo); if (r) return `<span class="pc-art" style="${cropStyle(r)}"></span>`; }
        const C = typeof PET_CLIPS !== 'undefined' && PET_CLIPS[id], CH = typeof CHEER_IMG !== 'undefined' && CHEER_IMG[id];
        if (CH && CH[mo]) { const [w, h0, x, y] = CH[mo]; return `<span class="pc-art" style="${cropStyle({ img: CH._pack, sw: CH._size[0], sh: CH._size[1], x, y, w, h: h0 })}"></span>`; }
        const seqOf = { hello: ['wave', 1], dream: ['sleep', 0], bubble: ['foam', 0], snack: ['eat2', 1], towel: ['towel', 0], curious: ['tilt', 1], walk: ['wk', 0] }[mo];
        if (C && seqOf && C.seq[seqOf[0]]) {
          const q = C.seq[seqOf[0]], f = q[Math.min(seqOf[1], q.length - 1)], cx = f % C.cols, cy = Math.floor(f / C.cols);
          return `<span class="pc-art" style="aspect-ratio:1/1;background-image:url(${C.img});background-size:${C.cols * 100}% ${C.rows * 100}%;background-position:${(cx / Math.max(1, C.cols - 1) * 100).toFixed(3)}% ${(cy / Math.max(1, C.rows - 1) * 100).toFixed(3)}%"></span>`;
        }
        PetSheet.ensureCSS(); const e = mo === 'love' ? 'love' : 'happy', fr = frameOf(id, false);
        return `<span class="pc-art pc-mini pet-mini" style="aspect-ratio:${fr[2]}/${fr[3]}"><span class="pet-spr" data-sheet="${id}" style="${sprStyle(id, e, fr)}"></span></span>`;
      } catch (e) { return ''; }
    }
    const dateTx = t => t ? new Date(t).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '';
    function rarityStars(rarity) {
      const stars = Array.from({ length: rarity }, (_, i) =>
        `<image href="pc/rarity-star.webp" x="${26 * i}" y="0" width="24" height="24"/>`
      ).join('');
      return `<svg class="pc-stars" viewBox="0 0 ${26 * rarity - 2} 24" aria-hidden="true">${stars}</svg>`;
    }
    function cardHTML(c, big) {
      const item = Series.describe(c);
      const foil = item.holo ? '<i class="pc-holo" aria-hidden="true"></i>' : '';
      return `<div class="pc pc-series${big ? ' big' : ''}" data-n="${esc(String(c.n || ''))}" data-rarity="${item.rarity}" data-outfit-off style="--pc-fill:${item.fill || '#dedfe9'}">
        <div class="pc-pic">${art(c, big)}${foil}</div>
        <div class="pc-outline" aria-hidden="true"></div>
        ${rarityStars(item.rarity)}
      </div>`;
    }
    /* 방 단추 (퀘스트 아래 동그라미) */
    const btnHTML = () => `<button class="study-cta album-cta in-room" type="button"><span class="sc-ic">${ALBUM_IC}<i class="al-badge" aria-hidden="true" hidden></i></span><span class="sc-tx" aria-hidden="true"><b>Album</b></span></button>`;
    function paintBtn(root) {
      const b = root && root.querySelector('.album-cta'); if (!b || !Pet.ready || !Pet.S) { if (b) b.hidden = true; return; }
      const A = data(), seen = A.seenN || 0, n = A.cards.filter((c) => (Number(c.n) || 0) > seen).length, bd = b.querySelector('.al-badge'); b.hidden = false;      // 새로 받은 카드 수만 · 앨범을 열면 사라짐
      bd.hidden = !n; bd.textContent = String(n); b.setAttribute('aria-label', n ? `Photocard album: ${n} new card${n === 1 ? '' : 's'}` : 'Photocard album');
    }
    /* 앨범 화면: 바인더 한 쪽에 9칸(3×3)
       225단계: 화면에 꽉 차게 · 한 쪽씩 책장 넘기듯 (밀거나 ‹ › 누르기, 종이 넘기는 소리) · 카드를 누르면 내 펫 목소리 */
    let alOff = null;
    const Screen = {
      id: 'album',
      mount(v, o) {      // 226단계: o = { S: 남의 기록(앨범·펫), back } — 명예의 전당 방문하기
        const SS = (o && o.S) || Pet.S;
        if (!(o && o.S)) { try { Pet.albumSeen(); } catch (e) { /* 무시 */ } }      // 내 앨범을 열면 '새 카드' 숫자를 지움 (친구 앨범 구경은 해당 없음)
        Shell.title('Photocard Album'); Shell.back(() => (o && o.back ? o.back() : Shell.go(Room, {}))); Sound.song('calm');
        v.classList.remove('scroll'); v.classList.add('al-view');
        const cards = data(SS).cards;
        const rarity = Number(o?.rarity) || 0;
        const shown = cards.filter(c => !rarity || Series.rarityOf(c) === rarity).slice().reverse();
        const pages = [];
        for (let i = 0; i < shown.length; i += 9) pages.push(shown.slice(i, i + 9));
        if (!pages.length) pages.push([]);
        v.innerHTML = `<section class="al">
          <div class="al-rarity" role="group" aria-label="Card rarity">
            ${[0,1,2,3].map(n => `<button type="button" data-rarity="${n}" aria-pressed="${n === rarity}" aria-label="${n ? n + ' star' : 'All cards'}">${n ? '★'.repeat(n) : 'All'}</button>`).join('')}
          </div>
          <div class="al-book"><div class="al-binder"><div class="al-rings" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div class="al-stack">${pages.map((pg, pi) =>
            `<div class="al-page${pi ? '' : ' cur'}" aria-label="Page ${pi + 1} of ${pages.length}"${pi ? ' aria-hidden="true" inert' : ''}>${pg.length ? Array.from({length:9}, (_, i) => {
              const c = pg[i];
              if (!c) return '<div class="al-slot blank" aria-hidden="true"></div>';
              const info = Series.describe(c);
              return `<button class="al-slot full" type="button" data-n="${esc(String(c.n))}" aria-label="${esc(info.title)}, ${info.rarity} star">${cardHTML(c)}</button>`;
            }).join('') : `<div class="al-slot note">${rarity ? 'No cards of this rarity yet.' : 'Visit daily for a new card.'}</div>`}</div>`
          ).join('')}</div></div></div>
          <nav class="al-nav"><button class="al-arr prev" type="button" aria-label="Previous page" disabled>‹</button><div class="al-dots" aria-hidden="true">${pages.map((p, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div><button class="al-arr next" type="button" aria-label="Next page"${pages.length > 1 ? '' : ' disabled'}>›</button></nav>
        </section>`;
        v.querySelectorAll('.al-rarity button').forEach(button => button.addEventListener('click', () => {
          const nextRarity = Number(button.dataset.rarity);
          if (nextRarity === rarity) return;
          if (alOff) alOff();
          Screen.mount(v, {...o, rarity:nextRarity});
          v.querySelector('.al-rarity button[aria-pressed="true"]').focus({preventScroll:true});
        }));
        const book = v.querySelector('.al-book'), binder = v.querySelector('.al-binder'), P = [...v.querySelectorAll('.al-page')], dots = [...v.querySelectorAll('.al-dots i')];
        const prevB = v.querySelector('.al-arr.prev'), nextB = v.querySelector('.al-arr.next');
        /* 화면에 맞춰 크기: 카드 5:7 × 3칸 × 3줄이 가로·세로 모두 들어가는 가장 큰 크기 */
        function fit() {      // 바인더는 남은 화면을 다 채우고, 카드(5:7)는 그 안에 들어가는 가장 큰 크기
          const r = book.getBoundingClientRect(); if (!r.width || !r.height) return;
          const padX = 26 + 8 + 12, padY = 24 + 12, gap = 8;
          const cw = Math.floor(Math.min((r.width - padX - 2 * gap) / 3, (r.height - padY - 4 * gap) / (3 * 88 / 63)));
          binder.style.width = Math.floor(r.width) + 'px'; binder.style.height = Math.floor(r.height) + 'px';
          binder.style.setProperty('--cw', cw + 'px');
        }
        fit(); requestAnimationFrame(fit);
        let ro = null; try { ro = new ResizeObserver(() => fit()); ro.observe(book); } catch (e) { ro = null; }      // 화면 크기가 정해지거나 바뀔 때마다 다시 맞춤
        const onResize = () => fit(); window.addEventListener('resize', onResize);
        let down = false;
        const onUp = (e) => { if (!down) return; down = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) { swiped = true; turn(dx < 0 ? 1 : -1); setTimeout(() => { swiped = false; }, 350); } };
        window.addEventListener('pointerup', onUp);
        const cancelPointer = () => { down = false; };
        window.addEventListener('pointercancel', cancelPointer);
        const arrowKeys = e => {
          if (e.key === 'ArrowRight') turn(1);
          else if (e.key === 'ArrowLeft') turn(-1);
        };
        v.addEventListener('keydown', arrowKeys);
        alOff = () => {
          window.removeEventListener('resize', onResize);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', cancelPointer);
          v.removeEventListener('keydown', arrowKeys);
          if (ro) ro.disconnect();
        };
        /* 한 쪽씩 넘기기 */
        let cur = 0, busy = false, sx = 0, sy = 0, swiped = false;
        function paintNav() { dots.forEach((d, k) => d.classList.toggle('on', k === cur)); prevB.disabled = cur === 0; nextB.disabled = cur >= P.length - 1; P.forEach((p, k) => { p.setAttribute('aria-hidden', String(k !== cur)); p.inert = k !== cur; }); }
        function turn(dir) {
          const to = cur + dir; if (busy || to < 0 || to >= P.length) return;
          busy = true; try { Sound.pageFlip ? Sound.pageFlip() : Sound.tap(); } catch (e) { /* 무시 */ }
          const a = P[cur], b = P[to];
          if (dir > 0) { b.classList.add('cur', 'under'); a.classList.add('turn-out'); }       // 지금 쪽이 왼쪽 고리 쪽으로 넘어감
          else { a.classList.add('under'); b.classList.add('cur', 'turn-in'); }               // 앞 쪽이 넘어와 덮음
          const done = () => { a.classList.remove('cur', 'turn-out', 'under', 'turn-in'); b.classList.remove('under', 'turn-in', 'turn-out'); b.classList.add('cur'); cur = to; busy = false; paintNav(); };
          const t = setTimeout(done, 720); (dir > 0 ? a : b).addEventListener('animationend', () => { clearTimeout(t); done(); }, { once: true });
        }
        prevB.addEventListener('click', () => turn(-1)); nextB.addEventListener('click', () => turn(1));
        binder.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; swiped = false; down = true; });
        /* 카드 누르기: 내 펫 목소리 (+ 모은 카드는 크게 보기) */
        const myBreed = () => (SS && SS.dog && SS.dog.breed) || '';
        v.querySelectorAll('.al-slot').forEach((b) => b.addEventListener('click', () => {
          if (swiped) return;
          try { if (typeof Voice !== 'undefined' && myBreed()) { Sound.unlock && Sound.unlock(); Voice.bark(myBreed()); } else Sound.tap(); } catch (e) { /* 무시 */ }
          b.classList.remove('bop'); void b.offsetWidth; b.classList.add('bop');
          if (b.classList.contains('full')) setTimeout(() => zoom(cards.find(c => String(c.n) === b.dataset.n)), 260);
        }));
      },
      unmount() { if (alOff) { alOff(); alOff = null; } const vv = document.getElementById('view'); if (vv) vv.classList.remove('al-view'); },
    };
    /* 크게 보기 (손가락·기울기에 따라 반짝임) */
    /* 323단계: 포토카드를 그림 파일로 폰에 저장 — 카드 그림 + 별 + 아래 띠(내 펫 이름 · 받은 날짜). 폰·태블릿은 공유 창(사진 앨범에 저장), 컴퓨터는 내려받기 */
    const SAVE_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="M7 10.5l5 5 5-5"/><path d="M5 19.5h14"/></svg>';
    const petNameNow = () => { try { return (Pet.S.dog && Pet.S.dog.name) || ''; } catch (e) { return ''; } };
    async function cardBlob(c) {
      const item = Series.describe(c), img = new Image(); img.src = item.file; await img.decode();
      const W = 1080, cw = W - 120, ch = Math.round(cw * img.naturalHeight / img.naturalWidth), band = 190, H = 60 + ch + band;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      const rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
      g.save(); rr(60, 60, cw, ch, 44); g.clip(); g.drawImage(img, 60, 60, cw, ch); g.restore();
      const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
      const n = Math.max(1, Math.min(3, +item.rarity || 1)); let n0 = n;
      g.font = '900 78px ' + font; g.textBaseline = 'top'; g.lineWidth = 10; g.lineJoin = 'round';
      if (n < 3 && /pc\/series-01\//.test(item.file || '')) n0 = 0;      // 324: 새 1·2성 그림에는 별이 이미 그려져 있음
      for (let k = 0; k < n0; k++) { const x = 100 + k * 82; g.strokeStyle = 'rgba(120,80,0,.35)'; g.strokeText('★', x, 92); g.fillStyle = '#FFD23F'; g.fillText('★', x, 92); }
      const name = petNameNow(), when = dateTx(c.t || Date.now());
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1F2A44';
      g.font = '900 64px ' + font; g.fillText(name || 'LingoPet', W / 2, 60 + ch + 96);
      g.font = '800 40px ' + font; g.fillStyle = '#7A8194'; g.fillText(when + (name ? ' · LingoPet' : ''), W / 2, 60 + ch + 156);
      return new Promise((res) => cv.toBlob((b) => res(b), 'image/png'));
    }
    async function saveCard(c, btn) {
      if (btn.classList.contains('busy')) return; btn.classList.add('busy');
      try {
        const blob = await cardBlob(c); if (!blob) throw new Error('blob');
        const d = new Date(c.t || Date.now()), ymd = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        const nm = (petNameNow() || 'LingoPet').replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'LingoPet';
        const file = new File([blob], `${nm}-${ymd}.png`, { type: 'image/png' });
        const phone = /iP(hone|ad|od)|Android/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);      // 폰·태블릿은 공유 창(사진·갤러리에 저장), 컴퓨터는 내려받기
        let done = false;
        if (phone && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); done = true; } catch (e) { if (e && e.name === 'AbortError') { btn.classList.remove('busy'); return; } } }
        if (!done) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); }
        try { Sound.chime(); } catch (e) { /* 무시 */ }
        btn.classList.add('ok'); setTimeout(() => btn.classList.remove('ok'), 1600);
      } catch (e) { try { Sound.error(); } catch (er) { /* 무시 */ } }
      btn.classList.remove('busy');
    }
    function zoom(c, title) {
      if (!c) return;
      const item = Series.describe(c);
      const subtitle = [item.holo ? 'Holographic' : '', c.t ? 'Collected ' + dateTx(c.t) : ''].filter(Boolean).join(' · ');
      const el = h('div', 'pc-zoom', `<div class="pz-shade"></div><div class="pz-box" role="dialog" aria-modal="true" aria-label="${esc(item.title)} photocard">${title ? `<p class="pz-t">${title}</p>` : ''}<div class="pz-card">${cardHTML(c, true)}</div>
        <p class="pz-sub">${esc(subtitle)}</p><div class="pz-row"><button class="cta pz-ok" type="button">${title ? 'Add to Album' : 'Close'}</button>${item.file ? `<button class="pz-save" type="button" aria-label="Save to phone">${SAVE_IC}</button>` : ''}</div></div>`);
      document.body.appendChild(el);
      const previous = document.activeElement;
      const card = el.querySelector('.pc');
      const onKey = e => { if (e.key === 'Escape') close(); };
      const close = () => {
        el.classList.add('out'); document.removeEventListener('keydown', onKey);
        setTimeout(() => { el.remove(); if (previous?.isConnected) previous.focus({preventScroll:true}); }, 230);
      };
      document.addEventListener('keydown', onKey);
      el.querySelector('.pz-shade').addEventListener('click', close);
      el.querySelector('.pz-ok').addEventListener('click', () => { Sound.tap(); close(); });
      { const sv = el.querySelector('.pz-save'); if (sv) sv.addEventListener('click', () => { Sound.tap(); saveCard(c, sv); }); }      // 323: 폰(갤러리)에 저장 — 펫 이름·날짜를 찍어서
      if (item.holo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const tilt = e => {
          const r = card.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          card.dataset.tilt = '';
          card.style.setProperty('--rx', ((.5-y)*14).toFixed(1)+'deg');
          card.style.setProperty('--ry', ((x-.5)*16).toFixed(1)+'deg');
          card.style.setProperty('--hx', (x*100).toFixed(0)+'%');
          card.style.setProperty('--hy', (y*100).toFixed(0)+'%');
        };
        const reset = () => {
          delete card.dataset.tilt;
          card.style.removeProperty('--rx'); card.style.removeProperty('--ry');
        };
        card.addEventListener('pointerdown', tilt);
        card.addEventListener('pointermove', tilt);
        card.addEventListener('pointerup', e => { if (e.pointerType === 'touch') reset(); });
        card.addEventListener('pointercancel', reset);
        card.addEventListener('pointerleave', reset);
      }
      requestAnimationFrame(() => el.classList.add('on'));
      el.querySelector('.pz-ok').focus({ preventScroll: true });
    }
    /* 7일째: 새 카드 뒤집어 보여 주기 */
    function reveal(c, title) {
      if (!c) return;
      zoom(c, title || 'New photocard!');
      const z = document.querySelector('.pc-zoom'); if (z) z.classList.add('reveal');
      try { Sound.fanfare ? Sound.fanfare() : Sound.success(); } catch (e) { /* 무시 */ }
      try { const A = data(); if (A.cards.every((x) => (Number(x.n) || 0) <= (Number(c.n) || 0))) { Pet.albumSeen(); paintBtn(document); } } catch (e) { /* 무시 */ }      // 새 카드를 확인(뒤집기)하면 앨범 숫자도 지움
    }
    return { add, granted, canGrantDaily, graduate, data, cardHTML, art, artOf: oldArt, btnHTML, paintBtn, Screen, zoom, reveal, SET };      // 305단계: artOf = 펫 동작 한 칸 (채팅 이모티콘)
  })();
  window.__album = Album; window.__streakCore = StreakCore;      // 확인용
