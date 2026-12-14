export type Player = "X" | "O";
type Cell = Player | null;

export const emptyBoard: Cell[] = Array(9).fill(null);
export const initialGame = { board: emptyBoard, scores: { X: 0, O: 0, draw: 0 } };

const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function evaluateBoard(board: Cell[]) {
  const moves = board.filter(Boolean).length;
  const turn: Player = moves % 2 === 0 ? "X" : "O";
  const winningCells = lines.filter(([a, b, c]) =>
    board[a] && board[a] === board[b] && board[a] === board[c]
  ).flat();

  const winner = winningCells.length ? board[winningCells[0]] : null;
  const result: Player | "draw" | null = winner ?? (moves === 9 ? "draw" : null);
  return { moves, turn, winningCells, result };
}

export function play(game: typeof initialGame, index: number) {
  const { board, scores } = game;
  const { turn, result } = evaluateBoard(board);
  if (result || board[index] !== null) return game;

  const nextBoard = [...board];
  nextBoard[index] = turn;
  const outcome = evaluateBoard(nextBoard).result;
  const nextScores = outcome
    ? { ...scores, [outcome]: scores[outcome] + 1 }
    : scores;

  return { board: nextBoard, scores: nextScores };
}
