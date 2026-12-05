import type { PublicMenu } from "./types";

/** Item ids whose guest-facing content, order, or category changed. */
export function changedItemIds(previous: PublicMenu, next: PublicMenu): string[] {
  const flatten = (menu: PublicMenu) =>
    menu.categories.flatMap((category) =>
      category.items.map((item, itemIndex) => ({
        categoryId: category.id,
        categoryName: category.name,
        categoryDescription: category.description,
        itemIndex,
        item,
      })),
    );

  const before = new Map(flatten(previous).map((entry) => [entry.item.id, entry]));
  const ids: string[] = [];

  for (const entry of flatten(next)) {
    const prior = before.get(entry.item.id);
    if (!prior) {
      ids.push(entry.item.id);
      continue;
    }

    const unchanged =
      prior.categoryId === entry.categoryId &&
      prior.categoryName === entry.categoryName &&
      prior.categoryDescription === entry.categoryDescription &&
      prior.itemIndex === entry.itemIndex &&
      prior.item.name === entry.item.name &&
      prior.item.description === entry.item.description &&
      prior.item.priceCents === entry.item.priceCents &&
      prior.item.available === entry.item.available;

    if (!unchanged) ids.push(entry.item.id);
  }

  return ids;
}
