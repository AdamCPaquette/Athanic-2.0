import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { storeFromEnv } from "../src/config.ts";
import { LocalDiskStore, type ObjectStore, readImageInfo, S3Store } from "../src/index.ts";
import { TINY_PNG } from "../src/testing.ts";
import { tempDir } from "./temp.ts";

/**
 * Just enough of the S3 protocol, in memory, to exercise the client: path-style PUT, GET and
 * DELETE of an object. It checks that requests are signed, not that the signature is right,
 * so this proves the wiring and nothing about a real bucket's acceptance of our requests.
 */
function fakeS3(): { server: Server; requests: string[] } {
  const objects = new Map<string, { body: Buffer; type: string }>();
  const requests: string[] = [];
  const server = createServer((req, res) => {
    const key = decodeURIComponent(new URL(req.url ?? "/", "http://s3").pathname);
    requests.push(`${req.method} ${key}`);
    if (!req.headers.authorization?.startsWith("AWS4-HMAC-SHA256")) {
      res.writeHead(403).end();
      return;
    }
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      if (req.method === "PUT") {
        objects.set(key, {
          body: Buffer.concat(chunks),
          type: req.headers["content-type"] ?? "",
        });
        res.writeHead(200).end();
      } else if (req.method === "GET") {
        const found = objects.get(key);
        if (!found) {
          res.writeHead(404, { "content-type": "application/xml" });
          res.end("<Error><Code>NoSuchKey</Code><Message>No such key</Message></Error>");
          return;
        }
        res.writeHead(200, { "content-type": found.type, "content-length": found.body.length });
        res.end(found.body);
      } else if (req.method === "DELETE") {
        objects.delete(key);
        res.writeHead(204).end();
      } else {
        res.writeHead(405).end();
      }
    });
  });
  return { server, requests };
}

const s3 = fakeS3();
const stores: Record<string, () => ObjectStore> = {
  "local disk": () => new LocalDiskStore(tempDir()),
  "S3-compatible bucket": () =>
    new S3Store({
      endpoint: `http://127.0.0.1:${(s3.server.address() as AddressInfo).port}`,
      region: "auto",
      bucket: "test-bucket",
      accessKeyId: "test-key-id",
      secretAccessKey: "test-secret",
      forcePathStyle: true,
    }),
};

beforeAll(() => new Promise<void>((resolve) => s3.server.listen(0, "127.0.0.1", resolve)));
afterAll(() => new Promise((resolve) => s3.server.close(resolve)));

describe.each(Object.entries(stores))("%s store", (_, open) => {
  it("returns exactly what was put, with its type", async () => {
    const store = open();
    const body = Buffer.from([0, 1, 2, 255, 254, 10, 13]);
    await store.put("org/a/brand/b/file.bin", body, "image/png");
    const found = await store.get("org/a/brand/b/file.bin");
    expect(found?.contentType).toBe("image/png");
    expect(found?.body.equals(body)).toBe(true);
  });

  it("replaces an object put again under the same key", async () => {
    const store = open();
    await store.put("k/one.txt", Buffer.from("first"), "text/plain");
    await store.put("k/one.txt", Buffer.from("second"), "text/plain");
    expect((await store.get("k/one.txt"))?.body.toString()).toBe("second");
  });

  it("answers null for a key that holds nothing", async () => {
    expect(await open().get("org/a/missing.png")).toBeNull();
  });

  it("deletes, and deleting again is not an error", async () => {
    const store = open();
    await store.put("k/gone.txt", Buffer.from("x"), "text/plain");
    await store.delete("k/gone.txt");
    expect(await store.get("k/gone.txt")).toBeNull();
    await store.delete("k/gone.txt");
  });

  it("refuses keys that are not plain relative paths", async () => {
    const store = open();
    for (const key of ["../outside", "a/../../b", "/etc/passwd", "a//b", "", "a/.hidden", "a b"]) {
      await expect(store.put(key, Buffer.from("x"), "text/plain"), key).rejects.toThrow(
        "Invalid storage key",
      );
      await expect(store.get(key), key).rejects.toThrow("Invalid storage key");
    }
  });
});

describe("S3 requests", () => {
  it("address the bucket and key the store was given", async () => {
    s3.requests.length = 0;
    const store = stores["S3-compatible bucket"]?.() as ObjectStore;
    await store.put("org/a/file.png", TINY_PNG, "image/png");
    await store.get("org/a/file.png");
    expect(s3.requests).toEqual([
      "PUT /test-bucket/org/a/file.png",
      "GET /test-bucket/org/a/file.png",
    ]);
  });
});

describe("choosing a store from the environment", () => {
  it("uses the bucket when one is named, and says which setting is missing", () => {
    const env = {
      S3_BUCKET: "b",
      S3_ENDPOINT: "https://s3.example.test",
      S3_ACCESS_KEY_ID: "id",
      S3_SECRET_ACCESS_KEY: "secret",
    };
    expect(storeFromEnv(env)).toBeInstanceOf(S3Store);
    expect(() => storeFromEnv({ ...env, S3_SECRET_ACCESS_KEY: undefined })).toThrow(
      "S3_SECRET_ACCESS_KEY is not set",
    );
  });

  it("uses a named directory, and refuses to guess one in production", () => {
    expect(storeFromEnv({ ATHANIC_STORAGE_DIR: tempDir() })).toBeInstanceOf(LocalDiskStore);
    expect(() => storeFromEnv({ NODE_ENV: "production" })).toThrow("No file storage is configured");
  });
});

describe("reading an image's type and size from its bytes", () => {
  const jpeg = Buffer.concat([
    Buffer.from("ffd8ffe000104a46494600010100000100010000", "hex"),
    // Start of frame: 8-bit, 300 tall, 400 wide, three components.
    Buffer.from("ffc0001108012c019003012200021101031101", "hex"),
  ]);
  const gif = Buffer.concat([
    Buffer.from("GIF89a"),
    Buffer.from("20031802", "hex"),
    Buffer.alloc(20),
  ]);
  const webp = Buffer.concat([
    Buffer.from("RIFF"),
    Buffer.alloc(4),
    Buffer.from("WEBPVP8X"),
    Buffer.from("0a00000010000000", "hex"),
    // Canvas width and height, each stored minus one in three bytes: 640 by 480.
    Buffer.from("7f0200df0100", "hex"),
  ]);

  it.each([
    ["PNG", TINY_PNG, { contentType: "image/png", extension: "png", width: 1, height: 1 }],
    ["JPEG", jpeg, { contentType: "image/jpeg", extension: "jpg", width: 400, height: 300 }],
    ["GIF", gif, { contentType: "image/gif", extension: "gif", width: 800, height: 536 }],
    ["WebP", webp, { contentType: "image/webp", extension: "webp", width: 640, height: 480 }],
  ])("recognises %s", (_, bytes, expected) => {
    expect(readImageInfo(bytes)).toEqual(expected);
  });

  it("recognises nothing else, whatever it is called", () => {
    expect(
      readImageInfo(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'><script/></svg>")),
    ).toBeNull();
    expect(
      readImageInfo(Buffer.from("<!doctype html><html><body>hello there</body></html>")),
    ).toBeNull();
    expect(readImageInfo(Buffer.alloc(4))).toBeNull();
    expect(readImageInfo(TINY_PNG.subarray(0, 20))).toBeNull();
  });
});
