import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { AgentResult, AgentTask } from "../src/agent/runner.ts";
import { buildBrandKit, IntakeRejected } from "../src/intake/kit.ts";
import {
  assertPublicUrl,
  BlockedUrlError,
  isPublicAddress,
  publicHostChecker,
} from "../src/intake/public-url.ts";

const dir = () => mkdtempSync(path.join(tmpdir(), "intake-"));

/** A resolver that answers from a fixed table instead of the network. */
const dns = (table: Record<string, string[]>) => async (hostname: string) => {
  const found = table[hostname];
  if (!found) throw new Error("ENOTFOUND");
  return found;
};

describe("which addresses count as public", () => {
  it.each(["93.184.216.34", "8.8.8.8", "2606:2800:220:1:248:1893:25c8:1946"])(
    "accepts %s",
    (address) => {
      expect(isPublicAddress(address)).toBe(true);
    },
  );

  it.each([
    "127.0.0.1",
    "10.1.2.3",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "224.0.0.1",
    "255.255.255.255",
    "::1",
    "::",
    "fe80::1",
    "fd12:3456:789a::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::ffff:a9fe:a9fe",
    "64:ff9b::7f00:1",
    "not-an-address",
  ])("refuses %s", (address) => {
    expect(isPublicAddress(address)).toBe(false);
  });
});

describe("checking an address before it is fetched", () => {
  const resolve = dns({
    "brand.example": ["93.184.216.34"],
    "rebound.example": ["93.184.216.34", "10.0.0.5"],
    "inside.example": ["192.168.0.10"],
    "metadata.example": ["169.254.169.254"],
  });

  it("accepts an ordinary public site", async () => {
    const url = await assertPublicUrl("https://brand.example/collections/all?x=1", resolve);
    expect(url.hostname).toBe("brand.example");
  });

  it.each([
    ["a file", "file:///etc/passwd"],
    ["another scheme", "ftp://brand.example/"],
    ["this machine by name", "http://localhost/"],
    ["this machine by address", "http://127.0.0.1/"],
    ["this machine in IPv6", "http://[::1]/"],
    ["a decimal address", "http://2130706433/"],
    ["a private address", "http://10.0.0.1/admin"],
    ["a cloud metadata service", "http://169.254.169.254/latest/meta-data/"],
    ["a private network name", "http://postgres.railway.internal/"],
    ["a bare host name", "http://postgres/"],
    ["an unusual port", "https://brand.example:5432/"],
    ["a user name", "https://admin:secret@brand.example/"],
    ["a name that resolves inside", "https://inside.example/"],
    ["a name that resolves to metadata", "https://metadata.example/"],
    ["a name with one private answer among public ones", "https://rebound.example/"],
    ["a name that does not resolve", "https://nowhere.example/"],
    ["nonsense", "not a url"],
  ])("refuses %s", async (_, address) => {
    await expect(assertPublicUrl(address, resolve)).rejects.toBeInstanceOf(BlockedUrlError);
  });

  it("vets each host a page talks to once, and lets in-page data through", async () => {
    let lookups = 0;
    const counting = async (hostname: string) => {
      lookups += 1;
      return resolve(hostname);
    };
    const isPublic = publicHostChecker(counting);
    expect(await isPublic("https://brand.example/a.jpg")).toBe(true);
    expect(await isPublic("https://brand.example/b.jpg")).toBe(true);
    expect(await isPublic("http://inside.example/secret")).toBe(false);
    expect(await isPublic("http://169.254.169.254/latest")).toBe(false);
    expect(await isPublic("data:image/png;base64,AAAA")).toBe(true);
    expect(await isPublic("::::")).toBe(false);
    expect(lookups).toBe(2);
  });
});

