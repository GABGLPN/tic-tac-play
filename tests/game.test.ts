import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyBoard, evaluateBoard, initialGame, play } from "../app/game.ts";

const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

for (const player of ["X", "O"] as const) {
  for (const line of winningLines) {
    test(`${player} wins on ${line}`, () => {
      const board = [...emptyBoard];
      for (const i of line) board[i] = player;
      const round = evaluateBoard(board);
      assert.equal(round.result, player);
      assert.deepEqual(round.winningCells, line);
    });
  }
}

test("X starts and a legal move changes turns without changing the old board", () => {
  assert.equal(evaluateBoard(emptyBoard).turn, "X");
  assert.equal(evaluateBoard(emptyBoard).result, null);
  const first = play(initialGame, 4);
  assert.equal(emptyBoard[4], null);
  assert.equal(first.board[4], "X");
  assert.equal(evaluateBoard(first.board).turn, "O");
  const second = play(first, 0);
  assert.equal(second.board[0], "O");
  assert.equal(evaluateBoard(second.board).turn, "X");
  assert.equal(evaluateBoard(second.board).result, null);
  assert.deepEqual(second.scores, { X: 0, O: 0, draw: 0 });
});

test("occupied and out-of-range cells do nothing", () => {
  const game = play(initialGame, 3);
  for (const index of [3, -1, 9]) assert.equal(play(game, index), game);
});

test("a draw scores once and locks the board", () => {
  const game = [0, 1, 2, 4, 3, 5, 7, 6, 8].reduce(play, initialGame);
  assert.equal(evaluateBoard(game.board).result, "draw");
  assert.deepEqual(game.scores, { X: 0, O: 0, draw: 1 });
  assert.equal(play(game, 8), game);
});

test("a completed O win rejects moves even on empty cells", () => {
  const game = [0, 2, 1, 4, 8, 6].reduce(play, initialGame);
  assert.deepEqual(game.scores, { X: 0, O: 1, draw: 0 });
  assert.equal(play(game, 3), game);
});

test("two diagonals on the last move count as one win, never a draw", () => {
  const game = [0, 1, 2, 3, 6, 5, 8, 7, 4].reduce(play, initialGame);
  assert.deepEqual(game.scores, { X: 1, O: 0, draw: 0 });
  assert.deepEqual(new Set(evaluateBoard(game.board).winningCells), new Set([0, 2, 4, 6, 8]));
});
