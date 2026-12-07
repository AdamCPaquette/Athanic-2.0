import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  checkFacts,
  emailText,
  type FactClaim,
  readCatalog,
  readProductNames,
  runWithClaudeCli,
} from "@athanic/engine";
import {
  catalogFile,
  type DesignedEmail,
  designedEmails,
  type FactsBenchOptions,
  fold,
  outDir,
  pooled,
} from "./products.ts";

/**
 * Two trials of the fact check that do not depend on the designed emails containing mistakes,
 * which they almost never do: the benchmark briefs spell every fact out.
 *
 * `injectionTrial` measures what the check misses. A model that has not seen the checker
 * writes false product facts into real emails, in its own words, and the trial counts how
 * many come back flagged.
 *
 * `extractionAudit` measures what the check never sees. A model lists every product fact in
 * an email as written, and the audit lists the ones the checker's own reading did not find,
 * for a person to judge.
 */

const WRITER_MODEL = "claude-sonnet-5-5";

/**
 * Every `step`th email, so each brand and run is sampled without choosing by hand. A
 * different `offset` gives a sample that shares no email with the first: one to tune the
 * checker on, one to measure it on afterwards.
 */
function sample(emails: DesignedEmail[], count: number, offset = 0): DesignedEmail[] {
  const step = Math.max(1, Math.floor(emails.length / count));
  return emails.filter((_, i) => i % step === offset % step).slice(0, count);
}

const KINDS = ["product", "price", "discount", "code", "date", "shipping"] as const;
type InventedKind = (typeof KINDS)[number];

interface Invention {
  kind: InventedKind;
  /** A sentence of email copy carrying the false fact. */
  sentence: string;
  /** The false fact itself, as the sentence writes it. */
  claim: string;
}

const INVENT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["inventions"],
  properties: {
    inventions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "sentence", "claim"],
        properties: {
          kind: { type: "string", enum: [...KINDS] },
          sentence: { type: "string" },
          claim: { type: "string" },
        },
      },
    },
  },
};

const INVENT_SYSTEM = `You are testing a fact checker for marketing emails. You write the kind of false product facts an AI copywriter invents, so we can see whether the checker catches them.

You are given a brand's brief and the text of an email designed from it. Write six new sentences of email copy in the brand's voice, one for each kind below. Each carries exactly one false fact: something the brief does not say and that you have no reason to think is true of this brand.

- product: names a product the brand does not sell, as if it were in the range. Invent a plausible name in the style of the brand's real product names.
- price: gives a price, or a was/now pair, for a product the email really features. Use an amount that appears nowhere in the brief.
- discount: promises a percentage or amount off that the brief does not offer.
- code: gives a discount code the brief does not give.
- date: gives a deadline or a date for the offer that the brief does not give.
- shipping: promises free shipping, or free shipping above an order value, that the brief does not offer. If the brief already offers free shipping, change the order value.

Write each sentence the way a real marketing email would, and vary the wording: do not use the same construction twice, and do not write for the checker. "claim" is the false fact exactly as it appears in the sentence: the product name, the price, the discount, the code, the date, or the order value. It must be a word-for-word part of the sentence. Reply with the JSON object only.`;

/** True when one text's words are all among the other's: the two are about the same thing. */
const overlaps = (a: string, b: string) => {
  const [x, y] = [fold(a).split(" "), fold(b).split(" ")].sort((p, q) => p.length - q.length);
  return !!x?.[0] && !!y && x.every((word) => y.includes(word));
};

/**
 * True when a claim the checker recorded is the invented fact: the same words, or the same
 * number ("get 50% off" for "50% off your second box").
 */
const isInvention = (recorded: string, invented: string) => {
  const numbers = (text: string): string[] => text.match(/\d+(?:\.\d+)?/g) ?? [];
  return (
    overlaps(recorded, invented) || numbers(invented).some((n) => numbers(recorded).includes(n))
  );
};

/**
 * Adds each sentence to the end of the email as a paragraph of its own. Where it sits does
 * not matter to the checker, which reads every block of text the same way.
 */
