import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  type AgentResult,
  type AgentTask,
  type DesignRequest,
  type DesignResult,
  recordSpend,
} from "@athanic/engine";
import {
  type Api,
  type Auth,
  createApi,
  createAuth,
  createWorker,
  type Db,
  LocalDiskStore,
  type Worker,
} from "@athanic/platform";
import {
  openTestDatabase,
  signUpWithOrganization,
  type TestDatabase,
  type TestMember,
} from "@athanic/platform/testing";
import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createHandlers } from "../src/handlers.ts";

// The whole backend path with only the outside world faked: sign-up, an organisation, a
// brand, an intake job taken by the worker, and the draft kit a person then reviews. The
// model and the browser are stand-ins; the database, sign-in, queue, storage and every
// line of our own code in between are real.

const BASE = "http://localhost:3000";
const scratch = mkdtempSync(path.join(tmpdir(), "athanic-e2e-"));

let database: TestDatabase;
let db: Db;
let auth: Auth;
let api: Api;
let store: LocalDiskStore;
let worker: Worker;
let ada: TestMember;
let eve: TestMember;

/** What the stand-in model and browser were asked to do, and how they should behave. */
const world = {
  grabs: [] as string[],
  tasks: [] as AgentTask[],
  refsSeen: [] as string[],
  siteStatus: 200,
  crashes: 0,
  verdict: { usable: true, summary: "Wrote the kit." } as Record<string, unknown>,
};

const picture = (width: number, height: number, format: "png" | "jpeg" = "png") =>
  sharp({ create: { width, height, channels: 3, background: "#c8553d" } })
    [format]()
    .toBuffer();

/** Stands in for the headless browser. */
async function grab(url: string, outDir: string) {
  world.grabs.push(url);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, "page.json"), JSON.stringify({ url, status: world.siteStatus }));
  return { status: world.siteStatus, images: 0, tiles: 1 };
}

/** Stands in for the model: a brand designer that writes a kit and gathers its files. */
async function runner(task: AgentTask): Promise<AgentResult> {
  world.tasks.push(task);
  // The real runner logs what each run cost; a job's spend is read back from that ledger.
  recordSpend({ kind: "model", model: "stand-in", usd: 0, seatUsd: 1.5, label: task.label });
  if (world.crashes > 0) {
    world.crashes -= 1;
    throw new Error("the connection to the model dropped");
  }
  const refs = path.join(task.cwd, "refs");
  world.refsSeen = existsSync(refs) ? readdirSync(refs, { recursive: true }).map(String) : [];
  const assets = path.join(task.cwd, "assets");
  mkdirSync(assets, { recursive: true });
  writeFileSync(path.join(assets, "logo.png"), await picture(320, 80));
  writeFileSync(path.join(assets, "product-bottle.jpg"), await picture(1200, 900, "jpeg"));
  writeFileSync(path.join(assets, "notes.txt"), "not an image");
  writeFileSync(path.join(task.cwd, "kit.md"), "# Brand kit\n\nColour: #c8553d on white.");
  return {
    text: "Wrote the kit.",
    structured: world.verdict,
    seatUsd: 1.5,
    durationMs: 10,
    turns: 2,
    outputTokens: 50,
    denied: [],
  };
}

/** Calls an API endpoint as a signed-in browser would. */
async function call<P>(
  endpoint: (request: Request, params: P) => Promise<Response>,
  who: TestMember | null,
  params: P,
  init: { method?: string; json?: unknown; form?: FormData; query?: string } = {},
) {
  const headers = new Headers({ origin: BASE });
  if (who) headers.set("cookie", who.cookie);
  if (init.json !== undefined) headers.set("content-type", "application/json");
  const response = await endpoint(
    new Request(`${BASE}/api/test${init.query ?? ""}`, {
      method: init.method ?? (init.json !== undefined || init.form ? "POST" : "GET"),
      headers,
      body: init.form ?? (init.json === undefined ? undefined : JSON.stringify(init.json)),
    }),
    params,
  );
  const isJson = response.headers.get("content-type")?.includes("application/json");
  // biome-ignore lint/suspicious/noExplicitAny: test replies are read loosely
  const body: any = isJson ? await response.json() : null;
  return { status: response.status, body, response };
}

async function brandFor(who: TestMember, websiteUrl: string | null = "https://brand.example") {
  const made = await call(api.createBrand, who, {}, { json: { name: "Brand", websiteUrl } });
  expect(made.status).toBe(201);
  return made.body.brand as { id: string };
}

