import * as cheerio from "cheerio";
import type { CompileResult } from "../compile/index.ts";
import type { ViewportRender } from "../render/screenshot.ts";
import { checkClients } from "./clients/index.ts";
import { contrast, contrastSeverity, parseColour, requiredContrast } from "./colour.ts";

export interface Finding {
  rule: string;
  severity: "fail" | "warn";
  viewport?: string;
  message: string;
}

export interface CheckReport {
  pass: boolean;
  findings: Finding[];
}

/** Gmail clips messages above about 102KB, hiding the footer and the unsubscribe link. */
export const GMAIL_CLIP_BYTES = 102_000;

const PLACEHOLDER =
  /lorem ipsum|\bTODO\b|\bTBD\b|placeholder|\[[A-Z][A-Za-z ]{2,30}\]|\{\{.*?\}\}|your (logo|headline|text) here|^image$/i;

/**
 * Above this the email is close enough to the clipping limit to matter: the sending platform
 * rewrites every link for click tracking, which adds bytes after we have measured.
 */
export const SIZE_WARN_BYTES = 85_000;

export function contrastRatio(a: string, b: string): number | null {
  const ca = parseColour(a);
  const cb = parseColour(b);
  return ca && cb ? contrast(ca, cb) : null;
}

/**
 * Objective floor checks. A failure here is a defect, never a matter of taste, so these are
 * the only checks allowed to block. Everything aesthetic is left to the eye.
 */
export function checkEmail(compiled: CompileResult, renders: ViewportRender[]): CheckReport {
  const findings: Finding[] = [];
  const add = (f: Finding) => findings.push(f);
  const $ = cheerio.load(compiled.html);

  for (const issue of compiled.issues) add({ rule: "compile", severity: "warn", message: issue });

  if (compiled.bytes > GMAIL_CLIP_BYTES) {
    add({
      rule: "size",
      severity: "fail",
      message: `HTML is ${Math.round(compiled.bytes / 1000)}KB; Gmail clips above 102KB. Remove repetition or simplify markup.`,
    });
  } else if (compiled.bytes > SIZE_WARN_BYTES) {
    add({
      rule: "size",
      severity: "warn",
      message: `HTML is ${Math.round(compiled.bytes / 1000)}KB; Gmail clips above 102KB and link tracking adds to it at send. Trim repeated markup to stay clear.`,
    });
  }

  const bodyText = $("body").text();
  if (!/unsubscribe|manage (your )?preferences/i.test(bodyText)) {
    add({ rule: "footer", severity: "fail", message: "No unsubscribe link in the footer." });
  }
  if (!$("body").text().trim().slice(0, 200)) {
    add({ rule: "content", severity: "fail", message: "Email body is empty." });
  }

  for (const finding of checkClients(compiled.html)) add(finding);

  for (const render of renders) {
    const v = render.viewport.name;
    const m = render.metrics;
    if (m.scrollWidth > m.viewportWidth + 1) {
      const worst = m.overflowing[0];
      add({
        rule: "overflow",
        severity: "fail",
        viewport: v,
        message: `Content is ${m.scrollWidth}px wide in a ${m.viewportWidth}px viewport${worst ? ` (first offender: <${worst.tag}> "${worst.text}")` : ""}.`,
      });
    }
    for (const img of m.images) {
      if (!img.loaded) {
        add({
          rule: "image-missing",
          severity: "fail",
          viewport: v,
          message: `Image did not load: ${img.src}`,
        });
      } else if (img.width > 0 && img.naturalWidth < img.width * 1.4 && img.width > 80) {
        add({
          rule: "image-resolution",
          severity: "warn",
          viewport: v,
          message: `${img.src} is ${img.naturalWidth}px wide but shown at ${img.width}px; it will look soft on high-density screens.`,
        });
      }
      if (v === "desktop" && img.alt === null) {
        add({
          rule: "image-alt",
          severity: "fail",
          message: `Image has no alt attribute: ${img.src}`,
        });
      }
    }
    for (const sample of m.text) {
      if (PLACEHOLDER.test(sample.text)) {
        add({
          rule: "placeholder",
          severity: "fail",
          viewport: v,
          message: `Placeholder text is visible: "${sample.text}"`,
        });
      }
      if (v === "mobile" && sample.fontSize < 11) {
        add({
          rule: "text-size",
          severity: "fail",
          viewport: v,
          message: `Text is ${sample.fontSize}px on mobile: "${sample.text}"`,
        });
      }
      if (sample.background && !sample.onImage) {
        const ratio = contrastRatio(sample.color, sample.background);
        const required = requiredContrast(sample.fontSize, sample.fontWeight);
        const severity = ratio === null ? undefined : contrastSeverity(ratio, required);
        if (ratio !== null && severity) {
          add({
            rule: "contrast",
            severity,
            viewport: v,
            message: `Contrast ${ratio.toFixed(1)}:1 (needs ${required}:1) for "${sample.text}" — ${sample.color} on ${sample.background}.`,
          });
        }
      }
    }
    if (v === "desktop") {
      for (const link of m.links) {
        if (!link.href || link.href === "#" || link.href.startsWith("javascript:")) {
          add({
            rule: "link",
            severity: "fail",
            message: `Link has no destination: "${link.text}"`,
          });
        }
      }
    }
    if (v === "mobile") {
      for (const link of m.links) {
        if (
          link.text &&
          link.text !== "[image]" &&
          link.height < 28 &&
          link.width > 0 &&
          /button|btn/i.test(link.text) === false
        ) {
        }
      }
    }
  }

  // The same finding at both widths is reported once.
  const unique = new Map<string, Finding>();
  for (const f of findings) {
    const key = `${f.rule}|${f.message}`;
    if (!unique.has(key)) unique.set(key, f);
  }
  const list = [...unique.values()];
  return { pass: list.every((f) => f.severity !== "fail"), findings: list };
}
