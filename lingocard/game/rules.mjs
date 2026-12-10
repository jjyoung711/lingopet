// 링고 카드 한판 — 규칙 엔진 (순수 함수 · 게임 화면 · 튜토리얼 · 서버(supabase/functions/lingocard)가 같은 파일을 씀)
// 규칙 v2 (2~4인): 같은 장면 짝 +1 · 별 합 4 +1 · 내 앨범 첫 장면 +1 · 각자 6턴 · 진열대 4장
//   · 매치용 카드 ID(p0-03, c17 …)는 섞은 뒤에 붙임 → ID만 보고는 무슨 카드인지 알 수 없음. 포토카드 정의 ID(m)·소장 번호(own)와는 따로
export const RULES = 2;
export const SCENES = ['snack', 'bath', 'nap', 'play'];
export const SCENE_KO = { snack: '간식', bath: '목욕', nap: '낮잠', play: '놀이' };
export const STARS = [1, 2, 2, 3];      // 장면마다 1성 1장 · 2성 2장 · 3성 1장 → 16장
export const TURNS = 6, HAND = 3, SHELF = 4;

/* 포토카드 시리즈 LP01 정의 (build/pc/photocards.js와 같은 순서 — 그림 파일 번호 = 순서 + 1) */
export const TIERS = {
  1: ['hello', 'dream', 'bubble', 'snack', 'towel', 'smile', 'curious', 'win', 'muscle', 'jump', 'love', 'walk'],
  2: ['water', 'bed', 'bowl', 'swing', 'pool', 'sand', 'slide', 'trampoline', 'toybox', 'hideout', 'tug', 'corner'],
  3: ['starship', 'moonbase', 'saturn', 'rose-palace', 'crystal-ballroom', 'lantern-garden', 'brick-castle', 'brick-playground', 'brick-fair', 'versailles', 'royal-fountains', 'palace-knight'],
};
export const TITLES = { hello: '안녕!', dream: '좋은 꿈', bubble: '얌전히 앉기', snack: '조용히 생각하기', towel: '기지개', smile: '활짝 웃기', curious: '고개 갸웃', win: '앞발 들기', muscle: '놀 준비', jump: '깡충 뛰기', love: '눈 깜빡', walk: '사뿐사뿐',
  water: '물 마시기', bed: '침대에서 낮잠', bowl: '밥그릇에서 먹기', swing: '마당 그네', pool: '마당에서 물장구', sand: '모래 파기', slide: '미끄럼틀 타기', trampoline: '트램펄린 점프', toybox: '장난감 상자와 삑삑이', hideout: '집에서 빼꼼', tug: '터그 장난감 놀이', corner: '좋아하는 자리',
  starship: '별빛 우주선 선장', moonbase: '달 기지 탐험가', saturn: '토성의 우주 항구', 'rose-palace': '장미 궁전의 공주', 'crystal-ballroom': '수정 궁전 무도회', 'lantern-garden': '등불 정원의 초대', 'brick-castle': '블록 성의 근위병', 'brick-playground': '하늘 블록 놀이터', 'brick-fair': '블록 놀이공원', versailles: '베르사유의 거울의 방', 'royal-fountains': '베르사유의 분수 정원', 'palace-knight': '바로크 궁전의 기사' };
export const BREEDS = ['maltese', 'pom', 'golden', 'shihtzu', 'greyhound', 'yorkie', 'jrt', 'chihuahua', 'white_poodle', 'korshort', 'ragdoll', 'siamese', 'british', 'lop', 'minirex', 'hamster', 'djungarian', 'giraffe', 'sloth', 'capybara', 'panda', 'red_panda'];

/* 확인된 '정의 ID + 별' → 장면 (그림·제목으로 확인한 것만). 여기 없는 소장 카드는 덱에 끼우지 않음 → 같은 칸은 무료 카드.
   1성에는 간식·목욕 그림이 없고, 3성은 놀이(블록 놀이터·놀이공원)·목욕(분수 정원)만 확인됨 */
