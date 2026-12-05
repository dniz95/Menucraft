import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { changedItemIds } from "./public-diff";
import {
  addCategory,
  createItem,
  deleteCategory,
  reorderItems,
  updateItem,
} from "./menu-edits";
import { centsToDollarInput, dollarsToCents } from "./money";
import { toPublicMenu } from "./public-menu";
import { createSeedMenu } from "./seed";

describe("money", () => {
  it("parses dollar inputs into cents", () => {
    assert.equal(dollarsToCents("14"), 1400);
    assert.equal(dollarsToCents("14.5"), 1450);
    assert.equal(dollarsToCents("14.50"), 1450);
    assert.equal(dollarsToCents("0.01"), 1);
    assert.equal(dollarsToCents(""), null);
    assert.equal(dollarsToCents("14.555"), null);
    assert.equal(dollarsToCents("-1"), null);
    assert.equal(centsToDollarInput(800), "8.00");
    assert.equal(centsToDollarInput(0), "0.00");
  });
});

describe("public menu", () => {
  it("keeps sold-out dishes and drops hidden ones", () => {
    const menu = toPublicMenu(createSeedMenu());
    const hearth = menu.categories.find((category) => category.id === "cat-hearth");
    assert.ok(hearth);
    assert.equal(
      hearth.items.some((item) => item.id === "item-family"),
      false,
    );
    const steelhead = hearth.items.find((item) => item.id === "item-steelhead");
    assert.equal(steelhead?.available, false);
    assert.equal(menu.restaurant.name, "Juniper & Rye");
  });

  it("reports which guest-facing dishes changed", () => {
    const seed = createSeedMenu();
    const previous = toPublicMenu(seed);
    const priced = updateItem(seed, "item-burger", {
      categoryId: "cat-hearth",
      name: "Dry-aged burger",
      description: "Clothbound cheddar, onion cooked down to jam, and fries.",
      priceCents: 2500,
      available: true,
      hidden: false,
    });
    assert.equal(priced.ok, true);
    if (!priced.ok) return;
    assert.deepEqual(changedItemIds(previous, toPublicMenu(priced.menu)), ["item-burger"]);
  });
});

describe("menu edits", () => {
  it("rejects a duplicate category and a bad reorder", () => {
    const seed = createSeedMenu();
    const duplicate = addCategory(seed, "to start");
    assert.equal(duplicate.ok, false);

    const missing = reorderItems(seed, "cat-start", ["item-olives"]);
    assert.equal(missing.ok, false);
  });

  it("moves a dish to the end of another category", () => {
    const seed = createSeedMenu();
    const moved = updateItem(seed, "item-olives", {
      categoryId: "cat-sides",
      name: "Marinated olives",
      description: "Castelvetrano olives, orange peel, and a warm chili.",
      priceCents: 800,
      available: true,
      hidden: false,
    });
    assert.equal(moved.ok, true);
    if (!moved.ok) return;
    const sides = moved.menu.items
      .filter((item) => item.categoryId === "cat-sides")
      .sort((a, b) => a.sortOrder - b.sortOrder);
    assert.equal(sides.at(-1)?.id, "item-olives");
  });

  it("removes a category and its dishes", () => {
    const removed = deleteCategory(createSeedMenu(), "cat-drinks");
    assert.equal(removed.ok, true);
    if (!removed.ok) return;
    assert.equal(
      removed.menu.items.some((item) => item.categoryId === "cat-drinks"),
      false,
    );
    assert.equal(toPublicMenu(removed.menu).categories.some((category) => category.id === "cat-drinks"), false);
  });

  it("creates a dish on the public menu", () => {
    const created = createItem(createSeedMenu(), {
      categoryId: "cat-sweet",
      name: "Affogato",
      description: "Ice cream, hot espresso.",
      priceCents: 900,
      available: true,
      hidden: false,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    const sweet = toPublicMenu(created.menu).categories.find((category) => category.id === "cat-sweet");
    assert.equal(sweet?.items.some((item) => item.name === "Affogato"), true);
  });
});
