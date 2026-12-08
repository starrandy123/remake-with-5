import { defineConfig } from "@playwright/test";

/**
 * Phone walk: a real touchscreen on WebKit and Chromium, upright (390x844) and turned (844x390).
 * Serves the build named by WALK_DIST (default dist/) with `vite preview`, so the same spec walks the
 * normal build, a build of an older commit, and the readable chat copy.
 */
const port = Number(process.env.WALK_PORT ?? 4180);
const dist = process.env.WALK_DIST ?? "dist";
const sizes = { upright: { width: 390, height: 844 }, turned: { width: 844, height: 390 } } as const;
// WALK_WEBKIT / WALK_CHROMIUM point at an already-installed browser build when the one this Playwright release
// expects is not on the machine (the repo pins @playwright/test 1.56.1).
const engines = {
  webkit: { browserName: "webkit" as const, launchOptions: { executablePath: process.env.WALK_WEBKIT } },
  chromium: {
    browserName: "chromium" as const,
    launchOptions: { executablePath: process.env.WALK_CHROMIUM, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] },
  },
};

export default defineConfig({
  testDir: "e2e",
  testMatch: /phone_walk\.spec\.ts/,
  fullyParallel: true,
  workers: Number(process.env.WALK_WORKERS ?? 4),
  retries: 0,
  timeout: 420_000,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}/`, trace: "off", screenshot: "only-on-failure" },
  projects: Object.entries(engines).flatMap(([engine, base]) =>
    Object.entries(sizes).map(([orientation, viewport]) => ({
      name: `${engine}-${orientation}`,
      use: { ...base, viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 },
    })),
  ),
  webServer: {
    command: `npx vite preview --outDir ${dist} --host 127.0.0.1 --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}/`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
