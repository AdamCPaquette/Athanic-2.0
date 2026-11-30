import path from "node:path";
import { parseArgs } from "node:util";
import { type BuildOutput, buildEmail, findSource } from "./build.ts";
import { cropImage, dominantColours } from "./images/inspect.ts";
import { inspectImage } from "./images/inspect-image.ts";
import { generateImage, type ImageQuality } from "./images/openai.ts";

function printBuild(out: BuildOutput): void {
  const rel = (f: string) => path.relative(process.cwd(), f);
  console.log(`Compiled ${rel(out.compiledFile)} (${Math.round(out.bytes / 1000)}KB)\n`);
  for (const r of out.renders) {
    const cssHeight = Math.round(r.metrics.scrollHeight);
    console.log(`${r.viewport.name} — ${r.viewport.width}px wide, ${cssHeight}px tall`);
    console.log(`  overview: ${rel(r.overview)}`);
    console.log(`  tiles, top to bottom: ${r.tiles.map(rel).join(" ")}`);
  }
  const fails = out.report.findings.filter((f) => f.severity === "fail");
  const warns = out.report.findings.filter((f) => f.severity === "warn");
  console.log(`\nChecks: ${fails.length} failing, ${warns.length} warnings`);
  for (const f of [...fails, ...warns]) {
    console.log(`  [${f.severity}] ${f.rule}${f.viewport ? ` (${f.viewport})` : ""}: ${f.message}`);
  }
}

const USAGE = `athanic <command>

  render [file]         Compile the email (email.json, email.mjml or email.html), screenshot it
                        at desktop and mobile widths into ./render, and run the floor checks.
  image                 Generate an image.
      --prompt <text>   What to make (required)
      --out <file>      Where to write it: .jpg, or .png to keep transparency (required)
      --size <size>     landscape | portrait | square | wide | tall | WIDTHxHEIGHT
      --ref <file>      Reference image to stay faithful to; repeatable
      --width <px>      Final width after downscaling
      --quality <q>     low | medium | high
      --transparent     Transparent background (use with .png)
  palette <image>       Measure the dominant colours of an image as hex values.
  crop <in> <out> <left> <top> <width> <height>
                        Cut a rectangle out of an image, in source pixels.
`;

async function main(): Promise<void> {
  const [command, ...rest] = process.argv.slice(2);
  if (command === "render") {
    const source = rest[0] ?? findSource(process.cwd());
    if (!source)
      throw new Error("Nothing to render: no email.json, email.mjml or email.html here.");
    const out = await buildEmail(source);
    printBuild(out);
    return;
  }
  if (command === "image") {
    const { values } = parseArgs({
      args: rest,
      options: {
        prompt: { type: "string" },
        out: { type: "string" },
        size: { type: "string", default: "landscape" },
        ref: { type: "string", multiple: true },
        width: { type: "string" },
        quality: { type: "string" },
        transparent: { type: "boolean", default: false },
      },
    });
    if (!values.prompt || !values.out) throw new Error("image needs --prompt and --out");
    const result = await generateImage({
      prompt: values.prompt,
      out: values.out,
      size: values.size,
      refs: values.ref,
      width: values.width ? Number(values.width) : undefined,
      quality: (values.quality ?? process.env.ATHANIC_IMAGE_QUALITY) as ImageQuality | undefined,
      transparent: values.transparent,
    });
    console.log(
      `Wrote ${result.out} — ${result.width}x${result.height}, ${Math.round(result.bytes / 1000)}KB${result.cached ? " (cached)" : ""}`,
    );
    if (process.env.ATHANIC_INSPECT !== "0") {
      const inspection = await inspectImage({
        image: result.out,
        brief: values.prompt,
        refs: values.ref,
        label: `inspect:${process.env.ATHANIC_LABEL ?? "manual"}`,
      });
      if (inspection.pass) {
        console.log("Inspection: passed.");
      } else {
        console.log("Inspection: FAILED. Do not use this image as it is.");
        for (const defect of inspection.defects) console.log(`  - ${defect}`);
        console.log(
          "Remake it with a brief that rules these out, or use a supplied photograph instead.",
        );
      }
    }
    return;
  }
  if (command === "palette" && rest[0]) {
    for (const swatch of await dominantColours(rest[0])) {
      console.log(`${swatch.hex}  ${(swatch.share * 100).toFixed(1)}%`);
    }
    return;
  }
  if (command === "crop" && rest.length === 6) {
    const [input, out, left, top, width, height] = rest as [
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    const size = await cropImage(input, out, {
      left: Number(left),
      top: Number(top),
      width: Number(width),
      height: Number(height),
    });
    console.log(`Wrote ${out} — ${size.width}x${size.height}`);
    return;
  }
  console.log(USAGE);
  if (command && command !== "help" && command !== "--help") process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
