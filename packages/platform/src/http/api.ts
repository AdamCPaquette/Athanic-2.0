import { and, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import {
  type Asset,
  deleteAsset,
  getAsset,
  listAssets,
  MAX_ASSET_BYTES,
  readAsset,
  recordAsset,
  storeImage,
} from "../assets.ts";
import { type Auth, authenticate, type Member } from "../auth.ts";
import { createBrand, deleteBrand, getBrand, listBrands, updateBrand } from "../brands.ts";
import { type Db, type Tenant, withOrganization } from "../db/client.ts";
import { ASSET_KINDS, jobs } from "../db/schema.ts";
import { DomainError } from "../errors.ts";
import { approveKit, getKit, listKits, reviseKit, updateDraftKit } from "../kits.ts";
import { enqueueJob, getJob, JOB_TYPES, type Job, listJobs } from "../queue.ts";
import { totalSpend } from "../spend.ts";
import type { ObjectStore } from "../storage/store.ts";

export interface ApiDeps {
  db: Db;
  auth: Auth;
  store: ObjectStore;
  /** Origins a browser may send state-changing requests from: the app's own address. */
  allowedOrigins: string[];
  log?: (message: string) => void;
}

/** One API endpoint: a web-standard request in, a response out. No framework involved. */
export type Endpoint<P = Record<never, never>> = (request: Request, params: P) => Promise<Response>;

const json = (body: unknown, status = 200) => Response.json(body, { status });
const refuse = (status: number, error: string) => json({ error }, status);

const STATUS = { not_found: 404, conflict: 409, invalid: 400 } as const;

const id = z.uuid();
const brandInput = z.object({
  name: z.string(),
  websiteUrl: z.string().max(2000).nullish(),
});
const kitInput = z.object({
  content: z.string().min(1).max(200_000).optional(),
  files: z
    .array(z.object({ name: z.string(), assetId: id }))
    .max(100)
    .optional(),
});

/** What the outside world sees of a job: its state, never the queue's bookkeeping. */
const jobView = (job: Job) => ({
  id: job.id,
  type: job.type,
  brandId: job.brandId,
  status: job.status,
  progress: job.status === "running" ? job.progress : null,
  result: job.result,
  error: job.status === "failed" ? job.lastError : null,
  attempts: job.attempts,
  createdAt: job.createdAt,
  startedAt: job.startedAt,
  finishedAt: job.finishedAt,
});

/** An asset's record with the address its bytes are served from. The storage key stays in. */
const assetView = ({ storageKey: _, organizationId: __, ...asset }: Asset) => ({
  ...asset,
  url: `/api/assets/${asset.id}`,
});

async function body<T>(request: Request, shape: z.ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new DomainError("invalid", "The request body must be JSON.");
  }
  const parsed = shape.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    throw new DomainError(
      "invalid",
      `${first?.path.join(".") || "body"}: ${first?.message ?? "invalid"}`,
    );
  }
  return parsed.data;
}

/** An id from the address. A malformed one names nothing, so it is simply not found. */
function uuid(value: string, what: string): string {
  if (!id.safeParse(value).success) throw new DomainError("not_found", `${what} not found.`);
  return value;
}

/**
 * The application's API, as plain functions from request to response. The web app mounts
 * each one on a route; tests call them directly.
 *
 * Every endpoint but `health` requires a signed-in member of an organisation, and does all
 * of its reading and writing inside that organisation's confined transaction, so the
 * database itself keeps one organisation's requests away from another's rows.
 */
