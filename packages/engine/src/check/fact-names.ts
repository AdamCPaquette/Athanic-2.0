import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { type AgentResult, type AgentRunner, runWithClaudeCli } from "../agent/runner.ts";
import { emailText } from "./facts.ts";

const PROMPTS = path.resolve(import.meta.dirname, "../../prompts");

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["names"],
  properties: {
    names: {
      type: "array",
      description: "Each product name, exactly as the email writes it.",
      items: { type: "string" },
    },
  },
};

export interface NamesRequest {
  /** The finished, compiled email. */
  html: string;
  /** Name for the spend ledger and the trace, such as "facts:allbirds-2". */
  label: string;
  model?: string;
  runner?: AgentRunner;
}

/**
 * Reads the product names an email uses, for `checkFacts` to look up. Plain code can find
 * the names the catalogue and the brief already know; only a reader can tell that "the Cloud
 * Runner Pro" is being presented as a product when no source has heard of it. The model
 * reads and lists. It is not asked whether a name is real, and is not shown the catalogue.
 */
export async function readProductNames(
  req: NamesRequest,
): Promise<{ names: string[]; agent: AgentResult }> {
  const lines = emailText(req.html);
  const agent = await (req.runner ?? runWithClaudeCli)({
    label: req.label,
    systemPrompt: readFileSync(path.join(PROMPTS, "fact-reader.md"), "utf8"),
    prompt: `The email's text:\n\n${lines.map((line) => `- ${line}`).join("\n")}`,
    cwd: tmpdir(),
    model: req.model ?? "claude-haiku-5-5",
    fileTools: [],
    schema: SCHEMA,
    effort: "low",
    timeoutMs: 3 * 60_000,
  });
  const answer = (agent.structured ?? JSON.parse(agent.text)) as { names: string[] };
  return { names: [...new Set(answer.names.map((n) => n.trim()).filter(Boolean))], agent };
}
