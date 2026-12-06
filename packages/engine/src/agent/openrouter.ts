import { spawn } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  globSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { cacheRoot, readSpend, recordSpend } from "../spend.ts";
import type { AgentResult, AgentRunner, AgentTask } from "./runner.ts";
import { assertCheckable, type Schema, schemaErrors } from "./schema.ts";

const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
const ENGINE_BIN = path.resolve(import.meta.dirname, "../../bin");
const IMAGE = /\.(png|jpe?g|webp|gif)$/i;
/** Longest side an image is sent at. Larger adds tokens without adding what a model can see. */
const IMAGE_MAX_SIDE = 1568;
const MAX_TURNS = 200;
const TEXT_LIMIT = 60_000;
/** The tool a model gives a structured answer through. */
const SUBMIT = "SubmitAnswer";
/** How many times a model is told its structured answer is wrong before the run fails. */
const MAX_CORRECTIONS = 3;

/** Hard ceiling on what model APIs may bill, separate from the image ceiling. */
export function modelCeilingUsd(): number {
  return Number(process.env.ATHANIC_MODEL_CEILING_USD ?? 50);
}

function billedModelUsd(): number {
  return readSpend()
    .filter((e) => e.kind === "model")
    .reduce((sum, e) => sum + e.usd, 0);
}

interface ToolCall {
  id: string;
  function: { name: string; arguments: string };
}

interface Message {
  role: "system" | "user" | "assistant" | "tool";
  content?: unknown;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  reasoning_details?: unknown;
}

interface Completion {
  choices?: { message?: Message & { content?: string | null }; finish_reason?: string }[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    cost?: number;
    prompt_tokens_details?: { cached_tokens?: number };
  };
  error?: { message?: string; code?: number | string };
}

const fn = (
  name: string,
  description: string,
  properties: Record<string, unknown>,
  required: string[],
) => ({
  type: "function",
  function: { name, description, parameters: { type: "object", properties, required } },
});

const TOOLS = {
  Read: fn(
    "Read",
    "Read a file in the working directory. A text file comes back as text. An image comes back as the image itself, so use this to look at screenshots, reference emails and photographs.",
    {
      file_path: { type: "string", description: "Path relative to the working directory." },
      offset: { type: "integer", description: "First line to return, from 1. Text files only." },
      limit: { type: "integer", description: "Number of lines to return. Text files only." },
    },
    ["file_path"],
  ),
  Write: fn(
    "Write",
    "Create a file, or replace it entirely, with the given content.",
    { file_path: { type: "string" }, content: { type: "string" } },
    ["file_path", "content"],
  ),
  Edit: fn(
    "Edit",
    "Replace an exact piece of text in a file. old_string must appear exactly once unless replace_all is true.",
    {
      file_path: { type: "string" },
      old_string: { type: "string" },
      new_string: { type: "string" },
      replace_all: { type: "boolean" },
    },
    ["file_path", "old_string", "new_string"],
  ),
  Glob: fn(
    "Glob",
    "List files in the working directory matching a glob pattern, such as brand/refs/**/*.jpg.",
    { pattern: { type: "string" } },
    ["pattern"],
  ),
};

const bashTool = (commands: string[]) =>
  fn(
    "Bash",
    `Run a command in the working directory. Only these commands exist: ${commands.join(", ")}. Several may be joined with && or ;. Pipes and redirection are not available.`,
    { command: { type: "string" } },
    ["command"],
  );

/**
 * A structured answer is asked for as a call to one last tool whose parameters are the schema.
 * Every model this runner can drive already calls tools, whereas OpenRouter's `response_format`
 * is supported endpoint by endpoint, fails the request where it is not, and is not documented
 * to combine with tools.
 */
const submitTool = (schema: Schema) => ({
  type: "function",
  function: {
    name: SUBMIT,
    description:
      "Give your final answer. Call this once, when your work is done. Its arguments are the answer.",
    parameters: schema,
  },
});

const SUBMIT_INSTRUCTIONS = `\n\n## Giving your answer\n\nGive your final answer by calling the ${SUBMIT} tool: its arguments are the answer. Do not write the answer out as a message.`;

/** Reads an answer a model wrote or submitted, or says what is wrong with it. */
export function readAnswer(raw: string, schema: Schema): { value: unknown } | { problem: string } {
  // An answer written out as a message often arrives inside a code fence.
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  let value: unknown;
  try {
    value = JSON.parse(fenced?.[1] ?? raw);
  } catch {
    return { problem: "it is not valid JSON" };
  }
  const errors = schemaErrors(value, schema);
  return errors.length ? { problem: errors.slice(0, 8).join("; ") } : { value };
}

