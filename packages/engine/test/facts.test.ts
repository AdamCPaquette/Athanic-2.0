import * as cheerio from "cheerio";
import { describe, expect, it } from "vitest";
import type { AgentResult, AgentTask } from "../src/agent/runner.ts";
import { readProductNames } from "../src/check/fact-names.ts";
import { checkFacts, emailText, type FactClaim } from "../src/check/facts.ts";
import { larkfield } from "./fixtures/larkfield.ts";

const BRIEF = `# Brief — Larkfield winter drop

Lead with the Fen Parka. 25% off with code FROST25 until December 12.
Free shipping on orders over $150.

- Shop the drop: https://www.larkfield.example/collections/winter-drop
- Field notes: https://www.larkfield.example/pages/field-notes
- Also show the Tarn Wool Beanie, colourway Juniper.
`;

const card = (inner: string) => `<table><tr><td class="card">${inner}</td></tr></table>`;

const PARKA = card(`
  <a href="https://www.larkfield.example/products/mens-fen-parka-slate"><img src="parka.jpg" alt="Men's Fen Parka in Slate on a frozen lake"></a>
  <h2>Men's Fen Parka</h2>
  <p><s>$320</s> <b>$240</b></p>
  <a href="https://www.larkfield.example/products/mens-fen-parka-slate">Shop the parka</a>`);

const email = (body: string) => `<html><body>${body}</body></html>`;

const check = (body: string, over: { brief?: string; names?: string[] } = {}) =>
  checkFacts({
    html: email(body),
    catalog: larkfield(),
    brief: over.brief ?? BRIEF,
    names: over.names,
  });

const claim = (claims: FactClaim[], kind: string, text: string) =>
  claims.find((c) => c.kind === kind && c.text === text);

const statuses = (claims: FactClaim[], kind: string) =>
  claims.filter((c) => c.kind === kind).map((c) => `${c.text}: ${c.status}`);

describe("an email whose facts are all true", () => {
  const body = `
    <p>The winter drop is here. Take 25% off with code FROST25 until December 12.</p>
    ${PARKA}
    <p>Free shipping on orders over $150.</p>
    <a href="https://www.larkfield.example/collections/winter-drop">Shop the drop</a>
    <a href="https://www.larkfield.example/">Larkfield</a>
    <a href="https://social.example/larkfield">Follow us</a>
    <a href="{{unsubscribe_url}}">Unsubscribe</a>`;
  const report = check(body);

  it("has nothing to report", () => {
    expect(report.findings).toEqual([]);
    expect(report.claims.every((c) => c.status !== "unverified")).toBe(true);
  });

  it("matches the name, both prices and the product link to the catalogue", () => {
    expect(claim(report.claims, "product", "Men's Fen Parka")?.status).toBe("catalogue");
    expect(claim(report.claims, "price", "$240")).toMatchObject({ status: "catalogue" });
    expect(claim(report.claims, "was-price", "$320")).toMatchObject({ status: "catalogue" });
    expect(statuses(report.claims, "link")).toEqual([
      "https://www.larkfield.example/products/mens-fen-parka-slate: catalogue",
      "https://www.larkfield.example/collections/winter-drop: catalogue",
      "https://www.larkfield.example/: catalogue",
    ]);
  });

  it("matches the offer to the brief", () => {
    expect(statuses(report.claims, "percent-off")).toEqual(["Take 25% off: brief"]);
    expect(claim(report.claims, "code", "FROST25")?.status).toBe("brief");
    expect(claim(report.claims, "date", "December 12")?.status).toBe("brief");
    expect(claim(report.claims, "shipping", "Free shipping on orders over $150")?.status).toBe(
      "brief",
    );
  });

  it("reads the name in an image's alt text and says that is where it was", () => {
    const alt = report.claims.find((c) => c.kind === "product" && c.where.source === "image alt");
    expect(alt).toMatchObject({ text: "Men's Fen Parka", status: "catalogue" });
  });

  it("says where each claim is, as a selector that finds its element", () => {
    const price = claim(report.claims, "price", "$240");
    const $ = cheerio.load(email(body));
    expect($(price?.where.selector ?? "x").text()).toContain("$240");
    expect(price?.where.context).toContain("$320 $240");
  });

  it("counts one address once however many times it is linked", () => {
    expect(
      report.claims.filter((c) => c.kind === "link" && c.text.includes("mens-fen-parka")),
    ).toHaveLength(1);
  });
});

