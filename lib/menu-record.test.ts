import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { DEMO_RESTAURANT_ID, DEMO_RESTAURANT_SLUG } from "./demo-restaurant";
import {
  menuToPayload,
  parseStoredMenu,
  readRestaurantRow,
  rowsToMenu,
  type CategoryRow,
  type ItemRow,
  type RestaurantRow,
} from "./menu-record";
import { publicDbMessage } from "./supabase/errors";
import { createSeedMenu, sampleMenuFor, seedMenuContent } from "./seed";
import type { Restaurant } from "./types";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("stored menus", () => {
  it("fills the demo identity when an older file has no id", () => {
    const seed = createSeedMenu();
    const legacy = {
      restaurant: {
        name: seed.restaurant.name,
        tagline: seed.restaurant.tagline,
        neighborhood: seed.restaurant.neighborhood,
        hours: seed.restaurant.hours,
      },
      categories: seed.categories,
      items: seed.items,
      revision: seed.revision,
      updatedAt: seed.updatedAt,
    };

    const menu = parseStoredMenu(legacy);
    assert.equal(menu.restaurant.id, DEMO_RESTAURANT_ID);
    assert.equal(menu.restaurant.slug, DEMO_RESTAURANT_SLUG);
    assert.equal(menu.items.some((item) => item.id === "item-burger"), true);
  });

  it("rejects a file that is missing dishes", () => {
    assert.throws(() => parseStoredMenu({ restaurant: { name: "X" } }), /missing required fields/);
  });
});

describe("supabase rows", () => {
  it("round-trips a menu, including a hidden dish", () => {
    const restaurant: RestaurantRow = {
      id: "11111111-1111-1111-1111-111111111111",
      slug: "ada-cafe",
      name: "Ada Cafe",
      tagline: "Coffee",
      neighborhood: "Alberta",
      hours: "8–2",
      revision: 4,
      updated_at: "2026-02-01T00:00:00.000Z",
    };
    const categories: CategoryRow[] = [
      {
        id: "cat-1",
        restaurant_id: restaurant.id,
        name: "Cups",
        description: "",
        hidden: false,
        sort_order: 0,
      },
    ];
    const items: ItemRow[] = [
      {
        id: "item-1",
        restaurant_id: restaurant.id,
        category_id: "cat-1",
        name: "Drip",
        description: "Daily",
        price_cents: 300,
        available: true,
        hidden: false,
        sort_order: 0,
      },
      {
        id: "item-2",
        restaurant_id: restaurant.id,
        category_id: "cat-1",
        name: "Staff coffee",
        description: "",
        price_cents: 0,
        available: true,
        hidden: true,
        sort_order: 1,
      },
    ];

    const menu = rowsToMenu(restaurant, categories, items);
    assert.equal(menu.revision, 4);
    assert.equal(menu.items.find((item) => item.id === "item-2")?.hidden, true);
    assert.deepEqual(menuToPayload(menu).items.map((item) => item.id), ["item-1", "item-2"]);
    assert.equal(readRestaurantRow({ ...restaurant, revision: 1.5 }), null);
  });
});

describe("new restaurants", () => {
  it("gives each restaurant its own dish ids and keeps the sample sold-out dish", () => {
    const first = seedMenuContent();
    const second = seedMenuContent();
    const firstIds = new Set(first.categories.map((category) => category.id));
    assert.equal(first.categories.length, createSeedMenu().categories.length);
    assert.equal([...firstIds].some((id) => second.categories.some((category) => category.id === id)), false);

    for (const item of first.items) {
      assert.equal(firstIds.has(item.categoryId), true);
    }

    const steelhead = first.items.find((item) => item.name === "Steelhead");
    const family = first.items.find((item) => item.name === "Family meal plate");
    assert.equal(steelhead?.available, false);
    assert.equal(family?.hidden, true);

    const restaurant: Restaurant = {
      id: "22222222-2222-2222-2222-222222222222",
      slug: "ada-cafe",
      name: "Ada Cafe",
      tagline: "Coffee",
      neighborhood: "",
      hours: "",
    };
    const reset = sampleMenuFor(restaurant);
    assert.equal(reset.restaurant.slug, "ada-cafe");
    assert.equal(reset.items.some((item) => item.id === "item-burger"), false);
    assert.equal(sampleMenuFor(createSeedMenu().restaurant).items.some((item) => item.id === "item-burger"), true);
  });
});

describe("migration", () => {
  const sql = readFileSync(
    path.join(root, "supabase/migrations/20261208120000_restaurants_and_menus.sql"),
    "utf8",
  );

  it("turns on row level security and keeps writes behind owner checks", () => {
    for (const table of ["restaurants", "restaurant_members", "menu_categories", "menu_items"]) {
      assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security`));
    }
    assert.match(sql, /function public\.is_restaurant_member/);
    assert.match(sql, /function public\.create_restaurant/);
    assert.match(sql, /function public\.save_menu/);
    assert.match(sql, /security definer/i);
    assert.match(sql, /auth\.uid\(\)/);
    assert.doesNotMatch(sql, /grant insert/i);
    assert.doesNotMatch(sql, /grant update/i);
    assert.doesNotMatch(sql, /grant delete/i);
    assert.doesNotMatch(sql, /service_role/i);
  });
});

describe("database errors", () => {
  it("shows known owner-facing sentences and hides the rest", () => {
    assert.equal(
      publicDbMessage({ message: "The menu changed. Reload and try again." }, "fallback"),
      "The menu changed. Reload and try again.",
    );
    assert.equal(
      publicDbMessage({ message: "duplicate key value violates unique constraint" }, "fallback"),
      "fallback",
    );
  });
});
