// Portable game state. Neither a move nor a throw modifies the previous snapshot.
export const RESULT_NAMES = Object.freeze({
  do: '도', gae: '개', geol: '걸', yut: '윷', mo: '모', backdo: '백도', nakbang: '낙방',
});
export const NAKBANG_STRENGTH = 0.9;
const STEPS = { do: 1, gae: 2, geol: 3, yut: 4, mo: 5, backdo: -1 };
const HOME = 'home';
const CENTER = 'center';
const outer = [HOME, ...Array.from({ length: 19 }, (_, i) => 'o' + (i + 1)), HOME];
const fromRight = ['o5', 'a1', 'a2', CENTER, 'a4', 'a5', 'o15'];
const fromLeft = ['o10', 'b1', 'b2', CENTER, 'b4', 'b5', HOME];
const sites = {};
const links = [];

function addLine(ids, x1, y1, x2, y2) {
  ids.forEach((id, i) => {
    const t = i / (ids.length - 1);
    sites[id] = { x: +(x1 + (x2 - x1) * t).toFixed(2), y: +(y1 + (y2 - y1) * t).toFixed(2) };
    if (i > 0) links.push([ids[i - 1], id]);
  });
}
addLine(outer.slice(0, 6), 86, 86, 86, 14);
addLine(outer.slice(5, 11), 86, 14, 14, 14);
addLine(outer.slice(10, 16), 14, 14, 14, 86);
addLine(outer.slice(15), 14, 86, 86, 86);
addLine(fromRight, 86, 14, 14, 86);
addLine(fromLeft, 14, 14, 86, 86);
export const NODES = Object.freeze(sites);
export const EDGES = Object.freeze(links);

export function createGame(players, first = 0) {      // first: 먼저 시작하는 사람 순번 (기본 0) — 시작 순서는 부르는 쪽에서 무작위로 정함
  if (!Array.isArray(players) || players.length < 2 || players.length > 4)
    throw new RangeError('2–4 players required');
  if (!Number.isInteger(first) || first < 0 || first >= players.length) throw new RangeError('first must be a player index');
  if (players.some(p => !p || (typeof p.id !== 'string' && typeof p.id !== 'number') || p.id === '')
      || new Set(players.map(p => p.id)).size !== players.length)
    throw new Error('Each player needs a unique ID');
  return {
    players: players.map(player => ({
      ...player,
      tokens: Array.from({ length: 4 }, (_, id) => ({ id, pos: 'reserve', history: [] })),
    })),
    turn: first, phase: 'roll', remainingThrows: 1, pending: null, winner: null, ranks: [],
    last: { type: 'start', playerId: players[first].id }, revision: 0,
  };
}

export function readFaces(faces) {
  if (!Array.isArray(faces) || faces.length !== 4 || !Array.from(faces).every(f => typeof f === 'boolean'))
    throw new TypeError('Four boolean stick faces required');
  const count = faces.filter(Boolean).length;
  if (count === 1 && faces[0]) return 'backdo';
  return ['mo', 'do', 'gae', 'geol', 'yut'][count];
}

export function throwSticks(rng = Math.random) {
  const faces = Array.from({ length: 4 }, () => rng() < 0.5);
  return { kind: readFaces(faces), faces };
}

export function throwFromStrength(strength, rng = Math.random) {
  if (!Number.isFinite(strength) || strength < 0 || strength > 1)
    throw new RangeError('Throw strength must be between zero and one');
  return strength >= NAKBANG_STRENGTH ? { kind: 'nakbang' } : throwSticks(rng);
}

// 282: 지름길 칸(모 자리·뒷모·방)에 멈춘 말은 지름길로만 간다.
function routeChoices(from, previous) {
  if (from === 'o5' || from === 'o10') return ['shortcut'];
  if (from === CENTER && previous === 'a2') return ['shortcut'];
  return ['straight'];
}

function nextSite(current, previous, startingRoute) {
  if (current === CENTER) {
    if (previous === 'a2' && startingRoute !== 'shortcut') return 'a4';
    return 'b4';
  }
  if (startingRoute === 'shortcut') {
    if (current === 'o5') return 'a1';
    if (current === 'o10') return 'b1';
  }
  if (current.startsWith('a')) return fromRight[fromRight.indexOf(current) + 1];
  if (current.startsWith('b')) return fromLeft[fromLeft.indexOf(current) + 1];
  return outer[outer.indexOf(current) + 1];
}