describe("a price", () => {
  it("is a defect when the catalogue lists the product at another price", () => {
    const report = check(PARKA.replace("$240", "$199"));
    expect(claim(report.claims, "price", "$199")).toMatchObject({ status: "unverified" });
    expect(claim(report.claims, "price", "$199")?.conflict).toMatch(
      /Men's Fen Parka at \$240, was \$320/,
    );
    expect(report.findings).toHaveLength(1);
    expect(report.findings[0]).toMatchObject({ rule: "fact-price", severity: "fail" });
    expect(report.findings[0]?.message).toContain('Price "$199" is unverified');
  });

  it("is checked against the product it sits with, not the whole catalogue", () => {
    // $38 is the beanie's price, and no price of the parka it is printed under.
    expect(claim(check(PARKA.replace("$240", "$38")).claims, "price", "$38")?.status).toBe(
      "unverified",
    );
  });

  it("is not passed off as current when it is the earlier price", () => {
    const struck = check(
      card(
        '<a href="https://www.larkfield.example/products/mens-fen-parka-slate">Men\'s Fen Parka</a> <p>$320</p>',
      ),
    );
    expect(claim(struck.claims, "price", "$320")).toMatchObject({ status: "unverified" });
    expect(claim(struck.claims, "price", "$320")?.evidence).toMatch(/earlier price/);
  });

  it("is an earlier price when struck through or introduced as one", () => {
    const styled = check(
      card(
        '<h2>Men\'s Fen Parka</h2><p><span style="text-decoration:line-through">$320</span> $240</p>',
      ),
    );
    expect(statuses(styled.claims, "was-price")).toEqual(["$320: catalogue"]);
    const worded = check(card("<h2>Men's Fen Parka</h2><p>Now $240. Was $320.</p>"));
    expect(statuses(worded.claims, "was-price")).toEqual(["$320: catalogue"]);
  });

  it("may come from the brief, and then says what the catalogue has", () => {
    const report = check(PARKA.replace("$240", "$210"), {
      brief: `${BRIEF}\nFen Parka is $210 this week.`,
    });
    expect(claim(report.claims, "price", "$210")).toMatchObject({ status: "brief" });
    expect(claim(report.claims, "price", "$210")?.conflict).toMatch(
      /catalogue lists Men's Fen Parka at \$240/,
    );
    expect(report.findings).toEqual([]);
  });

  it("is not put to one product when it sits with many", () => {
    const report = check(
      "<p>Heron Trail Boot, Tarn Wool Beanie, Rook Rain Shell and Kestrel Daypack.</p><p>Just $95 right now.</p>",
      { brief: "" },
    );
    expect(claim(report.claims, "price", "$95")).toMatchObject({
      status: "unverified",
      evidence: expect.stringContaining(
        "the price of Kestrel Daypack, but it sits with 4 products",
      ),
    });
  });

  it("is not put to a product named far away in the email", () => {
    const filler = Array.from({ length: 18 }, (_, i) => `<p>Winter note ${i}.</p>`).join("");
    const far = check(`<p>The Kestrel Daypack.</p>${filler}<p>Just $95 right now.</p>`, {
      brief: "",
    });
    expect(claim(far.claims, "price", "$95")?.evidence).toMatch(/no product nearby/);
    const close = check("<p>The Kestrel Daypack.</p><p>Just $95 right now.</p>", { brief: "" });
    expect(claim(close.claims, "price", "$95")?.status).toBe("catalogue");
  });

  it("with no product near it is unverified, not a defect", () => {
    const report = check("<p>Everything from $20.</p>");
    expect(report.findings[0]).toMatchObject({ rule: "fact-price", severity: "warn" });
  });

  it("is read with thousands and cents", () => {
    expect(statuses(check("<p>Sofas from $1,299.50 today.</p>").claims, "price")).toEqual([
      "$1,299.50: unverified",
    ]);
  });

  it("is a saving when it comes off something", () => {
    const report = check(
      card("<h2>Men's Fen Parka</h2><p>Save $80 this week</p><p>Take $15 off</p>"),
    );
    expect(statuses(report.claims, "amount-off")).toEqual(["$80: catalogue", "$15: unverified"]);
  });
});

