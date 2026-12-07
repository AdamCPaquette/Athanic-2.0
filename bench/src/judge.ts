import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { runWithClaudeCli } from "@athanic/engine";
import sharp, { type OverlayOptions } from "sharp";
import { type BenchCase, listCases } from "./cases.ts";
import { BENCH_ROOT, brandDir } from "./paths.ts";
import { runDir } from "./run.ts";

type Side = "A" | "B";
type Pick = Side | "tie";

export interface Verdict {
  winner: Pick;
  margin: "slight" | "clear" | "decisive";
  brand_fidelity: Pick;
  craft: Pick;
  imagery: Pick;
  message: Pick;
  a_passes_as_real: boolean;
  b_passes_as_real: boolean;
  reason: string;
  a_defects: string[];
  b_defects: string[];
}

export interface CaseJudgement {
  id: string;
  /** 0 to 1: 0.5 is level with the opponent, 1 a clear win in both orderings. */
  score: number;
  /** A win or loss needs a clear verdict; slight leans and split orderings are ties. */
  outcome: "win" | "tie" | "loss";
  /** Each ordering's verdict from the candidate's side, such as "win clear" or "tie". */
  verdicts: string[];
  candidatePassesAsReal: number;
  opponentPassesAsReal: number;
  reasons: string[];
  candidateDefects: string[];
}

export interface JudgeSummary {
  run: string;
  against: string;
  at: string;
  cases: CaseJudgement[];
  wins: number;
  ties: number;
  losses: number;
  /** Share of cases at least level with the opponent. Against real emails this is the goal. */
  parity: number;
  /** Mean score across cases: 0.5 means level with the opponent. */
  preference: number;
  /** Share of judgements in which the candidate could pass as the brand's own email. */
  passesAsReal: number;
  seatUsd: number;
}

const pick = { type: "string", enum: ["A", "B", "tie"] };
const VERDICT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "winner",
    "margin",
    "brand_fidelity",
    "craft",
    "imagery",
    "message",
    "a_passes_as_real",
    "b_passes_as_real",
    "reason",
    "a_defects",
    "b_defects",
  ],
  properties: {
    winner: pick,
    margin: { type: "string", enum: ["slight", "clear", "decisive"] },
    brand_fidelity: pick,
    craft: pick,
    imagery: pick,
    message: pick,
    a_passes_as_real: { type: "boolean" },
    b_passes_as_real: { type: "boolean" },
    reason: { type: "string" },
    a_defects: { type: "array", items: { type: "string" } },
    b_defects: { type: "array", items: { type: "string" } },
  },
};

/**
 * Bumped whenever the judge's prompt or inputs change. Ledger rows from different versions
 * are not comparable.
 */
export const JUDGE_VERSION = 3;

const COLUMN = 600;
const GAP = 40;
const TILE = 1400;

/**
 * Brings any email screenshot to one form: 600px wide, re-encoded as JPEG. Real and generated
 * emails then differ only in their design, not in how they were captured. Nothing is cropped:
 * generated emails are captured at their container's width, and the real ones arrive that way.
 */
export async function normalise(file: string): Promise<Buffer> {
  return sharp(file)
    .resize({ width: COLUMN })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 80 })
    .toBuffer();
}

const label = (text: string) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${COLUMN}" height="36"><rect width="100%" height="100%" fill="#111"/><text x="300" y="25" font-family="Helvetica, Arial, sans-serif" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">${text}</text></svg>`,
  );

/** Writes side-by-side tiles of two normalised emails: A on the left, B on the right. */
export async function composePair(a: Buffer, b: Buffer, outDir: string): Promise<string[]> {
  mkdirSync(outDir, { recursive: true });
  const [ma, mb] = await Promise.all([sharp(a).metadata(), sharp(b).metadata()]);
  const tallest = Math.max(ma.height ?? 0, mb.height ?? 0);
  const count = Math.max(1, Math.ceil(tallest / TILE));
  const files: string[] = [];
  for (let i = 0; i < count; i++) {
    const layers: OverlayOptions[] = [
      { input: label("A"), left: 0, top: 0 },
      { input: label("B"), left: COLUMN + GAP, top: 0 },
    ];
    const sides: [Buffer, number, number][] = [
      [a, ma.height ?? 0, 0],
      [b, mb.height ?? 0, COLUMN + GAP],
    ];
    for (const [image, height, x] of sides) {
      const top = i * TILE;
      if (top >= height) continue;
      const slice = await sharp(image)
        .extract({ left: 0, top, width: COLUMN, height: Math.min(TILE, height - top) })
        .toBuffer();
      layers.push({ input: slice, left: x, top: 36 });
    }
    const file = path.join(outDir, `pair-${String(i + 1).padStart(2, "0")}.jpg`);
    await sharp({
      create: { width: COLUMN * 2 + GAP, height: TILE + 36, channels: 3, background: "#d9d9d9" },
    })
      .composite(layers)
      .jpeg({ quality: 82 })
      .toFile(file);
    files.push(file);
  }
  return files;
}

