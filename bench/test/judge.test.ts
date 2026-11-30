import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { composePair, normalise } from "../src/judge.ts";

describe("judge image preparation", () => {
  it("trims side gutters and brings every email to one width", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "judge-"));
    const file = path.join(dir, "email.png");
    // A 600px email centred on an 800px page.
    await sharp({ create: { width: 800, height: 400, channels: 3, background: "#eeeeee" } })
      .composite([
        {
          input: await sharp({
            create: { width: 600, height: 400, channels: 3, background: "#224466" },
          })
            .png()
            .toBuffer(),
          left: 100,
          top: 0,
        },
      ])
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
