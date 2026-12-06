import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readAnswer, runWithOpenRouter } from "../src/agent/openrouter.ts";
import type { AgentTask } from "../src/agent/runner.ts";
import { assertCheckable, schemaErrors } from "../src/agent/schema.ts";
import { readSpend } from "../src/spend.ts";

/** The retoucher's schema, the first structured reply an outside model has to give. */
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["images"],
  properties: {
    images: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["file", "defects"],
        properties: {
          file: { type: "string" },
          defects: { type: "array", items: { type: "string" } },
        },
      },
    },
  },
};

const GOOD = { images: [{ file: "images/a.jpg", defects: ["The label reads OLIPOOP."] }] };

interface SentBody {
  messages: { role: string; content: unknown; tool_call_id?: string }[];
  tools: { function: { name: string; parameters: unknown } }[];
}

let calls = 0;
const call = (name: string, args: unknown) => ({
  tool_calls: [
    {
      id: `call_${++calls}`,
      type: "function",
      function: { name, arguments: typeof args === "string" ? args : JSON.stringify(args) },
    },
  ],
});
const say = (content: string) => ({ content });

/** Stands in for OpenRouter: answers each request with the next scripted assistant message. */
function fakeOpenRouter(script: Record<string, unknown>[]): SentBody[] {
  const sent: SentBody[] = [];
  vi.stubGlobal("fetch", async (_url: string, init: { body: string }) => {
    sent.push(JSON.parse(init.body) as SentBody);
    const message = script[sent.length - 1];
    if (!message) throw new Error("the model was asked more often than the test scripted");
    return new Response(
      JSON.stringify({
        choices: [{ message: { role: "assistant", content: null, ...message } }],
        usage: { prompt_tokens: 100, completion_tokens: 10, cost: 0.01 },
      }),
    );
  });
  return sent;
}

let cwd: string;
const task = (extra: Partial<AgentTask> = {}): AgentTask => ({
  label: "inspect:test",
  systemPrompt: "Inspect the images.",
  prompt: "Inspect these images:\n- images/a.jpg",
  cwd,
  model: "vendor/model",
  fileTools: ["Read", "Glob"],
  schema: SCHEMA,
  ...extra,
});

