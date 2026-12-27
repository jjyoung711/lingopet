  /* ═════════ 고급 장난감 8종 (동물마다 2개) — 놀이 한 번을 끝까지 마치면 애정도 +50 ═════════
     · 가격·보유는 기존 상점 체계(코인, S.owned[id]). 놓아 두기만 해서는 오르지 않고, 놀이가 끝났을 때 한 번만 오름
     · 다시 쓰는 데 기다림·하루 한도 없음. 도중에 방을 나가면 완료로 치지 않음
     · 그림은 2D SVG. 펫은 원래 그림(표정 시트)을 그대로 쓰고 몸 전체의 이동·기울임·뜀으로 장난감과 맞닿는 동작을 보여 줌
       (원본 그림이 한 장짜리라 앞발·귀만 따로 움직이지는 못함)
     · 위치는 그 펫 그림의 입·머리 좌표(PET_MANIFEST)에서 계산 → 체형이 다른 품종도 입이 장난감에 닿음 */
  const HAM_TOY_DIR = 'assets/hamster-toys-v1/';
  const hamToyArt = (name, cls = '') => `<img class="hamtoy-art ${cls}" src="${HAM_TOY_DIR}${name}.webp" alt="" draggable="false">`;
  const hamToyReady = (names) => Promise.all(names.map(name => {
    const im = new Image(); im.src = HAM_TOY_DIR + name + '.webp';
    return im.decode();
  }));
  const PTOY_ART = {
    'dog.rope': '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M8 20c9-12 17 12 24 0s15-12 24 0" fill="none" stroke="#49A8F2" stroke-width="7.500" stroke-linecap="round"/><path d="M8 20c9-12 17 12 24 0s15-12 24 0" fill="none" stroke="#FF6F6F" stroke-width="7.500" stroke-dasharray="5 11" stroke-linecap="butt"/><circle cx="8" cy="20" r="6.500" fill="#FFC94D"/><circle cx="56" cy="20" r="6.500" fill="#7ED957"/></svg>',
    'cat.laser': '<svg viewBox="0 0 64 48" aria-hidden="true"><rect x="5" y="27" width="30" height="10" rx="5" transform="rotate(-22 20 32)" fill="#5E6E7E"/><rect x="26" y="20" width="9" height="10" rx="3" transform="rotate(-22 30 25)" fill="#8696A6"/><path d="M38 22l9-5" stroke="#FF4A4A" stroke-width="2.200" stroke-dasharray="3 3" stroke-linecap="round"/><circle cx="53" cy="14" r="10" fill="#FF4A4A" opacity=".22"/><circle cx="53" cy="14" r="5.500" fill="#FF3B3B"/></svg>',
    'cat.fly': '<svg viewBox="0 0 64 56" aria-hidden="true"><ellipse cx="32" cy="49" rx="24" ry="6" fill="#C9B8F5"/><rect x="28.500" y="26" width="7" height="24" rx="3.500" fill="#A48BEA"/><path d="M32 27C22 8 12 10 12 10" fill="none" stroke="#8E7AD6" stroke-width="2" stroke-linecap="round"/><g transform="translate(2 0)"><path d="M12 11C5 0-3 4-1 10s8 6 13 1z" fill="#FF8FB1"/><path d="M12 11c6-11 15-8 13-2s-8 6-13 2z" fill="#FFB3C8"/><rect x="11" y="4" width="2.200" height="13" rx="1.100" fill="#6B4E3D"/></g></svg>',
    'ham.maze': hamToyArt('maze-tunnel'),
    'ham.seed': hamToyArt('seed-puzzle'),
    'rab.carrot': '<svg viewBox="0 0 64 44" aria-hidden="true"><path d="M4 30c0-6 4-9 10-9h36c6 0 10 3 10 9v2c0 5-4 8-10 8H14C8 40 4 37 4 32z" fill="#63C174"/><path d="M8 27l3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6" fill="none" stroke="#3E9E55" stroke-width="2" stroke-linejoin="round"/><g fill="#2E8B45"><path d="M16 22c-3-8 1-12 1-12s3 5 1 12zM32 21c-3-9 1-13 1-13s3 6 1 13zM48 22c-3-8 1-12 1-12s3 5 1 12z"/></g><path d="M29 22h6l-1.500 7h-3z" fill="#FF8A3D"/></svg>',
    'rab.ball': '<svg viewBox="0 0 48 48" aria-hidden="true"><g class="pt-roll"><circle cx="24" cy="24" r="20" fill="#EBD3A2"/><path d="M7 16c12 9 22 9 34 0M7 32c12-9 22-9 34 0M17 5c-7 13-7 25 0 38M31 5c7 13 7 25 0 38M5 24h38" fill="none" stroke="#B98A4A" stroke-width="2.200" stroke-linecap="round"/><circle cx="24" cy="24" r="20" fill="none" stroke="#A9793B" stroke-width="2"/></g></svg>',
  };
  const PTOY_EXTRA = {
    mouse: '<svg viewBox="0 0 44 26" aria-hidden="true"><path d="M34 15c7 0 8-7 3-10" fill="none" stroke="#8A94A0" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="19" cy="15" rx="15" ry="9.500" fill="#B9C2CC"/><circle cx="9" cy="8" r="5.500" fill="#F7B6C2"/><circle cx="6" cy="15" r="1.800" fill="#2B2B2B"/><circle cx="3" cy="17" r="1.400" fill="#F28BA0"/></svg>',
    fly: '<svg viewBox="0 0 36 28" aria-hidden="true"><path class="pt-w1" d="M18 15C10 0 0 4 2 12s10 8 16 3z" fill="#FF8FB1"/><path class="pt-w2" d="M18 15c8-15 18-11 16-3s-10 8-16 3z" fill="#FFB3C8"/><rect x="16.800" y="6" width="2.400" height="16" rx="1.200" fill="#6B4E3D"/></svg>',
    stand: '<svg viewBox="0 0 60 34" aria-hidden="true"><ellipse cx="30" cy="26" rx="27" ry="7" fill="#C9B8F5"/><rect x="26" y="2" width="8" height="26" rx="4" fill="#A48BEA"/></svg>',
    lid: (c) => `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="${c}"/><circle cx="15" cy="15" r="13" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.600"/><circle cx="11" cy="11" r="3.400" fill="#fff" opacity=".65"/></svg>`,
    post: '<svg viewBox="0 0 40 60" aria-hidden="true"><ellipse cx="20" cy="54" rx="18" ry="5.500" fill="#B98A4A"/><rect x="15" y="8" width="10" height="46" rx="5" fill="#D9A866"/><rect x="15" y="8" width="10" height="46" rx="5" fill="none" stroke="#A9793B" stroke-width="1.600"/><circle cx="20" cy="9" r="7" fill="#E9BE7F" stroke="#A9793B" stroke-width="1.600"/></svg>',
    board: '<svg viewBox="0 0 150 46" aria-hidden="true"><rect x="2" y="12" width="146" height="30" rx="12" fill="#E8C48C"/><rect x="2" y="12" width="146" height="30" rx="12" fill="none" stroke="#C59B5C" stroke-width="2"/><g fill="#C59B5C" opacity=".55"><ellipse cx="35" cy="22" rx="15" ry="7"/><ellipse cx="75" cy="22" rx="15" ry="7"/><ellipse cx="115" cy="22" rx="15" ry="7"/></g></svg>',
    seed: '<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 1c7 7 8 16 0 24C2 17 3 8 10 1z" fill="#3B3B3B"/><path d="M10 4c1 6 1 12 0 18M6 8c1 5 1 9 0 13M14 8c-1 5-1 9 0 13" stroke="#F5F2E8" stroke-width="1.400" fill="none" stroke-linecap="round"/></svg>',
    mat: '<svg viewBox="0 0 160 40" aria-hidden="true"><path d="M4 22c0-7 5-10 13-10h126c8 0 13 3 13 10v4c0 6-5 10-13 10H17C9 36 4 32 4 26z" fill="#63C174"/><path d="M8 16l4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8" fill="none" stroke="#3E9E55" stroke-width="2.200" stroke-linejoin="round"/></svg>',
    top: '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 24C5 12 9 2 9 2s5 8 3 22zM10 24C2 16 1 8 1 8s8 4 10 16zM10 24c8-8 9-16 9-16s-8 4-10 16z" fill="#2E8B45"/></svg>',
    carrot: '<svg viewBox="0 0 22 50" aria-hidden="true"><path d="M11 18C5 6 9 0 9 0s5 6 3 18zM11 18C3 12 2 5 2 5s8 3 10 13zM11 18c8-6 9-13 9-13s-8 3-10 13z" fill="#2E8B45"/><path d="M4 18h14c0 12-3 24-7 31C7 42 4 30 4 18z" fill="#FF8A3D"/><path d="M7 26h5M8 33h4M9 40h3" stroke="#E36A1E" stroke-width="1.500" stroke-linecap="round"/></svg>',
  };
  const PToys = (() => {
    const A = (el, frames, opt) => el.animate(frames, Object.assign({ duration: 400, easing: 'ease-in-out', fill: 'forwards' }, opt));
    /* 156단계 장난감 도우미: 그림 조각 · 바닥에 놓기 · 입에 물기(문 자리 = gripPx) · 다가가기 */
    const TV = (id) => ACC_META[id].v.front, TP = (id) => ACC_META[id].play;
    function tEl(c, id, k) { const v = TV(id), w = Math.max(30 * ROOM_S, c.pw * k), hh = w * v.ah / v.aw, e = c.el('fx', `<span class="pt-fl"><img class="pt-im" src="${v.img}" alt="" draggable="false"></span>`, w, hh); e._fl = e.querySelector('.pt-fl'); e._im = e.querySelector('.pt-im'); return e; }
    const tGround = (c, e, id) => c.fy + 6 + (1 - TP(id).ground[1]) * e._h;
    /* 300단계(패치 A): 입에 무는 자리 — 펫이 바라보는 쪽에 맞춰 장난감의 잡는 점(grip)이 입을 따라감 (그림은 아래 가운데 기준) */
    /* 장난감의 끝(꼬리·도넛 윗부분)을 물고, 나머지는 얼굴 바깥 아래로 늘어뜨림(hang = 기우는 각도) → 얼굴을 덮거나 입이 장난감 위로 뚫고 나와 보이지 않게 */
    const tFlip = (c, k) => (c.face() > 0) === (k.grip[0] > .5), tAnchor = (c, k) => (tFlip(c, k) ? 1 - k.grip[0] : k.grip[0]);      // k = { grip: 무는 자리, hang } (그림 그대로의 좌표)
    function tHold(c, e, k) {
      const dx = (tAnchor(c, k) - .5) * e._w, dy = (k.grip[1] - .5) * e._h, mouth = c.mouth();
      e._fl.style.transform = `translate(${dx}px,${dy}px) rotate(${(k.hang || 0) * (c.face() > 0 ? 1 : -1)}deg) translate(${-dx}px,${-dy}px)${tFlip(c, k) ? ' scaleX(-1)' : ''}`;
      return [mouth.x - dx, mouth.y + (1 - k.grip[1]) * e._h];
    }
    const tLay = (c, e, k) => A(e._fl, [{ transform: e._fl.style.transform }, { transform: tFlip(c, k) ? 'scaleX(-1)' : 'none' }], { duration: 200 });      // 내려놓을 때 다시 바로 눕힘
    const CHEW = { dog: { grip: [.74, .34], hang: 20 }, cat: { grip: [.86, .38], hang: 25 }, rabbit: { grip: [.12, .8], hang: 70 }, hamster: { grip: [.89, .33], hang: 60 } };      // 씹는 장난감: 뼈다귀 끝 · 생선 꼬리 · 당근 끝 · 나무 막대 위쪽 끝(나머지는 앞발 쪽으로)
    async function tGo(c, x, gap) { const dir = c.sideOf(x, gap); await c.walk(x - dir * gap, true); c.turn(dir); }
    function holdProp(c, prop, holdPoint) {
      let active = true, frame = 0;
      const follow = () => {
        if (!active || !c.alive()) return;
        c.put(prop, ...holdPoint());
        frame = requestAnimationFrame(follow);
      };
      follow();
      return () => { active = false; cancelAnimationFrame(frame); };
    }
    function gripPoint(prop, x, y) {
      return {x: prop._x + (x - .5) * prop._w, y: prop._y - (1 - y) * prop._h};
    }
    async function pickUp(c, prop, point, grip) {
      let release = () => {};
      await c.reach(point, 400, async () => {
        if (!c.alive()) return;
        await c.move(prop, ...grip(), 110);
        release = holdProp(c, prop, grip);
      });
      return release;
    }
    const mouthGrip = (c, prop, x = .5, y = .42) => () => {
      const mouth = c.mouth();
      return [mouth.x + (.5 - (c.face() < 0 ? 1 - x : x)) * prop._w, mouth.y + (1 - y) * prop._h];
    };
    const fade = (c, list, ms = 220) => { list.forEach((e) => A(e, [{ opacity: 1 }, { opacity: 0 }], { duration: ms })); return c.wait(ms); };
    /* c = 방이 넘겨주는 도구
       W·H(무대 크기) · fy(발이 닿는 바닥 높이) · pw(펫 너비) · ratio(펫 그림 세로/가로)
       x()·face() · walk(px, run)·turn(dir)·jump(px)·hide(on)·feel(자세, ms)
       mouth() = 지금 입의 실제 위치(몸이 기울어도 따라감)
       body(frames, opt) = 몸 전체 움직임. 펫이 보는 쪽이 +x, 돌리는 중심은 발
       el(layer, html, w, h) = 장난감 조각 ('back' = 펫 뒤, 'fx' = 펫 앞) · put(el, x, y) = 아래 가운데를 (x, y)에 · move(el, x, y, ms)
       wait(ms)·later(fn, ms)·alive() · snd(효과음: 음소거를 따름) · spark(x, y) */
    async function squeakToy(c, id, width, squeezed, pitch, shake) {
      const toy = tEl(c, id, width), floor = tGround(c, toy, id);
      await c.deploy(toy, c.at, floor, true);
      await tGo(c, c.at, c.pw * .36);
      const [gripX, gripY] = TP(id).grip;
      const point = gripPoint(toy, tAnchor(c, TP(id)), gripY);
      const release = await pickUp(c, toy, point, () => tHold(c, toy, TP(id)));
      toy._im.style.transformOrigin = `${gripX * 100}% ${gripY * 100}%`;
      try {
        for (let i = 0; c.more(i, 3); i++) {
          const direction = i % 2 ? -1 : 1;
          c.body([{ transform: 'none' }, { transform: 'rotate(5deg)', offset: .28 }, { transform: `rotate(${-direction * shake}deg)`, offset: .57 }, { transform: `rotate(${direction * shake}deg)`, offset: .8 }, { transform: 'none' }], { duration: 470 });
          A(toy._im, [{ transform: 'none' }, { transform: squeezed, offset: .28 }, { transform: `rotate(${-direction * shake}deg)`, offset: .57 }, { transform: `rotate(${direction * shake}deg)`, offset: .8 }, { transform: 'none' }], { duration: 470, fill: 'none' });
          c.later(() => c.snd.peepToy(pitch + i % 3 * .04), 130);
          await c.wait(540);
        }
      } finally { release(); }
      tLay(c, toy, TP(id));
      await c.move(toy, toy._x, floor, 240, 'ease-in');
      c.snd.bounce(.3);
      await c.wait(180);
      await fade(c, [toy]);
    }
    const play = {
      async ball(c) {
        const size = Math.max(26 * ROOM_S, c.pw * .24), y = c.fy + 5;
        const ball = c.el('fx', c.icon('ball'), size, size), grip = mouthGrip(c, ball, .5, .16);      // 공 윗부분을 묾 → 코를 가리지 않음
        await c.deploy(ball, c.at, y, true);
        const dir = c.sideOf(c.at, c.pw * .34);
        await tGo(c, c.at, c.pw * .34);
        const release = await pickUp(c, ball, gripPoint(ball, .5, .16), grip);
        c.snd.pop();
        try {
          const near = c.x(), far = [c.W * .5, near - dir * c.pw * 1.2, near + dir * c.pw * 1.2, near - dir * c.pw * .8, near + dir * c.pw * .8].map(c.clamp).find((p) => Math.abs(p - near) > c.pw * .5 && c.can(p));
          for (let i = 0; c.more(i, 1); i++) {                          // 공을 물고 왔다 갔다 (가구에 막혀 갈 데가 없으면 제자리에서 흔듦)
            if (far != null) { await c.walk(i % 2 ? near : far, true); await c.wait(220); continue; }
            c.body([{ transform: 'none' }, { transform: 'rotate(-6deg)', offset: .3 }, { transform: 'rotate(6deg)', offset: .7 }, { transform: 'none' }], { duration: 440 });
            await c.wait(500);
          }
        } finally { release(); }
        await c.move(ball, c.rollTo(ball._x,ball._x+c.face()*size,size/2), y, 290, 'ease-in');
        c.snd.bounce(.45);
        await c.wait(380);
        await fade(c, [ball]);
      },
      async bone(c) {
        const size = Math.max(30 * ROOM_S, c.pw * .30), y = c.fy + 6;
        const icon = c.icon('bone'), wood = icon.includes('hamtoy-stick');
        if (wood) { await hamToyReady(['chew-stick']); if (!c.alive()) return; }
        const k = CHEW[c.sp] || CHEW.dog, bone = c.el('fx', `<span class="pt-fl">${icon}</span>`, size, size); bone._fl = bone.firstElementChild;
        await c.deploy(bone, c.at, y, true);
        await tGo(c, c.at, c.pw * .4);
        const release = await pickUp(c, bone, gripPoint(bone, tAnchor(c, k), k.grip[1]), () => tHold(c, bone, k));
        const art = bone._fl.firstElementChild;
        try {
          for (let i = 0; c.more(i, 4); i++) {
            c.body([{ transform: 'none' }, { transform: 'rotate(4deg)', offset: .35 }, { transform: 'rotate(-2deg)', offset: .68 }, { transform: 'none' }], { duration: 360 });
            if (art) {
              art.style.transformOrigin = `${k.grip[0] * 100}% ${k.grip[1] * 100}%`;
              A(art, [{ transform: 'none' }, { transform: 'rotate(-13deg)' }, { transform: 'rotate(9deg)' }, { transform: 'none' }], { duration: 360, fill: 'none' });
            }
            c.snd.clip('eat', { gain: .35, rate: 1.2 });
            await c.wait(390);
          }
        } finally { release(); }
        tLay(c, bone, k);
        await c.move(bone, bone._x, y, 240, 'ease-in');
        await fade(c, [bone]);
      },
      /* 강아지 B: 터그 로프 — 기둥에 묶인 로프를 물고 앞발로 버티며 뒤로 당김. 로프가 팽팽해졌다 느슨해짐 */
      async 'dog.rope'(c) {
        const gap = c.pw * .85, ph = c.pw * .52, dir = c.sideOf(c.at, gap);
        const stand = c.clamp(c.at - dir * gap), ax = c.fit(stand + dir * gap, ph / 3);
        const ay = c.fy + 6 - ph * .82;
        const post = c.el('back', PTOY_EXTRA.post, ph * .667, ph);
        c.put(post, ax, c.fy + 6);
        await c.deploy(post, ax, c.fy + 6);
        await c.walk(stand, true); c.turn(dir);
        const sv = c.el('fx', `<svg width="${c.W}" height="${c.H}" viewBox="0 0 ${c.W} ${c.H}" style="overflow:visible" aria-hidden="true"><path class="r1" fill="none" stroke="#49A8F2" stroke-width="7" stroke-linecap="round"/><path class="r2" fill="none" stroke="#FF6F6F" stroke-width="7" stroke-dasharray="6 12"/><circle class="k1" r="6.500" fill="#7ED957"/><circle class="k2" r="6" fill="#FFC94D"/></svg>`, c.W, c.H);
        sv.style.left = '0'; sv.style.top = '0';
        const r1 = sv.querySelector('.r1'), r2 = sv.querySelector('.r2'), k1 = sv.querySelector('.k1'), k2 = sv.querySelector('.k2');
        const mouth = c.mouth();
        const looseEnd = {x: mouth.x + (ax - mouth.x) * .35, y: Math.min(c.fy - c.pw * .11, mouth.y + c.pw * .24)};
        let slack = 1, on = true, goal = 1, grabbed = false;
        const draw = () => {
          if (!on || !c.alive()) return;
          slack += (goal - slack) * .22;
          const m = grabbed ? { x: c.mouth().x, y: c.mouth().y + 4 } : looseEnd, sag = slack * c.pw * .26;
          const line = `M ${ax} ${ay} Q ${(ax + m.x) / 2} ${(ay + m.y) / 2 + sag} ${m.x} ${m.y}`;
          r1.setAttribute('d', line); r2.setAttribute('d', line);
          k1.setAttribute('cx', ax); k1.setAttribute('cy', ay); k2.setAttribute('cx', m.x); k2.setAttribute('cy', m.y);
          requestAnimationFrame(draw);
        };
        draw();
        await c.reach(looseEnd, 480, () => { grabbed = true; c.snd.pop(); });
        await c.wait(160);
        for (let i = 0; c.more(i, 3); i++) {
          goal = 0;                                                       // 팽팽
          c.body([{ transform: 'none' }, { transform: `translate(${-c.pw * 0.2}px,4px) rotate(-12deg)`, offset: 0.32 }, { transform: `translate(${-c.pw * 0.25}px,5px) rotate(-14deg)`, offset: 0.5 }, { transform: `translate(${-c.pw * 0.2}px,4px) rotate(-11deg)`, offset: 0.68 }, { transform: `translate(${-c.pw * 0.24}px,5px) rotate(-13deg)`, offset: 0.82 }, { transform: 'none' }], { duration: 1150 });   // 앞발로 버티며 뒤로 당김
          c.later(() => c.snd.bounce(0.35), 380);
          await c.wait(1150);
          goal = 1;                                                       // 느슨
          await c.wait(330);
        }
        c.feel(['happy', 'wag'], 0); await c.wait(260); on = false; await fade(c, [sv, post]);
      },
      /* 고양이 A: 레이저 포인터 — 사용자가 바닥의 빨간 점을 손가락으로 움직이면 고양이가 고개를 돌려 쫓아가 뛰어들고(점은 달아남),
         충분히 쫓은 뒤 나온 쥐 장난감은 진짜로 잡음. 점을 움직이지 않으면 놀이가 끝나지 않고, 오래 그대로 두면 취소(보상 없음) */
      async 'cat.laser'(c) {
        const dot = c.el('fx', '<i class="pt-dot"></i>', 22, 22), y0 = c.fy + 9;
        c.put(dot, c.at, y0); A(dot, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 200, fill: 'none' });
        c.feel(['perk'], 0); c.hint('Move the red dot.');
        const aim = c.aim({ x: c.at, y: y0 }), NEED = 2400, IDLE = 6000;      // aim: 손가락이 가리키는 곳 + 실제로 점을 움직인 시간
        let run = true, pounces = 0;
        const follow = () => { if (!run || !c.alive()) return; const p = aim.pos(); c.put(dot, dot._x + (p.x - dot._x) * 0.35, dot._y + (p.y - dot._y) * 0.35); requestAnimationFrame(follow); };
        follow();
        c.more(0, 1);                                                     // 5초를 여기서부터 잼
        try {
          while (aim.moved() < NEED || pounces < 2 || c.more(0, 0)) {
            if (aim.idle() > IDLE) throw Object.assign(new Error('cancel'), { played: aim.moved() > 0 });      // 점을 움직이지 않음 → 완료 아님 (한 번도 안 움직였으면 놀이가 시작되지 않은 것)
            const tx = dot._x, dir = tx >= c.x() ? 1 : -1, gap = Math.abs(tx - c.x());
            c.turn(dir);
            if (gap > c.pw * 0.62) {                                            // 고개를 돌리고 쫓아감
              c.body([{ transform: 'none' }, { transform: 'translateY(3px) rotate(7deg)' }], { duration: 160 });
              await c.walk(c.x() + dir * Math.min(gap - c.pw * 0.45, c.pw * 0.8), true);
            } else if (aim.idle() < 900) {                                      // 가까이 왔을 때 점이 움직이는 중이면 앞발을 뻗으며 짧게 뜀
              c.body([{ transform: 'translateY(3px) rotate(7deg)' }, { transform: `translate(${c.pw * 0.14}px,-${c.pw * 0.24}px) rotate(-8deg)`, offset: 0.45 }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.3,.6,.4,1)' });
              pounces++; c.snd.pop(); await c.wait(430);
            } else await c.wait(120);
          }
        } finally { run = false; aim.stop(); c.hint(''); }
        const last = c.clamp(dot._x), y = c.fy + 6, ms = c.el('fx', PTOY_EXTRA.mouse, c.pw * 0.36, c.pw * 0.21);
        c.put(ms, last, y); A(ms, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 240, fill: 'none' }); fade(c, [dot], 200);
        await c.wait(260);
        const dir = last >= c.x() ? 1 : -1; c.turn(dir);
        c.body([{ transform: 'none' }, { transform: `translate(${c.pw * 0.1}px,-${c.pw * 0.28}px) rotate(-8deg)`, offset: 0.4 }, { transform: 'translate(5px,5px) rotate(10deg)', offset: 0.8 }, { transform: 'translate(3px,4px) rotate(7deg)' }], { duration: 560, easing: 'cubic-bezier(.3,.6,.4,1)' });
        await c.walk(last - dir * c.pw * 0.36, true);
        c.feel(['happy'], 0); c.snd.squeak();
        A(ms, [{ transform: 'none' }, { transform: 'rotate(-16deg) translateY(-3px)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'none' }], { duration: 560, fill: 'none' });   // 앞발 밑에서 쥐가 들썩
        await c.wait(600); c.body([{ transform: 'translate(3px,4px) rotate(7deg)' }, { transform: 'none' }], { duration: 200 });
        await fade(c, [ms]);
      },
      /* 고양이 B: 나비 회전 장난감 — 나비가 받침대 위에서 원을 그리며 오르내리고, 가까이 올 때마다 고양이가 톡 쳐서 되돌려 보냄 */
      async 'cat.fly'(c) {
        const bx = c.at, sw = c.pw * 0.62, sh = sw * 0.567, R = c.pw * 0.5, dir = c.sideOf(bx, R + c.pw * 0.4);
        const st = c.el('back', PTOY_EXTRA.stand, sw, sh); c.put(st, bx, c.fy + 8);
        const wy = c.fy + 8 - sh * 0.9, cy = c.fy - c.pw * 0.56;
        const wire = c.el('fx', '', 2, 2); wire.classList.add('pt-wire');
        const fw = c.pw * 0.42, fh = fw * 0.78, fl = c.el('fx', PTOY_EXTRA.fly, fw, fh);
        [fl.querySelector('.pt-w1'), fl.querySelector('.pt-w2')].forEach((w, i) => { w.style.transformBox = 'fill-box'; w.style.transformOrigin = i ? '0% 60%' : '100% 60%'; w.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(.4)' }], { duration: 150, iterations: Infinity, direction: 'alternate' }); });
        let a = dir > 0 ? 0 : Math.PI, spin = 1, on = true, last = 0, swing = 0, prev = performance.now();
        const place = () => { const t = performance.now() / 1000, fx = bx + Math.cos(a) * R, fy2 = cy + Math.sin(a) * R * 0.3 - Math.abs(Math.sin(t * 5)) * 7;
          c.put(fl, fx, fy2 + fh / 2); const len = Math.hypot(fx - bx, fy2 - wy);
          wire.style.left = bx + 'px'; wire.style.top = wy + 'px'; wire.style.width = len + 'px'; wire.style.transform = `rotate(${Math.atan2(fy2 - wy, fx - bx)}rad)`; };
        const tick = () => { if (!on || !c.alive()) return; const now = performance.now(), dt = Math.min(50, now - prev) / 1000; prev = now; a += 3.9 * dt * spin; place();
          const near = -Math.cos(a) * dir;                                 // 1 = 고양이 쪽 끝
          if (!swing && near > 0.5 && now - last > 520 && c.ready) { swing = now; c.body([{ transform: 'none' }, { transform: `translate(${c.pw * 0.12}px,-${c.pw * 0.2}px) rotate(-10deg)`, offset: 0.42 }, { transform: 'none' }], { duration: 380 }); }   // 앞발을 뻗어 톡
          if (swing && (near > 0.92 || now - swing > 240)) { swing = 0; last = now; spin = -spin; c.snd.pop(); c.spark(bx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.3); A(fl, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 240, fill: 'none' }); }
          requestAnimationFrame(tick); };
        place(); [st, fl, wire].forEach((e) => A(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'none' })); tick();
        await c.walk(bx - dir * (R + c.pw * 0.4), false); c.turn(dir); c.feel(['perk'], 0); c.ready = true;
        while (c.more(0, 0)) await c.wait(80);
        c.feel(['happy'], 0); await c.wait(480); on = false;
        await fade(c, [st, fl, wire]);
      },
      /* The same full-size hamster travels through a glass tunnel sized to its body. */
      async 'ham.maze'(c) {
        const diameter = Math.max(c.pw, c.pw * c.ratio) * 1.12;
        const low = c.clamp(0), high = c.clamp(c.W), available = high - low;
        const input = c.mazeLane?.input ?? Math.max(low + available * .13, Math.min(high - available * .73, c.at - available * .30));
        const exit = c.mazeLane?.exit ?? (input + available * .60);
        const span = exit - input, glassY = c.fy - c.pw * c.ratio * .47;
        const lift = 0;      // 12.77.12: 혹 모양 곡선 대신 곧은 유리 튜브 (줄무늬가 어지럽지 않게)
        const d = `M ${input} ${glassY} L ${exit} ${glassY}`;
        const tube = (layer, contents) => c.el(layer, `<svg viewBox="0 0 ${c.W} ${c.H}" aria-hidden="true">${contents}</svg>`, c.W, c.H);
        // Painted game sprites (same artwork split into fixed-size endcaps and flexible center).
        // Keep the original obstacle-tested path and front/back z order. The hamster is not resized.
        await hamToyReady(['maze-back-left','maze-back-middle','maze-back-right','maze-front-left','maze-front-middle','maze-front-right']);
        if (!c.alive()) return;
        const tw = diameter, rx = tw * .17, left = input - rx, y0 = glassY - tw / 2;
        const width = span + 2 * rx, cap = Math.min(tw * .46, width * .36), center = width - cap * 2;
        const raster = (layer, piece, x, w) => `<image href="${HAM_TOY_DIR}maze-${layer}-${piece}.webp" x="${x}" y="${y0}" width="${w}" height="${tw}" preserveAspectRatio="none"/>`;
        const art = layer => raster(layer,'left',left,cap) + raster(layer,'middle',left+cap,center) + raster(layer,'right',left+cap+center,cap);
        const back = tube('back', `<path class="pt-path" d="${d}" fill="none" stroke="none"/>${art('back')}`);
        const front = tube('fx', art('front'));
        [back, front].forEach(el => A(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, fill: 'none' }));
        await c.walk(Math.max(low, input - c.pw * .42), true); c.turn(1);
        await c.walk(input, false);
        if (!c.alive()) return;
        c.snd.pop();
        const path = back.querySelector('.pt-path');
        await c.crossTunnel(path, glassY, exit);
        if (!c.alive()) return;
        c.snd.pop();
        await c.walk(Math.min(high, exit + c.pw * .45), false);
        c.body([{ transform: 'none' }, { transform: `translateY(${-c.pw * .12}px)`, offset: .48 }, { transform: 'none' }], { duration: 360 });
        await c.wait(420);
        await fade(c, [back, front], 240);
      },
      /* 햄스터 B: 해바라기 보물찾기 — 낮은 판의 뚜껑을 앞발로 밀어 열고 숨은 씨앗을 찾아 볼에 넣고 오물오물 */
      async 'ham.seed'(c) {
        await hamToyReady(['seed-board','lid-orange','lid-green','lid-blue','seed']);
        if (!c.alive()) return;
        const bw = Math.min(c.W * 0.6, Math.max(120 * ROOM_S, c.pw * 1.9)), bh = bw * .333, bx = c.fit(c.at + c.pw * 0.2, bw / 2 + c.pw * 0.35, bw / 2), by = c.fy + 12, gap = bw * .30, ls = bw * .29, lh = ls * .70, ly = by - bh * .40;
        const bd = c.el('fx', hamToyArt('seed-board'), bw, bh); c.put(bd, bx, by);
        const hid = 1 + Math.floor(Math.random() * 2), sx = bx + (hid - 1) * gap;
        const seed = c.el('fx', hamToyArt('seed'), bw * .09, bw * .066); c.put(seed, sx, ly - bw * .02); seed.style.opacity = '0';
        const lids = ['lid-orange','lid-green','lid-blue'].map((name, i) => { const l = c.el('fx', hamToyArt(name), ls, lh); c.put(l, bx + (i - 1) * gap, ly); return l; });
        await c.deploy(bd, bx, by);
        lids.forEach(e => A(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'none' }));
        c.more(0, 1);
        for (const i of [0, 3 - hid, hid]) {
          const lx = bx + (i - 1) * gap;
          await c.walk(lx - c.pw * 0.5, false); c.turn(1);
          c.body([{ transform: 'none' }, { transform: `translate(${c.pw * 0.13}px,4px) rotate(11deg)`, offset: 0.45 }, { transform: `translate(${c.pw * 0.16}px,4px) rotate(12deg)`, offset: 0.7 }, { transform: 'none' }], { duration: 620 });      // 몸을 숙여 앞발로 뚜껑을 밂
          await c.wait(250);
          if (i === hid) seed.style.opacity = '1';
          A(lids[i], [{ transform: 'none' }, { transform: `translate(${ls * 0.78}px,-${ls * 0.34}px) rotate(48deg)` }], { duration: 340, easing: 'cubic-bezier(.3,.8,.4,1)' }); c.snd.pop();
          await c.wait(i === hid ? 380 : 520);
        }
        c.feel(['happy'], 0); c.spark(sx, ly - ls * 0.9);
        await c.wait(200);
        const m = c.mouth(); await c.move(seed, m.x, m.y + bw * 0.06, 340);      // 씨앗을 입으로
        seed.style.visibility = 'hidden';
        for (let k = 0; c.more(k, 4); k++) { c.body([{ transform: 'none' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], { duration: 240 }); c.snd.clip('eat', { gain: 0.3, rate: 1.4 }); await c.wait(250); }      // 볼이 오물오물
        await fade(c, [bd, ...lids]);
      },
      /* 토끼 A: 당근 뽑기 노즈워크 매트 — 코로 킁킁 살피다가 당근을 입으로 물고 고개를 젖혀 쏙 뽑음 */
      async 'rab.carrot'(c) {
        const mw = Math.min(c.W * 0.6, Math.max(130 * ROOM_S, c.pw * 1.7)), mh = mw * 0.25, mx = c.fit(c.at + c.pw * 0.2, mw / 2 + c.pw * 0.35, mw / 2), my = c.fy + 12, gap = mw * 0.28, ty = my - mh * 0.55;
        const mat = c.el('back', PTOY_EXTRA.mat, mw, mh); c.put(mat, mx, my);
        const tops = [-1, 0, 1].map((i) => { const t = c.el('back', PTOY_EXTRA.top, mw * 0.1, mw * 0.12); c.put(t, mx + i * gap, ty); return t; });
        await c.deploy(mat, mx, my);
        tops.forEach(e => A(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'none' }));
        const pick = 1 + Math.floor(Math.random() * 2);
        for (const i of [0, 3 - pick, pick]) {
          await c.walk(mx + (i - 1) * gap - c.pw * 0.46, i === 0); c.turn(1);      // 매트까지는 뛰어가고, 매트 위에서는 걸음
          c.body([{ transform: 'none' }, { transform: 'translate(6px,5px) rotate(11deg)', offset: 0.25 }, { transform: 'translate(3px,4px) rotate(8deg)', offset: 0.45 }, { transform: 'translate(7px,5px) rotate(12deg)', offset: 0.65 }, { transform: 'translate(4px,4px) rotate(9deg)', offset: 0.82 }, { transform: i === pick ? 'translate(7px,5px) rotate(12deg)' : 'none' }], { duration: 760 });      // 코를 대고 킁킁
          A(tops[i], [{ transform: 'none' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], { duration: 560, delay: 170, fill: 'none' });
          c.later(() => c.snd.pop(), 260);
          await c.wait(800);
        }
        const cx = mx + (pick - 1) * gap, cw = mw * 0.12, ch = cw * 2.27, base = ty + ch * 0.64;
        const car = c.el('fx', PTOY_EXTRA.carrot, cw, ch); c.put(car, cx, base); tops[pick].style.visibility = 'hidden';
        car.style.clipPath = 'inset(0 0 62% 0)';
        c.body([{ transform: 'translate(7px,5px) rotate(12deg)' }, { transform: `translate(0,-${c.pw * 0.07}px) rotate(-13deg)`, offset: 0.6 }, { transform: `translate(0,-${c.pw * 0.03}px) rotate(-8deg)` }], { duration: 620, easing: 'cubic-bezier(.3,1.3,.5,1)' });      // 물고 고개를 젖혀 쏙! (귀도 함께 뒤로)
        c.later(() => c.snd.bounce(0.5), 200);
        A(car, [{ transform: 'none', clipPath: 'inset(0 0 62% 0)' }, { transform: `translateY(-${ch * 0.7}px)`, clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)' });
        await c.wait(400);
        car.getAnimations().forEach((an) => an.cancel()); car.style.clipPath = ''; c.put(car, cx, base - ch * 0.7);
        const m = c.mouth(); c.feel(['happy'], 0);
        A(car, [{ transform: 'none' }, { transform: `translate(${m.x - cx + c.face() * cw * 0.6}px,${m.y + ch * 0.5 - (base - ch * 0.7)}px) rotate(${c.face() * 75}deg)` }], { duration: 300 });   // 입에 문 당근
        await c.wait(650);
        c.body([{ transform: `translate(0,-${c.pw * 0.03}px) rotate(-8deg)` }, { transform: 'none' }], { duration: 240 });
        await fade(c, [mat, car, ...tops]);
      },
      /* 토끼 B: 버드나무 공 — 코로 밀면 공이 돌면서 굴러가고, 따라가서 또 밀고, 마지막에 작게 깡충 */
      async 'rab.ball'(c) {
        const bs = c.pw * 0.4, y = c.fy + 8; let bx = c.at;
        const ball = c.el('fx', PTOY_ART['rab.ball'], bs, bs); await c.deploy(ball, bx, y, true);
        c.more(0, 1);
        const roll = ball.querySelector('.pt-roll'); roll.style.transformBox = 'fill-box'; roll.style.transformOrigin = '50% 50%'; let deg = 0;
        for (let i = 0; i < 2; i++) {
          const dir = c.sideOf(bx,c.pw*.5), to = c.rollTo(bx,c.clamp(bx + dir * c.W * (i === 1 ? 0.2 : 0.3)),bs/2);
          await c.walk(bx - dir * c.pw * 0.5, true); c.turn(dir);
          c.body([{ transform: 'none' }, { transform: 'translate(9px,4px) rotate(10deg)', offset: 0.5 }, { transform: 'none' }], { duration: 340 });      // 코로 톡 밂
          await c.wait(160); c.snd.bounce(0.4);
          const dist = to - bx, ms = 540, rot = dist / (bs / 2) * 57.3;
          c.move(ball, to, y, ms, 'cubic-bezier(.2,.7,.3,1)');
          A(roll, [{ transform: `rotate(${deg}deg)` }, { transform: `rotate(${deg + rot}deg)` }], { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)' }); deg += rot; bx = to;
          await c.wait(ms + 40);
        }
        const dir = c.sideOf(bx,c.pw*.52); await c.walk(bx - dir * c.pw * 0.52, true); c.turn(dir);
        c.feel(['happy'], 0);
        for (let i = 0; c.more(i, 1); i++) {                              // 깡충 — 공도 따라 통통
          c.body([{ transform: 'none' }, { transform: `translateY(-${c.pw * 0.3}px) rotate(-8deg)`, offset: 0.4 }, { transform: 'translateY(0) rotate(4deg)', offset: 0.8 }, { transform: 'none' }], { duration: 540, easing: 'cubic-bezier(.3,.6,.4,1)' }); c.snd.bounce(0.6);
          A(ball, [{ transform: 'none' }, { transform: `translateY(-${bs * 0.4}px)`, offset: 0.5 }, { transform: 'none' }], { duration: 420, delay: 120, fill: 'none' });
          await c.wait(600);
        }
        await fade(c, [ball]);
      },
      /* ── 156단계: 강아지 장난감 4종 (그림 = 액세서리 시트, 문 자리 gripPx · 바닥 자리 groundPivotPx) ── */
      /* Chew-and-squeak props follow the mouth all the way through the bite and release. */
      async 'toy-rubber-duck'(c) {
        await squeakToy(c, 'toy-rubber-duck', .34, 'scale(1.18,.63)', 1.04, 7);
      },
      async 'toy-donut-squeaker'(c) {
        await squeakToy(c, 'toy-donut-squeaker', .36, 'scale(.83,.85) skewY(-4deg)', .86, 4);
      },
      /* 바스락 붕어빵: 코로 툭툭 밀고 → 꼬리를 물고 흔들면 살짝 구겨지며 바스락 */
      async 'toy-bungeoppang'(c) {
        const id = 'toy-bungeoppang', d = tEl(c, id, .5); let x = c.at;
        await c.deploy(d, x, tGround(c, d, id));
        await tGo(c, x, c.pw * 0.5); const f = c.face();
        d._im.style.transformOrigin = '50% 100%';
        c.more(0, 1);
        for (let i = 0; i < 2; i++) {                                    // 코로 툭
          c.body([{ transform: 'none' }, { transform: 'translate(10px,6px) rotate(10deg)', offset: 0.4 }, { transform: 'none' }], { duration: 380 });
          await c.wait(150);
          const nx = c.rollTo(x,c.fit(x + f * c.pw * 0.12, d._w / 2),d._w/2);
          A(d._im, [{ transform: 'none' }, { transform: 'scale(.9,1.06) rotate(' + (f * 4) + 'deg)', offset: 0.35 }, { transform: 'none' }], { duration: 360, fill: 'none' });
          c.snd.crinkle(0.8); await c.move(d, nx, d._y, 260, 'ease-out'); x = nx;
          await c.wait(260);
          await c.walk(x - f * c.pw * 0.5, false); c.turn(f);
        }
        const [gripX, gripY] = TP(id).grip;
        const point = gripPoint(d, tAnchor(c, TP(id)), gripY);
        const release = await pickUp(c, d, point, () => tHold(c, d, TP(id)));
        d._im.style.transformOrigin = `${gripX * 100}% ${gripY * 100}%`;
        for (let i = 0; c.more(i, 3); i++) {                             // 도리도리 흔들며 바스락
          c.body([{ transform: 'none' }, { transform: 'rotate(-6deg)', offset: 0.25 }, { transform: 'rotate(6deg)', offset: 0.6 }, { transform: 'none' }], { duration: 440 });
          A(d._im, [{ transform: 'none' }, { transform: 'scale(.88,1.05) rotate(-10deg)', offset: 0.25 }, { transform: 'scale(.9,1.04) rotate(12deg)', offset: 0.6 }, { transform: 'none' }], { duration: 440, fill: 'none' });
          c.snd.crinkle(1); c.later(() => c.snd.crinkle(0.7), 220);
          await c.wait(520);
        }
        release(); tLay(c, d, TP(id)); await c.move(d, d._x, tGround(c, d, id), 240, 'ease-in'); c.snd.crinkle(0.5);
        await c.wait(300); await fade(c, [d]);
      },
    };
    const USE = { 'toy-rubber-duck': 'throw', 'toy-donut-squeaker': 'throw', 'toy-bungeoppang': 'place', ball: 'throw', bone: 'throw', 'rab.ball': 'throw', 'dog.rope': 'place', 'cat.fly': 'place', 'ham.maze': 'place', 'ham.seed': 'place', 'rab.carrot': 'place', 'cat.laser': 'aim' };
    const of = (sp) => PET_CONFIG.items.filter((it) => it.premium && it.sp === sp);
    return { play, of, USE };
  })();