export const SCENE_OF = {
  1: { dream: 'nap', muscle: 'play', jump: 'play', walk: 'play' },
  2: { bowl: 'snack', water: 'snack', pool: 'bath', bed: 'nap', swing: 'play', sand: 'play', slide: 'play', trampoline: 'play', toybox: 'play', tug: 'play' },
  3: { 'royal-fountains': 'bath', 'brick-playground': 'play', 'brick-fair': 'play' },
};
/* 무료 기본 카드 16장의 그림 (STARS 순서: 1성 · 2성 · 2성 · 3성) — 맞는 그림이 없는 칸(1성 간식·목욕, 3성 간식·낮잠)은 임시 그림 + 장면 배지 */
export const FREE = {
  snack: ['snack', 'bowl', 'water', 'rose-palace'],
  bath: ['bubble', 'pool', 'pool', 'royal-fountains'],
  nap: ['dream', 'bed', 'bed', 'lantern-garden'],
  play: ['muscle', 'slide', 'swing', 'brick-playground'],
};
export const sceneOfCard = (m, r) => (SCENE_OF[r] && Object.prototype.hasOwnProperty.call(SCENE_OF[r], m) ? SCENE_OF[r][m] : null);
export const artNo = (m, r) => { const i = (TIERS[r] || []).indexOf(m); return i < 0 ? 1 : i + 1; };
export const okBreed = (b) => (BREEDS.includes(b) ? b : 'maltese');
const rarityOf = (c) => (c && (c.rarity === 2 || c.rarity === 3) ? c.rarity : 1);

