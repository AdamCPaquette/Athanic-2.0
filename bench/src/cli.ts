import { tmpdir } from "node:os";
import { parseArgs } from "node:util";
import type { DesignMode, Imagery, Medium } from "@athanic/engine";
import { indexAssets, restoreAssets } from "./assets.ts";
import { buildComparison, modeArms, parseArm } from "./compare.ts";
import { rateConsistency } from "./consistency.ts";
import { extractionAudit, injectionTrial } from "./fact-trials.ts";
import { fetchBrands } from "./fetch.ts";
import { grabPage } from "./grab.ts";
import { agreement, judgeRun } from "./judge.ts";
import { stockLibraries } from "./library.ts";
import { prep } from "./prep.ts";
import { benchFacts, benchRecommend, fetchCatalogs } from "./products.ts";
import { replay } from "./replay.ts";
import { buildReview } from "./review.ts";
import { runBench } from "./run.ts";
import { writeSheets } from "./sheet.ts";

const USAGE = `bench <command>

  fetch [brand...] [--again]  Download the real emails and the brand assets named in the manifests.
  index-assets [dir...]       Record each asset's source URL by matching it to grabbed pages.
  prep kit|brief [brand...]   Build brand kits, or briefs for the held-out emails.
  library [brand...]          Stock each brand's section library (for hybrid and library modes).
  run --name <run> [--cases a,b|smoke] [--mode bespoke|hybrid|library] [--medium html|mjml] [--review]
      [--model id] [--designer-model id] [--reviewer-model id] [--inspector-model id]
      [--imagery generate|assets-only|zones] [--designer-budget usd] [--concurrency n]
                              Design every selected case into bench/runs/<run>. A model id
                              with a "/" runs through OpenRouter. --reviewer-model is the art
                              director's seat, --inspector-model the retoucher's. assets-only
                              forbids generated images: the brand's own photos, cropped at most.
                              zones stops at the zoned first draft, with an image zone where
                              an image would have been generated, and times that first reveal.
  judge <run> [--against real|<run>] [--cases a,b]
                              Blind pairwise comparison, both orderings, on the seat.
  sheet <run> [run...] [--cases a,b]
                              One image per case: each run's email beside the real one.
  compare <name> --library <run> --hybrid <run> --bespoke <run> [--cases a,b]
  compare <name> --arm key=run=Name [--arm ...] [--cases a,b]
                              Build the blind page comparing creativity modes, or designer
                              models, case by case.
  replay <run> [run...] --model <id> [--seat retoucher|art-director] [--reference id]
      [--cases a,b] [--concurrency n]
                              Would another model have caught what the reviewers caught? Runs
                              that model's retoucher on each finished email and compares its
                              findings, image by image, with those in result.json; and runs its
                              art director beside the reference's (default: the engine's model)
                              to compare verdicts. Designs nothing. Writes replay-*.json and .md
                              into each run; delete them to replay again.
  agreement <run>             Compare the judge's outcomes with a person's blind picks.
  consistency <run>|real [--cases a,b]
                              Rate how consistent each brand's two emails are with each other.
  review <run>                Build the blind review page: generated beside real, sides shuffled.
  grab <url> <dir>            Save a public page's screenshot, images, text, fonts and colours.
  catalog [brand...] [--again]
                              Snapshot each brand's Shopify catalogue into bench/catalogs.
  recommend [--cases a,b] [--model id] [--brief rough|full] [--concurrency n]
                              Recommend products for each case's brief and compare the picks
                              with what the brand's real email featured. A rough brief is the
                              campaign line and goal only, as a user would type it.
  facts [--runs a,b] [--cases a,b] [--names] [--model id] [--runs-dir dir] [--concurrency n]
                              Check the product facts in every designed email whose brand
                              has a catalogue snapshot. --names has a model read each email
                              for product names first. Claims are written to bench/catalogs.
  facts-inject [--count n] [--offset n] [--runs a,b] [--cases a,b] [--runs-dir dir]
                              Have a model write false product facts into a sample of the
                              designed emails and count how many the fact check flags.
  facts-audit [--count n] [--offset n] [--runs a,b] [--cases a,b] [--runs-dir dir]
                              Have a model list every price, discount, code, date and offer in
                              a sample of the designed emails and show what the check's own
                              reading missed.
`;

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  if (command === "fetch") {
    const again = rest.includes("--again");
    await fetchBrands(
      rest.filter((r) => r !== "--again"),
      again,
    );
    return restoreAssets();
  }
  if (command === "index-assets") return indexAssets(rest.length ? rest : [tmpdir()]);
  if (command === "prep" && rest[0]) return prep(rest[0], rest.slice(1));
  if (command === "library") return stockLibraries(rest);
  if (command === "grab" && rest[0] && rest[1]) return grabPage(rest[0], rest[1]);
  if (command === "catalog") {
    return fetchCatalogs(
      rest.filter((r) => r !== "--again"),
      rest.includes("--again"),
    );
  }
  if (command === "recommend") {
    const { values } = parseArgs({
      args: rest,
      options: {
        cases: { type: "string" },
        model: { type: "string" },
        brief: { type: "string", default: "rough" },
        concurrency: { type: "string" },
      },
    });
    if (values.brief !== "full" && values.brief !== "rough") {
      throw new Error("--brief is full or rough");
    }
    return benchRecommend({
      cases: values.cases?.split(","),
      model: values.model,
      brief: values.brief,
      concurrency: values.concurrency ? Number(values.concurrency) : undefined,
    });
  }
  if (command === "facts-inject" || command === "facts-audit") {
    const { values } = parseArgs({
      args: rest,
      options: {
        "runs-dir": { type: "string" },
        runs: { type: "string" },
        cases: { type: "string" },
        count: { type: "string" },
        offset: { type: "string" },
        concurrency: { type: "string" },
      },
    });
    const trial = command === "facts-inject" ? injectionTrial : extractionAudit;
    return trial({
      runsDir: values["runs-dir"],
      runs: values.runs?.split(","),
      cases: values.cases?.split(","),
      count: values.count ? Number(values.count) : undefined,
      offset: values.offset ? Number(values.offset) : undefined,
      concurrency: values.concurrency ? Number(values.concurrency) : undefined,
    });
  }
  if (command === "facts") {
    const { values } = parseArgs({
      args: rest,
      options: {
        "runs-dir": { type: "string" },
        runs: { type: "string" },
        cases: { type: "string" },
        names: { type: "boolean", default: false },
        model: { type: "string" },
        concurrency: { type: "string" },
      },
    });
    return benchFacts({
      runsDir: values["runs-dir"],
      runs: values.runs?.split(","),
      cases: values.cases?.split(","),
      names: values.names,
      model: values.model,
      concurrency: values.concurrency ? Number(values.concurrency) : undefined,
    });
  }
  if (command === "run") {
    const { values } = parseArgs({
      args: rest,
      options: {
        name: { type: "string" },
        cases: { type: "string" },
        medium: { type: "string" },
        mode: { type: "string" },
        review: { type: "boolean", default: false },
        model: { type: "string" },
        "designer-model": { type: "string" },
        "reviewer-model": { type: "string" },
        "inspector-model": { type: "string" },
        imagery: { type: "string" },
        "designer-budget": { type: "string" },
        effort: { type: "string" },
        concurrency: { type: "string" },
      },
    });
    if (!values.name) throw new Error("run needs --name");
    if (values.imagery && !["generate", "assets-only", "zones"].includes(values.imagery)) {
      throw new Error("--imagery is generate, assets-only or zones");
    }
    await runBench({
      name: values.name,
      cases: values.cases?.split(","),
      medium: values.medium as Medium | undefined,
      mode: values.mode as DesignMode | undefined,
      review: values.review,
      model: values.model,
      designerModel: values["designer-model"],
      reviewerModel: values["reviewer-model"],
      inspectorModel: values["inspector-model"],
      imagery: values.imagery as Imagery | undefined,
      designerBudgetUsd: values["designer-budget"] ? Number(values["designer-budget"]) : undefined,
      effort: values.effort as "medium" | "high" | "xhigh" | undefined,
      concurrency: values.concurrency ? Number(values.concurrency) : undefined,
    });
    return;
  }
  if (command === "judge" && rest[0]) {
    const { values } = parseArgs({
      args: rest.slice(1),
      options: { against: { type: "string", default: "real" }, cases: { type: "string" } },
    });
    await judgeRun(rest[0], values.against, values.cases?.split(","));
    return;
  }
  if (command === "sheet" && rest[0]) {
    const { values, positionals } = parseArgs({
      args: rest,
      options: { cases: { type: "string" } },
      allowPositionals: true,
    });
    await writeSheets(positionals, values.cases?.split(","));
    return;
  }
  if (command === "consistency" && rest[0]) {
    const { values } = parseArgs({
      args: rest.slice(1),
      options: { cases: { type: "string" } },
    });
    return rateConsistency(rest[0], values.cases?.split(","));
  }
  if (command === "replay" && rest[0]) {
    const { values, positionals } = parseArgs({
      args: rest,
      options: {
        model: { type: "string" },
        seat: { type: "string", multiple: true },
        reference: { type: "string" },
        cases: { type: "string" },
        concurrency: { type: "string" },
      },
      allowPositionals: true,
    });
    if (!values.model) throw new Error("replay needs --model");
    const seats = values.seat as ("retoucher" | "art-director")[] | undefined;
    if (seats?.some((s) => s !== "retoucher" && s !== "art-director")) {
      throw new Error("--seat is retoucher or art-director");
    }
    await replay({
      runs: positionals,
      model: values.model,
      seats,
      reference: values.reference,
      cases: values.cases?.split(","),
      concurrency: values.concurrency ? Number(values.concurrency) : undefined,
    });
    return;
  }
  if (command === "agreement" && rest[0]) return agreement(rest[0]);
  if (command === "compare" && rest[0]) {
    const { values } = parseArgs({
      args: rest.slice(1),
      options: {
        library: { type: "string" },
        hybrid: { type: "string" },
        bespoke: { type: "string" },
        arm: { type: "string", multiple: true },
        cases: { type: "string" },
      },
    });
    const { cases, arm, ...modes } = values;
    await buildComparison(
      rest[0],
      arm ? arm.map(parseArm) : modeArms(modes),
      arm ? "model" : "mode",
      cases?.split(","),
    );
    return;
  }
  if (command === "review" && rest[0]) {
    await buildReview(rest[0]);
    return;
  }
  console.log(USAGE);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
