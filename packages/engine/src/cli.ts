import { writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { type BuildOutput, buildEmail, findSource } from "./build.ts";
import { cropImage, dominantColours } from "./images/inspect.ts";
import {
  generateImage,
  IMAGE_SERVICE_DOWN_FILE,
  type ImageQuality,
  ImageServiceDown,
} from "./images/openai.ts";
import { grabPage } from "./intake/grab.ts";
import { declareZone, zoneTag } from "./zones/manifest.ts";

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
  zone                  Declare an image zone: a sized, briefed slot for an image made later.
      --id <name>       Lowercase letters, digits and hyphens (required)
      --label <text>    What a person calls it, a few plain words (required)
      --width <px>      Size on the page in CSS pixels (required)
      --height <px>     (required)
      --brief <text>    The art direction to make the image from (required)
      --ref <file>      Brand or product image to stay faithful to; repeatable
      --tone <hex>      The placeholder's flat colour
      --overlay <text>  Where live text sits over the image
      --transparent     The image is a cut-out on a transparent ground
  palette <image>       Measure the dominant colours of an image as hex values.
  crop <in> <out> <left> <top> <width> <height>
                        Cut a rectangle out of an image, in source pixels.
  grab <url> <dir>      Save a public web page's screenshot, images, text, fonts and colours.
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
    return;
  }
  if (command === "zone") {
    const { values } = parseArgs({
      args: rest,
      options: {
        id: { type: "string" },
        label: { type: "string" },
        width: { type: "string" },
        height: { type: "string" },
        brief: { type: "string" },
        ref: { type: "string", multiple: true },
        tone: { type: "string" },
        overlay: { type: "string" },
        transparent: { type: "boolean", default: false },
      },
    });
    if (!values.id || !values.label || !values.brief || !values.width || !values.height) {
      throw new Error("zone needs --id, --label, --width, --height and --brief");
    }
    const zone = await declareZone(process.cwd(), {
      id: values.id,
      label: values.label,
      width: Number(values.width),
      height: Number(values.height),
      brief: values.brief,
      refs: values.ref,
      tone: values.tone,
      overlay: values.overlay,
      transparent: values.transparent,
    });
    console.log(
      `Zone ${zone.id} — ${zone.width}x${zone.height}, placeholder ${zone.placeholder}\nPlace it as an image:\n  ${zoneTag(zone)}\nor as a background where live text sits over it:\n  <td data-zone="${zone.id}" background="${zone.placeholder}" style="background-image:url(${zone.placeholder}); background-size:cover; background-position:center; background-color:${zone.tone};">`,
    );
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
  if (command === "grab" && rest[0] && rest[1]) {
    await grabPage(rest[0], rest[1]);
    return;
  }
  console.log(USAGE);
  if (command && command !== "help" && command !== "--help") process.exitCode = 1;
}

main().catch((error: unknown) => {
  if (error instanceof ImageServiceDown) {
    writeFileSync(IMAGE_SERVICE_DOWN_FILE, `${error.message}\n`);
    console.error(
      `${error.message}\nNo image can be generated until the account is fixed. Stop work now and reply that the image service is unavailable. Do not design around it.`,
    );
    process.exit(1);
  }
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