async function runIntake(who: TestMember, brandId: string) {
  const started = await call(api.startIntake, who, { brandId }, { method: "POST" });
  expect(started.status, JSON.stringify(started.body)).toBe(202);
  const jobId = started.body.job.id as string;
  while (await worker.runOne()) {
    // Run the queue dry, retries included.
  }
  return (await call(api.getJob, who, { jobId })).body.job;
}

beforeAll(async () => {
  process.env.ATHANIC_CACHE = path.join(scratch, "cache");
  database = await openTestDatabase();
  db = database.db;
  auth = createAuth({ db, secret: "test-only-secret-test-only-secret-0000", baseUrl: BASE });
  store = new LocalDiskStore(path.join(scratch, "storage"));
  api = createApi({ db, auth, store, allowedOrigins: [BASE], log: () => {} });
  worker = createWorker({
    db,
    retryDelayMs: () => 0,
    handlers: createHandlers({
      db,
      store,
      workRoot: path.join(scratch, "work"),
      runner,
      grab,
      design: fakeDesign,
    }),
  });
  ada = await signUpWithOrganization(auth, BASE, "Ada");
  eve = await signUpWithOrganization(auth, BASE, "Eve");
});

beforeEach(() => {
  Object.assign(world, {
    grabs: [],
    tasks: [],
    refsSeen: [],
    siteStatus: 200,
    crashes: 0,
    verdict: { usable: true, summary: "Wrote the kit." },
  });
});

afterAll(async () => {
  await database.close();
  rmSync(scratch, { recursive: true, force: true });
});

describe("from a new account to a reviewed brand kit", () => {
  it("signs up, adds a brand, runs intake and reviews the draft kit", async () => {
    const brand = await brandFor(ada, "brand.example");

    // A real email of the brand's, uploaded before intake, reaches the designer as tiles.
    const form = new FormData();
    form.set("kind", "reference_email");
    form.set("file", new File([new Uint8Array(await picture(600, 2400))], "launch email.png"));
    const uploaded = await call(api.uploadAsset, ada, { brandId: brand.id }, { form });
    expect(uploaded.status, JSON.stringify(uploaded.body)).toBe(201);
    expect(uploaded.body.asset).toMatchObject({
      kind: "reference_email",
      width: 600,
      height: 2400,
    });

    const job = await runIntake(ada, brand.id);
    expect(job).toMatchObject({ status: "succeeded", attempts: 1, error: null });
    expect(job.result).toMatchObject({ version: 1, files: 2, skippedFiles: ["notes.txt"] });

    // The stand-ins were asked for the right things.
    expect(world.grabs).toEqual(["https://brand.example/"]);
    expect(world.tasks).toHaveLength(1);
    expect(world.tasks[0]?.label).toBe(`kit:job-${job.id}`);
    expect(world.tasks[0]?.prompt).toContain("Reference emails are in refs/.");
    expect(world.refsSeen).toContain(path.join("email-01", "overview.jpg"));
    expect(world.refsSeen).toContain(path.join("email-01", "tile-01.jpg"));

    // The draft kit is there to review, with the files it names.
    const kits = await call(api.listKits, ada, { brandId: brand.id });
    expect(kits.body.kits).toHaveLength(1);
    expect(kits.body.kits[0]).toMatchObject({ version: 1, status: "draft", origin: "intake" });
    const kitId = kits.body.kits[0].id as string;
    const kit = (await call(api.getKit, ada, { kitId })).body.kit;
    expect(kit.content).toContain("#c8553d");
    expect(kit.files.map((f: { name: string }) => f.name)).toEqual([
      "logo.png",
      "product-bottle.jpg",
    ]);

    // Its files are served to a member of the organisation, as what they are.
    const logoId = kit.files[0].assetId as string;
    const logo = await call(api.getAssetContent, ada, { assetId: logoId });
    expect(logo.status).toBe(200);
    expect(logo.response.headers.get("content-type")).toBe("image/png");
    expect(logo.response.headers.get("cache-control")).toContain("private");
    expect((await sharp(Buffer.from(await logo.response.arrayBuffer())).metadata()).width).toBe(
      320,
    );
    const assets = await call(api.listAssets, ada, { brandId: brand.id }, { query: "?kind=logo" });
    expect(assets.body.assets).toHaveLength(1);
    expect(assets.body.assets[0]).toMatchObject({ kind: "logo", origin: "intake", width: 320 });
    expect(assets.body.assets[0].storageKey).toBeUndefined();

    // Review and correction, then approval.
    const corrected = await call(
      api.updateKit,
      ada,
      { kitId },
      { method: "PATCH", json: { content: "# Brand kit\n\nColour: #b5432e on white." } },
    );
    expect(corrected.body.kit.content).toContain("#b5432e");
    const approved = await call(api.approveKit, ada, { kitId }, { method: "POST" });
    expect(approved.body.kit).toMatchObject({ status: "approved", approvedByUserId: ada.userId });

    // What the work cost is on the organisation's account.
    expect((await call(api.getSpend, ada, {})).body.spend).toEqual({ usd: 0, seatUsd: 1.5 });

    // The working directory, with the brand's site material in it, is gone.
    expect(existsSync(path.join(scratch, "work", job.id))).toBe(false);
  });

  it("shows none of it to another organisation", async () => {
    const brands = (await call(api.listBrands, ada, {})).body.brands as { id: string }[];
    const brandId = brands[0]?.id as string;
    const kits = await call(api.listKits, ada, { brandId });
    const kitId = kits.body.kits[0].id as string;
    const kit = (await call(api.getKit, ada, { kitId })).body.kit;
    const assetId = kit.files[0].assetId as string;
    const jobId = ((await call(api.listJobs, ada, { brandId })).body.jobs[0] as { id: string }).id;

    expect((await call(api.listBrands, eve, {})).body.brands).toEqual([]);
    expect((await call(api.getSpend, eve, {})).body.spend).toEqual({ usd: 0, seatUsd: 0 });
    for (const attempt of [
      call(api.getBrand, eve, { brandId }),
      call(api.listKits, eve, { brandId }),
      call(api.listAssets, eve, { brandId }),
      call(api.listJobs, eve, { brandId }),
      call(api.startIntake, eve, { brandId }, { method: "POST" }),
      call(api.deleteBrand, eve, { brandId }, { method: "DELETE" }),
      call(api.getKit, eve, { kitId }),
      call(api.updateKit, eve, { kitId }, { method: "PATCH", json: { content: "mine now" } }),
      call(api.approveKit, eve, { kitId }, { method: "POST" }),
      call(api.reviseKit, eve, { kitId }, { method: "POST" }),
      call(api.getAsset, eve, { assetId }),
      call(api.getAssetContent, eve, { assetId }),
      call(api.deleteAsset, eve, { assetId }, { method: "DELETE" }),
      call(api.getJob, eve, { jobId }),
    ]) {
      expect((await attempt).status).toBe(404);
    }
    // And nothing Eve tried changed anything of Ada's.
    expect((await call(api.getKit, ada, { kitId })).body.kit).toMatchObject({
      status: "approved",
      content: kit.content,
    });
  });

  it("turns away requests with no session, and state changes from another site", async () => {
    const brand = await brandFor(ada);
    expect((await call(api.listBrands, null, {})).status).toBe(401);
    expect((await call(api.getAssetContent, null, { assetId: brand.id })).status).toBe(401);
    const forged = await api.createBrand(
      new Request(`${BASE}/api/brands`, {
        method: "POST",
        headers: { cookie: ada.cookie, origin: "https://evil.example" },
        body: JSON.stringify({ name: "Planted" }),
      }),
      {},
    );
    expect(forged.status).toBe(403);
    expect((await call(api.health, null, {})).body).toEqual({ ok: true });
  });
});

