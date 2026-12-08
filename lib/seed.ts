import { DEMO_RESTAURANT_ID, DEMO_RESTAURANT_SLUG } from "./demo-restaurant";
import type { Menu, MenuCategory, MenuItem, Restaurant } from "./types";

const categories: MenuCategory[] = [
  {
    id: "cat-start",
    name: "To start",
    description: "Small plates while the hearth heats.",
    hidden: false,
    sortOrder: 0,
  },
  {
    id: "cat-hearth",
    name: "From the hearth",
    description: "The main list. It changes when the prep does.",
    hidden: false,
    sortOrder: 1,
  },
  {
    id: "cat-sides",
    name: "Sides",
    description: "To share, or not.",
    hidden: false,
    sortOrder: 2,
  },
  {
    id: "cat-sweet",
    name: "Sweet",
    description: "Two desserts. We mean it.",
    hidden: false,
    sortOrder: 3,
  },
  {
    id: "cat-drinks",
    name: "Drinks",
    description: "A short list. Ask if you want the beer.",
    hidden: false,
    sortOrder: 4,
  },
];

const items: MenuItem[] = [
  {
    id: "item-olives",
    categoryId: "cat-start",
    name: "Marinated olives",
    description: "Castelvetrano olives, orange peel, and a warm chili.",
    priceCents: 800,
    available: true,
    hidden: false,
    sortOrder: 0,
  },
  {
    id: "item-chicory",
    categoryId: "cat-start",
    name: "Chicory salad",
    description: "Bitter greens, anchovy dressing, grana, and breadcrumbs toasted in roast fat.",
    priceCents: 1400,
    available: true,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: "item-liver",
    categoryId: "cat-start",
    name: "Chicken liver toast",
    description: "Whipped with pickled cherry and thyme, on grilled country bread.",
    priceCents: 1600,
    available: true,
    hidden: false,
    sortOrder: 2,
  },
  {
    id: "item-burger",
    categoryId: "cat-hearth",
    name: "Dry-aged burger",
    description: "Clothbound cheddar, onion cooked down to jam, and fries.",
    priceCents: 2400,
    available: true,
    hidden: false,
    sortOrder: 0,
  },
  {
    id: "item-steelhead",
    categoryId: "cat-hearth",
    name: "Steelhead",
    description: "Charred lemon, brown butter, and dill. When the fish is gone, it is gone.",
    priceCents: 3200,
    available: false,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: "item-pasta",
    categoryId: "cat-hearth",
    name: "Mushroom pappardelle",
    description: "Hen of the woods roasted hard, pecorino, and black pepper. No tomato.",
    priceCents: 2600,
    available: true,
    hidden: false,
    sortOrder: 2,
  },
  {
    id: "item-chicken",
    categoryId: "cat-hearth",
    name: "Half chicken",
    description: "Grilled, rested, and finished with salsa verde and scallion.",
    priceCents: 2900,
    available: true,
    hidden: false,
    sortOrder: 3,
  },
  {
    id: "item-family",
    categoryId: "cat-hearth",
    name: "Family meal plate",
    description: "Staff meal. Hidden so the guest page can show what hiding does.",
    priceCents: 0,
    available: true,
    hidden: true,
    sortOrder: 4,
  },
  {
    id: "item-potatoes",
    categoryId: "cat-sides",
    name: "Crisp potatoes",
    description: "Rosemary salt. That is the whole idea.",
    priceCents: 900,
    available: true,
    hidden: false,
    sortOrder: 0,
  },
  {
    id: "item-broccolini",
    categoryId: "cat-sides",
    name: "Charred broccolini",
    description: "Chili and lemon.",
    priceCents: 1100,
    available: true,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: "item-cake",
    categoryId: "cat-sweet",
    name: "Olive oil cake",
    description: "Citrus zest and a spoon of crème fraîche.",
    priceCents: 1200,
    available: true,
    hidden: false,
    sortOrder: 0,
  },
  {
    id: "item-chocolate",
    categoryId: "cat-sweet",
    name: "Dark chocolate pot",
    description: "Set dark chocolate, sea salt, and a thread of olive oil.",
    priceCents: 1100,
    available: true,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: "item-old-fashioned",
    categoryId: "cat-drinks",
    name: "Rye old fashioned",
    description: "Rye, a real orange peel, and bitters.",
    priceCents: 1400,
    available: true,
    hidden: false,
    sortOrder: 0,
  },
  {
    id: "item-highball",
    categoryId: "cat-drinks",
    name: "Juniper highball",
    description: "Gin, juniper syrup, soda, and a long cube.",
    priceCents: 1300,
    available: true,
    hidden: false,
    sortOrder: 1,
  },
  {
    id: "item-cooler",
    categoryId: "cat-drinks",
    name: "Citrus cooler",
    description: "Grapefruit, lime, and soda. No alcohol, still bitter.",
    priceCents: 800,
    available: true,
    hidden: false,
    sortOrder: 2,
  },
];

/** Sample bistro used by the demo. Juniper & Rye is fictional. */
export function createSeedMenu(): Menu {
  return {
    restaurant: {
      id: DEMO_RESTAURANT_ID,
      slug: DEMO_RESTAURANT_SLUG,
      name: "Juniper & Rye",
      tagline: "Wood fire, a short list, and whatever the market looked like this morning.",
      neighborhood: "Division Street, Portland",
      hours: "Tuesday–Sunday · 5–10pm",
    },
    categories: categories.map((category) => ({ ...category })),
    items: items.map((item) => ({ ...item })),
    revision: 1,
    updatedAt: "2026-01-15T00:00:00.000Z",
  };
}

/**
 * Sample dishes for a brand-new Supabase restaurant.
 * Ids are fresh so two restaurants never share a primary key.
 */
export function seedMenuContent(): { categories: MenuCategory[]; items: MenuItem[] } {
  const seed = createSeedMenu();
  const categoryIds = new Map(
    seed.categories.map((category) => [category.id, crypto.randomUUID()]),
  );

  return {
    categories: seed.categories.map((category) => {
      const id = categoryIds.get(category.id);
      if (!id) throw new Error("The sample menu is missing a category id.");
      return { ...category, id };
    }),
    items: seed.items.map((item) => {
      const categoryId = categoryIds.get(item.categoryId);
      if (!categoryId) throw new Error("The sample menu is missing a category id.");
      return { ...item, id: crypto.randomUUID(), categoryId };
    }),
  };
}

/**
 * Sample dishes for a reset.
 * The JSON demo goes back to Juniper & Rye, including its stable ids.
 * Any other restaurant keeps its name and slug, and gets new dish ids.
 */
export function sampleMenuFor(restaurant: Restaurant): Menu {
  if (restaurant.id === DEMO_RESTAURANT_ID) return createSeedMenu();

  const content = seedMenuContent();
  return {
    restaurant,
    categories: content.categories,
    items: content.items,
    revision: 1,
    updatedAt: new Date().toISOString(),
  };
}