describe("a discount", () => {
  it("is unverified when neither the brief nor a markdown gives it", () => {
    const report = check("<p>Save 40% this weekend</p>");
    expect(claim(report.claims, "percent-off", "Save 40%")?.status).toBe("unverified");
    expect(report.findings[0]?.rule).toBe("fact-discount");
  });

  it("may be the markdown on the product it sits with", () => {
    const report = check(card("<h2>Men's Fen Parka</h2><p>25% off</p>"), { brief: "Winter." });
    expect(claim(report.claims, "percent-off", "25% off")).toMatchObject({ status: "catalogue" });
  });

  it("is read for every figure in a sentence about discounts", () => {
    const report = check("<p>Members save 25% sitewide and 35% on bundles of 100% wool.</p>");
    expect(statuses(report.claims, "percent-off")).toEqual(["save 25%: brief", "35%: unverified"]);
  });

  it("is not a percentage that describes the product", () => {
    const report = check("<p>100% recycled down. 20% of your warmth is lost at the head.</p>");
    expect(report.claims).toEqual([]);
  });
});

describe("a code, a date and a shipping offer", () => {
  it("flags a code the brief does not give", () => {
    const report = check("<p>Use code SNOWDAY at checkout. Or enter WINTER10 at checkout.</p>");
    expect(statuses(report.claims, "code")).toEqual([
      "SNOWDAY: unverified",
      "WINTER10: unverified",
    ]);
  });

  it("reads a code from a headline in capitals", () => {
    const report = check(
      "<p>PROMO CODE: SNOWDAY</p><p>USE CODE FROST25 AT CHECKOUT. NO CODE NEEDED IN STORE.</p>",
    );
    expect(statuses(report.claims, "code")).toEqual(["SNOWDAY: unverified", "FROST25: brief"]);
  });

  it("reads a code the copy never calls a code", () => {
    const report = check(
      "<p>Pop SNOWDAY in at checkout. Or type GLACIER at the register.</p><p>FROST25 and MVP15 both work.</p>",
    );
    expect(statuses(report.claims, "code")).toEqual([
      "SNOWDAY: unverified",
      "GLACIER: unverified",
      "FROST25: brief",
      "MVP15: unverified",
    ]);
  });

  it("does not take capitals for a code in a line of capitals, or the store's own name", () => {
    expect(check("<p>COMPLETE YOUR ORDER AT CHECKOUT TODAY</p>").claims).toEqual([]);
    expect(check("<p>Your LARKFIELD cart is waiting.</p>").claims).toEqual([]);
  });

  it("does not take the word after 'code' for a code", () => {
    expect(check("<p>Your code is applied at checkout. No code needed.</p>").claims).toEqual([]);
  });

  it("flags a date the brief does not give, however it is written", () => {
    const report = check(
      "<p>Ends Dec. 14th. Order by 12/18 for the holidays. Sale runs 12 December only.</p>",
    );
    expect(statuses(report.claims, "date")).toEqual([
      "Dec. 14th: unverified",
      "12/18: unverified",
      "12 December: brief",
    ]);
  });

  it("reads a day of the month alone as a date beside a deadline", () => {
    const report = check("<p>The waitlist closes on the 18th. Ends on the 12th.</p>");
    expect(statuses(report.claims, "date")).toEqual(["the 18th: unverified", "the 12th: brief"]);
    expect(check("<p>Our 5th anniversary ends the year in style.</p>").claims).toEqual([]);
  });

  it("reads an occasion or 'later this month' as a date", () => {
    const report = check("<p>Order in time for Mother's Day. Back in stock later this month.</p>");
    expect(statuses(report.claims, "date")).toEqual([
      "Mother's Day: unverified",
      "later this month: unverified",
    ]);
    const brief = "Mother’s Day gifting. Restock later this month.";
    const told = check("<p>Order in time for Mother's Day. Back later this month.</p>", { brief });
    expect(told.findings).toEqual([]);
  });

  it("takes a weekday for a deadline only when the copy makes it one", () => {
    expect(statuses(check("<p>Ends Sunday at midnight.</p>").claims, "date")).toEqual([
      "Sunday: unverified",
      "midnight: unverified",
    ]);
    expect(check("<p>Easy to wear from Monday to Sunday, 24/7.</p>").claims).toEqual([]);
  });

  it("flags free shipping at an amount the brief does not give", () => {
    const report = check("<p>Free shipping on orders over $50.</p>");
    expect(claim(report.claims, "shipping", "Free shipping on orders over $50")?.evidence).toMatch(
      /not at this amount/,
    );
    // The amount belongs to the shipping offer; it is not also a price.
    expect(report.claims).toHaveLength(1);
  });

  it("reads the order value that comes before the offer", () => {
    const report = check("<p>Good news: orders over $50 ship free, so stock up.</p>");
    expect(statuses(report.claims, "shipping")).toEqual(["orders over $50 ship free: unverified"]);
    expect(report.claims).toHaveLength(1);
    expect(check("<p>Orders over $150 ship free.</p>").findings).toEqual([]);
  });

  it("does not take a product's price for an order value", () => {
    const report = check(card("<p>The $240 Fen Parka ships free.</p>"));
    expect(claim(report.claims, "price", "$240")?.status).toBe("catalogue");
    expect(claim(report.claims, "shipping", "ships free")?.status).toBe("brief");
  });

  it("checks an order minimum against the brief", () => {
    const report = check(
      "<p>A free tote with orders of $150 or more. Valid on orders over $75.</p>",
    );
    expect(statuses(report.claims, "threshold")).toEqual(["$150: brief", "$75: unverified"]);
  });

  it("takes a price ceiling or a spend for an order minimum, not a product's price", () => {
    const report = check(
      card("<h2>Men's Fen Parka</h2><p>Gifts under $100. Every $50 spent is one entry.</p>"),
    );
    expect(statuses(report.claims, "threshold")).toEqual(["$100: unverified", "$50: unverified"]);
    expect(report.findings.every((f) => f.severity === "warn")).toBe(true);
  });

  it("flags an offer in words that the brief does not make", () => {
    const report = check("<p>Buy one, get one free. Plus a free gift with every order.</p>");
    expect(report.claims.filter((c) => c.kind === "offer").map((c) => c.status)).toEqual([
      "unverified",
      "unverified",
    ]);
  });
});

