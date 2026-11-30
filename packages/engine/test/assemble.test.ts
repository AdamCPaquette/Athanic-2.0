import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assembleEmail, listSections } from "../src/library/assemble.ts";

function library(files: Record<string, string>): string {
  const dir = mkdtempSync(path.join(tmpdir(), "lib-"));
  for (const [name, body] of Object.entries(files)) writeFileSync(path.join(dir, name), body);
  return dir;
}

const SHELL = `<html><head><title data-slot="title"></title></head><body><div data-slot="preheader" style="display:none"></div><table><tr><td><!-- sections --></td></tr></table></body></html>`;

describe("assembleEmail", () => {
  const dir = library({
    "shell.html": SHELL,
    "hero.html": `<table class="hero"><tr><td><img data-slot="image" width="600"><h1 data-slot="headline"></h1><p data-optional="note" data-slot="note"></p><a data-href="cta_url"><span data-slot="cta_label"></span></a></td></tr></table>`,
    "grid.html": `<table><tr><td data-repeat="products"><img data-slot="photo" width="280"><p data-slot="name"></p><a data-href="url">Shop</a></td></tr></table>`,
  });

  it("lists sections without the shell", () => {
    expect(listSections(dir)).toEqual(["grid", "hero"]);
  });

  it("fills text, image and link slots and drops unused optional elements", () => {
    const { html, problems } = assembleEmail(
      {
        title: "Spring",
        preheader: "Now on",
        sections: [
          {
            use: "hero",
            slots: {
              image: "images/hero.jpg",
              image_alt: "A walnut bed",
              headline: "Made for <em>keeping</em>.",
              cta_url: "https://x.test/shop",
              cta_label: "Shop the sale",
            },
          },
        ],
      },
      dir,
    );
    expect(problems).toEqual([]);
    expect(html).toContain('<img width="600" src="images/hero.jpg" alt="A walnut bed">');
    expect(html).toContain("<h1>Made for <em>keeping</em>.</h1>");
    expect(html).toContain('href="https://x.test/shop"');
    expect(html).toContain("<title>Spring</title>");
    expect(html).not.toContain("data-");
    expect(html).not.toContain("<p");
  });

  it("repeats an element once per item", () => {
    const { html, problems } = assembleEmail(
      {
        title: "Grid",
        sections: [
          {
            use: "grid",
            slots: {
              products: [
                { photo: "a.jpg", name: "Drizzle", url: "https://x.test/a" },
                { photo: "b.jpg", name: "Sizzle", url: "https://x.test/b" },
              ],
            },
          },
        ],
      },
      dir,
    );
    expect(problems).toEqual([]);
    expect(html.match(/<td>/g)?.length).toBe(3);
    expect(html).toContain("Drizzle");
    expect(html).toContain("https://x.test/b");
  });

  it("reports unknown sections, empty slots, unknown slots and block markup in a text slot", () => {
    const { problems } = assembleEmail(
      {
        title: "Bad",
        sections: [
          { use: "missing" },
          {
            use: "hero",
            slots: {
              headline: "<table><tr><td>x</td></tr></table>",
              colour: "red",
              cta_label: "Go",
              cta_url: "https://x.test",
            },
          },
        ],
      },
      dir,
    );
    const text = problems.join("\n");
    expect(text).toContain("no such section");
    expect(text).toContain('slot "image" is empty');
    expect(text).toContain('no slot named "colour"');
    expect(text).toContain("only text and inline tags");
  });
});
