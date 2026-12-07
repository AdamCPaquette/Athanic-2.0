import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentResult, AgentRunner, AgentTask } from "../src/agent/runner.ts";
import type { DomMetrics } from "../src/check/dom.ts";
import { type DesignRequest, designEmail } from "../src/design/design.ts";
import type { DesignProgress } from "../src/design/progress.ts";
import type { ImageRequest, ImageResult } from "../src/images/openai.ts";
import {
  fillEmptyZones,
  fillZoneByGenerating,
  fillZoneFromFile,
  type ImageGenerator,
  ZoneFillRejected,
} from "../src/zones/fill.ts";
import { declareZone, readZones } from "../src/zones/manifest.ts";

// There is no browser where the tests run. Everything else about a build is real: the email
// is compiled, its zones are marked and it is checked, against a page that drew cleanly.
vi.mock("../src/render/screenshot.ts", async (importOriginal) => {
  const real = await importOriginal<typeof import("../src/render/screenshot.ts")>();
  const metrics = (width: number): DomMetrics => ({
    viewportWidth: width,
    containerWidth: width,
    containerLeft: 0,
    scrollWidth: width,
    scrollHeight: 2000,
    overflowing: [],
    images: [],
    links: [],
    zones: [],
    text: [],
    fontsLoaded: [],
  });
  return {
    ...real,
    renderEmail: async () =>
      real.VIEWPORTS.map((viewport) => ({
        viewport,
        full: "",
        overview: "",
        tiles: [],
        metrics: metrics(viewport.width),
      })),
  };
});

const BRIEF = (subject: string) =>
  `Photograph of ${subject} on a pale pink sweep #F7E6E7, soft daylight from the left, shot close, with empty space in the top right for nothing at all.`;

const EMAIL = `<!DOCTYPE html><html lang="en"><head><title>Still thinking?</title></head><body>
<table><tr><td>
  <img src="brand/assets/logo.png" width="92" alt="Brand">
  <h1>Your 15% off is waiting</h1>
  <img src="zones/hero.png" width="600" alt="The jar, lid off" style="display:block; width:100%; max-width:600px; height:auto;">
  <img src="assets/pencil.jpg" width="280" alt="Lip pencil">
  <img src="zones/skin.png" width="280" alt="Crème on a forearm">
  <p><a href="{{unsubscribe_url}}">Unsubscribe</a> · 1 Example Street</p>
</td></tr></table></body></html>`;

const done = (over: Partial<AgentResult> = {}): AgentResult => ({
  text: "",
  seatUsd: 0,
  durationMs: 1000,
  turns: 1,
  outputTokens: 10,
  denied: [],
  ...over,
});

/**
 * Stands in for the three agents. The designer does what the real one does in a zoned draft:
 * writes a plan, declares two zones with the engine's own command, and writes an email that
 * places them beside the brand's real images.
 */
function fakeAgents(verdict: "send" | "revise" = "revise") {
  const tasks: AgentTask[] = [];
  const runner: AgentRunner = async (task) => {
    tasks.push(task);
    if (task.label.endsWith(":revise") && task.label.startsWith("design:")) return done();
    if (task.label.startsWith("design:")) {
      writeFileSync(path.join(task.cwd, "plan.md"), "# Plan\nA nudge about the jar.");
      if (task.env?.ATHANIC_IMAGERY !== "zones") {
        writeFileSync(path.join(task.cwd, "email.html"), EMAIL.replaceAll("zones/", "images/"));
        return done({ text: "The idea: a nudge." });
      }
      await declareZone(task.cwd, {
        id: "hero",
        label: "Hero: the jar, lid off",
        width: 600,
        height: 400,
        brief: BRIEF("the red jar with its lid off"),
        refs: ["assets/pencil.jpg"],
        tone: "#f3d9d2",
      });
      await declareZone(task.cwd, {
        id: "skin",
        label: "Crème on skin",
        width: 280,
        height: 350,
        brief: BRIEF("crème being smoothed into a forearm"),
      });
      // Declared and then left out of the email: it must not survive into the manifest.
      await declareZone(task.cwd, {
        id: "unused",
        label: "Dropped idea",
        width: 300,
        height: 300,
        brief: BRIEF("an idea the designer abandoned"),
      });
      writeFileSync(path.join(task.cwd, "email.html"), EMAIL);
      return done({ text: "The idea: a nudge." });
    }
    if (task.label.startsWith("review:")) {
      writeFileSync(path.join(task.cwd, "review.md"), "1. Hero: bring the jar up 40px.");
      return done({ text: verdict });
    }
    // The retoucher: nothing wrong with anything it was shown.
    return done({ structured: { images: [] } });
  };
  return { tasks, runner, labels: () => tasks.map((t) => t.label) };
}

