import { describe, expect, it } from "vitest";
import { compareFindings, tally, tallyVerdicts } from "../src/replay.ts";

const FILES = ["images/a.jpg", "images/b.jpg", "images/c.png", "images/d.jpg"];

describe("compareFindings", () => {
  it("sorts every inspected image into both, one side only, or neither", () => {
    const { images, unmatched } = compareFindings(
      FILES,
      [
        { file: "images/a.jpg", defects: ["The label is misspelled."] },
        { file: "images/b.jpg", defects: ["A hand has six fingers."] },
      ],
      [
        {
          file: "images/a.jpg",
          defects: ["The can reads OLIPOOP.", "The cap is the wrong colour."],
        },
        { file: "images/c.png", defects: ["The logo is mirrored."] },
      ],
    );
    expect(images.map((i) => [i.file, i.flaggedBy])).toEqual([
      ["images/a.jpg", "both"],
      ["images/b.jpg", "recorded"],
      ["images/c.png", "candidate"],
      ["images/d.jpg", "neither"],
    ]);
    expect(images[0]?.recorded).toEqual(["The label is misspelled."]);
    expect(images[0]?.candidate).toHaveLength(2);
    expect(unmatched).toEqual([]);
  });

  it("does not count an image listed with no defects as flagged", () => {
    const { images } = compareFindings(FILES, [], [{ file: "images/a.jpg", defects: [] }]);
    expect(images.every((i) => i.flaggedBy === "neither")).toBe(true);
  });

  it("matches a file named by another path, and merges findings split across entries", () => {
    const { images, unmatched } = compareFindings(
      FILES,
      [],
      [
        { file: "/tmp/work/images/b.jpg", defects: ["One."] },
        { file: "b.jpg", defects: ["Two."] },
      ],
    );
    expect(images[1]).toMatchObject({ flaggedBy: "candidate", candidate: ["One.", "Two."] });
    expect(unmatched).toEqual([]);
  });

  it("sets aside a finding about a file that was not inspected instead of dropping it", () => {
    const stray = { file: "images/zzz.jpg", defects: ["Something."] };
    const { images, unmatched } = compareFindings(FILES, [], [stray]);
    expect(unmatched).toEqual([stray]);
    expect(images.every((i) => i.flaggedBy === "neither")).toBe(true);
  });

  it("does not guess when two inspected files share a name", () => {
    const files = ["images/x/a.jpg", "images/y/a.jpg"];
    const { unmatched } = compareFindings(files, [], [{ file: "a.jpg", defects: ["Which one?"] }]);
    expect(unmatched).toHaveLength(1);
  });
});

describe("tally", () => {
  const rows = (both: number, recorded: number, candidate: number, neither: number) =>
    compareFindings(
      Array.from({ length: both + recorded + candidate + neither }, (_, i) => `images/${i}.jpg`),
      Array.from({ length: both + recorded }, (_, i) => ({
        file: `images/${i}.jpg`,
        defects: ["x"],
      })),
      [
        ...Array.from({ length: both }, (_, i) => ({ file: `images/${i}.jpg`, defects: ["y"] })),
        ...Array.from({ length: candidate }, (_, i) => ({
          file: `images/${both + recorded + i}.jpg`,
          defects: ["y"],
        })),
      ],
    ).images;

  it("counts each kind and the share caught", () => {
    const t = tally(rows(3, 1, 2, 14));
    expect(t).toMatchObject({
      images: 20,
      both: 3,
      recordedOnly: 1,
      candidateOnly: 2,
      neither: 14,
    });
    expect(t.agreement).toBeCloseTo(0.85);
    expect(t.caught).toBeCloseTo(0.75);
    // Chance agreement at these rates is 0.2*0.25 + 0.8*0.75 = 0.65.
    expect(t.kappa).toBeCloseTo((0.85 - 0.65) / 0.35);
  });

  it("gives a reviewer who flags nothing high agreement but no credit beyond chance", () => {
    const t = tally(rows(0, 2, 0, 18));
    expect(t.agreement).toBeCloseTo(0.9);
    expect(t.caught).toBe(0);
    expect(t.kappa).toBeCloseTo(0);
  });

  it("has nothing to say about catching when nothing is on record", () => {
    const t = tally(rows(0, 0, 0, 5));
    expect(t.caught).toBeNull();
    expect(t.kappa).toBeNull();
    expect(t.agreement).toBe(1);
  });

  it("is perfect when the two flag exactly the same images", () => {
    expect(tally(rows(4, 0, 0, 6)).kappa).toBeCloseTo(1);
  });
});

describe("tallyVerdicts", () => {
  it("separates the two ways of disagreeing", () => {
    expect(
      tallyVerdicts([
        { candidate: "revise", reference: "revise" },
        { candidate: "send", reference: "send" },
        { candidate: "send", reference: "revise" },
        { candidate: "send", reference: "revise" },
        { candidate: "revise", reference: "send" },
      ]),
    ).toEqual({
      cases: 5,
      same: 2,
      bothSend: 1,
      bothRevise: 1,
      onlyCandidateSends: 2,
      onlyReferenceSends: 1,
    });
  });
});