function pathsFor(token, steps) {
  if (token.pos === 'finished') return [];
  const history = token.pos === 'reserve' ? [HOME] : token.history;
  if (steps === -1) {
    if (history.length < 2) return [];
    return [{ route: 'back', path: [history.at(-2)] }];
  }
  const from = history.at(-1);
  const paths = [];
  for (const route of routeChoices(from, history.at(-2))) {
    let previous = history.at(-2);
    let current = from;
    const path = [];
    for (let step = 0; step < steps; step++) {
      const following = nextSite(current, previous, step === 0 ? route : 'straight');
      path.push(following);
      previous = current;
      current = following;
      if (current === HOME) break;
    }
    // Crossing the finishing square with steps to spare cannot take a token home.
    if (path.length === steps) paths.push({ route, path });
  }
  return paths;
}

export function legalMoves(state) {
  if (state.phase !== 'move' || !state.pending) return [];
  const player = state.players[state.turn];
  const seen = new Set();
  const moves = [];
  for (const token of player.tokens) {
    if (token.pos === 'finished' || seen.has(token.pos)) continue;
    seen.add(token.pos);
    const tokenIds = token.pos === 'reserve'
      ? [token.id] : player.tokens.filter(t => t.pos === token.pos).map(t => t.id);
    for (const { route, path } of pathsFor(token, STEPS[state.pending.kind])) {
      const to = path.at(-1);
      const captured = [];
      const stacked = [];
      if (to !== HOME) {
        for (const other of state.players) {
          const occupants = other.tokens.filter(t => t.pos === to).map(t => t.id);
          if (!occupants.length) continue;
          if (other.id === player.id) stacked.push(...occupants);
          else captured.push({ playerId: other.id, tokenIds: occupants });
        }
      }
      moves.push({
        id: token.id + '-' + route, playerId: player.id, tokenIds,
        from: token.pos, to, path, route, kind: state.pending.kind,
        captured, stacked, finished: to === HOME,
      });
    }
  }
  return moves;
}

// 291: 다 들어온 사람(ranks)은 건너뜀 — 셋 이상이면 1등이 나와도 나머지끼리 2·3등을 가림
function nextActive(state, from) {
  const done = new Set(state.ranks || []), n = state.players.length;
  for (let k = 1; k <= n; k++) { const j = (from + k) % n; if (!done.has(state.players[j].id)) return j; }
  return from;
}

function readyForThrow(state) {
  if (state.remainingThrows > 0) return { ...state, phase: 'roll', pending: null };
  return {
    ...state, phase: 'roll', pending: null, remainingThrows: 1,
    turn: nextActive(state, state.turn),
  };
}

export function roll(state, result) {
  if (state.phase !== 'roll' || state.remainingThrows < 1) throw new Error('A throw is not available');
  if (!result || !Object.hasOwn(RESULT_NAMES, result.kind)) throw new Error('Unknown throw');
  if (result.faces !== undefined && readFaces(result.faces) !== result.kind)
    throw new Error('Stick faces disagree with throw');
  const pending = result.faces ? { kind: result.kind, faces: [...result.faces] } : { kind: result.kind };
  const playerId = state.players[state.turn].id;
  const bonus = Number(pending.kind === 'yut' || pending.kind === 'mo');
  const next = {
    ...state, revision: state.revision + 1, phase: 'move',
    remainingThrows: state.remainingThrows - 1 + bonus, pending,
    last: { type: 'roll', playerId, result: pending, bonus },
  };
  if (pending.kind !== 'nakbang' && legalMoves(next).length) return next;
  return readyForThrow({
    ...next, last: { ...next.last, type: 'pass', reason: pending.kind === 'nakbang' ? 'nakbang' : 'no_move' },
  });
}

