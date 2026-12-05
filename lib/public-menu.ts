import { categoriesInOrder, itemsInCategory } from "./menu-edits";
import type { Menu, PublicMenu } from "./types";

/** Guest view: hidden categories and dishes are omitted; sold-out dishes stay. */
export function toPublicMenu(menu: Menu): PublicMenu {
  return {
    restaurant: menu.restaurant,
    revision: menu.revision,
    updatedAt: menu.updatedAt,
    categories: categoriesInOrder(menu)
      .filter((category) => !category.hidden)
      .map((category) => ({
        id: category.id,
        name: category.name,
        description: category.description,
        items: itemsInCategory(menu, category.id)
          .filter((item) => !item.hidden)
          .map((item) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            priceCents: item.priceCents,
            available: item.available,
          })),
      }))
      .filter((category) => category.items.length > 0),
  };
}
