import "server-only";

import { getFileMenuRepository } from "./file-menu-repository";
import type { MenuRepository } from "./menu-repository";

export type { MenuRepository } from "./menu-repository";

/**
 * The only place that chooses a store.
 * Later: if SUPABASE_URL is set, return a SupabaseMenuRepository here.
 */
export function getMenuRepository(): MenuRepository {
  return getFileMenuRepository();
}
