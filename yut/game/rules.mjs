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

export function createGame(players) {
  if (!Array.isArray(players) || players.length < 2 || players.length > 4)
    throw new RangeError('2–4 players required');
  if (players.some(p => !p || (typeof p.id !== 'string' && typeof p.id !== 'number') || p.id === '')
      || new Set(players.map(p => p.id)).size !== players.length)
    throw new Error('Each player needs a unique ID');
  return {
    players: players.map(player => ({
      ...player,
      tokens: Array.from({ length: 4 }, (_, id) => ({ id, pos: 'reserve', history: [] })),
    })),
    turn: 0, phase: 'roll', remainingThrows: 1, pending: null, winner: null, ranks: [],
    last: { type: 'start', playerId: players[0].id }, revision: 0,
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