describe("intake that cannot succeed, or is interrupted", () => {
  it("fails for good, without a model call, when the address is not a public website", async () => {
    const brand = await brandFor(ada, "http://169.254.169.254/latest/meta-data");
    // The real page grabber is what refuses the address, so this job uses it.
    const guarded = createWorker({
      db,
      handlers: createHandlers({ db, store, workRoot: path.join(scratch, "work"), runner }),
    });
    await call(api.startIntake, ada, { brandId: brand.id }, { method: "POST" });
    await guarded.runOne();
    const [job] = (await call(api.listJobs, ada, { brandId: brand.id })).body.jobs;
    expect(job).toMatchObject({ status: "failed", attempts: 1 });
    expect(job.error).toContain("Not a public address");
    expect(world.tasks).toEqual([]);
  });

  it("fails for good when the site answers with an error", async () => {
    world.siteStatus = 404;
    const brand = await brandFor(ada);
    const job = await runIntake(ada, brand.id);
    expect(job).toMatchObject({ status: "failed", attempts: 1 });
    expect(job.error).toContain("answered with an error (404)");
    expect(world.tasks).toEqual([]);
  });

  it("fails for good, with the designer's reason, when the material is wrong", async () => {
    world.verdict = { usable: false, summary: "", problem: "This is a domain parking page." };
    const brand = await brandFor(ada);
    const job = await runIntake(ada, brand.id);
    expect(job).toMatchObject({ status: "failed", attempts: 1 });
    expect(job.error).toContain("domain parking page");
    expect((await call(api.listKits, ada, { brandId: brand.id })).body.kits).toEqual([]);
  });

  it("retries after a dropped connection, continues the same work and counts both attempts", async () => {
    world.crashes = 1;
    const before = (await call(api.getSpend, ada, {})).body.spend.seatUsd as number;
    const brand = await brandFor(ada);
    const job = await runIntake(ada, brand.id);
    expect(job).toMatchObject({ status: "succeeded", attempts: 2 });
    // The page was captured once; the second attempt was told to continue the first.
    expect(world.grabs).toHaveLength(1);
    expect(world.tasks).toHaveLength(2);
    expect(world.tasks[1]?.prompt).toContain("interrupted");
    expect(world.tasks[1]?.cwd).toBe(world.tasks[0]?.cwd);
    expect((await call(api.listKits, ada, { brandId: brand.id })).body.kits).toHaveLength(1);
    // Both attempts were paid for, and each is counted once.
    expect((await call(api.getSpend, ada, {})).body.spend.seatUsd).toBeCloseTo(before + 3);
  });

  it("will not queue a second intake while one is waiting, or without a website", async () => {
    const brand = await brandFor(ada);
    expect(
      (await call(api.startIntake, ada, { brandId: brand.id }, { method: "POST" })).status,
    ).toBe(202);
    const second = await call(api.startIntake, ada, { brandId: brand.id }, { method: "POST" });
    expect(second.status).toBe(409);
    while (await worker.runOne()) {
      // Clear the queue for the tests that follow.
    }
    const bare = await brandFor(ada, null);
    expect(
      (await call(api.startIntake, ada, { brandId: bare.id }, { method: "POST" })).status,
    ).toBe(400);
  });
});

