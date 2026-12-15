// 고스톱 수업 내용 — 7개 장 · 약 60쪽 (쪽마다 예시 4~5개 + "집중!" 한 줄 + 퀴즈)
//   · 쪽 한 개 = { ch 장 번호, title, cap, focus, L 모양 | key 움직이는 쪽, spec }   ([한글, English] 짝으로 적음)
//   · 점수·정산 숫자는 engine.mjs의 score()로 계산해서 넣음 (눈으로 센 값이 아니라 게임과 같은 값)
import { score, TABLE } from './engine.mjs';

const idx = (id) => { const [m, s] = id.split('-').map(Number); return (m - 1) * 4 + (s - 1); };
export const sc = (ids) => score(ids.map(idx)).base;
export const settle = (base, goes = 0, mult = 1) => (base + goes) * mult;

export const CHAPTERS = [
  ['시작하기', 'Start'], ['카드 읽기', 'Read the cards'], ['한 차례', 'One turn'], ['점수', 'Points'],
  ['특별한 일', 'Special moves'], ['고와 스톱', 'Go and Stop'], ['1타 강사 비법', 'Pro tips'],
];
const MONTH = [['송학', 'Pine'], ['매조', 'Plum'], ['벚꽃', 'Cherry'], ['흑싸리', 'Black clover'], ['난초', 'Iris'], ['모란', 'Peony'], ['홍싸리', 'Red clover'], ['공산', 'Moon'], ['국화', 'Chrysanthemum'], ['단풍', 'Maple'], ['오동', 'Paulownia'], ['비', 'Rain']];
const KIND = { G: ['광', 'Bright'], A: ['열끗', 'Animal'], R: ['띠', 'Ribbon'], P: ['피', 'Junk'], D: ['쌍피', 'Double Junk'], C: ['국진', 'Gukjin'] };
const MOTIF = {
  '01-1': ['해와 두루미', 'Sun and crane'], '03-1': ['꽃놀이 장막', 'Blossom curtain'], '08-1': ['보름달과 억새', 'Full moon'], '11-1': ['봉황', 'Phoenix'], '12-1': ['우산 쓴 인물과 개구리', 'Umbrella man and frog'],
  '02-1': ['새', 'Bird'], '04-1': ['두견새', 'Cuckoo'], '05-1': ['굽은 판자다리', 'Plank bridge'], '06-1': ['나비', 'Butterfly'], '07-1': ['멧돼지', 'Boar'], '08-2': ['기러기', 'Geese'], '10-1': ['기린', 'Giraffe'], '12-2': ['제비', 'Swallow'], '09-1': ['술잔', 'Cup'], '12-4': ['번개와 북', 'Lightning and drum'],
};
const SETNAME = { 1: ['홍단', 'Red Ribbons'], 2: ['홍단', 'Red Ribbons'], 3: ['홍단', 'Red Ribbons'], 4: ['초단', 'Grass Ribbons'], 5: ['초단', 'Grass Ribbons'], 7: ['초단', 'Grass Ribbons'], 6: ['청단', 'Blue Ribbons'], 9: ['청단', 'Blue Ribbons'], 10: ['청단', 'Blue Ribbons'] };

/** 확대 그림 아래 글: "4월 흑싸리 · 열끗 · 고도리" */
export function cardLabel(id, T) {
  const [m, s] = id.split('-').map(Number), r = TABLE[m - 1][s - 1], mn = MONTH[m - 1];
  const kind = (id === '12-1') ? ['비광', 'Rain Bright'] : (id === '12-3') ? ['비띠', 'Rain Ribbon'] : KIND[r];
  const parts = [T(`${m}월 ${mn[0]}`, `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} · ${mn[1]}`), T(kind[0], kind[1])];
  if (r === 'R' && SETNAME[m] && s === 2) parts.push(T(SETNAME[m][0], SETNAME[m][1]));
  if (id === '02-1' || id === '04-1' || id === '08-2') parts.push(T('고도리', 'Godori'));
  if (MOTIF[id] && r !== 'D') parts.push(T(MOTIF[id][0], MOTIF[id][1]));
  return parts.join(' · ');
}

