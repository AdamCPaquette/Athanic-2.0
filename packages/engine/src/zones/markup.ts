import * as cheerio from "cheerio";
import type { Finding } from "../check/index.ts";
import type { ViewportRender } from "../render/screenshot.ts";
import { ZONES_FILE, type Zone, zoneFile } from "./manifest.ts";

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** True when a style or attribute value points at the file, however it was quoted. */
function pointsAt(value: string | undefined, file: string): boolean {
  if (!value) return false;
  return new RegExp(`(^|["'(\\s]|\\./)${escapeRegExp(file)}($|["')\\s?#])`).test(value);
}

/**
 * Marks every element of a compiled email that shows a zone's image with `data-zone`, whether
 * the zone is still a placeholder or has been filled. The marker is derived from the image
 * path, so it is there even where the author forgot it, and an app can rely on it to list
 * zones, draw over them and target one.
 */
export function markZones(html: string, zones: Zone[]): { html: string; placed: string[] } {
  const $ = cheerio.load(html);
  const placed = new Set<string>();
  // A marker left on an element that no longer shows the zone would point an app at nothing.
  $("[data-zone]").removeAttr("data-zone");
  for (const zone of zones) {
    const file = zoneFile(zone);
    $("img, td, th, table, div, a").each((_, node) => {
      const el = $(node);
      const shows =
        pointsAt(el.attr("src"), file) ||
        pointsAt(el.attr("background"), file) ||
        pointsAt(el.attr("style"), file);
      if (!shows) return;
      el.attr("data-zone", zone.id);
      placed.add(zone.id);
    });
  }
  return { html: $.html(), placed: [...placed] };
}

/** How far a zone may be drawn from its declared size before the difference is a defect. */
const SIZE_SLACK_PX = 2;

/**
 * What the floor checks say about zones. A zone drawn at a size other than its declared one
 * is a failure, because the image made for it is fitted to the declared proportions and would
 * shift the layout when it arrives.
 */
export function zoneFindings(
  zones: Zone[],
  placed: string[],
  renders: ViewportRender[],
): Finding[] {
  const findings: Finding[] = [];
  for (const zone of zones.filter((z) => !placed.includes(z.id))) {
    findings.push({
      rule: "zone-unplaced",
      severity: "warn",
      message: `Zone "${zone.id}" is declared in ${ZONES_FILE} but the email does not show ${zoneFile(zone)}. Place it, or it is dropped.`,
    });
  }
  const desktop = renders.find((r) => r.viewport.name === "desktop");
  for (const box of desktop?.metrics.zones ?? []) {
    const zone = zones.find((z) => z.id === box.id);
    if (!zone) continue;
    if (box.tag !== "img") {
      // A background covers whatever size its content makes the cell, so nothing shifts when
      // it is filled. It only matters that the image is composed for roughly the shape shown.
      const drift = box.width / box.height / (zone.width / zone.height);
      if (drift > 1.15 || drift < 1 / 1.15) {
        findings.push({
          rule: "zone-size",
          severity: "warn",
          viewport: "desktop",
          message: `Zone "${zone.id}" is declared ${zone.width}x${zone.height} but the cell it fills is ${box.width}x${box.height}. Declare it again at that size so the image is composed for the shape that is seen.`,
        });
      }
      continue;
    }
    const off =
      Math.abs(box.width - zone.width) > SIZE_SLACK_PX ||
      Math.abs(box.height - zone.height) > SIZE_SLACK_PX;
    if (off) {
      findings.push({
        rule: "zone-size",
        severity: "fail",
        viewport: "desktop",
        message: `Zone "${zone.id}" is declared ${zone.width}x${zone.height} but is shown ${box.width}x${box.height}. Declare it again at the size it is shown, or change the layout to give it its declared size.`,
      });
    }
  }
  return findings;
}
