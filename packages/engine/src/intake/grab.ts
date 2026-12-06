import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { launchBrowser } from "../render/browser.ts";
import { sliceIntoTiles } from "../render/tiles.ts";
import { assertPublicUrl, publicHostChecker } from "./public-url.ts";

const USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

interface FoundImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  logo: boolean;
}

export interface GrabbedPage {
  /** The HTTP status the page answered with. */
  status: number | undefined;
  images: number;
  tiles: number;
}

/**
 * Saves what a person could see on a public web page: its screenshot, its images, its
 * visible text and the fonts and colours it uses. This is the raw material for a brand kit.
 *
 * Only public addresses are fetched. The page's address is checked before the browser starts,
 * and so is every request the page then makes, including redirects, so a page cannot steer
 * the browser at this machine or the network it sits in.
 */
export async function grabPage(url: string, outDir: string): Promise<GrabbedPage> {
  await assertPublicUrl(url);
  const isPublic = publicHostChecker();
  await mkdir(outDir, { recursive: true });
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({
      userAgent: USER_AGENT,
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1,
      serviceWorkers: "block",
    });
    await context.route("**/*", async (route) => {
      if (await isPublic(route.request().url())) await route.continue();
      else await route.abort("blockedbyclient");
    });
    await context.addInitScript("globalThis.__name = (fn) => fn");
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 });
    await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
    // Scroll once so lazy images load.
    await page.evaluate(async () => {
      for (let y = 0; y < Math.min(document.body.scrollHeight, 12_000); y += 800) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(800);

    const facts = await page.evaluate(() => {
      const style = (selector: string) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const s = getComputedStyle(el);
        return {
          selector,
          fontFamily: s.fontFamily,
          fontSize: s.fontSize,
          fontWeight: s.fontWeight,
          letterSpacing: s.letterSpacing,
          textTransform: s.textTransform,
          color: s.color,
          background: s.backgroundColor,
          borderRadius: s.borderRadius,
        };
      };
      const isLogo = (el: Element) =>
        /logo/i.test(
          `${el.getAttribute("class")} ${el.getAttribute("alt")} ${el.getAttribute("src")} ${el.id}`,
        ) || !!el.closest("header a[href='/'], header .logo, [class*='logo' i]");
      const images = Array.from(document.images)
        .map((img) => ({
          src: img.currentSrc || img.src,
          alt: img.alt ?? "",
          width: img.naturalWidth,
          height: img.naturalHeight,
          logo: isLogo(img),
        }))
        .filter((i) => i.src.startsWith("http") && (i.logo || (i.width >= 400 && i.height >= 300)));
      const svgLogos = Array.from(
        document.querySelectorAll("header svg, [class*='logo' i] svg, a[href='/'] svg"),
      )
        .map((svg) => {
          const clone = svg.cloneNode(true) as SVGElement;
          const color = getComputedStyle(svg).color;
          clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          if (!clone.getAttribute("fill")) clone.setAttribute("fill", color);
          clone.setAttribute("color", color);
          const r = svg.getBoundingClientRect();
          return { markup: clone.outerHTML, width: r.width, height: r.height };
        })
        .filter((s) => s.width >= 40 && s.width / Math.max(1, s.height) > 1.2)
        .slice(0, 3);
      return {
        title: document.title,
        description:
          document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
        styles: [
          "body",
          "h1",
          "h2",
          "h3",
          "p",
          "nav a",
          "button",
          "a[class*='button' i], a[class*='btn' i]",
          "footer",
        ]
          .map(style)
          .filter(Boolean),
        fontFaces: Array.from(document.fonts).map(
          (f) => `${f.family} ${f.weight} ${f.style} (${f.status})`,
        ),
        // biome-ignore lint: innerText is deliberate; only text a visitor can see is wanted
        text: document.body.innerText.replace(/\n{3,}/g, "\n\n").slice(0, 12_000),
        images,
        svgLogos,
      };
    });

    const shot = await page.screenshot({ fullPage: true, type: "jpeg", quality: 80 });
    const capped = await sharp(shot).metadata();
    const pageShot =
      (capped.height ?? 0) > 9000
        ? await sharp(shot)
            .extract({ left: 0, top: 0, width: capped.width ?? 1440, height: 9000 })
            .toBuffer()
        : shot;
    const tiles = await sliceIntoTiles(pageShot, outDir, "page", {
      tileHeight: 1500,
      overlap: 0,
      format: "jpeg",
    });

    const saved: (FoundImage & { file: string })[] = [];
    const seen = new Set<string>();
    let n = 0;
    for (const img of facts.images as FoundImage[]) {
      const key = img.src.split("?")[0] ?? img.src;
      if (seen.has(key) || n >= 40) continue;
      seen.add(key);
      try {
        // Downloads made here do not pass through the page's request filter, so each is
        // checked, and a redirect is not followed to somewhere that was not.
        if (!(await isPublic(img.src))) continue;
        const res = await context.request.get(img.src, { timeout: 20_000, maxRedirects: 0 });
        if (!res.ok()) continue;
        const body = await res.body();
        const meta = await sharp(body).metadata();
        const hasAlpha = meta.hasAlpha === true;
        n += 1;
        const file = `${img.logo ? "logo" : "img"}-${String(n).padStart(2, "0")}-${meta.width}x${meta.height}.${hasAlpha ? "png" : "jpg"}`;
        const out = sharp(body).resize({ width: 1600, withoutEnlargement: true });
        await (hasAlpha ? out.png() : out.jpeg({ quality: 88 })).toFile(path.join(outDir, file));
        saved.push({ ...img, file });
      } catch {
        // Unreadable or blocked images are skipped; the page screenshot still shows them.
      }
    }
    let s = 0;
    for (const svg of facts.svgLogos as { markup: string }[]) {
      s += 1;
      try {
        await writeFile(path.join(outDir, `logo-svg-${s}.svg`), svg.markup);
        await sharp(Buffer.from(svg.markup), { density: 300 })
          .resize({ width: 800 })
          .png()
          .toFile(path.join(outDir, `logo-svg-${s}.png`));
      } catch {
        // Some inline SVGs depend on page CSS and cannot be rasterised standalone.
      }
    }
    await writeFile(
      path.join(outDir, "page.json"),
      JSON.stringify(
        { url, status: response?.status(), ...facts, images: saved, svgLogos: s },
        null,
        2,
      ),
    );
    console.log(`Grabbed ${url} (${response?.status()}) into ${outDir}`);
    console.log(`  page screenshot tiles: ${tiles.map((t) => path.basename(t)).join(" ")}`);
    console.log(`  ${saved.length} images, ${s} inline SVG logos, facts in page.json`);
    for (const img of saved)
      console.log(`    ${img.file}${img.alt ? ` — ${img.alt.slice(0, 70)}` : ""}`);
    return { status: response?.status(), images: saved.length, tiles: tiles.length };
  } finally {
    await browser.close();
  }
}
