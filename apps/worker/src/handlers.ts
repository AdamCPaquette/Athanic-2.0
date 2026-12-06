import type { AgentRunner, DesignRequest, DesignResult, GrabbedPage } from "@athanic/engine";
import { type Db, JOB_TYPES, type JobHandler, type ObjectStore } from "@athanic/platform";
import { emailDesign } from "./design.ts";
import { brandIntake } from "./intake.ts";

/** What the job handlers work with. The last four exist so tests can stand in for them. */
export interface HandlerDeps {
  db: Db;
  store: ObjectStore;
  /** Where each job gets its working directory. Must outlive a restart for jobs to resume. */
  workRoot: string;
  model?: string;
  /** Runs an agent. Defaults to the engine's own runner. */
  runner?: AgentRunner;
  /** Captures a web page. Defaults to the engine's headless browser. */
  grab?: (url: string, outDir: string) => Promise<GrabbedPage>;
  /** Designs an email. Defaults to the engine's `designEmail`. */
  design?: (request: DesignRequest) => Promise<DesignResult>;
}

export function createHandlers(deps: HandlerDeps): Record<string, JobHandler> {
  return {
    [JOB_TYPES.brandIntake]: brandIntake(deps),
    [JOB_TYPES.emailDesign]: emailDesign(deps),
  };
}
