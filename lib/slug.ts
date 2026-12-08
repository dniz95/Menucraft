const SLUG_LIMIT = 60;

/**
 * URL piece for a restaurant name. The database uses the same rules when a
 * restaurant is created, and that stored slug is the one the guest page uses.
 * "Juniper & Rye" becomes "juniper-rye". The sample file keeps the longer
 * slug "juniper-and-rye" so existing demo links stay put.
 */
export function slugifyRestaurantName(value: string): string {
  const base = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_LIMIT)
    .replace(/-+$/g, "");
  return base || "restaurant";
}

/** Null when the name is blank or longer than 80 characters. */
export function cleanRestaurantName(value: string): string | null {
  const cleaned = value.trim().replace(/\s+/g, " ");
  if (!cleaned || cleaned.length > 80) return null;
  return cleaned;
}
