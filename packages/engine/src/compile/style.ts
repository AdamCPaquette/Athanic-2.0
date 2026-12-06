/** Reading and writing inline `style` attributes, shared by the compiler and the checks. */

export interface Declaration {
  prop: string;
  value: string;
}

/** Splits on a separator, but not inside brackets or quotes (`url(data:a;b)`, `'a;b'`). */
function splitOutside(text: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = "";
  let current = "";
  for (const char of text) {
    if (quote) {
      if (char === quote) quote = "";
    } else if (char === '"' || char === "'") quote = char;
    else if (char === "(") depth++;
    else if (char === ")") depth = Math.max(0, depth - 1);
    if (char === separator && depth === 0 && !quote) {
      parts.push(current);
      current = "";
    } else current += char;
  }
  parts.push(current);
  return parts;
}

/** The declarations of an inline style, in order, with lower-case property names. */
export function parseStyle(style: string | undefined): Declaration[] {
  const declarations: Declaration[] = [];
  for (const part of splitOutside(style ?? "", ";")) {
    const colon = part.indexOf(":");
    if (colon < 1) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    const value = part
      .slice(colon + 1)
      .replace(/!\s*important/i, "")
      .trim();
    if (prop && value) declarations.push({ prop, value });
  }
  return declarations;
}

/** The value a property ends up with: the last declaration of it wins. */
export function styleValue(declarations: Declaration[], prop: string): string | undefined {
  return declarations.findLast((d) => d.prop === prop)?.value;
}

/** Adds a declaration to an inline style without disturbing what is there. */
export function appendStyle(style: string | undefined, prop: string, value: string): string {
  const existing = (style ?? "").trim().replace(/;$/, "");
  return `${existing ? `${existing}; ` : ""}${prop}: ${value};`;
}

/** A length in whole pixels, or undefined for anything else (`100%`, `auto`, `12em`). */
export function pixels(value: string | undefined): number | undefined {
  const match = value?.trim().match(/^(\d+(?:\.\d+)?)(px)?$/i);
  if (!match) return undefined;
  // A bare number is pixels in an HTML attribute; in CSS only zero may go without a unit.
  return Math.round(Number(match[1]));
}

/** A CSS length that must say `px` (or be zero) to count. */
export function cssPixels(value: string | undefined): number | undefined {
  const trimmed = value?.trim() ?? "";
  if (/^0+(\.0+)?$/.test(trimmed)) return 0;
  return /px$/i.test(trimmed) ? pixels(trimmed) : undefined;
}

/** The four sides of a `padding`, expanded from the shorthand and any longhands after it. */
export function paddingSides(declarations: Declaration[]): string[] | undefined {
  const sides = ["0", "0", "0", "0"];
  let found = false;
  for (const { prop, value } of declarations) {
    if (prop === "padding") {
      const v = value.split(/\s+/);
      const [top = "0", right = top, bottom = top, left = right] = v;
      sides.splice(0, 4, top, right, bottom, left);
      found = true;
    }
    const side = ["padding-top", "padding-right", "padding-bottom", "padding-left"].indexOf(prop);
    if (side >= 0) {
      sides[side] = value;
      found = true;
    }
  }
  return found ? sides : undefined;
}
