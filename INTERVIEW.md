# Explain Tic Tac Play from one move

Open [game.ts](app/game.ts) first. Draw this index map on paper.

```text
0 1 2
3 4 5
6 7 8
```

Try the moves **0, 1, 4, 3, 8**. Predict the next player and score after each move. The fifth move completes the diagonal from top left to bottom right.

## Where the data lives

[page.tsx](app/page.tsx) runs the interactive part of the page. React's `useState(initialGame)` holds one object with two pieces of information.

- `game.board` holds nine cells in reading order. Each is `null`, `"X"` or `"O"`.
- `game.scores` holds the running totals under `X`, `O` and `draw`.

`round` is calculated from the board each render. It gives us the number of moves, whose turn would come next, the winning positions and the result. A completed result takes priority over the turn. Keeping this information derived means a reset cannot leave an old winner on screen.

## Trace the fifth click

1. The last button calls `setGame(current => play(current, 8))`. React passes the latest game into the updater.
2. `play` checks the current board. If the game is over or that cell isn't empty, it returns the original object. The UI also exposes unavailable squares with `aria-disabled`. That attribute alone would still allow clicks.
3. Four cells are filled. `board.filter(Boolean)` drops nulls. An even count means X moves, an odd count means O. X always starts.
4. `[...board]` copies the array. The copy gets an X at index 8. The previous board stays intact.
5. `evaluateBoard` checks the copy. The line `[0, 4, 8]` now contains three Xs. The outcome is `"X"`, so the score update copies the counters and increases just `scores.X`.
6. React renders again. `Mark` draws each X or O. `statusMessage` says who won. The matching buttons get the winning style and the primary action becomes **Play again**.

## Explain winner detection in one minute

There are three rows, three columns and two diagonals. Each is a group of three indexes. For each group, check that the first square has a mark and that all three marks match. Without the first check, three empty squares would look equal. Keep every matching group and flatten them into a list so the UI can highlight two lines if the last move completes both. A mark from the first matching line gives the winner. Only if there is no winner can nine moves mean a draw. Otherwise the result is null and play continues.

## Likely questions

**Why does a win count once?** Only a legal move can change the score. One outcome updates one counter even when two lines match. Rendering only reads the result. The updater has no side effects, so running it twice on the same input returns equivalent values without mutating either input.

**Why check the board twice?** The first check decides whether the move is legal and who is playing. The second checks what that move accomplished. Both checks are tiny.

**What does restarting do?** The primary button replaces only the board with `emptyBoard`. **Reset scores** uses the whole `initialGame`. Both are safe to reuse because moves always make copies.

**What is the complexity?** On this fixed board, time and space are O(1). The bounds are nine cells and eight triples. More generally, checking L lines of length K costs O(L × K) in the worst case. For full rows, columns and diagonals on an N × N board, that is O(N²). Storing all such indexes and copying an N × N board each use O(N²) space.

**Why these tools?** The assessment asks for React and Next.js. React maps state to buttons and scores. Next.js supplies the route and prerenders its initial HTML. The client component handles input locally. TypeScript catches mistakes such as indexing the scores with an arbitrary string. [layout.tsx](app/layout.tsx) sets the language, metadata, font and stylesheet. [icon.svg](app/icon.svg) doubles as the app icon and logo.

**How does the layout change?** In [globals.css](app/globals.css), CSS Grid gives each score and control a named area. At 840px, the player scores move to the sides and draws move below the board. Three equal columns and a square aspect ratio keep tiles aligned. The buttons have visible keyboard focus and position labels. A live status announces changes. Reduced motion disables transitions and animations.

**How would you debug it?** Reproduce the shortest failing sequence. Inspect the board before and after `play`, then the returned result. If those are right, check the JSX and CSS. Add the sequence to [unit tests](tests/game.test.ts) for rules or [Playwright tests](tests/game.spec.ts) for user interactions.

**What are the limits?** Two people share a browser. Refreshing clears the session. Before expanding the scope, I would test on real phones and with a screen reader.

## Rebuild it without looking

Write nine empty cells, the eight triples and a function that returns a winner, draw or null. Add a click guard, copy the array, and place the next mark. Test a normal win and then try **0, 1, 2, 3, 6, 5, 8, 7, 4**. Explain why the center square produces two diagonals but exactly one point. Add scoring only after that rule works.