async function judgeOnce(
  c: BenchCase,
  a: Buffer,
  b: Buffer,
  label: string,
): Promise<{ verdict: Verdict; seatUsd: number }> {
  const work = mkdtempSync(path.join(tmpdir(), "judge-"));
  // The judge gets the campaign's purpose only. The full brief was written from the real
  // email, and a judge holding both candidates to its details marks the real one unfairly.
  const brief = readFileSync(c.briefFile, "utf8");
  const section = (name: string) =>
    brief.match(new RegExp(`## ${name}\\s+([\\s\\S]*?)(?=\\n## |$)`))?.[1]?.trim() ?? "";
  writeFileSync(
    path.join(work, "campaign.md"),
    `# ${c.brandName}\n\n${section("Campaign")}\n\n${section("Goal")}\n`,
  );
  mkdirSync(path.join(work, "brand"));
  // The judge's picture of the brand comes from emails the designer never saw. Scoring
  // fidelity against the designer's own references would reward imitation of them.
  const independent = path.join(brandDir(c.brand), "judge");
  const refs = existsSync(independent) ? independent : path.join(brandDir(c.brand), "refs");
  readdirSync(refs).forEach((ref, i) => {
    cpSync(path.join(refs, ref, "overview.jpg"), path.join(work, "brand", `ref-${i + 1}.jpg`));
  });
  await composePair(a, b, work);
  const result = await runWithClaudeCli({
    label,
    systemPrompt: readFileSync(path.join(BENCH_ROOT, "prompts", "judge.md"), "utf8"),
    prompt: `Brand: ${c.brandName}. Compare candidates A and B and give your verdict.`,
    cwd: work,
    fileTools: ["Read", "Glob"],
    schema: VERDICT_SCHEMA,
    effort: "medium",
    timeoutMs: 15 * 60_000,
  });
  const verdict = (result.structured ?? JSON.parse(result.text)) as Verdict;
  return { verdict, seatUsd: result.seatUsd };
}

/** The screenshot a candidate is judged on: desktop reading width, no client chrome. */
const judgeShot = (dir: string) => path.join(dir, "render", "email-only.png");

/**
 * Compares every case of a run against an opponent: the real email the brand sent, or the
 * same case from another run. Each pair is judged twice with the sides swapped, so a
 * preference for one side of the page cancels out.
 */
