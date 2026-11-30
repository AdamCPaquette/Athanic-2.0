import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { composePair, normalise } from "../src/judge.ts";

describe("judge image preparation", () => {
  it("brings every email to one width without cropping it", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "judge-"));
    const file = path.join(dir, "email.png");
    await sharp({ create: { width: 1200, height: 800, channels: 3, background: "#f9f6ed" } })
      .png()
      .toFile(file);
    const meta = await sharp(await normalise(file)).metadata();
    expect(meta.width).toBe(600);
    expect(meta.height).toBe(400);
  });

  it("lays two emails of different lengths side by side", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "judge-"));
    const make = (h: number) =>
      sharp({ create: { width: 600, height: h, channels: 3, background: "#ffffff" } })
        .jpeg()
        .toBuffer();
    const tiles = await composePair(await make(3000), await make(900), dir);
    expect(tiles).toHaveLength(3);
    const meta = await sharp(tiles[0]).metadata();
    expect(meta.width).toBe(1240);
  });
});
