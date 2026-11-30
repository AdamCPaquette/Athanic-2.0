import { existsSync } from "node:fs";
import { type Browser, chromium } from "playwright-core";

const SYSTEM_CHROMIUM = "/opt/pw-browsers/chromium";

/** Launches headless Chromium. `ATHANIC_CHROMIUM` overrides the binary path. */
export async function launchBrowser(): Promise<Browser> {
  const executablePath =
    process.env.ATHANIC_CHROMIUM ?? (existsSync(SYSTEM_CHROMIUM) ? SYSTEM_CHROMIUM : undefined);
  return chromium.launch({ executablePath, args: ["--no-sandbox"] });
}