beforeEach(() => {
  cwd = mkdtempSync(path.join(tmpdir(), "or-cwd-"));
  // The spend ledger of this test, not the checkout's.
  vi.stubEnv("ATHANIC_CACHE", mkdtempSync(path.join(tmpdir(), "or-cache-")));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("structured replies through OpenRouter", () => {
  it("offers the schema as a final tool and returns the submitted answer", async () => {
    writeFileSync(path.join(cwd, "notes.txt"), "the label should read OLIPOP");
    const sent = fakeOpenRouter([
      call("Read", { file_path: "notes.txt" }),
      call("SubmitAnswer", GOOD),
    ]);
    const result = await runWithOpenRouter(task());
    expect(result.structured).toEqual(GOOD);
    expect(JSON.parse(result.text)).toEqual(GOOD);
    expect(result.turns).toBe(2);
    const submit = sent[0]?.tools.find((t) => t.function.name === "SubmitAnswer");
    expect(submit?.function.parameters).toEqual(SCHEMA);
    expect(sent[0]?.tools.map((t) => t.function.name)).toEqual(["Read", "Glob", "SubmitAnswer"]);
    expect(String(sent[0]?.messages[0]?.content)).toContain("SubmitAnswer");
    // The ordinary tools still work beside it.
    expect(sent[1]?.messages.at(-1)?.content).toBe("the label should read OLIPOP");
  });

  it("records the cost under the task's label whichever way the run ends", async () => {
    fakeOpenRouter([call("SubmitAnswer", GOOD)]);
    await runWithOpenRouter(task({ label: "inspect:design:run/case" }));
    expect(readSpend()).toMatchObject([
      { kind: "model", model: "vendor/model", label: "inspect:design:run/case", usd: 0.01 },
    ]);
  });

  it("tells the model what is wrong with an invalid answer and takes the corrected one", async () => {
    const sent = fakeOpenRouter([
      call("SubmitAnswer", { images: [{ file: "images/a.jpg", defects: "none", note: "x" }] }),
      call("SubmitAnswer", GOOD),
    ]);
    const result = await runWithOpenRouter(task());
    expect(result.structured).toEqual(GOOD);
    const correction = sent[1]?.messages.at(-1);
    expect(correction?.role).toBe("tool");
    expect(correction?.content).toContain("answer.images[0].defects must be array");
    expect(correction?.content).toContain('"note" that is not allowed');
  });

  it("recovers from arguments that are not JSON, such as a reply cut off mid-answer", async () => {
    fakeOpenRouter([call("SubmitAnswer", '{"images": [{"file": "ima'), call("SubmitAnswer", GOOD)]);
    expect((await runWithOpenRouter(task())).structured).toEqual(GOOD);
  });

  it("accepts an answer written out as a message, fenced or bare", async () => {
    fakeOpenRouter([say(`Here it is:\n\`\`\`json\n${JSON.stringify(GOOD)}\n\`\`\``)]);
    expect((await runWithOpenRouter(task())).structured).toEqual(GOOD);
    fakeOpenRouter([say(JSON.stringify({ images: [] }))]);
    expect((await runWithOpenRouter(task())).structured).toEqual({ images: [] });
  });

  it("asks a model that only talks to submit its answer", async () => {
    const sent = fakeOpenRouter([say("All three images look fine."), call("SubmitAnswer", GOOD)]);
    const result = await runWithOpenRouter(task());
    expect(result.structured).toEqual(GOOD);
    expect(sent[1]?.messages.at(-1)).toMatchObject({ role: "user" });
    expect(String(sent[1]?.messages.at(-1)?.content)).toContain("SubmitAnswer");
  });

  it("gives up after a bounded number of corrections, and still records the spend", async () => {
    const bad = call("SubmitAnswer", { pictures: [] });
    const sent = fakeOpenRouter([bad, bad, bad, bad, bad, bad]);
    await expect(runWithOpenRouter(task())).rejects.toThrow(/no valid answer after 3 corrections/);
    // The first answer and three corrected ones, then no more.
    expect(sent).toHaveLength(4);
    expect(readSpend()[0]?.usd).toBeCloseTo(0.04);
  });

  it("refuses a schema it could not check before spending anything", async () => {
    const sent = fakeOpenRouter([]);
    const schema = { type: "object", properties: { n: { type: "integer", minimum: 1 } } };
    await expect(runWithOpenRouter(task({ schema }))).rejects.toThrow(/"minimum" is not supported/);
    await expect(runWithOpenRouter(task({ schema: { type: "array" } }))).rejects.toThrow(
      /must be an object/,
    );
    expect(sent).toHaveLength(0);
  });

  it("still returns plain text when no schema is asked for", async () => {
    const sent = fakeOpenRouter([say("revise")]);
    const result = await runWithOpenRouter(task({ schema: undefined }));
    expect(result.text).toBe("revise");
    expect(result.structured).toBeUndefined();
    expect(sent[0]?.tools.map((t) => t.function.name)).toEqual(["Read", "Glob"]);
  });
});

describe("commands run for an outside model", () => {
  it("get the task's extra environment, which the command line cannot override", async () => {
    const sent = fakeOpenRouter([
      call("Bash", { command: "printenv ATHANIC_IMAGERY" }),
      call("Bash", { command: "ATHANIC_IMAGERY=generate printenv ATHANIC_IMAGERY" }),
      say("done"),
    ]);
    const result = await runWithOpenRouter(
      task({ schema: undefined, commands: ["printenv"], env: { ATHANIC_IMAGERY: "assets-only" } }),
    );
    expect(sent[1]?.messages.at(-1)?.content).toBe("assets-only");
    expect(String(sent[2]?.messages.at(-1)?.content)).toContain("is not available");
    expect(result.denied).toEqual(["ATHANIC_IMAGERY=generate printenv ATHANIC_IMAGERY"]);
  });
});

describe("schemaErrors", () => {
  it("passes a conforming answer", () => {
    expect(schemaErrors(GOOD, SCHEMA)).toEqual([]);
    expect(schemaErrors({ images: [] }, SCHEMA)).toEqual([]);
  });

  it("names each problem by where it is", () => {
    expect(schemaErrors({}, SCHEMA)).toEqual(['answer is missing "images"']);
    expect(schemaErrors([], SCHEMA)).toEqual(["answer must be object"]);
    expect(schemaErrors({ images: [{ file: 3, defects: ["a", 1] }] }, SCHEMA)).toEqual([
      "answer.images[0].file must be string",
      "answer.images[0].defects[1] must be string",
    ]);
  });

  it("checks enums, booleans, whole numbers and alternatives", () => {
    const schema = {
      type: "object",
      properties: {
        winner: { type: "string", enum: ["A", "B", "tie"] },
        passes: { type: "boolean" },
        count: { type: "integer" },
        note: { type: ["string", "null"] },
      },
    };
    expect(schemaErrors({ winner: "A", passes: true, count: 2, note: null }, schema)).toEqual([]);
    expect(schemaErrors({ winner: "C", passes: "yes", count: 2.5, note: 1 }, schema)).toEqual([
      'answer.winner must be one of "A", "B", "tie"',
      "answer.passes must be boolean",
      "answer.count must be integer",
      "answer.note must be string or null",
    ]);
  });

  it("refuses schemas with rules it does not check", () => {
    expect(() => assertCheckable(SCHEMA)).not.toThrow();
    expect(() => assertCheckable({ type: "string", pattern: "^a" })).toThrow(/pattern/);
    expect(() =>
      assertCheckable({ type: "array", items: { type: "string", minLength: 1 } }),
    ).toThrow(/minLength/);
  });
});

describe("readAnswer", () => {
  it("says what is wrong instead of throwing", () => {
    expect(readAnswer("not json", SCHEMA)).toEqual({ problem: "it is not valid JSON" });
    expect(readAnswer("{}", SCHEMA)).toEqual({ problem: 'answer is missing "images"' });
    expect(readAnswer(JSON.stringify(GOOD), SCHEMA)).toEqual({ value: GOOD });
  });
});
