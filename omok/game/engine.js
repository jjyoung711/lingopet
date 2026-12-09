/* LingoPet 오목 · 15 intersections, five or more in an unbroken line. */
(function () {
  "use strict";

  const SIZE = 15;
  const CENTER = Math.floor(SIZE / 2);
  const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
  const inside = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;

  function createGame() {
    return {
      board: Array.from({length: SIZE}, () => Array(SIZE).fill(0)),
      turn: 1,
      moves: [],
      winner: 0,
      winningLine: [],
      draw: false
    };
  }

  function winningLineAt(board, row, col, player) {
    let longest = [];
    for (const [dr, dc] of DIRECTIONS) {
      let r = row;
      let c = col;
      while (inside(r - dr, c - dc) && board[r - dr][c - dc] === player) {
        r -= dr;
        c -= dc;
      }
      const line = [];
      while (inside(r, c) && board[r][c] === player) {
        line.push({row: r, col: c});
        r += dr;
        c += dc;
      }
      if (line.length >= 5 && line.length > longest.length) longest = line;
    }
    return longest;
  }

  function play(game, row, col) {
    if (game.winner || game.draw || !Number.isInteger(row) || !Number.isInteger(col)
        || !inside(row, col) || game.board[row][col] !== 0) return false;

    const player = game.turn;
    game.board[row][col] = player;
    game.moves.push({row, col, player});
    game.winningLine = winningLineAt(game.board, row, col, player);
    if (game.winningLine.length) game.winner = player;
    else if (game.moves.length === SIZE * SIZE) game.draw = true;
    else game.turn = 3 - player;
    return true;
  }

  // A fresh five must contain the candidate intersection. Each five-cell
  // window also identifies its actual empty winning point in a four.
  function evaluate(board, row, col, player) {
    const finishers = new Set();
    let openThrees = 0;
    let potential = 0;
    for (const [dr, dc] of DIRECTIONS) {
      const strip = [];
      for (let k = -4; k <= 4; k++) {
        const r = row + dr * k;
        const c = col + dc * k;
        strip.push(k === 0 ? player : inside(r, c) ? board[r][c] : -1);
      }
      for (let start = 0; start <= 4; start++) {
        let count = 0;
        let emptyOffset = 0;
        let blocked = false;
        for (let j = start; j < start + 5; j++) {
          if (strip[j] === player) count++;
          else if (strip[j] === 0) emptyOffset = j - 4;
          else {
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        if (count === 5) return {win: true, score: 100000000};
        if (count === 4) {
          finishers.add((row + dr * emptyOffset) * SIZE + col + dc * emptyOffset);
        }
        potential += [0, 1, 9, 85, 600][count];
      }

      // An open-ended run of four can be produced with one more move.
      // Both straight threes and threes with a one-point gap qualify.
      for (let start = 0; start <= 3; start++) {
        if (strip[start] !== 0 || strip[start + 5] !== 0) continue;
        let stones = 0;
        let empties = 0;
        for (let j = start + 1; j < start + 5; j++) {
          if (strip[j] === player) stones++;
          if (strip[j] === 0) empties++;
        }
        if (stones === 3 && empties === 1) {
          openThrees++;
          break;
        }
      }
    }
    let score = potential;
    if (finishers.size >= 2) score += 10000000;
    else if (finishers.size === 1) score += openThrees ? 250000 : 50000;
    if (openThrees >= 2) score += 30000;
    else if (openThrees === 1) score += 3400;
    return {win: false, score};
  }

  function chooseAI(game) {
    if (game.winner || game.draw) return null;
    if (!game.moves.length) return {row: CENTER, col: CENTER};

    const candidates = new Set();
    for (const move of game.moves) {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const r = move.row + dr;
          const c = move.col + dc;
          if (inside(r, c) && game.board[r][c] === 0) candidates.add(r * SIZE + c);
        }
      }
    }
    let best = null;
    let bestRank = -Infinity;
    for (const index of candidates) {
      const row = Math.floor(index / SIZE);
      const col = index % SIZE;
      const attack = evaluate(game.board, row, col, game.turn);
      if (attack.win) return {row, col};
      const defense = evaluate(game.board, row, col, 3 - game.turn);
      const distance = Math.hypot(row - CENTER, col - CENTER);
      const rank = attack.score + defense.score * 0.98 - distance * 0.05;
      if (rank > bestRank) {
        best = {row, col};
        bestRank = rank;
      }
    }
    return best;
  }

  const engine = {SIZE, createGame, play, chooseAI};
  if (typeof window !== "undefined") window.OmokEngine = engine;
  if (typeof module === "object" && module.exports) module.exports = engine;
})();
