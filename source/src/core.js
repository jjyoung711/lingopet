  /* ═════════ 펫 키우기 설정 — 값은 여기서만 고치면 됩니다 (통합 명세 기준)
     ※ 가상 게임의 돌봄 주기입니다. 실제 동물의 급식·목욕 지침이 아닙니다. ═════════ */
  const PET_CONFIG = {
    accOff: true,      // 12/22 owner: all wearable accessories removed (hats, clips, bands, bow ties, collar, toys worn as decor): not sold, not worn, not drawn; saves keep ownership
    coins: { right: 1, wrong: 0, pay: [1, 0] },      // 284단계: 모든 게임 — 첫 시도에 맞히면 +1, 틀린 문제는 0 (깎지 않음)      // 205단계: 첫 시도에 맞히면 +2, 한 번 틀린 뒤 맞히면 +1, 두 번 이상 틀리면 0. 틀려도 깎지 않음 (예전: +1 / −1)                 // 정답·짝 맞추기 성공 +1 (맞힐 때마다), 오답·시간 초과 −1 (문제당 한 번, 0 아래로 안 내려감)
    gift: { coins: 20, food: 3, water: 3, shampoo: 3 },   // 계정마다 한 번만
    items: [
      { id: 'food', name: 'Pet Food', price: 2, kind: 'use', care: 'food', effect: 'Food +35' },
      { id: 'water', name: 'Water', price: 1, kind: 'use', care: 'water', effect: 'Water +35' },
      { id: 'shampoo', name: 'Shampoo', price: 1, kind: 'use', care: 'clean', effect: 'Bath: pet cleanliness +35' },
      { id: 'ball', name: 'Ball', price: 24, kind: 'toy', effect: 'Yours to keep.' },
      { id: 'bone', name: 'Bone Toy', price: 30, kind: 'toy', effect: 'Yours to keep.' },
      /* 고급 장난감: 동물별 · 놀이 한 번을 끝까지 마치면 애정도 +50 (300단계 패치 G: Squeaky Duck은 Rubber Duck 하나로 합침) */
      { id: 'dog.rope', name: 'Tug Rope', price: 80, kind: 'toy', sp: 'dog', premium: true, effect: 'Yours to keep.' },
      { id: 'cat.laser', name: 'Laser Pointer', price: 60, kind: 'toy', sp: 'cat', premium: true, effect: 'Yours to keep.' },
      { id: 'cat.fly', name: 'Butterfly Spinner', price: 80, kind: 'toy', sp: 'cat', premium: true, effect: 'Yours to keep.' },
      { id: 'ham.maze', name: 'Maze Tunnel', price: 80, kind: 'toy', sp: 'hamster', premium: true, effect: 'Yours to keep.' },
      { id: 'ham.seed', name: 'Seed Puzzle', price: 40, kind: 'toy', sp: 'hamster', premium: true, effect: 'Yours to keep.' },
      { id: 'rab.carrot', name: 'Carrot Mat', price: 60, kind: 'toy', sp: 'rabbit', premium: true, effect: 'Yours to keep.' },
      { id: 'rab.ball', name: 'Willow Ball', price: 80, kind: 'toy', sp: 'rabbit', premium: true, effect: 'Yours to keep.' },
      /* 156단계: 강아지 장난감 4종 — 같은 그림을 머리 장식으로도 씀 (사면 착용도 열림, 놀이 수량은 S.inv) */
      { id: 'toy-rubber-duck', name: 'Rubber Duck', price: 24, kind: 'toy', sp: 'dog', acc: true, effect: 'Yours to keep.' },
      { id: 'toy-donut-squeaker', name: 'Donut Squeaker', price: 30, kind: 'toy', sp: 'dog', acc: true, effect: 'Yours to keep.' },
      { id: 'toy-bungeoppang', name: 'Crinkle Bungeoppang', price: 50, kind: 'toy', sp: 'dog', acc: true, effect: 'Yours to keep.' },
      { id: 'collar', name: 'Collar', price: 60, kind: 'decor', effect: 'Just for looks.' },
      { id: 'bed', name: 'Pet Bed', price: 80, kind: 'decor', effect: 'Room decoration. Just for looks.' },
    ],
    /* 156단계: 강아지 액세서리 (꾸미기 · 한 번 사면 계속 · 머리 1개 + 목 1개를 강아지마다 따로 착용). 착용·미리보기는 꾸미기라 애정도 보상 없음 */
    /* 159단계: 선생님 보상 코드 (설정 → Reward Code). 계정마다 코드 하나에 한 번만 */
    codes: { yunilove: 400 },
    visitGift: { hours: [0, 9, 12, 18, 21], mins: 30, coins: 30 },      // 214단계: 아침 9시·점심 12시·저녁 6시·밤 9시·자정 — 정각부터 30분 안에 들어오면 펫 말풍선 30코인 (한 시간대에 한 번)
    /* 262단계: 코인 경제 조정 — 액세서리 가격 ×3 (하루 30분 기준 전부 모으려면 방 세트 뒤로 약 6일 더) */
    acc: [
      { id: 'clip-gingham', name: 'Gingham Bow Clip', price: 45, slot: 'head', cat: 'clips' },
      { id: 'clip-daisy', name: 'Daisy Clip', price: 45, slot: 'head', cat: 'clips' },
      { id: 'clip-cherries', name: 'Cherry Clip', price: 45, slot: 'head', cat: 'clips' },
      { id: 'clip-star', name: 'Star Snap Clip', price: 45, slot: 'head', cat: 'clips' },
      { id: 'band-polka', name: 'Polka Dot Headband', price: 60, slot: 'head', cat: 'bands' },
      { id: 'band-ribbon', name: 'Side Bow Headband', price: 20, slot: 'head', cat: 'bands', retired: true },      // 168단계: 팔지 않음 (산 사람은 코인을 돌려받음)
      { id: 'band-flower', name: 'Flower Headband', price: 60, slot: 'head', cat: 'bands' },
      { id: 'band-sprout', name: 'Sprout Headband', price: 20, slot: 'head', cat: 'bands', retired: true },
      { id: 'hat-fedora', name: 'Fedora', price: 90, slot: 'head', cat: 'hats' },
      { id: 'hat-flatcap', name: 'Flat Cap', price: 90, slot: 'head', cat: 'hats' },
      { id: 'hat-beret', name: 'Beret', price: 90, slot: 'head', cat: 'hats' },
      { id: 'hat-tophat', name: 'Mini Top Hat', price: 90, slot: 'head', cat: 'hats' },
      { id: 'neck-velvet', name: 'Velvet Bow Tie', price: 75, slot: 'neck', cat: 'neck' },
      { id: 'neck-check', name: 'Check Bow Tie', price: 75, slot: 'neck', cat: 'neck' },
      { id: 'neck-bandana', name: 'Red Bandana', price: 75, slot: 'neck', cat: 'neck', hide: true },      // 12/21 owner: no bandanas — not sold, not worn, not drawn; ownership/save kept
      { id: 'kr-mugunghwa', name: 'Mugunghwa Clip', price: 60, slot: 'head', cat: 'korean' },
      { id: 'kr-daenggi', name: 'Daenggi Ribbon', price: 60, slot: 'head', cat: 'korean' },
      { id: 'kr-gat', name: 'Mini Gat', price: 120, slot: 'head', cat: 'korean' },
      { id: 'fruit-mandarin', name: 'Mandarin', price: 45, slot: 'head', cat: 'fruit' },
      { id: 'fruit-avocado', name: 'Avocado', price: 45, slot: 'head', cat: 'fruit' },
      { id: 'fruit-apple', name: 'Apple', price: 45, slot: 'head', cat: 'fruit' },
      { id: 'fruit-banana', name: 'Banana', price: 45, slot: 'head', cat: 'fruit' },
      { id: 'toy-rubber-duck', toy: true, slot: 'head', cat: 'toys' },
      { id: 'toy-donut-squeaker', toy: true, slot: 'head', cat: 'toys' },
      { id: 'toy-bungeoppang', toy: true, slot: 'head', cat: 'toys' },
    ],
    accCats: [['hats', 'Hats'], ['clips', 'Hair Clips'], ['bands', 'Headbands'], ['korean', 'Korean Style'], ['fruit', 'Fruit'], ['toys', 'Toys'], ['neck', 'Neckwear']],
    startGauge: 50,               // 처음 입양했을 때 모든 게이지의 시작값
    /* 게이지(포만감·수분·청결도·애정도)는 0~100, 높을수록 좋음.
       하루 가운데 활동 시간(12시간) 동안만 줄고 수면 시간(나머지 12시간)에는 줄지 않음 */
    activeStart: 8,               // 활동 시작 시각의 기본값 (기기 현지 시각 08:00~20:00). 사용자가 바꾸면 S.clock.start에 저장
    activeHours: 24,              // 60단계: 수면 시간 없음 — 하루 24시간 모두 줄어듦 (사람마다 생활 시간이 달라서). 12.5/시간 → 8시간이면 100→0 → 하루 3번 돌보면 0이 되지 않음
    napChance: 0.3,               // 60단계: 방에 들어올 때 가끔(30%) 낮잠 자는 모습 (게이지와 무관, 밥·물·돌보기를 하면 깸)
    decayPerHour: 8.75,           // 205단계: 30% 느리게 (12.5 → 8.75). 시간당 8.75 → 약 5.7시간 뒤 100→50, 11.4시간 뒤 0 (하루 2번쯤 돌보면 됨)
    careGain: 100,                // 밥·물·청소(목욕 또는 방 청소 한 사이클)를 끝내면 그 게이지는 100
    careCooldownHours: 0,         // 다시 돌보기까지 기다리는 시간 없음 (4시간쯤마다 돌보는 설계)
    /* 애정도
       · 쓰다듬기: 몸 위에서 실제로 문지른 시간만 쌓여서 10초마다 +1 (남은 시간은 펫마다 저장)
       · 장난감: 놀이 한 번을 끝까지 마치면 가격대(등급)에 따라 +10 / +25 / +50. 기다림·횟수 한도 없음 */
    affection: { rubMs: 10000,   /* 87단계: 문지르기 1번 = 1000(1초) → 10번(10초) 문지르면 +1 (펫 화면이 횟수로 넘김) */ rubGain: 1, rubMaxStep: 60000, rubDayMax: 10 /* 98단계: 쓰다듬기로는 하루에 최대 +10 */ },
    toyTiers: [                     // 판매 가격으로 등급을 정함 (가격을 바꾸면 등급도 따라 바뀜)
      { id: 'basic', label: 'Basic', under: 30, bonus: 0 },              // 212단계: 애정도 = 가격 × (1 + 보너스) — 비쌀수록 더 이득
      { id: 'mid', label: 'Mid', under: 60, bonus: 0.1 },                 // 30~59코인: +10% (50코인 → +55)
      { id: 'premium', label: 'Premium', under: Infinity, bonus: 0.2 },   // 60코인 이상: +20% (80코인 → +96)
    ],
    room: { perDust: 5, capPer6h: 1000 },                        // 먼지 1개 = 방 청결도 5. 한 사이클을 끝내면 청결도 100
    status: { good: 50, care: 25 },                              // 가장 낮은 게이지 50~100 Good · 25~49 Needs care · 0~24 Critical
    mess: { everyH: 5.7, extraPerHour: 10.5, max: 3, sp: ['dog'] },      // 205단계: 볼일도 30% 느리게 (4시간 → 5.7시간마다, 시간당 15 → 10.5)   // 35단계: 강아지는 활동 4시간마다 오줌·똥 하나(최대 3). 치우기 전까지 하나마다 펫 위생·방 청결이 시간당 15씩 더 떨어짐
    revive: { price: 100, gauge: 50 },
    grad: { price: 200, xpMax: 140, step: 10, adultAt: 70, colors: ['navy', 'pink', 'black', 'whiteNavy', 'whitePink'], seats: 20, window: [1, 5, 9, 13, 17], windowFirst: ['yorkie'] },      // 171단계: 14일 생존 성장 · 서울 유학
    walk: { price: 10, aff: 20, colors: ['mint'], bag: 10, poo: 20, fpoo: 20, perDay: 3 },      // 153단계: 목줄 10코인(한 번 사면 모든 펫이 계속) · 똥봉투 1장 10코인 · 똥 줍기 +20코인      // 80단계: 산책 목줄 20코인 · 산책 5번 · 산책을 끝내면 애정도 +20   // 61단계: Revival Bible — 100코인, 부활하면 밥·물·위생·애정 50 (방 청결은 50 이상으로)
    deathAfterZeroH: 48,         // 31단계: 배고픔·갈증·청결(펫+방 둘 다 0)·애정 중 하나라도 0인 채로 48시간(이틀, 정지 기간 제외) → 무지개다리(무덤)
    endAtZero: false,             // false: 0이 되어도 펫이 떠나지 않고 'Critical'로 남음 (8 활동 시간이면 0이 되므로 끔). true로 바꾸면 예전처럼 사망·가출
    findPet: { goal: 10, minStats: 30, graceHours: 6 },
    studyIdleMs: 60000,           // 60초 넘게 입력이 없으면 학습 시간에서 뺌
    pauses: [],                   // 관리자 정지(방학·휴일): [{ from: '2026-12-20', to: '2027-01-04' }] — to를 비우면 계속 정지
  };

  /* ───────── 규칙 엔진 (화면과 무관한 순수 계산. 시간은 항상 인자로 받음) ───────── */
  const PetCore = (() => {
    const C = PET_CONFIG, HR = 3600000, DAY = 24 * HR, WIN = 6 * HR;
    const GAUGES = ['food', 'water', 'petClean', 'roomClean', 'aff'];
    const CARE = { food: 'food', water: 'water', clean: 'petClean' };
    const ITEM = Object.fromEntries(C.items.map((x) => [x.id, x]));
    const ACC = Object.fromEntries(C.acc.map((x) => [x.id, x.toy ? Object.assign({}, x, { name: ITEM[x.id].name, price: ITEM[x.id].price }) : x]));      // 156단계
    const clamp = (v) => Math.max(0, Math.min(100, v));
    const dayKey = (ms) => { const d = new Date(ms); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    /* 산책은 펫마다 하루에 C.walk.perDay번(3번)까지 — walkN = { d: 날짜, n: 횟수 } · 예전 저장(walkDay만 있음)은 그날 1번으로 셈 */
    const walksToday = (D, now) => { const k = dayKey(now); return D.walkN && D.walkN.d === k ? D.walkN.n : D.walkDay === k ? 1 : 0; };
    const push = (arr, x, max) => { arr.unshift(x); if (arr.length > max) arr.length = max; };
    const rate = C.decayPerHour / HR;

    function blank(mode, now) {
      return { v: 3, rev: 0, mode, created: now, profile: null, giftGiven: false, tutorialDone: false, tutStep: 0,
        coins: { balance: 0, earned: 0, spent: 0, lost: 0 }, ledger: [], seen: {},
        games: {}, days: {}, inv: { food: 0, water: 0, shampoo: 0 }, owned: {}, wear: { collar: true },
        purchases: [], dog: null, careLog: [], memories: [], settings: { sound: true, music: true, volume: 0.8 }, hangul: { kv: {} } };
    }
    /* 예전 저장 → 새 구조. 몇 번을 불러도 결과가 같음(전환이 끝나면 예전 표시가 남지 않음)
       · 장난감: '가지고 있음(true)'만 저장돼 있던 것 → 그 장난감 1개. 이미 개수가 있으면 그 개수 그대로
       · 청결도: 값이 하나만 있으면 방·펫 둘 다 그 값으로 */
    function upgrade(S) {
      if (!S) return S;
      S.inv = S.inv || {}; S.owned = S.owned || {};
      if (!S.acc || typeof S.acc !== 'object') S.acc = {}; S.acc.own = S.acc.own || {}; S.acc.wear = S.acc.wear || {};
      { S.acc.gone = S.acc.gone || {};                                // 168단계: 그만 파는 머리띠 — 가지고 있으면 한 번만 코인을 돌려주고 벗김
        for (const a of C.acc) {
          if (!a.retired || S.acc.gone[a.id]) continue;
          S.acc.gone[a.id] = 1;
          if (S.acc.own[a.id]) {
            delete S.acc.own[a.id];
            if (S.coins && typeof S.coins.balance === 'number') { S.coins.balance += a.price; S.coins.spent = Math.max(0, (S.coins.spent || 0) - a.price); if (Array.isArray(S.ledger)) S.ledger.unshift({ t: Date.now(), d: a.price, w: 'Refund: ' + a.name }); }
          }
          Object.values(S.acc.wear).forEach((w) => { if (w && w[a.slot] === a.id) w[a.slot] = null; });
        } }      // 156단계: 액세서리 (소유는 계정 전체, 착용은 펫마다)
      if ((S.giftV || 0) < 2) {      // 282단계: 선물 조각상을 돌 → 대리석으로 바꿈 — 이미 받은 조각상은 거둬들이고 다시 받을 수 있게 (한 번만)
        if (S.gifts) { delete S.gifts.friends; delete S.gifts.puppies; }
        if (S.home) for (const sp in S.home) { const it = S.home[sp] && S.home[sp].items; if (it) for (const id in it) if (/\.gift\.(friends|puppies)$/.test(id)) delete it[id]; }
        S.giftV = 2;
      }
      /* 300단계(패치 G): 없앤 Squeaky Duck(dog.duck) — 남은 개수(예전 '가짐' 기록 포함)를 Rubber Duck으로 옮기고 지움 → 다시 열어도 두 번 더해지지 않음 */
      { const rd = 'dog.duck'; if (S.inv[rd] !== undefined || S.owned[rd] !== undefined) { const n = Number(S.inv[rd] ?? (S.owned[rd] ? 1 : 0)); if (Number.isSafeInteger(n) && n > 0) S.inv['toy-rubber-duck'] = (Number(S.inv['toy-rubber-duck']) || 0) + n; delete S.inv[rd]; delete S.owned[rd]; } if (S.play && S.play.id === rd) S.play = null; }
      /* 미니 플라잉 디스크(toy-flying-disc): 모든 동물에서 없앰 — 산 만큼(40코인씩) 한 번만 돌려주고, 보관·착용·놀이 중인 것도 지움 */
      { const id = 'toy-flying-disc'; if (!S.discGone) {
          S.discGone = 1; const left = Number(S.inv[id]) || 0, bought = (Array.isArray(S.purchases) ? S.purchases : []).filter((x) => x && x.id === id).length;
          const n = Math.max(bought, left, (S.acc.own[id] || S.owned[id]) ? 1 : 0), pay = 40 * n;
          if (n > 0 && S.coins && typeof S.coins.balance === 'number') { S.coins.balance += pay; S.coins.spent = Math.max(0, (S.coins.spent || 0) - pay); if (Array.isArray(S.ledger)) S.ledger.unshift({ t: Date.now(), d: pay, w: 'Refund: Mini Flying Disc' }); }
        }
        delete S.inv[id]; delete S.owned[id]; delete S.acc.own[id];
        Object.values(S.acc.wear).forEach((w) => { if (w) for (const k of ['head', 'neck']) if (w[k] === id) w[k] = null; });
        if (S.play && S.play.id === id) S.play = null; }
      C.items.forEach((it) => { if (it.kind === 'toy' && S.owned[it.id] !== undefined) { if (S.owned[it.id] && S.inv[it.id] === undefined) S.inv[it.id] = 1; delete S.owned[it.id]; } });
      const D = S.dog;
      if (D && D.cv !== 2) {                                            // 예전의 '하나짜리 청결도'(화면에 보이던 값 = 둘 중 낮은 쪽)를 방·펫 양쪽에 그대로 옮김 → 전환 직후 값이 달라지지 않음
        const a = D.petClean == null ? D.roomClean : D.petClean, b = D.roomClean == null ? D.petClean : D.roomClean, m = Math.min(a == null ? C.startGauge : a, b == null ? C.startGauge : b);
        D.petClean = D.roomClean = m; D.cv = 2;
      }
      if (!S.leash || !S.leash.v2) {                                    // 153단계: 예전 색깔 목줄(횟수제)을 하나라도 샀으면 공용 목줄을 가진 것으로
        const o = S.leash || {}, had = !!(o.own || (o.list && o.list.length) || (S.purchases || []).some((x) => x && /^leash/.test(String(x.id))) || Object.keys(S.walks || {}).length);
        S.leash = { own: had, v2: 1 };
      }
      { const d = S.dog; if (d && d.outfit) { d.outfitHidden = d.outfit; delete d.outfit; } }      // 옷 기능 숨김: 입고 있던 옷은 벗김 (산 옷 S.outfits와 입었던 옷 기록은 그대로) · 12/21 09:58 ET 사용자: 입는 옷은 없앰, 액세서리는 그대로
      S.bags = Math.max(0, Math.floor(+S.bags || 0));
      return S;
    }
    function normPauses(list) {
      return (list || []).map((p) => ({ from: typeof p.from === 'number' ? p.from : Date.parse(p.from), to: p.to == null || p.to === '' ? Infinity : (typeof p.to === 'number' ? p.to : Date.parse(p.to)) }))
        .filter((p) => !isNaN(p.from) && !isNaN(p.to) && p.to > p.from);
    }
    /* 감소가 멈춘 구간 (관리자 정지 + 찾아온 뒤 유예), 겹치면 합침 */
    function frozen(t0, pauses, graceUntil) {
      const iv = pauses.map((p) => [p.from, p.to]);
      if (graceUntil > t0) iv.push([t0, graceUntil]);
      const xs = iv.filter(([a, b]) => b > a && b > t0).sort((a, b) => a[0] - b[0]), out = [];
      for (const [a, b] of xs) { const L = out[out.length - 1]; if (L && a <= L[1]) L[1] = Math.max(L[1], b); else out.push([a, b]); }
      return out;
    }
    /* 활동 구간: 매일 start시부터 activeHours시간 (기기 현지 시각). 날짜를 넘겨도 날마다 따로 계산 */
    const startOf = (D) => (D && Number.isFinite(D.start) ? ((Math.round(D.start) % 24) + 24) % 24 : C.activeStart);
    function win(t, k, start) { const d = new Date(t); return [new Date(d.getFullYear(), d.getMonth(), d.getDate() + k, start, 0, 0, 0).getTime(), new Date(d.getFullYear(), d.getMonth(), d.getDate() + k, start + C.activeHours, 0, 0, 0).getTime()]; }
    /* 지금 활동 중인지, 다음에 깨는 시각·잠드는 시각 */
    function clockAt(t, start) {
      for (let k = -1; k <= 1; k++) { const [a, b] = win(t, k, start); if (t >= a && t < b) return { awake: true, sleepAt: b, wakeAt: 0 }; }
      for (let k = 0; k <= 2; k++) { const [a] = win(t, k, start); if (a > t) return { awake: false, sleepAt: 0, wakeAt: a }; }
      return { awake: false, sleepAt: 0, wakeAt: 0 };
    }
    /* [t0,t1] 가운데 실제로 줄어드는 시간 = 활동 구간과 겹치고, 정지 구간(관리자 정지·유예)이 아닌 시간 */
    function active(t0, t1, pauses, graceUntil, start = C.activeStart) {
      if (!(t1 > t0)) return 0;
      const fz = frozen(t0, pauses, graceUntil); let sum = 0;
      for (let k = -1; k < 4000; k++) {
        const [a0, b0] = win(t0, k, start);
        if (a0 >= t1) break;
        const a = Math.max(a0, t0), b = Math.min(b0, t1);
        if (b <= a) continue;
        let run = b - a;
        for (const [x, y] of fz) { const lo = Math.max(a, x), hi = Math.min(b, y); if (hi > lo) run -= hi - lo; }
        sum += run;
      }
      return sum;
    }
    /* t0부터 실제로 ms만큼 줄어든 시각 (수면·정지 구간은 건너뜀). 끝없는 정지면 Infinity */
    function after(t0, ms, pauses, graceUntil, start = C.activeStart) {
      const fz = frozen(t0, pauses, graceUntil); let left = ms;
      for (let k = -1; k < 4000; k++) {
        const [a0, b] = win(t0, k, start);
        if (b <= t0) continue;
        let t = Math.max(a0, t0);
        for (const [x, y] of fz) {
          if (y <= t || x >= b) continue;
          if (x > t) { const run = x - t; if (run >= left) return t + left; left -= run; }
          if (y === Infinity) return Infinity;
          t = Math.max(t, y); if (t >= b) break;
        }
        if (t < b) { const run = b - t; if (run >= left) return t + left; left -= run; }
      }
      return Infinity;
    }
    const SPECIES_OF = (b) => { try { return (typeof BREEDS !== 'undefined' && BREEDS[b] && BREEDS[b].sp) || 'dog'; } catch (e) { return 'dog'; } };
    const messOn = (D) => !!(C.mess && D && C.mess.sp.includes(SPECIES_OF(D.breed)));
    function messTimes(D, t, pauses) {        // D.at 이후 t까지 새로 생기는 볼일 시각들 (활동 시간 기준 4시간마다, 있는 것과 합쳐 최대 3)
      if (!messOn(D)) return [];
      const out = [], have = (D.mess || []).length; let nx = D.messNext || after(D.at, C.mess.everyH * HR, pauses, D.graceUntil || 0, startOf(D));      // 처음에는 마지막 저장 시각부터 4시간
      if (!nx || !isFinite(nx)) return out;
      while (nx <= t && have + out.length < C.mess.max) { out.push(nx); nx = after(nx, C.mess.everyH * HR, pauses, D.graceUntil || 0, startOf(D)); if (!isFinite(nx)) break; }
      return out;
    }
    function messLoss(D, t, pauses) {          // 치우지 않은 볼일 하나마다 그동안(활동 시간) 시간당 extraPerHour 만큼 더 깎임
      if (!messOn(D)) return 0;
      const ts = (D.mess || []).map((m) => m.t).concat(messTimes(D, t, pauses)); let ms = 0;
      for (const m0 of ts) { const a = Math.max(D.at, m0); if (t > a) ms += active(a, t, pauses, D.graceUntil || 0, startOf(D)); }
      return ms * C.mess.extraPerHour / HR;
    }
    /* 259단계: 친구 펫이 내 방에 놀러 와 있는 동안(D.buddy = 서버의 외출 구간) 내 펫의 애정도는 20% 느리게 줄어듦 (다른 게이지는 그대로) */
    const BUDDY_SLOW = 0.2;
    function buddyMerged(list) {
      const xs = (Array.isArray(list) ? list : []).filter((b) => b && b.to > b.from).map((b) => [b.from, b.to]).sort((a, b) => a[0] - b[0]), out = [];
      for (const [a, b] of xs) { const L = out[out.length - 1]; if (L && a <= L[1]) L[1] = Math.max(L[1], b); else out.push([a, b]); }
      return out;
    }
    function buddyActive(D, list, t0, t1, pauses) {      // [t0,t1] 가운데 친구 펫이 있었고 실제로 게이지가 줄어드는 시간
      let sum = 0;
      for (const [a, b] of buddyMerged(list)) { const lo = Math.max(t0, a), hi = Math.min(t1, b); if (hi > lo) sum += active(lo, hi, pauses, D.graceUntil || 0, startOf(D)); }
      return sum;
    }
    const affLoss = (D, t, pauses) => rate * (active(D.at, t, pauses, D.graceUntil || 0, startOf(D)) - BUDDY_SLOW * buddyActive(D, D.buddy, D.at, t, pauses));
    function valuesAt(D, t, pauses) {
      const loss = rate * active(D.at, t, pauses, D.graceUntil || 0, startOf(D)), o = {}, extra = messLoss(D, t, pauses);
      for (const k of GAUGES) o[k] = clamp(D[k] - (k === 'aff' && D.buddy && D.buddy.length ? affLoss(D, t, pauses) : loss) - (k === 'petClean' || k === 'roomClean' ? extra : 0));
      return o;
    }
    const zeroAt0 = (D, k, pauses) => (D[k] <= 0 ? D.at : after(D.at, D[k] / rate, pauses, D.graceUntil || 0, startOf(D)));
    function zeroAt(D, k, pauses) {
      const t0 = zeroAt0(D, k, pauses);
      if (k !== 'aff' || D[k] <= 0 || !isFinite(t0) || !buddyMerged(D.buddy).some(([, b]) => b > D.at)) return t0;
      let lo = t0, hi = after(D.at, D[k] / (rate * (1 - BUDDY_SLOW)), pauses, D.graceUntil || 0, startOf(D));      // 가장 늦어도 이때 (내내 느리게 줄 때)
      if (!isFinite(hi)) return hi;
      for (let i = 0; i < 40 && hi - lo > 1000; i++) { const m = (lo + hi) / 2; if (affLoss(D, m, pauses) >= D[k]) hi = m; else lo = m; }
      return hi;
    }
    /* 서버에서 받은 '내 방에 온 친구 펫' 구간을 넣음. 이미 지나간(정산된) 부분은 새로 안 만큼 애정도를 돌려줌 (또는 줄어든 만큼 뺌) */
    function buddySet(S, list, now, pauses) {
      const D = S.dog; if (!D || D.status !== 'home') return { ok: false };
      pauses = normPauses(pauses);
      settle(S, now, pauses); if (D.status !== 'home') return { ok: false };
      const keep = (b) => b.to > now - 14 * DAY;
      const next = (Array.isArray(list) ? list : []).filter((b) => b && b.id && b.to > b.from).map((b) => ({ id: String(b.id), from: +b.from, to: +b.to })).filter(keep);
      const old = (Array.isArray(D.buddy) ? D.buddy : []).filter(keep), ids = new Set(next.map((b) => b.id));
      const merged = next.concat(old.filter((b) => !ids.has(b.id))).sort((a, b) => a.from - b.from).slice(-30);
      const t0 = D.born || 0, before = buddyActive(D, old, t0, D.at, pauses), after_ = buddyActive(D, merged, t0, D.at, pauses);      // 입양 전 시간은 셈하지 않음
      const credit = BUDDY_SLOW * rate * (after_ - before);
      if (credit) D.aff = clamp(D.aff + credit);
      D.buddy = merged;
      return { ok: true, credit: Math.round(credit * 10) / 10, changed: JSON.stringify(old) !== JSON.stringify(merged) || !!credit };
    }
    /* 31단계: 0이 된 시각 (이미 0이면 처음 0이 된 때를 D.zero에 기억해 둔 값) · 벽시계로 ms 뒤 (관리자 정지 구간은 건너뜀) */
    const zeroSince = (D, k, pauses) => (D[k] > 0 ? zeroAt(D, k, pauses) : ((D.zero && D.zero[k]) || D.at));
    function addWall(t, ms, pauses) {
      let cur = t, left = ms;
      for (const p of pauses.filter((q) => q.to > t).sort((a, b) => a.from - b.from)) {
        const a = Math.max(p.from, cur);
        if (a - cur >= left) return cur + left;
        left -= Math.max(0, a - cur); cur = Math.max(cur, p.to);
        if (cur === Infinity) return Infinity;
      }
      return cur + left;
    }
    function deathAt(D, pauses) {          // 하나라도 0이 된 지 이틀 → 그때가 끝 (청결은 펫·방 둘 다 0일 때 0)
      const z = Math.min(zeroSince(D, 'food', pauses), zeroSince(D, 'water', pauses), zeroSince(D, 'aff', pauses),
        Math.max(zeroSince(D, 'petClean', pauses), zeroSince(D, 'roomClean', pauses)));
      return z === Infinity ? Infinity : addWall(z, C.deathAfterZeroH * HR, pauses);
    }
    const sumWin = (log, now) => (log || []).filter(([t]) => now - t < WIN).reduce((a, [, g]) => a + g, 0);
    const nextWin = (log, now) => { const l = (log || []).filter(([t]) => now - t < WIN); return l.length ? Math.min(...l.map(([t]) => t)) + WIN : 0; };
    const label = (v) => (v >= C.status.good ? 'Good' : v >= C.status.care ? 'Needs care' : 'Critical');
    const dustNeeded = (rc) => Math.max(0, Math.ceil((100 - rc - 0.5) / C.room.perDust - 1e-9));   // 100으로 보이면(99.5 이상) 먼지 없음

    /* 화면용 상태 (저장하지 않음) */
    function view(D, now, pausesRaw) {
      if (!D) return null;
      const pauses = normPauses(pausesRaw);
      let status = D.status, endAt = D.endAt || 0;
      if (status === 'home' && C.endAtZero) {
        const tDead = Math.min(zeroAt(D, 'food', pauses), zeroAt(D, 'water', pauses), zeroAt(D, 'petClean', pauses), zeroAt(D, 'roomClean', pauses));
        const tGone = zeroAt(D, 'aff', pauses);
        if (tDead <= now && tDead <= tGone) { status = 'dead'; endAt = tDead; }        // 동시에 0이면 사망 우선
        else if (tGone <= now) { status = 'gone'; endAt = tGone; }
      } else if (status === 'home' && C.deathAfterZeroH) {
        const tDead = deathAt(D, pauses);
        if (tDead <= now) { status = 'dead'; endAt = tDead; }
      }
      const v = status === 'home' ? valuesAt(D, now, pauses) : (D.status === 'home' ? valuesAt(D, endAt, pauses) : Object.fromEntries(GAUGES.map((k) => [k, clamp(D[k])])));
      const clean = (v.petClean + v.roomClean) / 2, low = Math.min(v.food, v.water, clean, v.aff);      // 전체 청결도 = (방 청결도 + 펫 위생도) ÷ 2
      const cleanPct = v.petClean >= 99.5 && v.roomClean >= 99.5 ? 100 : Math.min(99, Math.round(clean));   // 둘 다 100일 때만 100%로 보임
      const wait = {}, last = D.last || {};
      for (const k of ['food', 'water', 'clean']) wait[k] = last[k] && now - last[k] < C.careCooldownHours * HR ? last[k] + C.careCooldownHours * HR : 0;
      return { status, endAt, food: v.food, water: v.water, petClean: v.petClean, roomClean: v.roomClean, clean, cleanPct, aff: v.aff, low, label: label(Math.round(low)),      // 상태 이름은 화면에 보이는 숫자(반올림) 기준: 50%로 보이면 Good
        
        wait, walked: walksToday(D, now) >= (C.walk.perDay || 3), walkLeft: Math.max(0, (C.walk.perDay || 3) - walksToday(D, now)), rub: D.rub || 0, rubLeft: Math.max(0, C.affection.rubDayMax - (D.rubDay && D.rubDay.d === dayKey(now) ? D.rubDay.n : 0)), mess: (D.mess || []).length + (status === 'home' ? messTimes(D, now, pauses).length : 0), deathAt: status === 'home' && C.deathAfterZeroH ? deathAt(D, pauses) : 0,
        roomLeft: Math.max(0, C.room.capPer6h - sumWin(D.roomLog, now)), roomNext: nextWin(D.roomLog, now),
        dust: dustNeeded(v.roomClean), paused: pauses.some((p) => now >= p.from && now < p.to), grace: (D.graceUntil || 0) > now ? D.graceUntil : 0,
        start: startOf(D), asleep: status === 'home' && !clockAt(now, startOf(D)).awake, wakeAt: clockAt(now, startOf(D)).wakeAt, sleepAt: clockAt(now, startOf(D)).sleepAt };
    }
    /* 지금 시각으로 고정 (행동 직전에만) — 같은 입력이면 같은 결과라서 새로고침·여러 탭에서 겹쳐 깎이지 않음 */
    function settle(S, now, pauses) {
      const D = S.dog; if (!D || D.status !== 'home') return null;
      const v = view(D, now, pauses);
      xpInit(S, D, now); xpRun(D, v, now);      // 171단계: 생존 XP를 같은 시각으로 정산 (사망이면 그 직전까지)
      const t = v.status === 'home' ? now : v.endAt;
      const z0 = {}; for (const k of GAUGES) z0[k] = zeroSince(D, k, pauses);
      const newMess = messTimes(D, t, pauses);
      for (const k of GAUGES) D[k] = v[k];
      if (messOn(D)) {
        if (!D.messNext) D.messNext = after(t, C.mess.everyH * HR, pauses, D.graceUntil || 0, startOf(D));
        D.mess = D.mess || []; D.messSeq = D.messSeq || 0;
        for (const mt of newMess) { D.messSeq++; D.mess.push({ s: D.messSeq, k: D.messSeq % 2 ? 'poo' : 'pee', t: mt }); }
        if (newMess.length) { let nx = newMess[newMess.length - 1]; nx = after(nx, C.mess.everyH * HR, pauses, D.graceUntil || 0, startOf(D)); D.messNext = nx; }
        if (D.mess.length >= C.mess.max && D.messNext <= t) D.messNext = after(t, C.mess.everyH * HR, pauses, D.graceUntil || 0, startOf(D));
      }
      D.at = t;
      D.zero = {}; for (const k of GAUGES) if (D[k] <= 0 && z0[k] <= t) D.zero[k] = z0[k];      // 0이 된 때를 기억 (이틀 세기)
      if (v.status !== 'home') {
        D.status = v.status; D.endAt = v.endAt;
        push(S.careLog, { t: v.endAt, a: v.status === 'dead' ? 'passed away' : 'ran away' }, 120);
        if (v.status === 'dead') push(S.memories, { name: D.name, breed: D.breed, born: D.born, end: v.endAt }, 30);
        return v.status;
      }
      return null;
    }
    /* ── 171단계: 생존 XP — 한 개체가 살아서 24시간(86,400,000ms, 고정 길이)을 온전히 마칠 때마다 +10, 최대 140 ──
       · D.xp = { v: 누적 XP, seg: 지금 생존 구간의 시작(죽어 있으면 null), nx: 다음 +10 경계, at: 마지막 정산, src: 'born'(입양부터 소급) | 'upd'(업데이트 시점부터) }
       · 경계는 seg + k×24h 로 고정 → 같은 경계는 한 번만 (새로고침·두 탭·자정·DST·시계 역행에도 겹쳐 주지 않음)
       · 사망 시각과 경계가 같으면 사망 우선(그 10점 없음) · 비석인 동안 정지 · 부활 시각부터 새 24시간
       · 출발(departing)·졸업(grad)한 펫은 더 계산하지 않음 */
    const GC = C.grad;
    const strictDays = (a, end) => Math.max(0, Math.ceil((end - a) / DAY) - 1);      // a + k×DAY < end 인 k(≥1)의 수
    function xpInit(S, D, now) {
      if (D.xp && typeof D.xp.v === 'number') return D.xp;
      const pre = D.id + ':', revs = Object.entries(S.revived || {}).filter(([k]) => k.indexOf(pre) === 0)
        .map(([k, t]) => [+k.slice(pre.length), +t]).filter(([a, b]) => isFinite(a) && isFinite(b) && b >= a).sort((a, b) => a[0] - b[0]);
      const full = Number.isFinite(D.born) && (D.revives || 0) === revs.length;      // 입양·사망·부활 이력이 모두 남아 있을 때만 소급
      if (!full) { const live = D.status === 'home'; D.xp = { v: 0, seg: live ? now : null, nx: live ? now + DAY : null, at: now, src: 'upd' }; return D.xp; }
      let v = 0, seg = D.born;
      for (const [death, rev] of revs) { v = Math.min(GC.xpMax, v + GC.step * strictDays(seg, death)); seg = rev; }
      D.xp = { v, seg, nx: seg + DAY, at: now, src: 'born' };
      return D.xp;
    }
    function xpRun(D, vw, now) {
      const X = D.xp; if (!X || D.status === 'departing' || D.status === 'grad' || X.seg == null || X.nx == null) return X;
      const dead = !!(vw && vw.status === 'dead'), end = dead ? vw.endAt : now;
      while (X.v < GC.xpMax && (dead ? X.nx < end : X.nx <= end)) { X.v += GC.step; X.nx += DAY; }
      if (dead) { X.seg = null; X.nx = null; }
      if (now > (X.at || 0)) X.at = now;
      return X;
    }
    function xpSync(S, now, pauses) {      // 저장된 XP를 지금 시각까지 정산 (게이지는 건드리지 않음)
      const D = S.dog; if (!D) return null;
      const before = D.xp ? [D.xp.v, D.xp.seg, D.xp.nx] : null;
      xpInit(S, D, now); xpRun(D, view(D, now, pauses), now);
      const changed = !before || before[0] !== D.xp.v || before[1] !== D.xp.seg || before[2] !== D.xp.nx;
      return { changed, v: D.xp.v, grown: !!(before && before[0] < GC.adultAt && D.xp.v >= GC.adultAt) };
    }
    /* 207단계: 오늘의 퀘스트 — 하나 마칠 때마다 +1 XP (생존 XP와 같은 통, 최대 xpMax) · 집에 살아 있는 펫만 */
    function xpAdd(S, n, now, pauses) {
      const D = S.dog; if (!D || D.status !== 'home') return null;
      const vw = view(D, now, pauses); if (!vw || vw.status !== 'home') return null;
      xpInit(S, D, now); xpRun(D, vw, now);
      const before = D.xp.v, v = Math.min(GC.xpMax, before + Math.max(0, Math.round(n) || 0));
      D.xp.v = v; D.xp.q = (D.xp.q || 0) + (v - before);
      return { added: v - before, v, grown: before < GC.adultAt && v >= GC.adultAt };
    }
    function xpView(S, now, pauses) {      // 화면용 (저장하지 않음)
      const D = S.dog; if (!D) return null;
      const T = { id: D.id, born: D.born, revives: D.revives, status: D.status, xp: D.xp ? Object.assign({}, D.xp) : null };
      xpInit(S, T, now); xpRun(T, view(D, now, pauses), now);
      const v = T.xp.v;
      return { v, max: GC.xpMax, adultAt: GC.adultAt, stage: v >= GC.adultAt ? 'adult' : 'baby', next: T.xp.nx || 0, seg: T.xp.seg, src: T.xp.src };
    }
    /* 226단계: 전체 누적 XP (명예의 전당) = 예전 펫들(졸업·떠난 펫) + 지금 펫. 펫 id마다 한 번만 셈 */
    function xpTotal(S, now, pauses) {
      const ids = Object.assign({}, S.xpBank || {});
      ((S.grad && Array.isArray(S.grad.list)) ? S.grad.list : []).forEach((g) => { if (g && g.pid && ids[g.pid] == null) ids[g.pid] = GC.xpMax; });
      const D = S.dog; if (D && D.id) { const x = xpView(S, now, pauses); ids[D.id] = x ? x.v : (D.xp && D.xp.v) || 0; }
      return Object.values(ids).reduce((a, b) => a + (+b || 0), 0);
    }
    /* ── 171단계: 졸업(서울 유학) ── */
    function gradOf(S) {
      if (!S.grad || typeof S.grad !== 'object') S.grad = { v: 1, list: [], tix: {}, cur: null };
      if (!Array.isArray(S.grad.list)) S.grad.list = []; if (!S.grad.tix || typeof S.grad.tix !== 'object') S.grad.tix = {};
      return S.grad;
    }
    function seatFor(G, breed) {      // 첫 빈 고정 좌석 (반마다 20석, 21번째는 다음 반의 1번) · 요크셔테리어는 빈 창가석이 있으면 먼저
      const taken = new Set(G.list.map((g) => g.seat));
      for (let cls = 0; cls < 10000; cls++) {
        const base = cls * GC.seats;
        if (GC.windowFirst.includes(breed)) for (const n of GC.window) if (!taken.has(base + n - 1)) return base + n - 1;
        for (let n = 0; n < GC.seats; n++) if (!taken.has(base + n)) return base + n;
      }
      return G.list.length;
    }
    function stat(S, game, now) {
      const g = S.games[game] || (S.games[game] = { ms: 0, done: 0, right: 0, wrong: 0, slow: 0 });
      const k = dayKey(now), d = S.days[k] || (S.days[k] = { ms: 0, done: 0, right: 0, wrong: 0, slow: 0 });
      return [g, d];
    }
    /* 날짜별 통계 (Statistics 달력): 그날 얻은 코인(earn)·잃은 코인(lost)·앱 사용 시간(use, ms)
       earn/lost가 아직 없는 날(이 기능 이전의 기록)은 코인 내역(ledger)에서 한 번 계산해 채움 */
    const PENALTY = /\((incorrect|too slow)\)$/;
    function ledgerDay(S, k) {
      let earn = 0, lost = 0;
      for (const e of S.ledger || []) { if (dayKey(e.t) !== k) continue; if (e.d > 0 && !/^Refund/.test(e.w || '')) earn += e.d;      /* 168단계: 돌려받은 코인은 '얻은 코인'이 아님 */ else if (PENALTY.test(e.w || '')) lost -= e.d; }
      return { earn, lost };
    }
    function dayRec(S, now) { const k = dayKey(now); return S.days[k] || (S.days[k] = { ms: 0, done: 0, right: 0, wrong: 0, slow: 0 }); }
    function coinDay(S, delta, now) {            // 코인이 바뀌기 '전에' 부름 (오늘 기록을 내역에서 채울 때 겹치지 않게)
      const d = dayRec(S, now);
      if (d.earn == null) { const f = ledgerDay(S, dayKey(now)); d.earn = Math.max(f.earn, d.right || 0); d.lost = f.lost; }
      if (delta > 0) d.earn += delta; else if (delta < 0) d.lost -= delta;
    }
    /* 화면용: 어느 날의 사용 시간·코인 */
    function dayView(S, k) {
      const d = (S.days || {})[k];
      if (!d) return { ms: 0, earn: 0, lost: 0, done: 0 };
      const f = d.earn == null ? ledgerDay(S, k) : null;
      return { ms: Math.max(d.use || 0, d.ms || 0), earn: f ? Math.max(f.earn, d.right || 0) : d.earn, lost: f ? f.lost : (d.lost || 0), done: d.done || 0 };
    }
    function pruneSeen(S, now) {
      const keys = Object.keys(S.seen);
      if (keys.length < 1500) return;
      for (const k of keys) if (now - S.seen[k] > 3 * DAY) delete S.seen[k];
    }
    const SP_PRICE = { hamster: { bone: 24 } };      // 동물마다 값이 다른 장난감: 햄스터의 Chew Stick(bone)은 24
    const priceOf = (it, sp) => { const o = sp && SP_PRICE[sp]; return o && o[it.id] != null ? o[it.id] : it.price; };
    const tierOf = (it, sp) => { const pr = priceOf(it, sp), t = C.toyTiers.find((x) => pr < x.under) || C.toyTiers[C.toyTiers.length - 1]; const b = t.bonus || 0; return Object.assign({}, t, { gain: Math.round(pr * (1 + b)), tag: b ? '+' + Math.round(b * 100) + '%' : '' }); };      // 298단계: 등급 이름(Basic·Mid·Premium) 없이 퍼센트만     // 가격대 → 등급 이름 · 58단계: 애정도는 가격과 같게 (24코인 공 → +24, 80코인 → +80)
    const once = (S, op, now) => { if (!op) return true; if (S.seen[op]) return false; S.seen[op] = now; pruneSeen(S, now); return true; };

    return {
      GAUGES, CARE, ITEM, ACC, HR, DAY, WIN, upgrade, tierOf, priceOf, buddySet, BUDDY_SLOW, toyGain: (id, sp) => (ITEM[id] && ITEM[id].kind === 'toy' ? tierOf(ITEM[id], sp).gain : 0), dayKey, blank, view, settle, normPauses, active, after, label, dustNeeded,
      /* 코인: 문제(시도) 하나마다 한 번만 판정. kind = right | wrong | slow */
      award(S, evt, kind, game, why, now, amount) {
        if (!evt || S.seen[evt]) return { ok: false, dup: true };
        S.seen[evt] = now; pruneSeen(S, now);
        const [g, d] = stat(S, game, now);
        if (kind === 'bonus') {                                        // 74단계: 사천성을 끝까지 → 보너스 (정답 수에는 넣지 않음)
          const n = Math.max(1, Math.round(amount || 10)); coinDay(S, n, now);
          S.coins.balance += n; S.coins.earned += n; push(S.ledger, { t: now, d: n, w: why }, 200);
          return { ok: true, delta: n, bonus: true };
        }
        if (kind === 'right') {      // 205단계: amount = 이번 정답의 코인 (2·1·0, 짝 맞추기·듣기는 1)
          const n = amount == null ? C.coins.right : Math.max(0, Math.round(amount));
          g.right++; d.right++;
          if (n > 0) { coinDay(S, n, now); S.coins.balance += n; S.coins.earned += n; push(S.ledger, { t: now, d: n, w: why }, 200); }
          return { ok: true, delta: n };
        }
        if (kind === 'slow') { g.slow = (g.slow || 0) + 1; d.slow = (d.slow || 0) + 1; } else { g.wrong++; d.wrong++; }
        return { ok: true, delta: 0, zero: true };      // 205단계: 틀리거나 늦어도 코인은 깎지 않음 (그 문제의 보상만 줄어듦)
      },
      finish(S, evt, game, now) { if (S.seen[evt]) return false; S.seen[evt] = now; const [g, d] = stat(S, game, now); g.done++; d.done++; return true; },
      study(S, game, ms, now) { const [g, d] = stat(S, game, now); g.ms += ms; d.ms += ms; },
      use(S, ms, now) { const d = dayRec(S, now); d.use = (d.use || 0) + ms; },      // 앱을 켜 두고 쓰고 있던 시간 (어느 화면이든)
      coinDay, dayView,
      /* 상점: 잔액 확인·차감·지급을 한 번에. 잔액이 모자라면 아무것도 하지 않음 */
      buy(S, id, now, op) {
        const it = ITEM[id];
        if (!it) return { ok: false, why: 'unknown' };
        upgrade(S);
        if (it.kind !== 'use' && it.kind !== 'toy' && S.owned[id]) return { ok: false, why: 'owned' };
        const price = priceOf(it, S.dog ? SPECIES_OF(S.dog.breed) : null);
        if (S.coins.balance < price) return { ok: false, why: 'coins', zero: S.coins.balance <= 0, need: price - S.coins.balance };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        S.coins.balance -= price; S.coins.spent += price;
        if (it.kind === 'use' || it.kind === 'toy') S.inv[id] = (S.inv[id] || 0) + 1; else S.owned[id] = true;      // 장난감도 개수로 보관 (1개 = 놀이 1번)
        if (it.acc) S.acc.own[id] = 1;                                   // 156단계: 장난감 4종은 사면 머리 장식으로도 계속 쓸 수 있음 (놀이 수량과 따로)
        push(S.purchases, { t: now, id, price }, 100);
        push(S.ledger, { t: now, d: -price, w: 'Bought ' + it.name }, 200);
        return { ok: true };
      },
      /* 61단계: 부활 (하나의 작업): 지금 시각으로 먼저 확정 → 여전히 사망·같은 사망 회차인지 → 잔액 → 100 차감 → 살아남 → 게이지 50 · 0% 기록 초기화 · 시간 기준을 지금으로.
         같은 사망 회차는 한 번만 (S.revived[펫id:사망시각]). 다른 펫·다른 회차의 오래된 요청은 거절 */
      revive(S, now, pauses, deathId) {
        upgrade(S); const D = S.dog; if (!D) return { ok: false, why: 'nopet' };
        if (D.status === 'home') settle(S, now, pauses);
        if (D.status !== 'dead') return { ok: false, why: 'alive' };
        const id = D.endAt || 0;
        if (deathId != null && deathId !== id) return { ok: false, why: 'stale' };
        S.revived = S.revived || {}; const key = D.id + ':' + id;
        if (S.revived[key]) return { ok: false, why: 'done' };
        const P = C.revive.price, g = C.revive.gauge;
        if (S.coins.balance < P) return { ok: false, why: 'coins', need: P - S.coins.balance, zero: S.coins.balance <= 0 };
        xpInit(S, D, now); xpRun(D, view(D, now, pauses), now);      // 171단계: 죽기 전까지의 XP 확정 (부활 기록을 남기기 전에)
        S.coins.balance -= P; S.coins.spent += P; S.revived[key] = now;
        push(S.purchases, { t: now, id: 'bible', price: P }, 100);
        push(S.ledger, { t: now, d: -P, w: 'Revival Bible' }, 200);
        D.status = 'home'; D.endAt = 0; D.at = now;
        D.food = g; D.water = g; D.aff = g; D.petClean = g; D.roomClean = Math.max(clamp(D.roomClean || 0), g);
        D.zero = {}; D.mess = []; D.messNext = 0; D.revives = (D.revives || 0) + 1;
        if (D.xp) { D.xp.seg = now; D.xp.nx = now + DAY; }      // 171단계: 부활 시각부터 새 24시간 (죽어 있던 시간은 합치지 않음)
        push(S.careLog, { t: now, a: 'revived' }, 120);
        return { ok: true, gauge: g, price: P };
      },
      openGift(S, now) {                         // 229단계: 선물 상자 열기 → 코인·사료·물·샴푸 (한 번만)
        const g = S.giftBox; if (!g) return null; delete S.giftBox;
        coinDay(S, g.coins, now);
        S.coins.balance += g.coins; S.coins.earned += g.coins;
        S.inv.food += g.food; S.inv.water += g.water; S.inv.shampoo += g.shampoo;
        push(S.ledger, { t: now, d: g.coins, w: 'Welcome gift' }, 200);
        return g;
      },
      adopt(S, breed, name, now) {
        if (S.dog && S.dog.id) { if (!S.xpBank) S.xpBank = {}; if (S.xpBank[S.dog.id] == null) S.xpBank[S.dog.id] = (S.dog.xp && S.dog.xp.v) || 0; }      // 226단계: 예전 펫의 XP는 누적 XP로 남김
        S.dog = { id: 'p' + now.toString(36), breed, name, born: now, at: now, status: 'home', endAt: 0,
          food: C.startGauge, water: C.startGauge, petClean: C.startGauge, roomClean: C.startGauge, cv: 2, aff: C.startGauge, last: { food: 0, water: 0, clean: 0 },
          affLog: [], roomLog: [], dust: [], dustSeq: 0, graceUntil: 0, quest: 0, xp: { v: 0, seg: now, nx: now + DAY, at: now, src: 'born' }, start: S.clock && Number.isFinite(S.clock.start) ? S.clock.start : C.activeStart };
        let gift = null;
        if (!S.giftGiven) {                        // 가입 선물은 계정마다 한 번 (재입양·재로그인에는 없음)
          S.giftGiven = true; gift = C.gift;
          S.giftBox = { coins: C.gift.coins, food: C.gift.food, water: C.gift.water, shampoo: C.gift.shampoo, t: now };      // 229단계: 방 바닥의 선물 상자 — 눌러서 열면 그때 받음
        }
        push(S.careLog, { t: now, a: 'adopted ' + name }, 120);
        return gift;
      },
      /* 사료·물·목욕: 끝까지 했을 때만 호출 (취소하면 아무것도 쓰지 않음) */
      canCare(S, care, now, pauses) {
        const D = S.dog, it = C.items.find((x) => x.care === care);
        if (!D || D.status !== 'home') return { ok: false, why: 'away' };
        const v = view(D, now, pauses);
        if (v.status !== 'home') return { ok: false, why: 'away' };
        if (v[CARE[care]] >= 99.5) return { ok: false, why: 'full' };      // 목욕은 펫 위생도가 100일 때만 '가득'
        if (v.wait[care]) return { ok: false, why: 'wait', until: v.wait[care] };
        if (!(S.inv[it.id] > 0)) return { ok: false, why: 'empty', item: it.id };
        return { ok: true, item: it.id };
      },
      care(S, care, now, pauses, op) {
        const c = this.canCare(S, care, now, pauses);
        if (!c.ok) return c;
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        settle(S, now, pauses);
        const D = S.dog, k = CARE[care], avg = () => (D.petClean + D.roomClean) / 2, before = care === 'clean' ? avg() : D[k];
        S.inv[c.item]--; D[k] = clamp(D[k] + C.careGain); D.last[care] = now;      // 목욕은 펫 위생만 100 (방 청결도는 그대로 → 전체는 절반까지만)
        push(S.careLog, { t: now, a: { food: 'fed', water: 'gave water', clean: 'gave a bath' }[care] }, 120);
        return { ok: true, gain: Math.round((care === 'clean' ? avg() : D[k]) - before), value: care === 'clean' ? avg() : D[k] };
      },
      /* 방 청소 한 사이클(청소기 → 먼지떨이)을 끝까지 마쳤을 때만 부름: 청결도 100. 시작·중단으로는 부르지 않음 */
      cleanCycle(S, now, pauses, op) {
        const D = S.dog; if (!D || D.status !== 'home') return { ok: false, why: 'away' };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        settle(S, now, pauses);
        const before = (D.petClean + D.roomClean) / 2;
        D.roomClean = 100; D.dust = []; D.last.room = now;              // 방 청소는 방 청결도만 100 (펫 위생은 그대로)
        if (D.mess && D.mess.length) { D.mess = []; if (!D.messNext || D.messNext <= now) D.messNext = after(now, C.mess.everyH * HR, pauses, D.graceUntil || 0, startOf(D)); }      // 청소기로 볼일도 같이 치움
        push(S.careLog, { t: now, a: 'cleaned the room' }, 120);
        const after = (D.petClean + D.roomClean) / 2; return { ok: true, gain: Math.round(after - before), value: after };
      },
      /* 활동 시작 시각 바꾸기 (사용자별). 바꾸기 전까지의 감소를 먼저 반영하고, 그 뒤부터 새 시간표로 계산 */
      setClock(S, hour, now, pauses, tz) {
        const hv = ((Math.round(hour) % 24) + 24) % 24;
        if (S.dog && S.dog.status === 'home') settle(S, now, pauses);
        S.clock = { start: hv, tz: tz || (S.clock && S.clock.tz) || '', at: now };
        if (S.dog) S.dog.start = hv;
        return { ok: true, start: hv };
      },
      clockAt, startOf,
      /* 장난감 쓰기: 놀이를 시작할 때 1개를 씀 (수량이 없으면 시작하지 않음). 같은 요청(op)은 한 번만 */
      toyUse(S, id, now, pauses, op) {
        upgrade(S); settle(S, now, pauses);
        const D = S.dog; if (!D || D.status !== 'home') return { ok: false, why: 'away' };
        const it = ITEM[id]; if (!it || it.kind !== 'toy') return { ok: false, why: 'unknown' };
        if (!((S.inv[id] || 0) > 0)) return { ok: false, why: 'none' };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        S.inv[id]--; S.play = { id, t: now };                           // 이 놀이 한 번의 보상 자격
        return { ok: true, left: S.inv[id] };
      },
      /* 시작했지만 실제 놀이가 이루어지지 않고 취소된 경우(레이저 점을 한 번도 움직이지 않음): 쓴 1개를 돌려줌 */
      toyBack(S, id) { if (S.play && S.play.id === id) { S.inv[id] = (S.inv[id] || 0) + 1; S.play = null; return { ok: true, left: S.inv[id] }; } return { ok: false }; },
      /* 장난감 놀이 한 번을 끝까지 마쳤을 때: 등급(가격대)만큼 애정도 ↑. toyUse로 시작한 그 놀이에만 한 번 */
      /* 80단계: 산책 목줄 — 하나 사면 산책 5번. 같은 색을 여러 개 사도 하나하나 따로 (S.leash.list). 잔액 확인·차감·지급을 한 번에 */
      /* 214단계: 정해진 시간 방문 보상 — 지금이 그 30분 안이고 이 시간대에 아직 안 받았으면 키('2026-11-30@9')를, 아니면 '' */
      visitOpen(S, now) {
        const V = C.visitGift, d = new Date(now), D = S.dog;
        if (!D || D.status !== 'home' || d.getMinutes() >= V.mins || !V.hours.includes(d.getHours())) return '';
        const k = dayKey(now) + '@' + d.getHours();
        return S.visit && Array.isArray(S.visit.got) && S.visit.got.includes(k) ? '' : k;
      },
      visitClaim(S, now) {
        upgrade(S); const k = this.visitOpen(S, now); if (!k) return { ok: false, why: 'closed' };
        const n = C.visitGift.coins;
        if (!S.visit || !Array.isArray(S.visit.got)) S.visit = { got: [] };
        S.visit.got.unshift(k); if (S.visit.got.length > 20) S.visit.got.length = 20;
        coinDay(S, n, now); S.coins.balance += n; S.coins.earned = (S.coins.earned || 0) + n;
        push(S.ledger, { t: now, d: n, w: 'Visit bonus' }, 200);
        return { ok: true, gain: n, key: k, balance: S.coins.balance };
      },
      /* 159단계: 보상 코드 — 대소문자·띄어쓰기는 무시. 같은 코드는 한 번만 (S.codes에 쓴 시각) */
      redeem(S, code, now) {
        upgrade(S); const k = String(code || '').toLowerCase().replace(/\s+/g, ''), amt = C.codes[k];
        if (!k) return { ok: false, why: 'empty' };
        if (!amt) return { ok: false, why: 'bad' };
        S.codes = S.codes || {};
        if (S.codes[k]) return { ok: false, why: 'used' };
        S.codes[k] = now; S.coins.balance += amt; S.coins.earned = (S.coins.earned || 0) + amt;
        push(S.ledger, { t: now, d: amt, w: 'Reward code' }, 200);
        return { ok: true, gain: amt, balance: S.coins.balance };
      },
      /* 156단계: 액세서리 사기 (한 번만, 계정 전체) · 착용 (지금 펫, 머리 1 + 목 1). 장난감 4종은 buy()로 사고, 산 적이 있으면 착용 가능 */
      accBuy(S, id, now, op, toyAsAcc) {                              // 158단계: 강아지 장난감을 못 쓰는 동물은 장난감을 머리 장식으로만 삼 (놀이 수량 없음)
        upgrade(S); const a = ACC[id];
        if (!a || a.retired || a.hide || C.accOff || (a.toy && !toyAsAcc)) return { ok: false, why: 'unknown' };
        if (S.acc.own[id]) return { ok: false, why: 'owned' };
        if (S.coins.balance < a.price) return { ok: false, why: 'coins', zero: S.coins.balance <= 0, need: a.price - S.coins.balance };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        S.acc.own[id] = 1; S.coins.balance -= a.price; S.coins.spent += a.price;
        push(S.purchases, { t: now, id, price: a.price }, 100);
        push(S.ledger, { t: now, d: -a.price, w: 'Bought ' + a.name }, 200);
        return { ok: true };
      },
      outfitBuy(S, theme, price, name, now, op) {      // 274단계: 테마 옷 한 벌 = price 코인 — 한 번 사면 계정의 모든 펫이 입음
        upgrade(S); if (!theme || !(price > 0)) return { ok: false, why: 'unknown' };
        const own = S.outfits || (S.outfits = {});
        if (own[theme]) return { ok: false, why: 'owned' };
        if (S.coins.balance < price) return { ok: false, why: 'coins', zero: S.coins.balance <= 0, need: price - S.coins.balance };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        own[theme] = 1; S.coins.balance -= price; S.coins.spent += price;
        push(S.purchases, { t: now, id: 'outfit:' + theme, price }, 100);
        push(S.ledger, { t: now, d: -price, w: 'Bought ' + name }, 200);
        return { ok: true };
      },
      accWear(S, id, on) {
        upgrade(S); const D = S.dog; if (!D) return { ok: false, why: 'nopet' };
        const a = ACC[id]; if (!a || (on && (a.retired || a.hide || C.accOff))) return { ok: false, why: 'unknown' };
        if (!S.acc.own[id]) return { ok: false, why: 'notown' };
        const w = S.acc.wear[D.id] = Object.assign({ head: null, neck: null }, S.acc.wear[D.id]);
        if (on) w[a.slot] = id; else if (w[a.slot] === id) w[a.slot] = null;
        return { ok: true, wear: Object.assign({}, w) };
      },
      accOf(S, petId) { const w = S && S.acc && S.acc.wear && S.acc.wear[petId || (S.dog && S.dog.id)], ok = (id) => (id && !C.accOff && !(ACC[id] && ACC[id].hide)) ? id : null; return { head: ok(w && w.head), neck: ok(w && w.neck) }; },      // hidden items stay in the save but are never drawn
      /* 153단계: 공용 목줄 — 한 번 사면 끝 (모든 펫). 잔액 확인·차감·지급을 한 번에 */
      leashBuy(S, color, now, op) {
        upgrade(S); const W = C.walk;
        if (S.leash.own) return { ok: false, why: 'owned' };
        if (S.coins.balance < W.price) return { ok: false, why: 'coins', zero: S.coins.balance <= 0, need: W.price - S.coins.balance };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        S.leash.own = true;
        S.coins.balance -= W.price; S.coins.spent += W.price;
        push(S.purchases, { t: now, id: 'leash', price: W.price }, 100);
        push(S.ledger, { t: now, d: -W.price, w: 'Bought a leash' }, 200);
        return { ok: true, id: 'L' };
      },
      leashOn(S) { upgrade(S); return { ok: !!S.leash.own }; },
      /* 똥봉투: 살 때마다 10코인 · 1장 */
      bagBuy(S, now, op) {
        upgrade(S); const W = C.walk;
        if (S.coins.balance < W.bag) return { ok: false, why: 'coins', zero: S.coins.balance <= 0, need: W.bag - S.coins.balance };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        S.bags += 1; S.coins.balance -= W.bag; S.coins.spent += W.bag;
        push(S.purchases, { t: now, id: 'bag', price: W.bag }, 100);
        push(S.ledger, { t: now, d: -W.bag, w: 'Bought a poop bag' }, 200);
        return { ok: true, bags: S.bags };
      },
      /* 산책 중 똥을 싸고 기다리는 중 (나갔다 와도 그 자리부터) — 산책 하나에 하나 */
      pooWait(S, o, now) {
        upgrade(S); S.pooDone = S.pooDone || {};
        if (!o || !o.walkId || S.pooDone[o.walkId]) return { ok: false, why: 'done' };
        if (S.walkPend && S.walkPend.walkId === o.walkId) return { ok: true, pend: S.walkPend };
        S.walkPend = { walkId: o.walkId, petId: o.petId, p: o.p, from: o.from, order: o.order || null, t: now };
        return { ok: true, pend: S.walkPend };
      },
      /* 똥 줍기 (하나의 작업): 봉투 1장 사용 + 20코인 — 같은 똥(산책)은 딱 한 번 */
      pooPick(S, walkId, now) {
        upgrade(S); S.pooDone = S.pooDone || {}; const W = C.walk, P = S.walkPend;
        if (!walkId || S.pooDone[walkId] || !P || P.walkId !== walkId) return { ok: false, why: 'done' };
        let gain = W.poo;
        if (S.bags < 1) {      // 282단계: 봉투가 없고 코인도 모자라면 줍는 그 자리에서 봉투값을 빼고 줌(갇히지 않게)
          if (S.coins.balance >= W.bag) return { ok: false, why: 'bags' };
          gain = W.poo - W.bag; S.coins.spent += W.bag;
          push(S.purchases, { t: now, id: 'bag', price: W.bag }, 100);
          push(S.ledger, { t: now, d: -W.bag, w: 'Bought a poop bag' }, 200);
        } else S.bags -= 1;
        S.coins.balance += gain; S.coins.earned += W.poo;
        S.pooDone[walkId] = now; const ks = Object.keys(S.pooDone); if (ks.length > 60) ks.sort((a, b) => S.pooDone[a] - S.pooDone[b]).slice(0, ks.length - 60).forEach((k) => delete S.pooDone[k]);
        P.picked = true;                                                // 산책은 이어서 (끝나면 지움)
        push(S.ledger, { t: now, d: W.poo, w: 'Picked up poop on a walk' }, 200);
        return { ok: true, gain, bags: S.bags, coins: S.coins.balance };
      },
      /* 산책에서 만난 친구 펫의 똥 치우기 (하나의 작업): 봉투 1장 사용 + 20코인 (12.77.5: 50 → 20, 내 펫 똥과 합쳐 산책 한 번에 40) — 산책 하나에 한 번 (같은 산책의 내 펫 똥과는 따로 셈) */
      fpooPick(S, walkId, now) {
        upgrade(S); S.pooDone = S.pooDone || {}; const W = C.walk, P = S.walkPend, key = walkId + ':f';
        if (!walkId || S.pooDone[key] || !P || P.walkId !== walkId) return { ok: false, why: 'done' };
        let gain = W.fpoo;
        if (S.bags < 1) {      // 봉투가 없고 코인도 모자라면 줍는 그 자리에서 봉투값을 빼고 줌 (내 펫 똥과 같은 규칙)
          if (S.coins.balance >= W.bag) return { ok: false, why: 'bags' };
          gain = W.fpoo - W.bag; S.coins.spent += W.bag;
          push(S.purchases, { t: now, id: 'bag', price: W.bag }, 100);
          push(S.ledger, { t: now, d: -W.bag, w: 'Bought a poop bag' }, 200);
        } else S.bags -= 1;
        S.coins.balance += gain; S.coins.earned += W.fpoo;
        S.pooDone[key] = now; const ks = Object.keys(S.pooDone); if (ks.length > 60) ks.sort((a, b) => S.pooDone[a] - S.pooDone[b]).slice(0, ks.length - 60).forEach((k) => delete S.pooDone[k]);
        push(S.ledger, { t: now, d: W.fpoo, w: 'Cleaned up a friend’s pet poop' }, 200);
        return { ok: true, gain, bags: S.bags, coins: S.coins.balance };
      },
      pendClear(S) { S.walkPend = null; return { ok: true }; },
      /* 산책 끝 (하나의 작업): 같은 산책(walkId)은 한 번만 · 그 펫이 지금 키우는 펫이고 살아 있을 때 · 공용 목줄 · 그 펫 애정도 +20 */
      walkDone(S, walkId, petId, leashId, now, pauses) {
        upgrade(S); settle(S, now, pauses); const D = S.dog, W = C.walk;
        S.walks = S.walks || {};
        if (!walkId || S.walks[walkId]) return { ok: false, why: 'done' };
        if (!D || D.status !== 'home' || D.id !== petId) return { ok: false, why: 'away' };
        if (!S.leash.own) return { ok: false, why: 'leash' };
        const wn = walksToday(D, now);
        if (wn >= (W.perDay || 3)) return { ok: false, why: 'today' };      // 산책은 펫마다 하루에 3번까지 (모든 동물 같음)
        if (S.walkPend && S.walkPend.walkId === walkId) S.walkPend = null;
        D.walkDay = dayKey(now); D.walkN = { d: dayKey(now), n: wn + 1 };
        S.walks[walkId] = now; const ks = Object.keys(S.walks); if (ks.length > 60) ks.sort((a, b) => S.walks[a] - S.walks[b]).slice(0, ks.length - 60).forEach((k) => delete S.walks[k]);
        const before = D.aff; D.aff = clamp(D.aff + W.aff); const g = D.aff - before;
        push(S.careLog, { t: now, a: 'went for a walk' }, 120);
        return { ok: true, gain: Math.round(g * 10) / 10, value: D.aff, color: 'mint' };
      },
      bond(S, id, now, pauses, op) {
        settle(S, now, pauses);
        const D = S.dog; if (!D || D.status !== 'home') return { ok: false, why: 'away' };
        const it = ITEM[id]; if (!it || it.kind !== 'toy') return { ok: false, why: 'unknown' };
        if (!S.play || S.play.id !== id) return { ok: false, why: 'nouse' };      // 장난감을 쓰지 않은 놀이에는 보상 없음 (무제한 사용 경로 없음)
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        S.play = null;
        const tier = tierOf(it, SPECIES_OF(D.breed));
        if (D.aff >= 99.5) return { ok: true, gain: 0, full: true, tier: tier.id };
        const before = D.aff; D.aff = clamp(D.aff + tier.gain); const g = D.aff - before;       // 80에서 +50 → 100 (+20)
        push(S.careLog, { t: now, a: 'played with the ' + (id === 'ball' ? 'ball' : 'toy') }, 120);
        return { ok: true, gain: Math.round(g * 10) / 10, value: D.aff, tier: tier.id };
      },
      /* 298단계: 피크닉 장소의 가구와 놀면 애정도 +1 (하루 3번까지) */
      picnicAff(S, now, pauses, place) {      // 323단계: 장소마다(마당·바닷가·캠핑장) 하루 3번씩 — 어느 가구든 올라가든 옆에 서든 +1
        settle(S, now, pauses);
        const D = S.dog; if (!D) return { ok: false, why: 'none' };
        const k = dayKey(now); if (!D.pkAff || D.pkAff.d !== k) D.pkAff = { d: k, n: 0 };
        const by = D.pkAff.by || (D.pkAff.by = {}), p = typeof place === 'string' && place ? place : '';
        const used = p ? (by[p] || 0) : D.pkAff.n;
        if (used >= 3) return { ok: false, why: 'daycap' };
        const before = D.aff; D.aff = clamp(D.aff + 1); D.pkAff.n++; if (p) by[p] = used + 1;
        return { ok: true, gain: Math.round((D.aff - before) * 10) / 10, left: 3 - (used + 1) };
      },
      /* 298단계: 친구가 내 펫을 쓰다듬음 (친구 방 구경 중) — 한 번에 +5 · 서버에서 받은 횟수만큼 (같은 묶음 op는 한 번만) */
      friendPat(S, n, now, pauses, op) {
        settle(S, now, pauses);
        const D = S.dog; if (!D || !(n > 0)) return { ok: false, why: 'none' };
        if (op && !once(S, op, now)) return { ok: false, why: 'dup' };
        const before = D.aff; D.aff = clamp(D.aff + 5 * Math.min(40, Math.floor(n))); const g = D.aff - before;
        push(S.careLog, { t: now, a: 'was petted by a friend' }, 120);
        return { ok: true, gain: Math.round(g * 10) / 10, value: D.aff };
      },
      /* 쓰다듬기: 유효하게 문지른 시간(ms)을 더함. 10초가 찰 때마다 +1과 '10초 빼기'를 한 번에 처리
         (100이라 더 못 오르면 찬 10초는 써 버리고 나머지 시간만 남김 — 나중을 위해 쌓아 두지 않음) */
      rub(S, ms, now, pauses, op) {
        settle(S, now, pauses);
        const D = S.dog; if (!D || D.status !== 'home') return { ok: false, why: 'away' };
        if (!(ms > 0)) return { ok: false, why: 'none' };
        const k = dayKey(now); if (!D.rubDay || D.rubDay.d !== k) D.rubDay = { d: k, n: 0 };      // 98단계: 오늘 쓰다듬기로 오른 양
        const left = Math.max(0, C.affection.rubDayMax - D.rubDay.n);
        if (left <= 0) return { ok: false, why: 'daycap', left: 0 };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        D.rub = (D.rub || 0) + Math.min(ms, C.affection.rubMaxStep);
        const units = Math.floor(D.rub / C.affection.rubMs); D.rub -= units * C.affection.rubMs;
        const before = D.aff; if (units) D.aff = clamp(D.aff + Math.min(units * C.affection.rubGain, left));
        const got = D.aff - before; D.rubDay.n = Math.round((D.rubDay.n + got) * 10) / 10;
        if (D.rubDay.n >= C.affection.rubDayMax) D.rub = 0;
        return { ok: true, units, gain: Math.round(got * 10) / 10, rest: D.rub, value: D.aff, left: Math.max(0, C.affection.rubDayMax - D.rubDay.n) };
      },
      /* 방 먼지: 먼지 수는 방 청결도에서 정해짐 (먼지 1개 = 5). 위치는 저장 */
      dust(D) { return D.dust || []; },
      syncDust(D, now, pauses, place, rnd) {        // place(seq, 'f'|'w') → [x, y] (바닥 'f' · 벽 'w' 먼지가 놓일 자리 — 만들 때 한 번 정해 저장). rnd = 0~1 난수 (시험용으로 바꿀 수 있음)
        if (!D || D.status !== 'home') return false;
        const need = dustNeeded(valuesAt(D, now, normPauses(pauses)).roomClean);       // valuesAt이 활동 시간만 셈
        D.dust = D.dust || []; let changed = false;
        const R = typeof rnd === 'function' ? rnd : Math.random;
        while (D.dust.length < need) {
          /* 방이 많이 더러워질수록(= 오래 비울수록) 새로 쌓이는 먼지 중 벽에 붙는 몫이 커짐: n번째 먼지는 n ≥ 8부터 (n−7)×6% (최대 45%) 확률로 벽, 벽 먼지는 최대 8개 */
          const s = ++D.dustSeq, n = D.dust.length + 1, wn = D.dust.reduce((m, d) => m + (d[4] === 'w' ? 1 : 0), 0);
          const wall = n >= 8 && wn < 8 && R() < Math.min(0.45, (n - 7) * 0.06);
          const [x, y] = place(s, wall ? 'w' : 'f'), e = [s, Math.round(x * 10) / 10, Math.round(y * 10) / 10];
          if (wall) e.push('', 'w');      // 넷째 칸 = 그림(나중에 채움) · 다섯째 칸 'w' = 벽 먼지
          D.dust.push(e); changed = true;
        }
        while (D.dust.length > need) { D.dust.pop(); changed = true; }
        return changed;
      },
      cleanMess(S, id, now, pauses) {          // 오줌·똥 하나 치우기 (물품 없음). 치운 뒤로는 더 깎이지 않음
        const D = S.dog; if (!D || D.status !== 'home') return { ok: false, why: 'away' };
        settle(S, now, pauses);
        const i = (D.mess || []).findIndex((m) => m.s === id); if (i < 0) return { ok: false, why: 'gone' };
        const m = D.mess.splice(i, 1)[0]; push(S.careLog, { t: now, a: m.k === 'poo' ? 'cleaned up poop' : 'cleaned up pee' }, 120);
        if (D.mess.length < C.mess.max && (!D.messNext || D.messNext <= now)) D.messNext = after(now, C.mess.everyH * HR, pauses, D.graceUntil || 0, startOf(D));
        return { ok: true, left: D.mess.length };
      },
      cleanDust(S, id, now, pauses, op) {
        settle(S, now, pauses);
        const D = S.dog; if (!D || D.status !== 'home') return { ok: false, why: 'away' };
        const i = (D.dust || []).findIndex((d) => d[0] === id);
        if (i < 0) return { ok: false, why: 'gone' };
        D.roomLog = (D.roomLog || []).filter(([t]) => now - t < WIN);
        const left = C.room.capPer6h - sumWin(D.roomLog, now);
        if (left <= 0) return { ok: false, why: 'capped', next: nextWin(D.roomLog, now) };
        if (!once(S, op, now)) return { ok: false, why: 'dup' };
        const before = D.roomClean;
        D.roomClean = clamp(D.roomClean + Math.min(C.room.perDust, left)); D.dust.splice(i, 1);
        const g = D.roomClean - before; D.roomLog.push([now, g]);
        return { ok: true, gain: Math.round(g * 10) / 10, value: D.roomClean, left: left - g };
      },
      /* 161단계: 방 청소 취소 — 시작할 때 찍어 둔 모습으로 되돌림 (빨아들인 먼지·치운 오줌똥·오른 청결도 모두 원래대로).
         그 사이 흐른 시간만큼 줄어든 것은 그대로 두고, 이번 청소로 오른 만큼만 뺌. 사이클을 끝낸 뒤에는 부르지 않음 */
      cleanSnap(S, now, pauses) {
        const D = S.dog; if (!D || D.status !== 'home') return null;
        settle(S, now, pauses);
        return { t: now, dust: JSON.parse(JSON.stringify(D.dust || [])), mess: JSON.parse(JSON.stringify(D.mess || [])), messNext: D.messNext || 0 };
      },
      cleanUndo(S, snap, now, pauses) {
        const D = S.dog; if (!D || D.status !== 'home' || !snap) return { ok: false, why: 'away' };
        settle(S, now, pauses);
        const mine = (D.roomLog || []).filter(([t]) => t >= snap.t), gained = mine.reduce((a, [, g]) => a + g, 0);
        D.roomLog = (D.roomLog || []).filter(([t]) => t < snap.t);
        D.roomClean = clamp(D.roomClean - gained);
        const keep = new Set(snap.dust.map((d) => d[0])), extra = (D.dust || []).filter((d) => !keep.has(d[0]));      // 그 사이 새로 생긴 먼지는 그대로
        D.dust = snap.dust.concat(extra);
        const had = new Set(snap.mess.map((m) => m.s)), born = (D.mess || []).filter((m) => !had.has(m.s));
        const back = snap.mess.length - snap.mess.filter((m) => (D.mess || []).some((x) => x.s === m.s)).length;
        D.mess = snap.mess.concat(born).sort((a, b) => a.s - b.s);
        if (!born.length) D.messNext = snap.messNext;
        S.careLog = (S.careLog || []).filter((e) => !(e.t >= snap.t && /^cleaned up (poop|pee)$/.test(e.a)));
        return { ok: true, gained: Math.round(gained * 10) / 10, dust: snap.dust.length, mess: back };
      },
      questRight(S, now) {
        const D = S.dog; if (!D || D.status !== 'gone') return { ok: false };
        D.quest = (D.quest || 0) + 1;
        if (D.quest < C.findPet.goal) return { ok: true, n: D.quest };
        D.status = 'home'; D.at = now; D.endAt = 0; D.quest = 0;
        for (const k of GAUGES) D[k] = Math.max(D[k], C.findPet.minStats);
        D.graceUntil = now + C.findPet.graceHours * HR;
        push(S.careLog, { t: now, a: D.name + ' came home' }, 120);
        return { ok: true, n: C.findPet.goal, back: true };
      },
      xpSync, xpView, xpAdd, xpTotal, gradOf,
      /* 171단계: 항공권 결제 = 한 거래 — 최신 상태로 다시 정산 → 살아 있음·140 XP·잔액 확인 → −200 · 이 개체의 항공권 · 출발 · 졸업 기록(좌석)을 함께.
         이미 산 개체(같은 petId)는 다시 차감하지 않고 그 기록을 돌려줌 (연타·두 탭·재실행) */
      graduate(S, now, pauses, color) {
        upgrade(S); const G = gradOf(S), D = S.dog;
        if (!D) return { ok: false, why: 'nopet' };
        if (G.tix[D.id]) { const g = G.list.find((x) => x.gid === G.tix[D.id]); return { ok: true, dup: true, gid: G.tix[D.id], seat: g ? g.seat : null }; }
        if (D.status === 'home') settle(S, now, pauses);
        if (D.status !== 'home') return { ok: false, why: D.status === 'dead' ? 'dead' : 'away' };
        xpInit(S, D, now); xpRun(D, view(D, now, pauses), now);
        if (D.xp.v < GC.xpMax) return { ok: false, why: 'xp', xp: D.xp.v };
        if (S.coins.balance < GC.price) return { ok: false, why: 'coins', need: GC.price - S.coins.balance };
        const col = GC.colors.includes(color) ? color : GC.colors[0], gid = 'g-' + D.id, seat = seatFor(G, D.breed);
        S.coins.balance -= GC.price; S.coins.spent += GC.price;
        push(S.purchases, { t: now, id: 'ticket:' + D.id, price: GC.price }, 100);
        push(S.ledger, { t: now, d: -GC.price, w: 'Flight ticket to Seoul (' + D.name + ')' }, 200);
        G.tix[D.id] = gid; G.cur = gid;
        G.list.push({ gid, pid: D.id, breed: D.breed, name: D.name, color: col, born: D.born, t: now, done: 0, seat });
        try { const card = typeof Album !== 'undefined' && Album.graduate ? Album.graduate(S, now, D) : null; if (card) G.list[G.list.length - 1].cardN = card.n; } catch (e) { /* 선물 카드는 없어도 졸업은 됨 */ }      // 어른 때 홀로를 못 받았다면 졸업 선물로 한 장
        D.status = 'departing'; D.gid = gid; D.depart = now;
        push(S.careLog, { t: now, a: 'left for Seoul' }, 120);
        return { ok: true, gid, seat, price: GC.price };
      },
      /* 비행을 마침(또는 건너뜀): 같은 졸업 기록 하나로 — 몇 번 불러도 같음 */
      landed(S, gid, now) {
        const G = gradOf(S), g = G.list.find((x) => x.gid === gid); if (!g) return { ok: false };
        let ch = false;
        if (!g.done) { g.done = now; ch = true; }
        const D = S.dog; if (D && D.id === g.pid && D.status === 'departing') { D.status = 'grad'; ch = true; }
        if (G.cur === gid) { G.cur = null; ch = true; }
        return { ok: true, changed: ch };
      },
      /* 300단계: 졸업생 한 마리의 액자 바꾸기 — 확정할 때만 120코인 한 번 (같은 작업 ID는 한 번만) · 처음 나무 액자(legacy_wood)로 돌아가도 같은 값 */
      gradFrame(S, gid, theme, now, op) {
        const g = gradOf(S).list.find((x) => x.gid === gid); if (!g || !g.done) return { ok: false, why: 'grad' };
        const FR = typeof GRAD_FRAMES !== 'undefined' ? GRAD_FRAMES : null;
        if (theme !== 'legacy_wood' && !(FR && FR.themes.some((t) => t.id === theme))) return { ok: false, why: 'theme' };
        if ((g.frameTheme || 'legacy_wood') === theme) return { ok: true, same: true };
        if (op && S.seen && S.seen[op]) return { ok: false, why: 'dup' };
        const price = (FR && FR.price) || 120;
        if (S.coins.balance < price) return { ok: false, why: 'coins', need: price - S.coins.balance };
        if (op) { if (!S.seen) S.seen = {}; S.seen[op] = now; }
        S.coins.balance -= price; S.coins.spent += price; g.frameTheme = theme;
        push(S.purchases, { t: now, id: 'gradframe:' + gid + ':' + theme, price }, 100);
        push(S.ledger, { t: now, d: -price, w: 'Changed ' + (g.name || 'graduation') + "'s frame" }, 200);
        return { ok: true, price };
      },
      gradColor(S, gid, color) {      // 과잠 색 바꾸기 (무료) — 그 개체만
        const g = gradOf(S).list.find((x) => x.gid === gid); if (!g || !GC.colors.includes(color) || g.color === color) return { ok: false };
        g.color = color; return { ok: true };
      },
      rename(S, name) { if (S.dog && name) { S.dog.name = name; return true; } return false; },
    };
  })();