/** Makes a flat image of the size asked for, the way the image service answers a request. */
function fakeGenerator() {
  const requests: ImageRequest[] = [];
  const generate: ImageGenerator = async (req): Promise<ImageResult> => {
    requests.push(req);
    const [w, h] = req.size.split("x").map(Number) as [number, number];
    const width = Math.min(req.width ?? w, w);
    const height = Math.round((h * width) / w);
    mkdirSync(path.dirname(req.out), { recursive: true });
    await sharp({ create: { width, height, channels: 3, background: "#c08070" } }).toFile(req.out);
    return { out: req.out, cached: false, usd: 0, width, height, bytes: 1 };
  };
  return { requests, generate };
}

let root: string;

function request(over: Partial<DesignRequest> = {}): DesignRequest {
  const brandDir = path.join(root, "brand");
  const assetsDir = path.join(root, "case-assets");
  if (!existsSync(brandDir)) {
    mkdirSync(path.join(brandDir, "assets"), { recursive: true });
    mkdirSync(assetsDir, { recursive: true });
    writeFileSync(path.join(brandDir, "kit.md"), "kit");
    writeFileSync(path.join(brandDir, "assets", "logo.png"), "logo");
    writeFileSync(path.join(assetsDir, "pencil.jpg"), "photo");
    writeFileSync(path.join(root, "brief.md"), "Remind them about the jar.");
  }
  return {
    label: "t/case",
    briefFile: path.join(root, "brief.md"),
    brandDir,
    assetsDir,
    workDir: path.join(root, "work"),
    imagery: "zones",
    ...over,
  };
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "zones-flow-"));
  vi.stubEnv("ATHANIC_CACHE", path.join(root, "cache"));
  vi.stubEnv("ATHANIC_INSPECT_MODEL", "");
  // No test here may reach the image service: a generated fill uses the faked generator.
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      throw new Error("the image service must not be called");
    }),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const stages = (events: DesignProgress[]) => events.map((e) => e.stage);