export function move(state, moveId) {
  if (state.phase !== 'move') throw new Error('Roll before moving');
  const selected = legalMoves(state).find(choice => choice.id === moveId);
  if (!selected) throw new Error('Illegal move');
  const { from, to, tokenIds, captured, stacked, finished } = selected;
  const movingToken = state.players[state.turn].tokens.find(t => t.id === tokenIds[0]);
  const startHistory = from === 'reserve' ? [HOME] : movingToken.history;
  // Stacks share the arriving route, so their next Backdo always has one destination.
  const history = state.pending.kind === 'backdo'
    ? startHistory.slice(0, -1) : [...startHistory, ...selected.path];
  const players = state.players.map((player, index) => {
    if (index === state.turn) {
      const group = new Set([...tokenIds, ...stacked]);
      return { ...player, tokens: player.tokens.map(t => group.has(t.id)
        ? { ...t, pos: finished ? 'finished' : to, history: finished ? [] : history } : t) };
    }
    const caught = captured.find(c => c.playerId === player.id);
    if (!caught) return player;
    return { ...player, tokens: player.tokens.map(t => caught.tokenIds.includes(t.id)
      ? { ...t, pos: 'reserve', history: [] } : t) };
  });
  const bonus = Number(captured.length > 0);
  const next = {
    ...state, players, pending: null, remainingThrows: state.remainingThrows + bonus,
    last: { type: 'move', playerId: selected.playerId, result: state.pending, move: selected, bonus },
    revision: state.revision + 1,
  };
  if (players[state.turn].tokens.every(t => t.pos === 'finished')) {
    const ranks = [...(state.ranks || []), selected.playerId];
    const left = players.filter(p => !ranks.includes(p.id)).map(p => p.id);
    if (left.length <= 1) return { ...next, ranks: [...ranks, ...left], phase: 'over', winner: ranks[0], remainingThrows: 0 };
    return readyForThrow({ ...next, ranks, winner: ranks[0], remainingThrows: 0 });      // 남은 던지기는 버리고 다음 사람
  }
  return readyForThrow(next);
}

// 297: 자동 두기 — 나갔거나 연결이 끊긴 사람 대신 서버가 둠. 잡기 > 들어가기 > 앞으로 많이 · 지름길 · 위험한 칸은 피하고, 잡힐 뻔한 말은 피신
const THROW_P = { do: 3 / 16, gae: 6 / 16, geol: 4 / 16, yut: 1 / 16, mo: 1 / 16, backdo: 1 / 16 };
function stepsHome(pos, history) {
  if (pos === 'finished') return 0;
  const hist = pos === 'reserve' ? [HOME] : history;
  let previous = hist.at(-2), current = hist.at(-1), n = 0;
  const route = routeChoices(current, previous)[0];
  while (n < 40) {
    const following = nextSite(current, previous, n === 0 ? route : 'straight');
    previous = current; current = following; n++;
    if (current === HOME) return n;
  }
  return 40;
}
function threatAt(state, playerId, site) {      // 다른 사람 말이 다음 한 번에 그 칸에 올 확률 (대충)
  if (!site || site === HOME) return 0;
  let p = 0;
  for (const other of state.players) {
    if (other.id === playerId || (state.ranks || []).includes(other.id)) continue;
    const seenPos = new Set();
    let hit = 0;
    for (const t of other.tokens) {
      if (t.pos === 'finished' || seenPos.has(t.pos)) continue; seenPos.add(t.pos);
      for (const [kind, k] of Object.entries(STEPS)) if (pathsFor(t, k).some(x => x.path.at(-1) === site)) hit += THROW_P[kind];
    }
    p = 1 - (1 - p) * (1 - Math.min(1, hit));
  }
  return p;
}
export function bestMove(state) {
  const moves = legalMoves(state);
  if (!moves.length) return null;
  const me = state.players[state.turn];
  let best = null, bestScore = -Infinity;
  for (const m of moves) {
    const lead = me.tokens.find(t => t.id === m.tokenIds[0]);
    const group = new Set([...m.tokenIds, ...m.stacked]).size;
    const before = stepsHome(lead.pos, lead.history);
    const hist = m.kind === 'backdo' ? (lead.pos === 'reserve' ? [HOME] : lead.history).slice(0, -1) : [...(lead.pos === 'reserve' ? [HOME] : lead.history), ...m.path];
    const after = m.finished ? 0 : stepsHome(m.to, hist);
    let s = (before - after) * 2 * m.tokenIds.length;
    if (m.captured.length) s += 45 + 14 * m.captured.reduce((a, c) => a + c.tokenIds.length, 0);
    if (m.finished) s += 28 + 8 * m.tokenIds.length;
    if (m.stacked.length) s += 5;
    if (!m.finished) s -= threatAt(state, me.id, m.to) * 34 * group;
    if (lead.pos !== 'reserve') s += threatAt(state, me.id, lead.pos) * 22 * m.tokenIds.length;      // 잡힐 뻔한 자리에서 도망
    if (lead.pos === 'reserve' && me.tokens.filter(t => t.pos !== 'reserve' && t.pos !== 'finished').length === 0) s += 3;
    s += m.tokenIds.length * 0.01 * (20 - after);      // 같으면 앞선 말
    if (s > bestScore) { bestScore = s; best = m; }
  }
  return best.id;
}
