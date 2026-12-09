import "server-only";

import { toPublicMenu } from "./public-menu";
import { getMenuRepository } from "./repository";
import type { StoreMode } from "./store-mode";
import type { PublicMenu } from "./types";

export type GuestMenuData = {
  menu: PublicMenu;
  mode: StoreMode;
  others: { slug: string; name: string }[];
};

export async function loadGuestMenu(slug?: string): Promise<GuestMenuData | null> {
  const repository = getMenuRepository();
  const menu = await repository.getPublicMenu(slug);
  if (!menu) return null;

  const others = (await repository.listPublicRestaurants())
    .filter((restaurant) => restaurant.slug !== menu.restaurant.slug)
    .map((restaurant) => ({ slug: restaurant.slug, name: restaurant.name }));

  return { menu: toPublicMenu(menu), mode: repository.kind, others };
}
