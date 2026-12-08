import { expect, test, type Locator, type Page } from "@playwright/test";
import { fighters, matchPhase } from "./helpers";

/**
 * A player's walk on a phone, with a real touchscreen: every press is `page.touchscreen.tap(x, y)` at the centre of what
 * is on the screen. The game is never driven from script; the page is only READ (the debug getter's snapshot, for the
 * damage the HUD paints into a canvas). The KO comes from the CPU: the player stands still the whole walk.
 */
const inside = async (page: Page, locator: Locator) =>
  page.evaluate(
    (rect) => ({
      ok: rect.top >= 0 && rect.left >= 0 && rect.bottom <= window.innerHeight && rect.right <= window.innerWidth,
      rect,
      view: { w: window.innerWidth, h: window.innerHeight, scrollY: window.scrollY },
    }),
    await locator.evaluate((node) => {
      const r = node.getBoundingClientRect();
      return { top: r.top, left: r.left, bottom: r.bottom, right: r.right };
    }),
  );

const tap = async (page: Page, locator: Locator) => {
  await locator.waitFor({ state: "visible", timeout: 30_000 });
  const box = await locator.boundingBox();
  if (!box) throw new Error("no box to tap");
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
};

const toTheFightButton = async (page: Page) => {
  await page.goto("./");
  const skip = page.locator("[data-ui-action='boot-skip']");
  if (await skip.isVisible().catch(() => false)) await tap(page, skip);
  await tap(page, page.locator("[data-ui-action='title-start']"));
  await tap(page, page.locator("[data-ui-action='home-play']"));
  return page.locator("[data-ui-action='fight']");
};

const playing = async (page: Page) => {
  await expect.poll(() => matchPhase(page), { timeout: 60_000 }).toBe("playing");
};

test("a player on a phone: Fight is on screen, a still player is fought, the results card fits, REMATCH twice", async ({ page }) => {
  const fight = await toTheFightButton(page);
  await fight.waitFor({ state: "attached", timeout: 30_000 });
  await page.waitForTimeout(1500); // the screen's entrance animation
  const a = await inside(page, fight);
  // a. Fight is fully inside the viewport with the page unscrolled
  expect.soft(a.view.scrollY, `a: page scrollY ${JSON.stringify(a)}`).toBe(0);
  expect.soft(a.ok, `a: Fight button inside the viewport without scrolling ${JSON.stringify(a)}`).toBe(true);
  if (!a.ok) await fight.scrollIntoViewIfNeeded(); // so the rest of the walk still runs on a build that fails (a)
  await tap(page, fight);
  await playing(page);

  for (let round = 1; round <= 2; round += 1) {
    // b. the player gives no input; the CPU must land a hit within 20 s of real time (after the countdown)
    const start = Date.now();
    let hurt = false;
    while (Date.now() - start < 20_000) {
      const f = await fighters(page);
      if (f && f[0] && f[0].percent > 0) { hurt = true; break; }
      await page.waitForTimeout(250);
    }
    expect.soft(hurt, `b: round ${round}: the standing player took damage within 20 s`).toBe(true);

    // d. wait for the KO (the CPU's), then c. the results card and REMATCH are inside the viewport
    const rematch = page.locator("[data-ui-action='result-rematch']");
    await rematch.waitFor({ state: "visible", timeout: 300_000 });
    await page.waitForTimeout(1500);
    const card = page.locator(".ko-card");
    const cardIn = await inside(page, card);
    const rematchIn = await inside(page, rematch);
    expect.soft(cardIn.ok, `c: round ${round}: results card inside the viewport ${JSON.stringify(cardIn)}`).toBe(true);
    expect.soft(rematchIn.ok, `c: round ${round}: REMATCH inside the viewport ${JSON.stringify(rematchIn)}`).toBe(true);
    await tap(page, rematch);
    if (round === 1) await playing(page);
  }
  // after the second REMATCH a fight starts again
  await playing(page);
});
