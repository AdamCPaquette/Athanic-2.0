import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  DEFAULT_DESIGN_MODEL,
  generatedImagesIn,
  type ImageDefects,
  inspectImages,
  reviewDraft,
  runnerFor,
} from "@athanic/engine";
import { runDir } from "./run.ts";

/**
 * Replays a reviewer seat on emails that are already designed, to ask whether another model
 * would have caught what the reviewer on record caught. Nothing is designed and no image is
 * made: the candidate looks at each finished email in a temporary copy.
 */

export interface ImageComparison {
  file: string;
  flaggedBy: "both" | "recorded" | "candidate" | "neither";
  /** The defects in the case's result.json. */
  recorded: string[];
  candidate: string[];
}

export interface FindingsComparison {
  images: ImageComparison[];
  /** Findings that name a file which was not among the images inspected. */
  unmatched: ImageDefects[];
}

/** The inspected file a finding refers to, allowing for a path written another way. */
function matchFile(named: string, files: string[]): string | undefined {
  if (files.includes(named)) return named;
  const sameName = files.filter((f) => path.basename(f) === path.basename(named));
  return sameName.length === 1 ? sameName[0] : undefined;
}

/** Sets two retouchers' findings side by side, one row for every image inspected. */
export function compareFindings(
  files: string[],
  recorded: ImageDefects[],
  candidate: ImageDefects[],
): FindingsComparison {
  const unmatched: ImageDefects[] = [];
  const byFile = (findings: ImageDefects[]) => {
    const map = new Map<string, string[]>();
    for (const finding of findings) {
      if (!finding.defects.length) continue;
      const file = matchFile(finding.file, files);
      if (file) map.set(file, [...(map.get(file) ?? []), ...finding.defects]);
      else unmatched.push(finding);
    }
    return map;
  };
  const onRecord = byFile(recorded);
  const found = byFile(candidate);
  const images = files.map((file): ImageComparison => {
    const r = onRecord.get(file) ?? [];
    const c = found.get(file) ?? [];
    const flaggedBy = r.length
      ? c.length
        ? "both"
        : "recorded"
      : c.length
        ? "candidate"
        : "neither";
    return { file, flaggedBy, recorded: r, candidate: c };
  });
  return { images, unmatched };
}

export interface Tally {
  images: number;
  both: number;
  recordedOnly: number;
  candidateOnly: number;
  neither: number;
  /** Share of images on which the two agree, flawed or clean. */
  agreement: number;
  /** Share of the images flagged on record that the candidate flagged too. */
  caught: number | null;
  /**
   * Agreement beyond what two reviewers flagging at these rates would reach by chance. Most
   * images are clean, so raw agreement is high even for a reviewer who flags nothing.
   */
  kappa: number | null;
}

export function tally(images: ImageComparison[]): Tally {
  const count = (by: ImageComparison["flaggedBy"]) =>
    images.filter((i) => i.flaggedBy === by).length;
  const n = images.length;
  const both = count("both");
  const recordedOnly = count("recorded");
  const candidateOnly = count("candidate");
  const neither = count("neither");
  const agreement = n ? (both + neither) / n : 1;
  const recordedRate = n ? (both + recordedOnly) / n : 0;
  const candidateRate = n ? (both + candidateOnly) / n : 0;
  const chance = recordedRate * candidateRate + (1 - recordedRate) * (1 - candidateRate);
  return {
    images: n,
    both,
    recordedOnly,
    candidateOnly,
    neither,
    agreement,
    caught: both + recordedOnly ? both / (both + recordedOnly) : null,
    kappa: n && chance < 1 ? (agreement - chance) / (1 - chance) : null,
  };
}

type Verdict = "send" | "revise";

export interface VerdictTally {
  cases: number;
  same: number;
  bothSend: number;
  bothRevise: number;
  /** The candidate would send what the reference would revise: the costly disagreement. */
  onlyCandidateSends: number;
  onlyReferenceSends: number;
}

export function tallyVerdicts(pairs: { candidate: Verdict; reference: Verdict }[]): VerdictTally {
  const count = (candidate: Verdict, reference: Verdict) =>
    pairs.filter((p) => p.candidate === candidate && p.reference === reference).length;
  const bothSend = count("send", "send");
  const bothRevise = count("revise", "revise");
  return {
    cases: pairs.length,
    same: bothSend + bothRevise,
    bothSend,
    bothRevise,
    onlyCandidateSends: count("send", "revise"),
    onlyReferenceSends: count("revise", "send"),
  };
}

interface Failure {
  id: string;
  error: string;
}

