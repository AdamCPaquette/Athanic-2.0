import { existsSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import type { AgentRunner } from "@athanic/engine";
import { BENCH_ROOT } from "./paths.ts";

/**
 * Written by an agent into its working directory when the material it was given is wrong:
 * another brand's emails, an empty folder, files it cannot read. The file holds the reason.
 * An objection made only in prose was once missed, and a day of work was built on the result.
 */
export const INPUTS_REJECTED_FILE = "inputs-rejected.txt";

/** An agent said its inputs are wrong. The step has failed and published nothing. */
export class InputsRejected extends Error {
  constructor(
    label: string,
    readonly reason: string,
  ) {
    super(`${label} stopped: its inputs are wrong. ${reason}`);
    this.name = "InputsRejected";
  }
}

const INSTRUCTIONS = readFileSync(path.join(BENCH_ROOT, "prompts", "inputs-check.md"), "utf8");

/** The reply an agent is told to give as well, in case it objects without writing the file. */
const REPLY_MARK = /^\s*INPUTS REJECTED:?\s*([\s\S]*)/;

/**
 * Wraps an agent runner so that an agent's objection to its inputs fails the step. The agent
 * is told how to object; if it does, the run rejects with its reason before the caller can
 * publish anything the agent made.
 */
export function rejectingBadInputs(runner: AgentRunner): AgentRunner {
  return async (task) => {
    const marker = path.join(task.cwd, INPUTS_REJECTED_FILE);
    // An objection from an earlier attempt in this directory must not fail this one.
    rmSync(marker, { force: true });
    const objection = (reply = "") => {
      const said = existsSync(marker) ? readFileSync(marker, "utf8") : reply.match(REPLY_MARK)?.[1];
      if (said === undefined) return undefined;
      return new InputsRejected(task.label, said.trim() || "The agent gave no reason.");
    };
    const result = await runner({
      ...task,
      systemPrompt: `${task.systemPrompt.trimEnd()}\n\n${INSTRUCTIONS}`,
    }).catch((error: unknown) => {
      // An agent that objected and then timed out or crashed still objected.
      throw objection() ?? error;
    });
    const rejected = objection(result.text);
    if (rejected) throw rejected;
    return result;
  };
}
