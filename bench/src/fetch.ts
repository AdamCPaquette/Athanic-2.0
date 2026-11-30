import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { launchBrowser } from "@athanic/engine/render";
import { sliceIntoTiles, writeOverview } from "@athanic/engine/tiles";
import { brandDir, listBrands, readSources, type SourceEmail } from "./paths.ts";

const USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

/** Every real email is normalised to this width so tiles are read at one consistent scale. */
export const REFERENCE_WIDTH = 1200;

/**
 * Downloads the real emails named in each brand's sources.json. Third-party material is
 * fetched on demand and never committed.
 */
export async function fetchBrands(only?: string[]): Promise<void> {
  const browser = await launchBrowser();
  const context = await browser.newContext({ userAgent: USER_AGENT });
  try {
    for (const slug of only?.length ? only : listBrands()) {
      const sources = readSources(slug);
      const groups: [string, SourceEmail[]][] = [
        ["refs", sources.refs],
        ["heldout", sources.heldout],
        ["judge", sources.judge ?? []],
      ];
      for (const [group, emails] of groups) {
        for (const email of emails) {
          const dir = path.join(brandDir(slug), group, email.id);
          const full = path.join(dir, "full.jpg");
          if (existsSync(full)) continue;
          const page = await context.newPage();
          await page.goto(email.page, { waitUntil: "domcontentloaded", timeout: 45_000 });
          const html = await page.content();
          await page.close();
          const shot = html.match(/https:\/\/pub-[a-z0-9]+\.r2\.dev\/[^" )]+_screenshot\.jpg/)?.[0];
          if (!shot) throw new Error(`No screenshot found on ${email.page}`);
          const response = await fetch(shot);
          if (!response.ok) throw new Error(`Download failed (${response.status}): ${shot}`);
          await mkdir(dir, { recursive: true });
          await writeFile(full, Buffer.from(await response.arrayBuffer()));
          await writeOverview(full, path.join(dir, "overview.jpg"));
          const tiles = await sliceIntoTiles(full, dir, "tile", {
            width: REFERENCE_WIDTH,
            tileHeight: 1500,
            overlap: 90,
            format: "jpeg",
          });
          console.log(`${slug}/${group}/${email.id}: ${tiles.length} tiles`);
        }
      }
    }
  } finally {
    await browser.close();
  }
}
