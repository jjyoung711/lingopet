// 링고카드 — 규칙 엔진 (순수 함수 · 게임 화면 · 튜토리얼 · 서버(supabase/functions/lingocard)가 같은 파일을 씀)
// 규칙 v5 (2~4인 · "모아서 한 번에 붙이기"): 내 턴에 하나만
//   · 가져오기 take  — 진열대 사진 1장을 내 손으로 (손패 최대 6장 · 가져간 사진은 모두가 봄)
//   · 붙이기  meld  — 진열대 사진 1장 + 같은 장면 내 사진 1장 이상을 한 묶음으로 앨범에. 묶음 장수 2·3·4·5장 = 1·3·6·10점
//   · 정리    tidy  — 내 사진 1장 + 진열대 사진 1장을 버림
//   턴이 끝나면 진열대를 채우고(새 사진은 맨 오른쪽) 내 덱 위 2장을 보고 1장을 고름(안 고른 1장은 덱 맨 아래로). 각자 20턴.
//   v7 (2026-12 확장): 20턴 · 개인 덱 24장(컬러마다 1성 1 · 2성 4 · 3성 1) · 진열대 5장 · 2장 보고 1장 고르기 · 시작할 때 손패 3장 가운데 원하는 만큼 한 번 바꾸기
//     판의 단계(phase): 'mull'(시작 교체 — 모두 끝나야 첫 턴) → 'play'(행동) ⇄ 'draw'(행동한 사람이 2장 중 1장 고르기) → 'over'
//     (v6 — 14턴 · 덱 16장 · 진열대 4장. v4 — 8턴보다 모아서 붙이는 쪽이 더 이김: 모의 대전 74% → 89%)
//   끝나면: 장면마다 앨범의 별 합이 혼자 가장 많은 사람 = 장면 왕 +3 · 네 장면을 모두 모은 사람 +3
//   v5 더하기: ① 끝났을 때 손에 남은 사진 1장마다 −1 (내 마지막 턴에는 덱에서 더 뽑지 않음) ② 공용 덱 맨 위 1장은 모두에게 보임(턴이 끝나면 진열대 맨 오른쪽으로)
//             ③ 비밀 목표 장면: 시작할 때 사람마다 다른 장면 하나를 몰래 받고, 그 장면의 왕이 되면 +2 (끝나면 모두에게 공개)
//   · 매치용 카드 ID(p0-03, c17 …)는 섞은 뒤에 붙임 → ID만 보고는 무슨 카드인지 알 수 없음. 포토카드 정의 ID(m)·소장 번호(own)와는 따로
//   · 설계 근거(모의 대전): test/design_sim.mjs · design_sim2.mjs — 생각하는 쪽 승률이 예전 규칙 51% → 78%
export const RULES = 7;      // 7: 20턴 · 덱 24장 · 진열대 5장 · 2장 중 1장 고르기 · 시작 교체 (6: 각자 14턴 · 5: 손패 남은 사진 −1 · 공용 덱 맨 위 공개 · 비밀 목표 장면 +2) — 서버는 하던 v6 판은 v6 규칙으로 끝까지 두게 함
export const SCENES = ['snack', 'bath', 'nap', 'play'];
export const SCENE_KO = { snack: '노랑', bath: '파랑', nap: '보라', play: '초록' };      // 324: 장면 테마 대신 색깔 카드 (속 이름 snack·bath·nap·play는 그대로)
export const STARS = [1, 2, 2, 2, 2, 3];      // 컬러마다 1성 1장 · 2성 4장 · 3성 1장 → 24장 (평균 별 2 그대로)
export const DECK = SCENES.length * STARS.length;      // 한 벌 = 24장 (개인 덱 · 공용 덱 한 벌)
export const TURNS = 20, HAND = 3, HAND_MAX = 6, SHELF = 5, KING = 3, COMPLETE = 3, REST = 1, GOAL = 2;
export const TURN_MS = 15000;      // 한 턴 15초 — 행동과 2장 중 1장 고르기를 합쳐서 (고르기에 시간을 새로 주지 않음). 지나면 그 단계만 대신: 행동 = 간단한 수(바로 붙이기 수준) · 고르기 = 정해진 규칙
export const MULL_MS = 15000;      // 시작 교체 15초 — 지나면 안 바꾼 사람은 그대로
export const TABLE = [0, 0, 1, 3, 6, 10, 15, 21];      // 묶음 장수 → 점수 (한 장 더 붙일 때마다 +2, +3, +4 …)
export const groupPoints = (n) => TABLE[Math.max(0, Math.min(n | 0, TABLE.length - 1))];
export const poolSets = (n) => Math.ceil((n * TURNS + SHELF) / DECK);      // 공용 덱 벌 수: 끝까지 진열대 5장이 차게 (20턴: 2인 2벌 · 3인 3벌 · 4인 4벌)

