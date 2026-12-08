export type Restaurant = {
  id: string;
  /** Public URL piece, as in /menu/juniper-and-rye. */
  slug: string;
  name: string;
  tagline: string;
  neighborhood: string;
  hours: string;
};

export type MenuCategory = {
  id: string;
  name: string;
  description: string;
  hidden: boolean;
  sortOrder: number;
};

export type MenuItem = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  priceCents: number;
  /** False means the dish stays on the guest menu, marked sold out. */
  available: boolean;
  /** True means the dish stays in the dashboard and is omitted from the guest menu. */
  hidden: boolean;
  sortOrder: number;
};

export type Menu = {
  restaurant: Restaurant;
  categories: MenuCategory[];
  items: MenuItem[];
  revision: number;
  updatedAt: string;
};

export type PublicItem = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  available: boolean;
};

export type PublicCategory = {
  id: string;
  name: string;
  description: string;
  items: PublicItem[];
};

export type PublicMenu = {
  restaurant: Restaurant;
  revision: number;
  updatedAt: string;
  categories: PublicCategory[];
};
