# Tic Tac Play

A two-player tic-tac-toe game for one screen. X starts each round. Play with a mouse, touch, or Tab and Enter / Space. Three in a row wins. The game highlights every completed line and counts each round once.

- **Restart round** clears an unfinished board and keeps the scores.
- **Play again** starts the next round after a win or draw.
- **Reset scores** clears the board and all three counters. Refreshing the page also starts fresh.

## Run locally

Use Node.js 24 and npm. From the project folder, run `npm ci` for a fresh checkout and `npm run dev` for development. Open [localhost:3000](http://localhost:3000). No environment variables, external services or accounts are needed.

## Check the app

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

The browser tests start the built app on port 3100 and save screenshots in `screenshots/`. Build again after source changes. Playwright uses installed Edge on Windows. For Chromium, run `npx playwright install chromium` if needed and set `PLAYWRIGHT_CHANNEL=chromium`. To serve the production build yourself, run `npm start`.

## How it fits together

Next.js renders the root route. [The React page](app/page.tsx) keeps one state object. [The rules](app/game.ts) are pure TypeScript. [Plain CSS](app/globals.css) rearranges the same scores and board on wide screens. Nunito is served locally through Fontsource. Play is local only and scores live in memory.

See the [interview guide](INTERVIEW.md), [visual checks](design-qa.md) and [verification output](verification.txt).

## Vercel

After approval to publish, run `npx vercel --prod` from this folder. Sign in, select the intended account, use the project name `tic-tac-play`, and accept the Next.js defaults with Node 24. No public repository is needed. The [Vercel CLI guide](https://vercel.com/docs/cli/deploy) describes production deployment.

Before submitting, open the production URL in a signed-out browser. Check that it opens without a login, then play a win, a draw and a new round. Submission is a separate step.

Built with AI assistance, as permitted by the [SUpost assessment](https://tictactoe.capm.us).