describe("a zoned first draft", () => {
  it("stops at the draft, unreviewed, with its zones listed and marked", async () => {
    const agents = fakeAgents();
    const events: DesignProgress[] = [];
    const result = await designEmail(
      request({ runner: agents.runner, review: true, onProgress: (e) => events.push(e) }),
    );

    expect(result.stage).toBe("draft");
    // Nothing stands between the designer and the first reveal: no review, no retoucher.
    expect(agents.labels()).toEqual(["design:t/case"]);
    expect(stages(events)).toEqual(["started", "plan", "draft"]);
    expect(agents.tasks[0]?.systemPrompt).toContain("This is a zoned first draft");
    expect(agents.tasks[0]?.env).toEqual({ ATHANIC_IMAGERY: "zones" });

    expect(result.zones.map((z) => [z.id, z.width, z.height, z.fill])).toEqual([
      ["hero", 600, 400, undefined],
      ["skin", 280, 350, undefined],
    ]);
    expect(readZones(result.workDir).map((z) => z.id)).toEqual(["hero", "skin"]);
    const draft = events.find((e) => e.stage === "draft");
    expect(draft).toMatchObject({ checksPass: true, zones: result.zones });

    const compiled = readFileSync(result.compiledFile, "utf8");
    expect(compiled).toMatch(/<img src="zones\/hero\.png"[^>]*data-zone="hero"/);
    expect(compiled).toMatch(/<img src="zones\/skin\.png"[^>]*data-zone="skin"/);
    // The brand's own images are placed as ordinary images, not zones.
    expect(compiled).toMatch(/<img src="assets\/pencil\.jpg"(?![^>]*data-zone)/);
    expect(compiled.match(/data-zone=/g)).toHaveLength(2);
    expect(result.report.pass).toBe(true);

    const stored = JSON.parse(readFileSync(path.join(result.workDir, "result.json"), "utf8"));
    expect(stored).toMatchObject({ stage: "draft", imagery: "zones", reviewed: null });
    expect(stored.zones).toEqual([
      { id: "hero", label: "Hero: the jar, lid off", width: 600, height: 400, filled: null },
      { id: "skin", label: "Crème on skin", width: 280, height: 350, filled: null },
    ]);
  });

  it("is reviewed and finished once a person has filled every zone", async () => {
    const agents = fakeAgents();
    const images = fakeGenerator();
    const req = request({ runner: agents.runner, review: true });
    const { workDir } = await designEmail(req);

    // One zone gets the brand's own photograph, the other is generated with a change.
    const upload = path.join(root, "their-photo.png");
    await sharp({ create: { width: 2400, height: 2400, channels: 3, background: "#804020" } })
      .png()
      .toFile(upload);
    const filled: DesignProgress[] = [];
    const own = await fillZoneFromFile({
      workDir,
      zone: "hero",
      file: upload,
      focus: { x: 0.5, y: 0.2 },
      onProgress: (e) => filled.push(e),
    });
    expect(own.zone.fill).toMatchObject({ file: "media/hero.jpg", source: "upload" });
    expect(own.defects).toEqual([]);
    expect(own.build.report.pass).toBe(true);
    const fitted = await sharp(path.join(workDir, "media/hero.jpg")).metadata();
    expect([fitted.width, fitted.height]).toEqual([1200, 800]);
    expect(readFileSync(path.join(workDir, "email.html"), "utf8")).toContain(
      '<img src="media/hero.jpg" width="600"',
    );
    expect(readFileSync(own.build.compiledFile, "utf8")).toMatch(
      /<img src="media\/hero\.jpg"[^>]*data-zone="hero"/,
    );

    const made = await fillZoneByGenerating({
      workDir,
      zone: "skin",
      prompt: "warmer light",
      label: "t/case",
      generate: images.generate,
      runner: agents.runner,
      onProgress: (e) => filled.push(e),
    });
    expect(made.zone.fill).toMatchObject({
      file: "images/zone-skin.jpg",
      source: "generated",
      amendment: "warmer light",
    });
    expect(images.requests).toHaveLength(1);
    expect(images.requests[0]).toMatchObject({ size: "1232x1536", refs: [] });
    expect(images.requests[0]?.prompt).toContain("crème being smoothed into a forearm");
    expect(images.requests[0]?.prompt).toMatch(/differs from the above: warmer light$/);
    const generated = await sharp(path.join(workDir, "images/zone-skin.jpg")).metadata();
    expect([generated.width, generated.height]).toEqual([560, 700]);
    // The retoucher looked at the generated fill alone, never at the brand's own photograph.
    const inspection = agents.tasks.at(-1);
    expect(inspection?.label).toBe("inspect:fill:t/case");
    expect(inspection?.prompt).toBe("Inspect these images:\n- images/zone-skin.jpg");
    expect(stages(filled)).toEqual(["zone-filled", "zone-filled"]);

    // Called again, the job picks up after the draft: review, one revision, the final build.
    const events: DesignProgress[] = [];
    const final = await designEmail({ ...req, onProgress: (e) => events.push(e) });
    expect(final.stage).toBe("final");
    expect(stages(events)).toEqual([
      "started",
      "draft",
      "review-started",
      "review-finished",
      "revision-started",
      "revised",
      "final",
    ]);
    expect(agents.labels().slice(2)).toEqual([
      "review:t/case",
      "inspect:design:t/case",
      "design:t/case:revise",
      "inspect:design:t/case:revise",
    ]);
    const review = agents.tasks.find((t) => t.label === "review:t/case");
    expect(review?.prompt).toContain("The files in media/ are the brand's own");
    const revision = agents.tasks.find((t) => t.label === "design:t/case:revise");
    expect(revision?.prompt).toContain("this is the first time the email exists with its pictures");
    expect(revision?.prompt).toContain("A generated image may be remade");
    // One fill was generated, so the revision may remake it: it gets the image command back.
    expect(revision?.systemPrompt).toContain("- `athanic image --prompt");
    expect(revision?.env).toEqual({ ATHANIC_IMAGERY: "generate" });
    expect(final.zones.map((z) => z.fill?.source)).toEqual(["upload", "generated"]);
  });

  it("is revised without the image command when every picture is the brand's own", async () => {
    const agents = fakeAgents();
    const req = request({ runner: agents.runner, review: true });
    const { workDir } = await designEmail(req);
    const upload = path.join(root, "their-photo.jpg");
    await sharp({ create: { width: 2400, height: 3000, channels: 3, background: "#804020" } })
      .jpeg()
      .toFile(upload);
    await fillZoneFromFile({ workDir, zone: "hero", file: upload });
    await fillZoneFromFile({ workDir, zone: "skin", file: upload });
    await designEmail(req);
    const revision = agents.tasks.find((t) => t.label === "design:t/case:revise");
    expect(revision?.systemPrompt).not.toContain("athanic image");
    expect(revision?.env).toEqual({ ATHANIC_IMAGERY: "assets-only" });
    expect(revision?.prompt).toContain("Nothing can be generated for this email");
    // With nothing generated in the email, the retoucher has nothing to inspect.
    expect(agents.labels().filter((l) => l.startsWith("inspect:"))).toEqual([]);
  });

  it("leaves the email as it was when a picture is refused", async () => {
    const agents = fakeAgents();
    const { workDir } = await designEmail(request({ runner: agents.runner }));
    const small = path.join(root, "thumbnail.jpg");
    await sharp({ create: { width: 300, height: 200, channels: 3, background: "#804020" } })
      .jpeg()
      .toFile(small);
    const before = readFileSync(path.join(workDir, "email.html"), "utf8");
    await expect(fillZoneFromFile({ workDir, zone: "hero", file: small })).rejects.toBeInstanceOf(
      ZoneFillRejected,
    );
    await expect(fillZoneFromFile({ workDir, zone: "nope", file: small })).rejects.toThrow(
      /No zone "nope".*Zones: hero, skin/,
    );
    expect(readFileSync(path.join(workDir, "email.html"), "utf8")).toBe(before);
    expect(readZones(workDir).every((z) => !z.fill)).toBe(true);
  });

  it("keeps a cut-out see-through and turns any other picture into a JPEG", async () => {
    const agents = fakeAgents();
    const { workDir } = await designEmail(request({ runner: agents.runner }));
    const picture = (file: string, alpha: number) =>
      sharp({
        create: { width: 1400, height: 1750, channels: 4, background: { r: 9, g: 9, b: 9, alpha } },
      })
        .png()
        .toFile(path.join(root, file));
    await picture("cutout.png", 0);
    await picture("screenshot.png", 1);
    const cutout = await fillZoneFromFile({
      workDir,
      zone: "skin",
      file: path.join(root, "cutout.png"),
    });
    const flat = await fillZoneFromFile({
      workDir,
      zone: "hero",
      file: path.join(root, "screenshot.png"),
    });
    expect(cutout.zone.fill?.file).toBe("media/skin.png");
    expect((await sharp(path.join(workDir, "media/skin.png")).metadata()).hasAlpha).toBe(true);
    expect(flat.zone.fill?.file).toBe("media/hero.jpg");
  });

  it("can be filled again, replacing the first fill", async () => {
    const agents = fakeAgents();
    const images = fakeGenerator();
    const { workDir } = await designEmail(request({ runner: agents.runner }));
    await fillZoneByGenerating({
      workDir,
      zone: "hero",
      generate: images.generate,
      inspect: false,
    });
    const upload = path.join(root, "their-photo.jpg");
    await sharp({ create: { width: 1800, height: 1200, channels: 3, background: "#804020" } })
      .jpeg()
      .toFile(upload);
    const again = await fillZoneFromFile({ workDir, zone: "hero", file: upload });
    const source = readFileSync(path.join(workDir, "email.html"), "utf8");
    expect(source).toContain('src="media/hero.jpg"');
    expect(source).not.toContain("zone-hero");
    expect(again.zone.fill?.source).toBe("upload");
    expect(readFileSync(again.build.compiledFile, "utf8").match(/data-zone="hero"/g)).toHaveLength(
      1,
    );
  });
});

