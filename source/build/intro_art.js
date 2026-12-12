/*@@people*/
    /* ─── 115단계: 다시 그린 그림 (동화책 느낌 — 그라데이션 · 부드러운 그림자 · 표정) ─── */
    function G(parent, stops, o = {}) {            // 그라데이션 하나 만들고 url(#id) 돌려줌
      const id = 'ia' + (++clipN), d = el('defs', null, parent);
      const gr = o.r ? el('radialGradient', { id, cx: o.cx || '50%', cy: o.cy || '40%', r: o.rr || '65%', fx: o.fx || o.cx || '50%', fy: o.fy || o.cy || '40%' }, d)
        : el('linearGradient', { id, x1: o.x1 || 0, y1: o.y1 || 0, x2: o.x2 == null ? 0 : o.x2, y2: o.y2 == null ? 1 : o.y2 }, d);
      stops.forEach(([off, col, op]) => el('stop', { offset: off, 'stop-color': col, 'stop-opacity': op == null ? 1 : op }, gr));
      return `url(#${id})`;
    }
    const BGS = { cool: ['#F8FBFE', '#E9F0F8', '#DCE8F5'], mint: ['#F4FCF8', '#E2F5EC', '#CDEBDD'], warm: ['#FFF9EF', '#FBEBD2', '#F3D9B0'], rose: ['#FFF8F4', '#FBE8DF', '#F4D3C6'] };
    function bgD(g, kind) {                         // 배경: 은은한 그라데이션 + 빛 번짐 + 옅은 점무늬
      const k = BGS[kind || 'cool'];
      el('rect', { x: 0, y: 0, width: 320, height: 240, fill: G(g, [[0, k[0]], [1, k[1]]]) }, g);
      el('circle', { cx: 292, cy: 18, r: 92, fill: G(g, [[0, '#fff', 0.75], [1, '#fff', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, g);
      el('circle', { cx: 18, cy: 232, r: 80, fill: G(g, [[0, k[2], 0.55], [1, k[2], 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, g);
      const pid = 'ip' + (++clipN), d = el('defs', null, g), pt = el('pattern', { id: pid, width: 16, height: 16, patternUnits: 'userSpaceOnUse' }, d);
      el('circle', { cx: 2, cy: 2, r: 1, fill: '#7A8CA0', opacity: 0.11 }, pt);
      el('rect', { x: 0, y: 0, width: 320, height: 240, fill: `url(#${pid})` }, g);
    }
    const shadowE = (g, cx, cy, rx, ry, op) => el('ellipse', { cx, cy, rx, ry, fill: G(g, [[0, '#3A2A1A', op || 0.22], [1, '#3A2A1A', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, g);
    function face(g, cx, cy, r, o = {}) {           // 동글동글 얼굴 (눈 반짝 · 볼 터치 · 눈썹)
      el('circle', { cx: cx - r * 0.98, cy: cy + r * 0.08, r: r * 0.22, fill: C.skin2 }, g);
      el('circle', { cx: cx + r * 0.98, cy: cy + r * 0.08, r: r * 0.22, fill: C.skin2 }, g);
      el('circle', { cx, cy, r, fill: G(g, [[0, '#FFE6D2'], [0.7, '#F8D0B0'], [1, '#EFBC97']], { r: 1, cx: '42%', cy: '36%', rr: '70%' }) }, g);
      const ex = r * 0.36, ey = cy + r * 0.08;
      [-1, 1].forEach((s) => {
        el('ellipse', { cx: cx + s * ex, cy: ey, rx: r * 0.1, ry: r * 0.13, fill: '#2A2120' }, g);
        el('circle', { cx: cx + s * ex + r * 0.035, cy: ey - r * 0.05, r: r * 0.04, fill: '#fff' }, g);
        el('path', { d: `M${cx + s * ex - r * 0.16} ${ey - r * 0.3}Q${cx + s * ex} ${ey - r * 0.4} ${cx + s * ex + r * 0.16} ${ey - r * 0.3}`, fill: 'none', stroke: o.brow || '#3A2C26', 'stroke-width': r * 0.075, 'stroke-linecap': 'round' }, g);
        el('ellipse', { cx: cx + s * r * 0.6, cy: ey + r * 0.32, rx: r * 0.17, ry: r * 0.11, fill: '#F59AA0', opacity: 0.55 }, g);
      });
      el('path', { d: `M${cx - r * 0.05} ${ey + r * 0.2}q${r * 0.05} ${r * 0.07} ${r * 0.1} 0`, fill: 'none', stroke: '#D9967A', 'stroke-width': r * 0.06, 'stroke-linecap': 'round' }, g);
    }

    /* ─── 마을 사람 (한복 · 상투 · 흰 동정 · 고름), local box ~100×160 ─── */
    function person(g, R) {
      shadowE(g, 50, 161, 44, 7);
      const robe = G(g, [[0, '#9BCBF0'], [1, '#5E97D2']]);
      el('path', { d: 'M10 162Q11 116 30 102Q40 96 50 95Q60 96 70 102Q89 116 90 162Z', fill: robe }, g);
      el('path', { d: 'M14 162Q16 128 26 112L30 162Z', fill: '#4F86C2', opacity: 0.5 }, g);
      el('path', { d: 'M86 162Q84 128 74 112L70 162Z', fill: '#4F86C2', opacity: 0.35 }, g);
      el('path', { d: 'M22 150Q18 126 30 106L36 112Q30 130 32 150Z', fill: '#86BBE8' }, g);          // 소매
      el('path', { d: 'M78 150Q82 126 70 106L64 112Q70 130 68 150Z', fill: '#86BBE8' }, g);
      el('circle', { cx: 27, cy: 152, r: 6.5, fill: C.skin }, g); el('circle', { cx: 73, cy: 152, r: 6.5, fill: C.skin }, g);
      el('path', { d: 'M36 97L50 122L64 97', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);   // 동정
      el('path', { d: 'M50 122L50 162', stroke: '#4F86C2', 'stroke-width': 1.6, opacity: 0.6 }, g);
      el('path', { d: 'M52 122q9 4 12 13M52 122q4 9 1 19', fill: 'none', stroke: '#E8667A', 'stroke-width': 3.6, 'stroke-linecap': 'round' }, g);   // 고름
      el('circle', { cx: 52, cy: 122, r: 3.4, fill: '#E8667A' }, g);
      el('rect', { x: 43, y: 86, width: 14, height: 12, rx: 4, fill: C.skin2 }, g);
      face(g, 50, 62, 28);
      el('path', { d: 'M21 60Q19 30 50 29Q81 30 79 60Q73 47 61 44Q55 49 50 44Q44 49 38 44Q27 47 21 60Z', fill: G(g, [[0, '#3C3431'], [1, '#221C1A']]) }, g);   // 머리
      el('path', { d: 'M30 41Q40 34 52 34', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: 0.25 }, g);
      el('path', { d: 'M22 47Q50 39 78 47', fill: 'none', stroke: '#1A1514', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);   // 망건
      el('ellipse', { cx: 50, cy: 24, rx: 9, ry: 10, fill: '#2A2321' }, g); el('path', { d: 'M46 19q4-3 8 0', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: 0.3, 'stroke-linecap': 'round' }, g);   // 상투
      R.mouth = el('path', { d: 'M42 75Q50 83 58 75', fill: 'none', stroke: '#7A3B36', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
    }

    /* ─── 세종대왕 (익선관 · 곤룡포 · 금빛 용 보 · 옥대 · 수염), local box ~130×218 ─── */
    function king(g) {
      shadowE(g, 65, 216, 60, 8);
      const hatG = G(g, [[0, '#3A3A42'], [1, '#141418']]);
      el('path', { d: 'M44 46Q41 27 54 26Q64 27 63 42Z', fill: hatG }, g);          // 익선 (뒤에 둥글게 솟은 두 날개)
      el('path', { d: 'M86 46Q89 27 76 26Q66 27 67 42Z', fill: hatG }, g);
      el('path', { d: 'M48 32Q53 29 58 31M72 31Q77 29 82 32', fill: 'none', stroke: '#fff', 'stroke-width': 1.4, opacity: 0.22, 'stroke-linecap': 'round' }, g);
      const robe = G(g, [[0, '#E2554A'], [0.55, '#C8372D'], [1, '#A42820']]);
      el('path', { d: 'M5 218Q6 150 26 132Q44 118 65 116Q86 118 104 132Q124 150 125 218Z', fill: robe }, g);
      el('path', { d: 'M10 218Q12 168 24 146L34 218Z', fill: '#9C241D', opacity: 0.55 }, g);
      el('path', { d: 'M120 218Q118 168 106 146L96 218Z', fill: '#9C241D', opacity: 0.4 }, g);
      el('path', { d: 'M30 210Q26 176 34 150', fill: 'none', stroke: '#F07A6E', 'stroke-width': 2, opacity: 0.45, 'stroke-linecap': 'round' }, g);
      el('path', { d: 'M100 210Q104 176 96 150', fill: 'none', stroke: '#F07A6E', 'stroke-width': 2, opacity: 0.35, 'stroke-linecap': 'round' }, g);
      const gold = G(g, [[0, '#FFE6A0'], [0.5, '#F2C24E'], [1, '#C99224']], { r: 1, cx: '40%', cy: '35%', rr: '70%' });
      const roundel = (cx, cy, r) => {             // 금빛 용 무늬 보
        el('circle', { cx, cy, r: r + 1.5, fill: '#8E1F18', opacity: 0.35 }, g);
        el('circle', { cx, cy, r, fill: gold }, g);
        el('circle', { cx, cy, r: r * 0.78, fill: 'none', stroke: '#B07A16', 'stroke-width': Math.max(1, r * 0.08) }, g);
        el('path', { d: `M${cx - r * 0.45} ${cy + r * 0.2}q${r * 0.25} ${-r * 0.65} ${r * 0.6} ${-r * 0.3}q${r * 0.35} ${r * 0.3} ${-r * 0.05} ${r * 0.5}q${-r * 0.3} ${r * 0.1} ${-r * 0.2} ${-r * 0.2}`, fill: 'none', stroke: '#A36D12', 'stroke-width': Math.max(1.2, r * 0.13), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        el('circle', { cx: cx + r * 0.3, cy: cy - r * 0.32, r: r * 0.08, fill: '#A36D12' }, g);
      };
      roundel(28, 142, 9); roundel(102, 142, 9); roundel(65, 162, 19);
      el('path', { d: 'M18 186Q65 196 112 186L112 196Q65 206 18 196Z', fill: G(g, [[0, '#3A3A40'], [1, '#1E1E22']]) }, g);   // 옥대
      [32, 48, 82, 98].forEach((x) => { el('rect', { x: x - 4, y: 188 + (x < 65 ? (x - 32) * 0.12 : (98 - x) * 0.12), width: 8, height: 6, rx: 1.5, fill: '#9FD9C0' }, g); });
      el('rect', { x: 59, y: 193, width: 12, height: 8, rx: 2, fill: '#F2C24E' }, g);
      el('path', { d: 'M42 122Q65 140 88 122', fill: 'none', stroke: '#8E1F18', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);       // 둥근 깃
      el('path', { d: 'M47 123Q65 135 83 123', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
      el('rect', { x: 55, y: 100, width: 20, height: 20, rx: 5, fill: C.skin2 }, g);
      face(g, 65, 80, 28, { brow: '#2B2220' });
      el('path', { d: 'M37 70Q36 41 65 40Q94 41 93 70Z', fill: hatG }, g);                                 // 익선관 몸체
      el('path', { d: 'M34 64Q65 58 96 64L96 73Q65 67 34 73Z', fill: '#101013' }, g);
      el('path', { d: 'M46 50Q56 44 66 44', fill: 'none', stroke: '#fff', 'stroke-width': 2.2, opacity: 0.22, 'stroke-linecap': 'round' }, g);
      el('path', { d: 'M65 98.5Q58 96 54 100Q52 101 51 99.5Q55 101.5 59 100.5Q62 100 65 101Q68 100 71 100.5Q75 101.5 79 99.5Q78 101 76 100Q72 96 65 98.5Z', fill: '#2B2220' }, g);           // 콧수염 (끝이 살짝 올라감)
      el('path', { d: 'M58 104Q65 124 72 104Q65 108 58 104Z', fill: '#2B2220' }, g);                     // 턱수염
      el('path', { d: 'M61 100q4 3 8 0', fill: 'none', stroke: '#B5585A', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g);
    }

/*@@past*/
      past(g) {
        const R = {};
        bgD(g, 'warm');
        el('rect', { x: 0, y: 200, width: 320, height: 40, fill: G(g, [[0, '#E7CB9C'], [1, '#D9B47D']]) }, g);          // 마루
        [0, 1, 2, 3, 4, 5].forEach((k) => el('path', { d: `M${k * 64 - 10} 200L${k * 64 + 20} 240`, stroke: '#C9A26C', 'stroke-width': 1.2, opacity: 0.6 }, g));
        el('path', { d: 'M0 200H320', stroke: '#C59B62', 'stroke-width': 2 }, g);
        R.rain = '金土門王中大小上下心手目耳口田石雨花草竹馬牛羊魚鳥文書語言字道生'.split('').map((c, i) => { const t = txt(g, 14 + ((i * 53) % 292), 14 + ((i * 41) % 214), c, { cls: 'hz', size: 12 + (i % 4) * 3, fill: '#B89A68' }); hide(t); return t; });
        R.person = ag(at(g, 18, 70)); person(R.person, R); hide(R.person);
        R.bub = ag(at(g, 0, 0));
        el('path', { d: 'M108 57h60a14 14 0 0 1 14 14v12a14 14 0 0 1-14 14h-40l-12 12 2-12h-10a14 14 0 0 1-14-14v-12a14 14 0 0 1 14-14z', fill: '#3A2A1A', opacity: 0.08, transform: 'translate(-12 0)' }, R.bub);
        el('path', { d: 'M108 54h60a14 14 0 0 1 14 14v12a14 14 0 0 1-14 14h-40l-12 12 2-12h-10a14 14 0 0 1-14-14v-12a14 14 0 0 1 14-14z', fill: '#fff', stroke: '#E9DCC4', 'stroke-width': 1.5, transform: 'translate(-14 0)' }, R.bub);
        R.waves = el('g', { class: 'pulse' }, R.bub);
        ['M120 66Q126 74 120 82', 'M130 61Q139 74 130 87', 'M140 57Q152 74 140 91'].forEach((d) => el('path', { d, fill: 'none', stroke: C.c1, 'stroke-width': 3, 'stroke-linecap': 'round' }, R.waves));
        R.q2 = txt(R.bub, 132, 75, '?', { size: 26, fill: C.hl, weight: 800 }); hide(R.q2, R.bub);
        const sc = at(g, 186, 34); R.scroll = ag(sc); R.scroll.style.transformOrigin = '50% 0%'; R.scroll.style.transform = 'scaleY(0)';
        el('rect', { x: 4, y: 12, width: 116, height: 158, rx: 3, fill: '#3A2A1A', opacity: 0.12 }, R.scroll);
        el('rect', { x: 0, y: 6, width: 116, height: 158, rx: 3, fill: G(R.scroll, [[0, '#FFFBF0'], [1, '#F3E5C4']]) }, R.scroll);
        el('path', { d: 'M6 12V158M110 12V158', stroke: '#E6D3A6', 'stroke-width': 1.2 }, R.scroll);
        const wood = G(R.scroll, [[0, '#B98656'], [0.5, '#8A5A33'], [1, '#6B4426']]);
        [0, 160].forEach((y) => {
          el('rect', { x: -6, y, width: 128, height: 11, rx: 5.5, fill: wood }, R.scroll);
          el('rect', { x: -2, y: y + 2, width: 120, height: 2.4, rx: 1.2, fill: '#fff', opacity: 0.2 }, R.scroll);
          el('circle', { cx: -8, cy: y + 5.5, r: 6.5, fill: '#5A3820' }, R.scroll); el('circle', { cx: 124, cy: y + 5.5, r: 6.5, fill: '#5A3820' }, R.scroll);
        });
        R.q = txt(R.scroll, 58, 86, '?', { size: 60, fill: '#D8C7A3', weight: 800 }); hide(R.q);
        R.hz = '天地人山水木日月火'.split('').map((c, i) => { const t = txt(R.scroll, 22 + (i % 3) * 36, 42 + Math.floor(i / 3) * 44, c, { cls: 'hz', size: 30, fill: '#3B2F2A' }); hide(t); return t; });
        R.tag = pill(g, 160, 216, 'thousands of characters', { fill: C.hl }); hide(R.tag);
        return R;
      },
/*@@king*/
      king(g) {
        const R = {};
        bgD(g, 'rose');
        // 일월오봉도 병풍 (해 · 달 · 다섯 봉우리) — 왕 뒤
        const scr = at(g, 6, 18), so = el('g', { opacity: 0.62 }, scr);
        el('rect', { x: 0, y: 0, width: 150, height: 182, rx: 6, fill: G(so, [[0, '#2F5D8C'], [1, '#1E3F66']]) }, so);
        [37.5, 75, 112.5].forEach((x) => el('path', { d: `M${x} 0V182`, stroke: '#0F2744', 'stroke-width': 1.5, opacity: 0.6 }, so));
        el('circle', { cx: 30, cy: 34, r: 12, fill: '#E24A3B' }, so); el('circle', { cx: 120, cy: 34, r: 11, fill: '#F4F1E6' }, so);
        el('path', { d: 'M0 150L16 104L30 126L48 78L66 120L75 60L86 120L104 78L120 126L134 104L150 150V182H0Z', fill: G(so, [[0, '#4FA889'], [1, '#2E7A63']]) }, so);
        el('path', { d: 'M0 160Q20 150 40 160T80 160T120 160T150 160V182H0Z', fill: '#E9F2F5', opacity: 0.8 }, so);
        el('rect', { x: -4, y: 176, width: 158, height: 10, rx: 3, fill: '#7A4A2A' }, scr);
        R.king = ag(at(g, 14, 22)); king(R.king); hide(R.king);
        R.name = ag(at(g, 0, 0));
        txt(R.name, 230, 88, 'King Sejong', { size: 21, weight: 800 }); txt(R.name, 230, 113, 'the Great', { size: 15, fill: C.ink2, weight: 700 }); txt(R.name, 230, 140, '1397–1450', { size: 13, fill: C.mute, weight: 700 });
        hide(R.name);
        R.year = txt(g, 236, 70, '1443', { size: 42, fill: C.red, weight: 800 }); hide(R.year);
        const L = ['ㄱ', 'ㄴ', 'ㅁ', 'ㅅ', 'ㅇ', 'ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ'];
        R.jamo = L.map((ch, i) => {
          const x = i < 10 ? 172 + (i % 5) * 33 : 238, y = i < 5 ? 128 : i < 10 ? 166 : 204;
          const P = at(g, x, y), t = ag(P);
          el('circle', { cx: 0.8, cy: 2.2, r: 15, fill: '#6A2A1A', opacity: 0.1 }, t);
          el('circle', { cx: 0, cy: 0, r: 15, fill: '#fff', stroke: '#F0DCD3', 'stroke-width': 1.4 }, t);
          glyph(t, ch, { x: -10, y: -10, s: 20, color: i < 5 ? C.c1 : C.c2, sw: 4.8 });
          hide(t); return { g: t, dx: 92 - x, dy: 170 - y };
        });
        return R;
      },
/*@@book*/
      book(g) {
        const R = {};
        bgD(g, 'warm');
        R.book = ag(at(g, 30, 36));
        el('rect', { x: 6, y: 9, width: 112, height: 160, rx: 6, fill: '#3A2A1A', opacity: 0.16 }, R.book);
        [3, 2, 1].forEach((k) => el('rect', { x: k * 1.6, y: k * 1.6, width: 112, height: 160, rx: 5, fill: '#F7EEDB', stroke: '#E2D2AE', 'stroke-width': 0.8 }, R.book));   // 책장 두께
        el('rect', { x: 0, y: 0, width: 112, height: 160, rx: 5, fill: G(R.book, [[0, '#E6C77E'], [0.6, '#D6B05E'], [1, '#C29A45']], { x2: 1, y2: 1 }) }, R.book);
        el('rect', { x: 0, y: 0, width: 112, height: 160, rx: 5, fill: 'none', stroke: '#B88E3C', 'stroke-width': 1.4 }, R.book);
        el('path', { d: 'M97 0V160', stroke: '#B88E3C', 'stroke-width': 1.4 }, R.book);
        [16, 48, 80, 112, 144].forEach((y) => { el('circle', { cx: 104, cy: y, r: 2.2, fill: '#8A6A2A' }, R.book); el('path', { d: `M104 ${y}H113`, stroke: '#B3342B', 'stroke-width': 3, 'stroke-linecap': 'round' }, R.book); });
        el('path', { d: 'M104 16V144', stroke: '#B3342B', 'stroke-width': 1.6, opacity: 0.7 }, R.book);
        el('rect', { x: 12, y: 12, width: 34, height: 120, rx: 2, fill: '#FFFDF6', stroke: '#CDB77A', 'stroke-width': 1.2 }, R.book);
        el('rect', { x: 15, y: 15, width: 28, height: 114, fill: 'none', stroke: '#E2D3A8', 'stroke-width': 0.8 }, R.book);
        const HZ = '訓民正音'.split('');
        HZ.forEach((c, i) => txt(R.book, 29, 32 + i * 26, c, { cls: 'hz', size: 20, fill: '#2B2521' }));
        el('path', { d: 'M8 6Q40 2 60 10', fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0.25, 'stroke-linecap': 'round' }, R.book);
        hide(R.book);
        R.badge = ag(at(g, 152, 42));
        el('circle', { cx: 1, cy: 2.5, r: 24, fill: '#6A1A14', opacity: 0.18 }, R.badge);
        el('circle', { cx: 0, cy: 0, r: 24, fill: G(R.badge, [[0, '#E0544A'], [1, '#B02A22']], { r: 1, cx: '40%', cy: '35%' }) }, R.badge);
        el('circle', { cx: 0, cy: 0, r: 19.5, fill: 'none', stroke: '#fff', 'stroke-width': 1.2, opacity: 0.55 }, R.badge);
        txt(R.badge, 0, 1, '1446', { size: 13.5, fill: '#fff', weight: 800 }); hide(R.badge);
        const GLOSS = ['teach', 'people', 'correct', 'sounds'];
        R.gloss = HZ.map((c, i) => {
          const cx = i % 2 ? 272 : 206, cy = i < 2 ? 80 : 168, P = at(g, cx, cy), t = ag(P);
          el('rect', { x: -29, y: -35, width: 60, height: 76, rx: 14, fill: '#3A2A1A', opacity: 0.08 }, t);
          el('rect', { x: -30, y: -38, width: 60, height: 76, rx: 14, fill: '#fff', stroke: '#EADFC9', 'stroke-width': 1.4 }, t);
          txt(t, 0, -9, c, { cls: 'hz', size: 30, fill: '#2B2521' }); txt(t, 0, 23, GLOSS[i], { size: 12.5, fill: C.ink2, weight: 700 });
          hide(t); return { g: t, dx: 30 + 29 - cx, dy: 36 + 32 + i * 26 - cy };
        });
        const cid = 'ipc' + (++clipN), cp = el('clipPath', { id: cid }, g); el('rect', { x: 170, y: 20, width: 140, height: 92 }, cp);
        R.morn = ag(at(g, 0, 0));
        el('rect', { x: 174, y: 24, width: 132, height: 88, rx: 14, fill: G(R.morn, [[0, '#FFE9C7'], [1, '#FFD9A8']]) }, R.morn);
        const sunWrap = el('g', { 'clip-path': `url(#${cid})` }, R.morn);
        R.sun = ag(sunWrap);
        el('circle', { cx: 240, cy: 112, r: 40, fill: G(R.sun, [[0, '#FFE08A', 0.8], [1, '#FFE08A', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, R.sun);
        el('circle', { cx: 240, cy: 112, r: 22, fill: G(R.sun, [[0, '#FFE58F'], [1, '#F2A93B']], { r: 1, cx: '40%', cy: '35%' }) }, R.sun);
        [0, 1, 2, 3, 4].forEach((k) => { const a = Math.PI * (0.1 + k * 0.2); el('path', { d: `M${240 + 30 * Math.cos(a)} ${112 - 30 * Math.sin(a)}L${240 + 40 * Math.cos(a)} ${112 - 40 * Math.sin(a)}`, stroke: '#F2B23E', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, R.sun); });
        R.sun.style.transform = 'translateY(40px)';
        el('path', { d: 'M174 112Q200 96 222 108Q246 92 270 106Q290 98 306 108V112H174Z', fill: '#8CC79A' }, R.morn);
        el('path', { d: 'M176 112H304', stroke: '#6FAF7E', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, R.morn);
        txt(R.morn, 240, 130, 'one morning', { size: 13, fill: C.ink2, weight: 700 });
        hide(R.morn);
        R.cal = ag(at(g, 240, 188));
        el('rect', { x: -33, y: -25, width: 68, height: 56, rx: 12, fill: '#3A2A1A', opacity: 0.1 }, R.cal);
        el('rect', { x: -34, y: -28, width: 68, height: 56, rx: 12, fill: '#fff', stroke: '#EADFC9', 'stroke-width': 1.5 }, R.cal);
        el('path', { d: 'M-34 -16V-16a12 12 0 0 1 12-12h44a12 12 0 0 1 12 12V-14H-34Z', fill: G(R.cal, [[0, '#E0544A'], [1, '#C0372D']]) }, R.cal);
        [-16, 16].forEach((x) => { el('rect', { x: x - 2.5, y: -33, width: 5, height: 11, rx: 2.5, fill: '#6B7580' }, R.cal); });
        txt(R.cal, 0, 6, '10', { size: 22, weight: 800 }); txt(R.cal, 0, 22, 'days', { size: 10.5, fill: C.ink2, weight: 700 });
        hide(R.cal);
        return R;
      },
/*@@today*/
      today(g) {
        const R = {};
        bgD(g, 'mint');
        el('path', { d: 'M0 214Q60 196 120 210T240 206T320 210V240H0Z', fill: '#BFE6D2', opacity: 0.6 }, g);
        [[36, 30, '#FFC94D'], [290, 34, '#7EB6F5'], [48, 150, '#F59AA0'], [276, 146, '#9ED8B8'], [120, 18, '#F2A65A'], [206, 22, '#B79BF2']].forEach(([x, y, c], i) => el('rect', { x, y, width: 7, height: 7, rx: 1.5, fill: c, opacity: 0.55, transform: `rotate(${i * 27} ${x + 3.5} ${y + 3.5})` }, g));
        R.word = txt(g, 160, 92, '한글', { cls: 'kr', size: 78, weight: 800, fill: G(g, [[0, '#1E9E6A'], [1, '#1C6FB5']]) }); hide(R.word);
        R.cal = ag(at(g, 160, 184));
        el('rect', { x: -92, y: -28, width: 188, height: 64, rx: 18, fill: '#1A4A3A', opacity: 0.1 }, R.cal);
        el('rect', { x: -94, y: -32, width: 188, height: 64, rx: 18, fill: '#fff', stroke: '#D8EDE3', 'stroke-width': 1.4 }, R.cal);
        el('rect', { x: -84, y: -23, width: 46, height: 46, rx: 12, fill: G(R.cal, [[0, '#E0544A'], [1, '#C0372D']]) }, R.cal);
        txt(R.cal, -61, -9, 'OCT', { size: 10.5, fill: '#fff', weight: 800 }); txt(R.cal, -61, 9, '9', { size: 21, fill: '#fff', weight: 800 });
        txt(R.cal, -26, -8, 'Hangul Day', { size: 15.5, weight: 800, anchor: 'start' }); txt(R.cal, -26, 12, 'every year', { size: 12.5, fill: C.ink2, weight: 700, anchor: 'start' });
        hide(R.cal);
        R.sp = sparkles(g, [[64, 46, 9], [262, 58, 7], [84, 128, 6], [248, 124, 10], [160, 22, 6]]);
        return R;
      },
/*@@mouth*/
      mouth(g) {
        const R = {};
        bgD(g, 'cool');
        const H = at(g, 4, 6); R.head = ag(H); hide(R.head);
        const skin = G(R.head, [[0, '#FFE3CE'], [0.6, '#F8CDAB'], [1, '#EDB892']], { x2: 1, y2: 0.3 });
        el('path', { d: 'M70 12C44 16 30 40 30 60L22 79Q18 87 28 89L31 92L29 99L33 105L29 112L33 118Q33 138 47 146Q63 154 86 150L88 234L158 234L158 174Q194 152 196 100Q198 26 128 10Q98 4 70 12Z', fill: skin }, R.head);
        el('path', { d: 'M88 196L88 234L158 234L158 186Q130 200 88 196Z', fill: '#E2A985', opacity: 0.55 }, R.head);                // 목 그늘
        el('path', { d: 'M70 12C44 16 34 34 32 46Q62 30 112 30Q150 32 182 62Q170 18 128 10Q98 4 70 12Z', fill: G(R.head, [[0, '#3C3431'], [1, '#1F1A18']]) }, R.head);
        el('path', { d: 'M62 20Q96 12 132 22', fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0.18, 'stroke-linecap': 'round' }, R.head);
        el('ellipse', { cx: 162, cy: 88, rx: 11, ry: 16, fill: '#F0BE9C' }, R.head);                                             // 귀
        el('path', { d: 'M160 78Q168 84 164 96Q160 100 158 94', fill: 'none', stroke: '#D9987A', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, R.head);
        el('ellipse', { cx: 58, cy: 56, rx: 3.6, ry: 4.4, fill: '#2A2120' }, R.head); el('circle', { cx: 59.4, cy: 54.4, r: 1.3, fill: '#fff' }, R.head);
        el('path', { d: 'M50 46q8-5 16 0', fill: 'none', stroke: '#2F2522', 'stroke-width': 3, 'stroke-linecap': 'round' }, R.head);
        el('ellipse', { cx: 66, cy: 76, rx: 9, ry: 6, fill: '#F59AA0', opacity: 0.4 }, R.head);
        el('path', { d: 'M38 99L47 92Q64 72 92 72Q116 72 130 86L141 98L143 234L116 234L116 152Q104 130 82 128L50 120L40 112Z', fill: G(R.head, [[0, '#A23D57'], [1, '#6E2236']], { x2: 1, y2: 1 }) }, R.head);
        el('path', { d: 'M124 84Q131 89 131 99Q128 104 124 99Q122 92 124 84Z', fill: '#C05C74' }, R.head);
        R.tongue = el('path', { d: 'M46 113Q52 108 64 108Q94 104 112 110Q124 118 122 142L120 190L104 190Q100 148 82 132L52 124Z', fill: G(R.head, [[0, '#F9A8B8'], [1, '#E57C93']]) }, R.head);
        el('path', { d: 'M41 95L48 92L50 103L44 103Z', fill: '#fff' }, R.head); el('path', { d: 'M44 95L48 93L49 100Z', fill: '#E8EDF2' }, R.head);
        el('path', { d: 'M42 108L48 107L49 115L43 115Z', fill: '#fff' }, R.head);
        el('path', { d: 'M27 91Q36 88 44 94L41 101Q32 101 28 98Z', fill: '#E4738A' }, R.head);
        el('path', { d: 'M28 113Q32 107 41 108L44 114Q37 119 30 117Z', fill: '#E4738A' }, R.head);
        el('path', { d: 'M30 93Q35 91 40 94', fill: 'none', stroke: '#fff', 'stroke-width': 1.3, opacity: 0.45, 'stroke-linecap': 'round' }, R.head);
        R.parts = {};
        [['lips', 34, 104, 58], ['teeth', 47, 99, 90], ['tongue', 86, 114, 122], ['throat', 130, 196, 154]].forEach(([name, tx, ty, ly]) => {
          const gg = ag(at(g, 0, 0));
          el('path', { d: `M222 ${ly}H${tx + 30}L${tx + 4} ${ty + 6}`, fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' }, gg);
          el('path', { d: `M222 ${ly}H${tx + 30}L${tx + 4} ${ty + 6}`, fill: 'none', stroke: C.ink, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, gg);
          el('circle', { cx: tx + 4, cy: ty + 6, r: 3.5, fill: C.ink, stroke: '#fff', 'stroke-width': 1.5 }, gg);
          el('rect', { x: 224, y: ly - 12, width: name.length * 9 + 14, height: 24, rx: 12, fill: '#fff', opacity: 0.9 }, gg);
          txt(gg, 231, ly, name, { size: 15, weight: 800, anchor: 'start' });
          hide(gg); R.parts[name] = gg;
        });
        const trace = (d) => { const G2 = at(g, 4, 6), w = el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, G2), m = el('path', { d, fill: 'none', stroke: C.c1, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, G2); hide(w, m); return { G: G2, p: [w, m] }; };
        R.trK = trace('M98 79H124V128'); R.trN = trace('M54 88V117H106');
        R.glow = ag(at(g, 0, 0)); el('circle', { cx: 119, cy: 83, r: 12, fill: 'none', stroke: C.c1, 'stroke-width': 3 }, R.glow);
        R.glowN = ag(at(g, 0, 0)); el('circle', { cx: 57, cy: 95, r: 11, fill: 'none', stroke: C.c1, 'stroke-width': 3 }, R.glowN);
        hide(R.glow, R.glowN);
        R.tK = tile(g, 230, 22, 72, { ch: 'ㄱ' }); R.sK = txt(g, 266, 110, '가', { cls: 'kr', size: 17, fill: C.ink2, weight: 700 });
        R.tN = tile(g, 230, 128, 72, { ch: 'ㄴ' }); R.sN = txt(g, 266, 216, '나', { cls: 'kr', size: 17, fill: C.ink2, weight: 700 });
        hide(R.tK.g, R.sK, R.tN.g, R.sN); R.tK.gl.all.forEach((p) => hide(p)); R.tN.gl.all.forEach((p) => hide(p));
        return R;
      },
/*@@front*/
      front(g) {
        const R = { p: [] };
        bgD(g, 'cool');
        ['ㅁ', 'ㅅ', 'ㅇ'].forEach((ch, i) => {
          const P = at(g, 8 + i * 104, 12), card = ag(P), p = { card };
          el('rect', { x: 1.5, y: 3.5, width: 96, height: 216, rx: 18, fill: '#1E3248', opacity: 0.07 }, card);
          el('rect', { x: 0, y: 0, width: 96, height: 216, rx: 18, fill: '#fff', stroke: '#E4E9EE', 'stroke-width': 1.4 }, card);
          el('rect', { x: 8, y: 10, width: 80, height: 102, rx: 14, fill: G(card, [[0, ['#FFF1E6', '#F2F7FF', '#FFF1F3'][i]], [1, ['#FFE4D2', '#E3EEFC', '#FCE0E6'][i]]]) }, card);
          if (i === 0) {
            el('ellipse', { cx: 48, cy: 64, rx: 36, ry: 40, fill: G(card, [[0, '#FFE3CE'], [1, '#F1C19C']], { r: 1, cx: '45%', cy: '35%' }) }, card);
            el('path', { d: 'M18 64Q33 46 48 54Q63 46 78 64Q63 90 48 90Q33 90 18 64Z', fill: G(card, [[0, '#EC8A9C'], [1, '#CF5E77']]) }, card);
            el('rect', { x: 30, y: 53, width: 36, height: 23, rx: 7, fill: G(card, [[0, '#9A3550'], [1, '#6E2236']]) }, card);
            el('rect', { x: 32, y: 53, width: 32, height: 6, rx: 2, fill: '#fff' }, card);
            el('path', { d: 'M33 76Q48 64 63 76Z', fill: '#F6A1B2' }, card);
            el('path', { d: 'M28 58Q38 52 46 56', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: 0.5, 'stroke-linecap': 'round' }, card);
            p.tr = el('path', { d: 'M27 50H69V79H27Z', fill: 'none', stroke: C.hl, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, card);
          } else if (i === 1) {
            el('path', { d: 'M14 90Q48 80 82 90V106Q48 112 14 106Z', fill: G(card, [[0, '#F6AEBB'], [1, '#E58598']]) }, card);       // 잇몸
            el('path', { d: 'M48 22Q52 23 54 29L71 92Q48 102 25 92L42 29Q44 23 48 22Z', fill: G(card, [[0, '#FFFFFF'], [1, '#E9EEF3']], { x2: 1, y2: 0.4 }) }, card);
            el('path', { d: 'M48 22Q52 23 54 29L71 92Q48 102 25 92L42 29Q44 23 48 22Z', fill: 'none', stroke: '#CDD5DE', 'stroke-width': 2 }, card);
            el('path', { d: 'M44 38Q40 58 37 80', fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }, card);
            el('path', { d: 'M56 44Q59 64 62 82', fill: 'none', stroke: '#DCE3EA', 'stroke-width': 3, 'stroke-linecap': 'round' }, card);
            p.tr = el('path', { d: 'M27 90L48 25L69 90', fill: 'none', stroke: C.hl, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, card);
          } else {
            el('rect', { x: 20, y: 16, width: 56, height: 96, rx: 22, fill: G(card, [[0, '#FFE3CE'], [1, '#F1C19C']], { x2: 1, y2: 0 }) }, card);
            el('circle', { cx: 48, cy: 64, r: 22, fill: '#EE8FA2' }, card);
            el('circle', { cx: 48, cy: 64, r: 18, fill: G(card, [[0, '#4A1424'], [1, '#8C3047']], { r: 1, cx: '50%', cy: '45%' }) }, card);
            el('path', { d: 'M38 56Q44 50 52 51', fill: 'none', stroke: '#fff', 'stroke-width': 1.6, opacity: 0.35, 'stroke-linecap': 'round' }, card);
            p.tr = el('path', { d: circ(48, 64, 25), fill: 'none', stroke: C.hl, 'stroke-width': 4.5 }, card);
          }
          hide(p.tr);
          p.t = tile(card, 16, 122, 64, { ch }); p.t.gl.all.forEach((q) => hide(q)); hide(p.t.g);
          p.lb = txt(card, 48, 202, ['mouth', 'tooth', 'throat'][i], { size: 13, fill: C.ink2, weight: 700 }); hide(p.lb);
          hide(card); R.p.push(p);
        });
        return R;
      },
/*@@tci*/
      tci(g) {
        const R = { p: [] };
        bgD(g, 'cool');
        ['heaven', 'earth', 'person'].forEach((name, i) => {
          const P = at(g, 8 + i * 104, 12), card = ag(P), p = { card };
          el('rect', { x: 1.5, y: 3.5, width: 96, height: 216, rx: 18, fill: '#1E3248', opacity: 0.07 }, card);
          el('rect', { x: 0, y: 0, width: 96, height: 216, rx: 18, fill: '#fff', stroke: '#E4E9EE', 'stroke-width': 1.4 }, card);
          const pic = ag(at(card, 0, 0)); p.pic = pic;
          const cid = 'ipc' + (++clipN), cp = el('clipPath', { id: cid }, pic); el('rect', { x: 10, y: 12, width: 76, height: 88, rx: 14 }, cp);
          const box = el('g', { 'clip-path': `url(#${cid})` }, pic);
          if (i === 0) {
            el('rect', { x: 10, y: 12, width: 76, height: 88, fill: G(box, [[0, '#9CCBFF'], [1, '#E4F1FF']]) }, box);
            el('path', { d: 'M8 88Q18 80 28 86Q36 78 46 86Q56 80 64 88V100H8Z', fill: '#fff', opacity: 0.85 }, box);
            el('path', { d: 'M54 34q4-6 10-3q5-4 9 1q5 0 5 5H54Z', fill: '#fff', opacity: 0.9 }, box);
            p.ob = ag(at(pic, 0, 0));
            el('circle', { cx: 48, cy: 54, r: 28, fill: G(p.ob, [[0, '#FFE58F', 0.6], [1, '#FFE58F', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, p.ob);
            el('circle', { cx: 48, cy: 54, r: 17, fill: G(p.ob, [[0, '#FFE89A'], [1, '#F2A93B']], { r: 1, cx: '40%', cy: '35%' }) }, p.ob);
            for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; el('path', { d: `M${48 + 23 * Math.cos(a)} ${54 + 23 * Math.sin(a)}L${48 + 29 * Math.cos(a)} ${54 + 29 * Math.sin(a)}`, stroke: '#F2B23E', 'stroke-width': 3, 'stroke-linecap': 'round' }, p.ob); }
            p.ghost = el('circle', { cx: 48, cy: 54, r: 17, fill: C.ink, class: 'ag' }, card);
            p.to = 'translate(0px,110px) scale(.3)';
          } else if (i === 1) {
            el('rect', { x: 10, y: 12, width: 76, height: 88, fill: G(box, [[0, '#BFE2FF'], [1, '#EEF8FF']]) }, box);
            el('path', { d: 'M10 70Q30 52 48 62Q66 50 86 66V70H10Z', fill: '#B7DDA4' }, box);
            el('path', { d: 'M10 70H86V100H10Z', fill: G(box, [[0, '#93CF7E'], [1, '#6DB35A']]) }, box);
            [[22, 82], [40, 90], [64, 84], [76, 92]].forEach(([x, y]) => { el('circle', { cx: x, cy: y, r: 2.4, fill: '#FFF3B0' }, box); el('circle', { cx: x, cy: y, r: 1, fill: '#F2A93B' }, box); });
            p.ob = el('path', { d: 'M14 70H82', stroke: '#4E9A3E', 'stroke-width': 4, 'stroke-linecap': 'round' }, pic);
            p.ghost = el('path', { d: 'M14 70H82', stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round', class: 'ag' }, card);
            p.to = 'translate(0px,94px) scale(.46,1)';
          } else {
            el('rect', { x: 10, y: 12, width: 76, height: 88, fill: G(box, [[0, '#FFE9D2'], [1, '#FFF6EC']]) }, box);
            el('path', { d: 'M10 92H86V100H10Z', fill: '#E9CFA6' }, box);
            p.ob = ag(at(pic, 0, 0));
            el('ellipse', { cx: 48, cy: 97, rx: 16, ry: 3, fill: '#3A2A1A', opacity: 0.16 }, p.ob);
            el('path', { d: 'M38 94L41 76H55L58 94Z', fill: G(p.ob, [[0, '#9BCBF0'], [1, '#5E97D2']]) }, p.ob);
            el('path', { d: 'M34 72Q36 56 48 54Q60 56 62 72L58 78H38Z', fill: G(p.ob, [[0, '#FFB4A0'], [1, '#F08A6E']]) }, p.ob);
            el('path', { d: 'M43 55L48 63L53 55', fill: 'none', stroke: '#fff', 'stroke-width': 2.4, 'stroke-linejoin': 'round' }, p.ob);
            el('circle', { cx: 35, cy: 73, r: 3, fill: C.skin }, p.ob); el('circle', { cx: 61, cy: 73, r: 3, fill: C.skin }, p.ob);
            face(p.ob, 48, 40, 11);
            el('path', { d: 'M37 39Q37 27 48 27Q59 27 59 39Q55 33 48 33Q41 33 37 39Z', fill: '#2F2725' }, p.ob);
            el('circle', { cx: 48, cy: 25, r: 4, fill: '#2F2725' }, p.ob);
            p.ghost = el('path', { d: 'M48 30V96', stroke: C.ink, 'stroke-width': 6, 'stroke-linecap': 'round', class: 'ag' }, card);
            p.to = 'translate(0px,101px) scale(1,.51)';
          }
          hide(p.ghost);
          p.lb = txt(card, 48, 114, name, { size: 13.5, fill: C.ink2, weight: 800 });
          p.t = tile(card, 16, 132, 64, { ch: ['ㆍ', 'ㅡ', 'ㅣ'][i] }); hide(p.t.g);
          if (i) { p.sl = txt(card, 48, 208, ['', '으', '이'][i], { cls: 'kr', size: 15, fill: C.mute, weight: 700 }); hide(p.sl); }
          hide(card); R.p.push(p);
        });
        return R;
      },
/*@@yy*/
      yy(g) {
        const R = {};
        bgD(g, 'cool');
        const side = (x, bg, label, chs, icon) => {
          const P = at(g, x, 14), card = ag(P);
          el('rect', { x: 1.5, y: 3.5, width: 140, height: 212, rx: 20, fill: '#1E3248', opacity: 0.07 }, card);
          el('rect', { x: 0, y: 0, width: 140, height: 212, rx: 20, fill: G(card, [[0, bg[0]], [1, bg[1]]]) }, card);
          icon(card);
          txt(card, 70, 96, label, { size: 16, weight: 800, fill: bg[2] });
          chs.forEach((ch, i) => { const t = tile(card, 14 + i * 62, 120, 50, { ch, pad: 0.16 }); t.gl.base[1].setAttribute('stroke', C.hl); });
          hide(card); return card;
        };
        R.b = side(14, ['#FFF6DC', '#FFE6A8', '#8A5A00'], 'bright', ['ㅏ', 'ㅗ'], (c) => {
          el('circle', { cx: 70, cy: 50, r: 34, fill: G(c, [[0, '#FFF3B8', 0.9], [1, '#FFF3B8', 0]], { r: 1, cx: '50%', cy: '50%', rr: '50%' }) }, c);
          for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; el('path', { d: `M${70 + 22 * Math.cos(a)} ${50 + 22 * Math.sin(a)}L${70 + (k % 2 ? 27 : 31) * Math.cos(a)} ${50 + (k % 2 ? 27 : 31) * Math.sin(a)}`, stroke: '#F2B23E', 'stroke-width': 3, 'stroke-linecap': 'round' }, c); }
          el('circle', { cx: 70, cy: 50, r: 17, fill: G(c, [[0, '#FFE89A'], [1, '#F2A93B']], { r: 1, cx: '40%', cy: '35%' }) }, c);
          el('path', { d: 'M64 49q2-2 4 0M72 49q2-2 4 0', fill: 'none', stroke: '#8A5A00', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, c);
          el('path', { d: 'M65 55q5 4 10 0', fill: 'none', stroke: '#8A5A00', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, c);
        });
        R.d = side(166, ['#EEF0FC', '#D7DCF6', '#3F4A9E'], 'dark', ['ㅓ', 'ㅜ'], (c) => {
          el('path', { d: 'M76 28A23 23 0 1 0 92 64A18 18 0 1 1 76 28Z', fill: G(c, [[0, '#9AA4F0'], [1, '#5E68C2']]) }, c);
          [[40, 30, 3.4], [104, 40, 2.6], [96, 72, 2], [44, 70, 2.4]].forEach(([x, y, r]) => el('path', { d: `M${x} ${y - r * 2}Q${x} ${y} ${x + r * 2} ${y}Q${x} ${y} ${x} ${y + r * 2}Q${x} ${y} ${x - r * 2} ${y}Q${x} ${y} ${x} ${y - r * 2}Z`, fill: '#FFE08A' }, c));
        });
        return R;
      },
