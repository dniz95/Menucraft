import type { EditResult } from "./menu-edits";
import type { StoreMode } from "./store-mode";
import type { Menu } from "./types";

export type RestaurantSummary = {
  id: string;
  name: string;
  slug: string;
};

export type PublicRestaurant = RestaurantSummary & {
  neighborhood: string;
};

export type CreateRestaurantResult =
  | { ok: true; restaurant: RestaurantSummary }
  | { ok: false; message: string };

export type OwnerAccount = {
  mode: StoreMode;
  email: string | null;
  restaurants: RestaurantSummary[];
};

/**
 * Persistence for one owner's menus.
 * The file implementation is a single local demo restaurant.
 * The Supabase implementation scopes every read and write to restaurants
 * the signed-in owner belongs to, except the public guest read.
 */
export interface MenuRepository {
  readonly kind: StoreMode;

  /** Restaurants the current owner can edit. The file store returns the demo. */
  listRestaurants(): Promise<RestaurantSummary[]>;

  /** Guest-visible restaurants. Empty for the file store, which has one menu. */
  listPublicRestaurants(): Promise<PublicRestaurant[]>;

  /** Creates a restaurant and a starter menu. The file store refuses. */
  createRestaurant(name: string): Promise<CreateRestaurantResult>;

  /** Editor read of the active restaurant. Null when the owner has none yet. */
  getMenu(): Promise<Menu | null>;

  /**
   * Guest read. With no slug, the file store returns the demo menu and
   * Supabase returns the most recently updated restaurant, if there is one.
   */
  getPublicMenu(slug?: string): Promise<Menu | null>;

  update(mutate: (menu: Menu) => EditResult): Promise<EditResult>;
}
