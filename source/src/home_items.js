  /* ───────── 가구·장식 (동물 종류마다 따로). 상점의 그림 = 방에 놓이는 그림 (같은 SVG) ─────────
     slots: 놓을 수 있는 자리. blocks: 키가 커서 위쪽 벽 자리까지 쓰는 경우. w: 방 너비에 대한 크기.
     가구는 영구 소유, 능력치·코인을 주지 않음 */
  const SHD = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(90,60,30,.15)"/>`;
  const paw = (x, y, r, c) => `<g fill="${c}"><ellipse cx="${x}" cy="${y + r * 0.35}" rx="${r}" ry="${r * 0.82}"/><circle cx="${x - r * 0.95}" cy="${y - r * 0.75}" r="${r * 0.42}"/><circle cx="${x}" cy="${y - r * 1.15}" r="${r * 0.42}"/><circle cx="${x + r * 0.95}" cy="${y - r * 0.75}" r="${r * 0.42}"/></g>`;
  const rope = (x, y0, y1, w, c) => { let s = ''; for (let y = y0 + 4; y < y1; y += 7) s += `<path d="M${x} ${y}l${w} -4" stroke="${c}" stroke-width="2"/>`; return s; };
  /* 그릇 두 개 (먹이 · 물). 먹이·물을 주면 fill-f / fill-w 가 보임 */
  function bowls(L, R, y, rx, colors) {
    const [body, rim, inner] = colors;
    const one = (cx, b, r, i) => `<path d="M${cx - rx} ${y}h${rx * 2}l-${rx * 0.2} ${rx * 0.5}c-${rx * 0.05} ${rx * 0.14}-${rx * 0.18} ${rx * 0.22}-${rx * 0.32} ${rx * 0.22}H${cx - rx * 0.48}c-${rx * 0.14} 0-${rx * 0.27}-${rx * 0.08}-${rx * 0.32}-${rx * 0.22}z" fill="${b}"/><ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${rx * 0.25}" fill="${r}"/><ellipse cx="${cx}" cy="${y}" rx="${rx * 0.8}" ry="${rx * 0.17}" fill="${i}"/>`;
    const kib = (cx) => `<g class="fill-f"><ellipse cx="${cx}" cy="${y - rx * 0.05}" rx="${rx * 0.72}" ry="${rx * 0.17}" fill="#B97A45"/>${[-0.45, -0.15, 0.15, 0.45, -0.3, 0.05, 0.32].map((d, i) => `<circle cx="${cx + d * rx}" cy="${y - rx * (i < 4 ? 0.12 : 0.24)}" r="${rx * 0.11}" fill="${i % 2 ? '#A4683A' : '#C98D55'}"/>`).join('')}</g>`;
    const wat = (cx) => `<g class="fill-w"><ellipse cx="${cx}" cy="${y + rx * 0.02}" rx="${rx * 0.74}" ry="${rx * 0.14}" fill="#8FD3F2"/><ellipse cx="${cx - rx * 0.2}" cy="${y - rx * 0.02}" rx="${rx * 0.22}" ry="${rx * 0.04}" fill="#E1F5FD"/></g>`;
    return one(L, body[0], rim[0], inner[0]) + one(R, body[1], rim[1], inner[1]) + kib(L) + wat(R);
  }
  /* 처음부터 있는 아주 단순한 기본 그릇 (무료, 상품 아님) */
  /* 158단계: 가게의 공짜 그릇 (낡은 양철 그릇 두 개, 찌그러짐·긁힘) — 방에 처음부터 있던 그릇 대신 */
  const PLAIN_BOWLS = { vb: [110, 42], art: SHD(55, 37, 50, 4) + bowls(30, 80, 20, 20, [['#AEB5BB', '#B7BEC3'], ['#CDD2D6', '#D3D7DA'], ['#9AA2A9', '#A2AAB0']])
    + '<path d="M17 27l4 3M41 26l-3 4M68 28l3 3M92 26l-3 3" stroke="#8D959C" stroke-width="1.2" stroke-linecap="round"/><path d="M44 20c-1 3-1 5 0 8" stroke="#8D959C" stroke-width="1.4" fill="none"/><circle cx="24" cy="31" r="1.3" fill="#C49A6C" opacity=".7"/><circle cx="86" cy="32" r="1.1" fill="#C49A6C" opacity=".6"/>' };

  const FURN_LIST = [
    /* ── 강아지 ── */
    { id: 'dog.rug', retired: true, sp: 'dog', name: 'Small Rug', cat: 'Decor', price: 10, slots: ['rug'], w: 0.44, vb: [220, 72], desc: 'A soft round rug for the middle of the floor.',
      art: `<ellipse cx="110" cy="38" rx="107" ry="31" fill="#E2977F"/><ellipse cx="110" cy="35" rx="105" ry="30" fill="#F4AE95"/><ellipse cx="110" cy="35" rx="86" ry="23" fill="#F9CDB6"/><ellipse cx="110" cy="35" rx="86" ry="23" fill="none" stroke="#F4AE95" stroke-width="2" stroke-dasharray="3 6"/>
        ${[[70, 33], [110, 24], [150, 33], [90, 44], [130, 44]].map(([x, y]) => paw(x, y, 3.4, '#F2B39C')).join('')}
        <path d="M3 26v18M7 24v22M213 24v22M217 26v18" stroke="#EDB9A2" stroke-width="2" stroke-linecap="round"/>` },
    { id: 'dog.toybasket', retired: true, sp: 'dog', name: 'Toy Basket', cat: 'Furniture', price: 15, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.15, vb: [110, 100], desc: 'A wicker basket full of toys.',
      art: `${SHD(55, 95, 47, 5)}<g transform="rotate(-24 80 32)"><rect x="66" y="28" width="28" height="10" rx="5" fill="#F4E3C3"/><circle cx="66" cy="28" r="6" fill="#F4E3C3"/><circle cx="66" cy="38" r="6" fill="#F4E3C3"/><circle cx="94" cy="28" r="6" fill="#F4E3C3"/><circle cx="94" cy="38" r="6" fill="#F4E3C3"/></g>
        <path d="M58 50C60 30 68 20 72 10" stroke="#8FB8E8" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M58 50C60 30 68 20 72 10" stroke="#fff" stroke-width="8" stroke-dasharray="3 5" fill="none" opacity=".7"/>
        <circle cx="35" cy="40" r="15" fill="#CFE84D"/><path d="M23 32q11 8 0 17M47 32q-11 8 0 17" stroke="#fff" stroke-width="2.4" fill="none"/>
        <path d="M8 52h94l-8 40c-1 4-4 6-8 6H24c-4 0-7-2-8-6z" fill="#D7A36A"/>${[22, 34, 46, 58, 70, 82].map((x) => `<path d="M${x} 56v38" stroke="#E7BA80" stroke-width="3" opacity=".7"/>`).join('')}
        <path d="M12 66h86M14 78h82M16 89h77" stroke="#C48D52" stroke-width="2.2"/><rect x="4" y="46" width="102" height="12" rx="6" fill="#E8BD84"/><rect x="4" y="46" width="102" height="4" rx="2" fill="#F3D3A6"/>` },
    { id: 'dog.dishset', retired: true, sp: 'dog', name: 'Pretty Bowl Set', cat: 'Furniture', price: 15, slots: ['dish'], w: 0.17, vb: [130, 64], dish: true, desc: 'Mint and pink bowls on a wooden stand.',
      art: `${SHD(65, 60, 58, 4)}<rect x="16" y="40" width="7" height="18" rx="3" fill="#B67C4B"/><rect x="107" y="40" width="7" height="18" rx="3" fill="#B67C4B"/><rect x="6" y="30" width="118" height="12" rx="6" fill="#C98F5D"/><rect x="6" y="30" width="118" height="4" rx="2" fill="#DEA874"/>
        ${bowls(38, 92, 24, 24, [['#6FCBB4', '#F59BB8'], ['#93DDC9', '#F8B9CD'], ['#4FAF97', '#DE7C9D']])}${paw(38, 34, 2.6, '#E9FAF5')}<path d="M92 36c-1.6-2.4-5.6-1.6-5.6 1.4 0 2.4 3.2 4 5.6 5.6 2.4-1.6 5.6-3.2 5.6-5.6 0-3-4-3.8-5.6-1.4z" fill="#FFE8F0"/>` },
    { id: 'dog.bed', retired: true, sp: 'dog', name: 'Fluffy Bed', cat: 'Furniture', price: 25, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.25, vb: [170, 88], desc: 'A plush round bed for naps.',
      art: `${SHD(85, 82, 80, 6)}<path d="M6 52C6 24 42 10 85 10s79 14 79 42c0 18-34 28-79 28S6 70 6 52z" fill="#7EA8DD"/>
        ${[20, 40, 62, 85, 108, 130, 150].map((x, i) => `<path d="M${x - 9} ${i % 6 === 0 ? 40 : 26 - Math.abs(3 - i)}q9 -7 18 0" stroke="#A3C3EE" stroke-width="3.2" fill="none" stroke-linecap="round"/>`).join('')}
        <ellipse cx="85" cy="54" rx="60" ry="18" fill="#D7E7F8"/><ellipse cx="85" cy="52" rx="46" ry="11" fill="#E8F1FC"/>
        <path d="M9 56c8 14 38 22 76 22s68-8 76-22c2 10-4 22-20 26-16 4-36 5-56 5s-40-1-56-5C13 78 7 66 9 56z" fill="#8FB6E6"/><path d="M22 70c18 8 40 11 63 11" stroke="#AECBF0" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    { id: 'dog.frame', retired: true, sp: 'dog', name: 'Wall Frame', cat: 'Decor', price: 15, slots: ['wallL', 'wallR'], w: 0.14, vb: [80, 74], desc: 'A little picture for the wall.',
      art: `<path d="M40 5L17 20M40 5l23 15" stroke="#A88B6A" stroke-width="1.4" fill="none"/><circle cx="40" cy="5" r="2.6" fill="#9C8167"/>
        <rect x="8" y="18" width="64" height="52" rx="4" fill="#C9965F"/><rect x="8" y="18" width="64" height="4" rx="2" fill="#DDB07B"/><rect x="14" y="24" width="52" height="40" rx="2" fill="#FFF6E8"/>
        <rect x="18" y="28" width="44" height="32" fill="#CFE8F4"/><circle cx="52" cy="36" r="5" fill="#FFD36E"/><path d="M18 52c8-8 16-8 22-2 6-6 14-8 22 0v10H18z" fill="#9FD18B"/><rect x="27" y="47" width="9" height="8" fill="#F29B7E"/><path d="M25.5 47.5l6-5.5 6 5.5z" fill="#D9705A"/>` },
    { id: 'dog.house', retired: true, sp: 'dog', name: 'Indoor Dog House', cat: 'Furniture', price: 60, slots: ['backL', 'backR'], w: 0.27, vb: [150, 140], desc: 'A cozy wooden house with a roof.',
      art: `${SHD(75, 134, 68, 6)}<path d="M18 62L75 22l57 40v68H18z" fill="#F2C48E"/>${[78, 94, 110].map((y) => `<path d="M18 ${y}h114" stroke="#E2AE73" stroke-width="2.2"/>`).join('')}
        <path d="M4 66L75 12l71 54-9 9L75 28 13 75z" fill="#E07A62"/><path d="M9 66L75 16l66 50" stroke="#EB9C86" stroke-width="3" fill="none"/>${[[40, 46], [58, 33], [92, 33], [110, 46]].map(([x, y]) => `<path d="M${x - 8} ${y + 4}q8 6 16 0" stroke="#C9644E" stroke-width="2" fill="none"/>`).join('')}
        <path d="M52 130V97c0-13 10-23 23-23s23 10 23 23v33z" fill="#6E4C36"/><path d="M57 130V99c0-10 8-19 18-19" stroke="#5E3F2C" stroke-width="3" fill="none"/>
        <rect x="60" y="51" width="30" height="14" rx="4" fill="#FFF3DC"/>${paw(75, 59, 2.6, '#E07A62')}<rect x="14" y="126" width="122" height="8" rx="3" fill="#D8A46E"/>` },
    /* ── 고양이 ── */
    { id: 'cat.toy', retired: true, sp: 'cat', name: 'Small Toy', cat: 'Decor', price: 10, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.12, vb: [104, 56], desc: 'A yarn ball and a toy mouse.',
      art: `${SHD(52, 51, 48, 4)}<circle cx="32" cy="30" r="20" fill="#F28CA8"/><path d="M15 22c10 4 24 4 34-2M13 32c12 4 26 4 38-3M18 42c10 2 20 2 28-2M24 12c-4 10-4 26 2 38M36 10c6 10 8 26 2 40" stroke="#F8B8CA" stroke-width="2.2" fill="none"/>
        <path d="M50 38c10 8 22 10 28 4" stroke="#F28CA8" stroke-width="2" fill="none"/><path d="M66 46c-8 2-10 6-6 9" stroke="#AFA8BA" stroke-width="2" fill="none"/>
        <ellipse cx="80" cy="42" rx="14" ry="8.5" fill="#B9B3C2"/><circle cx="91" cy="36" r="6" fill="#C8C2D0"/><circle cx="88" cy="31" r="4" fill="#F4B6C2"/><circle cx="94" cy="36" r="1.2" fill="#6E6577"/><circle cx="97" cy="38" r="1.4" fill="#F28CA8"/>` },
    { id: 'cat.scratcher', retired: true, sp: 'cat', name: 'Scratcher', cat: 'Furniture', price: 20, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.11, vb: [76, 140], desc: 'A rope post for happy claws.',
      art: `${SHD(38, 134, 34, 5)}<rect x="27" y="30" width="22" height="88" fill="#E5CC98"/>${rope(27, 30, 116, 22, '#CDB078')}
        <rect x="6" y="114" width="64" height="18" rx="7" fill="#B49BD6"/><rect x="6" y="114" width="64" height="6" rx="3" fill="#C8B4E4"/><rect x="18" y="20" width="40" height="14" rx="6" fill="#B49BD6"/><rect x="18" y="20" width="40" height="5" rx="2.5" fill="#C8B4E4"/>
        <path d="M54 32v26" stroke="#9B86BD" stroke-width="1.4"/><circle cx="54" cy="62" r="7" fill="#FF9DB5"/><circle cx="52" cy="60" r="2" fill="#FFC6D4"/>` },
    { id: 'cat.bed', retired: true, sp: 'cat', name: 'Cat Bed', cat: 'Furniture', price: 25, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.22, vb: [150, 80], desc: 'A round bed with a soft pillow.',
      art: `${SHD(75, 75, 70, 5)}<path d="M8 50C8 22 40 8 75 8s67 14 67 42c0 16-30 24-67 24S8 66 8 50z" fill="#B9A3DF"/><ellipse cx="75" cy="50" rx="52" ry="16" fill="#EDE4F9"/><ellipse cx="75" cy="48" rx="40" ry="10" fill="#F7F2FD"/>
        <path d="M12 54c8 12 34 18 63 18s55-6 63-18c1 9-4 18-18 21-14 3-30 4-45 4s-31-1-45-4C16 72 11 63 12 54z" fill="#C7B4E8"/><path d="M75 66c-2-3-7-2-7 2 0 3 4 5 7 7 3-2 7-4 7-7 0-4-5-5-7-2z" fill="#F7A8C4"/>` },
    { id: 'cat.shelves', sp: 'cat', name: 'Wall Shelves', cat: 'Furniture', price: 70, slots: ['wallL', 'wallR'], w: 0.19, vb: [104, 124], desc: 'Step shelves for climbing up high.',
      art: `${[[4, 96], [32, 58], [58, 20]].map(([x, y]) => `<path d="M${x + 8} ${y + 9}v11l9-11zM${x + 38} ${y + 9}v11l-9-11z" fill="#BB8C5D"/><rect x="${x}" y="${y}" width="46" height="10" rx="3" fill="#D7AA7A"/><rect x="${x}" y="${y}" width="46" height="3.4" rx="1.7" fill="#E9C59A"/>`).join('')}
        <rect x="63" y="11" width="34" height="10" rx="5" fill="#F4B6C2"/><rect x="66" y="12" width="28" height="3" rx="1.5" fill="#F9D3DB"/>` },
    { id: 'cat.cushion', sp: 'cat', name: 'Window Cushion', cat: 'Decor', price: 40, slots: ['window'], w: 0.27, vb: [130, 34], desc: 'A comfy seat on the windowsill.',
      art: `<rect x="3" y="8" width="124" height="22" rx="10" fill="#F2A9BB"/><rect x="3" y="8" width="124" height="9" rx="5" fill="#F8C7D4"/><rect x="3" y="8" width="124" height="22" rx="10" fill="none" stroke="#E89AAF" stroke-width="1.4"/>
        ${[30, 65, 100].map((x) => `<circle cx="${x}" cy="20" r="2.2" fill="#E28CA3"/><path d="M${x - 6} 16l4 3M${x + 6} 16l-4 3" stroke="#E89AAF" stroke-width="1.2"/>`).join('')}<path d="M3 20l-2 9M127 20l2 9" stroke="#E89AAF" stroke-width="2.2" stroke-linecap="round"/>` },
    { id: 'cat.tower', retired: true, sp: 'cat', name: 'Cat Tower', cat: 'Furniture', price: 80, slots: ['backL', 'backR'], blocks: { backL: 'wallL', backR: 'wallR' }, w: 0.26, vb: [130, 240], desc: 'A tall tower with a hideaway and a top perch.',
      art: `${SHD(65, 234, 60, 6)}<rect x="24" y="150" width="16" height="66" fill="#E5CC98"/>${rope(24, 150, 214, 16, '#CDB078')}<rect x="92" y="78" width="16" height="138" fill="#E5CC98"/>${rope(92, 78, 214, 16, '#CDB078')}<rect x="54" y="40" width="14" height="40" fill="#E5CC98"/>${rope(54, 40, 78, 14, '#CDB078')}
        <rect x="6" y="212" width="118" height="20" rx="8" fill="#B49BD6"/><rect x="6" y="212" width="118" height="7" rx="3.5" fill="#C8B4E4"/>
        <rect x="8" y="118" width="62" height="52" rx="9" fill="#C7B4E8"/><rect x="8" y="118" width="62" height="8" rx="4" fill="#D7C8F0"/><ellipse cx="39" cy="148" rx="15" ry="14" fill="#7E6A9E"/>
        <rect x="64" y="70" width="62" height="13" rx="6.5" fill="#B49BD6"/><rect x="64" y="70" width="62" height="5" rx="2.5" fill="#C8B4E4"/>
        <path d="M30 36c0 11 13 17 31 17s31-6 31-17z" fill="#B49BD6"/><ellipse cx="61" cy="36" rx="31" ry="8" fill="#EDE4F9"/><path d="M118 83v30" stroke="#9B86BD" stroke-width="1.4"/><circle cx="118" cy="117" r="6" fill="#FF9DB5"/>` },
    /* ── 햄스터 ── */
    { id: 'ham.tunnel', retired: true, sp: 'hamster', name: 'Cork Tunnel', cat: 'Decor', price: 15, slots: ['floorL', 'floorR', 'backL', 'backC', 'backR'], w: 0.2, vb: [130, 66], desc: 'A bark tunnel to run through.',
      art: `${SHD(65, 61, 60, 4)}<path d="M8 58C8 26 30 8 65 8s57 18 57 50z" fill="#A87750"/><path d="M20 30c6-4 12-4 18 0M60 14c6-3 14-3 20 0M92 26c6-3 12-2 16 2M14 46c6-3 10-2 14 1M104 46c4-3 8-3 12 0" stroke="#8C5F3D" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M30 58c0-19 15-33 35-33s35 14 35 33" stroke="#DCAB79" stroke-width="5.5" fill="none"/><path d="M34 58c0-17 13-30 31-30s31 13 31 30z" fill="#5F3F28"/>` },
    { id: 'ham.hideout', retired: true, sp: 'hamster', name: 'Wooden Hideout', cat: 'Furniture', price: 20, slots: ['backL', 'backC', 'backR', 'floorL', 'floorR'], w: 0.17, vb: [104, 98], desc: 'A little wooden house to sleep in.',
      art: `${SHD(52, 93, 46, 4)}<rect x="12" y="40" width="80" height="52" rx="4" fill="#E8C18D"/>${[28, 44, 60, 76].map((x) => `<path d="M${x} 44v46" stroke="#D7A86F" stroke-width="2"/>`).join('')}
        <path d="M4 46L52 8l48 38-6 6L52 18 10 52z" fill="#C98C55"/><path d="M8 46L52 11l44 35" stroke="#DCA36A" stroke-width="2.4" fill="none"/>
        <path d="M37 92V72c0-9 7-16 15-16s15 7 15 16v20z" fill="#6E4C32"/><circle cx="80" cy="58" r="6" fill="#6E4C32"/><circle cx="80" cy="58" r="6" fill="none" stroke="#D7A86F" stroke-width="2"/>` },
    { id: 'ham.bridge', sp: 'hamster', name: 'Wooden Bridge', cat: 'Decor', price: 30, slots: ['floorL', 'floorR', 'backL', 'backC', 'backR'], w: 0.22, vb: [150, 62], desc: 'An arched bridge of wooden slats.',
      art: `${SHD(75, 57, 68, 4)}<path d="M8 54Q75 -8 142 54" stroke="#B98E62" stroke-width="2.2" fill="none"/>${Array.from({ length: 11 }, (_, i) => { const t = (i + 0.5) / 11, x = 8 + 134 * t, y = 54 - 62 * t * (1 - t) * 2, a = Math.atan2(-62 * 2 * (1 - 2 * t), 134) * 180 / Math.PI; return `<rect x="${(x - 6).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="12" height="10" rx="2.5" fill="${i % 2 ? '#D4A56E' : '#E3B985'}" transform="rotate(${a.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')}<path d="M8 50Q75 -12 142 50" stroke="#C99D6E" stroke-width="1.6" fill="none"/>` },
    { id: 'ham.bowl', retired: true, sp: 'hamster', name: 'Pretty Food Bowl', cat: 'Furniture', price: 15, slots: ['dish'], w: 0.15, vb: [112, 48], dish: true, desc: 'A strawberry bowl and a blue water dish.',
      art: `${SHD(56, 44, 52, 3.5)}${bowls(32, 84, 22, 21, [['#F07C7C', '#8EC9EE'], ['#F59A9A', '#B5DDF6'], ['#D85F60', '#6EB0DD']])}${[[24, 30], [32, 34], [40, 30], [28, 37], [37, 38]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.1" ry="1.6" fill="#FFE0D0"/>`).join('')}
        <path d="M11 22c4-6 10-4 12-1 3-4 8-5 10-1 3-4 8-4 10 0 3-3 8-3 10 2" stroke="#78C276" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="80" cy="33" r="1.5" fill="#E8F5FD"/><circle cx="88" cy="35" r="1.5" fill="#E8F5FD"/>` },
    { id: 'ham.sandbath', retired: true, sp: 'hamster', name: 'Sand Bath', cat: 'Furniture', price: 20, slots: ['floorL', 'floorR', 'backL', 'backC', 'backR'], w: 0.17, vb: [112, 66], desc: 'A little tub for rolling in sand. Bathing Sand is sold in Care.',
      art: `${SHD(56, 62, 50, 4)}<circle cx="22" cy="60" r="4" fill="#78B6D0"/><circle cx="90" cy="60" r="4" fill="#78B6D0"/><path d="M8 26h96l-6 26c-1 5-6 8-11 8H25c-5 0-10-3-11-8z" fill="#8FCBE3"/><path d="M14 40h84" stroke="#A6D7EA" stroke-width="3"/>
        <rect x="4" y="20" width="104" height="10" rx="5" fill="#B4DEEF"/><ellipse cx="56" cy="24" rx="46" ry="5" fill="#F1DDAE"/><path d="M40 23c6-4 14-4 20 0" stroke="#E2C88F" stroke-width="2" fill="none"/>
        <path d="M70 21.5c2-3 6-3 8 0z" fill="#F6C3C7"/>` },
    { id: 'ham.wheel', retired: true, sp: 'hamster', name: 'Deluxe Wheel', cat: 'Furniture', price: 30, slots: ['backL', 'backC', 'backR'], w: 0.25, vb: [124, 140], desc: 'A big quiet wheel for running.',
      art: `${SHD(62, 135, 54, 5)}<path d="M62 64L26 132h12L62 84l24 48h12z" fill="#F4A9C1"/><rect x="18" y="126" width="88" height="8" rx="4" fill="#F290B1"/>
        <circle cx="62" cy="62" r="55" fill="#FF8FB1"/><circle cx="62" cy="62" r="46" fill="#FFD9E4"/>${Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12; return `<path d="M${(62 + 47 * Math.cos(a)).toFixed(1)} ${(62 + 47 * Math.sin(a)).toFixed(1)}L${(62 + 54 * Math.cos(a)).toFixed(1)} ${(62 + 54 * Math.sin(a)).toFixed(1)}" stroke="#FFB4CB" stroke-width="2"/>`; }).join('')}
        ${[0, 1, 2, 3, 4, 5].map((i) => { const a = i * Math.PI / 3; return `<path d="M62 62L${(62 + 44 * Math.cos(a)).toFixed(1)} ${(62 + 44 * Math.sin(a)).toFixed(1)}" stroke="#F7A8C0" stroke-width="4" stroke-linecap="round"/>`; }).join('')}
        <circle cx="62" cy="62" r="8" fill="#F290B1"/><path d="M22 34a48 48 0 0 1 30-24" stroke="#FFC4D5" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    /* ── 토끼 ── */
    { id: 'rab.mat', sp: 'rabbit', name: 'Small Floor Mat', cat: 'Decor', price: 20, slots: ['rug'], w: 0.46, vb: [210, 66], desc: 'A woven grass mat for soft paws.',
      art: `<path d="M30 6h150l26 54H4z" fill="#D9BF8C"/>${Array.from({ length: 9 }, (_, i) => { const y = 10 + i * 5.6; return `<path d="M${30 - (y - 6) * 0.48} ${y}H${180 + (y - 6) * 0.48}" stroke="#CDB07A" stroke-width="1.4"/>`; }).join('')}${Array.from({ length: 13 }, (_, i) => { const x = 36 + i * 11.5, xb = 12 + i * 15.5; return `<path d="M${x} 8L${xb} 58" stroke="#E5CFA2" stroke-width="2"/>`; }).join('')}
        <path d="M30 6h150l26 54H4z" fill="none" stroke="#C3A56F" stroke-width="5" stroke-linejoin="round"/>` },
    { id: 'rab.hay', retired: true, sp: 'rabbit', name: 'Hay Feeder', cat: 'Furniture', price: 20, slots: ['wallL', 'wallR'], w: 0.16, vb: [96, 88], desc: 'A wooden rack that hangs on the pen. Just for looks.',
      art: `<rect x="10" y="8" width="76" height="70" rx="8" fill="#C98C55"/><circle cx="18" cy="14" r="2.6" fill="#9C6A3E"/><circle cx="78" cy="14" r="2.6" fill="#9C6A3E"/>
        <path d="M14 30c10-14 58-14 68 0v24H14z" fill="#E9CF7B"/>${Array.from({ length: 14 }, (_, i) => { const x = 16 + i * 4.8; return `<path d="M${x} 30c${i % 2 ? 2 : -2} -8 ${i % 3 - 1} -14 ${(i % 2 ? 4 : -3)} -20" stroke="${i % 3 ? '#D9BA55' : '#F2DC93'}" stroke-width="2" fill="none" stroke-linecap="round"/>`; }).join('')}
        ${[20, 32, 44, 56, 68, 80].map((x) => `<path d="M${x} 26L${48 + (x - 48) * 0.8} 64" stroke="#E0A86B" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M12 60h72l-6 16H18z" fill="#B97E4A"/><path d="M12 60h72" stroke="#D39A62" stroke-width="3"/>` },
    { id: 'rab.tunnel', retired: true, sp: 'rabbit', name: 'Wide Tunnel', cat: 'Furniture', price: 25, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.28, vb: [172, 88], desc: 'A crinkly tunnel to hop through.',
      art: `${SHD(88, 82, 80, 5)}<path d="M34 12h104c18 0 30 14 30 32s-12 32-30 32H34z" fill="#86C3A2"/>${[52, 70, 88, 106, 124, 142].map((x) => `<path d="M${x} 13c8 10 8 52 0 62" stroke="#A4D7BB" stroke-width="5" fill="none"/>`).join('')}
        <ellipse cx="34" cy="44" rx="22" ry="32" fill="#9ED3B6"/><ellipse cx="36" cy="45" rx="15" ry="24" fill="#4E8A6B"/><path d="M26 26c-4 6-5 14-4 20" stroke="#BDE5CF" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    { id: 'rab.hideout', retired: true, sp: 'rabbit', name: 'Wooden Hideout', cat: 'Furniture', price: 30, slots: ['backL', 'backR'], w: 0.25, vb: [150, 106], desc: 'An arched wooden hide with two doors.',
      art: `${SHD(75, 101, 70, 5)}<path d="M8 98V60C8 30 38 8 75 8s67 22 67 52v38z" fill="#E7BC85"/><path d="M22 98V62c0-24 24-42 53-42s53 18 53 42v36" stroke="#D5A66C" stroke-width="2.6" fill="none"/>${[40, 110].map((x) => `<path d="M${x} 22v76" stroke="#D5A66C" stroke-width="2"/>`).join('')}
        <path d="M8 60C8 30 38 8 75 8s67 22 67 52" stroke="#F2CF9F" stroke-width="3" fill="none"/><path d="M50 98V74c0-14 11-25 25-25s25 11 25 25v24z" fill="#7A5236"/><circle cx="124" cy="62" r="8" fill="#7A5236"/>` },
    { id: 'rab.litter', retired: true, sp: 'rabbit', name: 'Litter Tray', cat: 'Furniture', price: 20, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.18, vb: [124, 70], desc: 'A tidy corner tray. Just for looks.',
      art: `${SHD(62, 66, 58, 4)}<path d="M10 28c0-10 8-18 18-18h68c10 0 18 8 18 18z" fill="#A9D2EE"/><path d="M6 28h112l-6 32c-1 4-4 6-8 6H20c-4 0-7-2-8-6z" fill="#8EC2E5"/>
        <rect x="4" y="25" width="116" height="7" rx="3.5" fill="#B9DBF2"/><ellipse cx="62" cy="29" rx="52" ry="6" fill="#E8D7A6"/>${Array.from({ length: 12 }, (_, i) => `<circle cx="${18 + i * 8.2}" cy="${28 + (i % 3) - 1}" r="2" fill="#D6BF86"/>`).join('')}<path d="M30 27c8-4 12-3 18 0M70 26c6-3 12-3 18 1" stroke="#EBD27C" stroke-width="2" fill="none" stroke-linecap="round"/>` },
    { id: 'rab.cushion', retired: true, sp: 'rabbit', name: 'Rest Cushion', cat: 'Decor', price: 25, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.2, vb: [140, 60], desc: 'A soft round cushion for lazy afternoons.',
      art: `${SHD(70, 55, 64, 4)}<ellipse cx="70" cy="36" rx="64" ry="20" fill="#F2B76A"/><ellipse cx="70" cy="30" rx="60" ry="16" fill="#F7CA86"/><ellipse cx="70" cy="30" rx="52" ry="12" fill="none" stroke="#E9A657" stroke-width="1.6" stroke-dasharray="4 4"/>
        <path d="M58 32l18-7-5 11z" fill="#F08A3C"/><path d="M76 25l6-5M77 26l7-1" stroke="#7CC77A" stroke-width="2.2" stroke-linecap="round"/>` },
  ];
  window.__furnImgs = () => FURN_LIST.map((f) => f.img).filter(Boolean);      // 확인용: 가구 그림 목록 (게시 파일 정리)

  /* ───────── 등급이 있는 가구 (동물마다 6종류 × 4등급: Basic → Classic → Lovely → Galaxy) ─────────
     그림은 furn/<동물>/<종류>-<등급>.webp. 한 종류 = 방의 한 자리. w = 방 너비에 대한 폭, h = 방 높이에 대한 키(키 큰 물건) */
  const FURN_TIERS = ['Basic', 'Classic', 'Lovely', 'Galaxy'];
  const FURN_IMG = {"cat/bed-1":[224,146],"cat/bed-2":[253,193],"cat/bed-3":[253,187],"cat/bed-4":[223,218],"cat/bowls-1":[233,107],"cat/bowls-2":[240,139],"cat/bowls-3":[250,144],"cat/bowls-4":[246,184],"cat/house-1":[224,198],"cat/house-2":[235,234],"cat/house-3":[244,231],"cat/house-4":[249,237],"cat/scratcher-1":[210,175],"cat/scratcher-2":[249,187],"cat/scratcher-3":[250,170],"cat/scratcher-4":[233,199],"cat/tower-1":[187,244],"cat/tower-2":[235,270],"cat/tower-3":[250,282],"cat/tower-4":[215,273],"cat/toy-1":[166,211],"cat/toy-2":[223,225],"cat/toy-3":[230,238],"cat/toy-4":[227,231],"dog/bed-1":[222,163],"dog/bed-2":[259,226],"dog/bed-3":[244,200],"dog/bed-4":[222,218],"dog/bowls-1":[241,105],"dog/bowls-2":[241,152],"dog/bowls-3":[239,180],"dog/bowls-4":[245,196],"dog/house-1":[221,235],"dog/house-2":[230,267],"dog/house-3":[242,251],"dog/house-4":[235,259],"dog/lamp-1":[131,255],"dog/lamp-2":[212,260],"dog/lamp-3":[184,259],"dog/lamp-4":[177,267],"dog/rug-1":[232,151],"dog/rug-2":[253,170],"dog/rug-3":[245,188],"dog/rug-4":[245,165],"dog/toybox-1":[208,175],"dog/toybox-2":[231,217],"dog/toybox-3":[246,184],"dog/toybox-4":[230,224],"hamster/bottle-1":[165,255],"hamster/bottle-2":[190,280],"hamster/bottle-3":[183,280],"hamster/bottle-4":[198,272],"hamster/bowl-1":[214,157],"hamster/bowl-2":[214,168],"hamster/bowl-3":[234,183],"hamster/bowl-4":[227,176],"hamster/house-1":[233,196],"hamster/house-2":[239,248],"hamster/house-3":[245,233],"hamster/house-4":[240,238],"hamster/sandbath-1":[235,152],"hamster/sandbath-2":[245,214],"hamster/sandbath-3":[243,186],"hamster/sandbath-4":[243,214],"hamster/tunnel-1":[233,179],"hamster/tunnel-2":[252,192],"hamster/tunnel-3":[250,183],"hamster/tunnel-4":[248,174],"hamster/wheel-1":[225,254],"hamster/wheel-2":[237,261],"hamster/wheel-3":[238,261],"hamster/wheel-4":[243,260],"rabbit/bed-1":[225,158],"rabbit/bed-2":[261,204],"rabbit/bed-3":[249,206],"rabbit/bed-4":[234,218],"rabbit/bowls-1":[233,116],"rabbit/bowls-2":[247,149],"rabbit/bowls-3":[248,148],"rabbit/bowls-4":[247,165],"rabbit/hay-1":[210,174],"rabbit/hay-2":[232,213],"rabbit/hay-3":[238,208],"rabbit/hay-4":[234,221],"rabbit/house-1":[228,211],"rabbit/house-2":[247,250],"rabbit/house-3":[242,239],"rabbit/house-4":[250,251],"rabbit/litter-1":[231,144],"rabbit/litter-2":[249,192],"rabbit/litter-3":[254,180],"rabbit/litter-4":[250,182],"rabbit/tunnel-1":[233,153],"rabbit/tunnel-2":[250,196],"rabbit/tunnel-3":[260,173],"rabbit/tunnel-4":[243,169]};
  /* 277단계: 코인 경제 다시 — 하루 20분(아침 10분 + 밤 10분) 학생의 1주 순수입 약 1,040코인 (build/econ/sim20.py)
     → 테마 한 세트(가구 6 + 벽지 + 바닥) = 1,010코인 = 약 일주일 (하루에 하나씩 모임). 동물마다 가구 합계 690으로 같게
     가격: 테마(스타일)는 모두 같은 값(price) · Basic만 그 50% */
  const FURN_LINES = {
    dog: [
      { line: 'house', name: 'Dog House', price: 170, slots: ['backL', 'backR'], w: 0.35 },      // 160단계: 크기 맞춤 (펫 0.8배 · 가구 1.4배) — 펫 얼굴이 문 안에 들어가는 크기
      { line: 'bed', name: 'Bed', price: 130, slots: ['backR', 'backL', 'floorL', 'floorR'], w: 0.35 },      // 160단계: 처음 크기(0.25)로 돌린 뒤 다른 가구와 같이 1.4배
      { line: 'bowls', name: 'Bowl Set', price: 90, slots: ['dish'], w: 0.18, dish: true },
      { line: 'toybox', name: 'Toy Box', price: 90, slots: ['floorR', 'floorL'], w: 0.21 },
      { line: 'rug', name: 'Rug', price: 100, slots: ['rug'], w: 0.56 },
      { line: 'lamp', name: 'Lamp', price: 110, slots: ['lamp', 'floorL', 'floorR'], h: 0.46 },      // 160단계: 서 있는 램프는 펫보다 조금 크게
    ],
    cat: [
      { line: 'house', name: 'Cat House', price: 170, slots: ['backL', 'backR', 'floorL', 'floorR'], w: 0.31 },
      { line: 'bed', name: 'Bed', price: 130, slots: ['floorL', 'floorR', 'backL', 'backR'], w: 0.31 },
      { line: 'tower', name: 'Cat Tower', price: 110, slots: ['backR', 'backL'], h: 0.62, blocks: { backL: 'wallL', backR: 'wallR' } },
      { line: 'scratcher', name: 'Scratcher', price: 100, slots: ['floorR', 'floorL', 'backL', 'backR'], w: 0.24 },
      { line: 'bowls', name: 'Bowl Set', price: 90, slots: ['dish'], w: 0.18, dish: true },
      { line: 'toy', name: 'Toy', price: 90, slots: ['toy', 'floorL', 'floorR'], h: 0.26 },
      { line: 'toybox', name: 'Toy Box', price: 90, slots: ['floorR', 'floorL', 'midD', 'midC', 'midB', 'midA'], w: 0.21 },      // 바닥 구석이 차 있으면 다른 가구와 가장 덜 겹치는 자리부터 (세트를 다 놓은 방에서 잰 순서)
      { line: 'rug', name: 'Rug', price: 100, slots: ['rug'], w: 0.56, art: 'dog' },
      { line: 'lamp', name: 'Lamp', price: 110, slots: ['back3', 'back2', 'midD', 'midA', 'floorR', 'floorL'], h: 0.46, art: 'dog' },
    ],
    hamster: [
      { line: 'house', name: 'House', price: 150, slots: ['backL', 'backR'], w: 0.31 },
      { line: 'wheel', name: 'Wheel', price: 100, slots: ['backR', 'backC', 'backL'], h: 0.47 },
      { line: 'bottle', name: 'Water Bottle', price: 80, slots: ['bottle'], h: 0.34, bottle: true },
      { line: 'bowl', name: 'Food Bowl', price: 80, slots: ['dish'], w: 0.16, dish: true },
      { line: 'tunnel', name: 'Tunnel', price: 90, slots: ['floorR', 'floorL', 'backC'], w: 0.28 },
      { line: 'sandbath', name: 'Sand Bath', price: 80, slots: ['floorL', 'floorR', 'backC'], w: 0.26 },
      { line: 'bed', name: 'Bed', price: 110, slots: ['floorL', 'floorR', 'backC'], w: 0.46 },      // 스타일 시트에 있는 햄스터 침대
      { line: 'toybox', name: 'Toy Box', price: 90, slots: ['floorR', 'floorL', 'floorR2', 'floorL2', 'midA', 'midB', 'midC'], w: 0.21 },      // 바닥 구석이 차 있으면 다른 가구와 가장 덜 겹치는 자리부터 (세트를 다 놓은 방에서 잰 순서)
      { line: 'rug', name: 'Rug', price: 100, slots: ['rug'], w: 0.56, art: 'dog' },
      { line: 'lamp', name: 'Lamp', price: 110, slots: ['back2', 'back3', 'midA', 'midC', 'floorR', 'floorL'], h: 0.46, art: 'dog' },
    ],
    rabbit: [
      { line: 'house', name: 'House', price: 170, slots: ['backL', 'backR'], w: 0.34 },
      { line: 'bed', name: 'Bed', price: 130, slots: ['backR', 'backL', 'floorL', 'floorR'], w: 0.32 },
      { line: 'hay', name: 'Hay Feeder', price: 100, slots: ['backC', 'floorL', 'floorR'], w: 0.22 },
      { line: 'tunnel', name: 'Tunnel', price: 110, slots: ['floorR', 'floorL'], w: 0.31 },
      { line: 'bowls', name: 'Bowl Set', price: 90, slots: ['dish'], w: 0.17, dish: true },
      { line: 'litter', name: 'Litter Box', price: 90, slots: ['floorL', 'floorR', 'backC'], w: 0.24 },
      { line: 'toybox', name: 'Toy Box', price: 90, slots: ['floorR', 'floorL', 'floorL2', 'midA', 'midC', 'midB', 'midD'], w: 0.21 },      // 바닥 구석이 차 있으면 다른 가구와 가장 덜 겹치는 자리부터 (세트를 다 놓은 방에서 잰 순서)
      { line: 'rug', name: 'Rug', price: 100, slots: ['rug'], w: 0.56, art: 'dog' },
      { line: 'lamp', name: 'Lamp', price: 110, slots: ['back3', 'back2', 'midD', 'midA', 'floorR', 'floorL'], h: 0.46, art: 'dog' },
    ],
  };
  const FURN_PRE = { dog: 'dog', cat: 'cat', hamster: 'ham', rabbit: 'rab' };
  /* ───────── 스타일 (디자인 분류) — 별점 등급·가격과는 따로 관리 ─────────
     기존 4등급의 스타일: Basic · Classic Royal · Princess · Space (상품 ID·가격·보유는 그대로, 집·침대·그릇 그림만 스타일 시트의 것으로)
     새 스타일 4개: Modern City · Gothic · Hanok Palace(옛 Dancheong Palace, ID dancheong 그대로) · Baroque → 집·침대·그릇 상품 (id = <동물>.<종류>.<스타일>) */
  const FURN_STYLES = [['all', 'All'], ['basic', 'Basic'], ['modern', 'Modern City'], ['gothic', 'Gothic'], ['baroque', 'Baroque'], ['dancheong', 'Hanok Palace'], ['royal', 'Classic Royal'], ['princess', 'Princess'], ['space', 'Space'],
    ['brick_pop', 'Brick Pop'], ['cozy_cabin', 'Cozy Cabin'], ['pure_white', 'Pure White'], ['jungle_haven', 'Jungle Haven']];
  const STYLE_NAME = Object.fromEntries(FURN_STYLES), STYLE_ORDER = FURN_STYLES.map((x) => x[0]);
  const STYLE_OF_TIER = ['basic', 'royal', 'princess', 'space'];
  const STYLE_TIER = { modern: 2, gothic: 3, dancheong: 3, baroque: 4, cozy_cabin: 2, pure_white: 2, brick_pop: 3, jungle_haven: 4 };               // 새 스타일의 별점 등급 (가격은 그 등급의 값)
  const sheetLine = (sp, line) => (sp === 'hamster' && line === 'bowl' ? 'bowls' : line);   // 시트의 '밥·물그릇' 그림: 햄스터는 Food Bowl 자리
  Object.entries(FURN_LINES).forEach(([sp, lines]) => lines.forEach((L) => {
    const add = (id, tier, style, name) => {
      const a = L.art || sp;      // 러그·램프는 동물 무늬가 없어서 강아지 그림을 모든 동물이 같이 씀
      const k3 = `${a}/${sheetLine(sp, L.line)}-${style}`, d3 = FURN3_IMG[k3], d2 = /^\d+$/.test(String(id).split('.').pop()) ? FURN_IMG[`${a}/${L.line}-${tier}`] : null, dim = d3 || d2;
      if (!dim) return;                                                               // 그림이 없는 조합은 상품을 만들지 않음 (다른 그림으로 대신하지 않음)
      const [iw, ih] = dim, w = L.h ? +(L.h * 0.75 * iw / ih).toFixed(3) : L.w;
      FURN_LIST.push({ id, sp, line: L.line, tier, style, name, cat: 'Furniture', price: tier === 1 ? L.price / 2 : L.price, slots: L.slots, w,
        vb: [iw, ih], img: d3 ? `furn3/${k3}.webp` : `furn2/${a}/${L.line}-${tier}.webp`, ...(L.dish ? { dish: true } : {}), ...(L.bottle ? { bottle: true } : {}), ...(L.blocks ? { blocks: L.blocks } : {}) });
    };
    FURN_TIERS.forEach((tn, i) => add(`${FURN_PRE[sp]}.${L.line}.${i + 1}`, i + 1, STYLE_OF_TIER[i], `${STYLE_NAME[STYLE_OF_TIER[i]]} ${L.name}`));      // 기존 상품: ID·가격 그대로
    Object.entries(STYLE_TIER).forEach(([style, tier]) => add(`${FURN_PRE[sp]}.${L.line}.${style}`, tier, style, `${STYLE_NAME[style]} ${L.name}`));
  }));
  Object.entries(FURN_PRE).forEach(([sp, pre]) => FURN_LIST.push(Object.assign({ id: `${pre}.bowls.free`, sp, line: sp === 'hamster' ? 'bowl' : 'bowls', tier: 1, style: 'basic', name: 'Plain Bowls', cat: 'Furniture', price: 0, free: true, slots: ['dish'], w: sp === 'hamster' ? 0.2 : 0.22, dish: true }, PLAIN_BOWLS)));      // 158단계: 공짜 그릇
  /* 선물 가구 (상점에 없음 · 무료): 설정의 Special Thanks에서 이름을 6번 누르면 받음 → 모든 동물의 집에 하나씩. 크기는 서 있는 램프 키의 1/3 */
  /* 295단계: display = 진열장 선반에 올릴 수 있는 보상 (트로피·조각상). 새 보상은 여기에 id·그림·display를 넣고 기존 선물 흐름(HomeCore.gift)으로 주면 진열 목록에 나옴 */
  const FURN_GIFTS = { friends: { name: 'Friends Statue', img: 'gift/friends_marble.webp', vb: [520, 490], from: 'Choi Mee Hee', display: 1 }, puppies: { name: 'Puppy Pals Statue', img: 'gift/puppies_marble.webp', vb: [520, 504], from: 'Ji You Whang', display: 1 } };
  Object.entries(FURN_PRE).forEach(([sp, pre]) => Object.entries(FURN_GIFTS).forEach(([k, G]) => FURN_LIST.push({ id: `${pre}.gift.${k}`, sp, name: G.name, cat: 'Decor', price: 0, gift: k, display: !!G.display, slots: ['deco', 'deco2', 'floorL', 'floorR'], w: +(0.46 / 3 * 0.75 * 1.3 * G.vb[0] / G.vb[1]).toFixed(3), vb: G.vb.slice(), img: G.img })));
  /* 예전 그림 가구 → 같은 종류의 새 가구로 (산 물건은 그대로 내 것) */
  const FURN_RETIRED = {"dog.rug": "dog.rug.1", "dog.toybasket": "dog.toybox.1", "dog.dishset": "dog.bowls.1", "dog.bed": "dog.bed.1", "dog.house": "dog.house.2", "cat.toy": "cat.toy.1", "cat.scratcher": "cat.scratcher.1", "cat.bed": "cat.bed.1", "cat.tower": "cat.tower.2", "ham.tunnel": "ham.tunnel.1", "ham.hideout": "ham.house.1", "ham.bowl": "ham.bowl.1", "ham.sandbath": "ham.sandbath.1", "ham.wheel": "ham.wheel.1", "rab.hay": "rab.hay.1", "rab.tunnel": "rab.tunnel.1", "rab.hideout": "rab.house.1", "rab.litter": "rab.litter.1", "rab.cushion": "rab.bed.1"};
  /* 160단계: 식기·급수기 그림을 빈 그릇(empty_pet_bowls_all_styles)으로 — ID·자리·크기는 그대로, 그림·비율만. 급수기는 키(h 0.3)에 맞춰 폭을 다시 계산 */
  if (typeof BOWL2_OF !== 'undefined') FURN_LIST.forEach((f) => { const k = BOWL2_OF[f.id], B = k && BOWL2[k]; if (!B) return; f.img = B.img; f.vb = B.vb.slice(); f.bowl2 = k; if (f.bottle) f.w = +(0.3 * 0.75 * B.vb[0] / B.vb[1]).toFixed(3); });
  /* 295단계: 진열장(Display Cabinet) 18테마 — 집(FURN_PRE)마다 <접두어>.displaycabinet.<테마> · 같은 테마 그림은 모든 집이 같이 씀
     가격·무료 = 같은 집·같은 테마의 Paw Jewel Box 상품 값을 그대로 (가격표를 따로 두지 않음 · 보석함이 없으면 팔지 않음) */
  const CAB_W = 0.36;
  if (typeof CAB_META !== 'undefined') Object.entries(FURN_PRE).forEach(([sp, pre]) => {
    FURN_LINES[sp].push({ line: 'displaycabinet', name: 'Display Cabinet', slots: ['cab'], w: CAB_W });
    CAB_META.themes.forEach((T) => {
      let J = null; const jw = () => J || (J = FURN_LIST.find((x) => x.sp === sp && x.line === 'jewelbox' && x.jewelTheme === T.id) || null);
      FURN_LIST.push({ id: `${pre}.displaycabinet.${T.id}`, sp, line: 'displaycabinet', cabTheme: T.id, cabLabel: T.name, name: T.name + ' Display Cabinet', cat: 'Furniture',
        style: T.style, tier: STYLE_TIER[T.style] || (1 + STYLE_OF_TIER.indexOf(T.style)), slots: ['cab'], w: CAB_W, vb: CAB_META.size.slice(), img: T.img,
        get price() { const j = jw(); return j ? j.price : 0; }, get free() { const j = jw(); return !!(j && j.free); }, get retired() { return !jw(); } });
    });
  });
  /* 햄스터 돌봄(packs/hamster_care): 한 칸 사료그릇 그림·테마 12종 + 무료 급수기(ham.bottle.free) 등록 — 상점 미리보기·방이 같은 그림을 씀 */
  if (window.LingoPetHamsterCare) window.LingoPetHamsterCare.register(FURN_LIST, BOWL2);
  const FURN = Object.fromEntries(FURN_LIST.map((x) => [x.id, x]));
  FURN_LIST.forEach((f) => { f.w = +(f.w * ROOM_S).toFixed(4); });
  /* 거실 축소: 가구가 작아진 만큼 놓을 자리를 늘림 — 기존 자리 순서는 그대로, 새 자리는 뒤에 붙임 (이미 놓은 가구는 그 자리 그대로)
     벽 가구 → 벽 자리 추가 · 바닥에 놓는 가구(집·침대·장난감 상자·조각상 등) → 뒷줄·가운데줄·바닥줄 자리 추가 · 키 큰 가구(blocks)·그릇·러그·진열장은 그대로 */
  const SLOT_MORE = { dog: ['wallM1', 'wallM2', 'back2', 'backC', 'back3', 'midA', 'midB', 'midC', 'midD', 'floorL2', 'floorC', 'floorR2'], cat: ['wallM1', 'wallM2', 'back2', 'backC', 'back3', 'midA', 'midB', 'midC', 'midD', 'floorL2', 'floorC', 'floorR2'],
    hamster: ['back2', 'back3', 'midA', 'midB', 'midC', 'floorL2', 'floorC', 'floorR2'], rabbit: ['wallM1', 'back2', 'back3', 'midA', 'midB', 'midC', 'midD', 'floorL2', 'floorC', 'floorR2'] };
  FURN_LIST.forEach((f) => {
    const more = SLOT_MORE[f.sp]; if (!more || f.blocks) return;
    const own = f.slots, hasWall = own.some((k) => k === 'wallL' || k === 'wallR'), hasFloor = own.some((k) => ['backL', 'backR', 'backC', 'floorL', 'floorR', 'lamp', 'toy', 'deco', 'deco2'].includes(k));
    const add = more.filter((k) => !own.includes(k) && (/^wall/.test(k) ? hasWall : hasFloor));
    if (add.length) f.slots = own.concat(add);
  });
      // 거실 축소: 모든 가구 폭을 ROOM_S배 (펫과 같은 비율 · 모양·자리 규칙은 그대로)
  /* 81단계: 그림 가구는 동물별 스프라이트 시트에서 그 자리만 잘라 보여 줌 (viewBox로 자름 → 크기·비율은 낱장 그림과 같음, 아래쪽 맞춤) */
  const furnPic = (src) => {
    const a = typeof FURN_ATLAS !== 'undefined' && FURN_ATLAS[src];
    if (!a) return `<img src="${src}" alt="" draggable="false" decoding="async">`;      // 시트에 없는 그림은 낱장 그대로 (안전장치)
    const [i, x, y, w, h] = a, [file, W, H] = FURN_SHEETS[i];
    // 바깥 svg: 틀에 맞춰 줄이고 아래쪽 맞춤 · 안쪽 svg: 그 그림 자리만 정확히 잘라 냄 (틀 모양이 달라도 옆 그림이 보이지 않게)
    return `<svg class="fimg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax meet" style="aspect-ratio:${w}/${h}" aria-hidden="true"><svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><image href="${file}" width="${W}" height="${H}"/></svg></svg>`;
  };
  const furnSVG = (it) => (it.img ? furnPic(it.img) : `<svg viewBox="0 0 ${it.vb[0]} ${it.vb[1]}" aria-hidden="true">${it.art}</svg>`);
  /* 예전 'Pet Bed'를 산 기록은 지금 동물의 침대(같은 쓰임)로 옮김 */
  const OLD_BED = { dog: 'dog.bed.1', cat: 'cat.bed.1', hamster: 'ham.house.1', rabbit: 'rab.bed.1' };

  /* 자리: x, y = 방 비율. back/floor/dish/rug는 밑변 가운데, wall은 가운데가 그 점. s = 뒤쪽 자리는 조금 작게 */
  const HOME_SLOTS = {
    dog:     { wallL: { x: 0.2, y: 0.2, k: 'wall' }, wallR: { x: 0.8, y: 0.2, k: 'wall' }, backL: { x: 0.19, y: 0.64, k: 'back', s: 0.95 }, lamp: { x: 0.46, y: 0.625, k: 'back', s: 0.92 }, backR: { x: 0.81, y: 0.64, k: 'back', s: 0.95 }, floorL: { x: 0.1, y: 0.83, k: 'floor' }, floorR: { x: 0.9, y: 0.83, k: 'floor' }, dish: { x: 0.67, y: 0.865, k: 'dish' }, rug: { x: 0.5, y: 0.965, k: 'rug' }, deco: { x: 0.3, y: 0.92, k: 'floor' }, deco2: { x: 0.8, y: 0.93, k: 'floor' } , cab: { x: 0.5, y: 0.625, k: 'cab' }, wallM1: { x: 0.36, y: 0.2, k: 'wall' }, wallM2: { x: 0.64, y: 0.2, k: 'wall' }, back2: { x: 0.34, y: 0.64, k: 'back', s: 0.95 }, backC: { x: 0.5, y: 0.64, k: 'back', s: 0.95 }, back3: { x: 0.66, y: 0.64, k: 'back', s: 0.95 }, midA: { x: 0.2, y: 0.75, k: 'floor' }, midB: { x: 0.4, y: 0.74, k: 'floor' }, midC: { x: 0.6, y: 0.74, k: 'floor' }, midD: { x: 0.8, y: 0.75, k: 'floor' }, floorL2: { x: 0.27, y: 0.83, k: 'floor' }, floorC: { x: 0.5, y: 0.83, k: 'floor' }, floorR2: { x: 0.73, y: 0.83, k: 'floor' } },
    cat:     { wallL: { x: 0.17, y: 0.25, k: 'wall' }, wallR: { x: 0.83, y: 0.25, k: 'wall' }, window: { x: 0.5, y: 0.367, k: 'sill' }, backL: { x: 0.18, y: 0.64, k: 'back', s: 0.95 }, toy: { x: 0.39, y: 0.63, k: 'back', s: 0.92 }, backR: { x: 0.82, y: 0.64, k: 'back', s: 0.95 }, floorL: { x: 0.11, y: 0.84, k: 'floor' }, floorR: { x: 0.89, y: 0.84, k: 'floor' }, dish: { x: 0.72, y: 0.865, k: 'dish' }, rug: { x: 0.5, y: 0.965, k: 'rug' }, deco: { x: 0.3, y: 0.92, k: 'floor' }, deco2: { x: 0.8, y: 0.93, k: 'floor' } , cab: { x: 0.5, y: 0.625, k: 'cab' }, wallM1: { x: 0.34, y: 0.25, k: 'wall' }, wallM2: { x: 0.66, y: 0.25, k: 'wall' }, back2: { x: 0.31, y: 0.64, k: 'back', s: 0.95 }, backC: { x: 0.52, y: 0.64, k: 'back', s: 0.95 }, back3: { x: 0.67, y: 0.64, k: 'back', s: 0.95 }, midA: { x: 0.2, y: 0.75, k: 'floor' }, midB: { x: 0.4, y: 0.74, k: 'floor' }, midC: { x: 0.6, y: 0.74, k: 'floor' }, midD: { x: 0.8, y: 0.75, k: 'floor' }, floorL2: { x: 0.27, y: 0.84, k: 'floor' }, floorC: { x: 0.5, y: 0.84, k: 'floor' }, floorR2: { x: 0.73, y: 0.84, k: 'floor' } },
    hamster: { deco: { x: 0.6, y: 0.88, k: 'floor' }, deco2: { x: 0.4, y: 0.9, k: 'floor' }, backL: { x: 0.21, y: 0.655, k: 'back', s: 0.95 }, backC: { x: 0.5, y: 0.64, k: 'back', s: 0.9 }, backR: { x: 0.79, y: 0.655, k: 'back', s: 0.95 }, bottle: { x: 0.645, y: 0.695, k: 'back', s: 0.95 }, floorL: { x: 0.13, y: 0.8, k: 'floor' }, floorR: { x: 0.87, y: 0.8, k: 'floor' }, dish: { x: 0.38, y: 0.825, k: 'dish' }, rug: { x: 0.5, y: 0.965, k: 'rug' } , cab: { x: 0.5, y: 0.625, k: 'cab' }, back2: { x: 0.35, y: 0.655, k: 'back', s: 0.92 }, back3: { x: 0.65, y: 0.655, k: 'back', s: 0.92 }, midA: { x: 0.25, y: 0.73, k: 'floor' }, midB: { x: 0.5, y: 0.72, k: 'floor' }, midC: { x: 0.75, y: 0.73, k: 'floor' }, floorL2: { x: 0.3, y: 0.8, k: 'floor' }, floorC: { x: 0.52, y: 0.8, k: 'floor' }, floorR2: { x: 0.7, y: 0.8, k: 'floor' } },
    rabbit:  { wallL: { x: 0.33, y: 0.37, k: 'wall' }, wallR: { x: 0.67, y: 0.37, k: 'wall' }, backL: { x: 0.18, y: 0.64, k: 'back', s: 0.95 }, backC: { x: 0.41, y: 0.63, k: 'back', s: 0.92 }, backR: { x: 0.82, y: 0.64, k: 'back', s: 0.95 }, floorL: { x: 0.11, y: 0.83, k: 'floor' }, floorR: { x: 0.89, y: 0.83, k: 'floor' }, dish: { x: 0.72, y: 0.87, k: 'dish' }, rug: { x: 0.5, y: 0.965, k: 'rug' }, deco: { x: 0.3, y: 0.92, k: 'floor' }, deco2: { x: 0.8, y: 0.93, k: 'floor' } , cab: { x: 0.5, y: 0.625, k: 'cab' }, wallM1: { x: 0.5, y: 0.2, k: 'wall' }, back2: { x: 0.3, y: 0.64, k: 'back', s: 0.95 }, back3: { x: 0.62, y: 0.64, k: 'back', s: 0.95 }, midA: { x: 0.2, y: 0.75, k: 'floor' }, midB: { x: 0.4, y: 0.74, k: 'floor' }, midC: { x: 0.6, y: 0.74, k: 'floor' }, midD: { x: 0.8, y: 0.75, k: 'floor' }, floorL2: { x: 0.27, y: 0.83, k: 'floor' }, floorC: { x: 0.5, y: 0.83, k: 'floor' }, floorR2: { x: 0.73, y: 0.83, k: 'floor' } },
  };

  const SLOT_LABEL = { wallM1: 'Wall, middle left', wallM2: 'Wall, middle right', back2: 'Back, left of middle', backC: 'Back center', back3: 'Back, right of middle', midA: 'Middle row, left', midB: 'Middle row, center left', midC: 'Middle row, center right', midD: 'Middle row, right', floorL2: 'Floor, left of middle', floorC: 'Floor center', floorR2: 'Floor, right of middle', wallL: 'Left wall', wallR: 'Right wall', window: 'Windowsill', backL: 'Back left', backC: 'Back middle', lamp: 'Back middle', toy: 'Back middle', bottle: 'Bottle spot', backR: 'Back right', floorL: 'Floor left', floorR: 'Floor right', deco: 'Front of the room', deco2: 'Front corner', dish: 'Bowl spot', rug: 'Middle of the floor', cab: 'By the wall' };

  /* 먹이·물·위생용품: 동물마다 이름과 그림이 다름 (값·회복량은 같음) */
  const CARE_IC = (() => {
    const jug = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="25" y="7" width="14" height="8" rx="2" fill="#4FA8D9"/><path d="M23 14h18v8l6 8v24c0 4-3 6-6 6H23c-3 0-6-2-6-6V30l6-8z" fill="#8FD0F2"/><path d="M22 34h20" stroke="#B6E2F7" stroke-width="3"/><path d="M32 38c-4 5-6 8-6 10a6 6 0 0 0 12 0c0-2-2-5-6-10z" fill="#fff"/></svg>`;
    const drip = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="6" width="22" height="40" rx="9" fill="#8FD0F2"/><rect x="20" y="6" width="22" height="10" rx="5" fill="#4FA8D9"/><path d="M25 22v18" stroke="#C3E8F9" stroke-width="3" stroke-linecap="round"/><rect x="27" y="44" width="8" height="6" fill="#4FA8D9"/><path d="M31 50l14 9" stroke="#B9C1C9" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="60" r="2.6" fill="#9BA5AF"/><path d="M14 18h6M14 18v12" stroke="#C9D0D6" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    const bag = (c1, c2, emb) => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M15 16h34l4 42H11z" fill="${c1}"/><path d="M15 16h34l-2-7H17z" fill="${c2}"/><path d="M17 9h30" stroke="${c2}" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="37" r="12" fill="#FFF6E6"/>${emb}</svg>`;
    return {
      dog: { food: bag('#F2B05E', '#E0973F', `<g transform="translate(32 37) rotate(-20)"><rect x="-8" y="-2.6" width="16" height="5.2" rx="2.6" fill="#E0973F"/>${[[-8, -2.6], [-8, 2.6], [8, -2.6], [8, 2.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#E0973F"/>`).join('')}</g>`), water: jug,
        shampoo: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="27" y="6" width="10" height="8" rx="2" fill="#4FAF97"/><path d="M22 14h20c4 0 6 3 6 6v34c0 4-3 6-6 6H22c-3 0-6-2-6-6V20c0-3 2-6 6-6z" fill="#7FD3C0"/><rect x="20" y="28" width="24" height="18" rx="4" fill="#E9FAF5"/>${paw(32, 38, 3, '#4FAF97')}<circle cx="50" cy="12" r="4" fill="#DDF3FC"/><circle cx="55" cy="20" r="2.6" fill="#DDF3FC"/></svg>` },
      cat: { food: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="13" y="18" width="38" height="38" rx="6" fill="#9CC8EA"/><ellipse cx="32" cy="19" rx="19" ry="5.5" fill="#C7E1F4"/><ellipse cx="32" cy="19" rx="14" ry="3.4" fill="#B2D5EF"/><rect x="13" y="28" width="38" height="18" fill="#FFF6E6"/><path d="M23 37c4-5 12-5 16 0-4 5-12 5-16 0zM39 37l6-4v8z" fill="#F29B7E"/><circle cx="27" cy="36" r="1.2" fill="#fff"/></svg>`, water: jug,
        shampoo: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="27" y="10" width="10" height="7" fill="#9B86BD"/><path d="M27 10h14v5h-6" stroke="#9B86BD" stroke-width="3" fill="none"/><path d="M22 17h20c4 0 6 3 6 6v31c0 4-3 6-6 6H22c-3 0-6-2-6-6V23c0-3 2-6 6-6z" fill="#C9B6E4"/><path d="M24 34l3-6 3 5h4l3-5 3 6v8H24z" fill="#F5F0FC"/><circle cx="29" cy="37" r="1.2" fill="#9B86BD"/><circle cx="35" cy="37" r="1.2" fill="#9B86BD"/><circle cx="51" cy="10" r="4.5" fill="#F2EBFB"/><circle cx="56" cy="18" r="3" fill="#F2EBFB"/><circle cx="48" cy="22" r="2" fill="#F2EBFB"/></svg>` },
      hamster: { food: bag('#F3D27E', '#E2B954', `<ellipse cx="32" cy="37" rx="5" ry="9" fill="#7C6A57" transform="rotate(25 32 37)"/><path d="M30 30l3 13M33 29l3 13" stroke="#F3EBDD" stroke-width="1.2" transform="rotate(25 32 37)"/>`), water: drip,
        shampoo: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="27" y="6" width="10" height="8" rx="2" fill="#E2A63F"/><path d="M22 14h20c4 0 6 3 6 6v34c0 4-3 6-6 6H22c-3 0-6-2-6-6V20c0-3 2-6 6-6z" fill="#F6CD7E"/><rect x="20" y="28" width="24" height="18" rx="4" fill="#FFF6E3"/>${paw(32, 38, 3, '#E2A63F')}<circle cx="50" cy="12" r="4" fill="#DDF3FC"/><circle cx="55" cy="20" r="2.6" fill="#DDF3FC"/></svg>` },
      rabbit: { food: bag('#A6D69A', '#86BF79', `<path d="M27 42l12-11 3 4z" fill="#F08A3C"/><path d="M39 31l4-6M40 32l6-3" stroke="#5FAE5A" stroke-width="2" stroke-linecap="round"/>`), water: drip,
        shampoo: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="20" y="8" width="24" height="9" rx="4" fill="#E99AB4"/>${[26, 32, 38].map((x) => `<circle cx="${x}" cy="12.5" r="1.3" fill="#FCE3EC"/>`).join('')}<path d="M19 17h26l3 37c0 4-3 6-6 6H22c-3 0-6-2-6-6z" fill="#F7C3D3"/><rect x="21" y="30" width="22" height="16" rx="4" fill="#FFF3F7"/><path d="M28 42c0-6 1-10 3-12 1 3 1 7 1 12M36 42c0-6-1-10-3-12" stroke="#E99AB4" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="51" cy="20" r="5" fill="#FBE5EE"/><circle cx="56" cy="13" r="3" fill="#FBE5EE"/></svg>` },
    };
  })();
  /* 위생: 강아지·햄스터 샴푸 목욕 · 고양이 그루밍 폼 · 토끼 드라이 샴푸 (모두 몸 청결도 +35) */
  const HYGIENE = {
    dog: { verb: 'Bathe', title: 'Bath time', tool: 'sponge', part: 'foam', step2: 'Rinse', water: true, rub: 'Drag the sponge over', ready: 'So bubbly! Now rinse.', tickle: '간지러워!', cancel: 'Bath canceled.', done: 'Pet Clean' },
    cat: { verb: 'Groom', title: 'Grooming time', tool: 'brush', part: 'foam', step2: 'Wipe off', water: false, rub: 'Brush the foam over', ready: 'All fluffy! Now wipe it off.', tickle: '기분 좋아!', cancel: 'Grooming canceled.', done: 'Pet Clean' },
    hamster: { verb: 'Bathe', title: 'Bath time', tool: 'sponge', part: 'foam', step2: 'Rinse', water: true, rub: 'Drag the sponge over', ready: 'So bubbly! Now rinse.', tickle: '간지러워!', cancel: 'Bath canceled.', done: 'Pet Clean' },
    rabbit: { verb: 'Groom', title: 'Grooming time', tool: 'brush', part: 'powder', step2: 'Brush off', water: false, rub: 'Pat the powder onto', ready: 'So soft! Now brush it off.', tickle: '간지러워!', cancel: 'Grooming canceled.', done: 'Pet Clean' },
  };
  const TOOL_IC = {
    sponge: null,   // IC.sponge (기존 그림)
    brush: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="26" width="34" height="14" rx="6" fill="#C98F5D"/>${[14, 20, 26, 32, 38].map((x) => `<rect x="${x}" y="38" width="3" height="10" rx="1.5" fill="#F5E6CF"/>`).join('')}<rect x="42" y="28" width="16" height="9" rx="4.5" fill="#B57B4B"/></svg>`,
    scoop: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 26h30c0 10-7 18-15 18S10 36 10 26z" fill="#8FCBE3"/><path d="M14 27c4 6 18 6 22 0z" fill="#F1DDAE"/><rect x="38" y="22" width="20" height="7" rx="3.5" fill="#78B6D0"/></svg>`,
  };