export interface RetoucherCase extends FindingsComparison {
  id: string;
  /** The model whose findings are on record for this case. */
  recordedBy: string;
  seatUsd: number;
}

export interface RetoucherReplay {
  run: string;
  seat: "retoucher";
  candidate: string;
  at: string;
  totals: Tally;
  cases: RetoucherCase[];
  failed: Failure[];
}

interface Review {
  model: string;
  verdict: Verdict;
  /** The review.md this art director wrote. */
  notes: string;
  seatUsd: number;
}

export interface ArtDirectorCase {
  id: string;
  same: boolean;
  candidate: Review;
  reference: Review;
}

export interface ArtDirectorReplay {
  run: string;
  seat: "art-director";
  candidate: string;
  reference: string;
  at: string;
  totals: VerdictTally;
  cases: ArtDirectorCase[];
  failed: Failure[];
}

export interface ReplayOptions {
  runs: string[];
  /** The candidate model. */
  model: string;
  seats?: ("retoucher" | "art-director")[];
  /** The art director the candidate is compared with. Defaults to the engine's default model. */
  reference?: string;
  cases?: string[];
  concurrency?: number;
}

interface StoredResult {
  model?: string | null;
  inspectorModel?: string | null;
  imageDefects?: ImageDefects[];
}

const slug = (model: string) => model.replace(/[^\w.-]+/g, "_");
const percent = (share: number | null) => (share === null ? "n/a" : `${Math.round(share * 100)}%`);

/** Files a reviewer must not see: they hold the verdicts and findings being compared against. */
const EARLIER_VERDICTS = ["review.md", "review.verdict", "result.json"];

/** The cases of a run that finished, optionally narrowed to the ones named. */
function finishedCases(run: string, only?: string[]): string[] {
  if (!existsSync(runDir(run))) throw new Error(`No run called ${run}.`);
  return readdirSync(runDir(run), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(runDir(run), d.name, "result.json")))
    .map((d) => d.name)
    .filter((id) => !only?.length || only.includes(id))
    .sort();
}

/** Runs `job` over `items`, a few at a time. */
async function pool<T>(items: T[], size: number, job: (item: T) => Promise<void>): Promise<void> {
  const queue = [...items];
  const workers = Array.from({ length: Math.min(size, queue.length) }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await job(item);
  });
  await Promise.all(workers);
}

/**
 * Has the candidate retoucher inspect one finished email. It works in a copy holding only
 * what the retoucher is given, so the findings on record cannot reach it and the case's own
 * directory is never touched.
 */
