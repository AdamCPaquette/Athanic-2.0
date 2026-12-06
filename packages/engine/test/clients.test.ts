import { describe, expect, it } from "vitest";
import { FEATURE_RULES } from "../src/check/clients/features.ts";
import { checkClients } from "../src/check/clients/index.ts";
import { GMAIL_STYLE_LIMIT } from "../src/check/clients/structure.ts";
import { lacking, listClients, severityFor, supporting } from "../src/check/clients/support.ts";
import { parseColour } from "../src/check/colour.ts";

/** A small email that every client draws as written; fixtures change one thing in it. */
const email = (body: string, head = "") =>
  `<!DOCTYPE html><html><head><title>T</title>${head}</head><body style="margin:0; background-color:#ffffff;">
  <table role="presentation" width="600" style="width:600px;"><tr><td style="font-family:Arial, sans-serif; color:#111111;">
  ${body}
  <a href="https://x.test/unsubscribe" style="color:#111111;">Unsubscribe</a></td></tr></table></body></html>`;

const styled = (style: string) => email(`<div style="${style}">Hello</div>`);

const found = (html: string, rule: string) => checkClients(html).filter((f) => f.rule === rule);

/** For every feature rule: markup that trips it, how hard, and the same thing done safely. */
const FEATURES: Record<string, { bad: string; severity: "fail" | "warn"; good: string }> = {
  "css-position": {
    bad: styled("position:absolute; top:0"),
    severity: "fail",
    good: styled("padding-top:10px"),
  },
  "css-flex": {
    bad: styled("display:flex; justify-content:space-between"),
    severity: "fail",
    good: styled("display:block"),
  },
  "css-grid": {
    bad: styled("display:grid; grid-template-columns:1fr 1fr"),
    severity: "fail",
    good: styled("display:table"),
  },
  "css-float": { bad: styled("float:left"), severity: "warn", good: styled("float:none") },
  "css-negative-margin": {
    bad: styled("margin:0 0 -24px 0"),
    severity: "fail",
    good: styled("margin:0 0 24px 0"),
  },
  "css-variables": {
    bad: styled("color:var(--ink)"),
    severity: "fail",
    good: styled("color:#112233"),
  },
  "css-functions": {
    bad: styled("font-size:clamp(28px, 6vw, 44px)"),
    severity: "fail",
    good: styled("font-size:44px"),
  },
  "css-transform": {
    bad: styled("transform:rotate(-4deg)"),
    severity: "warn",
    good: styled("text-transform:uppercase"),
  },
  "css-modern-colour": {
    bad: styled("color:oklch(40% 0.1 20)"),
    severity: "fail",
    good: styled("color:#7a3b2e"),
  },
  "css-rgb-syntax": {
    bad: styled("color:rgb(20 30 40)"),
    severity: "fail",
    good: styled("color:rgb(20, 30, 40)"),
  },
  "css-rgba": {
    bad: styled("background-color:rgba(0,0,0,0.5)"),
    severity: "warn",
    // In a shadow the colour is decoration, and losing it changes nothing that matters.
    good: styled("box-shadow:0 1px 8px rgba(0,0,0,0.5)"),
  },
  "css-viewport-units": {
    bad: styled("height:60vh"),
    severity: "fail",
    good: styled("height:420px"),
  },
  "css-rem": { bad: styled("font-size:1.5rem"), severity: "warn", good: styled("font-size:24px") },
  "css-object-fit": {
    bad: email('<img src="a.jpg" width="300" alt="" style="object-fit:cover; height:200px">'),
    severity: "warn",
    good: email('<img src="a.jpg" width="300" alt="" style="height:auto">'),
  },
  "css-aspect-ratio": {
    bad: styled("aspect-ratio:4/3"),
    severity: "fail",
    good: styled("height:300px"),
  },
  "inline-svg": {
    bad: email('<svg width="20" height="20"><circle cx="10" cy="10" r="8"/></svg>'),
    severity: "fail",
    good: email('<img src="dot.png" width="20" alt="">'),
  },
  video: {
    bad: email('<video src="film.mp4" poster="film.jpg"></video>'),
    severity: "fail",
    good: email('<a href="https://x.test/film"><img src="film.jpg" width="600" alt="Film"></a>'),
  },
  "image-format": {
    bad: email('<img src="hero.webp" width="600" alt="">'),
    severity: "warn",
    good: email('<img src="hero.jpg" width="600" alt="">'),
  },
};