export function makePages(E) {
  const { T, I } = E;
  const X = (ko, en) => 'tx:' + T(ko, en);                  // 글자 알약
  const P = (n) => 'pt:' + T(`${n}점`, `${n} pts`);          // 점수 알약
  const mm = (m) => T(`${m}월`, ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]);
  const mn = (m) => T(`${m}월 · ${MONTH[m - 1][0]}`, `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} · ${MONTH[m - 1][1]}`);
  const ok = (ko, en) => ['ok', ko, en], no = (ko, en) => ['no', ko, en], tip = (ko, en) => ['tip', ko, en], pts = (n) => ['pt', `${n}점`, `${n} pts`];
  const pg = (ch, title, cap, focus, L, spec) => ({ ch, title, cap, focus, L, spec });
  const cu = (ch, key, title, cap, focus) => ({ ch, key, title, cap, focus });
  const out = [];
  const add = (...a) => out.push(...a);

  /* 숫자 퀴즈: 보기는 정답 둘레의 서로 다른 숫자 넷 */
  const numOpts = (v, unit) => {
    const set = new Set([v]); for (const d of [1, -1, 2, 3, -2, 4]) { if (set.size >= 4) break; if (v + d >= 0) set.add(v + d); }
    const a = [...set].sort((x, y) => x - y);
    return { opts: a.map((n) => unit === 'x' ? [`${n}점`, `${n} pts`] : [`${n}점`, `${n} pts`]), ans: a.indexOf(v) };
  };
  const why = (ids) => {
    const r = score(ids.map(idx)), bits = [];
    if (r.gwang_score) bits.push(r.gwang === 3 && ids.includes('12-1') ? ['비광이 있는 3광 = 2점', 'Three Brights with the Rain Bright = 2'] : [`광 ${r.gwang}장 = ${r.gwang_score}점`, `${r.gwang} Brights = ${r.gwang_score}`]);
    if (r.godori) bits.push(['고도리 = +5점', 'Godori = +5']);
    if (r.animal > 4) bits.push([`열끗 ${r.animal}장 = ${r.animal - 4}점`, `${r.animal} Animals = ${r.animal - 4}`]);
    if (r.ribbon > 4) bits.push([`띠 ${r.ribbon}장 = ${r.ribbon - 4}점`, `${r.ribbon} Ribbons = ${r.ribbon - 4}`]);
    if (r.ribbon_sets) bits.push([`세트 = +${r.ribbon_sets}점`, `Set bonus = +${r.ribbon_sets}`]);
    if (r.pi > 9) bits.push([`피 ${r.pi}장분 = ${r.pi - 9}점`, `${r.pi} Junk = ${r.pi - 9}`]);
    else if (r.pi) bits.push([`피 ${r.pi}장분은 아직 0점 (10장분부터)`, `${r.pi} Junk is 0 so far (10 needed)`]);
    if (!bits.length) bits.push(['점수가 나는 묶음이 없어요', 'Nothing here scores yet']);
    return [bits.map((b) => b[0]).join(' + ') + ` → ${r.base}점`, bits.map((b) => b[1]).join(' + ') + ` → ${r.base}`];
  };
  const numQ = (ids, promptKo, promptEn) => { const v = sc(ids), o = numOpts(v); return { prompt: [promptKo, promptEn], show: ids, opts: o.opts, ans: o.ans, why: why(ids) }; };

  /* ───────── 1장 시작하기 ───────── */
  add(
    pg(0, ['오늘의 수업', 'Today’s lesson'], ['하나씩 따라오면 끝까지 갈 수 있어요', 'Follow one step at a time'], ['이기는 길: 카드 모으기 → 7점 → 스톱!', 'To win: collect cards → 7 pts → Stop!'], 'flow', { steps: [
      { ic: '1', ch: 1, t: ['카드 읽기', 'Read the cards'], s: ['48장의 그림·달·종류', '48 cards: flower, month, kind'] },
      { ic: '2', ch: 2, t: ['한 차례 하기', 'Play one turn'], s: ['내고 · 뒤집고 · 가져오기', 'Play, flip, capture'] },
      { ic: '3', ch: 3, t: ['점수 만들기', 'Make points'], s: ['광 · 열끗 · 띠 · 피', 'Bright, Animal, Ribbon, Junk'] },
      { ic: '4', ch: 4, t: ['특별한 일', 'Special moves'], s: ['쪽 · 따닥 · 뻑 · 싹쓸이 · 폭탄', 'Jjok, Ttadak, Ppeok, Sweep, Bomb'] },
      { ic: '5', ch: 5, t: ['고와 스톱', 'Go and Stop'], s: ['7점이 되면 고를 할까? 스톱할까?', 'At 7 pts: Go or Stop?'] },
      { ic: '6', ch: 6, t: ['1타 강사 비법', 'Pro tips'], s: ['이기는 요령 모음', 'How to win more'] },
    ], delay: 450 }),
    cu(0, 'goal', ['이 게임의 목적', 'The goal'], ['카드를 모아 점수를 만들고, 점수가 더 높으면 이겨요', 'Collect cards for points. More points wins'], ['끝까지 기억할 한 가지: 점수 = 모은 카드', 'Remember this: points = captured cards']),
  );

  /* ───────── 2장 카드 읽기 ───────── */
  const monthGrid = (a, b) => ({ cols: 3, max: 84, delay: 260, items: Array.from({ length: b - a + 1 }, (_, i) => { const m = a + i; return { c: m === 12 ? '12-3' : `${m}-3`, cap: [`${m}월`, mm(m)], sub: [MONTH[m - 1][0], MONTH[m - 1][1]] }; }) });
  add(
    pg(1, ['1월 ~ 6월', 'January – June'], ['달마다 꽃이 하나씩 있어요', 'Each month has its own flower'], ['꽃 그림을 보면 몇 월인지 알 수 있어요', 'The flower tells you the month'], 'grid', monthGrid(1, 6)),
    pg(1, ['7월 ~ 12월', 'July – December'], ['한 달에 카드가 4장씩, 12달이면 48장', '4 cards per month × 12 months = 48'], ['카드를 누르면 크게 볼 수 있어요', 'Tap a card to see it big'], 'grid', monthGrid(7, 12)),
    pg(1, ['같은 달 찾기', 'Spot the same month'], ['꽃이 같으면 같은 달이에요 (카드 종류는 달라도!)', 'Same flower = same month (even if the kind differs)'], ['광·열끗·띠·피에 같은 꽃이 들어 있어요', 'Bright, Animal, Ribbon and Junk share the flower'], 'rows', { max: 52, resW: 108, rows: [
      { c: ['3-1', '3-2', '3-3', '3-4'], r: tip('벚꽃 4장', 'Cherry ×4') },
      { c: ['6-1', '6-2', '6-3', '6-4'], r: tip('모란 4장', 'Peony ×4') },
      { c: ['9-1', '9-2', '9-3', '9-4'], r: tip('국화 4장', 'Mums ×4') },
      { c: ['11-1', '11-2', '11-3', '11-4'], r: tip('오동 4장', 'Paulownia ×4') },
      { c: ['12-1', '12-2', '12-3', '12-4'], r: tip('비 4장', 'Rain ×4') },
    ] }),
    cu(1, 'kinds', ['카드는 네 종류', 'Four kinds of cards'], ['칸을 모두 채우면 점수를 받아요', 'Fill the slots to score'], ['광 3장 · 열끗 5장 · 띠 5장 · 피 10장이 첫 점수예요', 'First points: 3 Bright, 5 Animal, 5 Ribbon, 10 Junk']),
    pg(1, ['광 — 5장', 'Bright — 5 cards'], ['반짝이는 카드예요. 5장뿐이라 귀해요', 'Shiny cards. Only 5 exist, so they are precious'], ['광은 점수가 제일 커요', 'Brights are worth the most'], 'grid', { cols: 3, max: 84, delay: 300, items: [
      { c: '1-1', cap: ['1월 광', 'Jan'], sub: ['해와 두루미', 'Sun and crane'] },
      { c: '3-1', cap: ['3월 광', 'Mar'], sub: ['꽃놀이 장막', 'Blossom curtain'] },
      { c: '8-1', cap: ['8월 광', 'Aug'], sub: ['보름달과 억새', 'Full moon'] },
      { c: '11-1', cap: ['11월 광', 'Nov'], sub: ['봉황', 'Phoenix'] },
      { c: '12-1', cap: ['비광', 'Rain Bright'], sub: ['우산 쓴 인물', 'Man with umbrella'], mark: 'bd', badge: ['조심!', 'Careful!'] },
    ] }),
    pg(1, ['열끗 — 동물 카드', 'Animal cards'], ['동물이 그려진 카드 8장 (국진까지 9장)', '8 cards with an animal (9 with Gukjin)'], ['새 세 마리 = 고도리! 보너스 5점', 'Three birds = Godori! +5 bonus'], 'grid', { cols: 3, max: 80, delay: 220, items: [
      { c: '2-1', cap: ['2월', 'Feb'], sub: ['새', 'Bird'], mark: 'bd', badge: ['고도리', 'Godori'] },
      { c: '4-1', cap: ['4월', 'Apr'], sub: ['두견새', 'Cuckoo'], mark: 'bd', badge: ['고도리', 'Godori'] },
      { c: '8-2', cap: ['8월', 'Aug'], sub: ['기러기', 'Geese'], mark: 'bd', badge: ['고도리', 'Godori'] },
      { c: '5-1', cap: ['5월', 'May'], sub: ['판자다리', 'Bridge'] },
      { c: '6-1', cap: ['6월', 'Jun'], sub: ['나비', 'Butterfly'] },
      { c: '7-1', cap: ['7월', 'Jul'], sub: ['멧돼지', 'Boar'] },
      { c: '10-1', cap: ['10월', 'Oct'], sub: ['기린', 'Giraffe'] },
      { c: '12-2', cap: ['12월', 'Dec'], sub: ['제비', 'Swallow'] },
      { c: '9-1', cap: ['국진', 'Gukjin'], sub: ['술잔 · 특별해요', 'Cup · special'], mark: 'rd' },
    ] }),
    pg(1, ['띠 — 홍단 · 초단', 'Ribbons — Red · Grass'], ['리본이 그려진 카드예요. 색깔이 같은 3장이 한 세트!', 'Cards with a ribbon. Same color, 3 = a set!'], ['세트를 모으면 보너스 3점', 'A full set gives +3'], 'grid', { cols: 3, max: 84, delay: 240, items: [
      { c: '1-2', cap: ['1월', 'Jan'], sub: ['홍단', 'Red'], mark: 'rd' }, { c: '2-2', cap: ['2월', 'Feb'], sub: ['홍단', 'Red'], mark: 'rd' }, { c: '3-2', cap: ['3월', 'Mar'], sub: ['홍단', 'Red'], mark: 'rd' },
      { c: '4-2', cap: ['4월', 'Apr'], sub: ['초단', 'Grass'], mark: 'gr' }, { c: '5-2', cap: ['5월', 'May'], sub: ['초단', 'Grass'], mark: 'gr' }, { c: '7-2', cap: ['7월', 'Jul'], sub: ['초단', 'Grass'], mark: 'gr' },
    ] }),
    pg(1, ['띠 — 청단 · 비띠', 'Ribbons — Blue · Rain'], ['띠는 모두 10장이에요', '10 Ribbons in total'], ['12월 비띠는 세트가 없어요. 띠 개수만 세요', 'The Rain Ribbon has no set. It only counts as a Ribbon'], 'grid', { cols: 4, max: 80, delay: 240, items: [
      { c: '6-2', cap: ['6월', 'Jun'], sub: ['청단', 'Blue'], mark: 'bl' }, { c: '9-2', cap: ['9월', 'Sep'], sub: ['청단', 'Blue'], mark: 'bl' }, { c: '10-2', cap: ['10월', 'Oct'], sub: ['청단', 'Blue'], mark: 'bl' },
      { c: '12-3', cap: ['비띠', 'Rain'], sub: ['세트 없음', 'No set'] },
    ] }),
    pg(1, ['피 — 보통 카드', 'Junk — plain cards'], ['가장 많아요. 쌍피는 2장으로 세요', 'Most common. A Double Junk counts as 2'], ['쌍피는 보너스 카드! 11월·12월에 있어요', 'Double Junk is a bonus card, in Nov and Dec'], 'grid', { cols: 3, max: 84, delay: 260, items: [
      { c: '1-3', cap: ['피', 'Junk'], sub: ['1장', '= 1'] }, { c: '5-4', cap: ['피', 'Junk'], sub: ['1장', '= 1'] }, { c: '10-3', cap: ['피', 'Junk'], sub: ['1장', '= 1'] },
      { c: '11-3', cap: ['피', 'Junk'], sub: ['1장', '= 1'] },
      { c: '11-2', cap: ['쌍피', 'Double'], sub: ['2장으로 셈', 'counts as 2'], mark: 'bd' }, { c: '12-4', cap: ['쌍피', 'Double'], sub: ['2장으로 셈', 'counts as 2'], mark: 'bd' },
    ] }),
    pg(1, ['종류를 맞혀 봐요', 'Name the kind'], null, null, 'quiz', { qs: [
      { prompt: ['이 카드는 무슨 종류?', 'What kind is this card?'], show: ['8-1'], opts: [['광', 'Bright'], ['열끗', 'Animal'], ['띠', 'Ribbon'], ['피', 'Junk']], ans: 0, why: ['보름달과 억새 = 광이에요', 'Full moon = a Bright'] },
      { prompt: ['이 카드는 무슨 종류?', 'What kind is this card?'], show: ['6-1'], opts: [['광', 'Bright'], ['열끗', 'Animal'], ['띠', 'Ribbon'], ['피', 'Junk']], ans: 1, why: ['나비가 있어요 = 열끗이에요', 'A butterfly = an Animal'] },
      { prompt: ['이 카드는 무슨 종류?', 'What kind is this card?'], show: ['3-2'], opts: [['광', 'Bright'], ['열끗', 'Animal'], ['띠', 'Ribbon'], ['피', 'Junk']], ans: 2, why: ['붉은 리본 = 띠 (홍단)', 'A red ribbon = Ribbon'] },
      { prompt: ['이 카드는 무슨 종류?', 'What kind is this card?'], show: ['12-4'], opts: [['광', 'Bright'], ['열끗', 'Animal'], ['띠', 'Ribbon'], ['피', 'Junk']], ans: 3, why: ['번개와 북 = 쌍피. 피 중에서도 2장으로 쳐요', 'Lightning and drum = Double Junk, a Junk that counts 2'] },
      { prompt: ['이 카드는 무슨 종류?', 'What kind is this card?'], show: ['11-1'], opts: [['광', 'Bright'], ['열끗', 'Animal'], ['띠', 'Ribbon'], ['피', 'Junk']], ans: 0, why: ['봉황 = 광이에요', 'Phoenix = a Bright'] },
      { prompt: ['이 카드는 무슨 종류?', 'What kind is this card?'], show: ['12-3'], opts: [['광', 'Bright'], ['열끗', 'Animal'], ['띠', 'Ribbon'], ['피', 'Junk']], ans: 2, why: ['비띠도 띠예요 (세트만 없어요)', 'The Rain Ribbon is a Ribbon (just no set)'] },
    ] }),
    pg(1, ['몇 월일까요?', 'Which month?'], null, null, 'quiz', { qs: [
      { prompt: ['이 카드는 몇 월?', 'Which month is this?'], show: ['3-2'], opts: [mn(1), mn(3), mn(6), mn(9)], ans: 1, why: ['벚꽃 = 3월', 'Cherry = March'] },
      { prompt: ['이 카드는 몇 월?', 'Which month is this?'], show: ['6-1'], opts: [mn(2), mn(4), mn(6), mn(10)], ans: 2, why: ['모란(나비) = 6월', 'Peony = June'] },
      { prompt: ['이 카드는 몇 월?', 'Which month is this?'], show: ['9-3'], opts: [mn(9), mn(5), mn(7), mn(11)], ans: 0, why: ['국화 = 9월', 'Chrysanthemum = September'] },
      { prompt: ['이 카드는 몇 월?', 'Which month is this?'], show: ['11-1'], opts: [mn(8), mn(10), mn(12), mn(11)], ans: 3, why: ['오동(봉황) = 11월', 'Paulownia = November'] },
      { prompt: ['이 카드는 몇 월?', 'Which month is this?'], show: ['1-4'], opts: [mn(1), mn(2), mn(4), mn(12)], ans: 0, why: ['소나무 = 1월', 'Pine = January'] },
    ] }),
  );

  /* ───────── 3장 한 차례 ───────── */
  const FL = (m) => `${m}-1`;
  add(
    cu(2, 'seats', ['카드가 이렇게 있어요', 'How the cards sit'], ['내 패 10 · 상대 패 10 · 바닥 8 · 더미 20', 'My 10 · Opponent 10 · Floor 8 · Deck 20'], ['10 + 10 + 8 + 20 = 48장', '10 + 10 + 8 + 20 = 48 cards']),
    pg(2, ['한 차례 = 세 가지', 'One turn = three things'], ['내 차례마다 이 순서로 해요', 'Every turn goes in this order'], ['"한 장 내고, 한 장 뒤집는다" 이게 전부예요', 'Play one, flip one. That is all'], 'flow', { steps: [
      { ic: I.hand, t: ['손에서 한 장 내기', 'Play one card'], s: ['바닥에 낼 카드를 골라요', 'Pick a card from your hand'] },
      { ic: I.flip, t: ['더미에서 한 장 뒤집기', 'Flip one from the deck'], s: ['맨 위 카드를 뒤집어요', 'Turn over the top card'] },
      { ic: I.ok, t: ['같은 달이면 가져오기', 'Capture on a match'], s: ['바닥에 같은 달 카드가 있으면 둘 다 내 거!', 'A same-month card on the floor? Take both'] },
      { ic: I.down, t: ['상대 차례', 'Opponent’s turn'], s: ['똑같이 번갈아 해요', 'Take turns the same way'] },
    ], delay: 600 }),
    cu(2, 'pair', ['같은 꽃이면 짝!', 'Same flower, a pair!'], ['내 카드와 바닥 카드가 같은 꽃이면 둘 다 가져와요', 'Same flower as a floor card? Take both'], ['달이 같은지만 보세요. 종류는 상관없어요', 'Only the month matters, not the kind']),
    pg(2, ['짝이 되는 경우', 'These make a pair'], ['같은 달이면 광·열끗·띠·피 무엇이든 짝이에요', 'Same month = a pair, whatever the kind'], ['달이 같으면 OK, 종류는 달라도 돼요', 'Same month is enough'], 'rows', { legend: 'hand', resW: 116, rows: [
      { c: ['h:3-3', '+', '3-1'], r: ok('벚꽃끼리!', 'Both cherry!') },
      { c: ['h:6-4', '+', '6-2'], r: ok('모란끼리!', 'Both peony!') },
      { c: ['h:9-3', '+', '9-1'], r: ok('국화끼리!', 'Both mums!') },
      { c: ['h:11-3', '+', '11-1'], r: ok('오동끼리!', 'Both paulownia!') },
      { c: ['h:12-3', '+', '12-2'], r: ok('비끼리!', 'Both rain!') },
    ] }),
    pg(2, ['짝이 안 되는 경우', 'These do NOT pair'], ['꽃이 다르면 짝이 아니에요', 'Different flowers never pair'], ['비슷해 보이는 꽃에 속지 마세요', 'Don’t be fooled by similar flowers'], 'rows', { legend: 'hand', resW: 116, rows: [
      { c: ['h:3-3', '+', '6-1'], r: no('벚꽃 ≠ 모란', 'Cherry ≠ peony') },
      { c: ['h:9-3', '+', '10-3'], r: no('국화 ≠ 단풍', 'Mum ≠ maple') },
      { c: ['h:1-3', '+', '2-3'], r: no('소나무 ≠ 매화', 'Pine ≠ plum') },
      { c: ['h:5-3', '+', '7-3'], r: no('난초 ≠ 싸리', 'Iris ≠ clover') },
      { c: ['h:11-3', '+', '12-3'], r: no('오동 ≠ 비', 'Paulownia ≠ rain') },
    ] }),
    pg(2, ['같은 꽃이 여러 장 있으면', 'When the floor has several'], ['2장이면 한 장만 골라요 · 3장이면 4장 모두 가져와요', '2 on the floor: pick one. 3 on the floor: take all 4'], ['2장 중에는 더 비싼 카드를 고르세요', 'Between two, take the better one'], 'rows', { legend: 'hand', resW: 112, rows: [
      { c: ['h:6-4', '+', '6-1', '6-2'], r: tip('한 장만 골라요', 'Pick one') },
      { c: ['h:1-4', '+', '1-1', '1-2'], r: tip('한 장만 골라요', 'Pick one') },
      { c: ['h:8-4', '+', '8-1', '8-2'], r: tip('한 장만 골라요', 'Pick one') },
      { c: ['h:6-4', '+', '6-1', '6-2', '6-3'], r: ok('4장 모두!', 'All 4!') },
      { c: ['h:3-4', '+', '3-1', '3-2', '3-3'], r: ok('4장 모두!', 'All 4!') },
    ] }),
    cu(2, 'drop', ['짝이 없으면', 'No pair?'], ['그 카드는 바닥에 내려놓아요', 'Put that card on the floor'], ['내려놓은 카드는 상대가 가져갈 수도 있어요', 'The opponent may take it later']),
    pg(2, ['내려놓는 경우', 'Putting a card down'], ['바닥에 같은 꽃이 없으면 그냥 내려놔요', 'No same flower on the floor? Just put it down'], ['어떤 카드를 내려놓을지가 중요해요', 'Which card you drop matters'], 'rows', { legend: 'hand', rows: [
      { c: ['h:5-3', '→', '3-2', '8-3', '11-3'], r: tip('바닥에 놓아요', 'Goes down') },
      { c: ['h:9-4', '→', '1-3', '6-4', '12-3'], r: tip('바닥에 놓아요', 'Goes down') },
      { c: ['h:2-3', '→', '4-3', '7-4', '10-3'], r: tip('바닥에 놓아요', 'Goes down') },
      { c: ['h:7-3', '→', '1-4', '3-3', '9-3'], r: tip('바닥에 놓아요', 'Goes down') },
      { c: ['h:12-4', '→', '2-4', '5-3', '8-4'], r: tip('바닥에 놓아요', 'Goes down') },
    ] }),
    cu(2, 'flip', ['한 장 더 뒤집어요', 'Flip one more'], ['더미 맨 위 카드를 뒤집어요. 짝이 있으면 가져가요!', 'Flip the top card. A pair? Take it!'], ['내 카드를 낸 다음에 꼭 한 번 더 뒤집어요', 'Always flip once after you play']),
    pg(2, ['뒤집은 카드는?', 'What the flipped card does'], ['뒤집은 카드도 바닥 카드와 같은 달이면 짝이에요', 'It pairs with a same-month floor card too'], ['짝이 없으면 그 카드는 바닥에 남아요', 'No pair: it stays on the floor'], 'rows', { legend: 'flip', rows: [
      { c: ['f:7-3', '+', '7-1'], r: ok('짝! 가져와요', 'Pair! Take both') },
      { c: ['f:2-2', '+', '2-3'], r: ok('짝! 가져와요', 'Pair! Take both') },
      { c: ['f:10-3', '+', '10-1'], r: ok('짝! 가져와요', 'Pair! Take both') },
      { c: ['f:10-3', '→', '3-2', '8-3'], r: no('짝 없음 → 바닥에', 'No pair, stays') },
      { c: ['f:4-3', '→', '1-3', '9-3'], r: no('짝 없음 → 바닥에', 'No pair, stays') },
    ] }),
    pg(2, ['짝을 찾아 봐요', 'Find the pair'], null, null, 'quiz', { qs: [
      { prompt: ['내 카드와 같은 달을 눌러요', 'Tap the same month'], show: ['h:3-3'], pick: ['9-2', '3-1', '11-3', '5-1'], ans: 1, why: ['3-1도 벚꽃이에요', 'The other cherry card'] },
      { prompt: ['내 카드와 같은 달을 눌러요', 'Tap the same month'], show: ['h:8-3'], pick: ['12-2', '1-4', '6-3', '8-2'], ans: 3, why: ['기러기도 8월 억새예요', 'Geese are also August'] },
      { prompt: ['내 카드와 같은 달을 눌러요', 'Tap the same month'], show: ['h:11-4'], pick: ['11-1', '2-3', '7-4', '4-1'], ans: 0, why: ['봉황도 11월 오동이에요', 'The phoenix is November too'] },
      { prompt: ['내 카드와 같은 달을 눌러요', 'Tap the same month'], show: ['h:6-1'], pick: ['10-2', '9-3', '6-4', '1-2'], ans: 2, why: ['6-4도 모란이에요', 'Also a peony'] },
      { prompt: ['내 카드와 같은 달을 눌러요', 'Tap the same month'], show: ['h:12-3'], pick: ['5-2', '2-4', '9-4', '12-1'], ans: 3, why: ['비광도 12월이에요', 'The Rain Bright is December'] },
    ] }),
    cu(2, 'try', ['직접 해 봐요!', 'Your turn!'], ['초록 테두리 카드와 같은 꽃을 눌러요', 'Tap the card with the same flower'], ['지금까지 배운 걸 한 번 해 봐요', 'Try what you learned']),
  );

  /* ───────── 4장 점수 ───────── */
  add(
    pg(3, ['점수는 이렇게 나요', 'How points work'], ['종류마다 점수가 나는 장수가 달라요', 'Each kind scores at a different count'], ['광 3 · 열끗 5 · 띠 5 · 피 10 — 이 숫자만 외워요', 'Learn these four numbers: 3, 5, 5, 10'], 'facts', { items: [
      { chip: ['광', 'Bright'], cls: 'g', t: ['3장 = 3점 · 4장 = 4점 · 5장 = 15점', '3 = 3 pts · 4 = 4 pts · 5 = 15 pts'] },
      { chip: ['열끗', 'Animal'], cls: 'a', t: ['5장 = 1점 · 한 장 더하면 +1점', '5 = 1 pt · each extra +1'] },
      { chip: ['띠', 'Ribbon'], cls: 'r', t: ['5장 = 1점 · 한 장 더하면 +1점', '5 = 1 pt · each extra +1'] },
      { chip: ['피', 'Junk'], cls: 'p', t: ['10장 = 1점 · 한 장 더하면 +1점', '10 = 1 pt · each extra +1'] },
      { chip: ['보너스', 'Bonus'], cls: 'b', t: ['고도리 +5 · 홍단·초단·청단 각 +3', 'Godori +5 · each ribbon set +3'] },
    ], delay: 520 }),
    pg(3, ['광 점수', 'Scoring Brights'], ['광은 3장부터 점수가 나요', 'Brights score from 3 cards'], ['비광이 끼면 3광이 2점으로 줄어요!', 'With the Rain Bright, 3 Brights = only 2!'], 'rows', { max: 52, resW: 96, rows: [
      { c: ['1-1', '3-1'], r: no('2장 = 0점', '2 = 0 pts') },
      { c: ['1-1', '3-1', '8-1'], r: pts(sc(['1-1', '3-1', '8-1'])) },
      { c: ['1-1', '3-1', '12-1'], r: pts(sc(['1-1', '3-1', '12-1'])) },
      { c: ['1-1', '3-1', '8-1', '11-1'], r: pts(sc(['1-1', '3-1', '8-1', '11-1'])) },
      { c: ['1-1', '3-1', '8-1', '11-1', '12-1'], r: pts(sc(['1-1', '3-1', '8-1', '11-1', '12-1'])) },
    ] }),
    pg(3, ['열끗 점수', 'Scoring Animals'], ['열끗은 5장부터 1점, 한 장마다 +1점', 'Animals score from 5, +1 per extra'], ['새 세 마리(2·4·8월)를 모으면 +5점!', 'The three birds (Feb, Apr, Aug) add +5!'], 'rows', { max: 52, resW: 96, rows: [
      { c: ['st:4:a'], r: no('4장 = 0점', '4 = 0 pts') },
      { c: ['st:5:a'], r: pts(1) },
      { c: ['st:7:a'], r: pts(3) },
      { c: ['2-1', '4-1', '8-2'], r: pts(sc(['2-1', '4-1', '8-2'])) },
      { c: ['2-1', '4-1', '8-2', '+', 'st:2:a'], r: pts(sc(['2-1', '4-1', '8-2', '5-1', '6-1'])) },
    ] }),
    pg(3, ['띠 점수', 'Scoring Ribbons'], ['띠는 5장부터 1점. 세트면 +3점!', 'Ribbons: 5 = 1 pt. A set gives +3'], ['세트는 같은 색깔 3장이에요. 비띠는 세트가 없어요', 'A set = 3 of one color. The Rain Ribbon has none'], 'rows', { max: 52, resW: 96, rows: [
      { c: ['st:4:r'], r: no('4장 = 0점', '4 = 0 pts') },
      { c: ['st:5:r'], r: pts(1) },
      { c: ['1-2', '2-2', '3-2'], r: pts(sc(['1-2', '2-2', '3-2'])) },
      { c: ['6-2', '9-2', '10-2', '+', 'st:2:r'], r: pts(sc(['6-2', '9-2', '10-2', '1-2', '4-2'])) },
      { c: ['1-2', '2-2', '12-3'], r: no('비띠는 세트 아님', 'Not a set') },
    ] }),
    pg(3, ['피 점수', 'Scoring Junk'], ['피는 10장부터 1점. 쌍피는 2장으로 쳐요', 'Junk: 10 = 1 pt. Double Junk counts as 2'], ['쌍피 한 장 = 피 두 장! 세어 볼 때 꼭 기억해요', 'One Double Junk = two Junk. Count it twice'], 'rows', { max: 50, resW: 96, rows: [
      { c: ['st:9:p'], r: no('9장 = 0점', '9 = 0 pts') },
      { c: ['st:10:p'], r: pts(1) },
      { c: ['st:13:p'], r: pts(4) },
      { c: ['11-2', '+', 'st:8:p'], r: pts(sc(['11-2', ...Array.from({ length: 8 }, (_, i) => ['1-3', '1-4', '2-3', '2-4', '3-3', '3-4', '4-3', '4-4'][i])])) },
      { c: ['11-2', '12-4', '+', 'st:7:p'], r: pts(sc(['11-2', '12-4', '1-3', '1-4', '2-3', '2-4', '3-3', '3-4', '4-3'])) },
    ] }),
    pg(3, ['국진은 골라요', 'Gukjin is your choice'], ['9월 술잔 카드는 열끗이나 쌍피 중에서 골라요', 'The 9-month cup card is an Animal or a Double Junk'], ['처음 가져올 때 딱 한 번 고르고, 판이 끝날 때까지 그대로예요', 'You choose once, when you capture it'], 'rows', { max: 52, resW: 112, rows: [
      { c: ['9-1', '+', 'st:4:a'], r: ok('열끗으로 → 5장 = 1점', 'As Animal: 5 = 1 pt') },
      { c: ['9-1', '+', 'st:5:a'], r: ok('열끗으로 → 6장 = 2점', 'As Animal: 6 = 2 pts') },
      { c: ['9-1', '+', 'st:8:p'], r: ok('쌍피로 → 피 10장분 = 1점', 'As Double Junk: 10 = 1 pt') },
      { c: ['9-1', '+', 'st:9:p'], r: ok('쌍피로 → 피 11장분 = 2점', 'As Double Junk: 11 = 2 pts') },
    ] }),
    cu(3, 'bonus', ['세트를 모으면 보너스!', 'Sets give a bonus!'], ['같은 세트 3장을 모으면 점수를 더 줘요', 'Collect a whole set for extra points'], ['홍단·초단·청단은 각 3점, 고도리는 5점', 'Ribbon sets +3 each, Godori +5']),
    pg(3, ['점수를 계산해 봐요', 'Count the points'], ['게임과 똑같은 계산이에요', 'Same math as the real game'], null, 'quiz', { qs: [
      numQ(['1-1', '3-1', '8-1'], '이 카드들은 몇 점?', 'How many points?'),
      numQ(['1-1', '3-1', '12-1'], '이 카드들은 몇 점?', 'How many points?'),
      numQ(['2-1', '4-1', '8-2'], '이 카드들은 몇 점?', 'How many points?'),
      numQ(['1-2', '2-2', '3-2'], '이 카드들은 몇 점?', 'How many points?'),
      numQ(['5-1', '6-1', '7-1', '10-1', '12-2', '8-2'], '이 카드들은 몇 점?', 'How many points?'),
      numQ(['11-2', '12-4', '1-3', '1-4', '2-3', '2-4', '3-3'], '이 카드들은 몇 점? (쌍피는 2장!)', 'How many points? (Double Junk is 2!)'),
    ] }),
  );

  /* ───────── 5장 특별한 일 ───────── */
  add(
    pg(4, ['같은 달 두 장이 나오면', 'Two of the same month'], ['낸 카드와 뒤집은 카드가 같은 달이면 특별한 일이 생겨요', 'Played and flipped card match? Something special!'], ['열쇠는 하나: 처음에 바닥에 몇 장 있었나?', 'The key: how many were on the floor before?'], 'rows', { legend: 'flip', resW: 104, rows: [
      { c: ['h:6-3', 'f:6-4'], r: ok('0장 → 쪽', '0 → Jjok') },
      { c: ['h:6-3', '+', '6-1', 'f:6-4'], r: no('1장 → 뻑', '1 → Ppeok') },
      { c: ['h:6-3', '+', '6-1', '6-2', 'f:6-4'], r: ok('2장 → 따닥', '2 → Ttadak') },
    ], delay: 800 }),
    pg(4, ['쪽', 'Jjok'], ['바닥에 없던 달을 내고, 같은 달을 뒤집으면 쪽!', 'Play a month not on the floor, then flip the same month'], ['2장을 가져오고, 상대 피 1장도 받아요', 'Take 2 cards + 1 Junk from the opponent'], 'rows', { legend: 'flip', resW: 112, rows: [
      { c: ['h:2-3', 'f:2-4'], r: ok('쪽! 2장 + 피 1', 'Jjok! 2 + 1 Junk') },
      { c: ['h:4-3', 'f:4-2'], r: ok('쪽! 2장 + 피 1', 'Jjok! 2 + 1 Junk') },
      { c: ['h:7-4', 'f:7-3'], r: ok('쪽! 2장 + 피 1', 'Jjok! 2 + 1 Junk') },
      { c: ['h:9-3', 'f:9-4'], r: ok('쪽! 2장 + 피 1', 'Jjok! 2 + 1 Junk') },
      { c: ['h:11-3', 'f:11-4'], r: ok('쪽! 2장 + 피 1', 'Jjok! 2 + 1 Junk') },
    ] }),
    pg(4, ['따닥', 'Ttadak'], ['바닥에 같은 달이 2장 있을 때, 내고 뒤집어서 둘 다 같은 달!', 'Floor has 2 of a month; you play and flip the other 2'], ['4장을 모두 가져오고, 상대 피 1장도 받아요', 'Take all 4 + 1 Junk from the opponent'], 'rows', { legend: 'flip', resW: 116, rows: [
      { c: ['h:3-3', '+', '3-1', '3-2', 'f:3-4'], r: ok('따닥! 4장 + 피 1', 'Ttadak! 4 + 1 Junk') },
      { c: ['h:6-3', '+', '6-1', '6-2', 'f:6-4'], r: ok('따닥! 4장 + 피 1', 'Ttadak! 4 + 1 Junk') },
      { c: ['h:8-3', '+', '8-1', '8-2', 'f:8-4'], r: ok('따닥! 4장 + 피 1', 'Ttadak! 4 + 1 Junk') },
      { c: ['h:1-3', '+', '1-1', '1-2', 'f:1-4'], r: ok('따닥! 4장 + 피 1', 'Ttadak! 4 + 1 Junk') },
      { c: ['h:11-3', '+', '11-2', '11-1', 'f:11-4'], r: ok('따닥! 4장 + 피 1', 'Ttadak! 4 + 1 Junk') },
    ] }),
    pg(4, ['뻑', 'Ppeok'], ['바닥에 1장 있을 때, 내고 뒤집은 카드도 같은 달이면 3장이 붙어 버려요', 'Floor has 1; you play and flip the same month: 3 get stuck'], ['3장은 바닥에 남아요. 누가 가져가는지가 중요해요', 'The 3 stay on the floor. Who takes them?'], 'rows', { legend: 'flip', resW: 108, rows: [
      { c: ['h:5-3', '+', '5-1', 'f:5-4'], r: no('뻑! 3장이 남아요', 'Ppeok! 3 stay') },
      { c: ['h:7-3', '+', '7-1', 'f:7-4'], r: no('뻑! 3장이 남아요', 'Ppeok! 3 stay') },
      { c: ['h:9-3', '+', '9-2', 'f:9-4'], r: no('뻑! 3장이 남아요', 'Ppeok! 3 stay') },
      { c: ['h:10-3', '+', '10-2', 'f:10-4'], r: no('뻑! 3장이 남아요', 'Ppeok! 3 stay') },
      { c: ['h:12-3', '+', '12-2', 'f:12-4'], r: no('뻑! 3장이 남아요', 'Ppeok! 3 stay') },
    ] }),
    pg(4, ['뻑 가져오기', 'Taking a Ppeok'], ['남은 같은 달 카드를 낼 때 그 달 4장을 가져와요', 'Play the 4th card of that month to take all 4'], ['상대가 만든 뻑은 피 1장, 내가 만든 뻑(자뻑)은 피 2장을 받아요', 'Opponent’s Ppeok: +1 Junk. Your own: +2 Junk'], 'rows', { legend: 'hand', resW: 112, rows: [
      { c: ['5-1', '5-3', '5-4', '+', 'h:5-2'], r: ok('4장 + 피 1 (상대 뻑)', '4 + 1 Junk (theirs)') },
      { c: ['7-1', '7-3', '7-4', '+', 'h:7-2'], r: ok('4장 + 피 2 (자뻑)', '4 + 2 Junk (yours)') },
      { c: ['9-2', '9-3', '9-4', '+', 'h:9-1'], r: ok('4장 + 피 1 (상대 뻑)', '4 + 1 Junk (theirs)') },
      { c: ['10-2', '10-3', '10-4', '+', 'h:10-1'], r: ok('4장 + 피 2 (자뻑)', '4 + 2 Junk (yours)') },
      { c: ['12-2', '12-3', '12-4', '+', 'h:12-1'], r: ok('4장 + 피 1 (상대 뻑)', '4 + 1 Junk (theirs)') },
    ] }),
    pg(4, ['싹쓸이', 'Sweep'], ['한 차례가 끝났을 때 바닥이 텅 비면 싹쓸이!', 'Floor completely empty after your turn = Sweep'], ['상대 피 1장을 받아요. 바닥에 카드가 남으면 아니에요', '+1 Junk. Any card left on the floor ruins it'], 'rows', { legend: 'flip', resW: 104, max: 46, rows: [
      { c: ['h:7-3', '7-1', '|', 'f:3-3', '3-2'], r: ok('싹쓸이!', 'Sweep!') },
      { c: ['h:1-3', '1-1', '|', 'f:9-2', '9-3'], r: ok('싹쓸이!', 'Sweep!') },
      { c: ['h:4-3', '4-1', '|', 'f:8-3', '8-4'], r: ok('싹쓸이!', 'Sweep!') },
      { c: ['h:7-3', '7-1', '+', '6-2'], r: no('카드가 남았어요', 'A card is left') },
      { c: ['h:7-3', '7-1', '|', 'f:10-3'], r: no('뒤집은 카드가 남았어요', 'Flipped card is left') },
    ] }),
    pg(4, ['흔들기', 'Shake'], ['손에 같은 달 3장이 있고 바닥에 그 달이 없을 때, 처음 낼 때 "흔들기!"', 'Hold 3 of a month, none on the floor: declare Shake'], ['이기면 그 달마다 점수 ×2!', 'If you win, ×2 for each such month!'], 'rows', { legend: 'hand', resW: 88, rows: [
      { c: ['h:3-1', 'h:3-3', 'h:3-4'], r: ok('흔들기!', 'Shake!') },
      { c: ['h:9-2', 'h:9-3', 'h:9-4', '→', '1-3', '2-3'], r: ok('흔들기!', 'Shake!') },
      { c: ['h:6-2', 'h:6-3', 'h:6-4', '+', '6-1'], r: tip('폭탄이에요', 'It’s a Bomb') },
      { c: ['h:3-1', 'h:3-3'], r: no('2장은 안 돼요', 'Only 2: no') },
      { c: ['h:11-2', 'h:11-3', 'h:11-4', '=', 'tx:×2'], r: tip('이기면 ×2', 'Win ×2') },
    ] }),
    pg(4, ['폭탄', 'Bomb'], ['손에 같은 달 3장 + 바닥에 그 달 1장이면 한 번에 4장!', '3 in hand + 1 on the floor = take all 4 at once'], ['4장 + 상대 피 1장. 이기면 ×2. 나중에 뒤집기만 할 수 있어요', '4 cards + 1 Junk. Win = ×2. Later you can flip without playing'], 'rows', { legend: 'hand', resW: 100, rows: [
      { c: ['h:6-2', 'h:6-3', 'h:6-4', '+', '6-1'], r: ok('폭탄! 4장', 'Bomb! 4 cards') },
      { c: ['h:1-2', 'h:1-3', 'h:1-4', '+', '1-1'], r: ok('폭탄! 4장', 'Bomb! 4 cards') },
      { c: ['h:5-2', 'h:5-3', 'h:5-4', '+', '5-1'], r: ok('폭탄! 4장', 'Bomb! 4 cards') },
      { c: ['h:8-2', 'h:8-3', 'h:8-4', '+', '8-1'], r: ok('폭탄! 4장', 'Bomb! 4 cards') },
      { c: ['h:10-2', 'h:10-3', 'h:10-4', '+', '10-1'], r: ok('폭탄! 4장', 'Bomb! 4 cards') },
    ] }),
    pg(4, ['무슨 일일까요?', 'What happened?'], ['쪽 · 따닥 · 뻑 · 싹쓸이 · 흔들기 · 폭탄 중에서 골라요', 'Pick Jjok, Ttadak, Ppeok, Sweep, Shake or Bomb'], null, 'quiz', { qs: [
      { prompt: ['바닥에 4월이 없었어요. 내 카드와 뒤집은 카드가 둘 다 4월!', 'No April on the floor. Played and flipped are both April!'], show: ['h:4-3', 'f:4-4'], opts: [['쪽', 'Jjok'], ['뻑', 'Ppeok'], ['따닥', 'Ttadak'], ['싹쓸이', 'Sweep']], ans: 0, why: ['바닥에 0장이었으니 쪽이에요', '0 on the floor = Jjok'] },
      { prompt: ['바닥에 6월이 2장 있었고, 내 카드와 뒤집은 카드가 6월!', 'Floor had two Junes; played and flipped are June!'], show: ['h:6-3', '6-1', '6-2', 'f:6-4'], opts: [['쪽', 'Jjok'], ['뻑', 'Ppeok'], ['따닥', 'Ttadak'], ['싹쓸이', 'Sweep']], ans: 2, why: ['바닥에 2장이었으니 따닥이에요', '2 on the floor = Ttadak'] },
      { prompt: ['바닥에 7월이 1장 있었고, 내 카드와 뒤집은 카드가 7월!', 'Floor had one July; played and flipped are July!'], show: ['h:7-3', '7-1', 'f:7-4'], opts: [['쪽', 'Jjok'], ['뻑', 'Ppeok'], ['따닥', 'Ttadak'], ['싹쓸이', 'Sweep']], ans: 1, why: ['바닥에 1장이었으니 뻑이에요. 3장이 남아요', '1 on the floor = Ppeok. 3 stay'] },
      { prompt: ['바닥에 카드가 이 두 장뿐이었는데, 둘 다 가져왔어요!', 'These were the only two on the floor and I took both!'], show: ['h:7-3', '7-1', '|', 'f:3-3', '3-2'], opts: [['쪽', 'Jjok'], ['뻑', 'Ppeok'], ['따닥', 'Ttadak'], ['싹쓸이', 'Sweep']], ans: 3, why: ['바닥이 텅 비었으니 싹쓸이예요', 'The floor is empty = Sweep'] },
      { prompt: ['손에 9월 3장, 바닥에는 9월이 없어요. 처음 낼 때 외치는 말은?', 'Three Septembers in hand, none on the floor. What do you call?'], show: ['h:9-2', 'h:9-3', 'h:9-4'], opts: [['흔들기', 'Shake'], ['폭탄', 'Bomb'], ['쪽', 'Jjok'], ['뻑', 'Ppeok']], ans: 0, why: ['바닥에 없으니 흔들기예요', 'None on the floor = Shake'] },
      { prompt: ['손에 6월 3장, 바닥에도 6월이 1장 있어요!', 'Three Junes in hand and one June on the floor!'], show: ['h:6-2', 'h:6-3', 'h:6-4', '+', '6-1'], opts: [['흔들기', 'Shake'], ['폭탄', 'Bomb'], ['쪽', 'Jjok'], ['따닥', 'Ttadak']], ans: 1, why: ['바닥에 있으니 폭탄이에요', 'It is on the floor = Bomb'] },
    ] }),
  );

  /* ───────── 6장 고와 스톱 ───────── */
  add(
    pg(5, ['7점 만드는 법', 'Ways to reach 7'], ['7점이 되면 고 또는 스톱을 고를 수 있어요', 'At 7 points you may choose Go or Stop'], ['광이나 세트 같은 큰 점수를 노려요', 'Aim for big sets like Brights'], 'rows', { max: 50, resW: 92, rows: [
      { c: ['1-1', '3-1', '8-1', '11-1', '12-1'], r: pts(sc(['1-1', '3-1', '8-1', '11-1', '12-1'])) },
      { c: ['1-1', '3-1', '8-1', '11-1', '+', X('홍단', 'Red set')], r: pts(sc(['1-1', '3-1', '8-1', '11-1', '1-2', '2-2', '3-2'])) },
      { c: ['1-1', '3-1', '8-1', '+', X('고도리', 'Godori')], r: pts(sc(['1-1', '3-1', '8-1', '2-1', '4-1', '8-2'])) },
      { c: ['2-1', '4-1', '8-2', '+', X('초단', 'Grass set')], r: pts(sc(['2-1', '4-1', '8-2', '4-2', '5-2', '7-2'])) },
      { c: ['st:5:a', '+', 'st:5:r', '+', 'st:10:p'], r: no('3점 · 아직!', '3 pts · not yet') },
    ] }),
    cu(5, 'gs', ['7점이 되면?', 'At 7 points?'], ['계속할까요, 멈출까요?', 'Keep going or stop?'], ['고 = 더 크게 · 스톱 = 지금 이겨요', 'Go = bigger · Stop = win now']),
    pg(5, ['고를 하면', 'If you Go'], ['계속 하면서 점수를 더 키워요', 'Keep playing to grow your score'], ['고는 이득이지만 위험도 있어요', 'Go can pay off, but it is risky'], 'facts', { items: [
      { chip: ['고', 'Go'], cls: 'g', t: ['계속 카드를 해요', 'Keep playing'] },
      { chip: ['+1', '+1'], cls: 'a', t: ['고를 한 번 할 때마다 정산 때 1점씩 더해요', 'Each Go adds 1 point when you settle'] },
      { chip: ['더 크게', 'Bigger'], cls: 'r', t: ['점수가 더 올라야 또 고를 할 수 있어요', 'You can Go again only when your score has grown'] },
      { chip: ['3고~', '3 Go+'], cls: 'b', t: ['3번째 고부터 점수가 두 배씩 커져요', 'From the 3rd Go, points double each time'] },
      { chip: ['위험', 'Risk'], cls: 'p', t: ['상대가 먼저 이기면 내가 고박(×2)이에요', 'If the opponent wins first, Go-bak: ×2 for you'] },
    ], delay: 560 }),
    pg(5, ['스톱하면 계산', 'Counting after Stop'], ['(내 점수 + 고 횟수) × 배수', '(points + Go count) × multiplier'], ['고를 안 했다면 내 점수 그대로 이겨요', 'No Go? You win with your points as they are'], 'rows', { max: 40, rows: [
      { c: [P(7), '+', X('고 0', 'Go 0'), '=', P(settle(7))] },
      { c: [P(8), '+', X('고 1', 'Go 1'), '=', P(settle(8, 1))] },
      { c: [P(9), '+', X('고 2', 'Go 2'), '=', P(settle(9, 2))] },
      { c: [P(10), '+', X('고 3', 'Go 3'), '×', 'tx:×2', '=', P(settle(10, 3, 2))] },
      { c: [P(7), '+', X('고 4', 'Go 4'), '×', 'tx:×4', '=', P(settle(7, 4, 4))] },
    ], delay: 640 }),
    pg(5, ['배수 표', 'Multipliers'], ['스톱할 때 점수에 곱하는 수예요', 'Numbers that multiply your final score'], ['한 판에 여러 개가 겹치면 모두 곱해요', 'Several can stack and multiply together'], 'facts', { items: [
      { chip: ['3고 이상', '3+ Go'], cls: 'g', t: ['3고 ×2 · 4고 ×4 · 5고 ×8', '3 Go ×2 · 4 Go ×4 · 5 Go ×8'] },
      { chip: ['흔들기·폭탄', 'Shake·Bomb'], cls: 'a', t: ['달마다 ×2 (이긴 사람이 했을 때)', '×2 per month, if the winner did it'] },
      { chip: ['광박', 'Gwang-bak'], cls: 'r', t: ['이긴 사람이 광 점수를 냈고 진 사람 광이 0장 → ×2', 'Winner scored Brights, loser has 0 Brights → ×2'] },
      { chip: ['피박', 'Pi-bak'], cls: 'p', t: ['이긴 사람이 피 점수를 냈고 진 사람 피가 6장분 이하 → ×2', 'Winner scored Junk, loser has 6 or fewer → ×2'] },
      { chip: ['열끗 7장', '7 Animals'], cls: 'b', t: ['이긴 사람 열끗이 7장 이상 → ×2', 'Winner has 7 or more Animals → ×2'] },
      { chip: ['고박', 'Go-bak'], cls: 'g', t: ['진 사람이 고를 했었다면 → ×2', 'Loser had declared Go → ×2'] },
    ], delay: 480 }),
    pg(5, ['박 예시', 'Bak examples'], ['박은 진 사람이 두 배로 내는 규칙이에요', 'Bak means the loser pays double'], ['지는 쪽이어도 광 1장, 피 7장분이면 박을 피해요', 'Lose safely: keep 1 Bright and 7 Junk'], 'rows', { max: 44, resW: 108, rows: [
      { c: [X('나', 'Me'), '1-1', '3-1', '8-1', X('상대 광 0', 'Opp: 0 Bright')], r: ok('광박 ×2', 'Gwang-bak ×2') },
      { c: [X('나', 'Me'), 'st:10:p', X('상대', 'Opp'), 'st:5:p'], r: ok('피박 ×2', 'Pi-bak ×2') },
      { c: [X('나', 'Me'), 'st:10:p', X('상대', 'Opp'), 'st:7:p'], r: no('7장분 → 박 없음', '7 → no bak') },
      { c: [X('나', 'Me'), 'st:7:a'], r: ok('열끗 7장 ×2', '7 Animals ×2') },
      { c: [X('상대가 고 → 내가 스톱', 'Opp said Go; I Stop')], r: ok('고박 ×2', 'Go-bak ×2') },
    ] }),
    pg(5, ['끝나는 방법', 'How a game ends'], ['스톱하거나, 카드가 다 떨어지면 끝나요', 'Stop, or the cards run out'], ['더 낼 카드가 없으면 자동으로 스톱돼요', 'No cards left to play? It stops automatically'], 'flow', { steps: [
      { ic: I.ok, t: ['스톱 → 계산해서 승자가 점수를 받아요', 'Stop: winner scores'], s: ['(점수 + 고) × 배수', '(points + Go) × multipliers'] },
      { ic: I.flip, t: ['더미와 손패가 모두 떨어졌어요', 'All cards are used'], s: ['아무도 스톱을 못 했다면…', 'Nobody stopped…'] },
      { ic: I.no, t: ['나가리 = 0점', 'No winner = 0 pts'], s: ['아무도 점수를 못 받고 다시 시작해요', 'Nobody scores. Start again'] },
    ], delay: 640 }),
    pg(5, ['정산해 봐요', 'Settle it'], ['스톱했어요. 몇 점을 받을까요?', 'You stopped. How many points?'], null, 'quiz', { qs: (() => {
      const mk = (base, goes, mult, ko, en, whyKo, whyEn, show) => { const v = settle(base, goes, mult), o = numOpts(v); return { prompt: [ko, en], show, opts: o.opts, ans: o.ans, why: [`${whyKo} = ${v}점`, `${whyEn} = ${v}`] }; };
      return [
        mk(7, 0, 1, '점수 7점 · 고 0번', '7 pts · 0 Go', '(7 + 0) × 1', '(7 + 0) × 1', [P(7), '+', X('고 0', 'Go 0')]),
        mk(8, 2, 1, '점수 8점 · 고 2번', '8 pts · 2 Go', '(8 + 2) × 1', '(8 + 2) × 1', [P(8), '+', X('고 2', 'Go 2')]),
        mk(9, 3, 2, '점수 9점 · 3고', '9 pts · 3 Go', '(9 + 3) × 2', '(9 + 3) × 2', [P(9), '+', X('고 3', 'Go 3'), '×', 'tx:×2']),
        mk(7, 0, 2, '점수 7점 · 광박', '7 pts · Gwang-bak', '(7 + 0) × 2', '(7 + 0) × 2', [P(7), '×', X('광박 ×2', 'Gwang-bak ×2')]),
        mk(10, 1, 2, '점수 10점 · 고 1번 · 피박', '10 pts · 1 Go · Pi-bak', '(10 + 1) × 2', '(10 + 1) × 2', [P(10), '+', X('고 1', 'Go 1'), '×', X('피박 ×2', 'Pi-bak ×2')]),
      ];
    })() }),
  );

  /* ───────── 7장 1타 강사 비법 ───────── */
  const pickQ = (promptKo, promptEn, hand, a, b, ansIdx, whyKo, whyEn) => ({ prompt: [promptKo, promptEn], show: ['h:' + hand], pick: [a, b], ans: ansIdx, why: [whyKo, whyEn] });
  add(
    pg(6, ['어떤 카드를 가져올까', 'Which card to take'], ['2장 중에서는 더 비싼 카드를 가져와요', 'Take the pricier of two'], ['순서: 광 > 열끗 > 띠 > 피 (쌍피는 피보다 위)', 'Order: Bright > Animal > Ribbon > Junk (Double above plain)'], 'rows', { legend: 'hand', resW: 112, rows: [
      { c: ['h:3-4', '+', '3-1', '3-2'], r: ok('광을 가져와요', 'Take the Bright') },
      { c: ['h:5-4', '+', '5-1', '5-2'], r: ok('열끗을 가져와요', 'Take the Animal') },
      { c: ['h:6-4', '+', '6-2', '6-3'], r: ok('띠를 가져와요', 'Take the Ribbon') },
      { c: ['h:11-4', '+', '11-2', '11-3'], r: ok('쌍피를 가져와요', 'Take the Double') },
      { c: ['h:8-4', '+', '8-2', '8-3'], r: ok('고도리 열끗!', 'Godori Animal!') },
    ] }),
    pg(6, ['비광 함정', 'The Rain Bright trap'], ['비광이 끼면 3광이 2점이에요', 'With the Rain Bright, 3 Brights are 2 pts'], ['3광이라면 비광 없이 3장이 가장 좋아요', 'For 3 Brights, avoid the Rain Bright'], 'rows', { max: 52, resW: 96, rows: [
      { c: ['1-1', '3-1', '8-1'], r: pts(sc(['1-1', '3-1', '8-1'])) },
      { c: ['1-1', '3-1', '12-1'], r: pts(sc(['1-1', '3-1', '12-1'])) },
      { c: ['1-1', '3-1', '8-1', '12-1'], r: pts(sc(['1-1', '3-1', '8-1', '12-1'])) },
      { c: ['1-1', '8-1', '11-1', '12-1'], r: pts(sc(['1-1', '8-1', '11-1', '12-1'])) },
      { c: ['1-1', '3-1', '8-1', '11-1', '12-1'], r: pts(sc(['1-1', '3-1', '8-1', '11-1', '12-1'])) },
    ] }),
    pg(6, ['상대 점수 막기', 'Block the opponent'], ['상대가 두 장 모았다면 세 번째 카드를 먼저 가져와요', 'If they hold two of a set, grab the third'], ['내 점수만큼 상대 점수도 보세요', 'Watch their pile as well as yours'], 'rows', { max: 52, resW: 100, rows: [
      { c: [X('상대', 'Opp'), '1-1', '3-1', '→', 'h:8-1'], r: ok('3광을 막아요', 'Blocks 3 Brights') },
      { c: [X('상대', 'Opp'), '1-2', '2-2', '→', 'h:3-2'], r: ok('홍단을 막아요', 'Blocks Red set') },
      { c: [X('상대', 'Opp'), '2-1', '4-1', '→', 'h:8-2'], r: ok('고도리를 막아요', 'Blocks Godori') },
      { c: [X('상대', 'Opp'), '4-2', '5-2', '→', 'h:7-2'], r: ok('초단을 막아요', 'Blocks Grass set') },
      { c: [X('상대', 'Opp'), '6-2', '9-2', '→', 'h:10-2'], r: ok('청단을 막아요', 'Blocks Blue set') },
    ] }),
    pg(6, ['피박 조심', 'Avoid Pi-bak'], ['상대가 피 점수를 내고 이겼을 때, 내 피가 6장분 이하면 두 배예요', 'If the winner scored Junk and you have 6 or fewer, you pay double'], ['피는 7장분이면 안전! 쌍피는 2장분이에요', '7 Junk is safe! A Double counts as 2'], 'rows', { max: 46, resW: 108, rows: [
      { c: ['st:5:p'], r: no('피박 위험!', 'Pi-bak risk!') },
      { c: ['st:6:p'], r: no('피박 위험!', 'Pi-bak risk!') },
      { c: ['st:7:p'], r: ok('안전해요', 'Safe') },
      { c: ['st:5:p', '+', '11-2'], r: ok('5 + 2 = 7 → 안전', '5 + 2 = 7 → safe') },
      { c: ['st:4:p', '+', '11-2', '12-4'], r: ok('4 + 4 = 8 → 안전', '4 + 4 = 8 → safe') },
    ] }),
    pg(6, ['광박 조심', 'Avoid Gwang-bak'], ['내 광이 0장인데 상대가 광 점수를 내고 이기면 두 배예요', 'You have 0 Brights and the winner scored Brights: double'], ['광은 한 장이라도 있으면 안전해요 (비광도 광!)', 'Even one Bright is safe (the Rain Bright counts!)'], 'rows', { max: 46, resW: 108, rows: [
      { c: [X('광 0장', '0 Brights')], r: no('광박 위험!', 'Gwang-bak risk!') },
      { c: ['3-1'], r: ok('안전해요', 'Safe') },
      { c: ['12-1'], r: ok('비광도 안전', 'Rain Bright is safe') },
      { c: ['1-1', '8-1'], r: ok('안전해요', 'Safe') },
      { c: [X('상대 3광', 'Opp 3 Bright'), X('나 0장', 'Me 0')], r: no('광박 ×2', 'Gwang-bak ×2') },
    ] }),
    pg(6, ['고? 스톱?', 'Go or Stop?'], ['정답은 없지만 기준은 있어요', 'No perfect answer, but good rules of thumb'], ['상대 점수를 꼭 먼저 보세요!', 'Always check the opponent first!'], 'rows', { max: 40, resW: 100, rows: [
      { c: [X('내 7점', 'Me 7'), X('상대 0~2점', 'Opp 0–2')], r: tip('고 해 봐요', 'Go is fine') },
      { c: [X('내 7점', 'Me 7'), X('상대 5점', 'Opp 5')], r: tip('스톱!', 'Stop!') },
      { c: [X('고 1번', 'Go ×1'), X('상대 4점↑', 'Opp 4+')], r: tip('스톱!', 'Stop!') },
      { c: [X('손패 적음', 'Few cards left')], r: tip('스톱!', 'Stop!') },
      { c: [X('3광 완성 직전', 'Near 3 Brights'), X('상대 0점', 'Opp 0')], r: tip('고 해 봐요', 'Go is fine') },
    ], delay: 640 }),
    pg(6, ['어느 카드가 더 좋을까?', 'Which is better?'], ['바닥의 두 카드 중 하나를 눌러요', 'Tap one of the two floor cards'], null, 'quiz', { qs: [
      pickQ('3월 카드를 냈어요. 어느 카드를 가져올까?', 'You played a March. Which to take?', '3-4', '3-2', '3-1', 1, '광(3-1)이 띠보다 비싸요', 'A Bright beats a Ribbon'),
      pickQ('5월 카드를 냈어요. 어느 카드를 가져올까?', 'You played a May. Which to take?', '5-4', '5-1', '5-3', 0, '열끗이 피보다 비싸요', 'An Animal beats a Junk'),
      pickQ('6월 카드를 냈어요. 어느 카드를 가져올까?', 'You played a June. Which to take?', '6-4', '6-3', '6-2', 1, '띠가 피보다 비싸요 (청단 노려요)', 'A Ribbon beats a Junk (aim for Blue)'),
      pickQ('11월 카드를 냈어요. 어느 카드를 가져올까?', 'You played a November. Which to take?', '11-4', '11-2', '11-3', 0, '쌍피는 2장분이에요', 'A Double Junk counts as 2'),
      pickQ('8월 카드를 냈어요. 어느 카드를 가져올까?', 'You played an August. Which to take?', '8-4', '8-3', '8-2', 1, '기러기는 고도리 한 장이에요', 'The geese are a Godori card'),
    ] }),
    pg(6, ['마지막 시험', 'Final test'], ['지금까지 배운 걸 섞어서 풀어 봐요', 'A mix of everything you learned'], null, 'quiz', { qs: [
      { prompt: ['쌍피(12-4)는 무슨 종류?', 'What kind is the Double (12-4)?'], show: ['12-4'], opts: [['광', 'Bright'], ['열끗', 'Animal'], ['띠', 'Ribbon'], ['피', 'Junk']], ans: 3, why: ['쌍피는 피예요. 2장으로 세요', 'It is a Junk that counts as 2'] },
      { prompt: ['바닥에 3월이 2장 있었어요. 내고 뒤집은 카드도 3월!', 'Two Marches were on the floor; you played and flipped March!'], show: ['h:3-3', '3-1', '3-2', 'f:3-4'], opts: [['쪽', 'Jjok'], ['뻑', 'Ppeok'], ['따닥', 'Ttadak'], ['폭탄', 'Bomb']], ans: 2, why: ['바닥에 2장 = 따닥. 4장 + 피 1장', '2 on the floor = Ttadak: 4 cards + 1 Junk'] },
      numQ(['1-1', '3-1', '8-1', '2-1', '4-1', '8-2'], '이 카드들은 몇 점?', 'How many points?'),
      (() => { const v = settle(8, 1, 2), o = numOpts(v); return { prompt: ['점수 8점 · 고 1번 · 광박. 스톱하면?', '8 pts · 1 Go · Gwang-bak. Stop = ?'], show: [P(8), '+', X('고 1', 'Go 1'), '×', X('광박 ×2', 'Gwang-bak ×2')], opts: o.opts, ans: o.ans, why: [`(8 + 1) × 2 = ${v}점`, `(8 + 1) × 2 = ${v}`] }; })(),
      pickQ('6월 카드를 냈어요. 어느 카드를 가져올까?', 'You played a June. Which to take?', '6-4', '6-1', '6-3', 0, '열끗이 피보다 비싸요', 'An Animal beats a Junk'),
      { prompt: ['내 피는 6장분이에요. 피 점수를 낸 상대가 이기면?', 'You have 6 Junk. The opponent wins with Junk points?'], show: ['st:6:p'], opts: [['괜찮아요', 'Fine'], ['피박 ×2', 'Pi-bak ×2'], ['광박 ×2', 'Gwang-bak ×2'], ['나가리', 'No winner']], ans: 1, why: ['피가 6장분 이하면 피박이에요', '6 or fewer Junk = Pi-bak'] },
    ] }),
    pg(6, ['수업 끝! 한눈에 정리', 'Done! The big picture'], ['눌러서 다시 복습할 수 있어요', 'Tap any line to review it'], ['이제 직접 한 판 해 봐요!', 'Now go play a real game!'], 'flow', { steps: [
      { ic: '1', ch: 1, t: ['같은 꽃이 같은 달', 'Same flower = same month'], s: ['광·열끗·띠·피 4종류', '4 kinds: Bright, Animal, Ribbon, Junk'] },
      { ic: '2', ch: 2, t: ['한 장 내고 한 장 뒤집기', 'Play one, flip one'], s: ['같은 달이면 가져와요', 'Capture on a same-month match'] },
      { ic: '3', ch: 3, t: ['광3 · 열끗5 · 띠5 · 피10', 'Bright 3 · Animal 5 · Ribbon 5 · Junk 10'], s: ['세트 보너스도 챙겨요', 'And set bonuses'] },
      { ic: '4', ch: 4, t: ['쪽 · 따닥 · 뻑 · 싹쓸이', 'Jjok · Ttadak · Ppeok · Sweep'], s: ['바닥에 몇 장 있었는지!', 'Count what was on the floor'] },
      { ic: '5', ch: 5, t: ['7점이 되면 고 or 스톱', 'At 7: Go or Stop'], s: ['(점수 + 고) × 배수', '(points + Go) × multiplier'] },
      { ic: '6', ch: 6, t: ['비싼 카드 · 상대 막기 · 박 조심', 'Pricey cards · block · avoid bak'], s: ['이기는 요령', 'How to win'] },
    ], delay: 450 }),
  );
  return out;
}
