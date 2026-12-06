import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { AgentResult, AgentRunner, AgentTask } from "@athanic/engine";
import { describe, expect, it, vi } from "vitest";
import { INPUTS_REJECTED_FILE, InputsRejected, rejectingBadInputs } from "../src/inputs.ts";
import { stockLibrary } from "../src/library.ts";
import type { BrandSources } from "../src/paths.ts";
import { buildBrief, buildKit, finishAll } from "../src/prep.ts";

const REASON =
  "refs/ref-1 is an email from Fizzco, not Sodaworks: the logo and footer are Fizzco's.";

const done = (text = "Wrote it."): AgentResult => ({
  text,
  seatUsd: 0,
  durationMs: 0,
  turns: 1,
  outputTokens: 0,
  denied: [],
});

const sources: BrandSources = {
  brand: "Sodaworks",
  site: "https://sodaworks.test",
  refs: [{ id: "ref-1", page: "https://x.test/1" }],
  heldout: [{ id: "held-1", page: "https://x.test/2" }],
};

/** A brand directory holding the downloaded material a prep step reads. */
function brand(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "brand-"));
  for (const sub of ["refs/ref-1", "heldout/held-1"]) {
    mkdirSync(path.join(dir, sub), { recursive: true });
    writeFileSync(path.join(dir, sub, "overview.jpg"), "not a real picture");
  }
  return dir;
}

/** An agent that writes the given files into its working directory and replies. */
function agent(files: Record<string, string>, reply?: string) {
  const tasks: AgentTask[] = [];
  const runner: AgentRunner = async (task) => {
    tasks.push(task);
    for (const [name, body] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(task.cwd, name)), { recursive: true });
      writeFileSync(path.join(task.cwd, name), body);
    }
    return done(reply);
  };
  return { runner, tasks };
}

/** What the incident looked like: the work was done anyway, with the objection beside it. */
const objecting = (output: string) =>
  agent({
    [output]: "Note: these do not look like Sodaworks emails.\n\n# Kit",
    [INPUTS_REJECTED_FILE]: REASON,
  });

describe("rejectingBadInputs", () => {
  it("tells the agent how to object and passes a clean run through", async () => {
    const { runner, tasks } = agent({});
    const cwd = mkdtempSync(path.join(tmpdir(), "work-"));
    const result = await rejectingBadInputs(runner)({
      label: "kit:x",
      systemPrompt: "Build.",
      prompt: "",
      cwd,
    });
    expect(result.text).toBe("Wrote it.");
    expect(tasks[0]?.systemPrompt).toMatch(/^Build\.\n\n## If your inputs are wrong/);
    expect(tasks[0]?.systemPrompt).toContain(INPUTS_REJECTED_FILE);
  });

  it("fails the run with the agent's reason when it leaves the marker file", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "work-"));
    const run = rejectingBadInputs(objecting("kit.md").runner)({
      label: "kit:x",
      systemPrompt: "",
      prompt: "",
      cwd,
    });
    await expect(run).rejects.toThrow(InputsRejected);
    await expect(run).rejects.toThrow(`kit:x stopped: its inputs are wrong. ${REASON}`);
  });

  it("takes an objection made only in the reply", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "work-"));
    const { runner } = agent({}, `INPUTS REJECTED: ${REASON}`);
    await expect(
      rejectingBadInputs(runner)({ label: "kit:x", systemPrompt: "", prompt: "", cwd }),
    ).rejects.toThrow(REASON);
  });

  it("reports the objection, not the crash, when the agent objects and then dies", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "work-"));
    const runner: AgentRunner = async (task) => {
      writeFileSync(path.join(task.cwd, INPUTS_REJECTED_FILE), REASON);
      throw new Error("agent exited 143 without a result");
    };
    await expect(
      rejectingBadInputs(runner)({ label: "kit:x", systemPrompt: "", prompt: "", cwd }),
    ).rejects.toThrow(REASON);
  });

  it("does not let an old objection in the directory fail a new attempt", async () => {
    const cwd = mkdtempSync(path.join(tmpdir(), "work-"));
    writeFileSync(path.join(cwd, INPUTS_REJECTED_FILE), REASON);
    const result = await rejectingBadInputs(agent({}).runner)({
      label: "kit:x",
      systemPrompt: "",
      prompt: "",
      cwd,
    });
    expect(result.text).toBe("Wrote it.");
  });
});

