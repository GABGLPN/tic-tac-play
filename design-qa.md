# Tic Tac Play verification

Tested the production build on Windows with Node 24.21.0, Next.js 16.5.1, Playwright 1.66.0 and Edge 158.0.4370.61. [Command output](verification.txt) includes static generation of `/` and `/icon.svg`, 21 unit tests and 10 browser tests. No console errors, uncaught browser exceptions or HTTP errors were recorded in the passing browser suite.

## Visual comparison

The source images were the two approved clipboard attachments in the Windows temporary directory.

| Reference under `%TEMP%` | Supplied pixels | Tested CSS viewport and captured pixels at 1× |
| --- | --- | --- |
| `codex-clipboard-6f31a472-1f88-406c-a7e0-45b59c0a0ff2.png` | 321 × 641 with phone frame | [390 × 844](screenshots/390-active.png) |
| `codex-clipboard-cce7171f-809d-4ee1-b949-9748443a120a.png` | 317 × 227 | [1440 × 900](screenshots/1440-active.png) |

The reference images were downscaled, with unknown original pixel density. I compared the app areas side by side using the specified CSS sizes, excluding phone chrome, caption and outside margins. This was a visual comparison of layout and proportions. The four marks in the active capture came from clicking positions 0, 1, 4 and 5. The first round has zero wins.

- **Mobile** uses three scores above the turn pill. The board and primary button share the same width. The cream margins and gaps let each tile read as a separate control.
- **Desktop** centers the side cards against the board and moves the draw count next to reset. The board scales from 360 to 384 CSS pixels to use extra height. The wide layout has four faint marks outside the board.
- **Details** follow the state sheets. Rounded X strokes, a circular O, bottom shadows, green winning tiles and a gold draw message distinguish the states. The approved text and a symbol identify the turn. Darker labels, dots and action blue improve contrast. Final marks stay fully legible after a draw.

| State | Mobile | Desktop |
| --- | --- | --- |
| Initial | [390](screenshots/390-initial.png) | [1440](screenshots/1440-initial.png) |
| In play | [390](screenshots/390-active.png) | [1440](screenshots/1440-active.png) |
| X wins | [390](screenshots/390-x-win.png) | [1440](screenshots/1440-x-win.png) |
| O wins | [390](screenshots/390-o-win.png) | [1440](screenshots/1440-o-win.png) |
| Draw | [390](screenshots/390-draw.png) | [1440](screenshots/1440-draw.png) |
| New round, scores kept | [390](screenshots/390-restarted.png) | [1440](screenshots/1440-restarted.png) |

## Findings and fixes

1. The first browser run caught a missing favicon. [app/icon.svg](app/icon.svg) now serves both the header and browser tab. The rerun had no 404s.
2. The first desktop view missed the light X and O accents and had excess lower whitespace. The [updated desktop view](screenshots/1440-active.png) includes the accents and larger board on tall screens.
3. The first short-screen pass left part of the reset control below the fold. [app/globals.css:187](app/globals.css#L187) reduces short-screen spacing. The [320 × 640](screenshots/320-active.png) and [1024 × 768](screenshots/1024-initial.png) views now fit. Tests assert full height at those sizes.
4. The [768 × 1024 tablet](screenshots/768-active.png) keeps the compact scoreboard. [844 × 390 landscape](screenshots/844-active.png) allows vertical scrolling and was captured full-page at 844 × 748. None of the six sizes overflowed horizontally.

## Accessibility and interaction checks

- All 11 controls measured at least 44 × 44 CSS pixels. The nine squares had equal width and height within 0.1 CSS pixel. The board was centered within one pixel.
- Tab, Enter and Space worked on native buttons. Focus remained visible after a move. [app/page.tsx:67](app/page.tsx#L67) uses `aria-disabled` to retain focus and the rules reject invalid moves. Each name includes its row, column and contents. The status uses an atomic live region.
- Playwright exercised reduced motion, hover previews, pressed depth, touch emulation, occupied squares, completed rounds, score carryover, restart and reset.
- Computed foreground and background colors at 390px gave the following contrast ratios. The heading measured 12.20:1, secondary text 5.01:1, primary action 6.40:1, X and O turn labels 5.44:1 and 4.78:1, win and draw messages 5.57:1 and 5.10:1. On white, X measured 4.45:1 and O 3.10:1. [app/globals.css:118](app/globals.css#L118) darkens O on green to reach 3.27:1.
- These checks cover Edge and simulated touch. Physical devices, screen reader speech, Safari and Firefox remain unverified. No full WCAG conformance claim is made.

## Vercel production check

[The live game](https://tic-tac-play-theta.vercel.app/) returned HTTP 200 without authentication. In separate signed-out Edge contexts at 390 × 844 and 1440 × 900, Playwright verified the starting state, both winners, a draw, cumulative scores, play again, reset and restart. Neither size had horizontal overflow or browser errors.

## Source size

Physical lines including blanks. The stylesheet exceeds the suggested 220 lines by 37 to keep both grids, the short-screen adjustments, focus, motion and tile feedback readable.

| File | Lines |
| --- | ---: |
| app/game.ts | 38 |
| app/page.tsx | 97 |
| app/globals.css | 257 |
| app/layout.tsx | 16 |
| app/icon.svg | 4 |
| **Total** | **412** |

final result: passed
