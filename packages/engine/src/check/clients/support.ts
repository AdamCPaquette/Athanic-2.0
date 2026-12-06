import snapshot from "./caniemail.json" with { type: "json" };

/**
 * Which of the clients we design for lack a feature, read from a pinned snapshot of
 * caniemail.com's data (`caniemail.json`, refreshed by `scripts/caniemail-snapshot.ts`).
 * The checks ask this instead of hard-coding verdicts, so a refresh updates them.
 */

export type Client = "Gmail" | "Apple Mail" | "new Outlook" | "classic Outlook";

/** These get the full design. Classic Outlook only has to degrade to something readable. */
export const FULL_SUPPORT: Client[] = ["Gmail", "Apple Mail", "new Outlook"];

const CLIENT_OF: Record<string, Client> = {
  "gmail-web": "Gmail",
  "gmail-ios": "Gmail",
  "gmail-android": "Gmail",
  "apple-mail-macos": "Apple Mail",
  "apple-mail-ios": "Apple Mail",
  "outlook-new": "new Outlook",
  "outlook-classic": "classic Outlook",
};

/**
 * Every caniemail feature a check reads. The snapshot holds exactly these, so a check that
 * needs a new one adds it here and refreshes the snapshot.
 */
export const FEATURE_SLUGS = [
  "css-align-items",
  "css-aspect-ratio",
  "css-background-image",
  "css-display-flex",
  "css-display-grid",
  "css-display-none",
  "css-flex-direction",
  "css-flex-wrap",
  "css-float",
  "css-function-clamp",
  "css-function-max",
  "css-function-min",
  "css-grid-template",
  "css-justify-content",
  "css-linear-gradient",
  "css-margin",
  "css-max-height",
  "css-max-width",
  "css-modern-color",
  "css-object-fit",
  "css-opacity",
  "css-padding",
  "css-position",
  "css-rgb",
  "css-rgba",
  "css-transform",
  "css-unit-calc",
  "css-unit-rem",
  "css-unit-vh",
  "css-unit-vw",
  "css-variables",
  "css-visibility",
  "css-width",
  "html-link",
  "html-meta-color-scheme",
  "html-svg",
  "html-video",
  "html-width",
  "image-avif",
  "image-webp",
] as const;

export type FeatureSlug = (typeof FEATURE_SLUGS)[number];

interface Support {
  value: string;
  version: string;
  notes: string[];
}

interface Feature {
  title: string;
  url: string;
  tested: string;
  support: Record<string, Support>;
}

const FEATURES = snapshot.features as Record<string, Feature>;

export const DATA_UPDATED = snapshot.updated;

/** The caniemail page for a feature, cited in the rule table. */
export function featureUrl(slug: FeatureSlug): string {
  return featureOf(slug).url;
}

function featureOf(slug: FeatureSlug): Feature {
  const feature = FEATURES[slug];
  if (!feature) throw new Error(`caniemail snapshot has no feature "${slug}"; refresh it`);
  return feature;
}

/** Always in the same order, so messages do not shuffle between runs. */
export const inOrder = (clients: Set<Client>) =>
  [...new Set(Object.values(CLIENT_OF))].filter((client) => clients.has(client));

/**
 * The clients where a feature does not work. caniemail marks support as yes, no or partial;
 * a partial result counts as working unless one of its notes matches `partial`, which is how
 * a check says which limitation it is about ("negative values are not supported").
 */
export function lacking(slug: FeatureSlug, partial?: RegExp): Client[] {
  const clients = new Set<Client>();
  for (const [platform, support] of Object.entries(featureOf(slug).support)) {
    const client = CLIENT_OF[platform];
    if (!client) continue;
    const broken =
      support.value === "n" ||
      (support.value === "a" &&
        partial !== undefined &&
        support.notes.some((n) => partial.test(n)));
    if (broken) clients.add(client);
  }
  return inOrder(clients);
}

/** The clients where a feature works outright on at least one platform. */
export function supporting(slug: FeatureSlug): Client[] {
  const clients = new Set<Client>();
  for (const [platform, support] of Object.entries(featureOf(slug).support)) {
    const client = CLIENT_OF[platform];
    if (client && support.value === "y") clients.add(client);
  }
  return inOrder(clients);
}

/** "Gmail", "Gmail and classic Outlook", "Gmail, new Outlook and classic Outlook". */
export function listClients(clients: Client[]): string {
  if (clients.length < 2) return clients.join("");
  return `${clients.slice(0, -1).join(", ")} and ${clients.at(-1)}`;
}

/** A defect in a client that gets the full design blocks; one only in classic Outlook warns. */
export function severityFor(clients: Client[]): "fail" | "warn" {
  return clients.some((c) => FULL_SUPPORT.includes(c)) ? "fail" : "warn";
}
