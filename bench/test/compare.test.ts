import { describe, expect, it } from "vitest";
import { balancedOrders } from "../src/compare.ts";

describe("balancedOrders", () => {
  it("puts every arm in every position once when cases equal arms", () => {
    const arms = ["a", "b", "c", "d", "e", "f"];
    const orders = balancedOrders(arms, 6, "seed");
    for (let position = 0; position < arms.length; position++) {
      expect(orders.map((o) => o[position]).sort()).toEqual(arms);
    }
    for (const order of orders) expect([...order].sort()).toEqual(arms);
  });

  it("keeps positions within one of each other when cases outnumber arms", () => {
    const orders = balancedOrders(["a", "b", "c"], 8, "seed");
    for (const arm of ["a", "b", "c"]) {
      const firsts = orders.filter((o) => o[0] === arm).length;
      expect(firsts === 2 || firsts === 3).toBe(true);
    }
  });

  it("gives the same orders for the same name", () => {
    expect(balancedOrders(["a", "b", "c"], 4, "x")).toEqual(
      balancedOrders(["a", "b", "c"], 4, "x"),
    );
  });
});
