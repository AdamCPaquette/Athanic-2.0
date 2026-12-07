import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { DomMetrics } from "../src/check/dom.ts";
import { designerSystemPrompt, prepareWorkDir } from "../src/design/design.ts";
import { generateImage, IMAGERY_ENV, ImagesNotAllowed } from "../src/images/openai.ts";
import { VIEWPORTS, type ViewportRender } from "../src/render/screenshot.ts";
import { fitToZone, generationSize, ZoneFillRejected, zonePrompt } from "../src/zones/fill.ts";
import {
  declareZone,
  pruneZones,
  readZones,
  writeZones,
  type Zone,
  type ZoneSpec,
} from "../src/zones/manifest.ts";
import { markZones, zoneFindings } from "../src/zones/markup.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const dir = () => mkdtempSync(path.join(tmpdir(), "zones-"));

const BRIEF =
  "Studio photograph of the red jar with its lid off on a pale pink sweep #F7E6E7, soft daylight from the left, the jar filling two thirds of the frame.";

const spec = (over: Partial<ZoneSpec> = {}): ZoneSpec => ({
  id: "hero",
  label: "Hero: jar on a pink sweep",
  width: 600,
  height: 400,
  brief: BRIEF,
  ...over,
});

const zone = (over: Partial<Zone> = {}): Zone => ({
  id: "hero",
  label: "Hero",
  width: 600,
  height: 400,
  brief: BRIEF,
  refs: [],
  tone: "#e8e5df",
  placeholder: "zones/hero.png",
  ...over,
});

/** A picture whose left half is red and right half blue, to see which side a crop kept. */
async function twoTone(file: string, width: number, height: number): Promise<string> {
  const half = { width: Math.floor(width / 2), height, channels: 3 as const };
  const blue = await sharp({ create: { ...half, background: "#0000ff" } })
    .png()
    .toBuffer();
  await sharp({ create: { width, height, channels: 3, background: "#ff0000" } })
    .composite([{ input: blue, left: width - half.width, top: 0 }])
    .png()
    .toFile(file);
  return file;
}

