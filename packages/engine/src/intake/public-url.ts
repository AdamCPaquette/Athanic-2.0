import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

/** The address was refused because fetching it could reach something that is not public. */
export class BlockedUrlError extends Error {}

// Everything that is not the public internet: this machine, private networks, link-local
// (which includes cloud metadata services), carrier NAT, and reserved or special ranges.
const NOT_PUBLIC = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 3],
] as const) {
  NOT_PUBLIC.addSubnet(network, prefix, "ipv4");
}
for (const [network, prefix] of [
  ["::", 127],
  ["64:ff9b::", 96],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  NOT_PUBLIC.addSubnet(network, prefix, "ipv6");
}

/** True for an IP address on the public internet. IPv4 written inside IPv6 is unwrapped. */
export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 0) return false;
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(address);
  if (mapped?.[1]) return !NOT_PUBLIC.check(mapped[1], "ipv4");
  return !NOT_PUBLIC.check(address, family === 4 ? "ipv4" : "ipv6");
}

const INTERNAL_NAME = /(^|\.)(localhost|local|internal|lan|home|corp|intranet)$/i;

type Resolve = (hostname: string) => Promise<string[]>;

const resolveWithDns: Resolve = async (hostname) =>
  (await lookup(hostname, { all: true })).map((found) => found.address);

/**
 * Refuses any address that is not an ordinary public web page. The address comes from a
 * person, or from a page an agent read, and is fetched from inside our own network, so a
 * careless or planted address must not be able to reach this machine, the services beside it
 * or a cloud metadata endpoint. Only http and https on their usual ports are allowed, and
 * every address the host name resolves to must be public.
 *
 * One gap is known: the name is resolved here and again by the browser, and a hostile DNS
 * server could answer the two differently. Closing it needs the browser's traffic to leave
 * through a proxy that pins the checked address.
 */
export async function assertPublicUrl(
  input: string,
  resolve: Resolve = resolveWithDns,
): Promise<URL> {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new BlockedUrlError(`Not a web address: ${input}`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new BlockedUrlError(`Only http and https addresses can be fetched: ${input}`);
  }
  if (url.username || url.password) {
    throw new BlockedUrlError("Addresses that carry a user name or password are not fetched.");
  }
  if (url.port) {
    throw new BlockedUrlError(`Only the standard web ports are fetched: ${url.host}`);
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(hostname)) {
    if (!isPublicAddress(hostname)) throw new BlockedUrlError(`Not a public address: ${hostname}`);
    return url;
  }
  if (!hostname.includes(".") || INTERNAL_NAME.test(hostname)) {
    throw new BlockedUrlError(`Not a public host name: ${hostname}`);
  }
  let addresses: string[];
  try {
    addresses = await resolve(hostname);
  } catch {
    throw new BlockedUrlError(`The host name does not resolve: ${hostname}`);
  }
  if (!addresses.length || !addresses.every(isPublicAddress)) {
    throw new BlockedUrlError(`The host name does not resolve to a public address: ${hostname}`);
  }
  return url;
}

/**
 * A checker that remembers its answer per host, for vetting every request a page makes
 * without resolving the same name hundreds of times.
 */
export function publicHostChecker(
  resolve: Resolve = resolveWithDns,
): (url: string) => Promise<boolean> {
  const known = new Map<string, Promise<boolean>>();
  return (input) => {
    let key: string;
    try {
      const url = new URL(input);
      // Pages embed images as data: and blob: addresses, which never leave the browser.
      if (url.protocol === "data:" || url.protocol === "blob:") return Promise.resolve(true);
      key = `${url.protocol}//${url.host}`;
    } catch {
      return Promise.resolve(false);
    }
    let answer = known.get(key);
    if (!answer) {
      answer = assertPublicUrl(key, resolve).then(
        () => true,
        () => false,
      );
      known.set(key, answer);
    }
    return answer;
  };
}
