import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame, roll, move, legalMoves, throwFromStrength, NAKBANG_STRENGTH, readFaces,
  throwSticks, NODES, EDGES,
} from '../game/rules.mjs';

const names = ['dal', 'byeol', 'noel', 'bada'].map(id => ({ id, name: id, pet: 'maltese' }));
const fresh = (n = 2) => createGame(names.slice(0, n));
const perimeter = n => ['home', ...Array.from({ length: n }, (_, i) => 'o' + (i + 1))];
function place(state, player, piece, history) {
  state.players[player].tokens[piece] = {
    id: piece, pos: history.at(-1) || 'finished', history,
  };
}
function take(state, kind, from = 'reserve', route) {
  const pending = roll(state, { kind });
  const choice = legalMoves(pending).find(m => m.from === from && (!route || m.route === route));
  assert.ok(choice, 'expected a legal move from ' + from + ' (' + kind + ')');
  return move(pending, choice.id);
}
function eachFaceConfiguration() {
  return Array.from({length: 16}, (_, mask) =>
    [1, 2, 4, 8].map(bit => Boolean(mask & bit)));
}
test('board has 29 cells, 32 connected edges and the classic bottom-right start', () => {
  assert.equal(Object.keys(NODES).length, 29);
  assert.equal(EDGES.length, 32);
  for (const edge of EDGES) for (const id of edge) assert.ok(NODES[id]);
  assert.deepEqual(NODES.home, {x: 86, y: 86});
  assert.deepEqual(NODES.center, {x: 50, y: 50});
});
test('2–4 distinct players have four separate reserve pieces each', () => {
  for (const n of [2, 3, 4]) {
    const game = fresh(n);
    assert.equal(game.players.length, n);
    assert.ok(game.players.every(p => p.tokens.length === 4 && p.tokens.every(t => t.pos === 'reserve')));
    assert.equal(game.remainingThrows, 1);
    assert.equal(game.last.playerId, 'dal');
    assert.equal(legalMoves(roll(game, {kind:'do'})).length, 1);
  }
  assert.throws(() => createGame(names.slice(0, 1)));
  assert.throws(() => createGame([...names, {id:'five'}]));
  assert.throws(() => createGame([names[0], names[0]]));
});
test('all 16 face combinations support natural probabilities and the marked Backdo', () => {
  const counts = {};
  for (const faces of eachFaceConfiguration()) {
    const kind = readFaces(faces);
    counts[kind] = (counts[kind] || 0) + 1;
    let index = 0;
    assert.deepEqual(throwSticks(() => faces[index++] ? 0 : 0.99), {kind,faces});
  }
  assert.deepEqual(counts, {mo:1, backdo:1, do:3, gae:6, geol:4, yut:1});
  assert.deepEqual(throwFromStrength(NAKBANG_STRENGTH), {kind:'nakbang'});
  assert.equal(throwFromStrength(NAKBANG_STRENGTH - 0.001, () => 0.99).kind, 'mo');
  for (const invalid of [NaN, Infinity, -0.1, 1.01, '0.5']) assert.throws(() => throwFromStrength(invalid));
  assert.throws(() => roll(fresh(), {kind:'mo', faces: [true,true,true,true]}));
});
test('a rolled Yut cannot be reordered, and snapshots are immutable', () => {
  const before = fresh();
  const original = JSON.stringify(before);
  const pending = roll(before, {kind:'yut'});
  assert.equal(pending.phase, 'move');
  assert.equal(pending.remainingThrows, 1);
  assert.throws(() => roll(pending, {kind:'mo'}));
  assert.throws(() => move(pending, 'wrong-id'));
  const after = move(pending, legalMoves(pending)[0].id);
  assert.equal(after.phase, 'roll');
  assert.equal(after.turn, 0);
  assert.equal(after.players[0].tokens[0].pos, 'o4');
  assert.equal(pending.players[0].tokens[0].pos, 'reserve');
  assert.equal(JSON.stringify(before), original);
});
test('Mo that captures a full opposing stack gives two extra throws, once per capture', () => {
  let game = fresh();
  for (let i=0; i<3; i++) place(game,1,i,perimeter(5));
  game = take(game,'mo');
  assert.equal(game.remainingThrows, 2);
  assert.equal(game.turn, 0);
  assert.deepEqual(game.last.move.captured, [{playerId:'byeol',tokenIds:[0,1,2]}]);
  assert.ok(game.players[1].tokens.every(t => t.pos === 'reserve' && t.history.length === 0));
  game = take(game,'do','o5','shortcut');
  assert.equal(game.turn, 0);
  assert.equal(game.remainingThrows, 1);
  game = take(game,'gae','a1');
  assert.equal(game.turn, 1);
});
test('Nakbang and an unusable Backdo spend one throw while retaining earlier credits', () => {
  let game = fresh();
  assert.equal(roll(game,{kind:'backdo'}).turn, 1);
  game.remainingThrows = 3;
  game = roll(game,{kind:'nakbang'});
  assert.equal(game.turn, 0);
  assert.equal(game.remainingThrows, 2);
  assert.equal(game.last.reason, 'nakbang');
  game = roll(game,{kind:'backdo'});
  assert.equal(game.remainingThrows, 1);
  assert.equal(game.last.reason, 'no_move');
  game = roll(game,{kind:'nakbang'});
  assert.equal(game.turn, 1);
  assert.equal(game.remainingThrows, 1);
});
test('Do then Backdo lands on home and finishes; a reserve piece cannot use Backdo', () => {
  let game = fresh();
  game = take(game,'do');
  game = roll(game,{kind:'nakbang'});
  game = take(game,'backdo','o1');
  assert.equal(game.last.move.to, 'home');
  assert.deepEqual(game.players[0].tokens.map(t=>t.pos), ['finished','reserve','reserve','reserve']);
  assert.deepEqual(game.last.move.path, ['home']);
});
test('shortcuts must begin on a branch, pass-through center follows entry diagonal', () => {
  let game = fresh();
  place(game,0,0,perimeter(4));
  assert.equal(take(game,'geol','o4').last.move.to, 'o7');
  place(game,0,0,perimeter(5));
  assert.equal(take(game,'mo','o5','shortcut').last.move.to, 'a5');
  assert.deepEqual(legalMoves(roll(game,{kind:'mo'})).filter(m=>m.from==='o5').map(m=>m.route), ['shortcut']);
  assert.equal(take(game,'geol','o5','shortcut').last.move.to, 'center');
  place(game,0,0,[...perimeter(5),'a1','a2','center']);
  assert.equal(take(game,'geol','center','shortcut').last.move.to, 'home');
  assert.deepEqual(legalMoves(roll(game,{kind:'geol'})).filter(m=>m.from==='center').map(m=>m.route), ['shortcut']);
  place(game,0,0,perimeter(10));
  assert.equal(take(game,'mo','o10','shortcut').last.move.to,'b5');
  place(game,0,0,[...perimeter(10),'b1']);
  assert.equal(take(game,'mo','b1').last.move.to,'home');
});
test('Backdo remembers the preceding path at center and at the shared outer corner', () => {
  const game = fresh();
  for (const route of [
    [...perimeter(5),'a1','a2','center'],
    [...perimeter(10),'b1','b2','center'],
    [...perimeter(5),'a1','a2','center','a4','a5','o15'],
    perimeter(15),
  ]) {
    place(game,0,0,route);
    assert.equal(take(game,'backdo',route.at(-1)).last.move.to,route.at(-2));
  }
});
test('a stack moves and retraces together, using the arriving path on merge', () => {
  let game = fresh();
  place(game,0,0,[...perimeter(5),'a1','a2','center']);
  place(game,0,1,[...perimeter(10),'b1','b2']);
  game = take(game,'do','b2');
  assert.deepEqual(game.last.move.stacked,[0]);
  assert.deepEqual(game.players[0].tokens[0].history, game.players[0].tokens[1].history);
  game = roll(game,{kind:'nakbang'});
  game = take(game,'backdo','center');
  assert.deepEqual(game.last.move.tokenIds,[0,1]);
  assert.equal(game.last.move.to,'b2');
  assert.ok(game.players[0].tokens.slice(0,2).every(t=>t.pos==='b2'));
});
test('precise finish only, overshoots pass, and all four finished lock the winner', () => {
  const game = fresh(4);
  for (let i=1;i<4;i++) place(game,0,i,[]);
  for (const [start,kind] of [[18,'gae'],[17,'geol'],[19,'do']]) {
    place(game,0,0,perimeter(start));
    const won = take(game,kind,'o'+start);
    // 291: 넷이면 1등이 나와도 나머지 셋이 계속 (1등은 건너뜀)
    assert.equal(won.phase,'roll');
    assert.equal(won.winner,'dal');
    assert.deepEqual(won.ranks,['dal']);
    assert.equal(won.turn,1);
    assert.equal(won.remainingThrows,1);
  }
  place(game,0,0,perimeter(18));
  assert.equal(roll(game,{kind:'geol'}).last.reason, 'no_move');
  const extra = roll(game,{kind:'yut'});
  assert.equal(extra.phase,'roll');
  assert.equal(extra.turn,0);
  assert.equal(extra.remainingThrows,1);
  place(game,0,1,perimeter(14));
  const canMove = roll(game,{kind:'geol'});
  assert.deepEqual(legalMoves(canMove).map(m=>m.from),['o14']);
});
test('all sizes finish random complete matches without invalid overlaps or lost pieces', () => {
  for (const n of [2,3,4]) {
    let randomState = n;
    const random = () => ((randomState = (Math.imul(1664525,randomState)+1013904223) >>> 0) / 2**32);
    for(let g=0;g<8;g++) {
      let state = fresh(n);
      for(let action=0;action<5000 && state.phase!=='over';action++) {
        const previousRev = state.revision;
        if(state.phase==='roll') state = roll(state,throwFromStrength(random(),random));
        else {
          const moves = legalMoves(state);
          assert.ok(moves.length);
          state = move(state,moves[Math.floor(random()*moves.length)].id);
        }
        assert.equal(state.revision,previousRev+1);
        const owners = new Map();
        for(const player of state.players) {
          assert.equal(player.tokens.length,4);
          for(const t of player.tokens) {
            if(t.pos==='reserve'||t.pos==='finished') { assert.deepEqual(t.history,[]); continue; }
            assert.ok(NODES[t.pos] && t.pos !== 'home');
            assert.equal(t.history.at(-1),t.pos);
            if(owners.has(t.pos)) assert.equal(owners.get(t.pos),player.id);
            owners.set(t.pos,player.id);
          }
        }
      }
      assert.equal(state.phase,'over');
      assert.equal(state.players.filter(p=>p.tokens.every(t=>t.pos==='finished')).length,n-1);      // 291: 마지막 한 명만 남을 때까지
      assert.equal(new Set(state.ranks).size,n);
      assert.equal(state.winner,state.ranks[0]);
    }
  }
});

test('two players: the first home ends the game; three players: ranks continue and skip finished players', () => {
  const two = fresh(2);
  place(two,0,1,[]); place(two,0,2,[]); place(two,0,3,[]);
  place(two,0,0,perimeter(18));
  const end = take(two,'gae','o18');
  assert.equal(end.phase,'over');
  assert.equal(end.winner,'dal');
  assert.equal(end.ranks.length,2);
  assert.throws(()=>roll(end,{kind:'do'}));
  const three = fresh(3);
  for (let i=1;i<4;i++) place(three,0,i,[]);
  place(three,0,0,perimeter(18));
  const first = take(three,'gae','o18');
  assert.equal(first.phase,'roll');
  assert.deepEqual(first.ranks,[first.players[0].id]);
  assert.equal(first.turn,1);
  // player 1 passes the turn → player 2 → back to player 1 (player 0 skipped)
  const p1 = roll(first,{kind:'backdo'});
  assert.equal(p1.turn,2);
  const p2 = roll(p1,{kind:'backdo'});
  assert.equal(p2.turn,1);
});
