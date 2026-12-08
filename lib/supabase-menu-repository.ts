import "server-only";

import { cookies } from "next/headers";

import { publishMenu } from "./live-bus";
import {
  menuToPayload,
  readCategoryRow,
  readItemRow,
  readRestaurantRow,
  rowsToMenu,
  type CategoryRow,
  type ItemRow,
  type RestaurantRow,
} from "./menu-record";
import type {
  CreateRestaurantResult,
  MenuRepository,
  PublicRestaurant,
  RestaurantSummary,
} from "./menu-repository";
import { RESTAURANT_COOKIE } from "./restaurant-cookie";
import { seedMenuContent } from "./seed";
import { cleanRestaurantName } from "./slug";
import { createClient } from "./supabase/server";
import {
  SUPABASE_SETUP_MESSAGE,
  isMissingSchemaError,
  publicDbMessage,
} from "./supabase/errors";
import type { Menu } from "./types";

const SAVE_FALLBACK = "The menu could not be saved. Try again.";
const CREATE_FALLBACK = "The restaurant could not be created. Try again.";

type PostgrestLike = { message?: string; code?: string };

function setupOrThrow(error: PostgrestLike): void {
  if (isMissingSchemaError(error)) throw new Error(SUPABASE_SETUP_MESSAGE);
}

function mapRows<T>(rows: unknown, read: (value: unknown) => T | null, label: string): T[] {
  if (!Array.isArray(rows)) throw new Error(`The ${label} could not be read.`);
  return rows.map((row) => {
    const parsed = read(row);
    if (!parsed) throw new Error(`The ${label} could not be read.`);
    return parsed;
  });
}

function readCreated(value: unknown): RestaurantSummary | null {
  if (typeof value !== "object" || value === null) return null;
  const row = value as Record<string, unknown>;
  if (typeof row.id !== "string" || typeof row.slug !== "string" || typeof row.name !== "string") {
    return null;
  }
  return { id: row.id, name: row.name, slug: row.slug };
}

const STARTER_PROFILE = {
  tagline: "A short menu, updated live.",
  neighborhood: "",
  hours: "",
};

export function createSupabaseMenuRepository(): MenuRepository {
  return {
    kind: "supabase",

    async listRestaurants() {
      const supabase = await createClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) return [];

      const { data: memberships, error: memberError } = await supabase
        .from("restaurant_members")
        .select("restaurant_id")
        .eq("user_id", userData.user.id);
      if (memberError) {
        setupOrThrow(memberError);
        throw new Error("The restaurants could not be loaded.");
      }

      const ids = (memberships ?? [])
        .map((row) => (typeof row.restaurant_id === "string" ? row.restaurant_id : ""))
        .filter((id) => id.length > 0);
      if (ids.length === 0) return [];

      const { data, error } = await supabase
        .from("restaurants")
        .select("id, name, slug")
        .in("id", ids)
        .order("name", { ascending: true });
      if (error) {
        setupOrThrow(error);
        throw new Error("The restaurants could not be loaded.");
      }

      return (data ?? []).flatMap((row) => {
        if (!row || typeof row.id !== "string" || typeof row.name !== "string" || typeof row.slug !== "string") {
          return [];
        }
        return [{ id: row.id, name: row.name, slug: row.slug }];
      });
    },

    async listPublicRestaurants() {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("restaurants")
        .select("id, name, slug, neighborhood")
        .order("name", { ascending: true });
      if (error) {
        setupOrThrow(error);
        throw new Error("The restaurants could not be loaded.");
      }

      return (data ?? []).flatMap((row): PublicRestaurant[] => {
        if (
          !row ||
          typeof row.id !== "string" ||
          typeof row.name !== "string" ||
          typeof row.slug !== "string" ||
          typeof row.neighborhood !== "string"
        ) {
          return [];
        }
        return [{ id: row.id, name: row.name, slug: row.slug, neighborhood: row.neighborhood }];
      });
    },

    async createRestaurant(name): Promise<CreateRestaurantResult> {
      const cleaned = cleanRestaurantName(name);
      if (!cleaned) {
        return { ok: false, message: "Give the restaurant a name of 80 characters or fewer." };
      }

      const supabase = await createClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user) {
        return { ok: false, message: "Sign in to edit this restaurant." };
      }

      const content = seedMenuContent();
      const { data, error } = await supabase.rpc("create_restaurant", {
        restaurant_name: cleaned,
        payload: {
          name: cleaned,
          ...STARTER_PROFILE,
          categories: content.categories.map((category) => ({
            id: category.id,
            name: category.name,
            description: category.description,
            hidden: category.hidden,
            sortOrder: category.sortOrder,
          })),
          items: content.items.map((item) => ({
            id: item.id,
            categoryId: item.categoryId,
            name: item.name,
            description: item.description,
            priceCents: item.priceCents,
            available: item.available,
            hidden: item.hidden,
            sortOrder: item.sortOrder,
          })),
        },
      });

      if (error) {
        setupOrThrow(error);
        return { ok: false, message: publicDbMessage(error, CREATE_FALLBACK) };
      }

      const created = readCreated(data);
      if (!created) return { ok: false, message: CREATE_FALLBACK };
      return { ok: true, restaurant: created };
    },

    async getMenu() {
      const owned = await this.listRestaurants();
      const id = await activeRestaurantId(owned);
      if (!id) return null;
      const supabase = await createClient();
      return loadMenu(supabase, id);
    },

    async getPublicMenu(slug) {
      const supabase = await createClient();
      const row = await publicRestaurant(supabase, slug);
      if (!row) return null;
      return loadMenu(supabase, row.id);
    },

    async update(mutate) {
      const owned = await this.listRestaurants();
      const id = await activeRestaurantId(owned);
      if (!id) return { ok: false, message: "Create a restaurant before editing the menu." };

      const supabase = await createClient();
      const current = await loadMenu(supabase, id);
      if (!current) return { ok: false, message: "That restaurant is not on your account." };

      const result = mutate(current);
      if (!result.ok) return result;

      const next: Menu = {
        ...result.menu,
        restaurant: {
          ...result.menu.restaurant,
          id: current.restaurant.id,
          slug: current.restaurant.slug,
        },
        revision: current.revision + 1,
        updatedAt: new Date().toISOString(),
      };

      const { error } = await supabase.rpc("save_menu", {
        target: current.restaurant.id,
        expected_revision: current.revision,
        payload: menuToPayload(next),
      });

      if (error) {
        setupOrThrow(error);
        return { ok: false, message: publicDbMessage(error, SAVE_FALLBACK) };
      }

      publishMenu(next);
      return {
        ok: true,
        menu: next,
        focusItemId: result.focusItemId,
        focusCategoryId: result.focusCategoryId,
      };
    },
  };
}

