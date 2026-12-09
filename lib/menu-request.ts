import "server-only";

import { getMenuRepository } from "./repository";
import { SUPABASE_SETUP_MESSAGE } from "./supabase/errors";
import { getAuthUser } from "./supabase/server";
import type { Menu } from "./types";

export type MenuRequest =
  | { ok: true; menu: Menu; editor: boolean }
  | { ok: false; status: number; message: string };

export function menuErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message === SUPABASE_SETUP_MESSAGE) return error.message;
  return "Menu unavailable.";
}

/** Editor requests require a signed-in owner once Supabase is configured. */
export async function resolveRequestedMenu(request: Request): Promise<MenuRequest> {
  const url = new URL(request.url);
  const editor = url.searchParams.get("scope") === "editor";
  const slug = url.searchParams.get("restaurant")?.trim() || undefined;
  const repository = getMenuRepository();

  if (editor) {
    if (repository.kind === "supabase") {
      const user = await getAuthUser();
      if (!user) return { ok: false, status: 401, message: "Sign in required." };
    }
    const menu = await repository.getMenu();
    if (!menu) return { ok: false, status: 404, message: "Create a restaurant first." };
    return { ok: true, menu, editor: true };
  }

  const menu = await repository.getPublicMenu(slug);
  if (!menu) return { ok: false, status: 404, message: "Menu unavailable." };
  return { ok: true, menu, editor: false };
}
