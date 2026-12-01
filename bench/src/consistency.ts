import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { runWithClaudeCli } from "@athanic/engine";
import { type BenchCase, listCases } from "./cases.ts";
import { composePair, normalise } from "./judge.ts";
import { runDir } from "./run.ts";

const SYSTEM = `You are a brand manager checking whether two emails belong to one consistent email system.

\`pair-NN.jpg\` shows two emails side by side, top to bottom at reading size: A on the left, B on the right. They are two different campaigns from the same brand, so their content, length and imagery will differ. That is expected and is not inconsistency.

Read every pair image, then rate how consistently the two share one system, from 1 (they look like two different brands) to 5 (unmistakably the same system), on each of:
- chrome: header, navigation and footer
- type: typefaces, sizes, case and hierarchy
- components: buttons, links, dividers, cards
- layout: container width, margins, spacing rhythm, how images are framed

Reply with the JSON object only.`;

const score = { type: "integer", minimum: 1, maximum: 5 };
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["chrome", "type", "components", "layout", "note"],
  properties: {
    chrome: score,
    type: score,
    components: score,
    layout: score,
    note: { type: "string" },
  },
};

interface Rating {
  chrome: number;
  type: number;
  components: number;
  layout: number;
  note: string;
}

/**
 * Rates, per brand, how consistent that brand's two emails are with each other. Run on
 * "real" it rates the brand's own two held-out emails, which is the level to match: a real
 * brand is not perfectly consistent with itself either.
 */
export async function rateConsistency(run: string, only?: string[]): Promise<void> {
  const byBrand = new Map<string, BenchCase[]>();
  for (const c of listCases(only)) byBrand.set(c.brand, [...(byBrand.get(c.brand) ?? []), c]);
  const shot = (c: BenchCase) =>
    run === "real"
      ? path.join(c.targetDir, "full.jpg")
      : path.join(runDir(run), c.id, "render", "email-only.png");
  const rows: { brand: string; mean: number; rating: Rating }[] = [];
  await Promise.all(
    [...byBrand.entries()].map(async ([brand, cases]) => {
      const [first, second] = cases;
      if (!first || !second || !existsSync(shot(first)) || !existsSync(shot(second))) return;
      const work = mkdtempSync(path.join(tmpdir(), "consistency-"));
      await composePair(await normalise(shot(first)), await normalise(shot(second)), work);
      const result = await runWithClaudeCli({
        label: `consistency:${run}/${brand}`,
        systemPrompt: SYSTEM,
        prompt: `Brand: ${first.brandName}. Rate the consistency of emails A and B.`,
        cwd: work,
        fileTools: ["Read", "Glob"],
        schema: SCHEMA,
        effort: "medium",
        timeoutMs: 10 * 60_000,
      });
      const rating = (result.structured ?? JSON.parse(result.text)) as Rating;
      const mean = (rating.chrome + rating.type + rating.components + rating.layout) / 4;
      rows.push({ brand, mean, rating });
    }),
  );
  rows.sort((a, b) => a.brand.localeCompare(b.brand));
  for (const row of rows) console.log(`${row.brand}: ${row.mean.toFixed(2)} — ${row.rating.note}`);
  const overall = rows.reduce((s, r) => s + r.mean, 0) / Math.max(1, rows.length);
  console.log(`\n${run}: consistency ${overall.toFixed(2)} of 5 across ${rows.length} brands`);
  if (run !== "real") {
    writeFileSync(
      path.join(runDir(run), "consistency.json"),
      JSON.stringify({ run, overall, brands: rows }, null, 2),
    );
  }
}