async function activeRestaurantId(owned: RestaurantSummary[]): Promise<string | null> {
  if (owned.length === 0) return null;
  const jar = await cookies();
  const requested = jar.get(RESTAURANT_COOKIE)?.value;
  if (requested && owned.some((restaurant) => restaurant.id === requested)) return requested;
  return owned[0]?.id ?? null;
}

type QueryClient = Awaited<ReturnType<typeof createClient>>;

async function publicRestaurant(supabase: QueryClient, slug?: string): Promise<RestaurantRow | null> {
  const columns = "id, slug, name, tagline, neighborhood, hours, revision, updated_at";

  if (slug) {
    const { data, error } = await supabase
      .from("restaurants")
      .select(columns)
      .eq("slug", slug)
      .maybeSingle();
    if (error) {
      setupOrThrow(error);
      throw new Error("The menu could not be read.");
    }
    return data ? readRestaurantRow(data) : null;
  }

  const { data, error } = await supabase
    .from("restaurants")
    .select(columns)
    .order("updated_at", { ascending: false })
    .limit(1);
  if (error) {
    setupOrThrow(error);
    throw new Error("The menu could not be read.");
  }
  const first = data?.[0];
  return first ? readRestaurantRow(first) : null;
}

async function loadMenu(supabase: QueryClient, id: string): Promise<Menu | null> {
  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, slug, name, tagline, neighborhood, hours, revision, updated_at")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    setupOrThrow(error);
    throw new Error("The menu could not be read.");
  }
  const row = restaurant ? readRestaurantRow(restaurant) : null;
  if (!row) return null;

  const [categoriesResult, itemsResult] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id, restaurant_id, name, description, hidden, sort_order")
      .eq("restaurant_id", id),
    supabase
      .from("menu_items")
      .select("id, restaurant_id, category_id, name, description, price_cents, available, hidden, sort_order")
      .eq("restaurant_id", id),
  ]);

  if (categoriesResult.error) {
    setupOrThrow(categoriesResult.error);
    throw new Error("The menu could not be read.");
  }
  if (itemsResult.error) {
    setupOrThrow(itemsResult.error);
    throw new Error("The menu could not be read.");
  }

  const categories = mapRows(categoriesResult.data ?? [], readCategoryRow, "categories") as CategoryRow[];
  const items = mapRows(itemsResult.data ?? [], readItemRow, "dishes") as ItemRow[];
  return rowsToMenu(row, categories, items);
}

const repository = createSupabaseMenuRepository();

export function getSupabaseMenuRepository(): MenuRepository {
  return repository;
}
