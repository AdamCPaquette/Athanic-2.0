import { describe, expect, it } from "vitest";
import { parseCommands } from "../src/agent/openrouter.ts";

describe("parseCommands", () => {
  it("keeps quoted arguments whole, including shell characters inside them", () => {
    expect(
      parseCommands(
        `athanic image --prompt "Salt & pepper; a 'still life' > the rest" --out a.jpg`,
      ),
    ).toEqual([
      [
        "athanic",
        "image",
        "--prompt",
        "Salt & pepper; a 'still life' > the rest",
        "--out",
        "a.jpg",
      ],
    ]);
  });

  it("splits commands joined with && or ;", () => {
    expect(parseCommands("athanic render && athanic palette x.jpg; ls")).toEqual([
      ["athanic", "render"],
      ["athanic", "palette", "x.jpg"],
      ["ls"],
    ]);
  });

  it("keeps an empty quoted argument", () => {
    expect(parseCommands(`athanic image --prompt ""`)).toEqual([
      ["athanic", "image", "--prompt", ""],
    ]);
  });

  it("refuses pipes, redirection and substitution", () => {
    expect(() => parseCommands("athanic render | tee out.txt")).toThrow();
    expect(() => parseCommands("athanic render > out.txt")).toThrow();
    expect(() => parseCommands("athanic `whoami`")).toThrow();
    expect(() => parseCommands('athanic image --prompt "unclosed')).toThrow();
  });
});