/** Splits a command line into commands and their arguments, honouring quotes. No shell runs. */
export function parseCommands(line: string): string[][] {
  const commands: string[][] = [];
  let words: string[] = [];
  let word = "";
  let inWord = false;
  let quote: '"' | "'" | null = null;
  const endWord = () => {
    if (inWord) words.push(word);
    word = "";
    inWord = false;
  };
  const endCommand = () => {
    endWord();
    if (words.length) commands.push(words);
    words = [];
  };
  for (let i = 0; i < line.length; i++) {
    const ch = line[i] as string;
    if (quote) {
      if (ch === quote) quote = null;
      else if (ch === "\\" && quote === '"' && i + 1 < line.length) word += line[++i];
      else word += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      inWord = true;
    } else if (ch === "\\" && i + 1 < line.length) {
      word += line[++i];
      inWord = true;
    } else if (/\s/.test(ch)) {
      endWord();
    } else if (ch === ";" || (ch === "&" && line[i + 1] === "&")) {
      if (ch === "&") i++;
      endCommand();
    } else if (ch === "|" || ch === ">" || ch === "<" || ch === "&" || ch === "`") {
      throw new Error(
        `"${ch}" is not available here. Run plain commands, joined with && if needed.`,
      );
    } else {
      word += ch;
      inWord = true;
    }
  }
  if (quote) throw new Error("Unclosed quote in command.");
  endCommand();
  return commands;
}

