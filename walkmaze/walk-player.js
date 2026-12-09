/* LingoPet drag maze — classic script so an unzipped copy also runs offline. */
(function () {
  'use strict';

  const LIMIT_MS = 15000;
  const hypot = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const rewardAt = ms => ms < 5000 ? 20 : ms < 10000 ? 10 : 0;
  const uid = () => window.crypto?.randomUUID?.()
    || (Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));

  const memoryDecks = new Map();
  function makeDeck(records, key) {
    const byId = new Map(records.map(record => [record.id, record]));
    if (!records.length || byId.size !== records.length) throw Error('미로 목록을 확인해 주세요.');
    const signature = records.map(r => r.id).join('|');
    let state = { signature, deck: [], previousId: null, previousTheme: null };
    try {
      const saved = memoryDecks.get(key) || JSON.parse(localStorage.getItem(key));
      if (saved?.signature === signature && Array.isArray(saved.deck)
          && saved.deck.every(id => byId.has(id)) && new Set(saved.deck).size === saved.deck.length) state = saved;
    } catch (_) { /* File URLs and private browsing may provide memory-only storage. */ }
    memoryDecks.set(key,state);
    return function draw() {
      if (!state.deck.length) {
        state.deck = records.map(r => r.id);
        for (let i = state.deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [state.deck[i], state.deck[j]] = [state.deck[j], state.deck[i]];
        }
      }
      let at = state.deck.length - 1;
      if (byId.get(state.deck[at]).theme === state.previousTheme || state.deck[at] === state.previousId) {
        const better = state.deck.findIndex(id => id !== state.previousId && byId.get(id).theme !== state.previousTheme);
        const different = better < 0 ? state.deck.findIndex(id => id !== state.previousId) : better;
        if (different >= 0) at = different;
      }
      const record = byId.get(state.deck.splice(at, 1)[0]);
      state.previousId = record.id;
      state.previousTheme = record.theme;
      try { localStorage.setItem(key, JSON.stringify(state)); } catch (_) {}
      return record;
    };
  }

  function prepareGraph(g) {
    const incident = g.nodes.map(() => []);
    const edges = g.edges.map((edge, id) => {
      const parts = [];
      let length = 0;
      for (let i = 1; i < edge.p.length; i++) {
        const a = edge.p[i - 1], b = edge.p[i], len = hypot(a, b);
        if (!len) continue;
        parts.push({ a, b, len, offset: length });
        length += len;
      }
      incident[edge.a].push(id);
      incident[edge.b].push(id);
      return { a: edge.a, b: edge.b, length, parts };
    });
    return { ...g, edges, incident };
  }

  function startPosition(graph) {
    const edgeId = graph.incident[graph.start][0];
    const edge = graph.edges[edgeId];
    return { edgeId, s: edge.a === graph.start ? 0 : edge.length, xy: graph.nodes[graph.start] };
  }

  /* Project to a small connected portion of the trail. At a fork, motion can enter
     an incident branch only when the distance travelled along the network permits it. */
  function follow(graph, from, target, step) {
    const base = graph.edges[from.edgeId];
    // A finger can cover both exits of a junction while changing direction.
    const budget = step + graph.width * .65;
    const options = [{ id: from.edgeId, lo:from.s - budget, hi:from.s + budget }];
    function addAdjacent(node, cost) {
      if (cost > budget) return;
      for (const id of graph.incident[node]) {
        if (id === from.edgeId) continue;
        const edge = graph.edges[id];
        const available = budget - cost;
        options.push(edge.a === node ? {id, lo:0, hi:available} : {id, lo:edge.length-available, hi:edge.length});
      }
    }
    addAdjacent(base.a, from.s);
    addAdjacent(base.b, base.length - from.s);
    let best = from;
    let nearest = (graph.width * .49) ** 2;
    for (const opt of options) {
      for (const part of graph.edges[opt.id].parts) {
        const dx = part.b[0] - part.a[0], dy = part.b[1] - part.a[1];
        const low = Math.max(0,(opt.lo - part.offset) / part.len);
        const high = Math.min(1,(opt.hi - part.offset) / part.len);
        if (high < low) continue;
        const u = clamp(((target[0] - part.a[0]) * dx + (target[1] - part.a[1]) * dy) / (part.len ** 2), low, high);
        const s = part.offset + part.len * u;
        const xy = [part.a[0] + u * dx, part.a[1] + u * dy];
        const error = (target[0] - xy[0]) ** 2 + (target[1] - xy[1]) ** 2;
        if (error < nearest) {
          nearest = error;
          best = { edgeId: opt.id, s, xy };
        }
      }
    }
    return best;
  }

  const clockIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.1 2.5h5.8m-2.9 0v2.6m6.2 1.4 1.2-1.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="13.4" r="8.1" stroke="currentColor" stroke-width="1.8"/><path d="M12 8.5v4.9l3 1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const coinIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#e1a535"/><circle cx="12" cy="11" r="8.3" fill="#f7c95e" stroke="#ac731f" stroke-width="1.25"/><path d="m12 5.7 1.7 3.3 3.6.6-2.6 2.6.6 3.6-3.3-1.7-3.3 1.7.6-3.6-2.6-2.6 3.6-.6z" fill="#fff2ba"/></svg>';
  const backIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13.5 5-7 7 7 7M7.5 12h11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function mount(host, options) {
    if (!host || !options?.mazes?.length || !options.petUrl) throw Error('미로 목록과 펫 말 이미지가 필요해요.');
    const draw = makeDeck(options.mazes, options.storageKey || 'lingopet.walkMaze.v1');
    const game = document.createElement('section');
    game.className = 'walk-game';
    game.innerHTML = '<header class="walk-hud"><button type="button" class="walk-return" aria-label="산책 나가기">' + backIcon
      + '</button><div class="walk-heading"><h1 class="walk-title"></h1><p class="walk-hint"></p></div>'
      + '<span class="walk-meter walk-time" role="timer" aria-live="off">' + clockIcon + '<span></span></span>'
      + '<span class="walk-meter walk-pay">' + coinIcon + '<span></span></span></header>'
      + '<div class="walk-field" tabindex="0" role="group" aria-label="산책 미로. 펫을 끌거나 방향키로 깃발까지 가세요.">'
      + '<img alt="" draggable="false" class="walk-art"><div class="walk-token"><img alt="" draggable="false"></div></div>'
      + '<div class="walk-overlay" hidden><section class="walk-result" role="dialog" aria-modal="true">'
      + '<h2></h2><p></p><p class="walk-affection" hidden></p><button type="button" class="walk-next"></button><button type="button" class="walk-done">산책 나가기</button></section></div>'
      + '<span class="walk-announce" role="status" aria-live="polite"></span>';
    host.appendChild(game);
    const el = cls => game.querySelector('.walk-' + cls);
    const field = el('field'), token = el('token'), art = el('art'), pet = token.firstElementChild;
    const timer = el('time'), pay = el('pay'), panel = el('overlay'), next = el('next'), done = el('done');
    const resultTitle = el('result').querySelector('h2'), resultBody = el('result').querySelector('p');
    resultTitle.id = 'walk-' + uid();
    el('result').setAttribute('aria-labelledby', resultTitle.id);
    el('return').hidden = typeof options.onExit !== 'function';
    done.hidden = typeof options.onExit !== 'function';
    const cleanup = new AbortController(), listen = (node, type, fn) => node.addEventListener(type, fn, {signal:cleanup.signal});
    let maze, graph, pos, attempt, startedAt, lastOutcome, seq = 0, phase = 'loading';
    let artworkDoc = null, activePetUrl = options.petUrl;
    let pointer = null, raf = 0, firstGate = !!options.welcome, panelAction = null, shownTier = -1;
    let destroyed = false, leaving = false, settled = false, affectionText = '';
    pet.alt = options.petName ? options.petName + ' 윷놀이 말' : '내 펫 윷놀이 말';

    function emit(name, payload) {
      if (typeof options[name] !== 'function') return;
      const report = error => { if (options.onError) options.onError(error); else console.error(error); };
      try { return Promise.resolve(options[name](payload)).catch(report); } catch (error) { report(error); }
    }
    function setPhase(value) { phase = value; game.dataset.phase = value; }
    function setPanel(heading, body, action, fn, showExit) {
      next.disabled = false;
      resultTitle.textContent = heading; resultBody.textContent = body; next.textContent = action;
      const note = el('affection');
      note.textContent = phase === 'ended' ? affectionText : '';
      note.hidden = !note.textContent;
      done.hidden = !(showExit && options.onExit); panelAction = fn; panel.hidden = false; next.focus({preventScroll:true});
    }
    function updateHUD(elapsed) {
      const remaining = Math.ceil(Math.max(0, LIMIT_MS - elapsed) / 100) / 10;
      const amount = rewardAt(elapsed);
      timer.lastElementChild.textContent = remaining.toFixed(1) + '초';
      timer.setAttribute('aria-label', '남은 시간 ' + remaining.toFixed(1) + '초');
      if (shownTier !== amount) {
        shownTier = amount; game.dataset.tier = amount / 10;
        pay.lastElementChild.textContent = amount; pay.setAttribute('aria-label', '지금 도착하면 ' + amount + '코인');
        if (phase === 'running') el('announce').textContent = '지금 도착하면 ' + amount + '코인';
      }
    }
    function drawPet() {
      token.style.left = (pos.xy[0] / 10) + '%'; token.style.top = (pos.xy[1] / 10) + '%';
    }
    function resize() {
      if (!graph) return;
      const { width, height } = field.getBoundingClientRect();
      token.style.setProperty('--size', clamp(Math.min(width, height) * graph.width / 1000 * 1.05, 35, 92) + 'px');
      release();
    }
    function release() {
      const old = pointer; pointer = null; game.dataset.dragging = 'no';
      if (old && field.hasPointerCapture?.(old.id)) field.releasePointerCapture(old.id);
    }
    function end(outcome) {
      if (phase !== 'running' || settled) return;
      const measured = Math.max(0, performance.now() - startedAt);
      if (measured >= LIMIT_MS) outcome = 'timeout';
      const elapsed = Math.min(measured, LIMIT_MS), coins = outcome === 'goal' ? rewardAt(elapsed) : 0;
      settled = true;
      setPhase('ended'); release(); cancelAnimationFrame(raf); updateHUD(elapsed);
      pay.lastElementChild.textContent = coins;
      pay.setAttribute('aria-label', '이번 산책 ' + coins + '코인');
      lastOutcome = { attemptId:attempt, mazeId:maze.id, outcome, coins, elapsedMs:elapsed };
      const sec = (Math.floor(elapsed / 100) / 10).toFixed(1);
      const copy = outcome === 'goal' ? sec + '초 만에 도착했어요. 이번 산책은 ' + coins + '코인이에요.'
        : outcome === 'timeout' ? '15초가 지났어요. 이번 산책은 0코인이에요.' : '이번 산책은 0코인이에요.';
      setPanel(outcome === 'goal' ? '깃발에 도착했어요!' : '산책을 마쳤어요', copy, '다른 미로 산책하기', newRound, true);
      el('hint').textContent = '산책이 끝났어요.';
      emit('onFinish', {...lastOutcome});
    }
    function tick() {
      if (phase !== 'running') return;
      const elapsed = performance.now() - startedAt;
      if (elapsed >= LIMIT_MS) return end('timeout');
      updateHUD(elapsed); raf = requestAnimationFrame(tick);
    }
    function begin() {
      if (destroyed || leaving || phase !== 'ready' || next.disabled) return;
      panel.hidden = true; settled = false; attempt = uid(); startedAt = performance.now(); setPhase('running');
      el('hint').textContent = '펫을 끌어 깃발까지 가세요.';
      game.dataset.moved = 'no'; field.focus({preventScroll:true});
      const id = attempt;
      Promise.resolve(emit('onStart', {attemptId:id, mazeId:maze.id})).then(receipt => {
        if (destroyed || attempt !== id || !receipt || typeof receipt.affectionText !== 'string') return;
        affectionText = receipt.affectionText;
        if (phase === 'ended') {
          el('affection').textContent = affectionText; el('affection').hidden = !affectionText;
        }
      });
      tick();
    }
    function loadImage(url) {
      const probe = new Image();
      return new Promise((resolve, reject) => {
        probe.onload = () => resolve(url);
        probe.onerror = () => reject(Error('그림 파일을 열 수 없어요. ZIP 전체를 압축 해제해 주세요.'));
        probe.src = url;
      });
    }
    function addPreviewPicker() {
      const roster = options.previewPets;
      if (!Array.isArray(roster) || !roster.length) return;
      let selected = roster.find(item => item.src === activePetUrl);
      if (!selected) return;
      const label = document.createElement('label');
      label.className = 'walk-pet-picker';
      label.innerHTML = '<img alt=""><span>산책할 펫<select></select></span>';
      const preview = label.querySelector('img'), select = label.querySelector('select');
      for (const item of roster) select.add(new Option(item.name,item.id));
      select.value = selected.id; preview.src = selected.src;
      next.before(label);
      let selection = 0;
      listen(select,'change',async () => {
        if (phase !== 'ready') return;
        const choice = roster.find(item => item.id === select.value);
        if (!choice) return;
        const version = ++selection, generation = seq;
        const current = () => version === selection && generation === seq && phase === 'ready' && !destroyed && !leaving;
        next.disabled = true;
        try {
          const src = await loadImage(choice.src);
          if (!current()) return;
          pet.src = src; preview.src = src;
          await Promise.all([pet.decode?.(),preview.decode?.()]);
          if (!current()) return;
          selected = choice; activePetUrl = src; pet.alt = choice.name + ' 윷놀이 말';
          if (options.previewPetKey) try { localStorage.setItem(options.previewPetKey, choice.id); } catch (_) {}
        } catch (_) {
          if (!current()) return;
          select.value = selected.id; preview.src = selected.src; pet.src = selected.src;
          resultBody.textContent = '선택한 펫 그림을 열 수 없어요. 다른 펫을 선택해 주세요.';
        } finally { if (current()) next.disabled = false; }
      });
    }
    function clearArtworkDoc() {
      if (artworkDoc) { artworkDoc.remove(); artworkDoc = null; }
    }
    function loadArtworkDoc(url) {
      // SVG documents adapt their nested illustration viewports to the actual device.
      // A regular image stays underneath for hosts that disallow embedded documents.
      const obj = document.createElement('object');
      obj.className = 'walk-art-document';
      obj.type = 'image/svg+xml'; obj.tabIndex = -1; obj.inert = true;
      obj.setAttribute('aria-hidden','true');
      let settle;
      const ready = new Promise(resolve => { settle = resolve; });
      function finish(ok) {
        if (!settle) return;
        settle(ok); settle = null; obj.onload = null; obj.onerror = null;
      }
      obj.onload = () => {
        try {
          const root = obj.contentDocument?.documentElement;
          if (root && root.localName !== 'svg') { finish(false); return; }
        } catch (_) { /* The same asset may be hosted on a separate origin. */ }
        finish(true);
      };
      obj.onerror = () => finish(false);
      obj.data = url;
      field.insertBefore(obj,token);
      return { element:obj, ready, remove() { finish(false); obj.remove(); } };
    }
    async function revealArtworkDoc(doc) {
      let timerId;
      // A blocked object can remain pending on some engines. The decoded image
      // provides an identical playable route. Keep that choice fixed for the round.
      const timeout = new Promise(resolve => { timerId = setTimeout(() => resolve(false),500); });
      const loaded = await Promise.race([doc.ready,timeout]);
      clearTimeout(timerId);
      if (artworkDoc !== doc) return;
      if (loaded) doc.element.classList.add('walk-doc-ready');
      else clearArtworkDoc();
    }
    async function show(record) {
      if (destroyed || leaving) return;
      if (phase === 'running') end('left');
      const generation = ++seq;
      clearArtworkDoc();
      maze = record; attempt = null; lastOutcome = null; affectionText = typeof options.affectionText === 'string' ? options.affectionText : ''; settled = false; shownTier = -1;
      setPhase('loading'); release(); cancelAnimationFrame(raf); panel.hidden = true; art.hidden = true; next.disabled = false;
      el('title').textContent = maze.title; el('hint').textContent = '미로를 여는 중이에요.'; updateHUD(0);
      try {
        graph = prepareGraph(maze.geometry); pos = startPosition(graph); drawPet(); resize();
        const assetUrl = options.baseUrl
          ? new URL(maze.image,new URL(options.baseUrl.replace(/\/?$/, '/'),document.baseURI)).href : maze.image;
        const currentDoc = loadArtworkDoc(assetUrl); artworkDoc = currentDoc;
        const [boardUrl, petUrl] = await Promise.all([loadImage(assetUrl), loadImage(activePetUrl)]);
        if (generation !== seq || destroyed) return;
        art.src = boardUrl; pet.src = petUrl; art.hidden = false;
        await Promise.all([art.decode?.(),pet.decode?.()]);
        await revealArtworkDoc(currentDoc);
        // Let one full rendering frame pass before arming the clock.
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        if (generation !== seq || destroyed) return;
        setPhase('ready'); el('hint').textContent = '펫을 끌어 깃발까지 가세요.';
        if (firstGate) {
          firstGate = false;
          setPanel('산책 미로', '펫을 끌어 깃발까지 가세요. 5초 미만이면 20코인, 10초 미만이면 10코인이에요. 15초가 지나면 산책이 끝나요.', '산책하러 가기', begin, false);
          addPreviewPicker();
        } else begin();
      } catch (error) {
        if (generation !== seq || destroyed) return;
        clearArtworkDoc(); setPhase('error'); el('hint').textContent = '미로를 열 수 없어요.';
        setPanel('미로를 열 수 없어요', error.message, '다시 열기', () => show(record), false);
        emit('onError', error);
      }
    }
    function newRound() { if (!destroyed && !leaving) return show(draw()); }
    function stepTo(target, previous) {
      const length = hypot(target, previous);
      const count = Math.max(1, Math.ceil(length / 7));
      for (let i = 1; i <= count && phase === 'running'; i++) {
        const part = [previous[0] + (target[0] - previous[0]) * i / count,
                      previous[1] + (target[1] - previous[1]) * i / count];
        pos = follow(graph, pos, part, length / count);
        const edge = graph.edges[pos.edgeId];
        const left = graph.goal === edge.a ? pos.s : graph.goal === edge.b ? edge.length - pos.s : Infinity;
        if (left <= graph.width * .20) {
          pos = {...pos, xy:graph.nodes[graph.goal]}; drawPet(); end('goal');
        }
      }
      drawPet();
    }
    const toWorld = (e, r) => [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 1000];
    function down(e) {
      if (phase !== 'running' || pointer || e.button !== 0) return;
      if (performance.now() - startedAt >= LIMIT_MS) return end('timeout');
      const r = field.getBoundingClientRect(), xy = toWorld(e, r);
      const gap = Math.hypot((xy[0]-pos.xy[0])*r.width/1000,(xy[1]-pos.xy[1])*r.height/1000);
      if (gap > Math.max(25, token.offsetWidth * .64)) return;
      e.preventDefault(); field.focus({preventScroll:true});
      pointer = { id:e.pointerId, offset:[pos.xy[0]-xy[0],pos.xy[1]-xy[1]], previous:[...pos.xy] };
      game.dataset.dragging = 'yes'; game.dataset.moved = 'yes'; field.setPointerCapture?.(e.pointerId);
    }
    function move(e) {
      if (pointer?.id !== e.pointerId || phase !== 'running') return;
      if (performance.now() - startedAt >= LIMIT_MS) return end('timeout');
      const r = field.getBoundingClientRect(), samples = e.getCoalescedEvents?.() || [];
      for (const sample of [...samples,e]) {
        if (!pointer || phase !== 'running') break;
        const xy = toWorld(sample,r);
        // Limit off-board excursions so pointer capture cannot generate excessive sampling.
        const target = [clamp(xy[0]+pointer.offset[0],-100,1100),clamp(xy[1]+pointer.offset[1],-100,1100)];
        const old = pointer.previous; pointer.previous = target;
        stepTo(target,old);
      }
    }
    function key(e) {
      if (phase !== 'running') return;
      const arrows = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
      if (!arrows[e.key]) return;
      e.preventDefault();
      if (performance.now() - startedAt >= LIMIT_MS) return end('timeout');
      game.dataset.moved = 'yes';
      const [dx,dy] = arrows[e.key];
      stepTo([pos.xy[0]+dx*22,pos.xy[1]+dy*22],pos.xy);
    }
    function leave() {
      if (destroyed || leaving) return;
      leaving = true; seq++;
      if (phase === 'running') end('left');
      cancelAnimationFrame(raf); release(); clearArtworkDoc(); setPhase('left');
      emit('onExit', lastOutcome ? {...lastOutcome} : null);
    }
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (phase === 'running') end('left');
      seq++; release(); clearArtworkDoc(); cancelAnimationFrame(raf); cleanup.abort(); observer.disconnect(); game.remove();
    }

    listen(field,'pointerdown',down); listen(field,'pointermove',move);
    listen(field,'pointerup',e=>{ if (pointer?.id === e.pointerId) { move(e); release(); } });
    listen(field,'pointercancel',e=>{ if (pointer?.id === e.pointerId) release(); });
    listen(field,'lostpointercapture',e=>{ if (pointer?.id === e.pointerId) release(); });
    listen(field,'keydown',key); listen(next,'click',()=>panelAction?.()); listen(done,'click',leave); listen(el('return'),'click',leave);
    listen(document,'visibilitychange',()=>{ if (document.hidden && phase === 'running') end('left'); });
    listen(window,'pagehide',()=>{ if (phase === 'running') end('left'); });
    const observer = new ResizeObserver(resize); observer.observe(field);
    newRound();
    return { newRound, leave, destroy, getState:() => ({phase,mazeId:maze?.id,attemptId:attempt,position:pos ? [...pos.xy] : null,result:lastOutcome ? {...lastOutcome} : null}) };
  }
  window.WalkMaze = Object.freeze({mount});
})();
