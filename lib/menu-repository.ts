import type { EditResult } from "./menu-edits";
import type { Menu } from "./types";

/**
 * Persistence for the menu. The file implementation is the local demo.
 * A Supabase implementation can satisfy the same two methods — read, and
 * a locked update — and the dashboard does not need to change.
 */
export interface MenuRepository {
  getMenu(): Promise<Menu>;
  update(mutate: (menu: Menu) => EditResult): Promise<EditResult>;
}