describe("client support data", () => {
  it("reads who lacks a feature from the caniemail snapshot", () => {
    expect(lacking("css-float")).toEqual(["classic Outlook"]);
    expect(lacking("css-variables")).toEqual(["Gmail", "new Outlook", "classic Outlook"]);
    expect(supporting("html-meta-color-scheme")).toEqual(["Apple Mail"]);
  });

  it("counts a partial result only for the limitation asked about", () => {
    expect(lacking("css-margin")).toEqual([]);
    expect(lacking("css-margin", /Negative values/)).toEqual([
      "Gmail",
      "new Outlook",
      "classic Outlook",
    ]);
  });

  it("blocks only for a client that gets the full design", () => {
    expect(severityFor(["classic Outlook"])).toBe("warn");
    expect(severityFor(["new Outlook", "classic Outlook"])).toBe("fail");
    expect(listClients(["Gmail", "new Outlook", "classic Outlook"])).toBe(
      "Gmail, new Outlook and classic Outlook",
    );
  });
});

describe("feature checks", () => {
  it("has a fixture for every rule", () => {
    expect(Object.keys(FEATURES).sort()).toEqual(FEATURE_RULES.map((r) => r.rule).sort());
  });

  for (const [rule, { bad, severity, good }] of Object.entries(FEATURES)) {
    it(`${rule}: ${severity}s on the feature and passes the alternative`, () => {
      const [finding, ...extra] = found(bad, rule);
      expect(extra).toEqual([]);
      expect(finding?.severity).toBe(severity);
      // One line that opens with the clients affected and closes with what to do.
      expect(finding?.message).toMatch(/^(Gmail|Apple Mail|new Outlook|classic Outlook)[^\n]+\.$/);
      expect(found(good, rule)).toEqual([]);
    });
  }

  it("warns for flex or grid alone, which only classic Outlook lacks", () => {
    expect(found(styled("display:flex"), "css-flex")[0]?.severity).toBe("warn");
    expect(found(styled("display:grid"), "css-grid")[0]?.message).toMatch(/^classic Outlook does/);
  });

  it("warns for vw, which only classic Outlook lacks", () => {
    expect(found(styled("font-size:6vw"), "css-viewport-units")[0]?.severity).toBe("warn");
  });

  it("ignores features used inside a media query or a <style> rule's selector", () => {
    const head =
      "<style>a:hover{color:#000000} @media (max-width:480px){.c{float:left!important; position:absolute!important}}</style>";
    expect(checkClients(email("<p>Hi</p>", head))).toEqual([]);
  });

  it("reads declarations in a <style> block outside media queries", () => {
    const html = email("<p>Hi</p>", "<style>.hero{position:absolute}</style>");
    expect(found(html, "css-position")).toHaveLength(1);
  });
});