describe("a promise about returns, a warranty or something free", () => {
  it("is unverified when the brief does not make it", () => {
    const report = check("<p>30-day returns, a 2-year warranty and a free Wren Mitten.</p>");
    expect(statuses(report.claims, "offer")).toEqual([
      "30-day returns: unverified",
      "2-year warranty: unverified",
      "free Wren Mitten: unverified",
    ]);
  });

  it("may be worded differently in the brief", () => {
    const brief = "Footer: 30 day returns | 2 year warranty. Every order gets a Wren Mitten, free.";
    const report = check("<p>30-day returns, a 2-year warranty and a free Wren Mitten.</p>", {
      brief,
    });
    expect(report.findings).toEqual([]);
  });
});

describe("a link", () => {
  it("is unverified when it points at a product the store does not list", () => {
    const report = check('<a href="https://www.larkfield.example/products/fen-parka-pro">Shop</a>');
    expect(report.claims[0]).toMatchObject({
      kind: "link",
      status: "unverified",
      where: { source: "link", context: "Shop" },
    });
    expect(report.findings[0]?.rule).toBe("fact-link");
  });

  it("finds the product under a locale prefix and a query", () => {
    const report = check(
      '<a href="https://larkfield.example/en-us/products/tarn-beanie?variant=2">Beanie</a>',
    );
    expect(report.claims[0]).toMatchObject({ status: "catalogue", evidence: "Tarn Wool Beanie" });
  });

  it("says when the product it points at is sold out", () => {
    const report = check(
      '<a href="https://www.larkfield.example/products/wren-mitten">Mittens</a>',
    );
    expect(report.claims[0]?.evidence).toMatch(/sold out/);
  });

  it("is unverified when it points at a collection the store does not have", () => {
    const report = check(
      '<a href="https://www.larkfield.example/collections/living-room">Shop</a>',
    );
    expect(report.claims[0]?.status).toBe("unverified");
  });

  it("leaves help pages, other sites and template tags to the link check", () => {
    const report = check(`
      <a href="https://www.larkfield.example/pages/returns">Returns</a>
      <a href="https://social.example/larkfield">Follow</a>
      <a href="mailto:hello@larkfield.example">Write</a>
      <a href="{{unsubscribe_url}}">Unsubscribe</a>`);
    expect(report.claims).toEqual([]);
  });
});

