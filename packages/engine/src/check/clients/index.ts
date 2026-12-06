import * as cheerio from "cheerio";
import type { Finding } from "../index.ts";
import { checkFeatures } from "./features.ts";
import { checkStructure } from "./structure.ts";

/**
 * Static checks for what the screenshots cannot show: the compiled email in the clients we
 * design for. Chromium stands in for Apple Mail well enough; Gmail, new Outlook and classic
 * Outlook each drop things Chromium draws. Every message names the clients, what happens
 * there, and the change to make.
 */
export function checkClients(html: string): Finding[] {
  const $ = cheerio.load(html);
  return [...checkFeatures($), ...checkStructure($)];
}
