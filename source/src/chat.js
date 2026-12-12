  /* ═════════ 305단계: 친구 1:1 채팅 ═════════
     · 친구(수락까지 끝난 사이)끼리만. 명예의 전당 Friends 줄의 말풍선 → 그 친구와의 방 (같은 친구는 늘 같은 방) · Chats 탭 = 최근 대화순 목록
     · 서버: chat_private 표 + public 함수 chat_open · chat_list · chat_fetch · chat_sync · chat_send · chat_react · chat_read · chat_bell
       (조회·전송·반응·사진·음성 열기 모두 서버가 '친구 + 그 방 사람'인지 확인. 친구를 끊으면 막히고 기록은 남음)
     · 실시간: Realtime Broadcast로 '새 글 있음 / 입력 중' 신호만 보냄 (내용은 싣지 않음) → 받은 쪽이 chat_sync로 가져옴. 신호를 놓쳐도 5초마다 확인
     · 전송: 기기에서 만든 번호(client id)로 보냄 → 다시 보내도 서버에는 한 번만 올라감
     · 사진·음성: 비공개 저장소 'chat' (<방>/<보낸 사람>/<번호>) → 볼 때마다 잠깐 쓰는 주소를 받아서 엶
     · 이모티콘: 내 펫의 표정·동작 그림 (받는 쪽은 보낸 사람의 펫으로 보임) */
  const Chat = (() => {
    const cEsc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const RX = [['smile', '😄'], ['angry', '😠'], ['cry', '😢'], ['heart', '❤️'], ['thumb', '👍'], ['check', '✅']], RXMAP = Object.fromEntries(RX);
    const sv = (d, o) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${(o && o.w) || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const IC = {
      bubble: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-5 0-9 3.3-9 7.5 0 2.3 1.2 4.3 3.1 5.7-.2 1.2-.8 2.4-1.7 3.4 1.900-.1 3.600-.800 4.900-1.800.9.200 1.800.300 2.700.300 5 0 9-3.400 9-7.600s-4-7.500-9-7.500z" fill="currentColor"/><circle cx="8" cy="11" r="1.2" fill="#fff"/><circle cx="12" cy="11" r="1.2" fill="#fff"/><circle cx="16" cy="11" r="1.2" fill="#fff"/></svg>',
      plus: sv('<path d="M12 5v14M5 12h14"/>', { w: 2.6 }),
      send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.300 21.500 12 3.400 3.700l1.800 6.800 8.300 1.500-8.300 1.500z" fill="currentColor"/></svg>',
      mic: sv('<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5.5 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>'),
      photo: sv('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="10" r="1.700" fill="currentColor" stroke="none"/><path d="m5 17 4.500-4.500 3.500 3.500 2.500-2.500L19 17"/>'),
      emo: sv('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.100" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.100" fill="currentColor" stroke="none"/><path d="M8 14.200c1 1.500 2.400 2.300 4 2.300s3-.8 4-2.300"/>'),
      reply: sv('<path d="M10 7 4.500 12 10 17"/><path d="M5 12h8.500c3.300 0 6 2.200 6 5.500"/>', { w: 2.4 }),
      bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200c-3.300 0-5.700 2.600-5.700 5.900v3.300L4.600 15.600c-.5.900.1 1.900 1.100 1.900h12.600c1 0 1.600-1 1.100-1.900l-1.700-3.200V9.100c0-3.300-2.400-5.900-5.700-5.900z" fill="#F5B301"/><path d="M9.800 19.200a2.300 2.300 0 0 0 4.400 0z" fill="#D99A00"/></svg>',
      bellOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.200c-3.300 0-5.700 2.600-5.700 5.900v3.300L4.600 15.600c-.5.900.1 1.900 1.100 1.900h12.600c1 0 1.600-1 1.100-1.900l-1.700-3.200V9.100c0-3.300-2.400-5.900-5.700-5.900z" fill="#B7BEC4"/><path d="M9.800 19.200a2.300 2.300 0 0 0 4.400 0z" fill="#9AA3AB"/><path d="M4 4l16 16" stroke="#fff" stroke-width="4.200" stroke-linecap="round"/><path d="M4 4l16 16" stroke="#8A939B" stroke-width="2.200" stroke-linecap="round"/></svg>',
      play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.200v13.600c0 .8.900 1.300 1.600.8l10-6.800c.6-.4.6-1.200 0-1.600l-10-6.800C8.900 3.900 8 4.400 8 5.200z" fill="currentColor"/></svg>',
      pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/><rect x="13.500" y="5" width="4.500" height="14" rx="1.500" fill="currentColor"/></svg>',
      x: sv('<path d="M6 6l12 12M18 6 6 18"/>', { w: 2.6 }),
      down: sv('<path d="M12 5v13M6 12.500l6 6 6-6"/>', { w: 2.6 }),
      retry: sv('<path d="M19.500 12a7.500 7.500 0 1 1-2.400-5.500"/><path d="M19.500 4.500v4.200h-4.200"/>', { w: 2.4 }),
      lock: sv('<rect x="5" y="10.500" width="14" height="9.500" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'),
      people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.500" cy="8.500" r="3.600" fill="currentColor"/><circle cx="16.200" cy="9.500" r="3" fill="currentColor" opacity=".6"/><path d="M2.500 20c.600-3.800 3-6 6-6s5.400 2.200 6 6z" fill="currentColor"/><path d="M13 20c.400-2.900 2-4.600 4.200-4.600s3.900 1.700 4.300 4.600z" fill="currentColor" opacity=".6"/></svg>',
      addp: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9.500" cy="8.500" r="3.800" fill="currentColor"/><path d="M2.500 20.500c.700-4 3.400-6.300 7-6.300s6.300 2.300 7 6.300z" fill="currentColor"/><path d="M19 4.500v6M16 7.500h6" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>',
      leave: sv('<path d="M14 4.500H7.500a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14"/><path d="M11 12h9.500M17 8.500l3.500 3.500-3.500 3.500"/>', { w: 2.3 }),
      check: sv('<path d="m5 12.500 4.500 4.500L19 7.500"/>', { w: 3 }),
    };
    /* 306단계: 단톡방(최대 6명) — 이름이 없으면 사람들 이름 · 알림 줄(만듦·초대·나감) */
    const MAXP = 6, nickOf = (p) => (p && p.nick) || 'Player';
    const groupTitle = (x) => (x && x.name) || ((x && x.people) || []).filter((p) => !p.left).map(nickOf).join(', ') || 'Group';
    const sysText = (m, nameOf) => { const by = nameOf(m.s), who = ((m.m && m.m.who) || []).map(nameOf).join(', '); return m.m.sys === 'leave' ? `${by} left` : `${by} invited ${who}`; };
    /* 이모티콘: 내 펫의 동작·표정 (m = 그림 이름 · t = 뜻 · kw = 입력창에서 찾는 말) */
    const STICKERS = [
      { m: 'hello', t: 'Hello!', kw: ['hello', 'hi', 'hey', '안녕', 'こんにちは', '你好'] },
      { m: 'smile', t: 'Good!', kw: ['good', 'great', 'nice', 'okay', 'ok', 'yes', '좋아', '굿', 'いいね', '好的'] },
      { m: 'walk', t: 'Goodbye!', kw: ['goodbye', 'good bye', 'bye', 'see you', '잘 가', '잘가', '안녕히', 'バイバイ', 'さようなら', '再见', '拜拜'] },
      { m: 'dream', t: 'Good night', kw: ['good night', 'goodnight', 'night', 'sleep', '잘 자', '잘자', '굿나잇', 'おやすみ', '晚安'] },
      { m: 'love', t: 'Love you', kw: ['love', 'heart', 'like you', '사랑', '좋아해', '大好き', '好き', '爱', '喜欢'] },
      { m: 'win', t: 'Yay!', kw: ['yay', 'win', 'congrats', 'congratulations', 'hooray', '축하', '야호', 'やった', 'おめでとう', '恭喜'] },
      { m: 'jump', t: 'Let’s go!', kw: ["let's go", 'lets go', 'go', 'come on', '가자', '고고', '行こう', '走吧'] },
      { m: 'muscle', t: 'Fighting!', kw: ['fighting', 'you can do it', 'cheer up', 'strong', '파이팅', '화이팅', '힘내', 'がんばって', 'ファイト', '加油'] },
      { m: 'curious', t: 'Huh?', kw: ['huh', 'what', 'why', 'really', '뭐', '왜', '진짜', 'なに', '本当', '什么', '为什么'] },
      { m: 'snack', t: 'Yum!', kw: ['yum', 'yummy', 'delicious', 'eat', 'food', '맛있', '냠냠', '밥 먹', 'おいしい', '好吃'] },
      { m: 'bubble', t: 'Bath time', kw: ['bath', 'shower', 'wash', '목욕', '샤워', 'お風呂', '洗澡'] },
      { m: 'towel', t: 'So fresh', kw: ['fresh', 'clean', 'all done', '개운', 'さっぱり'] },
      { m: 'sad', t: 'Sorry…', kw: ['sorry', 'sad', 'miss you', '미안', '슬퍼', '보고 싶', 'ごめん', '悲しい', '对不起'], face: 'lonely' },
      { m: 'hungry', t: 'I’m hungry', kw: ['hungry', 'starving', '배고파', 'お腹すいた', '饿'], face: 'hungry' },
      { m: 'thirsty', t: 'Thirsty', kw: ['thirsty', 'water', 'drink', '목말라', '喉かわいた', '渴'], face: 'thirsty' },
      { m: 'oops', t: 'Oops!', kw: ['oops', 'oh no', 'mess', '앗', '헉', 'しまった', '哎呀'], face: 'dirty' },
    ];
    const STK = Object.fromEntries(STICKERS.map((s) => [s.m, s]));
    const api = () => window.__chatApi || (typeof Cloud !== 'undefined' && Cloud.chat) || null;
    const signed = () => !!window.__chatApi || (typeof Cloud !== 'undefined' && Cloud.on() && !!Cloud.user);
    const myId = () => (window.__chatApi ? window.__chatApi.me() : (typeof Cloud !== 'undefined' && Cloud.user ? Cloud.user.id : ''));
    const uuid = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));
    const dayKey = (t) => { const d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
    const timeTx = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const dayTx = (t) => { const d = new Date(t), n = new Date(), y = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 1);
      return dayKey(d) === dayKey(n) ? 'Today' : dayKey(d) === dayKey(y) ? 'Yesterday' : d.toLocaleDateString('en-US', Object.assign({ month: 'short', day: 'numeric' }, d.getFullYear() === n.getFullYear() ? {} : { year: 'numeric' })); };
    const listTime = (t) => (dayKey(t) === dayKey(Date.now()) ? timeTx(t) : new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    const durTx = (s) => { const n = Math.max(0, Math.round(s || 0)); return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); };
    const tint = (p) => { try { const B = p && p.breed && BREEDS[breedOf(p.breed)]; return (B && B.tint) || '#FFF4E2'; } catch (e) { return '#FFF4E2'; } };
    /* 펫 그림 (남의 펫: 아기면 아기 그림, 아니면 청년 그림) — 표정을 골라서 */
    function fig(p, e, cls) {
      if (!p || !p.breed) return '';
      try { if (p.k && typeof Baby !== 'undefined' && Baby.has(breedOf(p.breed))) return Baby.svg(p.breed, e || 'happy', cls || '', '', p.k); return dogSVG(p.breed, (e || 'happy') + ' ' + (cls || ''), '', true); } catch (er) { return ''; }
    }
    const myPet = () => { const D = Pet.S && Pet.S.dog; if (!D) return null; let k = ''; try { k = typeof Baby !== 'undefined' ? Baby.key(D.breed) : ''; } catch (e) { k = ''; } return { breed: D.breed, k: k || '' }; };
    /* 이모티콘 그림: 표정(face)이면 표정 칸, 아니면 앨범 카드와 같은 동작 칸 */
    function stickerArt(meta) {
      const s = STK[meta && meta.m], p = { breed: meta && meta.breed, k: meta && meta.k };
      if (!p.breed) return '';
      try {
        if (s && s.face) return `<span class="ch-st-fig">${fig(p, s.face, '')}</span>`;
        return Album.artOf({ breed: p.breed, k: p.k || '', m: s ? s.m : 'smile' }) || `<span class="ch-st-fig">${fig(p, 'happy', '')}</span>`;
      } catch (e) { return ''; }
    }
    const stickerHTML = (meta, cap) => { const s = STK[meta && meta.m]; return `<span class="ch-st"><span class="ch-st-art">${stickerArt(meta)}</span>${cap === false ? '' : `<b>${cEsc(s ? s.t : '')}</b>`}</span>`; };
    const preview = (m, mine, nameOf) => { if (!m) return ''; if (m.m && m.m.sys) return cEsc(sysText(m, nameOf || (() => 'Player'))); const who = mine ? '<i class="ch-pv-me">You:</i> ' : nameOf ? `<i class="ch-pv-me">${cEsc(nameOf(m.s))}:</i> ` : '';
      if (m.k === 'photo') return who + `<i class="ch-pv-ic">${IC.photo}</i>Photo`; if (m.k === 'voice') return who + `<i class="ch-pv-ic">${IC.mic}</i>Voice`;
      if (m.k === 'sticker') return who + cEsc((STK[m.m && m.m.m] || {}).t || m.b || 'Sticker'); return who + cEsc(m.b || ''); };
    /* 입력한 말에 맞는 이모티콘 (good → Good! · Goodbye! · Good night) */
    function suggest(text) {
      const q = String(text || '').toLowerCase().replace(/\s+/g, ' ').trim(); if (!q) return [];
      const words = q.split(' '), tails = [words.slice(-1)[0], words.slice(-2).join(' '), words.slice(-3).join(' ')].filter((t, i, a) => t && a.indexOf(t) === i);
      const cjk = (t) => /[぀-ヿ㐀-鿿가-힯]/.test(t);
      const hit = (kw) => tails.some((t) => (cjk(t) ? (t.length >= 1 && (kw.startsWith(t) || t.endsWith(kw))) : (t.length >= 2 && (kw.startsWith(t) || kw.split(' ').some((w) => w === t)))));
      return STICKERS.filter((s) => s.kw.some(hit)).slice(0, 6);
    }

    /* ── 새 메시지 수 (내 화면에만): 방 단추·탭의 빨간 숫자 ── */
    let UN = 0, unAt = 0, userCh = null, userChFor = '';
    const badgeEls = () => document.querySelectorAll('.ch-un[data-total]');
    function paintBadges() { badgeEls().forEach((b) => { const n = UN + (Number(b.dataset.plus) || 0); b.hidden = !n; b.textContent = n > 99 ? '99+' : String(n); }); }      // 307단계: plus = 받은 친구 신청 (Chats 탭)
    const listeners = new Set();
    async function refreshUnread(force) {
      if (!signed() || !api()) { UN = 0; paintBadges(); return 0; }
      if (!force && Date.now() - unAt < 4000) return UN;
      unAt = Date.now();
      try { const A = api(), n = await (A.count ? A.count() : A.unread()); UN = Math.max(0, Number(n) || 0); } catch (e) { /* 다음에 */ }
      paintBadges(); return UN;
    }
    function badgeOn(el) { if (!el || el.querySelector('.ch-un')) return; const b = h('i', 'ch-un hud'); b.dataset.total = '1'; b.hidden = !UN; b.textContent = UN > 99 ? '99+' : String(UN); el.appendChild(b); if (signed()) refreshUnread(); }
    /* 내 신호 줄: 친구가 글을 보내면 '새 글' 신호 → 숫자·목록 새로 고침 */
    async function watch() {
      const me = myId(), A = api(); if (!me || !A || !A.channel || (userCh && userChFor === me)) return;
      try {
        if (userCh) { try { await A.dropChannel(userCh); } catch (e) { /* 무시 */ } userCh = null; }
        const ch = await A.channel('chat-u:' + me, { config: { broadcast: { self: false } } }); userCh = ch; userChFor = me;
        ch.on('broadcast', { event: 'new' }, () => { refreshUnread(true); listeners.forEach((f) => { try { f(); } catch (e) { /* 무시 */ } }); });
        ch.subscribe();
      } catch (e) { userCh = null; }
    }
    async function pingUser(friend, room) {      // 친구의 신호 줄로 '새 글' (내용 없음)
      const A = api(); if (!A || !A.channel) return;
      try { const ch = await A.channel('chat-u:' + friend, { config: { broadcast: { self: false } } }); await ch.send({ type: 'broadcast', event: 'new', payload: { room } }); setTimeout(() => { try { A.dropChannel(ch); } catch (e) { /* 무시 */ } }, 1500); } catch (e) { /* 신호를 못 보내도 상대는 곧 확인함 */ }
    }
    let ticking = 0, startedFor = '';
    function start() {      // 로그인한 뒤 한 번: 숫자 확인 + 신호 줄 + 기기 알림 연결 확인
      if (!signed() || startedFor === myId()) return; startedFor = myId();
      refreshUnread(true); watch();
      try { if (typeof PetAlarm !== 'undefined' && PetAlarm.chatEnsure) PetAlarm.chatEnsure(); } catch (e) { /* 무시 */ }
      if (!ticking) ticking = setInterval(() => { if (!document.hidden && signed()) refreshUnread(); }, 45000);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && signed()) refreshUnread(true); });

    /* ── 채팅 목록 (명예의 전당 Chats 탭 안에 그림): 최근 대화순 · 이름 · 마지막 메시지 · 시간 · 새 메시지 수 ── */
    const avatar = (p, cls) => `<span class="ch-av${cls ? ' ' + cls : ''}" style="--tint:${tint(p && p.pet)}">${fig(p && p.pet, 'happy', 'ch-avf')}</span>`;
    const groupAvatar = (people) => { const a = (people || []).filter((p) => !p.left).slice(0, 4); return `<span class="ch-av grp n${a.length}">${a.map((p) => `<i style="--tint:${tint(p.pet)}">${fig(p.pet, 'happy', 'ch-avf')}</i>`).join('')}</span>`; };
    /* 307단계: ext = 명예의 전당 Chats 탭이 넘겨주는 친구 줄 (1:1은 친구 줄에서 · 여기서는 단톡방만) — { top, friends(rooms) → html, wire(rooms) } */
    async function paintList(list, back, ext) {
      const A = api(); if (!A || !signed()) { list.innerHTML = ''; return; }
      /* 309단계: 지난번 목록을 바로 그리고(로딩 없음) → 서버 것이 오면 달라졌을 때만 다시 그림 */
      draw.list = list; draw.back = back; draw.ext = ext;
      const me = myId(), ck = 'lp-chat-rooms:' + me;
      let cached = RC.me === me ? RC.rooms : null;
      if (!cached) { try { const j = JSON.parse(localStorage.getItem(ck) || 'null'); if (Array.isArray(j)) cached = j; } catch (e) { cached = null; } }
      let sig = '';
      if (cached || ext) { sig = JSON.stringify(cached || []); draw(cached || []); }
      let r = null; try { r = await (A.rooms ? A.rooms() : A.list()); } catch (e) { r = null; }
      if (!list.isConnected || list.dataset.tab !== 'chat') return;
      if (!r || !r.ok) { if (!sig) draw([]); return; }
      const fresh = r.rooms || []; RC.me = me; RC.rooms = fresh; try { localStorage.setItem(ck, JSON.stringify(fresh)); } catch (e) { /* 무시 */ }
      UN = fresh.reduce((a, x) => a + (x.unread || 0), 0); unAt = Date.now(); paintBadges();
      if (JSON.stringify(fresh) !== sig) draw(fresh);
    }
    const RC = { me: '', rooms: null };
    function draw(rooms) {
      const A = api(), me = myId(), list = draw.list, back = draw.back, ext = draw.ext;
      if (!list || !list.isConnected || list.dataset.tab !== 'chat') return;
      const tools = A.groupCreate ? `<li class="ch-tools"><button class="ch-newg" type="button" aria-label="New group chat">${IC.addp}<b>Group</b></button></li>` : '';      // 306단계: 단톡방 만들기
      const shown = ext ? rooms.filter((x) => x.kind === 'group') : rooms, more = ext ? ext.friends(rooms) : '';
      list.innerHTML = (ext && ext.top || '') + tools + (shown.length || more ? shown.map((x, k) => {
        const g = x.kind === 'group', ppl = x.people || (x.friend ? [{ id: x.friend, nick: x.nick, pet: x.pet }] : []), f = ppl[0] || {}, title = g ? groupTitle(x) : nickOf(f);
        const nameOf = (uid) => (uid === me ? 'You' : nickOf(ppl.find((p) => p.id === uid)));
        return `<li class="ch-li" data-k="${k}" role="button" tabindex="0" aria-label="Chat with ${cEsc(title)}${x.unread ? ', ' + x.unread + ' new' : ''}">
        ${g ? groupAvatar(ppl) : avatar(f)}
        <span class="ch-li-t"><b>${cEsc(title)}${g ? `<i class="ch-n">${x.n || ppl.length + 1}</i>` : ''}</b><small>${preview(x.last, x.last && x.last.s === me, g ? nameOf : (x.last && x.last.m && x.last.m.sys ? nameOf : null))}</small></span>
        <span class="ch-li-r"><time>${listTime(x.at)}</time>${x.unread ? `<i class="ch-un">${x.unread > 99 ? '99+' : x.unread}</i>` : ''}</span></li>`; }).join('') + more : `<li class="ch-empty" aria-label="No chats yet">${IC.bubble}</li>`);
      list.querySelectorAll('.ch-li').forEach((li) => { const go = () => { Sound.tap(); const x = shown[Number(li.dataset.k)]; if (!x) return; const f = (x.people || [])[0] || {};
          Shell.go(Room, x.kind === 'group' ? { room: x.room, kind: 'group', nick: groupTitle(x), back } : { room: x.room, friend: x.friend || f.id, nick: x.nick || f.nick, pet: x.pet || f.pet, back }); };
        li.addEventListener('click', go); li.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); });
      const ng = list.querySelector('.ch-newg');
      if (ng) ng.addEventListener('click', async () => {
        Sound.tap(); const sel = await pickFriends({ min: 2, max: MAXP - 1, name: true }); if (!sel) return;
        ng.disabled = true; let res = null; try { res = await A.groupCreate(sel.ids, sel.name); } catch (e) { res = null; }
        ng.disabled = false;
        if (res && res.ok) { try { Sound.success(); } catch (e) { /* 무시 */ } sel.ids.forEach((id) => pingUser(id, res.room)); Shell.go(Room, { room: res.room, kind: 'group', back }); }
        else { ng.classList.remove('nope'); void ng.offsetWidth; ng.classList.add('nope'); }
      });
      if (ext && ext.wire) ext.wire(rooms);
    }
    /* 친구 고르기 (단톡방 만들기 · 초대): 내 친구 목록에서 min~max명. → { ids, name } 또는 null */
    function pickFriends(o) {
      return new Promise((done) => {
        const el = h('div', 'ch-sheet', `<div class="ch-sheet-bg"></div><div class="ch-sheet-box" role="dialog" aria-modal="true" aria-label="Choose friends"><div class="ch-sheet-top"><i class="ch-sheet-ic">${IC.people}</i><b class="ch-sheet-n">0 / ${o.max}</b><button class="ch-sheet-x" type="button" aria-label="Close">${IC.x}</button></div>
          ${o.name ? '<input class="ch-sheet-name" type="text" maxlength="30" placeholder="Group name" aria-label="Group name" autocomplete="off">' : ''}
          <ul class="ch-sheet-list"><li class="rk-wait"><span class="spin"></span></li></ul><button class="ch-sheet-ok" type="button" disabled aria-label="Done">${IC.check}</button></div>`);
        document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
        const ul = el.querySelector('.ch-sheet-list'), ok = el.querySelector('.ch-sheet-ok'), nEl = el.querySelector('.ch-sheet-n'), picked = new Set(), skip = new Set(o.exclude || []);
        let closed = false;
        const close = (v) => { if (closed) return; closed = true; el.classList.remove('on'); setTimeout(() => el.remove(), 220); try { Shell.esc(null); } catch (e) { /* 무시 */ } done(v); };
        try { Shell.esc(() => { close(null); return true; }); } catch (e) { /* 무시 */ }
        el.querySelector('.ch-sheet-bg').addEventListener('click', () => close(null)); el.querySelector('.ch-sheet-x').addEventListener('click', () => { Sound.tap(); close(null); });
        const paint = () => { nEl.textContent = `${picked.size} / ${o.max}`; ok.disabled = picked.size < (o.min || 1); ul.querySelectorAll('li[data-id]').forEach((li) => { const on = picked.has(li.dataset.id); li.classList.toggle('on', on); li.setAttribute('aria-checked', String(on)); li.classList.toggle('off', !on && picked.size >= o.max); }); };
        ok.addEventListener('click', () => { if (ok.disabled) return; Sound.tap(); const nm = el.querySelector('.ch-sheet-name'); close({ ids: [...picked], name: nm ? nm.value.trim() : '' }); });
        (async () => {
          let rows = [];
          try { if (o.load) rows = await o.load(); else { const fl = await Friends.load(true), ids = fl.filter((f) => f.rel === 'friend').map((f) => f.other); rows = ids.length ? await Cloud.boardOf(ids) : []; } } catch (e) { rows = []; }
          if (closed) return; rows = rows.filter((x) => x && x.user_id && !skip.has(x.user_id));
          if (!rows.length) { ul.innerHTML = `<li class="ch-empty" aria-label="No friends to add">${IC.people}</li>`; return; }
          ul.innerHTML = rows.map((x) => `<li data-id="${cEsc(x.user_id)}" role="checkbox" aria-checked="false" tabindex="0">${avatar({ pet: x.pet }, 'sm')}<b>${cEsc(x.nick || 'Player')}</b><i class="ch-ck">${IC.check}</i></li>`).join('');
          ul.querySelectorAll('li[data-id]').forEach((li) => li.addEventListener('click', () => { const id = li.dataset.id; if (picked.has(id)) picked.delete(id); else if (picked.size < o.max) picked.add(id); else return; Sound.tap(); paint(); }));
          paint();
        })();
      });
    }
    const openWith = (friend, info, back) => { if (!friend) return; Shell.go(Room, Object.assign({ friend, back }, info || {})); };

    /* ── 채팅방 ── */
    const urls = new Map();      // 사진·음성: 경로 → { u: 잠깐 쓰는 주소, t: 받은 때 }
    async function fileUrl(path) {
      const c = urls.get(path); if (c && Date.now() - c.t < 45 * 60000) return c.u;
      const u = await api().fileUrl(path); urls.set(path, { u, t: Date.now() }); if (urls.size > 200) urls.delete(urls.keys().next().value); return u;
    }
    const Room = {
      id: 'chat',
      mount(v, o) {
        const L = Life(); this.L = L; o = o || {};
        const A = api(), me = myId();
        let nick = o.nick || '', pet = o.pet || null, friend = o.friend || '';
        const goBack = () => (o.back ? o.back() : Shell.go(Rank.Board, { tab: 'chat' }));
        Shell.title(nick || 'Chat'); Shell.back(goBack); Sound.song('calm');
        v.classList.add('ch-view');
        const root = h('section', 'ch', `<div class="ch-scroll"><div class="ch-top"><span class="spin"></span></div><ol class="ch-msgs" role="log" aria-live="polite"></ol>
            <div class="ch-typing" hidden aria-label="Typing"><span><i></i><i></i><i></i></span><small></small></div></div>
          <button class="ch-jump" type="button" hidden aria-label="New messages">${IC.down}<b></b></button>
          <div class="ch-sug" hidden></div>
          <div class="ch-reply" hidden><i class="ch-reply-ic">${IC.reply}</i><span class="ch-reply-t"><b></b><small></small></span><button class="ch-reply-x" type="button" aria-label="Cancel reply">${IC.x}</button></div>
          <form class="ch-bar" autocomplete="off"><button class="ch-plus" type="button" aria-label="More" aria-expanded="false">${IC.plus}</button>
            <textarea class="ch-in" rows="1" maxlength="2000" enterkeyhint="send" aria-label="Message"></textarea>
            <button class="ch-mic" type="button" aria-label="Voice message">${IC.mic}</button><button class="ch-send" type="submit" hidden aria-label="Send">${IC.send}</button></form>
          <div class="ch-rec" hidden><button class="ch-rec-x" type="button" aria-label="Cancel">${IC.x}</button><i class="ch-rec-dot"></i><time>0:00</time><span class="ch-rec-w" aria-hidden="true"></span><button class="ch-rec-ok" type="button" aria-label="Send voice message">${IC.send}</button></div>
          <div class="ch-panel" hidden><div class="ch-pick"><button class="ch-p-photo" type="button" aria-label="Photo">${IC.photo}</button><button class="ch-p-emo" type="button" aria-label="Emoticons">${IC.emo}</button></div><div class="ch-stk" hidden></div></div>
          <input class="ch-file" type="file" accept="image/*" hidden>`);
        root.dataset.outfitOff = ''; v.appendChild(root);
        const $ = (s) => root.querySelector(s), sc = $('.ch-scroll'), ol = $('.ch-msgs'), ta = $('.ch-in'), bar = $('.ch-bar'), sendB = $('.ch-send'), micB = $('.ch-mic'), plusB = $('.ch-plus'),
          panel = $('.ch-panel'), stk = $('.ch-stk'), pick = $('.ch-pick'), sug = $('.ch-sug'), rep = $('.ch-reply'), jump = $('.ch-jump'), typingEl = $('.ch-typing'), top = $('.ch-top'), rec = $('.ch-rec'), file = $('.ch-file');
        const S = { room: null, kind: o.kind === 'group' ? 'group' : 'dm', people: [], n: 2, name: '', sig: '', sheet: null, M: [], more: false, loading: false, stick: true, since: null, reply: null, fresh: 0, bell: true, ch: null, typingT: 0, typeSent: 0, typeOff: 0, syncing: false, again: false, blocked: false, menu: null, audio: null };
        this.S = S; window.__chatRoom = S;      // 확인용
        const atBottom = () => sc.scrollHeight - sc.scrollTop - sc.clientHeight < 60;
        const toBottom = () => { sc.scrollTop = sc.scrollHeight; S.stick = true; S.fresh = 0; jump.hidden = true; };
        const byId = (id) => S.M.find((m) => m.id === id);
        const elOf = (m) => ol.querySelector(`li[data-key="${m.c || m.id}"]`);
        const isG = () => S.kind === 'group', who = (uid) => S.people.find((p) => p.id === uid) || null;
        const nameOf = (uid) => (uid === me ? 'You' : isG() ? nickOf(who(uid)) : nick || nickOf(who(uid)));
        const others = () => (isG() ? S.people.filter((p) => !p.left).map((p) => p.id) : friend ? [friend] : []);
        const setTitle = () => Shell.title(isG() ? groupTitle({ name: S.name, people: S.people }) : nick || 'Chat');

        /* ── 그리기 ── */
        const quoteHTML = (r) => (r ? `<button class="ch-q" type="button" data-to="${r.id}"><b>${cEsc(nameOf(r.s))}</b><small>${r.k === 'text' ? cEsc(r.b || '') : preview(r, false)}</small></button>` : '');
        function bodyHTML(m) {
          if (m.k === 'sticker') return stickerHTML(m.m);
          if (m.k === 'photo') { const w = (m.m && m.m.w) || 4, hh = (m.m && m.m.h) || 3; return `<button class="ch-ph" type="button" style="aspect-ratio:${w}/${hh};width:${Math.round(Math.min(220, Math.max(110, 220 * w / Math.max(w, hh))))}px" aria-label="Photo"><img alt="" draggable="false"${m.local ? ` src="${m.local}"` : ''}></button>`; }
          if (m.k === 'voice') { const wv = (m.m && Array.isArray(m.m.wave) && m.m.wave.length ? m.m.wave : [3, 5, 8, 6, 9, 4, 7, 5, 8, 3, 6, 9, 5, 7, 4, 6]).slice(0, 28);
            return `<span class="ch-vo"><button class="ch-vo-b" type="button" aria-label="Play voice message">${IC.play}</button><span class="ch-vo-w" aria-hidden="true">${wv.map((x) => `<i style="height:${Math.round(18 + Math.max(0, Math.min(9, Number(x) || 0)) / 9 * 82)}%"></i>`).join('')}</span><time>${durTx(m.m && m.m.dur)}</time></span>`; }
          return `<p>${cEsc(m.b || '')}</p>`;
        }
        const rxHTML = (m) => { const c = new Map(); (m.x || []).forEach((x) => { if (x.e && RXMAP[x.e]) c.set(x.e, (c.get(x.e) || 0) + 1); }); return [...c].map(([e, n]) => `<i>${RXMAP[e]}${n > 1 ? `<b>${n}</b>` : ''}</i>`).join(''); };      // 단톡: 같은 반응은 한 번 + 수
        function msgEl(m, prev) {
          if (m.m && m.m.sys) { const sy = h('li', 'ch-sys', `<span>${cEsc(sysText(m, nameOf))}</span>`); sy.dataset.key = m.c || m.id; return sy; }      // 알림 줄 (초대 · 나감)
          const mine = m.s === me, g = isG() && !mine, head = g && !(prev && prev.s === m.s && !(prev.m && prev.m.sys) && dayKey(prev.t) === dayKey(m.t));
          const li = h('li', `ch-m ${mine ? 'me' : 'you'} k-${m.k}${m.pend ? ' pend' : ''}${m.fail ? ' fail' : ''}${g ? ' grp' : ''}${head ? ' head' : ''}`);
          li.dataset.key = m.c || m.id; if (m.id) li.dataset.id = m.id;
          li.innerHTML = `${head ? `<span class="ch-from">${cEsc(nameOf(m.s))}</span>` : ''}<div class="ch-row">${g ? `<span class="ch-ava">${head ? avatar(who(m.s), 'xs') : ''}</span>` : ''}<i class="ch-swipe" aria-hidden="true">${IC.reply}</i><div class="ch-b">${quoteHTML(m.r)}${bodyHTML(m)}</div><span class="ch-meta">${m.fail ? `<button class="ch-retry" type="button" aria-label="Send again">${IC.retry}</button>` : ''}<time>${timeTx(m.t)}</time></span></div><div class="ch-rx">${rxHTML(m)}</div>`;
          if (m.k === 'photo' && !m.local && m.m && m.m.path) fileUrl(m.m.path).then((u) => { const im = li.querySelector('.ch-ph img'); if (im) im.src = u; }).catch(() => { li.classList.add('gone'); });
          return li;
        }
        function render() {      // 전체를 다시 그림 (처음 · 예전 기록을 붙였을 때)
          const fr = document.createDocumentFragment(); let day = '';
          S.M.forEach((m, i) => { const k = dayKey(m.t); if (k !== day) { day = k; const d = h('li', 'ch-day', `<span>${dayTx(m.t)}</span>`); fr.appendChild(d); } fr.appendChild(msgEl(m, S.M[i - 1])); });
          ol.replaceChildren(fr);
        }
        function append(m) {
          const last = S.M[S.M.length - 2];
          if (!last || dayKey(last.t) !== dayKey(m.t)) ol.appendChild(h('li', 'ch-day', `<span>${dayTx(m.t)}</span>`));
          ol.appendChild(msgEl(m, last));
        }
        function replace(m) { const old = elOf(m), i = S.M.indexOf(m); if (old) old.replaceWith(msgEl(m, i > 0 ? S.M[i - 1] : null)); }
        /* 서버에서 온 메시지 하나를 목록에 넣음 (내가 보낸 임시 줄이 있으면 그것과 바꿈) → 새로 붙였으면 true */
        function take(m) {
          let i = S.M.findIndex((x) => x.id && x.id === m.id);
          if (i >= 0) { S.M[i] = Object.assign({}, m); replace(S.M[i]); return false; }
          i = m.c ? S.M.findIndex((x) => !x.id && x.c === m.c) : -1;
          if (i >= 0) { const local = S.M[i].local; S.M[i] = Object.assign({}, m, local ? { local } : {}); replace(S.M[i]); return false; }
          S.M.push(Object.assign({}, m)); append(m); return true;
        }
        const lastId = () => S.M.reduce((a, m) => (m.id && m.id > a ? m.id : a), 0);
        function markRead() { if (!S.room || document.hidden || !atBottom()) return; const id = lastId(); if (!id || id === S.readSent) return; S.readSent = id; A.read(S.room, id).then(() => refreshUnread(true)).catch(() => { S.readSent = 0; }); }

        /* ── 불러오기 · 맞추기 ── */
        function blocked() {      // 친구가 아니게 됨: 대화를 닫고 자물쇠만
          if (S.blocked) return; S.blocked = true; root.classList.add('blocked'); ol.replaceChildren(); top.hidden = true; try { paintTools(); if (S.sheet) S.sheet.close(); } catch (e) { /* 단추가 아직 없음 */ }
          root.insertAdjacentHTML('afterbegin', `<div class="ch-lock" role="status" aria-label="Friends only">${IC.lock}</div>`);
          try { ta.blur(); } catch (e) { /* 무시 */ }
        }
        async function older() {
          if (!S.more || S.loading || !S.room) return; S.loading = true; top.hidden = false;
          const first = S.M.find((m) => m.id);
          try {
            const r = await L.guard(A.fetch(S.room, first ? first.id : null, 30));
            if (r && r.ok) { const hBefore = sc.scrollHeight, tBefore = sc.scrollTop; S.M = r.msgs.concat(S.M); S.more = !!r.more; render(); sc.scrollTop = tBefore + (sc.scrollHeight - hBefore); }
            else if (r && r.code === 'friend') blocked();
          } catch (e) { /* 다시 올리면 또 해 봄 */ }
          S.loading = false; top.hidden = !S.more;
        }
        async function sync() {
          if (!S.room || S.blocked) return; if (S.syncing) { S.again = true; return; } S.syncing = true;
          try {
            const r = await L.guard(A.sync(S.room, lastId(), S.since));
            if (r && r.ok) {
              people(r);
              const was = atBottom(); let added = 0, mineNew = false;
              (r.msgs || []).forEach((m) => { if (take(m)) { added++; if (m.s !== me) S.fresh++; else mineNew = true; } });
              (r.rx || []).forEach((x) => { const m = byId(x.m); if (!m) return; m.x = (m.x || []).filter((q) => q.u !== x.u); if (x.e) m.x.push({ u: x.u, e: x.e }); const el = elOf(m), box = el && el.querySelector('.ch-rx'); if (box) box.innerHTML = rxHTML(m); });
              if (r.now) S.since = new Date(new Date(r.now).getTime() - 5000).toISOString();
              if (added) { typing(false); if (was || mineNew) toBottom(); else if (S.fresh) { jump.hidden = false; jump.querySelector('b').textContent = S.fresh > 99 ? '99+' : S.fresh; } markRead(); }
            } else if (r && r.code === 'friend') blocked();
          } catch (e) { /* 다음 번에 */ }
          S.syncing = false; if (S.again) { S.again = false; sync(); }
        }
        function people(r) {      // 서버가 알려 준 방 정보 (종류 · 이름 · 사람들) — 바뀌었으면 제목·이름표를 다시 그림
          if (!r) return; const ppl = r.people || (r.friend ? [r.friend] : null); if (!ppl) return;
          const sig = JSON.stringify([r.kind, r.name, r.n, ppl.map((x) => x.id + (x.left ? '-' : '') + (x.nick || ''))]); if (sig === S.sig) return; const first = !S.sig; S.sig = sig;
          S.kind = r.kind === 'group' ? 'group' : 'dm'; S.people = ppl; S.n = r.n || ppl.length + 1; S.name = r.name || '';
          if (!isG()) { const f = ppl[0]; if (f) { nick = f.nick || nick; pet = f.pet || pet; friend = f.id || friend; } }
          setTitle(); try { paintTools(); } catch (e) { /* 아직 단추가 없음 */ }
          if (!first && isG()) { const was = atBottom(); render(); if (was) toBottom(); if (S.sheet) S.sheet.paint(); }
        }
        function typing(on, uid) { clearTimeout(S.typingT); const was = atBottom(); typingEl.hidden = !on; typingEl.querySelector('small').textContent = on && isG() && uid ? nameOf(uid) : ''; if (on) { S.typingT = setTimeout(() => { typingEl.hidden = true; }, 6000); if (was) sc.scrollTop = sc.scrollHeight; } }
        const cast = (event, payload) => { try { if (S.ch) S.ch.send({ type: 'broadcast', event, payload: Object.assign({ u: me }, payload || {}) }); } catch (e) { /* 무시 */ } };
        function typed() {      // 내가 입력 중: 2초에 한 번 알리고, 3초 쉬면 멈춤을 알림
          const now = Date.now(); if (now - S.typeSent > 2000) { S.typeSent = now; cast('typing', { on: true }); }
          clearTimeout(S.typeOff); S.typeOff = setTimeout(stopTyping, 3000);
        }
        function stopTyping() { clearTimeout(S.typeOff); if (S.typeSent) { S.typeSent = 0; cast('typing', { on: false }); } }
        async function join() {
          if (!A.channel) return;
          try {
            const ch = await A.channel('chat:' + S.room, { config: { broadcast: { self: false } } }); if (!L.alive) { A.dropChannel(ch); return; }
            S.ch = ch;
            ch.on('broadcast', { event: 'new' }, () => sync()).on('broadcast', { event: 'rx' }, () => sync())
              .on('broadcast', { event: 'typing' }, (p) => { const d = (p && p.payload) || {}; if (d.u && d.u !== me) typing(!!d.on, d.u); });
            ch.subscribe();
          } catch (e) { S.ch = null; }
        }
        (async () => {
          if (!A || !signed() || (!friend && !o.room)) { blocked(); return; }
          try {
            if (o.room) S.room = o.room;      // 목록·알림에서 옴: 방 번호를 이미 앎
            else { const o1 = await L.guard(A.open(friend)); if (!o1 || !o1.ok) { blocked(); return; } S.room = o1.room; }
            const r = await L.guard(A.fetch(S.room, null, 30));
            if (!r || !r.ok) { blocked(); return; }
            S.M = r.msgs || []; S.more = !!r.more; S.bell = r.bell !== false; if (r.now) S.since = new Date(new Date(r.now).getTime() - 5000).toISOString();
            people(r);
            render(); top.hidden = !S.more; toBottom(); requestAnimationFrame(toBottom); markRead(); paintTools();
            join(); L.every(() => { if (!document.hidden) sync(); }, 5000);
          } catch (e) { top.innerHTML = `<button class="ch-again" type="button" aria-label="Try again">${IC.retry}</button>`; top.querySelector('.ch-again').addEventListener('click', () => Shell.reload()); }
        })();
        L.on(document, 'visibilitychange', () => { if (!document.hidden) { sync(); markRead(); } else stopTyping(); });
        L.on(sc, 'scroll', () => { S.stick = atBottom(); if (S.stick) { S.fresh = 0; jump.hidden = true; markRead(); } if (sc.scrollTop < 80) older(); }, { passive: true });
        jump.addEventListener('click', () => { Sound.tap(); toBottom(); markRead(); });
        if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (S.stick) sc.scrollTop = sc.scrollHeight; }); ro.observe(sc); L.on(window, 'pagehide', () => ro.disconnect()); this.ro = ro; }

        /* ── 보내기 (임시 줄을 먼저 그리고 → 서버 확인으로 바꿈 · 실패하면 다시 보내기 단추. 같은 번호로 다시 보내므로 두 번 올라가지 않음) ── */
        async function push(m) {
          m.pend = true; m.fail = false; replace(m);
          try {
            if (m.blob && !m.up) { await A.upload(m.m.path, m.blob, m.blob.type || m.type); m.up = true; }
            const r = await A.send(S.room, m.c, m.k, m.b || '', m.k === 'text' ? null : m.m, m.rid || null);
            if (r && r.ok && r.msg) { m.blob = null; take(r.msg); cast('new'); others().forEach((id) => pingUser(id, S.room)); toBottom(); return true; }
            if (r && r.code === 'friend') { blocked(); return false; }
            throw new Error((r && r.code) || 'send');
          } catch (e) { const cur = S.M.find((x) => !x.id && x.c === m.c); if (cur) { cur.pend = false; cur.fail = true; replace(cur); } return false; }
        }
        function queue(k, b, meta, extra) {
          if (!S.room || S.blocked) return null;
          const m = Object.assign({ c: uuid(), s: me, k, b: b || '', m: meta || null, t: new Date().toISOString(), x: [], pend: true }, extra || {});
          if (S.reply) { m.rid = S.reply.id; m.r = { id: S.reply.id, s: S.reply.s, k: S.reply.k, b: (S.reply.b || '').slice(0, 80), m: S.reply.k === 'sticker' ? S.reply.m : null }; setReply(null); }
          S.M.push(m); append(m); toBottom(); push(m); return m;
        }
        function sendText() {
          const t = ta.value.replace(/^\s+|\s+$/g, ''); if (!t) return;
          ta.value = ''; fitTa(); paintBar(); paintSug(); stopTyping(); queue('text', t.slice(0, 2000)); Sound.tap();
        }
        function sendSticker(s) { const p = myPet(); if (!p) return; Sound.tap(); queue('sticker', s.t, { m: s.m, breed: p.breed, k: p.k }); }
        ol.addEventListener('click', (e) => {
          if (Date.now() - (S.heldAt || 0) < 500) return;      // 길게 누른 손을 뗀 것
          const rt = e.target.closest('.ch-retry'); if (rt) { const li = rt.closest('.ch-m'), m = S.M.find((x) => !x.id && x.c === li.dataset.key); if (m) { Sound.tap(); push(m); } return; }
          const q = e.target.closest('.ch-q'); if (q) { const t = ol.querySelector(`li[data-id="${q.dataset.to}"]`); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); } return; }
          const ph = e.target.closest('.ch-ph'); if (ph) { const im = ph.querySelector('img'); if (im && im.src) viewer(im.src); return; }
          const vb = e.target.closest('.ch-vo-b'); if (vb) { const li = vb.closest('.ch-m'), m = S.M.find((x) => String(x.c || x.id) === li.dataset.key || String(x.id) === li.dataset.id); if (m) playVoice(m, li); }
        });

        /* ── 답장: 메시지를 오른쪽으로 밀기 · 길게 누르면 반응 ── */
        function setReply(m) {
          S.reply = m ? { id: m.id, s: m.s, k: m.k, b: m.b, m: m.m } : null; rep.hidden = !m;
          if (m) { rep.querySelector('b').textContent = nameOf(m.s); rep.querySelector('small').innerHTML = m.k === 'text' ? cEsc(m.b || '') : preview({ k: m.k, b: m.b, m: m.m }, false); try { ta.focus({ preventScroll: true }); } catch (e) { /* 무시 */ } }
          if (S.stick) requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; });
        }
        $('.ch-reply-x').addEventListener('click', () => { Sound.tap(); setReply(null); });
        function closeMenu() { if (S.menu) { S.menu.remove(); S.menu = null; } ol.querySelectorAll('.ch-m.held').forEach((x) => x.classList.remove('held')); }
        function openMenu(m, li) {
          closeMenu(); if (!m.id) return;
          const mine = (m.x || []).find((x) => x.u === me), bt = (c, e) => `<button type="button" data-e="${c}"${mine && mine.e === c ? ' class="on"' : ''} aria-label="${c}">${e}</button>`;
          const el = h('div', 'ch-menu', `<span class="g">${RX.slice(0, 3).map(([c, e]) => bt(c, e)).join('')}</span><span class="g">${RX.slice(3).map(([c, e]) => bt(c, e)).join('')}</span><button class="rp" type="button" aria-label="Reply">${IC.reply}</button>`);
          el.setAttribute('role', 'menu'); root.appendChild(el); S.menu = el; li.classList.add('held');
          const b = li.querySelector('.ch-b').getBoundingClientRect(), R = root.getBoundingClientRect(), mw = el.offsetWidth, mh = el.offsetHeight;
          let y = b.top - R.top - mh - 8; if (y < 6) y = Math.min(R.height - mh - 6, b.bottom - R.top + 8);
          el.style.top = Math.round(y) + 'px'; el.style.left = Math.round(Math.max(8, Math.min(R.width - mw - 8, (R.width - mw) / 2))) + 'px';
          try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* 무시 */ }
          el.addEventListener('click', (e) => {
            const bn = e.target.closest('button'); if (!bn) return; Sound.tap(); closeMenu();
            if (bn.classList.contains('rp')) { setReply(m); return; }
            const code = bn.dataset.e, cur = (m.x || []).find((x) => x.u === me), next = cur && cur.e === code ? '' : code;
            m.x = (m.x || []).filter((x) => x.u !== me); if (next) m.x.push({ u: me, e: next });      // 먼저 그리고 서버에 알림
            const box = li.querySelector('.ch-rx'); if (box) box.innerHTML = rxHTML(m);
            A.react(m.id, code).then((r) => { if (r && r.ok) cast('rx'); else if (r && r.code === 'friend') blocked(); }).catch(() => sync());
          });
        }
        L.on(document, 'pointerdown', (e) => { if (S.menu && !e.target.closest('.ch-menu')) closeMenu(); }, true);
        { let P = null;
          const end = (send) => { if (!P) return; const p = P; P = null; clearTimeout(p.t); const row = p.li.querySelector('.ch-row');
            if (p.swipe) { row.style.transition = 'transform .18s ease'; row.style.transform = ''; p.li.classList.remove('swiping', 'ready'); setTimeout(() => { row.style.transition = ''; }, 200); if (send && p.dx >= 56) { Sound.tap(); setReply(p.m); } } };
          ol.addEventListener('pointerdown', (e) => {
            if (e.button || P) return; const b = e.target.closest('.ch-b'); if (!b) return; const li = b.closest('.ch-m'), m = li && S.M.find((x) => String(x.id) === li.dataset.id); if (!m) return;
            P = { id: e.pointerId, x: e.clientX, y: e.clientY, li, m, dx: 0, swipe: false, held: false, t: setTimeout(() => { if (P && !P.swipe) { P.held = true; S.heldAt = Date.now(); openMenu(m, li); } }, 430) };
          });
          ol.addEventListener('pointermove', (e) => {
            if (!P || e.pointerId !== P.id || P.held) return; const dx = e.clientX - P.x, dy = e.clientY - P.y;
            if (!P.swipe) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { clearTimeout(P.t); P = null; return; } if (dx > 10 && dx > Math.abs(dy) * 1.4) { P.swipe = true; clearTimeout(P.t); P.li.classList.add('swiping'); try { ol.setPointerCapture(e.pointerId); } catch (er) { /* 무시 */ } } else { if (Math.abs(dx) > 10) clearTimeout(P.t); return; } }
            P.dx = Math.max(0, Math.min(84, dx * 0.85)); P.li.querySelector('.ch-row').style.transform = `translateX(${P.dx.toFixed(1)}px)`; P.li.classList.toggle('ready', P.dx >= 56);
          });
          ol.addEventListener('pointerup', (e) => { if (P && e.pointerId === P.id) { if (P.held) S.heldAt = Date.now(); end(true); } });
          ol.addEventListener('pointercancel', (e) => { if (P && e.pointerId === P.id) end(false); });
          ol.addEventListener('contextmenu', (e) => { if (e.target.closest('.ch-b')) e.preventDefault(); });
        }

        /* ── 입력창 ── */
        const fine = !!(window.matchMedia && matchMedia('(pointer: fine)').matches);
        function fitTa() { ta.style.height = 'auto'; ta.style.height = Math.min(112, Math.max(40, ta.scrollHeight)) + 'px'; }
        function paintBar() { const has = !!ta.value.trim(); sendB.hidden = !has; micB.hidden = has; }
        function paintSug() {
          const list = suggest(ta.value), p = myPet();
          if (!list.length || !p) { sug.hidden = true; sug.replaceChildren(); return; }
          sug.innerHTML = list.map((s) => `<button type="button" data-m="${s.m}" aria-label="Send ${cEsc(s.t)}">${stickerHTML({ m: s.m, breed: p.breed, k: p.k })}</button>`).join(''); sug.hidden = false;
          if (S.stick) requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; });
        }
        const keep = (el) => el.addEventListener('pointerdown', (e) => e.preventDefault());      // 단추를 눌러도 자판이 내려가지 않게
        keep(sendB); keep(sug);
        sug.addEventListener('click', (e) => { const b = e.target.closest('button[data-m]'); if (b && STK[b.dataset.m]) sendSticker(STK[b.dataset.m]); });      // 고른 이모티콘만 보냄 (쓰던 글은 그대로)
        ta.addEventListener('input', () => { fitTa(); paintBar(); paintSug(); if (ta.value) typed(); else stopTyping(); });
        ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && fine && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); sendText(); } });
        ta.addEventListener('focus', () => { closePanel(); if (S.stick) setTimeout(() => { sc.scrollTop = sc.scrollHeight; }, 250); });
        ta.addEventListener('blur', () => stopTyping());
        bar.addEventListener('submit', (e) => { e.preventDefault(); sendText(); });
        /* ＋ : 왼쪽 사진 · 오른쪽 이모티콘 (같은 너비로 패널을 채움) */
        function closePanel() { panel.hidden = true; stk.hidden = true; pick.hidden = false; plusB.classList.remove('on'); plusB.setAttribute('aria-expanded', 'false'); }
        plusB.addEventListener('click', () => {
          Sound.tap(); const open = panel.hidden; if (!open) { closePanel(); return; }
          try { ta.blur(); } catch (e) { /* 무시 */ } panel.hidden = false; stk.hidden = true; pick.hidden = false; plusB.classList.add('on'); plusB.setAttribute('aria-expanded', 'true');
          if (S.stick) requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; });
        });
        $('.ch-p-emo').addEventListener('click', () => {
          Sound.tap(); const p = myPet(); if (!p) return;
          if (!stk.childElementCount) stk.innerHTML = STICKERS.map((s) => `<button type="button" data-m="${s.m}" aria-label="Send ${cEsc(s.t)}">${stickerHTML({ m: s.m, breed: p.breed, k: p.k })}</button>`).join('');
          pick.hidden = true; stk.hidden = false; if (S.stick) requestAnimationFrame(() => { sc.scrollTop = sc.scrollHeight; });
        });
        stk.addEventListener('click', (e) => { const b = e.target.closest('button[data-m]'); if (b && STK[b.dataset.m]) sendSticker(STK[b.dataset.m]); });      // 누르면 바로 보냄
        $('.ch-p-photo').addEventListener('click', () => { Sound.tap(); file.value = ''; file.click(); });
        file.addEventListener('change', async () => {
          const f = file.files && file.files[0]; if (!f || !/^image\//.test(f.type) || !S.room) return; closePanel();
          try { const im = await shrink(f); const c = uuid(); queue('photo', '', { path: `${S.room}/${me}/${c}.jpg`, w: im.w, h: im.h }, { c, blob: im.blob, local: URL.createObjectURL(im.blob) }); } catch (e) { /* 사진을 못 읽음 */ }
        });
        function shrink(f) {      // 긴 쪽 1600px 아래의 JPEG로 줄임
          return new Promise((ok, no) => { const u = URL.createObjectURL(f), im = new Image();
            im.onload = () => { try { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), hh = Math.max(1, Math.round(im.naturalHeight * k)), cv = document.createElement('canvas'); cv.width = w; cv.height = hh;
              const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, hh); g.drawImage(im, 0, 0, w, hh); URL.revokeObjectURL(u);
              cv.toBlob((b) => (b ? ok({ blob: b, w, h: hh }) : no(new Error('blob'))), 'image/jpeg', 0.84); } catch (e) { no(e); } };
            im.onerror = () => { URL.revokeObjectURL(u); no(new Error('image')); }; im.src = u; });
        }
        function viewer(src) {
          const el = h('div', 'ch-view-ph', `<img alt="" src="${cEsc(src)}"><button type="button" aria-label="Close">${IC.x}</button>`); el.setAttribute('role', 'dialog');
          const close = () => { el.remove(); Shell.esc(null); }; el.addEventListener('click', close); document.body.appendChild(el); Shell.esc(() => { close(); return true; }); L.on(window, 'pagehide', close);
          S.viewer = el;
        }

        /* ── 음성: 녹음(시간·파형·취소·전송) · 재생(재생/일시정지·길이) ── */
        const R = { rec: null, stream: null, chunks: [], t0: 0, timer: 0, ac: null, an: null, peaks: [], raf: 0, send: false, type: '' };
        const recType = () => { try { return ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || ''; } catch (e) { return ''; } };
        const recW = rec.querySelector('.ch-rec-w'), recT = rec.querySelector('time');
        function recStop(send) {
          R.send = !!send; clearInterval(R.timer); cancelAnimationFrame(R.raf);
          try { if (R.rec && R.rec.state !== 'inactive') R.rec.stop(); else recDone(); } catch (e) { recDone(); }
        }
        function recDone() {
          const dur = (Date.now() - R.t0) / 1000, type = (R.type || (R.rec && R.rec.mimeType) || 'audio/webm').split(';')[0], blob = R.chunks.length ? new Blob(R.chunks, { type }) : null;
          try { if (R.stream) R.stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* 무시 */ } try { if (R.ac) R.ac.close(); } catch (e) { /* 무시 */ }
          R.rec = null; R.stream = null; R.ac = null; R.an = null; rec.hidden = true; bar.hidden = false; root.classList.remove('recording');
          if (R.send && blob && blob.size > 200 && dur >= 0.6 && S.room) {
            const n = 24, src = R.peaks.length ? R.peaks : [0.3], wave = Array.from({ length: n }, (_, i) => { const a = Math.floor(i * src.length / n), b = Math.max(a + 1, Math.floor((i + 1) * src.length / n)); let mx = 0; for (let k = a; k < b && k < src.length; k++) mx = Math.max(mx, src[k]); return Math.max(1, Math.min(9, Math.round(mx * 9))); });
            const c = uuid(), ext = /mp4/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm';
            queue('voice', '', { path: `${S.room}/${me}/${c}.${ext}`, dur: Math.round(dur * 10) / 10, wave }, { c, blob, type, local: URL.createObjectURL(blob) });
          }
          R.chunks = []; R.peaks = [];
        }
        async function recStart() {
          if (R.rec || !S.room || S.blocked) return;
          if (!navigator.mediaDevices || !window.MediaRecorder) { micB.classList.add('no'); return; }
          try { if (S.audio) { S.audio.a.pause(); } } catch (e) { /* 무시 */ }
          let stream = null; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { micB.classList.add('no'); setTimeout(() => micB.classList.remove('no'), 1600); return; }
          if (!L.alive) { stream.getTracks().forEach((t) => t.stop()); return; }
          R.stream = stream; R.chunks = []; R.peaks = []; R.type = recType();
          try { R.rec = new MediaRecorder(stream, R.type ? { mimeType: R.type, audioBitsPerSecond: 48000 } : undefined); } catch (e) { stream.getTracks().forEach((t) => t.stop()); R.stream = null; return; }
          R.rec.ondataavailable = (e) => { if (e.data && e.data.size) R.chunks.push(e.data); }; R.rec.onstop = recDone;
          closePanel(); try { ta.blur(); } catch (e) { /* 무시 */ } bar.hidden = true; rec.hidden = false; root.classList.add('recording'); recW.replaceChildren(); recT.textContent = '0:00';
          R.t0 = Date.now(); R.rec.start(250);
          R.timer = setInterval(() => { const s = (Date.now() - R.t0) / 1000; recT.textContent = durTx(s); if (s >= 120) recStop(true); }, 200);
          try { const AC = window.AudioContext || window.webkitAudioContext; R.ac = new AC(); const srcN = R.ac.createMediaStreamSource(stream); R.an = R.ac.createAnalyser(); R.an.fftSize = 512; srcN.connect(R.an);
            const buf = new Uint8Array(R.an.fftSize); let lastBar = 0;
            const tick = (t) => { if (!R.an) return; R.an.getByteTimeDomainData(buf); let mx = 0; for (let i = 0; i < buf.length; i++) mx = Math.max(mx, Math.abs(buf[i] - 128)); const lv = Math.min(1, mx / 90);
              if (t - lastBar > 90) { lastBar = t; R.peaks.push(lv); const b = document.createElement('i'); b.style.height = Math.round(14 + lv * 86) + '%'; recW.appendChild(b); while (recW.childElementCount > 48) recW.firstChild.remove(); }
              R.raf = requestAnimationFrame(tick); };
            R.raf = requestAnimationFrame(tick); } catch (e) { /* 파형 없이 녹음 */ }
        }
        micB.addEventListener('click', () => { Sound.tap(); recStart(); });
        rec.querySelector('.ch-rec-x').addEventListener('click', () => { Sound.tap(); recStop(false); });
        rec.querySelector('.ch-rec-ok').addEventListener('click', () => { Sound.tap(); recStop(true); });
        async function playVoice(m, li) {
          const btn = li.querySelector('.ch-vo-b'), bars = [...li.querySelectorAll('.ch-vo-w i')], tm = li.querySelector('.ch-vo time');
          if (S.audio && S.audio.key === (m.c || m.id)) { if (S.audio.a.paused) S.audio.a.play().catch(() => {}); else S.audio.a.pause(); return; }
          if (S.audio) { try { S.audio.a.pause(); S.audio.reset(); } catch (e) { /* 무시 */ } S.audio = null; }
          let src = m.local; if (!src) { btn.disabled = true; try { src = await fileUrl(m.m.path); } catch (e) { btn.disabled = false; li.classList.add('gone'); return; } btn.disabled = false; }
          if (!li.isConnected) return;
          try { Sound.setBgm && Sound.setBgm({ duck: true, tc: 0.07 }); } catch (e) { /* 무시 */ }
          const a = new Audio(src), total = () => (isFinite(a.duration) && a.duration > 0 ? a.duration : (m.m && m.m.dur) || 1);
          const paint = () => { const k = Math.min(1, a.currentTime / total()); bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < k)); tm.textContent = durTx(a.paused && !a.currentTime ? (m.m && m.m.dur) : a.currentTime); };
          const reset = () => { btn.innerHTML = IC.play; btn.setAttribute('aria-label', 'Play voice message'); bars.forEach((b) => b.classList.remove('on')); tm.textContent = durTx(m.m && m.m.dur); try { Sound.setBgm && Sound.setBgm({ duck: false, tc: 0.3 }); } catch (e) { /* 무시 */ } };
          a.addEventListener('play', () => { btn.innerHTML = IC.pause; btn.setAttribute('aria-label', 'Pause'); }); a.addEventListener('pause', () => { btn.innerHTML = IC.play; btn.setAttribute('aria-label', 'Play voice message'); });
          a.addEventListener('timeupdate', paint); a.addEventListener('ended', () => { reset(); if (S.audio && S.audio.a === a) S.audio = null; }); a.addEventListener('error', () => { reset(); li.classList.add('gone'); if (S.audio && S.audio.a === a) S.audio = null; });
          S.audio = { a, key: m.c || m.id, reset }; a.play().catch(() => { reset(); S.audio = null; });
        }

        /* ── 알림 벨 (이 방만): 켜짐 = 황금색 벨 · 꺼짐 = 회색 빗금 벨 ── */
        const bellB = h('button', 'ch-bell'), memB = h('button', 'ch-mem'); bellB.type = 'button'; memB.type = 'button'; memB.hidden = true; Shell.tools(memB, bellB);
        function paintTools() { memB.hidden = !isG() || S.blocked || !S.room; memB.innerHTML = `${IC.people}<b>${S.n}</b>`; memB.setAttribute('aria-label', `${S.n} people`); paintBell(); }
        /* 306단계: 단톡방 사람들 — 목록 · 초대(내 친구, 6명까지) · 나가기(두 번 눌러 확인) */
        function membersSheet() {
          if (S.sheet || !isG()) return;
          const el = h('div', 'ch-sheet', `<div class="ch-sheet-bg"></div><div class="ch-sheet-box" role="dialog" aria-modal="true" aria-label="People"><div class="ch-sheet-top"><i class="ch-sheet-ic">${IC.people}</i><b class="ch-sheet-n"></b><button class="ch-sheet-x" type="button" aria-label="Close">${IC.x}</button></div>
            <ul class="ch-sheet-list"></ul><div class="ch-sheet-acts"><button class="ch-mem-add" type="button" aria-label="Invite friends">${IC.addp}</button><button class="ch-mem-leave" type="button" aria-label="Leave chat">${IC.leave}</button></div></div>`);
          document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
          const ul = el.querySelector('.ch-sheet-list'), add = el.querySelector('.ch-mem-add'), lv = el.querySelector('.ch-mem-leave'); let sureT = 0;
          const paint = () => { el.querySelector('.ch-sheet-n').textContent = `${S.n} / ${MAXP}`; add.disabled = S.n >= MAXP;
            ul.innerHTML = [{ id: me, nick: 'You', pet: myPet() }].concat(S.people.filter((x) => !x.left)).map((x) => `<li>${avatar(x, 'sm')}<b>${cEsc(x.id === me ? 'You' : nickOf(x))}</b></li>`).join(''); };
          const close = () => { if (S.sheet !== api0) return; S.sheet = null; clearTimeout(sureT); el.classList.remove('on'); setTimeout(() => el.remove(), 220); try { Shell.esc(null); } catch (e) { /* 무시 */ } };
          const api0 = { paint, close, el }; S.sheet = api0; paint();
          try { Shell.esc(() => { close(); return true; }); } catch (e) { /* 무시 */ }
          el.querySelector('.ch-sheet-bg').addEventListener('click', close); el.querySelector('.ch-sheet-x').addEventListener('click', () => { Sound.tap(); close(); });
          add.addEventListener('click', async () => {
            if (add.disabled) return; Sound.tap(); close();
            const sel = await pickFriends({ min: 1, max: MAXP - S.n, exclude: others().concat([me]) }); if (!sel || !L.alive) return;
            let r = null; try { r = await A.groupInvite(S.room, sel.ids); } catch (e) { r = null; }
            if (r && r.ok) { try { Sound.success(); } catch (e) { /* 무시 */ } cast('new'); sel.ids.concat(others()).forEach((id) => pingUser(id, S.room)); sync(); }
            else { memB.classList.remove('nope'); void memB.offsetWidth; memB.classList.add('nope'); }
          });
          lv.addEventListener('click', async () => {
            if (!lv.classList.contains('sure')) { Sound.tap(); lv.classList.add('sure'); sureT = setTimeout(() => lv.classList.remove('sure'), 3000); return; }
            lv.disabled = true; let r = null; try { r = await A.groupLeave(S.room); } catch (e) { r = null; }
            if (r && r.ok) { cast('new'); others().forEach((id) => pingUser(id, S.room)); close(); goBack(); } else { lv.disabled = false; lv.classList.remove('sure'); }
          });
        }
        memB.addEventListener('click', () => { Sound.tap(); membersSheet(); });
        const pushReady = () => { try { return typeof PetAlarm !== 'undefined' && PetAlarm.chatOn && PetAlarm.chatOn(); } catch (e) { return false; } };
        const pushShown = () => { try { return !!window.__chatApi || (typeof PetAlarm !== 'undefined' && PetAlarm.shown()); } catch (e) { return false; } };
        function paintBell() { const on = S.bell && (pushReady() || !!window.__chatApi); bellB.hidden = !pushShown() || !S.room || S.blocked; bellB.innerHTML = on ? IC.bell : IC.bellOff; bellB.classList.toggle('on', on); bellB.setAttribute('aria-pressed', String(on)); bellB.setAttribute('aria-label', on ? 'Notifications on' : 'Notifications off'); }
        paintBell();
        bellB.addEventListener('click', async () => {
          if (!S.room || bellB.disabled) return; Sound.tap(); bellB.disabled = true;
          const on = S.bell && (pushReady() || !!window.__chatApi);
          try {
            if (on) { const r = await A.bell(S.room, false); if (r && r.ok) S.bell = false; }
            else {
              if (!window.__chatApi && !pushReady()) { const r0 = await PetAlarm.chatEnable(); if (r0 === 'install') { bellB.disabled = false; try { InstallGuide.open(); } catch (e) { /* 무시 */ } return; } if (r0 !== 'on') { bellB.disabled = false; bellB.classList.remove('nope'); void bellB.offsetWidth; bellB.classList.add('nope'); return; } }
              const r = await A.bell(S.room, true); if (r && r.ok) { S.bell = true; try { Sound.chime(); } catch (e) { /* 무시 */ } }
            }
          } catch (e) { /* 그대로 */ }
          bellB.disabled = false; paintBell();
        });
        this.leave = () => { stopTyping(); closeMenu(); try { if (R.rec) recStop(false); } catch (e) { /* 무시 */ } try { if (S.audio) { S.audio.a.pause(); S.audio.reset(); } } catch (e) { /* 무시 */ } if (S.viewer) S.viewer.remove(); if (S.sheet) S.sheet.close(); document.querySelectorAll('.ch-sheet').forEach((x) => x.remove()); if (S.ch) { try { A.dropChannel(S.ch); } catch (e) { /* 무시 */ } S.ch = null; } };
      },
      unmount() { try { if (this.leave) this.leave(); } catch (e) { /* 무시 */ } if (this.ro) this.ro.disconnect(); if (this.L) this.L.end(); window.__chatRoom = null; refreshUnread(true); },
    };
    /* 알림을 눌러 들어옴: 그 친구와의 방으로 (앱이 준비되고 로그인이 확인된 뒤) */
    let want = null;
    function openLater(friend, room) {
      const ok = (x) => /^[0-9a-f-]{36}$/i.test(String(x || '')); if (!ok(friend) && !ok(room)) return; want = { friend: ok(friend) ? friend : '', room: ok(room) ? room : '' }; let n = 0;
      const tryGo = () => { if (!want) return; if (Pet.ready && signed()) { const w = want; want = null; Shell.go(Room, Object.assign({ back: () => Shell.go(Rank.Board, { tab: 'chat' }) }, w.room ? { room: w.room, friend: w.friend } : { friend: w.friend })); return; } if (++n < 40) setTimeout(tryGo, 500); };
      tryGo();
    }
    try { const hs = location.hash || '', mh = /[#&]chat=([0-9a-f-]{36})/i.exec(hs), mr = /[#&]room=([0-9a-f-]{36})/i.exec(hs); if (mh || mr) { openLater(mh && mh[1], mr && mr[1]); try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* 무시 */ } } } catch (e) { /* 무시 */ }
    try { if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && (e.data.lpChat || e.data.lpRoom)) openLater(e.data.lpChat, e.data.lpRoom); }); } catch (e) { /* 무시 */ }
    try { if (typeof Cloud !== 'undefined' && Cloud.onChange) Cloud.onChange(() => { if (signed()) start(); else { UN = 0; paintBadges(); } }); } catch (e) { /* 무시 */ }
    return { IC, Room, STICKERS, listTime, preview, signed, start, paintList, openWith, openLater, refreshUnread, badgeOn, paintBadges, suggest, stickerHTML, onNew(f) { listeners.add(f); return () => listeners.delete(f); }, get unread() { return UN; } };
  })();
  window.__chat = Chat;      // 확인용
