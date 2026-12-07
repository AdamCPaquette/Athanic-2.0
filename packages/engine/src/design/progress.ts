import { existsSync, statSync } from "node:fs";
import path from "node:path";
import type { Zone } from "../zones/manifest.ts";

/**
 * What a design job reports as it goes, so an app can show the plan while the email is being
 * built and the draft as soon as there is one. File paths are absolute.
 */
export type DesignEvent =
  | { stage: "started"; resumed: boolean }
  /** The designer has written its plan. */
  | { stage: "plan"; planFile: string }
  /** The designer has rendered the email and is still working on it. `round` counts renders. */
  | { stage: "render"; round: number; previewFile: string; overview: string }
  /**
   * The designer's own work is done and the email has been built and checked. With image
   * zones this is the first reveal: layout and copy finished, zones waiting to be filled. A
   * zoned draft that is reviewed is reported twice: as first drawn with `settled` false, then
   * with `settled` true once the art director's notes on it have been dealt with. Show
   * whichever came last, and fill zones only once it has settled: until then the designer may
   * still resize them or rewrite their briefs.
   */
  | { stage: "draft"; previewFile: string; checksPass: boolean; zones: Zone[]; settled: boolean }
  | { stage: "zone-filled"; zone: Zone }
  /** `of` says what is under review: a zoned draft before its pictures, or the whole email. */
  | { stage: "review-started"; of: Reviewed }
  | {
      stage: "review-finished";
      of: Reviewed;
      verdict: "send" | "revise";
      reviewFile: string;
      /** Images the retoucher found wrong. */
      imageDefects: number;
    }
  | { stage: "revision-started"; of: Reviewed }
  | { stage: "revised"; of: Reviewed }
  | { stage: "final"; previewFile: string; checksPass: boolean; zones: Zone[] };

export type Reviewed = "zoned-draft" | "email";

export type DesignProgress = DesignEvent & {
  at: string;
  /** Since this call began. A resumed job counts from its resumption. */
  elapsedMs: number;
};

export type ProgressListener = (event: DesignProgress) => void;

/** Stamps events and hands them to the listener. A listener that throws never stops a design. */
export function progressReporter(listener?: ProgressListener): (event: DesignEvent) => void {
  const started = Date.now();
  return (event) => {
    if (!listener) return;
    try {
      listener({ ...event, at: new Date().toISOString(), elapsedMs: Date.now() - started });
    } catch (error) {
      console.error(`progress listener failed at ${event.stage}:`, error);
    }
  };
}

const modified = (file: string) => {
  try {
    return statSync(file).mtimeMs;
  } catch {
    return 0;
  }
};

/**
 * Reports the designer's plan and renders as they appear. An agent's run is opaque until it
 * ends, but its files are not, so the working directory is watched instead of asking every
 * runner to report. Returns the function that stops watching; it looks once more as it stops,
 * so nothing written at the very end goes unreported.
 */
export function watchDesigner(
  workDir: string,
  sourceName: string,
  report: (event: DesignEvent) => void,
): () => void {
  const planFile = path.join(workDir, "plan.md");
  // `athanic render` writes this last, so a change means a complete render.
  const checksFile = path.join(workDir, "render", "checks.json");
  const previewFile = path.join(workDir, `${path.parse(sourceName).name}.preview.html`);
  let planSeen = existsSync(planFile);
  let lastRender = modified(checksFile);
  let round = 0;
  const look = () => {
    if (!planSeen && existsSync(planFile)) {
      planSeen = true;
      report({ stage: "plan", planFile });
    }
    const at = modified(checksFile);
    if (at > lastRender) {
      lastRender = at;
      round += 1;
      report({
        stage: "render",
        round,
        previewFile,
        overview: path.join(workDir, "render", "desktop-overview.jpg"),
      });
    }
  };
  const timer = setInterval(look, 1000);
  return () => {
    clearInterval(timer);
    look();
  };
}
