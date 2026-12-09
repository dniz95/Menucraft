import { DEMO_RESTAURANT_ID, DEMO_RESTAURANT_SLUG } from "./demo-restaurant";
import type { Menu, MenuCategory, MenuItem } from "./types";

export type MenuPayload = {
  name: string;
  tagline: string;
  neighborhood: string;
  hours: string;
  categories: Array<{
    id: string;
    name: string;
    description: string;
    hidden: boolean;
    sortOrder: number;
  }>;
  items: Array<{
    id: string;
    categoryId: string;
    name: string;
    description: string;
    priceCents: number;
    available: boolean;
    hidden: boolean;
    sortOrder: number;
  }>;
};

export type RestaurantRow = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  neighborhood: string;
  hours: string;
  revision: number;
  updated_at: string;
};

export type CategoryRow = {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  hidden: boolean;
  sort_order: number;
};

export type ItemRow = {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string;
  price_cents: number;
  available: boolean;
  hidden: boolean;
  sort_order: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCategory(value: unknown): value is MenuCategory {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.hidden === "boolean" &&
    typeof value.sortOrder === "number"
  );
}

function isItem(value: unknown): value is MenuItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.categoryId === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.priceCents === "number" &&
    typeof value.available === "boolean" &&
    typeof value.hidden === "boolean" &&
    typeof value.sortOrder === "number"
  );
}

/** Reads a JSON file. Older files have no id or slug; those become the demo restaurant. */
export function parseStoredMenu(value: unknown): Menu {
  if (!isRecord(value) || !isRecord(value.restaurant)) {
    throw new Error("The menu file is missing required fields.");
  }

  const restaurant = value.restaurant;
  const id = typeof restaurant.id === "string" && restaurant.id.trim() ? restaurant.id.trim() : "";
  const slug = typeof restaurant.slug === "string" && restaurant.slug.trim() ? restaurant.slug.trim() : "";
  const shapeOk =
    typeof restaurant.name === "string" &&
    typeof restaurant.tagline === "string" &&
    typeof restaurant.neighborhood === "string" &&
    typeof restaurant.hours === "string" &&
    (restaurant.id === undefined || typeof restaurant.id === "string") &&
    (restaurant.slug === undefined || typeof restaurant.slug === "string") &&
    Array.isArray(value.categories) &&
    value.categories.every(isCategory) &&
    Array.isArray(value.items) &&
    value.items.every(isItem) &&
    typeof value.revision === "number" &&
    typeof value.updatedAt === "string";

  if (!shapeOk) throw new Error("The menu file is missing required fields.");

  return {
    restaurant: {
      id: id || DEMO_RESTAURANT_ID,
      slug: slug || DEMO_RESTAURANT_SLUG,
      name: restaurant.name as string,
      tagline: restaurant.tagline as string,
      neighborhood: restaurant.neighborhood as string,
      hours: restaurant.hours as string,
    },
    categories: (value.categories as MenuCategory[]).map((category) => ({ ...category })),
    items: (value.items as MenuItem[]).map((item) => ({ ...item })),
    revision: value.revision as number,
    updatedAt: value.updatedAt as string,
  };
}

export function menuToPayload(menu: Menu): MenuPayload {
  return {
    name: menu.restaurant.name,
    tagline: menu.restaurant.tagline,
    neighborhood: menu.restaurant.neighborhood,
    hours: menu.restaurant.hours,
    categories: menu.categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      hidden: category.hidden,
      sortOrder: category.sortOrder,
    })),
    items: menu.items.map((item) => ({
      id: item.id,
      categoryId: item.categoryId,
      name: item.name,
      description: item.description,
      priceCents: item.priceCents,
      available: item.available,
      hidden: item.hidden,
      sortOrder: item.sortOrder,
    })),
  };
}

function isFiniteInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

export function readRestaurantRow(value: unknown): RestaurantRow | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    typeof value.slug !== "string" ||
    typeof value.name !== "string" ||
    typeof value.tagline !== "string" ||
    typeof value.neighborhood !== "string" ||
    typeof value.hours !== "string" ||
    !isFiniteInteger(value.revision) ||
    typeof value.updated_at !== "string"
  ) {
    return null;
  }
  return {
    id: value.id,
    slug: value.slug,
    name: value.name,
    tagline: value.tagline,
    neighborhood: value.neighborhood,
    hours: value.hours,
    revision: value.revision,
    updated_at: value.updated_at,
  };
}

export function readCategoryRow(value: unknown): CategoryRow | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    typeof value.restaurant_id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.description !== "string" ||
    typeof value.hidden !== "boolean" ||
    !isFiniteInteger(value.sort_order)
  ) {
    return null;
  }
  return {
    id: value.id,
    restaurant_id: value.restaurant_id,
    name: value.name,
    description: value.description,
    hidden: value.hidden,
    sort_order: value.sort_order,
  };
}

export function readItemRow(value: unknown): ItemRow | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    typeof value.restaurant_id !== "string" ||
    typeof value.category_id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.description !== "string" ||
    !isFiniteInteger(value.price_cents) ||
    typeof value.available !== "boolean" ||
    typeof value.hidden !== "boolean" ||
    !isFiniteInteger(value.sort_order)
  ) {
    return null;
  }
  return {
    id: value.id,
    restaurant_id: value.restaurant_id,
    category_id: value.category_id,
    name: value.name,
    description: value.description,
    price_cents: value.price_cents,
    available: value.available,
    hidden: value.hidden,
    sort_order: value.sort_order,
  };
}

export function rowsToMenu(
  restaurant: RestaurantRow,
  categories: CategoryRow[],
  items: ItemRow[],
): Menu {
  return {
    restaurant: {
      id: restaurant.id,
      slug: restaurant.slug,
      name: restaurant.name,
      tagline: restaurant.tagline,
      neighborhood: restaurant.neighborhood,
      hours: restaurant.hours,
    },
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      hidden: category.hidden,
      sortOrder: category.sort_order,
    })),
    items: items.map((item) => ({
      id: item.id,
      categoryId: item.category_id,
      name: item.name,
      description: item.description,
      priceCents: item.price_cents,
      available: item.available,
      hidden: item.hidden,
      sortOrder: item.sort_order,
    })),
    revision: restaurant.revision,
    updatedAt: restaurant.updated_at,
  };
}