describe("a product name", () => {
  it("is recognised with the colour or type the email adds", () => {
    const report = check("<p>The Fen Parka in Moss, and the Heron Trail Boots.</p>", {
      names: ["Fen Parka in Moss", "Heron Trail Boots"],
    });
    expect(statuses(report.claims, "product").sort()).toEqual([
      "Fen Parka: catalogue",
      "Heron Trail Boots: catalogue",
    ]);
  });

  it("is unverified when a reader found it and no source knows it", () => {
    const report = check("<p>Meet the Fen Parka Pro and the Larkfield Glacier Vest.</p>", {
      names: ["Fen Parka Pro", "Larkfield Glacier Vest", "Fen Parka"],
    });
    expect(statuses(report.claims, "product")).toEqual([
      "Fen Parka: catalogue",
      "Fen Parka Pro: unverified",
      "Larkfield Glacier Vest: unverified",
    ]);
    expect(report.findings.map((f) => f.rule)).toEqual(["fact-product", "fact-product"]);
  });

  it("is unverified when it adds words that belong to other products", () => {
    // "Gloves" is what the store calls its mittens, not a kind of parka.
    const report = check(
      "<p>New: the Fen Parka Gloves. And the Fen Parka in slate, a jacket.</p>",
      {
        names: ["Fen Parka Gloves", "Fen Parka in slate"],
      },
    );
    expect(statuses(report.claims, "product")).toEqual([
      "Fen Parka: catalogue",
      "Fen Parka: catalogue",
      "Fen Parka Gloves: unverified",
    ]);
  });

  it("may come from the brief, worded differently", () => {
    const report = check("<p>The Tarn Wool Beanie in Juniper.</p>", {
      names: ["Tarn Wool Beanie in Juniper"],
    });
    expect(claim(report.claims, "product", "Tarn Wool Beanie in Juniper")?.status).toBe("brief");
  });

  it("is recognised when the email shortens it", () => {
    const report = check("<p>Pull on the Trail Boot.</p>", { names: ["Trail Boot"] });
    expect(claim(report.claims, "product", "Trail Boot")).toMatchObject({
      status: "catalogue",
      evidence: "short for Heron Trail Boot",
    });
  });

  it("is recognised with the brand's own name in front of it", () => {
    const report = check("<p>The Larkfield Fen Parka.</p>", {
      brief: "",
      names: ["Larkfield Fen Parka"],
    });
    expect(statuses(report.claims, "product")).toEqual(["Fen Parka: catalogue"]);
  });

  it("may be the name of a collection in the store", () => {
    const report = check("<p>Shop The Winter Drop.</p>", { brief: "", names: ["The Winter Drop"] });
    expect(claim(report.claims, "product", "The Winter Drop")).toMatchObject({
      status: "catalogue",
      evidence: "a collection in the store",
    });
  });

  it("is ignored when the reader named something the email does not say", () => {
    expect(check("<p>Winter is here.</p>", { names: ["Summit Jacket"] }).claims).toEqual([]);
  });

  it("is not a one-word name when the word is used as a word", () => {
    const catalog = larkfield([{ handle: "drift", title: "Drift", type: "Scarves", price: 30 }]);
    const report = checkFacts({
      html: email("<p>Snow will drift. Wrap up in Drift.</p>"),
      catalog,
      brief: "",
    });
    expect(report.claims.filter((c) => c.kind === "product")).toHaveLength(1);
  });
});

describe("words that are part of a picture", () => {
  const body = '<img src="images/hero.jpg" alt="A parka on a frozen lake">';

  it("are out of reach of the HTML", () => {
    expect(check(body).claims).toEqual([]);
  });

  it("are checked like any other words once someone has transcribed them", () => {
    const report = checkFacts({
      html: email(body),
      catalog: larkfield(),
      brief: BRIEF,
      lettering: [{ src: "images/hero.jpg", lines: ["40% OFF EVERYTHING", "Code FROST25"] }],
    });
    expect(report.claims.map((c) => `${c.kind} ${c.status} ${c.where.source}`)).toEqual([
      "percent-off unverified image lettering",
      "code brief image lettering",
    ]);
    expect(report.claims[0]?.where.selector).toBe("body > img");
  });
});

describe("reading an email's text", () => {
  it("keeps each block's words together and apart from its neighbours", () => {
    const text = emailText(
      email(
        '<table><tr><td>Now <b>$240</b><br>today</td><td><p>Shop</p></td></tr></table><img alt="A parka"><div style="display:none">Preview&#8204; text</div>',
      ),
    );
    expect(text).toEqual(["Now $240 today", "Shop", "A parka", "Preview text"]);
  });

  it("asks a model for the names and keeps each once", async () => {
    const tasks: AgentTask[] = [];
    const runner = async (task: AgentTask): Promise<AgentResult> => {
      tasks.push(task);
      return {
        text: "",
        structured: { names: ["Fen Parka", " Fen Parka ", ""] },
        seatUsd: 0,
        durationMs: 1,
        turns: 1,
        outputTokens: 1,
        denied: [],
      };
    };
    const read = await readProductNames({ html: email(PARKA), label: "facts:test", runner });
    expect(read.names).toEqual(["Fen Parka"]);
    expect(tasks[0]?.prompt).toContain("- Men's Fen Parka in Slate on a frozen lake");
    // The reader is never shown the catalogue: it lists what it reads, it does not vouch.
    expect(tasks[0]?.prompt).not.toContain("Heron");
    expect(tasks[0]).toMatchObject({ fileTools: [] });
  });
});