/* 포토카드 시리즈 LP01 정의 (build/pc/photocards.js와 같은 순서 — 그림 파일 번호 = 순서 + 1) */
export const TIERS = {
  1: ['hello', 'dream', 'bubble', 'snack', 'towel', 'smile', 'curious', 'win', 'muscle', 'jump', 'love', 'walk'],
  2: ['water', 'bed', 'bowl', 'swing', 'pool', 'sand', 'slide', 'trampoline', 'toybox', 'hideout', 'tug', 'corner'],
  3: ['starship', 'moonbase', 'saturn', 'rose-palace', 'crystal-ballroom', 'lantern-garden', 'brick-castle', 'brick-playground', 'brick-fair', 'versailles', 'royal-fountains', 'palace-knight'],
};
export const TITLES = { hello: '안녕!', dream: '좋은 꿈', bubble: '얌전히 앉기', snack: '조용히 생각하기', towel: '기지개', smile: '활짝 웃기', curious: '고개 갸웃', win: '앞발 들기', muscle: '놀 준비', jump: '깡충 뛰기', love: '눈 깜빡', walk: '사뿐사뿐',
  water: '하트 속에서 짠', bed: '종이배 선장', bowl: '코끝에 나비', swing: '초승달에 기대어', pool: '과일을 와락', sand: '하늘 위 하트 풍선', slide: '우산 타고 첨벙', trampoline: '무지개 발도장', toybox: '반딧불이와 연꽃등', hideout: '네잎클로버를 꼭', tug: '너에게 보내는 편지', corner: '팝콘이 팡팡',
  starship: '별빛 우주선 선장', moonbase: '달 기지 탐험가', saturn: '토성의 우주 항구', 'rose-palace': '장미 궁전의 공주', 'crystal-ballroom': '수정 궁전 무도회', 'lantern-garden': '등불 정원의 초대', 'brick-castle': '블록 성의 근위병', 'brick-playground': '하늘 블록 놀이터', 'brick-fair': '블록 놀이공원', versailles: '베르사유의 거울의 방', 'royal-fountains': '베르사유의 분수 정원', 'palace-knight': '바로크 궁전의 기사' };
/* 2026-12 확장: 새 2성 그림 8종 (컬러마다 2종 · 22종 × 유아/청년 = 352장, pc/expansion-01/). LP01 번호(TIERS)·앨범 뽑기와는 따로 — 링고카드 덱에서만 씀 */
export const EXTRA = {
  'honey-toast-picnic': { s: 'snack', file: 's2-yellow-honey-toast', ko: '꿀토스트 소풍' }, 'golden-autumn-leaf': { s: 'snack', file: 's2-yellow-autumn-leaf', ko: '황금빛 가을 나뭇잎' },
  'snow-globe-wish': { s: 'bath', file: 's2-snow-globe-wish', ko: '스노우볼의 소원' }, 'aquarium-bubbles': { s: 'bath', file: 's2-blue-aquarium-bubbles', ko: '수족관의 물방울' },
  'lavender-tea': { s: 'nap', file: 's2-purple-lavender-tea', ko: '라벤더 티타임' }, 'amethyst-stargazing': { s: 'nap', file: 's2-purple-amethyst-stars', ko: '자수정 별구경' },
  'forest-mushroom': { s: 'play', file: 's2-green-mushroom', ko: '숲속 버섯 쉼터' }, 'greenhouse-seedling': { s: 'play', file: 's2-green-seedling', ko: '온실의 작은 새싹' },
};
for (const k of Object.keys(EXTRA)) TITLES[k] = EXTRA[k].ko;
const isExtra = (m) => Object.prototype.hasOwnProperty.call(EXTRA, m);
export const BREEDS = ['maltese', 'pom', 'golden', 'shihtzu', 'greyhound', 'yorkie', 'jrt', 'chihuahua', 'white_poodle', 'korshort', 'ragdoll', 'siamese', 'british', 'lop', 'minirex', 'hamster', 'djungarian', 'giraffe', 'sloth', 'capybara', 'panda', 'red_panda'];

/* 324: 새 1·2성 그림(LP01 다시 그림)의 배경색으로 컬러를 정함 — 그림 번호마다 22종·유아/청년 모두 같은 배경.
   배경이 그 컬러인 것은 그대로, 분홍처럼 맞는 컬러가 없는 그림은 수가 적은 컬러에 넣고 카드 테두리로 컬러를 보여 줌 (컬러마다 별별 3개씩)
   1성: 노랑 04·06·09 · 파랑 08·03(민트) · 보라 02·10 · 초록 07·12 | 분홍 05→보라 · 11→파랑 · 01→초록
   2성: 노랑 03·08 · 파랑 02·07 · 보라 04·09 · 초록 10·06(민트) | 비슷한 색으로: 05(딸기)→노랑 · 12→파랑 · 11→보라 · 01→초록
   3성(그림 그대로): 노랑 10·11 · 파랑 01·02·05 · 보라 06·03 · 초록 08 | 04→노랑 · 12→보라 · 07·09→초록 (블록 시리즈) */
