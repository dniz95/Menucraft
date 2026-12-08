import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { enqueueMenuWrite, publishMenu } from "./live-bus";
import type { EditResult } from "./menu-edits";
import { parseStoredMenu } from "./menu-record";
import type { CreateRestaurantResult, MenuRepository } from "./menu-repository";
import { createSeedMenu } from "./seed";
import type { Menu } from "./types";

/**
 * JSON file store. Writable local disk is enough for the demo and for
 * `next start`. On Vercel the deployment filesystem is read-only except
 * for /tmp, and /tmp is not shared across instances. getMenuRepository()
 * uses Supabase instead when the Supabase env vars are set.
 */
function storePath(): string {
  if (process.env.MENU_STORE_PATH?.trim()) return process.env.MENU_STORE_PATH.trim();
  if (process.env.VERCEL) return path.join("/tmp", "menuforge-menu.json");
  return path.join(process.cwd(), "data", "menu.runtime.json");
}

function parseMenu(raw: string): Menu {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("The menu file is not valid JSON.");
  }
  return parseStoredMenu(value);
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

const fileCreateRefusal: CreateRestaurantResult = {
  ok: false,
  message: "Another restaurant needs Supabase. This demo is still using the local JSON file.",
};

export function createFileMenuRepository(): MenuRepository {
  return {
    kind: "file",

    listRestaurants() {
      return enqueueMenuWrite(async () => {
        const menu = await readMenu();
        return [
          {
            id: menu.restaurant.id,
            name: menu.restaurant.name,
            slug: menu.restaurant.slug,
          },
        ];
      });
    },

    async listPublicRestaurants() {
      return [];
    },

    async createRestaurant() {
      return fileCreateRefusal;
    },

    getMenu() {
      return enqueueMenuWrite(readMenu);
    },

    getPublicMenu(slug) {
      return enqueueMenuWrite(async () => {
        const menu = await readMenu();
        if (slug && slug !== menu.restaurant.slug) return null;
        return menu;
      });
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
