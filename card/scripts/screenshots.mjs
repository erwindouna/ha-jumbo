import { existsSync, readdirSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { serveDemo } from "./demo.mjs";

const outDir = fileURLToPath(new URL("../demo/screenshots/", import.meta.url));

/** Use CHROMIUM_PATH, or a browser that Playwright downloaded earlier. */
function findChromium() {
  if (process.env.CHROMIUM_PATH) {
    return process.env.CHROMIUM_PATH;
  }
  const cache = process.env.PLAYWRIGHT_BROWSERS_PATH ?? join(homedir(), ".cache", "ms-playwright");
  if (!existsSync(cache)) {
    return undefined;
  }
  const candidates = [
    ["chromium_headless_shell-", "chrome-headless-shell-linux64", "chrome-headless-shell"],
    ["chromium_headless_shell-", "chrome-linux", "headless_shell"],
    ["chromium-", "chrome-linux64", "chrome"],
    ["chromium-", "chrome-linux", "chrome"],
  ];
  for (const dir of readdirSync(cache).sort().reverse()) {
    for (const [prefix, folder, binary] of candidates) {
      const path = join(cache, dir, folder, binary);
      if (dir.startsWith(prefix) && existsSync(path)) {
        return path;
      }
    }
  }
  return undefined;
}

const VIEWPORTS = {
  phone: { width: 390, height: 844 },
  wide: { width: 1280, height: 900 },
};

const SHOTS = [
  {
    name: "search",
    run: async (page) => {
      await page.locator("jumbo-search-view input").fill("melk");
      await page.locator("jumbo-search-view input").press("Enter");
      await page.locator("jumbo-product-tile").first().waitFor();
      await page.locator("jumbo-product-tile").nth(2).locator("button.plus").click();
      await page.waitForTimeout(600);
    },
  },
  {
    name: "suggestions",
    run: async (page) => {
      await page.locator("jumbo-search-view input").pressSequentially("me");
      await page.locator("jumbo-search-view [role=option]").first().waitFor();
      await page.keyboard.press("ArrowDown");
    },
  },
  {
    name: "basket",
    run: async (page) => {
      await page.locator("#tab-basket").click();
      await page.locator("jumbo-basket-view .line").first().waitFor();
    },
  },
  {
    name: "earlier",
    run: async (page) => {
      await page.locator("#tab-earlier").click();
      await page.locator("jumbo-earlier-view jumbo-product-tile").first().waitFor();
    },
  },
  {
    name: "detail",
    run: async (page) => {
      await page.locator("#tab-earlier").click();
      await page
        .locator("jumbo-earlier-view jumbo-product-tile")
        .first()
        .locator(".title button")
        .click();
      await page.locator("jumbo-product-detail .ingredients").waitFor();
    },
  },
  {
    name: "lists",
    run: async (page) => {
      await page.locator("#tab-lists").click();
      await page.locator("jumbo-lists-view .list").first().waitFor();
    },
  },
  {
    name: "list",
    run: async (page) => {
      await page.locator("#tab-lists").click();
      await page.locator("jumbo-lists-view .list").first().click();
      await page.locator("jumbo-lists-view jumbo-product-tile").first().waitFor();
    },
  },
  {
    name: "loading",
    query: "delay=1500",
    run: async (page) => {
      await page.locator("#tab-earlier").click();
      await page.locator("jumbo-earlier-view .skeleton-tile").first().waitFor();
    },
  },
  {
    name: "change-failed",
    query: "scenario=fail_changes",
    run: async (page) => {
      await page.locator("#tab-earlier").click();
      await page.locator("jumbo-product-tile").first().locator("button.plus").click();
      await page.locator("jumbo-card .toast").waitFor();
    },
  },
  {
    name: "empty-basket",
    query: "scenario=empty",
    run: async (page) => {
      await page.locator("#tab-basket").click();
      await page.locator("jumbo-basket-view .state").waitFor();
    },
  },
  {
    name: "not-set-up",
    query: "scenario=not_set_up",
    run: async (page) => {
      await page.locator("jumbo-card .state").waitFor();
    },
  },
];

const PANEL_SHOTS = [
  {
    name: "panel-shop",
    page: "panel.html",
    run: async (page) => {
      await page.locator("jumbo-search-view input").fill("melk");
      await page.locator("jumbo-search-view input").press("Enter");
      await page.locator("jumbo-product-tile").first().waitFor();
      await page.waitForTimeout(400);
    },
  },
  {
    name: "panel-basket",
    page: "panel.html",
    hash: "/basket",
    run: async (page) => {
      await page.locator("jumbo-basket-view .line").first().waitFor();
      await page.locator("jumbo-panel .basket-actions .empty").click();
    },
  },
  {
    name: "panel-orders",
    page: "panel.html",
    hash: "/orders",
    run: async (page) => {
      await page.locator("jumbo-orders-view .order").first().waitFor();
    },
  },
  {
    name: "panel-lists",
    page: "panel.html",
    hash: "/lists",
    run: async (page) => {
      await page.locator("jumbo-shopping-list-view li").first().waitFor();
      await page.locator("jumbo-lists-view .list").first().waitFor();
    },
  },
  {
    name: "panel-swap",
    page: "panel.html",
    hash: "/basket",
    run: async (page) => {
      await page.locator("jumbo-basket-view .button.swap").first().click();
      await page.locator("jumbo-basket-view .swap-panel .choose").first().waitFor();
    },
  },
  {
    name: "panel-restock",
    page: "panel.html",
    hash: "/basket",
    run: async (page) => {
      await page.locator("jumbo-restock-view li").first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    },
  },
  {
    name: "panel-slots",
    page: "panel.html",
    hash: "/orders",
    run: async (page) => {
      await page.locator("jumbo-delivery-slots-view .slot").first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
    },
  },
  {
    name: "panel-recipes",
    page: "panel.html",
    hash: "/recipes",
    run: async (page) => {
      await page.locator("jumbo-recipes-view input").fill("spaghetti");
      await page.locator("jumbo-recipes-view input").press("Enter");
      await page.locator("jumbo-recipes-view .recipe-card").first().click();
      await page.locator("jumbo-recipes-view .ingredient").first().waitFor();
      await page.waitForTimeout(300);
    },
  },
  {
    name: "panel-promotions",
    page: "panel.html",
    hash: "/promotions",
    run: async (page) => {
      await page.locator("jumbo-promotions-view .promotion").first().waitFor();
    },
  },
];

const executablePath = findChromium();
if (!executablePath) {
  console.error("No Chromium found. Set CHROMIUM_PATH or run `npx playwright install chromium`.");
  process.exit(1);
}

const only = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
const demo = await serveDemo();
const browser = await chromium.launch({ executablePath });
try {
  for (const [viewportName, viewport] of Object.entries(VIEWPORTS)) {
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 2 });
      for (const shot of [...SHOTS, ...PANEL_SHOTS]) {
        if (only.length > 0 && !only.includes(shot.name)) {
          continue;
        }
        const page = await context.newPage();
        const lang = theme === "dark" ? "nl" : "en";
        const hash = shot.hash ? `#${shot.hash}` : "";
        await page.goto(
          `${demo.url}${shot.page ?? ""}?theme=${theme}&lang=${lang}&${shot.query ?? ""}${hash}`,
        );
        await page.locator(shot.page ? "jumbo-panel" : "jumbo-card").waitFor();
        await shot.run(page);
        const file = join(outDir, `${shot.name}-${viewportName}-${theme}.png`);
        await page.screenshot({ path: file });
        console.log(file);
        await page.close();
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await demo.stop();
}