async function replayRetoucher(run: string, id: string, model: string): Promise<RetoucherCase> {
  const caseDir = path.join(runDir(run), id);
  const result = JSON.parse(
    readFileSync(path.join(caseDir, "result.json"), "utf8"),
  ) as StoredResult;
  const html = readFileSync(path.join(caseDir, "email.compiled.html"), "utf8");
  const files = generatedImagesIn(html, caseDir);
  const workDir = mkdtempSync(path.join(tmpdir(), `replay-inspect-${id}-`));
  try {
    for (const given of [
      "images",
      "assets",
      "brand/assets",
      "email.html",
      "email.json",
      "email.mjml",
    ]) {
      const from = path.join(caseDir, given);
      if (existsSync(from)) cpSync(from, path.join(workDir, given), { recursive: true });
    }
    const found = await inspectImages({
      workDir,
      html,
      label: `replay:inspect:${run}/${id}`,
      model,
      runner: runnerFor(model),
    });
    return {
      id,
      recordedBy: result.inspectorModel ?? result.model ?? DEFAULT_DESIGN_MODEL,
      seatUsd: found.agent?.seatUsd ?? 0,
      ...compareFindings(files, result.imageDefects ?? [], found.images),
    };
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

/** One art director's review of a finished email, made in a copy without any earlier review. */
async function reviewCopy(
  run: string,
  id: string,
  model: string,
  role: "candidate" | "reference",
): Promise<Review> {
  const caseDir = path.join(runDir(run), id);
  const workDir = mkdtempSync(path.join(tmpdir(), `replay-review-${id}-`));
  try {
    cpSync(caseDir, workDir, {
      recursive: true,
      filter: (src) => !EARLIER_VERDICTS.includes(path.relative(caseDir, src)),
    });
    const review = await reviewDraft({
      workDir,
      label: `replay:review:${run}/${id}:${role}`,
      model,
    });
    const notesFile = path.join(workDir, "review.md");
    return {
      model,
      verdict: review.verdict,
      notes: existsSync(notesFile) ? readFileSync(notesFile, "utf8").trim() : "",
      seatUsd: review.agent.seatUsd,
    };
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

/**
 * The reference's reviews already made for this run while replaying other candidates. A
 * finished email's reference review does not depend on the candidate, so it is made once and
 * every candidate is compared with the same notes.
 */
function referenceReviews(run: string, reference: string): Map<string, Review> {
  const known = new Map<string, Review>();
  for (const name of readdirSync(runDir(run))) {
    if (!/^replay-art-director-.*\.json$/.test(name)) continue;
    const earlier = saved<ArtDirectorReplay>(path.join(runDir(run), name));
    for (const c of earlier?.cases ?? []) {
      if (c.reference.model === reference && !known.has(c.id)) known.set(c.id, c.reference);
    }
  }
  return known;
}

/** The replay already saved for this run and candidate, so an interrupted replay resumes. */
function saved<T>(file: string): T | undefined {
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as T) : undefined;
}

function retoucherPage(replay: RetoucherReplay): string {
  const t = replay.totals;
  const lines = [
    `# Retoucher replay: ${replay.candidate} against the record, ${replay.run}`,
    "",
    `${t.images} images in ${replay.cases.length} emails. Flagged by both: ${t.both}. Only on record: ${t.recordedOnly}. Only by ${replay.candidate}: ${t.candidateOnly}. Clean for both: ${t.neither}.`,
    "",
    `Agreement ${percent(t.agreement)}, kappa ${t.kappa === null ? "n/a" : t.kappa.toFixed(2)}. Of the ${t.both + t.recordedOnly} images flagged on record, ${replay.candidate} flagged ${t.both}.`,
    "",
    "An image flagged by both is not always flagged for the same defect: read the two lists.",
  ];
  for (const c of replay.cases) {
    const flagged = c.images.filter((i) => i.flaggedBy !== "neither");
    lines.push(
      "",
      `## ${c.id}`,
      "",
      `${c.images.length} images, ${flagged.length} flagged by either.`,
    );
    for (const image of flagged) {
      const who = {
        both: "both",
        recorded: "only on record",
        candidate: `only ${replay.candidate}`,
      };
      lines.push("", `### \`${image.file}\`: ${who[image.flaggedBy as keyof typeof who]}`, "");
      for (const d of image.recorded) lines.push(`- On record (${c.recordedBy}): ${d}`);
      for (const d of image.candidate) lines.push(`- ${replay.candidate}: ${d}`);
    }
    for (const stray of c.unmatched) {
      lines.push(
        "",
        `Named a file that was not inspected, \`${stray.file}\`: ${stray.defects.join(" ")}`,
      );
    }
  }
  for (const f of replay.failed) lines.push("", `## ${f.id}`, "", `Failed: ${f.error}`);
  return `${lines.join("\n")}\n`;
}

function artDirectorPage(replay: ArtDirectorReplay): string {
  const t = replay.totals;
  const lines = [
    `# Art director replay: ${replay.candidate} beside ${replay.reference}, ${replay.run}`,
    "",
    `Both reviewed the same final email, each in its own copy. Same verdict in ${t.same} of ${t.cases}: both revise ${t.bothRevise}, both send ${t.bothSend}, only ${replay.candidate} sends ${t.onlyCandidateSends}, only ${replay.reference} sends ${t.onlyReferenceSends}.`,
  ];
  for (const c of replay.cases) {
    lines.push(
      "",
      `## ${c.id}: ${c.same ? "same verdict" : "DIFFERENT verdicts"}`,
      "",
      `### ${c.candidate.model} (candidate): ${c.candidate.verdict}`,
      "",
      c.candidate.notes || "(no notes written)",
      "",
      `### ${c.reference.model} (reference): ${c.reference.verdict}`,
      "",
      c.reference.notes || "(no notes written)",
    );
  }
  for (const f of replay.failed) lines.push("", `## ${f.id}`, "", `Failed: ${f.error}`);
  return `${lines.join("\n")}\n`;
}

/**
 * Replays one seat over one run. The summary is rewritten after every case, so a replay that
 * is interrupted keeps what it has; delete the summary file to start it over.
 */
async function replaySeat<C extends { id: string }, R extends { cases: C[]; failed: Failure[] }>(
  file: string,
  ids: string[],
  concurrency: number,
  one: (id: string) => Promise<C>,
  summarise: (cases: C[], failed: Failure[]) => R,
  page: (replay: R) => string,
): Promise<R> {
  // Every saved case is kept, so replaying a few cases never drops the rest from the summary.
  const cases = saved<R>(file)?.cases ?? [];
  const failed: Failure[] = [];
  const write = () => {
    cases.sort((a, b) => a.id.localeCompare(b.id));
    const replay = summarise(cases, failed);
    writeFileSync(file, JSON.stringify(replay, null, 2));
    writeFileSync(file.replace(/\.json$/, ".md"), page(replay));
    return replay;
  };
  const todo = ids.filter((id) => !cases.some((c) => c.id === id));
  await pool(todo, concurrency, async (id) => {
    try {
      cases.push(await one(id));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`${id}: FAILED — ${message}`);
      failed.push({ id, error: message });
    }
    write();
  });
  return write();
}

/** Replays the chosen seats over every finished case of each run, one summary per run and seat. */
export async function replay(
  opts: ReplayOptions,
): Promise<{ retoucher: RetoucherReplay[]; artDirector: ArtDirectorReplay[] }> {
  const seats = opts.seats ?? ["retoucher", "art-director"];
  const reference = opts.reference ?? DEFAULT_DESIGN_MODEL;
  const concurrency = opts.concurrency ?? 3;
  const at = new Date().toISOString();
  const retoucher: RetoucherReplay[] = [];
  const artDirector: ArtDirectorReplay[] = [];
  for (const run of opts.runs) {
    const ids = finishedCases(run, opts.cases);
    if (!ids.length) throw new Error(`Run ${run} has no finished case to replay.`);
    if (seats.includes("retoucher")) {
      const file = path.join(runDir(run), `replay-retoucher-${slug(opts.model)}.json`);
      const done = await replaySeat<RetoucherCase, RetoucherReplay>(
        file,
        ids,
        concurrency,
        async (id) => {
          const c = await replayRetoucher(run, id, opts.model);
          const t = tally(c.images);
          console.log(
            `${run}/${id} retoucher: ${t.images} images — both ${t.both}, only on record ${t.recordedOnly}, only ${opts.model} ${t.candidateOnly}`,
          );
          return c;
        },
        (cases, failed) => ({
          run,
          seat: "retoucher",
          candidate: opts.model,
          at,
          totals: tally(cases.flatMap((c) => c.images)),
          cases,
          failed,
        }),
        retoucherPage,
      );
      retoucher.push(done);
      console.log(`Wrote ${file}`);
    }
    if (seats.includes("art-director")) {
      const file = path.join(runDir(run), `replay-art-director-${slug(opts.model)}.json`);
      const known = referenceReviews(run, reference);
      const done = await replaySeat<ArtDirectorCase, ArtDirectorReplay>(
        file,
        ids,
        concurrency,
        async (id) => {
          const [candidate, ref] = await Promise.all([
            reviewCopy(run, id, opts.model, "candidate"),
            known.get(id) ?? reviewCopy(run, id, reference, "reference"),
          ]);
          console.log(
            `${run}/${id} art director: ${opts.model} ${candidate.verdict}, ${reference} ${ref.verdict}`,
          );
          return { id, same: candidate.verdict === ref.verdict, candidate, reference: ref };
        },
        (cases, failed) => ({
          run,
          seat: "art-director",
          candidate: opts.model,
          reference,
          at,
          totals: tallyVerdicts(
            cases.map((c) => ({ candidate: c.candidate.verdict, reference: c.reference.verdict })),
          ),
          cases,
          failed,
        }),
        artDirectorPage,
      );
      artDirector.push(done);
      console.log(`Wrote ${file}`);
    }
  }
  if (retoucher.length) {
    const t = tally(retoucher.flatMap((r) => r.cases.flatMap((c) => c.images)));
    console.log(
      `\nRetoucher, ${opts.model} against the record: ${t.images} images — flagged by both ${t.both}, only on record ${t.recordedOnly}, only ${opts.model} ${t.candidateOnly}, clean for both ${t.neither}. Agreement ${percent(t.agreement)}, kappa ${t.kappa?.toFixed(2) ?? "n/a"}; caught ${percent(t.caught)} of what is on record.`,
    );
  }
  if (artDirector.length) {
    const t = tallyVerdicts(
      artDirector.flatMap((r) =>
        r.cases.map((c) => ({ candidate: c.candidate.verdict, reference: c.reference.verdict })),
      ),
    );
    console.log(
      `Art director, ${opts.model} beside ${reference}: same verdict in ${t.same} of ${t.cases} — both revise ${t.bothRevise}, both send ${t.bothSend}, only ${opts.model} sends ${t.onlyCandidateSends}, only ${reference} sends ${t.onlyReferenceSends}.`,
    );
  }
  return { retoucher, artDirector };
}