export async function judgeRun(
  run: string,
  against: string,
  only?: string[],
  concurrency = 4,
): Promise<JudgeSummary> {
  const cases = listCases(only).filter((c) =>
    existsSync(path.join(runDir(run), c.id, "result.json")),
  );
  // A case judged before, whose design has not changed since, keeps its judgement, so adding
  // cases to a run does not pay to judge the earlier ones again.
  const summaryFile = path.join(runDir(run), `judge-vs-${against}.json`);
  const earlier = existsSync(summaryFile)
    ? (JSON.parse(readFileSync(summaryFile, "utf8")) as JudgeSummary)
    : undefined;
  const kept = (earlier?.cases ?? []).filter((j) => {
    const result = path.join(runDir(run), j.id, "result.json");
    return (
      cases.some((c) => c.id === j.id) && statSync(result).mtime.toISOString() < (earlier?.at ?? "")
    );
  });
  let seatUsd = kept.length ? (earlier?.seatUsd ?? 0) : 0;
  const judgements: CaseJudgement[] = [...kept];
  const queue = cases.filter((c) => !kept.some((j) => j.id === c.id));
  const summarise = (): JudgeSummary => {
    const sorted = [...judgements].sort((x, y) => x.id.localeCompare(y.id));
    const n = Math.max(1, sorted.length);
    return {
      run,
      against,
      at: new Date().toISOString(),
      cases: sorted,
      wins: sorted.filter((j) => j.outcome === "win").length,
      ties: sorted.filter((j) => j.outcome === "tie").length,
      losses: sorted.filter((j) => j.outcome === "loss").length,
      parity: sorted.filter((j) => j.outcome !== "loss").length / n,
      preference: sorted.reduce((t, j) => t + j.score, 0) / n,
      passesAsReal: sorted.reduce((t, j) => t + j.candidatePassesAsReal, 0) / n,
      seatUsd,
    };
  };
  const worker = async () => {
    for (let c = queue.shift(); c; c = queue.shift()) {
      const opponentFile =
        against === "real"
          ? path.join(c.targetDir, "full.jpg")
          : existsSync(path.join(runDir(against), c.id, "result.json"))
            ? judgeShot(path.join(runDir(against), c.id))
            : null;
      if (!opponentFile) continue;
      const candidate = await normalise(judgeShot(path.join(runDir(run), c.id)));
      const opponent = await normalise(opponentFile);
      const [first, second] = await Promise.all([
        judgeOnce(c, candidate, opponent, `judge:${run}/${c.id}:a`),
        judgeOnce(c, opponent, candidate, `judge:${run}/${c.id}:b`),
      ]);
      seatUsd += first.seatUsd + second.seatUsd;
      // The candidate is A in the first ordering and B in the second. A slight lean counts
      // half; a win or loss needs the leans to add up to a clear verdict across both.
      const lean = (v: Verdict, side: Side) =>
        v.winner === "tie" ? 0 : (v.winner === side ? 1 : -1) * (v.margin === "slight" ? 0.5 : 1);
      const describe = (v: Verdict, side: Side) =>
        v.winner === "tie" ? "tie" : `${v.winner === side ? "win" : "loss"} ${v.margin}`;
      const total = lean(first.verdict, "A") + lean(second.verdict, "B");
      const score = (total + 2) / 4;
      const judgement: CaseJudgement = {
        id: c.id,
        score,
        outcome: total >= 1.5 ? "win" : total <= -1.5 ? "loss" : "tie",
        verdicts: [describe(first.verdict, "A"), describe(second.verdict, "B")],
        candidatePassesAsReal:
          (Number(first.verdict.a_passes_as_real) + Number(second.verdict.b_passes_as_real)) / 2,
        opponentPassesAsReal:
          (Number(first.verdict.b_passes_as_real) + Number(second.verdict.a_passes_as_real)) / 2,
        reasons: [first.verdict.reason, second.verdict.reason],
        candidateDefects: [...first.verdict.a_defects, ...second.verdict.b_defects],
      };
      judgements.push(judgement);
      // Saved after every case, so a judge that is cut off keeps the cases it finished.
      writeFileSync(summaryFile, JSON.stringify(summarise(), null, 2));
      console.log(`${c.id} vs ${against}: ${judgement.outcome} (${judgement.verdicts.join(", ")})`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, worker));
  const summary = summarise();
  writeFileSync(summaryFile, JSON.stringify(summary, null, 2));
  const { cases: _cases, ...row } = summary;
  appendFileSync(
    path.join(BENCH_ROOT, "ledger.jsonl"),
    `${JSON.stringify({ ...row, n: judgements.length, judge: JUDGE_VERSION })}\n`,
  );
  console.log(
    `\n${run} vs ${against}: ${summary.wins} wins, ${summary.ties} ties, ${summary.losses} losses of ${judgements.length}. Parity ${(summary.parity * 100).toFixed(0)}%, passes as real ${(summary.passesAsReal * 100).toFixed(0)}%.`,
  );
  return summary;
}

/**
 * Compares the judge's outcomes for a run with a person's blind picks. This is the number
 * that says whether the judge can be trusted: below about 75% its scores are not used.
 */
export function agreement(run: string): void {
  const file = path.join(BENCH_ROOT, "calibration", `${run}.json`);
  const verdictFile = path.join(runDir(run), "judge-vs-real.json");
  if (!existsSync(file) || !existsSync(verdictFile)) {
    throw new Error(`Need both ${file} and ${verdictFile}`);
  }
  const human = JSON.parse(readFileSync(file, "utf8")) as {
    picks: { case: string; picked: "athanic" | "real" | "tie" }[];
  };
  const judged = JSON.parse(readFileSync(verdictFile, "utf8")) as JudgeSummary;
  const asPick = { win: "athanic", loss: "real", tie: "tie" } as const;
  let same = 0;
  let sameOnParity = 0;
  let opposite = 0;
  let n = 0;
  for (const pick of human.picks) {
    const verdict = judged.cases.find((c) => c.id === pick.case);
    if (!verdict) continue;
    n += 1;
    const judgePick = asPick[verdict.outcome];
    if (judgePick === pick.picked) same += 1;
    if ((judgePick === "real") === (pick.picked === "real")) sameOnParity += 1;
    if (judgePick !== "tie" && pick.picked !== "tie" && judgePick !== pick.picked) opposite += 1;
    console.log(
      `${pick.case.padEnd(14)} person: ${pick.picked.padEnd(8)} judge: ${judgePick.padEnd(8)} (${verdict.verdicts?.join(", ") ?? ""})`,
    );
  }
  console.log(
    `\nJudge v${JUDGE_VERSION} agrees with the person on ${same} of ${n} (${Math.round((same / Math.max(1, n)) * 100)}%); directly opposed on ${opposite}. On parity or not, they agree on ${sameOnParity} of ${n}.`,
  );
}