const pixel = async (file: string, x: number, y: number) => {
  const { data } = await sharp(file)
    .extract({ left: x, top: y, width: 1, height: 1 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return [data[0], data[1], data[2]];
};

describe("the zoned draft's instructions", () => {
  it("tell the designer up front, swap the image command for the zone command", () => {
    for (const mode of ["bespoke", "hybrid", "library"] as const) {
      const text = designerSystemPrompt("html", mode, "zones");
      const rule = text.indexOf("This is a zoned first draft");
      expect(rule).toBeGreaterThan(0);
      expect(rule).toBeLessThan(text.indexOf("## What is in your working directory"));
      expect(text).not.toContain("athanic image");
      expect(text).toContain("- `athanic zone --id");
      expect(text).toContain("athanic crop");
      expect(text).toContain("**3. Place the brand's images and brief the zones.**");
      expect(text).not.toMatch(/\{\{[A-Z_]+\}\}/);
    }
  });

  it("refuse to generate while drafting, without calling the image service", async () => {
    vi.stubEnv("ATHANIC_CACHE", dir());
    vi.stubEnv(IMAGERY_ENV, "zones");
    const fetched = vi.fn(async () => {
      throw new Error("the image service must not be called");
    });
    vi.stubGlobal("fetch", fetched);
    const attempt = generateImage({
      prompt: "a can",
      out: path.join(dir(), "a.jpg"),
      size: "square",
    });
    await expect(attempt).rejects.toBeInstanceOf(ImagesNotAllowed);
    await expect(attempt).rejects.toThrow(/athanic zone/);
    expect(fetched).not.toHaveBeenCalled();
  });

  it("keep the library's generated sample images out of a zoned draft", () => {
    const root = dir();
    const brandDir = path.join(root, "brand");
    const libraryDir = path.join(brandDir, "library");
    mkdirSync(path.join(libraryDir, "images"), { recursive: true });
    writeFileSync(path.join(brandDir, "kit.md"), "kit");
    writeFileSync(path.join(libraryDir, "shell.html"), "<html></html>");
    writeFileSync(path.join(libraryDir, "images", "sample.jpg"), "generated");
    const briefFile = path.join(root, "brief.md");
    writeFileSync(briefFile, "brief");
    const workDir = path.join(root, "work");
    prepareWorkDir({
      label: "t",
      briefFile,
      brandDir,
      libraryDir,
      mode: "hybrid",
      workDir,
      imagery: "zones",
    });
    expect(readdirSync(path.join(workDir, "images"))).toEqual([]);
    expect(existsSync(path.join(workDir, "brand", "library", "images"))).toBe(false);
  });
});

describe("declaring a zone", () => {
  it("records it and draws a placeholder at exactly twice its size", async () => {
    const d = dir();
    mkdirSync(path.join(d, "assets"));
    writeFileSync(path.join(d, "assets", "jar.jpg"), "photo");
    const made = await declareZone(
      d,
      spec({ refs: ["assets/jar.jpg"], tone: "#f3d9d2", overlay: "headline top left" }),
    );
    expect(readZones(d)).toEqual([made]);
    expect(made).toMatchObject({
      id: "hero",
      width: 600,
      height: 400,
      brief: BRIEF,
      overlay: "headline top left",
      refs: ["assets/jar.jpg"],
      placeholder: "zones/hero.png",
    });
    expect(made.fill).toBeUndefined();
    const meta = await sharp(path.join(d, "zones/hero.png")).metadata();
    expect([meta.width, meta.height]).toEqual([1200, 800]);
    // The corner is the brand's tone, untouched by the label.
    expect(await pixel(path.join(d, "zones/hero.png"), 2, 2)).toEqual([0xf3, 0xd9, 0xd2]);
  });

  it("takes an overlay that says there is none as no overlay", async () => {
    const d = dir();
    const made = await declareZone(d, spec({ overlay: "none: the headline sits outside it" }));
    expect(made.overlay).toBeUndefined();
    expect((await declareZone(d, spec({ id: "b", overlay: " " }))).overlay).toBeUndefined();
    expect((await declareZone(d, spec({ id: "c", overlay: "Nothing below 400px" }))).overlay).toBe(
      "Nothing below 400px",
    );
  });

  it("replaces a zone declared again, and keeps the others", async () => {
    const d = dir();
    await declareZone(d, spec());
    await declareZone(d, spec({ id: "grid-1", width: 280, height: 350 }));
    await declareZone(d, spec({ width: 580, height: 460 }));
    expect(readZones(d).map((z) => [z.id, z.width, z.height])).toEqual([
      ["hero", 580, 460],
      ["grid-1", 280, 350],
    ]);
    const meta = await sharp(path.join(d, "zones/hero.png")).metadata();
    expect([meta.width, meta.height]).toEqual([1160, 920]);
  });

  it("refuses a size in image pixels, a thin brief, a missing reference and a bad id", async () => {
    const d = dir();
    await expect(declareZone(d, spec({ width: 1200, height: 800 }))).rejects.toThrow(/CSS pixels/);
    await expect(declareZone(d, spec({ brief: "A jar." }))).rejects.toThrow(/too short/);
    await expect(declareZone(d, spec({ refs: ["assets/none.jpg"] }))).rejects.toThrow(/not found/);
    await expect(declareZone(d, spec({ refs: ["../secret.jpg"] }))).rejects.toThrow(/not found/);
    await expect(declareZone(d, spec({ id: "Hero Image" }))).rejects.toThrow(/zone id/);
    await expect(declareZone(d, spec({ tone: "pinkish" }))).rejects.toThrow(/hex colour/);
    expect(readZones(d)).toEqual([]);
  });

  it("will not redraw a zone that already holds someone's image", async () => {
    const d = dir();
    const made = await declareZone(d, spec());
    writeZones(d, [
      { ...made, fill: { file: "media/hero.jpg", source: "upload", at: "now", warnings: [] } },
    ]);
    await expect(declareZone(d, spec({ width: 300 }))).rejects.toThrow(/already filled/);
  });

  it("drops the zones an email does not show", async () => {
    const d = dir();
    await declareZone(d, spec());
    await declareZone(d, spec({ id: "unused" }));
    expect(pruneZones(d, ["hero"]).map((z) => z.id)).toEqual(["hero"]);
    expect(readZones(d).map((z) => z.id)).toEqual(["hero"]);
  });
});

describe("zone markers in the compiled email", () => {
  const html = `<html><body><table><tr>
    <td class="bg" background="zones/bg.png" style="background-image: url('zones/bg.png'); background-color:#222">Headline</td>
    <td><img src="zones/hero.png" alt="jar"><img src="./media/card.jpg" alt="card"></td>
    <td data-zone="hero"><img src="assets/zones/hero.png.jpg" alt="not a zone"><img src="assets/photo.jpg" alt="real"></td>
  </tr></table></body></html>`;
  const zones = [
    zone(),
    zone({ id: "bg", placeholder: "zones/bg.png" }),
    zone({
      id: "card",
      placeholder: "zones/card.png",
      fill: { file: "media/card.jpg", source: "upload", at: "now", warnings: [] },
    }),
    zone({ id: "gone", placeholder: "zones/gone.png" }),
  ];

  it("mark every element that shows a zone, filled or empty, and nothing else", () => {
    const marked = markZones(html, zones);
    expect(marked.placed.sort()).toEqual(["bg", "card", "hero"]);
    expect(marked.html).toContain('<img src="zones/hero.png" alt="jar" data-zone="hero">');
    expect(marked.html).toContain('<img src="./media/card.jpg" alt="card" data-zone="card">');
    expect(marked.html).toMatch(/<td class="bg"[^>]*data-zone="bg"/);
    // A stale marker is removed, and a real photograph is never marked.
    expect(marked.html.match(/data-zone=/g)).toHaveLength(3);
  });

  const renders = (boxes: DomMetrics["zones"]): ViewportRender[] =>
    VIEWPORTS.map((viewport) => ({
      viewport,
      full: "",
      overview: "",
      tiles: [],
      metrics: { zones: viewport.name === "desktop" ? boxes : [] } as unknown as DomMetrics,
    }));

  it("fail a zone drawn at another size than it was declared", () => {
    const box = { id: "hero", tag: "img", x: 40, y: 0, width: 580, height: 387 };
    const found = zoneFindings(zones, ["hero", "bg", "card"], renders([box]));
    expect(found.map((f) => [f.rule, f.severity])).toEqual([
      ["zone-unplaced", "warn"],
      ["zone-size", "fail"],
    ]);
    expect(found[1]?.message).toContain("declared 600x400 but is shown 580x387");
  });

  it("pass a zone drawn as declared, and only warn about a background of another shape", () => {
    const boxes = [
      { id: "hero", tag: "img", x: 40, y: 0, width: 600, height: 401 },
      { id: "bg", tag: "td", x: 40, y: 400, width: 600, height: 200 },
    ];
    const found = zoneFindings(zones.slice(0, 2), ["hero", "bg"], renders(boxes));
    expect(found.map((f) => [f.rule, f.severity])).toEqual([["zone-size", "warn"]]);
  });
});

describe("fitting a picture to a zone", () => {
  it("crops to the zone's exact proportions at twice its size", async () => {
    const d = dir();
    const src = await twoTone(path.join(d, "wide.png"), 3000, 1500);
    const fit = await fitToZone(src, path.join(d, "out.jpg"), { width: 600, height: 400 });
    const meta = await sharp(path.join(d, "out.jpg")).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([1200, 800, "jpeg"]);
    expect(fit.warnings).toEqual([]);
  });

  it("centres the crop on the focal point", async () => {
    const d = dir();
    const src = await twoTone(path.join(d, "wide.png"), 3000, 1000);
    const size = { width: 300, height: 300 };
    await fitToZone(src, path.join(d, "left.png"), size, { focus: { x: 0.1, y: 0.5 } });
    await fitToZone(src, path.join(d, "right.png"), size, { focus: { x: 1, y: 0.5 } });
    expect(await pixel(path.join(d, "left.png"), 300, 300)).toEqual([255, 0, 0]);
    expect(await pixel(path.join(d, "right.png"), 300, 300)).toEqual([0, 0, 255]);
  });

  it("never enlarges, and warns when the picture will look soft", async () => {
    const d = dir();
    const src = await twoTone(path.join(d, "small.png"), 780, 520);
    const fit = await fitToZone(src, path.join(d, "out.jpg"), { width: 600, height: 400 });
    expect((await sharp(path.join(d, "out.jpg")).metadata()).width).toBe(780);
    expect(fit.warnings.join(" ")).toMatch(/look soft/);
  });

  it("refuses a picture with fewer pixels than the zone shows, unless told to accept it", async () => {
    const d = dir();
    const src = await twoTone(path.join(d, "tiny.png"), 400, 400);
    const size = { width: 600, height: 400 };
    await expect(fitToZone(src, path.join(d, "out.jpg"), size)).rejects.toBeInstanceOf(
      ZoneFillRejected,
    );
    await expect(fitToZone(src, path.join(d, "out.jpg"), size)).rejects.toThrow(/at least 840px/);
    expect(existsSync(path.join(d, "out.jpg"))).toBe(false);
    const fit = await fitToZone(src, path.join(d, "out.jpg"), size, { allowSoft: true });
    expect(fit.width).toBe(400);
  });

  it("warns when most of the picture is cropped away", async () => {
    const d = dir();
    const src = await twoTone(path.join(d, "pano.png"), 4000, 1000);
    const fit = await fitToZone(src, path.join(d, "out.jpg"), { width: 300, height: 400 });
    expect(fit.warnings.join(" ")).toMatch(/Only 19% of the picture/);
  });

  it("measures a phone photo the way it is seen, not the way it is stored", async () => {
    const d = dir();
    const stored = path.join(d, "phone.jpg");
    // Stored 1600x1200 with a note to turn it a quarter: seen as 1200x1600.
    await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#808080" } })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toFile(stored);
    const fit = await fitToZone(stored, path.join(d, "out.jpg"), { width: 300, height: 400 });
    expect([fit.width, fit.height]).toEqual([600, 800]);
    expect(fit.warnings).toEqual([]);
  });

  it("refuses a file that is not an image", async () => {
    const d = dir();
    const file = path.join(d, "notes.txt");
    writeFileSync(file, "not a picture");
    await expect(
      fitToZone(file, path.join(d, "out.jpg"), { width: 300, height: 300 }),
    ).rejects.toThrow(/notes\.txt is not an image/);
  });
});

describe("generating for a zone", () => {
  it("asks for the zone's own shape, in multiples of 16", () => {
    expect(generationSize({ width: 600, height: 400 })).toEqual({
      size: "1536x1024",
      cropped: false,
    });
    expect(generationSize({ width: 280, height: 350 })).toEqual({
      size: "1232x1536",
      cropped: false,
    });
    expect(generationSize({ width: 300, height: 300 }).size).toBe("1536x1536");
  });

  it("generates a thin band at the nearest allowed shape and says it will be cropped", () => {
    expect(generationSize({ width: 600, height: 75 })).toEqual({ size: "1536x512", cropped: true });
    const prompt = zonePrompt(zone({ width: 600, height: 75 }));
    expect(prompt).toContain("Only a 600:75 strip through the middle");
  });

  it("builds the prompt from the brief, the text overlay and the user's change", () => {
    expect(zonePrompt(zone())).toBe(BRIEF);
    const prompt = zonePrompt(zone({ overlay: "headline in the top left third" }), "make it dusk");
    expect(prompt.startsWith(BRIEF)).toBe(true);
    expect(prompt).toContain(
      "Live text will be set over this image: headline in the top left third.",
    );
    expect(prompt).toMatch(/wins wherever it differs from the above: make it dusk$/);
  });
});