export const SCENE_OF = {
  1: { snack: 'snack', smile: 'snack', muscle: 'snack', win: 'bath', bubble: 'bath', love: 'bath', dream: 'nap', jump: 'nap', towel: 'nap', curious: 'play', walk: 'play', hello: 'play' },
  2: { bowl: 'snack', trampoline: 'snack', pool: 'snack', bed: 'bath', slide: 'bath', corner: 'bath', swing: 'nap', toybox: 'nap', tug: 'nap', hideout: 'play', sand: 'play', water: 'play' },
  3: { versailles: 'snack', 'royal-fountains': 'snack', 'rose-palace': 'snack', starship: 'bath', moonbase: 'bath', 'crystal-ballroom': 'bath', 'lantern-garden': 'nap', saturn: 'nap', 'palace-knight': 'nap', 'brick-playground': 'play', 'brick-fair': 'play', 'brick-castle': 'play' },
};
/* 무료 기본 카드 24장의 그림 (STARS 순서: 1성 · 2성 · 2성 · 2성 · 2성 · 3성) — 24장 모두 다른 그림 · 가운데 두 2성이 새 그림 (컬러는 카드 테두리로 분명하게) */
export const FREE = {
  snack: ['smile', 'bowl', 'trampoline', 'honey-toast-picnic', 'golden-autumn-leaf', 'versailles'],
  bath: ['win', 'bed', 'slide', 'snow-globe-wish', 'aquarium-bubbles', 'starship'],
  nap: ['jump', 'swing', 'toybox', 'lavender-tea', 'amethyst-stargazing', 'lantern-garden'],
  play: ['curious', 'hideout', 'sand', 'forest-mushroom', 'greenhouse-seedling', 'brick-playground'],
};
export const sceneOfCard = (m, r) => (r === 2 && isExtra(m) ? EXTRA[m].s : SCENE_OF[r] && Object.prototype.hasOwnProperty.call(SCENE_OF[r], m) ? SCENE_OF[r][m] : null);
export const artNo = (m, r) => { const i = (TIERS[r] || []).indexOf(m); return i < 0 ? 1 : i + 1; };
/* 카드 그림 파일(사이트 뿌리 기준): 새 그림은 pc/expansion-01/, 나머지는 pc/series-01/ — 새 그림이 옛 경로의 다른 그림으로 떨어지지 않게 여기서 한 번에 정함 */
export const artFile = (c) => { const b = okBreed(c.b), st = c.st === 'baby' ? 'baby' : 'adult'; return c.r === 2 && isExtra(c.m) ? 'pc/expansion-01/' + b + '/' + st + '/' + EXTRA[c.m].file + '.webp' : 'pc/series-01/' + b + '/' + st + '/s' + c.r + '-' + String(artNo(c.m, c.r)).padStart(2, '0') + '.webp'; };
export const okBreed = (b) => (BREEDS.includes(b) ? b : 'maltese');
const rarityOf = (c) => (c && (c.rarity === 2 || c.rarity === 3) ? c.rarity : 1);

