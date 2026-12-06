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

  it("declares a dark colour scheme only for an email that carries dark styles", async () => {
    const plain = await compileEmail(
      write("email.html", "<html><head><title>T</title></head><body><p>x</p></body></html>"),
    );
    expect(plain.html).not.toContain("color-scheme");
    const dark = await compileEmail(
      write(
        "email.html",
        '<html><head><title>T</title><style>@media (prefers-color-scheme: dark){.a{color:#fff!important}}</style></head><body><p class="a">x</p></body></html>',
      ),
    );
    expect(dark.html).toContain('<meta name="color-scheme" content="light dark">');
    const own = await compileEmail(
      write(
        "email.html",
        '<html><head><title>T</title><meta name="color-scheme" content="light only"></head><body><p>x</p></body></html>',
      ),
    );
    expect(own.html).toContain('content="light only"');
  });

  it("gives the fluid outer container a fixed-width table only classic Outlook sees", async () => {
    const out = await compileEmail(
      write(
        "email.html",
        `<html><head><title>T</title></head><body><table width="100%"><tr><td align="center">
         <table class="container" style="width:100%; max-width:640px"><tr><td>
           <table style="width:100%; max-width:320px"><tr><td>x</td></tr></table>
         </td></tr></table></td></tr></table></body></html>`,
      ),
    );
    const opened = out.html.match(/<!--\[if mso\]><table [^>]*>/g) ?? [];
    // Only the outermost: an inner block's max-width is a cap, and may be wider than its column.
    expect(opened).toHaveLength(1);
    expect(opened[0]).toContain('align="center" width="640"');
    expect(out.html).toMatch(
      /<!--\[if mso\]><table[^>]*><tr><td><!\[endif\]-->\s*<table class="container"/,
    );
    expect(out.html).toContain("<!--[if mso]></td></tr></table><![endif]-->");
  });

  it("leaves a container the author already wrapped for Outlook alone", async () => {
    const out = await compileEmail(
      write(
        "email.html",
        `<html><head><title>T</title></head><body>
         <!--[if mso]><table width="600"><tr><td><![endif]-->
         <div style="max-width:600px">x</div>
         <!--[if mso]></td></tr></table><![endif]--></body></html>`,
      ),
    );
    expect(out.html.match(/<!--\[if mso\]><table/g)).toHaveLength(1);
  });

  it("repairs what classic Outlook sizes or hides differently, without touching the CSS", async () => {
    const out = await compileEmail(
      write(
        "email.html",
        `<html><head><title>T</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">
         <style>.pre{max-height:0;overflow:hidden;opacity:0} .img{width:100%;max-width:580px;height:auto}
         .btn{display:block;padding:14px 28px 12px;color:#fff}</style></head>
         <body><div class="pre">Preview</div><table width="600"><tr><td><img class="img" src="a.jpg" alt=""></td></tr>
         <tr><td style="background-color:#000"><a class="btn" href="https://x.test">Shop</a></td></tr></table></body></html>`,
      ),
    );
    expect(out.html).toMatch(/<div class="pre" style="[^"]*opacity: 0; mso-hide: all;"/);
    const img = out.html.match(/<img[^>]*>/)?.[0];
    expect(img).toContain('width="580"');
    expect(img).toContain("width: 100%; max-width: 580px");
    expect(out.html).toMatch(
      /<td style="background-color: ?#000; mso-padding-alt: 14px 28px 12px 28px;"/,
    );
    expect(out.html).toMatch(
      /<a [^>]*style="[^"]*padding: 14px 28px 12px;[^"]*mso-padding-alt: 0px;"/,
    );
    expect(out.html).toMatch(/<!--\[if !mso\]><!--><link [^>]*><!--<!\[endif\]-->/);
  });

  it("moves a <style> block out of the body, where Gmail would not read it", async () => {
    const out = await compileEmail(
      write(
        "email.html",
        '<html><head><title>T</title></head><body><style>@media (max-width:480px){.a{font-size:14px!important}}</style><p class="a">x</p></body></html>',
      ),
    );
    expect(out.html).toMatch(/@media \(max-width:480px\)[\s\S]*<\/head>/);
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
