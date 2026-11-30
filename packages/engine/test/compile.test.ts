import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { compileEmail, mediumOf, previewPersonalisation } from "../src/compile/index.ts";

const write = (name: string, body: string) => {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "compile-")), name);
  writeFileSync(file, body);
  return file;
};

describe("compileEmail", () => {
  it("inlines class styles and keeps media queries in the head", async () => {
    const file = write(
      "email.html",
      `<html><head><title>T</title><style>.h{color:#112233;font-size:40px}
       @media (max-width:480px){.h{font-size:28px!important}}</style></head>
       <body><table><tr><td><h1 class="h">Hi</h1></td></tr></table></body></html>`,
    );
    const out = await compileEmail(file);
    expect(out.html).toMatch(/<h1[^>]*style="[^"]*color: ?#112233/);
    expect(out.html).toContain("@media (max-width:480px)");
    expect(out.issues).toEqual([]);
  });

  it("adds the scaffolding email clients need", async () => {
    const out = await compileEmail(
      write("email.html", "<html><body><table><tr><td>x</td></tr></table></body></html>"),
    );
    expect(out.html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(out.html).toContain('name="viewport"');
    expect(out.html).toContain("o:PixelsPerInch");
    expect(out.html).toMatch(/<table[^>]*role="presentation"/);
    expect(out.issues.join(" ")).toContain("<title>");
  });

  it("compiles MJML to HTML", async () => {
    const out = await compileEmail(
      write(
        "email.mjml",
        "<mjml><mj-body><mj-section><mj-column><mj-text>Hello</mj-text></mj-column></mj-section></mj-body></mjml>",
      ),
    );
    expect(out.medium).toBe("mjml");
    expect(out.html).toContain("Hello");
    expect(out.html).toContain("<table");
  });

  it("shows personalisation tokens as their fallback in previews", () => {
    expect(previewPersonalisation("Hi {{first_name|there}}!")).toBe("Hi there!");
    expect(previewPersonalisation('{{ first_name | default: "Hey there" }}, start strong')).toBe(
      "Hey there, start strong",
    );
    expect(previewPersonalisation('<a href="{{unsubscribe_url}}">x</a>')).toBe(
      '<a href="{{unsubscribe_url}}">x</a>',
    );
  });

  it("picks the medium from the file extension", () => {
    expect(mediumOf("a/email.mjml")).toBe("mjml");
    expect(mediumOf("a/email.html")).toBe("html");
  });
});