describe("structure checks", () => {
  it("passes the plain email", () => {
    expect(checkClients(email("<p>Hello</p>"))).toEqual([]);
  });

  it("gmail-style-size: fails when <style> content passes Gmail's limit", () => {
    const rule = "@media (max-width:480px){.a{font-size:14px!important}}";
    const over = rule.repeat(Math.ceil(GMAIL_STYLE_LIMIT / rule.length) + 1);
    expect(
      found(email("<p>Hi</p>", `<style>${over}</style>`), "gmail-style-size")[0],
    ).toMatchObject({ severity: "fail" });
    expect(found(email("<p>Hi</p>", `<style>${rule}</style>`), "gmail-style-size")).toEqual([]);
  });

  it("gmail-style-placement: fails a <style> in the body", () => {
    const rule = "<style>@media (max-width:480px){.a{font-size:14px!important}}</style>";
    expect(found(email(`${rule}<p>Hi</p>`), "gmail-style-placement")[0]?.severity).toBe("fail");
    expect(found(email("<p>Hi</p>", rule), "gmail-style-placement")).toEqual([]);
  });

  it("gmail-media-query: fails range syntax, which costs Gmail the whole block", () => {
    const ranged = "<style>@media (width <= 480px){.a{font-size:14px!important}}</style>";
    const classic = "<style>@media (max-width:480px){.a{font-size:14px!important}}</style>";
    expect(found(email("<p>Hi</p>", ranged), "gmail-media-query")[0]?.severity).toBe("fail");
    expect(found(email("<p>Hi</p>", classic), "gmail-media-query")).toEqual([]);
  });

  it("hidden-text: fails text hidden only by visibility, which Gmail ignores", () => {
    const [finding] = found(email('<div style="visibility:hidden">Preview</div>'), "hidden-text");
    expect(finding?.severity).toBe("fail");
    expect(finding?.message).toMatch(/^Gmail and classic Outlook do not honour visibility:hidden/);
  });

  it("hidden-text: warns when only classic Outlook would show it", () => {
    const html = email('<div style="max-height:0; overflow:hidden; opacity:0">Preview</div>');
    expect(found(html, "hidden-text")[0]?.severity).toBe("warn");
  });

  it("hidden-text: passes text hidden in ways every client honours", () => {
    const html = email(
      '<div style="display:none; max-height:0; overflow:hidden; mso-hide:all">Preview <span style="opacity:0">x</span></div>',
    );
    expect(found(html, "hidden-text")).toEqual([]);
  });

  it("background-fallback: fails text left unreadable where a gradient is not drawn", () => {
    const html = email(
      '<table><tr><td style="background-image:linear-gradient(#222222,#000000)"><p style="color:#ffffff; font-size:16px">Shop now</p></td></tr></table>',
    );
    const [finding] = found(html, "background-fallback");
    expect(finding?.severity).toBe("fail");
    expect(finding?.message).toMatch(/^new Outlook and classic Outlook do not draw the gradient/);
    expect(finding?.message).toContain("#ffffff text on #ffffff (1.0:1");
  });

  it("background-fallback: fails text lost with a background picture in classic Outlook", () => {
    const html = email(
      '<table><tr><td background="hero.jpg" style="background-image:url(hero.jpg)"><h1 style="color:#ffffff">Summer</h1></td></tr></table>',
    );
    const [finding] = found(html, "background-fallback");
    expect(finding?.severity).toBe("fail");
    expect(finding?.message).toMatch(/^classic Outlook does not draw the background picture/);
  });

  it("background-fallback: warns in classic Outlook while the text can still be made out", () => {
    const html = email(
      '<table><tr><td bgcolor="#8a8a8a" style="background-color:#8a8a8a; background-image:url(hero.jpg)"><p style="color:#ffffff">Summer</p></td></tr></table>',
    );
    expect(found(html, "background-fallback")[0]?.severity).toBe("warn");
  });

  it("background-fallback: fails rgba() text that classic Outlook draws in the inherited colour", () => {
    const html = email(
      '<table><tr><td style="background-color:#101010; color:#000000"><p style="color:rgba(255,255,255,0.9)">Summer</p></td></tr></table>',
    );
    const [finding] = found(html, "background-fallback");
    expect(finding?.severity).toBe("fail");
    expect(finding?.message).toMatch(/^classic Outlook does not draw the rgba\(\) colour/);
  });

  it("background-fallback: passes when the fallback colour carries the text", () => {
    const html = email(
      '<table><tr><td bgcolor="#222222" style="background-color:#222222; background-image:linear-gradient(#222222,#000000), url(hero.jpg)"><p style="color:#ffffff">Shop now</p></td></tr></table>',
    );
    expect(found(html, "background-fallback")).toEqual([]);
  });

  it("background-picture: warns that classic Outlook shows only the fallback colour", () => {
    const pictured = email(
      '<table><tr><td class="hero" bgcolor="#222222" style="background-color:#222222; background-image:url(hero.jpg); height:300px"></td></tr></table>',
    );
    const [finding] = found(pictured, "background-picture");
    expect(finding?.severity).toBe("warn");
    expect(finding?.message).toContain('<td class="hero">');
    expect(
      found(email('<img src="hero.jpg" width="600" alt="Hero">'), "background-picture"),
    ).toEqual([]);
  });

  it("dark-mode-opt-in: warns when dark support is declared and no dark styles exist", () => {
    const meta = '<meta name="color-scheme" content="light dark">';
    const dark = "<style>@media (prefers-color-scheme: dark){.a{color:#ffffff!important}}</style>";
    const [finding] = found(email("<p>Hi</p>", meta), "dark-mode-opt-in");
    expect(finding?.severity).toBe("warn");
    expect(finding?.message).toMatch(/^Apple Mail takes/);
    expect(found(email("<p>Hi</p>", meta + dark), "dark-mode-opt-in")).toEqual([]);
    expect(
      found(
        email("<p>Hi</p>", '<meta name="color-scheme" content="light only">'),
        "dark-mode-opt-in",
      ),
    ).toEqual([]);
  });

  it("font-fallback: warns for a stack with nothing a client already has", () => {
    const [finding] = found(email(`<p style="font-family:'Brand Sans'">Hi</p>`), "font-fallback");
    expect(finding?.severity).toBe("warn");
    expect(finding?.message).toMatch(/^Gmail and new Outlook do not load web fonts/);
    expect(
      found(
        email(`<p style="font-family:'Brand Sans', Helvetica, sans-serif">Hi</p>`),
        "font-fallback",
      ),
    ).toEqual([]);
  });

  it("container-width: warns for a fluid <div> container, which classic Outlook stretches", () => {
    const fluid = (inner: string) =>
      `<html><head><title>T</title></head><body>${inner}<a href="https://x.test/unsubscribe">Unsubscribe</a></body></html>`;
    const div = fluid('<div class="wrap" style="max-width:600px; margin:0 auto;"><p>Hi</p></div>');
    const [finding] = found(div, "container-width");
    expect(finding?.severity).toBe("warn");
    expect(finding?.message).toMatch(/^classic Outlook ignores max-width on <div class="wrap">/);
    const wrapped = fluid(
      '<!--[if mso]><table width="600"><tr><td><![endif]--><div style="max-width:600px;"><p>Hi</p></div><!--[if mso]></td></tr></table><![endif]-->',
    );
    expect(found(wrapped, "container-width")).toEqual([]);
    const table = fluid(
      '<table width="100%" style="width:100%; max-width:600px;"><tr><td>Hi</td></tr></table>',
    );
    expect(found(table, "container-width")).toEqual([]);
  });

  it("image-width: warns for an image with no pixel width attribute", () => {
    const [finding] = found(
      email('<img src="hero.jpg" width="100%" alt="" style="width:100%">'),
      "image-width",
    );
    expect(finding?.severity).toBe("warn");
    expect(finding?.message).toContain("hero.jpg");
    expect(found(email('<img src="hero.jpg" alt="">'), "image-width")).toHaveLength(1);
    expect(
      found(email('<img src="hero.jpg" width="600" alt="" style="width:100%">'), "image-width"),
    ).toEqual([]);
  });

  it("button-padding: warns for a button sized only by padding on its link", () => {
    const button = (cell: string) =>
      email(
        `<table><tr><td style="background-color:#000000; ${cell}"><a href="https://x.test" style="display:block; padding:14px 28px; color:#ffffff;">Shop now</a></td></tr></table>`,
      );
    const [finding] = found(button(""), "button-padding");
    expect(finding?.severity).toBe("warn");
    expect(finding?.message).toContain('"Shop now"');
    expect(found(button("mso-padding-alt:14px 28px;"), "button-padding")).toEqual([]);
    expect(found(button("padding:14px 28px;"), "button-padding")).toEqual([]);
  });

  it("button-padding: leaves padded text links alone", () => {
    const html = email(
      '<a href="https://x.test" style="padding:8px 0; color:#111111;">Read more</a>',
    );
    expect(found(html, "button-padding")).toEqual([]);
  });
});

describe("parseColour", () => {
  it("reads hex, rgb() and rgba(), and notes the syntax classic Outlook drops", () => {
    expect(parseColour("#fff")).toMatchObject({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColour("#11223380")?.a).toBeCloseTo(0.5, 2);
    expect(parseColour("rgb(1, 2, 3)")).toMatchObject({ r: 1, g: 2, b: 3, alphaSyntax: false });
    expect(parseColour("rgba(1, 2, 3, 0.5)")).toMatchObject({ a: 0.5, alphaSyntax: true });
    expect(parseColour("var(--ink)")).toBeNull();
  });
});