export function createApi(deps: ApiDeps) {
  const { db, auth, store } = deps;
  const log = deps.log ?? ((message) => console.error(message));

  /** Wraps an endpoint with sign-in, the cross-site check and error handling. */
  const member =
    <P>(work: (member: Member, request: Request, params: P) => Promise<unknown>): Endpoint<P> =>
    async (request, params) => {
      try {
        // A browser names the page a state-changing request came from. One that is not
        // ours is another site trying to act with this person's session.
        const origin = request.headers.get("origin");
        const safe = request.method === "GET" || request.method === "HEAD";
        if (!safe && origin && !deps.allowedOrigins.includes(origin)) {
          return refuse(403, "This request did not come from the app.");
        }
        const who = await authenticate(auth, db, request.headers);
        if (!who.ok) {
          return who.reason === "signed_out"
            ? refuse(401, "Sign in first.")
            : refuse(403, "Choose or create an organisation first.");
        }
        const result = await work(who.member, request, params);
        return result instanceof Response ? result : json(result);
      } catch (error) {
        if (error instanceof DomainError) return refuse(STATUS[error.code], error.message);
        log(`api ${request.method} ${new URL(request.url).pathname}: ${String(error)}`);
        return refuse(500, "Something went wrong.");
      }
    };

  const scoped = <T>(who: Member, work: (tenant: Tenant) => Promise<T>) =>
    withOrganization(db, who.organizationId, work);

  return {
    /** Unauthenticated. Says whether the app can reach its database. */
    health: (async () => {
      try {
        await db.execute(sql`select 1`);
        return json({ ok: true });
      } catch {
        return json({ ok: false }, 503);
      }
    }) satisfies Endpoint,

    listBrands: member(async (who) => ({ brands: await scoped(who, listBrands) })),

    createBrand: member(async (who, request) => {
      const input = await body(request, brandInput);
      const brand = await scoped(who, (t) =>
        createBrand(t, { ...input, createdByUserId: who.userId }),
      );
      return json({ brand }, 201);
    }),

    getBrand: member<{ brandId: string }>(async (who, _request, { brandId }) => ({
      brand: await scoped(who, (t) => getBrand(t, uuid(brandId, "Brand"))),
    })),

    updateBrand: member<{ brandId: string }>(async (who, request, { brandId }) => {
      const changes = await body(request, brandInput.partial());
      return {
        brand: await scoped(who, (t) => updateBrand(t, uuid(brandId, "Brand"), changes)),
      };
    }),

    deleteBrand: member<{ brandId: string }>(async (who, _request, { brandId }) => {
      await deleteBrand(db, store, who.organizationId, uuid(brandId, "Brand"));
      return new Response(null, { status: 204 });
    }),

    /** Queues a brand intake: read the brand's website and draft a kit from it. */
    startIntake: member<{ brandId: string }>(async (who, _request, { brandId }) => {
      const job = await scoped(who, async (tenant) => {
        const brand = await getBrand(tenant, uuid(brandId, "Brand"));
        if (!brand.websiteUrl) {
          throw new DomainError("invalid", "Give the brand a website address first.");
        }
        const [busy] = await tenant.tx
          .select({ id: jobs.id })
          .from(jobs)
          .where(
            and(
              eq(jobs.brandId, brand.id),
              eq(jobs.type, JOB_TYPES.brandIntake),
              inArray(jobs.status, ["queued", "running"]),
            ),
          )
          .limit(1);
        if (busy) throw new DomainError("conflict", "An intake is already under way.");
        return enqueueJob(tenant, {
          type: JOB_TYPES.brandIntake,
          brandId: brand.id,
          createdByUserId: who.userId,
        });
      });
      return json({ job: jobView(job) }, 202);
    }),

    listKits: member<{ brandId: string }>(async (who, _request, { brandId }) => ({
      kits: await scoped(who, async (t) => {
        const brand = await getBrand(t, uuid(brandId, "Brand"));
        return (await listKits(t, brand.id)).map(({ content: _, ...kit }) => kit);
      }),
    })),

    getKit: member<{ kitId: string }>(async (who, _request, { kitId }) => ({
      kit: await scoped(who, (t) => getKit(t, uuid(kitId, "Brand kit"))),
    })),

    /** Corrects a draft kit: its text, the files it names, or both. */
    updateKit: member<{ kitId: string }>(async (who, request, { kitId }) => {
      const changes = await body(request, kitInput);
      return {
        kit: await scoped(who, (t) => updateDraftKit(t, uuid(kitId, "Brand kit"), changes)),
      };
    }),

    approveKit: member<{ kitId: string }>(async (who, _request, { kitId }) => ({
      kit: await scoped(who, (t) => approveKit(t, uuid(kitId, "Brand kit"), who.userId)),
    })),

    /** Starts a new draft from an existing version, which is how an approved kit is changed. */
    reviseKit: member<{ kitId: string }>(async (who, _request, { kitId }) => {
      const kit = await scoped(who, (t) => reviseKit(t, uuid(kitId, "Brand kit"), who.userId));
      return json({ kit }, 201);
    }),

    listAssets: member<{ brandId: string }>(async (who, request, { brandId }) => {
      const kind = z
        .enum(ASSET_KINDS)
        .optional()
        .safeParse(new URL(request.url).searchParams.get("kind") ?? undefined);
      if (!kind.success) throw new DomainError("invalid", "Unknown kind of asset.");
      const assets = await scoped(who, async (t) => {
        const brand = await getBrand(t, uuid(brandId, "Brand"));
        return listAssets(t, brand.id, { kind: kind.data });
      });
      return { assets: assets.map(assetView) };
    }),

    /** Takes one image as a multipart form: `file`, and `kind` (logo, image, reference_email). */
    uploadAsset: member<{ brandId: string }>(async (who, request, { brandId }) => {
      if (Number(request.headers.get("content-length") ?? 0) > MAX_ASSET_BYTES + 100_000) {
        return refuse(413, "That file is larger than 20 MB.");
      }
      let form: FormData;
      try {
        form = await request.formData();
      } catch {
        throw new DomainError("invalid", "Send the file as a multipart form.");
      }
      const file = form.get("file");
      const kind = z.enum(["logo", "image", "reference_email"]).safeParse(form.get("kind"));
      if (!(file instanceof File)) throw new DomainError("invalid", "The form has no file.");
      if (!kind.success) {
        throw new DomainError("invalid", "kind must be logo, image or reference_email.");
      }
      const brand = await scoped(who, (t) => getBrand(t, uuid(brandId, "Brand")));
      const stored = await storeImage(store, {
        organizationId: who.organizationId,
        brandId: brand.id,
        filename: file.name,
        body: Buffer.from(await file.arrayBuffer()),
      });
      try {
        const asset = await scoped(who, (t) =>
          recordAsset(t, stored, {
            kind: kind.data,
            origin: "upload",
            createdByUserId: who.userId,
          }),
        );
        return json({ asset: assetView(asset) }, 201);
      } catch (error) {
        await store.delete(stored.storageKey).catch(() => {});
        throw error;
      }
    }),

    getAsset: member<{ assetId: string }>(async (who, _request, { assetId }) => ({
      asset: assetView(await scoped(who, (t) => getAsset(t, uuid(assetId, "Asset")))),
    })),

    /**
     * Serves an asset's bytes to a member of the organisation that owns it. The bucket is
     * private, so this route is the only way a browser reaches a stored file.
     */
    getAssetContent: member<{ assetId: string }>(async (who, request, { assetId }) => {
      const { asset, object } = await readAsset(
        db,
        store,
        who.organizationId,
        uuid(assetId, "Asset"),
      );
      const headers = {
        etag: `"${asset.sha256}"`,
        // Private to this person's browser; an asset's bytes never change under its id.
        "cache-control": "private, max-age=31536000, immutable",
      };
      if (request.headers.get("if-none-match") === headers.etag) {
        return new Response(null, { status: 304, headers });
      }
      return new Response(new Uint8Array(object.body), {
        headers: {
          ...headers,
          "content-type": object.contentType,
          "content-length": String(object.body.length),
          "content-disposition": `inline; filename="${asset.filename}"`,
          // The file came from outside: the browser must not guess at its type or let it run.
          "x-content-type-options": "nosniff",
          "content-security-policy": "default-src 'none'; sandbox",
        },
      });
    }),

    deleteAsset: member<{ assetId: string }>(async (who, _request, { assetId }) => {
      await deleteAsset(db, store, who.organizationId, uuid(assetId, "Asset"));
      return new Response(null, { status: 204 });
    }),

    getJob: member<{ jobId: string }>(async (who, _request, { jobId }) => {
      const job = await scoped(who, (t) => getJob(t, uuid(jobId, "Job")));
      if (!job) throw new DomainError("not_found", "Job not found.");
      return { job: jobView(job) };
    }),

    listJobs: member<{ brandId: string }>(async (who, _request, { brandId }) => ({
      jobs: await scoped(who, async (t) => {
        const brand = await getBrand(t, uuid(brandId, "Brand"));
        return (await listJobs(t, { brandId: brand.id })).map(jobView);
      }),
    })),

    /** What the organisation's work has cost so far. */
    getSpend: member(async (who) => ({ spend: await scoped(who, totalSpend) })),
  };
}

export type Api = ReturnType<typeof createApi>;