export function shuffle(list, rng = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* 무료 카드만으로 된 개인 덱 16장 (그 사람 펫 그림) */
export function freeDeck(breed) {
  const b = okBreed(breed), out = [];
  for (const s of SCENES) STARS.forEach((r, i) => out.push({ s, r, m: FREE[s][i], b, st: 'adult' }));
  return out;
}
/* 소장 포토카드를 '장면 + 별'이 같은 칸에 끼움 — 정의에 있는 ID·별 · 확인된 장면 · 한 장은 한 칸에만 (최근 카드 먼저). 나머지 칸은 무료 카드 */
export function ownedDeck(breed, owned) {
  const deck = freeDeck(breed), used = new Set(), seen = new Set();
  const list = (Array.isArray(owned) ? owned : []).filter((c) => {
    if (!c || !Number.isInteger(c.n) || c.n < 1 || seen.has(c.n) || typeof c.m !== 'string' || !BREEDS.includes(c.breed)) return false;
    if (!sceneOfCard(c.m, rarityOf(c))) return false;
    seen.add(c.n); return true;
  }).sort((x, y) => y.n - x.n);
  deck.forEach((slot, i) => {
    const c = list.find((x) => !used.has(x.n) && rarityOf(x) === slot.r && sceneOfCard(x.m, slot.r) === slot.s);
    if (c) { used.add(c.n); deck[i] = { s: slot.s, r: slot.r, m: c.m, b: c.breed, st: c.st === 'baby' ? 'baby' : 'adult', own: c.n }; }
  });
  return deck;
}
/* 공용 덱: 2인 16장(1세트) · 3·4인 32장(2세트). 그림의 펫은 장마다 무작위 */
export function poolDeck(n, rng = Math.random) {
  const out = [];
  for (let k = 0; k < (n === 2 ? 1 : 2); k++) for (const s of SCENES) STARS.forEach((r, i) => out.push({ s, r, m: FREE[s][i], b: BREEDS[Math.floor(rng() * BREEDS.length)], st: r < 3 && rng() < 0.3 ? 'baby' : 'adult' }));      // 아기 그림은 1·2성만
  return out;
}
const composition = (list) => { const c = {}; for (const x of list) { const k = x.s + x.r; c[k] = (c[k] || 0) + 1; } return c; };
function checkDeck(list, sets) {
  if (!Array.isArray(list) || list.length !== 16 * sets) throw new Error('deck size');
  const c = composition(list);
  for (const s of SCENES) if (c[s + 1] !== sets || c[s + 2] !== 2 * sets || c[s + 3] !== sets) throw new Error('deck composition');
}

/* 새 판: 덱마다 따로 섞기 → 각자 손패 3장 → 공용 덱 위에서 4장을 왼쪽부터 진열 → 시작 좌석 무작위 */
export function createMatch({ seats, decks, pool, rng = Math.random, first = null, gid = '' }) {
  const n = seats.length;
  if (n < 2 || n > 4 || decks.length !== n) throw new Error('seats');
  decks.forEach((d) => checkDeck(d, 1)); checkDeck(pool, n === 2 ? 1 : 2);
  const cards = {};
  const mk = (prefix, list) => shuffle(list, rng).map((c, i) => { const id = prefix + String(i).padStart(2, '0'); cards[id] = c; return id; });
  const dk = decks.map((d, i) => mk('p' + i + '-', d));
  const pl = mk('c', pool);
  const hands = dk.map((d) => d.splice(0, HAND));
  const shelf = pl.splice(0, SHELF);
  return { v: RULES, gid: String(gid || ''), n, seats: seats.map((s) => ({ id: s.id || null, name: String(s.name || '친구'), pet: String(s.pet || 'maltese'), ai: !!s.ai, left: false, auto: false })),
    cards, decks: dk, hands, pool: pl, shelf, discard: [], albums: seats.map(() => []), scores: seats.map(() => 0),
    first: Number.isInteger(first) ? ((first % n) + n) % n : Math.floor(rng() * n), turn: 0, phase: 'play', last: null, result: null };
}
/* 정해 둔 카드로 판 만들기 (튜토리얼·시험용 — 섞지 않음). parts = { seats, hands:[[card…]…], shelf:[card…], decks, pool, albums:[[[a,b]…]…] } */
export function buildState(parts) {
  const cards = {}; let k = 0;
  const id = (c, p) => { const i = p + String(k++).padStart(2, '0'); cards[i] = c; return i; };
  const n = parts.seats.length;
  const s = { v: RULES, gid: parts.gid || 'practice', n, seats: parts.seats.map((x) => ({ id: x.id || null, name: x.name || '', pet: x.pet || 'maltese', ai: !!x.ai, left: false, auto: false })), cards,
    hands: parts.hands.map((h, i) => h.map((c) => id(c, 'p' + i + '-'))), shelf: parts.shelf.map((c) => id(c, 'c')),
    decks: (parts.decks || parts.seats.map(() => [])).map((d, i) => d.map((c) => id(c, 'p' + i + '-'))), pool: (parts.pool || []).map((c) => id(c, 'c')),
    discard: [], albums: parts.seats.map(() => []), scores: parts.seats.map(() => 0), first: parts.first || 0, turn: parts.turn || 0, phase: 'play', last: null, result: null };
  (parts.albums || []).forEach((al, i) => al.forEach(([a, b]) => {
    const ia = id(a, 'p' + i + '-'), ib = id(b, 'c'), sc = pairScore(s, i, ia, ib);
    s.albums[i].push({ a: ia, b: ib, pts: sc.total, bonus: { pair: sc.pair, star: sc.star, first: sc.first } }); s.scores[i] += sc.total;
  }));
  return s;
}

export const current = (s) => (s.first + s.turn) % s.n;
/* 그 좌석이 끝낸 턴 수 · 지금(또는 다음) 턴 번호 1~6 */
export function turnsDone(s, seat) { const off = ((seat - s.first) % s.n + s.n) % s.n; return s.turn > off ? Math.floor((s.turn - off - 1) / s.n) + 1 : 0; }
export const turnNo = (s, seat) => Math.min(TURNS, turnsDone(s, seat) + 1);
export const scenesOf = (s, seat) => { const out = []; for (const p of s.albums[seat]) { const sc = s.cards[p.a].s; if (!out.includes(sc)) out.push(sc); } return out; };

/* 짝 점수: 같은 장면 +1 · 별 합이 정확히 4면 +1 · 이번 판 내 앨범에 처음 붙이는 장면이면 +1. 장면이 다르면 null (짝이 아님) */
export function pairScore(s, seat, handId, shelfId) {
  const a = s.cards[handId], b = s.cards[shelfId];
  if (!a || !b || a.s !== b.s) return null;
  const star = a.r + b.r === 4 ? 1 : 0, first = s.albums[seat].some((p) => s.cards[p.a].s === a.s) ? 0 : 1;
  return { pair: 1, star, first, total: 1 + star + first };
}
/* 지금 할 수 있는 행동: 짝(손패 × 같은 장면 진열 카드) + 정리(손패 아무 장 + 진열대 맨 왼쪽) */
export function options(s, seat) {
  const pairs = [], tidy = [];
  if (s.phase !== 'play' || current(s) !== seat) return { pairs, tidy };
  for (const h of s.hands[seat]) {
    for (const t of s.shelf) { const sc = pairScore(s, seat, h, t); if (sc) pairs.push({ kind: 'pair', hand: h, shelf: t, pts: sc.total, bonus: sc }); }
    if (s.shelf.length) tidy.push({ kind: 'tidy', hand: h, shelf: s.shelf[0] });
  }
  return { pairs, tidy };
}

/* 순위: 나간 좌석은 우승 자격 없음 · 2인 동점 = 무승부 · 3·4인 최고점 동점 = 그 사람들만 공동 1위 (튜토리얼도 이 함수를 씀) */
export function standings(scores, left = [], n = scores.length) {
  const ok = scores.map((_, i) => !left[i]);
  const top = Math.max(-1, ...scores.filter((_, i) => ok[i]));
  const winners = scores.map((v, i) => (ok[i] && v === top ? i : -1)).filter((i) => i >= 0);
  return { winners, tie: winners.length > 1 ? (n === 2 ? 'draw' : 'joint') : null };
}
function finish(s, ending) {
  let r;
  if (ending === 'forfeit') r = { winners: s.seats.map((x, i) => (!x.left && !x.ai ? i : -1)).filter((i) => i >= 0).slice(0, 1), tie: null };
  else r = standings(s.scores, s.seats.map((x) => x.left), s.n);
  s.phase = 'over'; s.result = { ending, scores: s.scores.slice(), winners: r.winners, tie: r.tie };
}

/* 한 턴 확정: 두 카드 이동 · 득점 · 진열대 보충(왼쪽으로 당기고 새 카드는 맨 오른쪽) · 내 덱에서 한 장 · 턴 증가 — 마지막 턴에도 보충까지 한 뒤 끝 */
export function act(s, seat, a) {
  if (s.phase !== 'play') return { ok: false, why: 'over' };
  if (current(s) !== seat) return { ok: false, why: 'turn' };
  const hand = s.hands[seat], hi = hand.indexOf(a && a.hand);
  if (hi < 0) return { ok: false, why: 'hand' };
  let ti, pts = 0, bonus = null;
  if (a.kind === 'pair') {
    ti = s.shelf.indexOf(a.shelf);
    if (ti < 0) return { ok: false, why: 'shelf' };
    const sc = pairScore(s, seat, a.hand, a.shelf);
    if (!sc) return { ok: false, why: 'scene' };
    pts = sc.total; bonus = { pair: sc.pair, star: sc.star, first: sc.first };
  } else if (a.kind === 'tidy') {
    if (!s.shelf.length) return { ok: false, why: 'shelf' };
    ti = 0;
  } else return { ok: false, why: 'kind' };
  const h = hand.splice(hi, 1)[0], t = s.shelf.splice(ti, 1)[0];
  if (a.kind === 'pair') { s.albums[seat].push({ a: h, b: t, pts, bonus }); s.scores[seat] += pts; }
  else s.discard.push(h, t);
  const add = s.pool.length ? s.pool.shift() : null; if (add) s.shelf.push(add);
  const drew = s.decks[seat].length ? s.decks[seat].shift() : null; if (drew) hand.push(drew);
  s.turn += 1;
  s.last = { n: s.turn, seat, kind: a.kind, hand: h, shelf: t, pts, bonus, add, drew, auto: !!a.auto };
  s.log = (s.log || []).concat([s.last]).slice(-12);      // 화면이 차례대로 보여 줄 최근 턴들 (AI·대신 둔 턴이 이어져도)
  if (s.turn >= s.n * TURNS) finish(s, 'normal');
  return { ok: true, event: s.last };
}

/* 친구 방에서 나감(기권): 그 좌석은 표시만 남고 남은 차례는 AI가 대신. 사람이 한 명만 남으면 그 사람의 기권승 */
export function leave(s, seat) {
  if (s.phase !== 'play' || !s.seats[seat] || s.seats[seat].left) return false;
  s.seats[seat].left = true; s.seats[seat].auto = true;
  const humans = s.seats.filter((x) => !x.ai && !x.left).length;
  if (humans <= 1 && !s.seats.some((x) => x.ai)) finish(s, 'forfeit');
  return true;
}

/* AI: 예상 점수가 가장 높은 짝(같으면 그중 무작위) · 쉬움이면 가능한 짝 중 무작위 · 짝이 없으면 손패를 골라 정리 */
export function botMove(s, seat, rng = Math.random, easy = false) {
  const { pairs, tidy } = options(s, seat);
  if (pairs.length) {
    const top = easy ? pairs : pairs.filter((p) => p.pts === Math.max(...pairs.map((x) => x.pts)));
    const p = top[Math.floor(rng() * top.length)];
    return { kind: 'pair', hand: p.hand, shelf: p.shelf };
  }
  if (!tidy.length) return null;
  const have = scenesOf(s, seat);
  const keep = (id) => { const c = s.cards[id]; return (have.includes(c.s) ? 0 : 2) + (c.r === 2 ? 1 : 0); };      // 첫 장면 보너스가 남은 장면 · 2성(별 합 4가 쉬움)은 아낌
  const low = Math.min(...tidy.map((t) => keep(t.hand))), pick = tidy.filter((t) => keep(t.hand) === low);
  return { kind: 'tidy', hand: pick[Math.floor(rng() * pick.length)].hand };
}

/* 한 좌석이 볼 수 있는 것만: 공개 상태(진열대·앨범·버림 더미·점수·장수) + 내 손패. 남의 손패·덱·공용 덱은 장수만 */
export function viewFor(s, seat) {
  const card = (id) => (id ? Object.assign({ id }, s.cards[id]) : null);
  const L = s.last;
  const ev = (e) => ({ n: e.n, seat: e.seat, kind: e.kind, hand: card(e.hand), shelf: card(e.shelf), pts: e.pts, bonus: e.bonus, add: card(e.add), drew: e.drew ? (e.seat === seat ? card(e.drew) : true) : null, auto: !!e.auto });
  return {
    v: s.v, gid: s.gid, n: s.n, me: seat, first: s.first, turn: s.turn, cur: s.phase === 'play' ? current(s) : -1, phase: s.phase,
    seats: s.seats.map((x, i) => ({ name: x.name, pet: x.pet, ai: x.ai, left: x.left, auto: x.auto, score: s.scores[i], hand: s.hands[i].length, deck: s.decks[i].length,
      album: s.albums[i].map((p) => ({ a: card(p.a), b: card(p.b), pts: p.pts, bonus: p.bonus })) })),
    shelf: s.shelf.map(card), pool: s.pool.length, discard: { count: s.discard.length, top: s.discard.slice(-2).map(card) },
    hand: seat >= 0 && s.hands[seat] ? s.hands[seat].map(card) : [],
    last: L ? ev(L) : null, log: (s.log || []).map(ev),
    result: s.result,
  };
}

/* 카드 보존 검사: 매치 ID로 서로 다른 카드는 한 곳에만 · 전체 48/80/96장 */
export function audit(s) {
  const seen = new Map();
  const put = (id, where) => { if (seen.has(id)) throw new Error('card twice: ' + id + ' ' + seen.get(id) + '/' + where); if (!s.cards[id]) throw new Error('unknown card ' + id); seen.set(id, where); };
  s.decks.forEach((d, i) => d.forEach((id) => put(id, 'deck' + i))); s.hands.forEach((h, i) => h.forEach((id) => put(id, 'hand' + i)));
  s.pool.forEach((id) => put(id, 'pool')); s.shelf.forEach((id) => put(id, 'shelf')); s.discard.forEach((id) => put(id, 'discard'));
  s.albums.forEach((al, i) => al.forEach((p) => { put(p.a, 'album' + i); put(p.b, 'album' + i); }));
  const total = Object.keys(s.cards).length;
  if (seen.size !== total) throw new Error('card lost: ' + seen.size + '/' + total);
  return total;
}
