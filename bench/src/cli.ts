import { parseArgs } from "node:util";
import type { Medium } from "@athanic/engine";
import { fetchBrands } from "./fetch.ts";
import { grabPage } from "./grab.ts";
import { judgeRun } from "./judge.ts";
import { prep } from "./prep.ts";
import { runBench } from "./run.ts";

const USAGE = `bench <command>

  fetch [brand...]            Download the real emails each brand's sources.json names.
  prep kit|brief [brand...]   Build brand kits, or briefs for the held-out emails.
  run --name <run> [--cases a,b|smoke] [--medium html|mjml] [--model id] [--concurrency n]
                              Design every selected case into bench/runs/<run>.
  judge <run> [--against real|<run>] [--cases a,b]
                              Blind pairwise comparison, both orderings, on the seat.
  grab <url> <dir>            Save a public page's screenshot, images, text, fonts and colours.
`;

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  if (command === "fetch") return fetchBrands(rest);
  if (command === "prep" && rest[0]) return prep(rest[0], rest.slice(1));
  if (command === "grab" && rest[0] && rest[1]) return grabPage(rest[0], rest[1]);
  if (command === "run") {
    const { values } = parseArgs({
      args: rest,
      options: {
        name: { type: "string" },
        cases: { type: "string" },
        medium: { type: "string" },
        model: { type: "string" },
        effort: { type: "string" },
        concurrency: { type: "string" },
      },
    });
    if (!values.name) throw new Error("run needs --name");
    await runBench({
      name: values.name,
      cases: values.cases?.split(","),
      medium: values.medium as Medium | undefined,
      model: values.model,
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
  console.log(USAGE);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
