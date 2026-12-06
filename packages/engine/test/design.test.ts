import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runWithOpenRouter } from "../src/agent/openrouter.ts";
import { runWithClaudeCli } from "../src/agent/runner.ts";
import {
  designerSystemPrompt,
  prepareWorkDir,
  runnerFor,
  seatModels,
  verdictFrom,
} from "../src/design/design.ts";
import { generateImage, IMAGERY_ENV, ImagesNotAllowed } from "../src/images/openai.ts";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("seat models", () => {
  it("gives every seat the job's model unless a seat names its own", () => {
    vi.stubEnv("ATHANIC_INSPECT_MODEL", "");
    expect(seatModels({ model: "claude-opus-5-5" })).toEqual({
      designer: "claude-opus-5-5",
      reviewer: "claude-opus-5-5",
      inspector: "claude-opus-5-5",
    });
    expect(
      seatModels({
        model: "claude-opus-5-5",
        designerModel: "vendor/designer",
        reviewerModel: "claude-sonnet-5-5",
        inspectorModel: "vendor/inspector",
      }),
    ).toEqual({
      designer: "vendor/designer",
      reviewer: "claude-sonnet-5-5",
      inspector: "vendor/inspector",
    });
  });

  it("leaves the reviewers on the default when only the designer is swapped", () => {
    vi.stubEnv("ATHANIC_INSPECT_MODEL", "");
    const seats = seatModels({ designerModel: "vendor/designer" });
    expect(seats.reviewer).toBeUndefined();
    expect(seats.inspector).toBeFalsy();
    expect(runnerFor(seats.reviewer)).toBe(runWithClaudeCli);
    expect(runnerFor(seats.designer)).toBe(runWithOpenRouter);
  });

  it("keeps the retoucher's environment default below any model the job names", () => {
    vi.stubEnv("ATHANIC_INSPECT_MODEL", "claude-haiku-5-5");
    expect(seatModels({}).inspector).toBe("claude-haiku-5-5");
    expect(seatModels({ model: "claude-opus-5-5" }).inspector).toBe("claude-opus-5-5");
    expect(seatModels({ inspectorModel: "vendor/x" }).inspector).toBe("vendor/x");
  });

  it("routes a vendor/model id to OpenRouter and anything else to Claude", () => {
    expect(runnerFor("vendor/model")).toBe(runWithOpenRouter);
    expect(runnerFor("claude-sonnet-5-5")).toBe(runWithClaudeCli);
    expect(runnerFor(undefined)).toBe(runWithClaudeCli);
  });
});

describe("the art director's verdict", () => {
  it("is send only for a plain send", () => {
    expect(verdictFrom("send")).toBe("send");
    expect(verdictFrom("Send.")).toBe("send");
    expect(verdictFrom("revise")).toBe("revise");
    expect(verdictFrom("I would not send this yet: revise")).toBe("revise");
    expect(verdictFrom("")).toBe("revise");
  });
});

describe("assets-only imagery", () => {
  it("tells the designer up front and takes the image command away", () => {
    for (const mode of ["bespoke", "hybrid", "library"] as const) {
      const text = designerSystemPrompt("html", mode, "assets-only");
      const rule = text.indexOf("uses only the brand's own images");
      expect(rule).toBeGreaterThan(0);
      expect(rule).toBeLessThan(text.indexOf("## What is in your working directory"));
      expect(text).not.toContain("athanic image");
      expect(text).toContain("athanic crop");
      expect(text).toContain("**3. Choose and crop the images.**");
      expect(text).not.toMatch(/\{\{[A-Z_]+\}\}/);
    }
  });

  it("leaves the default instructions generating images", () => {
    const text = designerSystemPrompt("html", "hybrid");
    expect(text).toContain("- `athanic image --prompt");
    expect(text).toContain("**3. Make the images.**");
    expect(text).not.toContain("uses only the brand's own images");
    expect(text).not.toMatch(/\{\{[A-Z_]+\}\}/);
  });

  it("refuses to generate, without calling the image service or touching the cache", async () => {
    const cache = mkdtempSync(path.join(tmpdir(), "img-cache-"));
    const out = path.join(mkdtempSync(path.join(tmpdir(), "img-out-")), "hero.jpg");
    vi.stubEnv("ATHANIC_CACHE", cache);
    vi.stubEnv(IMAGERY_ENV, "assets-only");
    const fetched = vi.fn(async () => {
      throw new Error("the image service must not be called");
    });
    vi.stubGlobal("fetch", fetched);
    const attempt = generateImage({ prompt: "a can on ice", out, size: "square" });
    await expect(attempt).rejects.toBeInstanceOf(ImagesNotAllowed);
    await expect(attempt).rejects.toThrow(/only the brand's own images/);
    expect(fetched).not.toHaveBeenCalled();
    expect(existsSync(out)).toBe(false);
    expect(readdirSync(cache)).toEqual([]);
  });

  it("keeps the library's sample images out of the working directory", () => {
    const root = mkdtempSync(path.join(tmpdir(), "prep-"));
    const brandDir = path.join(root, "brand");
    const libraryDir = path.join(brandDir, "library");
    mkdirSync(path.join(libraryDir, "images"), { recursive: true });
    writeFileSync(path.join(brandDir, "kit.md"), "kit");
    writeFileSync(path.join(libraryDir, "shell.html"), "<html></html>");
    writeFileSync(path.join(libraryDir, "hero.html"), "<table></table>");
    writeFileSync(path.join(libraryDir, "images", "sample.jpg"), "generated");
    const briefFile = path.join(root, "brief.md");
    writeFileSync(briefFile, "brief");
    const request = { label: "t", briefFile, brandDir, libraryDir, mode: "hybrid" as const };

    const plain = path.join(root, "plain");
    prepareWorkDir({ ...request, workDir: plain });
    expect(existsSync(path.join(plain, "images", "sample.jpg"))).toBe(true);
    expect(existsSync(path.join(plain, "brand", "library", "images", "sample.jpg"))).toBe(true);

    const strict = path.join(root, "strict");
    prepareWorkDir({ ...request, workDir: strict, imagery: "assets-only" });
    expect(readdirSync(path.join(strict, "images"))).toEqual([]);
    expect(existsSync(path.join(strict, "brand", "library", "images"))).toBe(false);
    expect(existsSync(path.join(strict, "brand", "library", "hero.html"))).toBe(true);
  });
});
