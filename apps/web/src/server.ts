import {
  type Api,
  type Auth,
  createApi,
  createAuth,
  openDatabase,
  requireEnv,
  storeFromEnv,
} from "@athanic/platform";

interface Server {
  api: Api;
  auth: Auth;
}

// One set of connections per process. It is made on the first request, not when this file
// is loaded, because the build loads every route without the running app's settings; and it
// is kept on `globalThis` so development reloads do not open a new pool each time.
const holder = globalThis as { athanicServer?: Server };

export function server(): Server {
  if (!holder.athanicServer) {
    const baseUrl = requireEnv("BETTER_AUTH_URL").replace(/\/$/, "");
    const trustedOrigins = (process.env.ATHANIC_TRUSTED_ORIGINS ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
    const { db } = openDatabase(requireEnv("DATABASE_URL"));
    const auth = createAuth({
      db,
      secret: requireEnv("BETTER_AUTH_SECRET"),
      baseUrl,
      trustedOrigins,
    });
    const api = createApi({
      db,
      auth,
      store: storeFromEnv(),
      allowedOrigins: [baseUrl, ...trustedOrigins],
    });
    holder.athanicServer = { api, auth };
  }
  return holder.athanicServer;
}

/**
 * Mounts one of the API's endpoints on a route. Each `route.ts` under `app/api` is a line
 * or two of this; what the endpoints do lives in `@athanic/platform`, where it is tested.
 */
export function endpoint<Name extends keyof Api>(name: Name) {
  type Params = Parameters<Api[Name]>[1];
  return async (request: Request, context: { params: Promise<Params> }): Promise<Response> => {
    const handle = server().api[name] as (request: Request, params: Params) => Promise<Response>;
    return handle(request, await context.params);
  };
}
