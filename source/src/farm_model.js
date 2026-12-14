/* 감자밭 규칙 (패키지 farm-model, 서버와 같은 코드 — 오류는 코드로 돌려줌) */
/* LingoPet potato farm rules. No DOM, clock reads, persistence or network.
 * The caller owns the wallet, authoritative time, market and transaction log.
 * A successful call returns a fresh JSON-serializable snapshot.
 */
(function (root) {
  'use strict';
  const DAY = 86400000;
  const WINDOW = 3 * DAY;
  const MIN = 60000;
  /* 안 캐면 썩음: 셋째 물을 준 날로부터 3일째가 되는 0시에 썩음 (익은 날 = 3일째, 4일째까지 캘 수 있고 5일째가 되면 썩음). 썩은 칸은 캐기 도구로 치우면 빈 땅 (감자 없음).
   * ROT_FROM 전에는 안 썩음: 이 규칙이 생기기 전부터 익어 있던 감자를 위한 유예 */
  const ROT_DAYS = 3;
  const ROT_FROM = Date.UTC(2026, 11, 13);
  const TIERS = Object.freeze({
    basic: Object.freeze({cost: 10, uses: 1}),
    silver: Object.freeze({cost: 20, uses: 3}),
    gold: Object.freeze({cost: 30, uses: 5})
  });
  /* 수익 규칙: 감자 1개를 한 구역(10칸) 단위로 키우는 데 드는 돈 = 씨앗 1 + 괭이 20/3/10 + 물 3번 × 20/3/10 = 약 3.67코인.
   * 시세는 그 돈의 2배 이상: 8코인(≈2.2배, 보통 75%) · 11코인(3배, 운 좋음 20%) · 15코인(≈4.1배, 초특급 5%). 상시 납품도 8코인.
   * 칸 40개짜리 바퀴: 8이 30칸, 11이 8칸, 15가 2칸 (날마다 10~30칸씩 돌아감) */
  const COOP_PRICE = 8;
  /* 323단계: 시세를 8~15코인 여섯 가지로 넓힘 (예전 8·11·15 세 가지 → 친구끼리 값이 거의 늘 같았음). 8×20 · 9×8 · 10×5 · 11×3 · 12×2 · 15×2, 평균 9.2. 모든 값 ≥ 비용 2배는 그대로 */
  const wheel = Object.freeze([8, 9, 8, 10, 8, 11, 8, 9, 8, 12, 15, 8, 10, 9, 8, 8, 8, 9, 8, 10, 11, 8, 9, 8, 8, 8, 9, 10, 8, 12, 15, 8, 9, 8, 11, 8, 10, 8, 9, 8]);
  const prices = [...new Set(wheel)].sort((a, b) => a - b);
  /* 날짜 기준 하루 1번 물주기: 하루는 그 사람 시간대의 자정부터 (tz = UTC보다 몇 분 빠른지, -840~840) */
  const tzOf = tz => (Number.isInteger(tz) && tz >= -840 && tz <= 840 ? tz : 0);
  const dayOf = (time, tz) => Math.floor((time + tzOf(tz) * MIN) / DAY);
  const nextDayAt = (now, tz) => (dayOf(now, tz) + 1) * DAY - tzOf(tz) * MIN;
  const emptySoil = () => ({tilled: false, plantedAt: null, waters: []});
  const tierInventory = () => ({basic: 0, silver: 0, gold: 0});
  function requireRule(condition, message) {
    if (!condition) throw new Error(message);
  }
  function natural(n) {
    return Number.isSafeInteger(n) && n >= 0;
  }
  function create({coins = 0} = {}) {
    requireRule(natural(coins), 'bad_coins');
    return {version: 1, coins, seeds: 0, potatoes: 0, tools: {hoe: tierInventory(), can: tierInventory()},
      cells: Array.from({length: 50}, emptySoil), marketSales: [], lastActionAt: 0};
  }
  function stage(cell, now, tz) {
    if (!cell.tilled) return 'untouched';
    if (cell.plantedAt === null) return 'tilled';
    const today = dayOf(now, tz);
    const completed = cell.waters.filter(time => dayOf(time, tz) < today).length;      // 지난 날에 준 물만 자란 것으로 셈
    if (completed >= 3 && now >= ROT_FROM && today >= dayOf(cell.waters[2], tz) + ROT_DAYS) return 'rotten';
    return ['seeded', 'sprout', 'growing', 'ready'][completed];
  }
  function readyForWater(cell, now, tz) {
    if (cell.plantedAt === null || now < cell.plantedAt || cell.waters.length >= 3) return false;
    const last = cell.waters[cell.waters.length - 1];
    return last === undefined || dayOf(last, tz) < dayOf(now, tz);      // 오늘 아직 안 줬으면 (자정이 지나면 다시)
  }
  function wet(cell, now, tz) {
    const last = cell.waters[cell.waters.length - 1];
    return last !== undefined && last <= now && dayOf(last, tz) === dayOf(now, tz);
  }
  function activeSales(state, now) {
    return state.marketSales.filter(sale => sale.at > now - WINDOW);
  }
  const MARKET_LIMIT = 50;      // 12.77.12: 시세 판매 한도 — 72시간 안에 최대 50개 (예전 10개) · 보관함 50개와 같음
  function quota(state, now) {
    return Math.max(0, MARKET_LIMIT - activeSales(state, now).reduce((total, sale) => total + sale.qty, 0));
  }
  function bedIndices(index) {
    requireRule(Number.isInteger(index) && index >= 0 && index < 50, 'bad_cell');
    const start = Math.floor(index / 10) * 10;
    return Array.from({length: 10}, (_, k) => start + k);
  }
  function gear(tier) {
    requireRule(Object.prototype.hasOwnProperty.call(TIERS, tier), 'bad_tier');
    return TIERS[tier];
  }
  function useTool(state, kind, tier, candidates) {
    gear(tier);
    requireRule(candidates.length, kind === 'hoe' ? 'no_soil' : 'no_water');
    requireRule(state.tools[kind][tier] >= 1, kind === 'hoe' ? 'hoe_empty' : 'can_empty');
    state.tools[kind][tier]--;
  }
  function apply(previous, cmd, context) {
    const now = context && context.now;
    const tz = tzOf(context && context.tz !== undefined ? context.tz : cmd && cmd.tz);
    requireRule(previous && previous.version === 1, 'bad_state');
    requireRule(natural(now) && now >= previous.lastActionAt, 'bad_time');
    requireRule(cmd && typeof cmd.type === 'string', 'bad_cmd');
    // The full snapshot is tiny (50 cells). Copy nested arrays, retaining caller state on failure.
    const s = JSON.parse(JSON.stringify(previous));
    s.marketSales = activeSales(s, now);
    switch (cmd.type) {
      case 'buy': {
        const seeds = cmd.item === 'seeds';
        requireRule(seeds || cmd.item === 'hoe' || cmd.item === 'can', 'bad_item');
        const item = seeds ? {cost: 10, uses: 10} : gear(cmd.tier);
        requireRule(s.coins >= item.cost, 'coins');
        const balance = seeds ? s.seeds : s.tools[cmd.item][cmd.tier];
        requireRule(natural(balance + item.uses), 'bad_qty');
        if (seeds) s.seeds += item.uses;
        else s.tools[cmd.item][cmd.tier] += item.uses;
        s.coins -= item.cost;
        break;
      }
      case 'till':
      case 'water': {
        const tilling = cmd.type === 'till';
        const cells = bedIndices(cmd.index).map(i => s.cells[i]).filter(c => tilling ? !c.tilled : readyForWater(c, now, tz));
        useTool(s, tilling ? 'hoe' : 'can', cmd.tier, cells);
        for (const cell of cells) {
          if (tilling) cell.tilled = true;
          else cell.waters.push(now);
        }
        break;
      }
      case 'plant':
      case 'plantBed': {
        let indices = bedIndices(cmd.index);
        if (cmd.type === 'plant') indices = [cmd.index];
        const free = indices.filter(i => stage(s.cells[i], now, tz) === 'tilled');
        requireRule(free.length, indices.some(i => stage(s.cells[i], now, tz) === 'untouched') ? 'no_tilled' : 'planted');      // 갈 땅이 남았으면 '먼저 갈기', 이미 다 심었으면 '이미 심었어요'
        requireRule(s.seeds > 0, 'no_seeds');
        for (const i of free.slice(0, s.seeds)) {
          s.cells[i].plantedAt = now;
          s.seeds--;
        }
        break;
      }
      case 'harvest':
      case 'harvestBed': {
        let indices = bedIndices(cmd.index);
        if (cmd.type === 'harvest') indices = [cmd.index];
        const ripe = indices.filter(i => stage(s.cells[i], now, tz) === 'ready');
        const rotten = indices.filter(i => stage(s.cells[i], now, tz) === 'rotten');
        requireRule(ripe.length || rotten.length, 'not_ready');
        requireRule(rotten.length || s.potatoes < 50, 'full');
        for (const i of rotten) s.cells[i] = emptySoil();      // 썩은 건 치우기만 함
        for (const i of ripe.slice(0, 50 - s.potatoes)) {
          s.cells[i] = emptySoil();
          s.potatoes++;
        }
        break;
      }
      case 'sell': {
        requireRule(Number.isSafeInteger(cmd.qty) && cmd.qty > 0 && cmd.qty <= s.potatoes, 'bad_sell_qty');
        requireRule(cmd.channel === 'market' || cmd.channel === 'coop', 'bad_channel');
        let price = COOP_PRICE;
        if (cmd.channel === 'market') {
          requireRule(context.dayKey === new Date(now).toISOString().slice(0, 10) && prices.includes(context.price), 'quote');
          requireRule(cmd.qty <= quota(s, now), 'quota');
          s.marketSales.push({at: now, qty: cmd.qty});
          price = context.price;
        }
        const payout = cmd.qty * price;
        requireRule(natural(s.coins + payout), 'bad_wallet');
        s.potatoes -= cmd.qty;
        s.coins += payout;
        break;
      }
      default: throw new Error('unsupported');
    }
    s.lastActionAt = now;
    return s;
  }
  function priceForSlot(slot) {
    requireRule(Number.isInteger(slot) && slot >= 0 && slot < 40, 'bad_slot');
    return wheel[slot];
  }
  function advanceSlot(previousSlot, jump) {
    priceForSlot(previousSlot);
    requireRule(Number.isInteger(jump) && jump >= 10 && jump <= 30, 'bad_jump');
    return (previousSlot + jump) % 40;
  }
  const api = Object.freeze({DAY, WINDOW, ROT_DAYS, ROT_FROM, TIERS, COOP_PRICE, PRICES: Object.freeze(prices.slice()), create, stage, readyForWater, wet, dayOf, nextDayAt, quota, bedIndices, apply, priceForSlot, advanceSlot});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.PotatoFarm = api;
})(globalThis);