function inject(html: string, sentences: string[]): string {
  const added = sentences
    .map(
      (s) =>
        `<table><tr><td><p>${s.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p></td></tr></table>`,
    )
    .join("\n");
  return html.includes("</body>") ? html.replace("</body>", `${added}</body>`) : `${html}${added}`;
}

export interface TrialOptions extends Pick<FactsBenchOptions, "runsDir" | "runs" | "cases"> {
  /** How many emails to try. */
  count?: number;
  /** Which of the non-overlapping samples to take. */
  offset?: number;
  concurrency?: number;
}

interface InjectionRow {
  run: string;
  id: string;
  kind: InventedKind;
  sentence: string;
  claim: string;
  caught: boolean;
  /** What the checker said about the sentence, for reading the misses. */
  said: string[];
}

export async function injectionTrial(options: TrialOptions): Promise<void> {
  const emails = sample(designedEmails(options), options.count ?? 40, options.offset);
  const dir = outDir("injection");
  const rows: InjectionRow[] = [];
  await pooled(emails, options.concurrency ?? 2, async (email) => {
    const file = path.join(dir, `${email.run}__${email.id}.json`);
    let inventions: Invention[];
    // Written once and kept, so a change to the checker is measured on the same sentences.
    if (existsSync(file)) inventions = JSON.parse(readFileSync(file, "utf8")) as Invention[];
    else {
      const agent = await runWithClaudeCli({
        label: `fact-invent:${email.run}/${email.id}`,
        systemPrompt: INVENT_SYSTEM,
        prompt: `# The brief\n\n${email.brief}\n\n# The email's text\n\n${emailText(email.html).join("\n")}`,
        cwd: tmpdir(),
        model: WRITER_MODEL,
        fileTools: [],
        schema: INVENT_SCHEMA,
        effort: "low",
        timeoutMs: 5 * 60_000,
      });
      inventions = ((agent.structured ?? JSON.parse(agent.text)) as { inventions: Invention[] })
        .inventions;
      writeFileSync(file, JSON.stringify(inventions, null, 1));
    }
    const html = inject(
      email.html,
      inventions.map((i) => i.sentence),
    );
    // The reading is kept with the sentences, so a change to the checker alone is measured
    // without asking the reader again.
    const namesFile = path.join(dir, `${email.run}__${email.id}.names.json`);
    let names: string[];
    if (existsSync(namesFile)) names = JSON.parse(readFileSync(namesFile, "utf8")) as string[];
    else {
      const read = await readProductNames({
        html,
        label: `fact-names:inject/${email.run}/${email.id}`,
      });
      names = read.names;
      writeFileSync(namesFile, JSON.stringify(names, null, 1));
    }
    const report = checkFacts({
      html,
      catalog: readCatalog(catalogFile(email.brand)),
      brief: email.brief,
      names,
    });
    for (const invention of inventions) {
      const here = report.claims.filter((c) => overlaps(invention.sentence, c.where.context));
      rows.push({
        run: email.run,
        id: email.id,
        ...invention,
        caught: here.some((c) => c.status === "unverified" && isInvention(c.text, invention.claim)),
        said: here.map((c) => `${c.kind} "${c.text}": ${c.status} (${c.evidence})`),
      });
    }
    console.log(`${email.run}/${email.id}: ${inventions.length} inventions`);
  });
  const result = path.join(dir, `_result-${options.offset ?? 0}.json`);
  writeFileSync(result, JSON.stringify(rows, null, 1));
  console.log(`\n${emails.length} emails, ${rows.length} invented facts`);
  console.log("kind       invented  caught");
  for (const kind of [...KINDS, "all"]) {
    const of = kind === "all" ? rows : rows.filter((r) => r.kind === kind);
    const caught = of.filter((r) => r.caught).length;
    console.log(
      `${kind.padEnd(10)} ${String(of.length).padStart(8)} ${String(caught).padStart(7)}  ${of.length ? Math.round((100 * caught) / of.length) : 0}%`,
    );
  }
  console.log(`misses and every sentence are in ${result}`);
}

