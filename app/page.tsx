"use client";

import { useState } from "react";
import { emptyBoard, evaluateBoard, initialGame, play, type Player } from "./game";

function Mark({ player }: { player: Player }) {
  return (
    <svg className={`mark ${player}`} viewBox="0 0 64 64" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round">
      {player === "X"
        ? <path d="M10 10L54 54M54 10L10 54" />
        : <circle cx="32" cy="32" r="25" />}
    </svg>
  );
}

function statusMessage({ result, turn, moves }: ReturnType<typeof evaluateBoard>) {
  if (result === "draw") return "It's a draw!";
  if (result) return `Player ${result} wins!`;
  if (!moves) return "Player X starts!";
  return `Player ${turn}'s turn`;
}

export default function Game() {
  const [game, setGame] = useState(initialGame);
  const round = evaluateBoard(game.board);
  const { turn, result, winningCells } = round;
  const statusStyle = winningCells.length ? "won" : result ?? turn;

  return (
    <>
      <header>
        <span className="logo" aria-hidden="true" />
        <div>tic tac play.<small>Little game. Big fun.</small></div>
        <span className="mode">2 players</span>
      </header>
      <main>
        <h1>Ready, set, play!</h1>
        <p>Get three in a row to win.</p>

        <div className="game">
          {(["X", "draw", "O"] as const).map((key) => (
            <div className={`score ${key}`} key={key}>
              {key !== "draw" && <Mark player={key} />}
              <span>{key === "draw" ? "Draws" : `Player ${key}`}</span>
              <strong>{String(game.scores[key]).padStart(2, "0")}</strong>
              {key !== "draw" && <small>Wins</small>}
            </div>
          ))}

          <div className={`status ${statusStyle}`} role="status" aria-atomic="true">
            {result !== "draw" && <Mark player={result ?? turn} />}
            {statusMessage(round)}
          </div>

          <div className={`board ${turn}`} role="group" aria-label="Game board">
            {game.board.map((cell, index) => {
              const row = Math.floor(index / 3) + 1;
              const column = index % 3 + 1;
              const winning = winningCells.includes(index);
              const label = cell ? `Player ${cell}` : "empty";
              return (
                <button
                  key={index}
                  className={winning ? "tile winning" : "tile"}
                  aria-label={`Row ${row}, column ${column}, ${label}${winning ? ", winning" : ""}`}
                  aria-disabled={Boolean(result || cell)}
                  onClick={() => setGame(current => play(current, index))}
                >
                  {cell ? <Mark player={cell} /> : (
                    <span className="empty">{!result && <Mark player={turn} />}</span>
                  )}
                </button>
              );
            })}
          </div>

          <button className="restart" title="New Game"
            onClick={() => setGame({ ...game, board: emptyBoard })}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"
              fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
            </svg>
            {result ? "Play again" : "Restart round"}
          </button>
          <button className="reset" aria-label="Reset scores and clear board"
            onClick={() => setGame(initialGame)}>
            Reset scores
          </button>

          <div className="accents"><Mark player="X" /><Mark player="O" /></div>
          <div className="accents"><Mark player="O" /><Mark player="X" /></div>
        </div>
      </main>
    </>
  );
}
