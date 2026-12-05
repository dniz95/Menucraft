import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { enqueueMenuWrite, publishMenu } from "./live-bus";
import type { EditResult } from "./menu-edits";
import type { MenuRepository } from "./menu-repository";
import { createSeedMenu } from "./seed";
import type { Menu, MenuCategory, MenuItem, Restaurant } from "./types";

/**
 * JSON file store. Writable local disk is enough for the demo and for
 * `next start`. On Vercel the deployment filesystem is read-only except
 * for /tmp, and /tmp is not shared across instances — production should
 * swap in Supabase via MenuRepository.
 */
function storePath(): string {
  if (process.env.MENU_STORE_PATH?.trim()) return process.env.MENU_STORE_PATH.trim();
  if (process.env.VERCEL) return path.join("/tmp", "menuforge-menu.json");
  return path.join(process.cwd(), "data", "menu.runtime.json");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isRestaurant(value: unknown): value is Restaurant {
  if (!isRecord(value)) return false;
  return (
    typeof value.name === "string" &&
    typeof value.tagline === "string" &&
    typeof value.neighborhood === "string" &&
    typeof value.hours === "string"
  );
}

function isCategory(value: unknown): value is MenuCategory {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.hidden === "boolean" &&
    typeof value.sortOrder === "number"
  );
}

function isItem(value: unknown): value is MenuItem {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.categoryId === "string" &&
    typeof value.name === "string" &&
    typeof value.description === "string" &&
    typeof value.priceCents === "number" &&
    typeof value.available === "boolean" &&
    typeof value.hidden === "boolean" &&
    typeof value.sortOrder === "number"
  );
}

function isMenu(value: unknown): value is Menu {
  if (!isRecord(value)) return false;
  return (
    isRestaurant(value.restaurant) &&
    Array.isArray(value.categories) &&
    value.categories.every(isCategory) &&
    Array.isArray(value.items) &&
    value.items.every(isItem) &&
    typeof value.revision === "number" &&
    typeof value.updatedAt === "string"
  );
}

function parseMenu(raw: string): Menu {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("The menu file is not valid JSON.");
  }
  if (!isMenu(value)) throw new Error("The menu file is missing required fields.");
  return value;
}

async function writeAtomic(menu: Menu): Promise<void> {
  const file = storePath();
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(menu, null, 2)}\n`, "utf8");
  await rename(temporary, file);
}

async function readMenu(): Promise<Menu> {
  try {
    return parseMenu(await readFile(storePath(), "utf8"));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw error;
    const seed = createSeedMenu();
    await writeAtomic(seed);
    return seed;
  }
}

export function createFileMenuRepository(): MenuRepository {
  return {
    getMenu() {
      return enqueueMenuWrite(readMenu);
    },

    update(mutate) {
      return enqueueMenuWrite(async (): Promise<EditResult> => {
        const current = await readMenu();
        const result = mutate(current);
        if (!result.ok) return result;

        const next: Menu = {
          ...result.menu,
          revision: current.revision + 1,
          updatedAt: new Date().toISOString(),
        };
        await writeAtomic(next);
        publishMenu(next);
        return {
          ok: true,
          menu: next,
          focusItemId: result.focusItemId,
          focusCategoryId: result.focusCategoryId,
        };
      });
    },
  };
}

const repository = createFileMenuRepository();

export function getFileMenuRepository(): MenuRepository {
  return repository;
}
