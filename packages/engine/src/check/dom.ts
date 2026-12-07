import type { Page } from "playwright-core";

export interface TextSample {
  text: string;
  color: string;
  background: string | null;
  fontSize: number;
  fontWeight: number;
  fontFamily: string;
  /** False when a requested web font did not load and a fallback is showing. */
  onImage: boolean;
}

export interface DomMetrics {
  viewportWidth: number;
  /** Width of the email's own container, in CSS pixels; the viewport width if it is fluid. */
  containerWidth: number;
  containerLeft: number;
  scrollWidth: number;
  scrollHeight: number;
  overflowing: { tag: string; text: string; right: number }[];
  images: {
    src: string;
    alt: string | null;
    loaded: boolean;
    width: number;
    height: number;
    naturalWidth: number;
  }[];
  links: { text: string; href: string | null; width: number; height: number }[];
  /** Where each image zone is drawn, in CSS pixels from the top left of the page. */
  zones: { id: string; tag: string; x: number; y: number; width: number; height: number }[];
  text: TextSample[];
  fontsLoaded: string[];
}

/** Collects facts about the rendered email from the live DOM. Runs inside the page. */
export async function measureDom(page: Page): Promise<DomMetrics> {
  return page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
    };
    const opaque = (c: string) => {
      const m = c.match(/rgba?\(([^)]+)\)/);
      if (!m?.[1]) return false;
      const parts = m[1].split(/[,/ ]+/).filter(Boolean);
      return parts.length < 4 || Number.parseFloat(parts[3] ?? "1") > 0.95;
    };
    const backgroundOf = (el: Element): { color: string | null; onImage: boolean } => {
      let node: Element | null = el;
      while (node) {
        const s = getComputedStyle(node);
        if (s.backgroundImage && s.backgroundImage !== "none")
          return { color: null, onImage: true };
        if (node.getAttribute("background")) return { color: null, onImage: true };
        if (opaque(s.backgroundColor)) return { color: s.backgroundColor, onImage: false };
        node = node.parentElement;
      }
      return { color: "rgb(255, 255, 255)", onImage: false };
    };

    // The email's container is the widest element that is narrower than the window.
    let containerWidth = 0;
    let containerLeft = 0;
    for (const el of Array.from(document.body.querySelectorAll("table, td, div"))) {
      const r = el.getBoundingClientRect();
      const w = Math.round(r.width);
      if (w >= 480 && w <= viewportWidth - 8 && w > containerWidth) {
        containerWidth = w;
        containerLeft = Math.round(r.left);
      }
    }
    if (!containerWidth) containerWidth = viewportWidth;

    const overflowing: { tag: string; text: string; right: number }[] = [];
    for (const el of Array.from(document.body.querySelectorAll("*"))) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > viewportWidth + 1 || r.left < -1) {
        overflowing.push({
          tag: el.tagName.toLowerCase(),
          text: (el.textContent ?? "").trim().slice(0, 60),
          right: Math.round(r.right),
        });
      }
    }

    const text: TextSample[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set<Element>();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const value = (n.textContent ?? "").trim();
      const el = n.parentElement;
      if (!value || !el || seen.has(el) || !visible(el)) continue;
      const r = el.getBoundingClientRect();
      // Preheader text and other deliberately hidden content is tiny or clipped.
      if (r.height < 4 || r.width < 4) continue;
      seen.add(el);
      const s = getComputedStyle(el);
      if (Number.parseFloat(s.opacity) === 0 || Number.parseFloat(s.fontSize) < 2) continue;
      const bg = backgroundOf(el);
      text.push({
        text: value.slice(0, 80),
        color: s.color,
        background: bg.color,
        onImage: bg.onImage,
        fontSize: Number.parseFloat(s.fontSize),
        fontWeight: Number.parseInt(s.fontWeight, 10) || 400,
        fontFamily: s.fontFamily,
      });
    }

    return {
      viewportWidth,
      containerWidth,
      containerLeft,
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      overflowing: overflowing.slice(0, 20),
      images: Array.from(document.images).map((img) => {
        const r = img.getBoundingClientRect();
        return {
          src: img.getAttribute("src") ?? "",
          alt: img.getAttribute("alt"),
          loaded: img.complete && img.naturalWidth > 0,
          width: Math.round(r.width),
          height: Math.round(r.height),
          naturalWidth: img.naturalWidth,
        };
      }),
      links: Array.from(document.querySelectorAll("a"))
        .filter(visible)
        .map((a) => {
          const r = a.getBoundingClientRect();
          return {
            text:
              (a.textContent ?? "").trim().slice(0, 60) ||
              (a.querySelector("img") ? "[image]" : ""),
            href: a.getAttribute("href"),
            width: Math.round(r.width),
            height: Math.round(r.height),
          };
        }),
      zones: Array.from(document.querySelectorAll("[data-zone]")).map((el) => {
        const r = el.getBoundingClientRect();
        return {
          id: el.getAttribute("data-zone") ?? "",
          tag: el.tagName.toLowerCase(),
          x: Math.round(r.left + window.scrollX),
          y: Math.round(r.top + window.scrollY),
          width: Math.round(r.width),
          height: Math.round(r.height),
        };
      }),
      text,
      fontsLoaded: Array.from(document.fonts)
        .filter((f) => f.status === "loaded")
        .map((f) => f.family.replace(/["']/g, "")),
    };
  });
}