describe("a zoned draft that finishes by itself", () => {
  it("fills every zone from its brief, then runs today's review, revision and inspection", async () => {
    const agents = fakeAgents();
    const images = fakeGenerator();
    const events: DesignProgress[] = [];
    const result = await designEmail(
      request({
        runner: agents.runner,
        review: true,
        fillZones: "generate",
        imageGenerator: images.generate,
        onProgress: (e) => events.push(e),
      }),
    );

    expect(result.stage).toBe("final");
    expect(stages(events)).toEqual([
      "started",
      "plan",
      "draft",
      "zone-filled",
      "zone-filled",
      "review-started",
      "review-finished",
      "revision-started",
      "revised",
      "final",
    ]);
    // The same agents in the same order as a job that generates its images as it goes.
    expect(agents.labels()).toEqual([
      "design:t/case",
      "review:t/case",
      "inspect:design:t/case",
      "design:t/case:revise",
      "inspect:design:t/case:revise",
    ]);
    // Each zone is generated once, from its own brief and references, at its own shape.
    expect(images.requests.map((r) => [path.basename(r.out), r.size, r.label])).toEqual([
      ["zone-hero.src.png", "1536x1024", "fill:t/case"],
      ["zone-skin.src.png", "1232x1536", "fill:t/case"],
    ]);
    const hero = await sharp(path.join(result.workDir, "images/zone-hero.jpg")).metadata();
    expect([hero.width, hero.height]).toEqual([1200, 800]);
    expect(existsSync(path.join(result.workDir, "images/zone-hero.src.png"))).toBe(false);
    expect(images.requests[0]?.prompt).toBe(BRIEF("the red jar with its lid off"));
    expect(images.requests[0]?.refs).toEqual([path.join(result.workDir, "assets/pencil.jpg")]);
    // The retoucher inspects the whole generated set once at review, as it does today.
    const inspection = agents.tasks.find((t) => t.label === "inspect:design:t/case");
    expect(inspection?.prompt).toBe(
      "Inspect these images:\n- images/zone-hero.jpg\n- images/zone-skin.jpg",
    );
    const compiled = readFileSync(result.compiledFile, "utf8");
    expect(compiled).not.toContain("zones/");
    expect(compiled).toMatch(/<img src="images\/zone-hero\.jpg"[^>]*data-zone="hero"/);
    expect(result.zones.every((z) => z.fill?.source === "generated")).toBe(true);
    expect(result.report.pass).toBe(true);
    const stored = JSON.parse(readFileSync(path.join(result.workDir, "result.json"), "utf8"));
    expect(stored).toMatchObject({ stage: "final", reviewed: "revise" });
  });

  it("fills what a person left empty, with nobody listening", async () => {
    const agents = fakeAgents();
    const images = fakeGenerator();
    const { workDir } = await designEmail(request({ runner: agents.runner }));
    const upload = path.join(root, "their-photo.jpg");
    await sharp({ create: { width: 1800, height: 1200, channels: 3, background: "#804020" } })
      .jpeg()
      .toFile(upload);
    await fillZoneFromFile({ workDir, zone: "hero", file: upload });
    const build = await fillEmptyZones(workDir, { generate: images.generate });
    // Only the zone still empty is generated; the brand's own picture is left alone.
    expect(images.requests.map((r) => path.basename(r.out))).toEqual(["zone-skin.src.png"]);
    expect(readZones(workDir).map((z) => z.fill?.file)).toEqual([
      "media/hero.jpg",
      "images/zone-skin.jpg",
    ]);
    expect(readFileSync(build.compiledFile, "utf8")).not.toContain("zones/");
  });

  it("does not revise when the art director would send it", async () => {
    const agents = fakeAgents("send");
    const images = fakeGenerator();
    const result = await designEmail(
      request({
        runner: agents.runner,
        review: true,
        fillZones: "generate",
        imageGenerator: images.generate,
      }),
    );
    expect(result.stage).toBe("final");
    expect(agents.labels()).not.toContain("design:t/case:revise");
  });
});