describe("building a brand kit", () => {
  const spent: AgentResult = {
    text: "Wrote the kit.",
    seatUsd: 1.25,
    durationMs: 1000,
    turns: 3,
    outputTokens: 100,
    denied: [],
  };

  /** Stands in for the browser: leaves the files a real capture leaves. */
  const grab = (status: number) => async (_url: string, outDir: string) => {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(path.join(outDir, "page.json"), JSON.stringify({ status }));
    return { status, images: 0, tiles: 1 };
  };

  /** Stands in for the model: does what the designer agent is asked to do. */
  const designer =
    (tasks: AgentTask[], verdict: unknown = { usable: true, summary: "Wrote the kit." }) =>
    async (task: AgentTask): Promise<AgentResult> => {
      tasks.push(task);
      mkdirSync(path.join(task.cwd, "assets"), { recursive: true });
      writeFileSync(path.join(task.cwd, "assets", "logo.png"), "png");
      writeFileSync(path.join(task.cwd, "assets", "product-one.jpg"), "jpg");
      writeFileSync(path.join(task.cwd, "kit.md"), "# Kit");
      return { ...spent, structured: verdict };
    };

  const request = (workDir: string) => ({
    label: "test",
    brandName: "Brand",
    siteUrl: "https://brand.example/",
    workDir,
  });

  it("captures the home page, runs the designer in the directory and returns what it made", async () => {
    const workDir = dir();
    const tasks: AgentTask[] = [];
    const result = await buildBrandKit({
      ...request(workDir),
      grab: grab(200),
      runner: designer(tasks),
    });
    expect(readFileSync(result.kitFile, "utf8")).toBe("# Kit");
    expect(result.assets).toEqual(["logo.png", "product-one.jpg"]);
    expect(result.agent.seatUsd).toBe(1.25);
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toMatchObject({ label: "kit:test", cwd: workDir });
    expect(tasks[0]?.commands).toEqual(["athanic", "cp", "mkdir", "ls"]);
    expect(tasks[0]?.prompt).toContain("https://brand.example/");
    expect(tasks[0]?.prompt).toContain("No reference emails were supplied.");
    expect(tasks[0]?.systemPrompt).toContain("athanic grab");
    expect(existsSync(path.join(workDir, "site", "home", "page.json"))).toBe(true);
  });

  it("tells the designer when the brand's real emails are there", async () => {
    const workDir = dir();
    mkdirSync(path.join(workDir, "refs", "email-01"), { recursive: true });
    const tasks: AgentTask[] = [];
    await buildBrandKit({ ...request(workDir), grab: grab(200), runner: designer(tasks) });
    expect(tasks[0]?.prompt).toContain("Reference emails are in refs/.");
  });

  it("stops before any model call when the site answers with an error", async () => {
    const tasks: AgentTask[] = [];
    await expect(
      buildBrandKit({ ...request(dir()), grab: grab(403), runner: designer(tasks) }),
    ).rejects.toBeInstanceOf(IntakeRejected);
    expect(tasks).toEqual([]);
  });

  it("fails when the designer says the material is wrong, and does not keep its kit", async () => {
    const workDir = dir();
    const verdict = { usable: false, summary: "", problem: "The page is a parked domain." };
    await expect(
      buildBrandKit({ ...request(workDir), grab: grab(200), runner: designer([], verdict) }),
    ).rejects.toThrow("parked domain");
    expect(existsSync(path.join(workDir, "kit.md"))).toBe(false);
  });

  it("fails when the designer finishes without a kit", async () => {
    const runner = async (): Promise<AgentResult> => spent;
    await expect(buildBrandKit({ ...request(dir()), grab: grab(200), runner })).rejects.toThrow(
      "without writing kit.md",
    );
  });

  it("picks an interrupted build up where it stopped", async () => {
    const workDir = dir();
    let grabs = 0;
    const once = async (url: string, outDir: string) => {
      grabs += 1;
      return grab(200)(url, outDir);
    };
    const crash = async (): Promise<AgentResult> => {
      throw new Error("connection dropped");
    };
    await expect(buildBrandKit({ ...request(workDir), grab: once, runner: crash })).rejects.toThrow(
      "connection dropped",
    );

    const tasks: AgentTask[] = [];
    await buildBrandKit({ ...request(workDir), grab: once, runner: designer(tasks) });
    expect(grabs).toBe(1);
    expect(tasks[0]?.prompt).toContain("interrupted");

    // A third run finds the finished kit and spends nothing.
    const again = await buildBrandKit({ ...request(workDir), grab: once, runner: crash });
    expect(again.agent.seatUsd).toBe(0);
    expect(again.assets).toEqual(["logo.png", "product-one.jpg"]);
  });
});
