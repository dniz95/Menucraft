import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { safeNextPath } from "./safe-next";
import { cleanRestaurantName, slugifyRestaurantName } from "./slug";

describe("restaurant names", () => {
  it("slugifies the same way the database does for plain names", () => {
    assert.equal(slugifyRestaurantName("Juniper & Rye"), "juniper-rye");
    assert.equal(slugifyRestaurantName("  Taco Truck  "), "taco-truck");
    assert.equal(slugifyRestaurantName("!!!"), "restaurant");
    assert.equal(slugifyRestaurantName("A"), "a");
  });

  it("rejects a blank or oversized restaurant name", () => {
    assert.equal(cleanRestaurantName("  Ada's   Cafe "), "Ada's Cafe");
    assert.equal(cleanRestaurantName("   "), null);
    assert.equal(cleanRestaurantName("a".repeat(80)), "a".repeat(80));
    assert.equal(cleanRestaurantName("a".repeat(81)), null);
  });

  it("keeps post-login redirects on this site", () => {
    assert.equal(safeNextPath("/dashboard"), "/dashboard");
    assert.equal(safeNextPath("/menu/juniper-and-rye"), "/menu/juniper-and-rye");
    assert.equal(safeNextPath("https://evil.example"), "/dashboard");
    assert.equal(safeNextPath("//evil.example"), "/dashboard");
    assert.equal(safeNextPath(""), "/dashboard");
    assert.equal(safeNextPath("/dashboard?next=1"), "/dashboard?next=1");
  });
});