describe("a job that generates its images, as before", () => {
  it("runs the same agents with the same instructions, and now reports its stages", async () => {
    const agents = fakeAgents();
    const events: DesignProgress[] = [];
    const result = await designEmail(
      request({
        imagery: undefined,
        runner: agents.runner,
        review: true,
        onProgress: (e) => events.push(e),
      }),
    );
    expect(result.stage).toBe("final");
    expect(agents.labels()).toEqual(["design:t/case", "review:t/case", "design:t/case:revise"]);
    expect(agents.tasks[0]?.prompt).toBe("Design the campaign email described in brief.md.");
    expect(agents.tasks[0]?.env).toEqual({ ATHANIC_IMAGERY: "generate" });
    expect(agents.tasks[1]?.prompt).toBe("Review the draft email in this directory.");
    expect(agents.tasks[2]?.prompt).toBe(
      "You designed the email in this directory: plan.md is your plan, the email file and images/ are your work. Your art director has reviewed it and their notes are in review.md. Look at your current render and the references again, then make the changes the notes call for, including new images where they are needed. Keep what already works; do not start over. Render, check every tile at both widths, fix every failing check, and finish by replying with what you changed.",
    );
    expect(stages(events)).toEqual([
      "started",
      "plan",
      "draft",
      "review-started",
      "review-finished",
      "revision-started",
      "revised",
      "final",
    ]);
  });

  it("builds once and reports only the final when there is no review", async () => {
    const agents = fakeAgents();
    const events: DesignProgress[] = [];
    await designEmail(
      request({ imagery: "generate", runner: agents.runner, onProgress: (e) => events.push(e) }),
    );
    expect(stages(events)).toEqual(["started", "plan", "final"]);
  });

  it("is not stopped by a listener that throws", async () => {
    const agents = fakeAgents();
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await designEmail(
      request({
        imagery: "generate",
        runner: agents.runner,
        onProgress: () => {
          throw new Error("the app fell over");
        },
      }),
    );
    expect(result.stage).toBe("final");
    quiet.mockRestore();
  });
});