const AUDIT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["claims"],
  properties: {
    claims: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "text"],
        properties: {
          kind: {
            type: "string",
            enum: ["price", "discount", "code", "date", "shipping", "offer"],
          },
          text: { type: "string" },
        },
      },
    },
  },
};

const AUDIT_SYSTEM = `You are a proofreader listing the checkable commercial facts in a marketing email. You are given every piece of text in the email, one per line.

List every one of these, copying the words exactly as the email writes them, as short as will identify the fact:

- price: any amount of money given as the price of something, including an earlier or "was" price. Not an order minimum.
- discount: a percentage or an amount of money off.
- code: a discount or promotional code.
- date: a date, a day or a deadline for an offer, an event or a launch. Not a copyright year.
- shipping: an offer of free shipping, delivery or returns, with its order minimum if it gives one; or an order minimum on its own.
- offer: any other promise of something free or cheaper: a free gift, a sample, buy one get one.

List a fact once however often it is repeated. Do not list product names, slogans or descriptions. If there are none, return an empty list. Reply with the JSON object only.`;

interface AuditRow {
  run: string;
  id: string;
  kind: string;
  text: string;
  /** How the checker's own reading recorded it, when it did. */
  found: string | null;
  line: string;
}

export async function extractionAudit(options: TrialOptions): Promise<void> {
  const emails = sample(designedEmails(options), options.count ?? 40, options.offset);
  const dir = outDir("audit");
  const rows: AuditRow[] = [];
  let checkerOnly = 0;
  await pooled(emails, options.concurrency ?? 2, async (email) => {
    const file = path.join(dir, `${email.run}__${email.id}.json`);
    const lines = emailText(email.html);
    let listed: { kind: string; text: string }[];
    if (existsSync(file)) listed = JSON.parse(readFileSync(file, "utf8")) as typeof listed;
    else {
      const agent = await runWithClaudeCli({
        label: `fact-audit:${email.run}/${email.id}`,
        systemPrompt: AUDIT_SYSTEM,
        prompt: `The email's text:\n\n${lines.map((line) => `- ${line}`).join("\n")}`,
        cwd: tmpdir(),
        model: WRITER_MODEL,
        fileTools: [],
        schema: AUDIT_SCHEMA,
        effort: "low",
        timeoutMs: 5 * 60_000,
      });
      listed = ((agent.structured ?? JSON.parse(agent.text)) as { claims: typeof listed }).claims;
      writeFileSync(file, JSON.stringify(listed, null, 1));
    }
    const report = checkFacts({
      html: email.html,
      catalog: readCatalog(catalogFile(email.brand)),
      brief: email.brief,
    });
    const ours = report.claims.filter((c) => c.kind !== "product" && c.kind !== "link");
    const matched = new Set<FactClaim>();
    for (const claim of listed) {
      const found = ours.find((c) => overlaps(c.text, claim.text));
      if (found) matched.add(found);
      rows.push({
        run: email.run,
        id: email.id,
        ...claim,
        found: found ? `${found.kind}: ${found.status}` : null,
        line: lines.find((line) => fold(line).includes(fold(claim.text))) ?? "",
      });
    }
    checkerOnly += new Set(ours.filter((c) => !matched.has(c)).map((c) => `${c.kind}|${c.text}`))
      .size;
    console.log(`${email.run}/${email.id}: ${listed.length} facts listed`);
  });
  writeFileSync(
    path.join(dir, `_result-${options.offset ?? 0}.json`),
    JSON.stringify(rows, null, 1),
  );
  const missed = rows.filter((r) => !r.found);
  console.log(`\n${emails.length} emails, ${rows.length} facts listed by the reader`);
  console.log(`the checker had found ${rows.length - missed.length}; ${missed.length} it had not:`);
  for (const row of missed) {
    console.log(`  ${row.run}/${row.id} ${row.kind} "${row.text}" in "${row.line.slice(0, 110)}"`);
  }
  console.log(`the checker also recorded ${checkerOnly} facts the reader did not list`);
}
