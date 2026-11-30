import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { cropImage, dominantColours } from "../src/images/inspect.ts";
import { estimateUsd, resolveSize } from "../src/images/openai.ts";
import { sliceIntoTiles } from "../src/render/tiles.ts";

const dir = () => mkdtempSync(path.join(tmpdir(), "img-"));

async function solid(file: string, width: number, height: number, colour: string): Promise<string> {
  await sharp({ create: { width, height, channels: 3, background: colour } })
    .png()
    .toFile(file);
  return file;
}

describe("image helpers", () => {
  it("resolves size names and rejects nonsense", () => {
    expect(resolveSize("landscape")).toBe("1536x1024");
    expect(resolveSize("1200x800")).toBe("1200x800");
    expect(() => resolveSize("huge")).toThrow();
  });

  it("estimates cost from token usage", () => {
    const usd = estimateUsd({
      input_tokens_details: { text_tokens: 1000, image_tokens: 1000 },
      output_tokens: 1000,
    });
    expect(usd).toBeCloseTo(0.043, 3);
    expect(estimateUsd(undefined)).toBe(0);
  });

  it("measures a flat colour exactly", async () => {
    const file = await solid(path.join(dir(), "c.png"), 80, 80, "#ffd602");
    const [top] = await dominantColours(file);
    expect(top?.hex).toBe("#ffd602");
    expect(top?.share).toBeCloseTo(1, 2);
  });

  it("crops within bounds", async () => {
    const d = dir();
    const file = await solid(path.join(d, "c.png"), 100, 100, "#000000");
    const size = await cropImage(file, path.join(d, "out.png"), {
      left: 60,
      top: 60,
      width: 80,
      height: 80,
    });
    expect(size).toEqual({ width: 40, height: 40 });
  });

  it("cuts a tall image into overlapping tiles that cover all of it", async () => {
    const d = dir();
    const file = await solid(path.join(d, "tall.png"), 200, 2500, "#ffffff");
    const tiles = await sliceIntoTiles(file, d, "t", { tileHeight: 1000, overlap: 100 });
    expect(tiles).toHaveLength(3);
    const last = await sharp(tiles[2]).metadata();
    expect(last.height).toBe(1000);
  });
});
