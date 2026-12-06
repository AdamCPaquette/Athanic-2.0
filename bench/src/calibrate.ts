import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { checkClients, compileEmail, type Finding, previewPersonalisation } from "@athanic/engine";
import { RUNS_DIR } from "./paths.ts";

/**
 * How often each client check fires across emails that have already been designed. A check
 * that fires on nearly every email is either a real fault in how emails are compiled or a
 * check that is too strict, and either way that has to be known before it is trusted.
 *
 *   pnpm tsx bench/src/calibrate.ts [--runs-dir dir] [--recompile] [--show rule] [run...]
 *
 * `--recompile` checks each email as today's compiler would build it from its source, which
 * shows what the compiler's repairs clear. Nothing is written.
 */

interface Row {
  fail: number;
  warn: number;
  example: string;
}

async function findingsFor(dir: string, recompile: boolean): Promise<Finding[] | undefined> {
  const source = path.join(dir, "email.html");
  const compiled = path.join(dir, "email.compiled.html");
  if (recompile) {
    if (!existsSync(source)) return undefined;
    return checkClients(previewPersonalisation((await compileEmail(source)).html));
  }
  if (!existsSync(compiled)) return undefined;
  return checkClients(previewPersonalisation(readFileSync(compiled, "utf8")));
}

async function main(): Promise<void> {
  const { values, positionals } = parseArgs({
    options: {
      "runs-dir": { type: "string", default: RUNS_DIR },
      recompile: { type: "boolean", default: false },
      show: { type: "string" },
    },
    allowPositionals: true,
  });
  const runsDir = values["runs-dir"];
  const runs = positionals.length ? positionals : readdirSync(runsDir).sort();
  const rows = new Map<string, Row>();
  let emails = 0;
  for (const run of runs) {
    for (const entry of readdirSync(path.join(runsDir, run), { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const findings = await findingsFor(path.join(runsDir, run, entry.name), values.recompile);
      if (!findings) continue;
      emails++;
      // An email counts once per rule, at the worst severity the rule reached in it.
      const worst = new Map<string, Finding>();
      for (const f of findings) {
        if (worst.get(f.rule)?.severity !== "fail") worst.set(f.rule, f);
        if (values.show === f.rule) console.log(`${run}/${entry.name}: ${f.message}`);
      }
      for (const [rule, f] of worst) {
        const row = rows.get(rule) ?? { fail: 0, warn: 0, example: f.message };
        row[f.severity]++;
        rows.set(rule, row);
      }
    }
  }
  console.log(
    `${emails} emails from ${runs.join(", ")}${values.recompile ? ", recompiled" : ", as compiled at the time"}\n`,
  );
  console.log(`${"rule".padEnd(24)}${"fail".padStart(6)}${"warn".padStart(6)}  example`);
  for (const [rule, row] of [...rows].sort(
    (a, b) => b[1].fail + b[1].warn - a[1].fail - a[1].warn,
  )) {
    console.log(
      `${rule.padEnd(24)}${String(row.fail).padStart(6)}${String(row.warn).padStart(6)}  ${row.example.slice(0, 150)}`,
    );
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
