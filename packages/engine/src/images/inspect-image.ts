import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { type AgentRunner, runWithClaudeCli } from "../agent/runner.ts";

const PROMPTS = path.resolve(import.meta.dirname, "../../prompts");

export interface Inspection {
  pass: boolean;
  /** Each defect in plain words: where it is and what is wrong. */
  defects: string[];
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["pass", "defects"],
  properties: {
    pass: { type: "boolean" },
    defects: { type: "array", items: { type: "string" } },
  },
};

export interface InspectRequest {
  image: string;
  /** What the image was asked to be, including any exact lettering. */
  brief: string;
  /** The real products or brand artwork the image had to stay faithful to. */
  refs?: string[];
  label?: string;
  model?: string;
  runner?: AgentRunner;
}

/**
 * Checks one generated image for defects a brand could not send: wrong product details,
 * broken anatomy, impossible objects, misspelled lettering. The check is made by a separate
 * agent, because whoever commissioned an image tends to see what they asked for.
 */
export async function inspectImage(req: InspectRequest): Promise<Inspection> {
  const work = mkdtempSync(path.join(tmpdir(), "inspect-"));
  const ext = path.extname(req.image) || ".jpg";
  copyFileSync(req.image, path.join(work, `image${ext}`));
  (req.refs ?? []).forEach((ref, i) => {
    copyFileSync(ref, path.join(work, `reference-${i + 1}${path.extname(ref) || ".jpg"}`));
  });
  writeFileSync(path.join(work, "brief.txt"), req.brief);
  const runner = req.runner ?? runWithClaudeCli;
  const result = await runner({
    label: req.label ?? "inspect",
    systemPrompt: readFileSync(path.join(PROMPTS, "image-inspector.md"), "utf8"),
    prompt: `Inspect image${ext}.`,
    cwd: work,
    model: req.model ?? process.env.ATHANIC_INSPECT_MODEL,
    fileTools: ["Read", "Glob"],
    schema: SCHEMA,
    effort: "medium",
    timeoutMs: 5 * 60_000,
  });
  const verdict = (result.structured ?? JSON.parse(result.text)) as Inspection;
  return { pass: verdict.pass && verdict.defects.length === 0, defects: verdict.defects };
}
