import "server-only";

import { getFileMenuRepository } from "./file-menu-repository";
import type { MenuRepository } from "./menu-repository";
import { storeModeFromEnv } from "./store-mode";
import { getSupabaseMenuRepository } from "./supabase-menu-repository";

export type { MenuRepository } from "./menu-repository";

/**
 * The only place that chooses a store.
 * Both NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be
 * set. Otherwise the app keeps the JSON file and the open dashboard.
 */
export function getMenuRepository(): MenuRepository {
  if (storeModeFromEnv() === "supabase") return getSupabaseMenuRepository();
  return getFileMenuRepository();
}
