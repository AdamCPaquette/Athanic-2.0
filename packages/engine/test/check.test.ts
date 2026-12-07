import { describe, expect, it } from "vitest";
import type { DomMetrics } from "../src/check/dom.ts";
import { checkEmail, contrastRatio } from "../src/check/index.ts";
import type { CompileResult } from "../src/compile/index.ts";
import { VIEWPORTS, type ViewportRender } from "../src/render/screenshot.ts";

const GOOD_HTML =
  '<html><body><table><tr><td><p>Hello</p><a href="https://x.test/unsubscribe">Unsubscribe</a></td></tr></table></body></html>';

const compiled = (html = GOOD_HTML, bytes = html.length): CompileResult => ({
  html,
  medium: "html",
  issues: [],
  bytes,
});

const metrics = (over: Partial<DomMetrics> = {}): DomMetrics => ({
  viewportWidth: 390,
  containerWidth: 390,
  containerLeft: 0,
  scrollWidth: 390,
  scrollHeight: 2000,
  overflowing: [],
  images: [],
  links: [{ text: "Shop", href: "https://x.test", width: 120, height: 44 }],
  zones: [],
  text: [
    {
      text: "Hello",
      color: "rgb(20, 20, 20)",
      background: "rgb(255, 255, 255)",
      onImage: false,
      fontSize: 16,
      fontWeight: 400,
      fontFamily: "Arial",
    },
  ],
  fontsLoaded: [],
  ...over,
});

const renders = (over: Partial<DomMetrics> = {}): ViewportRender[] =>
  VIEWPORTS.map((viewport) => ({
    viewport,
    full: "",
    overview: "",
    tiles: [],
    metrics: metrics({ viewportWidth: viewport.width, scrollWidth: viewport.width, ...over }),
  }));

const rules = (r: ReturnType<typeof checkEmail>) =>
  r.findings.filter((f) => f.severity === "fail").map((f) => f.rule);

describe("contrastRatio", () => {
  it("matches the WCAG extremes", () => {
    expect(contrastRatio("rgb(0, 0, 0)", "rgb(255, 255, 255)")).toBeCloseTo(21, 0);
    expect(contrastRatio("rgb(255, 255, 255)", "rgb(255, 255, 255)")).toBeCloseTo(1, 5);
  });
});

describe("checkEmail", () => {
  it("passes a sound email", () => {
    expect(checkEmail(compiled(), renders()).pass).toBe(true);
  });

  it("fails horizontal overflow on mobile", () => {
    const r = renders();
    const mobile = r.find((x) => x.viewport.name === "mobile");
    if (mobile) mobile.metrics.scrollWidth = 600;
    expect(rules(checkEmail(compiled(), r))).toContain("overflow");
  });

  it("fails missing images, placeholder text and dead links", () => {
    const report = checkEmail(
      compiled(),
      renders({
        images: [
          { src: "images/hero.jpg", alt: "", loaded: false, width: 0, height: 0, naturalWidth: 0 },
        ],
        text: [
          {
            text: "Lorem ipsum dolor",
            color: "rgb(0,0,0)",
            background: "rgb(255,255,255)",
            onImage: false,
            fontSize: 16,
            fontWeight: 400,
            fontFamily: "Arial",
          },
        ],
        links: [{ text: "Shop", href: "#", width: 100, height: 40 }],
      }),
    );
    expect(rules(report)).toEqual(expect.arrayContaining(["image-missing", "placeholder", "link"]));
  });

  it("fails low contrast but ignores text set over an image", () => {
    const pale = {
      text: "Pale",
      color: "rgb(200, 200, 200)",
      background: "rgb(255, 255, 255)",
      fontSize: 16,
      fontWeight: 400,
      fontFamily: "Arial",
    };
    expect(
      rules(checkEmail(compiled(), renders({ text: [{ ...pale, onImage: false }] }))),
    ).toContain("contrast");
    expect(
      rules(
        checkEmail(compiled(), renders({ text: [{ ...pale, background: null, onImage: true }] })),
      ),
    ).not.toContain("contrast");
  });

  it("fails layout CSS that Gmail drops, a missing unsubscribe link and oversized HTML", () => {
    const html =
      '<html><body><table><tr><td style="position:absolute"><p>Hello</p></td></tr></table></body></html>';
    const report = checkEmail(compiled(html, 150_000), renders());
    expect(rules(report)).toEqual(expect.arrayContaining(["css-position", "footer", "size"]));
  });

  it("warns as the HTML nears Gmail's clipping limit, before it fails", () => {
    const near = checkEmail(compiled(GOOD_HTML, 90_000), renders());
    expect(near.pass).toBe(true);
    expect(near.findings).toMatchObject([{ rule: "size", severity: "warn" }]);
  });

  it("lets a problem only classic Outlook has through with a warning", () => {
    const html = GOOD_HTML.replace("<td>", '<td style="float:left">');
    const report = checkEmail(compiled(html), renders());
    expect(report.pass).toBe(true);
    expect(report.findings).toMatchObject([{ rule: "css-float", severity: "warn" }]);
  });

  it("allows fragile CSS inside a media query, where it only ever enhances", () => {
    const html = `<html><head><style>@media (max-width:480px){.c{position:absolute!important}}</style></head><body><table><tr><td><a href="https://x.test/u">Unsubscribe</a></td></tr></table></body></html>`;
    expect(checkEmail(compiled(html), renders()).findings).toEqual([]);
  });
});