/** Stands in for the design engine: checks what it was handed and "writes" an email. */
const designs: DesignRequest[] = [];
async function fakeDesign(request: DesignRequest): Promise<DesignResult> {
  designs.push(request);
  for (const file of ["kit.md", path.join("assets", "logo.png")]) {
    if (!existsSync(path.join(request.brandDir, file))) throw new Error(`brand has no ${file}`);
  }
  mkdirSync(request.workDir, { recursive: true });
  const compiledFile = path.join(request.workDir, "email.compiled.html");
  writeFileSync(path.join(request.workDir, "brief.md"), "brief");
  writeFileSync(compiledFile, "<html><body>An email</body></html>");
  return {
    workDir: request.workDir,
    sourceFile: path.join(request.workDir, "email.html"),
    compiledFile,
    report: { pass: true, findings: [] } as unknown as DesignResult["report"],
    agent: { text: "", seatUsd: 4, durationMs: 1, turns: 1, outputTokens: 1, denied: [] },
    imageUsd: 0.5,
    images: 3,
  };
}

describe("the design job's wiring", () => {
  it("lays the approved kit out for the engine and stores the email it returns", async () => {
    designs.length = 0;
    const brands = (await call(api.listBrands, ada, {})).body.brands as { id: string }[];
    // The first brand made is the one whose kit was approved.
    const brandId = brands.at(-1)?.id as string;
    const { enqueueJob, withOrganization } = await import("@athanic/platform");
    const queued = await withOrganization(db, ada.organizationId, (tenant) =>
      enqueueJob(tenant, {
        type: "email.design",
        brandId,
        payload: { brief: "# Spring launch\n\nAnnounce the new bottle." },
      }),
    );
    await worker.runOne();
    const job = (await call(api.getJob, ada, { jobId: queued.id })).body.job;
    expect(job.status, job.error).toBe("succeeded");
    expect(job.result).toMatchObject({ checksPass: true, images: 3, imageUsd: 0.5 });
    expect(designs[0]).toMatchObject({ label: `job-${queued.id}`, mode: "bespoke", review: true });
    const html = await store.get(job.result.htmlKey);
    expect(html?.body.toString()).toContain("An email");
  });

  it("refuses to design for a brand with no approved kit, or without a brief", async () => {
    const brand = await brandFor(ada);
    const { enqueueJob, withOrganization } = await import("@athanic/platform");
    for (const [payload, reason] of [
      [{ brief: "Something" }, "no approved kit"],
      [{}, "needs a brief"],
    ] as const) {
      const queued = await withOrganization(db, ada.organizationId, (tenant) =>
        enqueueJob(tenant, { type: "email.design", brandId: brand.id, payload }),
      );
      await worker.runOne();
      const job = (await call(api.getJob, ada, { jobId: queued.id })).body.job;
      expect(job).toMatchObject({ status: "failed", attempts: 1 });
      expect(job.error).toContain(reason);
    }
  });
});
