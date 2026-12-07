import { describe, expect, it } from "vitest";
import type { AgentResult, AgentTask } from "../src/agent/runner.ts";
import { narrowCatalog, recommendProducts } from "../src/catalog/recommend.ts";
import { familyName, fold, words } from "../src/catalog/text.ts";
import { larkfield } from "./fixtures/larkfield.ts";

const titles = (brief: string, limit?: number) =>
  narrowCatalog(brief, larkfield(), limit).map((c) => c.product.title);

/** A model that answers with fixed numbers, and keeps the task it was given. */
function answering(answer: unknown) {
  const tasks: AgentTask[] = [];
  const runner = async (task: AgentTask): Promise<AgentResult> => {
    tasks.push(task);
    return {
      text: "",
      structured: answer,
      seatUsd: 0,
      durationMs: 1,
      turns: 1,
      outputTokens: 1,
      denied: [],
    };
  };
  return { runner, tasks };
}

describe("comparing product names", () => {
  it("ignores case, accents, trademark signs and a plural", () => {
    expect(fold("Crème de Lark®")).toBe("creme de lark");
    expect(words("Women’s Fen Parkas")).toEqual(["women", "fen", "parka"]);
    expect(words("Glass & Brass")).toEqual(["glass", "and", "brass"]);
  });

  it("reads the product out of a listing that adds a colour or a size", () => {
    expect(familyName("Men's Fen Parka - Slate")).toBe("Men's Fen Parka");
    expect(familyName("The Tarn Crew | Oat | Long")).toBe("The Tarn Crew");
    expect(familyName("Heron Trail Boot (Wide)")).toBe("Heron Trail Boot");
    expect(familyName("Wren Mitten")).toBe("Wren Mitten");
  });
});

describe("narrowing a catalogue to what a brief is about", () => {
  it("puts what the brief names first", () => {
    const found = titles("The winter drop, lead with the parka");
    expect(found.slice(0, 2).every((t) => t.includes("Fen Parka"))).toBe(true);
  });

  it("counts a rare word for more than a common one", () => {
    // "Jackets" is the type of six listings; only one listing is a "Rook".
    expect(titles("a jacket for rain: the Rook")[0]).toBe("Rook Rain Shell");
  });

  it("matches a collection's title, not only the product's own words", () => {
    const candidates = narrowCatalog("something from the winter drop", larkfield());
    const mitten = candidates.find((c) => c.product.handle === "wren-mitten");
    expect(mitten?.score).toBeGreaterThan(0);
  });

  it("shows at most three listings of one product", () => {
    const parkas = titles("fen parka").filter((t) => t.startsWith("Women's Fen Parka"));
    expect(parkas).toHaveLength(3);
  });

  it("puts a sold-out product behind one that can be bought", () => {
    const found = titles("mitten or beanie");
    expect(found.indexOf("Tarn Wool Beanie")).toBeLessThan(found.indexOf("Wren Mitten"));
  });

  it("rounds a vague brief out with best-sellers and new products", () => {
    const candidates = narrowCatalog("something nice for our subscribers", larkfield(), 4);
    expect(candidates.map((c) => c.source)).toEqual([
      "best-selling",
      "best-selling",
      "newest",
      "newest",
    ]);
    expect(candidates[0]).toMatchObject({ bestSeller: 1, score: 0 });
    expect(candidates[2]?.product.title).toBe("Kestrel Daypack");
  });

  it("leaves out what has no price: swatches and samples", () => {
    expect(titles("parka fabric swatch")).not.toContain("Parka Fabric Swatch");
  });

  it("never shows more than the limit, or the same listing twice", () => {
    const found = titles("fen parka boot beanie", 5);
    expect(found).toHaveLength(5);
    expect(new Set(found).size).toBe(5);
  });
});

describe("recommending products for a brief", () => {
  const request = (runner: (task: AgentTask) => Promise<AgentResult>, count?: number) =>
    recommendProducts({
      brief: "The winter drop, lead with the parka",
      catalog: larkfield(),
      label: "recommend:test",
      count,
      runner,
    });

  it("reads the model's numbers back as products from the catalogue", async () => {
    const { runner, tasks } = answering({
      hero: 2,
      picks: [
        { n: 1, reason: " Leads the drop. " },
        { n: 2, reason: "The brief's parka." },
      ],
    });
    const result = await request(runner);
    const shown = narrowCatalog("The winter drop, lead with the parka", larkfield());
    expect(result.picks.map((p) => p.product.id)).toEqual([
      shown[0]?.product.id,
      shown[1]?.product.id,
    ]);
    expect(result.picks.map((p) => p.hero)).toEqual([false, true]);
    expect(result.picks[0]?.reason).toBe("Leads the drop.");
    expect(result.candidates).toBe(shown.length);
    // The model only reads: no file tools, no commands, a schema to answer in.
    expect(tasks[0]).toMatchObject({ fileTools: [], model: "claude-haiku-5-5" });
    expect(tasks[0]?.commands).toBeUndefined();
    expect(tasks[0]?.schema).toBeDefined();
  });

  it("shows the model names, prices and stock, numbered", async () => {
    const { runner, tasks } = answering({ hero: 1, picks: [{ n: 1, reason: "Fits." }] });
    await request(runner);
    const prompt = tasks[0]?.prompt ?? "";
    expect(prompt).toContain("The winter drop, lead with the parka");
    expect(prompt).toMatch(/\d+\. Men's Fen Parka - Slate \| Jackets \| \$240 \(was \$320\)/);
    expect(prompt).toMatch(/Wren Mitten \| Gloves \| \$45 \| SOLD OUT/);
    expect(prompt).not.toContain("Parka Fabric Swatch");
  });

  it("drops a number that is not on the list and a product named twice", async () => {
    const { runner } = answering({
      hero: 99,
      picks: [
        { n: 3, reason: "a" },
        { n: 99, reason: "b" },
        { n: 3, reason: "c" },
        { n: 0, reason: "d" },
      ],
    });
    const result = await request(runner);
    expect(result.picks).toHaveLength(1);
    // A hero that is not among the picks falls to the first pick.
    expect(result.picks[0]?.hero).toBe(true);
  });

  it("keeps to the number of products asked for", async () => {
    const { runner } = answering({
      hero: 3,
      picks: [1, 2, 3].map((n) => ({ n, reason: "r" })),
    });
    const result = await request(runner, 2);
    expect(result.picks).toHaveLength(2);
    expect(result.picks.filter((p) => p.hero)).toHaveLength(1);
  });

  it("fails plainly when the model recommends nothing on the list", async () => {
    const { runner } = answering({ hero: 1, picks: [{ n: 400, reason: "x" }] });
    await expect(request(runner)).rejects.toThrow(/recommended nothing on the list/);
  });

  it("fills an empty brief only with what can be bought", () => {
    const candidates = narrowCatalog("", larkfield());
    expect(candidates.length).toBeGreaterThan(0);
    expect(candidates.every((c) => c.product.available && c.score === 0)).toBe(true);
  });
});
