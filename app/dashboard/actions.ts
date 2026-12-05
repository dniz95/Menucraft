"use server";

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
import { createSeedMenu } from "@/lib/seed";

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
  return getMenuRepository().update(() => ({ ok: true, menu: createSeedMenu() }));
}
