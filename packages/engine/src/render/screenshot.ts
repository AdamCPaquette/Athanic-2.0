import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Browser, Page } from "playwright-core";
import { type DomMetrics, measureDom } from "../check/dom.ts";
import { launchBrowser } from "./browser.ts";
import { sliceIntoTiles, writeOverview } from "./tiles.ts";

export interface ViewportSpec {
  name: "desktop" | "mobile";
  width: number;
  height: number;
  scale: number;
}

export const VIEWPORTS: ViewportSpec[] = [
  // 680px is a mail client's reading pane. At 2x, a 600px email is drawn 1200px wide, the
  // same scale as the reference emails, so sizes can be compared directly between them.
  { name: "desktop", width: 680, height: 750, scale: 2 },
  { name: "mobile", width: 390, height: 750, scale: 2 },
];

export interface ViewportRender {
  viewport: ViewportSpec;
  full: string;
  overview: string;
  tiles: string[];
  metrics: DomMetrics;
}

export interface RenderOptions {
  browser?: Browser;
  /** Block web fonts, approximating clients such as Gmail that ignore them. */
  blockWebFonts?: boolean;
}

async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      Array.from(document.images)
        .filter((img) => !img.complete)
        .map(
          (img) =>
            new Promise<void>((resolve) => {
              img.addEventListener("load", () => resolve(), { once: true });
              img.addEventListener("error", () => resolve(), { once: true });
            }),
        ),
    );
  });
}

/** Renders compiled email HTML at desktop and mobile widths and measures the live DOM. */
export async function renderEmail(
  htmlFile: string,
  outDir: string,
  opts: RenderOptions = {},
): Promise<ViewportRender[]> {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  const browser = opts.browser ?? (await launchBrowser());
  const results: ViewportRender[] = [];
  try {
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: viewport.scale,
        isMobile: viewport.name === "mobile",
        colorScheme: "light",
      });
      // The TypeScript loader wraps named functions in a helper that does not exist in the page.
      await context.addInitScript("globalThis.__name = (fn) => fn");
      const page = await context.newPage();
      if (opts.blockWebFonts) {
        await page.route(/\.(woff2?|ttf|otf)(\?|$)|fonts\.googleapis\.com|use\.typekit\.net/, (r) =>
          r.abort(),
        );
      }
      await page.goto(pathToFileURL(path.resolve(htmlFile)).href, { waitUntil: "load" });
      await settle(page);
      const metrics = await measureDom(page);
      const full = path.join(outDir, `${viewport.name}-full.png`);
      await page.screenshot({ path: full, fullPage: true });
      const overview = path.join(outDir, `${viewport.name}-overview.jpg`);
      await writeOverview(full, overview);
      const tiles = await sliceIntoTiles(full, outDir, viewport.name, {
        tileHeight: Math.round(viewport.height * viewport.scale),
        overlap: Math.round(60 * viewport.scale),
      });
      if (viewport.name === "desktop") {
        // The email alone, with no window around it: what a like-for-like comparison uses.
        // Clipped, not resized: narrowing the window would trigger the email's mobile layout.
        await page.screenshot({
          path: path.join(outDir, "email-only.png"),
          fullPage: true,
          clip: {
            x: metrics.containerLeft,
            y: 0,
            width: metrics.containerWidth,
            height: metrics.scrollHeight,
          },
        });
      }
      results.push({ viewport, full, overview, tiles, metrics });
      await context.close();
    }
  } finally {
    if (!opts.browser) await browser.close();
  }
  return results;
}

/** One full-length screenshot at a single width, for comparing emails like for like. */
export async function captureFull(
  htmlFile: string,
  outFile: string,
  width: number,
  scale = 2,
): Promise<void> {
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({
      viewport: { width, height: 1000 },
      deviceScaleFactor: scale,
      colorScheme: "light",
    });
    const page = await context.newPage();
    await page.goto(pathToFileURL(path.resolve(htmlFile)).href, { waitUntil: "load" });
    await settle(page);
    await mkdir(path.dirname(outFile), { recursive: true });
    await page.screenshot({ path: outFile, fullPage: true });
  } finally {
    await browser.close();
  }
}