export function shuffle(list, rng = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* 무료 카드만으로 된 개인 덱 24장 (그 사람 펫 그림) */
export function freeDeck(breed) {
  const b = okBreed(breed), out = [];
  for (const s of SCENES) STARS.forEach((r, i) => out.push({ s, r, m: FREE[s][i], b, st: 'adult' }));
  return out;
}
/* 소장 포토카드(LP01)를 '장면 + 별'이 같은 칸에 끼움 — 정의에 있는 ID·별 · 확인된 장면 · 한 장은 한 칸에만 (최근 카드 먼저). 나머지 칸은 무료 카드.
   새 2성 그림 칸은 그대로 둠 (소장 카드는 예전처럼 컬러마다 1성 1 · 2성 2 · 3성 1칸에만 → 덱 구성·확률은 누구나 같음) */
export function ownedDeck(breed, owned) {
  const deck = freeDeck(breed), used = new Set(), seen = new Set();
  const list = (Array.isArray(owned) ? owned : []).filter((c) => {
    if (!c || !Number.isInteger(c.n) || c.n < 1 || seen.has(c.n) || typeof c.m !== 'string' || !BREEDS.includes(c.breed)) return false;
    if (!sceneOfCard(c.m, rarityOf(c))) return false;
    seen.add(c.n); return true;
  }).sort((x, y) => y.n - x.n);
  deck.forEach((slot, i) => {
    if (isExtra(slot.m)) return;
    const c = list.find((x) => !used.has(x.n) && !isExtra(x.m) && rarityOf(x) === slot.r && sceneOfCard(x.m, slot.r) === slot.s);
    if (c) { used.add(c.n); deck[i] = { s: slot.s, r: slot.r, m: c.m, b: c.breed, st: c.st === 'baby' ? 'baby' : 'adult', own: c.n }; }
  });
  return deck;
}
/* 공용 덱. 그림의 펫은 장마다 무작위 */
export function poolDeck(n, rng = Math.random) {
  const out = [];
  for (let k = 0; k < poolSets(n); k++) for (const s of SCENES) STARS.forEach((r, i) => out.push({ s, r, m: FREE[s][i], b: BREEDS[Math.floor(rng() * BREEDS.length)], st: r < 3 && rng() < 0.3 ? 'baby' : 'adult' }));      // 아기 그림은 1·2성만
  return out;
}
const composition = (list) => { const c = {}; for (const x of list) { const k = x.s + x.r; c[k] = (c[k] || 0) + 1; } return c; };
function checkDeck(list, sets) {
  if (!Array.isArray(list) || list.length !== DECK * sets) throw new Error('deck size');
  const c = composition(list);
  for (const s of SCENES) if (c[s + 1] !== sets || c[s + 2] !== 4 * sets || c[s + 3] !== sets) throw new Error('deck composition');
}

/* 새 판: 덱마다 따로 섞기 → 각자 손패 3장 → 공용 덱 위에서 5장을 왼쪽부터 진열 → 시작 좌석 무작위 → 시작 교체 단계('mull')부터 (AI 좌석은 바로 정함) */
export function createMatch({ seats, decks, pool, rng = Math.random, first = null, gid = '' }) {
  const n = seats.length;
  if (n < 2 || n > 4 || decks.length !== n) throw new Error('seats');
  decks.forEach((d) => checkDeck(d, 1)); checkDeck(pool, poolSets(n));
  const cards = {};
  const mk = (prefix, list) => shuffle(list, rng).map((c, i) => { const id = prefix + String(i).padStart(2, '0'); cards[id] = c; return id; });
  const dk = decks.map((d, i) => mk('p' + i + '-', d));
  const pl = mk('c', pool);
  const hands = dk.map((d) => d.splice(0, HAND));
  const shelf = pl.splice(0, SHELF);
  const s = { v: RULES, gid: String(gid || ''), n, seats: seats.map((s) => ({ id: s.id || null, name: String(s.name || '친구'), pet: String(s.pet || 'maltese'), ai: !!s.ai, left: false, auto: false })),
    cards, decks: dk, hands, pool: pl, shelf, discard: [], albums: seats.map(() => []), scores: seats.map(() => 0), known: seats.map(() => []), goals: shuffle(SCENES, rng).slice(0, n),      // 비밀 목표: 사람마다 다른 장면
    first: Number.isInteger(first) ? ((first % n) + n) % n : Math.floor(rng() * n), turn: 0, phase: 'mull', mull: seats.map(() => false), draw: null, seq: 0, last: null, log: [], result: null };
  s.seats.forEach((x, i) => { if (x.ai) mulligan(s, i, mullPick(s, i), true); });
  return s;
}
/* 정해 둔 카드로 판 만들기 (튜토리얼·시험용 — 섞지 않음). parts = { seats, hands:[[card…]…], shelf:[card…], decks, pool, albums:[[[card…]…]…], known:[[손패 번호…]…], phase:'mull'|'play'|'draw', draw:좌석 } */
export function buildState(parts) {
  const cards = {}; let k = 0;
  const id = (c, p) => { const i = p + String(k++).padStart(2, '0'); cards[i] = c; return i; };
  const n = parts.seats.length;
  const s = { v: RULES, gid: parts.gid || 'practice', n, seats: parts.seats.map((x) => ({ id: x.id || null, name: x.name || '', pet: x.pet || 'maltese', ai: !!x.ai, left: false, auto: false })), cards,
    hands: parts.hands.map((h, i) => h.map((c) => id(c, 'p' + i + '-'))), shelf: parts.shelf.map((c) => id(c, 'c')),
    decks: (parts.decks || parts.seats.map(() => [])).map((d, i) => d.map((c) => id(c, 'p' + i + '-'))), pool: (parts.pool || []).map((c) => id(c, 'c')),
    discard: [], albums: parts.seats.map(() => []), scores: parts.seats.map(() => 0), known: parts.seats.map(() => []), goals: parts.goals || parts.seats.map(() => null), first: parts.first || 0, turn: parts.turn || 0, phase: 'play', mull: null, draw: null, seq: 0, last: null, log: [], result: null };
  if (parts.phase === 'mull') { s.phase = 'mull'; s.mull = parts.seats.map(() => false); }
  else if (parts.phase === 'draw') { const seat = parts.draw | 0; s.phase = 'draw'; s.draw = { seat, opts: s.decks[seat].slice(0, 2) }; }
  (parts.albums || []).forEach((al, i) => al.forEach((g) => { const ids = g.map((c, j) => id(c, j === g.length - 1 ? 'c' : 'p' + i + '-')), pts = groupPoints(ids.length); s.albums[i].push({ cards: ids, pts }); s.scores[i] += pts; }));
  (parts.known || []).forEach((ks, i) => ks.forEach((j) => s.known[i].push(s.hands[i][j])));
  return s;
}

export const current = (s) => (s.first + s.turn) % s.n;
/* 그 좌석이 끝낸 턴 수 · 지금(또는 다음) 턴 번호 1~8 */
export function turnsDone(s, seat) { const off = ((seat - s.first) % s.n + s.n) % s.n; return s.turn > off ? Math.floor((s.turn - off - 1) / s.n) + 1 : 0; }
export const turnNo = (s, seat) => Math.min(TURNS, turnsDone(s, seat) + 1);

/* ── 점수 ── albums[좌석] = 묶음들, 묶음.cards = 카드({s, r}) 배열 (화면의 view도 같은 모양이라 같은 함수를 씀) */
export const albumsOf = (s) => s.albums.map((al) => al.map((g) => ({ cards: g.cards.map((id) => s.cards[id]), pts: g.pts })));
export function tally(albums) {      // 좌석마다 장면별 별 합(st)·장수(ct)
  return albums.map((al) => { const st = { snack: 0, bath: 0, nap: 0, play: 0 }, ct = { snack: 0, bath: 0, nap: 0, play: 0 }; for (const g of al) for (const c of g.cards) { st[c.s] += c.r; ct[c.s]++; } return { st, ct }; });
}
/* 장면 왕: 그 장면 별 합이 혼자 가장 많은 좌석 (0이거나 동점이면 -1 = 왕 없음) */
export function kingsOf(T) {
  return SCENES.map((sc) => { const v = T.map((x) => x.st[sc]), top = Math.max(...v); if (top <= 0) return -1; const who = []; v.forEach((x, i) => { if (x === top) who.push(i); }); return who.length === 1 ? who[0] : -1; });
}
/* extra = { hands: [좌석마다 손에 남은 장수], goals: [좌석마다 비밀 목표 장면] } — 끝났을 때만 넘김 (없으면 감점·목표 점수 없이 지금까지의 합) */
export function totalsOf(albums, extra = {}) {
  const T = tally(albums), K = kingsOf(T), hands = extra.hands || [], goals = extra.goals || [];
  return albums.map((al, i) => {
    const meld = al.reduce((a, g) => a + g.pts, 0), king = K.filter((k) => k === i).length * KING, complete = SCENES.every((sc) => T[i].ct[sc] > 0) ? COMPLETE : 0;
    const goal = goals[i] && K[SCENES.indexOf(goals[i])] === i ? GOAL : 0, rest = -REST * (hands[i] | 0);
    return { meld, king, complete, goal, rest, total: meld + king + complete + goal + rest };
  });
}
/* 순위: 나간 좌석은 우승 자격 없음 · 2인 동점 = 무승부 · 3·4인 최고점 동점 = 그 사람들만 공동 1위 (튜토리얼도 이 함수를 씀) */
export function standings(scores, left = [], n = scores.length) {
  const ok = scores.map((_, i) => !left[i]);
  const live = scores.filter((_, i) => ok[i]), top = live.length ? Math.max(...live) : -Infinity;      // v5: 감점 때문에 0 아래도 있음
  const winners = scores.map((v, i) => (ok[i] && v === top ? i : -1)).filter((i) => i >= 0);
  return { winners, tie: winners.length > 1 ? (n === 2 ? 'draw' : 'joint') : null };
}
function finish(s, ending) {
  const A = albumsOf(s), parts = totalsOf(A, { hands: s.hands.map((h) => h.length), goals: s.goals }), scores = parts.map((p) => p.total);
  let r;
  if (ending === 'forfeit') r = { winners: s.seats.map((x, i) => (!x.left && !x.ai ? i : -1)).filter((i) => i >= 0).slice(0, 1), tie: null };
  else r = standings(scores, s.seats.map((x) => x.left), s.n);
  s.draw = null; s.phase = 'over'; s.result = { ending, scores, parts, kings: kingsOf(tally(A)), goals: (s.goals || []).slice(), winners: r.winners, tie: r.tie };
}

/* 지금 할 수 있는 행동: 붙이기(진열대 카드마다 같은 장면 손패 전부) · 가져오기(손패가 6장 미만일 때) · 정리 */
export function options(s, seat) {
  const melds = [], takes = [];
  if (s.phase !== 'play' || current(s) !== seat) return { melds, takes, tidy: false };
  const hand = s.hands[seat];
  for (const t of s.shelf) {
    const g = hand.filter((id) => s.cards[id].s === s.cards[t].s);
    if (g.length) melds.push({ kind: 'meld', shelf: t, hand: g, pts: groupPoints(g.length + 1) });
    if (hand.length < HAND_MAX) takes.push({ kind: 'take', shelf: t });
  }
  return { melds, takes, tidy: hand.length > 0 && s.shelf.length > 0 };
}

const logEvent = (s, e) => { s.last = Object.assign({ n: (s.seq = (s.seq || 0) + 1) }, e); s.log = (s.log || []).concat([s.last]).slice(-12); };      // 화면이 차례대로 보여 줄 최근 사건들 (AI·대신 둔 턴이 이어져도). n = 사건 번호 · t = 그 뒤의 턴 수
/* 한 턴 확정: 카드 이동 · 득점 · 진열대 보충(왼쪽으로 당기고 새 카드는 맨 오른쪽) · 내 덱 위 2장 중 1장 고르기 · 턴 증가 — 마지막 턴에도 보충까지 한 뒤 끝.
   사람이 직접 둔 턴은 고르기 단계('draw')에서 멈춰 choose()를 기다림. 모의 대전·AI·시간이 지나 대신 둔 턴은 고르기까지 한 번에 */
export function act(s, seat, a) {
  if (s.phase !== 'play') return { ok: false, why: s.phase === 'over' ? 'over' : 'phase' };
  if (current(s) !== seat) return { ok: false, why: 'turn' };
  const hand = s.hands[seat], kind = a && a.kind, ti = s.shelf.indexOf(a && a.shelf);
  if (ti < 0) return { ok: false, why: 'shelf' };
  const tc = s.cards[a.shelf];
  let used = [], pts = 0;
  if (kind === 'take') { if (hand.length >= HAND_MAX) return { ok: false, why: 'full' }; }
  else if (kind === 'meld') {
    let ids = Array.isArray(a.hand) && a.hand.length ? a.hand : hand.filter((id) => s.cards[id].s === tc.s);      // 고르지 않으면 같은 장면 손패 전부
    ids = ids.filter((id, i) => ids.indexOf(id) === i);
    if (!ids.length) return { ok: false, why: 'scene' };
    for (const id of ids) { if (!hand.includes(id)) return { ok: false, why: 'hand' }; if (s.cards[id].s !== tc.s) return { ok: false, why: 'scene' }; }
    used = ids.slice(); pts = groupPoints(used.length + 1);
  } else if (kind === 'tidy') {
    const id = Array.isArray(a.hand) ? a.hand[0] : a.hand;
    if (!hand.includes(id)) return { ok: false, why: 'hand' };
    used = [id];
  } else return { ok: false, why: 'kind' };
  s.shelf.splice(ti, 1);
  for (const id of used) { hand.splice(hand.indexOf(id), 1); const k = s.known[seat].indexOf(id); if (k >= 0) s.known[seat].splice(k, 1); }
  if (kind === 'take') { hand.push(a.shelf); s.known[seat].push(a.shelf); }
  else if (kind === 'meld') { s.albums[seat].push({ cards: used.concat([a.shelf]), pts }); s.scores[seat] += pts; }
  else if (!s.sim) s.discard.push(...used, a.shelf);
  const add = s.pool.length ? s.pool.shift() : null; if (add) s.shelf.push(add);
  const deck = s.decks[seat], canDraw = turnsDone(s, seat) + 1 < TURNS && hand.length < HAND_MAX && deck.length > 0;      // v5: 내 마지막 턴에는 더 뽑지 않음 (남은 손패가 감점이라)
  const quick = !!(s.sim || a.auto || s.seats[seat].ai || s.seats[seat].auto);
  let drew = null;
  if (canDraw && deck.length === 1) drew = deck.shift();      // 한 장뿐이면 그냥 받음
  else if (canDraw && quick) { const two = deck.splice(0, 2); drew = drawPick(s, seat, two); deck.push(two[0] === drew ? two[1] : two[0]); }
  if (drew) hand.push(drew);
  const waiting = canDraw && !drew;
  if (!s.sim) logEvent(s, { t: s.turn + (waiting ? 0 : 1), seat, kind, hand: used, shelf: a.shelf, pts, add, drew, auto: !!a.auto });
  if (waiting) { s.phase = 'draw'; s.draw = { seat, opts: deck.slice(0, 2) }; return { ok: true, event: s.last, draw: true }; }
  s.turn += 1;
  if (s.turn >= s.n * TURNS) finish(s, 'normal');
  return { ok: true, event: s.last };
}
/* 2장 중 1장 고르기 (나만 보는 두 장): 고른 카드는 손으로, 다른 1장은 내 덱 맨 아래로 → 턴이 넘어감. 같은 요청이 두 번 와도 단계가 이미 바뀌어 한 번만 됨 */
export function choose(s, seat, id, auto = false) {
  if (s.phase !== 'draw' || !s.draw) return { ok: false, why: 'phase' };
  if (s.draw.seat !== seat) return { ok: false, why: 'turn' };
  const opts = s.draw.opts, deck = s.decks[seat];
  if (!opts.includes(id)) return { ok: false, why: 'pick' };
  for (const x of opts) deck.splice(deck.indexOf(x), 1);
  s.hands[seat].push(id); deck.push(...opts.filter((x) => x !== id));
  s.draw = null; s.phase = 'play'; s.turn += 1;
  if (!s.sim) logEvent(s, { t: s.turn, seat, kind: 'draw', hand: [], shelf: null, pts: 0, add: null, drew: id, auto: !!auto });
  if (s.turn >= s.n * TURNS) finish(s, 'normal');
  return { ok: true, event: s.last };
}
/* 둘 중 무엇을 고를까 (AI · 시간이 지났을 때 · 모의 대전) — 손에 같은 컬러가 많은 쪽, 내 목표 컬러, 별 높은 쪽 순. 같으면 위의 카드 (무작위 없음) */
export function drawPick(s, seat, opts) {
  const hand = s.hands[seat], goal = s.goals && s.goals[seat];
  let best = opts[0], bv = -1;
  for (const id of opts) { const c = s.cards[id], v = hand.filter((h) => s.cards[h].s === c.s).length * 10 + (c.s === goal ? 4 : 0) + c.r; if (v > bv) { bv = v; best = id; } }
  return best;
}
/* 시작 교체: 손패 3장 가운데 고른 것(0~3장)을 한 번만 바꿈 — 덱 위에서 같은 수만큼 먼저 받고, 돌려준 카드는 그 뒤에 덱 맨 아래로 (돌려준 카드를 바로 다시 받지 않음). 모두 끝나면 첫 턴 */
export function mulligan(s, seat, ids, auto = false) {
  if (s.phase !== 'mull' || !s.mull) return { ok: false, why: 'phase' };
  if (!s.seats[seat] || s.mull[seat]) return { ok: false, why: 'done' };
  const hand = s.hands[seat], back = (Array.isArray(ids) ? ids : []).filter((id, i, a) => typeof id === 'string' && a.indexOf(id) === i);
  if (back.length > HAND || back.some((id) => !hand.includes(id))) return { ok: false, why: 'hand' };
  const got = s.decks[seat].splice(0, back.length);
  for (const id of back) hand.splice(hand.indexOf(id), 1);
  hand.push(...got); s.decks[seat].push(...back);
  s.mull[seat] = auto ? 'auto' : true;
  if (s.mull.every(Boolean)) s.phase = 'play';
  return { ok: true, got, swapped: back.length };
}
/* AI의 시작 교체: 짝이 없는(그 컬러가 손에 하나뿐인) 카드 가운데 목표 컬러도 3성도 아닌 것을 바꿈 */
export function mullPick(s, seat) {
  const hand = s.hands[seat], goal = s.goals && s.goals[seat], cnt = {};
  for (const id of hand) cnt[s.cards[id].s] = (cnt[s.cards[id].s] || 0) + 1;
  return hand.filter((id) => { const c = s.cards[id]; return cnt[c.s] === 1 && c.s !== goal && c.r < 3; });
}
/* 시간이 지났을 때 그 단계를 대신 끝냄: 시작 교체 = 안 정한 사람은 그대로 · 고르기 = drawPick · 행동 = 간단한 수(k장 모이면 붙이기) + 고르기까지 */
export function autoStep(s, rng = Math.random, k = 2) {
  if (s.phase === 'mull') { let did = false; s.mull.forEach((d, i) => { if (!d) { mulligan(s, i, [], true); did = true; } }); return did; }
  if (s.phase === 'draw' && s.draw) return choose(s, s.draw.seat, drawPick(s, s.draw.seat, s.draw.opts), true).ok;
  if (s.phase !== 'play') return false;
  const seat = current(s), mv = simpleMove(s, seat, rng, k);
  return !!mv && act(s, seat, Object.assign({}, mv, { auto: true })).ok;
}

/* 친구 방에서 나감(기권): 그 좌석은 표시만 남고 남은 차례는 AI가 대신. 사람이 한 명만 남으면 그 사람의 기권승 */
export function leave(s, seat) {
  if ((s.phase !== 'play' && s.phase !== 'draw' && s.phase !== 'mull') || !s.seats[seat] || s.seats[seat].left) return false;
  s.seats[seat].left = true; s.seats[seat].auto = true;
  if (s.phase === 'mull' && !s.mull[seat]) mulligan(s, seat, [], true);      // 정하던 것은 그대로 두고 넘김
  if (s.phase === 'draw' && s.draw && s.draw.seat === seat) choose(s, seat, drawPick(s, seat, s.draw.opts), true);
  const humans = s.seats.filter((x) => !x.ai && !x.left).length;
  if (humans <= 1 && !s.seats.some((x) => x.ai)) finish(s, 'forfeit');
  return true;
}

/* ── AI ──
   simpleMove: k장이 모일 때까지 모았다가 붙임 (끝이 가까우면 있는 대로) — 쉬운 상대 · 끝까지 두어 보기의 기본 수
   botMove: 자기 손패와 공개된 것만 보고, 가려진 카드를 여러 가지로 가정해 끝까지 두어 본 뒤 가장 많이 이기는 수 (남의 손패·덱 순서는 보지 않음) */
export function simpleMove(s, seat, rng = Math.random, k = 3, aware = true) {      // aware=false: 목표 장면·마지막 턴 감점을 모르는 쉬운 상대
  const hand = s.hands[seat], by = {};
  for (const id of hand) (by[s.cards[id].s] = by[s.cards[id].s] || []).push(id);
  const left = TURNS - turnsDone(s, seat), gs = aware && s.goals && s.goals[seat];      // 이번 턴을 포함해 남은 내 턴 · 내 목표 장면(있으면 조금 더 끌림)
  let best = null, take = null;
  for (const t of s.shelf) {
    const c = s.cards[t], g = by[c.s], gb = c.s === gs ? 4 : 0;
    if (g) { const v = (g.length + 1) * 10 + c.r + gb; if (!best || v > best.v) best = { v, size: g.length + 1, shelf: t, hand: g }; }
    const tv = (g ? g.length : 0) * 10 + c.r + gb + rng() * 0.5; if (!take || tv > take.v) take = { v: tv, shelf: t };
  }
  if (best && (best.size >= k || left <= 2)) return { kind: 'meld', shelf: best.shelf, hand: best.hand.slice() };
  if ((left > 1 || !aware) && hand.length < HAND_MAX && take) return { kind: 'take', shelf: take.shelf };      // 마지막 턴에는 가져오지 않음 (손에 남으면 감점)
  if (best) return { kind: 'meld', shelf: best.shelf, hand: best.hand.slice() };
  if (!hand.length || !s.shelf.length) return null;
  let junk = hand[0], jv = 1e9;      // 정리: 혼자뿐인 장면의 별 낮은 사진
  for (const id of hand) { const c = s.cards[id], v = by[c.s].length * 10 + c.r; if (v < jv) { jv = v; junk = id; } }
  return { kind: 'tidy', hand: [junk], shelf: s.shelf[Math.floor(rng() * s.shelf.length)] };
}
const simCopy = (s) => ({ sim: true, v: s.v, n: s.n, cards: s.cards, seats: s.seats, goals: s.goals ? s.goals.slice() : s.goals, decks: s.decks.map((x) => x.slice()), hands: s.hands.map((x) => x.slice()), pool: s.pool.slice(), shelf: s.shelf.slice(), discard: [],
  albums: s.albums.map((x) => x.slice()), scores: s.scores.slice(), known: s.known.map((x) => x.slice()), first: s.first, turn: s.turn, phase: s.phase, mull: null, draw: null, seq: 0, result: null });
function imagine(s, me, rng) {      // 내가 모르는 것(남의 가려진 손패 · 모든 덱 순서)을 가능한 한 가지로 정함 — 남이 진열대에서 가져간 사진은 알고 있음
  const d = simCopy(s);
  d.pool = d.pool.length ? [d.pool[0]].concat(shuffle(d.pool.slice(1), rng)) : [];      // 맨 위 1장은 보이는 사진 · 나머지 순서는 모름
  d.decks[me] = shuffle(d.decks[me], rng);
  if (d.goals && d.goals[me]) { const other = shuffle(SCENES.filter((x) => x !== d.goals[me]), rng); let q = 0; d.goals = d.goals.map((g, i) => (i === me ? g : other[q++ % other.length])); }      // 남의 목표는 모름 — 내 것과 다른 장면으로 가정
  for (let i = 0; i < d.n; i++) if (i !== me) {
    const kn = d.hands[i].filter((id) => d.known[i].includes(id)), hidden = d.hands[i].filter((id) => !d.known[i].includes(id));
    const all = shuffle(hidden.concat(d.decks[i]), rng);
    d.hands[i] = kn.concat(all.slice(0, hidden.length)); d.decks[i] = all.slice(hidden.length);
  }
  return d;
}
export function botMove(s, seat, rng = Math.random, opts = {}) {
  if (s.phase !== 'play' || current(s) !== seat) return null;
  const K = opts.k == null ? 8 : opts.k, o = options(s, seat), hand = s.hands[seat];
  if (opts.easy || K <= 0) return simpleMove(s, seat, rng, opts.easy ? 2 : 3, !opts.easy);
  const cand = o.melds.map((m) => ({ kind: 'meld', shelf: m.shelf, hand: m.hand.slice() })).concat(o.takes.map((t) => ({ kind: 'take', shelf: t.shelf })));
  if (o.tidy) {      // 정리 후보: 가장 덜 아까운 손패 + 진열대 카드마다
    const cnt = {}; for (const id of hand) cnt[s.cards[id].s] = (cnt[s.cards[id].s] || 0) + 1;
    let junk = hand[0], jv = 1e9; for (const id of hand) { const c = s.cards[id], v = cnt[c.s] * 10 + c.r; if (v < jv) { jv = v; junk = id; } }
    for (const t of s.shelf) cand.push({ kind: 'tidy', hand: [junk], shelf: t });
  }
  if (!cand.length) return null;
  if (cand.length === 1) return cand[0];
  const tot = cand.map(() => 0);
  for (let k = 0; k < K; k++) {
    const d0 = imagine(s, seat, rng);
    for (let i = 0; i < cand.length; i++) {
      const d = simCopy(d0);
      act(d, seat, cand[i]);
      let guard = 0;
      while (d.phase === 'play' && guard++ < d.n * TURNS) { const c = current(d), mv = simpleMove(d, c, rng, 3); if (!mv || !act(d, c, mv).ok) break; }      // 끝까지 (4인 20턴 = 80수 — 예전 한도 64로는 초반에 끝까지 못 봄)
      if (d.phase === 'play') finish(d, 'normal');
      const sc = d.result.scores, top = Math.max(...sc), w = sc.filter((x) => x === top).length, rest = Math.max(...sc.filter((_, j) => j !== seat));
      tot[i] += (sc[seat] === top ? 1 / w : 0) + 0.02 * (sc[seat] - rest);
    }
  }
  let b = 0; for (let i = 1; i < cand.length; i++) if (tot[i] > tot[b] + 1e-9) b = i;
  return cand[b];
}

/* 공용 덱에 남은 사진: 장면마다 [1성, 2성, 3성] 장수. 공용 덱 구성은 정해져 있고 나온 사진은 모두 진열대를 거치므로, 누구나 세면 알 수 있는 정보 (순서는 모름) */
export function poolLeft(s) {
  const out = {}; for (const sc of SCENES) out[sc] = [0, 0, 0];
  for (const id of s.pool) { const c = s.cards[id]; out[c.s][c.r - 1]++; }
  return out;
}
/* 한 좌석이 볼 수 있는 것만: 공개 상태(진열대·앨범·버림 더미·점수·장수·진열대에서 가져간 사진) + 내 손패·내 비밀 목표. 남의 가려진 손패·덱·목표는 보이지 않음 (목표는 끝나야 result.goals로 공개) · 공용 덱은 장수·종류별 남은 장수·맨 위 1장 */
export function viewFor(s, seat) {
  const card = (id) => (id ? Object.assign({ id }, s.cards[id]) : null);
  const ev = (e) => ({ n: e.n, t: e.t, seat: e.seat, kind: e.kind, hand: e.hand.map(card), shelf: card(e.shelf), pts: e.pts, add: card(e.add), drew: e.drew ? (e.seat === seat ? card(e.drew) : true) : null, auto: !!e.auto });
  return {
    v: s.v, gid: s.gid, n: s.n, me: seat, first: s.first, turn: s.turn, seq: s.seq || 0, turns: TURNS, cur: s.phase === 'play' || s.phase === 'draw' ? current(s) : -1, phase: s.phase,
    mull: s.phase === 'mull' && s.mull ? s.mull.map(Boolean) : null,      // 시작 교체: 누가 끝냈는지만 (무엇을·몇 장 바꿨는지는 안 보임)
    draw: s.phase === 'draw' && s.draw ? { seat: s.draw.seat, opts: seat === s.draw.seat ? s.draw.opts.map(card) : null } : null,      // 고르는 두 장은 그 사람만 봄
    seats: s.seats.map((x, i) => ({ name: x.name, pet: x.pet, ai: x.ai, left: x.left, auto: x.auto, score: s.scores[i], hand: s.hands[i].length, deck: s.decks[i].length,
      known: s.known[i].map(card), album: s.albums[i].map((g) => ({ cards: g.cards.map(card), pts: g.pts })) })),
    shelf: s.shelf.map(card), pool: s.pool.length, next: s.pool.length ? card(s.pool[0]) : null, poolLeft: poolLeft(s), goal: seat >= 0 && s.goals ? s.goals[seat] || null : null, discard: { count: s.discard.length, top: s.discard.slice(-2).map(card) },
    hand: seat >= 0 && s.hands[seat] ? s.hands[seat].map(card) : [],
    last: s.last ? ev(s.last) : null, log: (s.log || []).map(ev),
    result: s.result,
  };
}

/* 카드 보존 검사: 매치 ID로 서로 다른 카드는 한 곳에만 · 전체 = 인원×24 + 공용 덱 (고르는 중인 두 장은 아직 덱에 있음) */
export function audit(s) {
  const seen = new Map();
  const put = (id, where) => { if (seen.has(id)) throw new Error('card twice: ' + id + ' ' + seen.get(id) + '/' + where); if (!s.cards[id]) throw new Error('unknown card ' + id); seen.set(id, where); };
  s.decks.forEach((d, i) => d.forEach((id) => put(id, 'deck' + i))); s.hands.forEach((h, i) => h.forEach((id) => put(id, 'hand' + i)));
  s.pool.forEach((id) => put(id, 'pool')); s.shelf.forEach((id) => put(id, 'shelf')); s.discard.forEach((id) => put(id, 'discard'));
  s.albums.forEach((al, i) => al.forEach((g) => g.cards.forEach((id) => put(id, 'album' + i))));
  s.known.forEach((kn, i) => kn.forEach((id) => { if (!s.hands[i].includes(id)) throw new Error('known card not in hand ' + id); }));
  if (s.phase === 'draw') { if (!s.draw || s.draw.opts.length !== 2 || s.draw.opts.some((id, i) => s.decks[s.draw.seat][i] !== id)) throw new Error('draw options are not the top of the deck'); }
  else if (s.draw) throw new Error('stale draw');
  const total = Object.keys(s.cards).length;
  if (seen.size !== total) throw new Error('card lost: ' + seen.size + '/' + total);
  return total;
}
