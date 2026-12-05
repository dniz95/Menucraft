import type { Menu, MenuCategory, MenuItem } from "./types";

export type ItemInput = {
  categoryId: string;
  name: string;
  description: string;
  priceCents: number;
  available: boolean;
  hidden: boolean;
};

export type EditResult =
  | {
      ok: true;
      menu: Menu;
      focusItemId?: string;
      focusCategoryId?: string;
    }
  | { ok: false; message: string };

const NAME_LIMIT = 80;
const ITEM_DESCRIPTION_LIMIT = 280;
const CATEGORY_DESCRIPTION_LIMIT = 160;
const MAX_PRICE_CENTS = 999_999;

function cleanName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function reindex<T extends { sortOrder: number }>(rows: T[]): T[] {
  return rows.map((row, sortOrder) =>
    row.sortOrder === sortOrder ? row : { ...row, sortOrder },
  );
}

export function categoriesInOrder(menu: Menu): MenuCategory[] {
  return [...menu.categories].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );
}

export function itemsInCategory(menu: Menu, categoryId: string): MenuItem[] {
  return menu.items
    .filter((item) => item.categoryId === categoryId)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

function sameMembers(left: string[], right: string[]): boolean {
  if (left.length !== right.length) return false;
  const counts = new Map<string, number>();
  for (const id of left) counts.set(id, (counts.get(id) ?? 0) + 1);
  for (const id of right) {
    const remaining = counts.get(id) ?? 0;
    if (remaining === 0) return false;
    counts.set(id, remaining - 1);
  }
  return true;
}

function reindexCategory(items: MenuItem[], categoryId: string): MenuItem[] {
  const ordered = items
    .filter((item) => item.categoryId === categoryId)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  const rank = new Map(ordered.map((item, index) => [item.id, index]));
  return items.map((item) =>
    item.categoryId === categoryId
      ? { ...item, sortOrder: rank.get(item.id) ?? item.sortOrder }
      : item,
  );
}

function validateItem(menu: Menu, input: ItemInput): EditResult | { value: ItemInput } {
  if (!menu.categories.some((category) => category.id === input.categoryId)) {
    return { ok: false, message: "Pick a category that is still on the menu." };
  }

  const name = cleanName(input.name);
  if (!name) return { ok: false, message: "Give the dish a name." };
  if (name.length > NAME_LIMIT) {
    return { ok: false, message: "That dish name is too long." };
  }

  const description = input.description.trim();
  if (description.length > ITEM_DESCRIPTION_LIMIT) {
    return { ok: false, message: "Keep the description under 280 characters." };
  }

  if (
    !Number.isInteger(input.priceCents) ||
    input.priceCents < 0 ||
    input.priceCents > MAX_PRICE_CENTS
  ) {
    return { ok: false, message: "Enter a price from $0.00 to $9,999.99." };
  }

  return {
    value: {
      categoryId: input.categoryId,
      name,
      description,
      priceCents: input.priceCents,
      available: input.available,
      hidden: input.hidden,
    },
  };
}

export function addCategory(menu: Menu, name: string): EditResult {
  const cleaned = cleanName(name);
  if (!cleaned) return { ok: false, message: "Give the category a name." };
  if (cleaned.length > NAME_LIMIT) {
    return { ok: false, message: "That category name is too long." };
  }
  const clash = menu.categories.some(
    (category) => category.name.toLowerCase() === cleaned.toLowerCase(),
  );
  if (clash) {
    return { ok: false, message: "A category with that name is already on the menu." };
  }

  const categories = categoriesInOrder(menu);
  const category: MenuCategory = {
    id: crypto.randomUUID(),
    name: cleaned,
    description: "",
    hidden: false,
    sortOrder: categories.length,
  };

  return {
    ok: true,
    menu: { ...menu, categories: [...categories, category] },
    focusCategoryId: category.id,
  };
}

export function updateCategory(
  menu: Menu,
  id: string,
  patch: { name?: string; description?: string; hidden?: boolean },
): EditResult {
  const current = menu.categories.find((category) => category.id === id);
  if (!current) return { ok: false, message: "That category is no longer on the menu." };

  let name = current.name;
  if (patch.name !== undefined) {
    name = cleanName(patch.name);
    if (!name) return { ok: false, message: "Give the category a name." };
    if (name.length > NAME_LIMIT) {
      return { ok: false, message: "That category name is too long." };
    }
    const clash = menu.categories.some(
      (category) => category.id !== id && category.name.toLowerCase() === name.toLowerCase(),
    );
    if (clash) {
      return { ok: false, message: "A category with that name is already on the menu." };
    }
  }

  let description = current.description;
  if (patch.description !== undefined) {
    description = patch.description.trim();
    if (description.length > CATEGORY_DESCRIPTION_LIMIT) {
      return { ok: false, message: "Keep the category note under 160 characters." };
    }
  }

  return {
    ok: true,
    focusCategoryId: id,
    menu: {
      ...menu,
      categories: menu.categories.map((category) =>
        category.id === id
          ? {
              ...category,
              name,
              description,
              hidden: patch.hidden ?? category.hidden,
            }
          : category,
      ),
    },
  };
}

export function deleteCategory(menu: Menu, id: string): EditResult {
  if (!menu.categories.some((category) => category.id === id)) {
    return { ok: false, message: "That category is no longer on the menu." };
  }

  return {
    ok: true,
    menu: {
      ...menu,
      categories: reindex(categoriesInOrder(menu).filter((category) => category.id !== id)),
      items: menu.items.filter((item) => item.categoryId !== id),
    },
  };
}

export function reorderCategories(menu: Menu, orderedIds: string[]): EditResult {
  const current = categoriesInOrder(menu).map((category) => category.id);
  if (!sameMembers(current, orderedIds)) {
    return { ok: false, message: "The category list changed. Try that move again." };
  }

  const byId = new Map(menu.categories.map((category) => [category.id, category]));
  const categories = reindex(
    orderedIds.flatMap((id) => {
      const category = byId.get(id);
      return category ? [category] : [];
    }),
  );
  return { ok: true, menu: { ...menu, categories } };
}

export function createItem(menu: Menu, input: ItemInput): EditResult {
  const validated = validateItem(menu, input);
  if ("ok" in validated) return validated;

  const item: MenuItem = {
    id: crypto.randomUUID(),
    ...validated.value,
    sortOrder: itemsInCategory(menu, validated.value.categoryId).length,
  };

  return {
    ok: true,
    focusItemId: item.id,
    menu: {
      ...menu,
      items: reindexCategory([...menu.items, item], item.categoryId),
    },
  };
}

export function updateItem(menu: Menu, id: string, input: ItemInput): EditResult {
  const existing = menu.items.find((item) => item.id === id);
  if (!existing) return { ok: false, message: "That dish is no longer on the menu." };

  const validated = validateItem(menu, input);
  if ("ok" in validated) return validated;

  const next = validated.value;
  const moved = existing.categoryId !== next.categoryId;
  let items = menu.items.map((item) =>
    item.id === id
      ? {
          ...item,
          ...next,
          sortOrder: moved
            ? itemsInCategory(menu, next.categoryId).length
            : item.sortOrder,
        }
      : item,
  );

  items = reindexCategory(items, next.categoryId);
  if (moved) items = reindexCategory(items, existing.categoryId);

  return { ok: true, focusItemId: id, menu: { ...menu, items } };
}

export function deleteItem(menu: Menu, id: string): EditResult {
  const existing = menu.items.find((item) => item.id === id);
  if (!existing) return { ok: false, message: "That dish is no longer on the menu." };

  return {
    ok: true,
    menu: {
      ...menu,
      items: reindexCategory(
        menu.items.filter((item) => item.id !== id),
        existing.categoryId,
      ),
    },
  };
}

export function reorderItems(
  menu: Menu,
  categoryId: string,
  orderedIds: string[],
): EditResult {
  if (!menu.categories.some((category) => category.id === categoryId)) {
    return { ok: false, message: "That category is no longer on the menu." };
  }

  const current = itemsInCategory(menu, categoryId).map((item) => item.id);
  if (!sameMembers(current, orderedIds)) {
    return { ok: false, message: "That list changed. Try the move again." };
  }

  const rank = new Map(orderedIds.map((id, index) => [id, index]));
  return {
    ok: true,
    menu: {
      ...menu,
      items: menu.items.map((item) =>
        item.categoryId === categoryId
          ? { ...item, sortOrder: rank.get(item.id) ?? item.sortOrder }
          : item,
      ),
    },
  };
}