describe("buildKit", () => {
  it("fails on an objection and leaves no kit, not even one built earlier", async () => {
    const dir = brand();
    writeFileSync(path.join(dir, "kit.md"), "# Kit from an earlier run");
    const { runner, tasks } = objecting("kit.md");
    const run = buildKit({ slug: "sodaworks", sources, brandDir: dir, runner });
    await expect(run).rejects.toThrow(InputsRejected);
    await expect(run).rejects.toThrow(REASON);
    expect(existsSync(path.join(dir, "kit.md"))).toBe(false);
    // The half-built kit in the scratch directory goes too.
    expect(existsSync(tasks[0]?.cwd ?? "")).toBe(false);
  });

  it("builds normally on a rerun once the inputs are fixed", async () => {
    const dir = brand();
    await expect(
      buildKit({ slug: "sodaworks", sources, brandDir: dir, runner: objecting("kit.md").runner }),
    ).rejects.toThrow(InputsRejected);
    const fixed = agent({ "kit.md": "# Sodaworks kit", "assets/logo.png": "logo" });
    await buildKit({ slug: "sodaworks", sources, brandDir: dir, runner: fixed.runner });
    expect(readFileSync(path.join(dir, "kit.md"), "utf8")).toBe("# Sodaworks kit");
    expect(existsSync(path.join(dir, "assets", "logo.png"))).toBe(true);
    // The agent was shown the references and nothing else of the brand.
    expect(existsSync(path.join(fixed.tasks[0]?.cwd ?? "", "refs", "ref-1", "overview.jpg"))).toBe(
      true,
    );
    expect(existsSync(path.join(fixed.tasks[0]?.cwd ?? "", "heldout"))).toBe(false);
  });

  it("keeps an earlier kit when the agent fails for any other reason", async () => {
    const dir = brand();
    writeFileSync(path.join(dir, "kit.md"), "# Kit from an earlier run");
    const runner: AgentRunner = async () => {
      throw new Error("agent exited 1 without a result");
    };
    await expect(buildKit({ slug: "sodaworks", sources, brandDir: dir, runner })).rejects.toThrow(
      "without a result",
    );
    expect(existsSync(path.join(dir, "kit.md"))).toBe(true);
  });
});

describe("buildBrief", () => {
  const job = (dir: string, caseDir: string, runner: AgentRunner) =>
    buildBrief({ slug: "sodaworks", n: 1, sources, brandDir: dir, caseDir, runner });

  it("fails on an objection and leaves no brief for a run to pick up", async () => {
    const caseDir = path.join(mkdtempSync(path.join(tmpdir(), "cases-")), "sodaworks-1");
    mkdirSync(caseDir);
    writeFileSync(path.join(caseDir, "brief.md"), "# Brief from an earlier run");
    await expect(job(brand(), caseDir, objecting("brief.md").runner)).rejects.toThrow(REASON);
    expect(existsSync(path.join(caseDir, "brief.md"))).toBe(false);
  });

  it("writes the brief on a rerun once the inputs are fixed", async () => {
    const dir = brand();
    const caseDir = path.join(mkdtempSync(path.join(tmpdir(), "cases-")), "sodaworks-1");
    await expect(job(dir, caseDir, objecting("brief.md").runner)).rejects.toThrow(InputsRejected);
    expect(existsSync(caseDir)).toBe(false);
    await job(dir, caseDir, agent({ "brief.md": "# Summer launch" }).runner);
    expect(readFileSync(path.join(caseDir, "brief.md"), "utf8")).toBe("# Summer launch");
  });
});

describe("stockLibrary", () => {
  const library = { "brand/library/shell.html": "<html><!-- sections --></html>" };

  it("fails on an objection and publishes no library", async () => {
    const dir = brand();
    writeFileSync(path.join(dir, "kit.md"), "# Sodaworks kit");
    const { runner, tasks } = agent({ ...library, [INPUTS_REJECTED_FILE]: REASON });
    await expect(stockLibrary("sodaworks", dir, runner)).rejects.toThrow(REASON);
    expect(existsSync(path.join(dir, "library"))).toBe(false);
    expect(existsSync(tasks[0]?.cwd ?? "")).toBe(false);
    // Fixed inputs, same command.
    await stockLibrary("sodaworks", dir, agent(library).runner);
    expect(existsSync(path.join(dir, "library", "shell.html"))).toBe(true);
  });

  it("refuses to build for a brand whose kit is missing or was withdrawn", async () => {
    const { runner, tasks } = agent(library);
    await expect(stockLibrary("sodaworks", brand(), runner)).rejects.toThrow("no brand kit");
    expect(tasks).toEqual([]);
  });
});

describe("finishAll", () => {
  it("lets every job finish, prints each failure and then fails the command", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    let finished = false;
    const slow = new Promise<void>((resolve) => setTimeout(resolve, 10)).then(() => {
      finished = true;
    });
    const run = finishAll([Promise.reject(new InputsRejected("kit:a", REASON)), slow]);
    await expect(run).rejects.toThrow("1 of 2 jobs failed.");
    expect(finished).toBe(true);
    expect(errors).toHaveBeenCalledWith(expect.stringContaining(REASON));
    errors.mockRestore();
    await expect(finishAll([Promise.resolve()])).resolves.toBeUndefined();
  });
});
