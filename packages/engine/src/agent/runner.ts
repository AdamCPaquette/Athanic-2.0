import { spawn } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { cacheRoot, recordSpend } from "../spend.ts";

export interface AgentTask {
  /** Short name used in the spend ledger, such as "design:aesop-1". */
  label: string;
  systemPrompt: string;
  prompt: string;
  /** Working directory. The agent reads and writes files only here. */
  cwd: string;
  model?: string;
  /** Shell commands the agent may run, by first word. Everything else is refused. */
  commands?: string[];
  /** Extra environment for those commands. The agent cannot see or change it. */
  env?: Record<string, string>;
  /** File tools the agent gets. An agent that only reads cannot change its inputs. */
  fileTools?: ("Read" | "Write" | "Edit" | "Glob")[];
  /** When set, the reply is validated JSON matching this schema. */
  schema?: Record<string, unknown>;
  effort?: "low" | "medium" | "high" | "xhigh" | "max";
  timeoutMs?: number;
  /** Stop the run if its list-price cost passes this. */
  maxSeatUsd?: number;
}

export interface AgentResult {
  text: string;
  structured?: unknown;
  /** List-price value of the tokens used. On a subscription seat this is tracked, not billed. */
  seatUsd: number;
  durationMs: number;
  turns: number;
  outputTokens: number;
  denied: string[];
}

/**
 * Runs one agent to completion. The contract is deliberately small — a system prompt, a task,
 * a working directory of files, and a handful of shell commands — so any model behind any
 * harness can fill the role. This implementation drives Claude through the headless CLI on
 * the subscription seat; a production runner calls a model API with the same contract.
 */
export type AgentRunner = (task: AgentTask) => Promise<AgentResult>;

export const DEFAULT_DESIGN_MODEL = "claude-opus-5-5";

const ENGINE_BIN = path.resolve(import.meta.dirname, "../../bin");

/** One line per step of an agent's work, so a slow or odd run can be read afterwards. */
function describeEvent(event: Record<string, unknown>): string | null {
  if (event.type !== "assistant") return null;
  const content = (event.message as { content?: Record<string, unknown>[] } | undefined)?.content;
  const notes: string[] = [];
  for (const block of content ?? []) {
    if (block.type === "tool_use") {
      const input = (block.input ?? {}) as Record<string, unknown>;
      const detail = input.command ?? input.file_path ?? input.pattern ?? "";
      notes.push(`${String(block.name)} ${String(detail).slice(0, 160)}`);
    } else if (block.type === "text" && typeof block.text === "string" && block.text.trim()) {
      notes.push(`says: ${block.text.trim().replace(/\s+/g, " ").slice(0, 200)}`);
    }
  }
  return notes.length ? notes.join(" | ") : null;
}

export const runWithClaudeCli: AgentRunner = (task) => {
  const model = task.model ?? process.env.ATHANIC_MODEL ?? DEFAULT_DESIGN_MODEL;
  const systemFile = path.join(mkdtempSync(path.join(tmpdir(), "athanic-")), "system.md");
  writeFileSync(systemFile, task.systemPrompt);
  const fileTools = task.fileTools ?? ["Read", "Write", "Edit", "Glob"];
  const commands = task.commands ?? [];
  const tools = [...fileTools, ...(commands.length ? ["Bash"] : [])];
  const args = [
    "-p",
    "--model",
    model,
    "--system-prompt-file",
    systemFile,
    "--tools",
    tools.join(","),
    "--allowedTools",
    ...fileTools,
    ...commands.map((c) => `Bash(${c}:*)`),
    "--permission-mode",
    "dontAsk",
    "--output-format",
    "stream-json",
    "--verbose",
    "--no-session-persistence",
    "--strict-mcp-config",
    "--setting-sources",
    "",
  ];
  if (task.effort) args.push("--effort", task.effort);
  if (task.maxSeatUsd) args.push("--max-budget-usd", String(task.maxSeatUsd));
  if (task.schema) args.push("--json-schema", JSON.stringify(task.schema));

  return new Promise<AgentResult>((resolve, reject) => {
    const child = spawn("claude", args, {
      cwd: task.cwd,
      env: {
        ...process.env,
        ...task.env,
        PATH: `${ENGINE_BIN}:${process.env.PATH ?? ""}`,
        ATHANIC_LABEL: task.label,
        // Set for our own API calls; the CLI manages its own networking.
        NODE_USE_ENV_PROXY: undefined,
      },
      stdio: ["pipe", "pipe", "pipe"],
    });
    const started = Date.now();
    const traceFile = path.join(
      cacheRoot(),
      "traces",
      `${task.label.replace(/[^\w.-]+/g, "_")}.log`,
    );
    mkdirSync(path.dirname(traceFile), { recursive: true });
    writeFileSync(traceFile, "");
    let buffer = "";
    let final: Record<string, unknown> | undefined;
    let stderr = "";
    const onEvent = (line: string) => {
      let event: Record<string, unknown>;
      try {
        event = JSON.parse(line) as Record<string, unknown>;
      } catch {
        return;
      }
      if (event.type === "result") final = event;
      const note = describeEvent(event);
      if (note) {
        appendFileSync(traceFile, `${Math.round((Date.now() - started) / 1000)}s  ${note}\n`);
      }
    };
    child.stdout.on("data", (d: Buffer) => {
      buffer += d.toString();
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) if (line.trim()) onEvent(line);
    });
    child.stderr.on("data", (d: Buffer) => {
      stderr += d.toString();
    });
    const timer = setTimeout(() => child.kill("SIGTERM"), task.timeoutMs ?? 30 * 60_000);
    child.on("error", reject);
    child.on("close", (code) => {
      clearTimeout(timer);
      if (buffer.trim()) onEvent(buffer);
      const parsed = final;
      if (!parsed) {
        reject(
          new Error(`${task.label}: agent exited ${code} without a result. ${stderr.slice(-400)}`),
        );
        return;
      }
      const usage = (parsed.usage ?? {}) as Record<string, number>;
      const seatUsd = Number(parsed.total_cost_usd ?? 0);
      recordSpend({
        kind: "model",
        model,
        usd: 0,
        seatUsd,
        label: task.label,
        tokens: {
          input: (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0),
          cached: usage.cache_read_input_tokens ?? 0,
          output: usage.output_tokens ?? 0,
        },
      });
      if (parsed.is_error) {
        reject(
          new Error(
            `${task.label}: ${String(parsed.result ?? parsed.terminal_reason ?? "agent error")}`,
          ),
        );
        return;
      }
      const denials = (parsed.permission_denials ?? []) as { tool_input?: { command?: string } }[];
      resolve({
        text: String(parsed.result ?? ""),
        structured: parsed.structured_output,
        seatUsd,
        durationMs: Number(parsed.duration_ms ?? 0),
        turns: Number(parsed.num_turns ?? 0),
        outputTokens: usage.output_tokens ?? 0,
        denied: denials.map((d) => d.tool_input?.command ?? "tool"),
      });
    });
    child.stdin.end(task.prompt);
  });
};
