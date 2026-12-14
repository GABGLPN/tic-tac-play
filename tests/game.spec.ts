import { test, expect, type Page } from "@playwright/test";

const winX = [0, 1, 4, 3, 8];
const winO = [0, 2, 1, 4, 8, 6];
const draw = [0, 1, 2, 4, 3, 5, 7, 6, 8];

async function play(page: Page, moves: number[]) {
  for (const index of moves) await page.locator(".tile").nth(index).click();
}

let errors: string[];
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", response => {
    if (!response.ok() && response.status() >= 400) errors.push(response.url());
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
});

test.afterEach(() => expect(errors).toEqual([]));

test.describe("touchscreen", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("tap to win, play again and reset", async ({ page }) => {
    for (const index of winO) await page.locator(".tile").nth(index).tap();
    await expect(page.getByRole("status")).toHaveText("Player O wins!");
    await page.getByRole("button", { name: "Play again" }).tap();
    await expect(page.locator(".empty")).toHaveCount(9);
    await expect(page.locator(".score.O strong")).toHaveText("01");
    await page.getByRole("button", { name: /Reset scores/ }).tap();
    await expect(page.locator(".score.O strong")).toHaveText("00");
  });
});

test("hover previews the next move and a press lowers the tile", async ({ page }) => {
  const tile = page.locator(".tile").first();
  await tile.hover();
  await expect(tile.locator(".empty .X")).toBeVisible();
  await page.mouse.down();
  await expect(tile).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 3)");
  await page.mouse.up();
  await expect(tile).toHaveAccessibleName(/Player X/);
  const next = page.locator(".tile").nth(1);
  await next.hover();
  await expect(next.locator(".empty .O")).toBeVisible();
});

test("rounds lock, restart keeps scores, reset clears scores and board", async ({ page }) => {
  const status = page.getByRole("status");
  const scores = page.locator(".score strong");
  const tiles = page.locator(".tile");
  const restart = page.getByRole("button", { name: "Restart round" });
  const again = page.getByRole("button", { name: "Play again" });

  await expect(status).toHaveText("Player X starts!");
  await expect(scores).toHaveText(["00", "00", "00"]);
  await play(page, [0]);
  await expect(status).toHaveText("Player O's turn");
  await tiles.first().dispatchEvent("click");
  await expect(tiles.first()).toHaveAccessibleName("Row 1, column 1, Player X");
  await expect(status).toHaveText("Player O's turn");
  await restart.click();
  await expect(scores).toHaveText(["00", "00", "00"]);
  await expect(page.locator(".empty")).toHaveCount(9);

  await play(page, winX);
  await expect(status).toHaveText("Player X wins!");
  await expect(page.locator(".winning")).toHaveCount(3);
  await expect(page.locator('.tile[aria-disabled="true"]')).toHaveCount(9);
  await tiles.nth(2).dispatchEvent("click");
  await expect(tiles.nth(2)).toHaveAccessibleName(/empty/);
  await expect(scores).toHaveText(["01", "00", "00"]);
  await again.click();
  await play(page, winO);
  await expect(status).toHaveText("Player O wins!");
  await expect(scores).toHaveText(["01", "00", "01"]);
  await again.click();
  await play(page, draw);
  await expect(status).toHaveText("It's a draw!");
  await expect(page.locator(".winning")).toHaveCount(0);
  await expect(scores).toHaveText(["01", "01", "01"]);
  await again.click();
  await play(page, [2]);
  await restart.click();
  await expect(scores).toHaveText(["01", "01", "01"]);
  await play(page, [3]);
  await page.getByRole("button", { name: /Reset scores/ }).click();
  await expect(scores).toHaveText(["00", "00", "00"]);
  await expect(status).toHaveText("Player X starts!");
  await expect(page.locator(".empty")).toHaveCount(9);
});

test("native keyboard controls preserve focus and respect reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const first = page.getByRole("button", { name: /Row 1, column 1/ });
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(first).toBeFocused();
  await expect(first.locator("svg")).toHaveCSS("animation-name", "none");
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toHaveText("Player O's turn");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: /Row 1, column 2, Player O/ })).toBeFocused();
  for (let i = 0; i < 8; i++) await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator(".empty")).toHaveCount(9);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /Reset scores/ })).toBeFocused();
});

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [844, 390], [1024, 768], [1440, 900]]) {
  test(`layout and interactions at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const board = await page.locator(".board").boundingBox();
    expect(board).toBeTruthy();
    expect(Math.abs(board!.width - board!.height)).toBeLessThan(1);
    expect(Math.abs(board!.x + board!.width / 2 - width / 2)).toBeLessThan(1);
    const sizes = await page.getByRole("button").evaluateAll(buttons =>
      buttons.map(button => button.getBoundingClientRect().toJSON()));
    expect(sizes).toHaveLength(11);
    for (const { width: w, height: h } of sizes) {
      expect(Math.min(w, h)).toBeGreaterThanOrEqual(44);
    }
    for (const tile of sizes.slice(0, 9)) {
      expect(Math.abs(tile.width - tile.height)).toBeLessThan(0.1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (height >= 640) {
      expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
    }

    async function capture(state: string) {
      await page.mouse.move(0, 0);
      await page.screenshot({ path: `screenshots/${width}-${state}.png`, fullPage: true, animations: "disabled" });
    }

    await capture("initial");
    await play(page, [0, 1, 4, 5]);
    await expect(page.getByRole("status")).toHaveText("Player X's turn");
    await capture("active");
    if (width !== 390 && width !== 1440) return;

    await play(page, [8]);
    await capture("x-win");
    await page.locator(".restart").click();
    await play(page, winO);
    await capture("o-win");
    await page.locator(".restart").click();
    await play(page, draw);
    await capture("draw");
    await page.locator(".restart").click();
    await capture("restarted");
  });
}
