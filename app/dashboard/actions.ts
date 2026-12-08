"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  addCategory,
  createItem,
  deleteCategory,
  deleteItem,
  reorderCategories,
  reorderItems,
  updateCategory,
  updateItem,
  type EditResult,
  type ItemInput,
} from "@/lib/menu-edits";
import { getMenuRepository } from "@/lib/repository";
import { RESTAURANT_COOKIE, restaurantCookieOptions } from "@/lib/restaurant-cookie";
import { sampleMenuFor } from "@/lib/seed";

export type RestaurantActionState = { ok: false; message: string } | null;

export async function saveNewCategory(name: string): Promise<EditResult> {
  return getMenuRepository().update((menu) => addCategory(menu, name));
}

export async function saveCategory(
  id: string,
  patch: { name?: string; description?: string; hidden?: boolean },
): Promise<EditResult> {
  return getMenuRepository().update((menu) => updateCategory(menu, id, patch));
}

export async function removeCategory(id: string): Promise<EditResult> {
  return getMenuRepository().update((menu) => deleteCategory(menu, id));
}

export async function moveCategories(orderedIds: string[]): Promise<EditResult> {
  return getMenuRepository().update((menu) => reorderCategories(menu, orderedIds));
}

export async function saveNewItem(input: ItemInput): Promise<EditResult> {
  return getMenuRepository().update((menu) => createItem(menu, input));
}

export async function saveItem(id: string, input: ItemInput): Promise<EditResult> {
  return getMenuRepository().update((menu) => updateItem(menu, id, input));
}

export async function removeItem(id: string): Promise<EditResult> {
  return getMenuRepository().update((menu) => deleteItem(menu, id));
}

export async function moveItems(categoryId: string, orderedIds: string[]): Promise<EditResult> {
  return getMenuRepository().update((menu) => reorderItems(menu, categoryId, orderedIds));
}

export async function resetSampleMenu(): Promise<EditResult> {
  return getMenuRepository().update((current) => ({
    ok: true,
    menu: sampleMenuFor(current.restaurant),
  }));
}

export async function createRestaurantAction(
  _previous: RestaurantActionState,
  formData: FormData,
): Promise<RestaurantActionState> {
  const result = await getMenuRepository().createRestaurant(String(formData.get("name") ?? ""));
  if (!result.ok) return result;
  const jar = await cookies();
  jar.set(RESTAURANT_COOKIE, result.restaurant.id, restaurantCookieOptions);
  redirect("/dashboard");
}

export async function switchRestaurantAction(formData: FormData) {
  const id = String(formData.get("restaurantId") ?? "");
  const restaurants = await getMenuRepository().listRestaurants();
  if (!restaurants.some((restaurant) => restaurant.id === id)) return;
  const jar = await cookies();
  jar.set(RESTAURANT_COOKIE, id, restaurantCookieOptions);
  redirect("/dashboard");
}
