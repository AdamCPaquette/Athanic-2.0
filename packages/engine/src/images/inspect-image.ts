import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { type AgentResult, type AgentRunner, runWithClaudeCli } from "../agent/runner.ts";

const PROMPTS = path.resolve(import.meta.dirname, "../../prompts");

export interface ImageDefects {
  file: string;
  /** Each defect in plain words: where it is and what is wrong. */
  defects: string[];
}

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

/** The generated images an email actually uses, as paths relative to its directory. */
export function generatedImagesIn(html: string, workDir: string): string[] {
  const found = html.match(/images\/[\w./%-]+\.(?:png|jpe?g|webp|gif)/gi) ?? [];
  return [...new Set(found)].filter((f) => existsSync(path.join(workDir, f))).sort();
}

export interface InspectRequest {
  /** The email's working directory, holding images/, assets/ and brand/assets/. */
  workDir: string;
  /** The compiled email, used to find which images it uses. */
  html: string;
  label: string;
  model?: string;
  runner?: AgentRunner;
}

/**
 * Checks the images an email uses for defects a brand could not send: wrong product
 * details, broken or headless bodies, misspelled lettering. One separate agent inspects the
 * whole set once, because whoever commissioned an image tends to see what they asked for.
 *
 * Inspecting each image as it was generated was tried first and abandoned: it tripled the
 * number of images made and nearly doubled cost and time without improving the result.
 */
export async function inspectImages(
  req: InspectRequest,
): Promise<{ images: ImageDefects[]; agent?: AgentResult }> {
  const files = generatedImagesIn(req.html, req.workDir);
  if (!files.length) return { images: [] };
  const runner = req.runner ?? runWithClaudeCli;
  const agent = await runner({
    label: req.label,
    systemPrompt: readFileSync(path.join(PROMPTS, "image-inspector.md"), "utf8"),
    prompt: `Inspect these images:\n${files.map((f) => `- ${f}`).join("\n")}`,
    cwd: req.workDir,
    model: req.model ?? process.env.ATHANIC_INSPECT_MODEL,
    fileTools: ["Read", "Glob"],
    schema: SCHEMA,
    effort: "medium",
    timeoutMs: 15 * 60_000,
  });
  const verdict = (agent.structured ?? JSON.parse(agent.text)) as { images: ImageDefects[] };
  return { images: verdict.images.filter((i) => i.defects.length > 0), agent };
}

/** Review notes for the designer, in the same file the art director writes to. */
export function defectNotes(images: ImageDefects[]): string {
  if (!images.length) return "";
  const lines = images.flatMap((i) => i.defects.map((d) => `- \`${i.file}\`: ${d}`));
  return `\n\n## Image defects — must fix\n\nThe retoucher found these. Remake each image so the defect is gone, or replace it with a supplied photograph. Do not ship any of them as they are.\n\n${lines.join("\n")}\n`;
}