function runCommand(argv: string[], cwd: string, task: AgentTask): Promise<string> {
  return new Promise((resolve) => {
    const [cmd, ...args] = argv as [string, ...string[]];
    const child = spawn(cmd, args, {
      cwd,
      env: {
        ...process.env,
        ...task.env,
        PATH: `${ENGINE_BIN}:${process.env.PATH ?? ""}`,
        ATHANIC_LABEL: task.label,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    const collect = (d: Buffer) => {
      out += d.toString();
    };
    child.stdout.on("data", collect);
    child.stderr.on("data", collect);
    const timer = setTimeout(() => child.kill("SIGTERM"), 10 * 60_000);
    child.on("error", (e) => {
      clearTimeout(timer);
      resolve(`Could not run ${cmd}: ${e.message}`);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(`${out.trim().slice(-20_000)}${code ? `\n(exit ${code})` : ""}` || "(no output)");
    });
  });
}

/**
 * Runs one agent on any model OpenRouter serves, under the same contract as the Claude runner:
 * a system prompt, a task, a working directory and a few shell commands. Calls are billed to
 * the OpenRouter key, so every reply's cost is recorded and a ceiling stops the run.
 */
export const runWithOpenRouter: AgentRunner = async (task: AgentTask): Promise<AgentResult> => {
  if (!task.model) throw new Error(`${task.label}: an OpenRouter run needs a model id`);
  const schema = task.schema;
  if (schema) {
    // Tool parameters must be an object, and a rule that cannot be checked is refused up front.
    if (schema.type !== "object") {
      throw new Error(`${task.label}: a structured reply's schema must be an object`);
    }
    assertCheckable(schema, task.label);
  }
  const model = task.model;
  const cwd = path.resolve(task.cwd);
  const fileTools = task.fileTools ?? ["Read", "Write", "Edit", "Glob"];
  const commands = task.commands ?? [];
  const tools = [
    ...fileTools.map((t) => TOOLS[t]),
    ...(commands.length ? [bashTool(commands)] : []),
    ...(schema ? [submitTool(schema)] : []),
  ];
  const started = Date.now();
  const deadline = started + (task.timeoutMs ?? 30 * 60_000);
  const traceFile = path.join(cacheRoot(), "traces", `${task.label.replace(/[^\w.-]+/g, "_")}.log`);
  mkdirSync(path.dirname(traceFile), { recursive: true });
  writeFileSync(traceFile, "");
  const trace = (note: string) =>
    appendFileSync(traceFile, `${Math.round((Date.now() - started) / 1000)}s  ${note}\n`);

  const inside = (file: string) => {
    const full = path.resolve(cwd, file);
    if (full !== cwd && !full.startsWith(`${cwd}${path.sep}`)) {
      throw new Error("That path is outside the working directory.");
    }
    return full;
  };

  const messages: Message[] = [
    { role: "system", content: task.systemPrompt + (schema ? SUBMIT_INSTRUCTIONS : "") },
    { role: "user", content: task.prompt },
  ];
  const denied: string[] = [];
  const tokens = { input: 0, cached: 0, output: 0 };
  let usd = 0;
  let turns = 0;
  let text = "";
  let answer: { value: unknown } | undefined;
  let corrections = 0;
  /** Counts one more wrong answer and stops the run once the model has had its chances. */
  const refuse = (problem: string) => {
    trace(`answer refused: ${problem.slice(0, 200)}`);
    if (++corrections > MAX_CORRECTIONS) {
      throw new Error(
        `${task.label}: ${model} gave no valid answer after ${MAX_CORRECTIONS} corrections. Last problem: ${problem}`,
      );
    }
  };

  /** Takes a submitted answer if it fits the schema, and otherwise says what to correct. */
  const submit = (raw: string, expected: Schema): string => {
    trace(SUBMIT);
    const submitted = readAnswer(raw, expected);
    if ("value" in submitted) {
      answer = submitted;
      return "Answer received.";
    }
    refuse(submitted.problem);
    return `That answer was not accepted: ${submitted.problem}. Call ${SUBMIT} again with the whole answer, corrected.`;
  };

  /** Carries out one tool call. Images are returned separately, as a message the model can see. */
  const useTool = async (
    name: string,
    input: Record<string, unknown>,
  ): Promise<{ result: string; image?: { file: string; url: string } }> => {
    if (name === "Bash" && commands.length) {
      const parsed = parseCommands(String(input.command ?? ""));
      const refused = parsed.find((argv) => !commands.includes(argv[0] as string));
      if (refused) {
        denied.push(String(input.command));
        return { result: `"${refused[0]}" is not available. Commands: ${commands.join(", ")}.` };
      }
      const outputs: string[] = [];
      for (const argv of parsed) outputs.push(await runCommand(argv, cwd, task));
      return { result: outputs.join("\n") };
    }
    if (!fileTools.includes(name as (typeof fileTools)[number])) {
      return { result: `There is no tool called ${name}.` };
    }
    if (name === "Glob") {
      const found = globSync(String(input.pattern ?? ""), { cwd }).sort();
      return { result: found.slice(0, 400).join("\n") || "No files match." };
    }
    const full = inside(String(input.file_path ?? ""));
    const rel = path.relative(cwd, full);
    if (name === "Write") {
      mkdirSync(path.dirname(full), { recursive: true });
      writeFileSync(full, String(input.content ?? ""));
      return { result: `Wrote ${rel}.` };
    }
    if (!existsSync(full) || !statSync(full).isFile()) return { result: `${rel} is not a file.` };
    if (name === "Edit") {
      const before = readFileSync(full, "utf8");
      const old = String(input.old_string ?? "");
      const count = old ? before.split(old).length - 1 : 0;
      if (count === 0) return { result: "old_string was not found in the file. Nothing changed." };
      if (count > 1 && !input.replace_all) {
        return { result: `old_string appears ${count} times. Make it unique or set replace_all.` };
      }
      writeFileSync(full, before.split(old).join(String(input.new_string ?? "")));
      return { result: `Edited ${rel}.` };
    }
    if (IMAGE.test(full)) {
      const jpeg = await sharp(full)
        .resize({
          width: IMAGE_MAX_SIDE,
          height: IMAGE_MAX_SIDE,
          fit: "inside",
          withoutEnlargement: true,
        })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 82 })
        .toBuffer();
      return {
        result: `${rel} is shown in the next message.`,
        image: { file: rel, url: `data:image/jpeg;base64,${jpeg.toString("base64")}` },
      };
    }
    const lines = readFileSync(full, "utf8").split("\n");
    const from = Math.max(1, Number(input.offset ?? 1));
    const body = lines.slice(from - 1, input.limit ? from - 1 + Number(input.limit) : undefined);
    const out = body.join("\n");
    return {
      result:
        out.length > TEXT_LIMIT
          ? `${out.slice(0, TEXT_LIMIT)}\n… (truncated; read the rest with offset and limit)`
          : out || "(empty file)",
    };
  };

  const complete = async (): Promise<Completion> => {
    for (let attempt = 0; ; attempt++) {
      let response: Response;
      let raw: string;
      try {
        response = await fetch(ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            // In cloud sessions a proxy injects the real key; elsewhere OPENROUTER_API_KEY supplies it.
            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY ?? "proxy-injected"}`,
          },
          body: JSON.stringify({
            model,
            messages,
            tools,
            max_tokens: 32_000,
            reasoning: {
              effort: task.effort === "low" || task.effort === "medium" ? task.effort : "high",
            },
            usage: { include: true },
          }),
          signal: AbortSignal.timeout(Math.max(1000, Math.min(15 * 60_000, deadline - Date.now()))),
        });
        raw = await response.text();
      } catch (error) {
        // A connection dropped mid-reply says nothing about the model, so the call is made again.
        const timedOut = error instanceof Error && /Timeout|Abort/.test(error.name);
        if (timedOut || attempt >= 4) throw error;
        trace(
          `retry after a dropped connection: ${error instanceof Error ? error.message : error}`,
        );
        await new Promise((r) => setTimeout(r, 4000 * 2 ** attempt));
        continue;
      }
      let body: Completion;
      try {
        body = JSON.parse(raw) as Completion;
      } catch {
        body = { error: { message: raw.slice(0, 300) } };
      }
      const transient =
        response.status === 429 || response.status >= 500 || (!body.error && !body.choices?.length);
      if (response.ok && body.choices?.length && !body.error) return body;
      if (!transient || attempt >= 4) {
        throw new Error(
          `${task.label}: ${model} failed (${response.status}): ${body.error?.message ?? raw.slice(0, 300)}`,
        );
      }
      trace(`retry after ${response.status}: ${String(body.error?.message ?? "").slice(0, 120)}`);
      await new Promise((r) => setTimeout(r, 4000 * 2 ** attempt));
    }
  };

  let failure: Error | undefined;
  try {
    for (;;) {
      if (Date.now() > deadline) throw new Error(`${task.label}: ran out of time`);
      if (turns >= MAX_TURNS) throw new Error(`${task.label}: stopped after ${MAX_TURNS} turns`);
      if (task.maxSeatUsd && usd > task.maxSeatUsd) {
        throw new Error(`${task.label}: stopped at $${usd.toFixed(2)}, over its own budget`);
      }
      const reply = await complete();
      turns++;
      const cost = reply.usage?.cost ?? 0;
      usd += cost;
      const cached = reply.usage?.prompt_tokens_details?.cached_tokens ?? 0;
      tokens.input += (reply.usage?.prompt_tokens ?? 0) - cached;
      tokens.cached += cached;
      tokens.output += reply.usage?.completion_tokens ?? 0;
      const message = reply.choices?.[0]?.message;
      if (!message) throw new Error(`${task.label}: ${model} returned no message`);
      const said = typeof message.content === "string" ? message.content.trim() : "";
      if (said) trace(`says: ${said.replace(/\s+/g, " ").slice(0, 200)}`);
      const calls = message.tool_calls ?? [];
      messages.push({
        role: "assistant",
        content: message.content ?? "",
        ...(calls.length ? { tool_calls: calls } : {}),
        ...(message.reasoning_details ? { reasoning_details: message.reasoning_details } : {}),
      });
      if (!calls.length) {
        text = said;
        if (!schema) break;
        // A model that writes its answer out instead of submitting it has still answered.
        const written = readAnswer(said, schema);
        if ("value" in written) {
          answer = written;
          break;
        }
        refuse(`no ${SUBMIT} call, and the reply read as an answer fails: ${written.problem}`);
        messages.push({
          role: "user",
          content: `Your work is not finished until you call the ${SUBMIT} tool with your answer as its arguments. Call it now.`,
        });
      }
      const images: { file: string; url: string }[] = [];
      for (const call of calls) {
        let outcome: Awaited<ReturnType<typeof useTool>>;
        if (schema && call.function.name === SUBMIT) {
          // Outside the try below: running out of corrections must end the run, not be reported
          // back to the model as one more tool error.
          outcome = { result: submit(call.function.arguments, schema) };
        } else {
          try {
            const input = JSON.parse(call.function.arguments || "{}") as Record<string, unknown>;
            trace(
              `${call.function.name} ${String(input.command ?? input.file_path ?? input.pattern ?? "").slice(0, 160)}`,
            );
            outcome = await useTool(call.function.name, input);
          } catch (error) {
            outcome = {
              result: `Error: ${error instanceof Error ? error.message : String(error)}`,
            };
          }
        }
        messages.push({ role: "tool", tool_call_id: call.id, content: outcome.result });
        if (outcome.image) images.push(outcome.image);
      }
      if (answer) break;
      if (images.length) {
        messages.push({
          role: "user",
          content: images.flatMap((image) => [
            { type: "text", text: image.file },
            { type: "image_url", image_url: { url: image.url } },
          ]),
        });
      }
      // Checked against the ledger, so parallel jobs share one ceiling.
      if (billedModelUsd() + usd > modelCeilingUsd()) {
        throw new Error(
          `Model spend ceiling reached: $${(billedModelUsd() + usd).toFixed(2)} of $${modelCeilingUsd()} allowed.`,
        );
      }
    }
  } catch (error) {
    failure = error instanceof Error ? error : new Error(String(error));
    trace(`failed: ${failure.message.slice(0, 300)}`);
  }
  // What was spent is recorded whether or not the run finished.
  recordSpend({ kind: "model", model, usd, seatUsd: usd, label: task.label, tokens });
  if (failure) throw failure;
  return {
    // A caller that reads `text` gets the same answer as one that reads `structured`.
    text: answer ? JSON.stringify(answer.value) : text,
    ...(answer ? { structured: answer.value } : {}),
    seatUsd: usd,
    durationMs: Date.now() - started,
    turns,
    outputTokens: tokens.output,
    denied,
  };
};
