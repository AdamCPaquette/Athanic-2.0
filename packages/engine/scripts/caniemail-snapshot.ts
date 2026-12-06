/**
 * Refreshes the vendored slice of caniemail.com's support data that the client checks read.
 *
 *   pnpm tsx packages/engine/scripts/caniemail-snapshot.ts [data.json]
 *   pnpm format
 *
 * With no argument the data is downloaded from caniemail's public API; pass a saved copy of
 * https://www.caniemail.com/api/data.json to work offline. Only the features the checks name
 * and only the clients the product targets are kept, so a refresh is a small, readable diff.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { FEATURE_SLUGS } from "../src/check/clients/support.ts";

const API = "https://www.caniemail.com/api/data.json";
const OUT = path.resolve(import.meta.dirname, "../src/check/clients/caniemail.json");

/** caniemail's family and platform for each client the product decision names. */
const PLATFORMS: Record<string, [family: string, platform: string]> = {
  "gmail-web": ["gmail", "desktop-webmail"],
  "gmail-ios": ["gmail", "ios"],
  "gmail-android": ["gmail", "android"],
  "apple-mail-macos": ["apple-mail", "macos"],
  "apple-mail-ios": ["apple-mail", "ios"],
  // The new Outlook for Windows is the Outlook.com web client in a shell: one rendering engine.
  "outlook-new": ["outlook", "outlook-com"],
  // Classic Outlook for Windows, which lays email out with Word.
  "outlook-classic": ["outlook", "windows"],
};

interface ApiFeature {
  slug: string;
  title: string;
  url: string;
  last_test_date: string;
  stats: Record<string, Record<string, Record<string, string>>>;
  notes_by_num: Record<string, string> | null;
}

/**
 * Each platform lists its results oldest first, and the last one is current. JavaScript
 * reorders object keys that look like integers ("2019", "26"), so those keys are marked
 * before parsing to keep the file's own order.
 */
function parseKeepingOrder(text: string): { last_update_date: string; data: ApiFeature[] } {
  return JSON.parse(text.replace(/"(\d+)"(\s*:)/g, '"=$1"$2'));
}
const unmark = (key: string) => key.replace(/^=/, "");

async function main(): Promise<void> {
  const file = process.argv[2];
  const text = file ? readFileSync(file, "utf8") : await (await fetch(API)).text();
  const api = parseKeepingOrder(text);
  const features: Record<string, unknown> = {};
  for (const slug of [...FEATURE_SLUGS].sort()) {
    const feature = api.data.find((f) => f.slug === slug);
    if (!feature) throw new Error(`caniemail has no feature "${slug}"`);
    const notes = Object.fromEntries(
      Object.entries(feature.notes_by_num ?? {}).map(([n, note]) => [unmark(n), note]),
    );
    const support: Record<string, unknown> = {};
    for (const [client, [family, platform]] of Object.entries(PLATFORMS)) {
      const results = Object.entries(feature.stats[family]?.[platform] ?? {});
      const latest = results.at(-1);
      if (!latest) throw new Error(`caniemail has no ${family}/${platform} result for ${slug}`);
      const [version, result] = latest;
      const [value = "u", ...refs] = result.split(/\s+#/);
      support[client] = {
        value,
        version: unmark(version),
        notes: refs.map((n) => notes[n] ?? "").filter(Boolean),
      };
    }
    features[slug] = {
      title: feature.title,
      url: feature.url,
      tested: feature.last_test_date,
      support,
    };
  }
  const snapshot = {
    source: API,
    attribution:
      "Support data from caniemail.com, copyright (c) 2019 Rémi Parmentier, MIT licence (see CANIEMAIL-LICENSE).",
    updated: api.last_update_date,
    features,
  };
  writeFileSync(OUT, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`Wrote ${Object.keys(features).length} features, data of ${api.last_update_date}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
