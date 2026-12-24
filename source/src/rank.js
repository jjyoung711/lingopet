  /* ═════════ 226단계: 명예의 전당 (Hall of Fame) — 링고펫 사용자 전체의 누적 XP 순위 ═════════
     · 등급: 누적 XP 280마다 한 단계 (Lv.1 Pebble … Lv.20 Diamond) — 발자국 그림 20장 (rank/paws.webp 한 장에 5×4)
     · 누적 XP = 예전 펫들(졸업·떠난 펫) + 지금 펫 (PetCore.xpTotal)
     · 순위표: 구글로 로그인한 사람만 서버(board 표)에 올라감. 1·2·3등은 금·은·동 월계수
     · 방문하기: 그 사람의 벽지·바닥 위에 지금 펫 + 포토카드 앨범 */
  const RANK_TIERS = ['Pebble', 'Stone', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Crystal', 'Amber', 'Jade', 'Pearl', 'Garnet', 'Amethyst', 'Topaz', 'Opal', 'Aquamarine', 'Sapphire', 'Emerald', 'Ruby', 'Onyx', 'Diamond'];
  const Rank = (() => {
    const STEP = 280, MAX = RANK_TIERS.length;
    const lvOf = (xp) => Math.min(MAX, Math.floor(Math.max(0, xp || 0) / STEP) + 1);
    const nameOf = (lv) => RANK_TIERS[Math.max(1, Math.min(MAX, lv)) - 1];
    const fmt = (n) => Math.round(n || 0).toLocaleString('en-US');
    const rEsc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const paw = (lv, cls = '') => `<i class="rk-paw ${cls}" style="--c:${(lv - 1) % 5};--r:${Math.floor((lv - 1) / 5)}" aria-hidden="true"></i>`;
    const HOUSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/></svg>';
    const TROPHY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4.5a5 5 0 0 1-10 0z" fill="#FFC93A" stroke="#C98A00" stroke-width="1.4" stroke-linejoin="round"/><path d="M7 6H4.5a2.5 2.5 0 0 0 3 3.6M17 6h2.5a2.5 2.5 0 0 1-3 3.6" fill="none" stroke="#C98A00" stroke-width="1.4"/><path d="M10.5 13.2h3l.5 3.3h-4z" fill="#E8A900"/><rect x="7.5" y="16.5" width="9" height="3.5" rx="1.2" fill="#8D5A2B"/></svg>';
    /* 월계수 메달 (1·2·3등) */
    const MEDAL = { 1: ['#FFE27A', '#F2B705', '#B07D00', '#7FB24A'], 2: ['#F1F4F8', '#B9C3CF', '#6F7C8B', '#8FA3B5'], 3: ['#FFD2A8', '#D98A4B', '#8E4E1E', '#B98457'] };
    function laurel(n) {
      const [hi, mid, dk, leaf] = MEDAL[n]; let lv = '';
      for (let i = 0; i < 6; i++) {
        const a = 104 + i * 23, r = a * Math.PI / 180, x = 24 + 19 * Math.cos(r), y = 25 + 19 * Math.sin(r);
        lv += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.7" ry="5.4" transform="rotate(${(a + 18).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
        lv += `<ellipse cx="${(48 - x).toFixed(1)}" cy="${y.toFixed(1)}" rx="2.7" ry="5.4" transform="rotate(${(-a - 18).toFixed(0)} ${(48 - x).toFixed(1)} ${y.toFixed(1)})"/>`;
      }
      return `<svg class="rk-medal" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="rkm${n}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${hi}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${dk}"/></radialGradient></defs>
        <g fill="${n === 1 ? mid : leaf}" stroke="${dk}" stroke-width=".7">${lv}</g>
        <circle cx="24" cy="24" r="12.5" fill="url(#rkm${n})" stroke="${dk}" stroke-width="1.2"/><circle cx="24" cy="24" r="9.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.1"/>
        <text x="24" y="29" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" stroke="${dk}" stroke-width=".6" paint-order="stroke" font-family="system-ui,sans-serif">${n}</text></svg>`;
    }
    /* 279단계: 하얀 개(몰티즈·흰 푸들)는 밝은 바탕에서 안 보여서 진한 동그라미 위에 */
    const WHITE_PETS = new Set(['maltese', ['white', 'poodle'].join('_')]);
    const whitePet = (p) => { try { return !!(p && p.breed && WHITE_PETS.has(breedOf(p.breed))); } catch (e) { return false; } };
    /* 282단계: 모든 펫을 동그라미 안에 (펫마다 제 색 · 하얀 개는 진한 색) */
    const tintOf = (p) => { try { const B = p && p.breed && BREEDS[breedOf(p.breed)]; return (B && B.tint) || '#FFF4E2'; } catch (e) { return '#FFF4E2'; } };
    /* 펫 그림 (남의 펫: 아기면 아기 그림, 아니면 늘 청년 그림) */
    function petFig(p, cls) {
      if (!p || !p.breed) return '';
      try {
        if (p.k && typeof Baby !== 'undefined' && Baby.has(breedOf(p.breed))) return Baby.svg(p.breed, 'happy', cls, '', p.k);
        return dogSVG(p.breed, 'happy ' + cls, '', true);
      } catch (e) { return ''; }
    }
    /* 내 기록 (서버 board 표에 올라가는 한 줄) */
    function mine() {
      const S = Pet.S || {}, D = S.dog, xp = Pet.xpTotal ? Pet.xpTotal() : 0;
      let k = ''; try { k = D && typeof Baby !== 'undefined' ? Baby.key(D.breed) : ''; } catch (e) { k = ''; }
      const GL = S.grad && Array.isArray(S.grad.list) ? S.grad.list.filter((g) => g && g.done) : [];
      const cards = (S.album && Array.isArray(S.album.cards) ? S.album.cards : []).slice(-72).map(c => ({ n:c.n, m:c.m, breed:c.breed, k:c.k, st:c.st, name:c.name, t:c.t, rarity:LingoPhotocards.rarityOf(c), series:c.series || LingoPhotocards.series }));
      let sp = 'dog'; try { sp = D ? spOf(D.breed).id : 'dog'; } catch (e) { sp = 'dog'; }
      const items = {}; try { const hm = Village.resHomes(S)[sp]; Object.entries((hm && hm.items) || {}).forEach(([id, r]) => { if (r && r.slot) items[id] = Object.assign({ slot: r.slot }, r.pos ? { pos: r.pos } : {}, r.on ? { on: 1 } : {}, Array.isArray(r.shelf) && r.shelf.some(Boolean) ? { shelf: r.shelf.slice(0, 6) } : {}); }); } catch (e) { /* 무시 */ }      // 298: 진열장 선반도 (친구가 볼 수 있게)
      const pk = {}; try { const P = S.picnic && S.picnic.scene; ['yard', 'beach', 'camp'].forEach((dk) => { const it = P && P[dk] && P[dk].items; if (!it) return; const o = {}; Object.entries(it).slice(0, 40).forEach(([id, a]) => { if (a && isFinite(a.x) && isFinite(a.y)) o[id] = dk === 'club' && P[dk].mirrors && P[dk].mirrors[id] ? [+(+a.x).toFixed(3), +(+a.y).toFixed(3), 1] : [+(+a.x).toFixed(3), +(+a.y).toFixed(3)]; }); /* 300: 클럽은 켜 둔 미러볼 표시(셋째 칸) */ if (Object.keys(o).length) pk[dk] = o; }); } catch (e) { /* 무시 */ }      // 298: 꾸민 마당·바닷가·캠핑장 (친구 방에서 구경)
      const coins = Math.max(0, Math.round((S.coins && (S.coins.earned || S.coins.balance)) || 0));      // 298: 지금까지 모은 코인
      let dd = null; try { DecoCore.state(S); const m = ((Village.resDeco(S) || S.deco) || {}).doors || {}, pickD = (k) => (typeof m[k] === 'string' && DecoCore.doorOwns(S, m[k]) ? m[k] : 'default'); dd = { front: pickD('front'), bath: pickD('bath') }; } catch (e) { dd = null; }      // 친구 방에도 내가 고른 문 테마 (고른 게 없으면 낡은 문)
      let vl = null; try { const VS = Village.state(S); if (VS) { const hs = VS.houses.slice(0, 40).filter((H) => H && isFinite(H.x) && isFinite(H.y)).map((H) => [+(+H.x).toFixed(4), +(+H.y).toFixed(4), Village.THEMES.includes(H.th) ? H.th : 'default']), ri = VS.houses.slice(0, 40).findIndex((H) => H.id === Village.resId(S)); if (hs.length) vl = { r: Math.max(0, ri), h: hs }; } else if (D) { const f = Village.firstHouse(S); vl = { r: 0, h: [[+f.x.toFixed(4), +f.y.toFixed(4), Village.THEMES.includes(f.th) ? f.th : 'default']] }; } } catch (e) { vl = null; }      // 친구가 볼 수 있게 내 마을: 집마다 [x, y, 외관] + 펫이 사는 집 번호
      let gp = ''; try { const v = String(Pet.kv.get('gp:pos') || ''); if (/^[0-9.]{1,8},[0-9.]{1,8}$/.test(v)) gp = v; } catch (e) { gp = ''; }      // 내가 옮겨 둔 졸업 액자 자리
      return { nick: String((S.profile && S.profile.nick) || 'Player').slice(0, 20), xp: Math.max(0, Math.round(xp)), grads: GL.length,
        pet: D ? { breed: D.breed, name: D.name, k: k || '', st: D.status || 'home' } : null,
        room: Object.assign({ sp, items, coins }, Object.keys(pk).length ? { pk } : {}, (Village.resDeco(S) || S.deco) ? Object.assign({ wall: (Village.resDeco(S) || S.deco).wall, floor: (Village.resDeco(S) || S.deco).floor }, dd ? { doors: dd } : {}) : {}, gp ? { gp } : {}, vl ? { vl } : {}),
        album: { cards, grads: GL.slice(-40).map((g) => ({ breed: g.breed, name: g.name, color: g.color, t: g.done || g.t, frame: g.frameTheme || '' })) } };
    }
    /* ── 방의 단추 (XP 게이지 바로 아래): 내 발자국 + Lv ── */
    const btnHTML = () => `<button class="pr-rank" type="button" aria-label="Leaderboard"><i class="rk-trophy" aria-hidden="true"><svg viewBox="0 0 40 40"><defs><linearGradient id="rkGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE68A"/><stop offset=".45" stop-color="#FFC21A"/><stop offset="1" stop-color="#E0900A"/></linearGradient></defs><path d="M11 8h18v6c0 6-4 10.5-9 10.5S11 20 11 14z" fill="url(#rkGold)"/><path d="M11 10H6.5v2.5c0 3.4 2.6 6 6 6.3M29 10h4.5v2.5c0 3.4-2.6 6-6 6.3" fill="none" stroke="#F2A818" stroke-width="2.6" stroke-linecap="round"/><path d="M17.5 24h5v4.5h-5z" fill="#E8A010"/><rect x="12.5" y="28" width="15" height="5" rx="2" fill="url(#rkGold)"/><path d="M15 11.5c0 3 .8 5.4 2.4 7" fill="none" stroke="#FFF6CF" stroke-width="2" stroke-linecap="round" opacity=".9"/></svg><span class="rk-spark"></span></i></button>`;      // 279단계: 글씨(Lv.·Leaderboard)는 빼고 트로피만
    function paintBtn(root) {
      const b = root && root.querySelector('.pr-rank'); if (!b || !Pet.ready || !Pet.S || !Pet.S.dog) { if (b) b.hidden = true; return; }
      const lv = lvOf(Pet.xpTotal()); b.hidden = false;
      { const pw = b.querySelector('.rk-paw'); if (pw) pw.setAttribute('style', `--c:${(lv - 1) % 5};--r:${Math.floor((lv - 1) / 5)}`); }      // 275단계: 단추 그림은 금색 트로피 (발바닥 등급 그림은 리더보드 안에서만)
      b.setAttribute('aria-label', `Leaderboard · Lv.${lv} ${nameOf(lv)}`);
      b.style.top = '';      // 302: 위치는 CSS(--lc)가 정함: XP 막대 → 남은 XP 글씨 → 트로피 → 앨범
    }
    /* ── 등급이 오르면 축하 ── 스트릭·오늘의 포토카드 화면이 떠 있으면 그것이 닫힌 뒤에 따로 (같이 뜨면 둘 다 눈에 안 들어옴)
       화면: 빛줄기 → 예전 발자국 위에 새 발자국이 쿵 찍힘(고리·반짝이·색종이) → Lv·이름 → 발자국이 트로피 단추로 날아가 들어감 */
    let seenLv = 0;
    const RK_CONF = ['#FFC93A', '#FF7A7A', '#5DC187', '#65AEDC', '#A77DD0', '#FFFFFF'];
    function celebrate(lv, from, tries) {
      if (tries < 60 && document.querySelector('.sk-toast,.sk-fx,.pc-zoom')) { setTimeout(() => celebrate(lv, from, tries + 1), 350); return; }
      const calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      const t = h('div', 'rk-up' + (calm ? ' calm' : ''), `<div class="rk-st"><i class="rk-rays" aria-hidden="true"></i><span class="rk-old" aria-hidden="true">${paw(Math.max(1, from), 'big')}</span><span class="rk-new">${paw(lv, 'big')}</span><i class="rk-ring" aria-hidden="true"></i></div><b>Lv.${lv}</b><span class="rk-nm">${nameOf(lv)}</span>`);
      t.setAttribute('role', 'status'); document.body.appendChild(t);
      try { Sound.fanfare ? Sound.fanfare() : Sound.success(); } catch (e) { /* 무시 */ }
      const st = t.querySelector('.rk-st'), timers = []; let closed = false;
      const close = () => { if (closed) return; closed = true; timers.forEach(clearTimeout); t.classList.add('out'); setTimeout(() => t.remove(), 450); };
      const bit = (box, cls, css, frames, opt) => { const e = h('i', 'rk-bit ' + cls); e.style.cssText = css; box.appendChild(e); try { e.animate(frames, opt).onfinish = () => e.remove(); } catch (x) { e.remove(); } };
      const burst = () => {      // 발자국이 찍히는 순간: 반짝이는 사방으로, 색종이는 위로 솟았다가 떨어지고 화면 위에서도 내려옴, 발자국 둘레가 몇 번 반짝임
        try { Sound.pop(); } catch (e) { /* 무시 */ }
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.26, d = 92 + (i % 3) * 22; bit(st, 'sp', '', [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(1)`, opacity: 1, offset: 0.6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.15}px),calc(-50% + ${Math.sin(a) * d * 1.15}px)) scale(0)`, opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }); }
        for (let i = 0; i < 28; i++) { const x = (Math.random() - 0.5) * 300, up = 90 + Math.random() * 130, r = (Math.random() - 0.5) * 720; bit(st, 'cf', `background:${RK_CONF[i % RK_CONF.length]};border-radius:${i % 3 ? 2 : 50}%`, [{ transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${x * 0.7}px),calc(-50% - ${up}px)) rotate(${r * 0.5}deg)`, opacity: 1, offset: 0.35 }, { transform: `translate(calc(-50% + ${x}px),calc(-50% + ${150 + Math.random() * 120}px)) rotate(${r}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 500, delay: Math.random() * 120, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'both' }); }
        const fall = window.innerHeight + 60;
        for (let i = 0; i < 26; i++) { const r = (Math.random() - 0.5) * 900; bit(t, 'cf', `left:${Math.random() * 100}%;top:-20px;background:${RK_CONF[(i + 2) % RK_CONF.length]};border-radius:${i % 3 ? 2 : 50}%`, [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - 0.5) * 80}px,${fall}px) rotate(${r}deg)`, opacity: 1 }], { duration: 1900 + Math.random() * 1000, delay: Math.random() * 900, easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'both' }); }
        [[-62, -44], [66, -30], [-52, 46], [58, 52]].forEach((o, i) => bit(st, 'sp', '', [{ transform: `translate(calc(-50% + ${o[0]}px),calc(-50% + ${o[1]}px)) scale(0) rotate(0)`, opacity: 0 }, { transform: `translate(calc(-50% + ${o[0]}px),calc(-50% + ${o[1]}px)) scale(1.15) rotate(40deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(calc(-50% + ${o[0]}px),calc(-50% + ${o[1]}px)) scale(0) rotate(80deg)`, opacity: 0 }], { duration: 700, delay: 650 + i * 270, fill: 'both' }));
      };
      const fly = () => {      // 얻은 발자국이 방의 트로피 단추로 들어감 (단추가 안 보이는 화면에서는 그냥 닫힘)
        const btn = document.querySelector('.pr-rank'), pw = t.querySelector('.rk-new'), b = btn && !btn.hidden ? btn.getBoundingClientRect() : null;
        if (calm || closed || !b || !b.width) { close(); return; }
        const a = pw.getBoundingClientRect(); t.classList.add('fly');
        try { pw.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.22)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).onfinish = () => { btn.classList.remove('got'); void btn.offsetWidth; btn.classList.add('got'); try { Sound.chime ? Sound.chime() : Sound.pop(); } catch (e) { /* 무시 */ } close(); }; } catch (x) { close(); }
      };
      if (!calm) timers.push(setTimeout(burst, 900));
      timers.push(setTimeout(fly, 3300));
      t.addEventListener('click', close);
    }
    function checkUp() {
      if (!Pet.ready || !Pet.S || !Pet.S.dog) return;
      const lv = lvOf(Pet.xpTotal()); let had = 0; try { had = +localStorage.getItem('rk:lv') || 0; } catch (e) { had = 0; }
      if (!had) { try { localStorage.setItem('rk:lv', String(lv)); } catch (e) { /* 무시 */ } seenLv = lv; return; }
      if (lv > had && lv > seenLv) {
        seenLv = lv; try { localStorage.setItem('rk:lv', String(lv)); } catch (e) { /* 무시 */ }
        celebrate(lv, had, 0);
      }
    }
    try { Pet.on((type) => { if (type === 'xp' || type === 'boot' || type === 'change') setTimeout(checkUp, 900); }); } catch (e) { /* 무시 */ }      // 900: 오늘의 포토카드(0.6초 뒤에 뜸)보다 늦게 확인해서 그 뒤로 줄을 섬
    /* ── 명예의 전당 ── */
    let Lf = null, chatOff = null;
    const HOF = { key: '', v: null };      // 309단계: 지난번 명예의 전당 목록 (앱을 켜 둔 동안)
    let tabNow = 'all';
    const Board = {
      id: 'rank',
      mount(v, o) {
        Lf = Life();
        Shell.title(''); Shell.back(() => Shell.go(Room, {})); Sound.song('calm');      // 제목은 화면 안 '🏆 Hall of Fame 🏆' 하나만
        v.classList.add('scroll');
        if (o && o.tab) tabNow = o.tab === 'fr' ? 'chat' : o.tab;      // 307단계: Friends 탭은 Chats 탭으로 합침
        const me = mine(), lv = lvOf(me.xp), into = me.xp - (lv - 1) * STEP, maxed = lv >= MAX;
        const online = typeof Cloud !== 'undefined' && Cloud.on(), signed = online && !!Cloud.user;
        if (!signed) tabNow = 'all';
        const FIC = typeof Friends !== 'undefined' ? Friends.IC : {};
        const CHAT = signed && typeof Chat !== 'undefined';      // 305단계: 친구 채팅 (Chats 탭 · 친구 줄의 말풍선)
        if (tabNow === 'fr') tabNow = CHAT ? 'chat' : 'all';
        if (tabNow === 'chat' && !CHAT) tabNow = 'all';
        const wrap = h('section', 'rk', `<div class="rk-me">
            <div class="rk-mepaw">${paw(lv, 'big')}</div>
            <div class="rk-meinfo"><b class="rk-tier">Lv.${lv} ${nameOf(lv)}</b>
              <span class="rk-bar in" role="img" aria-label="${maxed ? fmt(me.xp) + ' XP' : fmt(into) + ' of ' + fmt(STEP) + ' XP'}"><i style="width:${maxed ? 100 : (into / STEP * 100).toFixed(1)}%"></i><em>${maxed ? fmt(me.xp) + ' XP' : fmt(into) + ' / ' + fmt(STEP) + ' XP'}</em></span></div>
            <div class="rk-myrank" aria-label="My rank"${online && !signed ? ' hidden' : ''}><span>#</span><b>–</b></div>
          </div>
          ${online && !signed ? `<button class="rk-join" type="button">${Cloud.G}<span>Sign in to join</span></button>` : ''}
          <div class="rk-hall"><div class="rk-hhead">${TROPHY}<b>Ranking</b>${TROPHY}</div>
            ${signed ? `<div class="rk-tabs" role="tablist"><button class="rk-tab" type="button" role="tab" data-t="all"><span aria-hidden="true">🌏</span><b>All</b></button>${CHAT ? `<button class="rk-tab" type="button" role="tab" data-t="chat"><i class="rk-chic">${Chat.IC.bubble}</i><b>Chats</b><i class="ch-un" data-total="1" hidden></i></button>` : `<button class="rk-tab" type="button" role="tab" data-t="fr">${FIC.friends || ''}<b>Friends</b><i class="rk-tbadge" hidden></i></button>`}</div>` : ''}
            <ol class="rk-list" aria-live="polite"><li class="rk-wait"><span class="spin"></span></li></ol></div>`);
        v.appendChild(wrap);
        const list = wrap.querySelector('.rk-list'), myNo = wrap.querySelector('.rk-myrank b');
        const j = wrap.querySelector('.rk-join'); if (j) j.addEventListener('click', () => { Sound.tap(); Cloud.signIn(); });
        /* 298단계: All 목록에서 친구 표시 — 친구면 펫 옆에 작은 친구 아이콘 · 아니면 ＋친구 단추 · 신청 중이면 모래시계 · 나에게 신청했으면 ✓(수락) (글씨 없음) */
        const relOf = (r) => (signed && !r.me && r.user_id && typeof Friends !== 'undefined' ? Friends.rel(r.user_id) || ((FR && FR.rows.find((x) => x.user_id === r.user_id)) || {}).rel || 'none' : '');      // 309단계: 친구 목록을 받기 전에는 지난번 기록
        const frTag = (r) => { const st = relOf(r); if (!st) return '';
          if (st === 'friend') return `<i class="rk-isfr" role="img" aria-label="Friend">${FIC.friends || ''}</i>`;
          if (st === 'out') return `<i class="rk-isfr wait" role="img" aria-label="Request sent">${FIC.wait || ''}</i>`;
          return `<button class="rk-add${st === 'in' ? ' in' : ''}" type="button" data-id="${rEsc(r.user_id)}" aria-label="${st === 'in' ? 'Accept friend' : 'Add friend'}">${st === 'in' ? FIC.ok || '✓' : FIC.add || '+'}</button>`; };
        const row = (r, n, isMe, wait, all) => {
          const lvR = lvOf(r.xp);
          const chatTab = CHAT && tabNow === 'chat';
          return `<li class="rk-row${isMe ? ' me' : ''}${n && n <= 3 ? ' t' + n : ''}${wait ? ' wait' : ''}${chatTab ? ' fr' : ''}"${chatTab && !wait ? ` data-fid="${rEsc(r.user_id || '')}"` : ''}>
            <span class="rk-no">${!n ? '' : n <= 3 ? laurel(n) : `<b>${n}</b>`}</span>
            ${paw(lvR, 'sm')}
            <span class="rk-who"><span class="rk-nm"><b>${rEsc(r.nick || 'Player')}</b></span><small><i>${nameOf(lvR)}</i> · <i>${fmt(r.xp)} XP</i></small></span>
            <span class="rk-pet${whitePet(r.pet) ? ' wp' : ''}" style="--tint:${tintOf(r.pet)}">${petFig(r.pet, 'rk-fig')}${all ? frTag(r) : ''}</span>
            ${wait ? `<span class="rk-waitic" aria-label="Request sent">${FIC.wait || '⏳'}</span>` : chatTab ? `<button class="rk-go" type="button" data-id="${rEsc(r.user_id || '')}" aria-label="Chat with ${rEsc(r.nick || 'Player')}">${Chat.IC.bubble}</button>` : `<button class="rk-visit" type="button" data-id="${rEsc(r.user_id || '')}" aria-label="Visit ${rEsc(r.nick || 'Player')}">${HOUSE}</button>`}</li>`;
        };
        const reqRow = (r) => { const lvR = lvOf(r.xp); return `<li class="rk-row req" data-id="${rEsc(r.user_id)}"><span class="rk-no"><b>👋</b></span>${paw(lvR, 'sm')}
            <span class="rk-who"><b>${rEsc(r.nick || 'Player')}</b><small><i>${nameOf(lvR)}</i> · <i>${fmt(r.xp)} XP</i></small></span>
            <span class="rk-yn"><button class="rk-yes" type="button" aria-label="Accept">✓</button><button class="rk-no2" type="button" aria-label="No">✕</button></span></li>`; };
        let ALL = null, FR = null, rank = 0;
        const meRow = Object.assign({ user_id: signed ? Cloud.user.id : 'me', me: true }, me);
        const wire = (rows) => list.querySelectorAll('.rk-visit').forEach((b) => b.addEventListener('click', () => {
          Sound.tap(); const r = rows.find((x) => (x.user_id || '') === b.dataset.id);
          if (!r || r.me) { Shell.go(Room, {}); return; }
          Shell.go(Visit, Object.assign({ back: tabNow }, r));
        }));
        function paint() {
          wrap.querySelectorAll('.rk-tab').forEach((b) => { const on = b.dataset.t === tabNow; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
          list.dataset.tab = tabNow; list.classList.toggle('chat', tabNow === 'chat');
          if (tabNow === 'chat') { paintChat(); return; }      // 307단계: 친구 신청 · 단톡방 · 친구(최근 대화순, 오른쪽 말풍선) · 보낸 신청
          if (tabNow === 'fr') {
            if (!FR) { list.innerHTML = '<li class="rk-wait"><span class="spin"></span></li>'; return; }
            const fr = FR.rows.filter((r) => r.rel === 'friend').concat([meRow]).sort((a, b) => b.xp - a.xp);
            let html = FR.rows.filter((r) => r.rel === 'in').map(reqRow).join('');
            html += fr.map((r, i) => row(r, i + 1, r.me)).join('');
            html += FR.rows.filter((r) => r.rel === 'out').map((r) => row(r, 0, false, true)).join('');
            if (fr.length < 2) html += `<li class="rk-hint" aria-label="Visit a room to add a friend">${FIC.add || ''}<span>${HOUSE}</span></li>`;      // 228단계: 아이콘만
            list.innerHTML = html; wire(fr);
            list.querySelectorAll('.rk-chat').forEach((b) => b.addEventListener('click', (e) => {      // 305단계: 말풍선 → 그 친구와의 1:1 채팅방
              e.stopPropagation(); Sound.tap(); const r = fr.find((x) => x.user_id === b.dataset.id); if (r) Chat.openWith(r.user_id, { nick: r.nick, pet: r.pet }, () => Shell.go(Board, { tab: 'fr' }));
            }));
            list.querySelectorAll('.rk-row.req').forEach((li) => {
              const id = li.dataset.id, yes = li.querySelector('.rk-yes'), no = li.querySelector('.rk-no2');
              yes.addEventListener('click', async () => { Sound.tap(); yes.disabled = no.disabled = true; try { await Cloud.answer(id, true); try { Sound.success(); } catch (e) { /* 무시 */ } await loadFr(true); paint(); } catch (e) { yes.disabled = no.disabled = false; } });
              no.addEventListener('click', async () => { Sound.tap(); yes.disabled = no.disabled = true; try { await Cloud.answer(id, false); await loadFr(true); paint(); } catch (e) { yes.disabled = no.disabled = false; } });
            });
            return;
          }
          if (!ALL) { list.innerHTML = '<li class="rk-wait"><span class="spin"></span></li>'; return; }
          let html = ALL.rows.map((r, i) => row(r, i + 1, r.me, false, true)).join('');
          if (ALL.extra) html += `<li class="rk-gap" aria-hidden="true">⋯</li>` + row(meRow, rank, true);
          if (!ALL.rows.length) html = '<li class="rk-empty">🏆</li>';
          list.innerHTML = html; wire(ALL.rows.concat(ALL.extra ? [meRow] : []));
          list.querySelectorAll('.rk-add').forEach((b) => b.addEventListener('click', async (e) => {      // 298: ＋ = 친구 신청 (나에게 이미 신청했으면 바로 친구)
            e.stopPropagation(); if (b.disabled) return; Sound.tap(); b.disabled = true; b.classList.add('busy');
            try { if (b.classList.contains('in')) await Cloud.answer(b.dataset.id, true); else await Cloud.request(b.dataset.id); try { Sound.success(); } catch (er) { /* 무시 */ } await loadFr(true); }
            catch (er) { b.disabled = false; b.classList.remove('busy'); return; }
            paint();
          }));
          const mr = list.querySelector('.rk-row.me'); if (mr && rank > 6) mr.scrollIntoView({ block: 'center' });
        }
        /* 307단계: Chats 탭 = 예전 Friends 탭 + 채팅 — 친구 줄을 누르면 1:1 채팅 (집 단추 대신 말풍선 · 새 메시지 수). 친구 방 구경은 All 탭에서 */
        function paintChat() {
          if (!FR) { list.innerHTML = '<li class="rk-wait"><span class="spin"></span></li>'; return; }
          const back = () => Shell.go(Board, { tab: 'chat' }), myId = Cloud.user && Cloud.user.id;
          const reqs = FR.rows.filter((r) => r.rel === 'in'), frs = FR.rows.filter((r) => r.rel === 'friend'), outs = FR.rows.filter((r) => r.rel === 'out');
          const dmOf = (rooms) => { const m = new Map(); rooms.forEach((x) => { if (x.kind === 'group') return; const f = x.friend || ((x.people || [])[0] || {}).id; if (f) m.set(f, x); }); return m; };
          let DM = new Map();
          Chat.paintList(list, back, {
            top: reqs.map(reqRow).join(''),
            friends(rooms) {
              DM = dmOf(rooms);
              const t = (r) => { const x = DM.get(r.user_id); return x && x.last ? Date.parse(x.at) || 0 : 0; };
              const sorted = frs.slice().sort((a, b) => t(b) - t(a) || b.xp - a.xp);
              let html = sorted.map((r) => row(r, 0, false)).join('') + outs.map((r) => row(r, 0, false, true)).join('');
              if (!frs.length && !outs.length && !reqs.length) html += `<li class="rk-hint" aria-label="Visit a room to add a friend">${FIC.add || ''}<span>${HOUSE}</span></li>`;
              return html;
            },
            wire() {
              list.querySelectorAll('.rk-row.fr[data-fid]').forEach((li) => {
                const id = li.dataset.fid, r = frs.find((x) => x.user_id === id), x = DM.get(id); if (!r) return;
                if (x && x.last) { const sm = li.querySelector('.rk-who > small'); if (sm) { sm.classList.add('rk-last'); sm.innerHTML = `${Chat.preview(x.last, x.last.s === myId)}<time>${Chat.listTime(x.at)}</time>`; } }
                const go = li.querySelector('.rk-go'); if (go && x && x.unread) go.insertAdjacentHTML('beforeend', `<i class="ch-un">${x.unread > 99 ? '99+' : x.unread}</i>`);
                li.addEventListener('click', (e) => {
                  if (e.target.closest('.yut-friend-state button, .rk-yn, .rk-pet')) return;      // 윷놀이·고스톱 초대 단추는 그대로
                  Sound.tap(); if (x && x.room) Shell.go(Chat.Room, { room: x.room, friend: id, nick: r.nick, pet: r.pet, back }); else Chat.openWith(id, { nick: r.nick, pet: r.pet }, back);
                });
              });
              list.querySelectorAll('.rk-row.fr .rk-pet').forEach((pe) => pe.addEventListener('click', (e) => { e.stopPropagation(); const li = pe.closest('.rk-row'), r = FR.rows.find((x) => x.user_id === (li.dataset.fid || '')); if (r) { Sound.tap(); Shell.go(Visit, Object.assign({ back: 'chat' }, r)); } }));      // 펫 얼굴 = 친구 방 구경
              wireReq();
            },
          });
        }
        function wireReq() {
          list.querySelectorAll('.rk-row.req').forEach((li) => {
            const id = li.dataset.id, yes = li.querySelector('.rk-yes'), no = li.querySelector('.rk-no2');
            yes.addEventListener('click', async () => { Sound.tap(); yes.disabled = no.disabled = true; try { await Cloud.answer(id, true); try { Sound.success(); } catch (e) { /* 무시 */ } await loadFr(true); paint(); } catch (e) { yes.disabled = no.disabled = false; } });
            no.addEventListener('click', async () => { Sound.tap(); yes.disabled = no.disabled = true; try { await Cloud.answer(id, false); await loadFr(true); paint(); } catch (e) { yes.disabled = no.disabled = false; } });
          });
        }
        async function loadFr(force) {
          const fl = await Friends.load(force), ids = fl.map((f) => f.other), rows = await Cloud.boardOf(ids);
          rows.forEach((r) => { r.rel = Friends.rel(r.user_id); });
          FR = { rows };
          const nIn = rows.filter((r) => r.rel === 'in').length, bd = wrap.querySelector('.rk-tbadge');
          if (bd) { bd.hidden = !nIn; bd.textContent = nIn; }
          const cb = wrap.querySelector('.rk-tab[data-t="chat"] .ch-un'); if (cb) { cb.dataset.plus = String(nIn); try { Chat.paintBadges(); } catch (e) { /* 무시 */ } }      // 307단계: 받은 친구 신청 + 새 메시지
        }
        /* 312단계: 탭을 바꿀 때 목록이 옆으로 밀려 들어옴 · 목록을 좌우로 밀어도 All ↔ Chats */
        const tabOrder = () => [...wrap.querySelectorAll('.rk-tab')].map((b) => b.dataset.t);
        function goTab(t, dir) {
          if (!t || t === tabNow) return; Sound.tap(); tabNow = t; paint();
          if (dir) { try { list.animate([{ transform: `translateX(${dir * 42}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' }); } catch (e) { /* 무시 */ } }
        }
        wrap.querySelectorAll('.rk-tab').forEach((b) => b.addEventListener('click', () => { const o = tabOrder(); goTab(b.dataset.t, Math.sign(o.indexOf(b.dataset.t) - o.indexOf(tabNow))); }));
        { const hall = wrap.querySelector('.rk-hall'); let P = null, swiped = 0;
          hall.addEventListener('pointerdown', (e) => { if (e.button || tabOrder().length < 2 || e.target.closest('.rk-tabs')) return; P = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; });
          hall.addEventListener('pointermove', (e) => {
            if (!P || e.pointerId !== P.id) return; const dx = e.clientX - P.x, dy = e.clientY - P.y;
            if (!P.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { P = null; return; } if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.5) P.on = true; else return; }
            const o = tabOrder(), i = o.indexOf(tabNow), edge = (dx > 0 && i <= 0) || (dx < 0 && i >= o.length - 1);
            list.style.transition = 'none'; list.style.transform = `translateX(${(edge ? dx * 0.18 : dx * 0.5).toFixed(1)}px)`;
          });
          const up = (e) => {
            if (!P || e.pointerId !== P.id) return; const p = P; P = null; if (!p.on) return;
            const dx = e.clientX - p.x, o = tabOrder(), i = o.indexOf(tabNow), to = dx < -56 ? o[i + 1] : dx > 56 ? o[i - 1] : null;
            swiped = Date.now(); list.style.transition = 'transform .2s ease'; list.style.transform = '';
            setTimeout(() => { list.style.transition = ''; }, 220);
            if (to) { list.style.transition = ''; goTab(to, dx < 0 ? 1 : -1); }
          };
          hall.addEventListener('pointerup', up); hall.addEventListener('pointercancel', (e) => { if (P && e.pointerId === P.id) { P = null; list.style.transform = ''; } });
          Lf.on(document, 'click', (e) => { if (Date.now() - swiped < 350) { e.stopPropagation(); e.preventDefault(); } }, true);      // 밀고 난 손을 뗀 것은 누르기가 아님 (어디에 떨어지든)
        }
        if (CHAT) { Chat.paintBadges(); Chat.refreshUnread(); const off = Chat.onNew(() => { if (tabNow === 'chat' && list.isConnected) paint(); }); Lf.on(window, 'pagehide', off); chatOff = off; }
        if (!online) { ALL = { rows: [meRow] }; rank = 1; myNo.textContent = '1'; paint(); return; }      // Claude 미리보기: 나만
        /* 309단계: 들어올 때마다 로딩이 뜨지 않게 — 지난번 목록(이 기기에 저장)을 바로 그리고, 새 목록이 오면 달라졌을 때만 다시 그림 */
        const hofKey = 'lp-hof:' + (signed ? Cloud.user.id : 'guest'), sigOf = () => JSON.stringify([ALL, FR && FR.rows, rank]);
        let shownSig = '';
        try {
          const c = HOF.key === hofKey ? HOF.v : JSON.parse(localStorage.getItem(hofKey) || 'null');
          if (c && c.all && Array.isArray(c.all.rows)) {
            ALL = c.all; FR = signed && c.fr ? { rows: c.fr } : FR; rank = c.rank || 0;
            ALL.rows.forEach((r) => { if (r.me) Object.assign(r, me); });      // 내 줄은 지금 XP로
            myNo.textContent = rank ? String(rank) : '–';
            if (FR) { const nIn = FR.rows.filter((r) => r.rel === 'in').length, cb = wrap.querySelector('.rk-tab[data-t="chat"] .ch-un'); if (cb) { cb.dataset.plus = String(nIn); try { Chat.paintBadges(); } catch (e) { /* 무시 */ } } }
            shownSig = sigOf();
          }
        } catch (e) { /* 저장된 목록이 없음 */ }
        const saveHof = () => { const v = { all: ALL, fr: FR ? FR.rows : null, rank }; HOF.key = hofKey; HOF.v = JSON.parse(JSON.stringify(v)); try { localStorage.setItem(hofKey, JSON.stringify(v)); } catch (e) { /* 무시 */ } };
        paint();
        (async () => {
          try {
            if (signed) { try { await Promise.race([Cloud.push(), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* 무시 */ } }
            const [rows] = await Promise.all([Cloud.top(50), signed ? loadFr(true).catch((e) => { console.warn('friends', e); FR = { rows: [] }; }) : null]);
            if (!Lf || !Lf.alive) return;
            const myId = signed ? Cloud.user.id : null;
            rows.forEach((r) => { if (r.user_id === myId) { r.me = true; Object.assign(r, me); } });
            rows.sort((a, b) => b.xp - a.xp);
            rank = rows.findIndex((r) => r.me) + 1; let extra = false;
            if (signed && !rank) { rank = await Cloud.rankOf(me.xp); extra = true; }
            ALL = { rows, extra };
            myNo.textContent = rank ? String(rank) : '–';
            saveHof();
            if (sigOf() !== shownSig || tabNow === 'chat') paint();      // 같으면 다시 그리지 않음 (깜빡임 없음 · 채팅 탭은 목록이 알아서 비교)
          } catch (e) {
            console.warn('rank', e); if (!Lf || !Lf.alive) return;
            if (shownSig) return;      // 지난번 목록을 보여 주는 중이면 그대로
            list.innerHTML = '<li class="rk-err"><button type="button" class="rk-retry" aria-label="Try again">↻</button></li>';
            list.querySelector('.rk-retry').addEventListener('click', () => { Sound.tap(); Shell.go(Board); });
          }
        })();
      },
      unmount() { if (Lf) Lf.end(); Lf = null; if (chatOff) { chatOff(); chatOff = null; } },
    };
    /* ── 방문하기: 그 사람의 방(벽지·바닥·가구) 크게 + 지금 펫 · 오른쪽 둥근 단추 Album · Collection ── */
    const dS = (y) => Math.max(0.9, Math.min(1.04, 0.95 + (y - 0.64) * 0.22));      // 방과 같은 원근
    const capPic = (b) => `background-image:url(grad/c-${b}.webp);background-size:500% 500%;background-position:0% 100%`;      // 졸업 사진 (학사모)
    function furnHTML(S2, sp, feet) {
      let back = '', front = '', rug = '';
      try {
        const SL = HOME_SLOTS[sp] || {};
        HomeCore.placed(S2, sp).forEach(([id, slot]) => {
          const g = SL[slot], it = FURN[id]; if (!g || !it) return;
          if (g.k === 'cab' && typeof Cabinet !== 'undefined') {      // 295단계: 진열장은 다른 가구보다 뒤 (전시품과 함께)
            const P0 = HomeCore.posOf(S2, id), cx = Math.max(it.w / 2 + 0.005, Math.min(1 - it.w / 2 - 0.005, P0 ? P0[0] : g.x));
            back = `<div class="f-item f-cab img" style="left:${(cx * 100).toFixed(2)}%;top:${(g.y * 100).toFixed(2)}%;width:${(it.w * 100).toFixed(2)}%;z-index:0">${Cabinet.inner(it, HomeCore.shelf(S2, id))}</div>` + back; return;
          }
          const P = HomeCore.posOf(S2, id), deep = g.k === 'back' || g.k === 'floor' || g.k === 'dish', gy = P ? P[1] : g.y, gx0 = P ? P[0] : g.x;
          const w = it.w * (P && deep ? dS(gy) : (g.s || 1)), gx = g.k === 'sill' ? g.x : g.k === 'wall' && !P ? g.x : Math.max(w / 2 + (g.k === 'rug' ? -0.1 : 0.005), Math.min(1 - w / 2 - (g.k === 'rug' ? -0.1 : 0.005), gx0));
          const lit = it.line === 'lamp' && HomeCore.isOn(S2, id);
          let st = `left:${(gx * 100).toFixed(2)}%;top:${(gy * 100).toFixed(2)}%;width:${(w * 100).toFixed(2)}%;z-index:${g.k === 'wall' || g.k === 'sill' ? 1 : Math.round(gy * 100)}`;
          if (it.line === 'lamp') { const Lp = (it.img && typeof LAMP_LIGHT !== 'undefined' && LAMP_LIGHT[it.img]) || [0.5, 0.2, 0.42]; st += `;--lx:${Lp[0] * 100}%;--ly:${Lp[1] * 100}%;--lr:${Lp[2]}`; }
          const el = `<div class="f-item f-${g.k}${slot === 'dish' ? ' f-dish' : ''}${slot === 'bottle' ? ' f-bottle' : ''}${it.img ? ' img' : ''}${lit ? ' lit' : ''}${it.jewelTheme ? ' vs-jb' : ''}" data-id="${id}" style="${st}"${it.jewelTheme ? ' role="button" aria-label="Open jewel box"' : ''}>${furnSVG(it)}</div>`;      // 298: 보석함은 눌러서 열어 봄
          if (g.k === 'rug') rug += el; else if (deep && gy > feet + 0.02) front += el; else back += el;
        });
      } catch (e) { /* 무시 */ }
      return { rug, back, front };
    }
    function collection(r) {
      const gl = (r.album && Array.isArray(r.album.grads)) ? r.album.grads : [];
      const el = h('div', 'pm vs-col'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Collection');
      el.innerHTML = `<div class="pm-card"><button class="pm-x" type="button" aria-label="Close">×</button><div class="vs-colh">${Grad.icon(0)}<b>${gl.length}</b></div>
        ${gl.length ? `<div class="vs-grid">${gl.map((g) => `<div class="vs-gp">${Grad.photo(g, 'vs-gpic', '', capPic)}<b>${rEsc(g.name || '')}</b></div>`).join('')}</div>` : `<p class="vs-none">🎓 0</p>`}</div>`;
      const bye = () => el.remove();
      el.addEventListener('click', (e) => { if (e.target === el) bye(); });
      el.querySelector('.pm-x').addEventListener('click', () => { Sound.tap(); bye(); });
      document.body.appendChild(el);
    }
    /* 방 안의 펫: 내 방과 똑같은 그림·크기 (청년 = 펫 시트 칸, 아기 = 아기 시트) */
    function roomPet(p, feet) {
      if (!p || !p.breed) return '';
      const bottom = `bottom:${((1 - feet) * 100).toFixed(2)}%`;
      try {
        const id = petId(p.breed), FR = frameOf(id, true); PetSheet.ensureCSS();
        if (p.k && /@y$/.test(p.k)) return `<div class="vs-dog svg" style="${bottom}">${petFig(p, 'vs-fig')}</div>`;      // 기타 동물 청년 그림
        const baby = !!p.k && typeof Baby !== 'undefined' && Baby.has(breedOf(p.breed));
        const inner = baby ? `<span class="pet-spr big baby" style="${Baby.roomStyle(id, FR, 0)}"></span>` : `<span class="pet-spr big" data-sheet="${id}" style="${sprStyle(id, 'happy', FR)}"></span>`;
        return `<div class="rm-dog vs-dog${baby ? ' baby' : ''}" style="${bottom};aspect-ratio:${FR[2]}/${FR[3]}"><div class="pet-body">${inner}</div></div>`;
      } catch (e) { return `<div class="vs-dog svg" style="${bottom}">${petFig(p, 'vs-fig')}</div>`; }
    }
    let visitOff = null;
    const vlOK = (vl) => !!(vl && Array.isArray(vl.h) && vl.h.some((a) => Array.isArray(a) && isFinite(a[0]) && isFinite(a[1])));      // 친구 마을 자료가 있는지
    const Visit = {
      id: 'visit',
      mount(v, r) {
        r = r || {}; const lv = lvOf(r.xp), p = r.pet || null, room = r.room || {}, cards = (r.album && Array.isArray(r.album.cards)) ? r.album.cards : [];
        const breed = p ? breedOf(p.breed) : 'maltese';
        let sp = room.sp || 'dog'; try { if (!room.sp) sp = spOf(breed).id; } catch (e) { sp = 'dog'; }
        const RMv = roomOf(breed), feet = RMv && RMv.feet ? RMv.feet : 0.94;
        Shell.title(''); Shell.back(() => (r.home ? Shell.go(Room, {}) : Shell.go(Board, { tab: r.back || 'all' }))); Sound.song('calm');      // 262단계: 내 방 알림 카드의 Visit으로 왔으면 내 방으로
        v.classList.remove('scroll');
        const it = (id, kind) => (typeof DECO !== 'undefined' ? (DECO[id] || DECO[kind + '-default']) : null);
        const W0 = it(room.wall, 'wall'), F0 = it(room.floor, 'floor');
        const F = furnHTML({ home: { [sp]: { created: 1, items: room.items || {} } } }, sp, feet);
        const gN = (r.album && Array.isArray(r.album.grads)) ? r.album.grads.length : (r.grads || 0);
        const gradList = (r.album && Array.isArray(r.album.grads)) ? r.album.grads.filter((g) => g && g.breed) : [];
        const isFr = () => typeof Friends !== 'undefined' && !!r && !r.me && !!r.user_id && Friends.rel(r.user_id) === 'friend';      // 12.77.12: 감자 파는 두더지 아저씨는 친구 요청 + 수락이 된 친구 방에서만
        const sec = h('section', 'room pr full vs-room');
        sec.innerHTML = `<div class="pr-room${W0 && W0.id === 'wall-default' ? ' drafty' : ''}"${W0 ? ` data-wall="${W0.theme}"` : ''}${F0 ? ` data-floor="${F0.theme}"` : ''}>
            <div class="pr-wall${W0 && W0.sheet ? ' tiled' : ''}"${W0 ? ` style="background-image:url(${decoImg(W0, sp)})"` : ''}>${W0 && W0.id === 'wall-default' ? DRAFT_HOLE : ''}</div><div class="pr-floorl${F0 && F0.sheet ? ' tiled' : ''}"${F0 ? ` style="background-image:url(${decoImg(F0, sp)})"` : ''}></div>
            <div class="rm-stage pr-stage" data-room="${sp}">${sp === 'cat' ? `<div class="pr-win">${WIN_SVG}</div>` : ''}
              <div class="pr-doors" aria-hidden="true"><div class="rm-ent front">${DOOR_FRONT}</div><div class="rm-ent bath">${DOOR_BATH}</div></div>${Grad.wallHTML()}
              <div class="pr-rug">${F.rug}</div><div class="pr-furn">${F.back}</div>
              ${roomPet(p, feet)}${(() => { const o = Pet.outNow && Pet.outNow(); if (!o || o.host !== r.user_id || !Pet.S.dog) return ''; const D = Pet.S.dog; let k = ''; try { k = Baby.key(D.breed); } catch (e) { k = ''; } const mp = roomPet({ breed: D.breed, name: D.name, k }, feet); return mp.replace('class="rm-dog vs-dog', 'class="rm-dog vs-dog vs-mine').replace('class="vs-dog svg', 'class="vs-dog svg vs-mine'); })()}
              <div class="pr-furn pr-furnf">${F.front}</div>
            </div>
            <div class="vs-tag">${paw(lv, 'md')}<span><b>${rEsc(r.nick || 'Player')}</b><small>Lv.${lv} ${nameOf(lv)} · ${fmt(r.xp)} XP</small>${room.coins != null ? `<small class="vs-coin">${coinIc()}<em>${fmt(room.coins)}</em></small>` : ''}</span></div>
            <div class="vs-side">
              <button class="study-cta vs-btn" type="button" data-k="album" aria-label="Album"><span class="sc-ic">${ALBUM_IC}${cards.length ? `<i class="vs-badge">${cards.length}</i>` : ''}</span></button>
              <button class="study-cta vs-btn" type="button" data-k="col" aria-label="Classroom"><span class="sc-ic">${Grad.icon(0)}${gN ? `<i class="vs-badge">${gN}</i>` : ''}</span></button>
              ${room.pk && typeof Picnic !== 'undefined' ? `<button class="study-cta vs-btn" type="button" data-k="pk" aria-label="Picnic">${Picnic.iconHTML()}</button>` : ''}
              ${vlOK(room.vl) && typeof VillageMap !== 'undefined' ? `<button class="study-cta vs-btn" type="button" data-k="vl" aria-label="Village"><span class="sc-ic"><img class="vl-ic" src="assets/village/map/map-icon.png" alt="" draggable="false"></span></button>` : ''}
              ${typeof FarmTrade !== 'undefined' ? `<button class="study-cta vs-btn" type="button" data-k="mole"${isFr() ? '' : ' style="display:none"'} aria-label="Potato market"><span class="sc-ic"><img class="mo-ic" src="assets/farm/shop/mole_greet.png" alt="" draggable="false"></span></button>` : ''}
              <span class="vs-fr">${typeof Friends !== 'undefined' ? Friends.sideHTML(r) : ''}</span>
            </div>
          </div>`;
        v.appendChild(sec);
        /* 내 방과 같은 자리·크기: 벽과 바닥이 만나는 높이 → 가구 칸 → 펫 키 (Room의 fit과 같은 셈) */
        const fit = () => {
          const R0 = sec.querySelector('.pr-room'); if (!R0 || !R0.isConnected) return;
          const rb = R0.getBoundingClientRect(), W = rb.width, H = rb.height; if (!W || !H) return;
          const top = app.querySelector('.top'), hb = top ? Math.max(0, top.getBoundingClientRect().bottom - rb.top) : 60;
          R0.style.setProperty('--hud', Math.round(hb + 6) + 'px');
          const barTop = H - 84, Y0 = Math.round(Math.max(hb + 150, Math.min(H * 0.52, barTop - 170)));
          sec.querySelector('.pr-wall').style.height = Y0 + 'px'; sec.querySelector('.pr-floorl').style.top = Y0 + 'px';
          const h0 = 0.56, feetY = Y0 + Math.min(H * 0.2, (barTop - Y0) * 0.62), Hs = (feetY - Y0) / (feet - h0), st = Y0 - h0 * Hs;
          const stg = sec.querySelector('.pr-stage'); stg.style.top = Math.round(st) + 'px'; stg.style.height = Math.round(Hs) + 'px';
          oldRoomFit(R0, { W, Y0, st, Hs });      // 229단계: 낡은 방이면 창턱 장식·바람을 벽 그림에 맞춤
          if (Grad.visitWall) Grad.visitWall({ room: R0, stage: stg }, gradList, room.gp || '');      // 친구가 졸업시킨 펫의 졸업 액자 (친구가 옮겨 둔 자리 · 없으면 빈 벽 자리)
          const dg = sec.querySelector('.vs-dog:not(.vs-mine)'); if (!dg) return;
          const size = 1, petH = 0.48, room2 = st + feet * Hs - hb - 100;
          dg.style.height = Math.round(Math.max(34, Math.min(petH * size * W * 0.9 * 0.8 * ROOM_S, room2))) + 'px';
          /* 12.77.12: 친구 펫이 보석함·밥그릇 위에 겹쳐 서지 않게 — 바닥에 놓인 물건과 안 겹치는 가장 가운데 가까운 자리로 */
          try {
            const sr = stg.getBoundingClientRect(), pr = dg.getBoundingClientRect();
            if (sr.width > 0 && pr.width > 0) {
              const pw = pr.width / sr.width, hw = pw * 0.5, mg = 0.02;
              const blk = [...sec.querySelectorAll('.pr-furn .f-item.f-floor, .pr-furn .f-item.f-dish, .pr-furn .f-item.f-bottle')].map((e) => e.getBoundingClientRect())
                .filter((b) => b.width > 0 && b.bottom > pr.top + pr.height * 0.35 && b.top < pr.bottom)
                .map((b) => [(b.left - sr.left) / sr.width, (b.right - sr.left) / sr.width]);
              const lo = hw + mg, hi = 1 - hw - mg, cost = (x) => blk.reduce((t, [l, r2]) => t + Math.max(0, Math.min(x + hw, r2) - Math.max(x - hw, l)), 0);
              let best = Math.max(lo, Math.min(hi, 0.5)), bc = cost(best);
              for (let d = 0.01; d <= 0.5 && bc > 0; d += 0.01) for (const x of [0.5 - d, 0.5 + d]) { if (x < lo || x > hi) continue; const c = cost(x); if (c < bc - 1e-6) { bc = c; best = x; if (!c) break; } }
              dg.style.left = (best * 100).toFixed(2) + '%';
            }
          } catch (e) { /* 무시 */ }
          const mn = sec.querySelector('.vs-mine'); if (mn) { const D = Pet.S && Pet.S.dog, s2 = 1; mn.style.height = Math.round(Math.max(34, Math.min(petH * s2 * W * 0.9 * 0.8 * ROOM_S, room2))) + 'px'; }
          sec.querySelectorAll('.vs-guest').forEach((g) => { const b = g.dataset.breed, s3 = 1; g.style.height = Math.round(Math.max(34, Math.min(petH * s3 * W * 0.9 * 0.8 * ROOM_S, room2))) + 'px'; });
        };
        fit(); requestAnimationFrame(fit); const t1 = setTimeout(fit, 350); window.addEventListener('resize', fit);
        { const theme = (k) => { const ids = DecoCore.doorIds(), v = room.doors && room.doors[k]; return typeof v === 'string' && ids.includes(v) ? v : (W0 && ids.includes(W0.theme) ? W0.theme : 'basic'); }, paintDoors = () => { ['front', 'bath'].forEach((k) => { const b = sec.querySelector('.rm-ent.' + k); if (b) DoorArt.paint(b, k, theme(k)); }); }; paintDoors(); DoorArt.manifest().then(paintDoors, () => { /* 못 읽으면 처음 SVG 문 그대로 */ }); }      // 친구 방의 두 문: 친구가 고른 테마 (안 골랐으면 벽지를 따라감) · 그림이 풀리기 전엔 SVG
        { const gw = sec.querySelector('.pr-grads'); if (gw) gw.addEventListener('click', () => { const cb = sec.querySelector('[data-k="col"]'); if (cb) cb.click(); }); }      // 졸업 액자를 누르면 그 친구의 강의실
        let ro = null; try { ro = new ResizeObserver(() => fit()); ro.observe(sec.querySelector('.pr-room')); const tp = app.querySelector('.top'); if (tp) ro.observe(tp); } catch (e) { ro = null; }
        visitOff = () => { clearTimeout(t1); window.removeEventListener('resize', fit); if (ro) ro.disconnect(); };
        const bark = (el, breed) => el.addEventListener('click', (e) => { if (!PetTouch.hit(PetTouch.visualOf(el))?.(e.clientX, e.clientY)) return; e.stopPropagation(); try { if (breed && typeof Voice !== 'undefined') { Sound.unlock && Sound.unlock(); Voice.bark(breed); } } catch (err) { /* 무시 */ } el.classList.remove('bop'); void el.offsetWidth; el.classList.add('bop'); });
        const dog = sec.querySelector('.vs-dog:not(.vs-mine)'); if (dog) { bark(dog, p && p.breed); patWire(dog, r); }
        const mine = sec.querySelector('.vs-mine'); if (mine && Pet.S && Pet.S.dog) bark(mine, Pet.S.dog.breed);      // 262단계: 친구 방에 놀러 가 있는 내 펫도 누르면 짖음
        sec.querySelector('[data-k="album"]').addEventListener('click', () => {
          Sound.tap();
          Shell.go(Album.Screen, { S: { album: { v: 1, cards: cards.slice() }, dog: p ? { breed: p.breed, name: p.name || r.nick } : null }, back: () => Shell.go(Visit, r) });
        });
        sec.querySelector('[data-k="col"]').addEventListener('click', () => {      // 298단계: 학사모 → 그 친구가 졸업시킨 펫들이 앉은 서울 강의실 (없으면 0)
          Sound.tap(); const gl = (r.album && Array.isArray(r.album.grads)) ? r.album.grads.filter((g) => g && g.breed) : [];
          if (!Grad.Campus) { collection(r); return; }      /* 300: 졸업생이 없어도 강의실 (빈 교실) */
          Shell.go(Grad.Campus, { list: gl.map((g, i) => ({ gid: 'f' + i + ':' + (g.t || 0) + ':' + (g.name || ''), seat: i, breed: g.breed, name: g.name || '', color: g.color, outfit: g.outfit || '' })), back: () => Shell.go(Visit, r) });
        });
        { const vb = sec.querySelector('[data-k="vl"]'); if (vb) vb.addEventListener('click', () => { Sound.tap(); Shell.go(VillageMap.Friend, { nick: r.nick, pet: p, vl: room.vl, back: () => Shell.go(Visit, r) }); }); }      // 친구 마을 구경
        { const mb = sec.querySelector('[data-k="mole"]'); if (mb) mb.addEventListener('click', () => { if (!isFr()) return; Sound.tap(); FarmTrade.open({ from: mb }); }); }      // 친구 방의 두더지 아저씨: 내 감자를 파는 창 (시세·한도는 내 계정 그대로)
        { const pk = sec.querySelector('[data-k="pk"]'); if (pk) pk.addEventListener('click', () => { Sound.tap(); Picnic.viewFriend(room.pk, () => Shell.go(Visit, r)); }); }      // 298단계: 친구가 꾸민 마당·바닷가·캠핑장
        sec.querySelectorAll('.vs-jb').forEach((jb) => jb.addEventListener('click', (e) => {      // 298단계: 친구의 보석함 — 친구 레벨만큼 모은 보석을 구경 (내 기록은 그대로)
          e.stopPropagation(); if (!window.LingoPetPawBox || window.LingoPetPawBox.isOpen()) return; const it = FURN[jb.dataset.id]; if (!it) return;
          window.LingoPetPawBox.open({ theme: it.jewelTheme, tiers: RANK_TIERS, level: lv, trigger: jb, click: (o) => { try { Sound.click(o); } catch (er) { /* 무시 */ } } });
        }));
        /* 262단계: 이 방에 놀러 와 있는 친구 펫 — 주인·손님이 아닌 사람이 구경해도 보임 (방 하나에 주인 펫 포함 3마리) */
        if (typeof Cloud !== 'undefined' && Cloud.roomGuests && r.user_id) Cloud.roomGuests(r.user_id).then((list) => {
          if (!sec.isConnected || !Array.isArray(list)) return;
          const me = Cloud.user && Cloud.user.id, stg = sec.querySelector('.pr-stage'), front = sec.querySelector('.pr-furnf');
          const slots = sec.querySelector('.vs-mine') ? ['78%'] : ['24%', '78%'];
          list.filter((g) => g && g.pet && g.pet.breed && g.owner !== me).slice(0, slots.length).forEach((g, i) => {
            const box = document.createElement('div'); box.innerHTML = roomPet(g.pet, feet); const el = box.firstElementChild; if (!el) return;
            el.classList.add('vs-guest'); el.style.left = slots[i]; el.dataset.breed = g.pet.breed;
            el.appendChild(h('span', 'fg-tag', `<b>${rEsc(g.pet.name || '')}</b><small>🏠 ${rEsc(g.owner_nick || '')}</small>`));
            stg.insertBefore(el, front);
            const ends = Date.parse(g.ends_at) || 0, gone = setInterval(() => { if (!el.isConnected) { clearInterval(gone); return; } if (Date.now() > ends) { clearInterval(gone); el.remove(); } }, 15000);
            bark(el, g.pet.breed);
          });
          fit();
        }).catch(() => {});
        if (typeof Friends !== 'undefined') {      // 226단계: ＋ Friend · Accept · Send
          const slot = sec.querySelector('.vs-fr'), redraw = () => { slot.innerHTML = Friends.sideHTML(r); Friends.wireSide(sec, r, redraw); const mo = sec.querySelector('[data-k="mole"]'); if (mo) mo.style.display = isFr() ? '' : 'none'; };
          Friends.wireSide(sec, r, redraw);
          if (Friends.signed()) Friends.load().then(() => { if (sec.isConnected) redraw(); }).catch(() => {});
        }
      },
      unmount() { document.querySelectorAll('.vs-col').forEach((n) => n.remove()); if (visitOff) { visitOff(); visitOff = null; } },
    };
    /* 298단계: 친구 펫 쓰다듬기 — 펫 위를 문지르면(또는 톡) 하트 + 그 펫 애정도 +5 (친구만 · 한 사람이 하루 4번까지 · 친구가 앱을 열면 반영) */
    /* 300단계: 친구 펫 쓰다듬기 = 내 펫처럼 문지르기 (손바닥이 손가락을 따라오고 펫이 꼼지락 · 손바닥 고리가 차면 +5 애정 → 친구 펫에게, 하루 4번 · 톡 누르기는 짖기만) */
    function patWire(el, r) {
      if (!r || !r.user_id || r.me || typeof Cloud === 'undefined' || !Cloud.patPet) return;
      const visual = PetTouch.visualOf(el);
      if (!visual) return;
      PetTouch.hit(visual);
      const stage = el.closest('.pr-stage') || el.parentNode, pm = h('span', 'pr-palm vs-palm', `${IC.pet}<i class="ph">${IC.love}</i>`); stage.appendChild(pm);
      const NEED = 8, hop = el.querySelector('.pet-body') || el.firstElementChild || el; let pd = null, strokes = 0, busy = false, done = false, rustle = 0, wt = 0;
      el.style.touchAction = 'none';
      const heart = (txt) => { const hb = h('i', 'vs-pat', `${typeof Friends !== 'undefined' ? Friends.IC.heart : '♥'}${txt ? `<b>${txt}</b>` : ''}`); el.appendChild(hb); setTimeout(() => hb.remove(), 1100); };
      const palm = (e, rub) => {
        if (!e) { pm.classList.remove('on', 'rub'); return; }
        const s = stage.getBoundingClientRect(), off = e.pointerType === 'touch' ? [-30, -40] : [6, 4];
        pm.style.left = (e.clientX - s.left + off[0]) + 'px'; pm.style.top = (e.clientY - s.top + off[1]) + 'px';
        pm.classList.add('on'); pm.classList.toggle('rub', !!rub); pm.style.setProperty('--p', String(done ? 1 : Math.min(1, strokes / NEED)));
      };
      const wiggle = () => { hop.classList.add('wiggle'); clearTimeout(wt); wt = setTimeout(() => hop.classList.remove('wiggle'), 400); };
      let capT = -1e9, capM = null, capH = 0;      // 오늘 한도: 내 방과 같은 알림 모양(아래쪽 알약) · 같은 문구 · 계속 문지르면 8초 뒤에 다시 한 번만
      const capNote = () => {
        const t = performance.now(); if (t - capT < 8000) return; capT = t;
        const host = stage.closest('.pr-room') || stage; if (!capM || !capM.isConnected) { capM = h('p', 'pr-msg'); capM.setAttribute('role', 'status'); host.appendChild(capM); }
        capM.textContent = 'Pet me again tomorrow.'; void capM.offsetWidth; capM.classList.add('show'); clearTimeout(capH); capH = setTimeout(() => { if (capM) capM.classList.remove('show'); }, 3200);
      };
      const pat = async () => {
        if (busy || done) return; busy = true;
        try {
          const n = await (typeof window.__patStub === 'function' ? window.__patStub : Cloud.patPet)(r.user_id);
          if (n > 0) { heart('+5'); setTimeout(() => heart(''), 160); setTimeout(() => heart(''), 320); try { Sound.success ? Sound.success() : Sound.pop(); } catch (er) { /* 무시 */ } }
          else if (n === -2) { done = true; el.classList.add('vs-patfull'); setTimeout(capNote, 900); }      // 오늘 이 친구 펫은 다 쓰다듬음
        } catch (er) { /* 무시 */ }
        setTimeout(() => { busy = false; }, 900);
      };
      let hT = 0; const stroke = () => { if (done) { capNote(); return; } strokes++; if (performance.now() - hT > 380) { hT = performance.now(); heart(''); } if (strokes >= NEED) { strokes = 0; pat(); } };
      const petLayer = e => el.contains(e.target) || e.target === stage;
      stage.addEventListener('pointerdown', e => {
        if (pd || !petLayer(e) || (e.pointerType === 'mouse' && e.button !== 0) || !PetTouch.hit(visual)?.(e.clientX, e.clientY)) return;
        pd = { id: e.pointerId, x: e.clientX, y: e.clientY, dir: '', ext: 0, inside: true };
        try { el.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ }
        palm(e, true);
      });
      stage.addEventListener('pointermove', (e) => {
        if (pd && e.pointerId !== pd.id) return;
        const hit = PetTouch.hit(visual), inside = petLayer(e) && !!hit?.(e.clientX, e.clientY);
        if (!pd) { if (e.pointerType === 'mouse') palm(inside ? e : null, false); return; }
        if (!inside || !pd.inside || !PetTouch.path(hit, pd.x, pd.y, e.clientX, e.clientY)) {
          if (pd.ext >= 12) stroke();
          pd.x = e.clientX; pd.y = e.clientY; pd.dir = ''; pd.ext = 0; pd.inside = inside;
          palm(inside ? e : null, inside);
          return;
        }
        const dx = e.clientX - pd.x, dy = e.clientY - pd.y; palm(e, true); if (Math.hypot(dx, dy) < 2.5) return;
        pd.x = e.clientX; pd.y = e.clientY;
        const d = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u');      // 한쪽으로 쓸고 방향이 바뀌면 한 번
        if (d !== pd.dir) { if (pd.ext >= 12) stroke(); pd.dir = d; pd.ext = 0; }
        pd.ext += Math.hypot(dx, dy); wiggle();
        if (performance.now() - rustle > 900) { rustle = performance.now(); try { Sound.clip('rustle', { gain: 0.3, rate: 1 + Math.random() * 0.1 }); } catch (er) { /* 무시 */ } }
      });
      const up = (e) => { if (!pd || e.pointerId !== pd.id) return; if (pd.ext >= 12) stroke(); pd = null; palm(e.pointerType === 'mouse' && petLayer(e) && PetTouch.hit(visual)?.(e.clientX, e.clientY) ? e : null, false); };
      stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
      stage.addEventListener('pointerleave', () => { if (!pd) palm(null); });
    }
    window.__rank = { lvOf, nameOf, mine, STEP, visit: (r) => Shell.go(Visit, r) };      // 확인용
    return { lvOf, nameOf, paw, laurel, mine, btnHTML, paintBtn, Board, Visit, STEP, MAX, petFig, roomPet };
  })();
